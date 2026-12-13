# T2 r1 p0, synthesis: the story, decided

Stage T2 (story, cast and world) of `only-skating`, round 1, the synthesis. Lane: gameplay. Paths are from the lane's
root. Written 2026-12-13. Nothing is committed: the stage's end commits it.

## What was written

| Path | What it is |
|---|---|
| `docs/yard/only-skating/story/synthesis.md` | The story, decided. It opens with `## On one page`. Its tables of lines and its screen list are printed from the bible |
| `yard/games/only-skating/bible/story.ts` | The story as data: 63 scenes, 25 people, 15 facts, and two tables for later stages, `parties` (15) and `page` (what each fight is on the run page) |
| `yard/games/only-skating/bible/screens.json` | 39 marks: all 15 lines of the reference's table and all 24 of the founder's |
| `yard/games/only-skating/bible/owner-words.json` | The one line the owner worded, to the letter |
| `yard/games/only-skating/game.json` | `hook`, one sentence, beside `title` |
| `docs/yard/only-skating/words/VOICE.md` | The voice page, with `## Period and trade` |
| `yard/games/only-skating/test/story.test.ts` | 38 tests on the story's names and promises |

## The story in brief

- **Title:** *Only Skating*, the owner's words, kept.
- **Hook:** You're a skater crossing a grim far future at war to skate the oldest pool there is, with the army after
  your booty, the brutes after a meal, the pool's ancient keeper wanting you off his ground, and the dark gods selling
  you power that never ends well, unless you can land a 720.
- **Hero:** Scuff, a kid with a skateboard and an old skaters' zine. Wheels, who lost her legs to the gods, follows
  with a cart. Nibs, a young brute, wants a go on her board.
- **Villain:** Velvet, the dark gods' salesman. He asked never to fall, and his wheels have not touched the ground
  since. He sells to Scuff and to all three bosses. He is met in Act 1 and is never fought.
- **Acts and bosses:**
  - *Holy Ground*, the cathedral city. Colonel Grimshaw has told the unpaid Levy her loot is their back pay.
  - *No Man's Land*, the front. Gristle the Cook has promised the Greedyguts she is dinner, and hangs Nibs over the
    pot.
  - *The Deep End*, Lord Alabaster's dome. He would fill the pool with sand sooner than see it skated.
- **The collector in every act (LN261):** Lord Alabaster lifts skating grounds out of the world on chains. He lifts a
  square from under her in Act 1, a crater in Act 2, and keeps them all in his dome in Act 3.
- **The turn:** at the pool's edge in Act 3, Velvet cannot come down. It is hinted once in Act 1, twice in Act 2 and
  twice more in Act 3, each time with a plain reading beside it.
- **The owner's line (LN264):** "yeah, consequences are for other people.", built exactly as given, in his lower
  case. The gods say it in play, when a landed 720 lets her off a debt, and on no other screen.
- **The ending** lands no 720 for the player. Its fourth picture reads the run. If a 720 of the player's own let her
  off a debt, Velvet's wheels touch down and he falls. If not, he drifts off to sell to the next kid.
- **Parties (LN273):** fifteen, each a known trope with its own name, design cue and want, and the dark gods, who
  sell. Eleven stand in two fights or more. A cut order is given for the art.
- **Pools:** 14, 11 and 9 pieces, two follow-up pairs an act. Every piece is a fight at a spot, with a way in and a
  way out. Fourteen spots have an optional trick that pays at once.
- **Run page:** the zine's double page for the act, with her pen line on it.

## What was taken from each draft

The full lists are in `synthesis.md`, section 13.

- **draft-3, the base.** Two judges ranked it first and one second. Taken: the hook, the zine, the Deep End, Wheels,
  Velvet, Nibs, the Colonel and his empty wagon, the three grounds, a way in and a way out on every piece. Dropped:
  Velvet setting the hunters on her; the turn at Act 2's midpoint; the 720 landed in every ending; the Spot and the
  Dark gods stop as kinds of stop; four lines the judges read as built for the plan; the names Tam and the Maw.
- **draft-2.** Taken: a keeper met in every act by what he does to the ground; "Off the floor, please."; "I'm only
  skating it."; "This one stays."; a debtor's "I'd say no, but I never did." Dropped: one place for three acts; the
  keeper as villain; the softened threats.
- **draft-1.** Taken: the square lifted out of the street with her on it; the name Scuff (with draft-2); the loss
  picture of an Attendant polishing out her last mark; the walking cathedral; the Greedyguts; its "To the bible"
  section as the bible's form. Dropped: its hook, its villain's name and glove, the collector who once skated, twelve
  parties, two kinds of stop the engine lacks, the kit.
- **draft-4.** Taken: Sergeant Tolley's voice and six of its lines; hints that rise by act with the turn in Act 3.
  Dropped: its frame, a signed paper behind every boss, which the yard's first game spent.
- **draft-codex.** Taken: the owner's line to the letter; no 720 in the ending; the run summary's list of bargains;
  the gods' price in their own mouth; the offer made where the engine already offers. Dropped: its title, its hook,
  its party names, its thin pools.

## Where the judges disagreed

Each is decided in `synthesis.md`, section 14, with how to overrule it.

- **The base.** Two said draft-3, one said draft-codex. Decided: draft-3, built in codex's shape, with no stop kind
  the engine lacks.
- **The zine.** One judge flagged it against the research's "no zine". Two took it. Decided: kept, with the two
  things the research holds as another game's barred (a zine of her falls, a centrefold).
- **draft-4.** Ranked last by one judge as a spent story and second by another. Decided: its frame is not taken; its
  sergeant and its lines are.
- **Refrains.** One judge said drop default 12. Decided: kept; the lord asks three times in three wordings.
- **A slip that names the fight a debt lands at.** One judge took it, two dropped it. Decided: dropped.

## Checks, with results

| Check | Result |
|---|---|
| `pnpm yard check --stage T2 --game only-skating`, in the lane | 16 of 16 pass: the 4 gates (`parity.screen-list`, `story.dates-agree`, `story.pieces-read-as-intended`, `story.spine-must`) and the 12 advisory checks |
| `research.names-list` (advisory) | Passes and lists 2 hits, both in `bible/screens.json`: "Create-A-Skater" and "Create-A-Park", the founder table's own row names (founder-19). Ask `T2-names-parity-row` |
| `npx vitest run --project game games/only-skating/test/` | 41 of 41 pass (38 in `story.test.ts`, 3 in `pack.test.ts`) |
| `npx tsc --noEmit -p games/only-skating/tsconfig.json` | No error |
| `belongs.py check` over `bible/story.ts`, `game.json` and `words/VOICE.md` | No hit, exit 0 |
| `belongs.py check` over `synthesis.md` | One row, founder-19, on the two lines of section 9 that quote those screen names. Its names section alone: no hit |
| The harness's voice reader on `VOICE.md` | Reads the sentence and 52 words; no control's word is on the list |
| A script comparing every quoted line in sections 1 to 8 of `synthesis.md` with the bible | 177 passages, all in the bible but the owner's own "there is only Skating" |

## Asks filed

All four are to the harness, in `run/asks.jsonl`. None blocks this stage's end.

- `T2-names-parity-row`: the names checks read the `screen` field of `bible/screens.json`, which must hold the parity
  table's own row names. `research.names` gates at F6.
- `T2-party-mark`: a fight stop of the map shows its party and its spot's shape before it is chosen (L23).
- `T2-tip`: an optional step's pay that marks a hard fight on the next row, gone if another road is taken.
- `T2-ending-by-fact`: the ending's fourth picture chosen by a run fact, and the run summary's list of bargains.

## Decisions

Also in `synthesis.md`, section 15, each with how to undo it.

- The turn is what the gods' gift cost Velvet, in Act 3. Draft-3 had it at Act 2's midpoint.
- The ending reads the run: Velvet falls only if a 720 of the player's own let her off a debt.
- The owner's line is said in play only, to the letter, in his lower case.
- The hero is Scuff, and the brutes are the Greedyguts.
- The collector is a boss and a party in every act, never the villain, and buys from Velvet at the last.
- Every pool piece is a fight at a spot; the spot's trick is the fight's optional step.
- Fifteen parties, with a cut order.
- The zine is kept as hook object and run page.
- "Booty" is said in earnest, at most four times in a run.
- No clock, while the owner's ask `T1-session-clock` is open.

## Late notes

Read at the start, at each append to my notes file, and before finishing: LN257 to LN274, 18 rows, unchanged.

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | The sixth game was started at T0 |
| LN258 | taken | A grim dark far future where the hero only skates; every fight is a session at a spot; she says "I'm only skating it." once |
| LN259 | taken | The Levy want her loot and call it booty, in the call; Sergeant Tolley carries the order through all three acts |
| LN260 | taken | The Greedyguts want to eat her; Gristle the Cook is Act 2's boss |
| LN261 | taken | Lord Alabaster wants her off every ground he counts as his, and lifts it from under her in every act; no lawn |
| LN262 | taken | The gods' power is chosen at the stash and at every Rest, given first and collected later; no debt outlives the run |
| LN263 | taken | A landed 720 lets her off a debt; Velvet names it before she owes. The rule is handed to T3 |
| LN264 | taken | Built first exactly as given, to the letter, with a dated comment, in `strings` and `owner-words.json`; a test holds it |
| LN265 | taken | Names and designs are the game's own because the session declines that setting's, never for its maker's objection |
| LN266 | taken | Nothing of that setting's names, characters, designs, text or look; the names check and a test hold the names |
| LN267 | not mine | The finish is T6's. Each place's light is handed on, and the zine is written to work under it |
| LN268 | taken | No copyright notice and no line saying so; a test reads every line for one |
| LN269 | taken | Each party is a known trope with a glance cue of the game's own (`parties`); the five named tropes are all in |
| LN270 | taken | The collector is Lord Alabaster, with his own name and design; the theme's name for him is nowhere |
| LN271 | not mine | The style candidates are T6's |
| LN272 | not mine | The style candidates are T6's |
| LN273 | taken | Fifteen parties and the gods who sell, each with its own want |
| LN274 | taken | The theme's parties are read as roles and wants under names of the game's own; its opening line is not used |

## Done and open

**Done.** One story built from the five drafts and the three judges; the bible, the screen marks, the hook, the voice
page and the story's test written; the stage's checks run and passing; four asks filed.

**Open.**

- The founder table's two row names in `bible/screens.json` will fail `research.names` at F6 until the ask
  `T2-names-parity-row` is answered.
- The ending's two tellings, the party and spot marks on the map and the tip each wait on an ask. Each ask says what
  is built if it is declined.
- The lines have been read aloud by their writer only. The referee and the cold read come after.
- Names were checked against the research's list only. No name or title was searched on the web again in this seat;
  the drafts searched the title.
- The session clock is still the owner's (`T1-session-clock`); the story has none.
