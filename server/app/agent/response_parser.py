"""Parse THOUGHT + ACTION out of the LLM's raw text response.

Local and hosted models are not always 100% JSON-compliant (especially when
embedding code snippets with quotes inside ``edit_file`` args), so the parser
is defensive:
- Handles JSON-mode objects (bare or wrapped in ```json fences).
- Tolerates raw control characters (strict=False) and unescaped double quotes
  inside JSON string values (e.g. ``update_data[\"name"] = name`` or ``""``).
- Falls back to THOUGHT:/ACTION: extraction and direct ``"action": {...}``
  recovery before giving up.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass

from app.agent.types import Action

_THOUGHT_RE = re.compile(r"THOUGHT:\s*(.*?)(?:\nACTION:|\Z)", re.IGNORECASE | re.DOTALL)
_ACTION_RE = re.compile(r"ACTION:\s*(.*)", re.IGNORECASE | re.DOTALL)
_FENCE_RE = re.compile(r"```(?:json)?\s*(.*?)```", re.DOTALL)
_JSON_ACTION_KEY_RE = re.compile(r'"action"\s*:\s*\{', re.DOTALL)
_JSON_THOUGHT_VAL_RE = re.compile(r'"thought"\s*:\s*"(.*?)"\s*,\s*"action"\s*:', re.DOTALL)
_NEXT_KEY_RE = re.compile(r'\s*"(?:[^"\\]|\\.)*"\s*:')


@dataclass
class ParsedResponse:
    thought: str
    action: Action | None
    parse_error: str | None = None


def parse_response(text: str) -> ParsedResponse:
    stripped = text.strip()
    fence = _FENCE_RE.fullmatch(stripped)
    candidate_full = fence.group(1).strip() if fence else stripped

    json_mode = _try_json(candidate_full)
    if json_mode is not None:
        parsed = _parsed_json_mode_response(json_mode)
        if parsed is not None:
            return parsed

    # If the whole JSON object was malformed (e.g. mangled "thought"), try
    # recovering the nested "action": {...} object directly.
    recovered = _recover_embedded_action(candidate_full)
    if recovered is not None:
        return recovered

    thought = _extract_thought(text)
    action_blob = _extract_action_blob(text)

    if action_blob is None:
        return ParsedResponse(thought=thought, action=None, parse_error="No ACTION found.")

    obj = _try_json(action_blob)
    if obj is None:
        return ParsedResponse(
            thought=thought,
            action=None,
            parse_error="ACTION was not valid JSON.",
        )

    parsed = _parsed_json_mode_response(obj)
    if parsed is not None:
        if not parsed.thought:
            parsed.thought = thought
        return parsed

    return _parsed_action_object(thought, obj)


def _parsed_json_mode_response(obj: dict) -> ParsedResponse | None:
    if isinstance(obj.get("action"), dict):
        thought = str(obj.get("thought") or "").strip()
        return _parsed_action_object(thought, obj["action"])
    if obj.get("tool") or obj.get("name"):
        thought = str(obj.get("thought") or "").strip()
        return _parsed_action_object(thought, obj)
    return None


def _parsed_action_object(thought: str, obj: dict) -> ParsedResponse:
    tool = obj.get("tool") or obj.get("name")
    if not tool:
        return ParsedResponse(
            thought=thought, action=None, parse_error="ACTION JSON missing 'tool'."
        )
    args = obj.get("args") or obj.get("arguments") or {}
    if not isinstance(args, dict):
        args = {}
    return ParsedResponse(thought=thought, action=Action(tool=str(tool), args=args))


def _recover_embedded_action(text: str) -> ParsedResponse | None:
    m = _JSON_ACTION_KEY_RE.search(text)
    if not m:
        return None
    brace_start = text.find("{", m.start())
    if brace_start == -1:
        return None

    tail = text[brace_start:]
    action_obj = _try_json(tail)
    if action_obj is None:
        # Strip trailing closing brace(s) from the outer {"thought": ..., "action": {...}} wrapper.
        trimmed = tail.rstrip()
        while trimmed.endswith("}"):
            trimmed = trimmed[:-1].rstrip()
            if not trimmed.endswith("}"):
                break
            action_obj = _try_json(trimmed)
            if action_obj is not None:
                break

    if action_obj is None:
        return None

    thought_match = _JSON_THOUGHT_VAL_RE.search(text)
    thought = thought_match.group(1).strip() if thought_match else ""
    thought = thought.replace('\\"', '"').replace("\\n", "\n")
    return _parsed_action_object(thought, action_obj)


def _extract_thought(text: str) -> str:
    m = _THOUGHT_RE.search(text)
    if m:
        return m.group(1).strip()
    # Fall back to everything before ACTION.
    idx = text.upper().find("ACTION:")
    if idx > 0:
        return text[:idx].strip()
    thought_match = _JSON_THOUGHT_VAL_RE.search(text)
    if thought_match:
        return thought_match.group(1).strip().replace('\\"', '"')[:1000]
    stripped = text.strip()
    # Avoid leaking raw broken JSON blobs into UI thought cards.
    if stripped.startswith("{") and ('"action"' in stripped or '"thought"' in stripped):
        return ""
    return stripped[:1000]


def _extract_action_blob(text: str) -> str | None:
    m = _ACTION_RE.search(text)
    candidate = m.group(1).strip() if m else text

    fence = _FENCE_RE.search(candidate)
    if fence:
        return fence.group(1).strip()

    brace = _first_balanced_object(candidate)
    if brace is not None:
        return brace

    # If unescaped quotes broke brace balancing, still hand the object slice to
    # _try_json() so _repair_unescaped_quotes() can salvage it.
    start = candidate.find("{")
    end = candidate.rfind("}")
    if start != -1 and end > start:
        return candidate[start : end + 1]
    return None


def _first_balanced_object(text: str) -> str | None:
    start = text.find("{")
    if start == -1:
        return None
    depth = 0
    in_str = False
    escape = False
    for i in range(start, len(text)):
        ch = text[i]
        if in_str:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_str = False
            continue
        if ch == '"':
            in_str = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
    return None


def _try_json(blob: str) -> dict | None:
    candidates = [blob]
    collapsed = _collapse_template_braces(blob)
    if collapsed != blob:
        candidates.append(collapsed)

    repaired = _repair_unescaped_quotes(blob)
    if repaired != blob:
        candidates.append(repaired)
        repaired_collapsed = _collapse_template_braces(repaired)
        if repaired_collapsed != repaired:
            candidates.append(repaired_collapsed)

    for candidate in [*candidates, *(c.replace("'", '"') for c in candidates)]:
        try:
            obj = json.loads(candidate, strict=False)
            if isinstance(obj, dict):
                return obj
        except (json.JSONDecodeError, TypeError):
            continue
    return None


def _repair_unescaped_quotes(blob: str) -> str:
    """Repair unescaped double quotes and raw newlines inside JSON string values.

    LLMs frequently emit Python/JS code inside JSON strings and drop a single
    backslash before an interior quote (e.g. ``update_data[\"name"] = name`` or
    ``if name is `""` ``). Using the active JSON container context (object key,
    object value, or array element), we distinguish real closing quotes from
    unescaped interior quotes.
    """
    n = len(blob)
    out: list[str] = []
    # Stack entries: ('{', state) where state is 'key' or 'val', or ('[', 'elem')
    stack: list[list[str]] = []
    in_str = False
    str_role = "val"  # 'key' | 'val' | 'elem'
    i = 0

    def _next_non_ws(pos: int) -> int:
        while pos < n and blob[pos] in " \t\r\n":
            pos += 1
        return pos

    def _is_closing_quote(pos: int, role: str) -> bool:
        nxt = _next_non_ws(pos + 1)
        if nxt >= n:
            return True
        ch = blob[nxt]
        if role == "key":
            return ch == ":"
        if role == "elem":
            if ch == "]":
                return True
            if ch == ",":
                after_comma = _next_non_ws(nxt + 1)
                return after_comma < n and blob[after_comma] in '"{[-0123456789tfn]'
            return False
        # Object value:
        if ch == "}":
            after_brace = _next_non_ws(nxt + 1)
            return after_brace >= n or blob[after_brace] in ",}]"
        if ch == ",":
            after_comma = _next_non_ws(nxt + 1)
            if after_comma >= n:
                return False
            if blob[after_comma] == "}":
                return True
            # Next member in a JSON object must begin with `"key":`
            return _NEXT_KEY_RE.match(blob, after_comma) is not None
        return False

    while i < n:
        ch = blob[i]
        if in_str:
            if ch == "\\":
                if i + 1 < n:
                    out.append(blob[i : i + 2])
                    i += 2
                    continue
                out.append("\\\\")
                i += 1
                continue
            if ch == '"':
                if _is_closing_quote(i, str_role):
                    in_str = False
                    out.append(ch)
                else:
                    out.append('\\"')
                i += 1
                continue
            if ch == "\n":
                out.append("\\n")
                i += 1
                continue
            if ch == "\r":
                out.append("\\r")
                i += 1
                continue
            if ch == "\t":
                out.append("\\t")
                i += 1
                continue
            out.append(ch)
            i += 1
            continue

        if ch == '"':
            in_str = True
            if stack and stack[-1][0] == "{":
                str_role = stack[-1][1]
            elif stack and stack[-1][0] == "[":
                str_role = "elem"
            else:
                str_role = "val"
            out.append(ch)
            i += 1
            continue

        if ch == "{":
            stack.append(["{", "key"])
        elif ch == "[":
            stack.append(["[", "elem"])
        elif ch in "}]":
            if stack:
                stack.pop()
        elif ch == ":":
            if stack and stack[-1][0] == "{":
                stack[-1][1] = "val"
        elif ch == ",":
            if stack and stack[-1][0] == "{":
                stack[-1][1] = "key"

        out.append(ch)
        i += 1

    return "".join(out)


def _collapse_template_braces(blob: str) -> str:
    if "{{" not in blob and "}}" not in blob:
        return blob
    return blob.replace("{{", "{").replace("}}", "}")
