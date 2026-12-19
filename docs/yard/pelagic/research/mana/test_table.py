"""Tests for table.py, the mana tables of pelagic's research. Standard library only.

  python3 -B -m unittest discover -s docs/yard/pelagic/research/mana -p test_table.py
"""
from __future__ import annotations

import io
import itertools
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from collections import defaultdict
from contextlib import redirect_stdout
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import table  # noqa: E402

TABLES = HERE / "tables.json"
PUBLISHED = HERE / "published.json"

# A deck small enough to list every hand: 3 sources of the colour (c), 2 other sources (o), 7 spells (s).
SMALL = ["c"] * 3 + ["o"] * 2 + ["s"] * 7


def tally(cards) -> tuple[int, int]:
    return sum(x == "c" for x in cards), sum(x in "co" for x in cards)


def brute_london(n_draws: int) -> dict:
    """Every seven-card draw of the small deck, with Karsten's 2022 London rule (mana.md R1) as table.py reads it: keep
    seven with 2 to 5 sources; at six, bottom a spell when the hand holds four or more (his text says three or more,
    and both readings give the same 40-, 60- and 80-card tables), else a source; at five, aim at three sources and two
    spells; at four, three sources and a spell; sources off the colour go first."""
    idx = range(len(SMALL))
    hands = list(itertools.combinations(idx, 7))
    out: dict = defaultdict(float)
    reach = 1.0
    for keep in (7, 6, 5, 4):
        kept = []
        for h in hands:
            cards = sorted((SMALL[i] for i in h), key="osc".index)   # off-colour sources first, then spells last
            spells = [x for x in cards if x == "s"]
            sources = [x for x in cards if x != "s"]
            k = 7 - keep
            target_spells = keep - 3
            bottom_spells = min(k, max(0, len(spells) - target_spells))
            hand = sources[k - bottom_spells:] + spells[bottom_spells:]
            lands = sum(x != "s" for x in hand)
            if (keep == 7 and lands in (0, 1, 6, 7)) or (keep == 6 and lands in (0, 1, 5, 6)) or \
                    (keep == 5 and lands in (0, 1, 5)):
                continue
            kept.append((h, hand))
        p_keep = len(kept) / len(hands)
        for h, hand in kept:
            rest = [SMALL[i] for i in idx if i not in h]
            draws = list(itertools.combinations(rest, n_draws))
            for d in draws:
                out[tally(hand + list(d))] += reach * (1 / len(hands)) / len(draws)
        reach *= 1 - p_keep
    return dict(out)


def brute_vancouver(n_draws: int, on_top: str) -> dict:
    """Karsten's Vancouver rule (mana.md R2, R4): a fresh hand of 7, 6, 5 or 4; send back 7 with 0, 1, 6 or 7 sources, 6
    with 0, 1, 5 or 6, 5 with 0 or 5; after a mulligan, scry the top card: keep it if its kind is in `on_top`."""
    idx = range(len(SMALL))
    out: dict = defaultdict(float)
    reach = 1.0
    for size in (7, 6, 5, 4):
        hands = list(itertools.combinations(idx, size))
        kept = [h for h in hands if not (
            (size == 7 and tally([SMALL[i] for i in h])[1] in (0, 1, 6, 7)) or
            (size == 6 and tally([SMALL[i] for i in h])[1] in (0, 1, 5, 6)) or
            (size == 5 and tally([SMALL[i] for i in h])[1] in (0, 5)))]
        for h in kept:
            hand = [SMALL[i] for i in h]
            rest = [i for i in idx if i not in h]
            if size == 7:
                for d in itertools.combinations(rest, n_draws):
                    out[tally(hand + [SMALL[i] for i in d])] += reach / len(hands) / C(len(rest), n_draws)
                continue
            for top in rest:
                others = [i for i in rest if i != top]
                if SMALL[top] in on_top and n_draws > 0:
                    known, d_left = [SMALL[top]], n_draws - 1
                else:
                    known, d_left = [], n_draws
                for d in itertools.combinations(others, d_left):
                    p = reach / len(hands) / len(rest) / C(len(others), d_left)
                    out[tally(hand + known + [SMALL[i] for i in d])] += p
        reach *= 1 - len(kept) / len(hands)
    return dict(out)


def C(n: int, k: int) -> int:
    return table.C(n, k)


def as_dict(rows) -> dict:
    out: dict = defaultdict(float)
    for c, l, p in rows:
        out[(c, l)] += p
    return dict(out)


class Hypergeometric(unittest.TestCase):
    """The exact sums against listing every hand and draw of a 12-card deck."""

    def assertSame(self, ours: dict, theirs: dict) -> None:
        for key in set(ours) | set(theirs):
            self.assertAlmostEqual(ours.get(key, 0.0), theirs.get(key, 0.0), places=12, msg=str(key))

    def test_no_mulligan(self):
        for d in range(4):
            listed: dict = defaultdict(float)
            hands = list(itertools.combinations(range(12), 7))
            for h in hands:
                rest = [i for i in range(12) if i not in h]
                draws = list(itertools.combinations(rest, d))
                for dr in draws:
                    listed[tally([SMALL[i] for i in h + dr])] += 1 / len(hands) / len(draws)
            self.assertSame(as_dict(table.seen(12, 5, 3, 7, "none", d)), dict(listed))

    def test_london(self):
        for d in range(4):
            self.assertSame(as_dict(table.seen(12, 5, 3, 7, "london-karsten-2022", d)), brute_london(d))

    def test_vancouver_scry_for_the_colour(self):
        for d in range(4):
            self.assertSame(as_dict(table.seen(12, 5, 3, 7, "vancouver-karsten-2018", d)), brute_vancouver(d, "c"))

    def test_vancouver_scry_for_any_source(self):
        for d in range(4):
            self.assertSame(as_dict(table.seen(12, 5, 3, 7, "vancouver-karsten-2017", d)), brute_vancouver(d, "co"))

    def test_probabilities_sum_to_one(self):
        for mull in table.MULLIGANS:
            self.assertAlmostEqual(sum(p for _, _, p in table.seen(40, 17, 9, 7, mull, 4)), 1.0, places=12)


class Published(unittest.TestCase):
    """Each figure read (mana.md D5t) is reproduced within its own rounding, or listed as not reproduced with why."""

    def test_figures(self):
        figures = json.loads(PUBLISHED.read_text(encoding="utf-8"))["figures"]
        self.assertGreater(len(figures), 300)
        for f in figures:
            ours = table.check_value(f)
            with self.subTest(f["id"]):
                if f.get("reproduced") is False:
                    self.assertTrue(f.get("why"), "a figure not reproduced says why")
                    if f.get("modelled") is not False:      # a rule the script does not model may agree by chance
                        self.assertFalse(table.agrees(f, ours), "reproduced now: drop its mark")
                else:
                    self.assertTrue(table.agrees(f, ours), f"ours {ours}, theirs {f['value']}")

    def test_the_tables_hold_whole(self):
        """The 2022 40-card table and the 2017 land drops are reproduced whole: no mark hides one of them."""
        figures = json.loads(PUBLISHED.read_text(encoding="utf-8"))["figures"]
        whole = [f for f in figures if f["id"].startswith(("k22-40-", "k17-"))]
        self.assertEqual(len(whole), 19 + (12 + 9) * (8 + 2))
        self.assertTrue(all(f.get("reproduced") is not False for f in whole))

    def test_the_assumed_source_counts(self):
        """lands(N) at a mean cost of three gives R1's own assumptions: 17 sources in 40 cards and 25 in 60."""
        self.assertEqual(table.lands_for(40, 3.0), 17)
        self.assertEqual(table.lands_for(60, 3.0), 25)


class Tables(unittest.TestCase):
    tables = json.loads(TABLES.read_text(encoding="utf-8"))

    def test_sources_rise_with_pips_and_fall_with_the_turn(self):
        """At one deck size: more pips at the same turn never need fewer sources; a later turn with the same pips never
        needs more (R1's own table reads so: 14, 13, 12, 10, 9, 9 for one pip on turns 1 to 6 in 60 cards)."""
        rows = {(r["deck"], r["play"], r["cost"]["generic"], r["cost"]["pips"]): r["sources"]
                for r in self.tables["sources"] if r["sources"] is not None}
        for (deck, play, g, pips), k in rows.items():
            M = g + pips
            more_pips = rows.get((deck, play, g - 1, pips + 1))
            if more_pips is not None:
                self.assertLessEqual(k, more_pips, (deck, play, g, pips))
            later = rows.get((deck, play, g + 1, pips))
            if later is not None:
                self.assertGreaterEqual(k, later, (deck, play, M, pips))
            if play == "first" and (deck, "second", g, pips) in rows:
                self.assertGreaterEqual(k, rows[(deck, "second", g, pips)], (deck, g, pips))

    def test_every_check_agrees_or_says_why(self):
        for c in self.tables["checks"]:
            self.assertTrue(c["agrees"] or c.get("why"), c["figure"])

    def test_counts_follow_the_regression(self):
        for r in self.tables["counts"]:
            self.assertEqual(r["sources"], table.half_up(table.regression(r["deck"], r["meanCost"], r["cheapDraws"])))


class Again(unittest.TestCase):
    def run_table(self, *args: str) -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, "-B", str(HERE / "table.py"), *args], capture_output=True, text=True)

    def test_committed_file_rebuilds(self):
        r = self.run_table("again", str(TABLES))
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_a_value_changed_by_hand_fails(self):
        with tempfile.TemporaryDirectory() as d:
            copy = Path(d) / "tables.json"
            shutil.copy(TABLES, copy)
            t = json.loads(copy.read_text(encoding="utf-8"))
            row = next(r for r in t["sources"] if r["sources"] is not None)
            row["sources"] += 1
            copy.write_text(json.dumps(t, indent=1), encoding="utf-8")
            r = self.run_table("again", str(copy))
            self.assertEqual(r.returncode, 1, r.stdout + r.stderr)


class Answer(unittest.TestCase):
    def answer(self, *args: str) -> str:
        buf = io.StringIO()
        with redirect_stdout(buf):
            self.assertEqual(table.main(["answer", str(TABLES), *args]), 0)
        return buf.getvalue()

    def test_two_colours(self):
        line = self.answer("--demand", "1a*3 2a*3 1aa*2 3a*2 1b*3 2b*3 3bb*2 4b*2 5ab").splitlines()[0]
        head, rest = line.split(" sources: ")
        parts = rest.split(", ")
        self.assertEqual(int(head), int(parts[0].split()[0]) + int(parts[1].split()[0]))
        self.assertTrue(parts[0].endswith("of one colour") and parts[1].endswith("of another"))
        self.assertTrue(parts[2].startswith("for a curve of "))

    def test_one_colour(self):
        self.assertRegex(self.answer("--demand", "1a*4 2a*4 3a*3").splitlines()[0],
                         r"^\d+ sources, all of one colour, for a curve of \d\.\d$")

    def test_a_karsten_mulligan_needs_a_hand_of_seven(self):
        with self.assertRaises(ValueError):
            table.levels(40, 17, 9, 6, "london-karsten-2022")


if __name__ == "__main__":
    unittest.main()
