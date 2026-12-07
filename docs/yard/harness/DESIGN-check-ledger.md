# DESIGN.md checked against the owner's ledger

2026-12-07. An independent check of `DESIGN.md` through one lens: the 162 rows
of `owner-ledger.md` and the later notes (BRIEF 5.13 to 5.15). For each
correction it asks four things. Would this design have produced the right thing
before the owner said it. Is each "caught" backed by a measure. Which principle
is stated and never checked. Where does the design do the thing the owner
corrected.

Read in full: `DESIGN.md`, `owner-ledger.md`, BRIEF 5.2 to 5.5 and 5.10 to
5.15, `noir/story-v2/for-the-harness.md`. Read in part: the checker's verdict
on the discovery tool, the run-log notes, the Spire run-data brief. Nothing was
run. Section numbers are `DESIGN.md`'s unless marked.

## 1. Verdict

The runner, the note path, the trust levels and the "works as written" checks
hold up against the ledger. They answer the corrections ranked 5, 8, 10, 11
and 12 by cost, and the player and difficulty half of rank 1.

The design repeats four of the owner's corrections in a new form:

| The owner corrected | Where the design does it again |
|---|---|
| Tuning to the wrong player (L64, L131) | The pace and fight-spread bands hold the strongest player on Hard to figures counted from the reference game's base difficulty and first runs (finding 1). |
| Conservative design (L124, L125) | Caps are listed and kept by a typed reason. Boldness ships as a variant. What restrains power is a band; what asks for power is a report (findings 2, 3). |
| A target invented and then tuned to (L128, lint 22) | The grade rests on four maintainer numbers whose † was dropped. The go line for the reference player is an unmarked 15 points (findings 4, 5). |
| An example read as a rule (B 5.13) | The first game's story method, its two ways through an encounter and a hedged drinking table are gates on every game or pins no tuner may cross (findings 6, 8). |

It also over-corrects once: "The rules are guidelines" was said about rarity,
and the design makes every design rule advisory, the owner's flat instructions
included (finding 7).

Section 9 counts 27 rows "Caught". Twelve of them do not meet section 9's own
definition (section 3 below).

## 2. Findings, worst first

| # | Finding | Place | Rows |
|---|---|---|---|
| 1 | Bands for the strongest player on Hard are the reference game's base-difficulty and first-run figures | 5.2, 3.4 | L64, L65, L68, L77, L80 |
| 2 | Boldness is reported and restraint is banded | 5.5, 5.6, 2.8, 0.3 row 17 | L114, L124, L125, L133 |
| 3 | The proposal gate lets a cut through for an always-pick | 5.4, 5.2 | L34, L128, L135 |
| 4 | The grade is decided by proposed numbers with the † removed; game two's Hard centre has no source | 2.8, 5.2, 3.4, 4.8 | L121, L123, L134 |
| 5 | "Get good first" passes on 15 points over the old bot | 11 unit 6, 4.4, 4.6 | L129, L130, L53 |
| 6 | The first game's shape is gated onto every game | 6.2, 6.5, 2.2 A5, 4.4 C1, 7.3 | B 5.13, B 5.14, L18, L76 |
| 7 | 1.5 has no mark for an instruction, and its classes are not the ones sections 3, 6 and 7 use | 1.5, 3.2, 6.5, 7.4 | L82, L75, L117, L140 |
| 8 | The drinking table is pinned as an owner number; the owner hedged it | 1.5, 5.4 | L72, L81 |
| 9 | The enemy-growth check passes on the state the owner corrected | 5.2, 5.5, 9 | L123 |
| 10 | Nine rows have no holder, and `ledger check` accepts a line of prose as one | 3.8, 5.2 | L23, L25, L27, L28, L33, L49, L61, L73, P1, P3 |
| 11 | "Caught" and "This form" are told apart by nothing measurable | 9, 3.3 | 12 rows |
| 12 | With no stops, tuning still ends at 15 and 20 hours and getting good at three rounds | 2.5, 2.7 | L3, L137 |
| 13 | A direction's step is sized below what a player can feel | 5.6 | L138 |
| 14 | The stage graph runs the mechanic beside the story | 2.2, 6.1 | L13, L17 |
| 15 | An advisory check still makes fix items and asks for reasons | 1.4 step 6, 3.2 | B 5.13 |
| 16 | The marks on the 162 existing rows are never shown to the owner | 1.3, 11 unit 2 | L82 |
| 17 | Smaller points | several | |

### 1. Bands for the strongest player are the reference game's beginner figures

**What the design says.** 5.2: "Pace: median 3 turns in Act 1's ordinary
fights, 4 to 5 later; one-turn closes under 5%", class "band (reference,
counted)". "Ordinary fights, per act: clean 15 to 40%; the 90th percentile of
cost at least 12% of max health", class band. Both "for the reference player on
Hard".

**What the datum is.** `research/gap-spire-run-data-act-and-fight-loss.md`,
Table 2: "Values are A0 / first run, 2020." That is the base difficulty, all
players, and first runs. Its own recommendation 6 says the turn counts are "for
newcomers".

| Design's band | The cell it came from | Population |
|---|---|---|
| Median 3 turns, then 4 to 5 | Act 1 normal 3 / 3; Act 2 normal 4 / 5; Act 3 normal 4 / 4 | Base difficulty / first run |
| Clean 15 to 40%, every act | Act 1 normal, no damage taken: 40 / 16% | The same. Acts 2 and 3 read 16 / 8% and 22 / 13%, so the band is not the reference's figure for those acts either. |
| 90th percentile at least 12% | Act 1 normal: 16 / 20% | The same |
| One-turn closes under 5% | None. A maintainer's number with no † | n/a |

The same brief shows skill moves these figures: after 100 hours the median loss
in an Act 1 normal fight falls from 2.5% to 1.4%.

**Why it matters.** This is the rank 1 correction at the level of the datum.
The owner: "You should always be baselining it against the most skilled version
of yourself." And on pace: "If you're not turbo overpowered it can take, I
don't know. Look up the general average number of rounds and see if we're way
the fuck off." The ask was a coarse check on a deck that is not overpowered.
The design makes it a band on the bold build. A deck that goes off closes
ordinary fights fast and clean. Under these bands that reads as out of band,
and "power meets power" answers with more enemy health. The owner had already
corrected the first turn count built from this sentence: "I don't think a hard
5-turn clock is the correct approach... I was just going from memory." L77 and
L80 hold that length is a means and that briefs cite the reason, not the
number.

**Fix.**
- Every `reference` target carries its population: difficulty, skill slice,
  sample. A target may band a rung only when the population matches it.
- R1 recounts turns, no-damage share and the 90th percentile by act for the top
  difficulty and for winning runs. The brief already holds 124,193 runs at the
  top Ascension from 2020.
- Until then pace and spread are advisory on the reference player, and are read
  as given on the newcomer rung on Regular, which is the population they
  describe.
- Pace is one-sided and coarse. It fires when the median is more than a turn
  under the matched figure in runs that did not go off. Runs that went off have
  no floor on turns and no ceiling on clean fights.
- "Under 5%" is classed `ledger†`.

### 2. Boldness is reported and restraint is banded

The owner: "this is all built very conservatively... games are meant to feel
like you're breaking the game a little bit." The ledger adds that the session's
habit is to under-shoot (L138).

| What asks for power | How it is held | What restrains power | How it is held |
|---|---|---|---|
| No cap for safety | A list. "A designer keeps it with a `why` or drops it." | Win rate above its band | Band; opens the cut exception |
| A spike in every deck | A † number (3 times) | Pace | Band |
| Something goes off | No definition | Clean fights at most 40% | Band |
| The bold build | A variant, `bold-1` | An always-pick | Opens the cut exception |

**2a. A cap survives on a typed reason.** 3.5 says no check reads a label its
author typed, and names the cap's `job` as the example. 5.5 then lets a
designer keep any cap "with a `why`". The ablation cannot tell a safety cap
from a design cap: removing "Grit at most 3" raises damage, so the cap "does
something", and the reason writes itself. Unit 3's proof is that the Mean Drunk
cap is listed. Listing is not removing. The designer who keeps it is the same
model that wrote lint 22.

Fix: the default is removal. A cap stays in the base game only when the loop
finder returns a true infinite without it, or when the Hard win rate is still
above its band after the enemy-growth probe. No `why` is read. The page prints
caps kept and caps removed.

**2b. "Goes off" is never defined.** The grade "Tuned" needs "something goes
off in runs the reference plays" (2.8). The ratchet holds "the share of the
reference's wins that go off" (5.5). The swing step is 30%† of that share
(5.6). No section says what makes a run one that went off. 3.3 gives it to a
model reader. So a core band, the ratchet and a direction's unit rest on a
reader's taste or on nothing.

Fix: define it in engine terms in `targets.ts` before any check uses it: damage
a turn in the last third of a boss fight against the first third, and the best
single turn against the act's median enemy health. Set both numbers from
controls, not from a †.

**2c. The spike number has no positive control.** "Both must fail on 17a6f39b
... or they are rewritten" fits the check to one failing case. A check that
fails everything passes that test. By arithmetic on the reference game's
published card values (not run): its starter deck plus Demon Form, playing
three Strikes a turn, deals about 24 at turn 2 and 60 at turn 8, which is 2.5
times. The card the owner
named as the example of a spike does not clear the design's 3†.

Fix: two controls on `content-probe`. Must fail: 17a6f39b. Must pass: the
reference game's own spikes at their published values, and the first game's
state before ruling 13, where "two relics reached Grit 17 by turn 12". The
threshold is read from the gap between them.

**2d. Bold is a variant and the draft is the base.** 0.3 row 17 and 5.6 ship
`base` and `bold-1` and let model breakers pick the default. The owner has
given the direction already (B 5.10). By L138 the asked step is the base and
one step beyond is the variant.

Fix: `base` carries the bold critic's list once measured. `bold-1` goes one
step further. The cautious draft is not shipped.

### 3. The proposal gate lets a cut through for an always-pick

5.4's first refusal: a change that removes power is refused "unless its target
is one of three: the win rate above its band, an always-pick, a true infinite",
given a failed buff and a failed enemy-growth probe. Three faults:

- The third refusal row refuses any power-removing change whose target is
  advisory or †. Always-picks are "advisory at 3†" (5.2). The two rows
  contradict each other.
- Neither precondition can bear on a pick rate. Enemy growth does not make a
  card less taken, so "tried first and failed" is always true.
- The first game's sim read Study as "the act's one decision (always-pick)",
  and the economy step then cut it. Replayed with that word as its target, the
  proposal passes the first row. Section 9 marks L128 "Caught" on that fixture.

This is the best option weakened for variety, with a form to fill in. The
owner: "Rest is something that you do when you have to." And on a card that is
always taken: "you never are sad to pick up a fucking adrenaline." The Grit
card the owner called "incredibly powerful" would be taken at over 90% by a
reference that plays well, and the BRIEF says it "stays strong".

Fix: delete "an always-pick" from the exceptions. A count of always-picks over
the line is answered by buffing rivals (L135) and is a list on the page. The
word applies to cards only, never to a day off.

### 4. The grade rests on proposed numbers, and game two's centre has no source

3.4 says a `ledger†` number is advisory. 2.8's grade "Tuned" needs four core
bands. Three rest on such numbers, and the fourth has no number:

| Core band | Number | In the ledger | In 5.2 |
|---|---|---|---|
| Hard win rate around its anchor | ±10 points | L121: "within 10 points†" | "±10 points", the † gone, band (owner verdict) |
| Something goes off | 3 times | L114: † | "3†", yet class band |
| A poor start still wins | half the overall rate | L134: † | "half†", yet class band |
| No dead status | "a gain the size of a build" | L116: an interval that excludes zero | band, no number |

Outside the grade, L123's "loses by Act 2†" is a band in 5.2 with the † gone.
Unmarked and invented as well: C3's "15 points" (a gate inside the
certificate), unit 6's "15 points", and L65's and L68's figures (finding 1).
The autonomy critique named this laundering. The `ledger†` class answers it
only for numbers that kept their mark.

**Game two.** The Hard centre is "the reference's measured rate on 17a6f39b".
That is one game, one build, one pilot. 4.8 says a band's centre is trusted
after "C0 on the build a person called well-tuned". A second game built with no
stops has no such build. 3.8 lists "whether the difficulty feels right before a
verdict exists" as not measured. So the primary target of principle 1 has no
stated source for the run the owner most wants to see.

Fix:
- Restore the marks. A core band whose number is not `owner` or matched
  `reference` cannot decide the grade. The grade line names the source of each
  core band: "Tuned; 3 of 4 core bands on proposed numbers". "No dead status"
  takes the ledger's line until the plant gives it a scale.
- State the rule for a new game: the centre carried from Four Dollars is a
  verdict about another game, so it is advisory. The owner's floor gates the
  player ("Even an AI player should be able to beat hard", and 25% from day 1).
  A verdict at stop 2 replaces the carried centre. With no stops the page says
  "anchored on another game".
- Re-measure the centre whenever the reference player's version changes. 4.4
  reruns the certificate on the mechanics hash only.

### 5. "Get good first" passes on 15 points over the old bot

The owner: "self-evals have to get to make a good game. You have to get good at
playing the game." Rank 2 by cost.

| Test | Pass line | Problem |
|---|---|---|
| Unit 6, the go or no-go | Reaching the final boss rises 15 points over the shipped expert | The shipped expert won 6 to 11% of runs. The owner nearly won on a second run. 15 points over that is not "as strong as a strong human" (L53, L129). It is reaching the boss, not winning. |
| C0, outcome against people | "The gap is recorded." A kind is a reference "when it was near the owner" | No pass line. "Near" has no number and no sample size. |
| C2, the first game blind | Includes the owner's deck "after item 7" | Section 9 says L130 is "Not caught today". Nothing makes unit 6's go wait for it. |
| `owner-runs` | "A gate with a number" | I found no recorded owner run in any worktree's `yard/playtests/owner-runs`. The run-log notes record the folder empty three times on 12-06, and say saves from 17a6f39b are refused by content hash. The verdict build and the recorded builds are different builds. Logs kept outside git may exist; the design gives no count. |

"The smallest set that lets the first game's retune start: units 1 to 6 and 9"
leaves out unit 7 (C0), unit 8 (the challenger) and unit 10 (the backtest that
proves the checks). The retune would move numbers on a player judged only
against the old bot, by checks not yet shown to fail on their fixtures. That is
the first game's order again.

On a no-go the design makes "the degraded mode the plan for every game until it
does" and schedules units 14 to 20 and a second game. No unit works on the
player after unit 6. The harness would be made general around the one part the
owner called most of the job.

Fix:
- Unit 7 runs before unit 9. It is 3 to 5 hours.
- Unit 6's go line is C2's clauses, the owner's deck included once unit 5
  lands, not a margin over the old bot.
- C0 states n. Under ten human runs it prints "n = k, not a measurement" and
  moves no trust flag. Until then the benchmark is what the owner reported in
  words (the card, the upgrade, the deck), and the page says so.
- Unit 7 converts the 17a6f39b saves in a scratch checkout, as the run-log
  notes describe, or states that none exist.
- On a no-go the next unit is the player again, with no fixed hours. Units 14
  to 20 wait.

### 6. The first game's shape is gated onto every game

1.5 says a story beat is an example and "design, balance, story and style rules
are therefore advisory by construction". Sections 2, 4, 6 and 7 then gate
these:

| Gate | The owner's words | What it forces on a new theme |
|---|---|---|
| Story check 6, a collectible with a dealing rule and two finales | "This is something where I'm going to give you an example" | A collectible and branching finales in every game |
| Story check 4, an edge from every boss to the villain | "you can write the story that is about how each act's big bad is masterminding their city" | One villain who pays every boss |
| Story check 2, the spine names "the genre turn" | "If we're going to do this sudden switch into the occult" | A genre turn, or a gate that cannot be read |
| Story check 8, a full or near-full heal at each seam | Said of this game's pacing | 6.3 calls it a default a theme may change. 6.2 gates it. It cannot be both. |
| Story check 10, the reward "holds gold, a heal, a card or a tip" | "Something like they drop a little bit more coin, or you get an extra card pick..." | "Something like" is in 1.5's own list of how an example is recognised. The owner also allowed a step that does nothing and does not say so: "that's an aesthetic choice." |
| 6.5, every ordinary encounter finishes "by fighting alone and by the mechanic alone" | L18 is marked "Four Dollars' own mechanic" | A defining mechanic that is a second win path |
| A5's ablation: if "fighting unable to finish" ends every run, back to T3 | The same | A mechanic that is not a win path is redesigned into one |
| C1's plant "a line that wins through the defining mechanic alone" | The same | The same |
| 7.3, weather "on about one place in five" | "we just don't want rain all the time! Occasionally is good!" | A share the owner never gave |
| 7.3, coverage of "each district" | This game's city | A map with districts |

Each is the summons lint again: a remark about one game, built as a rule with a
test.

Fix:
- Split the twelve story rules. Any story: rule 1, rule 9, the string half of
  rule 10, the dates of rule 12. These may gate. This story's method: rules 2
  (the genre turn), 4, 6, 8 and 11. These are defaults T2 may take or drop with
  a reason, read as advisory.
- "Two ways through" is a property a mechanic module declares. When declared,
  the census and the ablation apply. When not, the ablation asks one question:
  does switching the mechanic off change the reference's results.
- An optional step's reward is any non-empty reward.
- Weather has no share. Coverage reads the places the game's bible lists.

### 7. No mark for an instruction, and classes that do not match

**The over-correction.** "The rules are guidelines, they're not 100%" was said
about rarity. "It doesn't have to be a test-enforced rule" was said about
summons, in a message that also withdrew the rule's content. 1.5 turns the two
into: every rule from a note "blocks nothing", and each exception carries a
`why`. The owner also said: "Normally when I provide an instruction, there is
some reason to follow it." BRIEF 5.5 names "No timer" as an instruction. In 6.5
"No clock" is advisory. In a run with no stops a designer may add a countdown
and type a reason.

Two things are mixed: whether an agent may depart from a sentence, and whether
a test holds it. The table has no mark for a sentence that is kept and needs no
test. L82's proxy had three marks: instruction, example, owner number.

**The mismatch.** 1.5 allows a gate for four kinds. The design's own gates fall
outside them:

| Gate in the design | Place | What 1.5 gives it |
|---|---|---|
| Clipping | 7.4 | 1.5 names "a clipped control" as its example of advisory |
| Resizing | 7.4 | A complaint about an instance: "no standing check" |
| Arrivals wait a turn | 3.2 | "should not": a rule, so advisory |
| Glyphs; rarity shown; enemy hover | 7.4, 6.5 | Style rules: advisory |
| Sameness at zero; offers exceed takes; steps | 6.5 | Design rules: advisory |
| Seven story checks | 6.2 | Story rules: advisory |

So "advisory by construction" is not true of the design as written, and an
intake agent that follows 1.5 would not reproduce sections 6 and 7. The word
list misfires too. "It feels like there's nothing that's going to absolutely
pop off" matches the complaint row. The owner said of it: "this is kind of the
design philosophy."

Fix:
- Add the mark **Instruction**: kept in the game it was given for. A departure
  is not an exception with a reason. It is an entry in "Decided in your seat"
  with both variants built.
- Give each row two fields: binding (kept or loose) and holder (gate, census,
  brief). "Guidelines" sets the first to loose for the rows it was said about.
- Make the gate kinds match what is gated. Add a fifth: the screen shows every
  control and every state at every size. Mark a chassis default's own example
  as a test of the default, not a rule on every game.
- Marks are judged from the whole message. The word list is a hint for the
  judge.

### 8. The drinking table is pinned, and the owner hedged it

1.5 uses L72 as the model of an owner number: "a test that pins every cell",
class gate. 5.4 refuses "a change to a path the owner pinned".

The owner's words: "I don't know... my thought is that it's something like a
percentage chance... Maybe they alternate, like a 20% chance to miss. At 3
drinks it's just a 20% chance to miss... etc." By 1.5's own recogniser
("maybe", "something like") that is an example. BRIEF 5.5 lists "the drinking
table's steps" among the numbers that "are changed when play shows they are
wrong". Only "You refuse to drink any more once you've hit ten" is flat.

L72's real lesson is order: build the owner's numbers before your own. The
design keeps the order and adds a lock the owner did not ask for.

Fix: an owner number is an unhedged figure ("About one in four", "Default
should be 3 to 4"). A hedged table is built first as given and carries its
dated comment. It is an example. Tuning may move it with a cause table, and the
change heads the change list (L81).

### 9. The enemy-growth check passes on the state the owner corrected

Section 9 marks L123 "Caught" by two things. The growth ratios are tagged
inferred, so they are advisory. The band is "a deck that never built loses by
Act 2".

On the faulty build the cautious bot won 6 to 11% of three-act runs. A deck
that never built already lost by Act 2 there. The check passes on its fixture.
Section 11: "A check that passes there is not a check." The recorded fault,
"Act 3 cost less than Act 2", is measured by nothing.

Fix: band the shape for the built deck. The reference's turns to kill and cost
per ordinary fight do not fall from one act to the next. The fixture is the
state where Act 3 cost less than Act 2. Median enemy health by act is printed
beside the reference's counted figure once R1 has one.

### 10. Rows with no holder, and prose counted as a holder

No section holds these, by number or by content:

| Row | The owner | What is missing |
|---|---|---|
| L25, P3 | "a few archetypes that it is built around"; "Weak archetypes are not shipped" | No band that each archetype's best build wins on Hard. The ledger's rank 2 names this as the earlier signal that was specified and never built. |
| L23 | "you can intentionally choose" | No reading that a lopsided deck's best route differs from the default route |
| L49 | "then I should be able to streak" | The reference's rate on Regular is never read. "Skill pays" is that a better bot wins more, which C6 already holds. |
| L28 | "mechanisms that explicitly reward you for going with a variety" | No lint or census |
| L33 | "an enemy-specific strategy" | No per-enemy notes in the players |
| L27, L61, L73, P1 | Adjacency and statuses; end-turn and energy keep the style; risk cards above the curve; win-more gets a steep cost | Brief lines at most |

`ledger check` (3.8) accepts five bindings: a check, a default, "a brief line",
a stop item, or none. Section 10 row 17 says each row "resolves to a check with
a plant". That can be true of at most 89 rows, the ledger's lints, evals and
gates. The other 73 are 41 defaults, 22 constraints, 7 stops and 3 none. A brief line is the binding that failed in the
first game: P1 and P3 were saved lessons, and the session built the opposite.

Fix: add the L25 band (each archetype's best lab build beats the reference's
median run on Hard, or it is buffed), and readings for L23 and L49. Every
constraint row names one observation that shows the brief was followed. Every
page prints, under "Not measured", the rows held by prose alone and their
count.

### 11. "Caught" and "This form" are told apart by nothing measurable

Section 9 defines Caught as failing the first game's state "and would fail a
new game's version of the fault". The second half is the author's judgment.
L117 (a fuzzed property) is "This form" and L144 (a fuzzed property) is
"Caught". L143 (an input test) is "This form" and L118 (an input test) is
"Caught". L75 and the B 5.13 intake row are the same fault and carry different
verdicts.

Fix: Caught means two red results: the fixture, and a plant of another form on
`content-probe` written by an agent that did not write the check (3.3 already
asks for that plant). `backtest` prints both columns. One red is "This form".
Section 3 below re-marks twelve rows on that rule.

### 12. With no stops, the ceilings are the with-stops ceilings

The owner: "I want to see sort of how good a game you can make by going into
completely autonomous mode." And: "I have a lot of accounts. I have a lot of
time."

2.5 removes the phase clock with no stops. It keeps "Tuning (A6, F3): 15 h and
20 h" and "Getting good: 3 rounds", then the degraded mode. The first game
spent days on these. A run with no stops would close its bands at hour 20 and
grade itself "complete, untuned". That is a cap whose only job is caution.

Fix: with no stops both loops run on progress. A loop goes on while a round
moves its worst gap beyond the interval. Two flat rounds trigger the premise
attack. A third ends the loop. Hour ceilings apply only when a stop is waiting.

### 13. A direction's step is below what a player can feel

5.6: one step of difficulty is "8 points†" of Hard win rate. A person who plays
three runs cannot feel 8 points. One step beyond is 16. "Tight, loose" are
mapped to swing with the win rate held, though in B 5.11 the phrase is a
supposed case ("If I say...") after the real ask, "swingier".

Fix: a step is the smallest change the breakers tell from the base, blind, in
the number of runs the owner plays. One beyond is told from the step. Intake
restates which axis it read and why.

### 14. The stage graph runs the mechanic beside the story

2.2: "T2 story, cast and world ‖ T3 mechanic". 6.1: "Story outline and cast.
Then the defining mechanic." L13 is a gate: "The mechanics stage needs the
story outline and a style sheet as inputs." The owner: "The story and overall
aesthetics come first."

Fix: T3 needs T2's outline. L13 binds to that edge in `graph.ts`, so `ledger
check` reads it.

### 15. An advisory check still enforces

1.4 step 6: each place a new check fails "is a fix item for the lane that owns
the place". 3.2: each exception "carries a `why`" and is judged; three pages
without a change raises it. The summons census "shows the outliers". A designer
agent under that pressure will not write the weak caller who brings a hard
person, which the owner called fine.

Fix: an advisory check makes a list and nothing else. Only the instance the
owner named is fixed. Exceptions need no reason. The page shows the census
without the word "outlier".

### 16. The marks on the existing rows are never shown to the owner

Unit 2 writes `rows.json` "with marks and scopes" for 162 rows. The marks
decide gate or advisory, and this game or every game. They are made by the same
reader who built the summons lint and pinned the drinking table. "Read as a
rule" shows only checks "made from an owner sentence since the last stop".

Fix: the first page of unit 13 shows every row's mark once, every-game gates
first, each struck by one word.

### 17. Smaller points

| Point | Place | Fix |
|---|---|---|
| A late note every agent lists as `not mine` is missed | 1.4 | `advance` fails a row with no taker after one cycle |
| Agents do not commit; parallel units share a lane's tree; `stage start` resets the branch (P12) | 2.3 | The integrator commits a checkpoint at each unit's result and at a stop. `stage start` refuses a dirty lane. |
| Loop budgets are "scaled by `pnpm bench` taken at stage start", so a machine the harness loaded gets a longer budget (L86) | 2.5 | Scale only for load outside the harness's process tree, with a cap on the factor |
| A cause may be labelled "guess"; nothing refuses a change resting on one (L66) | 5.4 | The gate refuses an unmeasured cause |
| A failed token buff satisfies "buff before you cut" (L135) | 5.4 | The buff is written and judged by an agent that did not propose the cut |
| A restricting ruling gates if it "cites a ledger row": a typed label | 3.4 | The citation is judged by an agent that did not write the ruling |
| The before-and-after test changes the grade on model preference; 3.8 lists fun as not measured | 5.6 | Report it. It does not move the grade. |
| "No control is disabled while a choice is pending" is a new rule made from one frame (L100) | 7.4 | Check that no control changes state without a visible cause |
| "Only some enemies show their pattern" is held for one affordance (B 5.15) | 6.5 | One census: for each kind of thing and each affordance, the share that has it. A share strictly between 0 and 100% is a finding. |
| The shelf build is "prepared only at grade tuned or with the owner's yes"; the page for stop 3 promises it; the deploy waits for a yes anyway (L97) | 2.2 F7, 1.3 | Prepare it at any grade |
| 800 images against "Every new monster needs a new skin"; past the cap a key is "drawn in code" | 2.5, 7.2 | State the count the content needs. A stand-in for an enemy fails coverage. |
| The size grid stops at 1024 wide; visitors to the shelf arrive on phones (L97) | 7.4 | Say on the page that phones are not supported, or add a size |

## 3. Section 9's verdicts, re-read

Twelve of the 27 "Caught" rows change on finding 11's rule.

| Row | Design's verdict | Mine | Why |
|---|---|---|---|
| L58 | Caught | This form | The 40 references are chosen by the builder's model at T1. The owner: "all of your designs are primarily orange/black". A set chosen with that bias passes. Add: the candidate styles differ in dominant hue, and each prints its red-plus-orange share beside the two discarded palettes. |
| L68 | Caught | This form, wrong population | Finding 1 |
| L100 | Caught; the rest is reader | This form; reader | The deterministic half tests the one frame's fault |
| L102 (in L101 to L104) | Caught | This form | A list of five words. "Previously" and "no longer" pass. |
| L116 | Caught | On a condition | "A gain the size of a build, on the plant's scale" has no number until unit 10 |
| L123 | Caught | Not caught | Finding 9 |
| L125 | Caught | Listed, not caught | Finding 2a |
| L128 | Caught | On a condition | Finding 3: refused only if "an always-pick" leaves the exceptions |
| L135 | Caught | This form | A token buff passes |
| B 5.13, the summons sentence | Caught | This form | One known sentence. L75 is the same fault and is marked "This form". |
| B 5.13, resizing | Caught | On a condition | "No element that jumps" has no number |
| B 5.14, one painting | Caught | This form | It compares files. The fault was one woman seen as three people. Three files of one face pass. Add a likeness measure across the cast. |

Revised count of the 66: 15 caught, 6 on a condition, 16 built in, 13 this
form, 2 partly, 4 reader, 1 advisory, 3 mixed (L101 to L104 joins them), 6 not
caught or listed only.

By the ledger's cost ranking, would the design have produced the right thing
unprompted:

| Rank | Correction | Answer |
|---|---|---|
| 1 | Wrong player, wrong difficulty | Yes for the player and the table. No for the reference figures (finding 1). |
| 2 | Self-evals that miss what a good player finds | Not yet, as the design says. The go line does not wait for it (finding 5). |
| 3 | Conservative design | Partly. Lint 22 could not have gated. The caps would be listed and kept (finding 2). |
| 4 | A clock and a screen of sentences | Words: yes. The clock: this form. |
| 5 | Loops too heavy | Yes |
| 6 | Art direction and palette | Composed screens: yes. Palette: only against references the builder chose. |
| 7 | No intro, home, map, joins | Yes, by defaults written after the fact. The parity table adds only what the reference game has. |
| 8 | Interface faults | Yes for those forms |
| 9 | The drinking rule built twice | No, as the design says. And the table is now locked (finding 8). |
| 10 | The wiki | Yes |
| 11 | Nothing pushed, leftovers | Yes |
| 12 | Exact next-move tables | Yes |

## 4. The sixteen principles: stated, or checked

| # | Principle | Status | Gap |
|---|---|---|---|
| 1 | Tune on Hard, against the strongest play | Checked | The reference figures are for another population (finding 1). Nothing stops a lower rung being read as a dial except 5.1's sentence. |
| 2 | Get good first | Checked, weak line | Finding 5 |
| 3 | Explain a number before moving one | Checked, weak line | A cause may be a guess. An easy result is a finding only above 95%. |
| 4 | Judge by the spread and by what is left | Partly | The spread's numbers are unsourced. The leaving build "has no pass line". Per-archetype viability is absent. |
| 5 | Build bold | Stated | Finding 2 |
| 6 | Buff before you cut | Checked, weak line | Findings 3 and 17 |
| 7 | The asked step and one beyond | Built in | Finding 13 |
| 8 | It is your game | Partly | No instruction mark; historic marks unseen (findings 7, 16) |
| 9 | Theme first, then one mechanic | Stated, contradicted | Finding 14 |
| 10 | Mechanics work as written | Checked | The strongest part of the design |
| 11 | The result, not the process | Checked, this form | A word list |
| 12 | Visual, few words | Checked | The fight screen's 30 is a count the owner accepted, not a number the owner gave. By 1.5 it is an anchor, not a gate at 30. |
| 13 | The world makes sense and is a place | Reader | As the design says |
| 14 | Never surprise the player | Checked | For the inputs listed |
| 15 | Measure against the real reference | Partly | Population unmatched; the reference set is the builder's pick |
| 16 | Two fast loops and a clean machine | Checked | Budget scaling; uncommitted work in a shared tree |

## 5. BRIEF 5.13 to 5.15, note by note

| Note | In the design | Holds? |
|---|---|---|
| 5.13 summons: "it doesn't have to be a test-enforced rule" | A census, advisory; intake's fixture | For that sentence. The same over-read is in findings 6 and 8. The census still presses (finding 15). |
| 5.13 resizing | The resize sweep, a gate | The measure needs a number. 1.5 would give it no standing check. |
| 5.13 recording | The run log, on by default | Yes. No count of human runs is stated. |
| 5.14 a written story, one villain, recurring cast | Story checks 2, 4, 5 | Checked for this game. Gated on every game (finding 6). |
| 5.14 cutscenes, a heal, no forced fight | A default and a gate | Pick one (finding 6) |
| 5.14 a ritual built from the run | Story check 6, a gate | The owner called it an example (finding 6) |
| 5.14 "Every new monster needs a new skin" | Story check 9 at the manifest | File identity only |
| 5.14 Study and Rest in the office | A default for every game | Said of this game. Harmless as a default a theme may change. |
| 5.14 optional steps pay | Story check 10 | The string half is right. The reward list is the owner's "something like". |
| 5.14 rarity, "part of all the games" | Defaults; identity advisory; the mark a gate | Yes. "Or something like that" is kept by the bible's override. |
| 5.14 "The rules are guidelines" | Every note's rule is advisory | Over-read (finding 7) |
| 5.14 the hook does not fit | A reader; "likely not caught" | Agreed |
| 5.15 after-shuffle marks | A default; "not caught" | Agreed |
| 5.15 enemy patterns | A census, a gate | Yes for this affordance (finding 17) |
| 5.15 reinforcement learning | 4.5, 4.7 | Yes |
| The late-notes file | 1.4, unit 11 | Yes, but for a row nobody takes (finding 17) |

## 6. What stands

- One command, state on disk, revive from transcripts, a stage closes what it
  started, pushes after every merge (L83, L85, L91, L93, L96, L113, P18).
- A note reaches a running stage through the late-notes file and is proved on
  the build the owner was looking at.
- `blind`, `undecided` and `untrusted` forbid a change from a bad reading. This
  would have stopped the Act 1 tuning at 96 to 100%.
- Power is computed, not declared. The easing ledger. A low win rate is a
  player stage first.
- Promises written before the engine, the value of the second use, sibling
  edges, the fuzzed scry property (L26, L142, L144).
- Input tests for peek, back out and staging (L118, L119, L143).
- Spoilers folded shut, which respects "figuring out that level of optimal
  strategy is fun".
- Section 9 and section 10 say plainly what is not caught. This check adds to
  that list. It does not find the list dishonest.

## 7. Not checked here

- Whether the hours in section 11 are right.
- Whether the mechanic contract fits a second mechanic.
- Any claim that needs a run: every verdict in section 3 is from reading.
- The Demon Form figure in finding 2c is arithmetic on published card values.
