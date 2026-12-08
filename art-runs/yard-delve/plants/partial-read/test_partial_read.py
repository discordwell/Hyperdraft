#!/usr/bin/env python3
"""A plant for the art check: a batch it can only partly read must not pass (ask T6-partial; LN16 (6); T6 r1 F1).

batch/ holds eight of delve's kept pictures at 512 px. Two carry the catalog's names (sheet.player, sheet.villain).
Six do not (wren.idle, stone.idle, eel.idle, hungry.idle, stowe.hit, ground_fell), so the check's name parser
(yard/tools/art/check/batch.ts parseName) reads them as "other" and measures none of them: the hue reading rests on
two pictures of eight, and busyness finds "no plates in the batch". Today the check prints PASS and exits 0.

The harness's rule is that a check which looked at too little has not passed. This test holds the art check to it:
it fails while the check passes this batch, and passes once the check fails a part that read nothing and names every
file it read as "other". The fix is in the harness's paths (batch.ts, check.ts, rules.ts), not the graphics lane's.

    python3 test_partial_read.py     (or pytest); run from anywhere in the repository
"""
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]  # the repository root (art-runs/yard-delve/plants/partial-read)
UNREAD = ["wren.idle.png", "stone.idle.png", "eel.idle.png", "hungry.idle.png", "stowe.hit.png", "ground_fell.png"]


def run_check():
    cmd = ["pnpm", "-s", "yard", "art", "check", str(HERE / "batch"), "--game", "delve",
           "--refs", str(ROOT / "docs/yard/delve/style/references.json"), "--parts", "hue,busyness"]
    r = subprocess.run(cmd, cwd=ROOT / "yard", capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def test_a_partly_read_batch_does_not_pass():
    code, out = run_check()
    assert code != 0, f"the art check passed a batch it read 2 of 8 pictures of (exit 0):\n{out}"
    missing = [f for f in UNREAD if f not in out]
    assert not missing, f"the art check failed the batch but did not name what it could not read: {missing}"


if __name__ == "__main__":
    try:
        test_a_partly_read_batch_does_not_pass()
    except AssertionError as e:
        print(f"FAIL: {e}")
        sys.exit(1)
    print("pass: the art check fails a batch it cannot read whole, and names the files")
