"""codex_image.py's batch at the size of a game (100 to 500 pictures), with no image made: the image tool is a stand-in.

  python3 -m unittest discover -s tools/art -p 'test_*.py'     (from yard/)

- A batch skips the jobs whose picture exists, so one stopped half way is run again whole.
- After --stop-after jobs in a row fail (a usage limit, a session with no image tool), the rest are not started, and
  the batch says why: the second game's style run was told to report such a failure, not loop on it.
- gen and batch hold the machine's image lock: a second batch waits, or with --no-wait exits 4, so one batch runs at a
  time on the owner's plan whichever run or lane starts it (L37, three at a time).
- A picture's provenance holds no absolute path: the repository is public (ask T6-sidecar-paths). paths.py fix mends a
  folder written before, and a second run changes nothing.
- A batch stopped with SIGTERM stops the sessions it started and nothing else, releases the lock and says what it
  stopped; a batch that finds sessions it did not start leaves them and says so (ask T6-batch-orphans).

The image model is never called: `test-standin/codex`, put first on PATH, stands in for `codex local exec`.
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
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import codex_image  # noqa: E402
import paths  # noqa: E402

HERE = Path(__file__).resolve().parent
STANDIN = HERE / "test-standin"


class Batch(unittest.TestCase):
    def setUp(self):
        self.dir = Path(tempfile.mkdtemp(prefix="yard-codex-test-"))
        os.environ["YARD_IMAGE_LOCK"] = str(self.dir / "image.lock")
        self.calls = []
        self.refs = []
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
            self.refs.append([Path(r).name for r in refs])
            if fail_from is not None and len(self.calls) > fail_from:
                raise codex_image.GenError(2, "no image made; the usage limit is reached")
            Path(out).parent.mkdir(parents=True, exist_ok=True)
            Path(out).write_bytes(b"png")
            return {"mode": "RGB", "wall_seconds": 1.0, "tool_seconds": 1.0}
        codex_image.generate = generate

    def test_the_game_s_key_picture_leads_every_job_but_the_ones_that_make_it(self):
        self.fake()
        yard = self.dir / "yard"
        for d in ("tools/art", "games/kiln", "games/lamp"):
            (yard / d).mkdir(parents=True)
        (yard / "games/kiln/key.png").write_bytes(b"key")
        lists = self.dir / "art-runs/yard-kiln"
        lists.mkdir(parents=True)
        f = lists / "jobs.json"
        f.write_text(json.dumps([{"prompt": "a tongs", "out": "a.png", "refs": ["old.png"]}, {"prompt": "the kiln", "out": "b.png", "key": False}]))
        with mock.patch.object(codex_image, "__file__", str(yard / "tools/art/codex_image.py")):
            self.assertEqual(self.run_batch(f)[0], 0)
            self.assertEqual(self.refs, [["key.png", "old.png"], []])
            self.assertEqual(self.calls, [f"{codex_image.HAND}\n\na tongs", "the kiln"])
            # Another game's list has none, and is painted as it says; asked for by name, the lack of one is said.
            code, _, err = self.run_batch(self.jobs(1))
            self.assertEqual((code, self.calls[-1]), (0, "picture 0"))
            self.assertIn("no key picture", err)
            self.assertEqual(self.run_batch(self.jobs(1), "--game", "lamp")[0], 2)

    def test_five_orders_that_no_table_made_are_told_of_it_and_painted(self):
        codex_image.generate = lambda prompt, out, *_: (out.parent.mkdir(parents=True, exist_ok=True), out.write_bytes(b"png"), {"mode": "t", "wall_seconds": 0, "tool_seconds": 0})[2]
        f = self.jobs(5)
        code, lines, err = self.run_batch(f)
        self.assertEqual((code, lines[-1]["failed"]), (0, 0))
        self.assertIn("5 orders and no table", err)
        f.write_text(json.dumps([{**j, "row": j["prompt"]} for j in json.loads(f.read_text())]))
        self.assertNotIn("no table", self.run_batch(f)[2])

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




class Matte(unittest.TestCase):
    # Put It Down, 2026-12-23: black curls came off a green ground with a bright green rim, and the widow's dress is green.
    def test_the_ground_leaves_the_edge_of_dark_hair_and_a_green_dress_stays(self):
        from PIL import Image, ImageDraw, ImageFilter
        ground, hair, dress = (2, 249, 2), (20, 18, 22), (62, 118, 48)
        im = Image.new("RGB", (400, 200), ground)
        draw = ImageDraw.Draw(im)
        draw.ellipse((40, 40, 160, 160), fill=hair)
        draw.rectangle((240, 40, 360, 160), fill=dress)
        with tempfile.TemporaryDirectory() as d:
            sheet, cut = Path(d) / "sheet.png", Path(d) / "cut.png"
            im.filter(ImageFilter.GaussianBlur(2)).save(sheet)
            codex_image.matte(sheet, cut)
            out = Image.open(cut).convert("RGBA")
        green = lambda p: p[1] - max(p[0], p[2])
        seen = [[p for x in xs for y in range(200) if (p := out.getpixel((x, y)))[3] > 25] for xs in (range(200), range(200, 400))]
        self.assertLess(max(map(green, seen[0])), 20)
        self.assertGreater(min(map(green, seen[1])), 40)
        self.assertLess(max(map(green, seen[1])), 70)
        self.assertEqual(out.getpixel((300, 100)), (*dress, 255))
        self.assertGreater(out.getpixel((243, 100))[3], 230)


class LockPath(unittest.TestCase):
    """Regression (ask T6-image-lock): the lock lay in the temporary folder, which follows TMPDIR, so a seat that points
    TMPDIR at its own scratch held a lock of its own and its batch ran beside another seat's."""

    def setUp(self):
        self.saved = {k: os.environ.get(k) for k in ("YARD_IMAGE_LOCK", "TMPDIR", "HOME")}
        self.dir = Path(tempfile.mkdtemp(prefix="yard-codex-lock-")).resolve()
        os.environ.pop("YARD_IMAGE_LOCK", None)
        os.environ["HOME"] = str(self.dir / "home")

    def tearDown(self):
        for k, v in self.saved.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v
        tempfile.tempdir = None

    def test_two_seats_with_their_own_tmpdir_share_one_lock(self):
        seen = []
        for seat in ("a", "b"):
            (self.dir / seat).mkdir()
            os.environ["TMPDIR"] = str(self.dir / seat)
            tempfile.tempdir = None
            seen.append(codex_image.lock_path())
        self.assertEqual(seen[0], seen[1])
        self.assertFalse(str(seen[0]).startswith(str(self.dir / "a")))
        held = codex_image.image_lock(wait=False)
        self.assertIsNotNone(held)
        try:
            os.environ["TMPDIR"] = str(self.dir / "a")
            tempfile.tempdir = None
            self.assertIsNone(codex_image.image_lock(wait=False))
        finally:
            held.close()

    def test_whoever_has_waited_longest_paints_next(self):
        """Regression (2026-12-24): four painters waited on the lock itself; whoever was quickest had it when it came
        free, and one waited twenty minutes while others who had come later went before it."""
        os.environ["YARD_IMAGE_LOCK"] = str(self.dir / "fair.lock")
        line = self.dir / "fair.lock.line"
        line.mkdir()
        gone = subprocess.run([sys.executable, "-c", "import os; print(os.getpid())"], capture_output=True, text=True).stdout.strip()
        (line / f"{0:020d}-{gone}").write_text("a run that was killed while it waited")
        order = self.dir / "order"
        painter = ("import sys, time; sys.path.insert(0, sys.argv[1]); import codex_image; fh = codex_image.image_lock();"
                   " open(sys.argv[2], 'a').write(sys.argv[3]); time.sleep(0.1); fh.close()")
        held = codex_image.image_lock(wait=False)
        waiting = []
        try:
            for name in "abcd":
                waiting.append(subprocess.Popen([sys.executable, "-c", painter, str(Path(codex_image.__file__).parent), str(order), name], stderr=subprocess.DEVNULL))
                until = time.time() + 20
                while len([t for t in line.iterdir() if not t.name.endswith("-" + gone)]) < len(waiting) and time.time() < until:
                    time.sleep(0.02)
        finally:
            held.close()
        for p in waiting:
            self.assertEqual(p.wait(timeout=30), 0)
        self.assertEqual(order.read_text(), "abcd")
        self.assertEqual(list(line.iterdir()), [])

    def test_the_lock_named_by_the_environment_is_kept(self):
        os.environ["YARD_IMAGE_LOCK"] = str(self.dir / "mine.lock")
        self.assertEqual(codex_image.lock_path(), self.dir / "mine.lock")


class StandIn(unittest.TestCase):
    """The tool run against the stand-in, in a folder of the test's own: a home, a Codex home in it, and a repository."""

    def setUp(self):
        self.dir = Path(tempfile.mkdtemp(prefix="yard-codex-standin-")).resolve()
        self.home = self.dir / "home"
        self.codex = self.home / ".codex"
        self.repo = self.dir / "repo"
        (self.repo / ".git").mkdir(parents=True)
        self.codex.mkdir(parents=True)
        self.pids = self.dir / "pids"
        self.pids.mkdir()
        self.env = {**os.environ, "HOME": str(self.home), "CODEX_HOME": str(self.codex), "PATH": f"{STANDIN}{os.pathsep}{os.environ['PATH']}",
                    "YARD_IMAGE_LOCK": str(self.dir / "image.lock"), "FAKE_CODEX_PIDS": str(self.pids), "TMPDIR": str(self.dir)}
        self.saved = {k: os.environ.get(k) for k in self.env}
        os.environ.update(self.env)
        tempfile.tempdir = None
        self.codex_home = codex_image.CODEX_HOME
        codex_image.CODEX_HOME = self.codex
        self.started = []

    def tearDown(self):
        for p in self.started:
            if p.poll() is None:
                p.kill()
            p.wait()
        codex_image.CODEX_HOME = self.codex_home
        for k, v in self.saved.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v
        tempfile.tempdir = None

    def absolute(self, value):
        if isinstance(value, dict):
            return [x for v in value.values() for x in self.absolute(v)]
        if isinstance(value, list):
            return [x for v in value for x in self.absolute(v)]
        return [value] if isinstance(value, str) and (os.path.isabs(value) or str(self.home) in value) else []

    # Regression (ask T6-sidecar-paths): every provenance file named the account in a public repository.
    def test_a_picture_made_in_the_repository_records_no_absolute_path(self):
        ref = self.repo / "art-runs/yard-lamp/ref.png"
        ref.parent.mkdir(parents=True)
        ref.write_bytes(b"ref")
        out = self.repo / "art-runs/yard-lamp/raw/card.lamp.png"
        with redirect_stdout(io.StringIO()) as said:
            code = codex_image.main(["gen", "--prompt", "A lamp.", "--out", str(out), "--ref", str(ref), "--no-wait"])
        self.assertEqual(code, 0)
        self.assertEqual(json.loads(said.getvalue())["out"], "art-runs/yard-lamp/raw/card.lamp.png")
        meta = json.loads(Path(str(out) + ".json").read_text())
        self.assertEqual(self.absolute(meta), [])
        self.assertEqual((meta["out"], meta["refs"][0]["path"]), ("art-runs/yard-lamp/raw/card.lamp.png", "art-runs/yard-lamp/ref.png"))
        self.assertTrue(meta["session_rollout"].startswith("~/.codex/sessions/"), meta["session_rollout"])
        # Codex's own record held the picture a second time; it goes once the provenance stands.
        self.assertEqual(list(self.codex.glob("sessions/*/*/*/rollout-*.jsonl")), [])
        self.assertTrue(meta["raw_saved_path"].startswith("~/.codex/generated_images/"), meta["raw_saved_path"])

    # Regression, 2026-12-23: a picture was lost because the record of the one made beside it went while the records were being read.
    def test_a_record_that_goes_while_the_records_are_read_loses_no_picture(self):
        day = self.codex / "sessions/2026/12/23"
        day.mkdir(parents=True)
        mine = day / "rollout-b.jsonl"
        mine.write_text(json.dumps({"payload": {"cwd": str(self.repo)}}) + "\n")
        gone = str(day / "rollout-a.jsonl")
        with mock.patch.object(codex_image.glob, "glob", return_value=[gone, str(mine)]):
            self.assertEqual(codex_image.find_rollout(str(self.repo), 0), mine)

    def test_fix_mends_a_folder_written_before_and_changes_nothing_twice(self):
        raw = self.repo / "art-runs/yard-lamp/raw"
        raw.mkdir(parents=True)
        old = {"out": str(raw / "card.lamp.png"), "refs": [{"path": str(self.repo / "art-runs/yard-lamp/ref.png"), "sha256": "0"}],
               "session_rollout": str(self.codex / "sessions/2026/12/10/rollout-x.jsonl"), "error": f"no image made [{self.codex}/sessions/x.jsonl]", "width": 1}
        (raw / "card.lamp.png.json").write_text(json.dumps(old, indent=1) + "\n")
        (raw / "measures.jsonl").write_text(json.dumps({"path": str(raw / "card.lamp.png"), "colour": {"strong": 0.4}}) + "\n")
        with redirect_stdout(io.StringIO()) as said:
            paths.main(["fix", str(self.repo / "art-runs")])
        self.assertEqual(json.loads(said.getvalue().splitlines()[-1]), {"files": 2, "changed": 2})
        meta = json.loads((raw / "card.lamp.png.json").read_text())
        self.assertEqual(meta, {"out": "art-runs/yard-lamp/raw/card.lamp.png", "refs": [{"path": "art-runs/yard-lamp/ref.png", "sha256": "0"}],
                                "session_rollout": "~/.codex/sessions/2026/12/10/rollout-x.jsonl", "error": "no image made [~/.codex/sessions/x.jsonl]", "width": 1})
        self.assertEqual(json.loads((raw / "measures.jsonl").read_text())["path"], "art-runs/yard-lamp/raw/card.lamp.png")
        with redirect_stdout(io.StringIO()) as said:
            paths.main(["fix", str(self.repo / "art-runs")])
        self.assertEqual(json.loads(said.getvalue().splitlines()[-1]), {"files": 2, "changed": 0})

    def running(self):
        """The stand-in sessions of this test still running, by the pids they wrote as they started."""
        def alive(pid):
            try:
                os.kill(pid, 0)
                return True
            except ProcessLookupError:
                return False
        return sorted(int(p.name) for p in self.pids.iterdir() if alive(int(p.name)))

    def wait_for(self, n, seconds=30):
        t = time.time()
        while len(self.running()) < n and time.time() - t < seconds:
            time.sleep(0.1)
        return self.running()

    # Regression (ask T6-batch-orphans): a batch stopped with SIGTERM left its three sessions running with no parent.
    def test_a_stopped_batch_stops_the_sessions_it_started_and_releases_the_lock(self):
        jobs = self.dir / "jobs.json"
        jobs.write_text(json.dumps([{"prompt": f"picture {i}", "out": f"raw/p{i}.png"} for i in range(6)]))
        env = {**self.env, "FAKE_CODEX_SLEEP": "120"}
        batch = subprocess.Popen([sys.executable, str(HERE / "codex_image.py"), "batch", str(jobs), "-j", "3"], env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        self.started.append(batch)
        sessions = self.wait_for(3)
        self.assertEqual(len(sessions), 3)
        batch.send_signal(subprocess.signal.SIGTERM)
        out, _ = batch.communicate(timeout=60)
        left = self.running()
        for pid in left:  # the stand-ins this test started, by the pids they wrote
            os.kill(pid, subprocess.signal.SIGKILL)
        self.assertEqual(left, [], "the stopped batch left its sessions running")
        self.assertEqual(batch.returncode, 128 + subprocess.signal.SIGTERM)
        said = json.loads(out.strip().splitlines()[-1])
        self.assertEqual((said["stopped_by"], said["lock"]), ("SIGTERM", "released"))
        self.assertEqual(sorted(said["sessions_stopped"]), sessions)
        free = codex_image.image_lock(wait=False)
        self.assertIsNotNone(free)
        free.close()

    def test_a_batch_leaves_the_sessions_it_did_not_start_and_says_so(self):
        work = Path(tempfile.mkdtemp(prefix="codex-image-", dir=self.dir))
        other = subprocess.Popen([str(STANDIN / "codex"), "local", "exec", "-C", str(work), '{"prompt": "x", "transparent_background": false}'],
                                 env={**self.env, "FAKE_CODEX_SLEEP": "120"}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.started.append(other)
        self.wait_for(1)
        jobs = self.dir / "jobs.json"
        jobs.write_text(json.dumps([{"prompt": "picture", "out": "raw/p.png"}]))
        batch = subprocess.run([sys.executable, str(HERE / "codex_image.py"), "batch", str(jobs), "-j", "1"], env=self.env, capture_output=True, text=True, timeout=120)
        self.assertEqual(batch.returncode, 0, batch.stderr)
        # Another lane's image sessions may be running on this machine too: the line names this test's among them.
        self.assertRegex(batch.stderr, rf"image sessions? this run did not start (is|are) running \(pid ([0-9, ]*, )?{other.pid}(, [0-9, ]*)?\); it leaves them as they are")
        self.assertIsNone(other.poll())



if __name__ == "__main__":
    unittest.main()
