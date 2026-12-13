#!/usr/bin/env python3
"""Tests for beast's research files as they stand: what the T1 r3 verifier found that no tool held. No network.

  python3 -B test_research.py            (from this folder)
"""
from __future__ import annotations

import json
import re
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(ROOT / "yard" / "tools" / "research"))
import belongs as B  # noqa: E402
import titles as T  # noqa: E402

READERS = sorted(p for p in HERE.glob("*.md"))
_CODE_HOST = re.compile(r"\b(?:github|gitlab|bitbucket|codeberg|sourceforge)\b|\brepository\s+[\w.-]+/[\w.-]+", re.I)


def cells(line: str) -> list[str]:
    s = line.strip()
    return [c.strip() for c in s[1:-1].split(" | ")]


def tables(text: str, head_start: str) -> list[tuple[list[str], list[list[str]]]]:
    """Every table whose header line starts with head_start: its header cells and its rows' cells."""
    lines = text.split("\n")
    out = []
    for i, line in enumerate(lines):
        if line.startswith(head_start):
            head = cells(line)
            rows = []
            j = i + 2
            while j < len(lines) and lines[j].startswith("| "):
                row = cells(lines[j])
                assert len(row) == len(head), f"line {j + 1}: {len(row)} cells under {len(head)} headings"
                rows.append(row)
                j += 1
            out.append((head, rows))
    return out


def section(text: str, heading: str) -> str:
    """The text under a '## ' heading, up to the next one."""
    at = text.index(f"\n## {heading}")
    end = text.find("\n## ", at + 1)
    return text[at:] if end < 0 else text[at:end]


class NoCodeHostAccount(unittest.TestCase):
    """T1 r3 verifier, finding 1: counts.md cited a decompiled copy of Slay the Spire by its code host's account and
    repository path. The repository is public: no file here names an account, and a code host's name is where one
    starts."""

    def test_no_file_names_a_code_host_or_an_account_path(self):
        hits = []
        for p in READERS:
            for n, line in enumerate(p.read_text(encoding="utf-8").split("\n"), 1):
                if _CODE_HOST.search(line):
                    hits.append(f"{p.name}:{n}: {line[:100]}")
        self.assertEqual(hits, [])


class SlayTheSpire2PagesSite(unittest.TestCase):
    """T1 r3 verifier, finding 2: depth.md named the Slay the Spire Wiki's sequel pages "the Slay the Spire 2 Wiki",
    the name of the separate wiki threshold.md says refused. A page of the "Slay the Spire 2:" namespace is the Slay the
    Spire Wiki's."""

    def test_sequel_namespace_pages_name_the_slay_the_spire_wiki(self):
        wrong = []
        for p in READERS:
            for head, rows in tables(p.read_text(encoding="utf-8"), "| Id | Site | Title |"):
                for r in rows:
                    if r[2].startswith("Slay the Spire 2:") and r[1] != "the Slay the Spire Wiki":
                        wrong.append(f"{p.name} {r[0]}: {r[1]}")
        self.assertEqual(wrong, [])


class NamesFilesHeld(unittest.TestCase):
    """T1 r3 verifier, finding 4: the tools take belongs/own.txt and titles/ as optional for any game, so deleting
    either passed every check. beast keeps both."""

    def test_own_words_hold_the_hero(self):
        self.assertTrue((HERE / "belongs" / B.OWN).is_file())
        self.assertLessEqual({"beast", "the beast"}, B.own_words(HERE))

    def test_lint_refuses_the_hero_as_a_match_string(self):
        rows, problems = B.load(HERE)
        self.assertEqual(problems, [])
        with tempfile.TemporaryDirectory() as tmp:
            shutil.copytree(HERE / "belongs", Path(tmp) / "belongs")
            plant = Path(tmp) / "belongs" / "plant.json"
            plant.write_text(json.dumps({"unit": "plant", "written": "2026-12-12", "rows": [
                {"id": "plant-1", "name": "a planted name", "kind": "name", "owner": "a planted owner",
                 "match": ["the beast"], "instead": "none", "why": "a plant [judged]"}]}), encoding="utf-8")
            _, problems = B.load(Path(tmp))
        self.assertTrue(any("plant-1" in p and B.OWN in p for p in problems), problems)

    def test_titles_list_is_held_and_read(self):
        got = T.load(HERE)
        self.assertIsNotNone(got, "titles/ is gone: titles.py check would ask nothing")
        titles, problems = got
        self.assertEqual(problems, [])
        self.assertGreater(len(titles), 10_000)
        self.assertIn(T.normalise("Dead Air"), T.index(titles))


class Section8Recounts(unittest.TestCase):
    """T1 r3 verifier, finding 3: counts.md section 8 gave v0.5's raised and core-mechanic counts with no column in
    D4v to recount them from. Every number of section 8 recounts from the tables it names."""

    def setUp(self):
        text = (HERE / "counts.md").read_text(encoding="utf-8")
        self.d4 = [r for _, rows in tables(text, "| Game and character | The fight read | Count |") for r in rows]
        [(self.d4s_head, self.d4s)] = tables(text, "| Game and character | Counts at once |")
        [(head, rows)] = tables(text, "| Count | In a starter fight, or a grown deck only |")
        self.d4v = [dict(zip(head, r)) for r in rows]

    @staticmethod
    def lead(cell: str) -> int | None:
        m = re.match(r"(\d+)\b", cell)
        return int(m.group(1)) if m else None

    def rows_of(self, game: str) -> tuple[list[dict], str]:
        fight = {"beast v0.5, a starter fight": ("starter",), "beast v0.5, a grown deck": ("starter", "grown deck only")}
        if game in fight:
            return [r for r in self.d4v if r["In a starter fight, or a grown deck only"] in fight[game]], "v"
        name = re.sub(r"\s*\([^)]*\)$", "", game)
        got = [dict(zip(("game", "fight", "Count", "whose", "Raised by the player", "Core mechanic", "learn", "cite"), r))
               for r in self.d4 if r[0] == name]
        self.assertTrue(got, f"no D4 rows for {game}")
        return got, "ref"

    def teaching(self, row: dict, kind: str) -> str:
        if kind == "v":
            words = row["What the screen says of it, at rest and in its tooltip"]
            self.assertNotIn("script", words.lower())
            return "nothing" if words.lower().startswith("no words") else "tooltip"
        cell = row["learn"].lower()
        return "script" if "script" in cell else "tooltip" if ("tooltip" in cell or "hover" in cell) else "nothing"

    def test_every_number_recounts(self):
        self.assertEqual(len(self.d4s), 8)
        for game, at_once, raised, core, script, tooltip, nothing in self.d4s:
            rows, kind = self.rows_of(game)
            with self.subTest(game=game):
                self.assertEqual(self.lead(at_once), len(rows))
                self.assertEqual(self.lead(raised), sum(r["Raised by the player"].lower().startswith("yes") for r in rows))
                self.assertEqual(self.lead(core), sum(not r["Core mechanic"].lower().startswith("no") for r in rows))
                taught = [self.teaching(r, kind) for r in rows]
                for way, cell in (("script", script), ("tooltip", tooltip), ("nothing", nothing)):
                    if self.lead(cell) is not None:
                        self.assertEqual(self.lead(cell), taught.count(way), way)

    def test_research_copies_d4s(self):
        text = (HERE / "research.md").read_text(encoding="utf-8")
        [(head, rows)] = tables(text, "| Game and character | Counts at once |")
        self.assertEqual((head, rows), (self.d4s_head, self.d4s))


class BelongsCountDated(unittest.TestCase):
    """T1 r3 verifier, finding 6: research.md 4.4 gave round 1's 263 belongs rows "at the join's last commit", read at
    round 3 as round 3's join, and nothing stated the check over the rows the folder holds. The gate section states
    4.4's check over the rows as they are, and every other count of the rows names the round it was read at."""

    def test_gate_states_the_names_check_over_the_live_rows(self):
        rows, problems = B.load(HERE)
        self.assertEqual(problems, [])
        gate = section((HERE / "research.md").read_text(encoding="utf-8"), "The gate")
        stated = [int(n.replace(",", "")) for n in re.findall(r"over the (\d[\d,]*) rows of `belongs/`", gate)]
        self.assertIn(len(rows), stated)
        files = len(list((HERE / "belongs").glob("*.json")))
        for f, n in re.findall(r"(\d+) files and (\d[\d,]*) rows", gate):
            self.assertEqual((int(f), int(n.replace(",", ""))), (files, len(rows)))

    def test_every_other_row_count_names_its_round(self):
        text = (HERE / "research.md").read_text(encoding="utf-8")
        gate = section(text, "The gate")
        rest = text.replace(gate, "")
        for para in re.split(r"\n\s*\n", rest):
            if re.search(r"\d+ rows of `belongs/`", para):
                self.assertRegex(para, r"round \d", para[:120])


if __name__ == "__main__":
    unittest.main()
