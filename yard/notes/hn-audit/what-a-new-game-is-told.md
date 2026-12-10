# What a new game is told and checked for, with no row of its own

One of six readers of the audit (2026-12-10). The source is the harness side: what the stages' briefs and registered checks
give a game that has no ledger row of its own. The table's rows are the ledger's every-game rows (126), not remarks.

How it was read. A scratch game, `scratch` (theme: a lighthouse keeper holds the dark back through one long night), was
made with the scaffold's `gameFiles` in a scratch folder outside every checkout, beside a copy of `head.md` and
`stages/`. Then `writeBriefs` wrote the first round of every stage T0 to F8 from the real ledger, registry and
`carry.json`, as `brief/test/briefs.test.ts` does. That gave 166 briefs. The registry was opened as `openHarness` opens it:
63 checks and no refusals. `pnpm yard ledger check` is ok. The scripts and their output are in
`yard-hn-scratch/a/` (`briefs.ts`, `registry.ts`, `reverse.ts`, `stages.ts`, `table.ts`, `judge.ts`) and
`yard-hn-scratch/audit/` (`index.json`, `registry.json`, `reverse.json`, `runs/scratch/briefs/`). Run `node <script>` from
`yard/` to read them again.

## Counts

- Every-game rows: 126 (109 kept, 17 loose).
- Gap: `none` 82 (71 kept, 11 loose); `pending` 44 (38 kept, 6 loose); `scoped`, `by-hand` and `missing` 0. Every row
  here is every-game by construction. Game-scoped rows and remarks with no row belong to the other readers. The
  sections below mark where a first-game lesson reaches new games by hand or through a check.
- Kept every-game rows that reach no brief and no check: 69. Of these, 25 are defaults in code and 3 are stop-page
  parts, and all 28 exist. The other 41 have a pending holder. head.md or roles.ts holds 3 of them (L90, L94, P9). A
  stage text tells 35 only in prose, some in part. Nothing tells 3: L7, LN20, and LN22, which T2.draft.md argues against.
- Of the 38 kept `pending` rows, 34 wait on a check that is not registered (`balance.*` 19, `content.*` 5,
  `wiki.*` 4, `engine.*` 3, `run.*` 1, `players.*` 1, `design.*` 1). The other 4 (L31, L46, L99, L125) wait on a
  default.
- Checks: 63 registered (36 gates, 7 bands, 20 advisory; 5 at reader level). 29 of them run for every game but hold
  no every-game row: only first-game rows, third-game rows, or none. 5 more hold a first-game row beside an every-game
  one. Their lessons reach a new game as gates, but its briefs never name
  them (see "Checks that carry a first-game lesson to every game").
- Stages with no gate-class check: T0, T6, T3, T5, T8, A1, A3, A6, A7, W1, J2, F5, F7, F8. Bands at most hold A3
  (the pool), A6 (tuning) and T6. Nothing holds A1, W1 and F5 but advisories.
- Briefs: 166 in the first round over 28 agent stages, each 108 to 153 lines. T0, T8, J2 and F8 have no seat. 25
  of the 52 stage texts are within 11 words of their 500-word page (`brief/test/stage-texts.test.ts`), and so is
  every text from A1 to F7.

## The ten gaps that would cost a new game most

1. **LN22, the golden rule of a branching map** (pending). No brief and no check tells a new game that its paths and
   the kind of every stop must show ahead. `T2.draft.md` says the run between fights is "not another game's map or
   board under new words", which leans away from a branching map. `screen.harder-way` holds only the harder way being
   marked. This is the third game's LN21 and LN23 (the relayed ask: an in-universe map to plot a course on).
   Should hold it: a gate `design.map-shows-ahead` at G2 and G4 on the run page's facts, plus a line carried to T2 and T3.
2. **LN20, every iteration carried** (pending). No check counts what a new game misses. `ledger check` passes a
   pending row, so 44 every-game rows whose holder is pending or none, and that no check or default holds, look fine. Should hold it:
   `content.iterations-carried-census`, an advisory at T0 and F8 that is this audit's `reverse.ts` (cheap).
3. **P6, a card is done when it fires in play** (pending). A3's gate words name the fire census (`pnpm sim:coverage`),
   but no registered check reads it, and A3 has only two bands and no gate. A dead card or relic can pass the pool.
   Should hold it: `content.fire-census`, a gate at A3 and A5 (cheap: the tool exists).
4. **L53 and L131, Hard beaten by play at its best** (pending). No registered check reads `hard.beatable`, nor the
   grade's other core bands `bold.goes-off` and `status.not-dead`. `run/scorecard.ts` builds its rows from check
   verdicts, so the grade's deciding bands are never read. Should hold it: `balance.hard-beatable`, a band at A6 and F3
   read from the ladder job's reference runs.
5. **L64, L66, L128, P2 and P4, the proposal gate** (pending). The gate exists only as prose in `A6.md`. A cut read on a
   weak player, a cut with no cause, or a nerf before a buff passes A6 and F3: this is the first game's five-pass
   trap. Should hold it: `balance.proposal-gate`, a gate at A6 and F3 over `run/changes.tsv` and its verdict stamps
   (cheap).
6. **L125, no cap for safety** (pending). A3's gate words and five stage texts say "caps removed by default". The
   row's `cap.census` does not exist, and nothing counts a cap. Should hold it: `content.cap-census`, a gate at A3.
7. **L65, L69 and L123, the fight bands** (pending). `A6.md`, `F1.md` and `F3.md` name `fights.spread`,
   `elites.by-choice` and `enemies.grow-by-act`. No check reads them, so tuning can end on the `bold.*` bands alone.
   Should hold them: `balance.fight-spread`, `balance.risky-route-pays` and `balance.enemies-grow-by-act`, bands at A6,
   F1 and F3.
8. **L7, one unlucky fight never ends a healthy run** (pending). No stage text says it, and no check reads its target
   `fights.healthy-run-death`. Should hold it: `balance.healthy-run-death`, an advisory at A6 and F3.
9. **L51, L101, L103 and L104, the wiki** (pending). W1 and F5 have no gate. `pnpm game` runs `wiki:check` only once
   `game.json` names a wiki, and that check reads no picture on a page, no all-cards page and no keyword left
   unlinked. Should hold them: `wiki.pages` and `wiki.links`, gates at W1 and F5 on the built wiki model (cheap).
10. **L102 and L52, player text says what is true and what the game does** (pending). `A1.md`, `W1.md` and `F5.md` list
    the banned words ("changed from", "used to", "ruling"), and A3.contract asks for a test with no text field. No
    check scans the strings. Should hold them: `engine.player-text-words` and `engine.text-from-data`, gates at A1, A3,
    W1 and F5 (cheap).

## How to read the table

Column 3 is found by looking. It gives the row's holder. It gives the stages whose scratch briefs name the row, as an
owner row (held by a check or an edge of that stage) or as a carried line (`carry.json`). It gives the registered
checks whose `rows` hold it, with class and stages, and then anything else that says it: a stage text, `head.md`,
`roles.ts`, `cast.ts`, or code a game cannot avoid.

Column 4 follows one rule. A lesson a machine can read, such as a band, a count or a census, is held only by a
registered check or by a default in code. Prose that names it tells the agent but does not hold the lesson, so a
pending row told only by a stage text stays `pending`. A lesson only judgment can read is held (`none`) by a line in the
briefs of the stage that decides it: a carried ledger line, a stage text, a judge's lens or `head.md`. "Re-bind" in
column 5 means a check or line already holds the lesson while the row still names another holder.

## The table (126 every-game rows)

| Row | (1) His words, where | (2) Lesson for any game | (3) What holds it for a new game today | (4) Gap | (5) What should hold it |
|---|---|---|---|---|---|
| `L1` | "first write down my asks and then figure out the best workflow to turn those into reality before executing. It will probably ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | A run writes its asks down and settles its workflow before it builds. | edge T0>T1; owner row at T1; no check. | none | edge:T0>T1 (as is) |
| `L2` | "write for the codebase that it should be and not necessarily as a continuation of what is" (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Build for the codebase as it should be; nothing old binds. | brief line; line at T4, A1, A2, A3, A4, F1; no check. | none | brief:T4,A1,A2,A3,A4,F1 (as is; observation null) |
| `L3` | "I am fine with spending a fuck ton of tokens to have a product that works and is fun to play on ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Token cost never skips a stage; quality comes first. | default harness/run/bill.ts (exists: ledger check ok); no brief; no check; head.md never-list: never stop for token cost. | none | default:harness/run/bill.ts (as is) |
| `L4` | "the same type of broad-spectrum harness for making roguelike deck builders" (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | The product is the harness; a game is data plus a theme. | default harness/scaffold/scaffold.ts (exists: ledger check ok); no brief; no check. | none | default:harness/scaffold/scaffold.ts (as is) |
| `L5` | "obviously a reference is going to be Slay the Spire. You don't necessarily need multiple classes. / You should use other deck ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Read the main reference game first and other deckbuilders too; one card pool is enough. | pending R1 (then a brief line); owner row at T2, G2; line at T1, T3; checks: parity.screen-list (gate, T2 G2). | none | check:parity.screen-list (re-bind: the row still says pending R1) |
| `L7` | "one bad encounter doesn't ruin your whole run ... if you get truly unlucky you can face-tank for a few rounds and ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | One unlucky ordinary fight never ends a healthy run. | pending Z2 (then check:advisory:balance.healthy-run-death); no brief; no check; no stage text says it; target fights.healthy-run-death exists and no check reads it. | pending | check:balance.healthy-run-death (advisory at A6, F3: deaths from full health in one ordinary fight, from sim:runs logs; cheap) |
| `L8` | "Do they play cards against you and have their own decks? ... simply choose from a set of actions." (owner-ledger 2026-12-02; 2026-12-02; question, loose) | Enemies telegraph intents by default; a theme may propose enemy decks with a reason. | pending Y1 (then a default); no brief; no check; packages/core state holds intents; screen.glyphs gates an intent as a symbol and a number; A4.md: each enemy has a pattern a player can read. | none | check:screen.glyphs (re-bind; loose) |
| `L9` | "A major fun factor of roguelikes is upgrading your power. Usually there are a couple of complementary systems." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | A game gives several complementary ways to grow in power. | pending D1 (then check:advisory:content.growth-systems); owner row at T4; checks: mechanic.contract (gate, T4); it reads the growth systems from plan.ts; T3.draft and T4.md say three or more. | none | check:mechanic.contract (re-bind: the row still says pending D1) |
| `L10` | "I want to do a very evals-based system ... That's fundamental because I'm not going to have the time to do a ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Design choices are settled by measured play, so players are part of the harness. | default harness/run/state.ts (exists: ledger check ok); no brief; no check. | none | default:harness/run/state.ts (as is) |
| `L11` | "it's worth thinking deeply about some of the design choices before writing a bunch of code" (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Contested design choices get competing drafts before the build. | edge T5>A1; owner row at T5, A1; no check; T2, T3, T6 panels draft blind. | none | edge:T5>A1 (as is) |
| `L12` | "make a single roguelike deck builder and then we're going to turn it into a repeatable automatable motion" (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | One game first, then its making becomes a repeatable motion. | default harness/cmd/new.ts (exists: ledger check ok); no brief; no check. | none | default:harness/cmd/new.ts (as is) |
| `L13-story` | "The story and overall aesthetics come first." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | The story outline exists before the mechanic is designed. | edge T2>T3; owner row at T2, T3; no check. | none | edge:T2>T3 (as is) |
| `L13-style` | "The story and overall aesthetics come first. / These will be fully illustrated and animated games." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | The picked art style exists before the mechanic is designed. | edge T6>T3; owner row at T6, T3; no check. | none | edge:T6>T3 (as is) |
| `L14` | "go very light on essential story beats / It's usually nice to have some of those linked together." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Few essential story beats; encounters carry the texture and some link. | brief line; line at T2, A4, F1; no check; story.spine-must and story.pieces-read-as-intended read its evidence. | none | brief:T2,A4,F1 (as is) |
| `L15` | "Let's cheat a little bit ... you can go ahead and have the story beats be all preprogrammed." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Each act has an authored spine with a pool of one-off variants around it. | brief line; line at T2, A4, F1; no check; story.pieces-read-as-intended counts spine and pool. | none | brief:T2,A4,F1 (as is) |
| `L17` | "if you're doing what I call a defining mechanic, then that is going to be tied into everything else in the game. ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | One defining mechanic, made before any content that depends on it. | edge T3>T4; owner row at T3, T4; no check. | none | edge:T3>T4 (as is) |
| `L31` | "you probably want to build a whole playing harness for it / run a set of decks against it and develop an ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | The harness has players at several levels, one of them a study of one encounter with many decks. | pending Q6 (then a default); no brief; no check; A5.md ladder (random to search with rollouts); F2.md the lab takes an act; no encounter study is named. | pending | default:packages/discover/src/lab.ts (a harness tool, not a game's: bind once the encounter study exists) |
| `L32` | "do some web research on best practices for training agents" (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Research comes before design. | edge T1>T2; owner row at T1, T2; checks: research.tags (gate, T1). | none | edge:T1>T2 (as is) |
| `L33` | "a deck-specific strategy, ... a hand and position specific strategy, and then ... an enemy-specific strategy" (owner-ledger 2026-12-02; 2026-12-02; example, loose) | A player's strategy splits by run, by turn and by enemy. | pending Q4b (then a brief line); line at A5, F2; no check; A5.md and F2.md: strategy.json with a note for each boss and elite. | none | brief:A5,F2 (as is; loose) |
| `L34` | "some imbalance is fine as long as there aren't a lot of cards that you're like, 'This is always pick, 100% of ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Imbalance is fine, but few cards are always picked whatever the deck. | pending Z2 (then check:advisory:balance.always-picks); no brief; no check; A6.md and F3.md: an always-pick is answered by buffing its rivals; target picks.always exists and no check reads it. | pending | check:balance.always-picks (advisory at A6, F3: pick share by card across decks, from sim:runs draft logs; cheap) |
| `L35` | "a lot of the cards were too samey and not game-changing enough. using a mechanic doesn't mean just having a keyword" (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Cards differ in what they do, and a mechanic's cards work with it without naming it. | pending D1 (then check:advisory:content.sameness); no brief; no check; A3 judge-sameness lens and A3.judge.md (clusters once numbers are removed); A3.synthesis merges clusters; A3.draft: multiply without naming; target pool.multiply-without-naming unread. | pending | check:content.sameness (advisory at A3: clusters of entries with one effect structure once numbers are stripped; cheap, the pack is data) |
| `L36` | "mechanic balance and art tuning are parallel" (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Once the mechanics are pinned, art and balance run side by side. | edge A4>G3; owner row at A4, G3; no check. | none | edge:A4>G3 (as is) |
| `L37` | "take advantage of ChatGPT image generation" (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Pictures are generated on the owner's ChatGPT plan. | default tools/art/codex_image.py (exists: ledger check ok); no brief; no check. | none | default:tools/art/codex_image.py (as is) |
| `L38` | "a mix of image generation and more of the procedural components" (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Art mixes generated pictures with parts drawn in code. | default tools/art/jobs.ts (exists: ledger check ok); no brief; no check; T6.draft: icons, frames, intent tokens drawn in code. | none | default:tools/art/jobs.ts (as is) |
| `L39` | "a simple paper doll-style animation ... Each sprite only has a few things that it'll do." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Characters animate as paper dolls with a few poses each. | default tools/art/people.ts (exists: ledger check ok); no brief; no check. | none | default:tools/art/people.ts (as is) |
| `L40` | "write this all down, figure out the workflow, and then ask me questions because I know that there's a lot that I ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Questions wait for the first stop, after the asks and workflow are written. | stop part Questions; no brief; no check; printed on the T8 page. | none | stop:Questions (as is) |
| `L46` | "I have a lot of unused chatGPT tokens so you can lean on that as a playtesting model and to do more ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | A second model family drafts and plays alongside. | pending Q6 (then a default); no brief; no check; cast.ts: the last blind draft of every panel is draft-codex (roles.ts); no player seat of T5, A7 or F6 is another family. | pending | default:harness/brief/cast.ts (a player seat of another family at T5 and A7; re-bind the drafting half) |
| `L48` | "Standing go-ahead" (BRIEF 5; 2026-12-02; instruction, kept) | Agents launch without asking; deploys and irreversible acts still wait for a yes. | default harness/head.md (exists: ledger check ok); no brief; no check. | none | default:harness/head.md (as is) |
| `L49` | "if you're able to win 1 in 4 times then I should be able to streak / a strong model player can ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Skill pays: a stronger player wins more and a strong one can streak. | pending Z2 (then check:band:balance.skill-pays); no brief; no check; players.ladder (gate, A5, F2) fails a rung shown worse than the one below; F3.md: skill pays when win rate rises with the rung (skill.ladder, unread by any check). | pending | check:balance.skill-pays (band at F3 on skill.ladder, from the ladder job's result; cheap) |
| `L50` | "you can always do ascension-type behaviors (even if it's Just like two difficulty settings: regular and hard.)" (owner-ledger 2026-12-02; 2026-12-02; example, loose) | Two difficulty settings, Regular and Hard, are enough. | pending Y1 (then a default); no brief; no check; screen.one-tuning (gate, G2 to F6): Regular and Hard the only choice; T7.md: a new run on each difficulty. | none | check:screen.one-tuning (re-bind; loose) |
| `L51` | "each game to come with a manual ... a wiki. Ideally that's hosted / what the cards are, what the enemies are, ..." (BRIEF 1.7; 2026-12-02; instruction, kept) | Every game ships a manual and a hosted wiki of its cards, enemies and exact mechanics, with no strategy. | pending X5 (then check:gate:wiki.pages); no brief; no check; W1 and F5 stages; W1.md says it, no strategy on any page; pnpm game runs wiki:check only once game.json names a wiki, else lists it not run. | pending | check:wiki.pages (gate at W1, F5: the built wiki model has a page and picture per card, relic, enemy, status; cheap, buildWiki exists) |
| `L52` | "a lot of the mechanics, when built, simply didn't work as promised ... pick something so that mechanics are likely to work ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | What the text says is what the game does. | pending D1 (then check:gate:engine.text-from-data); no brief; no check; A1.md: text rendered from effects; A3.contract: a test that no card carries a text field; A3 judge-true-text; wiki:check 'card text and effects match' from W1. | pending | check:engine.text-from-data (gate at A1, A3: no pack entry carries a text field and every text renders from effects; cheap) |
| `L53` | "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy with full notes / I'm ..." (owner-ledger 2026-12-02; 2026-12-02; owner-number, kept) | Hard is set for play at its best, which wins about a quarter of runs. | pending Z2 (then check:band:balance.hard-beatable); no brief; no check; A6.md and F3.md name hard.beatable; scorecard.ts counts it a core band, but no registered check reads it, so no verdict ever carries it. | pending | check:balance.hard-beatable (band at A6, F3 on hard.beatable, from the ladder job's reference runs; cheap) |
| `L54` | "overall percentage and 'can't repeat' is completely fine! I get the computer-sciencey inclination towards state machines. / If it's 'this always happens ..." (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | Odds may be approximate; a statement of fixed order or timing is exact. | pending D1 (then check:gate:engine.fixed-order-examples); no brief; no check; wiki:check behaviour and examples (from W1, once a wiki is named); F5.md rules lens: exact where it says always or first. | pending | check:engine.fixed-order-examples (gate at A1: every 'always', 'first' or turn-naming sentence has a passing example; medium) |
| `L55` | "try monster train with chrome" (owner-ledger 2026-12-02; 2026-12-02; instruction, kept) | When a page cannot be fetched, try the site's API, then the browser. | brief line; line at T1; no check. | none | brief:T1 (as is) |
| `L63` | (no quote: "A question the owner leaves unanswered takes its recommended answer.") (no quote; 2026-12-03; question, loose) | An unanswered question takes its stated default. | default harness/cmd/go.ts (exists: ledger check ok); no brief; no check. | none | default:harness/cmd/go.ts (as is) |
| `L64` | "you should always be playing as the expert. You should always be baselining it against the most skilled version of yourself." (BRIEF 5.2; 2026-12-04; instruction, kept) | Tune and measure against the strongest player; weaker players are read after. | pending Z1 (then check:gate:balance.proposal-gate); no brief; no check; players.ladder certifies a reference (A5, F2); A6.md refuses a change read on a rung below the reference; no check reads changes.tsv. | pending | check:balance.proposal-gate (gate at A6, F3: each kept row of changes.tsv has its cause, paired-seed interval, and a reference-rung stamp; cheap) |
| `L65` | "Ordinary cases do not need to cost health. They should always have the potential ... Ordinary hallway fights should cost health and ..." (BRIEF 5.2; 2026-12-04; instruction, kept) | An ordinary fight is judged by the spread of what it costs, never a fixed tax. | pending Z2 (then check:band:balance.fight-spread); no brief; no check; A6.md names fights.spread; target exists, no check reads it. | pending | check:balance.fight-spread (band at A6, F3, from sim:fights costs; cheap) |
| `L66` | "if you're getting good enough then figure out why the game is easy" (BRIEF 5.2; 2026-12-04; instruction, kept) | An easy result is a finding, and its cause is named before any number moves. | pending Z1 (then check:gate:balance.proposal-gate); no brief; no check; A6.md: a cause before a change; a low win rate is a player finding first. | pending | check:balance.proposal-gate (gate at A6, F3: no kept change without a cause row) |
| `L67` | "it is entirely possible to make a build that is great for Act One and then fucks you over later ... Are ..." (BRIEF 5.2; 2026-12-04; instruction, kept) | An act is judged by the build that leaves it. | pending Z2 (then check:advisory:balance.leaving-build); no brief; no check; A6.md says it word for word and defines a cut by the leaving build; no check. | pending | check:balance.leaving-build (advisory at A6, F3: the reference's leaving build scored on the next act's fights; medium) |
| `L68` | "Look up the general average number of rounds and see if we're way the fuck off." (BRIEF 5.2; 2026-12-04; instruction, kept) | Pace is checked coarsely against the reference game's measured data. | pending Z2 (then check:advisory:balance.pace); no brief; no check; A6.md names pace.median-turns; no check reads it. | pending | check:balance.pace (advisory at A6, F3, from sim:fights turns; cheap) |
| `L69` | "because elites drop better gear ... you want to be playing a more risky Act 1 intentionally" (BRIEF 5.2; 2026-12-04; instruction, kept) | The risky route leaves a better build, so a strong player takes harder fights by choice. | pending Z2 (then check:band:balance.risky-route-pays); no brief; no check; fights.harder-pays (gate, A4, F1) holds the pay; A6.md names elites.by-choice, unread; A5.md: every elite taken in some runs. | pending | check:balance.risky-route-pays (band at A6, F3 on elites.by-choice; cheap) |
| `L71` | "as greedy as you can get away with ... sometimes that combo just never shows up and it's a dead card" (BRIEF 5.3; 2026-12-04; instruction, kept) | Power now against power later is a judgment, and greed is sometimes punished. | pending Z2 (then check:advisory:balance.greed); no brief; no check; A6.md and F3.md: luck and greed last in the order of work; target greed.gap unread. | pending | check:balance.greed (advisory at F3, on greed.gap; cheap) |
| `L74` | "there are way too many words ... I want the combat to be visual. I don't want to read a bunch of ..." (BRIEF 5.4; 2026-12-04; instruction, kept) | Combat is read by eye: intents as symbol and number, statuses under their owner, sentences behind a hover. | check screen.glyphs; owner row at T7, G2, G4, J1, F1, F6; checks: screen.glyphs (gate, T7 G2 G4 J1 F1 F6); screen.truth (gate, T7 G2 G4 J1 F1 F6); screen.words-at-rest-fight (gate, T7 G2 G4 J1 F1 F6); T7.md says it too. | none | check:screen.glyphs (as is) |
| `L77` | "in order for there to be a meaningful risk of chip damage, you kind of have to spend a few turns engaged" (BRIEF 5.4; 2026-12-04; example, loose) | A fight lasts long enough for chip damage to matter; length is a means. | pending Z2 (then check:advisory:balance.pace); no brief; no check; A6.md names pace.median-turns; no check. | pending | check:balance.pace (advisory at A6, F3; loose) |
| `L80` | "I'm just using Slay the Spire as this is a product that somebody has made ... to a very polished sheen. It's ..." (BRIEF 5.4; 2026-12-04; instruction, kept) | A reference game is read for its makers' reasons; a remembered figure is only a direction. | pending R1 (then a brief line); owner row at T1, T2, G2; line at T3, A6, F3; checks: parity.screen-list (gate, T2 G2); research.tags (gate, T1); T1 briefs print it twice (owner row and carried line). | none | check:research.tags (re-bind; drop the duplicate line at T1) |
| `L81` | "Yes this is exactly the kind of thing that I want you to do. It's your game. You can change things ... ..." (BRIEF 5.5; 2026-12-04; instruction, kept) | An example's numbers change on evidence, reported with the reason and not asked. | stop part Changes; no brief; no check; head.md: never ask whether an example's number may change. | none | stop:Changes (as is) |
| `L82` | "Normally when I provide an instruction, there is some reason to follow it" (BRIEF 5.5; 2026-12-04; instruction, kept) | An instruction is kept; where unclear whether the harness decides, say which and carry on. | stop part Read as; no brief; no check. | none | stop:Read as (as is) |
| `L83` | "check the waiting on shell" (owner-ledger 2026-12-04; 2026-12-04; complaint, kept) | A stage closes every process it started. | default harness/run/stage.ts (exists: ledger check ok); no brief; no check. | none | default:harness/run/stage.ts (as is) |
| `L85` | "there's one subagent that's stuck / when can I get a playable build?" (owner-ledger 2026-12-04; 2026-12-04; question, loose) | A playable build of the head always exists, and waiting can be told from stuck. | pending N4b (then a default); no brief; no check; STATUS.md each advance (L91); J1.md and F6.md leave the build served. | pending | default:the play copy rebuilt after every merge (harness run code; loose) |
| `L86` | "first make it so that the game can be played headlessly so we can test the graphics and gameplay separately. I want ..." (BRIEF 5.6; 2026-12-05; instruction, kept) | The game plays headless; gameplay and graphics each have one fast loop. | default harness/run/lanes.ts (exists: ledger check ok); no brief; no check. | none | default:harness/run/lanes.ts (as is) |
| `L87` | "We'll do the full integration test once at the very end." (BRIEF 5.6; 2026-12-05; instruction, kept) | The whole game in a real browser is tested once, at the end. | default harness/graph.ts (exists: ledger check ok); owner row at J1, F4, F6; checks: jobs.one-head (gate, J1 F4 F6). | none | default:harness/graph.ts (as is) |
| `L88` | "And yes you can go ahead and fix these things." (owner-ledger 2026-12-05; 2026-12-05; instruction, kept) | A defect the harness finds is fixed without asking. | default harness/shapes/look-fix.js (exists: ledger check ok); no brief; no check; head.md: never ask whether to fix a defect. | none | default:harness/shapes/look-fix.js (as is) |
| `L89` | "why is refitting the test players' cost so much?" (owner-ledger 2026-12-05; 2026-12-05; complaint, kept) | An eval's cost and noise are measured before its output is trusted. | pending N4b (then check:gate:run.job-bill); no brief; no check; G4.wire.md: the model reader prints its bill first; trust.split-half target exists; no check. | pending | check:run.job-bill (gate on every job stage: its result carries measured cost and a split-half noise read; medium) |
| `L90` | "What's the best way to prevent excessive browser usage? We definitely need to be closing. / Just run it every hour." (owner-ledger 2026-12-05; 2026-12-05; instruction, kept) | Browsers are closed after use and one browser job runs at a time. | pending N4b (then check:gate:run.browser-hygiene); no brief; no check; head.md: close every browser and server; slots.browsers; stage.ts refuses the merge while a process is left (L83). | none | default:harness/run/stage.ts (re-bind from pending N4b) |
| `L91` | "is the agent waiting on the shell stuck or not?" (owner-ledger 2026-12-06; 2026-12-06; question, loose) | Waiting and stuck can be told apart without asking. | default harness/cmd/advance.ts (exists: ledger check ok); no brief; no check. | none | default:harness/cmd/advance.ts (as is) |
| `L92` | "start building the next two acts just so I can see how they all fit together" (owner-ledger 2026-12-06; 2026-12-06; instruction, kept) | The whole run exists rough before any act is finely tuned. | edge A4>A6; owner row at A4, A6; no check. | none | edge:A4>A6 (as is) |
| `L93` | "When did you last commit to HYPERDRAFT? / yard work should go to main because the point is I want people to ..." (owner-ledger 2026-12-06; 2026-12-06; instruction, kept) | Work goes to main and is pushed so nothing is lost. | default harness/run/push.ts (exists: ledger check ok); no brief; no check. | none | default:harness/run/push.ts (as is) |
| `L94` | "I'm already out of Actions minutes. We're not going to use those. We need to be using either self-hosted or not running ..." (owner-ledger 2026-12-06; 2026-12-06; instruction, kept) | No CI on GitHub's hosted runners; gates run locally. | pending U0 (then a default); no brief; no check; head.md never-list: hosted CI waits for the owner's yes, in every brief. | none | brief:every via head.md (re-bind from pending U0) |
| `L95` | "You might wish to message other primary agents about this as well." (owner-ledger 2026-12-06; 2026-12-06; example, loose) | No game's lesson: a machine-wide rule may be passed to other sessions. | none (a judge); no brief; no check; holder none (saved lessons). | pending | judge:none needed; mark it loose-and-out-of-scope |
| `L96` | "What's the status?" (BRIEF 5.13; 2026-12-06; question, loose) | Status can be read without asking. | default harness/cmd/advance.ts (exists: ledger check ok); no brief; no check. | none | default:harness/cmd/advance.ts (as is) |
| `L97` | "I would like visitors to be able to see yard ... play Our detective game. We're going to make more games too ..." (owner-ledger 2026-12-06; 2026-12-06; instruction, kept) | Every finished game goes on a public shelf a visitor can play. | default harness/run/pin.ts (exists: ledger check ok); no brief; no check. | none | default:harness/run/pin.ts (as is) |
| `L98` | (no quote: "Deploys and host changes are the owner's to make.") (no quote; 2026-12-06; instruction, kept) | Deploys and host changes are the owner's to make. | default harness/run/guard.ts (exists: ledger check ok); no brief; no check; head.md never-list. | none | default:harness/run/guard.ts (as is) |
| `L99` | "I would like to play the whole thing. Spin me up" (owner-ledger 2026-12-06; 2026-12-06; instruction, kept) | The owner can play the whole run as it stands at any time. | pending N4b (then a default); no brief; no check; J1.md, F6.md leave the build served; nothing serves it between stops. | pending | default:the served play copy is the head's whole run (harness run code) |
| `L100` | "when I play two cards why does my turn end? ... One energy cost and then my turn is over." (owner-ledger 2026-12-06; 2026-12-06; complaint, kept) | A pending choice never hides the hand or looks like the turn ending. | check screen.pending-choice; owner row at T7, G2, G4, J1, F1, F6; checks: screen.first-look (gate, G4 J1 F1 F6); screen.hand-veiled (gate, T7 G2 G4 J1 F1 F6); screen.pending-choice (gate, T7 G2 G4 J1 F1 F6); screen.text-contrast (gate, T7 G2 G4 J1 F1 F6); screen.text-size (gate, T7 G2 G4 J1 F1 F6). | none | check:screen.pending-choice (as is) |
| `L101` | "wiki should show a lot more pictures with the cards. It should be much more visual in general" (owner-ledger 2026-12-06; 2026-12-06; instruction, kept) | The wiki leads with pictures. | pending X5 (then check:gate:wiki.pages); no brief; no check; W1.md and F5.md: each page with its picture; the screen lens checks every picture. | pending | check:wiki.pages (gate at W1, F5: every page carries its picture) |
| `L102` | "when you're writing something you don't include the process of achieving it. You only write about the end result ... both precise ..." (owner-ledger 2026-12-06; 2026-12-06; instruction, kept) | Player-facing text says what is true now, precisely and concisely, never how it came to be. | pending D1 (then check:gate:engine.player-text-words); no brief; no check; A1.md, W1.md and F5.md list the banned words (date, ruling, owner, changed from, used to); no check greps for them. | pending | check:engine.player-text-words (gate at A1, W1, F5: those words in any pack, client or wiki string; cheap) |
| `L103` | "pages in the wiki should be linked ... hovering over should give a tooltip ... clicking on it should take me to ..." (owner-ledger 2026-12-06; 2026-12-06; instruction, kept) | Every keyword and status is a link with a tooltip to a shared glossary page. | pending X5 (then check:gate:wiki.links); no brief; no check; W1.md and F5.md say it; wiki:check 'links' checks links resolve, not that every keyword is one. | pending | check:wiki.links (gate at W1, F5: every glossary term in page text is a link; cheap) |
| `L104` | "I want to be able to see at a glance what all the cards do" (owner-ledger 2026-12-06; 2026-12-06; instruction, kept) | One page shows every card with its picture and text. | pending X5 (then check:gate:wiki.pages); no brief; no check; W1.md (a guard stage-texts.test.ts keeps) and F5.md say it. | pending | check:wiki.pages (gate at W1, F5: the all-cards page lists the whole pool) |
| `L105` | "you should just describe the primary mechanics and the way that it's different from a standard roguelike deck builder ... streak never-seen-before ..." (BRIEF 5.7; 2026-12-06; instruction, kept) | The wiki's front page teaches the main mechanics and how the game differs from the genre, in minutes. | pending Q6 (then check:advisory:players.front-page-surprises); no brief; no check; W1.md, F5.md (front-page.words, front-page.surprises, both unread by any check); A7 first-timers read only it. | pending | check:players.front-page-surprises (advisory at W1, F5 from the first-timer lens's surprise count) |
| `L106` | "do you have any idea of which cards are good and which cards are bad? Does your test harness have any code ..." (owner-ledger 2026-12-06; 2026-12-06; question, loose) | Which cards are good and which are bad is a standing output. | stop part Spoilers; no brief; no check. | none | stop:Spoilers (as is; loose) |
| `L107` | "what behaviors are going to be consistent enough across games that we can actually use keywords for them?" (owner-ledger 2026-12-06; 2026-12-06; question, loose) | Behaviours shared across games share one keyword set. | pending X5 (then a default); no brief; no check; W1.md: each keyword mapped to the genre's word; packages/wiki glossary.ts. | pending | default:packages/wiki/src/glossary.ts (re-bind; loose) |
| `L113` | "I'm about to compact. Write down what's important." (owner-ledger 2026-12-06; 2026-12-06; instruction, kept) | What matters is on disk at all times. | default harness/run/state.ts (exists: ledger check ok); no brief; no check. | none | default:harness/run/state.ts (as is) |
| `L123` | "look at, say, enemy scaling in other deck builder roguelikes / enemies gain significantly in health over each act. The enemies here ..." (BRIEF 5.10; 2026-12-06; instruction, kept) | Enemies grow by act as the reference game's do, and the game plans for bold play. | pending Z2 (then check:band:balance.enemies-grow-by-act); no brief; no check; A4.md guard (growth by act, marked draft); F1.md and F3.md name enemies.grow-by-act, read by no check. | pending | check:balance.enemies-grow-by-act (band at F1, F3: turns to kill and ordinary-fight cost by act for a built deck; cheap) |
| `L124` | "this is all built very conservatively ... there's nothing that feels like it's going to absolutely pop off and make your power ..." (BRIEF 5.10; 2026-12-06; philosophy, kept) | Each deck has something that pops off and spikes its power, with no narrow condition. | check bold.spike-proved; owner row at A3, A6, F3; checks: bold.one-route (band, A6 F3); bold.routes (band, A3 A6); bold.spike-proved (band, A3 A6). | none | check:bold.spike-proved (as is) |
| `L125` | "even the design of Mean Drunk: you put in a limit that said, 'as long as your grit is no more than ..." (BRIEF 5.10; 2026-12-06; philosophy, kept) | A game should feel a little broken: no cap or condition exists only to keep a card safe. | pending E3 (then a default); no brief; no check; A3.draft, A3.judge, A3.referee, A3.md (gate words: caps removed by default), F3.md; judge-bold lens; cap.census named in the row does not exist. | pending | check:content.cap-census (gate at A3: every cap spelling in the pack, each kept one with its reason; medium) |
| `L127` | "What happened with cutting, healing, and study? Explain the tuning." (owner-ledger 2026-12-06; 2026-12-06; question, loose) | A change that removes player power is shown with its reason unasked. | stop part Changes; no brief; no check. | none | stop:Changes (as is; loose) |
| `L128` | "Yes, 2 cards upgraded is powerful. Fence sometimes beats Study if you have a lot of cash ... Rest is something that ..." (BRIEF 5.11; 2026-12-06; instruction, kept) | Players are assumed to play well; options need not be picked equally and the best is not weakened for another's pick rate. | pending Z1 (then check:gate:balance.proposal-gate); no brief; no check; F3.md: unequal on purpose; A6.md proposal gate refuses a cut to even pick rates; no check. | pending | check:balance.proposal-gate (gate at A6, F3) |
| `L129` | "Mostly this is going to involve self-evals. The problem is that self-evals have to get to make a good game. You have ..." (BRIEF 5.11; 2026-12-06; instruction, kept) | No balance number is trusted until the harness plays the game well. | pending Q4b (then check:gate:players.go-line); owner row at A2, A5, F2; checks: players.ladder (gate, A5 F2); players.pilot (gate, A2). | none | check:players.ladder (re-bind from pending Q4b) |
| `L131` | "you should be tuning on hard ... A good player, a player who plays with optimal strategy, should be able to beat ..." (BRIEF 5.11; 2026-12-06; instruction, kept) | Tune on Hard, and optimal play, an AI's included, beats Hard. | pending Z2 (then check:band:balance.hard-beatable); no brief; no check; A6 and F3 tune on Hard (graph titles, texts); hard.beatable unread by any check. | pending | check:balance.hard-beatable (band at A6, F3) |
| `L132` | "Look at how closely, in terms of total damage numbers, the Slay the Spire on Max Ascension and on Normal are." (BRIEF 5.11; 2026-12-06; instruction, kept) | Regular is derived from Hard by one small step, never tuned by hand. | pending Z1 (then check:gate:balance.regular-generated); no brief; no check; F3.md: generated by regular.step, never by hand; A6.md: the easier setting is never tuned; regular.generated unread. | pending | check:balance.regular-generated (gate at F3: every Regular number is the Hard number stepped; cheap) |
| `L133` | "Best runs are likely to simply just go off ... they tend to have a snowball effect / (and you can decide ..." (BRIEF 5.11; 2026-12-06; guideline, loose) | The best runs snowball, and that is the genre. | pending Z2 (then a brief line); line at T3, A3, A6, F3; no check. | none | brief:T3,A3,A6,F3 (as is; loose) |
| `L134` | "what you want to avoid is a scenario where Only the luckiest runs get through or only a run where you're initially ..." (BRIEF 5.11; 2026-12-06; instruction, kept) | Luck does not gate a win, and greed after early luck is not the only winning line. | pending Z2 (then check:band:balance.greed-after-luck); no brief; no check; F3.md names luck.poor-start and luck.greed-after-luck; no check reads them. | pending | check:balance.greed-after-luck (band at F3; cheap) |
| `L136` | "take all of this instruction that I've given ... especially the corrections that I've had to make over time ... and use ..." (BRIEF 5.11; 2026-12-06; instruction, kept) | Every instruction and correction becomes a default, check or gate. | default harness/ledger/check.ts (exists: ledger check ok); no brief; no check; (every row has a holder; pending counts as one, so it does not prove a new game gets it). | none | default:harness/ledger/check.ts (as is) |
| `L137` | "by default ... 'create the theme, stop, create act one, stop, finish the game,' is good ... I want to see sort ..." (BRIEF 5.11; 2026-12-06; instruction, kept) | Three default stops, and a mode with none. | default harness/cmd/new.ts (exists: ledger check ok); no brief; no check. | none | default:harness/cmd/new.ts (as is) |
| `L138` | "If I say, 'The game feels tight and I want you to make it loose,' and then I want you to additionally ..." (BRIEF 5.11; 2026-12-06; instruction, kept) | A direction is built as the asked step and one beyond, both playable. | default harness/cmd/direction.ts (exists: ledger check ok); no brief; no check; F4.md: a direction makes two. | none | default:harness/cmd/direction.ts (as is) |
| `L139` | "There are a A lot of asks here so you can spin up workflows for all of them. I set you to ..." (BRIEF 5.12; 2026-12-06; instruction, kept) | Parallel workflows for many asks; judgment runs on the strongest model. | brief line; line at T2, T6, T3, A3; no check; cast.ts JUDGMENT puts T2, T6, T3 judges on the strongest model. | none | default:harness/brief/cast.ts (the line can go: the code holds it) |
| `L140` | "The side button to move on sometimes was clipped." (BRIEF 5.12; 2026-12-06; complaint, kept) | No control is ever clipped. | check screen.clipping; owner row at T7, G2, G4, J1, F1, F6; checks: screen.clipping (gate, T7 G2 G4 J1 F1 F6); screen.covered (advisory, T7 G2 G4 J1 F1 F6); screen.truth (gate, T7 G2 G4 J1 F1 F6). | none | check:screen.clipping (as is) |
| `P1` | "lean into the asymmetry, don't flatten it" (owner-ledger Carried in from before YARD; 2026-05-09; instruction, kept) | A compounding payoff keeps a big upside and a steep cost of its own. | pending D1 (then a brief line); line at T3, A3, A6, F3; no check; A3.draft: power with a price. | none | brief:T3,A3,A6,F3 (re-bind from pending D1) |
| `P2` | "Buff answers before nerfing threats." (owner-ledger Carried in from before YARD; 2026-05-09; instruction, kept) | Answers are buffed before threats are nerfed. | pending Z1 (then check:gate:balance.proposal-gate); no brief; no check; A6.md refuses a cut with a 'buff tried first' by its proposer; F3.md: buff an always-pick's rivals; no check. | pending | check:balance.proposal-gate (gate at A6, F3) |
| `P3` | "build the fucking deck how you like. Put all the good cards in! Mix up archetypes!" (owner-ledger Carried in from before YARD; 2026-05-30; instruction, kept) | A test build is the strongest build there is, and no weak archetype ships. | pending Z2 (then check:band:balance.archetypes-worth-building); no brief; no check; A3.draft: each archetype at its strongest, none the weak one; A6.md names archetypes.worth-building, unread. | pending | check:balance.archetypes-worth-building (band at A6, F3; cheap from discover:routes decks) |
| `P4` | (no quote: "A win-rate difference is trusted only on paired seeds with its interval.") (no quote; 2026-05-30; instruction, kept) | A win-rate difference is trusted only on paired seeds with its interval. | pending Z1 (then check:gate:balance.proposal-gate); no brief; no check; A6.md proposal gate (sim:ab, interval excludes zero); verdict stamps carry seeds (P10). | pending | check:balance.proposal-gate (gate at A6, F3) |
| `P5` | (no quote: "A change is compared with the game before the change.") (no quote; 2026-06-06; instruction, kept) | A change is compared with the game before it. | default packages/discover/src/lab.ts (exists: ledger check ok); no brief; no check. | none | default:packages/discover/src/lab.ts (as is) |
| `P6` | (no quote: "A card is done when a player fires it in play, not when its ...") (no quote; undated; instruction, kept) | A card is done when a player fires it in play. | pending D1 (then check:gate:content.fire-census); no brief; no check; A3.md: the fire census (pnpm sim:coverage), a gate word; A5.md: nothing dead to the reference; no registered check reads it. | pending | check:content.fire-census (gate at A3, A5: sim:coverage's never-fired list is empty or each entry explained; cheap, the tool exists) |
| `P7` | "Every real bug requires a regression test" (owner-ledger Carried in from before YARD; undated; instruction, kept) | Every real bug gets a regression test. | brief line; every brief; no check; head.md says the same sentence, so every brief prints it twice. | none | default:harness/head.md (drop the carried line, carry.json 'every') |
| `P8` | (no quote: "A design detail the owner asks for is marked with a dated comment and ...") (no quote; undated; instruction, kept) | A design detail the owner asks for is marked with a dated comment and kept. | pending D1 (then check:gate:content.owner-numbers); no brief; no check; head.md: an owner's detail keeps its dated comment. | pending | check:content.owner-numbers (gate at A3, A6, F3: each owner-number row's value present with its dated comment; cheap) |
| `P9` | (no quote: "A balance idea is disproved with a cheap probe before a wide rebalance.") (no quote; undated; instruction, kept) | A balance idea is disproved with a cheap probe before a wide rebalance. | pending Z1 (then check:gate:balance.proposal-gate); no brief; no check; A6.md: a guessed cause is tested first; roles.ts premise and diagnosis duties: test the assumption with a cheap probe. | none | brief:A6,F3 via roles.ts (re-bind from pending Z1) |
| `P10` | "tests pass" (quote not found; 2026-05-24; instruction, kept) | A claim of green names what ran. | default harness/run/verdict.ts (exists: ledger check ok); owner row at J1, F4, F6; checks: jobs.one-head (gate, J1 F4 F6). | none | default:harness/run/verdict.ts (as is) |
| `P11` | (no quote: "A builder never replaces source with a loader or a re-export.") (no quote; 2026-05-14; instruction, kept) | A builder never replaces source with a loader or re-export. | default harness/run/guard.ts (exists: ledger check ok); no brief; no check. | none | default:harness/run/guard.ts (as is) |
| `P12` | (no quote: "Each run works in its own worktree and commits at each milestone.") (no quote; 2026-05-14; instruction, kept) | Each run works in its own worktree and commits at each milestone. | default harness/run/stage.ts (exists: ledger check ok); no brief; no check. | none | default:harness/run/stage.ts (as is) |
| `P13` | (no quote: "A brief names the tools that already exist.") (no quote; 2026-05-14; instruction, kept) | A brief names the tools that already exist. | brief line; line at T6, G1, G3, F1; no check; G1.md, G3.md name the art tools. | none | brief:T6,G1,G3,F1 (as is) |
| `P14` | (no quote: "Images are made only on the ChatGPT plan, never through the paid API.") (no quote; 2026-05-06; instruction, kept) | Images only on the ChatGPT plan, never the paid API. | default tools/art/codex_image.py (exists: ledger check ok); no brief; no check; head.md never-list: spending outside the ChatGPT plan. | none | default:tools/art/codex_image.py (as is) |
| `P15` | (no quote: "Every long-running player or agent appends to a notes file and reads it first.") (no quote; 2026-05-07; instruction, kept) | Long-running agents append to a notes file and read it first. | default harness/brief/generate.ts (exists: ledger check ok); no brief; no check; head.md Notes. | none | default:harness/brief/generate.ts (as is) |
| `P16` | "deploy multiple agents, one for each cycle" (owner-ledger Carried in from before YARD; 2026-05-02; instruction, kept) | Work repeating one template fans out to parallel agents. | default harness/shapes/several.js (exists: ledger check ok); no brief; no check. | none | default:harness/shapes/several.js (as is) |
| `P17` | "you really want to schedule but I'm not feeling it" (owner-ledger Carried in from before YARD; 2026-05-02; instruction, kept) | A report ends with what was done and what is open, never an offer of automation. | brief line; every brief; no check. | none | brief:every (as is) |
| `P18` | (no quote: "A workflow survives an outage: dead agents are revived from their transcripts, never restarted ...") (no quote; undated; instruction, kept) | A dead agent is revived from its transcript, never restarted fresh. | default harness/brief/shapes.ts (exists: ledger check ok); no brief; no check. | none | default:harness/brief/shapes.ts (as is) |
| `B5.13-resize` | "Also it'd be nice to handle resizing much more gracefully because right now it just kind of awkwardly pops in." (BRIEF 5.13; 2026-12-06; complaint, kept) | Resizing never pops, jumps or blanks the screen. | check screen.resize-sweep; owner row at T7, G2, G4, J1, F1, F6; checks: screen.resize-sweep (gate, T7 G2 G4 J1 F1 F6). | none | check:screen.resize-sweep (as is) |
| `B5.13-record` | "Are you tracking analytics for the game, tracking to see what players do? Because that would be good to do. / It ..." (BRIEF 5.13; 2026-12-06; instruction, kept) | Every run is recorded as its options, actions and state, readable back by a tool. | check screen.recording-replays; owner row at J1, F6; checks: screen.recording-replays (gate, J1 F6). | none | check:screen.recording-replays (as is) |
| `B5.14-pieces` | "During any given run you only get to piece together kind of what you see from the parts, the cases that you ..." (BRIEF 5.14; 2026-12-06; instruction, kept) | Whatever pieces a run shows read as intended (the DM trick). | check story.pieces-read-as-intended; owner row at T2, A4, F1; checks: story.pieces-read-as-intended (gate, T2 A4 F1); T2.draft says it. | none | check:story.pieces-read-as-intended (as is) |
| `B5.14-skin` | "One I notice that you're reusing a lot of assets, which is somewhat confusing when you have the same chick that you've ..." (BRIEF 5.14; 2026-12-06; instruction, kept) | Every enemy and person has a picture of their own. | check story.one-face-one-person; owner row at G1, G3, G4, J1, F1, F6; checks: art.built (gate, G1 G3 F1); screen.wired (gate, G4 J1 F1 F6); story.one-face-one-person (gate, G1 G3 F1). | none | check:story.one-face-one-person (as is) |
| `B5.14-optional-words` | "I think that the optional things, the fact that they have no impact AND that you say they have no impact is ..." (BRIEF 5.14; 2026-12-06; complaint, kept) | No text tells the player an optional step has no effect. | check story.no-text-says-no-effect; owner row at A4, F1; checks: story.no-text-says-no-effect (gate, A4 F1); F5.md greps 'no effect'. | none | check:story.no-text-says-no-effect (as is) |
| `B5.14-rarity-boss` | "Do the cards have rarity? Something that Slay the Spire did that I liked is that every boss always drops only rare ..." (BRIEF 5.14; 2026-12-06; guideline, loose) | A boss offers only rares, and a rare's chance rises until one is seen. | pending Y1 (then a default); no brief; no check; packages/core/src/content.ts makes `rarePity` a required field of every game's economy; A4.md: a boss offers only rares. | none | default:packages/core/src/content.ts (re-bind from pending Y1; loose) |
| `B5.14-rarity` | "Again rarity kind of ties in with the swinginess because sometimes it is better to pick up a common than a rare. ..." (BRIEF 5.14; 2026-12-06; guideline, loose) | Rares are the strongest and swingiest with an identity of their own; uncommons sit between. | pending D1 (then check:advisory:content.rarity-identity); no brief; no check; A3.draft: a rare has a shape of its own, never a common's with larger numbers; G2.md rarity mark. | none | brief:A3 via A3.draft.md (re-bind from pending D1; loose) |
| `B5.14-rarity-guidelines` | "The rules are guidelines, they're not 100%. Slay the Spire has adrenaline, which is always a good card but it's not like ..." (BRIEF 5.14; 2026-12-06; guideline, loose) | Rarity rules are guidelines; a rare that is always welcome is a good rare. | pending D1 (then check:advisory:content.rarity-identity); no brief; no check; nothing says it. | pending | brief:A3 (judge lens line; loose) |
| `B5.15-patterns` | "one other minor inconsistency that I noticed came up: only some enemies have the Wiki and the mouseover showing their attack patterns" (BRIEF 5.15; 2026-12-06; complaint, kept) | Every enemy shows its pattern on hover and in the wiki, not only some. | pending D1 (then check:gate:content.affordance-census); no brief; no check; G2.md, G4.md: every enemy's hover gives its pattern; A4.md; wiki:check 'patterns' from W1. | pending | check:content.affordance-census (gate at G4, F1: every enemy has a hover-pattern frame and a wiki page; cheap from the facts record) |
| `B5.15-rl` | "a new Quern model is out and there is a new Inkling model. What's the feasibility of doing reinforcement learning on one ..." (BRIEF 5.15; 2026-12-06; question, loose) | Training a model by reinforcement learning is a study, and no game waits on it. | pending Q6 (then a default); no brief; no check; nothing says it. | pending | default:the model player is untrained with the engine's tools (harness; loose) |
| `B5.19-one-tuning` | "All right we shouldn't have two selectors for "sort of more powerful" and "even more powerful." / I like the regular and ..." (BRIEF 5.19; 2026-12-08; instruction, kept) | A game shows one tuning, Regular and Hard the only choice. | check screen.one-tuning; owner row at G2, G4, J1, F1, F6; checks: screen.one-tuning (gate, G2 G4 J1 F1 F6); F4.md says it. | none | check:screen.one-tuning (as is) |
| `B5.21-words` | ""read me this carbon. bring dot home" my guy these words are absolutely insane and you added a whole bunch of claudeslop ..." (BRIEF 5.21; 2026-12-09; complaint, kept) | Every string a player reads is one a person would say aloud, understood cold. | check words.cold-read; owner row at T7, A4, G4, J1, F1, F5, F6; checks: words.cold-read (gate, F6); words.cold-read-list (advisory, T7 A4 G4 J1 F1 F5); WORDS.md is named in T2 and T7. | none | check:words.cold-read (as is; a gate only at F6) |
| `B5.22-period-talk` | "Period talk is fine, BTW." (BRIEF 5.22; 2026-12-09; verdict, kept) | A game's own period or trade talk is kept in its people's mouths and names. | check words.cold-read; owner row at T7, A4, G4, J1, F1, F5, F6; checks: words.cold-read (gate, F6); words.cold-read-list (advisory, T7 A4 G4 J1 F1 F5); T2.draft and T2.synthesis (VOICE.md, Period and trade). | none | check:words.cold-read (as is) |
| `B5.24-boss-acts` | "The final boss just kind of sits around and does nothing." (BRIEF 5.24; 2026-12-10; complaint, kept) | A boss's or elite's turns keep asking something of the player. | check fights.boss-acts; owner row at A4, F1, F3; checks: fights.boss-acts (gate, A4 F1 F3); A4.md says it. | none | check:fights.boss-acts (as is) |
| `B5.24-first-turn` | "if you don't get defense, that's in your first turn and they're attacking the first turn. That's really rough mostly because it ..." (BRIEF 5.24; 2026-12-10; complaint, kept) | A first-turn hit is measured against opening hands with no answer. | check fights.first-turn; owner row at A4, A6, F1, F3; checks: fights.first-turn (advisory, A4 A6 F1 F3); advisory only: it never blocks. | none | check:fights.first-turn (as is) |
| `B5.24-harder-pays` | "It's cool that you have some fights that are harder than others but does that give you any reward? Because generally if ..." (BRIEF 5.24; 2026-12-10; complaint, kept) | A fight marked harder pays more than every plain fight of its act. | check fights.harder-pays; owner row at A4, F1; checks: fights.harder-pays (gate, A4 F1); A4.md says it. | none | check:fights.harder-pays (as is) |
| `B5.24-harder-shown` | "I don't know what the hard fight is." (BRIEF 5.24; 2026-12-10; complaint, kept) | Each harder way is marked with its pay drawn before it is taken. | check screen.harder-way; owner row at T7, G2, G4, J1, F1, F6; checks: screen.harder-way (gate, T7 G2 G4 J1 F1 F6); A4.md says it. | none | check:screen.harder-way (as is) |
| `B5.24-routes` | "Keep in mind that you want some scaling. You want the player to feel like they're breaking the game a little bit ..." (BRIEF 5.24; 2026-12-10; philosophy, kept) | No card scales by itself with nothing arranged; a player breaks the game more than one way. | check bold.routes; owner row at T4, A3, A6, F3; checks: bold.one-route (band, A6 F3); bold.routes (band, A3 A6); bold.spike-proved (band, A3 A6); mechanic.scales (gate, T4); T3.draft, T3.judge, A3.draft say it; T3, where routes are drafted, names no row of it. | none | check:mechanic.scales (as is) |
| `LN20` | "the point of this is both because I like the concept but mostly it's to test the harness. I want you to ..." (BRIEF 5.27; 2026-12-10; instruction, kept) | Every iteration on an earlier game reaches each new game through the harness, said once. | pending harness (then check:advisory:content.iterations-carried-census); no brief; no check; nothing: no check, no line; ledger check counts a pending row as held. | pending | check:content.iterations-carried-census (advisory at T0 and F8: lists game-scoped and pending rows with no every-game holder; cheap, this audit's script) |
| `LN22` | "Remember the golden rule for branching paths is that you can see roughly what's ahead. You can see normal encounter, elite encounter, ..." (BRIEF 5.27; 2026-12-10; philosophy, kept) | On a branching map the player sees the paths and every stop's kind ahead, so a route can be planned. | pending harness (then check:band:design.map-shows-ahead); no brief; no check; screen.harder-way holds the harder-way half only; T2.draft says the run between fights is 'not another game's map or board', which leans away from a branching map. | pending | check:design.map-shows-ahead (a gate, not a band, at G2, G4: the run page's facts show every reachable stop's kind and the edges ahead; medium) and brief:T2,T3 |

## The reverse map: kept every-game rows that reach no brief and no check (69)

The table's column 3 is the reverse map for all 126 rows: the stages whose briefs name each row and the checks bound to
it. These 69 kept rows have neither.

- **Held in code, 25 defaults** (each path exists: `ledger check` ok): L3, L4, L10, L12, L37, L38, L39, L48, L83, L86,
  L88, L93, L97, L98, L113, L136, L137, L138, P5, P11, P12, P14, P15, P16, P18.
- **Held on a stop page, 3**: L40 (Questions), L81 (Changes), L82 (Read as).
- **Pending holder, but held by `head.md` or `roles.ts` in every brief, 3**: L90, L94, P9. Their holders can be bound
  again with no new code.
- **Pending, told only in a stage text's prose, 35**: L31 (in part: A5 and F2), L34, L35, L46 (in part: the panel's
  draft-codex), L49, L51, L52, L53, L54, L64, L65, L66, L67, L68, L69, L71, L89 (in part: G4.wire), L99 (in part: J1
  and F6), L101, L102, L103, L104, L105, L123, L125, L128, L131, L132, L134, P2, P3, P4, P6, P8 (`head.md`),
  B5.15-patterns.
- **Pending, told nowhere, 3**: L7; LN20; LN22 (`T2.draft.md` argues against it).

Rows a brief names twice. Every agent brief prints P7's sentence twice: once from `head.md` ("Defects") and once as
P7's carried line (`carry.json` "every"). T1's briefs print L80 twice: as an owner row (`research.tags`) and as a
carried line. L139's line repeats what `cast.ts` already does in code (JUDGMENT). Dropping these three lines gives back
one line in every brief, and two in T1's and in the judgment stages'.

## Checks that carry a first-game lesson to every game

These registered checks run for every game at their stages, but the rows they hold are scoped to one game, or they
hold no row. `generate.ts` prints a row only when it is in scope (`inScope`). So a new game is gated on these lessons
while its briefs never name the row. Readers of the first game's rows should not count these as `scoped`: a gate holds
them for every game, and only the row's scope (or a missing every-game twin) is stale.

| Check (class, stages) | Rows it holds | Lesson it holds for every game |
|---|---|---|
| `story.spine-must` (gate, T2 A4 F1) | B5.14-boss-reason [four-dollars] | Each act makes plain why its boss must fall. |
| `story.pieces-read-as-intended` (gate) | L111 [four-dollars], beside every-game B5.14-pieces | Every encounter has opening text, and a passage joins each to the next. |
| `story.dates-agree` (gate, T2 A4 F1) | none | The story's dates agree. |
| `story.cast-wants`, `story.hook-object`, `story.seams`, `story.optional-step-pays`, `story.collectible`, `story.turn-teased`, `story.villain-graph` (advisory) | B5.14-outline, -hook, -seams, -optional-pays [four-dollars]; -ritual, -tease, -villain [four-dollars, loose] | Cast with wants, a hook tied to an object, seam cutscenes, optional steps that pay, a collectible built from the run, a teased turn, one villain behind the bosses. |
| `story.boss-reason-felt`, `story.refrains`, `story.turn-on-spine` (advisory) | none | The boss's reason is felt, refrains recur, and the turn sits on the spine. |
| `screen.intro-read` (gate, reader, G4 J1 F1 F6) | L109 [four-dollars] | A run opens with an introduction: who the player is and why they are here. |
| `screen.words-at-rest-fight` (gate) | L108 [four-dollars], beside every-game L74 | The word budget of a fight screen. |
| `screen.words-at-rest`, `screen.staging` (advisory) | L60, L78 [four-dollars] | Few words at rest; people stand where the action puts them. |
| `art.hue-spread`, `art.vibrancy-and-busyness`, `art.outline`, `art.screens` (bands) | L57, L58 [four-dollars] | Art matches real examples of its named style, with no single hue carrying both light and dark. |
| `art.coverage` (gate, G3 J1 F1) | L110 [four-dollars] | Between fights the player is in a place, drawn. |
| `art.weather` (advisory) | L59 [four-dollars] | Weather belongs to the scenes that have it. |
| `art.consistency` (gate), `art.likeness` (advisory) | none | One look across the batch; likeness held. |
| `audio.report` (gate, G5 J1) | L47 [four-dollars] | Sound is synthesized and music is CC0. |
| `mechanic.contract` (gate, T4) | L62 [four-dollars], beside every-game L9 | The risk module writes none of the defining module's state. |
| `bold.routes`, `bold.one-route` (bands) | L122 [four-dollars], beside every-game L124 and B5.24-routes | Scaling comes from several systems that combine. |
| `players.c0` (advisory) | B5.13-beat [four-dollars, loose] | The harness can read back what a person did. |
| `research.entries`, `research.names` (gates, F6), with their `-list` advisories | LN12-licence, LN12-send-up [beast], and each game's own rows (`gameRows`) | A game names only licensed entries, and no real person's names. |

By hand. 21 stage texts end with a list of traps ("Traps the first game met here" and the like: A1 to A7, G1 to G5,
W1, J1, F1 to F7). These carry earlier games' lessons into every new game's briefs with no row id: 1 to 5 lines each, 47
lines in all. They are the `by-hand` channel the join step should count. They live in texts already at their 500-word
page, so each new lesson told there costs an old one.

## Per stage: the first round's briefs, checks and rows (T0 to F8)

Every agent stage also carries P7 and P17 (`carry.json` "every"). The lists below leave them out. "Owner row" lines are
held by a check or an edge of that stage, and the rest are carried lines, each with the sentence its brief prints.
Every brief also prints `head.md`'s "Rules every stage keeps": late notes, notes, paths, the never-list (hosted CI,
deploys, spending outside the ChatGPT plan), loop, workers, seeds, numbers in `targets.ts`, defects with a regression
test and the owner's dated comment, asks, browsers, public, writing. Each seat's lens is its judge or reader, as
`cast.ts` names it. `@fable` marks a seat on the strongest model. A check marked (reader) is a model reader.

### T0 intake

- Briefs: 0 (the session's own stage: no seat, no brief). Stage texts: none.
- Seats: (session).
- Gates: none. Bands: none. Advisory: none. No check registered: the session judges the gate words by hand. Gate words (graph.ts), held by no gate: "selftest at data level; the scaffold's pack passes pnpm game; the disk plan fits; a test picture is an LFS pointer; the theme read against every-game rows".
- Rows named besides P7 and P17 (0): none.

### T1 research

- Briefs: 5, 108-119 lines. Stage texts: T1.architect.md 388/500; T1.unit.md 222/500; T1.integrator.md 146/500; T1.verifier.md 92/500; T1.fixer.md 58/500.
- Seats: architect, unit, integrator, verifier, fixer.
- Gates: `research.tags`. Bands: none. Advisory: none.
- Rows named besides P7 and P17 (6):
  - `L1` (instruction, kept; held by the edge `T0` to `T1`): A run opens by writing the asks down and settling the workflow before anything is built.
  - `L32` (instruction, kept; held by the edge `T1` to `T2`): Research comes before design.
  - `L80` (instruction, kept; read by this stage's checks): A reference game is read for why its makers chose as they did, and a figure quoted from memory is a direction.
  - `L5` (instruction, kept): Read the reference game first and other deckbuilders too; one card pool is enough.
  - `L55` (instruction, kept): When a fetch fails, research agents try the site's own API and then the browser.
  - `L80` (instruction, kept): A reference game is read for its reasons; a brief cites the reason and not the number.

### T2 story, cast and world

- Briefs: 10, 109-123 lines. Stage texts: T2.draft.md 415/500; T2.judge.md 153/500; T2.synthesis.md 351/500; T2.referee.md 113/500.
- Seats: draft-1, draft-2, draft-3, draft-4, draft-codex, judge-rows@fable, judge-buildable@fable, judge-bold@fable, synthesis@fable, referee@fable.
- Gates: `parity.screen-list`, `story.dates-agree`, `story.pieces-read-as-intended`, `story.spine-must`. Bands: none. Advisory: `research.entries-list`, `research.names-list`, `story.boss-reason-felt`, `story.cast-wants`, `story.collectible`, `story.hook-object`, `story.optional-step-pays`, `story.refrains`, `story.seams`, `story.turn-on-spine`, `story.turn-teased`, `story.villain-graph`.
- Rows named besides P7 and P17 (8):
  - `L5` (instruction, kept; read by this stage's checks): Slay the Spire is the main reference, other deckbuilders are read too, and one card pool is enough.
  - `L13-story` (instruction, kept; held by the edge `T2` to `T3`): The story's outline exists before the mechanic is designed.
  - `L32` (instruction, kept; held by the edge `T1` to `T2`): Research comes before design.
  - `L80` (instruction, kept; read by this stage's checks): A reference game is read for why its makers chose as they did, and a figure quoted from memory is a direction.
  - `B5.14-pieces` (instruction, kept; held by the check `story.pieces-read-as-intended`): A story is written so that whatever pieces a run shows read as intended.
  - `L14` (instruction, kept): A premise in three sentences, one spine an act, and links between some encounters.
  - `L15` (instruction, kept): A fixed authored spine an act, with a pool of one-off variants around it; Act 1 has the largest pool.
  - `L139` (instruction, kept): Several asks run as parallel workflows; the coordinating session and judgment stages run on the strongest model.

### T6 style

- Briefs: 8, 108-124 lines. Stage texts: T6.draft.md 496/500 (at the limit); T6.judge.md 89/500; T6.synthesis.md 320/500; T6.referee.md 96/500.
- Seats: draft-1, draft-2, draft-codex, judge-rows@fable, judge-buildable@fable, judge-bold@fable, synthesis@fable, referee@fable, (job).
- Gates: none. Bands: `art.hue-spread`, `art.vibrancy-and-busyness`. Advisory: none. Gate words (graph.ts), held by no gate: "the art checks of 7.3, floors included; the treatments differ in dominant hue".
- Rows named besides P7 and P17 (3):
  - `L13-style` (instruction, kept; held by the edge `T6` to `T3`): The picked art style exists before the mechanic is designed.
  - `L139` (instruction, kept): Several asks run as parallel workflows; the coordinating session and judgment stages run on the strongest model.
  - `P13` (instruction, kept): Art briefs name the existing tools in yard/tools/art and forbid new pipelines.

### T3 mechanic

- Briefs: 10, 109-119 lines. Stage texts: T3.draft.md 275/500; T3.judge.md 127/500; T3.synthesis.md 137/500; T3.referee.md 66/500.
- Seats: draft-1, draft-2, draft-3, draft-4, draft-codex, judge-rows@fable, judge-buildable@fable, judge-bold@fable, synthesis@fable, referee@fable.
- Gates: none. Bands: none. Advisory: none. No check registered: the session judges the gate words by hand. Gate words (graph.ts), held by no gate: "the module's contract fits (6.1; docs/yard/harness/X4-contract.md); three or more growth systems (L9); the risk module writes none of the defining module's state (L62). The session reads the mechanic document against the contract here; mechanic.contract reads the plan and the modules at T4, which writes them".
- Rows named besides P7 and P17 (8):
  - `L13-story` (instruction, kept; held by the edge `T2` to `T3`): The story's outline exists before the mechanic is designed.
  - `L13-style` (instruction, kept; held by the edge `T6` to `T3`): The picked art style exists before the mechanic is designed.
  - `L17` (instruction, kept; held by the edge `T3` to `T4`): Each game has one defining mechanic, made straight after the theme and before any content that depends on it.
  - `L5` (instruction, kept): Read the reference game first and other deckbuilders too; one card pool is enough.
  - `L80` (instruction, kept): A reference game is read for its reasons; a brief cites the reason and not the number.
  - `L133` (guideline, loose): Snowballing is the genre and stays.
  - `L139` (instruction, kept): Several asks run as parallel workflows; the coordinating session and judgment stages run on the strongest model.
  - `P1` (instruction, kept): A compounding payoff keeps a large upside and a steep cost of its own; it is not averaged down.

### T4 mechanic in text

- Briefs: 5, 111-112 lines. Stage texts: T4.md 305/500.
- Seats: architect, unit, integrator, verifier, fixer.
- Gates: `mechanic.contract`, `mechanic.scales`. Bands: none. Advisory: `research.entries-list`, `research.names-list`.
- Rows named besides P7 and P17 (4):
  - `L9` (instruction, kept; read by this stage's checks): A game gives several complementary ways to grow in power, such as the deck, card upgrades and relics.
  - `L17` (instruction, kept; held by the edge `T3` to `T4`): Each game has one defining mechanic, made straight after the theme and before any content that depends on it.
  - `B5.24-routes` (philosophy, kept; read by this stage's checks): A player breaks the game in more than one way, and each way is arranged: a scaler that reaches its height with any cards beside it is a fault, and its fix is a count the player arranges, never a cap.
  - `L2` (instruction, kept): Write for the codebase as it should be: nothing in the old engine binds, and a core change is allowed when a stage shows the need.

### T5 probes

- Briefs: 8, 110-112 lines. Stage texts: T5.md 445/500.
- Seats: (job), player-model-a, player-model-b, player-model-c, player-model-d, player-first-timer-a, player-first-timer-b, triage, fixer.
- Gates: none. Bands: none. Advisory: none. No check registered: the session judges the gate words by hand. Gate words (graph.ts), held by no gate: "each fork has a named measure and direction; at most two forks stay open".
- Rows named besides P7 and P17 (1):
  - `L11` (instruction, kept; held by the edge `T5` to `A1`): Contested design choices are thought through, with competing drafts, before the build starts.

### T7 the slice

- Briefs: 9, 126-128 lines. Stage texts: T7.md 499/500 (at the limit).
- Seats: architect, unit, integrator, verifier, fixer, looker-rules, looker-screen, looker-first-timer, fixer.
- Gates: `screen.clipping`, `screen.glyphs`, `screen.hand-veiled`, `screen.harder-way`, `screen.pending-choice`, `screen.resize-sweep`, `screen.text-contrast`, `screen.text-size`, `screen.truth`, `screen.words-at-rest-fight`. Bands: `art.screens`. Advisory: `research.entries-list`, `research.names-list`, `screen.covered`, `screen.words-at-rest`, `words.cold-read-list` (reader).
- Rows named besides P7 and P17 (7):
  - `L74` (instruction, kept; held by the check `screen.glyphs`): Combat is read by eye: an intent is a symbol and a number, a status is a chip under its owner, and sentences sit behind a hover.
  - `L100` (complaint, kept; held by the check `screen.pending-choice`): A pending choice never hides the hand and never looks like the end of the turn.
  - `L140` (complaint, kept; held by the check `screen.clipping`): No control is ever clipped.
  - `B5.13-resize` (complaint, kept; held by the check `screen.resize-sweep`): Resizing the window never pops, jumps or blanks the screen.
  - `B5.21-words` (complaint, kept; read by this stage's checks): Every string a player reads is one a person would say aloud in that moment and someone who has seen only the game understands, judged cold by readers who have not seen the game's documents.
  - `B5.22-period-talk` (verdict, kept; read by this stage's checks): A game's own way of talking, its period or its trade, is kept in what its people say and in the names of its people, enemies, cards and places.
  - `B5.24-harder-shown` (complaint, kept; held by the check `screen.harder-way`): Where the player chooses among ways on, each harder way is marked and its pay is drawn on the choice before it is taken; a page that offers one way is a page with one choice.

### T8 page

- Briefs: 0 (the session's own stage: no seat, no brief). Stage texts: none.
- Seats: (page).
- Gates: none. Bands: none. Advisory: `players.c0`. Gate words (graph.ts), held by no gate: "the page's links resolve and the play copy serves".
- Rows named besides P7 and P17 (0): none.

### A1 rules and engine

- Briefs: 5, 126-127 lines. Stage texts: A1.md 496/500 (at the limit).
- Seats: architect, unit, integrator, verifier, fixer.
- Gates: none. Bands: none. Advisory: `research.entries-list`, `research.names-list`. Gate words (graph.ts), held by no gate: "the engine and text groups (6.4)".
- Rows named besides P7 and P17 (2):
  - `L11` (instruction, kept; held by the edge `T5` to `A1`): Contested design choices are thought through, with competing drafts, before the build starts.
  - `L2` (instruction, kept): Write for the codebase as it should be: nothing in the old engine binds, and a core change is allowed when a stage shows the need.

### A2 the pilot learns it

- Briefs: 1, 121-121 lines. Stage texts: A2.md 498/500 (at the limit).
- Seats: (job), solo.
- Gates: `players.pilot`. Bands: none. Advisory: none.
- Rows named besides P7 and P17 (2):
  - `L129` (instruction, kept; read by this stage's checks): No balance number is trusted until the harness itself plays the game well.
  - `L2` (instruction, kept): Write for the codebase as it should be: nothing in the old engine binds, and a core change is allowed when a stage shows the need.

### A3 the pool

- Briefs: 13, 117-139 lines. Stage texts: A3.draft.md 498/500 (at the limit); A3.judge.md 212/500; A3.synthesis.md 247/500; A3.referee.md 155/500; A3.contract.md 184/500; A3.md 500/500 (at the limit).
- Seats: draft-1, draft-2, draft-codex, judge-sameness, judge-bold, judge-buildable, judge-true-text, synthesis, referee, contract, author, integrator, fixer.
- Gates: none. Bands: `bold.routes`, `bold.spike-proved`. Advisory: `research.entries-list`, `research.names-list`. Gate words (graph.ts), held by no gate: "checkGame returns no gating fault; the fire census; caps removed by default (5.5)".
- Rows named besides P7 and P17 (6):
  - `L124` (philosophy, kept; held by the check `bold.spike-proved`): Each deck has something that pops off and makes its power spike, with no narrow condition.
  - `B5.24-routes` (philosophy, kept; held by the check `bold.routes`): A player breaks the game in more than one way, and each way is arranged: a scaler that reaches its height with any cards beside it is a fault, and its fix is a count the player arranges, never a cap.
  - `L2` (instruction, kept): Write for the codebase as it should be: nothing in the old engine binds, and a core change is allowed when a stage shows the need.
  - `L133` (guideline, loose): Snowballing is the genre and stays.
  - `L139` (instruction, kept): Several asks run as parallel workflows; the coordinating session and judgment stages run on the strongest model.
  - `P1` (instruction, kept): A compounding payoff keeps a large upside and a steep cost of its own; it is not averaged down.

### A4 the acts, rough

- Briefs: 5, 133-134 lines. Stage texts: A4.md 499/500 (at the limit).
- Seats: author-act-one, author-act-two, author-act-three, integrator, fixer.
- Gates: `fights.boss-acts`, `fights.harder-pays`, `story.dates-agree`, `story.no-text-says-no-effect`, `story.pieces-read-as-intended`, `story.spine-must`. Bands: none. Advisory: `fights.first-turn`, `research.entries-list`, `research.names-list`, `story.boss-reason-felt`, `story.cast-wants`, `story.collectible`, `story.hook-object`, `story.optional-step-pays`, `story.refrains`, `story.seams`, `story.turn-on-spine`, `story.turn-teased`, `story.villain-graph`, `words.cold-read-list` (reader).
- Rows named besides P7 and P17 (12):
  - `L36` (instruction, kept; held by the edge `A4` to `G3`): Once the mechanics are pinned, art and balance run side by side.
  - `L92` (instruction, kept; held by the edge `A4` to `A6`): The whole run exists in rough form before any act is finely tuned.
  - `B5.14-pieces` (instruction, kept; held by the check `story.pieces-read-as-intended`): A story is written so that whatever pieces a run shows read as intended.
  - `B5.14-optional-words` (complaint, kept; held by the check `story.no-text-says-no-effect`): No text tells the player that an optional step has no effect.
  - `B5.21-words` (complaint, kept; read by this stage's checks): Every string a player reads is one a person would say aloud in that moment and someone who has seen only the game understands, judged cold by readers who have not seen the game's documents.
  - `B5.22-period-talk` (verdict, kept; read by this stage's checks): A game's own way of talking, its period or its trade, is kept in what its people say and in the names of its people, enemies, cards and places.
  - `B5.24-boss-acts` (complaint, kept; held by the check `fights.boss-acts`): A boss's or an elite's turns ask something of the player: health, an answer, someone who comes in, a change on the board; a fight is not one puzzle solved once.
  - `B5.24-first-turn` (complaint, kept; held by the check `fights.first-turn`): A fight whose foes hit on the first turn is measured against the opening hands that hold no answer: how often a hand loses health before the player has made a choice that mattered.
  - `B5.24-harder-pays` (complaint, kept; held by the check `fights.harder-pays`): A fight the game marks harder pays more than every plain fight of its act, in what a player sees.
  - `L2` (instruction, kept): Write for the codebase as it should be: nothing in the old engine binds, and a core change is allowed when a stage shows the need.
  - `L14` (instruction, kept): A premise in three sentences, one spine an act, and links between some encounters.
  - `L15` (instruction, kept): A fixed authored spine an act, with a pool of one-off variants around it; Act 1 has the largest pool.

### A5 get good

- Briefs: 1, 125-125 lines. Stage texts: A5.md 500/500 (at the limit).
- Seats: (job), solo.
- Gates: `players.ladder`. Bands: none. Advisory: `players.c0`.
- Rows named besides P7 and P17 (2):
  - `L129` (instruction, kept; read by this stage's checks): No balance number is trusted until the harness itself plays the game well.
  - `L33` (example, loose): A player's strategy has a run layer, a turn layer and notes on each enemy.

### A6 tune Act 1 on Hard

- Briefs: 5, 139-141 lines. Stage texts: A6.md 500/500 (at the limit).
- Seats: diagnosis-a, diagnosis-b, refuter, builder, mid-check.
- Gates: none. Bands: `bold.one-route`, `bold.routes`, `bold.spike-proved`. Advisory: `fights.first-turn`. Gate words (graph.ts), held by no gate: "the Act 1 bands of 5.2".
- Rows named besides P7 and P17 (7):
  - `L92` (instruction, kept; held by the edge `A4` to `A6`): The whole run exists in rough form before any act is finely tuned.
  - `L124` (philosophy, kept; held by the check `bold.spike-proved`): Each deck has something that pops off and makes its power spike, with no narrow condition.
  - `B5.24-first-turn` (complaint, kept; held by the check `fights.first-turn`): A fight whose foes hit on the first turn is measured against the opening hands that hold no answer: how often a hand loses health before the player has made a choice that mattered.
  - `B5.24-routes` (philosophy, kept; held by the check `bold.routes`): A player breaks the game in more than one way, and each way is arranged: a scaler that reaches its height with any cards beside it is a fault, and its fix is a count the player arranges, never a cap.
  - `L80` (instruction, kept): A reference game is read for its reasons; a brief cites the reason and not the number.
  - `L133` (guideline, loose): Snowballing is the genre and stays.
  - `P1` (instruction, kept): A compounding payoff keeps a large upside and a steep cost of its own; it is not averaged down.

### A7 players at the game

- Briefs: 7, 122-124 lines. Stage texts: A7.md 500/500 (at the limit).
- Seats: player-challenger, player-breaker-a, player-breaker-b, player-first-timer-a, player-first-timer-b, triage, fixer.
- Gates: none. Bands: none. Advisory: none. No check registered: the session judges the gate words by hand. Gate words (graph.ts), held by no gate: "every defect has a test; the blind paired test (5.6); the challenger (4.5)".
- Rows named besides P7 and P17 (0): none.

### G1 cast and pilot

- Briefs: 8, 129-133 lines. Stage texts: G1.md 500/500 (at the limit).
- Seats: pilot, batch, looker-faces, looker-packet, looker-staging, looker-size, looker-own, finals.
- Gates: `art.built`, `art.consistency`, `story.one-face-one-person`. Bands: `art.hue-spread`, `art.outline`, `art.screens`, `art.vibrancy-and-busyness`. Advisory: `art.likeness`.
- Rows named besides P7 and P17 (2):
  - `B5.14-skin` (instruction, kept; held by the check `story.one-face-one-person`): Every enemy and person has a picture of their own.
  - `P13` (instruction, kept): Art briefs name the existing tools in yard/tools/art and forbid new pipelines.

### G2 screens on fixtures

- Briefs: 9, 133-135 lines. Stage texts: G2.md 500/500 (at the limit).
- Seats: architect, unit, integrator, verifier, fixer, looker-rules, looker-screen, looker-first-timer, fixer.
- Gates: `parity.screen-list`, `screen.clipping`, `screen.glyphs`, `screen.hand-veiled`, `screen.harder-way`, `screen.one-tuning`, `screen.pending-choice`, `screen.resize-sweep`, `screen.text-contrast`, `screen.text-size`, `screen.truth`, `screen.words-at-rest-fight`. Bands: none. Advisory: `screen.covered`, `screen.words-at-rest`.
- Rows named besides P7 and P17 (8):
  - `L5` (instruction, kept; read by this stage's checks): Slay the Spire is the main reference, other deckbuilders are read too, and one card pool is enough.
  - `L74` (instruction, kept; held by the check `screen.glyphs`): Combat is read by eye: an intent is a symbol and a number, a status is a chip under its owner, and sentences sit behind a hover.
  - `L80` (instruction, kept; read by this stage's checks): A reference game is read for why its makers chose as they did, and a figure quoted from memory is a direction.
  - `L100` (complaint, kept; held by the check `screen.pending-choice`): A pending choice never hides the hand and never looks like the end of the turn.
  - `L140` (complaint, kept; held by the check `screen.clipping`): No control is ever clipped.
  - `B5.13-resize` (complaint, kept; held by the check `screen.resize-sweep`): Resizing the window never pops, jumps or blanks the screen.
  - `B5.19-one-tuning` (instruction, kept; held by the check `screen.one-tuning`): A game shows one tuning, with Regular and Hard the only choice; its variants are for the harness's own tests.
  - `B5.24-harder-shown` (complaint, kept; held by the check `screen.harder-way`): Where the player chooses among ways on, each harder way is marked and its pay is drawn on the choice before it is taken; a page that offers one way is a page with one choice.

### G3 art batch

- Briefs: 8, 137-141 lines. Stage texts: G3.md 498/500 (at the limit).
- Seats: pilot, batch, looker-faces, looker-packet, looker-staging, looker-size, looker-own, finals.
- Gates: `art.built`, `art.consistency`, `art.coverage`, `story.one-face-one-person`. Bands: `art.hue-spread`, `art.outline`, `art.screens`, `art.vibrancy-and-busyness`. Advisory: `art.likeness`, `art.weather`.
- Rows named besides P7 and P17 (3):
  - `L36` (instruction, kept; held by the edge `A4` to `G3`): Once the mechanics are pinned, art and balance run side by side.
  - `B5.14-skin` (instruction, kept; held by the check `story.one-face-one-person`): Every enemy and person has a picture of their own.
  - `P13` (instruction, kept): Art briefs name the existing tools in yard/tools/art and forbid new pipelines.

### G4 screens on content

- Briefs: 5, 126-142 lines. Stage texts: G4.wire.md 500/500 (at the limit); G4.md 498/500 (at the limit).
- Seats: wire, looker-rules, looker-screen, looker-first-timer, fixer.
- Gates: `screen.clipping`, `screen.first-look` (reader), `screen.glyphs`, `screen.hand-veiled`, `screen.harder-way`, `screen.intro-read` (reader), `screen.one-tuning`, `screen.pending-choice`, `screen.resize-sweep`, `screen.text-contrast`, `screen.text-size`, `screen.truth`, `screen.wired`, `screen.words-at-rest-fight`. Bands: none. Advisory: `research.entries-list`, `research.names-list`, `screen.covered`, `screen.staging` (reader), `screen.words-at-rest`, `words.cold-read-list` (reader).
- Rows named besides P7 and P17 (9):
  - `L74` (instruction, kept; held by the check `screen.glyphs`): Combat is read by eye: an intent is a symbol and a number, a status is a chip under its owner, and sentences sit behind a hover.
  - `L100` (complaint, kept; held by the check `screen.pending-choice`): A pending choice never hides the hand and never looks like the end of the turn.
  - `L140` (complaint, kept; held by the check `screen.clipping`): No control is ever clipped.
  - `B5.13-resize` (complaint, kept; held by the check `screen.resize-sweep`): Resizing the window never pops, jumps or blanks the screen.
  - `B5.14-skin` (instruction, kept; read by this stage's checks): Every enemy and person has a picture of their own.
  - `B5.19-one-tuning` (instruction, kept; held by the check `screen.one-tuning`): A game shows one tuning, with Regular and Hard the only choice; its variants are for the harness's own tests.
  - `B5.21-words` (complaint, kept; read by this stage's checks): Every string a player reads is one a person would say aloud in that moment and someone who has seen only the game understands, judged cold by readers who have not seen the game's documents.
  - `B5.22-period-talk` (verdict, kept; read by this stage's checks): A game's own way of talking, its period or its trade, is kept in what its people say and in the names of its people, enemies, cards and places.
  - `B5.24-harder-shown` (complaint, kept; held by the check `screen.harder-way`): Where the player chooses among ways on, each harder way is marked and its pay is drawn on the choice before it is taken; a page that offers one way is a page with one choice.

### G5 audio

- Briefs: 1, 119-119 lines. Stage texts: G5.md 499/500 (at the limit).
- Seats: solo.
- Gates: `audio.report`. Bands: none. Advisory: none.
- Rows named besides P7 and P17 (0): none.

### W1 wiki, manual

- Briefs: 5, 130-133 lines. Stage texts: W1.md 500/500 (at the limit).
- Seats: solo, looker-rules, looker-screen, looker-first-timer, fixer.
- Gates: none. Bands: none. Advisory: `research.entries-list`, `research.names-list`. Gate words (graph.ts), held by no gate: "the wiki checks of 6.7".
- Rows named besides P7 and P17 (0): none.

### J1 join

- Briefs: 4, 146-146 lines. Stage texts: J1.md 498/500 (at the limit).
- Seats: (job), looker-rules, looker-screen, looker-first-timer, fixer.
- Gates: `art.coverage`, `audio.report`, `jobs.one-head`, `screen.clipping`, `screen.first-look` (reader), `screen.glyphs`, `screen.hand-veiled`, `screen.harder-way`, `screen.intro-read` (reader), `screen.one-tuning`, `screen.pending-choice`, `screen.recording-replays`, `screen.resize-sweep`, `screen.text-contrast`, `screen.text-size`, `screen.truth`, `screen.wired`, `screen.words-at-rest-fight`. Bands: none. Advisory: `screen.covered`, `screen.staging` (reader), `screen.words-at-rest`, `words.cold-read-list` (reader).
- Rows named besides P7 and P17 (12):
  - `L74` (instruction, kept; held by the check `screen.glyphs`): Combat is read by eye: an intent is a symbol and a number, a status is a chip under its owner, and sentences sit behind a hover.
  - `L87` (instruction, kept; read by this stage's checks): The whole game in a real browser is tested once, at the end.
  - `L100` (complaint, kept; held by the check `screen.pending-choice`): A pending choice never hides the hand and never looks like the end of the turn.
  - `L140` (complaint, kept; held by the check `screen.clipping`): No control is ever clipped.
  - `P10` (instruction, kept; read by this stage's checks): A claim of green names what ran.
  - `B5.13-resize` (complaint, kept; held by the check `screen.resize-sweep`): Resizing the window never pops, jumps or blanks the screen.
  - `B5.13-record` (instruction, kept; held by the check `screen.recording-replays`): Every run is recorded as its options, its actions and its state, in a form a tool can read back.
  - `B5.14-skin` (instruction, kept; read by this stage's checks): Every enemy and person has a picture of their own.
  - `B5.19-one-tuning` (instruction, kept; held by the check `screen.one-tuning`): A game shows one tuning, with Regular and Hard the only choice; its variants are for the harness's own tests.
  - `B5.21-words` (complaint, kept; read by this stage's checks): Every string a player reads is one a person would say aloud in that moment and someone who has seen only the game understands, judged cold by readers who have not seen the game's documents.
  - `B5.22-period-talk` (verdict, kept; read by this stage's checks): A game's own way of talking, its period or its trade, is kept in what its people say and in the names of its people, enemies, cards and places.
  - `B5.24-harder-shown` (complaint, kept; held by the check `screen.harder-way`): Where the player chooses among ways on, each harder way is marked and its pay is drawn on the choice before it is taken; a page that offers one way is a page with one choice.

### J2 page

- Briefs: 0 (the session's own stage: no seat, no brief). Stage texts: none.
- Seats: (page).
- Gates: none. Bands: none. Advisory: `players.c0`. Gate words (graph.ts), held by no gate: "the page's links resolve and the play copy serves".
- Rows named besides P7 and P17 (0): none.

### F1 Acts 2 and 3 to full

- Briefs: 17, 149-153 lines. Stage texts: F1.md 499/500 (at the limit).
- Seats: author-act-two, author-act-three, integrator, fixer, pilot, batch, looker-faces, looker-packet, looker-staging, looker-size, looker-own, finals, wire, looker-rules, looker-screen, looker-first-timer, fixer.
- Gates: `art.built`, `art.consistency`, `art.coverage`, `fights.boss-acts`, `fights.harder-pays`, `screen.clipping`, `screen.first-look` (reader), `screen.glyphs`, `screen.hand-veiled`, `screen.harder-way`, `screen.intro-read` (reader), `screen.one-tuning`, `screen.pending-choice`, `screen.resize-sweep`, `screen.text-contrast`, `screen.text-size`, `screen.truth`, `screen.wired`, `screen.words-at-rest-fight`, `story.dates-agree`, `story.no-text-says-no-effect`, `story.one-face-one-person`, `story.pieces-read-as-intended`, `story.spine-must`. Bands: `art.hue-spread`, `art.outline`, `art.screens`, `art.vibrancy-and-busyness`. Advisory: `art.likeness`, `art.weather`, `fights.first-turn`, `research.entries-list`, `research.names-list`, `screen.covered`, `screen.staging` (reader), `screen.words-at-rest`, `story.boss-reason-felt`, `story.cast-wants`, `story.collectible`, `story.hook-object`, `story.optional-step-pays`, `story.refrains`, `story.seams`, `story.turn-on-spine`, `story.turn-teased`, `story.villain-graph`, `words.cold-read-list` (reader).
- Rows named besides P7 and P17 (18):
  - `L74` (instruction, kept; held by the check `screen.glyphs`): Combat is read by eye: an intent is a symbol and a number, a status is a chip under its owner, and sentences sit behind a hover.
  - `L100` (complaint, kept; held by the check `screen.pending-choice`): A pending choice never hides the hand and never looks like the end of the turn.
  - `L140` (complaint, kept; held by the check `screen.clipping`): No control is ever clipped.
  - `B5.13-resize` (complaint, kept; held by the check `screen.resize-sweep`): Resizing the window never pops, jumps or blanks the screen.
  - `B5.14-pieces` (instruction, kept; held by the check `story.pieces-read-as-intended`): A story is written so that whatever pieces a run shows read as intended.
  - `B5.14-skin` (instruction, kept; held by the check `story.one-face-one-person`): Every enemy and person has a picture of their own.
  - `B5.14-optional-words` (complaint, kept; held by the check `story.no-text-says-no-effect`): No text tells the player that an optional step has no effect.
  - `B5.19-one-tuning` (instruction, kept; held by the check `screen.one-tuning`): A game shows one tuning, with Regular and Hard the only choice; its variants are for the harness's own tests.
  - `B5.21-words` (complaint, kept; read by this stage's checks): Every string a player reads is one a person would say aloud in that moment and someone who has seen only the game understands, judged cold by readers who have not seen the game's documents.
  - `B5.22-period-talk` (verdict, kept; read by this stage's checks): A game's own way of talking, its period or its trade, is kept in what its people say and in the names of its people, enemies, cards and places.
  - `B5.24-boss-acts` (complaint, kept; held by the check `fights.boss-acts`): A boss's or an elite's turns ask something of the player: health, an answer, someone who comes in, a change on the board; a fight is not one puzzle solved once.
  - `B5.24-first-turn` (complaint, kept; held by the check `fights.first-turn`): A fight whose foes hit on the first turn is measured against the opening hands that hold no answer: how often a hand loses health before the player has made a choice that mattered.
  - `B5.24-harder-pays` (complaint, kept; held by the check `fights.harder-pays`): A fight the game marks harder pays more than every plain fight of its act, in what a player sees.
  - `B5.24-harder-shown` (complaint, kept; held by the check `screen.harder-way`): Where the player chooses among ways on, each harder way is marked and its pay is drawn on the choice before it is taken; a page that offers one way is a page with one choice.
  - `L2` (instruction, kept): Write for the codebase as it should be: nothing in the old engine binds, and a core change is allowed when a stage shows the need.
  - `L14` (instruction, kept): A premise in three sentences, one spine an act, and links between some encounters.
  - `L15` (instruction, kept): A fixed authored spine an act, with a pool of one-off variants around it; Act 1 has the largest pool.
  - `P13` (instruction, kept): Art briefs name the existing tools in yard/tools/art and forbid new pipelines.

### F2 get good again

- Briefs: 1, 123-123 lines. Stage texts: F2.md 489/500 (at the limit).
- Seats: (job), solo.
- Gates: `players.ladder`. Bands: none. Advisory: `players.c0`.
- Rows named besides P7 and P17 (2):
  - `L129` (instruction, kept; read by this stage's checks): No balance number is trusted until the harness itself plays the game well.
  - `L33` (example, loose): A player's strategy has a run layer, a turn layer and notes on each enemy.

### F3 tune the run on Hard

- Briefs: 5, 130-132 lines. Stage texts: F3.md 498/500 (at the limit).
- Seats: diagnosis-a, diagnosis-b, refuter, builder, mid-check.
- Gates: `fights.boss-acts`. Bands: `bold.one-route`. Advisory: `fights.first-turn`.
- Rows named besides P7 and P17 (7):
  - `L124` (philosophy, kept; read by this stage's checks): Each deck has something that pops off and makes its power spike, with no narrow condition.
  - `B5.24-boss-acts` (complaint, kept; held by the check `fights.boss-acts`): A boss's or an elite's turns ask something of the player: health, an answer, someone who comes in, a change on the board; a fight is not one puzzle solved once.
  - `B5.24-first-turn` (complaint, kept; held by the check `fights.first-turn`): A fight whose foes hit on the first turn is measured against the opening hands that hold no answer: how often a hand loses health before the player has made a choice that mattered.
  - `B5.24-routes` (philosophy, kept; read by this stage's checks): A player breaks the game in more than one way, and each way is arranged: a scaler that reaches its height with any cards beside it is a fault, and its fix is a count the player arranges, never a cap.
  - `L80` (instruction, kept): A reference game is read for its reasons; a brief cites the reason and not the number.
  - `L133` (guideline, loose): Snowballing is the genre and stays.
  - `P1` (instruction, kept): A compounding payoff keeps a large upside and a steep cost of its own; it is not averaged down.

### F4 variants

- Briefs: 1, 123-123 lines. Stage texts: F4.md 500/500 (at the limit).
- Seats: solo, (job).
- Gates: `jobs.one-head`. Bands: none. Advisory: none.
- Rows named besides P7 and P17 (2):
  - `L87` (instruction, kept; read by this stage's checks): The whole game in a real browser is tested once, at the end.
  - `P10` (instruction, kept; read by this stage's checks): A claim of green names what ran.

### F5 words complete

- Briefs: 5, 123-126 lines. Stage texts: F5.md 500/500 (at the limit).
- Seats: solo, looker-rules, looker-screen, looker-first-timer, fixer.
- Gates: none. Bands: none. Advisory: `research.entries-list`, `research.names-list`, `words.cold-read-list` (reader). Gate words (graph.ts), held by no gate: "the wiki checks of 6.7".
- Rows named besides P7 and P17 (2):
  - `B5.21-words` (complaint, kept; read by this stage's checks): Every string a player reads is one a person would say aloud in that moment and someone who has seen only the game understands, judged cold by readers who have not seen the game's documents.
  - `B5.22-period-talk` (verdict, kept; read by this stage's checks): A game's own way of talking, its period or its trade, is kept in what its people say and in the names of its people, enemies, cards and places.

### F6 integration

- Briefs: 4, 141-143 lines. Stage texts: F6.md 498/500 (at the limit).
- Seats: (job), player-held-out-a, player-held-out-b, triage, fixer.
- Gates: `jobs.one-head`, `research.entries`, `research.names`, `screen.clipping`, `screen.first-look` (reader), `screen.glyphs`, `screen.hand-veiled`, `screen.harder-way`, `screen.intro-read` (reader), `screen.one-tuning`, `screen.pending-choice`, `screen.recording-replays`, `screen.resize-sweep`, `screen.text-contrast`, `screen.text-size`, `screen.truth`, `screen.wired`, `screen.words-at-rest-fight`, `words.cold-read` (reader). Bands: none. Advisory: `screen.covered`, `screen.staging` (reader), `screen.words-at-rest`.
- Rows named besides P7 and P17 (12):
  - `L74` (instruction, kept; held by the check `screen.glyphs`): Combat is read by eye: an intent is a symbol and a number, a status is a chip under its owner, and sentences sit behind a hover.
  - `L87` (instruction, kept; read by this stage's checks): The whole game in a real browser is tested once, at the end.
  - `L100` (complaint, kept; held by the check `screen.pending-choice`): A pending choice never hides the hand and never looks like the end of the turn.
  - `L140` (complaint, kept; held by the check `screen.clipping`): No control is ever clipped.
  - `P10` (instruction, kept; read by this stage's checks): A claim of green names what ran.
  - `B5.13-resize` (complaint, kept; held by the check `screen.resize-sweep`): Resizing the window never pops, jumps or blanks the screen.
  - `B5.13-record` (instruction, kept; held by the check `screen.recording-replays`): Every run is recorded as its options, its actions and its state, in a form a tool can read back.
  - `B5.14-skin` (instruction, kept; read by this stage's checks): Every enemy and person has a picture of their own.
  - `B5.19-one-tuning` (instruction, kept; held by the check `screen.one-tuning`): A game shows one tuning, with Regular and Hard the only choice; its variants are for the harness's own tests.
  - `B5.21-words` (complaint, kept; held by the check `words.cold-read`): Every string a player reads is one a person would say aloud in that moment and someone who has seen only the game understands, judged cold by readers who have not seen the game's documents.
  - `B5.22-period-talk` (verdict, kept; held by the check `words.cold-read`): A game's own way of talking, its period or its trade, is kept in what its people say and in the names of its people, enemies, cards and places.
  - `B5.24-harder-shown` (complaint, kept; held by the check `screen.harder-way`): Where the player chooses among ways on, each harder way is marked and its pay is drawn on the choice before it is taken; a page that offers one way is a page with one choice.

### F7 shelf

- Briefs: 1, 125-125 lines. Stage texts: F7.md 499/500 (at the limit).
- Seats: solo.
- Gates: none. Bands: none. Advisory: none. No check registered: the session judges the gate words by hand. Gate words (graph.ts), held by no gate: "the container serves each variant and loads a save; the release pin waits for the owner's yes".
- Rows named besides P7 and P17 (0): none.

### F8 page

- Briefs: 0 (the session's own stage: no seat, no brief). Stage texts: none.
- Seats: (page).
- Gates: none. Bands: none. Advisory: `players.c0`. Gate words (graph.ts), held by no gate: "ledger check; the grade".
- Rows named besides P7 and P17 (0): none.

## Brief length and room

- A generated brief has no length limit. A first-round brief runs 108 to 153 lines. `head.md` gives about 47 of them
  and the stage text one page. The owner rows and carried lines, P7 and P17 included, run from 2 (A7, G5, W1, F7) to 20
  (F1, the longest brief at 149 to 153 lines). J1 (146) and F6 (141 to 143) come next.
- The page limit is on the stage texts: 500 words each (`brief/test/stage-texts.test.ts`). These are at 489 to 500 words
  and have no room: T6.draft, T7, A1, A2, A3.draft, A3, A4, A5, A6, A7, G1, G2, G3, G4.wire, G4, G5, W1, J1, F1, F2, F3,
  F4, F5, F6, F7. These have room: T1 (architect 388, unit 222), T2 (draft 415, synthesis 351), T3 (draft 275,
  synthesis 137, judge 127), T4 (305), T5 (445), T6.synthesis (320).
- So a lesson for the theme stages can go into their texts. LN22 fits as a line in T2.draft (85 words free) and
  T3.draft (225 words free). A lesson for A1 to F7 must go into a check, a carried ledger line (`carry.json`), one of
  A3's shorter seat texts (judge 212, synthesis 247, referee 155, contract 184, revise 144), or else replace words in a
  full text. A carried line costs one line in each brief of the stages it is carried to, and nothing
  on the page.
