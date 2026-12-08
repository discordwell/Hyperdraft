#!/usr/bin/env python3
"""tags.py and refs.py run on a planted research folder: a clean one lists nothing, and each planted fault is listed.

  python3 tools/test_tools.py
"""
from __future__ import annotations

import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parent

RESEARCH = """# Research

Not scanned: the preamble.

## The gate

1. **Every claim tagged.** Not scanned either.

## 1. Findings

Strongest first [judged: the A5 lab settles it; A<n> is an id only after "added"].

**1. A headline that restates its bullets.**
- The reader read it [read: genre R1]. A wrapped line can start with a number (rule
  113) and is still the bullet's.
- Two readers, a range, and the added reading [read: genre R1 to R2; look R1; added A1].
- A repository row [read: genre I1].

Shares are of all pixels [counted: the table].

| Game | Share |
|---|---|
| One | 4% |

## 9. Not one of sections 1 to 8

- An untagged line here is not listed.

## References

**Outside sources**

1. Minecraft. https://en.wikipedia.org/wiki/Minecraft. Used for: Sales. [genre R1]
2. Dig rules. dig.example.org/rules. Used for: Rules. [genre R2]
3. Light. light.example.org/meter. Used for: Light. [look R1]

**This repository's documents and code**

4. The brief. docs/yard/BRIEF.md. Used for: Rulings. [genre I1]

**Added after the check**

5. Ghost. spelunky.example.org/wiki/Ghost_(HD). Used for: The ghost. [added A1]

## Belongs to one game

| Not ours | Use instead |
|---|---|
| Creeper | a creature |
"""

GENRE = """# Genre

A reader file is scanned from its first line [judged].

## 1. Games

- A game [read, R1]; every story quoted in R2 is genre's [counted, every story quoted in R2].
- An ordered list inside a bullet [inferred]:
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

## References

| # | Title | Where | Used for |
|---|---|---|---|
| R1 | Minecraft | en.wikipedia.org/wiki/Minecraft | Sales |
| R2 | Dig rules | https://www.dig.example.org/rules/ | Rules |

The repository's rows, in a second table.

| # | Title | Where | Used for |
|---|---|---|---|
| I1 | YARD brief | docs/yard/BRIEF.md (5.4) | Rulings |

## Belongs to one game

- An untagged line here is not listed.
"""

LOOK = """# Look

Measured [counted].

## References

| # | Title | Where | Used for |
|---|---|---|---|
| R1 | Light | `light.example.org/meter` | Light |
"""


class Folder:
    """A planted research folder: research.md, genre.md, look.md and the other six readers, empty. It stands at a
    planted repository's root, which holds `docs/`."""

    def __init__(self, tmp: str):
        self.root = Path(tmp)
        (self.root / ".git").mkdir()
        (self.root / "docs").mkdir()
        files = {"research.md": RESEARCH, "genre.md": GENRE, "look.md": LOOK}
        for name in ("deckbuilders", "craft-build-dig", "siege-and-space", "story-sources", "what-binds", "engine-costs"):
            files[f"{name}.md"] = f"# {name}\n\nNothing [judged].\n\n## References\n\n| # | Title | Where | Used for |\n|---|---|---|---|\n"
        for name, text in files.items():
            (self.root / name).write_text(text, encoding="utf-8")

    def edit(self, name: str, old: str, new: str) -> None:
        p = self.root / name
        text = p.read_text(encoding="utf-8")
        assert old in text, old
        p.write_text(text.replace(old, new, 1), encoding="utf-8")

    def line_of(self, name: str, text: str) -> int:
        return next(k for k, l in enumerate((self.root / name).read_text().splitlines(), 1) if text in l)

    def tags(self, *names: str) -> subprocess.CompletedProcess:
        return run("tags.py", *(str(self.root / n) for n in names))

    def refs(self, command: str) -> subprocess.CompletedProcess:
        return run("refs.py", command, "--dir", str(self.root))


def run(tool: str, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, str(TOOLS / tool), *args], capture_output=True, text=True)


ROW = "| R1 | Minecraft | en.wikipedia.org/wiki/Minecraft | Sales |\n"


class Tools(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.f = Folder(self.tmp.name)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_a_clean_folder_lists_nothing(self) -> None:
        r = self.f.tags("research.md", "genre.md", "look.md")
        self.assertEqual((r.returncode, r.stdout), (0, ""), r.stdout + r.stderr)
        r = self.f.refs("check")
        self.assertEqual((r.returncode, r.stdout), (0, ""), r.stdout + r.stderr)
        r = self.f.refs("new")
        self.assertEqual((r.returncode, r.stdout), (0, ""), r.stderr)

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
        out = self.f.tags("research.md").stdout.splitlines()
        self.assertEqual([l.split(": ", 2)[1:] for l in out], [["untagged", "Shares are of all pixels."], ["untagged", "| One | 4% |"]])

    def test_a_headline_with_no_tagged_block_under_it_is_listed(self) -> None:
        self.f.edit("research.md", "[read: genre R1]. A wrapped", "A wrapped")
        self.f.edit("research.md", "[read: genre R1 to R2; look R1; added A1]", "")
        self.f.edit("research.md", "[read: genre I1]", "")
        kinds = [l.split(": ", 2)[2][:8] for l in self.f.tags("research.md").stdout.splitlines()]
        self.assertEqual(kinds, ["**1. A h", "- The re", "- Two re", "- A repo"])

    def test_an_ordered_item_after_a_nested_child_is_its_own_block(self) -> None:
        self.f.edit("genre.md", "after the child [judged]", "after the child")
        r = self.f.tags("genre.md")
        self.assertEqual(r.stdout.split(": ", 1)[1], "untagged: 2. Its second item, after the child.\n")

    def test_a_citation_to_a_missing_row_is_unresolved(self) -> None:
        self.f.edit("research.md", "[read: genre I1]", "[read: genre R9; added A7]")
        self.f.edit("genre.md", "A game [read, R1]", "A game [read, R8]")
        lines = self.f.tags("research.md", "genre.md").stdout.splitlines()
        self.assertEqual([l.split(": ", 1)[1] for l in lines], ["unresolved: genre R9", "unresolved: added A7", "unresolved: genre R8"])
        self.assertIn(f"research.md:{self.f.line_of('research.md', 'genre R9')}:", lines[0])
        self.assertEqual(self.f.refs("check").stdout.count("unresolved"), 2)

    def test_a_new_address_gets_the_next_number(self) -> None:
        self.f.edit("genre.md", ROW, ROW + "| R3 | Wurm | https://wurm.example.org/page/ | The wurm |\n")
        r = self.f.refs("new")
        self.assertEqual(r.stdout, "6. Wurm. https://wurm.example.org/page/. Used for: The wurm. [genre R3]\n")
        self.assertIn("1 new entries (1 outside, 0 repository), numbered 6 to 6", r.stderr)

    def test_two_rows_with_one_normalised_address_give_one_entry(self) -> None:
        self.f.edit("genre.md", ROW, ROW + "| R3 | Wurm | https://www.wurm.example.org/page/ | The wurm |\n")
        self.f.edit("look.md", "| R1 | Light |", "| R2 | Wurm page | wurm.example.org/page (api.php wikitext) | Its colour |\n| R1 | Light |")
        r = self.f.refs("new")
        self.assertEqual(r.stdout, "6. Wurm. https://www.wurm.example.org/page/. Used for: The wurm; Its colour. [genre R3, look R2]\n")

    def test_an_address_already_in_the_list_gives_no_new_entry(self) -> None:
        self.f.edit("look.md", "| R1 | Light |", "| R2 | Ghost | spelunky.example.org/wiki/Ghost_(HD) | The ghost |\n| R1 | Light |")
        r = self.f.refs("new")
        self.assertEqual(r.stdout, "")
        self.assertIn('entry 5 holds spelunky.example.org/wiki/Ghost_(HD): add "look R2" to its bracket', r.stderr)
        r = self.f.refs("check")
        self.assertEqual((r.returncode, r.stdout), (1, f"look.md:{self.f.line_of('look.md', '| R2 |')}: look R2 is named by no entry\n"))

    def test_bare_site_names_merge_with_nothing(self) -> None:
        self.f.edit("genre.md", ROW, ROW + "| R3 | Wurm | Wikipedia | The wurm |\n| R4 | Rift | Wikipedia | The rift |\n")
        self.assertEqual(len(self.f.refs("new").stdout.splitlines()), 2)

    def test_outside_sources_come_before_repository_documents(self) -> None:
        self.f.edit("genre.md", ROW, ROW + "| R3 | Plan | `docs/yard/plan.md` | Plan |\n| R4 | Wurm | wurm.example.org | Wurm |\n")
        self.assertEqual([l[:7] for l in self.f.refs("new").stdout.splitlines()], ["6. Wurm", "7. Plan"])

    def test_a_reader_row_removed_fails_the_check(self) -> None:
        self.f.edit("genre.md", "| R2 | Dig rules | https://www.dig.example.org/rules/ | Rules |\n", "")
        r = self.f.refs("check")
        self.assertEqual(r.returncode, 1)
        self.assertIn(f"research.md:{self.f.line_of('research.md', '2. Dig rules')}: entry 2 names genre R2; genre.md has no such row", r.stdout)

    def test_parity_md_cites_genre_md_by_bare_id(self) -> None:
        (self.f.root / "parity.md").write_text("# Parity\n\n- A screen [read R2]; another [read R9].\n", encoding="utf-8")
        self.assertEqual(self.f.tags("parity.md").stdout.split(": ", 1)[1], "unresolved: genre R9\n")

    def test_an_added_id_named_twice_fails_the_check(self) -> None:
        self.f.edit("research.md", "[added A1]\n", "[added A1]\n6. Ghost again. ghost.example.org. Used for: The ghost. [added A1]\n")
        self.assertEqual(self.f.refs("check").stdout.count("added A1 is named by more than one entry"), 2)

    def test_entries_out_of_sequence_fail_the_check(self) -> None:
        self.f.edit("research.md", "4. The brief.", "6. The brief.")
        self.assertIn("entry 6 where 4 belongs", self.f.refs("check").stdout)

    def test_a_table_caption_covers_rows_and_a_list_caption_bullets(self) -> None:
        self.f.edit("genre.md", "| Terraria | side-on |\n", "| Terraria | side-on |\n\n- Planted under a table caption.\n")
        self.f.edit(
            "genre.md",
            "## References",
            "## 3. Lists in sections\n\nCaption for every list in this section [judged].\n\n- A bullet the caption covers.\n\n"
            "  A paragraph inside that list, which it covers too.\n\n"
            "| Game | Kind |\n|---|---|\n| Planted under a list caption | row |\n\n## References",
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
        g = self.f.root / "genre.md"
        self.assertEqual(
            self.f.tags("genre.md").stdout,
            f"{g}:{self.f.line_of('genre.md', 'Planted run')}: untagged: - Planted run on [read-only R9].\n"
            f"{g}:{self.f.line_of('genre.md', 'Planted in')}: untagged: - Planted in code: `[read: genre R9]`.\n",
        )

    def test_a_citation_after_a_code_span_across_lines_keeps_its_line(self) -> None:
        self.f.edit("genre.md", "- An ordered list", "- A code span that wraps `one\n  two` before [read: R9].\n- An ordered list")
        g = self.f.root / "genre.md"
        self.assertEqual(self.f.tags("genre.md").stdout, f"{g}:{self.f.line_of('genre.md', 'two` before')}: unresolved: genre R9\n")

    def test_a_trailing_caption_reads_its_tag_outside_code(self) -> None:
        # Under a table, a paragraph whose only tag is in code captions nothing; one that opens with a code span and
        # then a tag captions the table, as a tag is read with code blanked.
        g = self.f.root / "genre.md"
        self.f.edit("genre.md", "[counted: one row per game]", "`[counted: one row per game]`")
        self.assertEqual(
            self.f.tags("genre.md").stdout,
            f"{g}:{self.f.line_of('genre.md', '| Minecraft |')}: untagged: | Minecraft | founder |\n"
            f"{g}:{self.f.line_of('genre.md', '`[counted')}: untagged: `[counted: one row per game]`\n",
        )
        self.f.edit("genre.md", "`[counted: one row per game]`", "`tags.py` [counted: one row per game]")
        self.assertEqual(self.f.tags("genre.md").stdout, "")

    def test_a_reader_named_just_before_an_id_sets_the_reader(self) -> None:
        # research.md names no reader by default: "look" sets it only because an id follows ("from L75, deck R16").
        self.f.edit("research.md", "- A repository row", "- A ruling read beside its row [read: the ledger's L75, look R1].\n- A repository row")
        self.assertEqual(self.f.tags("research.md").stdout, "")
        self.assertEqual(self.f.refs("check").stdout, "")
        self.f.edit("research.md", "L75, look R1", "L75, look's R1")
        self.assertEqual(self.f.tags("research.md").stdout.split(": ", 1)[1], "unresolved: R1\n")

    def test_check_md_rows_are_resolved_not_required(self) -> None:
        (self.f.root / "check.md").write_text(
            "# Check\n\nChecked [judged].\n\n## References\n\n| # | Title | Where | Used for |\n|---|---|---|---|\n"
            "| 1 | Its own reading | `docs/yard/check-notes.md` | A verdict |\n",
            encoding="utf-8",
        )
        self.f.edit("research.md", "[read: genre I1]", "[read: genre I1; check R1]")
        self.assertEqual(self.f.tags("research.md").stdout, "")
        r = self.f.refs("check")
        self.assertEqual((r.returncode, r.stdout), (0, ""))
        self.f.edit("research.md", "check R1]", "check R2]")
        self.assertIn("unresolved: check R2", self.f.refs("check").stdout)

    def test_an_entry_whose_bracket_names_another_address_fails_the_check(self) -> None:
        self.f.edit("research.md", "Used for: Sales. [genre R1]", "Used for: Sales. [genre R2]")
        self.f.edit("research.md", "Used for: Rules. [genre R2]", "Used for: Rules. [genre R1]")
        out = self.f.refs("check").stdout.splitlines()
        self.assertEqual(
            out,
            [
                f"research.md:{self.f.line_of('research.md', '1. Minecraft')}: entry 1's address en.wikipedia.org/wiki/Minecraft "
                "is not its rows' (genre R2: dig.example.org/rules)",
                f"research.md:{self.f.line_of('research.md', '2. Dig rules')}: entry 2's address dig.example.org/rules "
                "is not its rows' (genre R1: en.wikipedia.org/wiki/Minecraft)",
            ],
        )

    def test_an_address_ending_in_a_dot_is_its_entrys_and_site_names_are_not_compared(self) -> None:
        self.f.edit("genre.md", ROW, ROW + "| R3 | R.U.R. | en.wikipedia.org/wiki/R.U.R. | Robots |\n| R4 | Wurm | Wikipedia | Wurm |\n")
        self.f.edit(
            "research.md",
            "**This repository's",
            "4. R.U.R.. en.wikipedia.org/wiki/R.U.R.. Used for: Robots. [genre R3]\n5. Wurm. wurm.example.org. Used for: Wurm. [genre R4]\n\n"
            "**This repository's",
        )
        self.f.edit("research.md", "4. The brief.", "6. The brief.")
        self.f.edit("research.md", "5. Ghost.", "7. Ghost.")
        self.f.edit("research.md", "1. Minecraft. https://en.wikipedia.org/wiki/Minecraft.", "1. Minecraft. Wikipedia.")
        r = self.f.refs("check")
        self.assertEqual((r.returncode, r.stdout), (0, ""))

    def test_an_entry_is_compared_with_every_row_its_bracket_names(self) -> None:
        self.f.edit("look.md", "| R1 | Light |", "| R2 | Sales | minecraft.example.org/sales | Sales |\n| R1 | Light |")
        self.f.edit("research.md", "Used for: Sales. [genre R1]", "Used for: Sales. [look R2, genre R1]")
        r = self.f.refs("check")
        self.assertEqual((r.returncode, r.stdout), (0, ""))

    def test_an_entry_s_address_is_its_last_part_when_its_title_holds_a_full_stop(self) -> None:
        self.f.edit("research.md", "2. Dig rules. dig", "2. Dig rules. Second edition. dig")
        self.assertEqual(self.f.refs("check").stdout, "")
        self.f.edit("research.md", "Used for: Rules. [genre R2]", "Used for: Rules. [genre R1]")
        self.assertIn(
            f"research.md:{self.f.line_of('research.md', '2. Dig rules')}: entry 2's address dig.example.org/rules is not its rows' "
            "(genre R1: en.wikipedia.org/wiki/Minecraft)",
            self.f.refs("check").stdout,
        )

    def test_a_path_under_a_worktree_folder_fails_the_check(self) -> None:
        self.f.edit("genre.md", "| I1 | YARD brief |", "| I2 | The plan | `yard-trunk/docs/yard/plan.md` | Plans |\n| I1 | YARD brief |")
        self.f.edit("research.md", "[genre I1]\n", "[genre I1]\n5. The plan. `yard-trunk/docs/yard/plan.md`. Used for: Plans. [genre I2]\n")
        self.f.edit("research.md", "5. Ghost.", "6. Ghost.")
        r = self.f.refs("check")
        self.assertEqual(
            (r.returncode, r.stdout),
            (1, f"genre.md:{self.f.line_of('genre.md', '| I2 |')}: genre I2: yard-trunk/docs/yard/plan.md does not start at the repository's root\n"),
        )
        for name in ("genre.md", "research.md"):
            self.f.edit(name, "`yard-trunk/docs/yard/plan.md`", "`docs/yard/plan.md` (yard-trunk)")
        self.assertEqual(self.f.refs("check").stdout, "")

    def test_a_range_covers_every_id_in_an_entry_s_bracket_and_in_a_citation(self) -> None:
        self.f.edit("genre.md", ROW, ROW + "| R3 | Wurm | wurm.example.org/a | Wurm |\n| R4 | Wurm again | wurm.example.org/a | Wurm |\n")
        self.f.edit("research.md", "[added A1]\n", "[added A1]\n6. Wurm. wurm.example.org/a. Used for: Wurm. [genre R3 to R4]\n")
        self.assertEqual(self.f.refs("check").stdout, "")
        self.f.edit("research.md", "[read: genre I1]", "[read: genre I1; genre R3 to R5]")
        self.assertEqual(self.f.tags("research.md").stdout.split(": ", 1)[1], "unresolved: genre R5\n")

    def test_an_entry_wrapped_over_two_lines_keeps_its_bracket(self) -> None:
        self.f.edit("research.md", "Used for: Light. [look R1]", "Used for: Light, in a sentence\n   wrapped onto a second line. [look R1]")
        r = self.f.refs("check")
        self.assertEqual((r.returncode, r.stdout), (0, ""))

    def test_an_unknown_or_missing_reader_in_an_entry_s_bracket_fails_the_check(self) -> None:
        self.f.edit("research.md", "Used for: Rules. [genre R2]", "Used for: Rules. [genre R2, gnre R1]")
        self.f.edit("research.md", "Used for: Light. [look R1]", "Used for: Light. [R1, look R1]")
        n = self.f.line_of
        self.assertEqual(
            self.f.refs("check").stdout,
            f"research.md:{n('research.md', '2. Dig rules')}: entry 2 names an unknown reader: gnre R1\n"
            f"research.md:{n('research.md', '3. Light')}: entry 3 names an unknown reader: ? R1\n",
        )

    def test_a_file_with_its_own_table_cites_it_by_bare_id(self) -> None:
        (self.f.root / "notes.md").write_text(
            "# Notes\n\n- A note [read R1]; another [read R2].\n\n## References\n\n| # | Title | Where | Used for |\n|---|---|---|---|\n"
            "| R1 | One | one.example.org | One |\n",
            encoding="utf-8",
        )
        self.assertEqual(self.f.tags("notes.md").stdout.split(": ", 1)[1], "unresolved: self R2\n")

    def test_a_headline_under_a_heading_a_bare_id_and_a_comment(self) -> None:
        # A headline right under a heading takes its bullets' tags; a bare id bracket cites; a one-line HTML comment
        # is no block.
        self.f.edit(
            "genre.md",
            "## 2. Tables in sections",
            "## 1.5 Headlines\n\n**A headline under a heading.**\n- Its bullet [judged].\n\n<!-- a note to the next writer -->\n\n"
            "- A bare id cites [judged] [R9].\n\n## 2. Tables in sections",
        )
        self.assertEqual(self.f.tags("genre.md").stdout.split(": ", 1)[1], "unresolved: genre R9\n")

    def test_an_outside_address_is_not_held_to_the_repository_root(self) -> None:
        self.f.edit("genre.md", ROW, ROW + "| R3 | A wiki | wiki/Dig_rules | Rules |\n")
        self.f.edit("research.md", "[added A1]\n", "[added A1]\n6. A wiki. wiki/Dig_rules. Used for: Rules. [genre R3]\n")
        r = self.f.refs("check")
        self.assertEqual((r.returncode, r.stdout), (0, ""))

    def test_a_path_under_a_folder_a_sparse_worktree_lacks_passes_the_check(self) -> None:
        # The repository's root is what git lists at HEAD as well as what is checked out: here `art/` is committed and
        # then removed from the tree, as a sparse checkout leaves it.
        root = self.f.root
        (root / ".git").rmdir()
        git = ["git", "-C", str(root), "-c", "user.name=planted", "-c", "user.email=planted", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null"]
        (root / "art").mkdir()
        (root / "art" / "plate.png").write_bytes(b"planted")
        for args in (["init", "-q"], ["add", "art"], ["commit", "-q", "-m", "planted"]):
            subprocess.run(git + args, capture_output=True, check=True)
        shutil.rmtree(root / "art")
        self.f.edit("genre.md", "| I1 | YARD brief |", "| I2 | A plate | `art/plate.png` | Plates |\n| I1 | YARD brief |")
        self.f.edit("research.md", "[genre I1]\n", "[genre I1]\n5. A plate. `art/plate.png`. Used for: Plates. [genre I2]\n")
        self.f.edit("research.md", "5. Ghost.", "6. Ghost.")
        r = self.f.refs("check")
        self.assertEqual((r.returncode, r.stdout), (0, ""), r.stderr)
        self.f.edit("genre.md", "`art/plate.png`", "`paint/plate.png`")
        self.f.edit("research.md", "`art/plate.png`", "`paint/plate.png`")
        self.assertIn("genre I2: paint/plate.png does not start at the repository's root", self.f.refs("check").stdout)

    def test_a_row_of_every_merged_reader_must_be_named(self) -> None:
        readers = {"deckbuilders": "deck", "craft-build-dig": "craft", "siege-and-space": "siege", "story-sources": "story", "what-binds": "binds", "engine-costs": "engine"}
        for name in readers:
            with open(self.f.root / f"{name}.md", "a", encoding="utf-8") as fh:
                fh.write(f"| R1 | Planted | planted.example.org/{name} | Nothing |\n")
        out = self.f.refs("check").stdout.splitlines()
        self.assertEqual(sorted(l.split(": ", 1)[1] for l in out), sorted(f"{r} R1 is named by no entry" for r in readers.values()))

    def test_an_entry_with_no_bracket_fails_the_check(self) -> None:
        self.f.edit("research.md", "[added A1]\n", "[added A1]\n6. Bare. bare.example.org. Used for: Nothing.\n")
        r = self.f.refs("check")
        self.assertEqual((r.returncode, r.stdout), (1, f"research.md:{self.f.line_of('research.md', '6. Bare')}: entry 6 has no bracket naming a reader row\n"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
