#!/usr/bin/env python3
"""Tests for measure_refs.py: python3 test_measure_refs.py (stdlib unittest; numpy, scipy and Pillow as measure.py
needs them; node for the checks against pixels.ts and rules.ts)."""
import functools
import http.server
import io
import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import unittest
import urllib.parse
from pathlib import Path
from unittest import mock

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
    """A folder of fixture pictures served over HTTP on the loopback, so fetching runs as it does for real. Its
    `api/` folder answers the Commons and store APIs (see Api)."""

    def __init__(self, folder: Path):
        handler = functools.partial(Api, directory=str(folder))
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


class Api(Quiet):
    """/commons answers with api/commons-<iiurlwidth>.json, /steam with api/steam-<appids>.json; the rest are files."""

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        if u.path not in ("/commons", "/steam"):
            return super().do_GET()
        q = dict(urllib.parse.parse_qsl(u.query))
        body = (Path(self.directory) / "api" / f"{u.path[1:]}-{q.get('iiurlwidth') or q.get('appids')}.json").read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def measure_py(path: Path):
    """measure.py's own picture and plate lines for one file, run directly: the numbers a reference must carry."""
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump([{"path": str(path), "kind": "picture"}, {"path": str(path), "kind": "plate"}], f)
    try:
        out = subprocess.run([sys.executable, "-I", str(mr.MEASURE_PY), "measure", f.name], capture_output=True, text=True, check=True).stdout
    finally:
        os.unlink(f.name)
    pic, plate = (json.loads(line) for line in out.splitlines())
    return pic, plate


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
        # The fourth stripe is an orange hue at C* 14.3: muted to measure.py, so in neither the band nor the split.
        # orange_split keeps its own copy of measure.py's saturation rule; this stripe breaks the sum if either moves.
        img = Image.new("RGB", (400, 100))
        for x0, rgb in ((0, (110, 60, 20)), (100, (200, 170, 130)), (200, (240, 140, 20)), (300, (150, 130, 110))):  # brown, tan, vivid, dull
            img.paste(rgb, (x0, 0, x0 + 100, 100))
        img.save(self.www / "oranges.png")
        with Served(self.www) as s:
            out = self.run_measure({"refs": [ref("oranges", [page(s.base, "oranges.png")])]})
        p = out["refs"][0]["pictures"][0]
        o = p["orange"]
        self.assertEqual(p["colour"]["bands"]["orange"], 0.75)
        self.assertAlmostEqual(o["brown"] + o["tan"] + o["vivid"], p["colour"]["bands"]["orange"], delta=3e-4)
        for k in ("brown", "tan", "vivid"):
            self.assertGreater(o[k], 0.2, k)

    def test_both_edge_kinds_and_the_upscale_mark(self):
        # 640 x 360 is enlarged 3 times to cover 1920 x 1080; 1847 x 1039 by 4%, under the mark; 1811 x 1019 by 6%, over it.
        sizes = {"small": (640, 360), "four": (1847, 1039), "six": (1811, 1019)}
        names = {k: self.picture(f"{k}.png", (40, 40, 160), size=v) for k, v in sizes.items()}
        with Served(self.www) as s:
            out = self.run_measure({"refs": [ref(k, [page(s.base, names[k])]) for k in sizes]})
        ps = {r["id"]: r["pictures"][0] for r in out["refs"]}
        self.assertEqual(set(ps["small"]["edges"]), {"picture", "plate", "band"})
        self.assertEqual({k: p["size"] for k, p in ps.items()}, {k: list(v) for k, v in sizes.items()})
        self.assertEqual({k: p["upscaled"] for k, p in ps.items()}, {"small": True, "four": False, "six": True})

    def stripes(self, name):
        """1920 x 1080: 8 px stripes of red and near-black above row 400 and from row 912, flat orange between, so the
        figure band (rows 430 to 880) holds no edge while the whole plate holds many."""
        img = Image.new("RGB", (1920, 1080), (240, 140, 20))
        for y in range(0, 1080, 8):
            if not 400 <= y < 912:
                img.paste((220, 30, 30) if y // 8 % 2 else (10, 10, 10), (0, y, 1920, y + 8))
        img.save(self.www / name)
        return name

    def split(self, name):
        """640 x 360: a black third and a blue rest, enlarged to cover the plate."""
        img = Image.new("RGB", (640, 360), (30, 60, 200))
        img.paste((0, 0, 0), (0, 0, 200, 360))
        img.save(self.www / name)
        return name

    def test_a_reference_carries_measure_py_s_numbers_and_the_summary_spreads_them(self):
        with Served(self.www) as s:
            out = self.run_measure({"refs": [ref("stripes", [page(s.base, self.stripes("stripes.png"))]), ref("split", [page(s.base, self.split("split.png"))])]})
        for r in out["refs"]:
            p = r["pictures"][0]
            pic, plate = measure_py(mr.picture_path(self.cache, p["source"]))
            self.assertEqual(p["colour"], pic["colour"], r["id"])
            self.assertEqual(p["edges"], {"picture": pic["edges"]["edge_share"], "plate": plate["edges"]["edge_share"], "band": plate["edges"]["edge_share_band"]}, r["id"])
            c, m = pic["colour"], r["mean"]
            self.assertEqual([m[k] for k in ("chroma", "black", "saturated", "L_mean")], [c[k] for k in ("chroma", "black", "saturated", "L_mean")], r["id"])
            self.assertAlmostEqual(m["redOrange"], c["bands"]["red"] + c["bands"]["orange"], places=4)
            self.assertEqual(m["edges"], p["edges"], r["id"])
        stripes, split = out["refs"]
        # Pinned apart from measure.py: each of these tells two fields apart that a slip could swap.
        e = stripes["pictures"][0]["edges"]
        self.assertEqual(e["band"], 0.0)
        self.assertGreater(e["plate"], 0.1)
        self.assertNotEqual(e["picture"], e["plate"])
        self.assertEqual([r["pictures"][0]["upscaled"] for r in out["refs"]], [False, True])
        m = stripes["mean"]
        self.assertGreater(m["redOrange"], m["bands"]["red"] + 0.3)
        self.assertGreater(m["chroma"], 30)
        self.assertGreater(abs(split["mean"]["black"] - split["mean"]["saturated"]), 0.2)
        ms = [r["mean"] for r in out["refs"]]
        fields = {"chroma": ("chroma",), "black": ("black",), "saturated": ("saturated",), "redOrange": ("redOrange",),
                  "edgePicture": ("edges", "picture"), "edgePlate": ("edges", "plate"), "edgeBand": ("edges", "band")}
        for key, path in fields.items():
            values = [functools.reduce(lambda d, k: d[k], path, m) for m in ms]
            self.assertEqual(out["summary"][key], mr.spread(values), key)
            self.assertNotEqual(values[0], values[1], key)

    def test_orange_split_cuts_at_l_45_and_c_35(self):
        img = Image.new("RGB", (400, 100))
        # L* 44.6 and C* 28.0: brown; L* 45.4, C* 28.0: tan; L* 60.0, C* 34.6: tan; L* 60.0, C* 35.4: vivid.
        for x0, rgb in ((0, (137, 97, 64)), (100, (143, 97, 69)), (200, (187, 133, 91)), (300, (177, 138, 84))):
            img.paste(rgb, (x0, 0, x0 + 100, 100))
        img.save(self.www / "edges-of-orange.png")
        with Served(self.www) as s:
            out = self.run_measure({"refs": [ref("edges-of-orange", [page(s.base, "edges-of-orange.png")])]})
        p = out["refs"][0]["pictures"][0]
        self.assertEqual(p["colour"]["bands"]["orange"], 1.0)
        self.assertEqual(p["orange"], {"brown": 0.25, "tan": 0.5, "vivid": 0.25})

    def test_spread_is_the_exponent_of_the_band_entropy(self):
        none = dict.fromkeys(mr.BANDS, 0.0)
        self.assertEqual(mr.hue_spread(none), 0.0)
        self.assertEqual(mr.hue_spread({**none, "red": 0.2}), 1.0)
        self.assertAlmostEqual(mr.hue_spread({**none, "red": 0.3, "blue": 0.1}), math.exp(-(0.75 * math.log(0.75) + 0.25 * math.log(0.25))), places=12)
        self.assertAlmostEqual(mr.hue_spread(dict.fromkeys(mr.BANDS, 0.05)), 12.0, places=9)

    def test_dominant_takes_the_first_of_equal_bands_as_rules_ts_does(self):
        fixtures = [{"red": 0.2, "blue": 0.2}, {"orange": 0.3, "azure": 0.3, "red": 0.1}, {"rose": 0.1}, {}]
        full = [{**dict.fromkeys(mr.BANDS, 0.0), **f} for f in fixtures]
        self.assertEqual([mr.dominant(b) for b in full], ["red", "orange", "rose", "red"])
        if NODE:
            js = "const r = await import(process.env.P); console.log(JSON.stringify(JSON.parse(process.env.X).map(r.dominant)))"
            self.assertEqual(json.loads(node(js, P=str(CHECK / "rules.ts"), X=json.dumps(full))), ["red", "orange", "rose", "red"])

    def test_round_zero_s_values_ride_with_a_reference_it_measured(self):
        zero = self.tmp / "round-zero.json"
        row = {"cite": "R1", "name": "old", "dominant": "blue", "top3": [["blue", 90]], "spread": 1.2, "redOrange": 0.04, "black": 0.66, "L_mean": 20}
        zero.write_text(json.dumps({"refs": {"old": row}}))
        blue = self.picture("blue.png", (30, 60, 200))
        with Served(self.www) as s, mock.patch.object(mr, "ROUND_ZERO", zero):
            out = self.run_measure({"refs": [ref("old", [page(s.base, blue)]), ref("new", [page(s.base, blue)])]})
        self.assertEqual([r["roundZero"] for r in out["refs"]], [{"dominant": "blue", "redOrange": 0.04, "black": 0.66, "L_mean": 20}, None])

    def test_commons_is_fetched_1920_wide_and_640_wide_as_round_zero_s_control(self):
        self.picture("w1920.png", (30, 60, 200), size=(1920, 1080))
        self.picture("w640.png", (30, 60, 200), size=(640, 360))
        (self.www / "api").mkdir()
        src = {"kind": "commons", "title": "File:Fixture.png"}
        with Served(self.www) as s, mock.patch.object(mr, "COMMONS_API", s.base + "commons"):
            for w in (1920, 640):
                info = {"url": s.base + "original.png", "width": 4000, "height": 2250, "thumburl": f"{s.base}w{w}.png"}
                (self.www / "api" / f"commons-{w}.json").write_text(json.dumps({"query": {"pages": {"7": {"imageinfo": [info]}}}}))
            f = mr.Fetcher(self.cache, pause=0, tries=1, log=self.log)
            paths = [f.fetch(src), f.fetch(src, thumbs=True)]
        sizes = []
        for p in paths:
            with Image.open(p) as im:
                sizes.append(im.size)
        self.assertEqual(sizes, [(1920, 1080), (640, 360)])

    def test_a_store_screenshot_is_found_by_its_pinned_file_not_its_position(self):
        self.picture("ss_aaa.1920x1080.jpg", (200, 30, 30), size=(1920, 1080))
        self.picture("ss_bbb.1920x1080.jpg", (30, 60, 200), size=(1280, 720))
        (self.www / "api").mkdir()
        # Written when ss_bbb stood first (id 0); the store has since put ss_aaa before it.
        src = {"kind": "steam", "appid": 7, "id": 0, "file": "ss_bbb"}
        with Served(self.www) as s, mock.patch.object(mr, "STEAM_API", s.base + "steam"):
            shots = [{"id": i, "path_thumbnail": f"{s.base}{n}.600x338.jpg", "path_full": f"{s.base}{n}.1920x1080.jpg"} for i, n in enumerate(("ss_aaa", "ss_bbb"))]
            (self.www / "api" / "steam-7.json").write_text(json.dumps({"7": {"success": True, "data": {"screenshots": shots}}}))
            path = mr.Fetcher(self.cache, pause=0, tries=1, log=self.log).fetch(src)
        with Image.open(path) as im:
            self.assertEqual(im.size, (1280, 720))

    def test_a_picture_measure_py_cannot_read_lands_in_failed(self):
        good = self.picture("good.png", (30, 160, 60))
        with Served(self.www) as s:
            bad = page(s.base, "never-fetched.png")
            held = mr.picture_path(self.cache, bad)
            held.parent.mkdir(parents=True)
            held.write_bytes(b"not a picture, though the cache holds it")
            out = self.run_measure({"refs": [ref("one-bad", [page(s.base, good), bad])]})
        self.assertEqual(out["refs"][0]["n"], 1)
        self.assertEqual([f["source"] for f in out["failed"]], [bad])
        self.assertIn("measure.py could not read it", out["failed"][0]["why"])


def made_picture(bands, black, orange=(0.0, 0.0, 0.0), edges=(0.1, 0.2, 0.05)):
    """A measured picture as `measure` records it, with no pixels behind it: the printers read only these fields."""
    full = {**dict.fromkeys(mr.BANDS, 0.0), **bands}
    colour = {"bands": full, "saturated": round(sum(full.values()), 4), "black": black, "chroma": 20.0, "L_mean": 50.0}
    return {"source": {"kind": "page"}, "colour": colour, "orange": dict(zip(("brown", "tan", "vivid"), orange)),
            "edges": dict(zip(("picture", "plate", "band"), edges)), "upscaled": False}


def made_ref(rid, family, pictures, zero=None, medium=None):
    r = {"id": rid, "name": rid, "family": family, "directions": [], "cite": "R1", "population": "fixture", "n": len(pictures),
         "pictures": pictures, "mean": mr.ref_mean(pictures), "roundZero": zero}
    return {**r, "medium": medium} if medium else r


class Printers(unittest.TestCase):
    """table, table --orange, compare and counts on made-up references: what look.md and research.md print from."""

    def setUp(self):
        # Alpha: blue-led; red plus orange 15 points against red's 10; two pictures whose orange splits differ.
        alpha = [made_picture({"red": 0.10, "orange": 0.05, "blue": 0.30, "green": 0.20, "yellow": 0.01}, 0.60, (0.01, 0.02, 0.0)),
                 made_picture({"red": 0.10, "orange": 0.05, "blue": 0.30, "green": 0.20, "yellow": 0.01}, 0.60, (0.03, 0.04, 0.02))]
        z = lambda dom, ro, bl: {"dominant": dom, "redOrange": ro, "black": bl, "L_mean": 50}  # noqa: E731
        self.data = {"refs": [
            # Round 0 had Alpha's red plus orange 4 points lower: flagged.
            made_ref("Alpha", "block and voxel", alpha, z("blue", 0.11, 0.60)),
            # Beta: just under the dark cut. Round 0 had it 2 points off on both: not flagged.
            made_ref("Beta", "card and tactics", [made_picture({"orange": 0.30}, 0.4449)], z("orange", 0.28, 0.4249)),
            # Delta: on the dark cut. Round 0 had its near-black 4 points lower: flagged.
            made_ref("Delta", "dig and night", [made_picture({"red": 0.30}, 0.445)], z("red", 0.30, 0.405)),
            # A print set is no game: counted apart, whatever its near-black.
            made_ref("Prints", "paper, print, wood", [made_picture({"azure": 0.2}, 0.9)], medium="prints"),
        ], "failed": []}
        self.data["summary"] = mr.summarise(self.data["refs"])

    def test_a_reference_mean_weighs_its_pictures_alike_on_every_orange_part(self):
        self.assertEqual(self.data["refs"][0]["mean"]["orange"], {"brown": 0.02, "tan": 0.03, "vivid": 0.01})

    def test_table_prints_red_plus_orange_and_the_three_largest_bands(self):
        rows = mr.table(self.data).splitlines()
        alpha = next(r for r in rows if r.startswith("| Block and voxel | Alpha"))
        bands = self.data["refs"][0]["mean"]["bands"]
        self.assertEqual(alpha, f"| Block and voxel | Alpha [R1] | 2 site | blue | blue 45; green 30; red 15 | {mr.spread_label(mr.hue_spread(bands))} | "
                                "15% | 60% | 50 | 20.0 | 10.0 / 20.0 / 5.0 |")
        self.assertEqual([r.split(" | ")[1] for r in rows[2:6]], ["Alpha [R1]", "Delta [R1]", "Prints [R1]", "Beta [R1]"])

    def test_the_orange_table_prints_each_part(self):
        self.assertEqual(mr.orange_table(self.data, {"Alpha"}).splitlines()[2], "| Alpha | 2 | 3 | 1 | 5 |")

    def test_compare_flags_a_move_of_more_than_3_points(self):
        out = mr.compare(self.data).splitlines()
        flags = {r.split(" | ")[0][2:]: r.split(" | ")[-1].rstrip(" |") for r in out[2:5]}
        self.assertEqual(flags, {"Alpha": "red+orange", "Beta": "-", "Delta": "near-black"})
        self.assertEqual(out[-1], "2 of 3 flagged.")

    def test_counts_cut_near_black_at_44_5_percent(self):
        out = mr.counts(self.data).splitlines()
        self.assertEqual(out[0], "references 4: games 3, photograph and print sets 1; pictures 5; failed 0")
        self.assertEqual(out[1], "warm-led games (dominant red or orange): 2 of 3: Beta, Delta")
        self.assertEqual(out[2], "dark games (near-black 44.5% or more): 2 of 3, 1 of them warm-led: Alpha, Delta")

    def test_look_md_holds_the_table_as_printed(self):
        data = json.loads((mr.HERE / "references.json").read_text())
        look = (mr.HERE.parent / "look.md").read_text()
        missing = [line for line in mr.table(data).splitlines() if line not in look]
        self.assertEqual(missing, [], "look.md's measures table is not table's output: print it again with measure_refs.py table")


if __name__ == "__main__":
    unittest.main()
