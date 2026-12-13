#!/usr/bin/env python3
"""Tests for names.py: python3 yard/tools/research/test_names.py (stdlib unittest). The five sources are a server on the
loopback answering as each API does, so a search runs as it does for real, on a fixture game's research folder (`toy`),
never a live one's: each name searched in the five, one request at a time; a work kept only where its title holds the
name; a source that does not answer named, never dropped; the table; lint; and the names a story gives checked."""
import http.server
import io
import json
import shutil
import sys
import tempfile
import threading
import unittest
import urllib.parse
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import names as nm  # noqa: E402

# What each source holds, by the name asked. "Bob Wire" is a comic's character and a song; "The Stockyard Line" is
# nothing; MusicBrainz answers 503 for "Hellbound Train", as it did on 2026-12-13.
WORLD = {
    "Bob Wire": {
        "wikipedia": ["Bob Wire", "Bob Wireless", "Barbed wire"],
        "wikidata": [{"label": "Bob Wire", "description": "comic character"}],
        "openlibrary": [{"title": "Bob Wire and Friends", "author_name": ["A. Writer"], "first_publish_year": 1999}],
        "release-group": [{"title": "Bob Wire", "artist-credit": [{"name": "The Fences"}]}],
        "recording": [{"title": "Bob Wire", "artist-credit": [{"name": "The Fences"}]}],
        "steam": [],
    },
    "Hellbound Train": {"wikipedia": ["Hellbound Train (song)"], "release-group": 503, "recording": 503},
}


class Api(http.server.BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        q = dict(urllib.parse.parse_qsl(u.query))
        self.server.asked.append((u.path, q))
        kind = u.path.strip("/").split("/")[-1]
        name = q.get("srsearch", q.get("search", q.get("title", q.get("term", q.get("query", ""))))).split(":", 1)[-1].strip('"')
        w = WORLD.get(name, {})
        key = {"wikipedia": "wikipedia", "wikidata": "wikidata", "openlibrary": "openlibrary", "release-group": "release-group", "recording": "recording", "steam": "steam"}[kind]
        got = w.get(key, [])
        if got == 503:
            self.send_response(503)
            self.end_headers()
            return
        body = {
            "wikipedia": lambda: {"query": {"search": [{"title": t} for t in got]}},
            "wikidata": lambda: {"search": got},
            "openlibrary": lambda: {"docs": got},
            "release-group": lambda: {"release-groups": got},
            "recording": lambda: {"recordings": got},
            "steam": lambda: {"items": [{"name": n} for n in got]},
        }[key]()
        data = json.dumps(body).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


class Served:
    def __enter__(self):
        self.server = http.server.ThreadingHTTPServer(("localhost", 0), Api)
        self.server.asked = []
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        host, port = self.server.server_address[:2]
        base = f"http://{host}:{port}"
        self.patches = [mock.patch.object(nm, k, f"{base}/{v}") for k, v in (("WIKIPEDIA_API", "wikipedia"), ("WIKIDATA_API", "wikidata"), ("OPEN_LIBRARY_API", "openlibrary"), ("MUSICBRAINZ_API", "mb"), ("STEAM_API", "steam"))]
        for p in self.patches:
            p.start()
        return self

    def __exit__(self, *_):
        for p in self.patches:
            p.stop()
        self.server.shutdown()
        self.server.server_close()


class Names(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="yard-names-test-"))
        self.dir = self.tmp / "toy" / "research"
        self.dir.mkdir(parents=True)
        self.searcher = nm.Searcher(pause=0, tries=2, log=io.StringIO())

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def search(self, *names, proposed="research.md 4.4"):
        with Served() as s:
            nm.search(self.dir, list(names), proposed, False, self.searcher, today="2026-12-13")
        return s.server.asked

    def test_each_name_is_searched_in_the_five_one_request_at_a_time(self):
        asked = self.search("Bob Wire", "The Stockyard Line")
        self.assertEqual([p for p, _ in asked][:6], ["/wikipedia", "/wikidata", "/openlibrary", "/mb/release-group", "/mb/recording", "/steam"])
        self.assertEqual(len(asked), 12)
        rows = nm.load(self.dir)["searched"]
        self.assertEqual([r["name"] for r in rows], ["Bob Wire", "The Stockyard Line"])
        bob = rows[0]
        # A work is kept only where its title holds the name: "Bob Wireless" and "Barbed wire" are not.
        self.assertEqual(bob["found"]["English Wikipedia"], ["Bob Wire"])
        self.assertEqual(bob["found"]["Wikidata"], ["Bob Wire (comic character)"])
        self.assertEqual(bob["found"]["Open Library"], ["Bob Wire and Friends (A. Writer, 1999)"])
        self.assertEqual(bob["found"]["MusicBrainz"], ["Bob Wire (release group, The Fences)", "Bob Wire (recording, The Fences)"])
        self.assertEqual((bob["found"]["Steam"], bob["failed"], bob["taken"], bob["read"], bob["proposed"]), ([], {}, "", "2026-12-13", "research.md 4.4"))
        self.assertTrue(all(v == [] for v in rows[1]["found"].values()))

    def test_a_source_that_does_not_answer_is_named_and_a_name_searched_is_not_asked_again(self):
        self.search("Hellbound Train")
        row = nm.load(self.dir)["searched"][0]
        self.assertEqual(row["failed"], {"MusicBrainz": "HTTP 503"})
        self.assertEqual(row["found"]["English Wikipedia"], ["Hellbound Train (song)"])
        self.assertIn("MusicBrainz did not answer (HTTP 503)", nm.what_exists(row))
        self.assertEqual(self.search("Hellbound Train", "the hellbound train"), [])

    def test_lint_wants_every_row_searched_in_the_five_and_judged(self):
        self.search("Bob Wire")
        self.assertEqual(nm.problems(nm.load(self.dir)), ["names/searched.json: row 1 (Bob Wire): searched and not judged: names.py taken --as \"as proposed\" | \"renamed <name>\" | ..."])
        self.assertEqual(nm.main(["taken", "--dir", str(self.dir), "bob wire", "--as", "renamed Barb Kettle (a comic's character and a song)"]), 0)
        self.assertEqual(nm.problems(nm.load(self.dir)), [])
        data = nm.load(self.dir)
        del data["searched"][0]["found"]["Steam"]
        self.assertEqual(nm.problems(data), ["names/searched.json: row 1 (Bob Wire): not searched in Steam: names.py search --again"])
        out = io.StringIO()
        with mock.patch("sys.stdout", out):
            self.assertEqual(nm.main(["lint", "--dir", str(self.dir), "--research"]), 1)
        self.assertIn("research.md: does not hold the table", out.getvalue())
        (self.dir / "research.md").write_text("# Research\n\n" + nm.table(nm.load(self.dir)) + "\n")
        self.assertEqual(nm.main(["lint", "--dir", str(self.dir), "--research"]), 0)

    def test_a_name_no_source_answered_for_is_not_searched(self):
        # The HW check (2026-12-13): with the network down every source fails, and the row passed lint and check, so a
        # name went to the game checked against nothing.
        self.search("Bob Wire")
        nm.main(["taken", "--dir", str(self.dir), "Bob Wire", "--as", "as proposed"])
        data = nm.load(self.dir)
        data["searched"][0]["found"] = {}
        data["searched"][0]["failed"] = {s: "URLError: no route to host" for s in nm.SOURCES}
        self.assertEqual(nm.problems(data), ["names/searched.json: row 1 (Bob Wire): no source answered, so nothing was searched: names.py search --again"])
        (self.dir / "names" / "searched.json").write_text(json.dumps(data))
        self.assertEqual([h["why"] for h in nm.check(self.dir, [{"where": "bible cast[0].name", "text": "Bob Wire"}])], ["searched where no source answered: not searched against existing works"])
        # One source failing is named, and the name is still searched in the rest.
        data["searched"][0]["found"] = {"English Wikipedia": ["Bob Wire"]}
        data["searched"][0]["failed"] = {s: "HTTP 503" for s in nm.SOURCES if s != "English Wikipedia"}
        self.assertEqual(nm.problems(data), [])

    def test_the_table_says_what_exists_and_what_the_game_takes(self):
        self.search("Bob Wire", "The Stockyard Line")
        nm.main(["taken", "--dir", str(self.dir), "Bob Wire", "--as", "renamed"])
        rows = nm.table(nm.load(self.dir)).splitlines()
        self.assertTrue(rows[0].startswith("Caption: each name the research or the story proposes, searched on 2026-12-13 in five sources"))
        self.assertEqual(rows[2:4], ["| Name | What exists | Taken as |", "|---|---|---|"])
        self.assertEqual(rows[4], "| Bob Wire | Bob Wire; Bob Wire (comic character); Bob Wire and Friends (A. Writer, 1999); Bob Wire (release group, The Fences); Bob Wire (recording, The Fences) | renamed |")
        self.assertEqual(rows[5], "| The Stockyard Line | nothing in the five |  |")

    def test_check_lists_a_name_not_searched_or_not_judged_and_never_the_game_s_own_word(self):
        # The fourth game's story referee found "Bob Wire" by hand (LN276); the sixth's "Gristle the Cook" (LN282).
        self.search("Bob Wire")
        (self.dir / "belongs").mkdir()
        (self.dir / "belongs" / "own.txt").write_text("# the owner's word\nthe keeper\n")
        items = [{"where": "bible cast[0].name", "text": "Bob Wire"}, {"where": "bible cast[1].name", "text": "Gristle the Cook"}, {"where": "bible cast[2].name", "text": "The Keeper"}]
        self.assertEqual(nm.check(self.dir, items), [{"where": "bible cast[0].name", "name": "Bob Wire", "why": "searched and not judged"}, {"where": "bible cast[1].name", "name": "Gristle the Cook", "why": "not searched against existing works"}])


if __name__ == "__main__":
    unittest.main()
