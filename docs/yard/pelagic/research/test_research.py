#!/usr/bin/env python3
"""Tests for pelagic's research folder, beside mana/test_table.py:

  python3 -B -m unittest discover -s docs/yard/pelagic/research -p test_research.py

Each holds a rule of this game that the harness does not hold for this folder (the T1 architect's join and D13,
2026-12-19): section 4.4's names held to the belongs rows and to the titles of Magic's cards; no measured reference
that is Magic's (the architect's D2); the founder's parity table, every row saying why; the owner's own words
(shape H), none of them Magic's; the titles lists read; the mana tables rebuilt from their parameters, and section
3.1's excerpt of them copied right.
"""
import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next(d for d in HERE.parents if (d / "yard" / "tools" / "research" / "belongs.py").exists())
TOOLS = REPO / "yard" / "tools" / "research"

sys.path.insert(0, str(TOOLS))
from readers import TAG  # noqa: E402

# The 4.4 bullets whose items are names the game may use; the others list what is kept off, or ids.
NAME_LINES = ("The title", "The reference families", "The look directions", "The sea's own words, nature's and free",
              "The plain rule words, any card game's (LN2026)")

# Magic's own works and owners, as the belongs rows write them, and the video games that show Magic's cards: no
# picture of any of them is measured (the architect's D2), under its own name or another.
MAGIC_OWNERS = {"a board game (Magic: The Gathering)", "a company (Wizards of the Coast)", "a company (Hasbro)",
                "a video game (Magic: The Gathering Arena)", "a video game (Magic: The Gathering Online)",
                "a video game (Magic: The Gathering (MicroProse, 1997))", "a video game (Magic Duels)",
                "a video game (Magic: The Gathering - Duels of the Planeswalkers 2012)", "a video game (Forge)"}
# Steam apps that are Magic's: Arena (magic R42) and the two Duels releases kin read (kin R46).
MAGIC_APPS = {2141910: "Magic: The Gathering Arena", 49470: "Magic: The Gathering - Duels of the Planeswalkers 2012",
              316010: "Magic Duels"}

# Shape H of the architect's contract: the owner's own words, never a match string.
OWN = ["pelagic", "deep sea", "the deep sea", "starter deck", "basic mana", "mana", "mana button", "autobalance",
       "mana colours", "mana colors", "card rewards"]


def run(tool: str, *args) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, "-B", str(TOOLS / tool), *args], capture_output=True, text=True, cwd=REPO)


def section(md: str, start: str, end: str) -> str:
    """The text from the heading that starts with `start` to the next one that starts with `end`."""
    a = md.index(start)
    return md[a:md.index(end, a + len(start))]


def names_4_4(md: str) -> list[str]:
    """The names of section 4.4's name bullets, one item each."""
    part = section(md, "### 4.4", "## 5.")
    out = []
    for label in NAME_LINES:
        m = re.search(r"^- \*\*" + re.escape(label) + r":\*\* (.*?)(?=^- \*\*|^\S|\Z)", part, re.M | re.S)
        if m is None:
            raise AssertionError(f"4.4 has no bullet {label!r}")
        out += [n.strip().rstrip(".") for n in " ".join(m.group(1).split()).split(";") if n.strip()]
    return out


def held(texts: list[str]) -> list[dict]:
    """The belongs rows the texts hit, as `belongs.py check --items` finds them."""
    with tempfile.TemporaryDirectory() as d:
        items = Path(d) / "items.json"
        items.write_text(json.dumps([{"where": t, "text": t} for t in texts]))
        r = run("belongs.py", "check", "--dir", str(HERE), "--items", str(items), "--json")
    if r.returncode not in (0, 1):
        raise AssertionError(r.stdout + r.stderr)
    return json.loads(r.stdout)["hits"]


def magic_references(refs: list[dict]) -> list[tuple]:
    """Each reference name or picture title a row of Magic's holds, and each Steam picture of one of Magic's apps."""
    texts = [r["name"] for r in refs] + [p["title"] for r in refs for p in r["pictures"] if "title" in p]
    return ([(h["where"], h["id"]) for h in held(texts) if h["owner"] in MAGIC_OWNERS]
            + [(r["id"], p["appid"]) for r in refs for p in r["pictures"] if p.get("appid") in MAGIC_APPS])


def parity_faults(rows: list[dict]) -> list[str]:
    """A row a screen list cannot be marked against: an untagged reason, no source or no date read."""
    out = []
    for row in rows:
        s = row.get("screen", "?")
        if not TAG.search(str(row.get("serves", ""))):
            out.append(f"{s}: serves untagged")
        out += [f"{s}: no {k}" for k in ("source", "checked") if not str(row.get(k, "")).strip()]
    return out


class Names(unittest.TestCase):
    def test_section_4_4_holds_no_name_on_the_belongs_list(self):
        r = run("belongs.py", "check", "--dir", str(HERE), str(HERE / "research.md"), "--section", "4.4")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_section_4_4_s_names_are_no_title_of_magic_s(self):
        names = names_4_4((HERE / "research.md").read_text())
        self.assertGreaterEqual(len(names), 30)
        self.assertIn("cyan smoke", names)
        r = run("titles.py", "check", "--dir", str(HERE), *names)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_a_magic_name_planted_in_section_4_4_is_found(self):
        # A whole card title owned.md names (section 4), planted among the reference families, fails the titles check;
        # a Nauctis place planted there fails the belongs check. So the two checks above read 4.4's names.
        text = (HERE / "research.md").read_text()
        line = "- **The reference families:** "
        self.assertEqual(text.count(line), 1)
        r = run("titles.py", "check", "--dir", str(HERE), *names_4_4(text.replace(line, line + "Leviathan; ")))
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn("Leviathan", r.stdout)
        with tempfile.TemporaryDirectory() as d:
            copy = Path(d) / "research.md"
            copy.write_text(text.replace(line, line + "the Bulwark Thermocline; "))
            r = run("belongs.py", "check", "--dir", str(HERE), str(copy), "--section", "4.4")
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn("owned-", r.stdout)


class Data(unittest.TestCase):
    def test_no_measured_reference_is_magic_s(self):
        refs = json.loads((HERE / "references" / "sources.json").read_text())["refs"]
        self.assertGreaterEqual(len(refs), 58)
        self.assertEqual(magic_references(refs), [])

    def test_a_magic_reference_under_any_name_is_found(self):
        def steam(rid, name, appid):
            return {"id": rid, "name": name, "pictures": [{"kind": "steam", "appid": appid, "id": 0, "file": "ss_x"}]}
        planted = [
            steam("arena", "A free digital card game", 2141910),
            steam("duels", "A card game on Steam", 49470),
            {"id": "back", "name": "Card scans",
             "pictures": [{"kind": "commons", "title": "File:Magic the Gathering card back.jpg"}]},
            {"id": "mtgo", "name": "Screens of Magic: The Gathering Online", "pictures": []},
        ]
        found = {w for w, _ in magic_references(planted)}
        self.assertEqual(found, {"arena", "duels", "File:Magic the Gathering card back.jpg",
                                 "Screens of Magic: The Gathering Online"})

    def test_the_founders_table_loads_and_every_row_says_why(self):
        rows = json.loads((HERE / "parity.json").read_text())["screens"]["rows"]
        r = subprocess.run(
            ["node", "--input-type=module", "-e",
             "import { parityTables } from './harness/reference/parity.ts';"
             "console.log(JSON.stringify(parityTables('pelagic').map(t => t.rows.length)))"],
            capture_output=True, text=True, cwd=REPO / "yard")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn(len(rows), json.loads(r.stdout.strip().splitlines()[-1]))
        self.assertEqual(parity_faults(rows), [])
        self.assertEqual(parity_faults([dict(rows[0], serves="because players need it", checked="")]),
                         [f"{rows[0]['screen']}: serves untagged", f"{rows[0]['screen']}: no checked"])

    def test_the_titles_lists_lint_and_hold_names_owned_read(self):
        r = run("titles.py", "lint", "--dir", str(HERE))
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        titles = {t["title"] for t in json.loads((HERE / "titles" / "magic-cards.json").read_text())["titles"]}
        self.assertGreaterEqual(len(titles), 30000)
        # owned.md names these as whole Magic card titles; an empty or misread fill loses them.
        owned = (HERE / "owned.md").read_text()
        for name in ("The Abyss", "Leviathan", "Island"):
            self.assertIn(name, owned)
            self.assertIn(name, titles)


class Join(unittest.TestCase):
    def test_own_words_are_shape_h_and_none_is_magic_s(self):
        lines = [ln.strip() for ln in (HERE / "belongs" / "own.txt").read_text().splitlines()
                 if ln.strip() and not ln.startswith("#")]
        self.assertEqual(lines, OWN)
        for name in ("magic", "mtg", "the gathering"):  # LN2003, LN2026
            self.assertNotIn(name, lines)

    def test_the_mana_tables_rebuild_from_their_parameters(self):
        script, tables = HERE / "mana" / "table.py", HERE / "mana" / "tables.json"
        r = subprocess.run([sys.executable, "-B", str(script), "again", str(tables)], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        with tempfile.TemporaryDirectory() as d:
            copy = Path(d) / "tables.json"
            data = json.loads(tables.read_text())
            data["sources"][0]["sources"] += 1
            copy.write_text(json.dumps(data, indent=1))
            r = subprocess.run([sys.executable, "-B", str(script), "again", str(copy)], capture_output=True, text=True)
        self.assertNotEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_section_3_1_s_excerpt_is_the_tables(self):
        # The excerpt is copied by hand from table.py's columns; each cell must be tables.json's own value.
        md = section((HERE / "research.md").read_text(), "### 3.1", "### 3.2")
        rows = [[c.strip() for c in line.strip().strip("|").split("|")] for line in md.splitlines()
                if line.startswith("| ") and not line.startswith("|---")]
        head, lands_row, body = rows[0], rows[1], rows[2:]
        self.assertEqual(head[:2], ["Cost", "Turn"])
        decks = [int(x) for x in head[2:]]
        data = json.loads((HERE / "mana" / "tables.json").read_text())
        first = [s for s in data["sources"] if s["play"] == "first"]
        need = {(s["deck"], s["cost"]["generic"], s["cost"]["pips"]): s["sources"] for s in first}
        lands = {(s["deck"], s["lands"]) for s in first if s["deck"] in decks}
        self.assertEqual({(n, int(x)) for n, x in zip(decks, lands_row[2:])}, lands)
        self.assertGreaterEqual(len(body), 8)
        for cost, turn, *cells in body:
            m = re.fullmatch(r"(\d*)(C+)", cost)
            generic, pips = int(m.group(1) or 0), len(m.group(2))
            self.assertEqual(int(turn), generic + pips, cost)
            self.assertEqual([int(x) for x in cells], [need[(n, generic, pips)] for n in decks], cost)


if __name__ == "__main__":
    unittest.main()
