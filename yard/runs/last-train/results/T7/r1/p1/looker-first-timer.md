# T7 r1 p1: looker, first-timer

Stage T7 (the slice) of `last-train` (*Last Train*), round 1. Lens: a first-time player who has read nothing. I fixed
nothing. Paths are from the lane's root (`yard/...`) or the run folder (`run/...`).

**In one line.** The slice plays from the title to an ending by mouse at both sizes, with no page error. Nothing stops
a player. A first-timer is hurt most by what is hidden: which car a foe's hit will knock off, which click does
anything, and who Clinker, Daisy and the Cash Cow are.

## What I played

The lane's build (`pnpm yard play --game last-train --build`), served by my own play server with its run logs in my
scratch. One browser, in the machine's browser slot. Both are closed.

- **1440 by 900, Regular.** Title, two intro screens, then the Yard Gate, the Heelers, the chart, the shop, the Brand
  Inspector (hard), a Berth and a card, the Rustlers, and the Hangman Express. I lost the boss on turn 5 and saw the
  losing ending. 97 actions.
- **1024 by 768, Hard.** Title, the intro, the Yard Gate, a card reward, the chart, and two turns of the Heelers. I
  also opened the deck and the settings, and resized to 1280 by 720 and back during a fight. 14 or more actions.
- I pointed at every control and mark on each page and read its tooltip. The run logs record each tooltip I opened.
- The console logged no error or warning in either run.

## Findings

Worst first. `worst` is 1 to 3. No finding stops play, so none is 4.

| # | Worst | Finding |
|---|---|---|
| 1 | 3 | A foe's hit on a car is not shown before it lands |
| 2 | 3 | At 1024 by 768 the Heelers stand over the flatcars, and a drop on a Heeler lays the card |
| 3 | 3 | The same hand card answers a click in one fight and ignores it in the next |
| 4 | 2 | A day fought reads "Passed" on the chart |
| 5 | 2 | Clinker, Daisy and the Cash Cow are named before anything shows who they are |
| 6 | 2 | The chart says "scrip" and "fitting" where the bar says "Money" |
| 7 | 2 | Drag's tooltip says "rearmost cars", and then the front car sits out |
| 8 | 2 | A foe's fall makes the stage jump |
| 9 | 2 | The train is parked in a still field, so the escape does not read |
| 10 | 2 | Act 1 on starters: whole turns where the train does nothing |
| 11 | 1 | The same fight is drawn twice on the chart |
| 12 | 1 | A pink dot on the chart's shut way has no tooltip and no legend line |
| 13 | 1 | A hard fight's reward page holds two picks, and the card row has no heading |
| 14 | 1 | The card words mix carriage, car and flatcar, and "run" means two things |
| 15 | 1 | The Ear Tag's face names the difficulty and says nothing takes it out |
| 16 | 1 | The losing line's "nine hundred and four" is never shown on Regular |
| 17 | 1 | The hooked car's tooltip goes stale after the Hook Car falls |
| 18 | 1 | A drag that starts between two hand cards selects the page's text |
| 19 | 1 | The title's mark is a lightning bolt, not a mark made from a cow |

### 1. A foe's hit on a car is not shown before it lands (worst 3)

- **Where.** Regular, 1440 by 900, the Heelers on day 2. I laid Salvage Crew on flatcar 2 on turn 2. At the turn's
  end a Heeler knocked it loose, before it ever ran. On day 5 the Rustler did the same to Steam Hammer.
- **What the screen said.** The opening caption said "They're going for the back wheels." The Heeler's intent chip said
  ↗6, and its tooltip said "Hit: 6 damage." Nothing named a car. Only afterwards did the flatcar's tooltip say "Flatcar 3: car
  lost. Rustler knocked it loose: a hit got past your Block."
- **Why it matters.** The player cannot tell which car to guard, or which flatcar to leave free. The rule (Block
  shields cars) is in the Block keyword's tooltip, but the target is hidden (L74; LN219).
- **See it again.** Start a Regular run, lay a card in the Heelers' fight, and end the turn with no Block.
- The open ask `T7-early-named` (gameplay) holds the field the screen would need.

### 2. At 1024 by 768 the Heelers cover the flatcars, and a drop on a Heeler lays the card (worst 3)

- **Where.** Hard, 1024 by 768, the Heelers on day 2, turn 1. The two Heelers stand with their heads and necks over
  flatcars 1 to 3. At 1440 by 900 they stand clear, in the field below the train.
- **What happened.** I dropped a Headbutt on a Heeler's head. It was laid on flatcar 1 instead of hitting the dog. The
  page's element at (430, 292), (470, 290) and (520, 300) is flatcar 1's drop box. At (600, 300) and (700, 300) it is
  flatcars 2 and 3. A drop on the Heeler's body plays it.
- **Also.** The cars and the chips on them are half hidden behind the dogs (LN222).
- **See it again.** Start a Hard run at 1024 by 768, win the Yard Gate, take the Heelers, and drag a Headbutt onto a
  dog's head.

### 3. The same hand card answers a click in one fight and ignores it in the next (worst 3)

- **One foe** (the Yard Gate, the Brand Inspector, the Rustlers). A card with one play is keyboard-only
  (`client/fight.tsx` `PlayButton`). A click does nothing. Pointing at the card rings the flatcars it can go on, as if a
  press would act. A click on a ringed flatcar also does nothing.
- **Two foes** (the Heelers). The same card is an `AimButton`. A click picks it up, and a press on a foe or a flatcar
  plays it there.
- **What it cost.** My first action of the Regular run came 140 s in. I had clicked a card, a foe and a flatcar first
  (run log, action 1).
- **The way on.** Drag. The card's tooltip says "Drag it onto Yard Bull to play it." A player who reads nothing never
  sees that. A player who learns in fight 1 that a click does nothing is surprised in fight 2.

### 4. A day fought reads "Passed" on the chart (worst 2)

- **Where.** Regular, the chart after day 2. The Heelers fight came straight after the Yard Gate's reward, with no
  chart page, because it was the only way on. On the chart, day 2 has a tick, and its tooltip says "Day 2: Passed." Day 1
  says what was fought there, and day 3 what was stopped at.
- **Cause, as the code reads.** `client/chart.tsx` `passedStop` looks for a `follow` taken on that day. A fight entered
  with no page has no `follow` in `Local.taken`. The run log shows the Heelers' first action (21) straight after
  `takeCard` (20).

### 5. Clinker, Daisy and the Cash Cow are named before anything shows who they are (worst 2)

- **Clinker.** The first fight's caption is spoken by "CLINKER": "That's CowTrans swinging the yard gate shut across the
  line. Don't you dare stop!" He is not drawn on the fight, and neither intro screen shows him. A cold reader takes
  him for the cow. The story's own plan has him bring himself in (`docs/yard/last-train/story/synthesis.md`, who
  introduces whom).
- **Daisy.** The intro says "you", and the hero's name is only in a hover on her health plate. Then the chart says
  "Daisy is here. Pick a way on." and "Clinker swings the spout across, and Daisy gets a long drink." The losing ending
  labels her line DAISY.
- **The Cash Cow.** She is named in the shop stop's tooltip, and the shop page does not picture her.
- WORDS rule 3.

### 6. The chart says "scrip" and "fitting" where the bar says "Money" (worst 2)

- **What the tooltips say.** "The Brand Inspector, hard fight: 30 scrip, a fitting and a card", "Rustlers: 15 scrip and
  a card", and on the shop "cards, fittings, and a card taken off your hands". The bar's count says "Money". The game
  never shows what a fitting is before this.
- **Where it comes from.** The board's lead reward is worded from the content's money word
  (`yard/games/last-train/content/index.ts` `money: "scrip"`), and the shop line is in `client/chart.tsx`.
- The p0 fixer's decision 5 says money is "money" on every control.

### 7. Drag's tooltip says "rearmost cars", and then the front car sits out (worst 2)

- **The tooltip.** "Drag 2: That many of your rearmost cars sit out every pass, turn after turn, until a highball
  clears it." The rule counts coupled cars only.
- **What I saw.** With one card on flatcar 1, Drag 2 stopped flatcar 1, the car right behind the tender. Its chip said
  "Headbutt. Flatcar 1. Sits out: Drag." (Hard, Yard Gate, turn 2, 1024 by 768; the same on Regular). A cold reader
  takes the front car sitting out for a bug.
- **The picture.** The car stays in full colour. Only its small chip fades, so the train does not show which cars are
  stopped.

### 8. A foe's fall makes the stage jump (worst 2)

- **Where.** When a foe falls, the foes left and their plates move to new places in one step: the first Heeler, and
  the Hook Car beside the Hangman Express (the Express moved from the middle to the right).
- B5.13-resize and the slice's "nothing pops in" ask for no jumps. A resize mid-fight, 1024 by 768 to 1280 by 720 and
  back, did not jump.

### 9. The train is parked in a still field, so the escape does not read (worst 2)

The fight's ground, sky and train stand still. There are no sparks, rods or passing ground. A first-timer sees a
parked train being attacked, not one escaping Cow Hell (LN221). The open harness ask `T6-moving-ground` covers the
shell's still backdrop.

### 10. Act 1 on starters: whole turns where the train does nothing (worst 2, tuning)

- **The Hangman Express**, turns 3 to 5 (Regular). My one car was Salvage Crew, which only acts when another car hits.
  The train did nothing, and each turn was Headbutt, Headbutt, Brace.
- **The Heelers.** The one card I laid was knocked off before it ran (finding 1).
- **Steam Hammer** was knocked off by the Rustler and hooked by the Hook Car, so the engine I bought never ran in a fight.
- For a first run this reads as Strike and Defend with a train painted behind it. It is data for T5 (LN224), not a fault
  of the screen.

### 11 to 19 (worst 1)

- **11. The same fight is drawn twice on the chart.** On day 4 the Rustlers stand as today's way and again on day 5's
  station ("it must be fought by this day"). The act reads as two Rustlers fights.
- **12. A pink dot on the chart's shut way has no tooltip.** The legend lists every other mark but not this one (Regular
  day 3; Hard day 2 at 1024 by 768).
- **13. A hard fight's reward page holds two picks.** After the Brand Inspector, the page offers Third Berth and three
  cards. The card row has no heading. Taking the Berth opens a second page to put a card on flatcar 3, then comes back.
- **14. The card words mix their terms.**
  - Salvage Crew: "Whenever a carriage deals damage". Everywhere else the game says car or flatcar.
  - "Run" means one pass of the train ("the whole train runs again"; Bellows: "made Heat this run"). It also means the
    whole game's run (NEW RUN).
  - These are the train module's words (gameplay), beside the open ask `T7-cold-words`.
- **15. The Ear Tag's face.** It says "Hard puts it in your deck, and nothing takes it out." It names the difficulty,
  and it can be coupled onto a flatcar, which takes it out of the draw for the fight (Hard, the Heelers, turn 1). The
  open ask is `T7-ear-tag-words` (gameplay).
- **16. "Nine hundred and four."** The losing line, "Back in line, nine hundred and four.", uses the cow's lot number. A
  Regular run never shows it.
- **17. The hooked car's tooltip goes stale.** After the Hook Car fell, flatcar 3 still said "Steam Hammer rides with
  the hook until it falls" for the rest of that turn.
- **18. A drag can select the page's text.** A drag that starts in the gap between two hand cards selects the page's
  text (1440 by 900).
- **19. The title's mark.** It is a lightning bolt, which says energy drink, not transit or cow (LN305, LN312, LN313).
  The p0 fixer has already asked Codex for a new mark through the handoff.

## Read against the owner's rows

- **LN210 holds.** The intro says the plot in the owner's words, over a picture of the cow in line and the Devil riding
  beside the engine.
- **LN211 holds.** Puns are everywhere: Headbutt, Heelers, Yard Bull, Lowing Bend, Cud Junction, Hornswoggle Siding,
  Pen Ultima, Steer Into It, the Cash Cow, the Brand Inspector.
- **LN214, LN215 and LN222 hold.** Each card is played or laid. A laid card fires from the engine back, and its car's
  picture and chip are on the train. The stopped state is not visible (finding 7).
- **LN219 holds in kind.** Foes lay Drag, board, knock cars loose and hook the rear car. The target is hidden (finding 1).
- **LN220 holds for the first boss.** The Hangman Express's Hook Car takes the rear car.
- **LN221 holds in part.** The train is side-on, the night is purple and riders stand in the smoke. Nothing moves
  (finding 9).
- **LN304 and LN308 hold.** CowTrain and CowTrans are on the title, and CowTrans in Clinker's first line.
- **LN311 holds.** The title reads Last Train.
- **LN312 and LN305 do not hold yet.** The wordmark is a transit-style slanted word, but its mark is a lightning bolt
  (finding 19).
- **LN371 and LN374.** Every figure, card and car I met had a painted picture. The shop page draws no Cash Cow.

## Late notes

Read at the start, at each append to my notes and before this report: 58 rows, LN209 to LN395, unchanged since my
first read. LN395 was added after the brief's launch list. The result lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | I served the lane's build from a play server of my own, with run logs in my scratch | Use the server another seat had started, which logs to the shared run-log folder | My two runs stay out of the shared logs, and I close only what I started | Delete nothing: my runs are only in my scratch |
| 2 | The dead click (finding 3) is worst 3, not 4 | Worst 4, "a control that does nothing" | A drag works, and the card's tooltip says so | Raise it in the fixer's round |
| 3 | The quiet train in Act 1 (finding 10) is tuning data, not a screen defect | A gate finding for this stage | LN224 belongs to T3 and T5. The screen drew what the train did | Move it to this stage's fixer |

## Open

Each finding above is open: I fix nothing. The fixer of this part takes them.

## Left

- I did not reach a winning ending. I lost the Hangman Express on Regular.
- I did not play Act 2, Act 3 or the Devil, or a train of ten cars (LN290).
- I did not try touch, or the motion levels other than the system's default.
- I resized only once during a fight (1024 by 768 to 1280 by 720 and back). The gate's sweep covers the rest.
