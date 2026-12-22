"""No committed draft-door document names a path on this machine.

The repository is public. A scratch path (``/private/tmp/claude-<uid>/<project>/<session>/scratchpad/...``) or a
home path (``/Users/<name>/...``) names the account it ran under, and means nothing on any other machine. Reports
write ``<scratch>/...`` for the run's scratch folder and ``<worktrees>/...`` for the worktree folder.
"""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FOLDER = "docs/draft-door"
MACHINE_PATHS = ("/private/tmp/", "/Users/")


def machine_paths(text: str) -> list[str]:
    """The machine paths ``text`` names, one per line that names one."""
    return [line.strip() for line in text.splitlines() if any(p in line for p in MACHINE_PATHS)]


def test_no_draft_door_document_names_a_path_on_this_machine():
    tracked = subprocess.run(["git", "-C", str(ROOT), "ls-files", "-z", "--", FOLDER],
                             capture_output=True, text=True, check=True).stdout.split("\0")
    found = {rel: hits for rel in tracked if rel
             for hits in [machine_paths((ROOT / rel).read_text(encoding="utf-8", errors="replace"))] if hits}
    assert not found, ("write <scratch>/... for a scratch path and <worktrees>/... for a worktree path: "
                       + "; ".join(f"{rel}: {hits[0][:160]}" for rel, hits in sorted(found.items())))
