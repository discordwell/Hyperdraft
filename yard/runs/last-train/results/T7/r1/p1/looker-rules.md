# T7 r1 p1: looker, rules

Stage T7 (the slice) of `last-train` (*Last Train*), round 1. Lens: the rules and the owner's rows. Does the slice do
what they say? I changed no code. Paths are from the lane's root (`yard/...`, `docs/...`) or the run folder (`run/...`).

**In one line.** The core mechanic does what its rows say on screen: a card is played or laid, couples at the whistle,
fires from the engine back each turn, leaves the draw, and its car is drawn on the train. Four things the rows ask for
still do not reach the player:

- the story between fights;
- the facts the intro leaves out;
- a train that moves;
- a chart a route can be planned on.

Two pages say what the engine does not do: Coupling Rod's car and HARD's tooltip. Nothing stops a player.

## What I looked at

- **The build.** The lane's tree as the fixer left it (`a7c251fd-dirty`), built and served by `pnpm yard play --game
  last-train --build`. I played it by mouse in one headless browser, in the machine's browser slot. The browser and
  the server are closed. The console logged no error, only WebGL read-back warnings from my screenshots.
- **1440 by 900, Regular, one run.** I played this route, then lost on day 5:
  - Title, both intro screens, the Yard Gate (lay, play, highball, a Cinder picked and laid).
  - The reward (Coupling Rod), the chart, the Heelers (Coupling Rod laid on flatcar 1).
  - The reward (Steam Hammer), the shop (bought Hot Box), and the Brand Inspector (hard; Hot Box and Steam Hammer laid).
  - First Berth with Hot Box, Salvage Crew, then straight into day 5's Rustlers at 8 health.
  - The losing ending.
- **1024 by 768, Hard.** The title, new run, the intro, the Yard Gate, and the deck drawer (the Ear Tag's face).
- I read every tooltip on the title, new-run, fight, chart, reward, Berth and shop pages, and the run's narration after
  each turn.
- **Read beside the play, without trusting either:**
  - p0's recorded frames (`yard/packages/shell/gfx/out/last-train/shots`) for the Acts 2 and 3 fights, the Devil and
    the winning ending.
  - The gate's verdicts at p0's end.
  - The stage samples (`run/results/T7/r1/p0/stage-sample*.json`).
  - The text game on seed 7 (`pnpm play --game last-train`).
- The two other lookers' reports (`run/results/T7/r1/p1/looker-screen.md`, `looker-first-timer.md`). Where a row of
  mine rests on a defect one of them found, I cite it and do not count it again.

## Findings

Worst first. No finding stops play.

| # | Worst | Row | Finding | Whose |
|---|---|---|---|---|
| 1 | 2 | B5.14-scene-shown, LN210, LN275 | The story's scenes between fights never play | gameplay, ask `T7-scene-days` |
| 2 | 2 | B5.24-intro-pictured, B5.21-words | The intro drops the story's facts a run must see, and fights' closing lines are never drawn | this lane |
| 3 | 2 | B5.29-page-says | Coupling Rod's car says it swaps two carriages and swaps nothing on flatcar 1 | gameplay, asks `T7-car-words`, `T7-early-rod-ends` |
| 4 | 2 | LN22, L20 | The chart cannot be planned on: a promised stop never came, and the run met day 5 at 8 health | harness, ask `T7-early-ahead-days` |
| 5 | 2 | LN221 | The train stands still on a still ground | harness, ask `T6-moving-ground` (or the Theatre, LN368) |
| 6 | 2 | LN215, LN224 (tuning) | Every run's first fight switches the train off with Drag | T5, data |
| 7 | 1 | B5.29-page-says | HARD's tooltip does not say it adds the Ear Tag | this lane |
| 8 | 1 | L61-dress | HIGHBALL ends the turn but has no words at rest | this lane |
| 9 | 1 | (play) | At 1024 by 768 the intro's last CONTINUE stands on END TURN | this lane, or the shell's intro |
| 10 | 1 | L58, LN279 | The Devil wears Act 1's rose light | Codex, `run/art-handoff.md` |
| 11 | 1 | LN305, LN312, LN310 | The title's mark is a lightning bolt, and CowTrain's mark is on no engine, sign or notice | Codex, through this lane's art tables |

### 1. The story's scenes between fights never play (worst 2)

- **What I saw.** These scenes of `yard/games/last-train/bible/story.ts` never played:
  - *Who's Driving?* (Clinker brings himself in, with the owner's "Keep the boiler hot, pick up damned souls, and
    don't stop for anything").
  - *The First Switch* (Buck, row 2), on day 2.
  - *The Devil Rides Up* (the midpoint), on days 4 and 5.

  Each day went from the chart or the reward straight into the next page. The narration names no scene either.
- **Why it matters.** The rows LN275 and LN276 mended in the bible cannot be seen, and the Hangman's tie to the Devil
  is never said:
  - Buck is never met, and the Back Car never taken.
  - The Devil never rides up.
  - The pool pieces (Mabel, the Bum Steer and the rest) never play.

  B5.14-scene-shown holds a scene "drawn on the screen ... before the player goes on". The gate's `screen.scene-shown`
  passes because it examined 0 pages: the content declares no scene, so the check reads nothing.
- **Whose.** The content must declare the scenes by day (open ask `T7-scene-days`, gameplay). The client already
  draws a stated scene with the shell's `ScenePanel`.
- **See it again.** Start a Regular run and play to day 4. No scene page shows.

### 2. The intro drops the story's facts a run must see, and fights' closing lines are never drawn (worst 2)

- **The intro** (`yard/games/last-train/client/intro.ts`).
  - The bible's opening scene, `a1-intro`, is written for three pictures. The client draws two and cuts the middle:
    the Devil's desk, "Name?", "Daisy.", "Not down here. Down here you're lot nine hundred and four."
  - That is the fact `villain.bought`, which section 3 of the bible lists among "the facts every run must see". It is
    also the only line that names the hero.
  - B5.24-intro-pictured allows a third screen, and a picture not made yet may be a stand-in the stop page names.
- **What follows from the cut.**
  - The losing ending says "Back in line, nine hundred and four." to a player who was never told the number.
  - Hard's Ear Tag says "Your lot number from the yards" and shows no number.
  - Captions and the ending label lines DAISY, and her name shows only in a hover on her health plate.
  - The first fight's caption is spoken by CLINKER, who is not drawn and never introduced.
  - Each of these breaks WORDS rule 3. The first-timer's findings 5 and 16 saw the symptoms; this is their cause in
    this lane.
- **Closing lines.**
  - Each fight's `close` line (for example "Tell him it was open." after the Yard Gate) is spoken only in the
    narration for a screen reader. No page draws it.
  - `client/said.ts` takes each fight's opening only.
- **See it again.** Play a Regular run and lose: "nine hundred and four" was never on a screen before. Win the Yard
  Gate: the narration says Daisy's line, and the reward page does not.

### 3. Coupling Rod's car says it swaps two carriages and swaps nothing on flatcar 1 (worst 2)

- **What I saw.** On the Heelers, turn 1, I laid Coupling Rod on flatcar 1, Brace on 2 and Headbutt on 3.
  - The marked chip said "Once coupled: Swap two carriages. Activate both."
  - The coupled car's tooltip says "Flatcar 1. Swap two carriages. Activate both." on every turn after.
- **What the engine did.** The narration: "Car 2 fires. Car 1 fires. You gain 2 Block, to 4. Car 2 fires." Nothing
  swapped (Brace stayed on flatcar 2), and only one other car ran.
- **The row.** B5.29-page-says: what a page says an action does is what the engine's step does, and the page keeps no
  rule of its own.
- **The gate.** `page.says-true` passed on 18728 claims. It reads `says` attributes, and a car's tooltip carries none,
  so this claim is outside what it reads.
- **Whose.** The module's car words where it stands (`T7-car-words`) or the rule (`T7-early-rod-ends`), both open to
  gameplay. Until then the client shows the face's words (`client/table.tsx` `carWords`).
- **See it again.** Take Coupling Rod at the first reward, lay it on flatcar 1 with any card on flatcar 2, end the
  turn, and read the narration.

### 4. The chart cannot be planned on (worst 2)

- **What I saw, Regular.**
  - On day 3 the chart said that days 4 and 5 "can still hold ... a stop at the water tower, the engine shed or the
    shop (2 left this act)".
  - I took the shop on day 3. On day 4 the stops were shut ("Take one more fight first"), and the midpoint Rustlers
    turned up, fixed to day 5. I took the Brand Inspector on day 4.
  - After the Berth page, the run went straight into day 5's fight at 8 health of 80, with no chart page. I lost
    there.
  - Neither of the two stops the chart counted was reachable after day 3. Nothing on day 3 said that a stop shuts the
    next day's stops.
- **The rows.**
  - LN22: the kind of every stop ahead is seen before choosing, "so a route through the act can be planned". The lead
    board fixes only the boss, the midpoint and the hard days.
  - L20: a choice says what it asks for, and holds.
- **The gate.** `screen.map-shows-ahead` passes, since it reads only the days the rules fix.
- **Whose.** Open ask `T7-early-ahead-days` (harness: each day's possible stops from the board's own rules), or
  gameplay's choice of a branching map.

### 5. The train stands still on a still ground (worst 2)

- **The row.** LN221 asks for "a fully rendered side-on locomotive tearing through the underworld. Sparks flying,
  connecting rods pumping".
- **What I measured.** On the fight at rest, three shots 0.7 s and 2 s apart differ only where the train and the foe
  bob by a pixel. The ground, the sky and the wheels do not move, and the engine shows no smoke or sparks.
- The first-timer's finding 9 saw the same. Open ask `T6-moving-ground` (harness), or the Theatre (LN368), whose
  commit no note names yet.

### 6. Every run's first fight switches the train off with Drag (worst 2, tuning)

- **The rule.** The Yard Gate is every run's first fight. Its Yard Bull lays 2 Drag on turn 1 and on every other turn
  (`content/foes.ts`, "Shut the Gate").
- **In play.** The two cars I coupled on turn 1 fired once at coupling and then sat out on turn 2. The text game on
  seed 7 shows the same: a lone car on flatcar 1 sits out, since Drag counts coupled cars from the rear.
- **Why it matters.** The owner's first fight teaches LN215 ("every installed card activates by itself each turn")
  with it switched off, unless the player spends 2 of 3 energy on a highball.
- This is data for T5 (LN224), beside the first-timer's finding 10, and not a screen fault.

### 7. HARD's tooltip does not say it adds the Ear Tag (worst 1)

- The new-run page's HARD says "Harder fights, and less healing after them." (`client/hard.ts`).
- Hard also puts the Ear Tag in the deck: the deck is 11 on Hard against 10 on Regular. The tooltip says nothing of
  that.
- B5.29-page-says covers what an action costs. The line is made from the economy and can name the pack's
  `hardJunk`.

### 8. HIGHBALL ends the turn but has no words at rest (worst 1)

- The highball control (`client/fight.tsx` `Highball`) is a flag glyph, an energy glyph and "2". Its tooltip says
  "End the turn flat out".
- It is the second control that ends the turn, and only END TURN has its plain words (L61-dress).
- A player who presses the flag as an ability ends the turn.

### 9. At 1024 by 768 the intro's last CONTINUE stands on END TURN (worst 1)

- The intro's CONTINUE (x 870 to 975, y 696 to 740) overlaps the fight's END TURN (x 888 to 1008, y 656 to 760).
- On the Hard run, a second press there, about a second after the intro closed, ended turn 1 with no card played. The
  narration said "2 more Drag on the line. Yard Bull hits for 5". At 1440 by 900 the two do not overlap.
- **See it again.** At 1024 by 768, start a run and press CONTINUE twice at its place on the last intro screen.

### 10. The Devil wears Act 1's rose light (worst 1)

- **What shows.** On intro screen 2 and the losing ending, the Devil's vest and saddle are raspberry and rose under
  the rose sky of Act 1. On the Act 3 fight (recorded frame `encounter-a3_devil`) he still wears the vest, not the
  Act 3 dress the packet now states.
- **The rows.** L58 (no one hue carries both the light and the clothes) and LN279 (T6 findings 2 to 4).
- The repaints are Codex's, in `run/art-handoff.md` (`panel.devil_rides_up`, `char.devil.*`, `char.devil_rider.*`).
  They are not painted yet.

### 11. The title's mark is a lightning bolt, and CowTrain's mark is on no engine, sign or notice (worst 1)

- **The title.** `logo.last_train` is italic heavy letters with a lightning bolt.
  - LN305 asks for a cow-themed mark, and LN312 and LN313 for a transit agency's mark.
  - The fixer's new words for Codex (an engine's front with cow's horns) are in the handoff and not painted. The
    first-timer's finding 19 saw the same.
- **The world's marks.** LN310, as LN313 corrects it, keeps CowTrain and CowTrans as the world's names, each with its
  logo "drawn where such a body would paint it": engines, tickets, signs and notices.
  - Both marks stand only on the title poster.
  - The engine Daisy stole carries no CowTrain mark on the fight, the chart or the intro.
  - No CowTrans notice or sign is drawn.
- **Whose.** Words for Codex in `yard/games/last-train/art/tables.ts` (this lane); Codex paints.

## Read against the owner's rows

| Row | Holds? | What I saw |
|---|---|---|
| LN210 | Yes | Intro screens 1 and 2 say the owner's three sentences, word for word, over the cow in line and the Devil beside the stolen engine |
| LN211 | Yes, thinly on cards | Places (Pen Ultimate, Cud Junction, Lowing Bend, Hornswoggle Siding), the Cash Cow, Yard Bull, Heelers, "a load of bull". Of 32 card names only Steer Into It and Cowcatcher pun, and of the fittings only Cowbell. Data for A3 |
| LN214 | Yes | Each hand card is played by a drop on its foe or laid by a drop on a flatcar, both for 1 energy |
| LN215 | Yes | At the whistle and each turn's start, cars fire car 1, then 2, then 3. A car Coupling Rod activates fires inside car 1's turn |
| LN218 | Yes | Yard Gate, turn 2: the deck of 10 was 2 coupled, 5 in hand and 3 discarded |
| LN219 | Yes, but a car's hit is unnamed | Drag, boarding ("climbs onto your front car"), a car knocked loose. A hit on a car is not named before it lands (first-timer 1; `T7-early-named`) |
| LN222 | Yes | Each coupled card's piece and chip stand on its flatcar; a boarded car shows its foe on it |
| LN221 | No | Finding 5 |
| L20, LN22 | In part | Each choice shows its kind, trouble mark and pay. Days ahead cannot be planned (finding 4) |
| B5.24-harder-shown, LN379 | Yes | The Brand Inspector is marked hard with its fitting and 30 drawn. The day-4 page offered two fights, and no page drew one option as a choice |
| B5.27-run-page | Yes | The chart is a railway map of the Low Country with the way taken (ticks), the ways open (lit) and the stops shut (dashed) |
| LN294 | Yes | Money in the bar on every run page I saw: the intro (so `T7-early-intro-money` looks met), the fights, the chart, the deck drawer, the rewards, the Berth, the shop and the ending |
| L61, L61-dress | In part | Energy is the boiler's gauge, and END TURN is the whistle with its words. HIGHBALL has none (finding 8) |
| L74 | Yes | Intents are a glyph and a number, statuses chips under their owner, and the sentences sit behind a hover |
| L100 | Yes | A Cinder picked up kept the hand in view, rang the card and dashed the free flatcar; END TURN kept its words |
| B5.29-page-says | No | Findings 3 and 7. Open Her Up's face ("the whole train runs again") waits on `T7-early-highball-words` |
| B5.14-scene-shown | No | Finding 1 |
| B5.24-intro-pictured | In part | Two pictured screens with few words, but the hero's name and the lot number are cut (finding 2) |
| LN304, LN308 | Yes | CowTrans is in the first fight's caption and the Brand Inspector's, and CowTrain in the Cash Cow's line and on the title |
| LN311 | Yes | The title, the tab and `game.json` say Last Train. The tab adds the build's commit (`T7-tab-commit`, filed by the screen looker) |
| LN305, LN312, LN310 | No | Finding 11 |
| L58 | No | Finding 10 |
| LN371, LN374, LN375 | Yes | No picture batch was painted. Pictures are read by key, and the three logo keys are wired by name |
| LN330, LN342 | Yes | The stage sample's figures are engine, `car:n` as `car_<slug>` or `car_empty`, then caboose and hero (`player`), and a pose beat comes before each attack. The multi-target, multi-hit and laid-turn beats are in `stage-sample-early-slice.json` (`T7-sample-reach` open) |
| LN328, LN368 | Yes | No Theatre commit is named in the stage note, so the renderer slot stays open on the 2D stage |
| LN290 | Yes | Daisy stands taller than a ten-car train's scale. Her head pokes through the cab roof, a picture matter |

## Late notes

I read the file at the start, at each append to my notes and before this report: 58 rows, LN209 to LN395, unchanged
since my first read. LN395 was added after the brief's launch list. My result lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | I waited about 80 minutes for the machine's one browser slot instead of starting a second browser | Play in a second browser at once | `slots.browsers` is 1. Three other lookers held it in turn | Raise `slots.browsers` in `yard/harness/targets.ts` |
| 2 | Finding 1 (no scenes) is worst 2, not 3 | Worst 3, since the story is a third of the owner's pitch | Play goes on, and the fights' openings and the endings still speak | Raise it in the fixer's round |
| 3 | Finding 4 (the chart) is worst 2 though its gate passes | Worst 1, since the chart warns "More fights may turn up" | The owner's golden rule (LN22). A stop counted on day 3 was unreachable, and the run met day 5 at 8 of 80 | Lower it in the fixer's round |
| 4 | Finding 6 (Drag in the first fight) is tuning data for T5, not this stage's | A finding for this fixer | The screen draws what the rules do. Foes' moves are T5's | Move it to this stage |

## Open

Worst first. Each waits on another lane or on Codex.

- `T7-scene-days` (gameplay): the scenes between fights (finding 1).
- `T7-car-words`, `T7-early-rod-ends` (gameplay): Coupling Rod's car words (finding 3).
- `T7-early-ahead-days` (harness): days ahead on the chart (finding 4).
- `T6-moving-ground` (harness), or the Theatre: a train that moves (finding 5).
- T5: Drag in every run's first fight (finding 6), as data.
- Codex: the Devil's repaints and the title's mark (findings 10 and 11).

## Left

- I did not reach Act 2, Act 3, a boss or the winning ending in play. I read them from p0's recorded frames only.
- I did not rerun the gate or the cold read. They are the fixer's.
