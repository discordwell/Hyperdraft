# acts-check: the three-act run, checked without trusting its builders

**The goal.** The owner, 2026-12-06: "I'd like you to go ahead and start building the next two acts just so I can see how they all fit together." The acts runs built Act 2 (Dry Work) and Act 3 (The Long Night) on the encounter model, painted them and put them on screen (`yard-acts`, 0e702c3c to 442ab4af). This check tests that work against the owner's sentences in BRIEF 1.4 and 5.2 to 5.4, the story bible and run-whole.md. It started at 442ab4af. Labels: **measured** (read off a run or a file named here), **inferred** (reasoned from one), **guess**. Scratch tools and raw outputs are in the session scratchpad's `ac/`; progress is in `acts-check.notes.md`.

## What holds

- **The run holds together, engine-side** (measured). The fire census at the build's size (1,500 encounters and 150 runs each for random and greedy, 40 T2 runs, Tier 0 deep on every step) found 0 crashes, 0 stalemates and 0 problems. `pnpm game` is green (142 files, 3,036 tests), and `pnpm game:soak` is green apart from the trace digest, which this check's one fix changes and re-records.
- **The whole run can be won, and it ends as designed** (measured). The expert's won seed (1056031) replays to "The run is won." with the Ledger, Dot's doorstep line ("It's four dollars, Ma. It's what there is.") and the last image chosen by *joe_put_down*. The screen draws all three panels and Room 9's win (`shots/acts/act3/28` to `31`).
- **The cross-act reads I met in play did what their words say** (measured):
  - *letter_found* started the Hill Account's deposit books at 1 of 4 and turned Ashworth's first intent into Hesitate.
  - *lapel_lamp* started *Serve the subpoena* at 2 of 4.
  - *survey_read* started the valve wheel at 1 of 3, and the expert's run went to the Spur.
  - *payroll_figure* started Sluice's payroll book at 2 of 4.
  - The census sets every flag but *october_struck* in some whole run.
- **The story reads as one story** (measured in play). The run moves from Fenn's line on the Act 2 card, to Strand's warning and Dot's "Nobody looks for girls like me, mister.", to Hale on Rosa's radio, the chairman's "Three Hales up there. Family resemblance, they say." and Augie's "Rich men who like the old lamps." After that come Dunne's day-9 bounty "Dunne thinks Augie Sloane has the book", the twist told as Sluice closes, "Dot has walked up the Hill" on the Act 3 card, "Dot kept page eleven. A gentleman walked her up the Hill." as the Reading Room closes, and Dot's "They take who nobody looks for. I won't be taken." on the dais. Every Act 2 and 3 case opens on a line before turn 1.
- **The growth Rewrites read well in play** (measured). The Bouncer's Bar the Door and the Bookkeeper's Cook the Books show the step growing. Killing the Bookkeeper pre-fills his step. Killing him before he cooks leaves the step as plain book, which is a real choice.

## Defects, worst first

1. **Fixed: wave arrivals of growth enemies hushed nothing** (measured; d8434ddd).
   - Rule 142 says "an enemy that arrives during the encounter takes the step named for its case's first enemy of that type". The summon op did that, but `engine/waves.ts` gave a wave's enemy only its own slot's step, which is none for 26 wave slots.
   - Nearly all of them are Act 3's last-wave Ushers: the Man in the Rain, the Reading Room, Stop Press, Shell Game, Two Drunks, Paddy Wagon and Last Car, plus the Bag Man's Bouncer.
   - In play, the Man in the Rain's two last-wave Ushers showed "Hush ... does nothing now: it would change nothing", so the act's harder late wave spent half its turns idle.
   - Fixed in the engine, with `content-noir/test/wave-growth-step.test.ts` (it fails before the fix). The trace was re-recorded (9 of 101 items changed).
   - The fix makes Act 3 somewhat harder, which is the direction the act-damage target wants. Every first-pass number below was measured before it.
2. **Act 3 costs the expert less than Act 2, and the confirm seeds sit below the dev numbers** (measured, 200 confirm seeds, before fix 1).
   - Act damage was 45.6, 90.1 and 71.5 across the three acts; the build reported 44, 87.5 and 83.4 on dev seeds. Act 3 is 19 HP under Act 2, a wider gap than the build reported.
   - The expert wins 6%, not 11%. It reaches the Act 3 boss 28%, not 42%, and dies at the Act 2 boss 47 times, not 35.
   - The build tuned on dev seeds, so the drop is the gap between tuning and confirm seeds (inferred).
3. **The ordering "each weaker preset survives less at every act" fails at the tail on confirm seeds** (measured). The newcomer won 2 of 200 and the mid preset 1. Both reached the Act 3 boss 3% of the time. The numbers are small, but the build's claim does not hold as stated.
4. **Fenn's twist never reaches the log** (measured). run-whole R1 station 4 says Fenn's sale of the book to "the Dunne people" is told "on Act 2's act card (R8) and in the log". Only Acts 2 and 3 have `told` lines, so the Ragman's death logs only "Case closed", and a player starts Act 2 never told that the Dunne people bought the book. This is content in Act 1's files, so I left it for the retune's merge.
5. **Dot's hair changes colour** (measured on the frames).
   - The bible gives her "self-hacked red hair", and the Jungle's lead says "a red-haired girl".
   - Her coat-check figure, used at the Bell and again in the Reading Room, has black hair.
   - Her League-coat figure on the dais and the doorstep panel have red hair.
   - It is one character, drawn two ways an act apart.
6. **Lead order can contradict the story** (measured, run 2).
   - Union Hall, the day-4 midpoint, says "After the cave-in on Section Four, Local 12 votes tonight".
   - Section Four's lead can arrive later. In run 2 it arrived on day 6 and said the heading "came down at six this morning".
   - When the hall is played first, its own text has the vote happen before the cave-in. Section Four should be offered by day 3, or the hall's text should not depend on it.
7. **The elite that killed me: Ashworth's Mirrors** (measured in play; a design choice for the report).
   - At 50 HP, with a deck that had passed Act 2, the room grew to 6 enemies by turn 5: two Lamplighters, the Masked Guest, Ashworth, and two Guests from Below arriving while Ashworth "turns away" with 18 Block.
   - Incoming was 46, then 31, then 63.
   - The expert loses 10 of 79 there (25.2 HP, median 10 turns). The Reading Room kills it 34 times in 100 and the Spur 34 in 41.
   - Act 3's deaths come from three rooms, while its ordinary cases cost 7 to 19 HP each.
8. **Sluice Gate Nine's Defeat is a long single-target race** (measured in both runs).
   - The gate closed on turns 2 and 3, and then Dunne still had 193 and 192 HP.
   - Run 1 died on turn 7 with Dunne at 16. Run 2 killed him on turn 9 at 15 HP.
   - The rival "water rises" result rewrites step 2, which the flags had already filled by turn 1 in both runs, so its result did nothing (rule 45). The meter mattered only through the flood's damage.
9. **The quiet beat of Act 3 passes in silence** (measured). Saying Joe's name ends with "The man in the rain 1 flees." The "Man in the Rain" frame paints no rain (the jungle plate graded plum, `act3/04`), though the Raid Wagon and Paddy Wagon frames have it.
10. **Words** (measured):
    - Plurals of names: "2 Guest from Belows" and "if 1 or more Hollow Mans are on the board".
    - Union Hall's step text has a double negative: "unless nobody went down for the men under Section Four".
    - Long step names push a hand past 30 words; `gfx/known.ts` already holds these.
    - The text game's won screen prints panel keys ("[panel.ledger]"), not the headline. The screen draws the headline.
11. **Hunch on 3-symbol cards still closes ordinary cases in 2 turns in Act 2** (measured; known from Act 1).
    - Section Four, Crates Off the Molly B. and Rosa Hears Things each closed on turn 2 when Cross-Reference or Index Cards was spent with a 2-symbol card for 2 wilds.
    - Act 3's Fill cards (Deduce+, Leap of Logic) did the same to the Lamplighters' Round and Stop Press.
12. **Coverage gaps the build named are still open** (measured, before fix 1):
    - In the census's whole runs, Hale's Shadow never acts, the Long Stair's It Waits never shows, *october_struck* is never set, and Benny's Envelope and Every Death in Harrow are never offered.
    - In the 200-seed confirm runs of all four presets, the Deacon's Furnace started 88 times, but the expert took it once in 200.
    - Hard sims on the confirm seeds: see the Hard section.

## Hard, 100 confirm seeds (after fix 1, which touches only later-wave growth enemies)

| Preset | Reached Act 2 | Reached Act 2 boss | Reached Act 3 | Reached Act 3 boss | Won |
|---|---|---|---|---|---|
| expert | 70 | 17 | 4 | 0 | 0 |
| mid | 6 | 0 | 0 | 0 | 0 |

- **Benny's Envelope** now starts in whole runs: 6 times, 2 won and 4 lost.
- **Every Death in Harrow** still never starts, because no Hard run lives long enough in Act 3.
- **The Deacon's Furnace**, which Hard makes mandatory, killed the expert 16 times in 41. Act 2 elites killed it 20 times in all.
- Hard Act 2 is close to a wall: 17% of expert runs reach its boss. That is a design question for after Act 1's tuning, not a bug.

## The numbers on 200 confirm seeds (Regular, before fix 1)

| Preset | Cleared Act 1 | Reached Act 2 boss | Reached Act 3 | Reached Act 3 boss | Won | Build said (dev) |
|---|---|---|---|---|---|---|
| expert (T2) | 100% | 93% | 70% | 28% | 6% (12) | 97 / 79 / 42 / 11 |
| mid | 87% | 52% | 16% | 3% | 0.5% (1) | 88 / 61 / 21 / 6 / 1 |
| newcomer | 36% | 12% | 6% | 3% | 1% (2) | 33 / 10 / 5 / – / 0.5 |
| careless | 10% | 3% | 2% | 0% | 0 | 8 / 2 / – / – / 0 |

- **Expert deaths:** Act 1 boss 1; Act 2 days 2 to 11 13; Act 2 boss 47; Act 3 cold open 3; Act 3 days 2 to 11 81; Act 3 boss 43.
- **Expert per case, Acts 2 and 3** (HP lost, a death counting the HP it went in with; median turns; deaths): see the case table.
- Raw outputs: `ac/fights-<skill>.{txt,json}`. Analysis: `ac/tools/acts.py` and `ac/tools/cases.py`.

## My two runs (Regular, the text game, after reading the manual)

- **Run 1, seed 4242, all by me.**
  - Act 1: 12 cases, both elites, *tuesday_taught*. I let the letter go cold, so *letter_burned* was set. The Sorkin's Vault boss took 12 turns and left me at 11 HP.
  - Act 2: all 9 encounters (Bell, Section Four, Hill Account, Molly B., Steward, the Deacon, Rosa, Union Hall with *lapel_lamp*, Sluice). Died at Sluice on turn 7 with Dunne at 16 HP and 262 gold I had no day left to spend.
- **Run 2, seed 1056031** (the expert's won seed).
  - The expert played Act 1 through the scratch driver (148 actions, *letter_found*, no elites, 66 HP into Act 2). I played Acts 2 and 3.
  - Act 2: Bell, Hill Account, Molly B., Fence, Rosa under "The Sergeant's Game", Section Four, Steward, Pour Night, Union Hall, Sluice; Dunne died on turn 9.
  - Act 3: the Ball, Stop Press (*column_pulled*), the Man in the Rain (named him), the Lamplighters' Round, the Fence. Died in Ashworth's Mirrors on day 7.
- **Not reached by me:** the Reading Room and Under Crown Hill. For those, and for both endings' screens, I replayed the expert's whole won run in the session (824 actions) and read its log and the screen's frames.
- **Did the story hold?** Yes, apart from defects 4, 5, 6 and 9.
- **Is it the same game, harder and different?** Yes. Act 2 adds growth Rewrites, the flood as a water level and big union rooms (Union Hall's turn 2 brought 34 incoming in both runs). Act 3 adds Fill-heavy cases, Tenants walking back into mirrors, and chalk Junk.
- **Fun:** the Bookkeeper's kill-or-read choice, Section Four's no-enemy race, and lapel_lamp paying off at the Ball.
- **Chore:** the long Dunne Defeat (defect 8).

## The case table (Acts 2 and 3)

Expert numbers on 200 confirm seeds, before fix 1. "Me" is my play. "Screen" is the contact sheets and frames in `packages/client/shots/acts/`.

| Case | Expert: HP, turns, deaths | Me | Screen against design and the owner |
|---|---|---|---|
| Last Call at the Gilded Bell | 4.3, 4, 0 | 3 and 5 turns; Strand, Dot's line, growth | Dot at coat check, a uniformed cop in the doorway; the Benny bystander and the waiting Flatfoot are both cops at one door |
| Section Four | 4.1, 4, 0 | 2 and 3 turns; no enemies, Fall then Settling | the trapped man painted in; earth glyph; reads |
| The Hill Account | 10.2, 5, 1 | *letter_found* +1; Augie's lamps line | reads |
| Crates Off the Molly B. | 12.9, 4, 3 | 14 to 16 HP on turn 1, then a Hunch close | reads |
| The Steward in the Footing | 7.5, 4, 2 | Sandhogs flee on the talk; *survey_read* | a 7-word step name (known) |
| Rosa Hears Things / The Sergeant's Game | 8.5, 3, 0 | Hale on the radio; the Bookkeeper's choice | reads |
| Glass Plates | 15.2, 4, 2 | not reached (went cold both runs) | the inspector at the left edge; reads |
| Union Hall, Thursday Night | 11.7, 4, 1 | 34 incoming on turn 2 both runs; *lapel_lamp* | chairman half hidden in beat 1 (known) |
| The Deacon's Furnace (elite) | 16, 5, 0 (n = 1) | 49 to 21 HP; held symbols closed it as Coyle fell | Coyle with his choir; reads |
| Pour Night (elite) | 15.5, 5, 2 | 49 to 31 HP; Cold Feet cut the pour | the concrete is a plain grey box |
| Benny's Envelope (elite, Hard) | not started | not reached | no Act 2 frame (known) |
| Sluice Gate Nine (boss) | 28.5, 8, 47 of 186 | died turn 7 / won turn 9; defect 8 | water rises with the meter; reads |
| Act 2 street cases (8) | 4.4 to 14.8 | not met | reused plates graded; waiting spots behind fighters in the Bag Man, Policy Writer and Raid Wagon (known) |
| The Civic Improvement Ball | 11.7, 7, 3 | 57 to 26 HP in 3 turns; panel, then dark | the panel, the mirror, Hale at the glass; reads |
| The Reading Room | 21.7, 5, 34 of 100 | not reached; expert's log has its lines | Dot with black hair (defect 5) |
| The Man in the Rain | 11.4, 4, 10 | named him; Ushers hushed nothing (defect 1) | no rain on the plate (defect 9) |
| The Lamplighters' Round | 7.5, 4, 1 | 3 turns via Fill | reads |
| Stop Press | 13.4, 6, 1 | both Ushers grew one step to 6; *column_pulled* | reads |
| Ashworth's Mirrors (elite) | 25.2, 10, 10 | died; defect 7; Hesitate from *letter_found* | the mirror overlay; reads |
| The Athenaeum Choir (elite) | 16.2, 8, 2 | not reached | Vail alone in a wide frame |
| Every Death in Harrow (elite, Hard) | not started | not reached | a sampled frame only |
| Under Crown Hill, the Spur (boss) | 33.0, 7, 34 of 41 | not reached | Dot on the dais in League coat (red hair), the Landlord in the glass |
| Under Crown Hill, the Long Stair (boss) | 31.9, 9.5, 9 of 14 | not reached | Hale's Shadow drawn from a made frame; the Landlord's spot does not follow the reverse shot (known) |
| Act 3 street cases (8) | 9.1 to 18.6 | not met | reused plates; the Shell Game's waiting spot (known) |

## The owner's sentences across Acts 2 and 3

| The owner | Verdict | Cases that fail it |
|---|---|---|
| BRIEF 1.4: Act 2 gangs and a corrupt union; Act 3 "it turns weird" | yes | – |
| 1.4: elites "defeat the elite and also resolve the symbols" | yes | – |
| 1.4: some cases bring no one, some end on a defeat, some run a clock | yes | Section Four (no enemies), the flood |
| 1.4: leads hint at what a case needs; leads go cold | yes | Section Four's arrival order (defect 6) |
| 5.2: "ordinary hallway fights should cost health and often can cost a lot" | yes in spread | Act 2 normals cost 4 to 15 HP, Act 3 normals 7 to 22 |
| 5.2: fights last a few turns | partly | Hunch and Fill closes on turn 2 (defect 11) |
| 5.2: elites are the risk a strong player chooses | partly | Act 3's Ashworth kills (defect 7); the expert skips the Deacon |
| 5.2: the expert is the baseline, and a later act harder | no | Act 3 costs less than Act 2 (defect 2) |
| 5.4: "I don't want a timer" | yes | – |
| 5.4: "around turn 5, more or harder enemies show up" | partly | Union Hall's second wave on turn 2; last-wave Ushers idle until fix 1 |
| 5.4: "you can pass just by fighting" | partly | linted for Acts 1 and 2 only; Act 3 measured only by bots (the expert passed the Ball by fighting) |
| 5.4: characters stand where the action puts them | partly | Union Hall's chairman; waiting spots; the Landlord in the reverse shot (all known) |
| 5.4: a person a step names is in the picture, not a target | yes | the Bell's Benny and its waiting Flatfoot read alike |
| 5.4: talk first, then the confrontation | yes | – |
| 5.4: the background may change | yes | – |
| 5.4: each case says in order or together | yes | – |
| 5.4: combat read by eye; "way too many words" | partly | long step names, defect 10 |
| 1.3: story and theme first | partly | defects 4, 5, 6 and 9 |

## Between the acts and at the end

- **Between acts (text game):**
  - The boss's rewards come first.
  - Then one line: "ACT TWO: DRY WORK. “That book ain't worth what they paid. Somebody up the Hill wants it back bad.”" or "ACT THREE: THE LONG NIGHT. “Dot has walked up the Hill to sell the book back.”"
  - Then the cold open's first line: Strand's "Raid at midnight, Sloane. Be somewhere else.", or Augie's "His Honor gets served tonight, charity ball or not."
- **Between acts (screen):**
  - The act card is the act's painting with Augie and the quote. It holds for 3.2 s, then day 1.
  - Augie's tie stays red on the Act 2 card (known), though it is green on stage.
- **Won:**
  - No rewards.
  - The Ledger panel ("MAYOR HALE DEAD AT 71").
  - The doorstep: home with Dot's line under *dot_willing*, or the shut door without it.
  - The last image: Tuesday alone at the drum under *joe_put_down*, or with Joe given the harmonica.
  - Then "THE RUN IS WON." with Strand's "One telling, Mr. Sloane. This is the one we'll keep."
  - The text game shows the three panel keys and Dot's line.
- **Lost:** the text game says only "The run is lost." The screen's Room 9 account and Strand's swapped Act 2 line after an Act 2 death are the client's own history, which only `pnpm full` drives. I did not check them.

## What the maintainer should show the owner first

1. **The won ending**, Ledger to doorstep to the last image: `shots/acts/act3/28` to `31`. It is the one place the three acts visibly pay off.
2. **The Bell cold open beside the Reading Room**: Dot seen, then trusted. Raise defect 5 (her hair) with it.
3. **The Ball's turn from charity to mirror** (`act3/02` and `27`), the act break that the whole foreshadowing plan pays into.
4. Then the open balance question for him to rule on: Act 3 costs the expert less than Act 2 (defect 2), and a strong player dies in three Act 3 rooms rather than across the act (defect 7).
