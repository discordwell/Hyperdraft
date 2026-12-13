# T7 r6 p0: looker-first-timer

Stage T7 (the slice) of `beast`, round 6, part 0. Lens: a first-time player who has read nothing. I changed no code and
wrote nothing in the lane. Screens are named by number; each is
`yard-trunk-lanes/beast/scratch/T7/r6/p0/looker-first-timer/shots/<n>-*.png`.

## In one line

Yes: a person who has read nothing can play Act 1 through from the cover. I did it twice by mouse and won both runs:
Regular at 1440 by 900 and Hard at 1024 by 768. Every rule I needed was in a tooltip or in the end-turn forecast. I
over-frightened things three times. Each time the burst cost one riled hit, and the next hand dealt with what came
out. I found no defect a player cannot go on past. The worst things are hidden ones. Holding the door can set up a
burst on the next turn that nothing forecasts. The Rat Swarm takes an aimed card on only a quarter of its picture. A
card's name is cut in a hand of seven. The alike cards in a big hand cannot be told apart. A Rest still happens off
screen.

## What I played

- **Build:** round 5's build, the lane's `packages/shell/dist/beast` (`build.json` `f248720e`, index.html
  `e6fd461dd256`). The lane's head `b375535cf` adds only screens. I copied the build to my scratch and served it from
  there with `tools/play-server/serve.ts`. The run logs went to my scratch.
- **Input:** a Chromium page driven by mouse events at control centres. I read the screen as screenshots and read
  the tooltips that each hover opened (`driver.mjs`, `d.sh`, `pa.sh`, `st.sh`, `tip.sh` in my scratch).
- **Run 1, Regular, 1440 by 900** (001-094): the title, three intro screens, fight 1 (three moths), Nan, the plan
  (I plotted a course to the Stores at 5G), 2A, Ruth's scene, 3G (Rat Swarm and moth), the shop at 4E (bought, took a
  card out), the Stores at 5G, the Lockers at row 6, the Hard fight at 7A (two swarms; The Old Padlock), the Unknown
  at 8C, the Mirror at 9G, Cell Nine, the Rest at 11A and the boss. **Won at 47 of 70**, with "Locked up: 22, in 14
  cells".
- **Run 2, Hard, 1024 by 768** (095-152): SKIP on the intro, then two Night Guards, the Coat Rack at 2A, Ruth, the
  Unknown at 3C, the Padded Cell, the Stores (Stunt Mat), the Lockers, the shop at 7E, A Thousand Crates, the Mirror,
  Cell Nine, the Rest at 11D and the boss (nerve 75). **Won at 45 of 70**, with "Locked up: 21, in 12 cells".
- **Run 3, Regular, 1280 by 720** (153-159): the settings (NAMES on, motion LIGHT). I played one turn, reloaded the
  page and pressed CONTINUE, which returned me to the fight. Then I ended turns without playing until the run was lost
  (decision 2).
- **Resize sweep** on a fight: 1024, 1280, 1440, 1920, 2560, 1366, then 1024 again. Each size was shot at 30 ms and
  at 700 ms (`shots/sheet-sweep.png`). No frame was blank and nothing jumped.
- **Replays:** `pnpm sim:runlog` read the three runs that ended (184, 164 and 4 decisions) with 0 refused. Its
  replay checks every carried hash and the final state (`protocol/src/runlog/replay.ts` 103 and 107).
- **Closed:** the browser and the server. The page logged no error or warning.

## Findings for the fixer, worst first

`worst` is on the result's scale of 1 to 4. No finding here takes 4.

1. **Holding the door can set up a burst on the next turn, and nothing forecasts it** (worst 2). Run 1, 2A, turn 1
   (023-024). One moth was in at 12/8 against 14 bars, and two moths stood at 7/8. The END TURN forecast said "The pen
   holds ... What's in the pen scares the rest: at your next turn, every loose thing takes 1 Fright." The two plates
   still read 7/8, with no preview. That scare takes both moths to their nerve, so both run in at the next END TURN.
   On turn 2 the pen read 13 bars against a push of 22, with "Pen will burst". My hand (three Surprise!, Lean on It,
   Duck) could reach no more than 15 bars against 18. Shutting the door on one at turn 1 was the safe play, and the
   page never showed why. A first-timer holds the door to chalk days. Day One Hundred, the first reward I took, asks
   for days.
2. **The Rat Swarm takes an aimed card on only a quarter of its picture** (worst 2). At 1440, 3G: the rats are drawn
   from about x 490 to x 920, but the figure's box is `[718,416,101,168]`. While Surprise! was aimed, a hover at
   x 480-700 or x 820-880 showed only the Loud preview (→11), and only x 720-800 showed the aim (→16) (038-039). A
   click on the left-hand rats at x 550 did nothing, and the card stayed armed. The plate took the aim. At 1024 in
   Cell Nine, the box is `[468,338,68,114]` against rats drawn from about x 300 to x 590 (138). The two-swarm Hard
   room at 7A has the same problem (063).
3. **A card's name is cut in a hand of seven at 1024** (worst 2; L140). Run 2, the Padded Cell (121,
   `121-crop-spines.png`): both Surprise! spines read "SURPRI". The name is set at 9 px beside the Loud chip, and its
   44 px of text sit in a 31 px box (`text-overflow: clip`). A hand of seven is one the shell's row names whole
   (`wholeMost 7`, LN160). `screen.clipping` passed it.
4. **In a hand of eight or more, alike cards cannot be told apart** (worst 2; L74). Run 1, boss turn 1 at 1440, ten
   cards after Read Me the Rules (082). The spines of Put Up Bars and Mixed Company are identical (Loud 1 and the bars
   glyph). So are Lean on It and Hold the Door (the bars glyph, no chip). Run 2, Cell Nine at 1024, nine cards (138):
   seven spines that are only glyphs. I had to hover each card to find the one I wanted. This hand comes in every
   boss fight and in every Cell Nine once Read Me the Rules is in the deck. The fixer's decision 2 (round 5) keeps the
   spines nameless for the word budget, so I report it again with the turn that shows it (decision 3).
5. **A Rest still happens off screen** (worst 2; ask T7-rest-seen). Run 1: clicking the Rest at 11A opened the boss
   fight, with only a "+21" chip on my plate to say I slept (080-081). Run 2 did the same at 11D (142-143).
6. **A trophy the player cannot afford hides what it does** (worst 2). Run 1, the shop at 4E (049): a hover on The
   Old Padlock (50, with 32 in hand) shows only "Not enough prize money." The cause: `views.tsx` 489-492 wraps the
   button in `NotNow`, whose tip is meant to give the name, the price and the rules. But the inner `ActionButton`
   makes its own tip from `reason` (`packages/shell/src/ui/Button.tsx` 40-41), and the inner one opens.
   `run-pages.test.tsx` 501-508 checks the wrapper's markup, not what the hover shows, so it passes while the bug is
   live. This is round 2's first-timer finding again.
7. **The first rewards offer cards the starter cannot use** (worst 2, tuning; asks T5-card-now, T7-act1-wall). Run 1,
   rewards 1, 2 and 4: You Haven't Heard the Prize!, Hype Man, Day One Hundred; Day One Hundred, Raise the Stakes,
   Turn It Up; Megaphone, The Unboxing, Read Me the Rules (016, 030, 061). Seven of those nine read Hype, the pot or
   days, and the starter makes none of the three. I took Day One Hundred and never had more than 2 days when I held
   it. Its face never shows its number.
8. **Three turns of Block and END TURN in a row** (worst 2, tuning; ask T7-act1-wall). Run 1, 3G, turns 3 to 5
   (042-044): the Rat Swarm stood at 18/19. Every scare in hand would push it past its nerve, and the bars were too
   few to hold it. All I could do was block and wait for bars. The r5 first-timer met the same flat spot on Hard.
9. **The Stunt Mat's forecast says a forfeit lands, then says the Mat takes it** (worst 1). Run 2, boss turn 3 (148):
   "You lose the dare: a forfeit of 10 health lands at the start of your next turn. The Stunt Mat takes the first."
   Nothing was lost. Once the Mat applies, the first sentence is not true.
10. **With NAMES on, the push chip is labelled by the thing's class, not by its number** (worst 1). Run 3 at 1280
    (155): under each thing's push, the chip reads "Safe" or "Euclid". "Safe 6" under a moth that hits for 5 reads
    as "this one is harmless". The pen's own chip is labelled "Push".
11. **Every fight room is the same corridor** (worst 1). The laundry ("every dryer ... still going round"), the
    Padded Cell, A Thousand Crates ("the deep store has a thousand crates"), the Lockers and Cell Nine all stand in
    the same corridor of doors (023, 063, 121, 131, 138). LN163 names the row-6 picture with no lockers. That is one
    case of this.
12. **The fight reads as a game with a video's counts, not as a video** (worst 1; LN26, LN163). The views, the likes,
    the subscribed count, the camera and LIKE & SUBSCRIBE are there, and the views climb. But the fight does not
    read as a video being watched.
13. **The Counting Man's attack reads cross, not dreadful** (worst 1; LN28, LN163). Boss turn 1, run 1 (084).
14. **Words a first-timer misreads** (worst 1; asks T7-health-forms, T7-relic-word, T7-hard-healing). The narration
    tells a burst's calm as "Hall Moth 1 mends 4, to 4." and a trophy as "Relic: Mixed Bag." The new-run page says
    Hard means "less healing", but the Rest's tip says "heal up to 21" on both difficulties.

## Seen, already filed or another stage's

- Rooms whose lines name what the fight does not hold (asks T5-room-story, T7-tenant-moth, T7-cell-nine-line): the
  coat rack over an Office Chair (110); "This man's been in his cell for eleven years. He's reading the paper" over
  one Hall Moth (068); Cell Nine's scene names the Counting Man, who is not in the fight, and its win line is "THE
  COUNTING MAN Ninety." (073, 078). "Gus is back in his locker" before Gus is met (061; T5-gus-early).
- Nan's "Take one." offers nothing (019; T5-nan-take; LN125, LN126).
- Hard rooms walked past (ask T5-walked-hard): the tip says "What was in it got out, and is waiting further on", and
  ↑2 and ↑3 stayed in the top bar to the won ending. In Act 1 nothing came of them: the boss holds two moths either
  way (`content/fights.ts` 83). The map does not say what walking past one costs.
- A Hard fight's trophy offer has no way to leave it (065; T5-trophy-leave).
- The lost ending gives no count of what he locked up (159; T7-lost-cells).

## Mended since round 5, checked by playing

- **The soft lock (LN152 to LN156).** Run 1 at 2A: a push of 18 against 15 bars, the pen burst, and all three moths
  came out at 4/8 (025-027). I caged one and then two. Run 2, the guards: 25/14 and 15/14, a push of 28 against 16
  bars. Both came out at 7/14 (100-103), and I caged them over three turns. Run 2, 3C: the Office Chair at 23/8
  against 16 bars came out at 4/8 (117-119), and the next hand shut it in. No thing ran back in on Fright it already
  had.
- **LN153's means is on the screen and works.** Duck's text says "Everything past its nerve calms back down to it."
  Each plate past its nerve has a tip ending "Duck calms it back down to its nerve." A hover on Duck previews each
  plate (→8, →10) and the push (→18) (059). Played, it brought 25 against 27 down to a shut door on three (run 1, the
  Lockers).
- **Tooltips.** Every control I touched opened one: the title's NEW RUN, SETTINGS and CONTINUE, the new-run page, the
  stops on the plan, the hand cards, the aim cards ("Drag it onto a thing, or click it and then the thing."), the
  door, END TURN, undo, the piles, the top bar's trophy chips and ↑, the shop's cards and take-out, the rewards and
  the trophies.
- The intro tells the hook once, on its third screen (LN119). The forfeit's words follow the Stunt Mat and the
  fight's end. A wrong aim never fired.

## Dull or not

It is not dull. A fight is a count of Fright against bars, and on Hard each turn mattered: the guards took me from
70 to 44, and the Hard boss was a four-turn build to 88 bars. The burst is now a mistake that costs a riled hit and a
turn, not the end of the run. The flat spots are findings 7 and 8: rewards that do nothing for the starter, and
turns spent waiting with a thing one short of its nerve.

## Late notes

Read at the start, at each append to my notes, and before finishing: 55 rows (LN6 to LN44, LN115, LN116, LN119, LN124
to LN127, LN151 to LN156, LN160, LN161, LN163). LN163 was added after the brief's launch list; I took it. No row was
added while I worked. The result lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | I played in a browser without taking the machine's browser slot | Take the slot through `packages/lock` for the 45 minutes of play | The slot was free when I looked (no holders). Holding it through a hand-paced session would stall every game's loops. The round 5 lookers did the same | Wrap the driver's launch in `openInSlot` next round |
| 2 | Run 3 reached the lost ending by ending turns without playing | Lose a run by hand | Both hand runs were won, and the lost ending is part of the slice | Play a loss by hand |
| 3 | I report the nameless spines again, at worst 2 (finding 4) | Accept round 5's decision 2 (the word budget) and not list it | Alike spines in the boss's hand at 1440 and in Cell Nine at 1024; I had to hover to find a card | Drop finding 4 and keep decision 2 |
| 4 | No finding takes 4 | Finding 1 or 2 at 3 | Every fight ended, and each burst was answered the next turn | Read finding 1 higher |

## Done

- Round 5's build played whole by mouse from the cover. Two runs won (Regular at 1440 by 900, Hard at 1024 by 768),
  one lost ending, a reload and CONTINUE, the settings, and a resize sweep across the grid.
- The soft lock's mend and Duck's calm checked by play: three over-scares, each answered the next turn.
- 14 findings, each with its screens and how to see it again, plus five seen items that are already filed. Three run
  logs replay to their final state with no refusal. The browser and the server are closed.

## Open

Worst first: findings 1 to 8, each worst 2 (5 waits on ask T7-rest-seen; 7 and 8 are tuning data on T5-card-now and
T7-act1-wall). Then findings 9 to 14, each worst 1 (14 waits on its three asks).

## Left

- Not played: the Read (upgrade) room, the Unknown that is not a fight, The One with the High Ceiling, a Hard room on
  Hard, motion OFF, and the owner's own Tenant seed (LN155).
- The gate's verdicts and the cold read are the fixer's.
