#!/usr/bin/env python3
"""refs.py, which fetches and measures a game's reference pictures: python3 yard/tools/research/test_refs.py (numpy, scipy
and Pillow, as measure.py needs them; node for what it shares with the art check)."""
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
import urllib.parse
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import refs as mr  # noqa: E402


def picture(bands, black=0.05):
    """A measured picture as `measure` records it, with no pixels behind it."""
    full = {**dict.fromkeys(mr.BANDS, 0.0), **bands}
    return {"source": {"kind": "steam", "appid": 1, "id": 0, "file": "ss_f1e7"}, "colour": {"bands": full, "saturated": sum(full.values()), "black": black, "chroma": 20.0, "L_mean": 50.0},
            "orange": {"brown": 0.0, "tan": 0.0, "vivid": 0.0}, "edges": {"picture": 0.1, "plate": 0.2, "band": 0.05}, "upscaled": False}


def measured(name, bands):
    """The references file of one reference, as `measure` leaves it."""
    pictures = [picture(bands)]
    ref = {"id": name, "name": name, "family": "the finish", "directions": [], "cite": "R1", "population": "fixture", "medium": "photographs", "n": 1, "pictures": pictures, "mean": mr.ref_mean(pictures)}
    return {"refs": [ref], "failed": [], "summary": mr.summarise([ref])}


class Refs(unittest.TestCase):
    def test_commons_is_asked_fifty_titles_a_request(self):
        # 2026-12-13: 127 titles asked one by one were answered with HTTP 429, and the run stalled.
        asked = []

        class Api(http.server.BaseHTTPRequestHandler):
            def log_message(self, *_):
                pass

            def do_GET(self):
                asked.append(dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(self.path).query))["titles"].split("|"))
                self.send_response(200)
                self.end_headers()
                self.wfile.write(json.dumps({"query": {"pages": {str(n): {"title": t, "missing": ""} for n, t in enumerate(asked[-1])}}}).encode())

        server = http.server.ThreadingHTTPServer(("localhost", 0), Api)
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        titles = [f"File:T{i}.png" for i in range(120)]
        with tempfile.TemporaryDirectory() as cache, mock.patch.object(mr, "COMMONS_API", f"http://localhost:{server.server_address[1]}/commons"):
            mr.Fetcher(Path(cache), pause=0, tries=1, log=io.StringIO()).ask_commons(titles)
        self.assertEqual([len(a) for a in asked], [50, 50, 20])
        self.assertEqual([t for a in asked for t in a], titles)

    def test_a_reference_with_no_colour_is_grey_and_not_red(self):
        # 2026-12-13: black and white prints were printed as led by red, the first of twelve colours that were all 0.
        for name, bands in (("Prints", {}), ("Faint", {"orange": 0.004})):
            data = measured(name, bands)
            self.assertIn("| grey | none |", mr.table(data))
            self.assertIn("grey 1;", mr.counts(data))

    def test_a_value_edited_by_hand_breaks_the_seal(self):
        # 2026-12-13: 0.2 added by hand to one picture's share of black passed every check.
        data = measured("Prints", {"red": 0.1})
        listed = {"game": "toy", "families": ["the finish"], "refs": [{**{k: data["refs"][0][k] for k in ("id", "name", "family", "directions", "cite", "population", "medium")}, "pictures": [picture({})["source"]]}]}
        data["seal"] = mr.seal(data)
        self.assertEqual(mr.verify(listed, {**data, "measured": "2000-01-01"}), [])
        data["refs"][0]["pictures"][0]["colour"]["black"] += 0.2
        self.assertEqual(len(mr.verify(listed, data)), 1)

    @unittest.skipUnless(shutil.which("node"), "node is needed to run the check's own code")
    def test_it_reads_a_picture_as_the_art_check_does(self):
        # Two programs in two languages, one measure: a picture is held to references that were read by the other one.
        xs, bands = [0.0, 0.0, 0.9, 0.12, 0.33, 0.33, 0.01, 0.6], {**dict.fromkeys(mr.BANDS, 0.0), "orange": 0.3, "azure": 0.3}
        js = "const p = await import(process.env.P), r = await import(process.env.R), x = JSON.parse(process.env.X); console.log(JSON.stringify([p.method(), r.spread(x.xs), r.dominant(x.bands)]))"
        env = {**os.environ, "P": str(mr.CHECK / "pixels.ts"), "R": str(mr.CHECK / "rules.ts"), "X": json.dumps({"xs": xs, "bands": bands})}
        r = subprocess.run(["node", "--input-type=module", "-e", js], capture_output=True, text=True, env=env, cwd=mr.CHECK)
        self.assertEqual(r.returncode, 0, r.stderr)
        method, spread, dominant = json.loads(r.stdout)
        self.assertEqual((method, dominant), (mr.method(), mr.dominant(bands)))
        for k in ("mean", "p10", "median", "p90"):
            self.assertAlmostEqual(spread[k], mr.spread(xs)[k], places=12)


if __name__ == "__main__":
    unittest.main()
