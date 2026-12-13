#!/usr/bin/env python3
"""Tests for only-skating's research folder, beside references/test_measure_refs.py:

  python3 -B -m unittest discover -s docs/yard/only-skating/research -p test_research.py

Each holds a rule the harness does not hold yet for this folder (the T1 architect's join, 2026-12-13): the names
check of sections 4.4 and 4.1, the trope names of the cast map, a common word as a match string (ask
T1-lint-common-word), an address in a data file (ask T1-sources-address), no Warhammer 40,000 work among the measured
references, the founder's parity table, the question ids, and the game's own words.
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
BELONGS = TOOLS / "belongs.py"
DICTIONARY = Path("/usr/share/dict/words")

sys.path.insert(0, str(TOOLS))
from readers import TAG, addresses  # noqa: E402

READERS = ["skate.md", "founder.md", "genre.md", "chaos.md", "grimdark.md", "xenos.md", "style.md", "look.md",
           "engine-costs.md", "what-binds.md"]
QID = re.compile(r"\bQ-[a-z]+-\d+\b")
FID = re.compile(r"\bF-[a-z]+-\d+\b")


def belongs(*args, cwd=REPO) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, "-B", str(BELONGS), *args], capture_output=True, text=True, cwd=cwd)


def section(md: str, start: str, end: str) -> str:
    """The text from the heading that starts with `start` to the next heading that starts with `end`."""
    a = md.index(start)
    return md[a:md.index(end, a + len(start))]


def held(texts: list[str]) -> list[dict]:
    """The belongs rows the texts hit, read as `check --items` reads them."""
    with tempfile.TemporaryDirectory() as d:
        items = Path(d) / "items.json"
        items.write_text(json.dumps([{"where": t, "text": t} for t in texts]))
        r = belongs("check", "--dir", str(HERE), "--items", str(items), "--json")
    if r.returncode not in (0, 1):
        raise AssertionError(r.stdout + r.stderr)
    return json.loads(r.stdout)["hits"] if r.stdout.strip() else []


class Names(unittest.TestCase):
    def test_section_4_4_holds_no_name_on_the_belongs_list(self):
        r = belongs("check", "--dir", str(HERE), str(HERE / "research.md"), "--section", "4.4")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_a_held_name_planted_in_section_4_4_is_found(self):
        # The check above reads 4.4 and not an empty section: the theme's collector, planted in the parties' line,
        # fails it (LN270: the game never names him).
        text = (HERE / "research.md").read_text()
        line = "- **The parties, by trope:** "
        self.assertEqual(text.count(line), 1)
        with tempfile.TemporaryDirectory() as d:
            planted = Path(d) / "research.md"
            planted.write_text(text.replace(line, line + "Trazyn; "))
            r = belongs("check", "--dir", str(HERE), str(planted), "--section", "4.4")
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn("xenos-", r.stdout)

    def test_the_frames_hold_no_name_on_the_belongs_list(self):
        # The frames are prose a later stage will reuse. Their seeds' ids ("F-chaos-1") carry a reader's short name,
        # so they are taken out before the check; the prose itself must hit nothing.
        text = (HERE / "research.md").read_text()
        frames = section(text, "### 4.1", "### 4.2")
        with tempfile.TemporaryDirectory() as d:
            copy = Path(d) / "research.md"
            copy.write_text(FID.sub("a seed", frames))
            r = belongs("check", "--dir", str(HERE), str(copy), "--section", "4.1")
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            self.assertIn("conscripts", frames)
            copy.write_text(FID.sub("a seed", frames).replace("conscripts", "Imperial Guard", 1))
            r = belongs("check", "--dir", str(HERE), str(copy), "--section", "4.1")
            self.assertEqual(r.returncode, 1, r.stdout + r.stderr)

    def test_the_cast_maps_trope_names_hold_no_name(self):
        # Regression: grimdark's tropes "the throne-bound god-emperor" and "the street judges" hit its own rows
        # grimdark-6 and grimdark-85 (the join, 2026-12-13); a trope name is a plain phrase a later stage may use.
        cast = section((HERE / "research.md").read_text(), "### 3.2", "### 3.3")
        names = [line.split("|")[1].strip() for line in cast.splitlines()
                 if line.startswith("| ") and not line.startswith(("| Trope", "|---"))]
        self.assertGreaterEqual(len(names), 38)
        self.assertEqual([(h["where"], h["id"]) for h in held(names)], [])
        self.assertTrue(held(["the throne-bound god-emperor", "the street judges"]))

    @unittest.skipUnless(DICTIONARY.is_file(), f"{DICTIONARY} is needed to tell a common word")
    def test_no_match_string_is_a_common_word_alone(self):
        # Ask T1-lint-common-word: lint takes a common word. A word below is in the dictionary, alone or as a stem,
        # but kept: in a card game about skating in a grim far future, its use would echo the work that holds it.
        kept = {
            "hearthstone": "genre-17: Blizzard's card game's title, in a card game (genre's kept word)",
            "chaos": "chaos-38: the theme's Chaos is Warhammer 40,000's (LN274); the dark power needs a name of its own (chaos's C1)",
            "bloodthirster": "chaos-46: the blood god's greater daemon, in a game with dark gods (chaos's C2)",
            "bloodletters": "chaos-46: the blood god's lesser daemons; a bloodletter is a surgeon, but in a game with daemons the plural is theirs (the join)",
            "obliterators": "chaos-56: the setting's fused warriors; as a band of foes in a grim far future the plural is theirs (the join)",
            "ultramarines": "grimdark-10: the best-known chapter; ultramarine is a pigment, but its plural names the chapter (the join)",
            "astartes": "style-1: the fan film's title and the setting's word for its knights; Astarte is a goddess (the join)",
            "goffs": "xenos-9: an Ork clan; goff is a dialect word, the plural is the clan (the join)",
            "warcraft": "xenos-60: Blizzard's title; its sense of the art of war is rare (xenos's kept word)",
            "starcraft": "xenos-70: Blizzard's title (xenos's kept word)",
            "lawgiver": "style-14: Judge Dredd's pistol, beside a fanatic empire's enforcers (style's kept word)",
        }
        words = {w.strip().lower() for w in DICTIONARY.read_text(errors="ignore").splitlines()}

        def stems(w):
            out = {w}
            if w.endswith("s"):
                out.add(w[:-1])
            if w.endswith("es"):
                out.add(w[:-2])
            if w.endswith("men"):
                out.add(w[:-3] + "man")
            return out

        common = [(f.name, row["id"], m) for f in sorted((HERE / "belongs").glob("*.json"))
                  for row in json.loads(f.read_text())["rows"] for m in row["match"]
                  if " " not in m and m not in kept and stems(m) & words]
        self.assertEqual(common, [])
        found = {m for f in (HERE / "belongs").glob("*.json") for row in json.loads(f.read_text())["rows"]
                 for m in row["match"]}
        self.assertEqual(set(kept) - found, set(), "a kept word no row holds any more")


class Data(unittest.TestCase):
    def test_no_address_in_a_data_file(self):
        # Ask T1-sources-address: the gate reads no data file for addresses.
        files = [*sorted((HERE / "references").glob("*.json")), HERE / "parity.json",
                 *sorted((HERE / "titles").glob("*.json"))]
        found = [(f.name, n, a) for f in files for n, line in enumerate(f.read_text().splitlines(), 1)
                 for a in addresses(line)]
        self.assertEqual(found, [])

    def test_no_measured_reference_is_a_warhammer_40000_work(self):
        # The architect's D5: the finish and the eighties are measured on other works, never on a picture made by or
        # for Games Workshop or a Warhammer 40,000 game's screenshots.
        sources = json.loads((HERE / "references" / "sources.json").read_text())["refs"]
        texts = [r["name"] for r in sources] + [p["title"] for r in sources for p in r["pictures"] if "title" in p]

        def theirs(h):
            o = h["owner"]
            return (o in ("a board game (Warhammer 40,000)", "a company (Games Workshop)")
                    or (o.startswith("a video game (") and "warhammer" in o.lower()))

        self.assertEqual([(h["where"], h["id"]) for h in held(texts) if theirs(h)], [])
        self.assertTrue([h for h in held(["Warhammer 40,000: Darktide", "Speed Freeks"]) if theirs(h)])

    def test_the_founders_table_loads_and_every_row_says_why(self):
        rows = json.loads((HERE / "parity.json").read_text())["screens"]["rows"]
        r = subprocess.run(
            ["node", "--input-type=module", "-e",
             "import { parityTables } from './harness/reference/parity.ts';"
             "console.log(JSON.stringify(parityTables('only-skating').map(t => t.rows.length)))"],
            capture_output=True, text=True, cwd=REPO / "yard")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(json.loads(r.stdout.strip().splitlines()[-1])[-1], len(rows))
        for row in rows:
            self.assertRegex(row.get("serves", ""), TAG, row["screen"])
            self.assertTrue(row.get("source", "").strip(), row["screen"])
            self.assertTrue(row.get("checked", "").strip(), row["screen"])


class Join(unittest.TestCase):
    def test_every_question_is_in_section_8_and_in_a_reader(self):
        md = (HERE / "research.md").read_text()
        joined = set(QID.findall(section(md, "## 8.", "## 9.")))
        asked = {q for f in READERS for q in QID.findall((HERE / f).read_text())}
        self.assertEqual(joined - asked, set(), "in section 8 but in no reader")
        self.assertEqual(asked - joined, set(), "in a reader but not in section 8")

    def test_own_words_are_shape_h_and_none_is_the_theme_s_borrowed_name(self):
        lines = [ln.strip() for ln in (HERE / "belongs" / "own.txt").read_text().splitlines()
                 if ln.strip() and not ln.startswith("#")]
        self.assertEqual(lines, ["only skating", "skating", "skate", "skater", "skaters", "skateboard", "skateboarding",
                                 "720", "booty", "lawn", "dark gods", "the dark gods",
                                 "consequences are for other people", "grimdark", "grim dark", "grim dark far future",
                                 "far future", "the far future"])
        for name in ("imperial guard", "orks", "trazyn", "chaos"):  # LN274
            self.assertNotIn(name, {ln.lower() for ln in lines})


if __name__ == "__main__":
    unittest.main()
