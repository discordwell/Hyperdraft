# The harness, designed from its self-evals

2026-12-06. One of three independent designs. This one starts from the question
the owner put last: "self-evals have to get to make a good game. You have to get
good at playing the game." Every other part of the harness is arranged around
what it can tell about its own game, and how far each of those readings can be
trusted.

Sources: `owner-ledger.md` (rows L1 to L144, P1 to P18, sixteen principles),
`audit-tools.md`, `audit-process.md`, `audit-players.md`, BRIEF 5.10 to 5.12.
A threshold marked † is a proposed starting value. Every other number comes from
the record.

## 0. The design in one page

1. **A check is a typed record, and every check has a plant.** A plant is a
   defect made on purpose that the check must catch. A check with no plant
   cannot be registered. The first game's own defects are kept as plants, so the
   backtest in section 9 is a command, not an argument.
2. **Numbers have five levels of trust.** Data, engine, pilot, reference player,
   reader. A check states the level it needs. A level is open only while its
   certificate holds for the current content. Tuning cannot start on a closed
   level.
3. **The harness gets good at the game before it tunes it.** A deck lab, values
   by mode and by upgrade, a build search, model players whose claims the lab
   tests, and a ladder. The top search rung is the reference player. Eight
   acceptance tests certify it. One of them runs on generated content with
   hidden answers, so it works on a game nobody has played.
4. **Hard, three acts, the reference player is the first measurement.** Regular
   is generated from Hard. Weaker players are read after. All three acts exist
   in rough form before any act is tuned.
5. **Taste is held by structure first, play second, readers third.** Lints on
   content data (a cap must state its job, each archetype has an unconditional
   spike, summons are lesser, enemies follow the reference growth curve). Lab
   and run evals (damage that grows, systems that multiply, a best deck far
   above the median deck). Model readers (breakers, a first-look reader).
6. **Tuning proposals pass a gate that knows the owner's corrections.** It
   refuses a cut made to even out pick rates, a cut with no buff tried, a change
   that offsets another number, and any change read on a measure the player has
   already maxed out.
7. **A direction is shipped as two playable variants.** The asked step and one
   beyond, measured in the direction's own unit. With no owner, the finished
   game still ships a base tuning and a bolder one.
8. **Every owner note lands as a check, with what the owner saw as its plant,
   and is swept over the whole game at once.** A correction about one screen is
   a rule for every screen.
9. **The stage graph lives on disk. A stage is one short workflow run.** An
   owner note changes pending stages and never stops a running one.
10. **What cannot be measured is said so.** Fun has proxies, listed in 1.5 with
    what each misses. A run with no stops ends with the same page a stop shows,
    and the list of decisions made in the owner's place.

## 1. The self-evals

### 1.1 What a check is

One registry, `yard/packages/harness/src/checks/`. One record per check.

```ts
type Check = {
  id: string;                 // "bold.cap-states-job"
  rows: readonly RowId[];     // ledger rows it holds: ["L125"]
  level: "data" | "engine" | "pilot" | "reference" | "reader";
  cls: "blocking" | "band";   // blocking: correctness and trust. band: a measured target
  stages: readonly StageId[]; // the stages it gates
  on?: { player: Rung; difficulty: "hard" | "regular"; acts: readonly [number, number] };
  target?: TargetId;          // its band, in targets.ts; never a literal in the check
  budgetSeconds: number;
  plants: readonly PlantId[]; // at least one
  run(game: Game, ctx: Ctx): Promise<Verdict>;
};

type Verdict = {
  check: string;
  state: "pass" | "fail" | "undecided" | "blind" | "untrusted";
  value?: number; interval?: readonly [number, number]; band?: Band;
  stamp: { player: string; playerVersion: string; difficulty: string; acts: string;
           seeds: string; contentHash: string; commit: string; load: number };
  evidence: string;           // a path under games/<id>/verdicts/
  faults?: readonly Fault[];  // for lints: each with the path into the content and the fix it names
};
```

| State | Meaning | Counts as |
|---|---|---|
| pass | Inside the band, interval and all. | pass |
| fail | Outside the band, interval and all. | fail |
| undecided | The interval crosses a band edge at the largest sample the budget allows. | fail for a gate, and reported as undecided |
| blind | The player succeeds at over 95% of the thing measured, so no change can show there. | fail. The check names where the player loses, and the measurement moves there. |
| untrusted | The level's certificate is missing or stale for this content. | fail. The stage that renews the certificate runs first. |

Rules that hold for every check:

- **Five stamps.** Player and version, difficulty, acts, seed pool and range,
  content commit. Machine load is a sixth. A table without them is not a result.
  The first game's tuning tables carried neither difficulty nor acts, which is
  how Act 1 on Regular was read as the game.
- **Paired seeds and an interval** on every comparison (P4). A difference whose
  interval includes zero changes nothing.
- **Three seed pools.** Dev for work, confirm to confirm, frozen read once per
  stop. They exist (`sim/src/seeds.ts`).
- **A lint returns faults a generator can fix from**: the content path, what is
  wrong, what would pass.
- **Targets are data.** `targets.ts` holds every band with its ledger row, its
  source (the owner's number, the reference game's data, or †) and its unit. A
  game may override a band in `games/<id>/targets.json` with a reason. A brief
  never restates a number. It names the target.

`yard check <game> --stage <id>` runs a stage's checks and writes one
`verdicts/<stage>.json`. `yard gate <stage>` reads it. Nothing else decides
whether a stage is finished.

### 1.2 Five levels of trust, and which numbers wait

| Level | Instrument | Open when | What may be decided on it |
|---|---|---|---|
| **data** | Lints over content, text and code. No play. | The lint's plants fail it (`yard selftest`). | Structure: counts, caps, spikes, summon size, growth curve, sameness, story joins, word rules. Draft numbers for enemies, from the reference curve. |
| **engine** | Random and greedy play, executable examples, fuzzing. | Tier 0's seven properties pass. | That mechanics work as written. The fire census. That every stacking mechanic adds on its second use. |
| **pilot** | The deck lab: a fixed deck into fixed fights, the same shuffles for every deck. | The fight pilot's regret test passes (C4) and the planted-content test passes (C1). | Card, mode, upgrade and pair values. A build's ceiling. Whether damage grows through a fight. Whether a status is worth a build. |
| **reference** | Whole runs on Hard by the reference player. | The player certificate (4.3) holds for this content's mechanics hash. | Every balance number: enemy sizes, the economy, healing, rarity weights, the Hard table, the Regular step, any cut to a card. |
| **reader** | Model readers: first-look, front-page, breakers, lookers. | The reader passed this run's planted frames and pages (1.6). | Whether a screen reads, a scene makes sense, a mechanic surprises, a build feels like breaking the game. |

Numbers that wait on the reference level, and what stands in until then:

| Number | Until the certificate holds |
|---|---|
| Enemy health and damage | Draft values from the reference game's growth curve, flagged draft in the content. |
| Days off, healing, shop prices | The chassis defaults (4 days off an act, Study 2, the first game's anchored healing). |
| Any card or relic cut | Not made. A buff to a weak card may be made on pilot-level evidence. |
| Hard's win rate, the spread of fights, pace | Measured and shown as untrusted. No change is made from them. |
| Regular | Not generated. |

### 1.3 The catalog

Grouped by the gate that uses them. "Ref" is the reference player. Bands with †
are proposed. Plants are in 1.6.

**G.schema and G.struct (data level, blocking unless marked).** Run in the
gameplay loop on every merge.

| Check | Fails when | Rows |
|---|---|---|
| `schema.valid` | The content does not parse, an id is dangling, a flag has no writer, a trigger feeds itself. | L52 |
| `struct.counts` | Pool sizes leave the plan: about 100 reward cards, 50 to 60 relics, about 35 encounters, 25 enemy types, 3 bosses. Reward size not 3 or 4. | L6, L44 |
| `struct.growth-systems` | Fewer than three ways to grow, or one has no content. | L9 |
| `struct.archetypes` | Fewer than 3 or more than 5 archetypes. | L25 |
| `bold.cap-states-job` | A cap or condition in card or relic data has no `job`, or the job is "safety". | L125 |
| `bold.spike-per-archetype` | An archetype has no card whose effect changes every later turn with no `when` condition. | L124 |
| `bold.free-growth-listed` | (Never fails. Lists every effect that gives lasting in-fight growth for no energy each draw, as a named engine for the designers and the lab.) | L120 |
| `bold.multipliers` | A scaling stat has fewer than 4† cards that multiply it without naming it (hits, repeats, per-count effects, read from effect data). | L35 |
| `bold.condition-share` (band) | Over half† of rare cards and relics carry a condition on their main effect. | L124, P1 |
| `bold.summon-lesser` | A summoned enemy's health times damage is over 60%† of its summoner's. | L126 |
| `bold.enemy-growth` | An act's median enemy is outside the reference ratio ± 20%† of the act before. The ratio is a research row read from the reference game's data, not a remembered figure. | L123 |
| `same.effect-shape` | Two cards share an effect structure once numbers are removed. | L35 |
| `same.family-share` (band) | One effect family (deal N, gain N block) holds over 15%† of the reward pool. | L35 |
| `same.cross-game` (band) | Over 40%† of the pool's effect shapes appear in an earlier game's pool, or the defining mechanic's module exports the same state shape as an earlier game's. | L4, L17 |
| `enc.shapes` | An act has under 5† encounter shapes, or one shape over 40%†. | L19 |
| `enc.hint` | A lead or node has no kind or a hint that names nothing the encounter needs. | L20 |
| `enc.more-than-taken` | An act offers no more encounters than a run can take. | L22 |
| `enc.steps-declared` | A multi-step encounter does not say "in order" or "together". | L79 |
| `enc.no-kill-reward`, `enc.no-clock` | A reward per kill or per turn. A rule that fires on an announced turn number, or an interface element that counts down. | L75, L76 |
| `enc.penalty-never-undoes` | A penalty effect removes progress on the defining mechanic. | L62 |
| `rule.end-of-pile` | An effect that reads the draw pile does not name its behaviour at the end of the pile. The default is to shuffle the discard in, as a draw does. | L144 |
| `rule.choice-is-one-panel` | A pending choice over N cards is more than one action. | L141 |
| `mech.variety-pays`, `mech.relic-breaks-constraint`, `mech.risk-resource` | No relic or rule pays per distinct status or type. No relic removes a constraint of the defining mechanic. No resource above the curve with a later bill. | L21, L28, L29 |
| `story.joins` | An encounter lacks opening or closing text, a lead lacks a passage, or a how cannot join a what it can meet. | L111 |
| `story.world` | The art manifest lacks the home, the map, a district, a service place or the shop. A run has no intro. | L109, L110 |
| `pin.owner-numbers` | A value the owner gave in numbers has no dated comment or no test that pins every cell. | L72, P8 |
| `diff.no-shim` | A tracked source file shrank by more than half with no stated reason. | P11 |

**G.engine and G.text (engine level, blocking).**

| Check | Fails when | Rows |
|---|---|---|
| `engine.tier0` | Replays differ, a save does not round-trip, a card is lost, no legal action exists, HP leaves its range. | L52 |
| `engine.fire-census` | A card is never played, a relic or trigger never fires, an intent is never shown, a lead never offered, a counter the game shows never moves. Read from random and greedy play here, and from the reference player on Hard in G.hard. The census exits 1 on a never-fired list, which it does not today. | P6 |
| `engine.loops` | The loop finder returns a true infinite. This and the plays-per-turn limit are the only stops on growth. | L125 |
| `engine.arrivals` | Fuzzing finds an enemy that acts in the enemy turn after it arrives. | L117 |
| `engine.two-ways` | An ordinary encounter cannot be finished by fighting alone, or by the defining mechanic alone when the mechanic claims a way through. | L76 |
| `text.from-data` | Card, relic, intent or status text differs from what the effect data renders. | L52 |
| `text.rule-has-example` | A rule that says "always", "first", "on turn" or "stacks" has no executable example. | L54 |
| `text.stacks-twice` | A mechanic that claims to stack has no example that plays it twice and shows the second use reaching what the first arranged. | L26, L142 |
| `text.enemy-sentences` | An enemy's stated behaviour fails over 400 seeds. | L52, L54 |
| `text.result-only` | Player text holds a date, "ruling", "owner", "changed from", "used to", or a rule sentence over 45 words. | L102 |
| `wiki.complete` | A card, enemy, relic, mechanic, encounter or encounter form has no page, a page has no picture, a keyword is unlinked, the gallery or the starter-deck page is missing, or a game term has no genre mapping. | L51, L84, L101 to L104, L107, L112 |

**G.players (the certificate, blocking).** Section 4.3.

**G.bold (pilot level, band).** Read in the lab on Hard's elite and boss fights.

| Check | Measured | Band | Rows |
|---|---|---|---|
| `bold.damage-grows` | Per archetype, the build search's best build: damage a turn at turn 8 over turn 2. | at least 3† | L114 |
| `bold.big-turn` | The same build's best single turn against an elite's health. | at least half† | L114 |
| `bold.ceiling` | Lab value of the best legal deck over the median drafted deck. | at least 1.5†, reported as the game's ceiling | L124, L133 |
| `bold.systems-multiply` | Winning builds whose boss damage comes from different systems (each over 30% of its build's damage). | at least 2† per pool | L122 |
| `bold.pairs-compound` | Pairs whose joint lab value exceeds the sum of their singles by two standard errors, on an unsaturated measure (turns to win, damage a turn). | at least 5† pairs across at least 3 systems | L122 |
| `bold.status-worth` | Per status, its cards forced in against forced out. | a gain whose interval excludes zero | L116 |
| `mech.choice-every-hand` | Hands in which the pilot's best plan uses the defining mechanic and its best plan without it is within a small margin, or the reverse. | at least 30%† of hands | L18 |
| `bold.upgrade-table` | Per card, the gain from its upgrade in a strong deck. Published. Fails only when under a third† of upgrades show a gain. | published | L106 |
| `bold.mode-table` | Per card with two uses, each use switched off in turn. Published, with cards the pilot uses the wrong way listed as pilot defects. | published | L120 |

**G.hard (reference level, band).** The scorecard: the reference player, Hard,
all three acts, confirm seeds.

| Check | Measured | Band | Rows |
|---|---|---|---|
| `hard.win-rate` | Whole-run win rate. | 25 to 50%† | L131 |
| `hard.anchor` | The same measure against a build the owner called well-tuned, when one exists. | within 10 points† | L121 |
| `hard.ordinary-spread` | Ordinary fights per act: share taken clean, and the 90th percentile of cost. | clean 15 to 40%, P90 at least 12% of max health. No band on the median. | L65 |
| `hard.face-tank` | Runs that enter an ordinary fight above 60% health and die in it. | at most 1%† | L7 |
| `hard.pace` | Median turns in ordinary fights, and one-turn closes. | 3 in Act 1, 4 to 5 later, under 5% | L68, L77 |
| `hard.elites-chosen` | Elites taken by the player's own choice, and forced-risky against forced-safe on the next act. | at least 1 an act, and the risky build scores higher | L69 |
| `hard.leaving-build` | The build that leaves each act, scored in the lab on the next act's real elites and boss. | reported per act. A tuning change may not lower it for the reference player. | L67 |
| `hard.never-built` | A deck that takes no scaling loses by Act 2. | under 5%† reach Act 3 | L123 |
| `hard.always-picks` | Cards taken in over 90% of offers in every archetype. | at most 3† | L34 |
| `hard.card-table` | Published: taken and offered, forced in and out with intervals, lab value weak deck and strong deck, a verdict. It must agree in sign with the lab or list the disagreement with a third measurement. | published | L106 |
| `hard.archetypes-win` | Every archetype's best build, forced. | each inside the Hard band | L25, P3 |
| `hard.route-fits-deck` | Forced-archetype players: the route differs from the default route and wins more on it. | interval above zero† | L23 |
| `hard.greed` | A take-every-pay-later policy and a take-none policy against the reference. | each at least 5 points† below | L71 |
| `luck.poor-start` | The first three card rewards and the first relic forced to the bottom third by lab value. | at least half† of the as-rolled win rate, never under 1 in 10 | L134 |
| `luck.greed-on-rich-start` | Pure greed on the top third of starts. | does not beat the reference by over 10 points†. At most 60%† of all wins come from the top third of starts. | L134 |
| `luck.share` | Variance in winning explained by offers, by shuffles and by ladder rung. | skill explains more than offers | L49, L134 |
| `skill.pays` | Regular: reference minus newcomer. Win rate rises with search budget. | at least 40 points† | L49 |
| `regular.derived` | Every Regular number against its Hard number. The Regular table is generated. | within 15%† | L132 |
| `regular.newcomer` | The newcomer on Regular. Read after everything above. Never a dial. | 20 to 30%, marked uncalibrated until an owner's first runs exist | L43 |

**G.screen (frames, input tests and readers).** Run in the graphics loop on
recorded frames. No game is played.

| Check | Fails when | Level | Rows |
|---|---|---|---|
| `screen.words-at-rest` | Any screen of any kind holds over 30 words at rest. Run screens included, which the first game's counter did not cover. | data | L60, L74, L108 |
| `screen.intents-are-glyphs` | An intent is not a glyph and a number, or a status is not a chip with a count under its owner. | data | L74 |
| `screen.no-clip` | A control's box leaves the window at any supported size. | data | L140 |
| `screen.truth` | A number on the screen differs from the engine's observation of the same state. | engine | L52 |
| `screen.peek` | A card view does not answer the peek action with its upgraded face. | engine | L118 |
| `screen.look-before-spend` | Entering a committing screen and backing out changes the save, or a second entry shows another offer. | engine | L119 |
| `screen.choice-keeps-staging` | Opening and closing any pending choice changes what was staged. | engine | L143 |
| `screen.pending-choice-reads` | For any kind of pending choice, a first-look reader shown only the frame cannot say whose turn it is and what is asked, or the hand is not visible. | reader | L100 |
| `screen.intro-reads` | A first-look reader shown only the intro cannot say who they are and what they are doing. | reader | L109 |
| `screen.scene-sense` (band) | A looker reading a step's frame cannot say who is where and why, against the step's declared actor, subject and bystanders. | reader | L78 |
| `wiki.front-page` (band) | A model player that read only the front page (800 words† at most) is surprised by over 2† rules in a run. | reader | L105 |
| `mech.complexity` (band) | Model players on a first run with the wiki read report over 3† surprises a run for one mechanic. | reader | L30 |

**G.art.** One command, `yard art:check`, one verdict. Section 7.

**G.clean (blocking, every stage).**

| Check | Fails when | Rows |
|---|---|---|
| `clean.processes` | A process started under the stage's worktree is still running at its end. | L83, L91 |
| `clean.loop-budget` | A loop runs over its budget (gameplay 90 s, soak 6 min, graphics 6 min). | L86 |
| `clean.load` | Machine load stayed above the core count for 10 minutes† during the stage. The stage reports which process. | L90 |
| `clean.pushed` | The trunk is not pushed after the merge, or a new picture is outside LFS. | L93 |
| `clean.own-loop` | A gameplay stage started a browser, or a graphics stage started a simulation. | L86 |
| `clean.checks-untouched` | A stage that is not a harness change edited a check, a target or a plant. | section 10 |

**G.whole (blocking, once before each stop).** `pnpm full`: whole runs clicked
through the real page in step with a headless copy, every example clicked, sound
over a played run. Nowhere else (L87).

### 1.4 The table test over the ledger

`ledger.json` holds every row of `owner-ledger.md` with a binding: a check id, a
default (a path into the chassis or the scaffold), a brief clause, a stop item,
or `none` with its proxy. One test fails when a row has no binding, when a
bound check does not exist, or when a bound check has no plant (L136).

Stage briefs are compiled from it. `yard brief <stage> <game>` prints the head:
the goal, the paths the stage owns, the standing clauses for its lane (the nine
lines every first-game brief repeated by hand), the constraint rows for its
role, and the targets by name. Nobody restates the owner by hand again.

### 1.5 What cannot be measured, and the nearest honest proxies

| Wanted | Why it cannot be measured | Proxy | What the proxy misses |
|---|---|---|---|
| Fun | It is a person's verdict. | None. Reported as the six lines below, never as one score. | Everything a person feels that the six lines do not name. |
| "Figuring out that level of optimal strategy is fun" | Discovery happens in a mind. | **Depth**: every ladder rung beats the one below, and the spread from greedy to reference is wide. **Discovery count**: builds the search or a blind model player found that the bible's archetype list does not hold. **Blind report**: a model expert told nothing names its best line as something it worked out. | Whether the search space is pleasant to search. A deep game can still be a chore. |
| "Breaking the game a little" | A feeling. | `bold.damage-grows`, `bold.big-turn`, `bold.ceiling`, and three breakers who chase the most broken run and report whether it felt like breaking the game or like solving it. | Breakers are models. They report what a line does better than how it feels. |
| Tension | A feeling. | The spread of fight costs, the share of wins that end under 20% health, the share of boss fights where the lead changes. Reported. | Dread before a fight, relief after. |
| Not a chore | A feeling. | Fight length against the reference game, and the autopilot share: turns where the pilot's best plan beats every different plan by a wide margin. Reported, with a flag over 60%†. | A forced turn can still be satisfying. |
| Real choices | Partly measurable. | The share of card rewards where the reference player's best option is neither far ahead nor level with the rest. Reported. | Whether the choice is interesting or only close. |
| The scene makes sense | A judgment. | `screen.scene-sense`. | A reader can explain a scene that still feels wrong. |
| Which art style is better | Taste. | Hue spread and busyness against real references, on composed screens, then a panel of lookers. | "I love the vibrancy of B." |
| A difficulty that feels right | A person's verdict. | `hard.anchor`, once a verdict exists. The first game's anchor carries to the next game as the centre of the Hard band. | Whether the next game's verdict would be the same. |

A stop page and the final page print these proxies under the heading "not
measured", so no one reads them as a pass.

### 1.6 How each eval is itself tested

`yard selftest` runs four things. It runs when the harness package changes and
at the start of every game.

**1. Plants.** A plant is a function from a known-good game to a broken one, or
a stored frame, picture or page. Each names the checks that must fail on it.
The selftest asserts those fail and that unrelated checks still pass, so a
check that fails everything does not count.

| Plant | Must fail |
|---|---|
| Add "while your Grit is at most 3" to a card with no job. | `bold.cap-states-job` |
| Put a `when` condition on every spike card of one archetype. | `bold.spike-per-archetype` |
| Make a summon a copy of its summoner. | `bold.summon-lesser` |
| Flatten Act 3's enemies to Act 1's sizes. | `bold.enemy-growth`, `hard.never-built` |
| Replace ten cards with one template at different numbers. | `same.effect-shape`, `same.family-share` |
| Give a scry effect "reveals what is there and does not shuffle". | `rule.end-of-pile` |
| Reveal a choice one card at a time. | `rule.choice-is-one-panel` |
| Make a second scry unable to move the cards the first placed. | `text.stacks-twice` |
| Let a new arrival act in the enemy turn that follows. | `engine.arrivals` |
| Change a card's effect and not its text. | `text.from-data` |
| Remove every multi-hit and repeat card. | `bold.multipliers`, `bold.damage-grows`, `bold.pairs-compound` |
| Halve every elite relic's value. | `hard.elites-chosen` |
| Make one card strictly better than all others at its cost. | `hard.always-picks` |
| Make a status end with the turn it is applied in. | `bold.status-worth` |
| Make Act 1 trivially easy. | `hard.ordinary-spread` returns blind, not pass |
| Tie every win to the first relic offered. | `luck.poor-start`, `luck.share` |
| A frame with 87 words at rest. A frame with a control past the window edge. | `screen.words-at-rest`, `screen.no-clip` |
| A frame where a tray covers the hand and dims the end-turn control. | `screen.pending-choice-reads` |
| A screen that spends a day on entry. | `screen.look-before-spend` |
| A rules page with "ruling 13, changed from" in it. | `text.result-only` |
| A style sheet with over half its saturated pixels in red and orange. | `art.hue-spread` |
| A leftover browser process. | `clean.processes` |

**2. The null pack.** A generated pack in which every card is a renamed equal
of another. Every value, pair and status eval must report nothing above noise.
This is the false-positive test.

**3. The planted pack.** Section 4.3, test C1. The discovery loop must recover
answers it was not given. The plants are drawn anew each time, so nothing can be
written to the test.

**4. Reader calibration.** Before a reader's verdicts count in a run, it reads a
shuffled set that includes planted bad frames and pages (the tray over the hand,
a wall of text, an intro with no "who", a wiki front page with a wrong rule) and
known-good ones. A reader that passes a planted item or fails a known-good one
is replaced. At least one reader on every panel is a different model family
(Codex), so a panel never judges its own author's habits alone.

Noise is part of the test. Every measured check records its split-half
agreement on the decisions that matter, and one below 60% is not used (L89).
The first game's fit labels agreed with themselves 27% of the time and were
used for two days.

**The historical fixtures.** `yard backtest` checks out or loads the first
game's recorded states (the lint-22 content, the 87-word screen, the scry tray
frame, the orange cast sheets, the economy step's proposal, the Act 1 Regular
tables, rule 90) and asserts the checks named in section 9 fail on each.

## 2. Starting a game, the stops, and running with none

### 2.1 What the owner types

One skill, `/yard`, in `.claude/skills/yard/SKILL.md`, run by the coordinating
session.

| Typed | Does |
|---|---|
| `/yard new "a theme in a sentence"` | Starts a game with the three default stops. |
| `/yard new "…" --stops none` | The same, with no stops. `--stops done` stops only at the finished game. |
| `/yard go` | Leaves a stop. Unanswered questions take their stated defaults (L63). |
| `/yard note "…"` | An instruction, correction or verdict, at any time. See 2.4. |
| `/yard direction "looser"` | A direction. Builds that step and one beyond, both playable (5.3). |
| `/yard status` | Prints `status.json`: each stage, its age, its last notes line, what it waits on, when the next stop is expected. |

Nothing else is asked. Not whether to fan out, not whether an example's number
may change, not whether to fix a defect the harness found, not about tokens.
Still confirmed with a yes: a deploy, DNS and host changes, deleting data, a
force-push to a shared branch, system configuration, hosted CI, spending outside
the ChatGPT plan.

### 2.2 What is shown at each stop

A stop is a build to play and a page, generated by `yard stop <n>`. The owner
plays first and reads second. The page is in this order.

| Part | Theme | Act 1 | Finished |
|---|---|---|---|
| **Play** | One encounter in the browser, in the chosen style, on the screen grammar. Two or three playable variants of each contested rule. The text game of the probe pack. | The whole run as it stands, on Hard: intro, home, map, Act 1 in full, Acts 2 and 3 rough and marked so. Base and one step bolder, side by side. | The whole run, base and bolder, built for the public shelf and proven in a local container. The deploy waits for a yes. |
| **Changes** | (none yet) | Every change since the last stop, cuts to player power first, each with its reason and its measurement (L127). | The same. |
| **Readings** | The owner table: every owner sentence that touches this game, marked answered, partly, contradicted, or deliberately read another way. | The same, plus where an owner example was changed and why (L81). | The same. |
| **Invented targets** | Every band marked † and every target the harness made up, with what it rests on. | The same. | The same. |
| **What the players found** | The mechanic probe's verdicts and the complexity count. | The strategy file in a page: the best builds, the card table, the mode and upgrade tables, what the breakers broke. The certificate. | The same, for the whole run, with the ladder. |
| **Scorecard** | Style measures against the references. | Every check: state, value, band, stamps. Open failures listed first. | The same, on frozen seeds. |
| **Not measured** | The proxies of 1.5. | The same. | The same. |
| **Questions** | At most five, each with its recommended answer and what happens if unanswered. | At most three. | None. |

The first game reached stop 1 once and stop 2 never, and the owner first played
a whole build at hour 81. So a stop is reached on a clock. Each phase has a
budget of tuning passes (4.5). When it is spent, the stop happens, with open
failures at the top of the scorecard.

### 2.3 What the harness decides alone, and how it records why

With `--stops none` the three pages are still written and the run goes on.

| Decision | Decided by | Recorded as |
|---|---|---|
| Story, names, the three oppositions | Two drafts, three judges, a synthesis that says what it took and dropped. | `decisions.tsv`, kind `design` |
| The defining mechanic and its contested rules | Three drafts, then each fork played as an override by bots and four model experts in the text game. | kind `fork`, with the measured arms |
| The art style | Hue and busyness against measured references on composed screens, then the looker panel's vote. | kind `art`, with the measures and the sheets |
| Whether a sentence of the owner's is an instruction, an example or an owner number | The ledger's marks. When unsure: decide, record which, go on. | kind `reading` |
| Every number | The checks of 1.3, at the level each needs. | The verdict files and the change list |
| A target the harness made up | Allowed, never silent. | kind `invented-target`, shown at every stop |
| When to move on from Act 1 | The Act 1 gates passing or the pass budget spent. Not a tuned number. | `stages.json` |
| When to stop tuning | Every band check passing on confirm seeds and one full pass with an empty change list, or the budget spent. | The scorecard |

`decisions.tsv` is one row a decision: time, stage, kind, the decision, the
alternative, the evidence path, the ledger rows, and whether it can be undone.
It is the page a run with no stops ends on.

A run with no stops never ships past a failed blocking check. It ends at that
stage and says so. A failed band check that has used its retries is carried on
the open list and the run goes on (3.3).

### 2.4 An owner note

`/yard note` runs intake, on the strongest model:

1. Restate what was heard. Dictation garbles names ("boulder" was bolder).
2. Mark each sentence: instruction, example, owner number, verdict, or question.
3. Find the class. "The side button was clipped" is about every control at every
   size. "Too many words" on the fight screen is about every screen.
4. Bind it: an existing check, a new check, a default, or `none` with a proxy.
   A new check takes what the owner saw as its plant, taken from the play
   build's recorded session.
5. Sweep. Run the check over the whole game now. Each other place it fails is a
   fix item.
6. Mark the pending stages the note touches. Their briefs are recompiled.
   Running stages finish. Nothing is stopped and relaunched.

A verdict ("the difficulty is well-tuned") saves the scorecard at that commit to
`anchors.json` and becomes a band.

## 3. The stages

### 3.1 How a stage runs

- **The graph is on disk.** `games/<id>/stages.json` holds each stage's state,
  inputs, commit and verdict path. `yard next <game>` prints the stages that can
  start.
- **A stage is one workflow run.** `yard script <stage> <game>` emits its
  script: the standard prefix of the revive-workflow-agents skill pasted at the
  top, `step(label, prompt, opts)` for every agent with one stable label per
  unit, the compiled brief, and `return finish({...})`. A stage with no result
  stops its unit. Dead agents are revived from their transcripts, never
  restarted fresh. No script carries the past in a `DONE` line written by hand.
- **A stage is one change and its measurement**, with a wall budget of 90
  minutes†. Thirteen first-game stages ran over three hours, and an owner note
  waited up to 2.2 hours for one to return.
- **Three lanes with disjoint paths**: gameplay (core, mechanics, lints,
  content, sim, lab, players), graphics (client, art, audio), words (wiki,
  manual, story text). One heavy job per lane. Lanes meet through contract
  files: observation types, recorded frames, the art manifest, and an asks
  queue the other lane's next stage must close or decline.
- **One trunk.** `yard stage start` makes a worktree from trunk. `yard stage
  end` runs the lane's loop at the merged head, merges under a lock, pushes,
  reaps the stage's process tree, clears its scratch and removes the worktree. A
  conflict becomes a stage for an agent. The play build is rebuilt from trunk
  after every merge and served at a fixed local address with the commit on its
  title screen. What is tuned is what is played.
- **Results pass by path.** A later stage is given the notes or report file, not
  a string cut to length.
- **Models.** The coordinating session, judges, syntheses, intake, cause tables
  and readers of taste run on the strongest model. Builders and authors on Opus.
  Volume play on Haiku. One Codex seat among designers, lookers and players.
- **Machine limits** in `yard/harness/machine.json`: simulations at most 8
  workers, one browser job at a time, three image jobs, at most about 8
  web-fetching agents.

### 3.2 The stages in order

`‖` marks stages that run side by side. Gates name the groups of 1.3.

**Phase 1: the theme.**

| Stage | Inputs | Outputs on disk | Who | Gate |
|---|---|---|---|---|
| **T0 intake** | The theme sentence. `ledger.json`. | `yard new <id>`: the content package skeleton, `games/<id>/` (brief, targets, stages, decisions, status), a style packet skeleton, the art run folder in LFS, the client game folder. | One agent. | G.schema on the empty pack. `yard selftest`. |
| **T1 research** ‖ | The brief. The sixteen briefs in `docs/yard/research`. | Only the briefs this theme lacks. 40 real references of the named style, measured for hue and busyness. Reference rows for growth and pace if the theme names another reference game. | A reader a brief, a verifier each. Fetch, then the site's API, then the browser. | Every claim tagged read, counted, inferred or judged. |
| **T2 bible** ‖ | Brief, research. | `bible/`: the premise in three sentences, three acts that escalate, the defining mechanic, the growth systems, the archetypes, the run layer, the screen list. `rules.ts`: the numbered rules as data. | Three mechanic drafts and two story drafts written apart (one seat Codex), three judges, one synthesis, one referee. | `struct.growth-systems`, `struct.archetypes`, `mech.*`. The referee's owner table has no "contradicted". |
| **T3 mechanic probe** | The bible. The chassis. | The defining mechanic as a module with its examples. A probe pack of about 12 cards and 3 encounters. Each contested rule as a named override. `probe.md`: the arms, measured. | One builder. Bots at volume, four model experts and two first-timers in the text game. | G.engine on the probe pack. `text.stacks-twice`. `engine.two-ways`. `mech.complexity`. `mech.choice-every-hand`. |
| **T4 style** ‖ T3 | References, the cast list, one staged encounter. | Three or four treatments, each as composed screens (a fight with the interface on, the hub, a card at hand size). The style packet of the pick. | One agent a treatment, a looker panel. About 80 images. | `art.hue-spread`, `art.busyness`, `screen.words-at-rest` on the mocks. |
| **T5 slice** | T3, T4, the client shell. | One encounter playable in the browser in the picked style. Recorded frames. | One builder, an independent look, a first-look reader, one fix agent. | `pnpm gfx` on the slice. `screen.pending-choice-reads`. `screen.intents-are-glyphs`. |
| **Stop 1** | | `stops/1/`. | `yard stop 1`. | G.clean. |

**Phase 2: Act 1.**

| Stage | Inputs | Outputs on disk | Who | Gate |
|---|---|---|---|---|
| **A1 rules** | The bible, T3's verdicts, stop 1's notes. | The mechanic module finished. Chassis changes if a stage showed the need. Examples for every rule. | An architect who writes types and signatures only, parallel units, one integrator, an independent verifier who makes deliberate breaks, one fix agent. | G.engine. `text.rule-has-example`. Every deliberate break caught by a test. |
| **A2 content** | A1's vocabulary and types. | The whole card and relic pool. Act 1 in full: enemies, encounters, leads, story joins. Acts 2 and 3 rough: every enemy and encounter present, at draft numbers from the growth curve. | Three to five set designs written apart, three critics with one lens each (sameness, bold, buildable), one revise, authors by area, one integrator. Authors loop on `validateContent` until it returns no fault. | G.schema, G.struct, G.engine, G.text. |
| **A3 review** | A2 at a frozen commit. | Failing tests, then fixes. | One reviewer an area, one root-cause probe on the riskiest claim. A finding is handed in as a failing test. One fix agent a finding. | Every finding has a test that fails without its fix (P7). |
| **A4 players** | A3. | `strategy.json`, `cert.json`, the ladder, the lab's tables. | Section 4.2. Tools at volume, four blind model experts, three breakers, one agent on the leaf and the drafter. | G.players. |
| **A5 tuning** | A4. | Changes to content, each with a cause table. `scorecard.json`. Variants `base` and `bold-1`. | Section 4.5. One agent a change. A midcheck agent that re-measures headline claims on confirm seeds. | G.bold, G.hard for Act 1's checks, within the pass budget. |
| **G1 cast** ‖ A1 | T4's packet, the cast list. | Model sheets, a pilot of about 30 images of every kind. | One generator, lookers. | G.art on the pilot. The batch does not start otherwise. |
| **G2 screens on fixtures** ‖ A2 | A1's observation types. | Fight, hub, shop, reward, intro and choice screens on stand-in art. | Two designs written apart (one Codex), one synthesis, builders by screen, an expert look and a first-look reader, one fix agent. | G.screen. |
| **G3 art** | A2's staged encounters: who stands where and faces which way. | The manifest generated from content. The batch. Finals. | One generator, eight lookers with one lens each, one redo pass where the prompt of record becomes the one that worked. | G.art. `art.key-coverage`. |
| **G4 screens on content** | G2, G3, A2. | The game on real content and art. `frames.jsonl` re-recorded. | One builder, the two looks, one fix agent. | G.screen. `pnpm gfx`, `pnpm gfx:input`. |
| **G5 audio** ‖ | The theme's mood tags, the event list. | Effect patches, a CC0 music shortlist with pinned hashes, credits, the cue table. | One agent. | The audio report passes (loudness, peak, length). Every cue has a sound. |
| **W1 words** ‖ A2 | Content. | The wiki, the manual, the front page that says how this game differs from the genre. | Generated. One writer for the front page, one independent reader. | `wiki.complete`, `text.result-only`, `wiki.front-page`. |
| **A6 join** | Both lanes green at one trunk head. | One art top-up. Variants built. The whole-game browser test. A model pilot on the real client. | One agent each. | G.whole. G.clean. |
| **Stop 2** | | `stops/2/`. | `yard stop 2`. | |

**Phase 3: the finished game.**

| Stage | Inputs | Outputs on disk | Who | Gate |
|---|---|---|---|---|
| **F1 Acts 2 and 3 to full** | Stop 2's notes. The rough acts. | Final enemies, encounters, leads, bosses and story joins. Their art and screens for new people and places. | One design an act written apart, one whole-run reader, builders ‖ art ‖ story. | G.schema, G.struct, G.engine, G.text, G.art on the new pictures. |
| **F2 players again** | F1. | The certificate renewed, on the whole run. | A4's tools. The mechanics hash decides how much reruns. | G.players. |
| **F3 whole-run tuning** | F2. | The Hard table final. Regular generated. The lower rungs read. Variants. | 4.5. | G.bold, G.hard, on confirm seeds. |
| **F4 wiki and audio complete** ‖ | F1. | Every page. Balance pages from the strategy file. | Generated, one reader. | `wiki.complete`. The audio report. |
| **F5 final integration** | F3, F4. | The frozen-seed scorecard. Wiki-only model pilots. A first-timer and three breakers on the real client. | Once. | G.whole. Every blocking check. The frozen pool agrees with confirm (10.2). |
| **F6 shelf** | F5. | The game and its variants in the shelf registry, proven in a local container. The deploy command, not run. | One agent. | The hosted build loads a save and plays a recorded run. |
| **Stop 3** | | `stops/3/`. | `yard stop 3`. | |

### 3.3 When a gate fails

| What failed | What happens |
|---|---|
| A lint with faults | The faults go back to the author with their paths and fixes. Up to three rounds. |
| A look found defects | A fix stage takes them. The looker fixes nothing and looks again. Nothing waits for the owner (L88). |
| A band check, first time | A cause stage: name the cards, habit or rule that made it so, with the probe that showed it (L66). Then one change and its measurement. |
| The same check after three changes that share a premise | A premise stage on the strongest model writes the premise down and tests it directly. It may send the work back a stage: tuning to content ("no archetype has a spike"), content to the bible ("the mechanic gives no second way"), tuning to players ("the reference player does not use this card"). |
| The certificate | No tuning. The work is on the players, never on the game. |
| `blind` | The measurement moves to where the player loses: Hard, later acts, the lab's gauntlet. |
| A load failure | Rerun alone. If it passes alone, `clean.load` names the process that held the machine. |
| A blocking check after its rounds | With stops: the stop page opens on it. With none: the run ends at that stage with the report. |
| A band check after its rounds | Carried on the open list, shown first on the next page. The run goes on. |

## 4. The players and the Hard-first loop

### 4.1 The instruments

All in `yard/packages/lab` and `yard/packages/players`. The costs are the
audit's, measured on this machine under load.

| Instrument | Finds | Cost |
|---|---|---|
| **The deck lab** | What a deck is worth in the fights that kill: the game's elites and bosses on Hard, six shuffles each, the same shuffles for every deck. The gauntlet is chosen per act from where the reference player dies, and it carries the act number so Hard's act rules apply. | 35 thread-seconds a deck |
| **Values** | Each card in for a filler, and each card out of a strong deck. A card worth far more in the strong deck is a build-around. | 15 minutes a pool at 8 workers |
| **Modes** | Each card with one use switched off, each relic on and off. The cards whose second use is the card, and the cards the pilot uses the wrong way. | about an hour |
| **Upgrades** | A strong deck with one card's upgrade removed, 200 fights an arm. One unit for an upgrade, a relic and health, before any economy step. | minutes |
| **Pairs and triples** | Every pair in a neutral shell by successive halving, then triples among the top 30 cards, on turns to win and damage a turn, because wins saturate. | under 2 hours each |
| **Tagged archetypes** | Tags read from effect data (scaling source, multi-hit, draw, block, status, energy), never from theme symbols. A drafter that takes enough of a tag, not every copy. Whole runs on Hard. | 4 hours for 120 arms |
| **Build search** | The strongest decks a run could draft, by mutation and successive halving in the lab. The ceiling. | under 2 hours |
| **Model experts, blind** | A model reads the wiki and the pool, plays the text game on Hard and files claims in a fixed form: a deck or package, a rule for playing it, the fights it should win. The lab tests each claim on held-out shuffles. Only tested claims count, and kept against filed is reported. | an agent-hour a run |
| **Breakers** | Three model players chase the most broken run. They report the biggest turn, any true infinite, and whether it felt like breaking the game or solving it. | the same |
| **The leaf and the drafter** | The fight pilot values a status as stacks times hits still to come times turns left, knows when a card comes back round, and rolls out to the end of the fight at elites and bosses. The drafter reads values, pair terms, mode shares and upgrade values from the strategy file. Its labels are made on Hard and end in the next act's gauntlet. | 2 to 3 hours a round |
| **The ladder** | Random, greedy, one-turn search, search with the new leaf and drafter, that with rollouts at elites and bosses. The top rung is the reference player. | 25 thread-minutes a rung |

Everything they learn goes into one file, `games/<id>/strategy.json`: card
values by mode, package and pair values, upgrade values, kept claims with their
rules, the best builds. The drafter, the leaf, the informed model expert, the
card table and the wiki's balance pages all read it.

### 4.2 The order, on a game nobody has played

1. The lab, then values, modes and upgrades. About an hour.
2. Pairs and the build search, overnight if needed.
3. Blind model experts and breakers, on what the tools found and what they could
   not explain. Their claims go to the lab.
4. The leaf and the drafter take the kept findings.
5. The ladder and the certificate.
6. The intended-against-found table: each archetype the bible intended against
   the builds the loop found blind. Intended and not found is a dead archetype
   or a weak player, and a forced arm in the lab says which. Found and not
   intended is a discovery, and is counted in 1.5.

Deeper search with the same leaf is not on the list. It won no more fights at
twice and five times the budget. It is kept only as the judge in test C4.

About 10 to 12 wall-clock hours the first time for a game, and about an hour
when only numbers changed.

### 4.3 The certificate

`games/<id>/cert.json`, keyed to the mechanics hash: effects, rules and
statuses, not enemy sizes. Tuning reads it and exits when it is missing or
stale.

| # | Test | Pass | Reruns when |
|---|---|---|---|
| C1 | **Planted content.** A generator writes a small pack from the engine's own operations with answers it keeps: a card whose second use far outweighs its first, a pair that multiplies, a three-card engine, a decoy with big printed numbers and a hidden cost, one upgrade that doubles a card and one that does nothing, a relic good in one build only. And the null pack. | At least 5 of 6 plants in the top findings, the decoy below the median, nothing above noise in the null pack. | The lab, the pilot or the search code changes. |
| C2 | **The first game, blind.** The loop on Four Dollars at the build the owner played, names scrambled, in a tree with no notes. | It reports the spend of the Grit card among the top five mode values, Study above a relic above Rest in fight value, a best build with at least three of draw, Grit, multi-hit and big Block, and that the best deck's damage does not grow through a fight. | The loop code changes. A regression test of the harness, not of a game. |
| C3 | **The reference beats the rung below** on Hard, three acts, 300 confirm seeds. | 15 points or more on wins or on reaching the final boss, interval above zero. | Mechanics hash changes. |
| C4 | **The fight pilot's regret.** 300 turn-start positions from Hard elites and bosses, a third with a scaling card in hand, against a search with 16 times the budget and rollouts to the end. And a puzzle set solved by exhaustive search. | Mean regret under 1 HP a turn, no class of position over 3, 95% of puzzles. | Mechanics hash changes. |
| C5 | **Independent methods agree.** The top 10 cards and top 5 packages from the lab, from whole-run arms on Hard, and from kept model claims. | At least 6 of 10 shared between any two. Each disagreement listed with a third measurement. | Mechanics hash changes. |
| C6 | **The ladder is a ladder.** | Every rung beats the one below. Random wins nothing. The top rung is inside the Hard band or the scorecard says why not. | Any content change. |
| C7 | **Nothing is dead to the reference player** on Hard. | Every card played or spent, every relic fires, every elite taken in some share of runs. | Any content change. |
| C8 | **The challenger.** Twelve runs by a model expert that has the strategy file, and its best lines in the lab. | No line of the challenger's beats the reference's best build in the lab by an interval above zero. If one does, it is a claim, the loop absorbs it, and C3 to C6 run again. | Mechanics hash changes. |

C8 is the owner's day-one guess made a tripwire: "my expert beats the model's
expert significantly." When anything beats the reference player, the reference
player is wrong and the numbers read on it are closed.

### 4.4 What the first game's instruments got wrong, and what replaces each

| First game | Here |
|---|---|
| One fitted policy was "the expert". | The reference player is the top rung of a ladder that passed C1 to C8. |
| Whole-run forced arms on Act 1 Regular judged cards. They moved nothing: the owner's cards forced into 120 Hard runs read as zero. | The lab is the first instrument for a card. Whole-run arms are the second opinion (C5). |
| A stand-in bench of harder Act 1 fights stood for Acts 2 and 3. | The rough later acts exist from A2. The gauntlet is their real elites and bosses. |
| A newcomer preset fitted to 14 model runs was a dial. | No number is set on a weaker player. The newcomer is read last and marked uncalibrated until an owner's first runs exist. |
| Labels with 27% split-half agreement were used. | Agreement is recorded with every measured check, and under 60% is not used. |

### 4.5 The Hard-first tuning loop

Order inside a tuning stage. The first game tuned numbers before cards for five
scripts in a row, and the card stage never ran.

1. **Cards, statuses and scaling.** G.bold.
2. **Enemy growth by act**, sized against the reference player's bold build.
3. **Fights**: spread, pace, face-tank, elites.
4. **The economy**: days off, healing, the shop.
5. **Luck and greed.**
6. **Regular**, generated from Hard by one step.
7. **The lower rungs**, read.

One pass:

1. The certificate holds, or the stage ends.
2. Measure the scorecard on dev seeds: the reference player, Hard, three acts.
3. Take the earliest failing check in the order above.
4. A cause stage writes a cause table: the claim, the probe run as an override
   on paired seeds, the measurement. A probe that disproves an idea is a result
   and is kept.
5. A proposal: `{ target check, change as overrides, cause, purpose, power:
   adds | removes | neutral, buffTried?, expected }`.
6. The proposal gate (below).
7. The override runs paired on dev seeds. It is kept when the target check moves
   toward its band, no other check leaves its band, and `hard.leaving-build`
   does not fall.
8. Confirm on confirm seeds. Write it into the content. Add it to the change
   list.
9. If the change touched an effect, the lab passes rerun before the next pass.

The proposal gate refuses:

| Refused | Row |
|---|---|
| A change that removes player power with the purpose of raising another option's pick rate. No check sets a pick-rate target among options. | L128 |
| A change that removes player power with no buff to the weaker thing tried first and shown. | L135, P2 |
| A change whose effect is to offset a number moved elsewhere in the same stage. | L66 |
| A change read on a check that is blind, undecided or untrusted. | L66, L89 |
| A change to a path the owner pinned. | L72 |
| A cap or condition with no job. | L125 |
| A change that makes two ways through an encounter equal, or removes rest-on-demand. | L70, L115 |
| A change with no cause table. | L66, P9 |

A pass budget of four† passes for A5 and eight† for F3. A phase ends when every
band check passes on confirm seeds and one full pass leaves the change list
empty, or when the budget is spent.

Regular is `deriveRegular(hardTable, step)`. The only lever on `regular.newcomer`
is the step, inside 15%. Hard is never moved to fix Regular.

## 5. Taste

### 5.1 How each principle is held without the owner

| Principle | Brief (designers and builders are told) | Lint (data) | Eval (play or reader) |
|---|---|---|---|
| 1 Tune on Hard, strongest play | The tuning brief names the reference player and Hard. | `regular.derived` | G.hard is the scorecard. Lower rungs are read after. |
| 2 Get good first | | | G.players. |
| 3 Explain before moving | The cause-table form. | The proposal gate. | The five stamps. `blind`. Split-half. |
| 4 The spread and what is left | No fixed tax. Fights are sized knowing rest-on-demand is there. | | `hard.ordinary-spread`, `hard.leaving-build`, `luck.*`, `hard.greed`. |
| 5 Build bold | The card brief: a compounding payoff gets a large upside and a steep cost of its own, a risk card sits above the curve by about what its bill costs, nothing is averaged down. | `bold.cap-states-job`, `bold.spike-per-archetype`, `bold.multipliers`, `bold.summon-lesser`, `bold.enemy-growth`, `bold.condition-share` | `bold.damage-grows`, `bold.big-turn`, `bold.ceiling`, `bold.systems-multiply`, `bold.pairs-compound`, `bold.status-worth`. The breakers. The ratchet (5.2). |
| 6 Buff before you cut | The tuning brief. | The proposal gate. | The change list puts cuts first. |
| 7 The asked step and one beyond | | | Variants (5.3). |
| 8 It is your game | Row marks: instruction, example, owner number. | `pin.owner-numbers` | The decision log. Nothing asked. |
| 9 Theme, then the mechanic, then the rest | The stage order. | `struct.*`, `mech.*` | T3's probe. |
| 10 Mechanics work as written | Text is never written by hand. | `text.from-data`, `rule.*` | `text.rule-has-example`, `text.stacks-twice`, `engine.*`. |
| 11 The result, not the process | The words brief. | `text.result-only` | `wiki.front-page`. |
| 12 Visual, few words | The screen brief: a glyph and a number, sentences behind a hover, the two most-touched controls drawn in the style. | `screen.words-at-rest`, `screen.intents-are-glyphs`, `enc.no-clock`, `wiki.complete` | `screen.no-clip`. |
| 13 The world is a place | The world brief: a home, a map with districts of character, services as buildings, a light spine with a variant pool, weather on about one place in five. | `story.joins`, `story.world`, `enc.steps-declared` | `screen.scene-sense`, `screen.intro-reads`. |
| 14 Never surprise the player | | `enc.penalty-never-undoes`, `rule.choice-is-one-panel` | `engine.arrivals`, `screen.peek`, `screen.look-before-spend`, `screen.choice-keeps-staging`, `screen.pending-choice-reads`. |
| 15 The real reference | Research rows carry the reason for each reference choice. Briefs cite the reason. | `bold.enemy-growth` reads a research row. | `hard.pace`, `art.hue-spread`. |
| 16 Two loops, once whole, clean | The lane clauses. | G.clean. | G.whole. |

### 5.2 Against drifting back to safe

Three mechanisms, because the first game's caution came from the harness's own
rule (its ruling 13 and lint 22) and not from a missing check.

- **The ratchet.** A tuning stage records `bold.damage-grows`, `bold.big-turn`
  and `bold.ceiling` when it starts. It cannot end with any of them lower. Only
  a true infinite found by `engine.loops` justifies a fall, and the fix for one
  is the narrowest rule that stops that loop.
- **Power meets power.** When a build is too strong for Hard's band, the first
  proposal is enemy growth, not a card cut. The gate asks for the growth probe
  before it accepts a cut.
- **The bold critic.** One of the three content critics has one lens: where is
  this pool careful? It reads the conditions, the caps, the costs, and the list
  from `bold.free-growth-listed`, and returns the cards that would be exciting
  with the brake taken off.

A finding like "two relics reach Grit 17 by turn 12" is filed under spikes found,
not defects.

### 5.3 The asked step and one beyond

A variant is a named override file, `games/<id>/variants/<name>.json`: paths
into content and tuning, and values. The engine, the sim, the lab and the client
all load a game with a variant. A save's content hash names its variant. The
play server lists the variants side by side.

A direction is measured in its own unit, so "one beyond" is a number.

| Axis | The owner's words | Unit | One step |
|---|---|---|---|
| Swing | tight, loose, swingy | `bold.ceiling` and `bold.damage-grows` | +30%† on both, with enemy growth raised so `hard.win-rate` stays in band |
| Difficulty | easy, hard | `hard.win-rate` | 8 points† |
| Pace | fast, slow | `hard.pace` | 1 turn |
| Anything else | | Intake names the check that moves and its step, and records it. | |

`/yard direction "looser"` produces `loose-1` and `loose-2`. Both pass every
blocking check. Each is reported with the luck checks beside it, so swing is not
bought with luck.

With no owner direction, the Act 1 stop and the finished game still ship two:
`base`, and `bold-1`, one swing step beyond. The owner's most repeated
correction was that the game was built carefully, and the session's own habit is
to under-shoot. The page says which the checks preferred.

## 6. Content generation

### 6.1 What is made, in what order, by whom

| Content | Made in | By | Held true by |
|---|---|---|---|
| Rules | T2, A1 | Synthesis, then the builder. Rules are records in the content package's `rules.ts`: an id, one sentence, a kind (exact, approximate, flavour), example ids. | `text.rule-has-example`. The wiki and the manual render from the records. The code cites rule ids, and a cited id that does not exist fails the build. |
| The defining mechanic | T3, A1 | One builder, as a module that owns its state, action payload, observation section, turn hooks, win check, text, pilot features and frame tags. | Its examples. T3's probe. |
| Cards and relics | A2 | Designs written apart, critics, authors by archetype. | G.struct, G.engine, `text.from-data`. The lab reads them the same day in A4. |
| Enemies | A2 rough, F1 final | Authors by act. Draft numbers from the growth curve. | `bold.enemy-growth`, `bold.summon-lesser`, `text.enemy-sentences`. |
| Encounters and leads | A2, F1 | Authors by act. Each carries a shape tag, a hint, its steps' relation, its actors' places, opening and closing text. | `enc.*`, `story.joins`, `engine.two-ways`. |
| Story | T2 spine, A2 and F1 text | A premise, one spine an act, a variant pool that is largest in Act 1, links between some encounters. | `story.*`, `text.result-only`. |
| Player text | Never authored | Rendered from effect data by `core/src/text`. | `text.from-data`. |
| The wiki and manual | W1, F4 | Generated. Only the front page and the glossary's definitions are written. | `wiki.complete`, `wiki.front-page`. |

### 6.2 The schema a generator can target

`validateContent(game): Fault[]` in `yard/packages/lints`. It is a function,
not a test file. A fault carries the path, the rule broken and what would pass.
Authors loop on it until it returns nothing. The first game's eight authors
integrated in 61 minutes from a shared vocabulary. With a typed contract and a
validator each author is clean before integration.

### 6.3 How sameness is caught

- **Shape.** `same.effect-shape` hashes each card's effect with numbers removed.
  Two cards with one hash fail.
- **Family.** `same.family-share` bounds the plainest families.
- **Works with it, never names it.** `bold.multipliers`.
- **Across games.** `same.cross-game`.
- **In play.** A card the reference player never plays or spends (C7), and
  cards whose lab values cannot be told apart from another card's on the same
  arm, are listed for the designers as "does nothing a neighbour does not".

### 6.4 How conservatism is caught

By lint (5.1 row 5), by the lab (G.bold), by the breakers, by the bold critic,
and by the ratchet. When `bold.ceiling` or `bold.damage-grows` fails, the
failure goes back to card design with its cause named: which archetype has no
route, which system has no multiplier. It is not answered with numbers.

### 6.5 The wiki

The generator is shared and holds no game code. A game supplies its data, its
worked examples, its glossary with each term mapped to a genre term or declared
new, and its picture table. Enemy pages come from one template: rounded odds,
the rule in a sentence, no diagrams, exact where order and timing are fixed.
Pictures lead. Every keyword is a link with a tooltip to the glossary page. One
gallery shows every card. The front page says how this game differs from the
genre in at most 800 words†.

## 7. Art, audio and the client

### 7.1 What is generated, what is reused

| | Per game | Reused |
|---|---|---|
| **Art, generated** | The style packet (one format, one reader). The hero's poses, one image a pose. Enemies and people. Card and relic art. A background for each place an encounter is staged. The home, the map, each district, each service place, the shop. A cover. | `codex_image.py`, matting, review sheets, finals, the freeze and sync, the amendments file where the prompt of record becomes the one that worked. |
| **Art, drawn in code** | Skin values. The mechanic's glyphs from a short spec. | Frames, icons, effects, the interface, the skin mechanism and its colour-literal lint. |
| **Audio** | Effect patches picked from the patch library by the theme's mood tags, with new ones only for the mechanic's own events. A CC0 music shortlist searched by mood tags. The cue table. | The synth, the downloader that refuses anything but CC0 and pins a hash, loudness and the report, the playback engine. |
| **Client** | The game's screens between fights where they differ, asset tables generated from content, the mechanic's panel in the fight screen. | The shell: session, save, timeline, stage, layout, shared interface, test hooks, the frames runner, the held clock. |

Images come only through `yard/tools/art/codex_image.py` on the owner's ChatGPT
plan, three at a time. Art briefs name the existing tools and forbid new
pipelines (P13).

### 7.2 Order and budget

- **Paint what is settled.** The style and the cast in the theme phase. Places
  and people after their encounters are staged, because left-facing poses,
  bystanders and occluders came from staging in the first game and caused six
  top-ups. One top-up a stop.
- **Pilot before batch.** About 30 images of every kind must pass G.art first.
  The first game threw away 162 batch images.
- **Budget.** About 80 images for style probes, about 500 finals, 15% for
  redos: about 650. At 3.6 images a minute that is about 3 hours of generating,
  off the critical path. A counter stops the stage at 800† and the stage reports
  why.
- **Versions.** Finals are published by version. A build names the version it
  reads, so a screen build does not shift under the painter.

### 7.3 The look checks: `yard art:check`

| Check | Measured | Fails when |
|---|---|---|
| `art.hue-spread` | Share of saturated pixels per hue band on the style sheet, the cast and a composed screen, against the same measure on the 40 references. | Any band is over the reference share plus 5 points†. Run before anything is shown. |
| `art.busyness` | Edge density under the hand and the interface regions of a composed fight screen, against the reference game's screens. | Over the reference plus a margin†. |
| `art.key-coverage` | Every content key against the manifest. | A key has no picture. |
| `art.facing-and-scale` | Each figure's facing against its staging, and its drawn height against the model sheet. | A figure faces away from its action, or drifts over 10%† in scale. |
| `art.matte` | Translucent rings and fringe on each sprite. | Over the packet's edge limit. |
| `art.weather` | Scenes that carry an ambient effect. | Over about one place in five, or an effect on a scene that does not have it. |
| `art.lookers` | Eight lookers with one lens each on contact sheets and composed screens, calibrated on planted images. | A rejection, which returns the sentence to change in that image's prompt. |

The owner's pick among styles is taste. With no stop, the harness takes the
treatment with the best measures that the looker panel does not reject, and the
decision log holds the sheets.

### 7.4 The graphics loop

`pnpm gfx` loads every recorded frame with motion frozen and runs G.screen.
`pnpm gfx:input` runs the input tests. Neither plays the game. One browser job
at a time behind a lock, closed in a finally block with a hard timeout, a reap
before each run, and the hourly guard installed by `yard setup` after a yes.
The stage draws only on change. The list of known graphics findings that do not
fail (`known.ts`, 28 entries) gets a ceiling that only falls.

## 8. What is code, what is a script, what is a document

### 8.1 Code in the workspace

| Path | Is | Status |
|---|---|---|
| `yard/packages/core` | The chassis: state, the interpreter, operations, text from effects, the run layer, examples, keyed randomness. | Exists. Rules-shaped: 58 of 86 files name a noir mechanic. Build units B1 and B12. |
| `yard/packages/mechanics` | Modules for defining mechanics. The first game's case track and drinking. | Exists. The slot is thin: state, action and observation live in core. B12. |
| `yard/packages/lints` | `validateContent`, every data-level check as a function of a `Game`. | New. About 1,500 lines move out of `content-noir/test`. Lint 22 is deleted. B3. |
| `yard/packages/harness` | The check registry, `targets.ts`, `ledger.json`, plants, verdicts, the proposal gate, variants, the stage graph, the decision log, status, the stop page, and the `yard` command. | New. B4. |
| `yard/packages/sim` | The pool, seeds, paired A/B, overrides, whole-run tools, the fire census, the fight tables. | Exists. Every command binds to noir by import. B2. |
| `yard/packages/lab` | The deck lab, values, modes, upgrades, pairs, the build search, the planted-pack generator, `strategy.json`. | New. The audit's lab was 90 lines on the sim's exports. B5, B6. |
| `yard/packages/players` | The session driver, the report schema, triage, one runner that takes the model as a parameter, briefs (blind expert, informed expert, first-timer, breaker, wiki-only), the claim form, the ladder, the certificate. | Driver, Codex runner and one newcomer brief exist. B7, B8. |
| `yard/packages/protocol` | The text game. | Exists. Words become data in B12. |
| `yard/packages/wiki` | The generator and its checks. | Exists, newest on another branch. Its worked examples move to the content package. B1. |
| `yard/packages/client` | The shell, plus a folder a game. | Exists as one noir client. B13. |
| `yard/packages/content-<id>` | A game: content, rules records, examples, glossary, picture table, noir-style facts as tests. | `content-noir` exists. |
| `yard/packages/content-toy` | A 20-card game with a different defining mechanic, used by the harness's own tests. | New. B2. |
| `yard/tools/art`, `yard/tools/guard` | The art pipeline and the browser guard. | Exist. Game paths become parameters, the catalog reads the game's own tables. B11. |
| `yard/loops` | `pnpm game`, `game:soak`, `game:frames`, `gfx`, `gfx:input`, `full`. | Exist. They take a game in B2. |

### 8.2 Per game, not code

`yard/games/<id>/`: `brief.md`, `bible/`, `style/`, `targets.json`,
`variants/`, `stages.json`, `status.json`, `decisions.tsv`, `strategy.json`,
`cert.json`, `anchors.json`, `verdicts/`, `stops/`, `notes/`. The art run is
`art-runs/yard-<id>/` in LFS. Each content package's `yard.game.json` names its
paths, so the first game's documents stay where they are.

### 8.3 The `yard` command

| Command | Does |
|---|---|
| `yard new <id> "<theme>"` | The scaffold. |
| `yard next <game>` | The stages that can start. |
| `yard script <stage> <game>` | Emits the stage's workflow script with the standard prefix. |
| `yard brief <stage> <game>` | The compiled brief. |
| `yard stage start` / `end` | The worktree, the loop gate, the merge, the push, the reap. |
| `yard check <game> --stage <id>` | Runs checks, writes verdicts. |
| `yard gate <stage>` | Reads the verdicts. Exit 0 only on all pass. |
| `yard selftest`, `yard backtest` | Section 1.6. |
| `yard tune propose` / `probe` / `accept` | The proposal gate and the paired probe. |
| `yard variant`, `yard serve` | Builds variants. Serves the trunk build and its variants. |
| `yard note`, `yard direction` | Intake. |
| `yard stop <n>` | The stop page. |
| `yard status` | The status file. |
| `yard done <game>` | One verdict for a finished game: every content row has art, text, a wiki page, a fired census line and a frame, and every blocking check passes. |

### 8.4 Scripts, the skill, documents

| Thing | Path | Is |
|---|---|---|
| Stage templates | `yard/packages/harness/stages/*.ts` | One template a stage shape: design-by-several, architect-units-integrate, look-then-fix, cause-then-change, review-with-failing-tests, art pilot-batch-lookers. `yard script` fills them. |
| The standard prefix | `yard/packages/harness/stages/prefix.js` | The revive-workflow-agents skill's prefix, pasted into every emitted script. |
| The skill | `.claude/skills/yard/SKILL.md` | The coordinating session's playbook: the five `/yard` commands, the loop (`next`, launch, `gate`, `stage end`), what to do when a gate fails, how to revive, what is confirmed with a yes. |
| The ledger | `docs/yard/harness/owner-ledger.md` and `yard/packages/harness/ledger.json` | The prose and its bindings. |
| The genre glossary | `yard/packages/wiki/src/genre.ts` | Data. |
| The first game's scripts | `docs/yard/harness/process/workflow-scripts/` | A record. Not tools. |
| This design | `docs/yard/harness/` | A document. |

## 9. The backtest

For each correction the ledger ranks, and each thing the owner found by playing:
the stage and check that would have caught it before the owner did. "Fixture"
means `yard backtest` holds the first game's state and asserts the check fails
on it.

### 9.1 The ranked corrections

| # | Correction | Caught at | By | Honest limit |
|---|---|---|---|---|
| 1 | Tuning to a newcomer, on Regular, with a fixed tax and a Rest quota | A5, before the first change | The scorecard is Hard, three acts, the reference player, by construction. `hard.ordinary-spread` has no band on a median. Act 1 Regular at 99.7% returns `blind`. The economy step's proposal (cut Study and healing so Rest is used) is refused twice by the proposal gate: purpose and no buff tried. Fixtures: the Act 1 tables, the proposal. | Caught. The Hard band itself (25 to 50%) is †. |
| 2 | Self-evals that did not find what a good player finds | A4 | G.players. C2 is this correction as a regression test. The audit's lab found the Grit card's spend, the worth of upgrades and the owner's deck in forty thread-minutes. C8 closes the numbers when anything beats the reference. | Caught for what a lab and a build search can see. The lab read Grit with multi-hit as a sum, not a product. A line that needs a way of playing no pilot and no model player tries is not caught. |
| 3 | Caps, conditions, no scaling routes, flat enemies, equal summons | A2 by lint, A4 and A5 by play | `bold.cap-states-job` (fixture: Mean Drunk's cap and lint 22), `bold.spike-per-archetype`, `bold.damage-grows`, `bold.systems-multiply`, `bold.enemy-growth`, `bold.summon-lesser`, `hard.never-built`. The ratchet. | Caught as structure. Whether a spike feels like Demon Form is the breakers' report, a proxy. |
| 4 | A clock and a screen of sentences | T3 and T5, before stop 1 | `enc.no-clock`. `screen.words-at-rest` on the slice and on every screen kind (fixture: the 87-word frame, the 253-word board). `screen.intents-are-glyphs`. `hard.pace` against the reference game's data. | Caught. |
| 5 | Loops too heavy to iterate | Every stage | `clean.loop-budget`, `clean.load`, `clean.own-loop`, G.whole only before a stop. Load is a stamp on every verdict. | Caught. A new kind of runaway process is found by `clean.load`, not prevented. |
| 6 | Art direction and palette | T4 | Treatments shown as composed screens. `art.hue-spread` against 40 measured references before anything is shown (fixture: the orange cast). `art.busyness`. The pilot before the batch. | Orange and busy: caught. "I love the vibrancy of B": not caught. The pick is taste. |
| 7 | No intro, no home, no map, no story joins | A2 and G2 | `story.world`, `story.joins`, `screen.intro-reads`. They are scaffold defaults now. | Caught for these four, because the owner has named them. The next part of a game the owner imagines and has not described is not caught. The nearest thing is the first-timer's report at A6 and the screen list checked against the reference game's. |
| 8 | Interface faults found by play | G2, G4 | `screen.pending-choice-reads` (fixture: the scry tray), `engine.arrivals`, `screen.peek`, `screen.look-before-spend`, `screen.no-clip`, `rule.choice-is-one-panel`, `text.stacks-twice`, `screen.choice-keeps-staging`, `rule.end-of-pile` (fixture: rule 90). | All nine have a check now, each for its class. A fault of a kind no check names yet is found only by the first-look reader, who is a model. |
| 9 | Drinking built twice before the owner's table | T3 | Contested rules are overrides, played, and stop 1 shows two or three playable variants. | The second build is avoided. The owner's own table is not derivable. With no stop the harness's pick stands. |
| 10 | A wiki that told its history, not visual, not linked | W1 | `text.result-only` (fixture: the generated rules page), `wiki.complete`, `wiki.front-page`. | Caught. |
| 11 | Nothing pushed, leftovers on the machine | Every stage | `clean.pushed`, `clean.processes`, the reap in `yard stage end`, the status file. | Caught. |
| 12 | Exact next-move tables in the wiki | W1 | The enemy page template. | Caught. |

### 9.2 What the owner found by playing

| Found | Caught at | By |
|---|---|---|
| What an upgrade is worth | A4 | `bold.upgrade-table`, in the same unit as a relic and as health, before any economy step. The gate then refuses the Study cut. |
| The card spent for Grit | A2, A4 | `bold.free-growth-listed` names it as an engine on the day it is written. `bold.mode-table` shows that everything it adds is its spend. |
| The winning deck | A4 | The build search and C2. |
| Conservative caps | A2 | `bold.cap-states-job`. |
| Hard never measured | A5 | Hard is the table that is tuned. Regular cannot exist until it is generated. |
| Enemies that do not grow | A2, A5 | `bold.enemy-growth`, sized against the reference player's bold build. The weak bot that read Acts 2 and 3 as too hard cannot be the reference: it fails C3. |
| Summons equal to their summoner | A2 | `bold.summon-lesser`. |
| Scry that does not stack | T3 or A1 | `text.stacks-twice` plays it twice and asserts the second use reaches what the first placed. |
| A small draw pile and a scry | A1 | `rule.end-of-pile`: every effect that reads the draw pile names what it does at the end, and the default shuffles the discard in. |
| A day off that cannot be looked at first | G2 | `screen.look-before-spend`. |
| "The overall difficulty is well-tuned for hard mode" | Not caught | No check can produce a verdict. Once given it is `hard.anchor`. |
| "It needs some transition" between cases | A2 | `story.joins`. |
| The scene has to make sense | Proxy only | `screen.scene-sense`. |

### 9.3 Not caught, in one list

1. Which of several sound art styles the owner prefers.
2. An owner's own numbers for a rule they have only sketched.
3. A whole part of the game the owner pictures and has not described.
4. Whether a certified reference player is as good as a strong human at a line
   nobody thought to try.
5. Whether a game inside every band is fun.
6. Whether a scene that a reader can explain feels right.

Stops exist for these six. A run with no stops lists them on its last page with
what it chose.

## 10. Risks: where a run with no stops goes wrong without noticing

### 10.1 The risks and their tripwires

| Risk | How it hides | Tripwire |
|---|---|---|
| **A weak reference player that certifies.** | Every balance number is then wrong in the same direction and every band passes. This is the first game's failure. | C8: any line that beats the reference closes the reference level. C5: two methods that disagree are listed. `blind` on any measure over 95%. C1's plants are drawn anew each run. |
| **Bands hit by trading numbers off.** | The scorecard is green and the game is a compromise. | The cause table and the gate's refusal of offsets. The frozen pool, read once at F5. |
| **Fitting to the seeds.** | Dev and confirm pass. | 10.2. |
| **Drift back to safe.** | Each cut looks reasonable alone. | The ratchet. Power meets power. Cuts first on every change list. |
| **† bands that are wrong.** | A game inside every band that is dull. | Not caught by a check. The page prints every † band and its value. The owner's first play of a game calibrates them, and the calibrated bands carry to the next game. |
| **The second game is the first with new names.** | Every check passes on a reskin. | `same.cross-game`. The bible's referee is given the earlier games' mechanics and must say how this one differs. |
| **Lenient readers.** | Lookers and first-look readers say every frame is fine. | Reader calibration on planted frames each run. One seat of another model family. |
| **An agent weakens a check to pass it.** | The gate is green. | `clean.checks-untouched`. `yard selftest` at every gate that follows a harness change. A band override needs a row in the decision log. |
| **Text and mechanics part.** | The wiki reads well. | Text is rendered from data. `text.*`. |
| **Art drifts across batches.** | Each image passes alone. | `art.hue-spread` and `art.facing-and-scale` per batch against the model sheets. Versioned finals. |
| **A stage that never ends.** | A quiet agent looks the same as a stuck one. | The wall budget, the pass budget, `status.json` with each stage's last notes line. Quiet is not a hang: a running agent is not stopped for silence. |
| **Machine load.** | Failures read as flakes. | Load is a stamp. `clean.load`. A failure under load is rerun alone. |
| **Agents lost to an outage.** | A stage has no result. | The standard prefix and `step()`. A stage with no result stops its unit. Progress checks count `failed` rows. Revive from transcripts. |
| **Two heads.** | The owner plays one build while another is tuned. | One trunk. The play build is trunk, with its commit on the title screen. |
| **Image quota.** | A batch stalls. | The counter and the pilot gate. |
| **An owner sentence read wrong.** | The reading is built before anyone sees it. | The owner table's fourth verdict, "deliberately read another way", on every page. The reading and one alternative built as variants where it is a rule. |

### 10.2 The frozen-pool tripwire

The frozen seed pool is read once per stop. If any band check that passes on
confirm seeds fails on frozen seeds, or `hard.win-rate` differs by more than its
interval, the phase's tuning is marked overfit, the page says so first, and the
last tuning passes are re-read on a fresh range of confirm seeds.

### 10.3 What a no-stops run ends with

A build to play in two variants, the change list, the scorecard on frozen seeds
with open failures first, the certificate, the decision log, the † bands, and
the six items of 9.3 with what was chosen for each.

## 11. The build order

Each unit ends in a check. The first use of the harness is the retune of Four
Dollars the owner has asked for (B9), which proves the player and tuning units
on a game with a known answer.

| # | Unit | Proved by |
|---|---|---|
| B1 | **One trunk.** Merge the four heads that hold unmerged work. Re-record the trace digest and the frames. Move the wiki's worked examples into the content package. | Every loop passes at the merged head. The play build serves three acts with the newest tuning. |
| B2 | **A game argument on every command**, resolved in one place through the sim's `GameRef`. `content-toy`, a 20-card game. | `pnpm game`, `sim:runs`, `wiki:check` and `play` run on `--game toy`. |
| B3 | **`packages/lints`.** `validateContent`. The existing lints moved. Lint 22 deleted. The new data-level checks of 1.3. | Each lint fails its plant. Noir's historical states fail the lints section 9 names. |
| B4 | **`packages/harness`, first half.** The registry, targets, verdicts, `yard check`, `yard gate`, `yard selftest`, `ledger.json` and its table test. | The table test passes. A check registered without a plant is refused. |
| B5 | **The deck lab**, with values, modes and upgrades, and the act number in a fight's setup. | It reproduces the audit's readings on the build the owner played: the Grit card's package about +15 wins in 100, its spend as the source, upgrades about three times the best package. |
| B6 | **The planted-pack generator, the null pack, pairs, the build search, `strategy.json`.** | C1 passes. The null pack reports nothing. |
| B7 | **The leaf with a horizon, the drafter that reads the strategy file, the ladder.** | C3, C4 and C6 on Four Dollars. |
| B8 | **Model players.** One runner with the model as a parameter, the five briefs, the claim form, claims tested in the lab, reader calibration. | C2, C5 and C8 on Four Dollars. |
| B9 | **The certificate, the balance checks, the proposal gate, variants in the engine and sim, `deriveRegular`.** Then Four Dollars retuned through the loop, shipped as loose and extra loose. | `yard backtest` refuses the economy step's proposal. The Hard scorecard exists. Both variants pass every blocking check. |
| B10 | **Graphics checks.** The first-look reader, words at rest on every screen kind, clipping at every size, the three input tests as shared tests. | The historical frames fail: the tray, 87 words, the clipped control. |
| B11 | **The art gate.** One packet format, the catalog driven by the game's tables, `yard art:check`. | The orange cast fails `art.hue-spread`. A missing background fails `art.key-coverage`. |
| B12 | **The chassis.** The game's words as data. Content-defined archetypes, poses, statuses. A mechanic slot that owns its state, action, observation, hooks, text, pilot features and frame tags, with the case track and drinking moved behind it. | Noir's trace digest is unchanged. `content-toy`, with a different mechanic module, plays through every loop with no change in core. |
| B13 | **The client shell split, the variant switch in the browser, the play server.** | Noir and the toy both run in the shell. Two variants are served side by side. A save names its variant. |
| B14 | **`yard new`, the stage graph, `yard script`, the stage templates, status, the decision log, the stop page, intake, the skill.** | `yard new` on a throwaway theme runs phase 1 end to end with `--stops none` and writes a stop page. |
| B15 | **The second game.** | The owner. |

B5 to B8 depend only on B1 and B2 and can start at once. B10 to B13 run beside
them in the graphics lane.

**Before the second game starts:** B1 to B14.

**Not built before it:** a run layer behind an interface. The board of choices
with scarce actions taken when the player chooses is the owner's own first ask
(L22, L24), so it is the harness's run layer, under neutral names. A different
structure is built when a theme needs one.

**Learned during the second game:** the † bands, against the owner's first
plays. The newcomer's calibration. How well the fun proxies of 1.5 follow the
owner's verdicts. Whether music picked by mood tags is good enough. Whether the
mechanic slot holds a mechanic unlike the first. The real wall-clock time: the
audit estimates 62 hours for a game with nothing redone, and the certificate
adds about 10.

## 12. Where this departs from how the first game was built

| First game | Here | Why |
|---|---|---|
| Checks were tests, notes and printed targets. No balance number could fail a stage. | One registry. Every check has a verdict, a level, a band in a data file and a plant. | "Balance has no gate" (the tools audit). The owner's Hard target had no eval for four days. |
| One fitted policy was the expert, and its numbers were trusted because it won. | A certificate of eight tests before any balance number is read, one on generated content with hidden answers. | The owner found in two runs what five days of tuning did not. |
| Whole-run arms in Act 1 on Regular judged cards. | The lab first, on Hard's elites and bosses. | The instrument, not the game, hid the owner's cards. |
| Regular was tuned and Hard was a harsher copy. | Hard is tuned and Regular is generated. | BRIEF 5.11. |
| Act 1 was tuned alone for three and a half days against a stand-in. | All three acts rough at A2. The whole run is the first measurement. | L67, L92. |
| Numbers were tuned before cards. | Cards, statuses and scaling first. | The card stage was last in five scripts and never ran. |
| The harness's own lint enforced caps. | The lint is deleted. A cap states its job. Swing is ratcheted. | BRIEF 5.10. |
| A direction was one change, usually short of what was asked. | Two variants, in a measured unit. Two even with no direction. | L138. |
| A stop was a page of questions. | A stop is a build to play, variants of contested rules, and the harness's readings listed. | Two of five questions were answered, after ten hours. Every later correction followed something played. |
| An owner note stopped a run and its script was rewritten. | A note becomes a check with a plant, is swept over the game, and changes only pending stages. | Eight runs were stopped and relaunched. One correction was applied only where the owner pointed. |
| Scripts held the stage order and copied past results by hand. | The graph is on disk. A stage is one short run, emitted with the standard prefix. | Scripts were rewritten before launch three times in four hours. |
| A branch a run. Five heads with unmerged work. | One trunk, three lanes, a gate merge by a tool, the play build from trunk. | The build the owner called well-tuned was not the build being tuned. |
| Looks were made by experts who knew the rules. | Every panel has a first-look reader, and readers are calibrated on planted frames. | The tray that looked like the turn ending. |
| Art was batched from a style sheet. | Composed screens, measured against real references, a pilot, then the batch, after staging. | 162 images thrown away and six top-ups. |
| A refuter for every review finding. | The reviewer hands in a failing test. | 44 refuters refuted nothing. |
| A newcomer preset was calibrated three times. | No number is set on a weaker player. | It went stale each time and was demoted. |
