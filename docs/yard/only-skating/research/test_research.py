#!/usr/bin/env python3
"""Tests for only-skating's research folder, beside references/test_measure_refs.py:

  python3 -B -m unittest discover -s docs/yard/only-skating/research -p test_research.py

Each holds a rule the harness does not hold yet for this folder (the T1 architect's join, 2026-12-13): the names
check of sections 4.4 and 4.1, the trope names of the cast map and the readers' D5 tables, the rows section 4.4 holds
back, a common word as a match string (ask T1-lint-common-word), an address in any data file (ask T1-sources-address),
an owner off shape B's formats (ask T1-lint-owner), a tag that names nothing (ask T1-tags-bare), no Games Workshop work
among the measured references, the founder's parity table (ask T1-parity-empty), the question ids, the game's own
words, and two figures the verifier found on the wrong population.
"""
import json
import re
import statistics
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
BRACKET = re.compile(r"\[([^\[\]]*)\]")

# Shape B's owner formats (the architect's table): a check that keys on an owner misses a row whose owner is off them.
OWNER = re.compile(r"^(?:a video game|a board game|a television series|a company|a person|an organisation|this yard's game)"
                   r" \([^()]*(?:\([^()]*\)[^()]*)*\)$|^a film \(.+, \d{4}\)$|^a (?:song|book) \(.+, .+\)$")

# Games Workshop's other games, shape B's fixed string `a board game (<title>)`, held by grimdark (grimdark-43 to
# grimdark-63), and the board games grimdark holds that are not Games Workshop's, each with whose it is.
GW_GAMES = {"Blood Bowl", "Necromunda", "Space Hulk", "Epic", "Adeptus Titanicus", "Kill Team", "Warhammer Fantasy Battle",
            "Warhammer Age of Sigmar", "Gorkamorka", "Dark Future", "Battlefleet Gothic", "Mordheim", "Legions Imperialis",
            "Aeronautica Imperialis", "Space Crusade", "HeroQuest", "Warhammer Underworlds", "Warhammer Quest",
            "Blackstone Fortress", "Dark Millennium"}
NOT_GW = {"Grimdark Future": "One Page Rules' (grimdark-79)", "MÖRK BORG": "Pelle Nilsson and Johan Nohr's (grimdark-92)",
          "BattleTech": "the franchise of 1984, not Games Workshop's (grimdark-95)"}

# Dead Cells' twelve achievements for beating a boss without taking damage (FIGHT_BEAT_*_NODAMAGE), Steam's global
# percentages read by API on 2026-12-13 (chaos R28; the verifier's finding 8): the range the research quotes is theirs.
DEAD_CELLS_NO_HIT = {"BEHEMOTH": 19.9, "BERSERK": 12.2, "KINGSHAND": 7.4, "BEHOLDER": 6.1, "GIANT": 5.5, "GARDENER": 3.7,
                     "MAMATICK": 3.7, "COLLECTOR": 3.5, "QUEEN": 2.7, "DEATH": 2.1, "AMAZONS": 2.1, "DOOKU": 1.5}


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


def flat(text: str) -> str:
    """The text with every run of spaces and line breaks made one space, so a figure wrapped across lines reads whole."""
    return " ".join(text.split())


def first_cells(md: str, start: str, end: str) -> list[str]:
    """The first cell of every body row of the tables between two headings."""
    return [line.split("|")[1].strip() for line in section(md, start, end).splitlines()
            if line.startswith("| ") and not line.startswith("|---") and "|---" not in line
            and not line.lower().startswith(("| trope", "| id "))]


def gw(owner: str) -> bool:
    """Whether an owner is Games Workshop's: the setting, the company, its other games, a game set in its settings, or
    the fan film Astartes (the architect's rule 8 and D5)."""
    return (owner in ("a board game (Warhammer 40,000)", "a company (Games Workshop)")
            or owner in {f"a board game ({t})" for t in GW_GAMES}
            or (owner.startswith("a video game (") and "warhammer" in owner.lower())
            or owner.startswith("a film (Astartes, "))


def barred_references(refs: list[dict]) -> list[tuple]:
    """Each reference, by name or picture title, that is a Games Workshop work, and each Steam picture of an app on
    references/barred.json."""
    texts = [r["name"] for r in refs] + [p["title"] for r in refs for p in r["pictures"] if "title" in p]
    barred = {a["appid"] for a in json.loads((HERE / "references" / "barred.json").read_text())["apps"]}
    return ([(h["where"], h["id"]) for h in held(texts) if gw(h["owner"])]
            + [(r["id"], p["appid"]) for r in refs for p in r["pictures"] if p["kind"] == "steam" and p["appid"] in barred])


def data_files(root: Path) -> list[Path]:
    """Every data file of a research folder: the Public rule covers them all, not only the ones the gate reads."""
    return sorted(f for f in root.rglob("*") if f.is_file() and f.suffix in (".json", ".txt") and "__pycache__" not in f.parts)


def addresses_in(files: list[Path]) -> list[tuple]:
    return [(f.name, n, a) for f in files for n, line in enumerate(f.read_text().splitlines(), 1) for a in addresses(line)]


def parity_faults(rows: list[dict]) -> list[str]:
    """A row a screen list cannot be marked against: no affordance, an untagged reason, no source or no date read."""
    out = []
    for row in rows:
        s = row.get("screen", "?")
        aff = row.get("affordances")
        if not isinstance(aff, list) or not aff or not all(isinstance(a, str) and a.strip() for a in aff):
            out.append(f"{s}: no affordances")
        if not TAG.search(row.get("serves", "")):
            out.append(f"{s}: serves untagged")
        out += [f"{s}: no {k}" for k in ("source", "checked") if not str(row.get(k, "")).strip()]
    return out


def owner_faults(rows: list[dict]) -> list[str]:
    return [f"{r['id']}: {r['owner']!r}" for r in rows if not OWNER.match(r["owner"])]


def bare_tags(text: str) -> list[str]:
    """The word of each tag `[counted]`, `[read]` or `[inferred]` with nothing after it, alone or after a `;`: the
    contract asks for the method and population, the source, or what it follows from."""
    return [seg.strip() for m in BRACKET.finditer(text)
            for seg in m.group(1).split(";") if seg.strip() in ("counted", "read", "inferred")]


def defined_bare(text: str) -> set[str]:
    """The bare tags a file's head defines for itself (look.md: "`[counted]`: measured or counted by ..."), read before
    its first section."""
    head = text[:text.index("\n## ")] if "\n## " in text else ""
    return {w for w in ("counted", "read", "inferred") if f"`[{w}]`:" in head}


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

    def test_the_readers_trope_names_hold_no_name(self):
        # Regression (the verifier's finding 10): research.md renamed two of grimdark's tropes, but grimdark.md section
        # 4 kept "The throne-bound god-emperor" and "The street judges", which hit grimdark-6 and grimdark-85. A later
        # stage reads the readers' D5 tables too, so every trope name in them is held to the rows.
        tables = {"grimdark.md": ("## 4.", "## 5."), "xenos.md": ("## 2.", "## 3."), "chaos.md": ("## 5.", "## 6.")}
        names = [(f, n) for f, (a, b) in tables.items() for n in first_cells((HERE / f).read_text(), a, b)]
        self.assertGreaterEqual(len(names), 18 + 16 + 5)
        hits = held([n for _, n in names])
        self.assertEqual([(h["where"], h["id"]) for h in hits], [])
        self.assertTrue(held(["The throne-bound god-emperor", "The street judges"]))

    def test_the_setting_s_own_name_for_its_star_gods_is_held(self):
        # Regression (the verifier's finding 1): "the star gods in chains", the C'tan's trope name in sections 3.2 and
        # 4.4, is the setting's own name for them, and no row held it, so the 4.4 check passed it.
        self.assertIn("xenos-31", {h["id"] for h in held(["the star gods in chains"])})
        md = (HERE / "research.md").read_text()
        self.assertNotIn("star gods", section(md, "### 3.2", "### 3.3").lower())

    def test_section_4_4_holds_back_the_tropes_with_no_root_outside_the_setting(self):
        # Regression (the verifier's finding 1): 4.4 offered five tropes whose cues no work outside the setting shows
        # (the cast map's "none read") or one other work alone shows (the god who eats stars: Galactus); as drawn they
        # are the setting's designs (LN266, LN274), so 4.4 lists them apart and offers none of them.
        md = (HERE / "research.md").read_text()
        rows = [[c.strip() for c in line.split("|")[1:-1]] for line in section(md, "### 3.2", "### 3.3").splitlines()
                if line.startswith("| ") and not line.startswith(("| Trope", "|---"))]
        back = {r[0] for r in rows if r[3] == "none read"} | {"the god who eats stars"}
        self.assertEqual(len(back), 5)
        part = section(md, "### 4.4", "## 5.")
        offered = flat(part[part.index("- **The parties, by trope:**"):part.index("- **Held back, not offered:**")])
        held_back = flat(part[part.index("- **Held back, not offered:**"):part.index("- **Frames (4.1):**")])
        self.assertEqual({t for t in back if t in offered}, set())
        self.assertEqual({t for t in back if t not in held_back}, set())
        # Their belongs rows say so, and offer no stand-in drawn on them.
        ids = {i for r in rows if r[0] in back for i in re.findall(r"\b(?:grimdark|xenos)-\d+\b", r[2])}
        rows_by_id = {row["id"]: row for f in ("grimdark", "xenos")
                      for row in json.loads((HERE / "belongs" / f"{f}.json").read_text())["rows"]}
        self.assertEqual(len(ids), 5)
        self.assertEqual([i for i in sorted(ids) if not rows_by_id[i]["instead"].startswith("held back")], [])

    def test_the_founder_s_lawn_line_is_held(self):
        # Regression (the verifier's finding 9): founder-24 held the series' bail lines by eye only, and LN261's
        # collector makes "Stay off my lawn!" the line a later stage is likeliest to echo.
        self.assertIn("founder-24", {h["id"] for h in held(["Stay off my lawn!"])})
        self.assertEqual(held(["Get off my lawn, he says."]), [])  # the owner's own idiom is free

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
        # Ask T1-sources-address: the gate reads no data file for addresses. Regression (the verifier's finding 3):
        # this test read only references/, parity.json and titles/, so an address in a belongs row or the census passed.
        files = data_files(HERE)
        names = {f.relative_to(HERE).as_posix() for f in files}
        self.assertLessEqual({"belongs/xenos.json", "belongs/own.txt", "engine/census.json", "parity.json",
                              "references/sources.json", "references/barred.json"}, names)
        self.assertEqual(addresses_in(files), [])

    def test_an_address_planted_in_a_belongs_row_or_the_census_is_found(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            for rel in ("belongs/skate.json", "engine/census.json"):
                (root / rel).parent.mkdir(parents=True, exist_ok=True)
                (root / rel).write_text((HERE / rel).read_text().replace('{', '{"note": "see https://example.org/page", ', 1))
            found = addresses_in(data_files(root))
        self.assertEqual(sorted({f for f, _, _ in found}), ["census.json", "skate.json"])

    def test_every_owner_is_in_shape_b_s_formats(self):
        # Ask T1-lint-owner: lint takes any owner string, and the reference test below keys on owners. Regression (the
        # verifier's finding 5): grimdark-9's owner written "Games Workshop" passed lint and hid a source named for it.
        rows = [row for f in sorted((HERE / "belongs").glob("*.json")) for row in json.loads(f.read_text())["rows"]]
        self.assertGreaterEqual(len(rows), 540)
        self.assertEqual(owner_faults(rows), [])
        bad = [dict(rows[0], owner=o) for o in ("Games Workshop", "a film (Astartes)", "a book (Dune)", "a game (Doom)")]
        self.assertEqual(len(owner_faults(bad)), 4)

    def test_grimdark_s_board_games_are_each_games_workshop_s_or_named_not(self):
        # GW_GAMES is written out, so a new board-game row grimdark holds must be put on one side or the other.
        rows = json.loads((HERE / "belongs" / "grimdark.json").read_text())["rows"]
        titles = {r["owner"][len("a board game ("):-1] for r in rows
                  if r["owner"].startswith("a board game (") and r["owner"] != "a board game (Warhammer 40,000)"}
        self.assertEqual(titles - GW_GAMES - set(NOT_GW), set())
        self.assertEqual(GW_GAMES - titles, set(), "a Games Workshop game no row holds")

    def test_no_measured_reference_is_a_games_workshop_work(self):
        # The architect's rule 8 and D5: the finish and the eighties are measured on other works, never on a picture
        # made by or for Games Workshop, a frame of Astartes, or a screenshot of a game set in its settings.
        refs = json.loads((HERE / "references" / "sources.json").read_text())["refs"]
        self.assertEqual(barred_references(refs), [])

    def test_a_games_workshop_reference_under_any_name_is_found(self):
        # Regression (the verifier's finding 2): only the setting, the company and a game titled "Warhammer" were
        # counted, so Blood Bowl 3, a Commons file titled for Astartes, and Darktide's screenshots under a plain name
        # all passed.
        def steam(rid, name, appid):
            return {"id": rid, "name": name, "pictures": [{"kind": "steam", "appid": appid, "id": 0, "file": "ss_x"}]}
        planted = [
            steam("bb", "Blood Bowl 3", 999999901),
            {"id": "still", "name": "Stills", "pictures": [{"kind": "commons", "title": "File:Astartes fan film still.jpg"}]},
            steam("grim", "A grim co-op shooter", 1361210),
            steam("old", "Warhammer 40,000: Darktide", 999999902),
        ]
        found = barred_references(planted)
        self.assertEqual(sorted({w for w, _ in found}), sorted(
            ["Blood Bowl 3", "File:Astartes fan film still.jpg", "grim", "Warhammer 40,000: Darktide"]))

    def test_the_founders_table_loads_and_every_row_says_why(self):
        rows = json.loads((HERE / "parity.json").read_text())["screens"]["rows"]
        r = subprocess.run(
            ["node", "--input-type=module", "-e",
             "import { parityTables } from './harness/reference/parity.ts';"
             "console.log(JSON.stringify(parityTables('only-skating').map(t => t.rows.length)))"],
            capture_output=True, text=True, cwd=REPO / "yard")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(json.loads(r.stdout.strip().splitlines()[-1])[-1], len(rows))
        self.assertEqual(parity_faults(rows), [])

    def test_a_parity_row_with_no_affordances_is_refused(self):
        # Ask T1-parity-empty. Regression (the verifier's finding 4): the harness's reader takes `affordances: []`,
        # and this test did not look, so a row with nothing on its screen to mark loaded.
        row = json.loads((HERE / "parity.json").read_text())["screens"]["rows"][0]
        self.assertEqual(parity_faults([row]), [])
        for aff in ([], [""], ["  "]):
            self.assertEqual(parity_faults([dict(row, affordances=aff)]), [f"{row['screen']}: no affordances"])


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
                                 "far future", "the far future",
                                 # 2026-12-19, LN535: the owner's sentence is the game's description, word for word.
                                 "grim darkness of the far future", "there is only skating"])
        for name in ("imperial guard", "orks", "trazyn", "chaos"):  # LN274
            self.assertNotIn(name, {ln.lower() for ln in lines})


class Tags(unittest.TestCase):
    def test_no_tag_names_nothing_unless_its_file_defines_it(self):
        # Ask T1-tags-bare: tags.py takes `[counted]`, `[read]` and `[inferred]` with nothing after the word. Regression
        # (the verifier's finding 6): engine-costs.md held 24 bare `inferred` tags on its sizes. look.md's head defines
        # its bare `[counted]` (measure_refs.py on its tables' populations) and `[inferred]` (from the claims it names).
        found = {f.name: sorted(set(bare_tags(t)) - defined_bare(t))
                 for f in sorted(HERE.glob("*.md")) for t in [f.read_text()] if set(bare_tags(t)) - defined_bare(t)}
        self.assertEqual(found, {})
        self.assertEqual(defined_bare((HERE / "look.md").read_text()), {"counted", "inferred"})

    def test_a_bare_tag_planted_is_found(self):
        text = (HERE / "research.md").read_text()
        self.assertEqual(bare_tags(text), [])
        self.assertEqual(defined_bare(text), set())
        self.assertEqual(len(bare_tags(text + "\nA figure [counted]. A size [read R1; inferred]. [read]\n")), 3)


class Figures(unittest.TestCase):
    def test_the_finish_s_figures_name_their_population(self):
        # Regression (the verifier's finding 7): research.md gave the mean of all five of the finish's games as the
        # mean of the four led by orange. Both figures are recomputed from references.json.
        refs = json.loads((HERE / "references" / "references.json").read_text())["refs"]
        games = [r for r in refs if r["family"] == "the finish" and r["pictures"][0]["source"]["kind"] == "steam"]
        led = [r for r in games if r["mean"]["dominant"] == "orange"]
        self.assertEqual((len(games), len(led)), (5, 4))

        def means(rs):
            return (round(100 * statistics.mean(r["mean"]["black"] for r in rs)),
                    round(statistics.mean(r["mean"]["L_mean"] for r in rs)))

        (b5, l5), (b4, l4) = means(games), means(led)
        self.assertIn(f"the five average {b5}% near-black at L* {l5}, the four {b4}% at L* {l4}",
                      flat((HERE / "research.md").read_text()))
        self.assertIn(f"The five average {b5}% near-black at mean L* {l5}, the four orange-led {b4}% at L* {l4}",
                      flat((HERE / "look.md").read_text()))

    def test_dead_cells_no_hit_range_is_its_twelve_achievements(self):
        # Regression (the verifier's finding 8): the range was given as 2.1% to 19.9% with no population; Steam lists
        # twelve no-damage boss achievements and the lowest is 1.5%.
        lo, hi = min(DEAD_CELLS_NO_HIT.values()), max(DEAD_CELLS_NO_HIT.values())
        chaos, research = flat((HERE / "chaos.md").read_text()), flat((HERE / "research.md").read_text())
        self.assertIn(f"its twelve achievements for beating a boss without taking damage stand at {lo}% to {hi}%", chaos)
        self.assertIn(f"{lo}% to {hi}% in Dead Cells, over its twelve no-hit boss achievements", chaos)
        self.assertIn(f"its twelve no-hit boss achievements by {lo}% to {hi}%", research)
        self.assertNotIn("2.1% to 19.9%", chaos + research)


if __name__ == "__main__":
    unittest.main()
