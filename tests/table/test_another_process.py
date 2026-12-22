"""A match is its setup and its moves in any process, not only in the one that played it."""
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def _run(hash_seed: str, *args: str) -> str:
    done = subprocess.run([sys.executable, "-m", "tests.table.another_process", *args], cwd=ROOT, text=True,
                          capture_output=True, timeout=600, env={**os.environ, "PYTHONHASHSEED": hash_seed})
    assert done.returncode == 0, done.stderr[-3000:]
    return done.stdout.strip()


def test_every_game_plays_the_same_match_again_in_another_process(tmp_path):
    kept = str(tmp_path / "played.json")
    _run("1", "play", kept, "--moves", "30")
    assert _run("2", "again", kept) == ""
