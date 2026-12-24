"""Tests for the LLM response parser — the format robustness is critical."""

from app.agent.response_parser import parse_response


def test_clean_thought_and_action():
    text = (
        'THOUGHT: I should search for the login handler.\n'
        'ACTION: {"tool": "search_code", "args": {"query": "login handler"}}'
    )
    parsed = parse_response(text)
    assert parsed.action is not None
    assert parsed.action.tool == "search_code"
    assert parsed.action.args["query"] == "login handler"
    assert "login handler" in parsed.thought


def test_action_in_json_fence():
    text = (
        "THOUGHT: Let me read the file.\n"
        "ACTION:\n```json\n"
        '{"tool": "read_file", "args": {"path": "src/app.py"}}\n```'
    )
    parsed = parse_response(text)
    assert parsed.action.tool == "read_file"
    assert parsed.action.args["path"] == "src/app.py"


def test_action_with_trailing_prose():
    text = (
        'THOUGHT: Run tests now.\n'
        'ACTION: {"tool": "run_tests", "args": {}} '
        "and then I will review the output."
    )
    parsed = parse_response(text)
    assert parsed.action.tool == "run_tests"
    assert parsed.action.args == {}


def test_multiline_thought():
    text = (
        "THOUGHT: The bug is in the regex.\n"
        "It does not allow + characters.\n"
        'ACTION: {"tool": "grep", "args": {"pattern": "validateEmail"}}'
    )
    parsed = parse_response(text)
    assert "regex" in parsed.thought
    assert parsed.action.tool == "grep"


def test_single_quoted_json_recovered():
    text = "THOUGHT: x\nACTION: {'tool': 'git_diff', 'args': {}}"
    parsed = parse_response(text)
    assert parsed.action is not None
    assert parsed.action.tool == "git_diff"


def test_arguments_alias():
    text = 'THOUGHT: x\nACTION: {"name": "list_directory", "arguments": {"path": "."}}'
    parsed = parse_response(text)
    assert parsed.action.tool == "list_directory"
    assert parsed.action.args["path"] == "."


def test_no_action_returns_error():
    parsed = parse_response("THOUGHT: I am thinking but produced no action.")
    assert parsed.action is None
    assert parsed.parse_error is not None


def test_nested_braces_in_args():
    text = 'THOUGHT: edit\nACTION: {"tool": "edit_file", "args": {"path": "a.ts", "new_text": "if (x) { y(); }"}}'
    parsed = parse_response(text)
    assert parsed.action.tool == "edit_file"
    assert "{ y(); }" in parsed.action.args["new_text"]


def test_template_style_double_braces_recovered():
    text = (
        "THOUGHT: Search for the env var.\n"
        'ACTION: {{"tool": "search_code", "args": {{"query": "process.env.REACT_APP_BACKEND_URL"}}}}'
    )
    parsed = parse_response(text)
    assert parsed.action is not None
    assert parsed.action.tool == "search_code"
    assert parsed.action.args["query"] == "process.env.REACT_APP_BACKEND_URL"


def test_json_mode_thought_and_action_object():
    text = (
        '{"thought": "Read the socket file.", '
        '"action": {"tool": "read_file", "args": {"path": "client/src/Socket.js"}}}'
    )
    parsed = parse_response(text)
    assert parsed.thought == "Read the socket file."
    assert parsed.action is not None
    assert parsed.action.tool == "read_file"
    assert parsed.action.args["path"] == "client/src/Socket.js"


def test_json_mode_top_level_tool_object():
    parsed = parse_response('{"tool": "git_diff", "args": {}}')
    assert parsed.action is not None
    assert parsed.action.tool == "git_diff"
    assert parsed.action.args == {}


def test_recovers_missing_backslash_quote_inside_code_string():
    # Regression from Issue #5 Step 15 where Gemini dropped one backslash in update_data[\"name"]
    text = (
        '{"thought": "Update auth_service.py to reject empty names.", '
        '"action": {"tool": "edit_file", "args": {'
        '"new_text": "        update_data = {}\\n        if name is not None:\\n'
        '            update_data[\\"name\\"] = name", '
        '"old_text": "        update_data = {}\\n        if name:\\n'
        '            update_data[\\"name"] = name", '
        '"path": "backend/app/services/auth_service.py"}}}'
    )
    parsed = parse_response(text)
    assert parsed.action is not None
    assert parsed.action.tool == "edit_file"
    assert parsed.action.args["path"] == "backend/app/services/auth_service.py"
    assert 'update_data["name"] = name' in parsed.action.args["old_text"]


def test_recovers_unescaped_quotes_inside_thought_string():
    # Regression from Issue #5 Step 14 where thought contained unescaped `""`
    text = (
        '{"thought": "If `name` is `""`, `if name:` evaluates to False. Let us edit it.", '
        '"action": {"tool": "edit_file", "args": {'
        '"path": "backend/app/services/auth_service.py", '
        '"old_text": "if name:", "new_text": "if name is not None:"}}}'
    )
    parsed = parse_response(text)
    assert parsed.action is not None
    assert parsed.action.tool == "edit_file"
    assert parsed.action.args["path"] == "backend/app/services/auth_service.py"
    assert '""' in parsed.thought


def test_fenced_json_mode_and_raw_newlines():
    text = (
        '```json\n{"thought": "Edit file",\n'
        '"action": {"tool": "create_file", "args": {"path": "a.py", "content": "x = 1\ny = 2"}}}\n```'
    )
    parsed = parse_response(text)
    assert parsed.action is not None
    assert parsed.action.tool == "create_file"
    assert parsed.action.args["content"] == "x = 1\ny = 2"
