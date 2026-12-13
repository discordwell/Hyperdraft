# T2 r1 p0, judge-buildable: the five drafts, ranked on what this engine can build and its checks can prove

The drafts are `docs/yard/last-train/story/draft-{1,2,3,4,codex}.md` in the gameplay lane. Line numbers below are
lines of those files. I changed no file but this report and my notes.

## The ranking

| Rank | Draft | In one line |
|---|---|---|
| 1 | draft-3 | Written in the bible's slots and the map's own terms; asks the least the engine lacks while keeping full pools |
| 2 | draft-2 | The best facts table and row table; asks three things the engine and the lint do not have |
| 3 | draft-4 | Complete and the only one that proves a kit and its dates; the largest build, and two of its beats collide with a check |
| 4 | draft-codex | The smallest build and clean on the story checks; its run page and screen list promise what the engine does not do |
| 5 | draft-1 | A sound spine; the most left for the synthesis to invent, and the widest event ask |

Drafts 2, 3 and 4 are close. Draft-3 leads because nearly every sentence of it maps to a field that exists. Draft-1
is last on work left, not on a fault of story.

No draft is ranked last by the rule on borrowed worlds or spent stories. None uses another game's world or names, and
none reuses a hook, want or villain the yard has spent (research 6.2). Two pool pieces sit near a spent risk and are
named under draft-1.

## What I read, and against what

- **Lines first.** Every spine, pool, seam, intro, ending and loss line of all five. Drafts 1 and 2 were read whole.
  Not read line by line, and taken from each draft's report instead: draft-3's sections 1, 2, 5, 7.6, 10 and 11;
  draft-4's sections 1, 2, 3.1, 5, 7.6, 10 and 11; draft-codex's answers to the research's questions (its lines 270 to
  307). None of those holds a line a player reads, apart from the sample runs.
- **The lines pass in all five.** They are whole sentences a stoker, an ox or a clerk would say. No draft ranks
  below another on its lines. The few I would change are listed under each draft.
- **Hook and kind.** All five tell the owner's plot as he told it, and all five are a deckbuilder's run on a map with a
  train's verbs. Neither moved my order.
- **The lens.** I read the story lint (`yard/packages/lint/src/story/`), the map rules
  (`yard/packages/core/src/content.ts`, `run/map.ts`), the module's run hooks (`core/src/mechanic.ts`), the two games
  that already run on a map (`games/beast/content/map.ts`, `games/delve/content/map.ts`) and the research's
  engine account (`research/engine-costs.md`).

## What the engine and the checks hold, that decided the order

**The run layer carries these as they stand.**

- Rows of stops with every kind shown ahead.
- A row of one stop that every path runs through (`through`).
- A scene played as the run comes to a row, whatever stop it takes (`scenes`).
- Follow-ups (`follows`), a rest row before the boss (`beforeLast`), and a first choice at the start or after the
  first fight (`firstChoice`).
- A kit (`run/kit.ts`).
- Stop kinds: fight, hard fight, rest, upgrade, shop, a prize taken or left, and rest-or-upgrade in one stop.

**It does not carry these.** Each is an ask to the harness before it can be built.

| Missing | Who asks for it |
|---|---|
| A stop that is a scene with a choice. beast's Unknown rooms are fights and its Stores a prize; a tip or a heal is no prize pay | All five, in different sizes |
| A count across the run that moves outside a fight. A module's run state changes only as a fight closes | Every herd picked up at a stop: drafts 1, 2, 3, 4 |
| A second mark on a fight stop for its kind of trouble | Drafts 1, 2, 3 (as an offer), 4 |
| Going back out of a stop once entered | draft-codex |
| A stop that only a tip opens | draft-codex |

**The checks read these, and a draft that already answers them is nearer proved.**

- `story.pieces-read-as-intended` (gate): every fight and pool piece has an `opening` and a `close`.
- `story.spine-must` (gate): every needed fact is stated in a scene every run sees.
- `story.boss-reason-felt`: a harm the boss did to someone cared for, stated on the spine before the fight's scene.
- `story.villain-graph`: each boss tied to the villain in a scene every run sees.
- `story.seams`: a closing that names what ended, a heal, an opening that names the next boss, and a safe place
  before the first fight.
- `story.turn-teased`: hints that rise act by act, the last act included.
- `story.refrains`: one speaker saying one sentence of three words or more in two scenes is a finding.
- `story.optional-step-pays`: the pay kinds are gold, heal, card, tip and piece.
- `story.dates-agree` (gate): every dated line agrees with a chronology.

## draft-3 (first)

**Why first.**

- Its tables use the lint's slot names and the map's rows (lines 397 to 408).
- Its spine pick-up "plays as the train reaches row 3, whatever stop it takes" (line 403), which is the core's row
  scene word for word.
- Its bosses are people who speak, the Hangman and Stockwell, so the spine, seam and cast checks read them directly.
- The Hangman takes the back carriage with Hitch on it in the late scene (line 405), before the fight.
- Both ties are said on the spine (lines 152, 153).
- Hints run one, two, three, each with its cover, and the turn is on the spine (lines 539 to 546).
- It counts every cutscene's words, puts the trader's and the loss's lines in `strings` (lines 200, 648), and keeps
  the hook's word off cards (line 810).

**Take.**

- The Halt (line 323, and the screen list's line 667): a picture, a line or two, and one optional step that pays.
  Every pay it uses is a pay kind the lint has. This is the smallest form of the missing stop.
- The row scene for a pick-up on the spine (line 403).
- "The Owner will hear about this." said once each by two people (line 624): a refrain the check passes.
- The opening choice at the first home, after the first fight (line 366): `firstChoice` after the first fight.

**Drop or mend.**

- Lines 350 and 362 put home after the cold open; lines 610 to 612 say "No fight comes before home". The seams check
  wants a safe place before the first fight. Name the cab as the safe place, as draft-4 does, or move home before the
  cold open.
- Line 672, past runs as lines in the Owner's ledger with their boards: a screen nothing draws yet. Mark it as
  draft-2 does unless the shell has it.
- The herd grows at Halts (lines 771, 772), outside a fight. That is the missing run count above.
- Boss 2's harm is an old one, the whistle that called Clinker back (line 449). It passes the check as written;
  whether it is felt is a reader's call. Draft-2's and draft-codex's harms happen in front of the player.

**Lines.** None fails. Most ways out report what the picture shows ("They're off the roofs. One of them left his
pole.", line 415); a cold reader would list some to cut, which is no fault.

## draft-2 (second)

**Why second.**

- It hands the synthesis the bible nearly whole: role keys (line 96), slots and rows for every scene, and a facts
  table with each tie and harm and where it is stated (lines 781 to 804).
- Its row table (lines 321 to 330) is the map's rules as they stand: a cold open row, two junction rows, a water tower
  row, the boss.
- Its harms are the firmest of the five: the Hangman takes the caboose with Tuck in it at row 10 (line 424), and the
  Town's crane takes Hattie at row 6 (line 464).
- It checked itself by hand against the refrains, ties, harms and seams (lines 872 to 876).

**Take.**

- The facts table (lines 786 to 800) and the `why` and `must` lists (lines 802 to 804), as the bible's own.
- The row table, with no water tower before row 3 (line 332).
- "First one's free. Pick." (line 421) as `firstChoice` at the start.
- The 90-word budget for a cutscene (line 575) as the bible's `limits`.

**Drop or mend.**

- The Herd stop as a kind of its own (line 335) and "heads aboard" as an optional step's pay (lines 443, 445, 484,
  491). The lint has no such pay and the engine no such stop. Fold the pens into the one-step stop of draft-3, as the
  draft's own overrule allows (line 852), and pay from the owner's list.
- The Unknown stops with two ways (lines 448, 485, 490, 522, 526). *The Bum Steer* (line 448) branches into a fight,
  which is the largest form of the missing stop. Make each one step.
- Line 665 marks Event "ours". With one-step stops it is "changed".
- Line 483, *Repossession*: its close is Hattie's, and a piece's row is only the lowest row it can stand on, so it can
  land on rows 7 to 9 while the Town has her. No check proves this. Give the close to Tuck or Clinker.
- Line 423, the first midpoint, holds eleven lines round one fight. A fight's opening is one line, so the rest needs a
  row scene before it. It is also a lot for one screen.

**Lines.** One pair is there for the plan's two stake facts, back to back (line 423): Hattie's "We're held for the
sale. Every lot that goes through his ring is his for good, and nobody's ever come back out." and Clinker's "The boss
won't hold a sale with a head off his book. Not one. While we're running, nobody gets sold." At a pen rail with the
train rolling, they would say: "We can't. He's selling us." and "Not while she's running, he isn't. He won't open his
sale a head short."

## draft-4 (third)

**Why third.**

- It is the most complete: all 46 pool pieces have a way in and a way out that is true whether or not the step was
  taken.
- Its Pick-up and Unknown stops are one optional step each, with pays the lint has (line 654).
- Its seam's safe place is the call in the cab (line 593).
- It is the only draft that takes default 6, and it wrote the crew for the bridge (lines 515 to 535) to the kit's
  own shape. The kit check can play it as written.
- It is the only draft that lists every span its lines state (lines 767 to 772), so a chronology can be written.

**Why not higher.**

- Size: 46 pieces and 7 cold opens. The kit also needs this run's crew drawn at their posts in the boss's picture and
  the ending (lines 486, 534): the most pictures of any draft.
- Two beats collide with a check (below).

**Take.**

- The call in the cab as the safe place (line 593).
- The way the tip is worded (line 413): it names a hard fight just ahead that pays more if taken next. That is the
  owner's own tip.
- Two Act 2 steps that pay "a piece" (the Retired Ox and the Company Store): they fit the kit's `carried`, if the kit
  is kept.
- The spans list (lines 767 to 772), if any span is kept.

**Drop or mend.**

- The hook goes into the back car in the boss scene (line 392). Before the fight there is only "It always takes the
  back car first." and "I'm in the back car." (line 390). The check reads a harm stated before the fight. Move the
  hooking to *The Hook*'s way out, as drafts 1, 2 and 3 do.
- The Devil says "Nothing leaves Cow Hell except aboard my engine." at Act 3's opening and again in the ending's first
  picture (line 615). That is a refrains finding. Let the ending's picture carry it without the line, or drop default
  12 with that reason.
- Section 7.5 drops default 7. Default 2 must be dropped with it, or the turn check finds no turn.
- "Overhead" as a fourth mark (lines 292 to 294) is a fourth place for foes to stand and one more mark on the map.
  Three hold LN219's verbs.
- The kit, unless T6 says the crew pictures can be made. Without it the story still stands, as drafts 2 and 3 show.
- Line 659, past runs as Clinker's charts: a screen nothing draws yet.

**Lines.** The liveliest of the five ("I shovel. Who drives isn't my department."). One reads as a guide's (line
389): "This is Brand Junction. Every line in the Low Country runs through here, and so does every head, to get the
Boss's mark." A stoker would say: "Brand Junction. Everything comes through here to get his mark, and that means us."

## draft-codex (fourth)

**Why fourth.**

- It is the smallest build: pools of 8, 6 and 5, three riders picked up on the spine, no herd count, no kit, no turn.
- It is built for the checks: each boss harms a rider at the midpoint, before its fight (lines 30 to 32); each tie is
  shown by the Devil's seal; line 165 lists every needed fact and its scene; no line states an age, a year or a date.
- Rest and Upgrade are separate stops, which the map has.
- The Hangman's car is out for the fight and back after it (line 90), which costs the core nothing.

**Why not higher.** Its run page and screen list ask for what the engine lacks, and it gives no row for any piece.

**Take.**

- Line 165, the list of needed facts and where each is stated.
- A harm to a rider at each midpoint.
- The car back after the fight (line 90).
- No dates in any line.

**Drop or mend.**

- Line 85: a service opened, read and backed out of. The map never goes back.
- Lines 68 and 98: a hard siding that only a tip opens. Use the owner's tip instead: a harder fight that pays more if
  taken next.
- Lines 70 to 81: every branch rejoins after one stop. The map's paths never cross, so three stops cannot each lead to
  all three of the next row.
- Line 224, a score breakdown and unlocks, and line 225, runs replayed stop by stop. The engine has neither.
- Line 220 marks Event "ours" with "distinct options", though every event it writes has one step.
- Line 175, the intro inside the opening ride with a moving camera. The shell plays pictured screens.

**Lines.** Few, and plain. One carries the fight's goal for the plan (line 32): "He kicked the plank right out from
under me. Don't let him get to the brake." She would say: "He kicked it right out from under me." The picture of his
hand on the brake shows the rest.

## draft-1 (fifth)

**Why fifth.**

- Its spine is sound and fits the slots one for one. The Hangman takes the last car with Buck in it in the late
  scene, before the fight (lines 359 to 363). Both ties are said at the midpoints (lines 357, 426). No line states a
  date.
- It leaves the most unwritten. No pool piece has a way out: line 333 makes the passage the map itself, and the gate
  wants a close for each of some 45 pieces. No piece has a row.
- Its flag stops are the widest form of the missing stop: two to four options, each with a cost and a gain (line
  725), fifteen of them, several with costs left open ("at a cost", "has its price", lines 396 to 400).

**Take.**

- The late scene that takes the last car before the fight, and its pair of lines: "Keep going! Don't stop for me!"
  and "I'm not stopping. I'm catching up." (lines 361, 362).
- Midpoints with no fight (lines 350, 419): row scenes, and one fixed fight fewer an act than drafts 2 and 4.
- The Wreck as a prize, the water stop as rest or upgrade, the trader as the shop (lines 285 to 287): all three exist.

**Drop or mend.**

- The flag stops' two to four options (line 725): make each one step.
- *Still on the Front* (lines 405, 473): a follow-up across two acts and a cow who rides on the front for the rest of
  the run. It is a standing effect with no home yet.
- *The Company Store* and *The Bill* (lines 464, 471): take now, pay later. That is near a risk the yard has spent
  (research 6.2), and it needs a debt carried across stops.
- "Ma'am, that's my train." three times in one mouth with default 12 taken (line 870): a refrains finding. Keep it
  once, or drop the default with that reason.
- Hints of one and two, then Act 3 holds only the turn (lines 538 to 544). The check wants a rise. Act 3's silent
  pictures can be tagged.
- "The player can draw on it" (line 718), unless the shell has it.

**Lines.** One is three clipped beats with the turn on the last (line 346): "Name's Buck. I laid this track. Never
thought I'd ride on it." He would say: "I'm Buck. I laid this track, and I never thought I'd get to ride on it."

## For the synthesis, through this lens

- Build on draft-3's shape, with draft-2's facts table as the bible's facts.
- Make every non-fight stop one optional step that pays from the lint's kinds.
- Take the back car in the late scene.
- Take draft-4's cab as the safe place.
- Keep one refrain per speaker.
- State no span the story does not need.
- File the stop-with-a-choice and the run count that moves outside a fight as asks to the harness before T3 leans on
  either.

## Late notes

Read at the start, at each notes append and before this report: LN209 to LN225, 17 rows, unchanged.

| Row | Status | How, or why |
|---|---|---|
| LN209 | not mine | The build is the run's; a judge writes one report. |
| LN210 | taken | Checked that all five tell his plot, and that no drop above touches the intro's words. |
| LN211 | taken | Checked that every draft carries puns in names and one mouth; no drop above removes them. |
| LN212 | not mine | Balance is T3's. I name what each draft asks of the engine so T3 knows it early. |
| LN213 | taken | Checked each draft builds the line as given, and weighed what "pick up damned souls" costs the engine in each. |
| LN214 | not mine | T3's mechanic. |
| LN215 | not mine | T3's mechanic. |
| LN216 | not mine | T3's example cards. |
| LN217 | not mine | T3's example cards. |
| LN218 | not mine | T3's mechanic. |
| LN219 | taken | Weighed the map marks for boarders, riders and wreckers against what the map can draw. |
| LN220 | taken | Weighed each draft's three bosses against the boss, seam and villain checks, and the rearmost car against the engine. |
| LN221 | not mine | T6's look. |
| LN222 | not mine | T6's and T7's drawn train. |
| LN223 | not mine | T3's and A6's. |
| LN224 | not mine | T3's. |
| LN225 | not mine | A verdict on the pitch. |

## Done, and open

Done: the five drafts read and ranked through the one lens, with what to take and drop by line.

Open:

- I did not run `pnpm yard check --stage T2`. It reads `bible/story.ts` and `bible/screens.json`, which the synthesis
  writes. Every "passes" above is read from the check's source against the draft's text, not from a run.
- I filed no ask. The two engine gaps hold up the synthesis and T3, not this report; whoever decides the story files
  them.
- The sections listed under "What I read" as taken from the drafts' reports were not read line by line.
