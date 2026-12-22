"""Whether this server starts AI agents of its own (Claude Code, Codex) when somebody asks for one.

It does not, unless ``HYPERDRAFT_SERVER_AGENTS`` is ``on``. An agent started here works on the login of whoever runs the
site, inside its container, for anyone who can reach the page: until 2026-12-22 an Ultra opponent, the watch page's
start and a ``claude_code`` bot game each did that with no login. The owner turned them off that day: "take the Claude
login off." Every way to an agent asks here first.
"""

from __future__ import annotations

import os

from fastapi import HTTPException

REFUSED = "This site starts no AI agents. Choose another opponent."


def allowed() -> bool:
    return os.environ.get("HYPERDRAFT_SERVER_AGENTS", "").strip().lower() == "on"


def refuse_unless_allowed() -> None:
    """Answer 403 where a request would start an agent this server may not start."""
    if not allowed():
        raise HTTPException(status_code=403, detail=REFUSED)
