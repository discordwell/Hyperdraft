# T5 r3 p0: looker-screen

Stage T5 (probes) of `beast`, round 3, a look-fix round. My lens is the screen at every size of the size grid, with
every control and every state shown. I changed no code. I looked at the gameplay lane (`yard-trunk-lanes/harness`,
branch `yard/beast/T5`) at `4b1fba001`: round 2's fixes (checkpoint `ba95a05d4`) with the trunk merged over them. Its
tree was clean from start to end.

## What the screen is at T5

beast still has no drawn screen. `game.json` names no client, and `node loops/facts.ts --game beast` stops with "beast
has no client: yard/games/beast/game.json names none, and the facts step needs one". The size grid (1024x768 to
2560x1440) cannot be walked until T7 builds the client.

The screen a player meets is the text game (`pnpm play:session`). I read it in these states:

- **Whole runs.** The reference player (t2) played 31 runs on dev seeds: 13 on Hard (1001410, 1001473 to 1001550), 12
  on Regular (1001557 to 1001634) and 6 on Hard under the variant count-up (1001641 to 1001676).
- **Single fights.** The 15 fights of round 2 again, with chosen cards and trophies, so that every card group and all
  ten trophies show at least once.
- **Typed play.** One Hard session by hand (seed 1001403) with good, malformed and refused commands, `show --all`,
  `turns`, `summary`, `story`, `replay` and `forecast`; `parse.ts` on The Hall Monitor's first screen; `seq.ts` for
  two dares lost under the Stunt Mat and for Everybody Back In's chain; `lock.ts`, a days player, to the hundred-day
  lock on four seeds.

Every run held one worker-lock slot. The tools and every transcript are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T5/r3/p0/looker-screen/` (`forms-*.txt` and `ff-*.txt` hold every line form with its
count; `press-check.txt` holds the promise 11 check).

## The gate

- **Forks.** All seven forks in `games/beast/bible/forks.json` have a measure and a direction; one stays open
  (`hundred-days`, as the variant count-up). My lens moves none.
- **`bold.far-stronger`.** The last gate read it untrusted at 2.44 (`run/verdicts/T5.json`, at `4b1fba001`). It is not
  my lens.

## Round 2's fixes on the screen

| r2 finding | At this head |
|---|---|
| S1 rattle before it lands | Holds: "(Safe, rattles 1)", and "rattles 4" for a Euclid in a short pen under the Ceiling |
| S2 hoisted hand heading | Holds: 4,126 "Hand:" headings, none hoisted; refusals stay on their cards |
| S3 Fright past the nerve | Holds: "takes 2 Fright past its nerve, and pushes 2 harder." |
| S4 what a card puts in the pen | Holds: bars, Hype, pot and days told with totals ("You put up 6 bars, to 20.") |
| S5 Riled never noted | Holds: the note shows 123 times in the walked runs |
| S6 nerve counted two ways | Holds: "nerve left 0/14" beside "Fright 15 of nerve 14, 1 past it"; the Beast's is "Health" |
| S7 typed controls | Half: a shut on an empty or bursting pen is refused with its reason. A card typed by name is not (S7 below) |
| S8 scene lines | Holds, but for the room's way-in line ("the Beast: “...”", in S14) |
| S9 two counts called "day" | Holds: "The door has 2 days on it." |
| S10 "For now:" | Holds: "For the rest of the fight:", and "This turn: Indoor Voice makes ..." |
| S11 the pen's words | Holds for Loud, hold and shut, the pot and Hype. Not for the scarecrow (S15) |
| S12 `turns` | Holds: each turn block has a `mech:` line with the pen |
| S13, S14 | Open (below) |

Promise 11 holds: `press.py` read 833 turn ends. The "At the press:" line matched what the press did on every one. The
"Incoming:" line disagreed on 11, and each of those is the turn the run went down.

## Findings

Each finding is on a path of the gameplay lane, or on a chassis path that the fixer changes or files as an ask to the
harness (LN41). "Again" is a file in my scratch folder. "Test" says what the regression test must hold. Nothing here is
fixed.

**S15 (worst 2). The scarecrow is never told.**
- **Shows.** At each turn's start every loose thing takes 1 Fright for each thing in the pen (synthesis 2.6, "the
  fight's own snowball"). No screen says so. No line before the turn ends forecasts it, though Crowd Pleaser's has one
  ("At the start of next turn every loose thing takes 1 Fright from Crowd Pleaser."). When it lands, it is told as
  "Night Guard 2 loses 1 to Bleeding." after the rattle and the days, with no source. 91 turn starts in my 31 walked
  runs carry 126 such lines.
- **Again.** `runs/run-hard-1001410.txt` lines 300 to 335 (the screen before, then "The door has 2 days on it." and
  "Night Guard 2 loses 1 to Bleeding."); `fights/fight-moths-bet_i_can+last_to_leave-stunt_mat+pleaser+double-0-hard.txt`
  line 269 ("Hall Moth 3 loses 2 to Bleeding.", with two held).
- **Cause.** `games/beast/mechanics/pen/press.ts` `scarecrow` (line 257) frightens with no event, and
  `pen/words.ts` has no view line for it. Crowd Pleaser emits `cheered` (`pen/index.ts` line 94).
- **Test.** With someone held, the screen before the turn ends says how much Fright every loose thing takes at the next
  turn's start, and why. As it lands, a line names it ("Two are in the pen: every loose thing takes 2 Fright.") before
  the Fright lines.

**S7, carried (worst 2). A card typed by its name gets a false reason.**
- **Shows.** On the hand session's first screen, with Duck #9 the only Duck in hand:

  | Typed | The answer | What is true |
  |---|---|---|
  | `play Duck` | "Duck is not a card in your hand" | it is, once |
  | `play Lean on It` (one copy, Hall Monitor fight) | "Lean on It is not a card in your hand" | it is, once |
  | `play Surprise!` (two copies) | "Surprise! is not a card in your hand" | it is, as #3 and #4 |
  | `play Surprise! #2` | "unknown command" | it needs a thing to aim at |
  | `play Lean on It #7 -> Night Guard 2` | "unknown command" | Lean on It is not aimed |

- **Again.** `pnpm play:session act --dir h1 "play Duck"`; `node parse.ts monitor - "play Lean on It"`.
- **Cause.** `packages/protocol/src/names.ts` `whyNot` (lines 228 to 235) matches a card only by "Name #uid". An aimed
  card with no target, or a target on a card that takes none, falls through to "unknown command".
- **Test.** As round 2's: a card typed by its name alone is played when one copy is in hand, and is otherwise refused
  with its numbers. An aimed card with no target names the things it can aim at. A target on a card that takes none is
  refused in those words.

**S16 (worst 1). A thing's name changes during a fight, and the menu's name is not the screen's.**
- **Shows.**
  - After "The door shuts on two: Hall Moth and Drain Hands 1." and "Drain Hands 2: you take 6.", the next screen
    lists "Drain Hands: nerve left 5/10" and "Drain Hands is shut in.". Both twins lose their numbers at once.
  - Two shut moths print as "Hall Moth is shut in." twice.
  - The menu names a thing by its number when the screen does not: "play Surprise! #2 -> Night Guard 3" over a screen
    whose lists say "Night Guard", and "-> The Counting Man 1" against "The Counting Man".
  - The Coat Rack shows "Hall Moth 2" and "Hall Moth 3", with no Hall Moth 1.
  - The `turns` record gives no numbers ("foes: Hall Moth 8/8 -> Batter 5; Hall Moth 8/8 -> Batter 5; ...") beside
    a `mech:` line that numbers them.
- **Again.** `runs/run-hard-1001487.txt` line 311 (the shut), lines 327 and 329; `runs/run-hard-1001515.txt` line 797.
- **Cause.** `packages/protocol/src/text.ts` line 286 numbers a twin only against the foes standing (`v.enemies`).
  Line 295 prints a caged thing with no number. `names.ts` line 50 always names the target by its uid. These are chassis
  lines, so if the fix moves the first game's pinned text, the fix is an ask to `harness`.
- **Test.** On a screen where one twin is shut in, the shut one and the standing one each keep the name the narration
  gave them. A menu target's name is the name the Enemies list shows.

**S17 (worst 1). "The chain" is not named anywhere on the screen, and it means two different things.**
- **Shows.** "runs in at the press, at Fright 17 once the chain has frightened it." Under Indoor Voice, "the chain" is
  Indoor Voice's Fright as the turn ends. Under Everybody Back In, it is that card's Fright for each thing that runs in.
  No line uses the word for either.
- **Again.** `fights/fight-barricade-lights_out+lights_out-ceiling+indoor-10-hard.txt` line 204; `seq-chain.txt`
  line 307.
- **Cause.** `games/beast/mechanics/pen/words.ts` line 391.
- **Test.** The runner's line names what will frighten it ("once Indoor Voice has frightened it", "once the others
  running in have frightened it").

**S18 (worst 1). The count-up variant's day-bars are never explained.**
- **Shows.** "You chalk 7 days on the door, to 10." Then the pen reads "Pen: 25 bars, and 1 more the rattle cannot
  take", and the press says "against 26 bars". No line says that ten days make a bar. Under count-up the Door line is
  "Door: 10 days chalked.", which says nothing about day-bars. The owner picks this fork at stop 1 by playing it
  (`--tuning count-up`).
- **Again.** `runs/run-hard-1001662-count-up.txt` line 3218, and the step before it.
- **Cause.** `games/beast/mechanics/pen/words.ts` lines 418 and 430 (the pen and Door lines). Chalk is told by its days
  alone.
- **Test.** Under count-up the Door line says a bar the rattle cannot take stands for every ten days. A chalk that adds
  such a bar says so.

**S19 (worst 1). The Door line goes past its own number, and the lock is told twice.**
- **Shows.** "Door: 160 days chalked; at 100 it locks by itself." stands while the door has 160 days on it, and still
  stands after the door has locked once this fight. From then on, every press locks. The lock is told as "The door
  locks by itself on Office Chair 1 and Office Chair 2." and then "The door shuts on two: Office Chair 1 and Office
  Chair 2."
- **Again.** `seq-lock-0.txt` lines 1053 and 1168.
- **Cause.** `games/beast/mechanics/pen/words.ts` line 430 (the Door line) and line 121 with the shut's own line.
- **Test.** At 100 days or more the Door line says the door locks at the press. A lock is told once.

**S20 (worst 1). The Stunt Mat's line stands on fights with no dare.**
- **Shows.** "The Stunt Mat takes the first forfeit this fight." appears on 396 fight screens of a run whose deck holds
  no dare card, and before any dare is open.
- **Again.** `runs/run-hard-1001515.txt` line 2769.
- **Cause.** `games/beast/mechanics/dare/index.ts` line 210 shows it while the mat is unspent.
- **Test.** The line shows only while a dare is open.

**S13, carried (worst 1). Words left from round 2, which LN41 gives to this round.**
- "Shaken 1" on every Shaken thing (6,047 of 6,047): a count on a status that has none.
- Riled reads as a count that moves for no reason. In one things' turn it goes "has 3 Riled", then "has 2 Riled" after
  the hit, then "has no Riled" as the turn starts (`content/statuses.ts` line 25 ticks it at its side's end).
- "You draw Duck, Hello, Everybody!, Surprise!." reads as two cards called Hello and Everybody! (435 draw lines).
- The dare cards say "by the end of my next turn" (101 times; `mechanics/dare/index.ts` line 243). The screen's own
  Dare line says "by the end of next turn".
- **Test.** No card, status or draw line as printed contains these forms.

**S14, carried (worst 1). Chassis lines that beast prints on every fight. LN41 files each one as an ask to `harness`.**
- The room's way-in line in lower case: "the Beast: “There are moths as big as dogs on my block, ...”".
- "Clear the room and the fight is won." beside "The last of them are in: cage the 3 standing to win the fight.", from
  turn 1 of every ordinary fight.
- "intends Baton 6 (counts its Shaken 1 by then)".
- A Hard fight's "Choose a relic:" has no leave. Stores' "Take it, or leave it:" has one.
- A forfeit lands as "The forfeit lands: 10 health." and then "You take 10 (not an attack)."
  (`protocol/src/narrate.ts` line 384).
- The Fright down to a nerve is told as Bleeding: "The Counting Man loses 25 to Bleeding." (ask `T4-fright-say`, open).

## Seen, and routed elsewhere

These lines are on the screen at this head. Each belongs to an open ask or to a later stage.

- **Open asks.**
  - `T4-relic-words`: every trophy prints with no words. This shows more now that Nan's shop sells two trophies a visit
    ("Crowd Pleaser, 50 gold: ").
  - `T4-money-words`: "+0 gold, 5 in all." after the cells' pay; "Fight, 0 gold and a card"; "Read, make 1 cards
    better".
  - `T4-cage-words`: "“Ram 6” does nothing now: it will not live to act" for a thing the coming lock will cage.
  - `T5-unknown-passed`: "5 stops are unknown until reached." counts stops already passed.
- **A later stage's content.** LN41 has the fixer file each one as an ask to `gameplay`:
  - Nan says "Take one." and nothing is offered.
  - A walked-past Hard room "climbs the stairs ahead of you to the front gate", which the pack never reaches.
  - "Gus is back in his locker" shows before Gus is met.
  - The Barricade's close.
  - "Ahead: ... Boss, 0 gold and a card." The run ends at the boss with no card. This is true once Act 2 exists.
- **The end screens** are one line ("The run is won.") (T7, A4). "Flags set:" in `show --all` is the first game's word.
- **`session forecast`** answers "beast has no forecast: its pack exports no forecastWork". The screen's "At the
  press:" line does that work, so I count this as no defect.

## Lines this stage carries

- **LN70, LN74, LN75, LN79, LN81, LN85, LN86, LN88, LN90.** These are tuning rows, not my lens. On the screen the boss
  acts from turn 1 ("intends Ready or Not: 18 damage and gains 3 Counted") and his Counted grows.
- **L11.** Not my lens: no fork turns on the screen. Count-up's screen is S18.
- **P17.** Below.

## Done, and open

Done:
- I read the text screen in every state I reached: every fight of the pack and its boss; every card group and every
  trophy; the pen empty, holding, short under the Ceiling, bursting, walked out of, and locked at a hundred days;
  Everybody Back In's chain; the pot paying the boss in; two dares lost with the Stunt Mat; the hider; the map, card
  reward, Stores, the Hard fight's trophy, the shop with its trophies, the Read and the Rest; the run won and lost; and
  count-up.
- I checked each round 2 fix on the screen, typed refused and malformed commands, and checked promise 11 on 833 turn
  ends.

Open, worst first. All are this round's fixer's:
- S15
- S7
- S16, S17, S18, S19, S20
- S13
- S14 (each line an ask to `harness`; the Bleeding line waits on `T4-fright-say`)

Not looked at: the size grid. beast has no drawn screen until T7's client.
