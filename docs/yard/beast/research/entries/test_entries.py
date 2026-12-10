#!/usr/bin/env python3
"""Tests for entries.py, on planted pages in a temporary cache; no network.

  python3 entries/test_entries.py
"""
from __future__ import annotations

import io
import json
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import entries as E  # noqa: E402


def page_html(title: str, article: str = "", box: str = "", tags: tuple[str, ...] = ("scp",), pid: int = 1) -> str:
    tag_links = "".join(f'<a href="/system:page-tags/tag/{t}#pages">{t}</a>' for t in tags)
    return (f"<script>WIKIREQUEST.info.pageId = {pid};</script>"
            f'<div id="page-title">{title}</div><div id="page-content">'
            f'<span class="number prw54353">+42</span>{article}{box}</div>'
            f'<div class="page-tags"><span>{tag_links}</span></div>'
            '<div id="license-area" class="license-area">Unless otherwise stated <a rel="license" '
            'href="http://creativecommons.org/licenses/by-sa/3.0/">Creative Commons Attribution-ShareAlike 3.0 License</a></div>')


def licence_box(title: str, authors: str, pictures: list[dict]) -> str:
    blocks = "".join(
        "<blockquote><p>" + "<br />".join(f"<strong>{k}:</strong> {v}" for k, v in p.items()) + "</p></blockquote>"
        for p in pictures)
    return ('<div class="licensebox"><p>Cite this page as:</p><blockquote><p>&quot;<a href="/x">'
            f'{title}</a>&quot; by {authors}, from the <a href="https://scpwiki.com">SCP Wiki</a>. Licensed under '
            '<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA</a>.</p></blockquote>'
            f"{blocks}</div>")


def history(rows: list[tuple[int, str, str, str]]) -> str:
    """rows: (n, flags, date as epoch seconds string, comment)."""
    trs = "".join(
        f'<tr id="revision-row-{1000 + n}"><td>{n}.</td><td><span class="spantip" title="x">{f}</span></td>'
        f'<td><a href="https://www.wikidot.com/user:info/someone">Someone</a></td>'
        f'<td><span class="odate time_{t} format_x">d</span><td style="font-size: 90%">{c}</td></tr>'
        for n, f, t, c in rows)
    return json.dumps([trs])


class Cache:
    def __init__(self, root: Path):
        self.root = root

    def put(self, page: str, html: str, hist: str | None = None, sources: dict[str, str | None] | None = None) -> None:
        """A page and its history, with the source of every revision that has one: "text" unless `sources` gives it,
        and none at all where `sources` gives None (a revision never fetched)."""
        for kind, name, text in (("pages", f"{E.slug(page)}.html", html), ("history", f"{E.slug(page)}.json", hist)):
            if text is not None:
                (self.root / kind).mkdir(parents=True, exist_ok=True)
                (self.root / kind / name).write_text(text, encoding="utf-8")
        for rid in E.sourced_revisions(E.history_rows(self.root, page)):
            text = (sources or {}).get(rid, "text")
            if text is not None:
                self.source(rid, text)

    def source(self, rid: str, text: str) -> None:
        (self.root / "sources").mkdir(parents=True, exist_ok=True)
        (self.root / "sources" / f"{rid}.txt").write_text(text, encoding="utf-8")


NEW = history([(0, "N", "1200000000", "")])


class Rule(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.cache = Cache(self.root / "cache")
        self.seed = self.root / "seed.json"
        self.out = self.root / "entries.json"

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def build(self, pages: list[dict]) -> dict:
        self.seed.write_text(json.dumps({"written": "2026-12-10", "pages": pages}), encoding="utf-8")
        doc = E.build(self.seed, self.out, self.cache.root, fetch=False)
        return {e["page"]: e for e in doc["entries"]}

    def test_free_pictures_give_usable(self) -> None:
        box = licence_box("SCP-9001", "Alice and Bob", [
            {"Filename": "a.png", "Author": "Alice", "License": "CC BY-SA 3.0", "Source Link": "SCP Wiki"},
            {"Filename": "b.jpg", "Author": "Carol", "License": "Public Domain", "Source Link": "Wikimedia Commons"}])
        self.cache.put("scp-9001", page_html("SCP-9001", '<img src="https://x/local--files/scp-9001/a.png">', box), NEW)
        e = self.build([{"page": "scp-9001", "named_by": ["licence"]}])["scp-9001"]
        self.assertEqual(e["use"], "usable")
        self.assertEqual(e["authors"], ["Alice", "Bob"])
        self.assertEqual(e["text"], "CC BY-SA 3.0")
        self.assertEqual(sorted(p["free"] for p in e["pictures"]), ["free", "free"])

    def test_planted_not_free_picture_gives_not_used(self) -> None:
        box = licence_box("SCP-9002", "Alice", [
            {"Filename": "a.png", "Author": "Alice", "License": "CC BY-SA 3.0"},
            {"Filename": "nc.png", "Author": "Dave", "License": "CC BY-NC 3.0"}])
        self.cache.put("scp-9002", page_html("SCP-9002", "", box), NEW)
        e = self.build([{"page": "scp-9002", "named_by": ["licence"]}])["scp-9002"]
        self.assertEqual(e["use"], "not used")
        self.assertIn("nc.png", e["why"])

    def test_copyright_with_permission_is_not_free(self) -> None:
        self.assertEqual(E.classify("Copyrighted (Used with permission)")[0], "not free")

    def test_by_sa_4_cannot_come_into_a_3_0_game(self) -> None:
        self.assertEqual(E.GAME_LICENCE, "3.0")
        self.assertEqual(E.classify("CC BY-SA 4.0")[0], "not free")
        self.assertEqual(E.classify("Creative Commons Attribution-ShareAlike 3.0 Unported")[0], "free")
        self.assertEqual(E.classify("CC BY-SA")[0], "unknown")

    def test_spellings_the_pages_use(self) -> None:
        cases = {"CC-BY-SA 3.0": "free", "CC SA-BY 3.0": "free", "CC-3.0-BY-SA": "free", "cc-by-2.0": "free",
                 "CC BY-2.0 Generic": "free", "CC Attribution 2.0": "free", "CC0 1.0": "free", "Public domain": "free",
                 "CC BY-SA 3.0 (Public Domain Components)": "free", "CC BY SA 4.0": "not free",
                 "Creative Commons Attribution-Share Alike 4.0 International": "not free", "CC BY-NC-SA 2.0": "not free",
                 "CC 3.0": "unknown", "reproduction permitted if credited": "unknown", "": "unknown"}
        for given, want in cases.items():
            self.assertEqual(E.classify(given)[0], want, given)

    def test_credit_lines_and_file_cells(self) -> None:
        self.assertEqual(E.split_authors("Gabriel Jade, rewritten by djkaktus & Gabriel Jade"),
                         ["Gabriel Jade", "djkaktus (rewrite)", "Gabriel Jade (rewrite)"])
        self.assertEqual(E.split_authors("Dr Gears and Epic Phail Spy"), ["Dr Gears", "Epic Phail Spy"])
        self.assertEqual(E.file_names("a.png b.png"), ["a.png", "b.png"])
        self.assertEqual(E.file_names("CI%20Main.png, x y.svg"), ["CI Main.png", "x y.svg"])

    def test_seed_cannot_force_usable(self) -> None:
        box = licence_box("SCP-9003", "Alice", [{"Filename": "nc.png", "License": "CC BY-NC-SA 2.0"}])
        self.cache.put("scp-9003", page_html("SCP-9003", "", box), NEW)
        with self.assertRaises(ValueError):
            self.build([{"page": "scp-9003", "named_by": ["licence"], "use": "usable"}])
        with self.assertRaises(ValueError):
            E.decide({"page": "scp-9003", "use": "usable"}, True, "CC BY-SA 3.0", [], None, False)
        self.seed.write_text(json.dumps({"pages": [{"page": "scp-9003", "named_by": ["x"], "use": "usable"}]}))
        with redirect_stderr(io.StringIO()):
            self.assertEqual(E.main(["build", str(self.seed), "--out", str(self.out), "--cache", str(self.cache.root)]), 2)
        self.assertFalse(self.out.exists())

    def test_seed_can_mark_not_used(self) -> None:
        self.cache.put("scp-9004", page_html("SCP-9004", "", licence_box("SCP-9004", "Alice", [])), NEW)
        e = self.build([{"page": "scp-9004", "named_by": ["licence"], "use": "not used", "why": "[judged] a reason"}])["scp-9004"]
        self.assertEqual((e["use"], e["why"]), ("not used", "[judged] a reason"))

    def test_unread_page_gives_unsettled(self) -> None:
        e = self.build([{"page": "scp-9005", "named_by": ["licence"]}])["scp-9005"]
        self.assertEqual(e["use"], "unsettled")
        self.assertIn("not read", e["read"])

    def test_page_without_history_is_unread(self) -> None:
        self.cache.put("scp-9006", page_html("SCP-9006", "", licence_box("SCP-9006", "Alice", [])))
        self.assertEqual(self.build([{"page": "scp-9006", "named_by": ["licence"]}])["scp-9006"]["use"], "unsettled")

    def test_deleted_file_with_no_record_is_unknown(self) -> None:
        hist = history([(0, "N", "1200000000", ""), (1, "F", "1200000100", 'Uploaded file "old.jpg".'),
                        (2, "F", "1600000000", 'File "old.jpg" deleted')])
        self.cache.put("scp-9007", page_html("SCP-9007", "", licence_box("SCP-9007", "Alice", [])), hist)
        e = self.build([{"page": "scp-9007", "named_by": ["licence"]}])["scp-9007"]
        self.assertEqual(e["use"], "unsettled")
        self.assertEqual(e["pictures"][0]["file"], "old.jpg")
        self.assertIn("deleted 2020-09-13", e["pictures"][0]["from"])

    def test_the_first_statue_entry_is_not_used(self) -> None:
        hist = history([(0, "N", "1216000000", ""), (1, "F", "1216000100", 'Uploaded file "SCP-173.jpg".'),
                        (2, "F", "1644800000", 'File "SCP-173.jpg" deleted')])
        self.cache.put("scp-173", page_html("SCP-173", "", licence_box("SCP-173", "Moto42", [])), hist)
        e = self.build([{"page": "scp-173", "named_by": ["licence"]}])["scp-173"]
        self.assertEqual(e["use"], "not used")
        self.assertEqual(e["pictures"][0]["free"], "not free")
        self.assertIsNotNone(e["likeness"])

    def test_a_picture_only_a_revision_embedded_is_unknown(self) -> None:
        hist = history([(0, "N", "1200000000", ""), (1, "S", "1300000000", "added a picture"),
                        (2, "S", "1400000000", "removed the picture")])
        self.cache.put("scp-9008", page_html("SCP-9008", "", licence_box("SCP-9008", "Alice", [])), hist)
        self.cache.source("1001", "[[image http://example.invalid/pic.jpg width=\"300px\"]]\ntext")
        self.cache.source("1000", "text")
        self.cache.source("1002", "text")
        e = self.build([{"page": "scp-9008", "named_by": ["licence"]}])["scp-9008"]
        self.assertEqual(e["use"], "unsettled")
        self.assertEqual([p["file"] for p in e["pictures"]], ["pic.jpg"])

    def test_shown_picture_missing_from_the_box_is_unknown(self) -> None:
        self.cache.put("scp-9009", page_html("SCP-9009", '<img src="https://x/local--files/scp-9009/c%20d.png">',
                                             licence_box("SCP-9009", "Alice", [])), NEW)
        e = self.build([{"page": "scp-9009", "named_by": ["licence"]}])["scp-9009"]
        self.assertEqual(e["use"], "unsettled")
        self.assertEqual(e["pictures"][0]["file"], "c d.png")

    def test_box_name_matches_a_shown_picture_across_url_encoding(self) -> None:
        box = licence_box("Hub", "Alice", [{"Filename": "CI%20Main.png", "Author": "A", "License": "CC BY-SA 3.0"}])
        self.cache.put("x-hub", page_html("Hub", '<img src="https://x/local--files/x-hub/CI%20Main.png">', box, ("group-hub", "hub")), NEW)
        e = self.build([{"page": "x-hub", "named_by": ["licence"]}])["x-hub"]
        self.assertEqual((e["use"], e["kind"], len(e["pictures"])), ("usable", "group", 1))

    def test_likeness_gives_not_used(self) -> None:
        self.cache.put("scp-3008", page_html("SCP-3008", "", licence_box("SCP-3008", "Mortos", [])), NEW)
        self.assertEqual(self.build([{"page": "scp-3008", "named_by": ["licence"]}])["scp-3008"]["use"], "not used")

    def test_a_page_the_staff_replaced_with_a_notice_is_not_used(self) -> None:
        # Regression (T1 integrator, 2026-12-10): scp-321 and scp-590 open the staff's removal notice, whose free text
        # and empty picture list came back "usable" when no seed line marked them.
        self.cache.put("scp-9010", page_html("Bright Works Message", "<p>These works were removed.</p>",
                                             licence_box("Bright Works Message", "Staff", []), ("staff",)), NEW)
        e = self.build([{"page": "scp-9010", "named_by": ["genre"]}])["scp-9010"]
        self.assertEqual(e["use"], "not used")
        self.assertIn("deleted", e["why"])

    def test_a_picture_under_a_comment_with_no_picture_word_is_found(self) -> None:
        # Regression (T1 verifier finding 1, 2026-12-10): SCP-096, SCP-294 and SCP-426 showed pictures in April Fools
        # edits whose comments named no picture; only picture comments were read, so all three came back usable.
        hist = history([(0, "N", "1200000000", ""), (1, "S", "1301616000", "April Fools"),
                        (2, "S", "1301702400", "reverting")])
        self.cache.put("scp-9011", page_html("SCP-9011", "", licence_box("SCP-9011", "Alice", [])), hist,
                       {"1001": "[[image 096afd.jpg]]\ntext"})
        e = self.build([{"page": "scp-9011", "named_by": ["licence"]}])["scp-9011"]
        self.assertEqual(e["use"], "unsettled")
        self.assertEqual([p["file"] for p in e["pictures"]], ["096afd.jpg"])
        self.assertEqual(e["revisions"], {"with_source": 3, "read": 3, "which": E.EVERY})

    def test_a_background_the_page_draws_is_a_picture(self) -> None:
        # Regression (T1 fixer, 2026-12-10): SCP-5031 draws scp_trans.png as a quote block's background, and the
        # Herman Fuller hub drew its poster's background in three revisions; neither check read a style's url().
        style = "<style>blockquote { background: url(&quot;http://x/local--files/y/scp_trans.png&quot;) no-repeat }</style>"
        self.cache.put("scp-9016", page_html("SCP-9016", style, licence_box("SCP-9016", "Alice", [])), NEW)
        e = self.build([{"page": "scp-9016", "named_by": ["licence"]}])["scp-9016"]
        self.assertEqual((e["use"], [p["file"] for p in e["pictures"]]), ("unsettled", ["scp_trans.png"]))
        hist = history([(0, "N", "1200000000", ""), (1, "S", "1300000000", "poster")])
        self.cache.put("x-hub", page_html("Hub", "", licence_box("Hub", "Alice", []), ("group-hub",)), hist, {
            "1001": '[[div style="background-image: url(/local--files/component:p/bg.png)"]]\n'
                    "[[include :scp-wiki:component:warning-box |bg-image=https://x/a/emblem.svg |text=hi]]\n"
                    '[[html]]<img src="http://x/local--files/x-hub/stair.png" width="300">[[/html]]'})
        e = self.build([{"page": "x-hub", "named_by": ["licence"]}])["x-hub"]
        self.assertEqual((e["use"], sorted(p["file"] for p in e["pictures"])), ("unsettled", ["bg.png", "emblem.svg", "stair.png"]))

    def test_a_passing_page_with_a_revision_not_read_is_unsettled(self) -> None:
        hist = history([(0, "N", "1200000000", ""), (1, "S", "1300000000", "typo")])
        self.cache.put("scp-9012", page_html("SCP-9012", "", licence_box("SCP-9012", "Alice", [])), hist, {"1001": None})
        e = self.build([{"page": "scp-9012", "named_by": ["licence"]}])["scp-9012"]
        self.assertEqual(e["use"], "unsettled")
        self.assertIn("1 revision not read", e["why"])

    def test_a_failing_page_keeps_its_picture_comment_read(self) -> None:
        hist = history([(0, "N", "1200000000", ""), (1, "S", "1300000000", "typo")])
        box = licence_box("SCP-9013", "Alice", [{"Filename": "nc.png", "License": "CC BY-NC 3.0"}])
        self.cache.put("scp-9013", page_html("SCP-9013", "", box), hist, {"1000": None, "1001": None})
        e = self.build([{"page": "scp-9013", "named_by": ["licence"]}])["scp-9013"]
        self.assertEqual((e["use"], e["revisions"]["which"]), ("not used", E.COMMENTED))

    def test_text_not_under_the_licence_is_unsettled(self) -> None:
        # Regression (T1 verifier finding 2, 2026-12-10): deleting decide()'s text rule passed every test, so a page
        # whose licence line was not found (text None) would have come back usable.
        free = [{"file": "a.png", "licence": "CC BY-SA 3.0", "free": "free"}]
        for text in (None, "CC BY-NC-SA 3.0", "CC BY-SA 4.0"):
            self.assertEqual(E.decide({"page": "scp-9014"}, True, text, free, None, False)[0], "unsettled", text)
        self.assertEqual(E.decide({"page": "scp-9014"}, True, "CC BY-SA 3.0", free, None, False)[0], "usable")

    def test_the_image_tag_with_no_picture_found_is_unsettled(self) -> None:
        # Regression (T1 r2 verifier finding 5, 2026-12-10): dropping the _image rule passed every test. A page the
        # wiki's staff tagged as holding a picture, where no picture is found, is not known to be free.
        hist = history([(0, "N", "1200000000", ""), (1, "A", "1300000000", "Added tags: _image. ")])
        self.cache.put("scp-9017", page_html("SCP-9017", "", licence_box("SCP-9017", "Alice", [])), hist)
        e = self.build([{"page": "scp-9017", "named_by": ["licence"]}])["scp-9017"]
        self.assertEqual((e["use"], [p["file"] for p in e["pictures"]]), ("unsettled", ["(unnamed)"]))
        self.assertIn("_image tag from 2011-03-13", e["pictures"][0]["licence"])

    def test_a_box_with_no_licence_line_takes_the_footer_s(self) -> None:
        # Regression (T1 r2 verifier finding 5, 2026-12-10): dropping the footer fallback passed every test; such a
        # page would read "not read" for its text and come back unsettled.
        box = licence_box("SCP-9018", "Alice", []).replace("Licensed under ", "Shared as ")
        self.cache.put("scp-9018", page_html("SCP-9018", "", box), NEW)
        e = self.build([{"page": "scp-9018", "named_by": ["licence"]}])["scp-9018"]
        self.assertEqual((e["text"], e["use"]), ("CC BY-SA 3.0", "usable"))

    def test_a_picture_removed_under_a_picture_comment_is_found_in_the_revision_before(self) -> None:
        # Regression (T1 r2 verifier finding 5, 2026-12-10): reading a picture comment's revision without the one
        # before it passed every test. The removed picture is only in the revision before; this page fails on its box,
        # so only the commented revisions are read.
        hist = history([(0, "N", "1200000000", ""), (1, "S", "1300000000", "typo"), (2, "S", "1400000000", "removed image")])
        box = licence_box("SCP-9019", "Alice", [{"Filename": "nc.png", "License": "CC BY-NC 3.0"}])
        self.cache.put("scp-9019", page_html("SCP-9019", "", box), hist, {"1001": "[[image old.jpg]]\ntext"})
        e = self.build([{"page": "scp-9019", "named_by": ["licence"]}])["scp-9019"]
        self.assertEqual((e["use"], e["revisions"]["which"]), ("not used", E.COMMENTED))
        old = next(p for p in e["pictures"] if p["file"] == "old.jpg")
        self.assertIn("embedded in revision 1", old["from"])

    def test_sources_are_named_never_addressed(self) -> None:
        name = E.source_name('<a href="https://commons.wikimedia.org/wiki/File:Wasps_1.svg">Wikimedia Commons</a>')
        self.assertEqual(name, "Wikimedia Commons, File:Wasps 1.svg")
        self.assertNotIn("://", E.source_name('<a href="https://unknown.example.org/a/b.png">https://unknown.example.org/a/b.png</a>'))
        self.assertEqual(E.plain("Bob (see https://www.flickr.com/people/bob) and www.example.org/x"),
                         "Bob (see Flickr, bob) and a site outside the wiki, x")
        self.assertEqual(E.plain("Station 1984 - geograph.org.uk - 292440.jpg"), "Station 1984 - Geograph - 292440.jpg")
        self.assertEqual(E.source_name("commons.wikimedia.org/wiki/File:Car.svg"), "Wikimedia Commons, File:Car.svg")
        self.assertEqual(E.source_name('<a href="/commons.wikipedia.org">commons.wikipedia.org</a>'), "Wikipedia")


class Fetch(unittest.TestCase):
    """What fetch asks the wiki for, with the wiki stubbed: no network."""

    class Stub(E.Fetcher):
        def __init__(self, cache: Path):
            super().__init__(cache, pause=0)
            self.asked: list[str] = []

        def _open(self, url: str, data: bytes | None = None, headers: dict | None = None) -> tuple[int, str]:
            return 404, ""

        def _module(self, form: dict) -> str | None:
            self.asked.append(form["revision_id"])
            return "text"

    def asked(self, box_pictures: list[dict]) -> list[str]:
        with tempfile.TemporaryDirectory() as d:
            cache = Cache(Path(d))
            hist = history([(0, "N", "1200000000", ""), (1, "S", "1300000000", "typo"), (2, "A", "1300000100", "tags")])
            cache.put("scp-9015", page_html("SCP-9015", "", licence_box("SCP-9015", "Alice", box_pictures)), hist,
                      {"1000": None, "1001": None})
            stub = self.Stub(Path(d))
            stub.all_for({"page": "scp-9015", "named_by": ["licence"]})
            return stub.asked

    def test_a_page_the_rule_would_pass_is_fetched_in_every_revision_with_a_source(self) -> None:
        self.assertEqual(self.asked([]), ["1000", "1001"])

    def test_a_page_the_rule_fails_is_fetched_in_its_picture_comments_only(self) -> None:
        self.assertEqual(self.asked([{"Filename": "nc.png", "License": "CC BY-NC 3.0"}]), [])


class Check(unittest.TestCase):
    def test_check_lists_absent_and_not_used_and_passes_usable(self) -> None:
        with tempfile.TemporaryDirectory() as d:
            ents = Path(d) / "entries.json"
            ents.write_text(json.dumps({"entries": [
                {"page": "scp-999", "use": "usable", "why": "[read] ok"},
                {"page": "scp-173", "use": "not used", "why": "[read] the statue"},
                {"page": "scp-863", "use": "usable", "why": "[read] ok"},
                {"page": "scp-682", "use": "unsettled", "why": "[read] a picture of unknown licence"}]}))
            doc = Path(d) / "doc.md"
            doc.write_text("SCP-999 is fine.\nSCP-173 is not.\nSCP-4242 is new.\nSCP-0863 is written long.\n"
                           "SCP-682 waits.\n")
            hits = E.check([str(doc)], ents)
            self.assertEqual(len(hits), 3)
            self.assertTrue(hits[0].endswith("SCP-173: not used: [read] the statue"))
            self.assertIn(":3: SCP-4242: not in entries.json", hits[1])
            # Regression (T1 r2 verifier finding 1, 2026-12-10): an unsettled entry, 69 of the 107, passed check
            # under a break that listed only "not used" ones, with every test green.
            self.assertTrue(hits[2].endswith(":5: SCP-682: unsettled: [read] a picture of unknown licence"), hits[2])
            waits = Path(d) / "waits.md"
            waits.write_text("Only SCP-682 here.\n")
            with redirect_stdout(io.StringIO()):
                self.assertEqual(E.main(["check", str(waits), "--entries", str(ents)]), 1)
            ok = Path(d) / "ok.md"
            ok.write_text("Only SCP-999 here.\n")
            with redirect_stdout(io.StringIO()):
                self.assertEqual(E.main(["check", str(ok), "--entries", str(ents)]), 0)
                self.assertEqual(E.main(["check", str(doc), "--entries", str(ents)]), 1)


class Data(unittest.TestCase):
    """The committed entries.json: its uses follow the rule, and it holds no address."""

    def setUp(self) -> None:
        f = HERE / "entries.json"
        if not f.exists():
            self.skipTest("entries.json not built yet")
        self.text = f.read_text(encoding="utf-8")
        self.doc = json.loads(self.text)
        self.seed = {s["page"]: s for s in E.load_seed(HERE / "seed.json")["pages"]}

    def test_every_seed_page_has_an_entry(self) -> None:
        self.assertEqual(sorted(self.seed), sorted(e["page"] for e in self.doc["entries"]))

    def test_uses_follow_the_rule(self) -> None:
        for e in self.doc["entries"]:
            read = "not read" not in e["read"]
            like = E.LIKENESS.get(e["page"])
            unread = e["revisions"]["with_source"] - e["revisions"]["read"]
            use, _ = E.decide(self.seed[e["page"]], read, e["text"], e["pictures"], like[0] if like else None, False,
                              E.REMOVED.get(e["id"]), unread)
            self.assertEqual(use, e["use"], e["page"])

    def test_a_usable_entry_was_read_in_every_revision(self) -> None:
        for e in self.doc["entries"]:
            if e["use"] == "usable":
                self.assertEqual((e["revisions"]["which"], e["revisions"]["read"]),
                                 (E.EVERY, e["revisions"]["with_source"]), e["page"])

    def test_each_picture_mark_follows_its_licence(self) -> None:
        # Regression (T1 verifier finding 3, 2026-12-10): the rule test fed decide() the stored marks, so a licence
        # edited by hand to "All Rights Reserved" under a mark left "free" passed.
        for e in self.doc["entries"]:
            for p in e["pictures"]:
                self.assertEqual(E.classify(p["licence"])[0], p["free"], f"{e['page']}: {p['file']}")

    def test_no_address(self) -> None:
        for bad in ("://", "www.", "wikidot.com", "wdfiles.com", "scpwiki.com"):
            self.assertNotIn(bad, self.text)
        self.assertEqual(E.HOST.findall(self.text), [])


if __name__ == "__main__":
    unittest.main(verbosity=1)
