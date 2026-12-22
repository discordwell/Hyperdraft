# T1 r1 p0 integrator: the research folder joined

Stage T1 (research), game `pelagic`, round r1, part p0, 2026-12-19. The words lane, branch `yard/pelagic/T1`, from
`afd7a92af`.

## The gate's two counts

`pnpm yard check --stage T1 --game pelagic`: `research.tags` passes, examined 2,020.

- **Claims left untagged: 0.** 11 files (research.md and the ten readers its table names), 1,962 blocks, 2,301
  citations, nothing listed: no untagged claim, no unresolved citation, no bare tag, no address in the 23 data files.
- **Visual references measured: 58,** 276 pictures, 0 failed, at or above the floor `research.references` in
  `yard/harness/targets.ts`.

## What was joined

- `docs/yard/pelagic/research/research.md`: the head, the reader table (13 short names), the tags paragraph and the
  gate's counts with their commands, then sections 1 to 11 as the architect's contract lays them out, and the table of
  what belongs to one work (296 rows, as `belongs.py table` prints it). Section 1 holds 11 findings for later stages.
  Section 8's copy table (40 rows) and section 9's questions (86 Q ids: T2 22, T3 53, T5 1, T6 9, each under the first
  stage it names) were generated from the readers by a script in the seat's scratch. Section 4.4 holds the names list
  and the names table as `names.py table` prints it. Section 11 ends the document with what the readers could not
  reach and the gaps.
- `docs/yard/pelagic/research/names/searched.json`: the owner's title searched in five sources (`names.py search`;
  MusicBrainz answered 503 once and then answered on `--again`), and taken "as proposed" (LN2001). The works it found,
  among them the zone, a band, a record label and a 2018 book, are facts for T2.
- `docs/yard/pelagic/research/test_research.py`: 10 tests of this game's rules that the harness does not hold.
  1. Section 4.4 against the belongs rows and Magic's card titles. A planted card name ("Leviathan") and a planted
     place of Magic's undersea plane are both found.
  2. No measured reference is Magic's (the architect's D2), by row owner and by Steam app. A planted Arena picture, a
     Duels picture, a card back and a Magic Online name are found.
  3. Every parity row has a tagged `serves`, a source and a date, and the harness's reader loads the table.
  4. `belongs/own.txt` is shape H and holds none of "magic", "mtg" or "the gathering".
  5. The titles lists lint and hold names owned.md read.
  6. `mana/table.py again` passes, and fails on a hand-edited copy.
  7. Section 3.1's hand-copied excerpt equals `mana/tables.json`.

## Checkpoints

| Unit | Commit | Paths |
|---|---|---|
| kin | 86ec99091 | `kin.md`, `belongs/kin.json` |
| foe | 592c5de9c | `foe.md`, `belongs/foe.json` |
| magic | 5940366ab | `magic.md`, `parity.json`, `belongs/magic.json` |
| owned | b56c13070 | `owned.md`, `titles/`, `belongs/owned.json` |
| mana | 73bbfe0f2 | `mana.md`, `mana/`, `belongs/mana.json` |
| growth | f8d3881eb | `growth.md`, `belongs/growth.json` |
| deep | 3b4019c70 | `deep.md`, `belongs/deep.json` |
| look | c00fef610 | `look.md`, `references/`, `belongs/look.json` |
| house | 90652ef6d | `engine-costs.md`, `what-binds.md`, `engine/`, `belongs/house.json`, `belongs/own.txt` |
| join | 773e9f315, b77a9f0a8 | `research.md`, `test_research.py`, `names/` |

All paths are under `docs/yard/pelagic/research/`. Every file is new, so no checkpoint shrank a file. No unit's work
broke the loop.

## Checks run at the join (exit codes)

All exited 0:

- `tags.py --dir docs/yard/pelagic/research`;
- `refs.py verify`, method `reads:2bc4891dcaca`;
- `refs.py measure --only` of one reference a family (seven references, 20 pictures), from an empty cache on a copy of
  the folder in the seat's scratch: every reference equal, key for key, to the committed `references.json`;
- `belongs.py lint` (9 files, 296 rows);
- `belongs.py check ... research.md --section "4.4"`;
- `titles.py lint` (34,375 titles);
- `titles.py check` on 4.4's names;
- `names.py lint --research`;
- `mana/table.py again`;
- the mana tests (16, OK);
- the parity load (tables of 15 and 24 rows);
- `test_research.py` (10, OK);
- the gate.

`pnpm game --game pelagic`: ok in 513 s. Two test files timed out under load and passed when run again alone:
`harness/checks/story/test/story.test.ts` and `intake/test/bind.test.ts`.

## Asks

I filed none. No unit's hand-off names an ask that no unit filed. The house and the architect place the engine's gaps
(K4b, K5, K6, K10 and an energy pool) at T3 and T4, where the stage that designs them asks. These asks to the harness
stay open:

- T1-titles-faces;
- T1-titles-from;
- T1-titles-items-scope;
- T1-refs-originals;
- T1-yard-looks;
- LN2013-holder, LN2017-holder and LN2018-holder, from intake.

None of these asks holds the gate.

## Decisions

- **Test scope.** test_research.py holds the architect's list and adds one test, of section 3.1's hand-copied
  excerpt. The harness already holds the common-word rule (`belongs.py lint`) and addresses in data files (`tags.py`),
  so I wrote no test for either. I wrote no frames test, because the contract asks for none.
- **The 4.4 wording.** Its "kept off" line names Magic's undersea plane by description and by its belongs ids
  (owned-26 to owned-36), not by name. With the name there, its own belongs check hit owned-26.
- **No owner ask on Nauctis.** The copy table and the belongs rows draw the line, and research proposes no name.

## Done and open

Done:

- the nine units checkpointed;
- the title searched and taken;
- research.md joined, with its gaps at the end;
- test_research.py written and passing;
- every check, the gate and the whole-game loop pass.

Open:

- the five T1 asks to the harness above;
- the questions in research.md section 9, which are later stages' to answer;
- the forks in section 10:
  - the foe;
  - how much of Magic's fight a single fight keeps;
  - how many colours;
  - the deep's palette against the yard's.
