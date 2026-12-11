# T5 r4 p0: looker-screen

Stage T5 (probes) of `beast`, round 4, a look-fix round. My lens is the screen at every size of the size grid, with
every control and every state shown. I changed no code. I looked at the gameplay lane (`yard-trunk-lanes/harness`,
branch `yard/beast/T5`) at `ba1375752`: round 3's fixes (checkpoint `5393051dc`) with the trunk merged over them. Its
tree was clean from start to end.

## What the screen is at T5

beast still has no drawn screen. `game.json` names no client, so the size grid (1024x768 to 2560x1440) cannot be walked
until T7 builds one. The screen a player meets is the text game (`pnpm play:session`). I read it in these states:

- **Whole runs.** The reference player (t2) played 31 runs on the same dev seeds as round 3, 4,668 steps in all: 13 on
  Hard (1001410, 1001473 to 1001550), 12 on Regular (1001557 to 1001634) and 6 on Hard under count-up (1001641 to
  1001676). Seed 1001515 did not end: see S21.
- **Single fights.** 18 fights chosen so that every card group and all ten trophies show at least once, 16 more under
  The One with the High Ceiling (the Barricade, Two Chairs, Two Guards and the Third Chair on seeds 20 to 23), and 6
  Hall Moths or Drain fights with Everybody Back In.
- **Typed play.** Two Hard sessions by hand (seeds 1001403 and 1001410) with good, malformed and refused commands,
  `show --all`, `turns`, `summary`, `story` and `forecast`. `seq.ts` for two dares lost, one under the Stunt Mat, for
  Everybody Back In's chain and for the Bullhorn. `lock.ts`, a days player, to the hundred-day lock on three seeds.

Each sim held one worker-lock slot. The tools and every transcript are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T5/r4/p0/looker-screen/`. Below, "again" names a file there.

## The gate

- **Forks.** The seven forks in `games/beast/bible/forks.json` are as round 3 left them. One stays open
  (`hundred-days`, as the variant count-up). My lens moves none. S21 is a reading of the burst fork's arm `stays`.
- **`bold.far-stronger`.** The last gate read it as untrusted at 1.3 (`run/verdicts/T5.json`, at `ba1375752`). This
  check is not my lens.

## Round 3's fixes on the screen

| r3 finding | At this head |
|---|---|
| S15 the scarecrow | Holds: "What is in the pen scares the rest: every loose thing takes 2 Fright." comes before the Fright lines, and the screen forecasts it. It fails only under the Ceiling (S22) |
| S7 a card typed by name | Holds: `play Duck` plays it. `play Surprise!` gets "you hold 2 of Surprise!: type one by its number, Surprise! #2 or Surprise! #1". `play Surprise! #2` gets its three targets. A target on Lean on It gets "takes no target" |
| S17 "the chain" | Holds: "once Indoor Voice's last card has frightened it" and "runs in at the press at Fright 8, once the others running in have frightened it, pushing 6" |
| S18 count-up's day-bars | Holds: "Door: 11 days chalked, which make 1 bar the rattle cannot take." A chalk below ten days still has a fault (S28) |
| S19 the Door past 100 | Holds: "Door: 184 days chalked: at the press it locks by itself on whatever is in the pen." The lock is told once |
| S20 the Stunt Mat's line | Holds: it shows on 5 screens of the dare fight and on no other screen |
| S13 own words | Riled is taken off whole. The dare cards say "next turn". Draw lists use semicolons. A shuffle mid-draw still gives one turn two forms (S27) |
| S14 the forfeit | Holds: "The forfeit lands." then "You take 7 (not an attack)." A won dare's gold is still told twice (S26) |
| First-timer N1, N2, N5, N6, N8 | Hold: the burst note, Indoor Voice's hush line, the pot and Hype at 0, "Office Chair is found, and its intent shows.", and "it bursts, so the door cannot be shut" |
| Trophies' words | Hold on every offer, in Stores, in the Shop and in `show --all` ("Mixed Bag, 60 gold: A cell of two kinds or more pays double.") |

Promise 11 holds. `press.py` read 1,007 turn ends. The "At the press:" line matched what the press did on every one.
The "Incoming:" line disagreed on 12, and each of those is the turn the run or fight went down (`press-check.txt`).
`next.py` is new. It checks the scarecrow and walk-out forecasts on 635 holds and finds 7 disagreements, all under the
Ceiling (S22, `next-check.txt`).

## Findings

Each finding is on a path of the gameplay lane, or on a chassis path that the fixer changes or files as an ask to the
harness (LN41). "Test" says what the regression test must hold. Nothing here is fixed.

**S21 (worst 3). A fight can go on for ever, and no control ends it.**
- **Shows.** On seed 1001515 (Hard), Cell Nine (Rat Swarm, Drain Hands, Hall Moth) bursts on every turn from turn 2.
  At turn 69 the walk was still in the fight when my 240 s cap stopped it, at step 549, with health 60/70. The
  screen reads "At the press: two run in; the push will be 19 against 0 bars: it bursts". The deck's 18 cards can put up
  at most 20 bars in a turn (Put Up Bars 6 and 6, Lean on It 2 and 2, A Week Goes By 2 and 2). The two Put Up Bars'
  Loud raises the push to 23. Fright never falls, so the fight cannot be won. The deck's Block (Take Cover 12, Duck 6,
  Lean on It and A Week Goes By, Wait For It) covers every Riled hit, so it is not lost either. No screen says the
  fight cannot be won, and no action ends it. A person can get out only by choosing to go down.
- **Again.** `node walk2.ts runs hard 1001515`. In `runs/run-hard-1001515.txt`, Cell Nine begins at line 3766. At
  [123] (line 4648), Put Up Bars #5 turns "11 against 12 bars: it holds" into "19 against 18 bars: it bursts". "Cell
  Nine, turn 69" is at line 27761.
- **Cause.** The burst fork is closed on `stays` (`bible/forks.json`). A burst keeps the Fright (`pen/press.ts`
  `burst`, RULES `burst`), and a fight closes only on a cage or on the Beast going down. With these two rules, a push
  past what the deck can raise in a turn is a loop with no exit. The move at [123] that started the loop is the
  reference player's search fault, which LN42 sends to the harness. A person can still reach the same board.
- **Test.** No fight runs without end. From the screen after [123] (just before line 4691), played by the reference player, the
  fight ends (won, lost or closed) within a bound the fixer names. If the fix is a line, the screen says the fight
  cannot be won and gives a control that ends it.

**S22 (worst 2). Under the Ceiling, two forecasts disagree with what happens next.**
- **Shows.**
  - **Walk-out missed.** The press line leaves out the walk-out when the held things' own moves take bars down. On
    the Barricade, seed 21: "three run in; the push will be 24 against 16 bars: it is short, so the door cannot be
    shut, what is in it keeps its move, and it rattles twice as hard." Then each Night Guard's Cut the Bars takes 2 bars
    and the rattle takes 10, and "The last bar is gone, and Night Guard 1, Night Guard 2 and Night Guard 3 walk out."
    This happened on all 5 such holds: the Barricade on seeds 20 to 23, and on seed 10 from round 3's fight set.
  - **Scarecrow promised.** The scarecrow line "At the start of next turn, if the door is held, every loose thing
    takes 2 Fright from what is in the pen." stands beside "its rattle takes the last bar, so everything in it walks
    out as the things' turn ends". Nothing is left in the pen, and no Fright lands (2 of 2).
  - **Wording.** With 0 bars the press line still says "its rattle takes the last bar". The trophy says what is in a
    short pen "walks out at its nerve". The guards walk out at "Fright 19 of nerve 14, 5 past it", with their Fright
    kept.
- **Again.** `ceil/fight-barricade-starter-ceiling-21-hard.txt` [11] (line 383).
  `fights/fight-barricade-lights_out+lights_out-ceiling+indoor-10-hard.txt` [6] (line 216) for the scarecrow, and [11]
  (line 440) for the walk-out. `ceil/fight-third_chair-starter-ceiling-23-hard.txt` [5] (line 160). Run
  `python3 next.py ceil/*.txt fights/*.txt` to see them all.
- **Cause.** `games/beast/mechanics/pen/words.ts` `penView`. `walksOut` compares the bars before the things' turn with
  the rattle alone, and never counts a held thing's move that takes bars down. `scareNext` does not look at
  `walksOut`. The trophy's words are in `content/relics.ts` (`ceiling`).
- **Test.** On the Barricade board before [11] (seed 21), the press line says everything walks out. On any screen
  whose press line says everything walks out, no scarecrow line shows. The Ceiling's words say that a thing walks out
  with its Fright kept.

**S23 (worst 2). When the door will lock at the press, the menu still offers "hold the door", and the hold locks it.**
- **Shows.** The press line reads "one runs in; the push will be 12 against 23 bars: the door locks by itself", and
  the menu offers both "End turn: hold the door" and "End turn: shut the door". `[28] End turn: hold the door` is
  told as "The door locks by itself on Office Chair 1 and Office Chair 2." This was so on 14 screens across two
  seeds. The Hall Monitor's forced shut offers the shut alone, because "holding it is no choice" (LN24).
- **Again.** `seq-lock-0.txt` [28] (line 1285). `seq-lock-1.txt` [24] (line 1101). Command:
  `node lock.ts chairs week,week,week,jump_cut,jump_cut,tally,tally,take_cover - 0 200`.
- **Cause.** `games/beast/mechanics/pen/index.ts` `endTurn.menu` checks `forcedShut` and `unshut`, but never the lock.
- **Test.** On a screen whose press line says the door locks by itself, the menu offers one end-turn control, and it
  is not named "hold the door".

**S24 (worst 1). Riled's note says the pen burst before it has burst.**
- **Shows.** "Note: Riled: the pen burst and let it out, and it hits half again as hard this turn" shows on 541
  screens. On each one the burst is only forecast. Riled is taken off at every turn's start, so the note shows only
  through an intent's "counts its Riled 3 by then". On the hand session's turn 1, the pen reads "4 bars; nothing in
  it", and the note says the pen burst.
- **Again.** `h1-002.txt`.
- **Cause.** `games/beast/content/statuses.ts`, the note on `RILED`.
- **Test.** The note says what a burst at the press does, for example "a burst at the press lets it out riled: it
  hits half again as hard that turn".

**S25 (worst 1). A trophy changes a number, and no line names it.**
- **Shows.**
  - The Biscuit Tin: "A Prize Nobody Asked For: Put 5 in the pot." is told as "You put 10 in the pot, to 10." This
    happened in 3 fights.
  - The Bullhorn: "Turn It Up: Gain 3 Hype." is told as "You gain 6 Hype, to 6."
  - The Old Padlock: after "The door shuts on two", the next screen reads "Pen: 16 bars; nothing in it." No line says
    the Padlock kept the bars up.
  - The Tally Stick: its days are told in the rattle's line, "The door has 6 days on it."
  - Indoor Voice and Crowd Pleaser are named when they act.
- **Again.** `fights/fight-laundry-prize+prize+turn_up+hype_man-biscuit+bullhorn-14-hard.txt` [1] (line 43).
  `seq-bullhorn.txt` [1]. `fights/fight-boss-starter-ceiling+padlock+tally_stick-11-hard.txt` [12] (line 443).
- **Cause.** `games/beast/mechanics/pen/index.ts`. The pen reads these four trophies by id and emits no event that
  names them.
- **Test.** Each trophy that changes a number says so, by its name, in the line where the number changes.

**S26 (worst 1). A won dare's gold is told twice.**
- **Shows.** "Dare won: 10 gold." is followed by "+10 gold, 10 in all.", and then "Dare won: 20 gold." by "+20 gold, 30
  in all." Round 3 made a lost dare's forfeit one line (S14). A won dare is the same class.
- **Again.** `fights/fight-moths-bet_i_can+last_to_leave-stunt_mat+pleaser+double-0-hard.txt` [9] (line 356).
- **Cause.** `games/beast/mechanics/dare/index.ts` `TELLS.won`.
- **Test.** The gold of a won dare is told once.

**S27 (worst 1). A shuffle in the middle of a draw gives one turn's draw two forms.**
- **Shows.** "You draw Lean on It; A Week Goes By; Lean on It; Surprise!; Put Up Bars; Hello, Everybody!." is
  followed by "The discard pile is shuffled into a new draw pile of 10." and then "You draw Duck, Surprise!." The
  first line uses semicolons and the second uses commas.
- **Again.** `fights/fight-boss-week+week+jump_cut+day_hundred++tally+tally-2-hard.txt` line 682.
- **Cause.** `packages/protocol/src/narrate.ts` `flushDraws` picks the separator for each line. This is a chassis
  line, so the fix is an ask to `harness` unless the first game's text is left unchanged.
- **Test.** All of one turn's draw lines use the same separator.

**S28 (worst 1). Under count-up, a chalk below ten days says the door holds 0 bars.**
- **Shows.** "You chalk 2 days on the door, to 3: the door holds 0 bars the rattle cannot take, one for every 10 days."
  This form is 7 of the 15 count-up chalk lines.
- **Again.** `runs/run-hard-1001648-count-up.txt` lines 2443 and 3095.
- **Cause.** `games/beast/mechanics/pen/words.ts` `penSayIn`, the clause round 3 added for S18.
- **Test.** A chalk that leaves no such bar does not say "0 bars".

**S29 (worst 1). "end turn" typed alone is an unknown command.**
- **Shows.** The menu's only end is "End turn: hold the door". Typing `end turn` or `end` gets "unknown command "end
  turn": type an action's number, its name, or its key".
- **Again.** `h1-003.txt`. Command: `pnpm play:session act --dir h1 "end turn"`.
- **Cause.** `games/beast/mechanics/pen/index.ts` `endTurn.read` strips "end turn:" and then reads only "hold" or
  "shut".
- **Test.** `end turn` plays the end when the menu offers one. When the menu offers two, it is refused with both
  named.

## Seen, and routed elsewhere

These lines are on the screen at this head. Each one belongs to an open ask or to a later stage. None is new.

- **Asks to `harness`.**
  - `T5-wayin-case`: "the Beast: “...”".
  - `T5-clear-line`: "Clear the room" beside "The last of them are in".
  - `T5-status-count`: "Shaken 1" and "has 3 Riled".
  - `T5-trophy-leave`: "Choose a relic:" with no leave.
  - `T5-foe-names`:
    - "Hall Moth is shut in." twice.
    - The boss's "Hall Moth 2" and "Hall Moth 3" with no Hall Moth 1.
    - "play Surprise! #3 -> Night Guard 2" told as "Night Guard loses 5".
  - `T5-hit-forms`.
  - `T5-close-speaker`.
  - `T5-card-now`.
  - `T5-offer-gloss`.
  - `T4-fright-say`: every Fright is told as "loses N to Bleeding". Megaphone's share comes first with no source.
  - `T4-money-words`: "+0 gold, 9 in all." and "Fight, 0 gold and a card".
  - `T4-cage-words`: "“Ram 6” does nothing now: it will not live to act".
  - `T5-unknown-passed`.
  - `T3-map-rules`: Rest heals with no choice, and Read is its own kind.
- **`T4-relic-words`.** The screen answers it now: round 3 built core `RelicDef.says`. The ask is still `open` in
  `run/asks.jsonl`.
- **A later stage's content (A4).**
  - `T5-nan-take`: "Take one." with nothing offered.
  - `T5-walked-hard`: "climbs the stairs ahead of you to the front gate". The run line also has no count of the Hard
    rooms loose ahead, which `bible/screens.json` puts in the top bar.
  - `T5-gus-early`.
  - `T5-room-story`.
  - `T5-barricade-close`.
- **The end screens** are one line, "The run is won." or "The run is lost." (T7, A4). `show --all` still says "Flags
  set: none". `story` says "No story yet.". `forecast` says "beast has no forecast". The "At the press:" line does that
  work.
- **The map key.** `bible/screens.json`'s map key (Fight, Hard fight, Unknown, Stores, Rest, Shop, Boss) leaves out
  the Guard post and Read, which the map draws. The plan says why, in synthesis 10.6 and under `T3-map-rules`. T7 must
  draw those two kinds.

## Lines this stage carries

- **LN70, LN75, LN79, LN81, LN85, LN86, LN88, LN90.** These are tuning rows, not my lens.
  - S21's loop begins with the reference player making a play worse than no card (LN90). Its search cause is LN42's
    ask to the harness.
  - Under the Ceiling, the Barricade was lost on all five seeds.
- **LN74.** On the screen the boss acts from turn 1 ("intends Ready or Not: 14 damage and gains 2 Counted"), and his
  Counted grows every turn.
- **L11.** Not my lens: no fork turns on the screen. S21 is a reading of the burst arm `stays`.
- **P17.** Below.

## Late notes

I read LN6 to LN42 (37 rows) at the start, at each append to my notes and before finishing. LN42 was already in the
file at my first read. No row was added while I worked.

## Done, and open

Done:
- I read the text screen in each state I reached:
  - every fight of the pack, and the boss;
  - every card group and all ten trophies;
  - the pen empty, holding, bursting, short and walked out of under the Ceiling, and locked past a hundred days;
  - Everybody Back In's chain;
  - a hider found;
  - dares won, lost, and taken by the Stunt Mat;
  - count-up;
  - the map, the card reward, Stores, a Hard fight's trophy, the shop with its trophies, the Read and the Rest;
  - runs won and lost, and a fight with no end.
- I checked each of round 3's fixes on the screen.
- I typed refused and malformed commands.
- I checked promise 11 on 1,007 turn ends, and the scarecrow and walk-out forecasts on 635 holds.

Open, worst first. All of them are for this round's fixer:
- S21
- S22
- S23
- S24, S25, S26, S28, S29
- S27 (an ask to `harness` if the first game's text would change)

Not looked at: the size grid. beast has no drawn screen until T7's client.
