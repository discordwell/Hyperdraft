# HN, the check and the merge (2026-12-10)

The owner, BRIEF 5.27 (row LN20): "take all of the iterations that I've done on both this and her mark and use that
because ultimately what I want to do is be able to one-shot these roguelikes." HN-A put the rule in the ledger and the
briefs; HN-B built the checks. This is the independent check of both and their merge, on branch `yard-hn-a`. The
progress log is `hn-check.notes.md`. Scratch, outside every checkout: `yard-hn-scratch/check/`.

## The merge

`origin/yard-hn-b` merged into `yard-hn-a` at 3554e5203. The trunk (`origin/yard-trunk`, 09a072843) was already in
both. The merge was clean as text: no file was changed by both builders. It was not clean in meaning, and these were
mended after it:

- **The rows B's checks hold, bound** (ce0ccfe64), each by `pnpm yard note --bind` from a scratch run: LN22 and L20
  (`screen.map-shows-ahead`), B5.24-intro-pictured (`screen.intro-pictured`), P8 and L72-ten (`content.owner-numbers`),
  L64 L66 L128 P2 P4 P9 L70 L115 (`balance.proposal-gate`), L126 and B5.13-summons (`content.summons-census`), LN20
  (`content.iterations-carried-census`), L51 L101 L104 L54 L103 (`wiki.pages`; L54 is read by the wiki's own behaviour
  check, L103 by its termsLinked check), L53 L131 (`balance.hard-beatable`), L102 (`engine.player-text-words`), P6
  (`content.fire-census`), B5.14-rarity-boss (`content.rare-pity`). A check must name an every-game row it holds, and
  A had made L20, L70, L115, L126 and B5.13-summons every game's, so those checks name them now. Pending went from 98 to
  72.
- **Binding dropped a row's second reading** (cc4131caf). `bindRow` rebuilt the row without `otherReading`, so binding
  L53 and L126 erased theirs. This was there before HN. It keeps it now; `intake/test/bind.test.ts` fails without the
  fix. L53's and L126's readings are restored.
- **The carried census listed decided rows** (159a60add). B wrote it before A's `alone`. On A's ledger it listed all 19
  of the game rows a check holds or a brief carries, each with its reason. It now counts a row with a reason and lists
  only what is undecided. Its test on the real ledger no longer pins LN20 as pending; it holds that the list is exactly
  the every-game rows still pending.
- **The trunk moved while this ran** (0b7ca4e91): it merged HM, whose second half built a pictured intro of its own in
  the shell (`Intro.screens`, `app/Intro.tsx`, the template's three screens, held by `screen.intro-read` with plants
  `screen.intro-screen-missing` and `screen.intro-stand-in`). HN-B had built the same thing another way (`Intro.pages`,
  `withIntroPages`, a plant of the same name). The shell keeps HM's, which the trunk's games and template already use,
  and HN-B's map beside it; HN-B's pages are gone. `screen.intro-pictured` now reads HM's facts and holds what
  `screen.intro-read` does not: that the intro is screens and not a page of words, two or more (plant
  `screen.intro-text-only`; `checks/screen/test/intro-pictured.test.ts`). Each screen's picture and its drawing stay
  `screen.intro-read`'s. The brief's gate line keeps HM's words on where a lane's check writes and the needs after it.

## 1. The cold read

A scratch game of my own theme, `tide-market` ("A smuggler runs contraband through the canals of a drowned port city,
one night an act, to pay off the harbour boss who holds her brother"), with every seat's brief of every stage's first
round and fix rounds, 276 briefs, generated at the trunk and at the head
(`yard-hn-scratch/check/briefs.ts`, `briefs-before/`, `briefs-after/`). Then BRIEF section 5, from the opening answers
to 5.27, remark by remark, 126 remarks, read against those briefs, the stage texts and the gates, with each check run
on its plants where it has one (part 4). The audit was opened only after.

What a team with these briefs and gates would do, by remark:

| Reading | Remarks | Which |
|---|---|---|
| Held by a check, a default, a gate edge or a stop page | 62 | the art (5.1), drinking's bill (5.1, as the core's drawback rule), the expert and the cause (5.2), intents by eye (5.4), the two loops (5.6), the intro and the seams (5.7, 5.14, 5.24), arrivals (5.8), bold spikes and routes (5.10, 5.24), Hard (5.11), the clipped button (5.12), summons, resize, the record (5.13), the story checks (5.14), one tuning (5.19), the words (5.21, 5.22), the boss that acts, the harder way and its pay (5.24), the map's golden rule (5.27), and the rest of their kind |
| Told in a brief line or a stage text | 38 | the fight spread, pace, elites, greed and luck, enemy growth, the easier setting, statuses (A6); no timer, order or together, lingering (A4); the peek, backing out, one panel, hover patterns, rarity marks (G2); sameness, risk cards above the curve, no cap for safety, counts (A3); the wiki's front page (W1); act 1's curve, undo, hidden intent, the lone card, elite pay, the hook swept (5.17 to 5.23 lines) |
| One game's alone, with its reason | 14 | Her Mark's dual-use cards, drinking table and ten drinks, act beats, flood and ritual; the block world's theme; the Beast's premise, cage, tone, screen as a video, scared horrors and its Site |
| Partly | 9 | named 5 below |
| Not met | 3 | named 2, 3 and 4 below |

The counts are my reading of 126 remarks, not a tool's. Each "yes, a team would repeat it" is a finding.

**Fixed here** (each with the test that holds it):

1. **A map game was told to build the first game's home** (334a3c845). A made B5.14-office and L110 every game's
   with their first-game words: services "at one home that is the same place in every act", and "a home, a map with
   character". LN22's map has shop and rest stops, as the owner's 5.27 list has them. `tide-market` and the beast were
   told both at T2, T3 and A4. Each now says what every game keeps: services offered the same way in every act, at one
   home or as stops of the act's map; a between-fight place with character whose services are places in it. Held by
   `brief/test/carried.test.ts` (each told at its stages) and `art.coverage`.
2. **A gate's input was never told** (0aa0e033d, 3e0a501d4). The proposal gate reads twelve columns of
   `run/changes.tsv` that no brief named (A6 says "eases or hardens" and no more). The map's golden rule asks nothing of
   a game that draws its map in its own markup without the shell's attributes, so a game that showed only the next row
   would pass. The fire census gate fails until someone runs the census, and a seat that runs it in its lane writes it
   where the gate (run with the trunk's runs folder by `gateInLane`) never reads. Now a check says what it reads of the
   game's work (`Check.needs`, `checks/types.ts`; the registry refuses an empty one), and the gate section of every
   brief of a stage it gates prints it. Six checks say it: the proposal gate, the map, the intro's screens, the fire
   census, the owner numbers, the wiki. `brief/test/briefs.test.ts` "says what each of its stage's checks reads" fails
   with the print removed.
3. **The player-text gate failed plain English** (1dc0b82c6). `engine.player-text-words` failed "the owner" and
   "ruling" anywhere: a shop's owner or a ruling family in a new game's text would stop A1. It now fails the owner as
   the workshop names him ("the owner asked", "owner's number"). `harness/test/player-text-words.test.ts`.
4. **LN5 named the wrong holder** (6fd428196). Motion (idle, hit, attack) was held by `harness/cmd/direction.ts`, which
   builds a direction's two steps and holds nothing of motion. The shell's fight stage animates every game's figures
   so; the row names it now. The ledger check reads the path.
5. **A4 read as a pile in one place** (b805b004e). L126's rule ended by pointing at B5.13-summons, which stands beside
   it in the same list. The pointer is cut.

**Named, not fixed** (each larger than a row or a line):

1. **Intake files each new remark as waiting on a check nobody has written.** `intake/rules.ts bind()` holds an
   instruction with no gate, a complaint with no gate, a guideline, a verdict and a philosophy as `pending` on a check
   the harness must write (`check:advisory:<group>.<name>-census` and the like). The brief prints a pending row only when
   its `then` is a brief line, so such a row reaches no stage of the next game. Proved in part 2: an every-game remark
   filed through intake, LN64, is in none of the second scratch game's 276 briefs. The game being built hears it at
   once through its late notes; the game after hears it only once a harness unit builds its check, which is what HN
   did by hand for the first two games. The fix is a 1.5 change: bind such a remark as a brief line carried to the
   stages it names, with its census as the observation to come. It touches the 1.5 table, `rules.ts` and about 25
   intake test lines.
2. **The owner is not shown the story plainly** (5.22, B5.22-story-shown). It waits on a default in
   `harness/stop/story.ts`; the theme stop still opens on title, hook and villain alone.
3. **The owner's first play is not held to a pictured intro** (5.24). `screen.intro-pictured` gates G4, J1, F1 and
   F6. HM's template now opens a new game on three screens of stand-ins, so the slice starts pictured by default, but
   the T7 slice, his first play, is told only "the story's first minute" and may replace them with a page of words.
   Gating T7 would fail on the stand-ins T7 allows, so this wants a line in T7's text (at 499 words) or the gate at T7
   with stand-ins listed.
4. **A wiki for a new game is the first game's manual.** `wiki.pages` now gates W1 and F5, but
   `packages/wiki/src/manual.ts` opens on "You play Augie Sloane, an ex-cop working as a detective in Harrow, 1931" and
   lays out Her Mark's sections. A new game's W1 must rewrite the manual builder (BUILD.md X5) or ship that text.
5. **Partly held**: the first-turn hit (5.24) is an advisory with a line at A4; staged cards kept on opening a choice
   (L143) is in no stage text; a harness gap is fixed in the harness, not by doing the stage by hand (5.18), is said
   only by the asks to the harness lane; the story decided first with no identifier carrying the title (5.17) has no
   check; the balance read after the owner plays (5.23) is `yard owner-runs` and the stop page's spoilers, not a
   report; size (L44), the newcomer's quarter (L43) and skill paying (L49) are told at A3, A6 and A7 and computed by
   nothing yet; the self-evals finding what a strong human finds (L129) waits on the go line (Q4b).

### Against the audit (`notes/hn-audit/lessons.json`, read after)

The audit has 143 lessons and finds most of what the cold read found. It missed:

1. **The source of future gaps**: its iterations-carried lesson counts the pending rows; it does not name intake's
   `bind()` as the rule that makes a new pending row from each remark the owner makes during the next game.
2. **The conflict its own list A made**: it asked that services-at-home and places-between-fights be every game's, in
   the first game's words, beside map-shows-ahead, whose map has shop and rest stops.
3. **The checks' inputs untold**: it lists proposal-gate, fire-census and map-shows-ahead as checks to build; it does
   not ask that a stage be told what the check reads (the columns, the census's path, the map's declaration), and a
   map gate that a game can pass by drawing its own markup.
4. **The wrong holder of LN5**: figures-alive is "held as before" in the audit; its row named the direction command.
5. **The new checks' own defects**, which it could not see: the player-text gate on plain English, the fire census's
   path, the carried census's listing of decided rows, and `bindRow` dropping a second reading.
6. **The wiki's manual names the first game's hero** (HN-B named it in passing; the audit's every-game-wiki lesson does
   not).

## 2. The structure

On a copy of the harness (`yard-hn-scratch/check/struct/yard/harness`, its own ledger and carry.json) with two scratch
runs, `alpha` and `beta`, both made by `initRun`:

| Step | What ran | Result |
|---|---|---|
| A remark of `alpha`'s with no reason, through intake | `pnpm yard note apply --game alpha --reading <alone missing>`, and again with `alone: ""` | refused, exit 1: "remarks[0].alone is missing: null for a lesson for every game, or why the remark is this game's alone"; nothing written |
| The same through `yard note` | `pnpm yard note --game alpha --by owner --quote ... --alone ""` | refused, exit 2: "--alone gives the reason the row is this game's alone; it is empty" |
| A game row with no reason, written by hand (as a trunk commit might) | `pnpm yard ledger check --harness <copy>` | FAIL, exit 1: "LN90: a row of one game says why it is that game's alone (`alone`: its theme, its world, its own content or numbers, a verdict on its build); else it is every game's lesson (BRIEF 5.27)" |
| With a reason, through intake | `alone: "the harbour boss and her tally are this game's own villain and prop"` | LN63 written, game:alpha with its reason; ledger check ok |
| With a reason, through `yard note` | `--alone "the harbour boss is this game's villain"` | LN65 written; ledger check ok; in none of beta's briefs |
| Every game's, through `yard note` | `--held "brief:What the player owes is always on screen ..." --carry G2,T7` | LN66 written, every game's; in beta's G2 and T7 briefs ("`LN66` (instruction, kept): What the player owes is always on screen where he can see it.") |
| Every game's, through intake | `alone: null`, stages G2 | LN64 written, every game's, held as `pending harness then check:advisory:screen.owed-on-screen-census`; in **none** of beta's briefs (finding 1 above) |

## 3. The briefs still fit

Every stage text is within the 500 words `brief/test/stage-texts.test.ts` holds (the largest at 500: A3, A5, A7, F4,
F5, G1, G2, G4.wire, W1). Briefs have no word limit. First-round briefs, the longest seat of each stage, trunk to head:

| Stage | Lines | Owner rows | Carried lines | | Stage | Lines | Owner rows | Carried lines |
|---|---|---|---|---|---|---|---|---|
| T1 | 114 → 116 | 3 → 3 | 5 → 6 | | A6 | 129 → 158 | 2 → 15 | 5 → 11 |
| T2 | 118 → 133 | 5 → 13 | 5 → 11 | | A7 | 119 → 131 | 0 → 8 | 2 → 3 |
| T3 | 114 → 121 | 3 → 3 | 7 → 12 | | G1 | 126 → 130 | 1 → 3 | 3 → 2 |
| T4 | 107 → 108 | 3 → 4 | 3 → 2 | | G2 | 130 → 141 | 8 → 12 | 2 → 5 |
| T5 | 107 → 107 | 1 → 1 | 2 → 1 | | G3 | 134 → 140 | 2 → 6 | 3 → 2 |
| T6 | 115 → 124 | 1 → 3 | 4 → 6 | | G4 | 137 → 152 | 9 → 16 | 2 → 5 |
| T7 | 123 → 135 | 7 → 13 | 2 → 4 | | G5 | 114 → 114 | 0 → 1 | 2 → 1 |
| A1 | 122 → 127 | 1 → 3 | 3 → 2 | | W1 | 128 → 137 | 0 → 5 | 2 → 3 |
| A2 | 116 → 116 | 1 → 1 | 3 → 2 | | J1 | 141 → 154 | 12 → 21 | 2 → 1 |
| A3 | 129 → 149 | 0 → 7 | 6 → 11 | | F1 | 146 → 180 | 14 → 36 | 6 → 10 |
| A4 | 129 → 154 | 9 → 22 | 5 → 13 | | F3 | 122 → 151 | 2 → 17 | 5 → 10 |
| A5 | 120 → 125 | 1 → 3 | 3 → 2 | | F5, F6 | 121 → 133, 138 → 149 | 2 → 8, 12 → 19 | 2 → 4, 2 → 1 |

Read whole as the seat reads them:

- **T3** (the mechanic, a draft seat, 121 lines) reads as one voice. Its three owner rows are the edges; its twelve
  carried lines are the pool and risk lessons the draft decides by, and the stage text says the routes once.
- **T7** (the slice, the architect, 135 lines) reads as one voice. The thirteen owner rows are the screen gates' rules,
  the four carried lines are the look, and the map's line under the gate now says what to declare.
- **A4** (the acts, an author, 154 lines) is the closest to a pile: the summons said three times (L126, B5.13-summons,
  B5.13-weak-caller), optional steps four (the stage text, B5.14-optional-pays, -words, -list), a harder fight's pay
  three (the stage text, B5.24-harder-pays, B5.19-elite-pay), the boss's rares twice. They do not disagree. I cut L126's
  pointer to its neighbour; the rest each add a side (the cap on elite pay, the owner's list of rewards) and stay.

## 4. Each new check

Run by `yard-hn-scratch/check/checks.ts` on the stub (a game with none of the thing), on each plant, and on the first
two games read only (screen checks on copies of their frame facts; output `checks-data.txt`, `checks-screen.txt`).
Every plant fails and every clean case passes in the tests (351 in `harness/test`, 203 in `checks/screen/test`).

| Check | Plant | A game with none of it | The first game | The second game |
|---|---|---|---|---|
| `screen.map-shows-ahead` (gate) | both fail (80 and 40 faults) | no map: pass, nothing asked | 1835 pages, no map: nothing asked | 260 pages, no map: nothing asked |
| `screen.intro-pictured` (gate; rewritten on HM's screens) | fails | (every game has an intro; HM's template has three screens) | fails: no intro frame in its first-client facts, as `screen.intro-read` | fails: one page of words (5.24 asked to change it) |
| `content.owner-numbers` (gate) | fails, 2 faults | stub, delve: pass, nothing examined | passes: L72-ten marked and tested (L6 is every game's default now, not read here) | nothing of its own |
| `balance.proposal-gate` (gate) | fails, 5 faults | no change list: pass | no change list: pass | no change list: pass |
| `content.summons-census` (advisory) | lists the call of two | lists nothing | 9 callers, none of two | 2 callers, none of two |
| `content.iterations-carried-census` (advisory) | lists both entries | 63 every-game rows waiting | the same | the same |
| `wiki.pages` (gate) | both fail | stub: fails, names no wiki | passes: 360 pages, 12 of 12 of its own checks | fails: names no wiki (W1 not run) |
| `content.rare-pity` (advisory) | lists the pity off | stub: lists it (the scaffold's economy) | lists nothing | lists the pity off |
| `balance.hard-beatable` (band) | fails at 10% | no ladder: fails, as `players.ladder` | no ladder under the harness | no ladder |
| `engine.player-text-words` (gate) | fails, 9 faults | 37 strings, none | 1176 strings, none | 222 strings, none |
| `content.fire-census` (gate) | fails | no census: fails, and now says how in the brief | no census in this checkout | no census |

## 5. The first game

| Run | Result |
|---|---|
| The wiki, byte for byte against the trunk | 365 files built at the head and at the trunk (an archive of `origin/yard-trunk`'s packages, games and docs): `diff -r` empty |
| The trace gate, `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (590 s on 2 workers) |
| The text digest, `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | the three items `pnpm game` holds, the same text as `packages/sim/test/text/digest.txt` (the full digest, about 15 minutes an item on 2 workers, was not run: no file it plays differs from the trunk) |
| `pnpm game --workers 2 --game four-dollars` | ok in 462.5 s, every step; again at the head after the trunk's HM merge, ok in 242.0 s |

Nothing the first game plays or prints was changed: outside the harness, only `packages/shell` differs from the trunk,
and the first game draws on its own client.

## 6. The third game (read only, `yard-trunk/yard/runs/beast`)

The beast has passed T0, T1 and T2; T6 runs its first round; T3, T4, T5 and T7 wait. Its next briefs gain, against the
trunk:

- **T6** (its next round): owner rows L57, L58; carried L61, LN21, LN23, B5.27-run-page, B5.25-kind, B5.26-send-up.
- **T3**: carried L21, L25, L27, L28, B5.14-office (now in words that fit its map), B5.25-kind, B1.4-risk-relics.
- **T4**: owner row L62.
- **T7**: owner rows L20, L57, L58, L60, L108, LN22, and the map's line; carried L61, LN21, LN23, B5.27-run-page,
  B5.26-send-up.
- **A3, A4, G2, G4**: the rows B's checks now hold (P6, P8, L102, B5.14-rarity-boss, the summons and story rows,
  B5.24-intro-pictured at G4) and the lines A carried there.
- Every brief loses P7 (head.md says it) and L139 (the cast holds it).

No new gate sits at T0, T1 or T2, so none would stop a stage it has passed. The ledger check now fails a game's row
with no reason; all sixteen of the beast's rows carry one, so its `pnpm game` is not stopped. A row the beast's
session files on the trunk before this merges, with no reason, will fail `pnpm yard ledger check` after it: that is
right (the owner's rule), and the fix is one word (part "commands" in `harness-HN.md`).

**LN13 and LN14**, the maintainer's notes at T3 and T4: LN13 (each draft names its routes and what each asks the player
to arrange) is now said by T3.draft's own text (the routes, the scaler, what the player arranges, nothing that reaches
its height alone or laid last) and held from T4 on by B5.24-routes (`mechanic.scales` at T4; `bold.routes`,
`bold.spike-proved`, `bold.one-route` at A3, A6, F3). LN14 (the module states what each card grows with) is what
`mechanic.scales` gates at T4, and B5.24-routes is in T4's owner rows. Filed today, LN13 cites the owner with no
`--quote` and is refused; LN14 cites no owner and is a run's work note.

## Runs at the end (from `yard/`, at the pushed head)

| Command | Result |
|---|---|
| `pnpm typecheck` | 31 projects clean |
| `vitest --config harness/test/vitest.config.ts` | 351 passed |
| `vitest --config harness/brief/test/vitest.config.ts` | 83 passed |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/intake/test/vitest.config.ts` | 80 passed |
| `vitest --config harness/checks/screen/test/vitest.config.ts` (with the readers') | 203 passed |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 29 passed |
| `vitest --config harness/test/stage/vitest.config.ts`, `harness/test/lanes-run` | 65 and 24 passed |
| `vitest --config packages/shell/vitest.config.ts` | 300 passed |
| `pnpm yard ledger check` | ok: 244 rows, 74 checks, 126 plants, 72 pending, nothing left to bind |
| `pnpm game --workers 2 --game four-dollars` | ok in 242.0 s |
| the trace gate, the text digest's sample | 101 items identical (541 s on 2 workers); the sample the same text |
| the first game's wiki | 365 files, the same bytes as the trunk's |

Every test run here set `TMPDIR` to the scratch folder, from the trunk merge on. The first runs of the suites, before
it, wrote their temporary folders under the machine's own temporary folder and removed them.
