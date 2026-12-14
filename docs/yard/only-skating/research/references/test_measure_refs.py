#!/usr/bin/env python3
"""Tests for measure_refs.py: python3 test_measure_refs.py (stdlib unittest; numpy, scipy and Pillow as measure.py
needs them; node for the checks against pixels.ts and rules.ts). last-train's tests, kept, with only-skating's six
families: a family outside the six is refused; fetch and measure refuse to run with no cache named; references.json
carries measure's seal and no address; and, with $ONLY_SKATING_REF_CACHE set, one reference of each family measured
again gives the recorded values."""
import functools
import hashlib
import http.server
import importlib.util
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
from contextlib import redirect_stderr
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


def lab_ref(rgb):
    """CIELAB D65 of one 8-bit sRGB colour, from the published formulas, written apart from measure.py."""
    def lin(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (lin(float(c)) for c in rgb)
    x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047
    y = 0.2126729 * r + 0.7151522 * g + 0.0721750 * b
    z = (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > (6 / 29) ** 3 else t / (3 * (6 / 29) ** 2) + 4 / 29  # noqa: E731
    L, a, bb = 116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))
    return L, math.hypot(a, bb)


class Api(http.server.SimpleHTTPRequestHandler):
    """/steam answers with api/steam-<appids>.json; /commons answers every title of a request ("A|B", as the API
    takes them) with the page in api/commons-<sha1 of the title>.json, or a missing page when there is none (no such
    file); everything else is a file of the folder. The server keeps each width and each title list Commons is asked
    for."""

    def log_message(self, *_):
        pass

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        if u.path not in ("/commons", "/steam"):
            return super().do_GET()
        q = dict(urllib.parse.parse_qsl(u.query))
        api = Path(self.directory) / "api"
        if u.path == "/commons":
            self.server.widths.append(q.get("iiurlwidth"))
            titles = q["titles"].split("|")
            self.server.asked.append(titles)
            pages = {}
            for n, t in enumerate(titles):
                f = api / f"commons-{hashlib.sha1(t.encode()).hexdigest()}.json"
                pages[str(-1 - n)] = json.loads(f.read_text()) if f.exists() else {"title": t, "missing": ""}
            body = json.dumps({"query": {"pages": pages}}).encode()
        else:
            f = api / f"steam-{q['appids']}.json"
            body = f.read_bytes() if f.exists() else b"{}"
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


class Served:
    """A folder of fixture pictures served over HTTP on the loopback, with the store's and Commons' APIs patched to
    it, so fetching runs as it does for real."""

    def __init__(self, folder: Path):
        self.folder = folder
        (folder / "api").mkdir(exist_ok=True)
        self.server = http.server.ThreadingHTTPServer(("localhost", 0), functools.partial(Api, directory=str(folder)))
        self.server.widths = []
        self.server.asked = []
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)

    def __enter__(self):
        self.thread.start()
        host, port = self.server.server_address[:2]
        self.base = f"http://{host}:{port}/"
        self.patches = [mock.patch.object(mr, "STEAM_API", self.base + "steam"), mock.patch.object(mr, "COMMONS_API", self.base + "commons")]
        for p in self.patches:
            p.start()
        return self

    def __exit__(self, *_):
        for p in self.patches:
            p.stop()
        self.server.shutdown()
        self.server.server_close()

    def steam(self, appid: int, files):
        """The store's list for an app: each file served as ss_<name>.1920x1080.jpg; the sources, in list order."""
        shots = [{"id": i, "path_thumbnail": f"{self.base}{f}.600x338.jpg", "path_full": f"{self.base}{f}.1920x1080.jpg"} for i, f in enumerate(files)]
        (self.folder / "api" / f"steam-{appid}.json").write_text(json.dumps({str(appid): {"success": True, "data": {"screenshots": shots}}}))
        return [{"kind": "steam", "appid": appid, "id": i, "file": f} for i, f in enumerate(files)]

    def commons(self, title: str, served_as: str, width: int):
        """A Commons file whose original is `width` wide; its 1920 px thumbnail is the served file `served_as`."""
        info = {"url": self.base + "original.png", "width": width, "height": width // 2, "thumburl": self.base + served_as}
        key = hashlib.sha1(title.encode()).hexdigest()
        (self.folder / "api" / f"commons-{key}.json").write_text(json.dumps({"title": title, "imageinfo": [info]}))
        return {"kind": "commons", "title": title}


def ref(rid, pictures, family="the finish"):
    return {"id": rid, "name": rid, "family": family, "directions": [], "cite": "R1", "population": "fixture", "pictures": pictures}


def sources(*refs):
    return {"game": "only-skating", "written": "2026-12-13", "refs": list(refs)}


class Fixtures(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="only-skating-measure-refs-test-"))
        self.www = self.tmp / "www"
        self.www.mkdir()
        self.cache = self.tmp / "cache"
        self.log = io.StringIO()

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def flat(self, name, rgb, size=(192, 108)):
        Image.new("RGB", size, rgb).save(self.www / name)

    def shot(self, name, img: Image.Image):
        """Save a picture as a store screenshot is served."""
        img.save(self.www / f"{name}.1920x1080.jpg", format="PNG")

    def fetcher(self):
        return mr.Fetcher(self.cache, pause=0, tries=1, log=self.log)

    def run_measure(self, srcs):
        return mr.measure_sources(srcs, self.cache, workers=1, fetcher=self.fetcher(), today="2026-12-10")


RED, ORANGE, NEAR_BLACK = (200, 30, 30), (220, 120, 20), (10, 10, 10)
BLUE, WHITE = (30, 60, 200), (240, 240, 240)


def stripes_300():
    """300 x 200, three upright stripes 100 px wide: red, orange, near-black. Small enough that measure.py neither
    shrinks it for colour (512 px) nor resamples it for picture edges (300 px wide), so every number is known: a third
    red, a third orange, a third near-black, and two steps of 2 edge columns each, 4 of 300."""
    img = Image.new("RGB", (300, 200), NEAR_BLACK)
    img.paste(RED, (0, 0, 100, 200))
    img.paste(ORANGE, (100, 0, 200, 200))
    return img


def bands_1080():
    """1920 x 1080, so the plate is not resampled: blue, a white band from row 430 to row 654, blue again. Each step
    puts 2 edge rows: rows 429, 430, 654 and 655, so 4 of 1080 rows over the plate and 3 of the 450 band rows."""
    img = Image.new("RGB", (1920, 1080), BLUE)
    img.paste(WHITE, (0, 430, 1920, 655))
    return img


class KnownValues(Fixtures):
    """Synthetic pictures of known colour and edges give known numbers, pinned apart from measure.py."""

    def setUp(self):
        super().setUp()
        self.shot("ss_aaa", stripes_300())
        self.shot("ss_bbb", bands_1080())
        with Served(self.www) as s:
            a, b = s.steam(11, ["ss_aaa", "ss_bbb"])
            self.out = self.run_measure(sources(ref("stripes", [a]), ref("bands", [b]), ref("both", [a, b])))
        self.refs = {r["id"]: r for r in self.out["refs"]}

    def test_colour_of_the_stripes(self):
        m = self.refs["stripes"]["mean"]
        (lr, cr), (lo, co), (lk, ck) = (lab_ref(c) for c in (RED, ORANGE, NEAR_BLACK))
        self.assertLess(lk, 20)  # the third stripe is near-black by measure.py's own line
        self.assertAlmostEqual(m["chroma"], (cr + co + ck) / 3, delta=0.05)
        self.assertAlmostEqual(m["L_mean"], (lr + lo + lk) / 3, delta=0.05)
        self.assertAlmostEqual(m["black"], 1 / 3, delta=1e-3)
        self.assertAlmostEqual(m["saturated"], 2 / 3, delta=1e-3)
        self.assertAlmostEqual(m["bands"]["red"], 1 / 3, delta=1e-3)
        self.assertAlmostEqual(m["bands"]["orange"], 1 / 3, delta=1e-3)
        self.assertAlmostEqual(m["redOrange"], 2 / 3, delta=1e-3)
        self.assertEqual(m["dominant"], "red")  # red and orange tie; the first band wins, as rules.ts reads it

    def test_edges_of_the_stripes_and_the_bands(self):
        self.assertEqual(self.refs["stripes"]["pictures"][0]["edges"]["picture"], round(4 / 300, 4))
        e = self.refs["bands"]["pictures"][0]["edges"]
        self.assertEqual(e["plate"], round(4 / 1080, 4))
        self.assertEqual(e["band"], round(3 / 450, 4))
        self.assertEqual([r["pictures"][0]["upscaled"] for r in (self.refs["stripes"], self.refs["bands"])], [True, False])

    def test_colour_of_the_bands(self):
        m = self.refs["bands"]["mean"]
        self.assertAlmostEqual(m["bands"]["blue"], 855 / 1080, delta=0.01)  # the box filter blends the two step rows
        self.assertAlmostEqual(m["redOrange"], 0.0, delta=1e-4)
        self.assertEqual(m["black"], 0.0)
        self.assertEqual(m["dominant"], "blue")

    def test_a_reference_weighs_its_pictures_alike(self):
        both, a, b = (self.refs[k]["mean"] for k in ("both", "stripes", "bands"))
        for k in ("chroma", "black", "redOrange"):
            self.assertAlmostEqual(both[k], (a[k] + b[k]) / 2, delta=0.006, msg=k)
        for k in ("picture", "plate", "band"):
            self.assertAlmostEqual(both["edges"][k], (a["edges"][k] + b["edges"][k]) / 2, delta=1e-4, msg=k)

    def test_the_summary_spreads_each_reference_once(self):
        ms = [r["mean"] for r in self.out["refs"]]
        fields = {"chroma": ("chroma",), "black": ("black",), "saturated": ("saturated",), "redOrange": ("redOrange",),
                  "edgePicture": ("edges", "picture"), "edgePlate": ("edges", "plate"), "edgeBand": ("edges", "band")}
        for key, path in fields.items():
            values = [functools.reduce(lambda d, k: d[k], path, m) for m in ms]
            self.assertEqual(self.out["summary"][key], mr.spread(values), key)
            self.assertEqual(len(set(values)), 3, key)  # three different values, so a swapped field shows
        self.assertEqual(self.out["summary"]["n"], 3)
        self.assertEqual(self.out["game"], "only-skating")
        self.assertEqual(self.out["failed"], [])


class Fetching(Fixtures):
    def test_summary_weighs_references_alike(self):
        self.flat("red.png", (200, 30, 30))
        for i in range(3):
            self.shot(f"ss_b{i}", Image.new("RGB", (192, 108), (30, 60, 200)))
        with Served(self.www) as s:
            red = s.commons("File:Red.png", "red.png", 4000)
            blues = s.steam(5, ["ss_b0", "ss_b1", "ss_b2"])
            out = self.run_measure(sources(ref("one-red", [red]), ref("three-blue", blues)))
        reds = [r["mean"]["bands"]["red"] for r in out["refs"]]
        self.assertEqual([r["n"] for r in out["refs"]], [1, 3])
        self.assertAlmostEqual(out["summary"]["bands"]["red"]["mean"], sum(reds) / 2, places=9)
        self.assertGreater(out["summary"]["bands"]["red"]["mean"], 0.45)  # weighed by pictures it would be a quarter

    def test_a_picture_not_fetched_lands_in_failed(self):
        self.shot("ss_600d", Image.new("RGB", (192, 108), (30, 160, 60)))
        with Served(self.www) as s:
            good = s.steam(9, ["ss_600d"])[0]
            gone = {"kind": "steam", "appid": 9, "id": 1, "file": "ss_dead"}  # no longer in the store's list
            no_file = {"kind": "commons", "title": "File:Nothing here.jpg"}  # Commons has no such file
            broken = s.commons("File:Broken.jpg", "missing.jpg", 4000)  # listed, but its picture is a 404
            out = self.run_measure(sources(ref("half-there", [good, gone]), ref("none-there", [no_file, broken])))
        self.assertEqual([r["id"] for r in out["refs"]], ["half-there"])
        self.assertEqual(out["refs"][0]["n"], 1)
        why = {json.dumps(f["source"], sort_keys=True): f["why"] for f in out["failed"]}
        self.assertEqual(len(why), 3)
        self.assertIn("no longer listed", why[json.dumps(gone, sort_keys=True)])
        self.assertIn("no such file", why[json.dumps(no_file, sort_keys=True)])
        self.assertIn("HTTP 404", why[json.dumps(broken, sort_keys=True)])

    def test_a_file_that_is_not_a_picture_lands_in_failed(self):
        (self.www / "ss_0bad.1920x1080.jpg").write_text("<html>not a picture</html>")
        with Served(self.www) as s:
            out = self.run_measure(sources(ref("html", s.steam(3, ["ss_0bad"]))))
        self.assertEqual(out["refs"], [])
        self.assertIn("not a picture", out["failed"][0]["why"])

    def test_a_picture_measure_py_cannot_read_lands_in_failed(self):
        self.shot("ss_f1e", Image.new("RGB", (192, 108), (30, 160, 60)))
        with Served(self.www) as s:
            good = s.steam(4, ["ss_f1e"])[0]
            bad = {"kind": "commons", "title": "File:Never fetched.jpg"}
            held = mr.picture_path(self.cache, bad)
            held.parent.mkdir(parents=True)
            held.write_bytes(b"not a picture, though the cache holds it")
            out = self.run_measure(sources(ref("one-bad", [good, bad])))
        self.assertEqual(out["refs"][0]["n"], 1)
        self.assertEqual([f["source"] for f in out["failed"]], [bad])
        self.assertIn("measure.py could not read it", out["failed"][0]["why"])

    def test_a_second_run_fetches_nothing_it_holds(self):
        self.shot("ss_c0de", Image.new("RGB", (192, 108), (220, 140, 40)))
        with Served(self.www) as s:
            src = sources(ref("held", s.steam(8, ["ss_c0de"])))
            first = self.run_measure(src)
        # the server is gone: the second run must read the cache alone
        second = self.run_measure(src)
        self.assertEqual(second["failed"], [])
        self.assertEqual(first["refs"][0]["mean"], second["refs"][0]["mean"])

    def test_a_store_screenshot_is_found_by_its_pinned_file_not_its_position(self):
        self.shot("ss_aaa", Image.new("RGB", (1920, 1080), (200, 30, 30)))
        self.shot("ss_bbb", Image.new("RGB", (1280, 720), (30, 60, 200)))
        with Served(self.www) as s:
            s.steam(7, ["ss_aaa", "ss_bbb"])
            # written when ss_bbb stood first (id 0); the store has since put ss_aaa before it
            path = self.fetcher().fetch({"kind": "steam", "appid": 7, "id": 0, "file": "ss_bbb"})
        with Image.open(path) as im:
            self.assertEqual(im.size, (1280, 720))

    def test_commons_is_fetched_1920_wide_or_whole_when_smaller(self):
        self.flat("w1920.png", (30, 60, 200), size=(1920, 1080))
        self.flat("original.png", (30, 60, 200), size=(1200, 600))
        with Served(self.www) as s:
            big = s.commons("File:Big.png", "w1920.png", 4000)
            small = s.commons("File:Small.png", "w1920.png", 1200)  # narrower than 1920: the original is fetched
            paths = [self.fetcher().fetch(big), self.fetcher().fetch(small)]
        sizes = []
        for p in paths:
            with Image.open(p) as im:
                sizes.append(im.size)
        self.assertEqual(sizes, [(1920, 1080), (1200, 600)])
        # Regression (T1 r2 verifier finding 5, 2026-12-10): the served API ignored the width asked, so fetching at
        # 1,280 px passed. Commons is asked for the width of measure.py's plate, every time it is asked.
        self.assertTrue(s.server.widths)
        self.assertEqual(set(s.server.widths), {str(mr.measure_module().W)})

    def test_commons_is_asked_for_many_files_in_one_request(self):
        # Commons answers fast anonymous clients with HTTP 429 (2026-12-13, about 45 s a time): a run of 127 files
        # asked one by one stalled. One request names every title the cache lacks, a file it holds is not asked for,
        # and a title Commons does not have still lands in failed.
        for i in range(3):
            self.flat(f"c{i}.png", (30, 60 + 40 * i, 200), size=(400, 300))
        with Served(self.www) as s:
            have = [s.commons(f"File:C{i}.png", f"c{i}.png", 4000) for i in range(3)]
            held = s.commons("File:Held.png", "c0.png", 4000)
            path = mr.picture_path(self.cache, held)
            path.parent.mkdir(parents=True)
            path.write_bytes((self.www / "c0.png").read_bytes())
            gone = {"kind": "commons", "title": "File:Not there.png"}
            out = self.run_measure(sources(ref("three", have), ref("held", [held]), ref("gone", [gone])))
        self.assertEqual(s.server.asked, [["File:C0.png", "File:C1.png", "File:C2.png", "File:Not there.png"]])
        self.assertEqual([(r["id"], r["n"]) for r in out["refs"]], [("three", 3), ("held", 1)])
        self.assertEqual([f["source"] for f in out["failed"]], [gone])
        self.assertIn("no such file", out["failed"][0]["why"])

    def test_the_upscale_mark(self):
        # 640 x 360 is enlarged 3 times to cover 1920 x 1080; 1847 x 1039 by 4%, under the mark; 1811 x 1019 by 6%, over it.
        # 1700 x 1080 is enlarged 13% across (T1 r2 verifier finding 5, 2026-12-10: the plate's width was untested).
        sizes = {"ss_a1": (640, 360), "ss_a2": (1847, 1039), "ss_a3": (1811, 1019), "ss_a4": (1700, 1080)}
        for k, v in sizes.items():
            self.shot(k, Image.new("RGB", v, (40, 40, 160)))
        with Served(self.www) as s:
            out = self.run_measure(sources(*(ref(k, [src]) for k, src in zip(sizes, s.steam(6, list(sizes))))))
        self.assertEqual({r["id"]: r["pictures"][0]["upscaled"] for r in out["refs"]}, {"ss_a1": True, "ss_a2": False, "ss_a3": True, "ss_a4": True})
        self.assertEqual({r["id"]: r["pictures"][0]["size"] for r in out["refs"]}, {k: list(v) for k, v in sizes.items()})

    def test_orange_split_cuts_at_l_45_and_c_35(self):
        img = Image.new("RGB", (400, 100))
        # L* 44.6 and C* 28.0: brown; L* 45.4, C* 28.0: tan; L* 60.0, C* 34.6: tan; L* 60.0, C* 35.4: vivid.
        for x0, rgb in ((0, (137, 97, 64)), (100, (143, 97, 69)), (200, (187, 133, 91)), (300, (177, 138, 84))):
            img.paste(rgb, (x0, 0, x0 + 100, 100))
        self.shot("ss_0e", img)
        with Served(self.www) as s:
            out = self.run_measure(sources(ref("edges-of-orange", s.steam(2, ["ss_0e"]))))
        p = out["refs"][0]["pictures"][0]
        self.assertEqual(p["colour"]["bands"]["orange"], 1.0)
        self.assertEqual(p["orange"], {"brown": 0.25, "tan": 0.5, "vivid": 0.25})


class Refusals(Fixtures):
    def test_a_source_of_another_kind_is_refused_and_nothing_is_fetched(self):
        page = {"kind": "page", "site": "a site", "page": "a page", "image": "http://localhost:1/x.png"}
        srcs = sources(ref("fine", [{"kind": "commons", "title": "File:Fine.jpg"}]), ref("a-page", [page]))
        with self.assertRaises(mr.SourceError) as e:
            self.run_measure(srcs)
        self.assertIn("kind 'page' is refused", str(e.exception))
        self.assertFalse(any((self.cache / "pictures").glob("*")) if (self.cache / "pictures").exists() else False)
        f = self.tmp / "sources.json"
        f.write_text(json.dumps(srcs))
        err = io.StringIO()
        with redirect_stderr(err):
            code = mr.main(["measure", str(f), "--out", str(self.tmp / "out.json"), "--cache", str(self.cache)])
        self.assertEqual(code, 2)
        self.assertIn("refused", err.getvalue())
        self.assertFalse((self.tmp / "out.json").exists())

    def test_a_malformed_list_is_refused_with_every_fault(self):
        # A medium other than photographs is refused too (T1 r2 verifier finding 5, 2026-12-10: no test held it).
        bad = sources({**ref("x", [{"kind": "steam", "appid": 1, "id": 0}]), "family": "the lobby", "cite": "7"},
                      ref("x", [{"kind": "commons", "title": "Not a file title"}]),
                      {**ref("y", [{"kind": "commons", "title": "File:Fine.jpg"}]), "medium": "film"})
        with self.assertRaises(mr.SourceError) as e:
            mr.check_sources(bad)
        msg = str(e.exception)
        for part in ("steam source needs file", "family 'the lobby'", "cite must be", "id used twice", "title starting File:",
                     "refs[2] y: medium is photographs or paintings, or absent"):
            self.assertIn(part, msg)

    def test_paintings_are_a_medium(self):
        fine = sources({**ref("flyers", [{"kind": "commons", "title": "File:Fine.jpg"}]), "family": "the eighties", "medium": "paintings"},
                       {**ref("naves", [{"kind": "commons", "title": "File:Fine too.jpg"}]), "family": "the cathedral", "medium": "photographs"})
        self.assertIs(mr.check_sources(fine), fine)

    def test_a_family_outside_the_six_is_refused(self):
        # last-train's families are not only-skating's: a list copied from last-train's sources.json is refused whole.
        for family in ("the engine", "the furnace", "The finish", "the finishes", None):
            with self.subTest(family=family):
                srcs = sources(ref("fine", [{"kind": "commons", "title": "File:Fine.jpg"}]), {**ref("other", [{"kind": "commons", "title": "File:Other.jpg"}]), "family": family})
                with self.assertRaises(mr.SourceError) as e:
                    mr.check_sources(srcs)
                self.assertIn("refs[1] other: family", str(e.exception))
                self.assertNotIn("refs[0]", str(e.exception))
        self.assertEqual(len(mr.FAMILIES), 6)

    def test_fetch_and_measure_refuse_with_no_cache_named(self):
        f = self.tmp / "sources.json"
        f.write_text(json.dumps(sources(ref("fine", [{"kind": "commons", "title": "File:Fine.jpg"}]))))
        out = self.tmp / "out.json"
        env = {k: v for k, v in os.environ.items() if k != mr.CACHE_ENV}
        for cmd in (["measure", str(f), "--out", str(out)], ["fetch", str(f)]):
            with self.subTest(cmd=cmd[0]), mock.patch.dict(os.environ, env, clear=True):
                err = io.StringIO()
                with redirect_stderr(err):
                    code = mr.main(cmd)
                self.assertEqual(code, 2)
                self.assertIn("--cache", err.getvalue())
                self.assertIn(mr.CACHE_ENV, err.getvalue())
        self.assertFalse(out.exists())
        self.assertEqual(set(self.tmp.iterdir()), {f, self.www})  # no cache was made anywhere in the test's folder

    def test_the_cache_may_be_named_by_the_environment(self):
        with mock.patch.dict(os.environ, {mr.CACHE_ENV: str(self.cache)}):
            self.assertEqual(mr.cache_from(None), self.cache)
        self.assertEqual(mr.cache_from(self.tmp / "named"), self.tmp / "named")


class RulesTs(unittest.TestCase):
    @unittest.skipUnless(NODE, "node is needed to run pixels.ts")
    def test_method_is_pixels_ts_method(self):
        got = node("const m = await import(process.env.P); console.log(m.method())", P=str(CHECK / "pixels.ts"))
        self.assertEqual(mr.method(), got)

    @unittest.skipUnless(NODE, "node is needed to run pixels.ts")
    def test_recorded_references_were_measured_by_todays_measure_py(self):
        recorded = json.loads((mr.HERE / "references.json").read_text())["method"]
        got = node("const m = await import(process.env.P); console.log(m.method())", P=str(CHECK / "pixels.ts"))
        self.assertEqual(recorded, got, "measure.py changed since references.json was measured: run measure_refs.py measure again")

    def test_a_changed_measure_py_changes_the_method(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "measure.py"
            p.write_bytes(mr.MEASURE_PY.read_bytes() + b"\n# changed\n")
            self.assertNotEqual(mr.method(p), mr.method())

    @unittest.skipUnless(NODE, "node is needed to run rules.ts")
    def test_spread_is_rules_ts_spread(self):
        fixtures = [[0.3, 0.1, 0.25, 0.7, 0.05], [5.0], [1.0, 2.0, 3.0, 4.0], [0.0, 0.0, 0.9, 0.12, 0.33, 0.33, 0.01, 0.6, 0.45, 0.2, 0.07]]
        js = "const r = await import(process.env.P); console.log(JSON.stringify(JSON.parse(process.env.X).map(r.spread)))"
        theirs = json.loads(node(js, P=str(CHECK / "rules.ts"), X=json.dumps(fixtures)))
        for xs, t in zip(fixtures, theirs):
            ours = mr.spread(xs)
            for k in ("mean", "p10", "median", "p90"):
                self.assertAlmostEqual(ours[k], t[k], places=12, msg=f"{k} of {xs}")

    def test_dominant_takes_the_first_of_equal_bands_as_rules_ts_does(self):
        fixtures = [{"red": 0.2, "blue": 0.2}, {"orange": 0.3, "azure": 0.3, "red": 0.1}, {"rose": 0.1}, {}]
        full = [{**dict.fromkeys(mr.BANDS, 0.0), **f} for f in fixtures]
        self.assertEqual([mr.dominant(b) for b in full], ["red", "orange", "rose", "red"])
        if NODE:
            js = "const r = await import(process.env.P); console.log(JSON.stringify(JSON.parse(process.env.X).map(r.dominant)))"
            self.assertEqual(json.loads(node(js, P=str(CHECK / "rules.ts"), X=json.dumps(full))), ["red", "orange", "rose", "red"])

    def test_spread_is_the_exponent_of_the_band_entropy(self):
        none = dict.fromkeys(mr.BANDS, 0.0)
        self.assertEqual(mr.hue_spread(none), 0.0)
        self.assertEqual(mr.hue_spread({**none, "red": 0.2}), 1.0)
        self.assertAlmostEqual(mr.hue_spread({**none, "red": 0.3, "blue": 0.1}), math.exp(-(0.75 * math.log(0.75) + 0.25 * math.log(0.25))), places=12)
        self.assertAlmostEqual(mr.hue_spread(dict.fromkeys(mr.BANDS, 0.05)), 12.0, places=9)


def made_picture(bands, black, saturated=None, edges=(0.1, 0.2, 0.05), L=50.0):
    """A measured picture as `measure` records it, with no pixels behind it: the printers read only these fields."""
    full = {**dict.fromkeys(mr.BANDS, 0.0), **bands}
    sat = round(sum(full.values()), 4) if saturated is None else saturated
    colour = {"bands": full, "saturated": sat, "black": black, "chroma": 20.0, "L_mean": L}
    return {"source": {"kind": "steam", "appid": 1, "id": 0, "file": "ss_f1x7"}, "colour": colour, "orange": {"brown": 0.0, "tan": 0.0, "vivid": 0.0},
            "edges": dict(zip(("picture", "plate", "band"), edges)), "upscaled": False}


def made_ref(rid, family, pictures, directions=(), medium=None):
    r = {"id": rid, "name": rid, "family": family, "directions": list(directions), "cite": "R1", "population": "fixture",
         "n": len(pictures), "pictures": pictures, "mean": mr.ref_mean(pictures)}
    return {**r, "medium": medium} if medium else r


class Printers(unittest.TestCase):
    """table and counts on made-up references: what look.md prints from."""

    def setUp(self):
        alpha = [made_picture({"red": 0.10, "orange": 0.05, "blue": 0.30, "green": 0.20, "yellow": 0.01}, 0.60),
                 made_picture({"red": 0.10, "orange": 0.05, "blue": 0.30, "green": 0.20, "yellow": 0.01}, 0.60)]
        self.data = {"refs": [
            made_ref("Alpha", "the table", alpha, "A"),
            # Beta: just under the dark cut, and lit and dark at once (near-black and saturated both 25% or more).
            made_ref("Beta", "the finish", [made_picture({"magenta": 0.30}, 0.4499)], "AB"),
            # Delta: on the dark cut, but too little colour to be lit and dark at once.
            made_ref("Delta", "the finish", [made_picture({"red": 0.24}, 0.45)]),
            # A photograph set is no game: counted apart, whatever its near-black.
            made_ref("Cages", "the bowl", [made_picture({"azure": 0.2}, 0.9)], medium="photographs"),
            # Swing: one dark picture (L* 10) and one bright (L* 70): the clash across screens.
            made_ref("Swing", "the cathedral", [made_picture({"cyan": 0.5}, 0.0, L=70.0), made_picture({"red": 0.05}, 0.8, L=10.0)]),
            # A painting set is no game either, and is counted apart from the photographs.
            made_ref("Engravings", "the eighties", [made_picture({"yellow": 0.1}, 0.3)], medium="paintings"),
        ], "failed": []}
        self.data["summary"] = mr.summarise(self.data["refs"])

    def test_table_prints_each_reference_in_family_order(self):
        rows = mr.table(self.data).splitlines()
        alpha = next(r for r in rows if "| Alpha [R1]" in r)
        bands = self.data["refs"][0]["mean"]["bands"]
        self.assertEqual(alpha, f"| The table | Alpha [R1] | 2 store | blue | blue 45; green 30; red 15 | {mr.spread_label(mr.hue_spread(bands))} | "
                                "15% | 60% | 50 | 20.0 | 10.0 / 20.0 / 5.0 |")
        self.assertEqual([r.split(" | ")[1] for r in rows[2:8]], ["Beta [R1]", "Delta [R1]", "Engravings [R1]", "Swing [R1]", "Cages [R1]", "Alpha [R1]"])

    def test_counts_by_family_and_direction(self):
        out = mr.counts(self.data).splitlines()
        self.assertEqual(out[0], "references 6: games 4, photograph sets 1, painting sets 1; pictures 8; failed 0")
        fac = next(line for line in out if line.startswith("  the finish:"))
        self.assertIn("the finish: 2; red 1, magenta 1; dark 1 (Delta);", fac)
        self.assertTrue(fac.endswith("lit and dark 1 of 2; dark pictures (mean L* under 25) 0, bright (over 45) 2"), fac)
        swing = next(line for line in out if line.startswith("references with a dark and a bright picture"))
        self.assertTrue(swing.endswith(": 1 of 6: Swing"), swing)
        # Neither red- or orange-led nor dark: Beta (magenta, just under the cut), Swing (cyan), Engravings (yellow).
        self.assertIn("references neither warm-led nor dark (dominant not red or orange; near-black under 45%): 3 of 6: Beta, Engravings, Swing", out)
        self.assertIn("dark games (near-black 45% or more): 2 of 4, 1 of them warm-led: Alpha, Delta", out)
        a = next(line for line in out if line.startswith("direction A's"))
        self.assertTrue(a.startswith("direction A's 2 references: dominant blue 1, magenta 1;"), a)


    def test_a_reference_with_no_colour_is_grey_not_red(self):
        # Regression (2026-12-13): A. J. Russell's albumen prints have no saturated pixel, every band is 0, and rules.ts's
        # tie rule names the first band, red; the table printed them red-led and counts called them warm.
        prints = made_ref("Prints", "the finish", [made_picture({}, 0.05, saturated=0.0)], medium="photographs")
        faint = made_ref("Faint", "the finish", [made_picture({"orange": 0.004}, 0.05)])
        data = {"refs": [prints, faint], "failed": []}
        data["summary"] = mr.summarise(data["refs"])
        self.assertEqual(prints["mean"]["dominant"], "red")  # the record keeps rules.ts's reading
        rows = mr.table(data).splitlines()
        self.assertTrue(next(r for r in rows if "Prints" in r).startswith("| The finish | Prints [R1] | 1 store | grey | none |"))
        self.assertIn("| grey | none |", next(r for r in rows if "Faint" in r))
        out = mr.counts(data).splitlines()
        self.assertIn("  the finish: 2; grey 2;", "\n".join(out))
        self.assertIn("warm-led games (dominant red or orange): 0 of 1: ", out)

    def test_pictures_prints_each_picture_of_the_references_named(self):
        rows = mr.pictures(self.data, ["Swing", "Beta"]).splitlines()
        self.assertEqual(len(rows), 2 + 3)  # Swing's two pictures, then Beta's one, in the order named
        self.assertEqual([r.split(" | ")[0] for r in rows[2:]], ["| Swing [R1]", "| Swing [R1]", "| Beta [R1]"])
        self.assertIn("| cyan | 0% | 0% | 50% | 70 |", rows[2])
        self.assertIn("| red | 5% | 80% | 5% | 10 |", rows[3])
        with self.assertRaises(SystemExit):
            mr.pictures(self.data, ["Nobody"])

    def test_hues_prints_each_group_as_a_share_of_all_pixels(self):
        rows = mr.hues(self.data).splitlines()
        self.assertEqual(rows[0], "| Family | Reference | yellow | lime | green + emerald | cyan + azure | violet | magenta + rose | red + orange |")
        self.assertEqual(next(r for r in rows if "Alpha" in r), "| The table | Alpha [R1] | 1 | 0 | 20 | 0 | 0 | 0 | 15 |")
        self.assertEqual(next(r for r in rows if "Beta" in r), "| The finish | Beta [R1] | 0 | 0 | 0 | 0 | 0 | 30 | 0 |")


class TheRecord(unittest.TestCase):
    """The files in the folder agree with each other."""

    def test_sources_json_passes_its_own_check(self):
        s = mr.check_sources(json.loads((mr.HERE / "sources.json").read_text()))
        self.assertEqual(s["game"], "only-skating")
        self.assertEqual({r["family"] for r in s["refs"]}, set(mr.FAMILIES))

    def test_look_md_holds_the_table_as_printed(self):
        data = json.loads((mr.HERE / "references.json").read_text())
        look = (mr.HERE.parent / "look.md").read_text()
        self.assertIn(mr.table(data), look, "look.md's measures table is not table's output: print it again with measure_refs.py table")

    def test_references_json_measures_the_list(self):
        s = json.loads((mr.HERE / "sources.json").read_text())
        data = json.loads((mr.HERE / "references.json").read_text())
        listed = {r["id"]: r for r in s["refs"]}
        for r in data["refs"]:
            want = {k: v for k, v in listed[r["id"]].items() if k != "pictures"}
            self.assertEqual({k: r[k] for k in want}, want, r["id"])
        measured = {(r["id"], json.dumps(p["source"], sort_keys=True)) for r in data["refs"] for p in r["pictures"]}
        failed = {(f["id"], json.dumps(f["source"], sort_keys=True)) for f in data["failed"]}
        every = {(r["id"], json.dumps(p, sort_keys=True)) for r in s["refs"] for p in r["pictures"]}
        self.assertEqual(measured | failed, every)

    def test_references_json_is_as_measure_wrote_it(self):
        # Regression (2026-12-13, T1 r1 verifier's finding 5): 0.2 added by hand to one picture's near-black share
        # passed every test and the gate; only a fresh measure found it.
        data = json.loads((mr.HERE / "references.json").read_text())
        self.assertTrue("seal" in data, "references.json has no seal: write it with measure_refs.py measure")
        self.assertEqual(data["seal"], mr.seal(data), "references.json is not what measure wrote: measure it again, never edit it by hand")

    def test_a_value_edited_by_hand_breaks_the_seal_and_the_date_does_not(self):
        data = json.loads((mr.HERE / "references.json").read_text())
        sealed = mr.seal(data)
        self.assertEqual(mr.seal({**data, "measured": "2000-01-01"}), sealed)
        data["refs"][0]["pictures"][0]["colour"]["black"] += 0.2
        self.assertNotEqual(mr.seal(data), sealed)

    def test_no_address_in_the_json_files(self):
        # The gate and tags.py read only the folder's Markdown (ask T1-sources-address), so this folder's own test
        # holds its JSON to the same rule: a source is named by its kind and title or file, never by an address.
        spec = importlib.util.spec_from_file_location("readers", next(d / "yard" / "tools" / "research" / "readers.py" for d in mr.HERE.parents
                                                                      if (d / "yard" / "tools" / "research" / "readers.py").exists()))
        readers = importlib.util.module_from_spec(spec)
        sys.modules.setdefault("readers", readers)  # its dataclasses look their module up by name
        spec.loader.exec_module(readers)

        def strings(v):
            if isinstance(v, str):
                yield v
            elif isinstance(v, dict):
                for k, x in v.items():
                    yield k
                    yield from strings(x)
            elif isinstance(v, list):
                for x in v:
                    yield from strings(x)

        for name in ("sources.json", "references.json"):
            found = [a for s in strings(json.loads((mr.HERE / name).read_text())) for a in readers.addresses(s)]
            self.assertEqual(found, [], name)
        self.assertEqual(readers.addresses('{"population": "fetched from commons.wikimedia.org"}'), ["commons.wikimedia.org"])

    @unittest.skipUnless(os.environ.get(mr.CACHE_ENV), f"${mr.CACHE_ENV} names no picture cache")
    def test_a_fresh_measure_from_the_cache_gives_the_recorded_values(self):
        # One reference of each family, measured again from the cache; nothing is fetched.
        cache = Path(os.environ[mr.CACHE_ENV])
        s = json.loads((mr.HERE / "sources.json").read_text())
        data = json.loads((mr.HERE / "references.json").read_text())
        recorded = {r["id"]: r for r in data["refs"]}
        sample = [next(r for r in s["refs"] if r["family"] == f and r["id"] in recorded) for f in mr.FAMILIES]
        if not all(mr.picture_path(cache, p).exists() for r in sample for p in r["pictures"]):
            self.skipTest(f"the cache at ${mr.CACHE_ENV} lacks a picture of the sample")
        got = mr.measure_sources({**s, "refs": sample}, cache, workers=2, fetcher=mr.Fetcher(cache, tries=1))
        self.assertEqual(got["failed"], [])
        for r in got["refs"]:
            self.assertEqual(r, recorded[r["id"]], r["id"])


if __name__ == "__main__":
    unittest.main()
