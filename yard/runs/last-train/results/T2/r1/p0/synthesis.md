# T2 r1 p0, synthesis: the story, decided

One story, built from the five drafts and the three judges. Everything is in the gameplay lane
(`yard-trunk-lanes/last-train/gameplay`), uncommitted; the stage's end commits it.

## What was written

| File | Holds |
|---|---|
| `docs/yard/last-train/story/synthesis.md` | The story. It opens with `## On one page`. Its tables of lines are printed from the bible |
| `yard/games/last-train/bible/story.ts` | The story as data: 65 scenes (27 on the spine, 38 in the pool as 16, 12 and 10), 22 people, 14 facts, and `chart`, each piece's kind of stop and its trouble mark |
| `yard/games/last-train/bible/screens.json` | The 15 lines of the reference's parity table, marked: 1 ours, 13 changed, 1 absent |
| `yard/games/last-train/bible/owner-words.json` | The five lines the owner worded, each dated |
| `yard/games/last-train/game.json` | `hook`, beside `title` |
| `docs/yard/last-train/words/VOICE.md` | How its people talk, and `## Period and trade` |
| `yard/games/last-train/test/story.test.ts` | 30 tests |

## The story in brief

- **Hook.** You're a cow who died in a slaughterhouse and went to Cow Hell, so you stole the Devil's own engine, the
  only train that ever leaves, and he's noticed.
- **Title.** *The Last Train Out of Hell*, the owner's, kept by all five drafts.
- **Villain.** The Devil, a courteous cattleman who bought every head at the sale. He takes Daisy's name in the
  second picture ("Down here you're lot nine hundred and four.") and has a hand on the cab rail in the third. He
  rides beside the train in every act and makes three offers. After the third "No" he stops joking.
- **Frame.** Cow Hell is fenced at its rim by a cattle guard no cow will step on. One line crosses it, and one engine
  runs that line. The ending is the guard: the train rolls over it, and his horse will not. Nobody explains it.
- **Acts.** *The Low Country* (the Hangman Express lifts the back car away with Buck in it), *The Steerworks* (the
  Company Town, with Buck's yokemate Bright walking one of its wheels), *Over the Moon* (the Devil Himself, silent,
  as tall as the engine).
- **Run.** The Devil's chart of his line, pinned in the cab. Every stop's kind is shown ahead, and each fight shows
  where its trouble comes from: Ahead, Alongside or Aboard. Picking up the damned is a kind of stop of its own. Every
  service is taken at a walk.
- **Ending.** The owner's line is paid back clause by clause: the damned step down, the fire is let out, and the
  train stops. His own phrase is the Devil's last word: "Ma'am, that is adding insult to injury."

## What came from each draft

Section 14 of the document lists it line by line. In short:

| Draft | Taken | Dropped |
|---|---|---|
| draft-1 | The Devil beside the cab with three offers; both ties in his own mouth; the cattle guard; the turn (he stops joking); Buck and Bright; the back car taken before the fight; midpoints that are scenes | His line said three times; stops with two to four options; pieces with no way out; a store that bills later |
| draft-2 | The intro's "Name?" exchange and the number at the loss; its split of the owner's sentence; "Slow's not stopped."; the stop for the damned; the facts table's form; *The Offer*; no kit | The Final Sale as a sale to come; the river; two friends taken and returned; the Devil far off for two acts; the Mule |
| draft-3 | Scenes played as the train reaches a row; the one-step stop; *Over the Moon*; the fire let out; the Hangman's lines; Death's two lines | The bill and its bookkeeper; a Devil with no jokes; the whistle as boss 2's reason; morning as the turn |
| draft-4 | The call and the seat of the owner's line; the Town's voice and its models; the last line and the coat; the Cash Cow; the trouble marks; the cab as the safe place; most of the pool's lines | His rule said three times; the crew for the bridge; no turn; spans of years; a fourth mark; 46 pieces |
| draft-codex | The hand on the cab rail; four pun names; two jokes, said again in this session's words; the tip that opens a hard fight next | The wordless intro; no stoker; near-miss harms; the car promised back |

## Where the judges disagreed

They ranked the drafts 4, 2, 1, 3, codex (rows), 3, 2, 4, codex, 1 (buildable) and 2, 1, 3, 4, codex (bold). Section
15 of the document has every question with how to overrule it. The ones that matter most:

| Question | Decided | To overrule |
|---|---|---|
| Which draft leads | None whole. Draft-1's Devil and ending, in draft-3's shape, with draft-2's facts table and intro, in draft-4's lines | Name the draft whose frame should lead |
| The stop for the damned (rows and bold: its own kind; buildable: the engine has none) | Its own kind on the chart, built as a one-step stop; two asks filed | Decline the asks: it is then a prize stop with a line |
| The kit (rows: take; buildable: drop; bold: keep, without its floor) | Dropped. The herd aboard is the count | Take draft-4's section 7.4 without the floor |
| The turn (rows: the silence; bold: the silence and the size) | One turn that is both | Drop the size: one clause of `turn.mask` and two `drawn` entries |
| A last act with no punster (rows: drop it for LN211; bold: keep it) | Kept. The crew make the jokes in Act 3 | Give the Devil lines in Act 3 |
| The bill (rows and bold: take it) | Dropped from the spine: one insult in the intro, one face on the chase | Restore draft-3's bookkeeper in three scenes |
| The Final Sale's stake (bold: the biggest bet; rows: nine speeches) | Dropped | Restore draft-2's pens scene |
| Kinds of pun barred by the drafts (rows: the owner barred none) | The bar is lifted, but for meat, leather and the slaughterhouse | |

## The gate

`pnpm yard check --stage T2 --game last-train`, run in the lane on 2026-12-13 after the last edit: exit 0, 16 of 16
pass, the four gates among them.

| Check | Result |
|---|---|
| `parity.screen-list` (gate) | 15 of 15 lines marked |
| `story.pieces-read-as-intended` (gate) | 54 cases with a way in and a way out; 65 scenes over 1000 sampled runs; nothing named before it is met |
| `story.spine-must` (gate) | 14 facts and 3 bosses, each on the spine |
| `story.dates-agree` (gate) | No dated line; the story keeps no chronology |
| `story.boss-reason-felt`, `story.villain-graph` | A harm before each fight; both ties heard |
| `story.turn-on-spine`, `story.turn-teased` | The turn at Act 3's opening; hints 1, 2, 3 |
| `story.seams`, `story.hook-object`, `story.refrains`, `story.cast-wants`, `story.optional-step-pays` | No finding; 23 optional steps (scrip 8, a card 6, a tip 5, healing 4) |
| `story.collectible` | Default 6 is dropped in the bible, with its reason |
| `research.names-list` | One line listed: `bible/screens.json` spells the parity table's own name for its run-start row |

Also run in the lane: `npx vitest run games/last-train/test` (33 pass: 30 new and the pack's 3), `npx tsc -p
games/last-train/tsconfig.json --noEmit` (clean), and the names check on each file written (exit 0 on all but
`screens.json`, for the line above). The outputs are in this seat's scratch folder. The whole-game loop was not run:
it is the integrator's.

## Asks filed

Four, to the harness, in `run/asks.jsonl`:

- `T2-scene-stop`: a kind of stop that is a scene with one optional step that pays. The chart's Pick-up and Unknown
  stops need it; the map has fight, rest, study, fence, prize and either.
- `T2-herd-count`: a count across the run that a stop can raise outside a fight. A module's run state changes only as
  a fight closes.
- `T2-trouble-mark`: a second mark on a fight stop. If declined, A1 can build it as three kinds of fight stop.
- `T2-names-parity-row`: the names list holds the parity table's own row name against every game.

## Late notes

Read at the start, at each append to my notes and before this report: LN209 to LN225, 17 rows, unchanged.

| Row | Status | How, or why |
|---|---|---|
| LN209 | taken | This session wrote every file. What came from the other model's draft is ideas and four names; its two jokes are said again in this session's words |
| LN210 | taken | The intro's captions are his sentence, every word, and a test holds them to it. The plot is the hook |
| LN211 | taken | Puns from all five drafts: three act names, thirteen pool names, fourteen station names, the Devil's lines for two acts and the crew's in the third. The drafts' bars on kinds of pun are lifted |
| LN212 | not mine | Balance is T3's and later. The story hands T3 the foes that act on the train, by name |
| LN213 | taken | Built first as given: Clinker's line, a line of its own, dated. The train never stops until the field, the damned are picked up at Pick-up stops, and the ending pays each clause |
| LN214 | not mine | T3's mechanic. The fiction agrees: a card is a car waiting to be coupled on |
| LN215 | not mine | T3's mechanic |
| LN216 | not mine | T3's example cards. Heat is the boiler's, and Clinker its keeper |
| LN217 | not mine | T3's and A3's example cards. Double Shift's name clash is reported for A3 |
| LN218 | not mine | T3's mechanic |
| LN219 | taken | In the story: every fight's trouble is ahead, alongside or aboard, the chart marks which, and the pool's foes board, pick a carriage, break the line and ride beside. The rules are T3's |
| LN220 | taken | The three bosses by his names, each doing what he said; the Devil rides a black horse at sixty miles an hour. A test holds the names |
| LN221 | not mine | The look is T6's. The story gives each act's ground and light, the burning trestles and the enormous riders |
| LN222 | not mine | T6's and T7's. The screen marks ask that each installed card is seen in its carriage |
| LN223 | not mine | T3's and A6's |
| LN224 | not mine | T3's. The story gives one seat for overloading on purpose: "Then open her up." |
| LN225 | not mine | A verdict on the pitch |

## Done

- One story, decided, in the document and as data, with the hook, the voice page, the screen marks and the owner's
  words.
- What was taken from each draft and what was dropped, and each disagreement of the judges decided with a way to
  overrule it.
- The stage's gate passes in the lane.
- Four asks filed.

## Open

- The Pick-up and Unknown stops wait on `T2-scene-stop`. Until it is answered the chart cannot hold them as written.
- The herd as a count waits on `T2-herd-count`.
- The trouble mark waits on `T2-trouble-mark`, or on A1 building it as three kinds.
- The names list's one line waits on `T2-names-parity-row`.

## Not done

- The cold read has not read these lines. They were read aloud by a seat that knows the plan, which WORDS says hears
  what it meant.
- The scene titles new to this file were held to the research's rows, not searched on the web.
- The whole-game loop was not run.
- Nothing is committed.
