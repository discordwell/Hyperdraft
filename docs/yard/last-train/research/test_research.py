#!/usr/bin/env python3
"""Tests for last-train's research folder, beside references/test_measure_refs.py:

  python3 -B -m unittest discover -s docs/yard/last-train/research -p test_research.py

Each holds one fault the T1 r1 verifier found (2026-12-13) to its fix: section 4.4's names check, the titles near the
frames on the belongs list, a common word as a match string, and a source cited for more than it says.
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
BELONGS = REPO / "yard" / "tools" / "research" / "belongs.py"
DICTIONARY = Path("/usr/share/dict/words")


def belongs(*args) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, "-B", str(BELONGS), *args], capture_output=True, text=True, cwd=REPO)


def references(md: str) -> dict[str, str]:
    """A reader's References table: each id's whole row."""
    rows = md.split("\n## References", 1)[1].splitlines()
    return {m.group(1): line for line in rows if (m := re.match(r"\|\s*(R\d+)\s*\|", line))}


class Names(unittest.TestCase):
    def test_section_4_4_holds_no_name_on_the_belongs_list(self):
        # Regression: the join wrote its plant's word into 4.4's own closing paragraph, so the check research.md cites
        # as passing exited 1 (verifier finding 1).
        r = belongs("check", "--dir", str(HERE), str(HERE / "research.md"), "--section", "4.4")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_a_held_name_planted_in_section_4_4_is_found(self):
        # The check above reads 4.4 and not an empty section: a held name in the frames' line fails it.
        text = (HERE / "research.md").read_text()
        line = "- **Frames (4.1):** "
        self.assertEqual(text.count(line), 1)
        with tempfile.TemporaryDirectory() as d:
            planted = Path(d) / "research.md"
            planted.write_text(text.replace(line, line + "Moophisto; "))
            r = belongs("check", "--dir", str(HERE), str(planted), "--section", "4.4")
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn("cows-11", r.stdout)

    def test_titles_near_the_frames_are_held(self):
        # Regression: 4.4 named a frame "The Devil's Railroad", a 2000 AD serial's title, and offered "The Hell-Bound
        # Train" as free while Robert Bloch's 1958 story holds it; no row listed either (verifier findings 2 and 3).
        titles = {"The Devil's Railroad": "underworld-67", "Devils Railroad": "underworld-67",
                  "That Hell-Bound Train": "underworld-66", "Robert Bloch's That Hellbound Train": "underworld-66"}
        with tempfile.TemporaryDirectory() as d:
            items = Path(d) / "items.json"
            items.write_text(json.dumps([{"where": t, "text": t} for t in titles]))
            r = belongs("check", "--dir", str(HERE), "--items", str(items), "--json")
        self.assertEqual(r.returncode, 1, r.stderr)
        hits = {(h["where"], h["id"]) for h in json.loads(r.stdout)["hits"]}
        self.assertEqual(hits, set(titles.items()))

    @unittest.skipUnless(DICTIONARY.is_file(), f"{DICTIONARY} is needed to tell a common word")
    def test_no_match_string_is_a_common_word_alone(self):
        # Regression: cows-21 held `cowmen`, the plain plural of cowman, a cattleman, which a cattle game's own words
        # would hit (verifier finding 6; the architect's rule 7). A word below is in the dictionary but is kept: in a
        # card game about a train, its use would echo the work that holds it.
        kept = {"supercow", "animalism", "bobbery", "metallicize", "boneshaker", "keld", "hearthstone", "reckoners", "unrailed"}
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


class Sources(unittest.TestCase):
    def test_a_slaughterhouse_fight_cites_only_sources_that_record_one(self):
        # Regression: cows.md said three Steam games have a bovine fight its way out of a slaughterhouse and cited
        # Steer Madness, whose store page has its steer rescued from one (verifier finding 4).
        md = (HERE / "cows.md").read_text()
        refs = references(md)
        claims = [m for m in re.finditer(r"fights? its way out of a slaughterhouse", md)]
        self.assertTrue(claims)
        for m in claims:
            tag = re.search(r"\[read ([^\]]*)\]", md[m.end():])
            cited = re.findall(r"R\d+", tag.group(1))
            self.assertTrue(cited, md[m.start():m.end() + 80])
            for rid in cited:
                self.assertRegex(refs[rid], r"(?i)escap|flee|fight", f"{rid} is cited for a fight out of a slaughterhouse")


if __name__ == "__main__":
    unittest.main()
