# What binds a second YARD game

Stage T1, research, for the second game (working id `delve`). 2026-12-08.
Subject: everything already decided that binds a second YARD game, read from
the repository only. No web.

**Tags.** Every claim carries one.

- **[read X]**: read at source X. Source codes are in the references list at
  the end (B is `docs/yard/BRIEF.md`, D is the harness `DESIGN.md`, R is the
  ledger `rows.json`, and so on).
- **[counted: how]**: counted by me, with the method.
- **[inferred: from]**: follows from the named claims.
- **[judged]**: my opinion.

A table's caption gives the tag for every cell in it, unless a cell carries its
own.

**What "today" means.** The harness trunk at head `90876505` (2026-12-07
20:17), where `yard new` started delve: `de8dadf0` with X1, Y1, D2 and L1
merged [read LOG, WN]. Units landed: U0 (in part), H1, H2, R1, E1, E2, S1, Q1,
N1, S2, M1, N2, N3, N4a, N5, N6, X2, Q5, X1, Y1, D2, L1 [read LOG, WN]. Not
built: E3, V1, Q2, Q3, Q4a, K0, D1, Q4b, Q6, Z1, N4b, X3, Z2, X5, M2, K1, X4
[inferred: from LOG against the unit list in BU 1]. The ledger was read row by
row in OL and in R at that head, and `yard ledger check` was run there [read
LCK].

## Findings in brief

1. 116 of the ledger's 202 rows hold for every game; 81 are Four Dollars'
   and 5 are delve's [counted: `scope` field of R]. Of the 116, 7 are held
   today by a registered check, 8 by an edge of the stage graph, 27 by a
   default in place (26 whose file exists, and L94's workflow set to manual
   start), 5 by a part of the stop page, 11 by prose or nothing, and 58 wait
   on units not built [counted: the holder of each row against the check
   files and LOG; table 1].
2. Most Four Dollars rows still reach a second game: 61 of 81 are carried as
   chassis defaults a theme may change with a reason, as checks that run on
   any game (D 6.3, 6.5, 7.3, 7.4), or by a clause for a new game in their own
   holder (L130). 20 stay with Four Dollars [counted: table 2a against 2b].
3. Of the theme stages, T2 (13 story checks: 3 gates, 10 advisory), T6 (2
   art bands), T7 (6 screen checks) and T8 (1 advisory) have registered checks
   today. T3, T4 and T5 have none [counted: `stages` and class of the 29
   registered checks, RGL].
4. Delve's T3 is where the mechanic contract (`mechanic.ts`, unit X4) gets
   built: the build plan fits it "at the rehearsal's T3", and B 5.16 puts this
   run in the rehearsal's place [inferred: from BU 6 and B 5.16; `mechanic.ts`
   does not exist, read ls].
5. Delve's Act 1 cannot start until the go line is read on the anchor (Q4b,
   not built). Its theme phase can [read D 4.4; inferred: from LOG].
6. The largest structural fork is the run layer. Four Dollars has no map: it
   has a board of leads over 12 days, keyed to its symbols. The owner's genre
   premise is "a world map, movement through it". Only the lead board is built
   [read B 1.2, B 1.4, NB 2.11, DG A.6, D 11].
7. The theme's "nights to survive" meets the no-clock default. DESIGN names
   this exact case and asks for both variants, logged [read TB, D 1.5, D
   6.3].
8. B 5.16 entered the ledger at T0 as five delve rows, LN1 to LN5, dated
   2026-12-08 [counted: `scope` and `date` fields of R]. LN1 waits on T0, LN2
   and LN3 on T3, LN4 on T1, each for a check not yet written; LN5 is held by
   the direction default [read R]. LN5 is scoped to delve, but its rule and
   the owner's words are about Four Dollars' figures ("the detective game")
   [read R LN5]. The maintainer's rows LN6 to LN10 are the run's late notes,
   not ledger rows [read RN].

## 1. Owner rulings that hold for any game

These are the ledger's every-game rows, one line each. Columns: the row id;
its source (B section where the ledger's source is a BRIEF passage; "12-0x M"
is a typed message, "Q" a queued one, "A" an answer, "S" a saved lesson, per
OL); the ruling as the ledger states it; its mark and binding; and whether
something enforces it today.

"Enforced today" reads: **yes** for a registered check or a graph edge that
`ledger check` reads; **default (file exists)** where the holder's file
exists (I did not check that the file does what the example says); **stop
page part** for a part `yard stop` renders (N5 landed); **brief line (prose)**
for a sentence in a brief with no check; **no** where the holder waits on a
unit not built.

Caption for every table in this section: ruling, mark and binding [read R];
source [read OL, B]; enforced today [read the check files, graph.ts and the
holder's path; LOG for what landed].

### 1.1 Fights on screen

| Row | Source | Ruling | Mark, binding | Enforced today |
|---|---|---|---|---|
| L74 | 12-04 M, B 5.4 | Combat is read by eye: an intent is a symbol and a number, a status is a chip under its owner, and sentences sit behind a hover. | instruction, kept | yes: gate `screen.glyphs`, registered |
| L100 | 12-06 M, Q | A pending choice never hides the hand and never looks like the end of the turn. | complaint, kept | yes: gate `screen.pending-choice`, registered |
| L140 | 12-06 Q, B 5.12 | No control is ever clipped. | complaint, kept | yes: gate `screen.clipping`, registered |
| B5.13-resize | B 5.13 | Resizing the window never pops, jumps or blanks the screen. | complaint, kept | yes: gate `screen.resize-sweep`, registered |
| B5.15-patterns | B 5.15 | Every enemy shows its attack pattern on hover and in the wiki, not only some. | complaint, kept | no: gate `content.affordance-census` waits on unit D1 |
| L8 | B 1.2 | Whether enemies play cards or pick from a set of actions is the design stage's call, and telegraphed intents are the default. | question, loose | no: default waits on unit Y1, which landed without this default's example [read WN] |
| L7 | B 1.2 | Health persists between fights, and one unlucky ordinary fight does not end a healthy run. | instruction, kept | no: advisory `balance.healthy-run-death` waits on unit Z2 |

### 1.2 Words

| Row | Source | Ruling | Mark, binding | Enforced today |
|---|---|---|---|---|
| L52 | B 1.7, B 3 | What the text says is what the game does. | instruction, kept | no: gate `engine.text-from-data` waits on unit D1 |
| L102 | 12-06 Q, S | Player-facing text says what is true now, precisely and concisely, and never how it came to be. | instruction, kept | no: gate `engine.player-text-words` waits on unit D1 |
| B5.14-optional-words | B 5.14 | No text tells the player that an optional step has no effect. | complaint, kept | yes: gate `story.no-text-says-no-effect`, registered at A4 and F1 |

### 1.3 Power and tuning

| Row | Source | Ruling | Mark, binding | Enforced today |
|---|---|---|---|---|
| L9 | B 1.2 | A game gives several complementary ways to grow in power, such as the deck, card upgrades and relics. | instruction, kept | no: advisory `content.growth-systems` waits on unit D1 |
| L50 | B 5 | A game may have ascension-style difficulty, and two settings are enough. | example, loose | no: default waits on unit Y1, which landed without this default's example [read WN] |
| L35 | B 1.4 (card design) | Cards differ in what they do, and a mechanic has cards that work with it without naming it. | instruction, kept | no: advisory `content.sameness` waits on unit D1 |
| L34 | B 1.4 (card design) | Imbalance is fine, and cards that are always picked whatever the deck are few. | instruction, kept | no: advisory `balance.always-picks` waits on unit Z2 |
| L124 | 12-06 M, B 5.10 | Each deck has something that pops off and makes its power spike, with no narrow condition. | philosophy, kept | no: band `bold.spike-proved` waits on unit Z2 |
| L125 | 12-06 M, B 5.10 | A game is meant to feel a little broken, so no cap or condition exists only to keep a card safe. | philosophy, kept | no: default waits on unit E3 |
| L123 | 12-06 M, Q, B 5.10 | Enemies grow by act as the reference game's do, and the game allows for bold play and plans for it. | instruction, kept | no: band `balance.enemies-grow-by-act` waits on unit Z2 |
| L133 | 12-06 M, B 5.11 | The best runs go off and snowball. The maintainer made the call the owner left open: "Snowballing stays, luck does not gate" [read B 5.11]. Corrected after the independent check, which found this row read as still open (`check.md` §3.3). | guideline, loose in R; decided in B 5.11 and bound on any game by this stage's brief | no: brief waits on unit Z2 |
| L49 | B 5 | Skill pays: a stronger player wins more, and a strong player can streak. | instruction, kept | no: band `balance.skill-pays` waits on unit Z2 |
| L53 | B 5 | Hard is stated for play at its best, which wins about 25% of runs. | owner-number, kept | no: band `balance.hard-beatable` waits on unit Z2 |
| L131 | 12-06 M, B 5.11 | Tuning is done on Hard, and optimal play, an AI player's included, beats Hard. | instruction, kept | no: band `balance.hard-beatable` waits on unit Z2 |
| L132 | 12-06 M, B 5.11 | Regular is derived from Hard by a small step, as the reference game's top difficulty sits close to its base. | instruction, kept | no: gate `balance.regular-generated` waits on unit Z1 |
| L64 | 12-04 Q, B 5.2 | Tuning and measuring are done against the strongest player, and weaker players are read after. | instruction, kept | no: gate `balance.proposal-gate` waits on unit Z1 |
| L66 | 12-04 Q, B 5.2 | An easy result is a finding, and its cause is named before any number moves. | instruction, kept | no: gate `balance.proposal-gate` waits on unit Z1 |
| L128 | 12-06 M, B 5.11 | Players are assumed to play well, so options need not be picked equally and the best one is not weakened to raise another's pick rate. | instruction, kept | no: gate `balance.proposal-gate` waits on unit Z1 |
| P2 | saved lesson 05-09 | Answers are buffed before threats are nerfed. | instruction, kept | no: gate `balance.proposal-gate` waits on unit Z1 |
| P4 | saved lesson 05-30 | A win-rate difference is trusted only on paired seeds with its interval. | instruction, kept | no: gate `balance.proposal-gate` waits on unit Z1 |
| P9 | repository rule | A balance idea is disproved with a cheap probe before a wide rebalance. | instruction, kept | no: gate `balance.proposal-gate` waits on unit Z1 |
| P5 | saved lesson 06-06 | A change is compared with the game before the change. | instruction, kept | default (`packages/discover/src/lab.ts` exists) |
| L65 | 12-04 M, B 5.2 | An ordinary fight is judged by the spread of what it costs, and no fight is a fixed tax. | instruction, kept | no: band `balance.fight-spread` waits on unit Z2 |
| L68 | 12-04 Q, B 5.2 | Pace is checked coarsely against measured data from the reference game. | instruction, kept | no: advisory `balance.pace` waits on unit Z2 |
| L77 | 12-04 M, B 5.4 | A fight lasts a few turns because that is where the health goes, so length is a means and not a count. | example, loose | no: advisory `balance.pace` waits on unit Z2 |
| L67 | 12-04 Q, B 5.2 | An act is judged by the build that leaves it. | instruction, kept | no: advisory `balance.leaving-build` waits on unit Z2 |
| L69 | 12-04 Q, B 5.2 | The risky route leaves a better build, so a strong player takes elites by choice. | instruction, kept | no: band `balance.risky-route-pays` waits on unit Z2 |
| L71 | 12-04 M, B 5.3 | Power now against power later is a judgment, and the game sometimes punishes greed. | instruction, kept | no: advisory `balance.greed` waits on unit Z2 |
| L134 | 12-06 M, B 5.11 | Luck does not gate a win, and pure greed after an early lucky pick is not the only winning line. | instruction, kept | no: band `balance.greed-after-luck` waits on unit Z2 |
| P1 | saved lesson 05-09 | A win-more payoff keeps its asymmetry: a large upside with a steep cost of its own. | instruction, kept | no: brief waits on unit D1 |
| P3 | saved lesson 05-30 | A test build is the strongest build there is, and no weak archetype ships. | instruction, kept | no: band `balance.archetypes-worth-building` waits on unit Z2 |
| P6 | repository rule | A card is done when a player fires it in play, not when its effect is correct. | instruction, kept | no: gate `content.fire-census` waits on unit D1 |
| L129 | 12-06 M, B 5.11 | No balance number is trusted until the harness itself plays the game well. | instruction, kept | no: gate `players.go-line` waits on unit Q4b |

### 1.4 Story

| Row | Source | Ruling | Mark, binding | Enforced today |
|---|---|---|---|---|
| L13-story | B 1.3 | The story's outline exists before the mechanic is designed. | instruction, kept | yes: edge T2>T3 in graph.ts, read by `ledger check` |
| L14 | B 1.3 | The story's essential beats are few, encounters carry the texture, and some encounters link. | instruction, kept | brief line, observed in `story.spine-must`'s and `story.pieces-read-as-intended`'s evidence |
| L15 | B 1.3 | Each act has an authored main story, with a small pool of one-off variants around it. | instruction, kept | brief line, observed in `story.pieces-read-as-intended`'s evidence |
| B5.14-pieces | B 5.14 | A story is written so that whatever pieces a run shows read as intended. | instruction, kept | yes: gate `story.pieces-read-as-intended`, registered at T2 |
| B5.14-skin | B 5.14 | Every enemy and person has a picture of their own. | instruction, kept | yes: gate `story.one-face-one-person`, registered at G1, G3 and F1 |

### 1.5 Rewards

| Row | Source | Ruling | Mark, binding | Enforced today |
|---|---|---|---|---|
| B5.14-rarity-boss | B 5.14 | A boss offers only rare cards, and the chance of a rare rises until one is seen, or something like it. | guideline, loose | no: default waits on unit Y1, which landed without this default's example [read WN] |
| B5.14-rarity | B 5.14 | Rares are generally the strongest and swingiest cards with an identity of their own, and uncommons sit between. | guideline, loose | no: advisory `content.rarity-identity` waits on unit D1 |
| B5.14-rarity-guidelines | B 5.14 | The rarity rules are guidelines, and a rare that is simply always welcome is a good rare. | guideline, loose | no: advisory `content.rarity-identity` waits on unit D1 |

### 1.6 Art and audio

| Row | Source | Ruling | Mark, binding | Enforced today |
|---|---|---|---|---|
| L13-style | B 1.3 | The picked art style exists before the mechanic is designed. | instruction, kept | yes: edge T6>T3 in graph.ts, read by `ledger check` |
| L36 | B 1.6 | Once the mechanics are pinned, art and balance run side by side. | instruction, kept | yes: edge A4>G3 in graph.ts, read by `ledger check` |
| L37 | B 1.6, B 5 | Images are generated on the owner's ChatGPT plan. | instruction, kept | no: default waits on unit M2 |
| P14 | saved lesson | Images are made only on the ChatGPT plan, never through the paid API. | instruction, kept | no: default waits on unit M2 |
| L38 | B 1.6 | Art mixes generated pictures with parts drawn in code. | instruction, kept | no: default waits on unit M2 |
| L39 | B 1.6 | Characters are animated as paper dolls with a few poses each. | instruction, kept | no: default waits on unit M2 |

### 1.7 Wiki

| Row | Source | Ruling | Mark, binding | Enforced today |
|---|---|---|---|---|
| L51 | B 1.7 | Every game ships a manual and a hosted wiki of its cards, enemies and exact mechanics, with no strategy. | instruction, kept | no: gate `wiki.pages` waits on unit X5 |
| L54 | B 1.7 | Wiki odds may be approximate, and a statement of fixed order or timing is exact. | instruction, kept | no: gate `engine.fixed-order-examples` waits on unit D1 |
| L101 | 12-06 Q, S | The wiki leads with pictures. | instruction, kept | no: gate `wiki.pages` waits on unit X5 |
| L103 | 12-06 Q, S | Every keyword and status in the wiki is a link with a tooltip to a glossary page, from code every game shares. | instruction, kept | no: gate `wiki.links` waits on unit X5 |
| L104 | 12-06 Q, S | One wiki page shows every card with its picture and text. | instruction, kept | no: gate `wiki.pages` waits on unit X5 |
| L105 | 12-06 M, B 5.7 | The wiki's front page teaches the main mechanics and how the game differs from the genre, in a few minutes. | instruction, kept | no: advisory `players.front-page-surprises` waits on unit Q6 |
| L107 | 12-06 Q | Behaviours that are the same across games share one set of keywords. | question, loose | no: default waits on unit X5 |
| L106 | 12-06 M | Which cards are good and which are bad is a standing output of the harness. | question, loose | stop page part "Spoilers" |

### 1.8 Tools, process and the stops

| Row | Source | Ruling | Mark, binding | Enforced today |
|---|---|---|---|---|
| L1 | B 1.1 | A run opens by writing the asks down and settling the workflow before anything is built. | instruction, kept | yes: edge T0>T1 in graph.ts, read by `ledger check` |
| L32 | B 1.1 | Research comes before design. | instruction, kept | yes: edge T1>T2 in graph.ts, read by `ledger check` |
| L17 | B 1.4, B 3 | Each game has one defining mechanic, made straight after the theme and before any content that depends on it. | instruction, kept | yes: edge T3>T4 in graph.ts, read by `ledger check` |
| L11 | B 4 | Contested design choices are thought through, with competing drafts, before the build starts. | instruction, kept | yes: edge T5>A1 in graph.ts, read by `ledger check` |
| L92 | 12-06 M | The whole run exists in rough form before any act is finely tuned. | instruction, kept | yes: edge A4>A6 in graph.ts, read by `ledger check` |
| L2 | B 1.1 | Nothing in the old engine binds, and a rebuild is right where it gives a better project. | instruction, kept | brief line (prose) |
| L3 | B 1.1 | Quality comes first, and token cost is never a reason to skip a stage. | instruction, kept | default (`harness/run/bill.ts` exists) |
| L4 | B 1.2 | The product is the harness, and a game is data plus a theme. | instruction, kept | default (`harness/scaffold/scaffold.ts` exists) |
| L12 | B 1.2 | One game is made first, and its making then becomes a repeatable motion. | instruction, kept | default (`harness/cmd/new.ts` exists; it started delve) |
| L137 | 12-06 M, B 5.11 | A game has three default stops (the theme, Act 1, the finished game) and a mode with none. | instruction, kept | default (`harness/cmd/new.ts` exists; delve's `run.json` holds stops 1, 2, 3) |
| L5 | B 1.2 | Slay the Spire is the main reference, other deckbuilders are read too, and one card pool is enough. | instruction, kept | brief line; R1 landed (a73326c6), row still pending |
| L80 | 12-04 M, B 5.4 | A reference game is read for why its makers chose as they did, and a figure quoted from memory is a direction. | instruction, kept | brief line; R1 landed (a73326c6), row still pending |
| L10 | B 1.2 | Design choices are settled by measured play, so the players are part of the harness and must be efficient. | instruction, kept | default (`harness/run/state.ts` exists) |
| L31 | B 1.5 | The harness has players at several levels, and one of them studies a single encounter with many decks. | instruction, kept | no: default waits on unit Q6 |
| L33 | B 1.5 | A player's strategy may be split by deck, by hand and position, and by enemy. | example, loose | no: brief waits on unit Q4b |
| L46 | B 5 | Codex also plays the game and drafts interface designs. | instruction, kept | no: default waits on unit Q6 |
| B5.15-rl | B 5.15 | Whether a model can be trained by reinforcement learning to play the game is a studied question, and no game waits on it. | question, loose | no: default waits on unit Q6 |
| B5.13-record | B 5.13 | Every run is recorded as its options, its actions and its state, in a form a tool can read back. | instruction, kept | no: gate `screen.recording-replays` waits on unit S2 |
| L40 | B 1.1 | Questions are asked once, at the first stop, after the asks and the workflow are written down. | instruction, kept | stop page part "Questions" |
| L63 | B 5.1 | A question the owner leaves unanswered takes its recommended answer. | question, loose | default (`harness/cmd/go.ts` exists) |
| L81 | 12-04 M, B 5.5 | An example's numbers change when play says so, and the change is reported with its reason, not asked about. | instruction, kept | stop page part "Changes" |
| L82 | 12-04 M, B 5.5 | An instruction is kept, and where it is unclear whether a sentence is one the harness decides, says which, and carries on. | instruction, kept | stop page part "Read as" |
| L127 | 12-06 M | A change that removes player power is shown with its reason before the owner has to ask. | question, loose | stop page part "Changes" |
| L136 | 12-06 M, B 5.11 | Every instruction and correction the owner gave is a default, a check or a gate in the harness. | instruction, kept | default (`harness/ledger/check.ts` exists) |
| L138 | 12-06 M, B 5.11 | A direction from the owner is built as the asked step and one step beyond, and both can be played. | instruction, kept | default (`harness/cmd/direction.ts` exists) |
| L139 | 12-06 Q, B 5.12 | Several asks run as parallel workflows, and the harness's own design runs on the strongest model. | instruction, kept | brief line (prose) |
| L48 | B 5 | Subagents and workflows launch without asking, and deploys and irreversible actions are still confirmed. | instruction, kept | default (`harness/head.md` exists) |
| L98 | 12-06 M, Q | Deploys and host changes are the owner's to make. | instruction, kept | default (`harness/run/guard.ts` exists) |
| L97 | 12-06 M | Every finished game goes on a public shelf where a visitor can play it. | instruction, kept | default (`harness/run/pin.ts` exists) |
| L93 | 12-06 M | Work goes to the main branch and is pushed, so people can see it and a dead disk loses nothing. | instruction, kept | default (`harness/run/push.ts` exists) |
| L94 | 12-06 M, S | No CI runs on GitHub's hosted runners, and gates run on this machine. | instruction, kept | default: U0 step 4 landed (commit 87683cfe), row not rebound |
| L83 | 12-04 M | A stage closes every process it started. | complaint, kept | default (`harness/run/stage.ts` exists) |
| L86 | 12-05 M, B 5.6 | The game plays with no browser, and gameplay and graphics each have one fast loop of their own. | instruction, kept | default (`harness/run/lanes.ts` exists) |
| L87 | 12-05 Q, B 5.6 | The whole game in a real browser is tested once, at the end. | instruction, kept | default (`harness/graph.ts` exists) |
| L88 | 12-05 Q | A defect the harness finds is fixed without asking. | instruction, kept | default (`harness/shapes/look-fix.js` exists) |
| L89 | 12-05 M | An eval's cost and noise are measured before its output is trusted. | complaint, kept | no: gate `run.job-bill` waits on unit N4b |
| L90 | 12-05 M | Browsers are closed after use, one job runs at a time, and an hourly guard reaps leftovers. | instruction, kept | no: gate `run.browser-hygiene` waits on unit N4b |
| L85 | 12-04 M, Q | A playable build of the current head always exists, and waiting can be told from stuck. | question, loose | no: default waits on unit N4b |
| L91 | 12-06 M | Whether an agent is waiting or stuck can be read without asking. | question, loose | default (`harness/cmd/advance.ts` exists) |
| L96 | 12-06 M | Status can be read without asking. | question, loose | default (`harness/cmd/advance.ts` exists) |
| L99 | 12-06 M | The owner can play the whole run at any time. | instruction, kept | no: default waits on unit N4b |
| L113 | 12-06 M | What matters is written to disk at all times. | instruction, kept | default (`harness/run/state.ts` exists) |
| L55 | 12-02 message | When a page cannot be fetched, the browser or the site's own API is used. | instruction, kept | brief line (prose) |
| L95 | 12-06 M | A machine-wide rule may be passed to the other sessions. | example, loose | none (outside the harness) |
| P7 | repository rule | Every real bug gets a regression test. | instruction, kept | brief line, with an observation |
| P8 | repository rule | A design detail the owner asks for is marked with a dated comment and kept. | instruction, kept | no: gate `content.owner-numbers` waits on unit D1 |
| P10 | saved lesson 05-24 | A claim of green names what ran. | instruction, kept | default (`harness/run/verdict.ts` exists) |
| P11 | saved lesson 05-14 | A builder never replaces source with a loader or a re-export. | instruction, kept | default (`harness/run/guard.ts` exists) |
| P12 | saved lesson 05-14 | Each run works in its own worktree and commits at each milestone. | instruction, kept | default (`harness/run/stage.ts` exists) |
| P13 | saved lesson 05-14 | A brief names the tools that already exist. | instruction, kept | brief line (prose) |
| P15 | saved lesson 05-07 | Every long-running player or agent appends to a notes file and reads it first. | instruction, kept | default (`harness/brief/generate.ts` exists) |
| P16 | saved lesson 05-02 | Work that repeats one template is fanned out to parallel agents. | instruction, kept | default (`harness/shapes/several.js` exists) |
| P17 | saved lesson 05-02 | A reply does not end with an offer of follow-up automation. | instruction, kept | brief line (prose) |
| P18 | global rule | A workflow survives an outage: dead agents are revived from their transcripts, never restarted fresh. | instruction, kept | default (`harness/brief/shapes.ts` exists) |

### The second game's own rows, and rulings with no row

B 5.16 entered the ledger at T0 as LN1 to LN5. Caption: rulings [read B];
rows and holders [read R]; enforced today [read the check files, LCK].

| Source | Ruling | Reach | Enforced today |
|---|---|---|---|
| B 5.16, row LN1 | The second game is a three-act roguelike built with the harness's tools, through its stages and default stops. | delve | no: gate `content.three-acts-by-harness` waits on T0; no such check is written |
| B 5.16, row LN2 | A turn plays differently from a turn of Slay the Spire, and is not a clone under new names. | delve | no: advisory `content.plays-unlike-the-reference-census` waits on T3. Tripwire 18 also judges the mechanic against every earlier game's glossary at T3 [read D 10] |
| B 5.16, row LN3 | The defining mechanic is not Four Dollars' symbols filling the steps of a case. | delve | no: gate `content.no-symbol-mechanic` waits on T3 |
| B 5.16, row LN4 | The theme is a block world of Minecraft's kind: digging, crafting, building and surviving. | delve | no: advisory `words.theme-block-world-census` waits on T1, and no T1 unit writes checks [read the architect's split, TB] |
| B 5.16 (the maintainer's reading, late note LN7) | It is an original block-world game and takes none of Minecraft's name, creatures, characters, textures or music. | delve | no row, no check; a late note every naming stage reads [read RN] |
| B 5.16, row LN5 | Every figure in a Four Dollars fight idles lightly, reacts when hit and moves when it attacks, the player's figure included. | Four Dollars by its words; scoped `game:delve` in R [read R LN5]. A default for later games by D 1.5's scope rule, and the kickoff's "fully illustrated and animated games" (L13) names every game [inferred: from D 1.5; read OL L13] | default `harness/cmd/direction.ts` (the asked step and one beyond); no measure: "Motion and sound: Not measured in the first build" [read D 7.4] |
| B 1.2 | The premise of the genre: a world map, movement through it, encounters, and a card reward after encounters. | every game [judged: it is in "What to build", not the first game's section] | only the reward has a row (L6, scoped to Four Dollars) [counted: no row's quote holds "world map"] |
| B 1.2 | A game that resets health each fight uses hearts or candles as the persistent resource. | every game | no row; L7 holds the main case |

## 2. Rulings about the first game

R scopes 81 rows to Four Dollars [counted]. D 1.5 says an instruction
"belongs to the game it was given for; in later games it is a chassis default
that a theme may change" [read D 1.5]. So most of them still reach delve.

### 2a. Carried to a second game as a default or a check

A theme changes a default in its bible with a reason; the change switches its
example off and is listed under "Decided in your seat" [read D 6.3].

Caption: ruling, mark, binding [read R]; source [read OL, B]; "carried by"
[read the D section named].

| Row | Source | Ruling | Mark, binding | Carried by |
|---|---|---|---|---|
| L6 | B 1.2 | A card reward offers 3 or 4 cards. | owner-number, kept | 6.3 default; target `owner.reward-size` (owner, gate) notes "a chassis default a theme may change" |
| L19 | B 1.4 | Encounters may differ in how they are won and what presses the player, not only in enemy numbers. | guideline, loose | 6.5 advisory "Encounter variety" |
| L22 | B 1.4 | A run cannot take every encounter on offer, so the player has to choose. | instruction, kept | 6.5 gate, "a promise of the plan" |
| L23 | B 1.4 | A lopsided deck can pick the encounters that suit it. | example, loose | 5.2 advisory "a lopsided deck can choose" |
| L24 | B 1.4 | Upgrade, heal and shop are scarce actions the player times, and four an act is the first number tried. | example, loose | 6.3 default (four days off an act) |
| L25 | B 1.4 | One pool holds a few archetypes a deck can be built around. | example, loose | 5.2 band "every archetype is worth building" |
| L26 | B 1.4 | Using deck manipulation twice is better than using it once. | instruction, kept | 6.4 promises: "stacks" needs a twice-used example; band |
| L27 | B 1.4 | Some cards read their place in the hand, and the pool holds a variety of statuses. | example, loose | 6.5 advisory "Position and statuses" |
| L28 | B 1.4 | Something in the game pays for variety, because relics push one status. | example, loose | 6.5 advisory "Something pays for variety" |
| L29 | B 1.4 | Risk-resource cards may sit above the curve, because their later cost limits how many are used. | instruction, kept | 6.5 advisory "Risk cards sit above the curve" |
| L30 | B 1.4 | Whether a mechanic is too complex is found by testing, not argued. | question, loose | Q6 advisory, first-timer surprises |
| L42 | B 5 | Death restarts the whole run. | instruction, kept | 6.3 default |
| L43 | B 5 | A competent first-timer wins about one run in four on Regular. | owner-number, kept | 5.2 advisory on Regular; DESIGN reads newcomer after the expert |
| L44 | B 5 | The game is standard in size, and its card and relic pools may be larger. | instruction, kept | 6.5 advisory counts |
| L45 | B 5 | The owner reviews at three stops, and everything between runs without them. | instruction, kept | L137 holds it every game |
| L47 | B 5 | Sound effects are synthesized and music is CC0. | instruction, kept | 7.6 for every game |
| L57 | B 5.1 | The picked style keeps style B's vibrancy and is less busy, judged on a composed game screen. | verdict, kept | 7.3 bands run at T6 on any game; anchor is per game |
| L58 | B 5.1 | The art matches real examples of the named style, and no one hue carries both the light and the clothes. | instruction, kept | 7.3 band runs at T6 on any game |
| L59 | B 5.1 | Rain belongs to the scenes that have it, and is not on every screen. | instruction, kept | 7.3 advisory, no share |
| L60 | B 5.1 | The panel label was removed, and words that name what the screen already shows are counted. | complaint, kept | 7.4 advisory, other screens |
| L61 | B 5.1 | The end-turn control and the energy counter keep the style's character. | verdict, kept | brief line for the skin |
| L62 | B 5.1 | A drink's cost is paid on a later turn and never takes progress already made on the case. | instruction, kept | 6.1 contract role `risk`; T3 gate |
| L73 | 12-04 M, B 5.3 | Drink cards are stronger than other cards of their cost because of the drawback, and not all of them give energy. | instruction, kept | 6.5 advisory "Risk cards sit above the curve" |
| L75 | 12-04 M, B 5.4 | The game has no timer: nothing counts down and no rule fires on an announced turn. | instruction, kept | 6.3 default; 6.5 gate "where the plan keeps the default" |
| L76 | 12-04 M, B 5.4 | Lingering in a fight earns nothing, and beating everyone passes the case with no bonus. | instruction, kept | 6.5 gate "Ways through" (no reward per kill or turn) |
| L78 | 12-04 M, B 5.4 | The scene makes sense: people stand where the action puts them, bystanders are in the picture, and a step that would not happen in a fight does not. | instruction, kept | 6.5 gate "Steps", for multi-step encounters |
| L79 | 12-04 M, B 5.4 | Each encounter with several steps says whether they are done in order or together. | instruction, kept | 6.5 gate "Steps", for multi-step encounters |
| L84 | 12-04 Q | How an encounter works, and what selects each of its forms, is in the wiki before the owner asks. | question, loose | 6.4, 6.7: every encounter form says what selects it |
| L108 | 12-06 M | The fight screen the owner accepted is the word budget for fight screens. | verdict, kept | 7.4 gate at 30 on any fight screen |
| L109 | 12-06 M, B 5.7 | A run opens with an introduction, so the player knows who they are and why they are here. | instruction, kept | 6.3 default; 7.4 first-look reader |
| L110 | 12-06 M, B 5.7 | Between cases the player is in a place: an office, a painted city map, buildings for the services, and a shop scene. | instruction, kept | 7.3 coverage reads places the bible lists |
| L111 | 12-06 Q, B 5.7 | Every case has opening text, and a story passage joins each case to the next lead. | instruction, kept | 6.2 rule 1 gate (pieces read as intended) |
| L112 | 12-06 M | The wiki says what the starting deck is and where its cards stand. | question, loose | 6.7 gate (starter-deck page) |
| L114 | 12-06 M, B 5.8 | On the anchor build damage was low, with few ways to scale it and no way to one big turn, so a committed build must have both. | verdict, kept | 5.5 band "something goes off", every game |
| L116 | 12-06 M, B 5.8 | A status that ends with the turn it is applied in is weak, and a status must be worth using. | verdict, kept | 5.2 band "no dead status" |
| L117 | 12-06 Q, B 5.8 | An enemy that arrives during the player's turn shows its intent first and acts a turn later. | instruction, kept | 6.3 default |
| L118 | 12-06 Q, B 5.9 | Any card, anywhere, shows its upgraded version on a peek. | instruction, kept | 6.3 default; 7.4 input gate |
| L119 | 12-06 Q, B 5.9 | A scarce action can be opened, read and left without spending it. | instruction, kept | 6.3 default; 7.4 input gate |
| L121 | 12-06 M, B 5.10 | Hard's overall difficulty on the anchor build is right, and later changes keep it. | verdict, kept | 5.2: carried as an advisory centre on a new game |
| L122 | 12-06 M, B 5.10 | Bleed was too thin to be a plan, and scaling comes from several systems that combine. | complaint, kept | 5.5 "systems that multiply", every game |
| L130 | 12-06 M, B 5.11 | The owner's winning deck was draw, strength gain, multi-hit and big blocks, and the harness must be able to find it. | verdict, kept | Its own holder's clause for a new game: the top build uses at least three systems, and a model player told nothing reports finding it [read OL L130]. The Four Dollars part is C2's, as L120 [read D 4.4] |
| L126 | 12-06 M, B 5.10 | Crowds stay and summons are counted by calls per action and heads in a room, and the fix the owner later named is kept in B5.13-summons. | complaint, loose | 5.5 census, every game |
| L135 | 12-06 M, B 5.11 | Healing after a case looked strong because Rest was weak, so the weak option is made stronger. | complaint, kept | 5.4 proposal gate, easing ledger |
| L141 | 12-06 Q, B 5.12 | A choice among several cards shows them all at once. | instruction, kept | 6.3 default |
| L142 | 12-06 Q, B 5.12 | A second scry shows the cards the first one placed together with the new ones, so scrying twice is better than once. | instruction, kept | 6.3 default; 6.4 band "value of the second use" |
| L143 | 12-06 Q, B 5.12 | Opening a choice never moves cards the player has staged. | instruction, kept | 6.3 default |
| L144 | 12-06 Q, B 5.12 | A scry that needs more cards than the draw pile holds shuffles the discard pile in. | instruction, kept | 6.3 default |
| B5.11-swingier | B 5.11 | The retune is swingier, and a second build goes a step further. | direction, kept | 5.6: `base` and `bold-1` in every game |
| B5.13-summons | B 5.13 | The enemy that called two at once is fixed, and summons are counted, not enforced by a test. | complaint, kept | 5.5 census, every game |
| B5.14-seams | B 5.14 | Cutscenes between acts close one act and set up the next, the player heals fully or nearly, and no forced fight follows a boss. | instruction, kept | 6.3 default; 6.2 method default 8 |
| B5.14-outline | B 5.14 | The story is written from an outline, with recurring characters who have motives and personality. | instruction, kept | 6.2 method default 5 (cast with wants) |
| B5.14-boss-reason | B 5.14 | Each act makes clear why its boss must fall. | instruction, kept | 6.2 rule 2 gate: `spine.must` holds each boss and why it must fall |
| B5.14-villain | B 5.14 | One villain may stand behind every act's boss and bankroll the other two. | example, loose | 6.2 method default 4 |
| B5.14-tease | B 5.14 | A turn into the occult is teased a little before it comes. | guideline, loose | 6.2 method default 7 |
| B5.14-ritual | B 5.14 | A ritual is built from what the run found: a component about every other case, more from elites, three or four by the end. | example, loose | 6.2 method default 6 (a collectible) |
| B5.14-office | B 5.14 | Study and Rest are in the office, in every act. | instruction, kept | 6.3 default |
| B5.14-optional-pays | B 5.14 | An optional objective pays something small, and a step left unexplained is an aesthetic choice. | instruction, kept | 6.3 default; 6.2 method default 10 |
| B5.14-rarity-shown | B 5.14 | A card shows its rarity at a glance, by a convention players know. | instruction, kept | 6.3 default; 6.5 gate "Rarity shown" |
| B5.14-hook | B 5.14 | The four-dollar hook does not fit the tone, and the story rewrite fixes it. | complaint, kept | 6.2: a hook that does not fit the tone is a T2 reader finding |
| B5.15-shuffle-marks | B 5.15 | Cards that came in after a shuffle carry no mark of their own. | complaint, kept | 6.3 default |
| B5.13-beat | B 5.13 | The harness can read back what a person did in a run. | question, loose | `players.c0` advisory, registered (Q5) |

### 2b. Four Dollars only

Caption: ruling, mark, binding [read R]; source [read OL, B]; "why it stays"
[judged] unless marked.

| Row | Source | Ruling | Mark, binding | Why it stays with Four Dollars |
|---|---|---|---|---|
| L16 | B 1.4 | Four Dollars is a film noir detective story in three acts against three larger groups, and the last act turns weird. | instruction, kept | The noir premise. Delve has its own theme sentence (B 5.16). |
| L18 | B 1.4 | In Four Dollars every card is dual-use, and a case is cracked by producing its symbols in order. | instruction, kept | The symbol mechanic, which B 5.16 excludes [read B 5.16]. |
| L20 | B 1.4 | A choice on the map says what it will ask for, by its mark or by its text. | instruction, kept | A lead's hint reads the symbols (NB rule 113) [read NB]. The need it served, knowing what a choice asks, is the parity map line (room types shown) in any game. |
| L21 | B 1.4 | The mechanic asks for breadth, and some relics let a player break that. | example, loose | Relics that break symbol breadth belong to the symbol mechanic. |
| L41 | B 5 | A dual-use card is played or spent, not both. | instruction, kept | Play or spend is the dual-use card of the case track. |
| L56 | B 5.1 | The owner picks the art direction from candidates shown side by side, and this pick was withdrawn in the next message. | verdict, loose | The noir art pick, withdrawn the same day. |
| L70 | 12-04 Q, B 5.2 | Rest on the day it is needed is a strong tool on purpose, and no tuning step removes it. | verdict, kept | A verdict on Four Dollars' Rest. The every-game part, days off unequal on purpose, is L128. |
| L72 | 12-04 M, Q, B 5.3 | The owner's drinking table is built first exactly as given, and its steps may then move on evidence. | example, loose | The drinking table. |
| L72-ten | 12-04 M, Q, B 5.3 | At ten drinks the detective refuses another. | owner-number, kept | Ten drinks, pinned in Four Dollars only. |
| L75-turn | 12-04 M, B 5.4 | More or harder enemies arrive around the fifth turn as the owner's example, and no turn count is built as a rule. | example, loose | An example of fight pressure. The every-game part is L75, no clock, a default. |
| L115 | 12-06 M, B 5.8 | Cracking the case may be the easier way through, and tuning does not try to make the two ways equal. | verdict, kept | Cracking the case as the easier way: a property of a mechanic that declares `secondWay`. |
| L120 | 12-06 M, B 5.10 | The card spent for Grit is very strong, and the harness's own play must rank it so. | verdict, kept | C2 tests the harness's player on the anchor, "On: The harness" [read D 4.4]. |
| B5.9-shop-rest | B 5.9 | Open: the shop and Rest back out freely as built, or they commit once their offer has been seen. | question, loose | An open question on Four Dollars' shop and Rest. |
| B5.13-weak-caller | B 5.13 | Calling in one person is fine, and a weak caller who brings a hard person is a good fight. | guideline, loose | About Four Dollars' summoners. The summons census carries (D 5.5). |
| B5.14-beats-act1 | B 5.14 | Act 1's beats: the Ragman's notebook holds names and occult symbols, and children given for debts are trained as pickpockets. | example, loose | Noir plot example. |
| B5.14-beats-act2 | B 5.14 | Act 2's beats: the unions are mostly the good side, the mine owners exploit their workers, and the mines are dug too deep. | example, loose | Noir plot example. |
| B5.14-flood | B 5.14 | The Act 2 flood hurts every enemy but the boss and the men in diving suits, and does not hurt the player while it drains. | example, loose | Noir encounter example. |
| B5.14-beats-act3 | B 5.14 | Act 3's beats: the Mayor is the Act 2 boss, and serving court papers opens Act 3 and the open occult. | example, loose | Noir plot example. |
| B5.14-tone | B 5.14 | The story need not go hard on its darkest theme. | guideline, loose | About the noir story's darkest theme. |
| B5.14-optional-list | B 5.14 | An optional step's reward may be gold, a card pick, a tip to an elite or a little healing, and may be random. | example, loose | The owner's list was "something like"; D 6.2 accepts any non-empty reward in any game [read D 6.2]. |

## 3. What each theme stage must hand over

The theme phase runs T0, T1, T2, T6, T3, T4, T5, T7, T8, in that order. T3
needs both T2 and T6 (L13's two edges) [read G]. Each stage's gate is quoted
from `graph.ts`; the rest is D 2.2 and the section it names. "Registered
today" counts the check files whose `stages` list the stage [counted: `stages`
field of the 29 files under `harness/checks`].

### T2 story, cast and world

- **Hands over.** `story.ts`: "the outline, the spine, the villain, each
  boss's reason, the cast with wants, the collectible, the seams. The home,
  the map, the services, the screen list." [read D 2.2]
- **Gate.** "the outline's story checks (6.2); the screen list against the
  parity table (6.6); no contradicted owner row" [read G].
- **In the gate's terms.**
  - The five rules for any story gate: every piece reads as intended in any
    combination (1); every fact in `spine.must` is on lines every run sees,
    by default each boss and why it must fall (2); every enemy and person
    has a picture of their own (9); no text says a thing has no effect (10);
    dates, ages and years agree (12) [read D 6.2].
  - Ten defaults of method are each taken or dropped with a reason, listed
    under "Decided in your seat"; a taken one is checked as advisory. They
    are: a genre turn on the spine; each boss's reason felt before the fight;
    one villain behind every act; recurring people with wants; a collectible
    that makes the path the right one; the turn teased; cutscenes at each
    seam with a near-full heal and no forced fight; an optional step that
    pays; one object that carries the hook; refrains once a speaker [read D
    6.2].
  - Four of the ten are not droppable for delve. This stage's brief binds
    one villain, a recurring cast, cutscenes between acts and optional
    objectives that always pay on any YARD game, from B 5.14 [read TB; B
    5.14]. On the optional step the owner said "I'd like it if you had a
    small benefit from all of them", and the maintainer wrote "An optional
    step always pays something small" [read B 5.14]. D 6.2's default 10
    still allows "a step that does nothing and does not say so"; that
    contradicts B 5.14 and is D's to fix [read D 6.2; judged]. D 6.2's own
    source agrees with B 5.14: rule 10 of the Four Dollars rewrite is "An
    objective always pays. An optional step pays something at once" [read
    FH]. The owner
    called a step left to the player an aesthetic choice, and an objective
    something that must pay [inferred: B 5.14]. Corrected after the
    independent check (`check.md` §3.3).
  - Every line of the parity table is marked present, or absent with its
    reason. A line with neither fails [read D 6.6]. The table has 15 screens
    [counted: `screens.rows` in PJ].
  - The judges' owner table has no "contradicted" row [read D 2.2].
  - Shape: two drafts, three judges. On failure: revise twice, then new
    drafts once [read D 2.2, G].
- **Registered today.** 13 story checks at T2, merged in `d2e69ebd`: 3 gates
  (`pieces-read-as-intended`, `spine-must`, `dates-agree`) and 10 advisory
  [counted: stages and class of the registered checks, RGL]. Two more story
  checks run later: `no-text-says-no-effect` at A4 and F1,
  `one-face-one-person` at G1, G3 and F1 [read RGL].
- **Missing for delve.** The story checks read a game's bible
  (`games/<id>/bible/story.ts`) and its content as built. The telling between
  cases and the folders of words a player reads come from a table in
  `checks/story/run.ts` that lists only four-dollars and anchor, and the
  telling module's export is read by the name `noirStory` [read SR, lines 26
  to 29 and 116]. On delve the gates therefore read no telling and scan no
  player-facing words until the harness gives delve a row [inferred: from SR];
  asked of the harness (`T1-story-table`).

### T6 style

- **Hands over.** "Three or four style packets as composed chassis screens (a
  fight, a place, a card), the measures, the pick" [read D 2.2], about 80
  pictures [read D 7.2]. T1 owes it "40 real references as a source list with
  their hue, chroma and edge measures" [read D 2.2].
- **Gate.** "the art checks of 7.3, floors included; the treatments differ in
  dominant hue" [read G]. Among those that pass, a blind panel holding the
  references ranks them [read D 2.2].
- **In the gate's terms.** Hue spread inside the references' share; each
  candidate prints its red-plus-orange share beside the two palettes the owner
  discarded; a vibrancy floor; busyness at most that of the screens the owner
  accepted; legible at size (a reader); weather advisory with no share [read
  D 7.3].
- **Registered today.** `art.hue-spread` and `art.vibrancy-and-busyness`, both
  bands [read the check files].
- **Missing for delve.** Both checks read `references/<game>.json`, written by
  `record.ts` and holding the style the owner named "in the owner's words",
  the picked style's floor, the screens the owner accepted and the discarded
  palettes [read AR]. Only `four-dollars.json` exists [counted: ls of
  `tools/art/check/references`], and `record.ts` measures only the first
  game's references [read AG]. For delve the last three have no value until
  the owner has seen a screen [inferred: from AR and B 5.16]. The art check's
  list of pictures for a game whose art table is its content asks one
  picture an enemy, its idle pose; the first game's catalog has three, idle,
  attack and hit [read AG, EP].

### T3 mechanic

- **Hands over.** `plan.ts`: "the defining mechanic, its promises, the forks,
  the growth systems, the risk resource, the statuses, the archetype tags, and
  whether the mechanic alone can finish an encounter" [read D 2.2]. Inputs:
  T2's outline and T6's pick [read G].
- **Gate.** "the module's contract fits (6.1); three or more growth systems
  (L9); the risk module writes none of the defining module's state (L62)"
  [read G]; D 2.2 adds "and bills at a later turn's start" [read D 2.2].
- **In the gate's terms.** The contract: `init`, `legal`, `apply`, `hooks`,
  `won`, `progress`, `vocabulary`, `observe`, `narrate`, `features`,
  `frameTags`; roles `defining` and `risk`; one declared property,
  `secondWay`. A new game need not declare `secondWay` [read D 6.1; DG A.2].
  Three drafts, each with a worked encounter [read D 2.2]. Tripwire 18: the
  mechanic is judged against every earlier game's glossary here, and a second
  game that is the first renamed goes back to T3 [read D 10].
- **Registered today.** None [counted: RGL].
- **Missing for delve.** `packages/core/src/mechanic.ts` does not exist [read
  ls]. "Three or more" is an `invented` target classed advisory, and the
  registry refuses a gate on an invented target [read T, H2 note 1, REG].
  Two delve rows wait on T3 for checks not yet written: LN2's advisory
  `content.plays-unlike-the-reference-census` and LN3's gate
  `content.no-symbol-mechanic` [read R].

### T4 mechanic in text

- **Hands over.** "The module behind the slot, a probe pack of 25 cards at
  draft numbers, examples" [read D 2.2].
- **Gate.** "pnpm game; tier 0; an example for every promise; every deliberate
  break caught" [read G]. On failure, back to T3 once [read G].
- **Registered today.** None [counted: RGL].
- **Missing for delve.** `--game` on every command (X1) is built, and `pnpm
  game --game delve` passed at T0 [read WN, T0R]. The promise-example gate
  `engine.promise-examples` waits on D1, not built [read BU 4, R L26, LOG].

### T5 probes

- **Hands over.** "Each fork settled or kept as a named variant" [read D 2.2].
- **Gate.** "each fork has a named measure and direction; at most two forks
  stay open" [read G].
- **In the gate's terms.** The measure and direction are written before
  measuring, and are never win rate. Forks past two take the referee's pick,
  logged. Use share and surprises from the model players are reported. A fork
  that changes the module's state must close here. Work: a job, then four
  model players with tools and two first-timers [read D 2.2].
- **Missing for delve.** Model players with tools are unit Q6, not built
  [read BU 4, LOG].

### T7 the slice

- **Hands over.** One encounter in the browser and its recorded frames [read
  D 2.2], about 15 pictures [read D 7.2].
- **Gate.** "pnpm gfx on the slice; the screen checks of 7.4" [read G].
- **Registered today.** Gates `screen.clipping`, `screen.glyphs`,
  `screen.pending-choice`, `screen.resize-sweep`,
  `screen.words-at-rest-fight` (30 words at rest), and advisory
  `screen.words-at-rest` [read the check files, T].
- **Missing for delve.** The client shell that a second game can use is X5;
  the mechanic panel and its gesture table come with X4 [read BU 4, BU 6].
  The client's input tests that hold L100, L118, L119, L140 to L144,
  B5.13-resize and B5.15-patterns run on the first game's recorded frames
  [read IN].

### T8 page, and what follows

- Stop 1 shows: one encounter in the browser in the picked style; each
  contested rule as two or three playable variants; the text game on the
  probe pack; "Read as"; "Decided in your seat"; three or four styles as
  composed screens; "Not measured"; at most five questions; folded spoilers
  [read D 1.3]. Gate: "the page's links resolve and the play copy serves"
  [read G]. The play copy is N4b, not built [read BU 4, LOG].
- "A new game's theme phase may run. Its Act 1 does not start below weak go"
  [read D 4.4].

## 4. Four Dollars' structures: inherit, or rethink

Caption: the Four Dollars column [read NB, B]; "what binds" [read the source
named]; the reading [judged] unless marked.

| Structure | In Four Dollars | What binds a second game | Reading |
|---|---|---|---|
| Three acts | Three acts of 12 days each: the street, the mob, the cult (NB 1) | B 5.16 asks for "another roguelike three-act structure"; DG A.6 keeps three acts | **Inherit.** The owner asked for it by name. The shape inside an act (three groups, a turn into the weird) is Four Dollars' (L16) and D 6.2 lets a theme have no genre turn. |
| The map | No branching map. A board of leads over days 2 to 11, leads that go cold or sour, one hint symbol per lead, a painted city of five districts in the office (NB 2.11; B 5.7) | The genre premise, "a world map, movement through it" (B 1.2), with no ledger row. Offers exceed what can be taken, a gate as "a promise of the plan" (D 6.5). The parity table's map line must be marked (D 6.6). The run layer is "kept as built" and "a branching map waits for a theme that needs one" (DG A.6, D 11). | **Rethink.** The lead board is Four Dollars' answer, tied to its symbols (a lead's hint symbol is rule 113) and its fiction (leads go cold). Kept, it would make delve read as a reskin. A world you dig down into suggests movement by place or depth. The cost: no run layer behind an interface exists, and run-level plants need a run-layer generator nobody holds (D 4.4) [read]. |
| Hub and days off | Augie's office holds Study and Rest; the Fence is in the city. At most 4 off-duty actions an act, never two days running, none before the first lead; each costs a case (NB rules 109, 110; B 5.14) | Defaults: "four days off an act"; "Upgrade and rest are at the home, in every act"; a scarce action can be opened, read and left (D 6.3). Days off unequal on purpose, no pick-rate target (L128; D 5.2). | **Inherit the home** with upgrade and rest; a shelter fits the genre. **Rethink the count.** "A day costs a case" is the calendar's currency. If the run layer changes, the number of scarce actions is derived from the new layer, not copied as four. |
| Upgrades and removal | Study upgrades 2 cards; removal at the Fence for 75 gold plus 25 each; offered commons and uncommons come upgraded 25% of the time in Act 2 and 50% in Act 3 (NB rules 110, 125 to 127) | Several complementary growth systems, upgrades named among them (L9). Any card shows its upgraded face (L118, D 6.3). The reference's merchant sells a removal (RP 5). | **Inherit upgrades and removal as systems. Rethink their form.** In the genre, crafting is how tools get better, so an upgrade can be a recipe rather than a study. |
| Relics | Common, uncommon, rare and boss relics; a pool of 56; an elite offers a choice of 2, a boss 1 of 3, the Fence sells 3 (NB rules 100, 101, 126; NB 3.1) | L9. Elites pay with better gear, so the risky route pays (L69; B 5.2). 50 to 60 relics, advisory (D 6.5). | **Inherit the system.** Their fiction and names are Four Dollars'. |
| Potion-like items | None [counted: no potion or consumable rule among NB's rules; the one mention of "potion" in `core/src` and `content-noir/src` is the genre glossary's entry in WK] | The reference has potion slots and its merchant sells 3 potions (RP 5). T2 marks that line present or absent with its reason (D 6.6). | **Open.** Consumables are central to the block-world genre (food, light). One could be a growth system or the risk resource. This is a fork. |
| Difficulty tiers | Regular and Hard. Hard's rules 131 to 136 tax routing, a forced elite, attrition, tempo, the play-or-spend split and symbol balance; rule 137 (elite and boss health) is the dial (NB 2.14) | Two settings are enough (L50, example). Tune on Hard (L131). Regular generated from Hard by a small step (L132, a gate, pending Z1). The 25% floor holds every game (D 5.2). | **Inherit the two tiers and the method. Rethink Hard's rules.** At least four of the six taxes act on leads, the case or symbols [counted: rules 131, 132, 135, 136 of NB], which delve will not have. |
| Named tunings | "loose" and "extra loose" (B 5.11), now the variants `base` and `bold-1` (D 5.6) | A direction is built as the asked step and one beyond, both playable (L138). `base` is the bold build; `bold-1` goes one step beyond, never by scaling a number (D 5.6). | **Inherit as is.** It is a harness mechanism, not a design. |
| Card rewards and rarity | 3 cards a reward; 60/37/3 odds; rare pity; a boss offers rares (NB rules 123, 124, 101) | 3 or 4 cards (L6, a default elsewhere); a boss offers only rares and the rare chance rises until one is seen, "part of all the games" (B 5.14); a rarity mark on every face (D 6.3, 6.5) | **Inherit.** The owner extended it to every game in so many words. |
| Enemies | Telegraphed intents; waves; arrivals show intent and act a turn later; a last, harder wave around turn 4 to 6 (NB 1; B 5.4, 5.8) | Intents are the default and a theme may propose enemy decks (L8, a question). Intents are a glyph and a number, a gate (L74). Arrivals wait a turn (L117, D 6.3). | **Inherit intents and arrivals.** Waves and the "around turn five" pressure were the case's fight shape (L75-turn, an example). Delve's pressure is its own. |
| Defining mechanic and risk | The case track: symbols spent onto steps, a second way through; drinking as the risk module (NB 1; D 6.1) | B 5.16 excludes the symbol mechanic. The contract's slots stay: one defining module, an optional risk module that bills at a later turn and writes none of the defining module's state (D 6.1). | **Rethink entirely** [read B 5.16 for the exclusion]. |
| Hand features | Scry with a stacking window; Paired (a card shares a symbol with its left neighbour); a plays-per-turn stop (NB 2.8, 2.9; DG A.6) | Chassis features a game turns off in tuning (DG A.6). Scry's defaults: one panel, stacking, a short pile shuffles (L141 to L144, D 6.3). | **Paired goes with the symbols** [inferred: NB rule 91 defines Paired by a shared symbol]. Scry stays a chassis feature. |
| Health and death | Health carries over, max 70; death restarts the run; heal after a case and after a boss (NB rules 96 to 99, 101) | L7 every game; death restarts (L42, D 6.3); a near-full heal between acts (B 5.14, D 6.3) | **Inherit.** |

## 5. Contradictions and gaps

Each item gives the conflict and the reading I would take. The readings are
[judged].

1. **One villain and a recurring cast.** This stage's brief lists "a written
   story with one villain and a recurring cast" among what binds any YARD game
   [read TB]. D 6.2 says "A second theme
   may have no villain behind its acts, no collectible and no genre turn, and
   nothing here forces one on it" [read D 6.2]. R holds B5.14-villain as a
   Four Dollars example and B5.14-outline as a Four Dollars instruction [read
   R]. CL called gating them on every game the summons mistake again [read CL
   6]. D 2.2 still lists "the villain" among T2's outputs [read D 2.2].
   *Reading:* delve's T2 takes defaults 4 (one villain) and 5 (recurring
   people with wants), and also 8 (cutscenes at the seams) and 10 (an
   optional step that pays), which the same brief binds. Taking a default is
   always allowed, so the binding reading and D agree in practice; a drop is
   not open to delve on these four. D 6.2 should move them to its gates for
   any story (`check.md` §3.3).
2. **The rarity mark: gate or guideline.** B5.14-rarity-shown is a kept
   instruction scoped to Four Dollars; D 6.5 gates "Rarity shown" for any
   game; D 1.5 says "the rules are guidelines" loosens the rarity rows; the
   row carries an other reading [read R, D 1.5, D 6.5]. *Reading:* a gate.
   The sentence about the mark is flat ("card rarity should have a visual
   indication"); "guidelines" was said about which cards are rare; and a mark
   on every face is gate kind 3, the screen shows every state [read B 5.14,
   D 1.5].
3. **Three growth systems at T3.** `graph.ts` gates T3 on "three or more";
   `targets.ts` classes it `invented`, advisory; the registry refuses a gate
   on an invented target; the owner said "a couple" [read G, T, REG, H2 note
   1]. *Reading:* T3 must name at least two complementary growth systems; a
   third is advisory.
4. **Two meanings of "system".** L9's growth systems are ways a run grows
   (deck, upgrades, relics) [read R]. D 5.5's "systems that multiply" are
   damage channels in a fight, measured by the lab [read D 5.5]. *Reading:*
   `plan.ts` names both lists, separately.
5. **Systems that multiply: one game or all.** R scopes L122 to Four Dollars
   as a complaint, with an other reading that it is part of the philosophy;
   D 5.5 holds it for every game; this stage's brief lists it as binding [read
   R, D 5.5, TB]. *Reading:* every game, as part of the philosophy of L124 and L125.
6. **No clock against nights to survive.** L75 is a Four Dollars instruction,
   a chassis default elsewhere, gated where the plan keeps it [read R, D 6.3,
   D 6.5]. The binding reading of the theme names "nights to survive" [read
   TB]. D 1.5 names this case: "A conflict (a theme about a countdown against
   the no-clock default) is a logged reading with both variants kept, never a
   silent win for the old row" [read D 1.5]. *Reading:* the default variant brings night as pressure
   from who is in the room, arriving around a time and never on an announced
   turn, the shape the owner gave in B 5.4; a variant with a visible cycle is
   built beside it; the owner picks at stop 1.
7. **The style anchors have no delve values.** `art.vibrancy-and-busyness`
   runs at T6 on any game and reads the accepted screens and the picked
   style's floor from `references/<game>.json` [read the check file, AR].
   Delve has neither until stop 1 [inferred: from AR]. A world of blocks is
   edge-dense by nature [judged]. *Reading:* at T6 the busyness line comes from
   the measured references of the genre's look, with Four Dollars' line
   printed beside it and the choice logged; the screen the owner accepts at
   stop 1 becomes delve's anchor.
8. **The named style.** AR's `named` field is "the style the owner named, in
   the owner's words" [read AR]. The owner named Minecraft, and the binding
   reading takes none of its textures or interface look [read B 5.16].
   *Reading:* the named style is the block-world genre's look read across
   several games and measured, with no one game's textures carried.
9. **Thirty words on the fight screen.** `screen.words-at-rest-fight` gates
   any game at 30 [read the check file, T]. R scopes L108 to Four Dollars as a
   verdict; CL said by 1.5 it is "an anchor, not a gate at 30"; D 0.3 row 4
   calls it "held as an anchor" [read R, CL section 4 row 12, D 0.3]. *Reading:* keep 30 as
   delve's gate. L74 (few words) is every game and kept, and 30 is the only
   count the owner accepted. Log it under "Decided in your seat".
10. **The 25% floor.** L53 is an every-game owner number, and its other
    reading scopes it to Four Dollars; D 5.2 keeps the floor for every game
    and carries Hard's centre to a new game as advisory [read R, D 5.2].
    *Reading:* D's. The floor binds delve; the centre waits for a person's
    verdict on delve.
11. **B 5.16's rows: one is scoped to the wrong game.** T0's intake wrote
    LN1 to LN5, all scoped `game:delve` [counted: `scope` and `date` fields of
    R]. LN5's rule is "In Four Dollars, figures idle lightly, react when hit
    and move when they attack", from the owner's "better animations for the
    detective game" [read R LN5]. *Reading:* LN5 is a Four Dollars direction
    and a default for later games (item 12); its scope belongs to the
    harness's ledger, asked of the harness (`T1-ln5-scope`). The rows that are
    delve's, LN2 and LN3, wait on T3 for checks not yet written; tripwire 18
    holds them meanwhile [read R, D 10].
12. **Motion has no check.** B 5.16 asks for idle, hit and attack motion; D
    7.4 says "Motion and sound: Not measured in the first build"; D 11 lists
    "the motion measures" among what the second game teaches; L39 keeps paper
    dolls with a few poses [read B 5.16, D 7.4, D 11, R]. The kickoff already
    asked for "fully illustrated and animated games", in the plural, though
    the rows split from it (L13-story, L13-style) keep only the order [read OL
    L13, R]. The first game's catalog gives each enemy idle, attack and hit
    poses, but the art check counts only an idle for a game whose art table is
    its content [read EP, AG]. *Reading:* delve's pose list has idle, hit and
    attack from the start, the art check's list for delve counts all three,
    and the page says "motion: not judged" until a measure exists.
13. **The genre premise has no row.** B 1.2's "a world map, movement through
    it" has no every-game row [counted: no row's quote holds "world map"]. DG
    A.6 calls the lead board "the owner's own ask for the genre", but that ask
    sits in B 1.4, the first game's section [read DG A.6, B 1.4]. *Reading:*
    the premise binds every game; the lead board is Four Dollars' answer to
    it.
14. **Delve is not the rehearsal it replaces.** BU 6's rehearsal is one act,
    about 30 cards, 8 encounters and 40 pictures, with a theme the session
    picks; the second game was to start from a fresh session with `yard new`
    once every unit had landed [read BU 6, D 11]. B 5.16 puts delve in the
    rehearsal's place, run by hand, each hand-run stage logged [read B 5.16].
    *Reading:* delve does the rehearsal's job first (T0 to J2, with X4 fitted
    at its T3), then goes on to three acts.
15. **Act 1 waits on the go line.** "A new game's theme phase may run. Its
    Act 1 does not start below weak go" [read D 4.4]. Q4b, which reads the go
    line, has not landed [read LOG]. *Reading:* plan delve's theme phase
    freely and treat its Act 1 as blocked on Q4b.
16. **Holders lag the code.** R1 landed in `a73326c6`, yet L5 and L80 are
    pending on R1; U0's step 4 landed in `87683cfe`, yet L94 is pending on U0
    [read LOG, R]. Y1 landed, and nine rows stay pending on it because the
    scaffold has no example for their defaults (one enemy, no rare, no
    introduction): L8, L24, L42, L50, L109, B5.14-office, B5.14-rarity-boss,
    B5.15-shuffle-marks, and L16 [read WN]. D2's rows were rebound when it
    merged [read WN, R]. *Reading:* table 1 reports the code.
17. **Enemy decks against the glyph gate.** L8 leaves enemy decks to the
    design stage [read R]. `screen.glyphs` requires every intent to be a glyph
    and a number [read the check file]. *Reading:* compatible. An enemy that
    plays cards still shows what it will do as a glyph and a number. T3 says
    so if it proposes enemy decks.
18. **The genre glossary names the reference's words.** WK names shared
    behaviours by Slay the Spire's terms (Strength, Dexterity, Vulnerable,
    Weak, Frail, Poison) so a wiki can say "familiar as" [read WK]. *Reading:*
    delve's cards and statuses use delve's own words; the wiki may point to
    the familiar term only as a mapping (L107).
19. **One face for each enemy, and recoloured tiers.** "Every new monster
    needs a new skin" is every game, with a likeness measure that lists pairs
    closer than the closest accepted pair [read R B5.14-skin, D 6.2]. The genre
    often shows a stronger creature as a recolour [judged]. *Reading:* a
    stronger version is a new enemy and gets its own picture.
20. **Counts follow the run layer.** L44's size is scoped to Four Dollars;
    D 6.5's counts (about 100 cards, 50 to 60 relics, about 35 encounters, 25
    enemy types, 3 bosses) are advisory for any game [read R, D 6.5].
    *Reading:* delve starts from those counts and re-derives encounter counts
    from its own run layer.

## What this means for the later stages

- **T2** writes the five story gates' data and decides the ten method
  defaults one by one. For delve, taking defaults 4 and 5 satisfies the
  binding reading (section 5, item 1). It marks all 15 parity screens, with the map,
  the merchant's potions and the rest site needing real reasons if absent. It
  names the home (upgrade and rest), the place of the shop, and the world's
  places for coverage. Its gates read delve's bible as written; they read the
  telling between cases only once the harness lists delve in the story
  checks' table. [inferred: from sections 3 and 5]
- **T6** needs T1's 40 references measured for hue, chroma and edge, recorded
  as `references/delve.json`. It shows treatments that differ in dominant hue
  and prints each one's red-plus-orange share. It logs where its busyness line
  came from. [inferred: from section 3, T6, and section 5, items 7 and 8]
- **T3** is where the contract is fitted (X4), against Four Dollars' case
  track and delve's mechanic. `plan.ts` names at least two growth systems and,
  separately, the damage channels that multiply. It states `secondWay` or not,
  and a risk module or none. Tripwire 18 compares delve's glossary with Four
  Dollars'. [inferred: from section 3, T3, and section 5, items 3, 4 and 14]
- **T4, T5, T7** run by hand today: D1, Q6, X5 and N4b are not built; X1 and
  Y1 are. Each hand-run stage is logged as such, as B 5.16 asks. [inferred:
  from section 3]
- **Bold by default against the first game's lint 22.** Its authoring lints
  are tests in its own package, and lint 22 refuses any card or relic that
  grows the player without limit inside an encounter, while L125, every game,
  removes a cap kept only for safety, by a default pending on E3 [read LNT, R
  L125]. *Reading:* E3 does not carry lint 22 into delve's lints as it
  stands. [judged]
- **Act 1** waits on the go line. Until Q4b lands, the time is better spent on
  probes and the slice. [inferred: from section 5, item 15]
- **Bold by default holds from the first card.** A spike in every deck, no cap
  for safety, scaling that multiplies, enemies that grow by act, tuned on Hard
  [read R L122 to L125, L131; D 5.5]. T3's growth systems and channels are the
  first place this is decided. [inferred]

## Forks, and what settles each

1. **The run layer.** The lead board as built, or movement through a world
   (a branching map, a descent by depth, or another). *Settled by:* T2's
   world and its map line in the parity table, then T3's plan. Measure at T5,
   named before measuring: whether the choice between places changes the
   route a one-archetype deck takes (the shape of L23), and that offers exceed
   what can be taken (L22). If both are built, the owner picks at stop 1.
   [judged]
2. **Night against no clock.** Pressure that arrives around a time, or a
   visible cycle. *Settled by:* both variants built and logged (D 1.5); at T5,
   the share of fights in which night changed the player's line; the owner at
   stop 1. [judged]
3. **What decides a turn.** The mechanic must make a turn's decision differ
   from "play cards for energy against shown intents" and from "fill steps by
   spending matching symbols". *Settled by:* T3's three drafts each state the
   turn's central decision in one sentence; tripwire 18's glossary comparison;
   at T5, the model players' reports of what decided their turns, counted.
   [judged]
4. **Consumables.** Present as a system, as the risk resource, or absent with
   a reason. *Settled by:* T2's parity line for potions and T3's plan; at A5,
   the lab's value of a consumable against a relic. [judged]
5. **A risk resource.** One or none. If one, it bills later and writes none of
   the defining state (L62, by the contract). *Settled by:* T3; at A3, risk
   cards' lab value against peers of the same cost (D 6.5, advisory). [judged]
6. **A second way through.** Whether the mechanic alone can finish an
   encounter. *Settled by:* T3 declares `secondWay`; if declared, the
   ways-through gate and the A5 ablation apply (D 6.1, D 6.5, D 2.2). [read D
   6.1; judged that it is a fork]
7. **Upgrades as crafting.** A study-style upgrade or a recipe. *Settled by:*
   T3's growth systems; at A5, the value of an upgrade against a relic, the
   measure C2 uses on the first game (D 4.4). [judged]
8. **Hard's rules.** Which of delve's skills Hard taxes. *Settled by:* A1's
   rules; the measure that Hard widens the expert's lead over greedy play,
   Four Dollars' Fork 12 (NB 2.14). [judged]
9. **Who the villain is.** One villain and a recurring cast bind delve (B
   5.14 and this stage's brief), so "dropped with a reason" is not an option;
   what stays open is whether the villain is a person or a force a person
   serves. *Settled by:* rule 4's graph check (every boss has an edge to the
   villain) and T2's judges; the owner at stop 1. Corrected after the
   independent check (`check.md` §3.3). [judged]
10. **The busyness anchor.** From the genre's references or from Four
    Dollars' accepted screens. *Settled by:* T6's measures on both lines; the
    owner's acceptance of a delve screen at stop 1. [judged]

## Not reached

What this file left unread or unrun [read: this unit's notes,
`yard/runs/delve/notes/T1-r1p0-unit-7-engine.md`]:

- No web reading; the subject was the repository only.
- For "default (file exists)" I checked the file exists, not that it does what
  the row's example says.
- `yard check` was not run: it writes `run/verdicts/`, which is the
  harness's. `yard ledger check` was run, and wrote nothing.
- The 2.8 grade's text was read only where D 5.2 and D 4.4 quote it.

## References

Paths are from the repository's root. A path marked (yard-trunk) was read on
the harness trunk; the rest were read in this worktree.

| # | Code | Title | Where | Used for |
|---|---|---|---|---|
| 1 | B | The YARD brief | `docs/yard/BRIEF.md`, 1.1 to 6 | Every owner ruling, the maintainer's readings, B 5.16 |
| 2 | D | The harness design | `docs/yard/harness/DESIGN.md` (yard-trunk), 0.3, 0.4, 1.1 to 1.5, 2.2, 4.4, 5.2, 5.5, 5.6, 6.1 to 6.7, 7.1 to 7.6, 10, 11 | Marks and scope, stage gates, bold, chassis defaults, story rules, art and screen checks, tripwires |
| 3 | BU | The build plan | `docs/yard/harness/BUILD.md` (yard-trunk), 0 to 6 | Units, waves, the rehearsal, X4 |
| 4 | DG | The generic design | `docs/yard/harness/design-generic.md` (yard-trunk), A.1, A.2, A.6 | The mechanic contract, what stays tied to the first game |
| 5 | CL | The design checked against the ledger | `docs/yard/harness/DESIGN-check-ledger.md` (yard-trunk), findings 6 and 7, section 4 and 5 tables | The first game's shape gated on every game; the 30-word anchor |
| 6 | OL | The owner's ledger | `docs/yard/harness/owner-ledger.md` (yard-trunk) | Source marks of each row; each row's words and holder, read row by row |
| 7 | G | The stage graph | `yard/harness/graph.ts` (yard-trunk) | Stage order, gates, edges, fail paths |
| 8 | R | The ledger as data | `yard/harness/ledger/rows.json` (yard-trunk) | Every row's mark, binding, scope, holder |
| 9 | SC | The row type | `yard/harness/ledger/schema.ts` (yard-trunk) | Holder kinds, marks |
| 10 | LC | The ledger check | `yard/harness/ledger/check.ts` (yard-trunk) | How pending rows are read |
| 11 | H2 | H2's notes | `yard/harness/ledger/H2.notes.md` (yard-trunk) | The growth-systems refusal, the hard-centre split |
| 12 | T | Targets | `yard/harness/targets.ts` (yard-trunk) | Source class of each target; growth systems, reward size, word budget |
| 13 | REG | The check registry | `yard/harness/checks/registry.ts` (yard-trunk) | What a gate may rest on |
| 14 | CF | The guarded list | `yard/harness/check-files.txt` (yard-trunk) | Which files hold checks |
| 15 | SR | The story check runner | `yard/harness/checks/story/run.ts` (yard-trunk) | Gate or advisory by rule kind |
| 16 | SM | The spine check | `yard/harness/checks/story/spine-must.check.ts` (yard-trunk) | Rule 2's row and stages |
| 17 | WF | The fight-screen word check | `yard/harness/checks/screen/words-at-rest-fight.check.ts` (yard-trunk) | The 30-word gate on any game |
| 18 | VB | The vibrancy and busyness check | `yard/harness/checks/art/vibrancy-and-busyness.check.ts` (yard-trunk) | The T6 band and its anchors |
| 19 | CK | All check files | `yard/harness/checks/**` (yard-trunk) (29 files) | Ids, classes, stages, rows |
| 20 | PL | All plant files | `yard/harness/plants/**` (yard-trunk) | Which checks have plants |
| 21 | AR | Art check rules | `yard/tools/art/check/rules.ts` (yard-trunk) | The fields of a game's references file |
| 22 | RF | Art references folder | `yard/tools/art/check/references/` (yard-trunk) | Only Four Dollars has a file |
| 23 | PJ | The parity data | `yard/harness/reference/parity.json` (yard-trunk) | 15 screens to mark at T2 |
| 24 | RP | The parity table | `docs/yard/research/reference-parity.md`, section 5 | The reference's screens: map, merchant, potions |
| 25 | NB | Four Dollars' mechanics bible | `docs/yard/noir/bible/01-mechanics.md`, 1, 2.8 to 2.14, 3.1, 3.2 | Four Dollars' structures |
| 26 | WK | The genre glossary | `yard/packages/core/src/wiki.ts` (yard-trunk) | Familiar names; the only "potion" in source |
| 27 | D2N | D2's notes | `yard/notes/harness-D2.notes.md` (yard-trunk) | The story checks' state and split |
| 28 | LOG | Trunk history | `git log` of the trunk worktree at `de8dadf0` | Which units landed |
| 29 | ST | Trunk status | `git status` of the trunk worktree | D2's uncommitted files |
| 30 | LS1 | Missing files | `yard/harness/cmd/` (yard-trunk) and `yard/packages/core/src/` listings | No `new.ts`, no `mechanic.ts` |
| 31 | GP | Source search | `yard/packages/core/src` (yard-trunk) and `content-noir/src`, searched for "potion" and "consumable" | Four Dollars has no consumables |
| 32 | TB | This stage's brief | Given to stage T1 by the workflow, not a repository file | The maintainer's binding reading of B 5.16 and its list of what binds any game |
| 33 | FH | Writing a roguelike's story so it survives the next game | `docs/yard/noir/story-v2/for-the-harness.md` | The twelve story rules and their checks; rule 10, an objective always pays |
| 34 | WN | The new wave's integration record | `yard/notes/harness-wave-new.md` (yard-trunk) | X1, Y1, D2 and L1 merged; rows rebound; nine rows still pending on Y1 |
| 35 | LCK | The ledger check, run | `pnpm yard ledger check` in `yard` (yard-trunk) at 90876505 | 202 rows; holders and pending units; it writes nothing |
| 36 | RGL | The registered checks | `yard/harness/checks/registry.ts` (yard-trunk), read through `openHarness` at 90876505 | Each check's class and stages, T2 to T8 |
| 37 | RN | The run's late notes | `yard/runs/delve/late-notes.md` (yard-trunk) | LN6 to LN10, the maintainer's rows |
| 38 | AG | The art check's games | `yard/tools/art/check/game.ts` (yard-trunk), `check/record.ts` | One idle an enemy for a content game; only the first game's references recorded |
| 39 | EP | The client's art catalog | `yard/packages/client/src/shared/assets/catalog.ts` (yard-trunk) | Idle, attack and hit poses for each enemy |
| 40 | IN | The client's input specs | `yard/packages/client/gfx/input/` (yard-trunk) | The rows the browser tests hold, on the first game's frames |
| 41 | LNT | The first game's lints | `yard/packages/content-noir/test/lints.test.ts` (yard-trunk) | Lint 22 |
| 42 | T0R | T0's result for delve | `yard/runs/delve/results/T0/r1/p0.json` (yard-trunk) | The pack's proofs; the rows intake wrote |

Reference count: 42 [counted: rows of this table].

## Belongs to one game

Caption: Four Dollars and Slay the Spire terms [read the source named]; the
Minecraft categories [read B 5.16]; the Minecraft examples [judged: general
knowledge, not read here; other T1 briefs check them].

| Term | Whose | Source | Generic word to use |
|---|---|---|---|
| Four Dollars (title) | Four Dollars | B 5.14 | delve's own title |
| Augie, Dot, Ida Pruitt, the Ragman, the Mayor | Four Dollars | B 5.7, 5.14 | delve's own cast |
| Harrow and its five districts; Augie's office; the Athenaeum | Four Dollars | B 5.7, 5.14 | the home; the map; a place |
| The Fence | Four Dollars | NB 2.11 | the shop |
| Study | Four Dollars | NB 2.11 | upgrade |
| The case, steps, beats, cracking the case | Four Dollars | NB 1 | none: B 5.16 excludes the mechanic |
| Boot, lens, lips, key, book; wild; Hunch; spend | Four Dollars | NB 2.1 | none |
| Paired | Four Dollars | NB 2.9 | none |
| Leads, going cold, souring, the red pencil, walking the beat | Four Dollars | NB 2.11 | a choice on the map |
| Drunk, drinks, Hangover, refusing at ten | Four Dollars | NB 1, NB 2.14, B 5.3 | a risk resource, if any |
| Grit, Spit on Your Hands, Mean Drunk, Exposed, Shaken | Four Dollars | B 5.8, 5.10 | delve's own words for an attack bonus, a takes-more and a deals-less status |
| The ritual at the mirror; the burned notebook; the occult turn | Four Dollars | B 5.14 | delve's own collectible and turn, if any |
| Pulp-cover gouache (style B); the rain | Four Dollars | B 5.1 | delve's own style and weather |
| Slay the Spire, the Spire | Slay the Spire | B 1.2 | the reference game |
| Ascension | Slay the Spire | B 5 | a difficulty tier (Hard) |
| Neow | Slay the Spire | RP 5 | the run's opening choice |
| Demon Form | Slay the Spire | B 5.10 | a lasting power that grows every turn |
| Adrenaline | Slay the Spire | B 5.14 | an always-welcome card |
| Twin Strike | Slay the Spire | B 1.4 | a multi-hit card |
| Burning Blood, Singing Bowl, Frozen Eye | Slay the Spire | NB 3.1, RP 5 | a starting relic; a relic |
| Strength, Dexterity, Vulnerable, Weak, Frail, Poison | Slay the Spire (the genre's familiar names) | WK | delve's own words; the wiki maps them (L107) |
| Minecraft (the name) | Minecraft | B 5.16 | the block-world genre |
| Its creatures, characters, textures, interface look and music | Minecraft | B 5.16 | delve's own |
| Creeper; Steve, Alex; Enderman; the Ender Dragon; the Wither | Minecraft | judged | delve's own creatures and hero |
| The Nether, the End | Minecraft | judged | a deeper place, named by delve |
| Redstone | Minecraft | judged | a circuit, named by delve |
| The grass-block texture; the hotbar and the crafting grid's look | Minecraft | judged | delve's own blocks and interface |
