# T5 r6 p1: player-first-timer-a

Seat: a first-timer who has read only the front page. Game: delve (The King Below, re-themed after LN48), the probe
pack, Hard, played through `pnpm play:session` in the gameplay lane at 507ba8764. I played every turn myself.
Model runs started: none.

## What was played

| Run | Seed (dev index) | End | Lines | Fights |
|---|---|---|---|---|
| 1 | 1004903 (700) | **won**, Act 3 day 6, the King, HP 20 of 70 | 97 (1 refused batch) | 18 |
| 2 | 1004910 (701) | lost, Act 1 day 6, The Great Tor, turn 5 | 32 | 6 |

The play log, a line for each fight and each turn that mattered, with the reason, is in
`run/notes/T5-r6p1-player-first-timer-a.md`. The session folders, the raw screens (`<run>.out.txt`) and the
counting scripts (`count.py`, `lays.py`, `dmg.py`) are in my scratch folder,
`yard-trunk-lanes/delve/scratch/T5/r6/p1/player-first-timer-a/`. Both logs replay clean. Line numbers below are the
driver's `[N]`: `R1[N]` for run 1 and `R2[N]` for run 2.

Run 1 played what the screen pointed to: Drive Home with Cairns and other built things. I raised both copies of Drive
Home to roots-metal. Run 2 was a declared second route: tools and walls (Mattock, Chisel, Sledge, Topple, Brace). I
took no Drive Home or Cairn and raised none, but still laid the starter's Drive Home when it was plainly the best
play. Run 2 lost at Act 1's boss, as the owner's first run did (LN42).

## The front page

`game.json` names no wiki, so I built the pack's own wiki (`pnpm wiki:build --game delve`, into scratch). Its
`index.html` holds only the title, the hook and the links. Its "Start here" page (`differ.html`) has the headings
"What is standard" and "What is different" with nothing under either, and the index calls it "the 0 things that are
not". So the front page tells a newcomer nothing about the rules. Everything below was learned from the text screens
and from the forecast command, which the screen offers ("To see what a Work would do before you pay for it"). The
build also fails two of its own checks: the manual names The King, who is met only after Act 1, and rule 18 uses "no
longer". That rule is `light.salt` ("A light settles it, and it is no longer Ravenous"): a plain statement of
what the light does, which the check reads as the history of a rule.

## Mechanic actions used, and how often

Counted from the event lines of both logs (`count.py`, `lays.py`).

| | Run 1 | Run 2 |
|---|---|---|
| Works (turns) | 51 | 19 |
| Cards laid | 161 | 51 |
| Fights with a dig / ore dug | 12 of 18 / 68 | 5 of 6 / 15 |
| Arrivals told / came / "never came" | 24 / 11 / 13 | 4 / 2 / 2 |
| Second fires (Swing Through) | 22 | 4 |
| Cards laid over a standing thing | 6 | 2 |
| Spike rings (Struck Lode, Light the Room) | 32 | 0 |
| Wall mends / walls broken | 20 / 2 | 2 / 3 |
| Snap-backs taken | 1 | 5 (30 HP) |
| Foes stopped still (False Dawn) / shied from a light | 7 / 3 | 0 / 3 |
| Raises at the forge | 17 | 4 |

Cards laid, run 1: Drive Home 38, Cairn 27, Swing Through 21, Drystone Wall 15, Chisel 10, Pick 9, Hone 9, Struck
Lode 8, Lampstone 7, Mattock 6, False Dawn 4, Set a Prop 3, Light the Room 3, Read the Grain 1. Run 2: Mattock 7,
Pick 7, Cairn 6, Drive Home 6, Drystone Wall 6, Lampstone 5, Swing Through 4, Chisel 4, Brace 3, Topple, Sledge,
Hone 1 each.

Damage dealt by source, overkill counted (`dmg.py`): run 1, Drive Home 9,204 of 10,094 (91.2%), Light the Room 3.6%,
Chisel 1.9%, Struck Lode 1.7%. Run 2, Drive Home 44.4%, Mattock 31.4%, Chisel 9.2%, Sledge 7.5%, Topple 5.0%.

## Surprises: what I expected, and what the rules gave

The line for this lens is `front-page.surprises` in `yard/harness/targets.ts`. With an empty front page I met 12:

1. "At the end of the enemy turn 1 Starving Wolf comes in." and "Clear the room and 1 Starving Wolf comes in." on
   one screen. I expected two wolves. One came, when the room cleared, in the middle of the Work (R1[1]).
2. "Noise: 0 of 3. At 3 the dark hears you". A 4-ore dig at noise 0 printed "The dark heard you" at once, and a wolf
   was told (R1[2]). Only Struck Lode's text says that dug ore makes noise.
3. A Cairn to the left did not raise False Dawn ("Block 3: False Dawn fires." ... "takes 10", R1[23]), Struck Lode
   ("Struck Lode fires." ... "takes 3", R1[45]) or Topple (R2[24]). The tiers line says "A card's numbers grow with
   its tier", and the Cairn says "Every card to the right gains a tier".
4. Swing Through laid before a second Swing Through made Drive Home fire three times (R1[89]). I expected two fires
   or four.
5. In the Old Country a light laid in the same Work did not stop that turn's hidden hits: "Lampstone stands on block
   2" was followed by "King's Folk 2: you take 14. King's Folk 3: you take 14." (R1[66]). The screen said intents are
   hidden "until a light stands".
6. A hit that "stops it still" (False Dawn) did not stop the Tor's snap-back from the hits after it in the same Work
   (forecast at R1[26]). "Unless that hit fells it or stops it still" means only that one hit.
7. The boss falls and the fight goes on. After "The Great Tor 1 is defeated." a wolf was fought on turn 4 (R1[28]).
   The Mason died on turn 2 and an eel was fought for two more turns (R1[60]-R1[62]). The King died on turn 4 and
   King's Folk 3, 4 and 5 (179, 207 and 235 health) were fought for two more turns. They were woken by Light the
   Room's and Struck Lode's 2 noise a Work (R1[95]-R1[97]).
8. Two of the King's four moves did nothing: '"Blow: 19 damage twice, unless you have the shield that takes the
   King's first blow and mends 12, unless you have the bucket the King's menders patch him with" does nothing now: it
   would change nothing' (R1[91], and the same for Call Up His Folk at R1[92]).
9. "His Folk" was listed as a new lead with no action to follow it. A day later: "“His Folk” is gone: its case is
   already closed" (R1[72], R1[79]).
10. A Mender, whose intent is "not seen", opened with Hammer for 19 every time (R1[74], R1[89]). The screen lists its
    moves in order but does not say that a foe always opens with its first move.
11. A Lampstone beside the course does not count as a thing standing for Drive Home. At R1[27], with two Cairns on the
    course and the Lampstone beside it, Drive Home read as having two standing.
12. Hone gives its tier to the card after it even when that card is Swing Through, so the tier is lost (R1[59]).
    Swing Through laid before Hone fires Hone twice, which gives two tiers (R1[74]).

## Turns where one choice was plainly the only one

- The first fight, turn 1, in both runs: the same Work (Cairn, Lampstone, Swing Through, Drive Home) killed both wolves
  for 0 damage (R1[1], R2[1]). Every meadow fight's first hand held two or three built things.
- The day-5 pages: "Today you can only follow Bear in the Hill" (R1[21], R2[22]), and the same for Watch on the
  Shelf (R1[53]) and A Mender at the Wall (R1[87]).
- R2[32]: the forecast showed every line ending at 0 HP. The turn's choice was gone two turns earlier, at R2[28].
- An obvious single kill: R1[3], R1[18], R1[24], R1[29], R1[77], R1[90], R2[16], R2[25].

## Rules I read twice

- The two "comes in" lines above, and "The last of them are in: beat the 1 standing to win the fight" printed
  beside "A Starving Wolf (16 health) is coming" (R1[2]).
- The noise line, which changes the size of the next arrival as the meter fills ("a Starving Wolf (21 health, each hit
  2 harder) wakes").
- "Exhausted: 2" when nothing was spent: it counts the Cairn on the course and the Lampstone beside it.
- Drive Home's "and so on" past four standing. Five and six standing gave 510 and 924, and no screen states those
  numbers.
- The King's nested "unless ... unless ... does nothing now" line.
- "Hesitate" as an intent, beside the screen's "loses its next move".

## The forks: what the job reads, what my play favours, and the routes each arm leaves

The job (`jobs/T5/r6/p0`, 20 dev seeds, 40 for fell-light) was read for this table after play.

| Fork | State | Job, r6 | My play favours | Turns, and the routes each arm leaves |
|---|---|---|---|---|
| fell-turn | closed (flat-wall-leaves) | As decided, (a) 49.96% and (b) 4.52%: both of LN23's lines now hold. fell-five-blocks gives (a) 58.12% and (b) 2.34%, 8.2 points higher on (a), past the job's interval of about 7 points. | **as-decided (four blocks)** | At four blocks every meadow Work used all four: Cairn left, Swing Through before Drive Home, and the face last. That forced a choice between a dig and a kill (dig refused R1[13], R1[24]; taken R1[17], R1[26]). Five blocks give Drive Home one more standing thing and let a dig and a kill happen in one Work. By the direction's words five blocks wins, but LN43 keeps Act 1's curve as the owner approved it (run 2 lost here, as he did). Routes: four blocks asks the Drive Home route to give up the dig. Five blocks feeds Drive Home a stander and gives the tools route room. |
| fell-light | closed (lamp-free) | No arm meets the direction. As decided the light costs 6.41 health more than a Brace in its slot, and -0.03 against never laid. lit-takes-a-tier gives +2.76 and -0.34. | **lamp-free**, with the direction still unmet | The light's value in my play was a lost move from a night thing in the dark: wolf 2 at R1[1] and R2[1], and two wolves at the Tor (R1[26]-R1[27]). Lamp-free freed the block for the next Work's stander. Kept on its block (lamp-keeps-its-block), the Lampstone would be one more stander for Drive Home, which feeds the dominant route. In the Old Country a light laid that Work did not answer the turn-1 hits (surprise 5). |
| spike-bill | **open** (variant ring-and-a-half) | Each spike's bill is below zero in every arm: as decided -2.5 to -3.55, ring-and-a-half -0.85 to -2.05. spike-two-blocks drops three spikes' acts cleared below the Pick's 55%. | keep it **open**: the Fell cannot show the bill | The bill landed in Act 3, in Works and arrivals rather than health. Light the Room and Struck Lode rang 2 noise a Work and woke King's Folk at 179, 207 and 235 health after the King fell. That kept the last fight going two more turns (R1[94]-R1[97]). Every spike is a standing thing, so each one also feeds Drive Home. Its run in order belongs to A2 (LN29). |
| walls | closed (guard-first) | A wall stands in 38.0% of turns against 32.8%. The mason's fights run 5.67 turns against 5.84. | **as-decided** | Brace before a wall worked as the screen said: 18 Guard took two Shards before the wall did (R2[14]). |
| won-fight | closed (as-decided) | 10.4% of dig turns win the fight; 0.096 health to arrivals for each ore. | as-decided; the measure undercounts | No dig ever came on the winning turn, because the face fires last. The free dig is on the turn before the win. In run 1, 13 of 24 told arrivals "never came" because Drive Home ended the fight within one or two turns of the dig. |
| seam-pay | closed (as-decided) | Part 17.7%, whole 28.5%, none 53.8% | **as-decided** | A Mattock took a seam whole (R1[32], R1[40], R1[50]). A lone Pick took part (R2[7]). |
| course-length | closed (as-decided) | Salt: budget 2.39%, order 23.8%. Hall: 0.61%, 43.3%. Better on both than four-four-five. The beam's share still falls (80% against 90%). | **as-decided** | Six and seven blocks in Act 3 filled with standing things, and the hand then laid Drive Home over one of them (R1[84], R1[95]). Routes: a longer course raises Drive Home's count, so four-four-five is the arm that would hold it back. It is worse on both of its own measures. |
| draw | closed (as-decided) | The blocks bind in 64.6%, 52.5% and 54.1% of turns at four, five and six blocks, and the hand is never short. | **as-decided** | Hands of seven to nine cards against two to four free blocks. The blocks bound in every turn I played. |
| dig-price | closed (forge-cheaper) | As decided, the best policy takes 80% (Fell), 54% (Salt) and 4.7% (Hall), all strictly between none and all. | **as-decided** | I took the dig on quiet turns (R1[2], R1[32], R1[40], R1[50], R1[66]) and refused it when the kill was on (R1[13], R1[24], R2[21]). Roots-metal ore raised Drive Home to 24, 72, 144 and 240: the ladder's last step doubles. |

Routes, across the arms. On the current tree every arm leaves one route winning: Drive Home counts every standing
thing, and every other route builds standing things (Cairns, Hones, walls, spikes, a Lampstone for its Work). The
starter holds three of them. So Drive Home reaches its height beside any route's pieces, the case LN44 names. In
my two runs the tools route without it lost Act 1's boss. No rare reached the tools route before the Tor: rares are
offered only on a boss's reward (R1[29], R2 none), while Drive Home is in the starter. No fork's arm changes this.
It belongs to A3 (LN44, LN63).

Promises the plan made that play broke: light on the meadow saves no health against a Brace (the job, every arm). In
the Old Country "until a light stands" does not cover the turn the light is laid (surprise 5). The tiers line says a
card's numbers grow with its tier, which is untrue for False Dawn, Struck Lode, Topple and Light the Room (surprise
3).

## Findings (worst first)

None has a regression test: this seat changes no code (brief, "Paths"). Each fix needs its own test.

- **F1 (4). Drive Home carries every run.** 91.2% of run 1's damage. With two Cairns and a wall standing it killed
  Act 1's elite on turn 1 (144 against 86 health, R1[13]). It killed Act 2's elite on turn 2 (340 against 248,
  R1[46]) and the Mason on turn 2 (240 twice against 413, R1[60]). It killed the King with 510 (R1[95]). Without it
  invested, run 2 lost Act 1's boss. Placed at A3 (LN44, LN63).
- **F2 (4). Hidden first turns in the Old Country cost 80 of run 1's 102 Act 3 health:** 28, 19, 14 and 19 on turn
  1 of four fights (R1[66], R1[74], R1[81], R1[89]). A light laid that turn did not prevent it, and Guard does not
  stop hidden hits. This is hiding with no answer the player can choose (LN43, LN53; A1 and A2).
- **F3 (3). The fight runs on after its boss falls, and spikes' noise makes it longer.** Three told King's Folk came
  after the King fell, each larger than the last (R1[95]-R1[97]). Placed at A1 (LN55) and A3 (LN30).
- **F4 (3). The King's moves do nothing with the kit, and the line that says so is unreadable** (surprise 8). Only
  the Great Blow (52, reaches past walls) was live. Placed at A4 (LN45, LN54).
- **F5 (2). The tiers line promises a growth that four cards lack** (surprise 3). The words are the course module's,
  `games/delve/mechanics/course/words.ts`, in this lane.
- **F6 (2). The first game's board shows through.** It has leads, "Open until day 5", "Cold: vanishes", "its case
  is already closed", a lead listed with no action (surprise 9) and day-5 pages with one choice. Placed at A1
  (LN28, LN46).
- **F7 (2). "Exhausted: N" counts standing things, "The last of them are in" is printed while an arrival is told,
  and "intends Hesitate" is shown.** Harness HH closed the chassis side (ask T5-chassis-text). It waits on delve's
  modules stating `standing`, `coming` and `hesitates` (LN38, LN40; A1).
- **F8 (2). The front page is empty and the pack's wiki build fails two checks** (above). This belongs to W1. The
  rule-18 failure goes away if the sentence is reworded ("so they stop being Ravenous") or if the check stops reading
  "no longer" as rule history.
- **F9 (1). Smaller items, all A1's:** gold has no use (569 unspent at the end of run 1); "The run is won." is the
  whole ending; Set a Prop is offered on the meadow (ask T7-prop-on-fell); the Lampstone's text speaks only of "the
  meadow" in every place (asks T7-lamp-words, T7-lamp-place).

## What felt strong, what felt flat

Strong:
- A full course laid over in the King's fight. Drive Home went over the wall on block 3 (510, the King dead), and a
  second Drive Home went over the Cairn on block 7 (660) (R1[95]). Later, Swing Through went over Struck Lode for 440
  twice (R1[97]).
- False Dawn against several night things, all stopped for a turn (R1[40]).
- Swing Through on a Mattock on the face: the first fire dug the seam out and the second hit for 50 (forecast
  before R1[82]).
- The forecast. It made every Work a puzzle I could check before paying for it.

Flat:
- Turn 1 of the first fight is the same Work every run.
- Overkill. Single hits of 204 to 924 on foes with 94 to 413 health. Once Drive Home has four standing things,
  nothing else on the course matters.
- The day-5 pages with one choice, and the boss fights opening straight after the midpoint.
- Act 3's turn 1: damage taken with nothing to decide.

## The gate (by hand): "each fork has a named measure and direction; at most two forks stay open"

- *Each fork has a named measure and direction:* all nine forks in `yard/games/delve/bible/forks.json` have both. I
  give each one the arm my play favours, with turns, in the table above.
- *At most two forks stay open:* one is open, spike-bill (variant ring-and-a-half), and on play I would keep it open:
  the bill lands in Act 3, where the fork's population does not look. Two closed forks need the referee's eye.
  fell-turn moved past the job's interval toward five blocks, and I favour keeping four (LN43). fell-light's
  direction is unmet in every arm.

## Kept from the last round

Round 5's result was a fix round with no player seat. I kept its base: the forks as `forks.json` closes them. I
changed nothing, and I read each fork again on the r6 job and on the re-themed pack (LN48, LN50).

## Done and open

Done: two runs on Hard, one won and one lost at Act 1's boss, each turn that mattered logged with its reason. The job
was read and every fork was given a play-backed arm. Findings F1 to F9 are filed above.

Open, for this stage's fixer: F5, the tiers line, in this lane's words. Every other finding belongs to a later stage by
its late note (A1, A2, A3, A4, W1), and is listed in my result's `left`.
