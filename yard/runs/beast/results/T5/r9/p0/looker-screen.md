# T5 r9 p0: looker-screen

Stage T5 (probes) of `beast`, round 9, a look-fix round. My lens is the screen at every size of the size grid, with every
control and every state shown. I changed no code and filed no ask. I read the gameplay lane (`yard-trunk-lanes/harness`,
branch `yard/beast/T5`) at `b7bf2483c`: round 8's checkpoint (`29dbca7b6`) with the trunk merged over it twice. Its tree
was clean from start to end.

## What the screen is at T5

beast still has no drawn screen. `game.json` names no client, and the graphics lane's `client/` folder holds only
`node_modules`. STATUS.md says it too: "Play now: the text game ...; the screen comes with the slice (T7)." So the size
grid cannot be walked (LN193, LN200, LN367). I read the text game, in both forms a player meets it:

- **Whole runs.** 64 runs, 8,329 steps, on dev seeds 1004203 to 1004420: the reference player (t2) on 20 Hard and 12
  Regular runs, and the first-time player on 20 Hard and 12 Regular runs. 21 were won.
- **Runs with chosen actions.** 8 runs that leave Nan's three, open Read and go back, and look for a trophy to buy.
- **Single fights.** 36 fights: round 8's set of 28, so that every card group, every trophy and every fight kind show,
  and 8 more with The Stick of Chalk, Earplugs, Ring Light and The Crowd Goes Wild.
- **Scripted fights.** 23 fights driven by named plays (`seq.sh`, `seq2.sh`): every fix of round 8, the bars, crowd,
  Show and Volume cards, three dares at once, a prize with Starstruck, Turn It Up below 4 Hype, and Earplugs.
- **Typed play.** A Hard session by hand (seed 1004602) with good, malformed and refused commands, `show --all`,
  `story`, `turns`, `summary` and `forecast`; a session on the open fork's arm (`--arm door-price:no-held-door`); and
  the person's text game (`pnpm yard play --game beast --text`, which runs `packages/protocol/bin/play.ts`).

Every sim held one worker-lock slot. The tools and transcripts are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T5/r9/p0/looker-screen/`. Below, a path names a file there.

## What holds

Round 8's screen fixes, read on the screen:

- **S1, the dare and the hold.** With a hold that shuts on too few, the dare says "The turn's end loses it either way: a
  held door shuts on too few, and a burst loses it too." (`seq/s1-dare-hold.txt`, [2]).
- **S2, the intro.** `session new` and the person's text game print the intro's three pictures before the first fight.
- **S3, a dare lost as the room clears.** "Dare lost as the room clears: a forfeit of 7 health is owed at the next
  fight." (once, in the runs).
- **S4, Mixed Bag.** All 4 doubled pays name it. Over 547 pays, every line adds up (`pay.py`).
- **S5, Slam the Door.** "The cage is empty, so the door stays open." and "The bars are short, so the door stays open."
  (`seq/s5-slam-short.txt`, [1] and [3]).
- **S6, a typed end.** A typed "End turn" with one end on the menu is echoed and logged as "End turn: shut the door on
  one" (`h1-005-typed.txt`). The chassis fixed this for another game (`fdda9c0a7`), so `T5-typed-end-name` can close.
- **S7.** The pile line says "Used up". `show --all` heads its trophies "Trophies:" (`481d57560`).
- **S11.** "No card in your deck reads Hype yet." is told once a step, in all 422 steps that tell it.
- **The first-timer's fixes.** A burst says "Every bar goes with it: 42 bars." Peer Pressure on an empty cage and The
  Unboxing at no Hype say why they do nothing. A prize's tip is "It loses its next move." Panic gives its running total.
  Never Seen Anything Like It names its four. A Stores room offers two trophies, and they can be left.
- **Names, the door, the cell.** On 8,631 fight screens the cage lines and the Enemies list name every thing the same
  way (`names.py`). On 1,729 turn ends the "End of turn:" line matched what the turn's end did, and the cell's bars
  matched every shut door (`press.py`, `cellbars.py`).
- **Every fight ended** (LN154, B5.29-fights-end), on both arms of the open fork. The longest were four boss fights of
  11 turns.

## Findings

This round's numbering. Each is on a path of the gameplay lane, except S7, which is on a chassis path and needs an ask
to `harness`. "Test" says what the regression test must hold. Nothing here is fixed.

**S1 (worst 2). Incoming reads the burst and does not say so, though the game can now say it.**
- **Shows.** A cage 1 short offers "hold the door (take 2)" and a burst. The screen reads "Incoming: 15, 10 after Block",
  "intends Baton 9 (counts its Cornered +3 by then)" and "Note: Cornered: it got out of your cage ...", though nothing
  has got out. After a hold, nothing Cornered hits. In the 64 runs, Incoming was wrong on 177 of 203 holds: 124 of them
  won the fight, and nothing hit at all.
- **Again.** `runs/run-t2-hard-1004266.txt`, screen 5, then [6]. `seq/s1-dare-hold.txt`, screen 2.
- **Cause.** The trunk now gives a game `Words.plainEnd`: the condition the forecast holds under, said after Incoming
  where the turn can end more than one way (`ed0c5206e`, the half of `T4-incoming-hold` the text holds). beast states
  none (`yard/games/beast/content/index.ts`, `words`). The forecast for each end ("0 if you hold the door") is the
  harness's open half.
- **Test.** On a screen whose controls offer a hold and a burst, the Incoming line says which end it reads, in the
  game's words.

**S2 (worst 1). Turn It Up below 4 Hype says the player has no Hype.**
- **Shows.** "You gain 3 Hype, to 3." and then, on the next line, "You have no Hype to read."
- **Again.** `seq/tiu-1.txt`, [1]. Also `fights/fight-guards-turn_it_up+...-2-hard-t2.txt`.
- **Cause.** `yard/games/beast/mechanics/cage/rules.ts`, `drawByHype`: it gives the reason `noHype` whenever Hype is
  under 4. Check the Locks has its own reason for the same case: "Too few bars are up to draw a card."
- **Test.** Turn It Up played from 0 Hype says there is too little Hype to draw a card, and never that there is none.

**S3 (worst 1). The Beast's lines are drawn two ways.**
- **Shows.** In the intro and at every room's way in and close, his lines read "The Beast: “...”". In the map's scenes
  (Cell One, Shut Out, the Lockers and Cell Nine) they are plain, with no name and no quotes. So "Ruth! You came back."
  comes straight after "The Director: “... If you are not in one, I'm sorry.”" and reads as hers, or as a caption.
- **Again.** `runs/run-first-hard-1004203.txt`, screen 21. `runs/run-t2-hard-1004266.txt`, screen 73 (Cell Nine).
- **Cause.** `yard/games/beast/content/map.ts`, `speakerOf`, gives his lines to the hero. The pack states no
  `narration: "marked"`, so core marks every hero line of a scene as narration (`packages/core/src/run/rewards.ts`,
  `panelsOf`), and the text prints narration plain.
- **Test.** Every line the bible gives "player" in a map scene is printed under his name, as the intro prints his lines.

**S4 (worst 1). Starstruck ends unspent on a thing that loses its move to a prize.**
- **Shows.** Selfie's face and the note say "its next attack is a quarter softer". On a thing with a prize, the turn
  ends with "Night Guard 1's Starstruck ends." and no attack. Prize and Starstruck are both what Never Seen Anything
  Like It reads, so a player who stacks them meets this.
- **Again.** `seq/starstruck-prize.txt`, [3]. `seq/f5-prize.txt`, [5].
- **Cause.** `yard/games/beast/content/statuses.ts`: Starstruck ticks at its side's end and lasts the thing's next move,
  whatever that move is. The words say "attack".
- **Test.** Selfie on a thing holding a prize: either Starstruck lasts to its next attack, or the words say it ends with
  this turn.

**S5 (worst 1). Four effects change a number and do not name themselves.** Round 7's S3 class. The Old Padlock, The
Padded Cage, Indoor Voice, The Bullhorn, Stunt Mat and Ring Light each name themselves where they change a number. These
do not:
- **Earplugs.** Hello, Everybody! leaves the caged thing alone, and no line says why (`seq/earplugs.txt`, [2]).
- **Spare Key.** "hold the door (take 6)" for a cage 6 short, where the rule is 2 for each bar
  (`runs/run-first-hard-1004245.txt`, after [37]).
- **The Crowd Goes Wild.** "Ring Light: you gain 1 Hype." and then a bare "You gain 1 Hype."
  (`fights2/fight-showers-...-22-hard-t2.txt`, [10]).
- **Megaphone.** Its Fright is told as the aimed card's: "loses 6 nerve to The Unboxing." twice (`seq/show.txt`, [3]).
- **Cause.** `yard/games/beast/mechanics/cage/words.ts` has no line for these, and `rules.ts` emits none.
- **Test.** Each of the four names itself where it changes a number.

**S6 (worst 1). Squeeze In is used up on an empty cage for nothing.**
- **Shows.** Played on an empty cage, it says "The cage is empty: there is nothing in it to read." and goes to Used up.
  It is quiet, so it does nothing at all. A Hundred Days, in the same state, is refused with its reason.
- **Again.** `seq/crowd.txt`, [3] ("Used up: 2" after it).
- **Cause.** `yard/games/beast/mechanics/cage/index.ts` refuses A Hundred Days on an empty cage and not Squeeze In.
- **Test.** Squeeze In on an empty cage is refused with its reason, as A Hundred Days is.

**S7 (worst 1). The person's text game opens on the pack's internal name.**
- **Shows.** "HYPERDRAFT YARD, beast-probe. Seed 1004602, hard." The game's title is "Everybody Back In". "help" and "?"
  are answered "unknown command".
- **Again.** `p1-text.txt`, line 1.
- **Cause.** `packages/protocol/bin/play.ts` prints `game.content.name`, and beast's is "beast-probe"
  (`yard/games/beast/content/index.ts`). Every game's pack is named this way, so the fix is the chassis printing the
  manifest's title. That is an ask to `harness`.
- **Test.** The text game's first line names the game by its title.

## Still open from earlier rounds, seen again

Each is on the screen at this head and belongs to an open ask or a later stage. None is new.

- **Asks to `harness`.**
  - `T4-incoming-hold`: its other half, the forecast for each end (S1 above).
  - `T5-twin-numbers`: "Hall Moth 2" and "Hall Moth 3" with no 1, in The Coat Rack and the boss fight.
  - `T5-target-slot`: "-> The Counting Man 1" and "-> Office Chair 1" against an Enemies list with no number.
  - `T5-chassis-words`: "loses 5 nerve to Surprise!." (5,188 times); "Choose a trophy:" over a Hard fight's leavable
    offer; the Read page's "upgrade" words; `show --all`'s "Exhausted:". Its "Relics:" part is mended. `show --all`
    also prints "Flags set: none", an internal label the ask does not name.
  - `T5-shop-text-ends`: a buy or removal still ends the visit with no warning.
  - `T5-card-now`: Air Horn at a big noise of 12 sends three guards to 162 push against 42 bars (`seq/noise.txt`, [4]).
  - `T5-boss-map-pay`: every map's "Ahead:" line says "Boss, a card".
  - `T4-nan-order`: Nan's offer comes before her scene, under two take lines, and her "Take one." follows a leave.
  - The `story` tool says "No story yet." in the first fight, after the intro.
- **The stage's content (`gameplay`, later stages).** `T5-walked-hard` (about 150 times), `T5-room-story`,
  `T5-block-job`, `T7-loss-report` ("The run is won." alone), `T7-close-true` ("two guards in one cell" after two
  cells), `T7-cell-nine-line`.
- **The days.** A Hundred Days still says "with 100 days on its door", and nothing shows or reads the days (LN171, at
  T7).
- **Round 7's four small points**, kept as data: a prize told after the move it takes; one count told as "Fright 6 of
  nerve 14" and "nerve left 8/14"; Cornered's number moves with a line that does not say why (+1 at the burst, +4 at the
  turn's start); better faces that only lower Loud.
- **LN364.** Nan offers The Biscuit Tin, Party Popper and The Old Padlock in all 72 runs.

## Lines this stage carries

- **LN74.** The Counting Man hits from turn 1, and his Counted rises every turn (Seek 9, then One, Two 17).
- **LN154, B5.29-fights-end.** Every fight I walked, scripted or typed ended, on both arms of door-price.
- **LN172, LN174, LN175.** Hype reads as built, except S2's false line. The count told two ways is still on the screen.
- **LN319, LN324.** Every trophy offer, Nan's, Stores' and a Hard fight's, can be left.
- **LN323.** Both walk players take The Biscuit Tin in 64 of 64 runs. The measuring player's choice is the rules
  looker's.
- **The rest.** LN70, LN75, LN77, LN79, LN81, LN85, LN86, LN88, LN90, LN139, LN141, LN180, LN296, LN297, LN332, LN333
  and LN340 are tuning and pool rows, not my lens.
- **L11.** No fork turns on the screen. The open fork's arm plays and reads cleanly: with no held door, the only end is
  "the cage bursts" (`h2-002.txt`).
- **P17.** Below.

## Decisions the owner may overrule

- **I read the text game as the screen and did not walk the size grid.** No client is named in `game.json`, and the
  graphics lane has none. To overrule: name a client and run this looker again.
- **I filed no ask.** As in rounds 7 and 8, the fixer files S7 to `harness` and names it in its item (LN41). To
  overrule: file it from the looker's seat.
- **I graded S1 at 2.** It misstates the forecast on most short cages, and the game's half of the mend now exists. To
  overrule: grade it 1, as a harness ask half done.

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes and before finishing: 115 rows, LN6 to LN367 and
LN383. LN383 is the one row new since launch. It is placed at T7 and is not mine.

## Done, and open

Done:
- I read the text screen in each state I reached:
  - all 25 fights of the pack, the boss and the Hard fights among them;
  - every card group and every trophy, most by name;
  - the cage empty, holding, short with a hold, short with no hold, burst, calmed, and under The Padded Cage, The Old
    Padlock, Spare Key and Earplugs;
  - a hider found, a prize, Spooked, Starstruck and Cornered;
  - the big noise built and read;
  - one, two and three dares, met, lost at the turn's end, lost as the room clears, and under the Stunt Mat;
  - the map, the card reward, Nan's offer taken and left, Stores, a Hard fight's trophy, the shop, Rest, Read and its
    way back;
  - runs won and lost, and the open fork's arm.
- I held the door, the cell's bars and the names against every turn end and fight screen I made, and every pay line.
- I typed good, refused and malformed commands, in the session and in the person's text game.

Open, worst first. All are for this round's fixer:
- S1.
- S2, S3, S4, S5 and S6.
- S7 needs an ask to `harness`.

Not looked at: the size grid. beast has no drawn screen at this stage.
