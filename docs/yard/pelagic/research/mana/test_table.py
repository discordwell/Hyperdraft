"""Tests for table.py, the mana tables of pelagic's research. Standard library only.

  python3 -B -m unittest discover -s docs/yard/pelagic/research/mana -p test_table.py
"""
from __future__ import annotations

import io
import itertools
import json
import math
import re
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
MANA_MD = HERE.parent / "mana.md"

# A deck small enough to list every hand: 3 sources of the colour (c), 2 other sources (o), 7 spells (s).
SMALL = ["c"] * 3 + ["o"] * 2 + ["s"] * 7


def tally(cards) -> tuple[int, int]:
    return sum(x == "c" for x in cards), sum(x in "co" for x in cards)


def karsten_bottoms_spells(keep: int, spells: int) -> int:
    """The spells Karsten's 2022 text (mana.md R1) puts on the bottom from seven drawn, to keep `keep`, sentence by
    sentence, written apart from table.py so the brute force checks the code against the text."""
    if keep == 6:   # "we bottom a spell if we drew three or more spells, and we bottom a land otherwise"
        return 1 if spells >= 3 else 0
    if keep == 5:   # "two spells if we have four or more spells, a spell and a land if we have three spells, and ...
        return 2 if spells >= 4 else 1 if spells == 3 else 0   # ... two lands if we have two or fewer spells"
    if keep == 4:   # "close to three lands and one spell in an analogous way"
        return min(3, max(0, spells - 1))
    return 0


def brute_london(n_draws: int) -> dict:
    """Every seven-card draw of the small deck, with Karsten's 2022 London rule (mana.md R1) as his text states it:
    keep seven with 2 to 5 sources; bottom as `karsten_bottoms_spells` says; send back a six with 0, 1, 5 or 6 sources
    left and a five with 0, 1 or 5; keep any four; sources off the colour go to the bottom first."""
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
            bottom_spells = karsten_bottoms_spells(keep, len(spells))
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

    def test_a_six_bottoms_a_spell_once_it_holds_three(self):
        """Karsten 2022 (mana.md R1): "we bottom a spell if we drew three or more spells, and we bottom a land
        otherwise". Four sources (two of the colour) and three spells keep four sources and two spells; four sources
        and two spells bottom a source, off the colour first."""
        self.assertEqual(table._london_bottom(2, 2, 3, 6), (2, 2, 2))
        self.assertEqual(table._london_bottom(2, 3, 2, 6), (2, 2, 2))
        self.assertEqual(table._london_bottom(3, 1, 3, 6), (3, 1, 2))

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

    def test_mana_md_section_4_is_what_md_prints(self):
        buf = io.StringIO()
        with redirect_stdout(buf):
            self.assertEqual(table.main(["md", str(TABLES)]), 0)
        self.assertIn(buf.getvalue().rstrip("\n"), MANA_MD.read_text(encoding="utf-8"))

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


ANSWER_LINE = re.compile(r"^  colour (\w): (\d+) sources \(its hardest spell, (\w+)( gold)?, asks (\d+)\); that spell on "
                         r"curve (\d+\.\d)% of the games with (\d+) sources by turn \d+ \(aim (\d+)%\)$", re.M)


def section_7_2() -> str:
    md = MANA_MD.read_text(encoding="utf-8")
    start = md.index("### 7.2")
    return md[start:md.index("### 7.3", start)]


class Answer(unittest.TestCase):
    """The button's worked formula (mana.md section 7): its numbers, which LN2030's line and research.md quote, not only
    its shape."""

    def answer(self, *args: str) -> str:
        buf = io.StringIO()
        with redirect_stdout(buf):
            self.assertEqual(table.main(["answer", str(TABLES), *args]), 0)
        return buf.getvalue()

    def colours(self, out: str) -> list[dict]:
        return [{"colour": m[0], "sources": int(m[1]), "spell": m[2], "gold": bool(m[3]), "asks": int(m[4]),
                 "p": float(m[5]), "aim": int(m[7])} for m in ANSWER_LINE.findall(out)]

    def test_section_7_2_prints_what_answer_prints(self):
        """Each example of mana.md 7.2 shown in a block is answer's whole output for the demand its paragraph names."""
        blocks = re.findall(r'--demand "([^"<]+)"`(?:(?!--demand ").)*?```\n(.*?)```', section_7_2(), re.S)
        self.assertEqual(len(blocks), 3)
        for demand, printed in blocks:
            self.assertEqual(self.answer("--demand", demand), printed, demand)

    def test_section_7_2_s_other_runs(self):
        """The runs 7.2 and 5.4 quote in their prose, on the play unless said."""
        text = " ".join(section_7_2().split())
        deck25 = "1a*2 2a*3 3a*2 4a 2b*3 3b*2 4b"
        out = self.answer("--demand", deck25, "--cheap-draws", "4")
        self.assertTrue(out.startswith("9 sources: 5 of one colour, 4 of another, for a curve of 3.4\n  deck: 23 cards"))
        out = self.answer("--demand", deck25, "--deck", "30")
        self.assertTrue(out.startswith("13 sources: "))
        self.assertIn("note: 14 spells and 13 sources make 27 cards, not 30", out)
        out = self.answer("--demand", "a 1a*3 2a*3 3a*2 1aa 1b*4 2b*3 3b*2 4b 1bb 1ab*2", "--cheap-draws", "3")
        self.assertTrue(out.startswith("15 sources: 8 of one colour, 7 of another"))
        out = self.answer("--demand", "1a*3 2a*2 3a 1b*2 2b", "--play", "second")
        self.assertEqual({c["p"] for c in self.colours(out)}, {96.9})
        self.assertIn("(96.9%)", text)
        out = self.answer("--demand", "1a*2 2a*2 2b*2 3c*2 1aa 2bb 3cc")
        first = out.splitlines()[0]
        self.assertEqual(first, "8 sources: 3 of one colour, 3 of another, 2 of a third, for a curve of 3.3")
        self.assertIn(f'prints "{first[:-len(", for a curve of 3.3")]}', text)
        ps = [c["p"] for c in self.colours(out)]
        self.assertEqual(ps, [50.8, 64.3, 43.8])
        self.assertIn("in {:.1f}%, {:.1f}% and {:.1f}% of games".format(*ps), text)

    def test_the_count_follows_the_fit(self):
        """S solves S = (n + S) share - 0.28 d, share = (19.59 + 1.90 m) / 60 (mana.md R3, written here apart from
        table.py), so a cheaper curve or more cheap draws ask fewer sources."""
        for demand, cheap in (("1a*3 2a*2 3a 1b*2 2b", 0), ("1a*2 2a*3 3a*2 4a 2b*3 3b*2 4b", 0),
                              ("1a*2 2a*3 3a*2 4a 2b*3 3b*2 4b", 4), ("a*6 1a*6 2b*6", 0), ("3a*5 4b*5 5ab*4", 2)):
            spells = table.parse_demand(demand)
            n = sum(k for _, _, k in spells)
            m = sum((g + len(p)) * k for g, p, k in spells) / n
            share = (19.59 + 1.90 * m) / 60
            want = math.floor((n * share - 0.28 * cheap) / (1 - share) + 0.5)
            out = self.answer("--demand", demand, "--cheap-draws", str(cheap))
            self.assertEqual(int(out.split()[0]), want, demand)
            self.assertIn(f"{n} spells + {want} sources", out)

    def test_a_second_pip_asks_more_of_its_colour(self):
        one = {c["colour"]: c for c in self.colours(self.answer("--demand", "1a*4 2a*3 1b*4 2b*3"))}
        two = {c["colour"]: c for c in self.colours(self.answer("--demand", "1a*4 2a*2 1aa 1b*4 2b*3"))}
        self.assertGreater(two["a"]["asks"], one["a"]["asks"])
        self.assertEqual(two["a"]["spell"], "1aa")

    def test_a_gold_spell_asks_one_more_of_each_colour(self):
        out = self.answer("--demand", "1a*4 2a*3 1b*4 2b*3 1ab")
        N = int(re.search(r"deck: (\d+) cards", out)[1])
        S = int(out.split()[0])
        need = table.needed(N, S, 3, 1, "first", 7, 1, "london-karsten-2022", 0.90, 0.01)[0]   # 1ab: three mana, one pip
        for c in self.colours(out):
            self.assertEqual((c["spell"], c["gold"], c["asks"]), (f"2{c['colour']}", True, need + 1), c)

    def test_the_line_names_the_largest_colour_first(self):
        out = self.answer("--demand", "2a 1b*5 2b*4 3bb 4b*2 1bb")
        counts = [int(x) for x in re.findall(r"(\d+) of (?:one colour|another)", out.splitlines()[0])]
        self.assertEqual(counts, sorted(counts, reverse=True))
        self.assertGreater(counts[0], counts[1])
        self.assertEqual([c["sources"] for c in self.colours(out)], counts)
        self.assertEqual(self.colours(out)[0]["colour"], "b")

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
