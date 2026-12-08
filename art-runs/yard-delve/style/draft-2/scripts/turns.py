"""Run a jobs file through codex_image.py batch three jobs at a time, waiting its turn before each three.

  python3 turns.py ../jobs/stage1.json

The three style drafts share the image tool (LN15): before each chunk this waits until no other image session
(`codex local exec`) is running, then runs the chunk with -j 3. Jobs whose picture exists are skipped by the tool.
A usage limit or a missing image tool stops the run (it is reported, not looped on).
"""
import json
import subprocess
import sys
import time
from pathlib import Path

TOOL = Path(__file__).resolve().parents[5] / "yard/tools/art/codex_image.py"


def others():
    r = subprocess.run(["pgrep", "-f", "codex local exec"], capture_output=True, text=True)
    return [p for p in r.stdout.split() if p.strip()]


def main(path):
    path = Path(path).resolve()
    jobs = json.loads(path.read_text())
    todo = [j for j in jobs if not (path.parent / j["out"]).exists()]
    for i in range(0, len(todo), 3):
        chunk = todo[i:i + 3]
        waited = 0
        while others():
            time.sleep(20)
            waited += 20
        part = path.with_name(f"{path.stem}.turn{i // 3}.json")
        part.write_text(json.dumps(chunk, indent=1))
        print(json.dumps({"turn": i // 3, "jobs": [j["out"] for j in chunk], "waited_s": waited}), flush=True)
        r = subprocess.run([sys.executable, str(TOOL), "batch", str(part), "-j", "3"], capture_output=True, text=True)
        print(r.stdout.strip(), flush=True)
        if r.stderr.strip():
            print(r.stderr.strip()[-1500:], flush=True)
        part.unlink()
        if "no image tool" in r.stdout or "usage limit" in r.stdout.lower() or "rate limit" in r.stdout.lower():
            print("stopping: the image tool is not available", flush=True)
            return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
