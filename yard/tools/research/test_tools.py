#!/usr/bin/env python3
"""tags.py, belongs.py and entries.py run on a planted research folder: a clean one lists nothing, and each planted
fault is listed. The folder is a fixture game's (`orbit`), never a live one's.

  python3 yard/tools/research/test_tools.py

Moved from the third game's research tools with them (ask T1-tools, 2026-12-10); the reader map is now the planted
research.md's own table, and the hero's own word the planted belongs/own.txt.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parent

RESEARCH = """# Research

Not scanned: the preamble, and its table of the readers, which is the folder's reader map.

| Short name | File | Subject |
|---|---|---|
| genre | `genre.md` | The genre |
| look | `look.md`, `references/` | The look |
| licence | `licence.md`, `entries/` | The licence |
| format | `format.md` | The format |
| comedy | `comedy.md` | Comedy |
| capture | `capture.md` | Capture |
| engine | `engine-costs.md`, `engine/` | The engine |
| binds | `what-binds.md` | What binds |
| belongs | `belongs/*.json` | What belongs to one work |

## The gate

1. **Every claim tagged.** Not scanned either.

## 1. Findings

Strongest first [judged].

**1. A headline that restates its bullets.**
- The reader read it [read: genre R1], and a wrapped line can start with a number (rule
  113) and is still the bullet's.
- Two readers and a range [read: genre R1 to R2; look R1].
- A reading outside the folder [read: docs/yard/other/research/deckbuilders.md R3].

Shares are of all pixels [counted: the table].

| Game | Share |
|---|---|
| One | 4% |

## 9. What the readers could not reach

- Section 9 is read [judged].

## After the numbered sections

- An untagged line under a heading with no number is not listed.

## Belongs to one work

| Owner | Kind | Name |
|---|---|---|
| a video game (Orb Catchers) | name | Snare Orb |
"""

GENRE = """# Genre

A reader file is scanned from its first line [judged].

## 1. Games

- A game [read, R1]; every story quoted in R2 is genre's [counted, every story quoted in R2].
- An ordered list inside a bullet [inferred: from its items]:
  1. Its first item [judged].
     - A child of the first item [judged].
  2. Its second item, after the child [judged].

| Game | Kind |
|---|---|
| Minecraft | founder |

[counted: one row per game]

## 2. Tables in sections

Caption for every table in this section: kinds [read R1].

### 2.1 One

| Game | Kind |
|---|---|
| Terraria | side-on |

```
- fenced code is not read
```

## Not reached

- An untagged line here is not listed.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | English Wikipedia | Minecraft | 2026-12-10, page | Sales |
| R2 | the dig wiki | Dig rules | 2026-12-10, API | Rules |

Only the first table is read.

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R3 | this repository | The brief | 2026-12-10 | Rulings |
"""

LOOK = """# Look

Measured [counted: 40 references, 2026-12-10].

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Wikimedia Commons | File:Cage.jpg | 2026-12-10, API | The cage |
"""

DECKBUILDERS = """# Deckbuilders

## References

| # | Title | Where | Used for |
|---|---|---|---|
| R3 | Monster Train | a store page | Clans |
"""

FORMAT = {
    "unit": "format",
    "written": "2026-12-10",
    "rows": [
        {"id": "format-1", "name": "Wurm Games", "kind": "name", "owner": "a company (Wurm Inc)", "match": ["wurm games"],
         "instead": "the challenge show", "why": "[read R1]"},
        {"id": "format-2", "name": "the gold plaque", "kind": "logo", "owner": "a site (Clipstream)", "match": [],
         "look": "a framed plaque with a triangle", "instead": "a trophy", "why": "[read R2]"},
    ],
}
CAPTURE = {
    "unit": "capture",
    "written": "2026-12-10",
    "rows": [
        {"id": "capture-1", "name": "Snare Orb", "kind": "name", "owner": "a video game (Orb Catchers)",
         "match": ["snare orb", "orb catchers"], "instead": "a cage", "why": "[read R4]"},
        {"id": "capture-2", "name": "weaken, then throw", "kind": "mechanic", "owner": "a video game (Orb Catchers)",
         "match": [], "instead": "", "why": "[read R4]"},
    ],
}

TEXT = """# A later stage's page

## 4. Story

### 4.4 Names

- The cage, the show.

### 4.5 Other names

- Nothing yet.

## References

| Id | Site | Title |
|---|---|---|
| R1 | a store | Orb Catchers |

## Belongs to one work

- Snare Orb is listed here.
"""


class Folder:
    """A planted repository: its root holds `.git`, a fixture game's research folder and another game's reader file."""

    def __init__(self, tmp: str):
        self.top = Path(tmp)
        (self.top / ".git").mkdir()
        self.root = self.top / "docs/yard/orbit/research"
        (self.root / "belongs").mkdir(parents=True)
        other = self.top / "docs/yard/other/research"
        other.mkdir(parents=True)
        (other / "deckbuilders.md").write_text(DECKBUILDERS, encoding="utf-8")
        files = {"research.md": RESEARCH, "genre.md": GENRE, "look.md": LOOK}
        for name in ("licence", "format", "comedy", "capture", "engine-costs", "what-binds"):
            files[f"{name}.md"] = f"# {name}\n\nNothing [judged].\n\n## References\n\n| Id | Site | Title | Read | Used for |\n|---|---|---|---|---|\n"
        for name, text in files.items():
            self.write(name, text)
        self.belongs_file("format", FORMAT)
        self.belongs_file("capture", CAPTURE)
        # The fixture game's own word: its hero is "the beast" here, as the third game's is (LN6, 2026-12-10).
        self.write("belongs/own.txt", "# The hero's own word, never a match string (the game's note, dated).\nthe beast\nbeast\n")

    def write(self, name: str, text: str) -> Path:
        p = self.root / name
        p.write_text(text, encoding="utf-8")
        return p

    def belongs_file(self, unit: str, data) -> None:
        self.write(f"belongs/{unit}.json", json.dumps(data, indent=2) if not isinstance(data, str) else data)

    def edit(self, name: str, old: str, new: str) -> None:
        p = self.root / name
        text = p.read_text(encoding="utf-8")
        assert old in text, old
        p.write_text(text.replace(old, new, 1), encoding="utf-8")

    def line_of(self, name: str, text: str) -> int:
        return next(k for k, l in enumerate((self.root / name).read_text().splitlines(), 1) if text in l)

    def tags(self, *names: str) -> subprocess.CompletedProcess:
        return run("tags.py", "--dir", str(self.root), *(str(self.root / n) for n in names))

    def belongs(self, *args: str, words: Path | None = None) -> subprocess.CompletedProcess:
        return run("belongs.py", *args, "--dir", str(self.root), env={"YARD_DICT": str(words)} if words else {})

    def entries(self, *args: str) -> subprocess.CompletedProcess:
        return run("entries.py", "check", "--dir", str(self.root), *args)

    def titles(self, *args: str) -> subprocess.CompletedProcess:
        return run("titles.py", *args, "--dir", str(self.root))


def run(tool: str, *args: str, env: dict[str, str] = {}) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, "-B", str(TOOLS / tool), *args], capture_output=True, text=True, env={**os.environ, **env})


def kinds(r: subprocess.CompletedProcess) -> list[str]:
    """Each listed line without its file and line: "untagged: ...", "unresolved: ..." or "address: ..."."""
    return [l.split(": ", 1)[1] for l in r.stdout.splitlines()]


class Tags(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.f = Folder(self.tmp.name)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_a_clean_folder_lists_nothing(self) -> None:
        r = self.f.tags("research.md", "genre.md", "look.md")
        self.assertEqual((r.returncode, r.stdout), (0, ""), r.stdout + r.stderr)

    def test_a_planted_untagged_bullet_is_listed(self) -> None:
        self.f.edit("genre.md", "[counted, every story quoted in R2].\n", "[counted, every story quoted in R2].\n- Planted in a list.\n")
        self.f.edit("genre.md", "## 2. Tables", "- Planted below a table's caption.\n\n## 2. Tables")
        r = self.f.tags("genre.md")
        self.assertEqual(r.returncode, 1)
        g = self.f.root / "genre.md"
        self.assertEqual(
            r.stdout,
            f"{g}:{self.f.line_of('genre.md', 'Planted in')}: untagged: - Planted in a list.\n"
            f"{g}:{self.f.line_of('genre.md', 'Planted below')}: untagged: - Planted below a table's caption.\n",
        )

    def test_a_table_under_a_tagged_caption_is_not_listed_and_one_without_is(self) -> None:
        self.assertEqual(self.f.tags("research.md").stdout, "")
        self.f.edit("research.md", "Shares are of all pixels [counted: the table].", "Shares are of all pixels.")
        self.assertEqual(kinds(self.f.tags("research.md")), ["untagged: Shares are of all pixels.", "untagged: | One | 4% |"])

    def test_a_headline_with_no_tagged_block_under_it_is_listed(self) -> None:
        self.f.edit("research.md", "[read: genre R1], and a wrapped", ", and a wrapped")
        self.f.edit("research.md", "[read: genre R1 to R2; look R1]", "")
        self.f.edit("research.md", "[read: docs/yard/other/research/deckbuilders.md R3]", "")
        self.assertEqual([k[10:18] for k in kinds(self.f.tags("research.md"))], ["**1. A h", "- The re", "- Two re", "- A read"])

    def test_an_ordered_item_after_a_nested_child_is_its_own_block(self) -> None:
        self.f.edit("genre.md", "after the child [judged]", "after the child")
        self.assertEqual(kinds(self.f.tags("genre.md")), ["untagged: 2. Its second item, after the child."])

    def test_a_sentence_after_a_block_s_last_tag_is_an_untagged_tail(self) -> None:
        # Regression (T1 verifier finding 4, 2026-12-10): a claim after a bullet's last tag passed, since the bullet
        # holds a tag; what-binds.md's five "Reading:" lines and research.md's "no later stage takes the number".
        self.f.edit("genre.md", "is genre's [counted, every story quoted in R2].",
                    "is genre's [counted, every story quoted in R2]. Reading: no later stage takes it.")
        self.f.edit("genre.md", "  2. Its second item, after the child [judged].",
                    "  2. Its second item, after the child [judged]; a clause that runs on is the item's.")
        self.f.edit("genre.md", "A reader file is scanned from its first line [judged].",
                    "A reader file is scanned from its first line [judged]. So is this [inferred: from the rule].")
        r = self.f.tags("genre.md")
        self.assertEqual(kinds(r), ["untagged tail: Reading: no later stage takes it."])
        self.assertEqual(r.stdout.split(": ")[0].rsplit(":", 1)[1], str(self.f.line_of("genre.md", "Reading:")))

    def test_a_citation_to_a_missing_row_is_unresolved(self) -> None:
        # The reader's own R8, another reader's R9, and R3, which sits in a second table under References.
        self.f.edit("research.md", "[read: genre R1 to R2; look R1]", "[read: genre R1 to R2; look R9]")
        self.f.edit("genre.md", "A game [read, R1]", "A game [read, R8]")
        self.f.edit("genre.md", "kinds [read R1]", "kinds [read R1, R3]")
        self.assertEqual(kinds(self.f.tags("research.md")), ["unresolved: look R9"])
        self.assertIn(f"research.md:{self.f.line_of('research.md', 'look R9')}:", self.f.tags("research.md").stdout)
        self.assertEqual(kinds(self.f.tags("genre.md")), ["unresolved: R8", "unresolved: R3"])

    def test_a_bare_id_in_research_md_cites_its_own_table_which_it_lacks(self) -> None:
        self.f.edit("research.md", "Strongest first [judged].", "Strongest first [read R1].")
        self.assertEqual(kinds(self.f.tags("research.md")), ["unresolved: R1"])

    def test_a_path_form_citation_resolves_against_its_file(self) -> None:
        self.assertEqual(self.f.tags("research.md").stdout, "")
        other = "docs/yard/other/research/deckbuilders.md"
        self.f.edit("research.md", f"[read: {other} R3]", f"[read: {other} R3, R4; docs/yard/none.md R1]")
        self.assertEqual(kinds(self.f.tags("research.md")), [f"unresolved: {other} R4", "unresolved: docs/yard/none.md R1"])
        # A path in a code span still names the file; a file name alone names a file in the folder.
        self.f.edit("research.md", f"[read: {other} R3, R4; docs/yard/none.md R1]", f"[read: `{other}` R3; look.md R1]")
        self.assertEqual(self.f.tags("research.md").stdout, "")
        self.f.edit("research.md", "look.md R1]", "look.md R2]")
        self.assertEqual(kinds(self.f.tags("research.md")), ["unresolved: look.md R2"])

    def test_a_reader_name_the_table_lacks_and_a_cited_file_that_is_not_there_are_unresolved(self) -> None:
        # Ask T1-cite-resolve (2026-12-12): "[read: nosuch R1]" fell back to the citing file's own table, and a path
        # cited with no R id was never checked for its file. A reader's file named by its stem is that reader; a word
        # a citation says before an id ("from") is no reader's name; `run/` is the game's run folder.
        self.f.edit("research.md", "[read: genre R1 to R2; look R1]", "[read: genre R1 to R2; nosuch R1]")
        self.assertEqual(kinds(self.f.tags("research.md")), ["unresolved: nosuch R1 (no reader 'nosuch' in research.md's table)"])
        self.f.edit("research.md", "nosuch R1]", "look R1; docs/yard/research/no-such-file.md section 6]")
        self.assertEqual(kinds(self.f.tags("research.md")), ["unresolved: docs/yard/research/no-such-file.md (no such file)"])
        self.f.edit("research.md", "docs/yard/research/no-such-file.md section 6]", "docs/yard/other/research/deckbuilders.md section 6]")
        self.assertEqual(self.f.tags("research.md").stdout, "")
        self.f.edit("research.md", "; look R1;", "; from R1; look R1;")
        self.assertEqual(self.f.tags("research.md").stdout, "")

    def test_a_path_form_citation_reads_a_file_a_sparse_worktree_lacks(self) -> None:
        # HEAD holds the other game's file, as a sparse checkout leaves it: committed, then removed from the tree.
        top = self.f.top
        (top / ".git").rmdir()
        git = ["git", "-C", str(top), "-c", "user.name=planted", "-c", "user.email=planted", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null"]
        for args in (["init", "-q"], ["add", "docs/yard/other"], ["commit", "-q", "-m", "planted"]):
            subprocess.run(git + args, capture_output=True, check=True)
        shutil.rmtree(top / "docs/yard/other")
        self.assertEqual(self.f.tags("research.md").stdout, "")
        self.f.edit("research.md", "deckbuilders.md R3]", "deckbuilders.md R4]")
        self.assertEqual(kinds(self.f.tags("research.md")), ["unresolved: docs/yard/other/research/deckbuilders.md R4"])

    def test_a_copy_outside_its_repository_reads_path_citations_in_the_one_named(self) -> None:
        # A plant copies a game's research folder to a temporary folder: its path-form citations are read in the
        # game's repository, named by --repo.
        outside = tempfile.TemporaryDirectory()
        self.addCleanup(outside.cleanup)
        copy = Path(outside.name) / "research"
        shutil.copytree(self.f.root, copy)
        cmd = ["tags.py", "--dir", str(copy), str(copy / "research.md")]
        self.assertEqual(kinds(run(*cmd)), ["unresolved: docs/yard/other/research/deckbuilders.md R3"])
        self.assertEqual(run(*cmd, "--repo", str(self.f.top)).stdout, "")

    def test_an_address_is_listed_wherever_it_is(self) -> None:
        # A host in a References row, a "www." in a code span, a "://" in fenced code, a host in prose; file names and
        # abbreviations are not addresses.
        self.f.edit("genre.md", "| English Wikipedia | Minecraft |", "| en.wikipedia.org | Minecraft |")
        self.f.edit("genre.md", "- fenced code is not read", "- fenced code is not read, but https://example.org/x is")
        self.f.edit(
            "look.md",
            "Measured [counted: 40 references, 2026-12-10].",
            "Measured [counted: 40 references, 2026-12-10], by `tags.py` on research.md, e.g. with Node.js; see\n"
            "`www.example.net` and store.steampowered.com/app/1 [judged].",
        )
        self.assertEqual(kinds(self.f.tags("genre.md")), ["address: https://example.org/x", "address: en.wikipedia.org"])
        self.assertEqual(kinds(self.f.tags("look.md")), ["address: www.example.net", "address: store.steampowered.com/app/1"])
        self.assertEqual(self.f.tags("look.md").returncode, 1)

    def test_an_address_in_any_data_file_of_the_folder_is_listed(self) -> None:
        # Asks T1-sources-address and T1-data-address (2026-12-13): a Commons host in a reference's population, an
        # address in a belongs row's why and in a nested folder's census passed tags.py and the gate, which read only
        # the folder's Markdown. A titles list's titles are works' names, and a work may be named like an address.
        (self.f.root / "references").mkdir()
        self.f.write("references/sources.json", json.dumps({"refs": [{"id": "r1", "population": "fetched from commons.wikimedia.org"}]}, indent=1))
        self.f.edit("belongs/format.json", '"why": "[read R1]"', '"why": "[read R1] at www.example.net"')
        (self.f.root / "engine" / "deep").mkdir(parents=True)
        self.f.write("engine/deep/census.txt", "read on https://example.org/census\n")
        (self.f.root / "titles").mkdir()
        self.f.write("titles/index.json", json.dumps({"list": "index", "from": "a wiki", "read": "2026-12-10", "titles": [{"title": "www.floatationdevice.net", "of": "XQ-9"}]}, indent=1))
        r = run("tags.py", "--dir", str(self.f.root))
        got = sorted((x.split(":")[0].split("/research/")[1], x.rsplit(": ", 1)[1]) for x in r.stdout.splitlines() if ": address: " in x)
        self.assertEqual(got, [("belongs/format.json", "www.example.net"), ("engine/deep/census.txt", "https://example.org/census"), ("references/sources.json", "commons.wikimedia.org")])
        out = json.loads(run("tags.py", "--dir", str(self.f.root), "--json").stdout)
        self.assertEqual(len(out["data"]), 6)
        # A file named on the command line is read alone, as before.
        self.assertEqual(self.f.tags("genre.md").stdout, "")

    def test_a_bare_tag_is_listed_unless_the_file_s_head_defines_it(self) -> None:
        # Ask T1-tags-bare (2026-12-13): "[counted]" with nothing after it let a figure sit on the wrong population.
        self.f.edit("genre.md", "- An ordered list", "- Planted, counted bare [counted].\n- Planted, two readings [read R1; inferred].\n- Planted, said in full [inferred: from R1; judged].\n- An ordered list")
        self.assertEqual(kinds(self.f.tags("genre.md")), ["bare tag: [counted]", "bare tag: [read R1; inferred]"])
        lines = (self.f.root / "genre.md").read_text().splitlines()
        lines.insert(1, "\n`[counted]`: counted by the reader on the population its table names. `[inferred]`: follows from the claims it names [judged: the file's convention].\n")
        (self.f.root / "genre.md").write_text("\n".join(lines) + "\n")
        self.assertEqual(self.f.tags("genre.md").stdout, "")

    def test_a_segment_that_opens_a_new_tag_cites_the_citing_file_s_own_table(self) -> None:
        # Ask T1-cite-carry (2026-12-13): "[read: <another file>, section 2; read R25, R28]" read R25 and R28 against
        # the other file, and passed where it held them too. look.md holds R1 alone; genre.md holds R2.
        self.f.edit("look.md", "Measured [counted: 40 references, 2026-12-10].", "Measured [counted: 40 references, 2026-12-10].\n\nTwo readings [read: genre R1; read R2].\n\nOne reading [read: genre R1; R2].")
        self.assertEqual(kinds(self.f.tags("look.md")), ["unresolved: R2"])
        self.assertEqual(self.f.line_of("look.md", "Two readings"), int(self.f.tags("look.md").stdout.split(":")[1]))

    def test_a_unit_s_own_run_before_the_join_lists_a_reader_no_file_of_the_folder_is(self) -> None:
        # Ask T1-tags-no-map (2026-12-13): with no research.md, "[read: nosuch R1]" passed each unit's own run and
        # failed only at the join; the folder's own files are its readers until research.md's table names them.
        (self.f.root / "research.md").unlink()
        self.f.edit("look.md", "Measured [counted: 40 references, 2026-12-10].", "Measured [counted: 40 references, 2026-12-10].\n\nA reading [read: nosuch R1].\n\nAnother [read: genre R2].\n\nA count [counted: lines of R1].")
        self.assertEqual(kinds(self.f.tags("look.md")), ["unresolved: nosuch R1 (no reader 'nosuch' in research.md's table)"])

    def test_research_md_s_questions_are_held_to_the_readers_own(self) -> None:
        # Ask T1-questions-answered (2026-12-13): the third game's 58 question ids matched each way by a grep alone.
        self.f.edit("genre.md", "- An ordered list", "- **Q-genre-1** (the genre): Does a throw end every fight? [judged]\n- **Q-genre-2** (the genre): Is the cage spent? [judged]\n- An ordered list")
        with open(self.f.root / "research.md", "a", encoding="utf-8") as f:
            f.write("\n## 8. Questions for later stages\n\n### 8.1 T3\n\n- Q-genre-1 and Q-look-4 [judged].\n\n## 9. Forks\n\n- Q-genre-2 is a fork, not a question here [judged].\n")
        r = run("tags.py", "--dir", str(self.f.root))
        got = sorted(x.split(": question: ", 1)[1] for x in r.stdout.splitlines() if ": question: " in x)
        self.assertEqual(got, ["Q-genre-2 is defined here and research.md's questions do not list it", "Q-look-4 is listed in research.md's questions and no reader defines it"])

    def test_section_nine_is_read_and_not_reached_is_not(self) -> None:
        self.f.edit("research.md", "- Section 9 is read [judged].", "- Section 9 is read.")
        self.assertEqual(kinds(self.f.tags("research.md")), ["untagged: - Section 9 is read."])
        self.f.edit("genre.md", "## Not reached\n", "## 3. Reached\n\n- Planted before Not reached.\n\n## Not reached\n")
        self.assertEqual(kinds(self.f.tags("genre.md")), ["untagged: - Planted before Not reached."])

    def test_a_table_caption_covers_rows_and_a_list_caption_bullets(self) -> None:
        self.f.edit("genre.md", "| Terraria | side-on |\n", "| Terraria | side-on |\n\n- Planted under a table caption.\n")
        self.f.edit(
            "genre.md",
            "## Not reached",
            "## 3. Lists in sections\n\nCaption for every list in this section [judged].\n\n- A bullet the caption covers.\n\n"
            "  A paragraph inside that list, which it covers too.\n\n"
            "| Game | Kind |\n|---|---|\n| Planted under a list caption | row |\n\n## Not reached",
        )
        g = self.f.root / "genre.md"
        self.assertEqual(
            self.f.tags("genre.md").stdout,
            f"{g}:{self.f.line_of('genre.md', '- Planted under')}: untagged: - Planted under a table caption.\n"
            f"{g}:{self.f.line_of('genre.md', '| Planted under')}: untagged: | Planted under a list caption | row |\n",
        )

    def test_a_tag_word_run_on_or_quoted_in_code_is_not_a_tag_and_cites_nothing(self) -> None:
        self.f.edit(
            "genre.md",
            "- An ordered list",
            "- Planted run on [read-only R9].\n- Planted in code: `[read: genre R9]`.\n- Bare tags still tag [read]; [judged].\n- An ordered list",
        )
        self.assertEqual(
            kinds(self.f.tags("genre.md")),
            ["untagged: - Planted run on [read-only R9].", "untagged: - Planted in code: `[read: genre R9]`.", "bare tag: [read]"],
        )

    def test_a_citation_after_a_code_span_across_lines_keeps_its_line(self) -> None:
        self.f.edit("genre.md", "- An ordered list", "- A code span that wraps `one\n  two` before [read: R9].\n- An ordered list")
        g = self.f.root / "genre.md"
        self.assertEqual(self.f.tags("genre.md").stdout, f"{g}:{self.f.line_of('genre.md', 'two` before')}: unresolved: R9\n")

    def test_a_trailing_caption_reads_its_tag_outside_code(self) -> None:
        # Under a table, a paragraph whose only tag is in code captions nothing; one that opens with a code span and
        # then a tag captions the table, as a tag is read with code blanked.
        self.f.edit("genre.md", "[counted: one row per game]", "`[counted: one row per game]`")
        self.assertEqual(
            kinds(self.f.tags("genre.md")), ["untagged: | Minecraft | founder |", "untagged: `[counted: one row per game]`"]
        )
        self.f.edit("genre.md", "`[counted: one row per game]`", "`tags.py` [counted: one row per game]")
        self.assertEqual(self.f.tags("genre.md").stdout, "")
        # A path in code is kept for citations only: it does not stop the paragraph opening with its tag.
        self.f.edit("genre.md", "`tags.py` [counted", "`look.md` [counted")
        self.assertEqual(self.f.tags("genre.md").stdout, "")

    def test_a_reader_named_just_before_an_id_sets_the_reader(self) -> None:
        # research.md names no reader by default: "look" sets it only because an id follows ("from L75, format R16").
        self.f.edit("research.md", "- A reading outside", "- A ruling read beside its row [read: the ledger's L75, look R1].\n- A reading outside")
        self.assertEqual(self.f.tags("research.md").stdout, "")
        self.f.edit("research.md", "L75, look R1", "L75, look's R1")
        self.assertEqual(kinds(self.f.tags("research.md")), ["unresolved: R1"])

    def test_a_headline_under_a_heading_a_bare_id_and_a_comment(self) -> None:
        # A headline right under a heading takes its bullets' tags; a bare id bracket cites; a one-line HTML comment
        # is no block.
        self.f.edit(
            "genre.md",
            "## 2. Tables in sections",
            "## 1.5 Headlines\n\n**A headline under a heading.**\n- Its bullet [judged].\n\n<!-- a note to the next writer -->\n\n"
            "- A bare id cites [judged] [R9].\n\n## 2. Tables in sections",
        )
        self.assertEqual(kinds(self.f.tags("genre.md")), ["unresolved: R9"])

    def test_a_file_outside_the_map_cites_its_own_table_by_bare_id(self) -> None:
        self.f.write(
            "notes.md",
            "# Notes\n\n- A note [read R1]; another [read R2].\n\n## References\n\n| Id | Site | Title | Read | Used for |\n"
            "|---|---|---|---|---|\n| R1 | One | One | 2026-12-10 | One |\n",
        )
        self.assertEqual(kinds(self.f.tags("notes.md")), ["unresolved: R2"])

    def test_the_reader_map_is_research_md_s_table(self) -> None:
        # A reader's short name cites its file because research.md's table names it there; renamed in the table, the
        # same citation resolves against the new file, and a name the table drops is no reader.
        self.assertEqual(self.f.tags("research.md").stdout, "")
        self.f.write("genre-two.md", GENRE)
        self.f.edit("research.md", "| genre | `genre.md` |", "| genre | `genre-two.md` |")
        self.f.edit("genre-two.md", "| R2 | the dig wiki |", "| R7 | the dig wiki |")
        self.assertEqual(kinds(self.f.tags("research.md")), ["unresolved: genre R2"])
        # Ask T1-cite-resolve (2026-12-12): its citations then name a reader no row holds, and say so; before, each fell
        # back silently to research.md's own table.
        self.f.edit("research.md", "| genre | `genre-two.md` | The genre |\n", "")
        self.assertEqual(kinds(self.f.tags("research.md")), ["unresolved: genre R1 (no reader 'genre' in research.md's table)", "unresolved: genre R1 (no reader 'genre' in research.md's table)", "unresolved: genre R2 (no reader 'genre' in research.md's table)"])

    def test_with_no_file_it_reads_research_md_and_every_reader_and_counts_them(self) -> None:
        r = run("tags.py", "--dir", str(self.f.root), "--json")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        out = json.loads(r.stdout)
        self.assertEqual([Path(f).name for f in out["files"]], ["research.md", "genre.md", "look.md", "licence.md", "format.md", "comedy.md", "capture.md", "engine-costs.md", "what-binds.md"])
        self.assertEqual((out["listed"], out["citations"]), ([], 8))
        self.assertGreater(out["blocks"], 20)
        (self.f.root / "comedy.md").unlink()
        r = run("tags.py", "--dir", str(self.f.root))
        self.assertEqual((r.returncode, r.stdout), (1, f"{self.f.root / 'comedy.md'}: missing: a reader file research.md names\n"))
        (self.f.root / "research.md").unlink()
        r = run("tags.py", "--dir", str(self.f.root))
        self.assertEqual(r.returncode, 2)
        self.assertIn("no research.md", r.stderr)

    def test_a_folder_with_no_table_has_no_readers_and_bare_ids_cite_their_own_file(self) -> None:
        self.f.edit("research.md", "| genre | `genre.md` | The genre |\n", "")
        self.f.edit("research.md", "| Short name | File | Subject |", "| Name | Where | Subject |")
        self.assertEqual(kinds(self.f.tags("research.md")), ["unresolved: R1", "unresolved: R1", "unresolved: R2", "unresolved: R1"])
        self.assertEqual(kinds(self.f.tags("genre.md")), [])


FORMS = "a video game (title); a board game (title); a television series (title); a film (title, year); a song (title, performer); a book (title, author); a short story (title, author); a comic (title, publisher); a company (company); a person (name); an organisation (name); a site (name); this yard's game (title)"


class Belongs(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.f = Folder(self.tmp.name)
        self.text = self.f.write("later.md", TEXT)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def lint(self, unit: str, data) -> list[str]:
        self.f.belongs_file(unit, data)
        r = self.f.belongs("lint")
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        return r.stdout.splitlines()

    def test_a_clean_list_lints_and_its_table_groups_by_owner_then_kind(self) -> None:
        r = self.f.belongs("lint")
        self.assertEqual((r.returncode, r.stdout), (0, ""), r.stderr)
        self.assertIn("2 files, 4 rows read", r.stderr)
        r = self.f.belongs("table")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(
            r.stdout.splitlines(),
            [
                "| Owner | Kind | Name | Checked by | Instead | Why | Id |",
                "|---|---|---|---|---|---|---|",
                "| a company (Wurm Inc) | name | Wurm Games | `wurm games` | the challenge show | [read R1] | format-1 |",
                "| a site (Clipstream) | logo | the gold plaque | eye: a framed plaque with a triangle | a trophy | [read R2] | format-2 |",
                "| a video game (Orb Catchers) | name | Snare Orb | `snare orb`, `orb catchers` | a cage | [read R4] | capture-1 |",
                "| a video game (Orb Catchers) | mechanic | weaken, then throw | a copy check | nothing | [read R4] | capture-2 |",
            ],
        )

    def test_an_upper_case_match_fails_lint(self) -> None:
        FORMAT["rows"][0]["match"] = ["Wurm Games"]
        try:
            self.assertEqual(self.lint("format", FORMAT), ["belongs/format.json: format-1: match 'Wurm Games' is not lower-case and trimmed"])
        finally:
            FORMAT["rows"][0]["match"] = ["wurm games"]

    def test_a_match_string_is_held_by_one_row_whoever_owns_it(self) -> None:
        # "wurm-games" reads as "wurm games" in check, so it is the same match string.
        row = {"id": "genre-1", "name": "Wurm Games", "kind": "name", "owner": "a video game (Wurm Games)", "match": ["wurm-games"],
               "instead": "a show", "why": "[read R1]"}
        out = self.lint("genre", {"unit": "genre", "written": "2026-12-10", "rows": [row]})
        self.assertEqual(out, ["belongs: match 'wurm games' is held by 2 owners: a company (wurm inc) (format-1); a video game (wurm games) (genre-1)"])
        # Ask T1-belongs-owner (2026-12-12): one owner's match string in two rows is listed too, where it once passed.
        row["owner"] = "a company  (Wurm Inc)"
        self.f.belongs_file("genre", {"unit": "genre", "written": "2026-12-10", "rows": [row]})
        self.assertEqual(self.f.belongs("lint").stdout.splitlines(), [
            "belongs: match 'wurm games' is held by 2 rows of one owner: format-1, genre-1",
            "belongs: the work 'wurm games' is held under two owner strings: 'a company (Wurm Inc)' (format-1) and 'a company  (Wurm Inc)' (genre-1)",
            f"belongs/genre.json: genre-1: owner 'a company  (Wurm Inc)' is in none of shape B's forms ({FORMS})",
        ])

    def test_one_work_under_two_owner_strings_fails_lint_and_two_works_of_one_name_pass(self) -> None:
        # Ask T1-belongs-owner (2026-12-12): a copy of a row with " Inc." added to its owner passed lint.
        copy = {"id": "genre-1", "name": "Wurm Games", "kind": "name", "owner": "a company (Wurm Inc) Inc.", "match": [], "instead": "a show", "why": "[read R1]"}
        out = self.lint("genre", {"unit": "genre", "written": "2026-12-10", "rows": [copy]})
        self.assertEqual(out, ["belongs: the work 'wurm games' is held under two owner strings: 'a company (Wurm Inc)' (format-1) and 'a company (Wurm Inc) Inc.' (genre-1)",
                               f"belongs/genre.json: genre-1: owner 'a company (Wurm Inc) Inc.' is in none of shape B's forms ({FORMS})"])
        copy["owner"] = "a video game (Wurm Games)"
        self.f.belongs_file("genre", {"unit": "genre", "written": "2026-12-10", "rows": [copy]})
        self.assertEqual(self.f.belongs("lint").stdout, "")

    def test_an_owner_off_shape_b_s_forms_fails_lint(self) -> None:
        # Ask T1-lint-owner (2026-12-13): "Games Workshop" as an owner passed lint, and a check that keys on owners
        # then read a row of no form.
        for owner, ok in (("Games Workshop", False), ("a company (Games Workshop)", True), ("a film (Alien, 1979)", True), ("a film (Alien)", False),
                          ("a song (Hell in Texas, Sam Hinton)", True), ("a book (Dune)", False), ("a video game (Dakka Squadron (Classic))", True),
                          ("a video game (Dakka Squadron (Classic)", False), ("a podcast (X)", False)):
            with self.subTest(owner=owner):
                row = {"id": "genre-1", "name": "A work", "kind": "name", "owner": owner, "match": ["a planted work"], "instead": "", "why": "[read R1]"}
                self.f.belongs_file("genre", {"unit": "genre", "written": "2026-12-13", "rows": [row]})
                out = self.f.belongs("lint").stdout.splitlines()
                self.assertEqual(out == [], ok, out)
                # The rule is lint's: a later stage's check still reads the list.
                self.assertNotEqual(self.f.belongs("check", str(self.text)).returncode, 2)

    def test_a_common_word_alone_fails_lint_unless_the_row_says_why(self) -> None:
        # Ask T1-lint-common-word (2026-12-13): "train" planted on a train game's list passed lint, and "cowmen", the
        # plural of a cattleman, sat on another; the research contract's rule 7 says never a common word alone. The
        # dictionary is the test's own: one machine's lists "cowman" and another's does not.
        words = self.f.top / "words"
        words.write_text("cowman\nhearthstone\norb\nplanted\ntrain\n", encoding="utf-8")
        for match, ok in (("train", False), ("trains", False), ("cowmen", False), ("a planted orb", True), ("wurmgames", True)):
            with self.subTest(match=match):
                row = {"id": "genre-1", "name": "A work", "kind": "name", "owner": "a video game (A Work)", "match": [match], "instead": "", "why": "[read R1]"}
                self.f.belongs_file("genre", {"unit": "genre", "written": "2026-12-13", "rows": [row]})
                out = self.f.belongs("lint", words=words).stdout.splitlines()
                self.assertEqual(out == [], ok, out)
        row["match"], row["common"] = ["hearthstone"], "[judged] the work's title, no plain word in a card game's words"
        self.f.belongs_file("genre", {"unit": "genre", "written": "2026-12-13", "rows": [row]})
        self.assertEqual(self.f.belongs("lint", words=words).stdout, "")

    def test_with_no_dictionary_the_common_word_rule_says_it_read_nothing(self) -> None:
        r = subprocess.run([sys.executable, "-B", str(TOOLS / "belongs.py"), "lint", "--dir", str(self.f.root)], capture_output=True, text=True,
                           env={**os.environ, "YARD_DICT": str(self.f.top / "no-such-dictionary")})
        self.assertEqual(r.returncode, 1)
        self.assertIn("no dictionary", r.stdout)

    def test_lint_holds_every_row_to_shape_b(self) -> None:
        rows = [
            {"id": "comedy-x", "name": "A", "kind": "name", "owner": "a film (A)", "match": ["a film"], "instead": "", "why": "[judged]"},
            {"id": "comedy-2", "name": "B", "kind": "monster", "owner": "a film (B)", "match": [], "instead": "", "why": "because"},
            {"id": "comedy-3", "name": "C", "kind": "mechanic", "owner": "a game (C)", "match": ["c move"], "instead": "", "why": "[read R1]"},
            {"id": "comedy-4", "name": "D", "kind": "name", "owner": "a show (D)", "match": [" the beast", "The-Beast!"], "instead": "", "why": "[read R1]"},
            {"id": "comedy-5", "name": "E", "kind": "name", "owner": "a show (E)", "match": ["e show", "e-show"], "instead": "", "why": "[read R1]", "note": "x"},
            {"id": "comedy-6", "name": "F", "kind": "name", "owner": "a show (F)", "match": "f show", "instead": "", "why": "[read R1]"},
            {"id": "format-1", "name": "G", "kind": "name", "owner": "a show (G)", "match": [], "why": "[read R1]"},
        ]
        out = self.lint("comedy", {"unit": "comedy", "written": "10 December", "rows": rows})
        self.assertEqual(
            out,
            [
                "belongs/comedy.json: written '10 December' is not an ISO date",
                "belongs/comedy.json: comedy-x: id is not comedy-<n>",
                "belongs/comedy.json: comedy-2: kind 'monster' is not one of shape B's",
                "belongs/comedy.json: comedy-2: why carries no tag",
                "belongs/comedy.json: comedy-3: a mechanic row has no match strings",
                "belongs/comedy.json: comedy-4: match ' the beast' is not lower-case and trimmed",
                "belongs/comedy.json: comedy-4: match ' the beast' is the game's own word (own.txt)",
                "belongs/comedy.json: comedy-4: match 'The-Beast!' is not lower-case and trimmed",
                "belongs/comedy.json: comedy-4: match 'The-Beast!' is the game's own word (own.txt)",
                "belongs/comedy.json: comedy-5: has an unknown key note",
                "belongs/comedy.json: comedy-6: match is not a list",
                "belongs/comedy.json: format-1: lacks instead",
            ],
        )
        self.f.belongs_file("comedy", "{not json")
        self.f.belongs_file("look", {"unit": "looks", "written": "2026-12-10", "rows": [dict(FORMAT["rows"][0])]})
        r = self.f.belongs("lint")
        self.assertEqual(
            [l.split(": ", 2)[1] if l.startswith("belongs/comedy") else l for l in r.stdout.splitlines()],
            [
                "not JSON",
                "belongs/look.json: unit 'looks' is not the file's name",
                "belongs/look.json: format-1: id is not looks-<n>",
            ],
        )

    def test_a_duplicate_id_fails_lint(self) -> None:
        data = json.loads(json.dumps(CAPTURE))
        data["rows"][1]["id"] = "capture-1"
        self.assertEqual(self.lint("capture", data), ["belongs/capture.json: capture-1: the id is also in belongs/capture.json"])

    def test_check_finds_a_match_across_case_punctuation_accents_and_a_wrapped_line(self) -> None:
        self.f.edit("later.md", "- The cage, the show.", "- The cage: SNARE-ORB! and wúrm\n  Games, then Orb Catchers' Snare Orbs.")
        r = self.f.belongs("check", str(self.text))
        n = self.f.line_of("later.md", "SNARE-ORB")
        self.assertEqual(r.returncode, 1)
        self.assertEqual(
            r.stdout.splitlines(),
            [
                f"{self.text}:{n}: capture-1 Snare Orb (a video game (Orb Catchers)); use instead: a cage",
                f"{self.text}:{n}: format-1 Wurm Games (a company (Wurm Inc)); use instead: the challenge show",
                f"{self.text}:{n + 1}: capture-1 Snare Orb (a video game (Orb Catchers)); use instead: a cage",
            ],
        )

    def test_check_skips_references_and_belongs_sections(self) -> None:
        r = self.f.belongs("check", str(self.text))
        self.assertEqual((r.returncode, r.stdout), (0, ""), r.stderr)
        self.f.edit("later.md", "## References", "Orb Catchers, outside.\n\n## References")
        self.assertEqual(self.f.belongs("check", str(self.text)).stdout, f"{self.text}:{self.f.line_of('later.md', 'outside')}: capture-1 Snare Orb (a video game (Orb Catchers)); use instead: a cage\n")

    def test_check_with_a_section_reads_that_section_only(self) -> None:
        self.f.edit("later.md", "- Nothing yet.", "- Orb Catchers, in 4.5.")
        self.assertEqual(self.f.belongs("check", str(self.text), "--section", "4.4").stdout, "")
        self.f.edit("later.md", "- The cage, the show.", "- A snare orb, in 4.4.")
        r = self.f.belongs("check", str(self.text), "--section", "4.4")
        self.assertEqual(kinds(r), ["capture-1 Snare Orb (a video game (Orb Catchers)); use instead: a cage"])
        self.assertIn(f":{self.f.line_of('later.md', 'in 4.4')}:", r.stdout)
        self.f.edit("later.md", "### 4.5 Other names", "### 4.45 Other names")
        self.assertEqual(self.f.belongs("check", str(self.text), "--section", "4.4").stdout, r.stdout)
        r = self.f.belongs("check", str(self.text), "--section", "4.9")
        self.assertEqual((r.returncode, r.stdout), (2, ""))
        self.assertIn("no section headed '4.9'", r.stderr)

    def test_the_game_s_own_word_passes_and_a_listed_name_fails_with_its_use_instead(self) -> None:
        # The harness's names check: the words of a game's bible, pack, wiki and client, as items. The hero's own word
        # passes; a brand compound of it fails with the row's use instead.
        FORMAT["rows"][0]["match"] = ["wurm games", "beast games"]
        self.f.belongs_file("format", FORMAT)
        try:
            items = self.f.write("items.json", json.dumps([
                {"where": "bible/story.ts:3", "text": "The Beast puts the clerk in a cage, and the beast grins."},
                {"where": "content/cards.ts:9", "text": "Beast\nGames night"},
                {"where": "client/menu.tsx:2", "text": "No snare here."},
            ]))
            r = self.f.belongs("check", "--items", str(items), "--json")
            self.assertEqual(r.returncode, 1, r.stderr)
            self.assertEqual(json.loads(r.stdout), {"rows": 4, "items": 3, "hits": [
                {"where": "content/cards.ts:9", "id": "format-1", "name": "Wurm Games", "owner": "a company (Wurm Inc)", "instead": "the challenge show"}]})
            r = self.f.belongs("check", "--items", str(items))
            self.assertEqual(r.stdout, "content/cards.ts:9: format-1 Wurm Games (a company (Wurm Inc)); use instead: the challenge show\n")
        finally:
            FORMAT["rows"][0]["match"] = ["wurm games"]

    def test_the_game_s_own_words_are_its_data(self) -> None:
        # With no own.txt, "the beast" is a match string like any other; with it, lint refuses it.
        row = {"id": "comedy-1", "name": "A show", "kind": "name", "owner": "a television series (A)", "match": ["the beast"], "instead": "", "why": "[read R1]"}
        self.assertEqual(self.lint("comedy", {"unit": "comedy", "written": "2026-12-10", "rows": [row]}),
                         ["belongs/comedy.json: comedy-1: match 'the beast' is the game's own word (own.txt)"])
        (self.f.root / "belongs/own.txt").unlink()
        self.assertEqual(self.f.belongs("lint").stdout, "")


    def test_check_and_table_refuse_while_lint_lists_anything(self) -> None:
        self.f.belongs_file("genre", "{not json")
        for args in (("check", str(self.text)), ("table",)):
            r = self.f.belongs(*args)
            self.assertEqual((r.returncode, r.stdout), (2, ""))
            self.assertIn("run belongs.py lint first", r.stderr)


ENTRIES = {
    "game": "orbit",
    "entries": [
        {"id": "XQ-049", "page": "xq-049", "use": "usable", "why": "[read: the record] every picture free"},
        {"id": "XQ-173", "page": "xq-173", "use": "unsettled", "why": "[read: the record] one picture unknown"},
        {"id": "A staff notice", "page": "xq-963", "use": "not used", "why": "[read: the record] the page was replaced"},
        {"id": "XQ-173-J", "page": "xq-173-j", "use": "not used", "why": "[judged] it copies XQ-173's look"},
        {"id": "The Hub", "page": "the-hub", "use": "unsettled", "why": "[read: the record] a picture unknown"},
    ],
}


class Entries(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.f = Folder(self.tmp.name)
        (self.f.root / "entries").mkdir()
        self.f.write("entries/entries.json", json.dumps(ENTRIES))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_a_usable_entry_passes_and_every_other_named_entry_is_listed(self) -> None:
        bible = self.f.write("bible.md", "XQ-49 and XQ-049 are free.\nxq-0173 waits, so does XQ-963.\nXQ-173-J; XQ-5000; The Hub.\n")
        r = self.f.entries(str(bible))
        self.assertEqual(r.returncode, 1, r.stderr)
        self.assertEqual(kinds(r), [
            "xq-0173: unsettled: [read: the record] one picture unknown",
            "XQ-963: not used: [read: the record] the page was replaced",
            "XQ-173-J: not used: [judged] it copies XQ-173's look",
            "XQ-5000: not in the entries file",
        ])
        self.assertEqual([l.split(": ")[0].rsplit(":", 1)[1] for l in r.stdout.splitlines()], ["2", "2", "3", "3"])

    def test_an_entry_written_with_a_space_or_a_dash_is_the_same_entry(self) -> None:
        # The HL check (2026-12-10): "SCP 096" and "SCP–096" (an en dash) named an unsettled entry and passed, where
        # "SCP-096" failed. A suffix is still read after a hyphen only, so a dash before a word takes no suffix.
        bible = self.f.write("bible.md", "XQ 173 waits.\nXQ\u2013173 too.\nXQ\u2011173 too.\nXQ\u00a0173 too.\nXQ 49 is free.\nXQ\u2014173\u2014a shy one.\n")
        r = self.f.entries(str(bible))
        self.assertEqual(r.returncode, 1, r.stderr)
        self.assertEqual(kinds(r), [f"{name}: unsettled: [read: the record] one picture unknown" for name in ("XQ 173", "XQ\u2013173", "XQ\u2011173", "XQ\u00a0173", "XQ\u2014173")])
        self.assertEqual([l.split(": ")[0].rsplit(":", 1)[1] for l in r.stdout.splitlines()], ["1", "2", "3", "4", "6"])

    def test_items_are_read_as_the_harness_gives_them(self) -> None:
        items = self.f.write("items.json", json.dumps([{"where": "bible/story.ts:4", "text": "the vault holds XQ-173"}, {"where": "x", "text": "XQ-49"}]))
        r = self.f.entries("--items", str(items), "--json")
        self.assertEqual(r.returncode, 1, r.stderr)
        self.assertEqual(json.loads(r.stdout), {"entries": 5, "items": 2, "hits": [
            {"where": "bible/story.ts:4", "name": "XQ-173", "id": "XQ-173", "use": "unsettled", "why": "[read: the record] one picture unknown"}]})

    def test_a_game_with_no_entries_file_is_not_asked(self) -> None:
        (self.f.root / "entries/entries.json").unlink()
        bible = self.f.write("bible.md", "XQ-5000.\n")
        self.assertEqual(self.f.entries(str(bible)).returncode, 0)
        r = self.f.entries("--items", str(self.f.write("items.json", "[]")), "--json")
        self.assertEqual((r.returncode, json.loads(r.stdout)), (0, {"entries": None, "items": 0, "hits": []}))

    def test_an_entries_file_that_does_not_read_is_refused(self) -> None:
        self.f.write("entries/entries.json", json.dumps({"entries": [{"id": "XQ-1"}]}))
        r = self.f.entries(str(self.f.write("bible.md", "x\n")))
        self.assertEqual(r.returncode, 2)
        self.assertIn("lacks its id or its use", r.stderr)


TITLES = {
    "list": "index",
    "from": "the fixture wiki's series index, page \"Series I\"",
    "read": "2026-12-10",
    "titles": [
        {"title": "The Doorman", "of": "XQ-303"},
        {"title": "Ninety-Nine Bottles", "of": "XQ-099"},
        {"title": "A Shy One", "of": "XQ-096", "from": "the fixture wiki's joke list", "read": "2026-12-09"},
    ],
}


class Titles(unittest.TestCase):
    """Ask T2-entry-titles (the third game's story stage, 2026-12-10): a villain named "the Doorman", the title of an
    entry of the wiki the game draws on, passed the names and the entries checks."""

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.f = Folder(self.tmp.name)
        (self.f.root / "titles").mkdir()
        self.f.write("titles/index.json", json.dumps(TITLES))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def items(self, *names: str) -> str:
        return str(self.f.write("items.json", json.dumps([{"where": f"bible cast {k}", "text": n} for k, n in enumerate(names)])))

    def test_a_name_that_is_a_title_is_listed_whatever_its_case_article_and_punctuation(self) -> None:
        r = self.f.titles("check", "--items", self.items("the Doorman", "DOORMAN", "ninety nine bottles!", "the shy one"), "--json")
        self.assertEqual(r.returncode, 1, r.stderr)
        out = json.loads(r.stdout)
        self.assertEqual((out["titles"], out["items"]), (3, 4))
        self.assertEqual([(h["where"], h["title"]) for h in out["hits"]], [("bible cast 0", "The Doorman"), ("bible cast 1", "The Doorman"), ("bible cast 2", "Ninety-Nine Bottles"), ("bible cast 3", "A Shy One")])
        self.assertEqual(out["hits"][3], {"where": "bible cast 3", "name": "the shy one", "title": "A Shy One", "of": "XQ-096", "from": "the fixture wiki's joke list", "read": "2026-12-09"})
        said = self.f.titles("check", "the Doorman")
        self.assertEqual(said.stdout.strip(), 'the command line: the Doorman is the title "The Doorman" (XQ-303; the fixture wiki\'s series index, page "Series I", read 2026-12-10)')

    def test_a_name_that_only_holds_a_title_s_word_passes(self) -> None:
        r = self.f.titles("check", "--items", self.items("the Porter", "the Doorman's Key", "Doormen", "Bottles"), "--json")
        self.assertEqual((r.returncode, json.loads(r.stdout)["hits"]), (0, []), r.stderr)

    def test_the_game_s_own_word_is_never_listed(self) -> None:
        self.f.write("titles/index.json", json.dumps({**TITLES, "titles": [*TITLES["titles"], {"title": "The Keeper", "of": "XQ-001"}]}))
        self.f.write("belongs/own.txt", "# The owner's word for the hero (a dated note).\nthe keeper\n")
        r = self.f.titles("check", "--items", self.items("The Keeper", "Keeper", "the Doorman"), "--json")
        self.assertEqual([h["name"] for h in json.loads(r.stdout)["hits"]], ["the Doorman"])

    def test_lint_wants_every_title_with_where_it_is_from_and_the_date_read(self) -> None:
        self.assertEqual(self.f.titles("lint").returncode, 0)
        bad = {"list": "other", "titles": [{"title": "X"}, {"title": "Y", "from": "https://example.org/y", "read": "10 Dec"}, {"title": " "}]}
        self.f.write("titles/index.json", json.dumps(bad))
        r = self.f.titles("lint")
        self.assertEqual(r.returncode, 1)
        self.assertEqual(r.stdout.splitlines(), [
            "titles/index.json: list 'other' is not the file's name",
            "titles/index.json: title 1 (X): says nowhere where it is from",
            "titles/index.json: title 1 (X): has no date read, YYYY-MM-DD",
            "titles/index.json: title 2 (Y): from names its source by an address",
            "titles/index.json: title 2 (Y): has no date read, YYYY-MM-DD",
            "titles/index.json: title 3: a title is an object with a title",
        ])
        refused = self.f.titles("check", "--items", self.items("X"), "--json")
        self.assertEqual(refused.returncode, 2)
        self.assertIn("do not lint", refused.stderr)

    def test_a_game_with_no_titles_is_not_asked(self) -> None:
        shutil.rmtree(self.f.root / "titles")
        r = self.f.titles("check", "--items", self.items("the Doorman"), "--json")
        self.assertEqual((r.returncode, json.loads(r.stdout)), (0, {"titles": None, "items": 0, "hits": []}))


PAGE = """<!DOCTYPE html><html><head><title>Series I - Fixture Wiki</title></head><body>
<div id="side-bar"><ul><li><a href="/home">Home Page</a></li></ul></div>
<ul>
<li><a href="/xq-303">XQ-303</a> - The Doorman</li>
<li><a href="/xq-099">XQ-099</a> &#8211; Ninety-<em>Nine</em> Bottles</li>
<li><a href="/xq-100">XQ-100</a> - "A Shy One"</li>
<li><a href="/xq-303">XQ-303</a> - The Doorman</li>
<li><a href="/xq-101">XQ-101</a> - &#9679;&#9679;&#9679;</li>
</ul></body></html>
"""


class Fill(unittest.TestCase):
    """Ask T2-titles-list (the third game's story stage, 2026-12-10): a game's research kept no list of titles, so its
    names were held to none, and a title the game drew on was caught only by hand. `fill` makes the list from the pages
    the research stage saved, saying where and when they were read."""

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.f = Folder(self.tmp.name)
        self.pages = Path(self.tmp.name) / "saved"
        self.pages.mkdir()
        (self.pages / "series-1.html").write_text(PAGE, encoding="utf-8")
        (self.pages / "jokes.txt").write_text("Jokes\nXQ-001-J \u2014 Ninety-Nine Bottles\nnot a title line\n", encoding="utf-8")

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def fill(self, *extra: str) -> subprocess.CompletedProcess:
        return self.f.titles("fill", "--list", "fixture-entries", "--site", "the fixture wiki", "--read", "2026-12-10", str(self.pages / "series-1.html"), str(self.pages / "jokes.txt"), *extra)

    def test_a_list_from_the_saved_pages_says_where_and_when_read_and_lints(self) -> None:
        r = self.fill()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(json.loads(r.stdout), {"list": "fixture-entries", "pages": 2, "titles": 4, "file": "titles/fixture-entries.json"})
        data = json.loads((self.f.root / "titles/fixture-entries.json").read_text())
        self.assertEqual(data["from"], "the fixture wiki, the pages Series I - Fixture Wiki, jokes")
        self.assertEqual(data["read"], "2026-12-10")
        self.assertEqual(data["titles"], [
            {"title": "The Doorman", "of": "XQ-303"},
            {"title": "Ninety-Nine Bottles", "of": "XQ-099"},
            {"title": "A Shy One", "of": "XQ-100"},
            {"title": "Ninety-Nine Bottles", "of": "XQ-001-J"},
        ])
        self.assertEqual(self.f.titles("lint").returncode, 0)
        said = self.f.titles("check", "the doorman")
        self.assertEqual((said.returncode, said.stdout.strip()), (1, 'the command line: the doorman is the title "The Doorman" (XQ-303; the fixture wiki, the pages Series I - Fixture Wiki, jokes, read 2026-12-10)'))

    def test_a_second_run_on_the_same_pages_writes_the_same_file(self) -> None:
        self.fill()
        first = (self.f.root / "titles/fixture-entries.json").read_bytes()
        self.assertEqual(self.fill().returncode, 0)
        self.assertEqual((self.f.root / "titles/fixture-entries.json").read_bytes(), first)

    def test_fill_refuses_an_address_for_the_site_a_date_that_is_none_and_a_missing_page(self) -> None:
        self.assertEqual(self.f.titles("fill", "--list", "x", "--site", "https://example.org", "--read", "2026-12-10", str(self.pages / "jokes.txt")).returncode, 2)
        self.assertEqual(self.f.titles("fill", "--list", "x", "--site", "the fixture wiki", "--read", "10 Dec", str(self.pages / "jokes.txt")).returncode, 2)
        self.assertEqual(self.f.titles("fill", "--list", "x", "--site", "the fixture wiki", "--read", "2026-12-10", str(self.pages / "gone.html")).returncode, 2)
        self.assertFalse((self.f.root / "titles").exists())

    def test_the_site_s_navigation_is_no_title(self) -> None:
        # Ask T1-titles-nav (2026-12-12): the third game's list took its series pages' hub links and each page's "Tales
        # Edition" link as titles. A hub box every page lists, a page's own title as a work, and a link's slug that
        # starts with a page's are the site's; an entry named by a slug of its own stays.
        hub = '<li><a href="/hub">Universe Hub</a> - For information on Sites and more.</li>'
        def page(n: str, own: str, rows: str) -> str:
            return f"<html><head><title>{own} - Fixture Wiki</title></head><body><ul>{hub}<li><strong><a href=\"/series-{n}-tales\">{own} - Tales Edition</a></strong> - Tales of this Series.</li>{rows}</ul></body></html>"
        (self.pages / "series-1.html").write_text(page("1", "Series I", '<li><a href="/xq-303">XQ-303</a> - The Doorman</li>'), encoding="utf-8")
        (self.pages / "series-2.html").write_text(page("2", "Series II", '<li><a class="newpage" href="/series-2-tales-edition">series-2-tales-edition</a> - Tales of this Series.</li><li><a href="/xq-3-j">xq-3-j</a> - Bring Your Kid to Work Day!</li>'), encoding="utf-8")
        (self.pages / "series-3.html").write_text(page("3", "Series III", '<li><a href="/xq-404">XQ-404</a> - Not Found</li>'), encoding="utf-8")
        r = self.f.titles("fill", "--list", "fixture-entries", "--site", "the fixture wiki", "--read", "2026-12-10", *(str(self.pages / f"series-{n}.html") for n in "123"))
        self.assertEqual(r.returncode, 0, r.stderr)
        data = json.loads((self.f.root / "titles/fixture-entries.json").read_text())
        self.assertEqual(data["titles"], [{"title": "The Doorman", "of": "XQ-303"}, {"title": "Bring Your Kid to Work Day!", "of": "xq-3-j"}, {"title": "Not Found", "of": "XQ-404"}])


    def catalogue(self, name: str, *args: str) -> list[dict]:
        r = self.f.titles("fill", "--list", name, "--site", "the fixture wiki", "--read", "2026-12-13", *args)
        self.assertEqual(r.returncode, 0, r.stderr)
        return json.loads((self.f.root / f"titles/{name}.json").read_text())["titles"]

    def test_a_catalogue_kept_as_a_table_gives_its_column_as_titles_of_the_work_named(self) -> None:
        # Ask T1-titles-table (2026-12-13): a wiki's list of chapters kept as a table, its names in the first cell of
        # each row, gave fill none of them and 28 lines of its sources list instead.
        (self.pages / "chapters.html").write_text(CHAPTERS, encoding="utf-8")
        got = self.catalogue("chapters", "--of", "a planted setting", "--take", "table", str(self.pages / "chapters.html"))
        self.assertEqual(got, [{"title": t, "of": "a planted setting"} for t in ("Absolvers", "Adulators", "Widowmakers", "Yellow Jackets")])
        # Its second column, by number.
        self.assertEqual([t["title"] for t in self.catalogue("foundings", "--of", "a planted setting", "--take", "table", "--column", "2", str(self.pages / "chapters.html"))], ["Second Founding", "Thirteenth Founding"])
        # The mode as before reads its pairs, and none of the table.
        r = self.f.titles("fill", "--list", "old", "--site", "the fixture wiki", "--read", "2026-12-13", str(self.pages / "chapters.html"))
        self.assertNotIn("Absolvers", (self.f.root / "titles/old.json").read_text())
        bad = self.f.titles("fill", "--list", "x", "--site", "s", "--read", "2026-12-13", "--of", "w", "--take", "rows", str(self.pages / "chapters.html"))
        self.assertEqual(bad.returncode, 2)

    def test_a_catalogue_of_names_with_their_description_takes_the_left_side_and_leaves_out_dates_and_sources(self) -> None:
        # Ask T1-titles-name-left (2026-12-13): a wiki's catalogues list a name on the left and its description on the
        # right, with timeline rows and source lines mixed in; fill wrote 473 rows on nine pages and none was clean.
        (self.pages / "fleets.html").write_text(FLEETS, encoding="utf-8")
        got = self.catalogue("fleets", "--of", "a planted setting", "--take", "items", str(self.pages / "fleets.html"))
        self.assertEqual([t["title"] for t in got], ["Hive Fleet Behemoth", "Hive Fleet Kraken", "Leviathan"])


CHAPTERS = """<html><head><title>List of Chapters - Fixture Wiki</title></head><body>
<div id="toc" class="toc"><h2>Contents</h2><ul><li>1 Chapters</li><li>2 Sources</li></ul></div>
<h2><span class="mw-headline" id="Chapters">Chapters</span></h2>
<table class="wikitable"><tr><th>Chapter</th><th>Founding</th><th>Notes</th></tr>
<tr><td><a href="/wiki/Absolvers">Absolvers</a><sup class="reference">[1]</sup></td><td>Second Founding</td><td>A note - with a dash</td></tr>
<tr><td>Adulators</td><td></td><td></td></tr>
<tr><td><b>Widowmakers</b></td><td>Thirteenth Founding</td><td></td></tr>
<tr><td>Yellow Jackets</td><td></td><td></td></tr>
<tr><td>Absolvers</td><td></td><td>listed twice</td></tr></table>
<h2><span class="mw-headline" id="Sources">Sources</span></h2>
<ul><li>Creating a Space Chapter - The Sons of a Planted Primarch</li><li>Index Astartes - Widowmakers</li></ul>
<table class="navbox"><tr><td>Chapters</td><td><a href="/a">Absolvers</a> - <a href="/n">Navigation Only</a></td></tr></table>
</body></html>
"""

FLEETS = """<html><head><title>Hive Fleets - Fixture Wiki</title></head><body>
<h2>Notable Hive Fleets</h2>
<ul><li><b>Hive Fleet Behemoth</b> - Hive Fleet Behemoth was the first major fleet to reach the galaxy.</li>
<li>Hive Fleet Kraken &#8211; It came from below the plane.</li>
<li>Leviathan</li></ul>
<h3>Timeline</h3>
<ul><li>793.M41 Raid on Solemnace - The fleet strikes.</li><li>998 First Sighting - A ship sees it.</li></ul>
<h2>Sources</h2>
<h3>Codices</h3>
<ul><li>White Dwarf 271 - Hive Fleet Behemoth</li><li>Codex: Planted (8th Edition) - pp. 2-9</li></ul>
</body></html>
"""


if __name__ == "__main__":
    unittest.main(verbosity=2)
