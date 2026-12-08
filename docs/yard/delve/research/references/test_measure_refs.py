#!/usr/bin/env python3
"""Tests for measure_refs.py: python3 test_measure_refs.py (stdlib unittest; numpy, scipy and Pillow as measure.py
needs them; node for the checks against pixels.ts and rules.ts)."""
import functools
import http.server
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import measure_refs as mr  # noqa: E402

CHECK = mr.MEASURE_PY.parent
NODE = shutil.which("node")


def node(js: str, **env) -> str:
    r = subprocess.run([NODE, "--input-type=module", "-e", js], capture_output=True, text=True, env={**os.environ, **env}, cwd=CHECK)
    if r.returncode != 0:
        raise AssertionError(r.stderr)
    return r.stdout.strip()


class Served:
    """A folder of fixture pictures served over HTTP on the loopback, so fetching runs as it does for real."""

    def __init__(self, folder: Path):
        handler = functools.partial(Quiet, directory=str(folder))
        self.server = http.server.ThreadingHTTPServer(("localhost", 0), handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)

    def __enter__(self):
        self.thread.start()
        host, port = self.server.server_address[:2]
        self.base = f"http://{host}:{port}/"
        return self

    def __exit__(self, *_):
        self.server.shutdown()
        self.server.server_close()


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def page(base, name):
    return {"kind": "page", "site": "fixture", "page": base, "image": base + name}


def ref(rid, pictures):
    return {"id": rid, "name": rid, "family": "block and voxel", "directions": [], "cite": "R0", "population": "fixture", "pictures": pictures}


class MeasureRefs(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="measure-refs-test-"))
        self.www = self.tmp / "www"
        self.www.mkdir()
        self.cache = self.tmp / "cache"
        self.log = io.StringIO()

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def picture(self, name, rgb, size=(192, 108)):
        Image.new("RGB", size, rgb).save(self.www / name)
        return name

    def run_measure(self, sources):
        f = mr.Fetcher(self.cache, pause=0, tries=1, log=self.log)
        return mr.measure_sources(sources, self.cache, workers=1, fetcher=f, today="2026-12-08")

    @unittest.skipUnless(NODE, "node is needed to run pixels.ts")
    def test_method_is_pixels_ts_method(self):
        got = node("const m = await import(process.env.P); console.log(m.method())", P=str(CHECK / "pixels.ts"))
        self.assertEqual(mr.method(), got)

    @unittest.skipUnless(NODE, "node is needed to run pixels.ts")
    def test_recorded_references_were_measured_by_todays_measure_py(self):
        recorded = json.loads((mr.HERE / "references.json").read_text())["method"]
        got = node("const m = await import(process.env.P); console.log(m.method())", P=str(CHECK / "pixels.ts"))
        self.assertEqual(recorded, got, "measure.py changed since references.json was measured: run measure_refs.py measure again")

    @unittest.skipUnless(NODE, "node is needed to run rules.ts")
    def test_spread_is_rules_ts_spread(self):
        fixtures = [[0.3, 0.1, 0.25, 0.7, 0.05], [5.0], [1.0, 2.0, 3.0, 4.0], [0.0, 0.0, 0.9, 0.12, 0.33, 0.33, 0.01, 0.6, 0.45, 0.2, 0.07]]
        js = "const r = await import(process.env.P); console.log(JSON.stringify(JSON.parse(process.env.X).map(r.spread)))"
        theirs = json.loads(node(js, P=str(CHECK / "rules.ts"), X=json.dumps(fixtures)))
        for xs, t in zip(fixtures, theirs):
            ours = mr.spread(xs)
            for k in ("mean", "p10", "median", "p90"):
                self.assertAlmostEqual(ours[k], t[k], places=12, msg=f"{k} of {xs}")

    def test_summary_weighs_references_alike(self):
        red = self.picture("red.png", (200, 30, 30))
        blues = [self.picture(f"blue{i}.png", (30, 60, 200)) for i in range(3)]
        with Served(self.www) as s:
            out = self.run_measure({"refs": [ref("one-red", [page(s.base, red)]), ref("three-blue", [page(s.base, b) for b in blues])]})
        reds = [r["mean"]["bands"]["red"] for r in out["refs"]]
        self.assertEqual([r["n"] for r in out["refs"]], [1, 3])
        self.assertAlmostEqual(out["summary"]["bands"]["red"]["mean"], sum(reds) / 2, places=9)
        self.assertGreater(out["summary"]["bands"]["red"]["mean"], 0.45)  # weighed by pictures it would be a quarter
        self.assertEqual(out["summary"]["n"], 2)

    def test_a_picture_not_fetched_lands_in_failed(self):
        good = self.picture("good.png", (30, 160, 60))
        with Served(self.www) as s:
            missing = page(s.base, "missing.png")
            out = self.run_measure({"refs": [ref("half-there", [page(s.base, good), missing]), ref("none-there", [page(s.base, "gone.png")])]})
        self.assertEqual([r["id"] for r in out["refs"]], ["half-there"])
        self.assertEqual(out["refs"][0]["n"], 1)
        failed = {(f["id"], f["source"]["image"]): f["why"] for f in out["failed"]}
        self.assertIn(("half-there", missing["image"]), failed)
        self.assertIn("HTTP 404", failed[("half-there", missing["image"])])
        self.assertEqual(len(out["failed"]), 2)

    def test_a_file_that_is_not_a_picture_lands_in_failed(self):
        (self.www / "page.png").write_text("<html>not a picture</html>")
        with Served(self.www) as s:
            out = self.run_measure({"refs": [ref("html", [page(s.base, "page.png")])]})
        self.assertEqual(out["refs"], [])
        self.assertIn("not a picture", out["failed"][0]["why"])

    def test_a_second_run_fetches_nothing_it_holds(self):
        name = self.picture("held.png", (220, 140, 40))
        with Served(self.www) as s:
            src = {"refs": [ref("held", [page(s.base, name)])]}
            first = self.run_measure(src)
        # the server is gone: the second run must read the cache alone
        second = self.run_measure(src)
        self.assertEqual(second["failed"], [])
        self.assertEqual(first["refs"][0]["mean"], second["refs"][0]["mean"])

    def test_orange_split_adds_up_to_the_orange_band(self):
        img = Image.new("RGB", (300, 100))
        for x0, rgb in ((0, (110, 60, 20)), (100, (200, 170, 130)), (200, (240, 140, 20))):  # brown, tan, vivid
            img.paste(rgb, (x0, 0, x0 + 100, 100))
        img.save(self.www / "oranges.png")
        with Served(self.www) as s:
            out = self.run_measure({"refs": [ref("oranges", [page(s.base, "oranges.png")])]})
        p = out["refs"][0]["pictures"][0]
        o = p["orange"]
        self.assertAlmostEqual(o["brown"] + o["tan"] + o["vivid"], p["colour"]["bands"]["orange"], delta=3e-4)
        for k in ("brown", "tan", "vivid"):
            self.assertGreater(o[k], 0.25, k)

    def test_both_edge_kinds_and_the_upscale_mark(self):
        small = self.picture("small.png", (40, 40, 160), size=(640, 360))
        with Served(self.www) as s:
            out = self.run_measure({"refs": [ref("small", [page(s.base, small)])]})
        p = out["refs"][0]["pictures"][0]
        self.assertEqual(set(p["edges"]), {"picture", "plate", "band"})
        self.assertTrue(p["upscaled"])
        self.assertEqual(p["size"], [640, 360])


if __name__ == "__main__":
    unittest.main()
