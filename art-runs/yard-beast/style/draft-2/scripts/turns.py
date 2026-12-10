"""Run a jobs file through codex_image.py batch three jobs at a time, each three only when no other batch runs.

  python3 turns.py ../jobs/stage1.json

The style drafts share the image tool (the brief; LN16: one batch at a time across all seats, at most three at once).
Before each three this waits until no other image process (`codex_image.py` or `codex local exec`) is running; the
tool's own lock serialises the rest. Jobs whose picture exists are skipped by the tool. A usage limit or a missing
image tool stops the run: it is reported, never looped on.
"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

TOOL = Path(__file__).resolve().parents[5] / "yard/tools/art/codex_image.py"


def others():
    """Python processes running the image tool's batch or gen (a shell whose text names the tool is not one).

    Only pids are read: another seat's prompts are never printed (the drafts are blind)."""
    out = subprocess.run(["ps", "-axo", "pid=,comm=,args="], capture_output=True, text=True).stdout
    pids = []
    for line in out.splitlines():
        parts = line.split(None, 2)
        if len(parts) < 3:
            continue
        pid, comm, args = parts
        if "ython" in comm.rsplit("/", 1)[-1] and "codex_image.py" in args and (" batch " in args or " gen " in args):
            if int(pid) != os.getpid():
                pids.append(pid)
    return pids


def main(path):
    path = Path(path).resolve()
    jobs = json.loads(path.read_text())
    todo = [j for j in jobs if not (path.parent / j["out"]).exists()]
    for i in range(0, len(todo), 3):
        chunk = todo[i:i + 3]
        waited = 0
        while others():
            time.sleep(15)
            waited += 15
        part = path.with_name(f"{path.stem}.turn{i // 3}.json")
        part.write_text(json.dumps(chunk, indent=1))
        t0 = time.time()
        r = subprocess.run([sys.executable, str(TOOL), "batch", str(part), "-j", "3"], capture_output=True, text=True)
        print(json.dumps({"turn": i // 3, "jobs": [j["out"] for j in chunk], "waited_s": waited,
                          "ran_s": round(time.time() - t0), "exit": r.returncode}), flush=True)
        print(r.stdout.strip()[-2000:], flush=True)
        if r.stderr.strip():
            print(r.stderr.strip()[-1500:], flush=True)
        part.unlink()
        low = (r.stdout + r.stderr).lower()
        if "no image tool" in low or "usage limit" in low or "rate limit" in low:
            print("stopping: the image tool is not available", flush=True)
            return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
