# Four Dollars: what the story costs to build

A critique of `STORY.md` for cost. It lists what the story asks builders to change or make in content, client and art as they stand on `yard-hub`, asks whether each part is the smallest thing that does the job, names what a builder would still have to decide, and lists what the story changes in play that tuning must answer. Findings run worst first. Each gives the place in `STORY.md` and a fix.

**Sources.** `yard-hub` at `c02cd4d9` (`yard/packages/content-noir/src` is unchanged since the audit's `61d32d09`); `yard-core2` at `157e0833`; `art-runs/yard-noir/final/B` and its `manifest.json` in this worktree; the art briefs in `yard-hub/yard/tools/art`. A path is in `yard-hub` unless it says otherwise. `content/` is `yard/packages/content-noir/src/`, `core/` is `yard/packages/core/src/`, `client/` is `yard/packages/client/src/`.

## Summary

- **Every Act 2 and Act 3 case changes, and most of Act 1's words do.** The story adds 3 cases, rebuilds or moves 8, cuts 2, adds a find to 11 more and rewords the rest. It adds 3 enemy kinds and 5 new definitions on existing figures, and leaves 4 of them without numbers. It changes about 7 rules and adds about 8. It needs 49 to 51 pictures, not the 36 it counts.
- **Four things break as written.**
  - The ritual's cap of four can shut the book out.
  - Two must-follow leads can both fall due on day 11.
  - The flood kills the striking miners before Augie can get them out.
  - Ashworth (lints 16 and 17) and the Divers (lint 16) fail the encounter lints.
- **One piece does nothing.** Ashworth's Long Night fills on about his 25th action, so the chant answers a weapon that never lands.
- **Act 1 is not words-only.** The optional-step pay adds gold, a card choice and a new elite-scheduling rule to the act `yard-core2` is retuning.
- **A smaller version keeps every owner beat.** Top up the kit at the boss, not at an Act 3 late case. Make the Union Hall a fixed day-11 case. Put finds on half the cases and drop the alternation. Build the last boss from existing boss variants plus one beat-open effect. Take Dunne and the miners out of the gate fight as enemies. Cut the Company Store and keep Last Call. The table at the end says what each cut saves.

## The bill

Counts are against `yard-hub`. "Rules" are the numbered rules in `docs/yard/noir/bible/01-mechanics.md`.

| What | Count | Which |
|---|---|---|
| New cases | 3 | Down Number Nine; The Company Store; Night Court, Again |
| Cases rebuilt or moved (rules and numbers) | 8 | Act 2: Section Four (to the cold open), Union Hall (to the late slot), Sluice Gate Nine. Act 3: the Ball, Discovery, Ashworth's Gate (elite to eve), Every Death (Hard to early), the boss (two forms to one of three beats) |
| Cases whose rewards change | 17 | Act 1: the Jungle, the Ashworth Study and the Water Tower (optional pay); Big Sal (a new flag). Act 2: The Hill Account and The Deacon's Furnace (a new flag each). Act 3: 11 pool, street and elite cases gain a find |
| Cases cut | 2 | Last Call at the Gilded Bell; the Spur form |
| Cases with only word changes | 37 | 22 in Act 1, the three loft forms among them (with Dot's staging); 14 in Act 2; A Truck Off Pier Nine in Act 3 |
| Enemy definitions | 3 new kinds, 5 new definitions, 2 renamed, 1 moved, 4 retired | New: the Deep Shift, the Diver, Ashworth's Reflection. On existing figures: Hale (Act 2 boss), Dunne (at the gate, not a boss), Ashworth (boss), Graves (elite), Benny (Act 3). Renamed: Miner, Dunne's delegate. Moved: Pale Crawler into Act 2. Retired: Hale (Act 3), Hale's Shadow, Ashworth (elite), Dunne (boss). No numbers given: the Deep Shift, Dunne, Graves, Benny in Act 3 |
| Flags (27 built) | 7 retired, 2 renamed, about 7 meanings changed, 4 new, plus the kit | Retired: `cave_in_unanswered`, `rent_roll_read`, `column_pulled`, `mirror_broken`, `hymn_broken`, `october_struck`, `dot_willing`. New: `sal_page`, `hill_signed`, `coyle_pages`, `walt_home` |
| Rules | about 7 changed, about 8 new | Changed: 41, 101, 107, 120, 133, 150, 185. New: the trait, the Scene target, the exhibit cap, the kit's deal, the eve's top-up, the kit's cap, the boss beat built from the kit, the order between acts |
| Player-facing texts | about 200 | Act 1: about 20 rewritten and a 7-word add on about 20 closes (every case that can close from day 9). Act 2: 20 openings, 29 closes, 21 lead texts, 3 arrivals and 12 hooks, of which the story writes about 18 in full (the setting's words, "Crown Line", "dig", "tunnel" and "sandhog", appear 95 times in `content/`). Act 3: 7 lines that name Hale, the four spine cases' texts, about 20 find sentences and Night Court, Again's four. The story layer: about 35 (the intro, Act 1's call, captions, tooltips, 18 cutscene lines, Room 9, calendar meanings, Rest and Study) |
| Pictures | 49 to 51 (the story says 36) | Finding 7 |
| Screens | 1 new, about 15 changed | New: a player for the cutscenes between acts, with composite panels. Changed: the office, the run bar, lead pins and lead cards, the case card, the status row, the stage's water, the intent, the optional step's tooltip and the clue glyph, the Margin note, Study, Rest, Room 9, the ending, the act card, the intro's flow and the wiki |
| Code that assumes day 1 plays a case | 48 references in 18 files | `coldOpen`, `coldOpens`, `day === 1` in `core/`, `players/`, `sim/` and `client/` |
| Tests that pin the acts | 5 content files and the client's e2e | `acts-2-3.test.ts` (12), `story.test.ts` (27), `lints.test.ts` (37), `flag-runs.ts`, `city.test.ts`; `client/e2e/drive.ts`; the trace gate moves with the first rule change |

---

## Findings

### 1. The ritual can shut out the book, carries a piece that does nothing, and is built the dearest way

**Where.** Section 8.2 (rules 2, 4, 5 and 7, and the pins), 8.3, 8.4; section 12.1 calls it "medium, the largest item".

**What.**

- **The cap can shut the book out.** Rule 7 caps the kit at four and counts the book. Rule 120 lets Discovery, which gives the book, wait until day 11 (`core/run/days.ts`, `mustFollow`). Take a run with Act 1's chalk, Every Death's candle, the Choir's chant and one bell from a street case before day 11. It holds four kinds without the book, and Discovery cannot add it. "Every run holds it" (8.1) and "the book's being the 2" (8.4) then fail. On Hard the three elites supply the candle, the chant and the bell by themselves.
- **The chant answers nothing.** Ashworth advances the Long Night on one intent of five (8.4's table), and the meter has five boxes (5.3, 8.4). That is about his 25th action. The build's Hale advanced on five of his first seven actions (`content/act3/enemies.ts`), and its fights end well before 25 turns. So the meter never fills, the chant answers a weapon that never lands, and Ashworth's Reflection never comes. The project rules call this a mechanism-dead effect (`CLAUDE.md`, level 2). Inferred from the pattern the story gives.
- **Ashworth fails two lints.** Show You Yourself is followed by In the Dark, two actions with no hit, call or fill, which fails lint 16 (`harmlessEnemies`, `content-noir/test/encounter-lints.ts`). His only Grit is on The Long Night, so four actions run without Grit, which fails lint 17 (`eliteNotGrowing`). With the chant he never grows. With the candle and the bell, three quiet actions come in a row.
- **The pins can promise a piece the case won't give.** A lead shows a piece's picture when its case "can give" a piece the kit lacks. Under rule 4 the case gives only if the last finding case did not, and another finding case can close between the pin and the follow. A pin that shows a candle and pays nothing is what BRIEF 5.14 calls the worst of both worlds. Ten of the eleven Act 3 pool and street cases carry a find (6.3), so the alternation is all that spaces them.
- **Its first beat has no engine to stand on.** Beat 1 has one step per piece, all open together, so its step count depends on the kit. `CaseStepDef` has no condition for a step to exist (`core/content.ts`: name, goals, onFill, startProgress). `BeatDef` runs no effect as it opens. No `Condition` reads a step's state (`core/ops.ts`). So "when the last piece's step fills, the mirror opens, Ashworth comes in and the house's men stay behind" has no hook, because any of the open steps can fill last. The answered intent's "line under it" (8.4) is an intent caption the client does not have. Provenance ("The motorman's bell") is a third kind of run state beside flags and the kit.

**Fix.**

- **The book.** Keep it outside the cap: at most three of the other four kinds, plus the book. The run still ends with three or four.
- **The Long Night.** Give it three boxes, or an Advance on two intents as Hale's Opens the Book and Recite had. Put Grit on Glass Edge. Keep a hit between any two quiet intents.
- **The deal.** Put finds on about half the pool and street cases. Each gives its one kind when the kit lacks it and 15 gold when it does not, with no alternation and no lists of two kinds. A pin is then true when shown, and the owner's "every other encounter" holds on average. The midpoint, the elites and the floor stay as written.
- **Beat 1.** Build one boss case per kit with one function and choose it by `BossDef.variants` (rule 107). The same mechanism already picks Act 1's three loft forms and the Spur. There are ten kits, the book plus two or three of the other four. The only engine addition is an effect a beat runs as it opens, which brings Ashworth in, takes the Ushers out and plays `panel.mirror_open`.
- **Answered intents.** Swap to a no-op action whose name says it ("The House Is Quiet"), as Hesitate does (rule 139). The client needs no caption.
- **What can be kept.** The build's five lever flags already wire "a piece found takes one weapon away" through rules 139 and 141 (audit 6.4). Three map one to one: `hymn_broken` is the owner's own chant from the choristers, `october_struck` the Recorder's candle and `rent_roll_read` the book. Renaming them keeps their tested wiring. Section 8.4 retires all five.

### 2. Two must-follow leads can both fall due on day 11

**Where.** Section 5's table and "The late case in Acts 2 and 3 is a second must-follow lead"; 5.2 and 5.3's late cases; section 12.1 sizes rule 120's change as "small"; section 13 says the window "keeps the act's free picks".

**What.**

- **The deadlines collide.** Rule 120 forces the midpoint on day 11 if it is still open (`mustFollow`). Take a player who leaves Down Number Nine or Discovery open and takes a day off on day 9 or 10. On day 11 they hold two leads that never go cold and have one action. `mustFollow` returns one lead. On Hard, rule 132 forces the first elite from day 10 as well.
- **Day 9 is already spoken for.** It is a rule 114 arrival day, and the second elite can arrive on days 6 to 9 (`eliteDays`, `core/run/leads.ts`). The story does not say whether the late case replaces day 9's draw, moves an elite, or adds a fifth lead to a capped board, where rule 116 pushes one off.
- **A pick is lost either way.** A second fixed case takes one of the ten free days 2 to 11 in Acts 2 and 3, whatever form it has. The window does not save a pick over a fixed day. It only lets the player choose which day, and that choice creates the collision.

**Fix.** Make the late case a fixed day-11 case: day 1 the cold open, day 11 the late case, day 12 the boss (rule 107 widened). Move rule 120's deadline to day 10, and Hard's rule 132 to day 9. This needs no new lead kind and no window, and it meets "always near the end ... leads directly into the final confrontation" exactly.

### 3. Act 3's eve is more than the owner asked, and it brings most of Act 3's re-tier with it

**Where.** Section 5.3, "The late case, Ashworth's Gate"; 6.3's Every Death ("elite, early (was Hard)") and Night Court, Again ("new"); 8.2 rule 6; 8.3.

**What.** The owner asked for a late case in Act 2, the Union Hall. The story adds one to Act 3 as well, to top the kit up to three. That brings:

- a must-follow case at elite strength on every run, where Ashworth's Mirrors was an elite the player could leave (Graves at elite strength, two Ushers, and Guests from forty mirrors whenever the room is cleared);
- Every Death on Regular, because the early slot is empty (Penhallow, 120 HP, the act's strongest elite, was Hard-only);
- a new Hard elite, Night Court, Again, whose room, lead, hook, opening and close are not written;
- one free pick fewer, and finding 2's collision.

**Fix.** Top the kit up to three at the boss case itself, before beat 1, "on the way through the house", using the four lines 8.2 rule 6 already gives. The boss is played on every run, so the floor of three holds without a forced fight. Keep Ashworth's Mirrors as the early elite with Graves in Ashworth's place, since Ashworth is behind the glass from the Ball. Keep Every Death on Hard only. Drop Night Court, Again and the Act 3 late case. This saves one new case, two re-tiers, the Act 3 half of finding 2, and a rise in Regular's difficulty. It loses Sorkin's ticket and the writ as the lead-in, which are a line each and could close the Choir or the act's last pool case.

### 4. The flood drowns the men Augie came for, and rises twice as fast

**Where.** Section 5.2's boss; section 9.

**What.**

- **The strikers drown.** "Two striking Miners, who climb out when *Get the men out* fills" are enemies on the Sandhog's numbers (30 HP, Pick 9). They stand in water that deals each enemy 4, plus 2 a box, every enemy turn. *Get the men out* opens only in the last beat, after seven symbols in the first and four in *Close the gate*. At the story's rate the water kills them around enemy turn 3 or 4 (inferred), before the step can open. Its `fleeAll` then has no one to move, and the run shows Augie's own side drowned by a rule. They also swing picks at the man who came to get them out.
- **The water rises twice as fast.** Hale opens the sluice on his actions 1, 4 and 7, and Dunne "opens with *Open the Sluice*" too. The three-box meter holds two boxes after turn 1 and fills on turn 4. In the build, Dunne alone filled it on turn 7 (`content/act2/spine.ts`), a rate measured at "the boss killed 28 of 55 expert runs". Augie takes about 2 more a turn over the first six enemy turns (inferred).
- **Dunne has no numbers.** He has no HP. If Augie kills him before the meter fills, the drowning beat (9, item 4) never plays and the rise halves. The story does not say whether his *Open the Sluice* survives *Close the gate*.
- **The Divers fail lint 16.** Haul (Grit to Hale) and Stand Between (Block to Hale) are two actions in a row with no hit, call or fill.
- **The draining is not defined.** "The drawn water falls as it drains" (9). The client draws the water from the rival meter's filled boxes (`client/stage/look.ts`), and no op lowers a meter. The story does not say how fast it falls, whether Draining's 4 scales with the level, or whether the meter can rise again.
- **The trait has a condition.** *Amphibious* shows "from the first rise" (9, item 3), which is more than "a permanent, countless mark".
- **The Scene target needs no engine work.** The story asks for one (9, "What it asks of the engine"). The `named` selector (`core/ops.ts`, `Sel`) already hits one kind at a time, so "every enemy in the water but Hale and the Divers" is one damage op for each kind in the room. Only the trait chip is new.

**Fix.**

- Make the striking miners people, not enemies, as Section Four's trapped men are. *Get the men out* moves them off. Lint 16's second clause still passes, because Hale's opener fills a meter.
- Take Dunne out of the fight. He opens the gate in the case's opening, and his end goes into the close or the closing cutscene. Hale alone advances the meter, at the build's measured rate. This drops one enemy definition and one scripted trigger.
- Let Haul advance the water. A fill passes lint 16 and makes the Divers part of the flood. To keep the rate, drop one of Hale's openers.
- Drain one box a turn after *Close the gate*, with Draining dealing 2, plus 2 a filled box, to enemies, and stopping at 0. That needs one op that lowers a meter.
- Show *Amphibious* from turn 1.

### 5. Act 1 is not words-only

**Where.** Section 1: "No rule or number in Act 1 moves, so the retune on `yard-core2` stands"; 12.2: "No rule or number moves". Against them, section 10.3.

**What.**

- **Three Act 1 optional steps gain pay.**
  - *Learn the marks*, at the Jungle, every run's midpoint, gives one more card to choose from.
  - *Pocket the cufflink* gives 15 gold.
  - *Copy it into the notebook* gives a hot tip: the Peacoat's elite lead arrives tomorrow and goes cold the day after.

  These move Act 1's numbers on the act `yard-core2` is retuning.
- **The hot tip is a new lead-scheduling rule.** Rules 114, 116, 121 and 132 decide when a lead arrives, what a full board pushes off, and when elites come. The story does not say what happens on the Peacoat's own arrival day, whether the tip pushes a lead off a full board, or whether it can pull Hard's forced elite forward.
- **"One more card to choose from" needs a new op.** It means a fourth option on the offer, which no op makes. The existing `reward` op gives a second pick (rule 43), which is the owner's "an extra card pick".
- **The edits land on files both branches change.** The Act 1 files the story edits differ between `yard-hub` and `yard-core2` already: `act1/boss.ts` 21 changed lines, `cases.ts` 15, `elites.ts` 26, `spine.ts` 31, `flags.ts` 4. The story does not say which branch takes its step renames, its Dot staging, `sal_page` or the pay.

**Fix.** Pay Act 1's optional steps in gold, a heal or the existing second pick. Drop the hot tip, or write it as a rule and start it in Act 2. Land Act 1's words and staging on `yard-hub` after `yard-core2`'s numbers merge, and the pay on `yard-core2` under its tuning.

### 6. Between acts is not small

**Where.** Section 7's order; 7.1; 12.1 ("small").

**What.**

- **Day 1 becomes a board day.** "Day 1's cold open as the only lead on the map" changes rule 107. 48 references in 18 files assume day 1 plays the cold open:
  - `core/`: `run/days.ts`, `run/new-run.ts`, `rng-keys.ts`, `state.ts`, `content.ts`, the run-level examples;
  - `players/`: `session.ts`, `store.ts`;
  - `sim/`: `case-bench.ts`;
  - `client/`: `store.ts`, `session.ts`, `profile.ts`, `CaseCard.tsx`, `endturn.ts` and the test hooks.

  Acts 2 and 3 need a lead definition for their cold opens, which have none. The act's call moves from the case card into the office's passages.
- **Act 1's opening contradicts itself.** Section 7.1 keeps "the freeze on the cold open's first frame", whose job is to drop the player into the fight ("the freeze thaws into turn 1", `client/run/hub/Prologue.tsx`). It then sends the player to the act card and the office. A builder cannot do both.
- **The Float can cost a whole heal.** Rule V32 (`core/run/rewards.ts`, `healsOnClose`) stops rule 101's heal after a boss for a player who holds Four Dollars, which the story renames The Float. The story moves that heal between acts and raises it, but does not say whether The Float still stops it. If it does, a Float taken at Act 1's boss costs the full heal at Act 2's end.
- **The composite panels are missing from 12.1.** A composite is the office painting with a figure and props drawn by flag. The intro's player shows one painted picture a panel, so composites need a renderer of their own.

**Fix.** Size it as medium. Keep Act 1's thaw: the owner liked being "thrust into the middle of a case" (5.7), and 5.14's complaint is about forced fights between acts. Act 1's office then comes after its cold open, as built. Say that The Float does not stop the heal between acts. Build composites only for the panels that keep them (finding 7).

### 7. The pictures are undercounted by thirteen to fifteen

**Where.** Section 12.3 (total 36), 7.2 to 7.5, 10.3.

**What the count misses.**

| Missing | Images |
|---|---|
| `panel.doorstep_shut` shows Dot "in a too-big pallid lilac coat" (`yard/tools/art/scenes.ts`), the League's livery: the fault 12.3 repaints `panel.doorstep_home` for. The story marks it kept and uses it to open Act 2, before Dot has met the League | 1 repaint |
| The exhibit props. Section 12.3 says "drawn in code on the office", but the office's props are paintings (`office.prop.{chalk,dollars,note,paper,tag}` in `final/B`, placed by `client/run/hub/Office.tsx`'s `Prop`). Eight exhibits and the letter's ash | 9 |
| `panel.a2.dawn` "with *walt_home*, Walt beside her": a painted panel cannot gain a person by flag | 1 |
| Walt at the Last Rally (10.3, *walt_home*): he has no figure | 1 |
| Dot seated, "at the clerk's table" (the Last Rally) and "on the desk's corner" (Act 3's opening): `person.dot` stands | 1 |
| A bust for each new speaker of a close who is not Augie (Graves, Big Sal) | 0 to 2 |
| **Added** | **13 to 15** |

**What could be saved.** Down Number Nine can play on Section Four's plate. The audit (4.4) rules places out of the owner's "new skin", so this saves 1. The exhibits can be listed on the Ball's lead and case card, which rule 105 already does for flags, rather than drawn on a blotter. That saves 9 paintings and the one composite that needs them.

**The intro's pairing.** Panel 2's painting (Ida untying bills on Augie's desk) now carries "Ida Pruitt owed the Ragman four dollars. He took her girl instead." Panel 4 (the stairs) carries "Ida brought me the four dollars." Swap the two lines' panels. No painting is needed.

### 8. A new case for a beat every run already hears, while a built case is cut

**Where.** Section 6.2: The Company Store ("new") and "**Cut:** Last Call at the Gilded Bell as a case".

**What.** The Company Store is a whole new case for one beat: the miners borrow on the Ragman's paper. It needs enemies, three steps with no counts or order, a lead, a hook, an opening, two closes and tuning. Every run already hears that beat twice: in Act 2's opening panel 2 ("The Ashworth Trust bought the Ragman's paper. The miners are on it.") and in the Last Rally's close ("the men's notes ... every one endorsed to the Ashworth Trust"). Meanwhile Last Call is cut, though it is built, has its own plate and was measured. Coyle's raid belongs to Act 2's own thread.

**Fix.** Cut the Company Store. Give Big Sal's "Ragman's dead. His paper ain't." to an existing pool case's close, or to Rosa at the Fence. Keep Last Call in the pool with Dot's line replaced, so the pool keeps its size. This saves a case.

### 9. What a builder still has to decide

| Item | Where | Missing |
|---|---|---|
| The Deep Shift | 5.2, 9 | HP, pattern and role, though it fights at the midpoint and at the gate |
| Dunne at the gate | 9 | HP; what happens if he is killed early; whether he still opens the sluice after *Close the gate* (finding 4) |
| Graves at elite strength | 5.3 | HP and pattern. The old elite's openers move to him, but its Glass Edge and Show You Yourself are now the boss's |
| Benny and Night Court, Again | 6.3 | Act 3 numbers; who else is in the room; waves, Scene, lead, hook, opening and close |
| The Company Store | 6.2 | Enemies, step counts and order, and waves (finding 8) |
| Down Number Nine | 5.2 | Waves, Scene and rival. Its Pale Crawlers are sized for Act 3 (42 HP, Bite 12 and Bleeding) |
| The boss's beat 2 | 8.4 | Whether the glass's Scene still acts behind the glass; the order of Ashworth's intents; how the Ushers leave and Ashworth arrives (finding 1) |
| Doc's toe tag on day 5, "every run that reaches it" | 9, item 1 | The telling layer has no office passage for a day (`content/story/types.ts`, `ActStory`: caption, call, beat, hazed). Add one, or carry it in the day-5 calendar flag's meaning |
| The find sentence | 8.2 | A close's `add` is keyed to a flag. "This case gave the candle" is not one, and `tell`'s input (`Did`) holds only the case and the way it closed |
| Act 2 and 3 texts | 6.2, 6.3 | About 18 Act 2 texts are written in full. The other 70 or so are one-line facts. That includes the Deacon's Furnace arrival, which still names the cut Treasury man |
| Strand's warning after an Act 2 death | 5.2 | Rule 150 keeps a profile line for it. The new gate line has no such variant |
| Room 9's fifth scene | 7.4 | It "becomes Benny's", but stays `eligible: () => false`. On or off? |
| The Pit Mouth's divers | 6.2 | Enemies (unarmed, so lint 16 again) or people? |
| *Back through the glass* started full by the chalk | 8.4 | A step in a later beat filled by its start progress. Whether that beat then completes at once is engine behaviour no case has met |

### 10. What tuning must answer

- **The heal.** It rises from 75% to all missing HP on Regular, and from 50% to 80% on Hard (7, item 3). BRIEF 5.10 records Hard as well tuned at 50%.
- **Act 2's first case** is a rescue with no enemies (the Fall, 9 a turn and 5 once shored) in place of a fight. It still pays a card.
- **The late cases always meet both calendar flags.** They arrive on day 9, when rule 185's day-9 flag is already set. So the Last Rally always has its day-9 additions and the Gate its Tenants. Acts 2 and 3 also lose a free pick (finding 2).
- **Act 2's midpoint** is new on every run, with a new kind and Act 3's Pale Crawlers.
- **The flood.** It rises twice as fast, the water hurts enemies, the Divers feed Hale Grit about every turn on top of Harrow Endures, and six bodies stand in the room at the start (finding 4).
- **Act 3's elites.** On Regular, Every Death becomes the early elite, and the eve is a forced fight at elite strength (finding 3, if kept).
- **The last boss.**
  - Ashworth's cycle hits once, for 14, in five actions. Hale hit for 18 in three and advanced his meter on most of the rest. So the base fight is softer before any piece answers anything (inferred from the two patterns).
  - Beat 1 asks eight symbols in steps of one symbol each, where the build's steps took either of two.
  - There are ten kits.
  - The pieces are worth very different amounts. The chant is worth nothing (finding 1), the chalk one skipped last step, the candle 18 Block a cycle and the bell one Tenant a cycle.
- **The Ball.** *Serve the papers* asks 6 and starts at 0 to 4 by exhibits and the lamp. It was 4, starting at 2 with the lamp.
- **The Float against the heal between acts** (finding 6).
- **Act 1's new pay** (finding 5).

### 11. Small errors

- **Rule 65.** Section 9 builds the target "on rule 65's `allEnemies`". Rule 65 is the order of a hit's damage. The audit's reference was `core/ops.ts:65-76`.
- **Free picks.** Section 13's "That keeps the act's free picks" is not so (finding 2).
- **The relic's name.** Section 2 renames the boss relic to The Float. No cost requires it, and keeping "Four Dollars" saves a wiki change.
- **Two "kept" pictures.** Section 7.2 marks `panel.doorstep_shut` kept, and 12.3 says the exhibit props need no painting (finding 7).

---

## The smaller version

| The story asks | Smallest thing that does the job | Saves |
|---|---|---|
| A kit with an alternating deal, lists of two kinds and per-piece provenance, and a first beat built from it | Finds on about half the cases, each given when missing; the book outside the cap; the boss as `BossDef` variants plus one beat-open effect; the five built lever flags renamed to pieces | The alternation state, a case built at runtime, and false pins |
| An Act 3 late case, Every Death moved to early, and Night Court, Again | The kit topped up at the boss's start; Ashworth's Mirrors with Graves as the early elite | 1 new case, 2 re-tiers, a forced elite-strength fight, the Act 3 collision |
| A late case as a lead with a window | A fixed day-11 case; the midpoint due by day 10 | The day-11 collision and a new lead kind |
| Dunne and two miners as enemies at the gate | Dunne in the opening; the miners as people | 1 enemy definition, the drowning trigger, drowned strikers |
| A new Scene selector | `named` once for each kind | An engine selector |
| The Company Store as a new case; Last Call cut | Big Sal's line in an existing case; Last Call kept | 1 new case |
| A hot tip and a fourth card option in Act 1 | Gold, a heal or the existing second pick | A scheduling rule and a new op, on the act being tuned |
| Exhibit props in a composite panel | The exhibits listed on the Ball's case card (rule 105) | 9 paintings and a composite |
| A new plate for Down Number Nine | Section Four's plate | 1 painting |
| A caption under an answered intent | The no-op action named for what it means | A client element |
