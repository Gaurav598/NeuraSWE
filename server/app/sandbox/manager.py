"""Sandbox lifecycle management.

Creates a sandbox per issue, clones the repo into it, installs dependencies, and
returns a ready-to-use :class:`Sandbox`. Chooses Docker by default and falls
back to a local sandbox when ``SANDBOX_USE_LOCAL`` is set or Docker is absent.
"""

from __future__ import annotations

import asyncio
import re
import shlex

from app.config import settings
from app.sandbox.local import LocalSandbox
from app.sandbox.types import Sandbox
from app.utils.logger import get_logger

log = get_logger("sandbox.manager")

_TOKEN_RE = re.compile(r"(x-access-token:)[^@\s]+(@)")


def _redact(text: str) -> str:
    return _TOKEN_RE.sub(r"\1***\2", text)

try:
    import docker  # type: ignore

    _HAS_DOCKER = True
except Exception:  # pragma: no cover
    _HAS_DOCKER = False


class SandboxManager:
    def __init__(self) -> None:
        self._use_local = settings.sandbox_use_local or not _HAS_DOCKER
        self._client = None
        if not self._use_local:
            try:
                self._client = docker.from_env()
                self._client.ping()
            except Exception as exc:  # daemon not reachable -> fall back
                log.warning("docker_unavailable_falling_back_to_local", error=str(exc))
                self._use_local = True

    @property
    def mode(self) -> str:
        return "local" if self._use_local else "docker"

    async def create(self, *, clone_url: str | None, branch: str | None = None) -> Sandbox:
        """Create a sandbox and clone *clone_url* into it (if provided)."""
        if self._use_local:
            sandbox: Sandbox = await LocalSandbox.create()
        else:
            sandbox = await self._create_docker()

        if clone_url:
            await self._clone(sandbox, clone_url, branch)
            await self._install_deps(sandbox)
        return sandbox

    async def _create_docker(self) -> Sandbox:
        from app.sandbox.docker_sandbox import DockerSandbox

        def _spawn():  # type: ignore[no-untyped-def]
            mem_bytes = settings.sandbox_memory_mb * 1024 * 1024
            container = self._client.containers.run(
                image=settings.sandbox_image,
                command=["sleep", "infinity"],
                working_dir=settings.sandbox_workdir,
                detach=True,
                auto_remove=True,
                mem_limit=mem_bytes,
                nano_cpus=int(settings.sandbox_cpu_cores * 1_000_000_000),
                network_mode="bridge",
                tty=False,
            )
            return container

        container = await asyncio.to_thread(_spawn)
        log.info("docker_sandbox_created", container=container.id[:12])
        return DockerSandbox(self._client, container)

    async def _clone(self, sandbox: Sandbox, clone_url: str, branch: str | None) -> None:
        wd = shlex.quote(sandbox.workdir)
        url = shlex.quote(clone_url)
        # Clone into a temp dir then move contents so workdir is the repo root.
        cmd = (
            f"set -e; rm -rf {wd}/.repo; git clone --depth 50 {url} {wd}/.repo; "
            f"shopt -s dotglob; mv {wd}/.repo/* {wd}/ 2>/dev/null || true; "
            f"mv {wd}/.repo/.* {wd}/ 2>/dev/null || true; rm -rf {wd}/.repo"
        )
        res = await sandbox.exec(cmd, timeout=180)
        if not res.ok:
            err = _redact((res.stderr or res.stdout)[:500])
            raise RuntimeError(f"Repository clone failed: {err}")
        if branch:
            checkout = await sandbox.exec(f"git checkout {shlex.quote(branch)}", timeout=60)
            if not checkout.ok:
                log.warning("branch_checkout_warning", branch=branch, stderr=_redact(checkout.stderr[:300]))

    async def _install_deps(self, sandbox: Sandbox) -> None:
        """Best-effort dependency install across root and common app subdirectories."""
        python_dirs = (".", "backend", "server", "api")
        for pkg_dir in python_dirs:
            req_path = "requirements.txt" if pkg_dir == "." else f"{pkg_dir}/requirements.txt"
            pyproj_path = "pyproject.toml" if pkg_dir == "." else f"{pkg_dir}/pyproject.toml"
            prefix = "" if pkg_dir == "." else f"cd {shlex.quote(pkg_dir)} && "
            if await sandbox.file_exists(req_path):
                log.info("installing_pip_deps", path=req_path)
                res = await sandbox.exec(
                    f"{prefix}(pip install --prefer-binary -r requirements.txt --break-system-packages || "
                    "pip install --prefer-binary -r requirements.txt)",
                    timeout=240,
                )
                if not res.ok:
                    log.warning("pip_install_warning", path=req_path, stderr=_redact(res.stderr[-300:]))
                break
            if await sandbox.file_exists(pyproj_path):
                log.info("installing_pyproject_deps", path=pyproj_path)
                res = await sandbox.exec(
                    f"{prefix}(pip install --prefer-binary -e . --break-system-packages || "
                    "pip install --prefer-binary -e .)",
                    timeout=240,
                )
                if not res.ok:
                    log.warning("pyproject_install_warning", path=pyproj_path, stderr=_redact(res.stderr[-300:]))
                break

        js_dirs = (".", "client", "frontend", "web")
        for pkg_dir in js_dirs:
            pkg_json = "package.json" if pkg_dir == "." else f"{pkg_dir}/package.json"
            if await sandbox.file_exists(pkg_json):
                prefix = "" if pkg_dir == "." else f"cd {shlex.quote(pkg_dir)} && "
                log.info("installing_npm_deps", path=pkg_json)
                res = await sandbox.exec(f"{prefix}npm install --no-audit --no-fund", timeout=180)
                if not res.ok:
                    log.warning("npm_install_warning", path=pkg_json, stderr=_redact(res.stderr[-300:]))
                break

    async def destroy(self, sandbox: Sandbox) -> None:
        await sandbox.destroy()
