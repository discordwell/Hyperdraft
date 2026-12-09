# T5 r3 p0: looker-screen

Stage T5 (probes) of `delve`, round 3. My lens is the screen at every size of the size grid, with every control and
every state shown. I changed no code. I looked at the gameplay lane at `a56a87e94` (the T5 r2 checkpoint), and its tree
was clean from start to end.

## What the screen is at T5

delve still has no drawn screen. `game.json` names no client, and `node loops/facts.ts --game delve` stops with
"delve has no client: yard/games/delve/game.json names none, and the facts step needs one". So the size grid
(`SIZE_GRID` in `harness/targets.ts`: 1024x768, 1280x720, 1440x900, 1920x1080, 2560x1440) cannot be walked. T7 builds
the client.

The screen a player meets at T5 is the text game (`pnpm play:session`). I read it in every state I reached:

- **By hand.** Wolves at the Fold with the bare starter, on Hard dev seed 1000283 and Regular dev seed 1000290. I typed
  five orders of one opening hand, each on a fresh session, and 33 rows against the controls. I saw each refusal I
  report again on a fresh state.
- **Whole runs.** The reference player (t2) played 41 runs on dev seeds: 21 on Hard (1000297, and 1000423 to 1000556)
  and 20 on Regular (1000563 to 1000696). Each screen came from the session's own `sessionScreen`, and each step's lines
  from `narrate`. 39 runs were lost in Act 2, 1 in Act 3, and the first walk on 1000297 was lost in Act 2 (O2, A2's).
- **The stuck fight.** Round 2's S1 run on Regular 1000199, with the four spikes and eight other kinds added, played
  to 600 steps.
- **Single fights.** Each fight from 14 to 20 (Maren, the Hall and Stowe) was played alone from
  `players/record.ts` `fightStart` with the edge, lamplight, mason and lode decks on dev seed 1000703.

That came to 3,177 screens. Every run held one worker-lock slot. The tools are in this session's scratchpad
(`t5r3-looker-screen/walk/`: `walk.ts`, `fights.ts`, `s1repro.ts`).

## The gate, part by part

The gate is "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** `games/delve/bible/forks.json` holds nine forks at this head.
  Each has a `measure`, a `direction` and a `settled` state.
- **At most two forks stay open.** One fork is open: `spike-bill`, as the variant `ring-and-a-half`. The other eight
  are closed. My lens changes none of them. The first minute below bears on `fell-turn` and its slice: what the
  player can see of the order before Work.

## The first minute (LN32 (4)): can the order be seen before it is paid for?

**In part.** A careful reader can work out "the wall before the hits" from the screen. They cannot see what the Cairn
is worth or what the row will do in total. After a careless row, the lines do not say that the snaps were what it cost.

This is Regular dev seed 1000290, Wolves at the Fold, turn 1. The hand is the Drystone Wall, the Cairn, Drive Home,
Pick #2, the Mattock and Pick #1. Each row below was typed on a fresh session. The screen before Work was the same
every time.

| Row typed | Wren after the turn | The lines that show the cost |
|---|---|---|
| Cairn 1, Wall 2, Pick #1 3, Drive Home 4 | 70/70 | "Starving Wolf 1 takes 8." "takes 32." "is defeated." The wall took the back wolf's 8. |
| Pick #1 1, Cairn 2, Wall 3, Drive Home 4 | 64/70 | "You take 6." once |
| Pick #1 1, Pick #2 2, Drive Home 3, Wall 4 | 58/70 | "You take 6." twice |
| Drive Home 1, Pick #1 2, Wall 3, Cairn 4 | 52/70 | "You take 6." twice. The front wolf lives at 6, and the Cairn covers the face. |
| Mattock 1-2, Pick #1 3, Drive Home 4 | 50/70 | "You take 6." twice, and "Starving Wolf: you take 8." |

The order is worth 20 health on one hand.

**On the screen before Work:**
- Each wolf "snaps back 6 at each hit while no wall stands" (the foes line).
- The wall "When it first fires ... stands as a wall".
- The Cairn gives "every card to the right" a tier.
- Drive Home hits "for each card fired before it".

**Not on the screen before Work:**
- What a tier adds. A slate Pick goes from 5 to 8, and Drive Home's step goes from 5 to 8. No line of the fight screen
  gives a tier's number. Only the forge's offers between fights show a raised card.
- The row's total. There is no forecast (S3).
- That a wall laid this Work to the left of the hits counts as standing. That sentence ("A wall laid to the left of
  the hits stands before they land") is in rule `course.snaps`, and the screen does not print it.
- That a night thing in the dark loses its next move when the Lampstone falls on it (S18).

**After Work:**
- "You take 6." names neither the wolf nor the snap (S16).
- "A card stands on the course." names no card, and the hits name no card (S17).

## Findings

Every cause is on a gameplay-lane path. "Again" says how to see the defect again. "Test" says what the regression test
must hold. S1 to S15 are round 2's numbers. S16 onward are new.

**S1 (worst 4). Still present: a full course leaves no play. Rime adds a second way in, on the Fell with the bare
starter.**
- **Shows, as in round 2.** Regular 1000199 with the spikes added is still capped in Act 2's Salt-Eels. Raise the
  Fold, Temper, the Lampstone, Light the Room and Struck Lode fill the five blocks. The only action is
  `1. Work an empty course`. At step 600 it is turn 564, the eels have 11,225 health and the noise is at 749. Set a
  Prop and Topple are in the hand, but each needs a free block to be laid, so neither can open the course. Round 2's
  other seed, 1000185, now loses in Act 1, because the starter changed.
- **Shows, new.** Hard, the Ice Cave (Act 1's elite), with the bare starter. The Cairn and a drystone wall hold blocks
  1 and 2. The Ice-Cave Thing's Breath of Rime rimes "the 2 rightmost free blocks", and it re-rimes blocks 3 and 4
  while they are under rime. The only action is then `1. Work an empty course`, on 1 to 3 turns of the fight. This
  happened in 5 of 20 Hard runs:
  - 1000423, turns 3, 4 and 5
  - 1000479, turns 2, 4 and 5
  - 1000493, turns 3 and 4
  - 1000507, one turn
  - 1000535, one turn

  The fight does end, when the rime lapses. On those turns every hand card reads "[cannot play: a card is laid on the
  course and fires when you Work (rule course.width)]". No line says that no block is free, or why. The intent
  promises to rime "free" blocks when none is free.
- **Cause.** A built thing keeps its block for the fight, and a wall mends. The rime takes the rightmost `n` blocks
  that are otherwise free, through the next turn (`mechanics/course/index.ts` `rime`, `work.ts` `freeBlocks`). Nothing
  frees a block except a card that itself needs a free block.
- **Again.** Run `walk.ts out hard 1000423` and read the screens after log lines 17 to 19. For the spikes, call
  `playMeasuredRun(game, 1000199, makeBot(game, {bot: "t2"}), emptyStats(), {...RUN_DEFAULTS, cap: 20000, cards: [temper, fold, lode, lightroom, sledge, hone, prop, pail, topple, dazzle, muffle, burst]})`,
  each card with its `delve_` prefix. It returns capped.
- **Test.** LN32 (2)'s test, "a full course always leaves a way to end the fight or to clear a block", must also hold
  for a course filled by built things and rime together. When no block is free, the screen says so and names what
  holds each block. The Work's name does not say "empty" while things stand and fire.

**S3 (worst 3). Still present: no forecast. The forecast source records fires only, not what they do.**
- **Shows.** A row is typed and fires in one step. Nothing shows what it will do before Work (the table above).
- **Cause.** `mechanics/course/forecast.ts` records each fire: its block, card, tier, and which fire it is. It does not
  record:
  - what the fire hits, and for how much;
  - the snaps a hit draws while no wall stands;
  - a night thing's shy;
  - a kill that ends the row.

  If the text game prints it as it stands, the player sees the Cairn's tiers. The player does not see the snaps,
  which are the cost the first fight's order decides.
- **Test.** For the rows above, the printed forecast shows each hit's number at its tier and each snap of 6 with its
  wolf. The second row shows one snap and the first row shows none. What is printed is what the Work then does.

**S16 (worst 3). A snap is narrated as "You take 6.", with no foe and no cause.**
- **Shows.** In every row above that strikes a wolf with no wall standing. The foes' own hits are narrated with the
  foe's name ("Starving Wolf: you take 8: ..."). The snap is not.
- **Cause.** `mechanics/course/port.ts` `snap` deals the hit inside the Work's block. `narrate.ts` names the actor only
  inside an `enemyAct` block (`flatten`), so the hit line has no `by`.
- **Again.** Type `Work: Pick+ #1 on 1, Drystone Wall+ #9 on 2, Lampstone+ #10 on 3, Swing Through+ #5 on 4` on Hard
  1000283, turn 1.
- **Test.** A snap's line names its foe and says it is a snap.

**S17 (worst 3). A Work's lines name no card and no block (LN32 (4)).**
- **Shows.** These lines name no card, foe or block:
  - "A card stands on the course." (1,099 times in the walk)
  - "A wall took N." (876 times)
  - "A wall mends N."
  - "A spike rings."
  - "A wall breaks and goes to the discard pile; its block is free."
  - "A night thing shies from the light and loses its next move."
  - "A foe turns to stone and loses its next move."

  A card's hit reads "Starving Wolf 1 takes 32." and does not say that Drive Home on block 4 dealt it.
- **Cause.** Core's `MechEvent` (`packages/core/src/mechanic.ts:27`) is `{ by, ev, n }`. It has no card, block or
  foe, so `words.ts` `tell` has nothing to name. The `hit` line in `narrate.ts` does not read the hit's source card.
- **Test.** Each Work line that comes from a card or a built thing names it and its block. A shy or a stoning names its
  foe.

**S18 (worst 2). "Night thing" is never explained, and the Lampstone's words leave out the shy.**
- **Shows.** The foes line marks "night thing" on every Fell and Salt foe. No line says what that means. The
  Lampstone's text is "Stands. Every foe is lit. On the Fell it keeps its block only for the Work it is laid, then
  stands beside the course." Rule `light.fell-shy` (a night thing in the dark loses its next move when a set-down
  light first falls on it) is not on the screen until it has happened. When it happens, the line does not say which
  foe shied.
- **Test.** On the Fell, the Lampstone's text or the dark line says that a night thing in the dark shies. The shy's
  line names the foe.

**S19 (worst 2). Drive Home's words undercount what it does.**
- **Shows.** The card reads "Hit 5, and 5 more for each card fired before it this Work". `work.ts` counts each fire:
  a card fired twice counts twice, and so does a thing that stands to its left (promise 25,
  `test/first-minute.test.ts` "four fires before it"). A reader counts cards.
- **Cause.** `mechanics/course/words.ts:31` (`follow`).
- **Test.** The card's words say "each fire". After Swing Through and a Pick, its words and its hit agree.

**S20 (worst 2). Two snaps on one wolf.**
- **Shows.** Hard 1000283, turn 2: "Starving Wolf 1: ... intends Snap 4x2". The foes line on the same screen reads
  "snaps back 6 at each hit while no wall stands". The Coiled Shell-Beast's "Snap 17" is a third.
- **Cause.** `content/foes.ts:68` names the wolf's move "Snap". Promise 24 named the mechanic "snaps".
- **Test.** No foe's move is named for a course word on the same screen.

**S5 (worst 2). Still present: Guard is "Block" (LN32 (3)), and "Incoming" counts walls under that word.**
- **Shows.** Regular 1000290, turn 2: "You: Block 0" and "Incoming: 8, 0 after Block". The 8 goes to the wall, not to
  Guard. Renaming Block to Guard alone would still be wrong on this line.
- **Test.** The Incoming line names Guard and walls apart, or as one phrase that says both.

**S9 (worst 2). Still present: "The last of them are in" while an arrival is told.**
- **Shows.** It appeared on 81 of the walk's 2,339 screens, beside "Something stirs past the light: Starving Wolf
  ... in a turn or two after its tell".
- **Note.** Round 2 left it unrouted ("O8 ... not reopened"), and no late note routes it.

**S10 (worst 2). Still present: every layable card is marked "cannot play".**
- **Shows.** The mark appears on every card on every fight screen. In `--brief` it is worse: the card's text, and its
  width with it, is dropped once shown, and the "[cannot play ...]" stays. LN31's checklist asks that a card's width be
  seen on its face. On S1's full course, the same words hide the real reason.

**S11 (worst 2). Still present: the pieces of the morning print as flag ids (LN32 (3)).**
- **Shows.** "Flag set: *delve_warmth*: The kit holds warmth: ...", and the same for song, colour and dew. These come
  from fights 16 to 19.

**Rubble (worst 2). Still present (LN32 (3)).**
- **Shows.** The Hard opening hand on 1000283 shows "Rubble #11: Can never be removed. [cannot play: Junk cannot be
  played (rule 9)]". This is the first game's word. Nothing says what Rubble does to a hand of six.

**S15 (worst 1). Still present: a card not in the hand reads "unknown command" (LN32 (3)). "On 0" also reads
"unknown command".**
- **Shows.** The Lampstone beside the course, or `#9` not in the hand, gives "unknown command ... type an action's
  number, its name, or its key". So does `Work: Pick+ #1 on 0`. These are answered with reasons:
  - past the end ("from block 5 it runs past the course's 4 blocks")
  - a taken block
  - a card laid twice
  - overlapping widths

  Rows typed out of order are sorted and taken. Lowercase is read, and "+" marks are ignored.

**S21 (worst 1). The Noon Hall says "in the dark" under its glare.**
- **Shows.** 105 Hall screens read "Foes, front first: Aldous Stowe (front, in the dark)". The Hall's line is
  "Dark: the glare hides every intent". Its foes stand in white noon.
- **Cause.** `words.ts` `foeLine` prints "in the dark" for every unlit foe in every place.

**S22 (worst 1). "The choice stays open" at a boss's reward, and then the next act's first fight.**
- **Shows.** Hard 1000444, after the Great Tor, has the forge under "Between fights (the choice stays open)". "skip the
  card" then goes straight to "ACT TWO: THE SALT" and into Salt-Eels. No board comes between. The ore is kept, but the
  forge is not open again until a fight is won.

**S23 (worst 1). The forge is invisible below its price.**
- **Shows.** Hard 1000297, after fight 1, shows "ore: 2 bluesilver". The reward has no forge line, and no line says
  what ore buys or that a raise costs 3.

**S6, S14 (worst 1). Still present: the first game's furniture.**
- **Shows.**
  - "Scene: The Fell; does nothing" beside the dark line.
  - "Window: empty" on 1,432 screens.
  - "Exhausted: N" counts standing things.
  - "Clear the room".
  - The noise meter ("...", "o..", "oo.") has no count or legend.
  - Bosses are numbered: "Aldous Stowe 1", "The Great Tor 1".
  - The end screens are one line: "The run is won." and "The run is lost."

## What holds

These round 2 findings are fixed, read again at this head:
- **S2.** Every Hall screen with the glare reads "Incoming: unknown, enemy intents are hidden".
- **S7.** Each note names its status.
- **S8.** A rimed face reads "the face is under rime this turn: no card can be laid on it" on all 16 such screens.
- **S12.** The foes line marks the front, lit or in the dark, night thing, and snap.
- **S13.** Lead texts name their foes.
- **S15b.** A taken block names the card that holds it.

LN31's checklist, read on the text screen:
- A card's width is on its face, outside `--brief`.
- A hit's flags are on the intent ("reaches past your walls", "batters your walls twice as hard", "rimes the 2
  rightmost free blocks ...").
- Several cards are typed as one row.
- Most refused rows say why. S15 lists the ones that do not.

## Seen outside my lens

These are for the fixer's "before" (LN32 (1)):
- 6 of 40 first fights were won on turn 1 (1 Hard, 5 Regular), and 31 fights in all.
- On Regular 1000290, the asked order wins fight 1 by turn 2 at 70 of 70.
- Every walked run was lost in Act 2, except one lost in Act 3 (O2, A2's).

## Done, and open

Done:
- I read the text screen in every state I reached:
  - fights in all three places, lit and dark, under rime, with walls, spikes, told arrivals and foes just in;
  - the elite and every boss;
  - the reward and the board with the forge, a forced day, and both act seams;
  - the end screens, won and lost.
- I tried 33 typed rows against the controls.
- I answered LN32 (4)'s question with five orders of one hand.
- S1 has a second way in, on the Fell with the bare starter. S16 to S23 are new.

Open:
- The size grid is not looked at. There is no drawn delve screen until T7's client.
- These are for this round's fixer:
  - S1 (with the rime case), S3, S16, S17
  - S18, S19, S20, S5, S9, S10, S11, Rubble
  - S15, S21, S22, S23, S6, S14
