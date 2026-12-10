# Harness unit HL: the third game's research asks and the second game's last shell asks

The third game (beast) ended its research stage T1 and filed nine asks to the harness. The second game (delve) filed
four at its slice's gate and two at its story stage. HL answers them for every game, with each game's data in its own
folders. HL-A built the research tools, the research checks, late notes as ledger rows, the references record, lanes
with their packages and asks to the owner (`harness-HL-a.md`). HL-B built the shell's four fixes, the cold read's
clipped plant and the play server's banner (`harness-HL-b.md`). The checker merged both on `yard-hl-a`, broke each
item, and fixed four defects, each with a test that fails without its fix (`harness-HL-check.md`).

## The asks

Each line is the answer the ask will carry, then the commits.

### Beast (`yard/runs/beast/asks.jsonl`)

| Ask | Answer | Commits |
|---|---|---|
| `T1-tools` | The research tools are one copy in `yard/tools/research`, run on a game's own research folder; `research.tags` is T1's gate, and `research.names` lists the game's words against its `belongs/*.json` from T2 and gates them at F6. | `19ccb4082`, `6faaf06ca`, `cfeff43b6`, `f55fa115f` |
| `T1-entries-check` | `research.entries` runs the game's entries rule over its bible, pack, wiki and client words, listed from T2 and gated at F6; an entry written with a space or a dash ("SCP 096", "SCP–096") is read as the same entry. | `19ccb4082`, `2884fe1b6` |
| `T1-ln12-rows` | `yard note --bind` writes LN12's four parts as rows: the send-up held by `research.names`, the licence by `research.entries`, the cage by a brief line carried to T3, T4 and A3, and the tone by T2's judges and referee and T7's lookers. | `a47b73500`, `5e8a0ba92` |
| `T1-census-holders` | A row that waits for a check now waits on the harness, never on a game's stage; LN6, LN8, LN9 and LN11 are held by the referees and judges of T2 and T3, and LN10 by a brief line carried to T3 and A3. | `a47b73500` |
| `T1-refs` | `yard/tools/art/check/references/beast.json` is recorded from the research's measures (41 references, 243 pictures), and T1's gate records it for every game from now on. | `2d173b1a7` |
| `T1-lane-deps` | A lane is installed when it is made, when a stage moves it to the trunk and after a merge, whenever its packages are not its lockfile's or a package has lost its `node_modules`; `pnpm yard stage lanes --install` repairs lanes that exist. | `69cec21e0`, `904356402` |
| `T1-lane-switch` | `startStage` installs each lane it moves to the trunk when its packages are not its lockfile's, and a failed install holds the stage back with `lane.install`. | `69cec21e0` |
| `T1-notice` | Not the harness's: `yard ask --owner` readdresses it to the owner, it blocks no stage, and the next stop page asks it first among its questions, with no default. | `e1a7cd0d5` |
| `T1-credits` | Not the harness's: it is addressed to the graphics lane at G1. | none |

### Delve (`yard/runs/delve/asks.jsonl`)

| Ask | Answer | Commits |
|---|---|---|
| `T7-tip-on-open` | A tooltip's wait starts when the mouse moves, so a page that changes under a still mouse opens none; keyboard focus and a long press open one as before. | `f0b8c6605` |
| `T7-rest-walk` | The page reports rest only once every figure stands in its place with its plate, health and intent shown, at most 2.5 s after the last cue, and a foe coming home from its blow walks straight to its new place. | `c4ce18753`, `1fad491ec` |
| `T7-wide-card-words` | A face wider than 3 by 4 keeps the picture window a one-block face of its height has, so its words get its width and are drawn no smaller than a one-block face's; on delve's hall-8-row the laid Mattock draws 16 px where it drew 11. | `965f12823`, `9f463d264` |
| `T7-names-card-size` | With Names on, a glyph's name on a card face is at least 11 design px, and a face where names under the glyphs fit at no size writes each name after its glyph; `screen.text-size` does not read a frame with Names on yet. | `965f12823` |
| `T2-title-plant` | The no-game test reads the title it plants from the game's manifest, so a game's title changes in one place. | `219b47dc9` |
| `T2-intro-pictures` | Not built: the shell's Intro still holds lines only. | none |

`T7-names-card-size` is answered for the floor and not for the gate's reading: see "Not built".

## Built without an ask

- **The cold read's clipped plant** (`a4d23dee0`, HL-B 5). The readers are seated on a line made of the game's own
  story words with what makes them a sentence left out, graded on whether a person would say it. The owner's line is
  laid only on a route that shows its name. Every reader seated in HL-B's runs and the checker's failed it as "nobody
  says it this way".
- **The play server's banner** (`01d3f5a7b`). A copied shell build is served as the game its `save-format.json`
  names, not as the first game. A build naming a game the checkout lacks is refused.
- **Asks to the owner** (`e1a7cd0d5`), built for `T1-notice`, for any game.
- **Four defects the check found** (`harness-HL-check.md`):
  - `2884fe1b6`: the entries check passed an unsettled entry written "SCP 096" or "SCP–096".
  - `904356402`: `stage lanes --install` said "kept" for a lane whose shell package had lost its `node_modules`.
  - `5e8a0ba92`: `yard note` wrote a note to late-notes.md, then refused its holder, so running stages read a note
    with no row and the corrected command wrote it twice.
  - `9f463d264`: the wide card spec compared a wide face only with one-block faces of its own height, so on delve,
    whose laid Mattock is shorter than its one-block faces, it passed with the fix taken out.

## Not built

- **`screen.text-size` with Names on** (the rest of `T7-names-card-size`). The facts step would need a frame of each
  page kind with Names on at each size of the grid, and the words-at-rest budgets would need to leave those frames
  out. Until then `packages/shell/gfx/input/names.spec.ts` holds the floor wherever `pnpm gfx:input` runs: the head
  jobs at J1, F4 and F6, and the graphics lane where its brief runs it (G4).
- **`T2-intro-pictures`.** An Intro of pictured screens, each with its lines, one control to go on, read by
  `screen.intro-read`. Delve needs it when the stage that declares its intro runs after G1.
- **Named entries.** The entries check finds an entry by its number only. A hub or a group the entries file names
  (the Chaos Insurgency) is not searched, as beast's own tool did not search it.
- **A claim inside a block before its tag.** `research.tags` reads a tag as covering the sentences before it in its
  block, so an untagged sentence before a block's last tag passes. T1's verifier counts the untagged claims by hand.
- **Delve's research under today's rules.** `research.tags` lists 1,065 lines in delve's research: the same 52
  untagged blocks its own `tools/tags.py` lists, 92 sentences after a block's last tag and 921 addresses in References
  tables. Delve's own tool had no tail rule and no address rule. Nothing gates delve's T1 again.

## What each game's lanes change to use it

**Beast's words lane** (at its next stage that writes `docs/yard/beast/research`, or now by the maintainer):
- Add `docs/yard/beast/research/belongs/own.txt`, the hero's own words, so `belongs.py lint` refuses a row that would
  list them. Its lines:
  `# LN6 (owner, 2026-12-10): "You are the Beast". The hero's own word is never a match string; its brand compounds are (the architect's decision D5).`
  then `beast`, then `the beast`.
- `docs/yard/beast/research/tools/` may stay as T1's record, as delve's does, or go. If it goes, research.md names
  `tools/` at lines 19, 32 to 60, 416, 431, 509 and 589, and each becomes `yard/tools/research` with `--dir
  docs/yard/beast/research`. With the table row changed and `tools/` removed, `research.tags` still passes (9 files,
  1,378 blocks, 41 references) and `belongs.py lint` passes 263 rows.
- Nothing else: `research.names-list` and `research.entries-list` read beast's bible as T2 writes it.

**Delve's lanes:** nothing to change.
- Delve keeps no `belongs/` and no entries file, so the research lists ask it nothing.
- Its shell changes arrive with the trunk. Its composed screens differ (wide cards keep a one-block window, names on
  faces are 11 px), and a step rests later by the walk it shows, so a wait in `client/beats.tsx` that assumed an early
  rest is read again.
- The cold read's readers are calibrated again once, on the new clipped line: about 21 to 34 calls at its next words
  gate.

**The first game:** nothing. No file it reads changed (see the check).

## On the trunk after the merge

From the trunk checkout's `yard/` folder:

```sh
# Lanes: install any lane whose packages are not its lockfile's (touches no tracked file).
pnpm yard stage lanes --install

# Beast: LN12's four parts as rows, and LN6, LN8 to LN11 off a game's stage.
pnpm yard note --game beast --bind LN12-send-up --mark instruction --held "check:research.names" "The game is a send-up of a kind of video and its best-known maker, not a likeness, so its words name nothing the research's list says belongs to the real man, his companies or another work."
pnpm yard note --game beast --bind LN12-licence --mark instruction --held "check:research.entries" "SCP material is used under the SCP Wiki's licence, so the game names only the entries its research's entries file marks usable."
pnpm yard note --game beast --bind LN12-cage --mark instruction --carry T3,T4,A3 --held "brief:The mechanic starts from caging: a fight is won by putting a foe in a cage, never by killing it. | observation:the mechanic synthesis's defining mechanic and worked encounter end each fight in a cage, and T3's referee marks the row held in its owner table" "The goal is to cage, not to kill, and the mechanic stage starts from that."
pnpm yard note --game beast --bind LN12-tone --mark instruction --held "judge:the story's judges and referee (T2) and the slice's lookers (T7) read the bible and every line against it; the cold read asks whether a line is said and understood, not what it mocks" "Horror is the place and the things in it, comedy is how the hero sees them, and nothing real is mocked for what it is."
pnpm yard note --game beast --bind LN6 --held "judge:the story's and the mechanic's referees (T2, T3) hold the bible and the plan against it, row by row; research.names passes the hero's own word and fails the real man's names (LN12-send-up)"
pnpm yard note --game beast --bind LN8 --held "judge:the story's referee (T2) and the mechanic's (T3) hold the outline's goal against it, row by row"
pnpm yard note --game beast --bind LN9 --held "judge:the story's judges rank the drafts on it and its referee (T2) holds the bible against it, row by row"
pnpm yard note --game beast --bind LN10 --carry T3,A3 --held "brief:Most of the hero's abilities send up a challenge-video format, each named for the format and never for a real video, product or brand. | observation:the mechanic synthesis and the pool's set designs list each ability with the format it sends up"
pnpm yard note --game beast --bind LN11 --held "judge:the story's judges read every line aloud and its referee (T2) holds the bible against it; the slice's lookers (T7) read the screens against it"
pnpm yard ask --game beast --owner T1-notice

# Delve: LN1 to LN3 waited on T0 and T3 for checks no stage writes. Delve's T3 r1 referee marked each answered in its
# owner table (runs/delve/results/T3/r1/p0/referee.md, lines 83 to 85).
pnpm yard note --game delve --bind LN1 --held "judge:the mechanic's referee (T3) held the plan against it in its owner table, answered at delve T3 r1; the run's stages are the harness's own (yard advance)"
pnpm yard note --game delve --bind LN2 --held "judge:the mechanic's judges and referee (T3) read a turn of each draft against the reference game's, answered at delve T3 r1 in the referee's owner table"
pnpm yard note --game delve --bind LN3 --held "judge:the mechanic's referee (T3) held the plan against it in its owner table, answered at delve T3 r1"

# The ledger: ok, and no line "waiting on a game's stage for a check".
pnpm yard ledger check
git add harness/ledger/rows.json harness/intake/carry.json
git commit -m "ledger(beast, delve): LN12's four parts written; LN6, LN8 to LN11 and delve's LN1 to LN3 bound to holders that exist (yard note --bind; HL)"

# The asks.
pnpm yard ask --game beast --answer T1-tools --by "harness unit HL" --how "<the T1-tools line above>"
#   ... and T1-entries-check, T1-ln12-rows, T1-census-holders, T1-refs, T1-lane-deps, T1-lane-switch
pnpm yard ask --game delve --answer T7-tip-on-open --by "harness unit HL" --how "<the T7-tip-on-open line above>"
#   ... and T7-rest-walk, T7-wide-card-words, T2-title-plant
```

`T7-names-card-size` is answered in part. Answer it with its line above, which says what is not read, or leave it
open for the unit that builds Names-on frames. `T2-intro-pictures` stays open.

Run each `--bind` once. Run again, it changes no file. Each `--how` is the answer line from the tables above.
