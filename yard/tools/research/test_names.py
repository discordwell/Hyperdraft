#!/usr/bin/env python3
"""names.py, which searches a proposed name in five sources: python3 yard/tools/research/test_names.py. The sources are a
server on the loopback that answers as each API does; the research folder is a fixture game's, never a live one's."""
import http.server
import io
import json
import sys
import tempfile
import threading
import unittest
import urllib.parse
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import names as nm  # noqa: E402

SHAPES = {
    "wikipedia": lambda got: {"query": {"search": [{"title": t} for t in got]}},
    "wikidata": lambda got: {"search": got},
    "openlibrary": lambda got: {"docs": got},
    "release-group": lambda got: {"release-groups": got},
    "recording": lambda got: {"recordings": got},
    "steam": lambda got: {"items": got},
}
# What the sources hold of "Bob Wire". MusicBrainz answers 503, as it did on 2026-12-13.
WORLD = {"wikipedia": ["Bob Wire", "Bob Wireless", "Barbed wire"], "wikidata": [{"label": "Bob Wire", "description": "comic character"}], "release-group": None, "recording": None}


class Api(http.server.BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        kind = urllib.parse.urlsplit(self.path).path.split("/")[-1]
        got = WORLD.get(kind, [])
        self.send_response(503 if got is None else 200)
        self.end_headers()
        if got is not None:
            self.wfile.write(json.dumps(SHAPES[kind](got)).encode())


class Names(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name) / "toy" / "research"
        self.dir.mkdir(parents=True)
        server = http.server.ThreadingHTTPServer(("localhost", 0), Api)
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://localhost:{server.server_address[1]}"
        for k, v in (("WIKIPEDIA_API", "wikipedia"), ("WIKIDATA_API", "wikidata"), ("OPEN_LIBRARY_API", "openlibrary"), ("MUSICBRAINZ_API", "mb"), ("STEAM_API", "steam")):
            p = mock.patch.object(nm, k, f"{base}/{v}")
            p.start()
            self.addCleanup(p.stop)
        nm.search(self.dir, ["Bob Wire"], "research.md 4.4", False, nm.Searcher(pause=0, tries=1, log=io.StringIO()), today="2026-12-13")

    def why(self, *names):
        return [h["why"] for h in nm.check(self.dir, [{"where": "bible", "text": n} for n in names])]

    def test_a_name_has_the_works_whose_title_holds_it_and_a_source_that_did_not_answer_is_named(self):
        row = nm.load(self.dir)["searched"][0]
        self.assertEqual((row["found"]["English Wikipedia"], row["found"]["Wikidata"], row["found"]["Steam"]), (["Bob Wire"], ["Bob Wire (comic character)"], []))
        self.assertIn("MusicBrainz did not answer (HTTP 503)", nm.what_exists(row))

    def test_a_name_not_searched_or_not_judged_is_listed_and_the_game_s_own_word_never(self):
        # Two games' names were found to be others' works by hand, after they were written (LN276, LN282).
        (self.dir / "belongs").mkdir()
        (self.dir / "belongs" / "own.txt").write_text("the keeper\n")
        self.assertEqual(self.why("Bob Wire", "Gristle the Cook", "The Keeper"), ["searched and not judged", "not searched against existing works"])
        nm.main(["taken", "--dir", str(self.dir), "bob wire", "--as", "as proposed"])
        self.assertEqual(self.why("Bob Wire"), [])

    def test_a_name_no_source_answered_for_is_not_searched(self):
        # 2026-12-13: with the network down every source fails, and the name passed, held to nothing.
        nm.main(["taken", "--dir", str(self.dir), "Bob Wire", "--as", "as proposed"])
        data = nm.load(self.dir)
        data["searched"][0].update(found={}, failed={s: "no route to host" for s in nm.SOURCES})
        (self.dir / "names" / "searched.json").write_text(json.dumps(data))
        self.assertEqual(len(nm.problems(data)), 1)
        self.assertEqual(self.why("Bob Wire"), ["searched where no source answered: not searched against existing works"])


if __name__ == "__main__":
    unittest.main()
