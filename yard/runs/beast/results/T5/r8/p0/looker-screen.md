# T5 r8 p0: looker-screen

Stage T5 (probes) of `beast`, round 8, a look-fix round. My lens is the screen at every size of the size grid, with every
control and every state shown. I changed no code and filed no ask. I read the gameplay lane (`yard-trunk-lanes/harness`,
branch `yard/beast/T5`) at `bd7a3607b`: round 7's fixes (`702d15283`) with the trunk merged over them. Its tree was
clean from start to end.

## What the screen is at T5

beast still has no drawn screen. `game.json` names no client, and the graphics lane's `client/` folder holds only
`node_modules`. The shell draws a game only through its client, so the size grid cannot be walked (LN193, LN200, LN367).
The screen a player meets is the text game (`pnpm play:session`). I read it in these states:

- **Whole runs.** 64 runs, 8,060 steps, on dev seeds 1003503 to 1003860: the reference player (t2) on 20 Hard and 12
  Regular runs, and the first-time player on 20 Hard and 12 Regular runs. 24 were won.
- **Single fights.** 28 fights (`fights.sh`), so that every card group, all 15 trophies and every fight kind show at least
  once.
- **Scripted fights.** 11 fights driven by named plays (`seq/`): the bars cards, the crowd's cards, the Show's cards with
  Confetti Cannon, dares lost, met and owed, the big noise under The Bullhorn, the prize cards, the scare cards, a hider
  caged by noise alone, and Slam the Door with an open dare.
- **Typed play.** One Hard session by hand (seed 1002003), one fight, with good, malformed and refused commands,
  `show --all`, `story`, `turns` and `summary`.

Every sim held one worker-lock slot. The tools and transcripts are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T5/r8/p0/looker-screen/`. Below, a path names a file there.

## What holds

Round 7's screen findings, read again on the screen:

- **S1, the bare end.** A typed `End turn` on a short cage is refused: "the turn can end two ways now: type ...", with
  both controls named (`h1-005-typed.txt`).
- **S2, Hype.** A deck with no reader is told "No card in your deck reads Hype yet." and no total. The Tin's 3 is told
  as the first turn starts, by name. A deck with a reader shows "Hype: 3." from the first screen.
- **S3, trophies named.** The Bullhorn, Indoor Voice, Confetti Cannon, Crowd Pleaser, Ring Light, Party Popper and The
  Biscuit Tin each name themselves where they change a number. Mixed Bag does not (S4 below).
- **S4, the hold.** "You hold the door." comes first, then "You lose 18 health.", once.
- **S5, names.** On 7,217 fight screens the cage lines and the Enemies list name every thing the same way, and the
  narration agrees with them (`names.py`, `narnames.py`).
- **S6, dares.** Each open dare says what this turn's end does to it, in most states. One state is wrong (S1 below).
- **S7, trophies.** All 31 Hard-fight trophy offers have "leave them".
- **S8, the caged hider.** "Hiding: its intent stays hidden while it is in the cage, where no card can aim at it."
  (`seq/hider.txt`).
- **S9, idle cards.** Check the Locks, Rattle the Bars, Behind the Bars, Head Count, Mixed Company, Squeeze In, Reaction
  Shot and Cool Down each say why they did nothing (`seq/bars.txt`, `seq/crowd.txt`, `seq/show.txt`).
- **F1, the cell's bars.** "the cell takes every bar" matched the turn's end on all 620 shut doors (`cellbars.py`).
- **Promise 10, the door.** On 1,448 turn ends the "End of turn:" line matched what the turn's end did: 601 empty
  cages, 620 doors shut, 221 holds at the price named, and 6 forced bursts letting out the number named (`press.py`).
- **Every fight ended.** No run or fight of mine failed to end (LN154, B5.29-fights-end). The longest was a boss fight of
  11 turns.

## Findings

This round's numbering. Each finding is on a path of the gameplay lane, or on a chassis path. For a chassis path the
fixer files an ask to the harness and names it in the item (LN41). "Test" says what the regression test must hold.
Nothing here is fixed.

**S1 (worst 2). A dare's line names only the burst when the hold loses the dare too.**
- **Shows.** The cage is 7 short, and the controls offer a burst or a hold for 14. A held door would shut on one, and the
  dare asks for two or more. The dare's line reads "The cage bursts at this turn's end, and loses it." A reader takes
  the hold as the way to keep the dare. In run 1003853 the first-time player held at 16 health, the dare was lost, and
  its 7 landed at the next turn's start and ended the run. A burst would have left him at 1.
- **Again.** `runs/run-first-regular-1003853.txt`, line 1955 (screen 64), then [65]. `seq/dare.txt`, line 132: both
  dares say only the burst loses them, with a hold for 10 on the menu.
- **Cause.** `games/beast/mechanics/dare/index.ts` `dareEnd`: with a hold offered and too few heads, it returns `burst`,
  and `END_SAID.burst` names the burst alone.
- **Test.** On a screen whose controls offer a hold that shuts on fewer heads than a dare asks, that dare's line says the
  door at this turn's end loses it, held or burst.

**S2 (worst 2). The text game still opens on the first fight.**
- **Shows.** `session new` prints the run line and the first fight. The intro and the call never play. A new player
  then reads "That was the Porter at your door" (Nan, row 1) and "Ruth! You came back." (31 runs) cold.
- **Again.** `h1-000.txt`.
- **Cause.** The harness answered `T5-text-intro`: the text game and a seat's session print the pack's `Content.intro`,
  and "a game whose intro lives only in client/intro.ts moves it into its pack". beast's pack states no `intro`
  (`games/beast/content/index.ts`). The words are in `bible/story.ts`, `a1-intro` and `a1-call`.
- **Test.** `game.content.intro` holds the intro's and the call's lines, and `session new` prints them before the first
  screen.

**S3 (worst 1). A dare lost in the middle of a turn says it lands next turn, though the turn's end clears the room.**
- **Shows.** Slam the Door shuts on one, and the dare for two or more is lost. The same screen reads "End of turn: the
  door shuts on two" (the last two) and "Dare lost: a forfeit of 7 health lands at the start of next turn." The turn's
  end then says "Dare lost as the room clears: a forfeit of 7 health is owed at the next fight." The Slam step's own
  narration says nothing of the dare.
- **Again.** `seq/met4.txt`, screen 8 (line 264), then [9].
- **Cause.** `dare/index.ts` `dareNarrate` writes the `lost` line with a fixed landing time and does not read the turn's
  end.
- **Test.** A dare lost while the turn's end will clear the room says it is owed at the next fight.

**S4 (worst 1). Mixed Bag doubles a cell's pay, and the pay line's reason does not add up.**
- **Shows.** "Your cells pay 9 prize money: each pays the square of its head count." for cells of one and two (1 + 4 =
  5). Mixed Bag doubles a cell of two classes, and no line names it. Over 477 pays, the line added up in 468. All 9 that
  did not were in runs holding Mixed Bag. This is round 7's S3 class.
- **Again.** `runs/run-first-regular-1003811.txt`, line 1530.
- **Cause.** `cage/index.ts` `run.close` doubles the pay. `words.ts` `cageLine` `paid` gives the plain reason.
- **Test.** A pay that Mixed Bag doubles names Mixed Bag, and the numbers the line gives add up to the pay.

**S5 (worst 1). Slam the Door on a short cage shuts nothing, and nothing says so.**
- **Shows.** The cage is 4 short. Slam the Door ("If the bars hold, shut the door now") plays its Loud 3 and nothing
  else. The hold's price rises from 8 to 26. No line says the door did not shut. A Hundred Days, by contrast, is refused
  on an empty cage, with its reason. This is round 7's S9 class.
- **Again.** `seq/met.txt`, [5].
- **Test.** Slam the Door played where the bars do not hold says that the door stays open, or is refused with the
  reason.

**S6 (worst 1). A typed bare "End turn" plays a payload no control lists, and the log names it by its key.**
- **Shows.** With one end control on the menu ("End turn: shut the door on one"), a typed `End turn` plays. The echo is
  "[12] endTurn:end", and the run's log records the action as `endTurn:end`.
- **Again.** `h1-011-typed.txt`, line 1. `h1/log.jsonl`, line 12.
- **Cause.** `cage/index.ts` `endTurn.read` maps the bare form to its own payload, `BARE` ("end"), not to the one listed
  control.
- **Test.** Where the menu offers one end control, a typed "End turn" plays that control and is echoed and logged by its
  name.

**S7 (worst 1). The pile line says "Exhausted", and the cards say "Used up".**
- **Shows.** "Draw pile: 0 (0 unseen). Discard: 3. Exhausted: 1." stands beside "The Crowd Goes Wild ... Used up."
- **Again.** `seq/show.txt`, lines 23 and 147.
- **Cause.** The harness answered `T5-used-up-pile`: the pile line reads `Words.exhaust`. beast's words state none
  (`content/index.ts`, `words`).
- **Test.** The pile line says "Used up".

**S8 (worst 1). In the text game, a buy or a removal at the shop can end the visit with no warning.**
- **Shows.** A removal or a buy that leaves nothing the player can afford ends the visit. The action names it as
  "remove Surprise! #1 for 15", with no warning. Where the shop's stop has one way on, the next step is the next fight:
  "Surprise! leaves your deck." and then "A fight begins: A Thousand Crates." In 64 runs, 32 visits ended this way,
  and 19 of them went straight into a fight.
- **Again.** `runs/run-first-hard-1003671.txt`, [28] at line 773.
- **Cause.** The harness answered `T5-shop-remove-ends` in the scaffold's shop only ("Ends your visit",
  `harness/scaffold/client/views.tsx`). The text game's shop lines and action names (`packages/protocol/src/text.ts`
  `fence`, `names.ts`) do not say it. This is a chassis path, so it needs an ask to `harness`.
- **Test.** Where core's `leaveIfOneWay` would end the visit, the text game's action or shop line says so.

**S9 (worst 1). Two twins read "Hall Moth 2" and "Hall Moth 3", and no screen shows a Hall Moth 1.**
- **Shows.** In The Coat Rack and the boss fight, an Office Chair or The Counting Man takes number 1. The moths are 2 and
  3 on every line, from "Hall Moth 2 arrives" on. This is on 1,970 screens.
- **Again.** `runs/run-first-hard-1003650.txt`, line 611.
- **Cause.** A twin's number is its uid (`packages/protocol/src/names.ts` `foeName`). This is a chassis path, so it
  needs an ask to `harness`. It is a near neighbour of the open `T5-target-slot`.
- **Test.** Twins are numbered from 1 among themselves.

**S10 (worst 1). Words the chassis prints.** All need asks to `harness`.
- **The loss line.** A card's name that ends in "!" is followed by a full stop: "Night Guard 1 loses 5 nerve to
  Surprise!." This is the most common line in the game, 4,584 times in the runs.
- **A Hard fight's trophy.** "Choose a trophy:" heads an offer that can now be left. The prize stop's leavable offer reads
  "Take a trophy, or leave them:" (`text.ts` `reward`).
- **Read.** The Rest stop says "read: make a card better", and the Read page says "1 upgrade left", "upgrade Duck #8" and
  "Duck+ is upgraded." (`runs/run-first-hard-1003650.txt`, line 1235).
- **`show --all`.** It prints "Relics:" and "Exhausted:" where the game says trophy and Used up
  (`packages/players/src/screen.ts`; `h1-007-all.txt`).
- **Test.** No line puts a full stop after a name's "!". A leavable relic offer says it can be left. The study words
  come from `Words`. `show --all` uses the game's words.

**S11 (worst 1). Words the cage prints.**
- One step says "No card in your deck reads Hype yet." twice: "You gain 4 Hype. No card in your deck reads Hype yet." and
  then "Crowd Pleaser: you gain 2 Hype. No card in your deck reads Hype yet." (`seq/dare.txt`, lines 34 and 35).
- **Test.** A step tells "No card in your deck reads Hype yet." once.

## Still open from round 7, seen again

Round 7's fixer kept four small points as data, as round 5 did. Each is still on the screen:

- A prize is told after the move it takes: "Night Guard 1 loses its next move." and then "Night Guard 1 takes the prize."
  The cage line reads "Prize: it holds a prize: it loses its next move." (`seq/prize.txt`, [1]).
- One count is told three ways: "Frighten a thing 5", "loses 5 nerve", "nerve left 8/14" and "Fright 6 of nerve 14".
- Cornered now moves with a line ("Night Guard 1 has Cornered +4." as turn 2 starts), but the line does not say why. The
  count is half the new move's hit, while its note says "half again as hard for each time" (`seq/noise.txt`, line 203).
- The better faces of Slam the Door and A Prize Nobody Asked For only lower their Loud.

## Seen, and routed elsewhere

These are on the screen at this head. Each belongs to an open ask or to a later stage. None is new.

- **Asks to `harness`.**
  - `T4-incoming-hold`: on 189 of 221 holds, Incoming read the burst arm.
  - `T5-target-slot`: 6,259 of 10,234 aimed actions name a target otherwise than the Enemies list does, such as
    "-> Hall Moth 2" for a lone Hall Moth.
  - `T5-boss-map-pay`: every map's "Ahead:" line still says "Boss, a card".
  - `T4-nan-order`: Nan's offer comes before her scene, under two take lines.
  - `T5-card-now`: Air Horn at a big noise of 12 still sent three guards to 165 push against 42 bars, a forced burst.
    The things' lines said "in the cage it would push 5" (`seq/noise.txt`, [5]).
  - `T5-offer-gloss`.
  - `T4-cage-words`: now worded "it is shut in first".
  - The `story` tool says "No story yet." in the first fight, after its way-in line.
- **The stage's content (`gameplay`, later stages).**
  - `T5-walked-hard`: "climbs the stairs ahead of you to the front gate", 144 times.
  - `T5-gus-early`.
  - `T5-barricade-close`.
  - `T5-room-story`.
  - `T5-block-job`: the run line's "N cells, the biggest of two things".
  - `T7-loss-report`: the end screens are one line each.
- **The days.** A Hundred Days says "with 100 days on its door", and the narration says "with 100 days on the door".
  Nothing reads the days (`cage/index.ts`: "Nothing reads the turns the fight took or the days on a door"). This is
  LN171, at T7. The wording is the owner's LN7 example.
- **LN364.** Nan offers The Biscuit Tin, Party Popper and The Old Padlock in all 64 runs.

## Lines this stage carries

- **LN74.** The Counting Man hits from turn 1, and his Counted rises each turn.
- **LN154, B5.29-fights-end.** Every fight I walked or scripted ended.
- **LN172, LN174, LN175.** Hype reads as built. The count told three ways is still on the screen (above).
- **LN319, LN321, LN324.** Every trophy offer can be left.
- **LN323.** Both walk players take The Biscuit Tin in 64 of 64 runs, though no card that reads Hype enters any of their
  decks. "No card in your deck reads Hype yet." is told at 425 fight starts. The measuring player's choice is the rules
  looker's.
- **The rest.** LN70, LN75, LN77, LN79, LN81, LN85, LN86, LN88, LN90, LN139, LN141, LN180, LN296, LN297, LN332, LN333
  and LN340 are tuning and pool rows, not my lens.
- **L11.** No fork turns on the screen.
- **P17.** Below.

## Decisions the owner may overrule

- **I read the text game as the screen and did not walk the size grid.** No client is named in `game.json`, and the
  graphics lane has none. To overrule: name a client and run this looker again.
- **I filed no ask.** As in round 7, the fixer files the chassis items (S8, S9, S10) to `harness` and names each in its
  item (LN41). To overrule: file them from the looker's seat.
- **I graded S1 at 2, not 3.** A careful reader can work out that a held door shuts on one. The line still points the
  other way, and it ended one run in 64. To overrule: grade it 3.
- **I graded S2 at 2.** The harness's half is done, and what is left is the pack's. Every first-time seat meets the story
  cold. To overrule: grade it 1.

## Late notes

I read LN6 to LN367 (114 rows) at the start, at each append to my notes, and before finishing. No row was added while I
worked. LN367 is the one row new since round 7.

## Done, and open

Done:
- I read the text screen in each state I reached:
  - all 25 fights of the pack, the boss and the Hard fights among them;
  - every card group and all 15 trophies;
  - the cage empty, holding, short with a hold, short with the hold refused, burst, and under The Padded Cage and The
    Old Padlock;
  - a hider found and a hider caged;
  - the big noise built and read;
  - dares taken, met, lost at the turn's end, lost in the middle of a turn, and owed;
  - the map, the card reward, Nan's offer, Stores, a Hard fight's trophy, the shop, Rest and Read;
  - runs won and lost.
- I held promise 10 and the cell's bars against 1,448 turn ends, and Incoming against every one.
- I held the names on 7,217 fight screens.
- I typed good, refused and malformed commands.

Open, worst first. All are for this round's fixer:
- S1 and S2.
- S3, S4, S5, S6 and S7.
- S8, S9 and S10 need asks to `harness`.
- S11.

Not looked at: the size grid. beast has no drawn screen at this stage.
