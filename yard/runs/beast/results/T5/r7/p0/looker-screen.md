# T5 r7 p0: looker-screen

Stage T5 (probes) of `beast`, round 7, a look-fix round. My lens is the screen at every size of the size grid, with
every control and every state shown. I changed no code and filed no ask. I looked at the gameplay lane
(`yard-trunk-lanes/harness`, branch `yard/beast/T5`) at `a56ded4aa`: round 6's fixes with the trunk merged over them.
Its tree was clean from start to end.

## What the screen is at T5

beast still has no drawn screen. `game.json` names no client, so the size grid cannot be walked. The graphics lane
holds v0.5's pen client, which draws a mechanic that is gone (LN186, LN187), and the pictures go to a 3D redo outside
the run (LN193, LN200). The screen a player meets is the text game (`pnpm play:session`). I read it in these states:

- **Whole runs.** 92 runs, 11,767 steps, on dev seeds 1002010 to 1002411: the reference player (t2) on 26 Hard and
  20 Regular runs, and the first-time player on 26 Hard and 20 Regular runs. 42 were won.
- **Single fights.** 29 fights, so that every card group, all 15 trophies and every fight kind show at least once
  (`fights.sh`). 9 more fights driven by a script of named plays (`seq/`), for the big noise, dares lost and owed, the
  bars cards, the scare cards, the Show's cards, the crowd's cards and The Stick of Chalk with The Padded Cage.
- **Typed play.** One Hard session by hand (seed 1002003), three fights, with good, malformed and refused commands,
  `show --all`, `story`, `turns`, `summary` and `forecast`.

Every sim held one worker-lock slot. The tools and every transcript are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T5/r7/p0/looker-screen/`. Below, a path names a file there.

## What holds

- **Promise 10, the door.** `press.py` read all 2,105 turn ends of the runs, the fight set and the scripted fights.
  The "End of turn:" line matched what the turn's end did every time: 908 empty cages, 880 doors shut, 291 holds at
  the price the line named, and 26 bursts letting out the number the line named. In 868 turn ends on an empty cage,
  the bars stayed up less only what a guard cut (`press-check.txt`).
- **The controls.** The menu offers a hold only when the cage is short and the price leaves him alive. A typed shut
  on a short cage is refused: "The door would not shut: the bars are short, so pressing on lets the cage burst."
  This is round 5's F1. A typed burst on an empty cage is refused too. An aimed card typed with no target gets its
  target named.
- **The kept line.** The shop says "Never your last Put Up Bars, Duck or Hello, Everybody!" with Nan's reason, and
  its take-out list keeps the last copy of each.
- **Every fight ended.** No walk or fight of mine failed to end (LN154, B5.29-fights-end). The longest was a boss
  fight of 12 turns.

## Findings

Each finding is on a path of the gameplay lane, or on a chassis path. For a chassis path the fixer files an ask to the
harness and names it in the item (LN41). "Test" says what the regression test must hold. Nothing here is fixed.

**S1 (worst 2). Typing "End turn" on a short cage bursts it.**
- **Shows.** A short cage offers two end controls, "End turn: the cage bursts (1 gets out)" and "End turn: hold the
  door (take 16)". Neither is named "End turn". Typed alone, `End turn` plays the burst. The thing gets out Cornered,
  and its hit lands harder. A refused shut already names what pressing on does. Round 4's S29 asked that a bare end
  turn be refused, with both controls named, whenever the menu offers two.
- **Again.** Session `h1`, log line 23 (`h1-017-typed.txt`): The Prize Cupboard, an Office Chair 8 short.
  `pnpm play:session act --dir h1 "End turn"` gives "[23] End turn: the cage bursts (1 gets out)".
- **Cause.** `games/beast/mechanics/cage/index.ts` `endTurn.read` maps an empty remainder to `press`, and `problem`
  never refuses `press`.
- **Test.** On a short cage where the menu offers the hold, a typed "End turn" is refused, and the refusal names both
  controls. Where the menu offers one end control, "End turn" plays it.

**S2 (worst 2). Hype is gained, and its total is told, but no screen shows it.**
- **Shows.** Hype is on the screen only while the deck holds a card that reads it. Hype Man, Wait For It, Double Dare,
  The Biscuit Tin, Ring Light and Crowd Pleaser all make Hype, and none of them reads it. A deck holding only makers
  is told "You gain 2 Hype, to 5." Hype then shows in no screen line and no `show --all`. The Tin's 3 at a fight's start
  is never told, so the first total a player reads already holds 3 he never saw. In the 92 runs, 195 steps told a Hype
  total and none showed Hype after. 610 fights began with the Tin, and none said a word of Hype. Nan offers the Tin at
  every run's start (LN364), so most runs carry it.
- **Again.** `h1-010-all.txt` (Hype Man and the Tin, no Hype line). In `runs/run-first-hard-1002166.txt`, step 53
  gives "You gain 2 Hype, to 5." In `runs/run-t2-regular-1002278.txt`, step 128 gives "You gain 1 Hype, to 10." at the
  boss's door.
- **Cause.** In `games/beast/mechanics/cage/words.ts`, `cageView` shows `hype` only when `HYPE_EVS` is in the deck
  (round 5's F8). `cageSay` still adds the total to every `hypeUp`. The Tin's start Hype emits no event. LN172 says a
  person must be able to explain every count. LN175 holds Hype understood as built. A count that is told but not
  shown pulls against both.
- **Test.** Every screen after a line that tells a Hype total shows Hype. A fight that starts with Hype from a trophy
  says so.

**S3 (worst 1). A trophy changes a number, and no line names it.**
- **Shows.**
  - The Bullhorn: Hello, Everybody! says "Loud 4" and lands 7 (`seq/noise.txt` [1], line 34). Air Horn says "Loud 2"
    and lands 5.
  - Indoor Voice: Surprise!, "Loud 1", makes no noise, and its face still says "Loud 1" (fight set
    `fights/fight-drains-make_noise+air_horn+encore+lights_out-indoor-5-hard-t2.txt` [3], line 90).
  - Confetti Cannon: Cool Down says "Spend all your Hype", and the line reads "You spend 3 Hype." with 7 held
    (`seq/show.txt` [5], line 153).
  - Crowd Pleaser: "You gain 4 Hype, to 4. You gain 2 Hype, to 6." (`seq/dare-lost.txt` [1], line 33).
  - Also unnamed: The Biscuit Tin, Ring Light's Hype at a door, and Party Popper's draw.
  - Named: The Old Padlock and The Padded Cage on the end-of-turn line, The Stunt Mat, and Double or Nothing.
  - This is round 4's S25, the same class, on the cage.
- **Cause.** The cage reads these trophies in `mechanics/cage/rules.ts` and emits no event that names them.
- **Test.** Each trophy that changes a number says so, by its name, in the line where the number changes.

**S4 (worst 1). A held door's price is told twice, effect first.**
- **Shows.** "You lose 4 health." then "You hold the door, and lose 4 health." Health falls once, 70 to 66. This
  happened on all 291 holds.
- **Again.** `runs/run-first-hard-1002010.txt` [6], line 188.
- **Cause.** `rules.ts` calls `port.hurt(paid)`, which is core `loseHp` with no `by`, so core's `lossLine` says it.
  Then `port.emit("held")`, and `words.ts` `cageLine` `held` says the number again. The test at `words.test.ts:223`
  holds the second line alone.
- **Test.** A hold's narration says its price once, after the hold.

**S5 (worst 1). The cage's lines and the Enemies list name one thing two ways.**
- **Shows.** Once a twin is shut in, the Enemies list says "Hall Moth 3" and "Hall Moth 2 is shut in.", while the cage
  lines say "Hall Moth (Safe): Fright 4 of nerve 8" and "Cage: Hall Moth". One step's narration mixes them: "Hall Moth
  3 loses 4 nerve to Surprise!." then "Hall Moth takes 1 Fright past its nerve". A Hundred Days tells one shut twice,
  under two names: "Hall Moth is shut in a cell of its own." then "Hall Moth 3 is shut in." This is on 698 of the
  10,428 fight screens.
- **Again.** `runs/run-t2-regular-1002313.txt`, screen 83, line 2447.
  `fights/fight-boss-hundred_days++squeeze_in+slam+mixed_company-popper-9-hard-t2.txt` [11], line 355.
- **Cause.** In `words.ts`, `thingName` looks for a twin among `es.enc.enemies`, which leaves out the shut. Core's
  `foeName` (`packages/protocol/src/names.ts`) counts the caged and the shut, as harness HT-c made it for
  `T5-foe-names`. The open ask `T5-target-slot` names the cage lines' half. That half is this lane's code.
- **Test.** On a screen where the Enemies list numbers a thing, every cage line and narration line numbers it the same
  way.

**S6 (worst 1). The end-of-turn line does not say which dares the door will lose.**
- **Shows.** The screen reads "End of turn: the door shuts on one." beside two dares on "the next door shuts on three
  or more". It does not say the door loses both. The turn's end then books 7 and 10 health. A door that clears the
  room loses "the next door shuts on two or more" and owes 7 at the next fight, unforecast. The view says "Dare met"
  or "Dare lost" only for a door already shut in the middle of the turn.
- **Again.** `seq/dare-lost.txt` [5], line 169. `seq/owed.txt` [4], line 107.
- **Cause.** `games/beast/mechanics/dare/index.ts`: `DareView.open[].now` reads only the marks made so far
  (`dareNarrate`), never the door the turn's end will shut (promise 10).
- **Test.** On a screen whose end-of-turn line shuts a door, each open dare that door judges says "met" or "lost",
  with its pay or forfeit.

**S7 (worst 1). A Hard fight's trophy cannot be left.**
- **Shows.** "Choose a trophy:" offers "take The Old Padlock" and "take Mixed Bag", and nothing else. Nan's offer has
  "leave them", and Stores have "leave it". The bible's reward screens say each reward is "taken or left"
  (`bible/screens.json`, Combat rewards and Boss relic choice). LN321 and LN324 keep a refusable offer as a choice.
- **Again.** `runs/run-first-hard-1002010.txt`, line 3102.
- **Cause.** The ask `T5-trophy-leave` is answered: core `content.leaveRelics: "any"` (harness HW-b `95b9d7a5c`, in
  this lane). The pack does not state it.
- **Test.** A Hard fight's trophy offer has a leave, and taking the leave gives no trophy.

**S8 (worst 1). A caged hider keeps a hint no control can follow.**
- **Shows.** An Office Chair in a short cage reads "Hiding: its intent shows once you aim a card at it.", but in the
  cage no card can aim at it (promise 3). The screen reads "Incoming: unknown, enemy intents are hidden" at a
  choice between holding for 10 health and a burst whose hit it hides.
- **Again.** `runs/run-t2-hard-1002110.txt`, screen 46, line 1407.
- **Cause.** `words.ts` `cageView` adds the Hiding mark's words whatever the thing's place.
- **Test.** A hider in the cage does not say a card aimed at it will find it.

**S9 (worst 1). A card that does nothing when played says nothing.**
- **Shows.**
  - Check the Locks with 16 bars draws none from an empty draw pile, and no line follows (`seq/bars.txt` [3], line 83).
  - Head Count, Reaction Shot and Mixed Company on an empty cage give no line either (`seq/crowd.txt` [4], line 131;
    `seq/show.txt` [4], line 128; the boss fight above, [14], line 441).
  - A Hundred Days, which reads the cage the same way, is refused on an empty cage with its reason.
- **Cause.** These cards act through `mechanics/cage/rules.ts`, which emits nothing for a zero.
- **Test.** Each of these cards, played where it does nothing, says so in a line, or is refused with a reason, as A
  Hundred Days is.

**S10 (worst 1). The map promises a card at the boss, and the boss ends the run.**
- **Shows.** Every map's "Ahead:" says "Boss, a card". The probe pack has one act. The boss's door is followed by "The
  run is won." and no reward.
- **Again.** `runs/run-t2-regular-1002278.txt` [128], line 3851.
- **Cause.** The map view's pay words for the boss stop (`packages/protocol/src/text.ts` `mapLines`, reading core's
  map view). This is a chassis line, so it needs an ask to `harness`.
- **Test.** On the last act, the map says what the boss's stop gives as it is given: the run's end.

**S11 (worst 1). Words.**
- **Top bar.** "cells 1, of two" reads as one of two. "the biggest of three" names no unit (`words.ts` line 655).
- **Prize order.** A prize is told effect first: "Rat Swarm loses its next move." then "Rat Swarm takes the prize."
  The cage line says "Prize: it holds a prize: it loses its next move." (fight set
  `fights/fight-gym-prize+house+slam-double-17-regular-t2.txt` [7], line 200).
- **One count, three forms.** The card says "Frighten a thing 5". The log says "loses 5 nerve to Surprise!". The row
  says "nerve left 2/14", and the cage line on the same screen says "Fright 12 of nerve 14". Round 5 carried this as
  data, since both first-timers explained it. LN172 and LN174 make it a count's fault when a first-timer cannot.
- **A refusal's capital.** A refusal is written lower case ("[cannot play: nothing plays it]"), except A Hundred
  Days' "[cannot play: The cage is empty: ...]".
- **Test.**
  - The block line names its unit.
  - A prize is told cause first, and once.
  - A scare is told in the card's verb.
  - Every refusal starts lower case.

## Seen, and routed elsewhere

These are on the screen at this head. Each belongs to an open ask or to a later stage. None is new.

- **Asks to `harness`.**
  - `T4-incoming-hold`: Incoming and the intents read the burst arm alone. 251 of 291 holds took less than the
    Incoming line said, because the hold shut the things it counted (`incoming-check.txt`).
  - `T5-target-slot`: "-> Hall Moth 1" in the action list, where the row says "Hall Moth".
  - `T4-nan-order`: Nan's offer comes before her scene, which then says "Take one." after the take. Two take lines
    stand on the offer: "Take one:" and "Take a trophy, or leave them:".
  - `T5-card-now`: The Unboxing, Wall of Sound and Air Horn never show their number. Air Horn at a big noise of 12
    ran three guards to 168 push against 42 bars, a forced burst the hand gave no warning of (`seq/noise.txt` [4]).
  - `T5-offer-gloss`.
  - `T5-text-intro`: the run opens straight on its first fight.
  - The `story` tool still lists the Director as "the Director:", and `turns` shows the internal id `beast_biscuit`.
    Both are the harness's tools.
- **The stage's content (`gameplay`, later stages).**
  - `T7-tenant-moth`: "This man's been in his cell" over a Hall Moth.
  - `T7-close-true`: The Drains' close "They're all in one cage" after two cells.
  - `T5-barricade-close`: "They've each got a cell of their own" after one cell of three.
  - `T5-walked-hard`: "climbs the stairs ahead of you to the front gate".
  - `T5-gus-early`.
  - `T7-ruth-cold`.
  - `T7-loss-report` and `T7-won-speaker`: the end screens are one line, "The run is lost." or "The run is won.".
- **The days.** A Hundred Days says "with 100 days on its door", and no line or count ever shows a day (LN171, T7).
  The wording is the owner's LN7 example.
- **The fight screen's marks** (Spooked and the prize not as chips; `T4-cage-marks`), the big noise
  (`T3-noise-count`) and the Chalk (`T5-chalk-shown`) are the graphics lane's, for T7.

## Lines this stage carries

- **LN74.** The Counting Man hits from turn 1, and his Counted rises every turn (+1 to +8). Every boss fight of mine
  was among its run's costliest.
- **LN154, B5.29-fights-end.** Every fight I walked or scripted ended.
- **LN172, LN174, LN175.** S2 and S11 are this lens's part of them. Hype is hidden in most runs, and one count reads
  three ways.
- **LN319, LN321, LN324.** S7: a Hard fight's trophy is a choice the player cannot refuse. No control on the screen
  offers a thing every player would always take.
- **The rest.** LN70, LN75, LN77, LN79, LN81, LN85, LN86, LN88, LN90, LN139, LN141, LN180, LN296, LN297, LN323, LN332,
  LN333 and LN340 are tuning and pool rows, not my lens.
- **L11.** No fork turns on the screen. All seven were settled at round 5.
- **P17.** Below.

## Decisions the owner may overrule

- **The text game was read as the screen; the size grid was not walked.** No client is named in `game.json`. The
  graphics lane's client draws v0.5's pen. To overrule: name a client and run this looker again.
- **No ask filed.** As round 4's looker did, I leave the filing to the fixer, who names each ask in its item (LN41).
  To overrule: the fixer files S10 and the chassis half of S11 to `harness`.
- **S2 is graded 2, against round 5's choice to hide Hype.** That choice was made for the counts band. It costs a
  person the reading of a count the log totals for him. To overrule: keep `cageView` as it is, and drop the total from
  `cageSay` while Hype is hidden.
- **S1 is graded 2, not the top value.** The numbered control still lets a player hold.

## Late notes

I read LN6 to LN364 (113 rows) at the start, at each append to my notes, and before finishing. No row was added while I
worked.

## Done, and open

Done:
- I read the text screen in each state I reached:
  - all 25 fights of the pack, the boss and the three Hard fights among them;
  - every card group and all 15 trophies;
  - the cage empty, holding, short with a hold, short with the hold refused, burst, under The Padded Cage, and a
    thing past its nerve calmed by Duck;
  - Cornered, Spooked, Starstruck, a prize, a hider found and a hider caged;
  - the big noise built and read;
  - dares taken, met, lost, owed at the next fight, and taken by The Stunt Mat;
  - the map, the card reward, Nan's offer, Stores, a Hard fight's trophy, the shop, Rest and Read;
  - runs won and lost.
- I checked promise 10 on 2,105 turn ends, and Incoming on every one.
- I typed refused and malformed commands.

Open, worst first. All of them are for this round's fixer:
- S1, S2
- S3, S4, S5, S6, S7, S8, S9
- S10 and part of S11 need an ask to `harness`.
- S11

Not looked at: the size grid. beast has no drawn screen at this stage.
