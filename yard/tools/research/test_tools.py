#!/usr/bin/env python3
"""tags.py, belongs.py, entries.py and titles.py on a planted research folder: python3 yard/tools/research/test_tools.py.
The folder is a fixture game's, never a live one's; each fault below once passed."""
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parent

RESEARCH = """# Research

| Short name | File | Subject |
|---|---|---|
| genre | `genre.md` | The genre |
| look | `look.md` | The look |

## 1. Findings

**1. A headline that restates its bullets.**
- Two readers and a range [read: genre R1 to R2; look R1].
"""
GENRE = """# Genre

- A game [read, R1]; every story is genre's [counted, every story quoted in R2].

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | an encyclopedia | Minecraft | 2026-12-10, page | Sales |
| R2 | the dig wiki | Dig rules | 2026-12-10, API | Rules |
"""
LOOK = """# Look

Measured [counted: 40 references].

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Wikimedia Commons | File:Cage.jpg | 2026-12-10, API | The cage |
"""


def row(rid: str, name: str, owner: str, match: list[str]) -> dict:
    return {"id": rid, "name": name, "kind": "name", "owner": owner, "match": match, "instead": "a cage", "why": "[read R1]"}


class Tools(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name) / "docs/yard/orbit/research"
        (Path(tmp.name) / ".git").mkdir()
        for name, text in (("research.md", RESEARCH), ("genre.md", GENRE), ("look.md", LOOK)):
            self.write(name, text)
        self.belongs(row("capture-1", "Snare Orb", "a video game (Orb Catchers)", ["snare orb"]))

    def write(self, name: str, text: str) -> str:
        p = self.root / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")
        return str(p)

    def belongs(self, *rows: dict) -> None:
        self.write("belongs/capture.json", json.dumps({"unit": "capture", "written": "2026-12-10", "rows": rows}))

    def run_(self, tool: str, *args: str, **env: str) -> list[str]:
        """What the tool lists, each line without its file and line. Its options come after its files, which older Pythons refused (2026-12-19)."""
        r = subprocess.run([sys.executable, "-B", str(TOOLS / tool), *args, "--dir", str(self.root)], capture_output=True, text=True, env={**os.environ, **env})
        self.assertIn(r.returncode, (0, 1), r.stderr)
        return [line.split(": ", 1)[-1] for line in r.stdout.splitlines()]

    def test_a_clean_folder_lists_nothing_and_a_claim_with_nothing_behind_it_is_listed(self) -> None:
        self.assertEqual(self.run_("tags.py"), [])
        cases = (
            ("genre.md", GENRE, "quoted in R2].", "quoted in R2].\n- Said by nobody.", "untagged: - Said by nobody."),
            # 2026-12-10: a claim after a line's last tag passed, for the line holds a tag.
            ("genre.md", GENRE, "quoted in R2].", "quoted in R2]. No later stage takes it.", "untagged tail: No later stage takes it."),
            ("research.md", RESEARCH, "look R1", "look R9", "unresolved: look R9"),
            # 2026-12-12: a reader nobody is was read as the paper's own table, and a file cited whole was never looked for.
            ("research.md", RESEARCH, "look R1", "nosuch R1", "unresolved: nosuch R1 (no reader 'nosuch' in research.md's table)"),
            ("research.md", RESEARCH, "look R1", "docs/yard/research/none.md section 6", "unresolved: docs/yard/research/none.md (no such file)"),
            # 2026-12-13: a number after a second "read" was looked up in the first one's file, which holds an R2.
            ("look.md", LOOK, "references].", "references]. Two readings [read: genre R1; read R2].", "unresolved: R2"),
            # 2026-12-13: "[counted]" and no more let a figure stand on the wrong population.
            ("genre.md", GENRE, "[read, R1]", "[counted]", "bare tag: [counted]"),
        )
        for name, text, old, new, listed in cases:
            with self.subTest(listed=listed):
                self.assertEqual(self.run_("tags.py", self.write(name, text)), [])
                self.assertEqual(self.run_("tags.py", self.write(name, text.replace(old, new, 1))), [listed])
                self.write(name, text)

    def test_an_address_in_any_file_of_the_folder_is_listed(self) -> None:
        # 2026-12-13: only the papers were read, and addresses stood in the lists beside them.
        self.write("references/sources.json", json.dumps({"refs": [{"id": "r1", "population": "fetched from commons.wikimedia.org"}]}))
        self.write("engine/deep/census.txt", "read on https://example.org/census\n")
        self.assertEqual(sorted(x for x in self.run_("tags.py") if x.startswith("address")), ["address: commons.wikimedia.org", "address: https://example.org/census"])

    def test_a_name_that_belongs_to_another_work_is_found_however_it_is_written(self) -> None:
        text = self.write("later.md", "# Story\n\n- The cage: SNÁRE-ORB!\n- A snare\n  orb.\n- A snare, an orb.\n")
        self.assertEqual(self.run_("belongs.py", "check", text), ["capture-1 Snare Orb (a video game (Orb Catchers)); use instead: a cage"] * 2)

    def test_a_list_of_such_names_with_a_fault_in_it_is_refused(self) -> None:
        words = self.write("words", "cowman\norb\nplanted\ntrain\n")
        ours = row("capture-1", "Snare Orb", "a video game (Orb Catchers)", ["snare orb"])
        lint = lambda *more: len(self.belongs(ours, *more) or self.run_("belongs.py", "lint", YARD_DICT=words))  # noqa: E731
        other = lambda owner, match: row("capture-2", "A work", owner, [match])  # noqa: E731
        self.assertEqual(lint(other("a film (Alien, 1979)", "a planted orb")), 0)
        # 2026-12-12 and 13: one name in two rows, an owner in no known form, and a common word alone or as its plural, all passed.
        for bad in (other("a video game (Orb Catchers)", "snare-orb"), other("Games Workshop", "a planted orb"), other("a film (Alien, 1979)", "train"), other("a film (Alien, 1979)", "cowmen")):
            with self.subTest(bad=(bad["owner"], bad["match"])):
                self.assertEqual(lint(bad), 1)

    def test_an_entry_nobody_may_use_is_found_with_a_space_or_a_dash_in_its_number(self) -> None:
        # 2026-12-10: "SCP 096", and one with a dash for the hyphen, passed where "SCP-096" was listed.
        self.write("entries/entries.json", json.dumps({"game": "orbit", "entries": [{"id": "XQ-049", "page": "xq-049", "use": "usable", "why": "free"}, {"id": "XQ-173", "page": "xq-173", "use": "unsettled", "why": "one picture unknown"}]}))
        got = self.run_("entries.py", "check", self.write("bible.md", "XQ-173.\nXQ 173.\nXQ\u2013173.\nXQ\u2011173.\nXQ\u2014173\u2014a shy one.\nXQ 49 is free.\n"))
        self.assertEqual([g.split(":")[0] for g in got], ["XQ-173", "XQ 173", "XQ\u2013173", "XQ\u2011173", "XQ\u2014173"])

    def test_a_name_that_is_a_title_of_the_source_is_listed_and_one_that_only_holds_its_word_is_not(self) -> None:
        # 2026-12-10: a villain was called what an entry of the wiki the game draws on is called.
        self.write("titles/index.json", json.dumps({"list": "index", "from": "the fixture wiki's index", "read": "2026-12-10", "titles": [{"title": "The Doorman", "of": "XQ-303"}, {"title": "Ninety-Nine Bottles", "of": "XQ-099"}]}))
        self.assertEqual([len(self.run_("titles.py", "check", n)) for n in ("the Doorman", "DOORMAN", "ninety nine bottles!", "the Doorman's Key", "Bottles")], [1, 1, 1, 0, 0])

    def titles(self, *args: str, **pages: str) -> list[str]:
        """The titles `fill` takes from these pages of a wiki."""
        self.run_("titles.py", "fill", "--list", "made", "--site", "the fixture wiki", "--read", "2026-12-13", *args, *(self.write(f"saved/{n}.html", f"<html><head><title>{n} - Fixture Wiki</title></head><body>{p}</body></html>") for n, p in pages.items()))
        return [t["title"] for t in json.loads((self.root / "titles/made.json").read_text())["titles"]]

    def test_a_list_of_titles_holds_the_works_and_not_the_site_s_own_links(self) -> None:
        # 2026-12-12: the links to the wiki's hub and to each page's own companion were taken for titles.
        page = lambda n, li: f'<ul><li><a href="/hub">Universe Hub</a> - More on this.</li><li><a href="/{n}-tales">{n} - Tales Edition</a> - Tales of it.</li>{li}</ul>'  # noqa: E731
        self.assertEqual(self.titles(one=page("one", '<li><a href="/xq-303">XQ-303</a> - The Doorman</li>'), two=page("two", '<li><a href="/xq-404">XQ-404</a> - Not Found</li>')), ["The Doorman", "Not Found"])
        # 2026-12-13: a table gave none of its names and its list of sources instead; of a list of names with what they are, the names count.
        sources = "<h2>Sources</h2><ul><li>Index Astartes - Widowmakers</li></ul>"
        self.assertEqual(self.titles("--of", "a setting", "--take", "table", t=f'<h2>Chapters</h2><table class="wikitable"><tr><th>Chapter</th></tr><tr><td><a href="/a">Absolvers</a><sup class="reference">[1]</sup></td></tr><tr><td>Adulators</td></tr></table>{sources}'), ["Absolvers", "Adulators"])
        self.assertEqual(self.titles("--of", "a setting", "--take", "items", i=f"<h2>Fleets</h2><ul><li><b>Behemoth</b> - The first to come.</li><li>Leviathan</li></ul><h3>Timeline</h3><ul><li>998 First Sighting - A ship sees it.</li></ul>{sources}"), ["Behemoth", "Leviathan"])


if __name__ == "__main__":
    unittest.main()
