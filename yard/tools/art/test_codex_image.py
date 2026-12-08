"""codex_image.py's batch at the size of a game (100 to 500 pictures), with no image made: the image tool is a stand-in.

  python3 -m unittest discover -s tools/art -p 'test_*.py'     (from yard/)

- A batch skips the jobs whose picture exists, so one stopped half way is run again whole.
- After --stop-after jobs in a row fail (a usage limit, a session with no image tool), the rest are not started, and
  the batch says why: the second game's style run was told to report such a failure, not loop on it.
- gen and batch hold the machine's image lock: a second batch waits, or with --no-wait exits 4, so one batch runs at a
  time on the owner's plan whichever run or lane starts it (L37, three at a time).
"""
import io
import json
import os
import subprocess
import sys
import tempfile
import time
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import codex_image  # noqa: E402


class Batch(unittest.TestCase):
    def setUp(self):
        self.dir = Path(tempfile.mkdtemp(prefix="yard-codex-test-"))
        os.environ["YARD_IMAGE_LOCK"] = str(self.dir / "image.lock")
        self.calls = []
        self.real = codex_image.generate

    def tearDown(self):
        codex_image.generate = self.real
        os.environ.pop("YARD_IMAGE_LOCK", None)

    def jobs(self, n):
        f = self.dir / "jobs.json"
        f.write_text(json.dumps([{"prompt": f"picture {i}", "out": f"raw/p{i:03}.png"} for i in range(n)]))
        return f

    def run_batch(self, f, *args):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            code = codex_image.main(["batch", str(f), "-j", "1", *args])
        lines = [json.loads(line) for line in out.getvalue().splitlines() if line.strip()]
        return code, lines, err.getvalue()

    def fake(self, fail_from=None):
        def generate(prompt, out, refs=(), transparent=False, timeout=900):
            self.calls.append(prompt)
            if fail_from is not None and len(self.calls) > fail_from:
                raise codex_image.GenError(2, "no image made; the usage limit is reached")
            Path(out).parent.mkdir(parents=True, exist_ok=True)
            Path(out).write_bytes(b"png")
            return {"mode": "RGB", "wall_seconds": 1.0, "tool_seconds": 1.0}
        codex_image.generate = generate

    def test_a_batch_run_again_makes_only_what_is_missing(self):
        f = self.jobs(300)
        self.fake()
        code, lines, _ = self.run_batch(f)
        self.assertEqual(code, 0)
        self.assertEqual(lines[-1], {"jobs": 300, "failed": 0, "skipped": 0})
        (self.dir / "raw/p007.png").unlink()
        self.calls.clear()
        code, lines, _ = self.run_batch(f)
        self.assertEqual((code, self.calls), (0, ["picture 7"]))
        self.assertEqual(lines[-1], {"jobs": 300, "failed": 0, "skipped": 299})

    # Regression (HB): a usage limit failed every one of a batch's jobs in turn, each a session started for nothing.
    def test_stops_after_jobs_in_a_row_fail_and_says_why(self):
        f = self.jobs(400)
        self.fake(fail_from=5)
        code, lines, _ = self.run_batch(f)
        self.assertEqual(code, 1)
        self.assertEqual(len(self.calls), 8)
        summary = lines[-1]
        self.assertEqual((summary["failed"], summary["not_started"]), (3, 392))
        self.assertIn("3 jobs in a row failed; the last: no image made; the usage limit is reached", summary["stopped"])
        self.calls.clear()
        self.fake(fail_from=None)
        code, lines, _ = self.run_batch(f, "--stop-after", "0")
        self.assertEqual((code, len(self.calls), lines[-1]["skipped"]), (0, 395, 5))

    def test_one_batch_at_a_time(self):
        f = self.jobs(3)
        self.fake()
        holder = subprocess.Popen([sys.executable, "-c", (
            "import fcntl, sys, time\n"
            "fh = open(sys.argv[1], 'a+'); fcntl.flock(fh, fcntl.LOCK_EX); fh.write('pid test batch'); fh.flush()\n"
            "print('held', flush=True); time.sleep(30)\n"), os.environ["YARD_IMAGE_LOCK"]], stdout=subprocess.PIPE, text=True)
        try:
            self.assertEqual(holder.stdout.readline().strip(), "held")
            code, _, err = self.run_batch(f, "--no-wait")
            self.assertEqual((code, self.calls), (codex_image.LOCK_BUSY, []))
            self.assertIn("another run holds the image tool", err)
        finally:
            holder.kill()
            holder.wait()
            holder.stdout.close()
        t = time.time()
        code, lines, _ = self.run_batch(f, "--no-wait")
        self.assertEqual((code, len(self.calls)), (0, 3))
        self.assertLess(time.time() - t, 10)


if __name__ == "__main__":
    unittest.main()
