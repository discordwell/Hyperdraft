# T7 r2 p0: looker, rules

Stage T7 (the slice) of `last-train` (*Last Train*), round 2. Lens: the rules and the owner's rows. Does the slice do
what they say? I changed no code. Paths are from the lane's root (`yard/...`, `docs/...`, `art-runs/...`) or the run
folder (`run/...`).

**In one line.** Round 1's fixes in this lane hold on screen: the intro now names Daisy and her lot number, a fight's
closing line is on its reward, HARD names the Ear Tag, and HIGHBALL says its word. The core mechanic still does what
its rows say. Three new defects show what a step does without a page saying it:

- The act seam is not drawn. Act 1's boss reward goes straight into Act 2's first fight.
- The Hangman's hook makes his engine 3 Strength stronger for each car it holds, and no page says so.
- Open Her Up's "Highball" tooltip gives the HIGHBALL control's cost and timing. The card's face leaves out the Cinder
  its play throws.

The story between fights, the chart a route can be planned on, and a moving train are still open. Each waits on its
ask. Nothing stops a player.

## What I looked at

- **The build.** The lane at `0ffc3a445`, clean: round 1's tree as its checkpoint committed it, with the trunk merged
  in. Since round 1, only core code for other games' asks and `yard/games/last-train/release.json` changed. Last Train's
  content, mechanics, bible and client did not change.
- **How I played.** Built and served with `pnpm yard play --game last-train --build`. I played by mouse in one headless
  browser held in the machine's browser slot. The console logged no error, only WebGL read-back warnings from my
  screenshots. The browser and my server are closed.
- **1440 by 900, Regular, one run.** I played this route and won Act 1, then stopped:
  - Title, three intro screens, the Yard Gate: lay, play, highball, Cinders.
  - The reward (Double Shift). Day 2 went straight into the Heelers (one way on).
  - The reward (Open Her Up), the chart on day 3, the shop (Salvage Crew, Hot Box).
  - Day 4: the chart, then the Rustlers (the midpoint).
  - Day 5: Water. Day 6: the Hangman Express, beaten at 6 health.
  - The boss reward (Runaway Boiler), then Act 2's first fight, the Rail Gang.
- **1024 by 768, Hard.** Title, new run, the intro, the Yard Gate. I ended every turn until Daisy fell, then saw the
  losing ending.
- I read every tooltip on the title, new-run, fight, reward, chart and shop pages. I read the run's narration after
  each step.
- **Read beside the play, without trusting either:**
  - Round 1's recorded frames: the Devil's fight, the winning ending.
  - The gate's verdicts: `run/verdicts/T7.json`.
  - The stage samples: `run/results/T7/r1/p1/stage-sample.json` and `run/results/T7/r1/p0/stage-sample-early-slice.json`.
  - The art handoff (`run/art-handoff.md`), the bible, and the content and client sources each finding names.

## Findings

Worst first. No finding stops play.

| # | Worst | Row | Finding | Whose |
|---|---|---|---|---|
| 1 | 2 | B5.14-scene-shown, LN210 | The act seam is not drawn: from the boss reward the run goes straight into Act 2's first fight | gameplay (`ACTS` closing and opening); this lane (the act card) |
| 2 | 2 | B5.29-page-says, LN172 | The Hangman's hook adds 3 Strength to his engine for each car it holds, and no page says so | this lane (`client/table.tsx`) |
| 3 | 2 | B5.29-page-says | Open Her Up: its "Highball" tooltip says "pay 2 energy as you end your turn", and its face leaves out the Cinder its play throws | gameplay (`T7-early-highball-words`); this lane (the card's tooltip) |
| 4 | 2 | B5.14-scene-shown, LN210, LN275 | The story's scenes between fights still never play (round 1, finding 1) | gameplay, `T7-scene-days` |
| 5 | 2 | LN22, L20 | The chart still cannot be planned on: a stop today shuts tomorrow's stops, and the day before does not say so (round 1, finding 4) | this lane (`client/chart.tsx`); harness, `T7-early-ahead-days` |
| 6 | 2 | B5.29-page-says | Coupling Rod's car words (round 1, finding 3): not retested, nothing it rests on changed | gameplay, `T7-car-words`, `T7-early-rod-ends` |
| 7 | 2 | LN221 | The train stands still on a still ground (round 1, finding 5) | harness, `T6-moving-ground` |
| 8 | 2 | LN215, LN224 (tuning) | Drag still switches the train off in every run's first fight (round 1, finding 6) | T5, data, `T7-expert-loses` |
| 9 | 1 | (play) | At 1024 by 768 the intro's last CONTINUE still stands on END TURN, and a fourth press ended turn 1 | harness, `T7-intro-continue-press` |
| 10 | 1 | LN305, LN312, LN313, LN310 | The title's mark is still a lightning bolt, and nothing in the handoff asks for it to go. CowTrain's mark is on no engine | this lane (`art/tables.ts`, the handoff); Codex paints |
| 11 | 1 | L58, LN279 | The Devil still wears Act 1's rose: intro screen 3, the losing ending, and Act 3 | Codex, `run/art-handoff.md` |
| 12 | 1 | B5.21-words | The Hangman's closing line speaks of writing a word that no page has shown | gameplay (bible) |

### 1. The act seam is not drawn (worst 2)

- **What I saw.** I beat the Hangman Express and took Runaway Boiler. The next page was the Rail Gang's fight, day 1 of
  Act 2:
  - No closing scene, no act card and no opening scene.
  - No chart was drawn.
  - The heal to full happened unseen.
  - Only the narration said "ACT TWO: THE STEERWORKS."
- **What the story says.** `yard/games/last-train/bible/story.ts` (line 582) gives the seam from Act 1 to Act 2 as:
  1. The boss's close.
  2. The rewards.
  3. *Till the Cows Come Home* (`a1-close`).
  4. The heal.
  5. The act card "Act Two: The Steerworks".
  6. *Slag Flats* (`a2-open`).
  7. The cab with the act's chart pinned up.
  8. The first fight.
- **The row.** B5.14-scene-shown holds an act's closing and the next act's opening "stated and drawn the same way".
  `screen.scene-shown` passes because it reads "0 scenes declared by row and at the acts' seams".
- **The cause.**
  - `yard/games/last-train/content/fights.ts` `ACTS` declares no `closing` or `opening`, so core's `actEnded` and
    `actStarted` carry no panels.
  - The client draws a seam only from its panels (`client/engine.tsx` and `client/facts.tsx`, the seam), so the act's
    name that `actStarted` carries is never drawn.
  - Codex has already painted `panel.act3_open`, and no page shows it.
  - `T7-scene-days` asks for the scenes by day. It does not name the seams' closings and openings.
- **Whose.**
  - Gameplay: `ACTS` closing and opening from the bible's seam scenes.
  - This lane: a card for the act's name, which `actStarted` already gives.
- **See it again.** Win Act 1 on Regular and take a card at the boss's reward. The next page is the Rail Gang.

### 2. The Hangman's hook adds 3 Strength for each car it holds, and no page says so (worst 2)

- **What I saw.** On the Hangman Express's turn 1, the Hook Car's intent said "Hook the Back Car: hooks your rear car off
  the train." Flatcar 2 then said "Car lost: Hook Car hooked it off the back of the train. Brace rides with the hook until
  it falls."
- **What the engine did.** The narration: "The Hangman's hook takes Brace from flatcar 2. Hook Car: The Hangman Express
  has Strength +4."
  - His Strength went from +1 to +4. His next hit showed 9 where 6 was due.
  - When the Hook Car fell, his Strength dropped by 3, and his next hit was 3 lower.
  - The rule: `mechanics/train/foes.ts` (line 202), with `hangmanStep` 3 in `mechanics/train/tuning.ts`.
- **What no page says.**
  - The Hook Car's intent, the lost car's tooltip and the Strength chip ("Each of its hits deals that much more.") say
    nothing of it.
  - The train's rules text in `mechanics/train/words.ts` does not say it either.
  - So the fight's main choice, to kill the Hook Car first to weaken the engine, cannot be seen.
  - LN172 holds every count the fight shows to one a player can explain. LN286 (placed at T4) already names the hook's
    count as not stated in any sentence.
- **Whose.** This lane writes the hook's clause (`client/table.tsx`, line 220, "hooks your rear car off the train").
  The clause can say the engine hits 3 harder while the hook holds the car, with the number taken from the module's
  tuning.
- **See it again.** On the Hangman Express, couple two cards, end the turn, and compare his Strength chip before and
  after the hook.

### 3. Open Her Up: its "Highball" tooltip says it costs 2 energy, and its face leaves out the Cinder (worst 2)

- **The face.** "Play: Highball now: the whole train runs again and clears the Drag."
  - "Highball" is underlined. Its tooltip is the rule `train.highball` from `mechanics/train/words.ts` (line 257): "pay
    2 energy as you end your turn, and the whole train runs again ... Each car that ran throws a Cinder onto your next
    draw."
- **What the play did.** On the Hangman, with one car coupled:
  - It cost its own 1 energy. The turn went on, and car 1 fired at once.
  - At the whistle the narration said "Highball: the whole train runs again, 1 car ... 1 Cinder will land on your next
    draw". A Cinder was in the next hand.
- **Where the pages disagree with the engine.**
  - The tooltip on the face gives a cost and a time the card's play does not have.
  - The face itself never mentions the Cinder the play throws.
  - The card's own tooltip ("Its highball runs the car coupled now...", `client/fight.tsx` `playLine`) does not mention
    it either.
  - `T7-early-highball-words` covers only "the whole train".
- **Whose.** The face and the rule's words are gameplay's: widen `T7-early-highball-words`. The card's tooltip is this
  lane's, and it can say the Cinder now.
- **See it again.** Take Open Her Up. Couple one card, play Open Her Up the next turn, and end the turn. Read the
  narration and the next hand.

### 4. The story's scenes between fights still never play (worst 2)

- None of these played:
  - *Who's Driving?*, where Clinker would bring himself in.
  - *The First Switch*.
  - *The Devil Rides Up*, at the Rustlers on day 4.
  - *The Back Car*, before the Hangman.
- Clinker still speaks the first fight's opening line without having been met. The content still declares no scene.
- The bible's LN275 and LN276 mends are in place (`test/story.test.ts`), but they cannot be seen.
- This waits on `T7-scene-days` (gameplay). It is round 1's finding 1, unchanged.

### 5. The chart still cannot be planned on (worst 2)

- **Day 3.** Each of days 4 and 5 said: "It can still hold: The Brand Inspector, hard fight (open till day 5); a stop at
  the water tower, the engine shed or the shop (2 left this act). More fights may turn up by then."
- **Day 4.** I took the shop on day 3. On day 4 the stops were shut, with the reason "No stopping two days running", and
  the Rustlers appeared, fixed to day 5. The reason is new since round 1.
- **What is missing.**
  - Nothing on day 3 said that a stop today shuts tomorrow's stops.
  - The client's own reading of the days ahead (`client/chart.tsx` `daysAhead`, `waysLine`) knows this rule (line 750
    maps it), but neither today's stop choices nor the day-ahead tooltip says it.
- **The rows.** L20: a choice says what it will ask for. LN22: a route through the act can be planned.
- **Whose.**
  - This lane, now: say on a stop choice that it shuts tomorrow's stops, and say it in each day-ahead line.
  - The harness: the rest, under `T7-early-ahead-days`.

### 6 to 8. Carried, unchanged

- **6. Coupling Rod.**
  - Its car says "Swap two carriages. Activate both." even on flatcar 1, where nothing swaps.
  - The client still shows the face's words (`client/table.tsx` `carWords`, a stand-in naming `T7-car-words`).
  - The module did not change, so I did not lay it again.
- **7. The still train.**
  - The ground, the sky and the wheels do not move, and there is no smoke or sparks.
  - `packages/shell` did not change.
  - It waits on `T6-moving-ground`, or on the Theatre (LN368). No note names the Theatre's commit, so the renderer slot
    rightly stays open.
- **8. Drag in the Yard Gate.** On turn 2 the Yard Bull's Drag 2 switched off both of my cars: "The train runs, and no
  car fires."
  - **A dull stretch.** In the Rustlers' fight a boarded car sat out and was then knocked loose. After that, a lone
    Salvage Crew fired for three turns and did nothing. Starter decks in Act 1 leave the train idle.
  - This is data for T5 (LN224), not a screen fault.

### 9. At 1024 by 768 the intro's last CONTINUE still stands on END TURN (worst 1)

- CONTINUE spans x 817 to 922 and y 696 to 740. END TURN spans x 888 to 1008 and y 648 to 752.
- On the Hard run I pressed at x 905, y 718 four times. The fourth press, a second after the intro closed, ended turn 1
  with nothing played: "2 more Drag on the line. Yard Bull hits for 5".
- This waits on `T7-intro-continue-press` (harness).

### 10. The title's mark is still a lightning bolt, and nothing asks for it to go (worst 1)

- **The title.** `logo.last_train` is still italic letters with a lightning bolt.
  - Round 1's fixer wrote new words in `art/tables.ts`: an engine's front with cow's horns.
  - The handoff lists `logo.last_train` only under "Added". It already has a final, so "Still to paint" leaves it out.
  - Nothing in `run/art-handoff.md` tells Codex the bolt is to go. The `char.devil.*` repaints, by contrast, are listed
    under "Its words changed".
- **CowTrain's mark.**
  - LN310, as LN313 corrects it, puts CowTrain's logo where the railway would paint it.
  - `char.engine.idle`'s words name no such mark, so the stolen engine never carries one.
  - CowTrain and CowTrans stand only on the title page.
- **Whose.** This lane's art tables and handoff; Codex paints.

### 11. The Devil still wears Act 1's rose (worst 1)

- Intro screen 3 and the losing ending show the Devil in a raspberry waistcoat and saddle under Act 1's rose sky.
- Round 1's recorded Devil fight in Act 3 shows the same waistcoat and no frock coat.
- The repaints are in the handoff, under "Its words changed", and are not painted yet. Codex's (L58, LN279).

### 12. The Hangman's closing line reads cold as nothing (worst 1)

- The reward after the Hangman: "CLINKER: That'll be 'empty'. He's never had to write that before."
- No page shows the Hangman keeping a tally or writing anything. His one line is "In this country we hang horse thieves,
  and that goes for the iron horse." A reader who has seen only the game cannot tell what "empty" is written on
  (B5.21-words).
- Gameplay's bible line, for the cold read.

## Read against the owner's rows

| Row | Holds? | What I saw |
|---|---|---|
| LN210 | Yes | Three intro screens give the owner's three sentences word for word, with the Devil's desk between: "Name?" "Daisy." "...lot nine hundred and four" |
| LN211 | Yes, thinly on cards | Pen Ultimate, Cud Junction, Lowing Bend, Hornswoggle Siding, Tally Point, the Cash Cow, Yard Bull, Heelers, The Steerworks. The cards pun little, as in round 1 (data for A3) |
| LN214, LN218 | Yes | A hand card is played on a foe or the open ground, or laid on a free flatcar. Yard Gate turn 3: a deck of 12 drew from 8 with 2 coupled and 2 Cinders drawn |
| LN215 | Yes | Cars fire from flatcar 1 back at the whistle and at each turn's start. Double Shift on flatcar 2 fired car 1 again inside its own turn |
| LN216 | In part | Salvage Crew coupled and fired. Alone it drew nothing, as its words say |
| LN219 | Yes | Drag on the line, a Rustler aboard car 1, Heelers nipping the rear car, the Hook Car taking it. A car hit is named in the foe's plate tooltip only (first-timer 1, `T7-early-named`) |
| LN220 | Yes | The Hangman Express's Hook Car takes the rearmost car. Finding 2: what it does with it is unsaid |
| LN221 | No | Finding 7 |
| LN222 | Yes | Each coupled card's piece stands on its flatcar. A boarded car shows its foe on it. A hooked flatcar shows the hook |
| L20, LN22, B5.27-run-page | In part | The chart is a railway map of the Low Country with the ways taken, open and shut, and each choice's kind, mark and pay. Finding 5 |
| B5.24-harder-shown, LN379 | Yes | The Brand Inspector is marked hard with its fitting and 30. Day 2's one way went straight to its fight, and no page drew one option as a choice |
| LN294 | Yes | Money in the bar on every page I saw: the intro, the fights, the rewards, the chart, the shop, the water panel and the losing ending |
| L61, L61-dress | Yes | The gauge for energy and the whistle for END TURN. HIGHBALL now says its word |
| L74 | Yes | Intents are a glyph and a number, statuses are chips under their owner, and sentences sit behind a hover. The Hook Car's intent has no number |
| B5.14-scene-shown | No | Findings 1 and 4 |
| B5.24-intro-pictured | Yes | Three screens. The second is a stand-in drawn in code until `panel.devil_desk` is painted |
| B5.29-page-says | No | Findings 2, 3 and 6. HARD's tooltip now matches the economy (Hard heals 3 after a fight against 6, and 90% between acts) and the Ear Tag |
| LN304, LN308 | Yes | CowTrans in the Yard Gate's and Rail Gang's openings and on the title. CowTrain scrip at the shop and on the title |
| LN311 | Yes | The title and the new-run page say Last Train |
| LN305, LN312, LN313, LN310 | No | Finding 10 |
| L58, LN279 | No | Finding 11 |
| LN371, LN374, LN375 | Yes | No picture batch was painted. Stand-ins are the desk and the card-as-crate. The logo keys are wired by name, and ash is #BCA2FA |
| LN330, LN342 | Yes | The samples list engine, `car_<slug>` or `car_empty` by place, `car_caboose` and `player`, at 1440 by 900 and 1024 by 768. A pose beat with the card's slug comes before each hero or car attack. Multi-target and multi-hit beats appear only in `stage-sample-early-slice.json` (`T7-sample-reach`) |
| LN328, LN368 | Yes | No Theatre commit is named, so the renderer slot stays open on the 2D stage |
| LN357 | Yes | `yard/tools/research/refs.py` is there. The research's `sources.json` has its families list, and no `measure_refs.py` remains |

## Late notes

I read the file at the start, at each append to my notes, and before this report: 59 rows, LN209 to LN405, unchanged
since my first read. My result lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Finding 1, the act seam, is its own finding at worst 2 and is not folded into round 1's finding 1 | One finding for all the story | The seam is a different declaration (`ACTS` closing and opening, not scenes by day), part of it is this lane's (the act card), and `T7-scene-days` does not name it | Merge it into finding 4 in the fixer's round |
| 2 | Findings 2 and 3 are worst 2 | Worst 1, since play goes on | Each hides what a step does from the choice it drives: kill the Hook Car first, and spend 1 energy now or 2 at the whistle | Lower them in the fixer's round |
| 3 | I filed no ask. Each finding names the lane whose fix it is, and the fixer files what this lane cannot do | File the seam's ask to gameplay myself | I change nothing, and the fixer owns this round's asks | File it in the fixer's round |
| 4 | I did not lay Coupling Rod again | Replay round 1's case | The mechanics, the client and `T7-car-words` are unchanged since round 1 | Replay it |

## Open

Worst first.

- Finding 1: the act seam (gameplay's `ACTS`; this lane's act card). No ask names it yet.
- Finding 2: the hook's Strength (this lane).
- Finding 3: Open Her Up's words (`T7-early-highball-words`; this lane's tooltip).
- Finding 4: the scenes (`T7-scene-days`).
- Finding 5: the chart (this lane's day-ahead words; `T7-early-ahead-days`).
- Finding 6: Coupling Rod (`T7-car-words`, `T7-early-rod-ends`).
- Finding 7: the still train (`T6-moving-ground`).
- Finding 8: Drag in the first fight (T5, data).
- Finding 9: the intro's CONTINUE (`T7-intro-continue-press`).
- Finding 10: the title's mark and CowTrain's mark (this lane's tables and handoff; Codex paints).
- Finding 11: the Devil's rose (Codex).
- Finding 12: the Hangman's closing line (the cold read).

## Left

- I did not play Acts 2 or 3, a hard fight, a Berth or the engine shed in this round. I read the Devil and the winning
  ending from round 1's frames.
- I did not run the gate, the input loop or the cold read. They are the fixer's.
