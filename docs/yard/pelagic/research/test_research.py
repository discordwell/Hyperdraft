#!/usr/bin/env python3
"""Tests for pelagic's research folder, beside mana/test_table.py:

  python3 -B -m unittest discover -s docs/yard/pelagic/research -p test_research.py

Each holds a rule of this game that the harness does not hold for this folder (the T1 architect's join and D13,
2026-12-19): section 4.4's names held to the belongs rows and to the titles of Magic's cards; no measured reference
that is Magic's (the architect's D2); the founder's parity table, every row saying why; the owner's own words
(shape H), none of them Magic's; the titles lists read; the mana tables rebuilt from their parameters, and section
3.1's excerpt of them copied right. The T1 fixer's round (2026-12-19) added: every bullet of 4.4 read but the two that
list no name; the Steam apps of Magic's that Wikidata knows, and Commons files titled as a card; Nauctis's copy checks
covering every Nauctis row; a home for each thing LN2026 names; the yard's spent "deep" names; and no claim after a
block's last tag.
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
from readers import TAG, blocks, map_of, scope_reader, scope_research  # noqa: E402

# Every 4.4 bullet is read for names but these two, which list what is kept off and the owner's own words.
NOT_NAME_LINES = ("Kept off this list", "The owner's own words,")
NAME_LINES = ("The title", "The frames (4.3)", "The reference families", "The look directions",
              "The sea's own words, nature's and free", "The plain rule words, any card game's (LN2026)")

# Magic's own works and owners, as the belongs rows write them, and the video games that show Magic's cards: no
# picture of any of them is measured (the architect's D2), under its own name or another.
MAGIC_OWNERS = {"a board game (Magic: The Gathering)", "a company (Wizards of the Coast)", "a company (Hasbro)",
                "a video game (Magic: The Gathering Arena)", "a video game (Magic: The Gathering Online)",
                "a video game (Magic: The Gathering (MicroProse, 1997))", "a video game (Magic Duels)",
                "a video game (Magic: The Gathering - Duels of the Planeswalkers 2012)", "a video game (Forge)"}
# Steam apps that are Magic's: every video game of Magic's that Wikidata gives a Steam application ID (P1733), read
# 2026-12-19 (Arena, magic R42; the Duels releases, kin R46). Steam's appdetails answered with screenshots for 49470,
# 97330, 213850, 316010 and 2141910 that day, and not for the other three; all eight are held, as one may come back.
MAGIC_APPS = {2141910: "Magic: The Gathering Arena", 49400: "Magic: The Gathering - Duels of the Planeswalkers",
              49470: "Magic: The Gathering - Duels of the Planeswalkers 2012",
              97330: "Magic: The Gathering - Duels of the Planeswalkers 2013",
              213850: "Magic 2014 - Duels of the Planeswalkers", 255420: "Magic 2015 - Duels of the Planeswalkers",
              316010: "Magic Duels", 201190: "Magic: The Gathering - Tactics"}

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
    """The names of section 4.4's bullets, one item each: every bullet but NOT_NAME_LINES, so a bullet added later is
    read too."""
    part = section(md, "### 4.4", "## 5.")
    out, labels = [], []
    for m in re.finditer(r"^- \*\*(.+?)\*\* (.*?)(?=^- \*\*|^\S|\Z)", part, re.M | re.S):
        label = m.group(1).rstrip(":")
        labels.append(label)
        if label not in NOT_NAME_LINES:
            out += [n.strip().rstrip(".") for n in " ".join(m.group(2).split()).split(";") if n.strip()]
    missing = [x for x in NAME_LINES + NOT_NAME_LINES if x not in labels]
    if missing:
        raise AssertionError(f"4.4 has no bullet {missing}")
    return out


def titled(names: list[str]) -> list[str]:
    """The names that equal a title on titles/, as `titles.py check --items` finds them."""
    with tempfile.TemporaryDirectory() as d:
        items = Path(d) / "items.json"
        items.write_text(json.dumps([{"where": n, "text": n} for n in names]))
        r = run("titles.py", "check", "--dir", str(HERE), "--items", str(items), "--json")
    if r.returncode not in (0, 1):
        raise AssertionError(r.stdout + r.stderr)
    return [h["where"] for h in json.loads(r.stdout)["hits"]]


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
    """Each reference name or picture title a row of Magic's holds, each Steam picture of one of Magic's apps, and each
    Commons file whose title, less "File:" and its extension, is a card's or a set's title."""
    texts = [r["name"] for r in refs] + [p["title"] for r in refs for p in r["pictures"] if "title" in p]
    stems = {re.sub(r"\.\w+$", "", p["title"].removeprefix("File:")): p["title"]
             for r in refs for p in r["pictures"] if p.get("kind") == "commons"}
    return ([(h["where"], h["id"]) for h in held(texts) if h["owner"] in MAGIC_OWNERS]
            + [(r["id"], p["appid"]) for r in refs for p in r["pictures"] if p.get("appid") in MAGIC_APPS]
            + [(stems[s], "titles") for s in titled(list(stems))])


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
        # The frames bullet is read as well: a card title given to a frame is found.
        frames = "- **The frames (4.3):** "
        self.assertEqual(text.count(frames), 1)
        self.assertIn("The Abyss", titled(names_4_4(text.replace(frames, frames + "The Abyss; "))))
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
            steam("m14", "A card game of 2013", 213850),
            steam("dotp13", "A card game of 2012", 97330),
            {"id": "lotus", "name": "A flower", "pictures": [{"kind": "commons", "title": "File:Black Lotus.jpg"}]},
        ]
        found = {w for w, _ in magic_references(planted)}
        self.assertEqual(found, {"arena", "duels", "File:Magic the Gathering card back.jpg",
                                 "Screens of Magic: The Gathering Online", "m14", "dotp13", "File:Black Lotus.jpg"})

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


def owned_rows() -> list[dict]:
    return json.loads((HERE / "belongs" / "owned.json").read_text())["rows"]


def ids_in(cell: str) -> set[str]:
    """The row ids a cell names, "owned-26 to owned-36" read as the range."""
    out = set()
    for a, b in re.findall(r"(\w+-\d+)(?: to (\w+-\d+))?", cell):
        if b:
            unit = a.rsplit("-", 1)[0]
            out |= {f"{unit}-{n}" for n in range(int(a.rsplit("-", 1)[1]), int(b.rsplit("-", 1)[1]) + 1)}
        else:
            out.add(a)
    return out


def one_line(text: str) -> str:
    return " ".join(text.split())


class Owned(unittest.TestCase):
    def test_nauctis_s_copy_checks_cover_every_nauctis_row(self):
        """owned.md section 6 and research.md section 8 hold Nauctis to every row of it, and the guide's fallen whale
        demigods (owned R4) are one: Pelagic's own frame of a great body sunk to the floor is checked against them."""
        nauctis = {r["id"] for r in owned_rows() if r["name"].startswith("Nauctis")}
        self.assertIn("pockets of divinity", " ".join(r["why"] for r in owned_rows() if r["id"] in nauctis))
        for name, head in (("owned.md", "## 6."), ("research.md", "## 8.")):
            md = (HERE / name).read_text()
            part = md[md.index(head):]
            row = next(line for line in part.splitlines() if line.startswith("| Nauctis"))
            self.assertEqual(nauctis - ids_in(row.rstrip(" |").rsplit("|", 1)[1]), set(), name)
            self.assertIn("divinity", row, name)
        frames = one_line(section((HERE / "research.md").read_text(), "### 4.3", "### 4.4"))
        self.assertIn("whale demigods", frames)

    def test_each_thing_ln2026_names_has_a_home(self):
        """LN2026: the belongs list names card names and text, mana symbols and the tap symbol, the five colours'
        identities and colour-pie wording, card frames, art, set and world names, and trademarked keyword names. Each
        has an owned row (by its name) or a titles list."""
        names = [r["name"].lower() for r in owned_rows()]
        homes = {"card text": "rules text", "mana symbols": "mana symbols", "tap symbol": "tap symbol",
                 "the five colours' identities": "five colours as magic arranges", "colour-pie wording": "colour pie",
                 "card frames": "card frame", "art": "card art", "world names": "planes", "keyword names": "keyword"}
        for thing, word in homes.items():
            self.assertTrue(any(word in n for n in names), f"{thing}: no owned row whose name holds {word!r}")
        for listed in ("magic-cards", "magic-sets"):    # card names; set names
            self.assertGreater(len(json.loads((HERE / "titles" / f"{listed}.json").read_text())["titles"]), 300)


class Binds(unittest.TestCase):
    def test_every_spent_deep_name_is_named(self):
        """research.md finding 11 and what-binds item 3 count the yard's names that use the word "deep"; each is a
        match string of a house row, and each is named in both."""
        rows = json.loads((HERE / "belongs" / "house.json").read_text())["rows"]
        spent = {re.sub(r"^the ", "", m) for r in rows for m in r["match"] if re.search(r"\bdeep\b", m)}
        self.assertGreaterEqual(len(spent), 3)
        finding = one_line(section((HERE / "research.md").read_text(), "**11.", "## 2.")).lower()
        binds = (HERE / "what-binds.md").read_text()
        item = one_line(binds[binds.index("3. **The yard has spent the sea"):binds.index("4. **")]).lower()
        for name in spent:
            self.assertIn(name, finding)
            self.assertIn(name, item)


def strict_tails(path: Path, scope) -> list[str]:
    """Each block whose prose holds a word after its last tag: stricter than the gate's tail rule, which lets a clause
    that opens in lower case run on (look.md's "...: keep the ground lit", 2026-12-19)."""
    out = []
    for b in blocks(path.read_text(encoding="utf-8").splitlines(), scope):
        if b.kind in ("row", "headline"):
            continue
        prose, last = b.prose, None
        for last in TAG.finditer(prose):
            pass
        if last is None:
            continue
        depth, end = 0, len(prose)
        for i in range(last.start(), len(prose)):
            depth += {"[": 1, "]": -1}.get(prose[i], 0)
            if depth == 0:
                end = i + 1
                break
        rest = re.sub(r"\[[^\]]*\]", "", prose[end:])
        if re.search(r"[A-Za-z0-9]", rest):
            out.append(f"{path.name}:{b.line}: {one_line(prose[end:])[:60]}")
    return out


class Tags(unittest.TestCase):
    def test_no_claim_follows_a_block_s_last_tag(self):
        files = [(HERE / "research.md", scope_research)]
        files += [(HERE / f, scope_reader) for f in sorted(set(map_of(HERE).readers.values()))]
        self.assertGreaterEqual(len(files), 11)
        self.assertEqual([x for path, scope in files for x in strict_tails(path, scope)], [])

    def test_a_directive_after_the_last_tag_is_found(self):
        with tempfile.TemporaryDirectory() as d:
            plant = Path(d) / "plant.md"
            plant.write_text("# A\n\n## 1. B\n\n- **Watch.** The ground is dark [counted: table Y]: keep it lit.\n")
            self.assertEqual(len(strict_tails(plant, scope_reader)), 1)


if __name__ == "__main__":
    unittest.main()
