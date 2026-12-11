# T5 r2 p0: looker-screen

Stage T5 (probes) of `beast`, round 2, a look-fix round. My lens is the screen at every size of the size grid, with
every control and every state shown. I changed no code. I looked at the gameplay lane (`yard-trunk-lanes/harness`,
branch `yard/beast/T5`) at `653c1d7a4`, the trunk merged over the T5 r1 checkpoint. Its tree was clean from start to end.

## What the screen is at T5

beast has no drawn screen yet. `game.json` names no client, and `node loops/facts.ts --game beast` stops with "beast
has no client: yard/games/beast/game.json names none, and the facts step needs one". So the size grid (1024x768 to
2560x1440) cannot be walked. T7 builds the client.

The screen a player meets is the text game (`pnpm play:session`). I read it in these states:

- **By hand.** Two Hard sessions on dev seeds 1001403 and 1001417 (and a copy of the second), with about 40 typed
  commands: good ones, malformed ones, and controls the menu leaves out. `show --all`, `story`, `turns`, `summary` and
  `replay` as well.
- **Typed rows on chosen fights.** `parse.ts` types commands at a fight's first screen. `seq.ts` plays a fight by typed
  commands: three dares open at once, a dare lost and its forfeit, and a short pen under The One with the High Ceiling.
- **Whole runs.** The reference player (t2) played 30 runs on dev seeds: 13 on Hard (1001410, 1001473 to 1001550), 12
  on Regular (1001557 to 1001634) and 6 on Hard under the variant count-up (1001641 to 1001676). That is 4,861 screens,
  each with the narration of the step before it.
- **Single fights.** 15 fights with chosen cards and trophies, so that every card group and all ten trophies show at
  least once: the boss with the Hype, days and pot decks; dares with Stunt Mat, Crowd Pleaser and Double or
  Nothing; Everybody Back In; Found You! against both hiders; the Hall Monitor; the Thing with a Thousand Eyes; the
  Ceiling with Indoor Voice up to the hundred-day lock; the Ceiling, The Old Padlock and The Tally Stick on the boss;
  Dead Air twice; The Biscuit Tin, The Bullhorn and Mixed Bag.

Every run held one worker-lock slot. The tools and every transcript are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T5/r2/p0/looker-screen/`: `walk.ts`, `fights.ts`, `seq.ts`, `parse.ts`, `lines.py`
(every line form with its count: `forms-*.txt`, `ff-*.txt`) and `press.py` (`press-check.txt`).

## The gate, part by part

- **Each fork has a named measure and direction; at most two stay open.** All seven forks in
  `games/beast/bible/forks.json` have both. One is open: `hundred-days`, as the variant `count-up`. My lens moves none.
- **`bold.far-stronger`.** The last gate read it untrusted at 2.33 (`run/verdicts/T5.json`). It is not my lens.

## What holds on the screen

- **Promise 11.** `press.py` read the "At the press:" line before each of 994 turn ends against what the turn end did:
  how many ran in, held, burst, shut and locked. Every one matched. The "Incoming" line matched the nerve lost on every
  turn but five, and all five are runs that ended in that turn.
- **Promise 14.** A hider's intent shows from the screen after a card is aimed at it.
- **Round 1's fixes.** F4 ("it is short, so the door cannot be shut, and it rattles twice as hard"; shut is not in the
  menu), F6 (no key or document section in a flag), F7 ("Three night guards"), F8 (a walked-past Unknown is not counted)
  and F9 ("Night Guard 1 takes 2 bars off the pen.") all show as fixed.
- **Dares.** Each open dare has its own line, with its bet, its turn, its pay and its forfeit, and a later dare's
  forfeit rises (7, 10, 13). "Dare lost: a forfeit of 7 lands at the start of next turn." then "The forfeit lands: 7."

## Findings

Every finding below is on a path of the gameplay lane, or on a chassis path that the fixer either changes or files as
an ask to the harness. "Again" says how to see it, from my scratch folder. "Test" says what the regression test must
hold. Nothing here is fixed.

**S1 (worst 3). A held thing's rattle is never shown before it lands.**
- **Shows.** A held thing's line reads "Hall Moth 1 (Safe): Fright 9 of nerve 8, 1 past it; pushes 7; in the pen." The
  class is the only clue to its rattle, and no screen says what a class rattles. The bars it takes show only afterwards,
  as "Hall Moth 1 rattles 1 bar off the pen." Under the Ceiling the line says "it rattles twice as hard", twice an
  unshown number. Hold or shut is the turn's main choice, and the bars a hold will lose are its price.
- **Again.** Any held door: `runs/run-hard-1001522.txt` lines 540 to 567.
- **Cause.** `games/beast/mechanics/pen/words.ts` `thingLine` and `penNarrate` print the class name. The numbers are in
  `pen/tuning.ts` line 10 (`rattle: { safe: 1, euclid: 2, keter: 4 }`).
- **Test.** With someone held, the screen says how many bars each held thing will rattle off as the things' turn ends,
  doubled under the Ceiling, and that number is what the narration then tells.

**S2 (worst 2). The hand's heading takes a refusal two cards share, as if it held for the whole hand.**
- **Shows.** "Hand (it needs a target, and none can be aimed at now):" stands over a hand where Duck and Hello,
  Everybody! can be played. The two Surprise! cards it is about lose their own mark. "Hand (Dead Air cannot be played):"
  does the same with two Dead Airs. 237 of the 252 hoisted headings in my transcripts stood over a hand with a playable
  card.
- **Again.** `runs/run-hard-1001410.txt` line 908; `fights/fight-showers-dead_air+dead_air+take_cover-biscuit+bullhorn+mixed_bag-13-hard.txt` line 289.
- **Cause.** `packages/protocol/src/text.ts` `sharedReason` (line 212), used at line 312. It hoists any reason two cards
  share. It was written for delve, where every card is refused for one reason (T5 r3 S10).
- **Test.** A hand with a playable card and two cards refused for one reason prints "Hand:", and each refused card
  keeps its own "[cannot play: ...]". A hand where every card is refused for one reason still prints it once.

**S3 (worst 2). Fright past a thing's nerve is never told, and what is told is only the part down to its nerve.**
- **Shows.** A Surprise! on a Night Guard at Fright 12 of nerve 14 narrates "Night Guard 2 loses 2 to Bleeding.". The
  next screen shows "Fright 18 of nerve 14, 4 past it; pushes 12": 6 landed, its push rose by 4, and no line said so.
  A Loud on a thing already at its nerve prints nothing, though its push rises. Panic decides whether the pen holds.
- **Again.** `runs/run-hard-1001410.txt` lines 444 to 462;
  `fights/fight-moths-bet_i_can+last_to_leave-stunt_mat+pleaser+double-0-hard.txt` step 9 ("loses 1" for 4).
- **Cause.** `games/beast/mechanics/pen/fright.ts` `frighten` adds the part past the nerve to `pen.past` without an
  event. Only core `loseHp`'s part is narrated, and it is narrated as Bleeding (ask `T4-fright-say`, open).
- **Test.** A scare that runs past a thing's nerve is told with the whole Fright it landed, and says the push it adds.

**S4 (worst 2). What a card puts into the pen is not told.**
- **Shows.** "play Put Up Bars #6" narrates only its Loud: the bars went from 14 to 20 and no line says so. "play Lean
  on It #7" narrates "You gain 5 Block, to 5." and not its 2 bars. Hype Man, Megaphone, A Prize Nobody Asked For and A
  Week Goes By tell only their Loud, or nothing. Block is told every time.
- **Again.** `runs/run-hard-1001410.txt` steps 11 to 13 (lines 348 to 420);
  `fights/fight-boss-hype_man+turn_up+megaphone+unboxing+crowd_barrier+wait_for_it-1-hard.txt` steps 10 and 20.
- **Cause.** The pen's events (`pen/words.ts` `eventLine`) cover the press, the rattle, the chalk and Cut the Bars.
  None covers a card's bars, Hype, pot, days, Megaphone or Everybody Back In.
- **Test.** Each pen operation a card makes is told once, with the new total, as Block is ("You put up 6 bars, to 20.").

**S5 (worst 2). Riled is never explained.**
- **Shows.** Intents read "(counts its Riled 3 by then)", and the narration says "Office Chair has 3 Riled." and
  "Office Chair has no Riled.". No "Note: Riled" line ever shows: 0 against 1,113 lines that name Riled. Shaken has
  2,691 notes and Counted has 500.
- **Again.** `runs/run-hard-1001487.txt` lines 1917 to 1950, the burst and the screen after it.
- **Cause.** `packages/protocol/src/text.ts` `statusesNoted` (line 82) notes a status that is on the board. Riled ticks at
  its own side's end (`content/statuses.ts`), so the player's screen never has it on the board. beast's Words leave
  `notesOnIntent` off. The note text itself is in `content/statuses.ts`.
- **Test.** A screen whose intent counts Riled carries "Note: Riled: ...".

**S6 (worst 2). A thing's nerve is shown twice on one screen, counting opposite ways.**
- **Shows.** "Night Guard 1: nerve 0/14, Block 0, Shaken 1; loses its next move" in the Enemies list, and "Night Guard 1
  (Euclid): Fright 15 of nerve 14, 1 past it" in the pen. The first "nerve" is nerve left, which hides the 1 past it. The
  second is the line the Fright must reach. The Beast's own health is "Nerve 62/70" on the run line (ask
  `T4-hero-health`).
- **Again.** `runs/run-hard-1001410.txt` lines 452 and 461.
- **Cause.** beast's `Words.health` is "nerve" (`content/index.ts` line 167), which the Enemies list prints as health
  left (`protocol/src/text.ts` line 285). The pen's line uses the same word for the line.
- **Test.** On any screen, a thing's Enemies line and its pen line give its Fright and its nerve one way, and agree.

**S7 (worst 2). Typed controls get false reasons, and a door the screen hides is taken without a word.**
- **Shows.** (`parse.ts` on The Hall Monitor's first screen; `seq.ts` on The Barricade under the Ceiling.)

  | Typed | The answer | What is true |
  |---|---|---|
  | `play Surprise!`, `play Lean on It` (in hand) | "Surprise! is not a card in your hand" | it is, without its number |
  | `play Surprise! -> Night Guard 2` | the same | the same |
  | `play Surprise! #3` | "unknown command" | it needs a thing to aim at |
  | `play Lean on It #7 -> Night Guard 2` | "unknown command" | Lean on It is not aimed |
  | `shut the door` on an empty pen | taken, logged "endTurn:shut" | nothing to shut |
  | `shut the door` on a short pen under the Ceiling | taken, logged "endTurn:shut", played as a hold | the screen says "the door cannot be shut" |

- **Cause.** `packages/protocol/src/names.ts` line 231 matches a card only by "Name #uid". Lines 369 to 374 and 391 to
  393 pass a typed end of the turn to `step`, which the pen (`pen/index.ts` `endTurn`) accepts even where the menu leaves
  shut out. No line says the shut did not happen.
- **Test.** A card typed by its name alone is played when one copy is in hand, and is otherwise refused with its
  numbers. An aimed card with no target names the things it can aim at. A shut on an empty or short pen is refused, in
  the pen's words.

**S8 (worst 2). Scene lines print their key, and the Beast's line runs on after someone else's.**
- **Shows.**
  - `[scene/a1-shut-out] the Director: “... If you are not in one, I'm sorry.” Ruth! You came back.` reads as the
    Director saying "Ruth! You came back."
  - `[scene/a1-home] Nan: “... Never tell him to go first.” I told him to go first.` reads as Nan's.
  - `[scene/a1-call] No, no. After you. The Counting Man: “One. Two. Three.”` has no speaker for its first line.
  - A room's way in reads `the Beast: “...”`, while the Beast's scene lines have no name and no quotes. "the Beast:" and
    "the Director:" start lines in lower case; the narration says "The Beast:".
- **Again.** `runs/run-hard-1001410.txt` lines 3, 497 and 948.
- **Cause.** `games/beast/content/map.ts` `panelsOf` names every panel `scene/${key}` and puts two lines in one panel.
  The Beast's lines are narrated. `protocol/src/text.ts` line 490 prints `[panel]` and both lines on one line.
- **Test.** No printed line contains "scene/". Each line is on its own printed line. The Beast's scene lines are named as
  his room lines are, and a line that starts with a speaker's name starts with a capital.

**S9 (worst 2). Two counts are called "day".**
- **Shows.** The run line says "Act 1, day 1 (hard)", and in the same fight the narration says "Day four.", meaning the
  days chalked on the door. Later lines run "Day ninety-two." and "Day one hundred.".
- **Again.** `runs/run-hard-1001522.txt` line 568 (run line, line 529).
- **Cause.** `games/beast/mechanics/pen/words.ts` line 131, `Day ${numberWord(n)}.`.
- **Test.** No narration line about the door starts with "Day"; it says "4 days on the door."

**S10 (worst 2). "For now:" heads powers that last the fight, and one trophy's line does not name it.**
- **Shows.** "For now: each card you aim at a thing also frightens it by your Hype." Megaphone lasts the fight, and so
  does Everybody Back In's line. "For now: your last card is one louder, so as the turn ends every loose thing takes 1
  more Fright." comes from Indoor Voice, which it does not name. Crowd Pleaser's line names it: "At the start of next
  turn every loose thing takes 1 Fright from Crowd Pleaser." Relics show no words of their own (ask `T4-relic-words`),
  so these lines are the only place a player learns what a trophy does.
- **Again.** `fights/fight-boss-hype_man+turn_up+megaphone+unboxing+crowd_barrier+wait_for_it-1-hard.txt` line 742;
  `runs/run-hard-1001676-count-up.txt` line 1124.
- **Cause.** `games/beast/mechanics/pen/words.ts` `penNarrate`, the `down` list (lines 371 to 378).
- **Test.** Megaphone's and Everybody Back In's lines say they last the fight, and Indoor Voice's line names it.

**S11 (worst 2). The pen's own words are never said on any screen.**
- **Shows.** "Loud" is the whole text of two cards ("Hello, Everybody! #10: Loud 4.", "Lights Out #11: Loud 5.") and
  the price of nearly every other card. No screen says it frightens every loose thing. "Pot: 0. Hype: 0." stand on
  every fight screen, and no line says what either does. "Lost, a forfeit of 7." does not say that 7 comes off your
  nerve. Statuses get notes; the pen's terms get none.
- **Cause.** `games/beast/mechanics/pen/words.ts` and the dare's words (`mechanics/dare/index.ts`): no note for a term.
- **Test.** The first fight screen that shows Loud, the pot, Hype or a dare says once what each does, in a note as a
  status's note does.

**S12 (worst 2). The `turns` record carries none of the pen.**
- **Shows.** `session turns` prints "foes: Night Guard 14/14 -> Baton 8", "hand: Dead Air(- -) Surprise!(- -) ...", and
  "did: Put Up Bars · Lean on It · Duck · endTurn:shut". There are no bars, Fright, push, held things, days, pot, Hype
  or press forecast. The record is the run as game state for model players and reviewers, and beast's state is the pen.
- **Again.** `pnpm play:session turns --dir yard-trunk-lanes/beast/scratch/T5/r2/p0/looker-screen/h2-shut`.
- **Cause.** `packages/players/src/turns.ts` reads no module's lines. The players package is the harness's, so this is
  an ask the fixer files to `harness` (a turn block carries the defining module's lines, as the screen's `mechLines`).
- **Test.** A beast turn block names the pen's bars and push and who is held.

**S13 (worst 1). Smaller words on beast's own paths.**
- "Shut this fight: one cell, 2 caught." (`pen/words.ts` line 380). Say: "Caught this fight: 2, in one cell."
- "Shaken 1" on every Shaken thing (7,008 of 7,008): a count on a status that has none.
- "Note: Shaken: at half its nerve or more, it hits a quarter softer": the subject is its Fright
  (`content/statuses.ts`).
- "Dead Air #11: Can never be removed. [cannot play: Dead Air cannot be played]" (`Words.junkRefused`). Say: "You can't
  play it, and you can't get rid of it."
- The dare cards say "by the end of my next turn" in the first person. The screen's own Dare line says "next turn".
- "leave the hatch" (`Words.leaveShop`): the map and the heading say Shop, and no screen shows a hatch (WORDS rule 9).
- "Counted: it has counted this far, and every hit lands that much harder": say "every hit lands 3 harder".
- "cells 11, one at a hundred days" on the run line (`pen/index.ts` line 252).
- "You draw ..., Hello, Everybody!, Surprise!." reads as two cards called Hello and Everybody!.
- The pen numbers a lone thing ("The Counting Man 1 (Keter)", "The door shuts on one: The Counting Man 1.") where the
  Enemies list and the hits do not (`Words.foeNumbers` "twins"; `pen/words.ts` line 145).
- The flag line ends with no full stop: "...climbs the stairs ahead of you to the front gate".
- **Test.** Each card, status and pen line as printed contains none of these phrases.

**S14 (worst 1). Chassis lines that beast shows on every fight. These are shared with the first game's pinned text, so
they are an ask to the harness.**
- "Clear the room and the fight is won." and "The last of them are in: cage the 3 standing to win the fight." say the
  same thing on every ordinary fight, from turn 1, when nobody is coming (`protocol/src/text.ts` lines 193 and 196; core
  `observe.ts` `fightThroughView`).
- "intends Batter 3 (counts its Shaken 1 by then)" (`protocol/src/text.ts` line 170, rule 47). Say: "Batter 3 (a quarter
  softer: it will be Shaken)".
- A Hard fight's trophy choice, "Choose a relic:", has no leave, while Stores offers "leave it" and a card "skip the
  card". `bible/screens.json`'s Combat rewards mark says each is taken or left (core `run/rewards.ts`, line 364 gives
  leave to a prize relic only).
- "Hall Moth 3 takes 1 (not an attack)." for Crowd Pleaser's Fright, next to "loses 2 to Bleeding" for the pen's: a third
  word for Fright.

## Seen, and routed elsewhere

These are on the screen at this head and belong to open asks or later stages, so they are not open here.

- **Open asks, all still present:**
  - `T4-relic-words`: every trophy prints with no words, on the run line, at Stores, in the Hard fight's choice and at
    the shop.
  - `T4-fright-say`: "loses 5 to Bleeding."
  - `T4-hero-health`: "Nerve 70/70".
  - `T4-money-words`: "+0 gold" after every won fight; "Fight, 0 gold and a card"; "Read, make 1 cards better".
  - `T4-door-heads`: "End turn: shut the door" with no head count.
  - `T4-cage-words`: "“Baton 8” does nothing now: it will not live to act" at the hundred-day lock.
- **The run's content, for A3 and A4 (triage O2, O13):**
  - Nan says "Take one." and nothing is offered.
  - Every Unknown stop is a fight. The parity mark says an Unknown room has nobody to fight in it.
  - Rooms whose words name a thing they do not hold: The Coat Rack (an Office Chair hides there), The Gym ("something
    ... doing push-ups": a Rat Swarm and a Night Guard), Ten Thousand Years ("something very old": Drain Hands and a
    Hall Moth), and The Tenant (a moth).
- **"..., loose ahead: ... climbs the stairs ahead of you to the front gate".** It shows up to three times a run. The
  gate is Act 3's (`content/fights.ts` line 13), and the pack ends at Act 1's boss with "The run is won.", so the run
  never meets what it promises. It is true once Act 3 exists (A4).
- **The end screens** are one line ("The run is won.", "The run is lost.") against the parity's Day One and end card
  (T7, A4).
- **"Flags set:"** in `show --all` is the first game's word (`packages/players/src/screen.ts`).

## Lines this stage carries

- **LN70, LN74, LN75, LN79, LN81, LN85, LN86, LN88, LN90.** These are tuning rows, not my lens. On the screen, the boss
  acts from turn 1 ("intends Ready or Not 20") and his Counted shows and grows (3, 6, 9).
- **L11.** Not my lens: no fork turns on the screen.
- **P17.** Below.

## Done, and open

Done:
- I read the text screen in every state I reached: every fight of the pack and its boss; every card group and every
  trophy; the pen empty, holding, short, bursting, walked out of and locked at a hundred days; one dare open, three dares
  open, a dare won, and a dare lost with its forfeit; the hider before and after aim; the map, the card reward, Stores,
  the Hard fight's trophy, the shop, the Read and the Rest; the run won and the run lost; and the variant count-up.
- I read every line form in 4,861 walked screens and 15 single fights against `docs/yard/harness/WORDS.md`.
- I tried about 40 typed commands.
- I checked promise 11 on 994 turn ends.

Open, worst first. These belong to this lane and are for this round's fixer:
- S1
- S2 to S12 (S12 is an ask to the harness)
- S13, S14 (S14 is an ask to the harness)

Not looked at: the size grid. beast has no drawn screen until T7's client.
