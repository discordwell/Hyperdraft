# The harness, designed from the code outward

2026-12-06. One of three designs written alone. This one starts from the
workspace: what must be true of `yard/` for a second game to be content, a
theme and one mechanic module, and builds the stages, players and gates on
that.

Read with: `owner-ledger.md` (rows L1 to L144, P1 to P18, principles 1 to 16),
`audit-tools.md`, `audit-process.md`, `audit-players.md`. A threshold marked †
is a starting value. "The reference player" is the strongest player the
harness has for the game (section 3).

## The design in one page

1. **A game is four things.** Content (data), words (data), a theme (bible,
   style, art, sound, skin) and at most two mechanic modules (code): the
   defining mechanic and the risk resource. Everything else is shared.
2. **Content stays TypeScript.** The schema a generator targets is the
   `Content` type, the authoring kit and one function, `checkGame(game)`, that
   returns a list of faults with a path and a code each. No JSON Schema.
3. **One contract carries the defining mechanic.** The case track and
   drinking move behind it. Core keeps the chassis every deckbuilder has. The
   run layer (days, a board of offers, scarce days off) stays as built.
4. **Rules text comes from the code.** Every chassis feature, operation and
   mechanic module carries its rule sentences and their played examples. The
   rulebook, the manual and the wiki are generated from those. The bible stops
   being a source of rules.
5. **One command says what is done:** `pnpm yard status --game <id>`. It reads
   every gate's last result at this commit and lists what is missing, row by
   row.
6. **A second, tiny game lives in the workspace for good** (`games/toy`,
   generated with planted answers). Every tool must run on it. That is how
   "generic" stays true, and it is also the players' acceptance test.
7. **Players come before numbers.** A deck lab, a build search and model
   players find the game's strong lines. No tuning stage starts until the
   players pass seven tests. Tuning reads the reference player on Hard first.
   Regular is generated from Hard.
8. **Shape before numbers, all acts rough before any act fine.** Cards,
   statuses and scaling are judged first, by lints and by the lab. Fight sizes
   follow. The economy is last.
9. **A stop is a build to play.** The owner types one line. The default stops
   are the theme, Act 1 and the finished game. With no stops the same pages
   are written and the run goes on. Deploys are still confirmed.
10. **Every ledger row is data with a holder.** Briefs, lints, evals and stop
    pages are generated from the rows. A test fails when a row has no holder.
11. **The harness's first user is Four Dollars.** Its remaining work (the card
    rework, whole-run tuning, loose and extra loose) runs through the harness's
    own stages. The second game starts after that.

## A. The workspace

### A.1 What must be true, and the smallest change that makes it true

| # | Must be true | Today (audit-tools) | The change | Size | Proof |
|---|---|---|---|---|---|
| A1 | One trunk holds the newest copy of everything. | Four branches each hold work the others lack; three changed core. | Merge `yard-core2`, `yard-hub`, `yard-wiki`, `yard-screen` once their runs end. Re-record the trace digest and the frames. | M | `pnpm game`, `game:soak`, `gfx`, `wiki:check` pass at the merged head. |
| A2 | Every command takes a game. No shared package imports a game. | `NOIR` on 42 lines of the sim; 24 client files import `noir`; no command takes a game. | A manifest per game (`games/<id>/game.json`), one resolver, `--game` on every command, a build alias for the client. A lint: nothing under `packages/` imports a game package. | M | Noir's trace digest is unchanged. The lint passes. Every command runs on `toy`. |
| A3 | A generator gets a fault list it can fix from. | Lints are test cases in `content-noir/test`. | `@yard/lint`: `checkGame(game): Fault[]`, each fault `{ code, path, message, row }`. The integrity checks, lints 3 to 25 and the new lints of section 4 move in. Lint 22 is deleted. | M | Every lint has a planted-fault test. Noir's faults are listed and each is true. |
| A4 | A game's words are data. | English literals in `core/src/text`, `protocol/src`, the client. | `Content.words`: names for statuses, piles, screens, actions, the hero, the days off. Text code reads the table. | M | Noir's rendered text is byte-equal before and after. `toy` shows other words. |
| A5 | Small sets belong to the game, and story terms leave core's types. | Archetypes, the detective's poses, weapons, plate keys, the speaker `augie` and the four statuses are closed types in core. | They become content tables. A status picks its behaviour from a fixed list in core (bonus to hits, bonus to Block, takes more, deals less, gains less Block, damage over time, thorns, and the rest of the wiki's canonical list). | M | Trace unchanged. `toy` has five statuses. |
| A6 | The defining mechanic is a module. | Its data, state, action and screen part live in core's types. | The mechanic contract (A.2). The case track, symbols and drinking move behind it. | L | Trace unchanged. The 385 frames draw the same. `toy` runs its own small mechanic. |
| A7 | Rules text is generated. | 185 numbered rules written by hand in the bible, cited 1,053 times in core. | Rule entries beside the code (A.3). Noir's numbers are kept as aliases, so no citation changes. | M | Noir's wiki has the same rules and all links resolve. `toy`'s rulebook is generated with no bible. |
| A8 | A scaffold makes a game that compiles and plays. | Nothing. | `pnpm yard new <id> "<theme>"` (A.4). | S | The new game passes `pnpm game --game <id>` before any agent has written a line. |
| A9 | Art and audio are keyed by a manifest the content generates. | About 2,500 lines of noir scene and people data sit inside `tools/art`; four packet readers. | The game owns its scene, people and hub tables. One packet format, one reader. `yard art check` and `yard audio check` give a verdict. | M to L | Noir's catalog regenerates the same set of keys. The hue check fails the 126 images set aside on 2026-12-03. |
| A10 | The client is a shell plus a skin. | 105 of 184 client files name a noir word; run screens are noir by name. | Shell: session, timeline, stage, layout, shared UI, audio engine, hooks, the frames runner, generic run and hub screens. Game: skin values, glyphs, asset tables, one mechanic panel, hub layout data. | L | Noir's frames draw the same. `toy` builds and passes `pnpm gfx` with drawn stand-ins. |
| A11 | One command says what is done. | Seven commands, each alone; none reads a balance target. | `pnpm yard status` (A.5). | S | It exits 1 on noir today and names the open rows. |
| A12 | A variant is a file, and the browser can load it. | Overrides stop at the sim. | `games/<id>/variants/<name>.json`: a list of `path=value` overrides. The resolver applies it; the save's content hash names it; the shelf build makes one folder a variant. | S | Two variants of noir are served side by side. |

### A.2 The mechanic contract

`packages/core/src/mechanic.ts`. A game lists its modules in
`Game.mechanics`. One has the role `defining`, one may have the role `risk`.

```ts
export type Mechanic<S, CardData, EncData, View> = {
  readonly id: MechanicId;
  readonly role: "defining" | "risk";
  // Data the module adds to content, and the check that reads it.
  readonly check: (game: Game) => Fault[];          // card facets, encounter facets, tuning
  readonly tuning: Readonly<Record<string, Json>>;   // defaults; overridable by path
  // State and flow. S is plain JSON and lives in the save.
  readonly init: (game: Game, enc: EncData, run: RunState) => S;
  readonly legal: (es: EncSim, s: S) => readonly MechAction[];
  readonly apply: (es: EncSim, s: S, a: MechAction) => void;
  readonly hooks: Partial<Record<"turnStart" | "turnEnd" | "cardPlayed" | "cardDrawn" | "enemyDefeated", (es: EncSim, s: S) => void>>;
  readonly canPlay?: (es: EncSim, s: S, card: CardUid) => boolean;
  readonly won: (es: EncSim, s: S) => boolean;       // the second way through
  readonly progress: (s: S) => number;                // 0 to 1; a lint reads it (no penalty lowers it)
  // Vocabulary: operations, triggers, static modifiers, counts, conditions, each with its text.
  readonly vocabulary: Vocabulary;
  readonly rules: readonly RuleEntry[];               // A.3
  // What a player may see, and what the tools read from that.
  readonly observe: (es: EncSim, s: S) => View;
  readonly narrate: (view: View, words: Words) => string;      // the text game
  readonly features: (view: View) => Readonly<Record<string, number>>;  // the leaf and the drafter
  readonly frameTags: (view: View) => readonly string[];       // the frames recorder
};
```

- A card carries module data in `CardDef.mech[moduleId]`. Noir's symbols are
  the case module's card data. An encounter carries `EncounterDef.mech[...]`:
  noir's steps, goals and rivals.
- Actions gain one kind, `{ t: "mech", id, payload }`, and `endTurn` carries
  `mech: Record<MechanicId, Json>` (noir's spend).
- The client side of the contract is one component per module,
  `games/<id>/skin/panel.tsx`, drawn in the fight screen's mechanic slot, with
  its own staging gestures.
- `mechanic:check` (in `pnpm game`) holds every module to the contract: state
  round-trips as JSON, `observe` leaks nothing hidden (twins test), every
  operation has text, every rule entry has an example, `features` and
  `frameTags` are present, `progress` never falls on a penalty effect.

A second game writes its modules against this contract. That is the only
engine code a game owns. If a theme needs a chassis feature core lacks (a new
status behaviour, a new operation any game could use), it is added to core
with a rule entry and an example, and every game gets it.

### A.3 Rules as entries beside the code

```ts
export type RuleEntry = {
  readonly id: RuleId;                 // "draw.shuffle", "case.spend-limit"
  readonly alias?: number;             // noir's bible number, so old citations resolve
  readonly text: (w: Words, t: Tuning) => string;   // what is true now, at most 45 words
  readonly exact: boolean;             // true where order or timing changes a plan
  readonly stacks?: true;              // needs an example that uses it twice
  readonly examples: readonly ExampleId[];
};
```

- Chassis entries live in `packages/core/src/rules/`. A module's entries live
  in the module. A game's rulebook is the entries its content can reach: the
  operations its cards use, the features its tuning turns on, its modules.
- `wiki:check` fails an entry with no passing example, an `exact` entry whose
  example does not show the order it states, and a `stacks` entry whose
  example does not use the mechanic twice with the second use adding to the
  first.
- Card, relic and intent text stay rendered from effects, as now.

Why: the first game's rules were written in a design document, then built.
Scry "stacked" in rule 87 and did not stack in the engine for four days. A
rule that lives beside its code and cannot ship without a played example
cannot drift that way.

### A.4 Where a game lives

A new game is one folder. Noir stays where it is and its manifest points
there; moving it buys nothing.

```
yard/games/<id>/
  game.json        id, title, the theme sentence, stops, paths, the art run folder, the local play port
  brief.md         the owner's words about this game, dated, with the reading of each
  bible/           premise.md, story.md, mechanics.md (prose), plan.ts (the decisions tools read)
  content/         the content package @yard/game-<id>: cards/, relics/, act1..3/, story/, city/, words.ts, economy.ts
  mechanics/       the defining mechanic and the risk resource, against the contract
  examples/        executable examples for its rules and its wiki
  wiki/            glossary.ts (each word mapped to the genre's word, or declared new), differ.md
  style/           references/ (real examples, measured), packet.md, palette.json
  art/             subjects/*.json, scenes.ts, people.ts, hub.ts, cuts.ts; finals go to art-runs/yard-<id>/ (LFS)
  audio/           cues.ts, patches.ts, music.json
  skin/            skin.ts, glyphs.ts, panel.tsx, cast.gen.ts, hub.layout.json
  players/         strategy.json, claims.jsonl, briefs/ (generated), playtests/
  evals/           targets.ts (only what differs from the harness's), results/, card-table.tsv
  variants/        base.json, bolder.json, and any the owner asks for
  deals/           <id>.ts, one a deal: a gift with a catch a player takes for a whole run on Hard; index.ts lists them in the order offered
  ledger/          decisions.tsv, changes.tsv, stops/<n>/index.html
  notes/           one notes file per stage
  status.json      written by the harness; read by `yard status`
```

`plan.ts` is the part of the bible that tools read: the archetypes, the growth
systems, the defining mechanic's id, the content counts, the encounter shapes
per act, the places of the hub. Prose explains it. Lints read the data, never
the prose.

`pnpm yard new <id> "<theme>"` writes this tree from templates, with a stub
content package (a starter deck of chassis cards, one encounter, an identity
mechanic) that compiles, plays in the text game and draws in the client with
shapes for art.

### A.5 The one command

The shape of its output (the figures here are made up):

```
$ pnpm yard status --game noir --for act1
gate            result   at        ran
content:check   FAIL     f06d5578  3 faults: cap.job (2), spike.per-archetype (1)
game            ok       f06d5578  18 s
players:ready   FAIL     f06d5578  test 3: reference beats shipped expert +4 ± 6 (needs +15)
eval:hard-win   waits    -         needs players:ready
census          FAIL     f06d5578  12 cards never played by the reference player
art:check       ok       f06d5578  459 of 459 keys
gfx             ok       f06d5578  385 frames, 0 new findings
...
rows not held: 0 of 162.   open asks: 2 (gameplay -> client).   act1: NOT DONE (4 gates)
```

- `--for theme | act1 | final` picks the gates of a stop. Exit 0 means that
  stop's page may be written.
- A gate's result is stored in `evals/results/<gate>.json` with the commit,
  the content hash, the command and the machine load. A result from another
  commit shows as stale. `--run` runs what is stale, one heavy job at a time.
- Completeness is a census, not a list someone keeps: every content row needs
  rendered text, a wiki page, a picture, a frame, and to have fired in play by
  the reference player on Hard.

### A.6 What stays tied to the first game's shape

| Kept as built | Why |
|---|---|
| The run layer: days, a board of offers, a cap on encounters, scarce days off (upgrade, heal, shop). | It is the owner's own ask for the genre ("They can't chase everything", "a fixed number of non-encounter actions"). A game renames it through `words`. A branching map waits for a theme that needs one. |
| Three acts, Regular and Hard. | L16, L50. |
| Intents shown a turn ahead, waves, arrivals, summons. | L8's default, L117. |
| A side-view stage: the hero left, the room right, a painted plate behind. | L39. One staging model keeps the art tools and the frames runner shared. |
| Scry, the window, Paired, the plays-per-turn stop. | Chassis features. A game turns one off in tuning. |
| English text. | No ask for another language. |
| Noir's paths, its rule numbers in comments, its noir-specific input specs. | The manifest points at them. Moving them changes nothing a player sees. |

## 1. Starting a game, the stops, and running alone

### 1.1 What the owner types

```
/yard-game A lighthouse keeper on a drowned coast in the 1890s. Three winters, each stranger than the last.
/yard-game --stops none <theme>
/yard-game --stops act1,final <theme>
```

`/yard-game` is a project skill (`.claude/skills/yard-game/SKILL.md`). It tells
the coordinating session to run `pnpm yard new`, then to ask `pnpm yard next`
what can start, launch those stage workflows, and repeat. The default is
`--stops theme,act1,final`.

Nothing else is asked. Questions the harness has go on the stop page with the
answer it will take if nobody replies (L40, L63).

### 1.2 What a stop shows

A stop page is generated (`pnpm yard stop <n>`) into `ledger/stops/<n>/`. It
always opens with the play link, because the owner corrects what they can
play, not what they are asked (audit-process finding 2).

| Stop | Reached after about | The page holds |
|---|---|---|
| The theme | 6 hours | One encounter to play in the browser, in each of the two best styles (a switch on the page). The premise and three acts in a few lines. The defining mechanic with its worked example and its two or three variants, each playable in the text game. Three or four styles as composed screens (fight, hub, a card at hand size) with the hue and busyness measures beside real references. The readings list. Questions, each with the answer that stands. |
| Act 1 | 39 hours | The whole run to play on Hard: intro, home, map, Act 1 tuned, Acts 2 and 3 rough and marked so. Two builds: base and bolder. The change list. The card table. What the discovery players found (the best builds, the named engines, the dead cards). Every owner example whose numbers changed, with the measurement. The readings list. |
| The finished game | 62 hours | The whole run in the same two builds, proven in a local container, ready to deploy on a yes. The full wiki. The same lists. The frozen-seed results. |

The **readings list** is the audit's "owner table" kept for the whole run:
every owner sentence about this game marked answered, partly, contradicted or
read another way, and every target the harness invented (no ledger row and no
reference data behind it). Invented targets are the first thing on it.

While a stop waits, only stages marked `safeAcrossStop` run (research, player
tooling, discovery on rough content). Art batches, content and tuning wait. In
the first game runs 6 and 7 did not wait at stop 1 and three designs were
replaced.

### 1.3 Taking in what the owner says

`pnpm yard ledger add` is the only way a correction enters. The coordinating
session:

1. Restates what it understood (dictation garbles names).
2. Marks the sentence instruction, example or owner number (L82). An owner
   number gets a dated comment and a pin test (L72).
3. Sets the scope. The default scope is every screen, every card, every game.
   A narrower scope must be stated. (After 5.4 the word limit reached the
   fight screen and not the board for 30 hours.)
4. Binds it to a holder: an existing check, a new lint or eval, a brief
   clause, a default, or "none" with its proxy.
5. `yard next` then marks the pending stages the row touches. Their briefs are
   generated at launch, so they carry it. Running stages finish; stages are
   short enough (1.5) that the next boundary is near.

When the owner asks for a direction ("looser"), the harness builds that step
and one beyond as two variants and serves both (L138).

### 1.4 Running with no stops

The run does everything above and does not wait. In the owner's place:

| Decision | Made by | Recorded |
|---|---|---|
| Story, names, the defining mechanic | Competing drafts, judges with one lens each, then the mechanic's variants played by bots and model players. | `decisions.tsv` |
| Art direction | Among treatments that pass the hue and busyness measures: a blind panel of three lookers holding the real references. | `decisions.tsv`, with the sheets |
| Every number | The evals of section 3, on Hard, for the reference player. | `changes.tsv` with the cause table |
| Instruction or example | The ledger's marks. When unsure: decide, record which. | `decisions.tsv`, kind `reading` |
| Which build is the default | The bolder one, when its luck measures hold (section 4.4). | `decisions.tsv` |
| Whether the players are good enough | The seven tests (section 3.4). | `evals/results/players.json` |
| When to stop tuning | Every band met on confirm seeds, or the round cap reached (section 3.6). | The stop page lists what is out of band |

`decisions.tsv` has one row a decision: time, stage, what, why, evidence
(a path), the ledger row it rests on, kind (`reading`, `invented target`,
`example changed`, `default taken`, `variant picked`, `gate overridden`), and
how to undo it. The run ends with the stop-3 page. A deploy, a host change and
anything outside the ChatGPT plan still wait for a yes.

### 1.5 What the coordinating session does, and what tools do

| The session | Tools |
|---|---|
| Launches the stage workflows `yard next` names. | `yard stage start` makes the worktree from the pushed trunk; `yard stage end` runs the stage's gate, merges under a lock, pushes, reaps the stage's processes, rebuilds the play copy. |
| Reads each stage's result and its notes path. | Results are passed by path, never cut to length. |
| Takes in the owner's words (1.3). Judges a picture when a looker is split. | Stop pages, the status file, the change list and the card table are generated. |
| Revives dead agents with the `revive-workflow-agents` skill. | Every stage script is emitted with the standard prefix and calls `step()`. A stage with no result stops its unit. |

A stage is one change and its measurement, sized for 90 minutes. A refit is
its own stage. Thirteen stages of the first game ran over three hours, and an
owner note waited up to 2.2 hours for one to return.

## 2. The stages

Lanes: **G** gameplay (core, mechanics, content, sim, players), **X** graphics
(client, art, audio), **W** words (wiki, manual). Lanes have disjoint paths
and meet through contract files: observation types, recorded frames, the art
manifest, and asks (`ledger/asks.jsonl`, a queue the other lane's next stage
must close or decline).

Who: **1** one agent. **N→1** several designers who do not see each other
(one of them Codex), critics or judges with one lens each, then one builder.
**look** an independent agent that did not build it, reads the rule or the
owner's words and not the builder's summary, and fixes nothing. A look is
always followed by a fix stage.

Models: the coordinating session, judges, referees, diagnosers and lookers run
on the strongest model. Builders and authors on Opus. Volume model play on
Haiku. Codex drafts one design in each panel and plays as a second expert.

### 2.1 Theme

| Stage | In | Out | Who | Gate | If it fails |
|---|---|---|---|---|---|
| T0 intake | The theme sentence, the ledger. | The scaffold; `brief.md`. | Session. | The stub game passes `pnpm game`. | A harness bug: fix with a test. |
| T1 research | The theme. | Briefs for references the 16 lack; `style/references/` with at least 40 real examples of the named style, measured (hue bands, busyness). | Up to 8 web agents; fetch, then the site's API, then the browser. | Each brief verified by a second agent. | Go on with fewer references; logged. |
| T2 drafts | T1, the research briefs. | Three mechanic drafts, two story drafts. | N (one Codex). | Each draft fills the draft template (premise, acts, the mechanic's choice every hand, the risk resource, archetypes, growth systems, hub places). | Redraft that one. |
| T3 bible | T2. | `bible/`, `plan.ts`. | Three judges per topic → one synthesis → a referee. | `yard bible check`: one defining mechanic; a risk resource paid later; 3 to 5 archetypes; 3 or more growth systems; three acts that escalate; a home, a map, districts, services, a shop; the content counts of L44. | Back to synthesis with the faults, twice at most. Then the referee rules and the ruling is logged. |
| T4 mechanic probe | T3. | The defining module, minimal, against the contract; 12 probe cards; 3 probe encounters; each contested rule as a variant. | Architect → one builder → look with deliberate breaks. Then bots in the lab and 4 model players in the text game, each variant. | `mechanic:check`. The mechanic is used in 20 to 80%† of the reference pilot's turns (a choice, not a tax and not a trap). Rules that surprised a first-run player: at most 3† (L30). No penalty lowers `progress` (L62). | Pick the variant that passes. If none: one more mechanic draft round with the finding. If none again: the nearest variant ships to the stop, flagged. |
| T5 style | T1, T3's cast and one staged encounter. | Three or four treatments, each as composed screens; `style/packet.md`. About 80 images. | One agent a treatment → lookers. | `yard art style`: red plus orange share at most the references' plus 5 points† (L58); busyness within the references' range (L57); words at rest within budget. At least two treatments pass. | Repaint the failing ones once with the measure in the prompt. |
| T6 slice | T4, T5. | One encounter in the browser, in the two best skins, with a three-line intro. | One builder → look (an expert and a first-timer) → fix. | `pnpm gfx` on the slice's frames; the first-look reader says whose turn it is and what is asked on every frame. | Fix stage; one repeat. |
| T7 stop page | All. | `stops/1/`. | Generated. | `yard status --for theme`. | The page lists what is open. |

### 2.2 Act 1

| Stage | Lane | In | Out | Who | Gate | If it fails |
|---|---|---|---|---|---|---|
| A1 rules | G | T4, the stop's answers. | Both modules to full; any chassis addition; rule entries; examples. | Architect → units in parallel → one integrator → look (deliberate breaks) → fix. | `pnpm game`; `mechanic:check`; every rule entry has a passing example. | Fix stage. A break no test catches gets a test. |
| A2 set design | G | A1's vocabulary, `plan.ts`. | The whole card and relic pool, the statuses, Act 1's enemies and encounters, as a typed plan (ids, archetypes, shape tags, effect sketches). | 3 to 5 designers (one Codex) → critics: sameness, bold, buildable, text → one reviser → an architect who turns the plan into typed stubs. | The design lints run on the plan (section 4.2). | Back to the reviser with the fault list, twice. |
| A3 content | G | A2's stubs. | The pool and Act 1 as content. Acts 2 and 3 roughed in: every enemy and encounter at numbers from the reference growth curve. Story openings, closings and joins. | Authors in parallel, one file each → one integrator → look → fix. | `content:check` clean. The fire census by random and greedy play: nothing dead at the effect or the mechanism. `wiki:check`. | The fault list goes back to the author of the file. |
| A4 players | G | A3. | `players/strategy.json`, the ladder, the reference player, `claims.jsonl`. | Section 3.3: the lab and the search (tools), then 4 model experts, 3 breakers and 2 first-timers on whole Hard runs, then a builder who gives the leaf and the drafter what was found. | `players:ready` (section 3.4). | Up to three rounds. Then section 3.5's fallback. |
| A5 shape | G | A4. | Cards, statuses and relics reworked until the shape evals hold. | Diagnose (two diagnosers and a refuter) → N→1 card design → build → re-measure in the lab. | Section 3.6, shape rows. | Next round, 4 at most. Then on, with the open rows on the stop page. |
| A6 fights | G | A5. | Enemy and encounter sizes for Act 1; the growth curve for Acts 2 and 3. | One tuner a change; each change a proposal (section 3.6). | Fight rows. | As A5. |
| A7 economy | G | A6. | Healing, prices, the days off, rewards. | As A6. | Economy rows. No pick-rate target exists among the days off. | As A5. |
| A8 midcheck | G | A5 to A7. | Every headline claim re-measured on confirm seeds it did not use. | look. | Every claim reproduces. | The claim's change is reverted or re-proposed. |
| X1 cast | X | T5. | Model sheets for the hero and the Act 1 cast; a pilot of about 30 images of every kind, placed on screens. | One painter → lookers. | `yard art check` on the pilot. | Amend the packet; one repeat. The batch does not start without a pass. |
| X2 screens on fixtures | X | A1's observation types. | The mechanic panel, the skin, the hub layout, on fixture saves. | Two UI drafts (one Codex) → synthesis → builder → look (expert and first-timer) → fix. | `pnpm gfx`, `gfx:input` on fixtures. | Fix stage. |
| X3 art batch | X | A3's staged encounters (who stands where, facing which way). | Finals for every key in the manifest. | Batch, three at a time → 8 lookers, each returning the sentence to change in the prompt → redo. | `art:check`: every key has a final; hue per batch; facing; scale drift; matte faults. | Redo with amended prompts, twice. A key still failing is drawn in code and listed. |
| X4 screens on content, sound | X | A3, X3. | Frames of every encounter and screen; effect sounds; one music bed an act. | Builder → look → fix. | `pnpm gfx`, `gfx:input`, `audio:check`. | Fix stage. |
| W1 wiki | W | A3. | The wiki, the manual, the front page. | One builder → look → fix. | `wiki:check`; the front-page player (L105). | Fix stage. |
| J1 join | all | Both loops green at one trunk head. | The play copy; `base` and `bolder` variants; one art top-up; `pnpm full` once; one model pilot through the real browser client. | Session and tools; look. | `yard status --for act1`. | Open rows go on the page. The stop is not held for a band (L92). |

### 2.3 Finish

| Stage | In | Out | Who | Gate | If it fails |
|---|---|---|---|---|---|
| F1 later acts | Stop 2's answers. | Acts 2 and 3 to full: content, staging, story joins, art, people. | As A2, A3, X3, in the three lanes. | As those stages. | As those stages. |
| F2 players again | F1. | The strategy file and the reference player for the whole run. | As A4. | `players:ready` on three acts. | As A4. |
| F3 whole-run tuning | F2. | Final Hard numbers; Regular generated; the luck measures. | As A5 to A8, on three acts. | Every row of section 3.6. | Round cap 10, then on with open rows listed. |
| F4 audio, wiki | F1. | Every cue; beds for title, hub, each act, each boss; the full wiki. | One builder each → look → fix. | `audio:check`, `wiki:check`. | Fix stage. |
| F5 integration, once | F3, F4. | `pnpm full`; browser looks; three model players who have read only the wiki front page play the browser client. | look → fix. | `pnpm full`; frozen-seed results inside the bands. | Fix stage; one repeat of `full`. |
| F6 shelf | F5. | The game and its variants on the shelf registry, proven in a local container; the deploy prepared. | One agent. | The container serves both builds and the wiki. | Fix. The deploy itself waits for a yes. |
| F7 stop page | All. | `stops/3/`. | Generated. | `yard status --for final`. | The page lists what is open. |

A standing **fix** stage takes any defect from a look or from the owner and
returns a failing test, the fix and a commit. The first game used 15 direct
agents for this.

## 3. The players and the self-evals

### 3.1 The finding this section answers

The first game's expert won 2 of 120 runs on Hard on the build where the
owner lost close at the final boss on a second run. Every tuning number rested
on it. A deck lab written for the audit found the owner's card, the owner's
deck and the worth of upgrades in under an hour of one thread. The fault was
the instrument: whole-run arms in Act 1 on Regular, where the player was at
the ceiling.

### 3.2 The instruments

| Instrument | Where | What it gives |
|---|---|---|
| The deck lab | `packages/sim/src/lab/`, `pnpm yard lab` | Any deck, relics and health into a fixed gauntlet of real fights on Hard, the same shuffles for every deck. The gauntlet is each act's elites and boss plus the ordinary fights where the reference player dies most. Measures that do not saturate: health left, turns, damage a turn by turn number. |
| Values | `lab values` | Each card in for a filler in a weak deck and out of a strong one. A card worth far more in the strong deck is a build-around. |
| Modes | `lab modes` | Each card with one mode off (play only, mechanic use only). Finds a card whose second mode is the card. |
| Upgrades | `lab upgrades` | A strong deck with one upgrade removed, for each card. Puts an upgrade, a relic and a heal in one unit. |
| Pairs and triples | `lab pairs` | Every pair in a neutral shell by successive halving; triples among the top 30. |
| Mechanic tags | `sim:runs --tags` | Whole Hard runs by a drafter told to take "enough" of one or two tags. Tags are read from effect data (scaling source, multi-hit, draw, Block, each status, energy, the mechanic's own), never from the theme. |
| Build search | `lab search` | An evolutionary search over 20 to 25 card decks a run could reach. Gives the strongest decks and the gap from the median deck to the best: the game's ceiling. |
| Model players | `packages/players/bin/model-player.ts --model claude\|codex --brief expert\|breaker\|first-timer\|frontpage` | Whole runs in the text game, with a notes file. An expert files claims in a fixed form: a deck or package, a rule for playing it, the fights it should win. The lab tests each claim on held-out shuffles. |
| The strategy file | `games/<id>/players/strategy.json` | Card values by mode, package and pair values, upgrade values, kept claims with their rules. The leaf, the drafter, the model expert's brief and the stop page read it. The wiki does not (L51: no strategy). |
| The leaf | `packages/sim/src/eval.ts` | A status is worth its stacks times the hits to come times the turns left. A card's return time comes from deck size and draw. Rollouts to the end of the fight at elites and bosses only. A module adds its terms through `features`. |
| The drafter | `packages/sim/src/policy.ts` | Features from the strategy file. Labels made on Hard, ending in the next act's gauntlet. |
| The ladder | `sim:ladder` | Random, greedy, the turn search as it was, the turn search with the new leaf and drafter, that with rollouts, the model expert with the strategy file. The top rung that passes is the reference player. |

Order inside stage A4: lab values, modes and upgrades (about an hour), pairs
and search (two to four hours on 8 workers), model experts and breakers on
what was found and what could not be explained, then the leaf and the drafter
take the kept findings, then the ladder.

### 3.3 Getting good at a game nobody has played

Three sources, each covering what the others miss:

1. **Enumeration** finds what can be listed: every card's value by mode, every
   pair, the best decks. It cannot say why.
2. **Model experts** propose what search does not list: a way to play a card,
   a plan for a boss. Notes alone are unreliable (the research found 17% of
   them false), so only a claim the lab confirms is kept.
3. **Breakers** chase the most broken run they can and say whether it felt
   like "breaking the game a little" or like solving it. Their best decks go
   into the lab like any claim.

The bots must then reproduce the best kept lines. A kept claim the reference
player cannot reproduce is an open defect in the player, not in the game.

### 3.4 `players:ready`: seven tests, no human

| # | Test | Pass |
|---|---|---|
| 1 | **Planted content** (`games/toy`). A generator writes a small game from the engine's own operations and the game's modules, with answers it keeps: a card whose second mode beats its play, a pair that multiplies without naming each other, a three-card engine, a decoy with big numbers and a hidden cost, one upgrade that doubles a card and one that does nothing, a relic good in one build. And a pool of renamed equals. Drawn anew each run. | 5 of 6 plants in the top findings; the decoy below the median; nothing above noise among the equals. |
| 2 | **Four Dollars, blind.** The loop runs on build 17a6f39b with names scrambled and no brief or notes in the tree. Run once for each harness version. | It reports the spent-for-Grit card in the top five mode values, upgrades above a relic above a rest, a best build holding three of draw, Grit, multi-hit and big Block, and that nothing spikes. |
| 3 | **The reference player beats the player before it** on Hard, whole run, 300 confirm seeds, paired. | Up 15 points or more in wins or in reaching the final boss, interval above 0. |
| 4 | **Regret of the fight pilot.** 300 positions from Hard elites and bosses, against a search with 16 times the budget and rollouts to the end; a puzzle set solved exhaustively. | Mean regret under 1 health a turn; no class of position over 3; 95% of puzzles. |
| 5 | **Independent methods agree.** Top 10 cards and top 5 packages from the lab, from whole-run tag arms, from kept claims. | 6 of 10 shared between any two; each disagreement settled by a third measurement. |
| 6 | **The ladder is a ladder.** | Each rung beats the one below; random wins nothing; the top rung wins Hard at 25%† or more. |
| 7 | **Nothing is dead to the players.** The census, by the reference player on Hard. | Every card played or used, every relic fires, every elite taken in some runs. |

Also held: split-half agreement of fit labels at 60% or more, and a fit round
inside 35 minutes (L89). Below that the fit is not used.

Tests 1 and 2 test the harness. They run when the harness changes. Tests 3 to
7 run for each game, and again when a mechanic or more than a tenth of the
pool changes.

### 3.5 Which numbers wait, and what happens if the players are not ready

| Waits for `players:ready` | Does not wait |
|---|---|
| Fight and enemy sizes beyond the reference curve's starting values. Healing, prices, the days off, reward odds. The step from Hard to Regular. Every card verdict. Any cut. | Structure lints. The shape of the pool. Starting numbers taken from the reference tables (`packages/harness/reference/`). Art, screens, the wiki. |

If three rounds do not pass the tests, the model experts become the reference
at a small sample (30 Hard runs). Only changes they can see are made (15
points or more). The economy is not tuned. Every number is marked provisional
on the stop page, and the failed tests head the page.

### 3.6 Tuning: Hard first

Targets live in one file, `packages/harness/src/targets.ts`. Each has the
ledger rows it comes from, the player, the difficulty, the scope and the
band. A game overrides one only with a row in `decisions.tsv`. No brief
restates a target; briefs point at the file.

A result is not a result without five labels: player and version, difficulty,
acts played, seed pool and range, content hash. The eval runner refuses to
write one without them.

**Shape** (stage A5; the discovery tools and the reference player, Hard):

| Row | Measure | Band |
|---|---|---|
| spike | Per archetype's best build: damage a turn at turn 8 over turn 2; best single turn. | At least 3†; at least half an elite's health† (L114). |
| systems | Winning builds whose boss damage comes from different systems (each over 30%). | At least 2† (L122). |
| top build | Systems in the best build. | At least 3 (L130). |
| status worth | Each status forced in against out. | Interval excludes zero (L116). |
| archetypes | Each archetype's best build on Hard. | Inside the Hard band (L25, P3). |
| always-picks | Cards taken in over 90% of offers in every archetype. | At most 3† (L34). |
| alike in play | Pairs of cards whose lab values across the gauntlet's fights correlate above 0.95 with the same tags. | Listed for the sameness critic; at most 5†. |
| dead | Test 7. | None. |

**Fights and the run** (A6, A7, F3; the reference player, Hard):

| Row | Measure | Band |
|---|---|---|
| hard win | Whole-run win rate. | 25 to 50%† (L131). After an owner verdict, within 10 points† of the anchor (L121). |
| spread | Ordinary fights per act: share clean; P90 cost; cost against deck strength. | 15 to 40%; at least 12% of max health; falling (L65). No band on the median. |
| pace | Median turns of an ordinary fight; one-turn wins. | 3 in Act 1, 4 to 5 later; under 5% (L68). |
| face-tank | Runs that enter an ordinary fight above 60% health and die in it. | At most 1%† (L7). |
| elites | Elites taken by choice an act; forced risky against forced safe on the next act. | At least 1; risky scores higher (L69). |
| leaving build | Each act's leaving build, scored on the next act's gauntlet. | Reported; an act is not signed off alone (L67). |
| greed | A take-every-pay-later policy, and a take-none policy, against the reference. | Both lower, the first by 5 points† or more (L71). |
| never built | A deck that takes no scaling. | Loses by Act 2† (L123). |
| growth | Each act's median enemy against the act before. | The reference ratio ± 20%† (L123). |
| routes | Each archetype's route against the default route with the same deck. | Differs and wins more† (L23). |
| poor start | Win rate with the first three rewards and first relic forced to the bottom third by lab value. | At least half the as-rolled rate† and at least 1 in 10 (L134). |
| rich greed | On top-third starts, pure greed against the reference's own line. | At most 10 points better; dies before the Act 2 boss in 15% or more of runs. |
| luck's share | Variance in winning explained by offers, by shuffles, by ladder rung. | Skill explains more than offers. |

**Read after, never the dial:**

| Row | Measure | Band |
|---|---|---|
| regular | Every Regular number against its Hard number. | Within 15%†; generated, never tuned alone (L132). |
| skill gap | Regular: the reference minus the newcomer; win rate against search budget. | 40 points† or more; rising (L49). |
| first-timer | The newcomer rung on Regular. | 20 to 30% (L43). Uncalibrated until an owner's first runs exist. |

**The loop.** One round:

1. Measure the reference player on Hard over the whole run as it stands, dev
   seeds, stopping by SPRT.
2. If the player survives over 95% of the thing measured, move the measurement
   to where it loses before reading anything (the lab's gauntlet, a later
   act). A ceiling is a stop, not a pass.
3. Take the first row out of band, in the order shape, growth, fights,
   economy, luck. Two diagnosers and a refuter write the **cause table**: the
   cards, habit or rule behind it, each with the probe that showed it.
4. A change is a **proposal**: a variant file, a stated purpose, the cause it
   addresses. `yard tune propose` refuses a proposal with no cause; one whose
   purpose is to raise another option's pick rate by lowering player power
   (L128); a cut with no buff tried first (L135); a cap or condition with no
   job (L125); a change that offsets a number moved elsewhere (L66); a removal
   of rest-on-demand (L70).
5. Try it as an override on paired dev seeds. Keep it only if it holds on
   confirm seeds under the reference player and the rung below. A difference
   whose interval includes zero changes nothing (P4). A dead probe is recorded.
6. Write it into the content. `changes.tsv` gets what moved, why, the
   measurement. The card table is regenerated.

Rounds are capped: 4 for shape and 6 for numbers before stop 2, 10 before stop
3. A row still out of band goes on the stop page. In five days the first game
never reached stop 2 because tuning kept moving the line.

**Regular** is `deriveRegular(hard, step)`: the Hard tables eased by one small
step, written by a tool. **The frozen pool** is read once, at each stop.

## 4. Taste without the owner

### 4.1 The ledger is data

`packages/harness/ledger/rows.ts` holds every row of `owner-ledger.md`: the
quote, the rule, the kind, the scope (all games, or one game), the mark
(instruction, example, owner number), and its **holder**: a lint code, a
targets row, a brief clause, a default's key, a stop-page item, or `none` with
a proxy. `ledger.test.ts` fails when a holder does not exist (L136). A lint
or target with no ledger row and no reference data behind it is "invented":
it still runs, and it is listed on every stop page.

### 4.2 Three holders

**Briefs.** `packages/harness/briefs/` holds clauses, not briefs. A stage's
brief is generated at launch: the standing clauses every head of the first
game repeated (paths, the loop you are in, seeds, notes file, close what you
open, a regression test for a real bug, never stash or reset), the principles
for the role, every `constraint` row tagged for the role, and paths to the
targets and the strategy file.

The clauses that carry taste:

| Role | Says |
|---|---|
| Card and relic designers | Build bold: a deck should feel like it breaks the game a little. A compounding payoff gets a large upside and a steep cost of its own, never an average (P1). No cap for safety. Cards differ in what they do; a scaling stat needs cards that multiply it without naming it. Risk-resource cards sit above the curve by what the bill costs. Narrow answers are cheap. Some relics remove a rule of the defining mechanic. |
| Tuners | Buff the weak before cutting the strong. Options need not be picked equally. An easy result is a finding with a cause. Rest on the day you need it is strong on purpose. The mechanic may be the easier way through. Snowballing stays. |
| Story and world | A premise in three sentences, one spine an act, links between some encounters. A place has character. Every encounter has a way in and a way out. Weather belongs to about one scene in five. |
| Screen designers | A symbol and a number on the stage; sentences behind a hover. No label for what the picture shows. The two controls touched most keep the style's character; panels stay flat. No clock. |
| Writers of player text | What is true now, in the fewest exact words. Exact where order or timing changes a plan, rounded elsewhere. |
| Everyone who reads a reference game | Read it for its reasons. A figure from memory is a direction. |

**Lints** (`checkGame`, no play needed):

| Code | Fails when | Row |
|---|---|---|
| `cap.job` | A cap or condition in card or relic data has no `job`, or the job is safety. | L125 |
| `spike.per-archetype` | An archetype has no card that changes every later turn with no `when`. | L124 |
| `scaling.multipliers` | A scaling stat has fewer than 4† cards that multiply it without naming it. | L35 |
| `engine.named` | (Report.) Lasting in-fight growth for no energy on every draw: listed as a named engine. | L120 |
| `sameness.signature` | Two cards, relics or enemy patterns share an effect structure once numbers are taken out. | L35 |
| `summon.lesser` | A summon's health times damage exceeds 60%† of its summoner's. | L126 |
| `growth.curve` | An act's enemies leave the reference growth ratio. | L123 |
| `penalty.progress` | A penalty effect can lower a module's `progress`. | L62 |
| `no-countdown` | A rule fires on an announced turn number. | L75 |
| `two-ways`, `no-kill-reward` | An ordinary encounter cannot be finished by fighting alone or by the mechanic alone; anything pays per kill or per turn. | L76 |
| `encounter.shapes` | An act has under 5† shapes or one above 40%†. | L19 |
| `offer.hint`, `route.scarcity`, `steps.relation` | An offer names nothing its encounter needs; offers do not exceed what can be taken; a multi-step encounter does not say in order or together. | L20, L22, L79 |
| `variety.payer`, `growth.systems`, `reward.size`, `counts.plan` | Nothing pays for variety; under three growth systems; a reward of other than 3 or 4; counts off the plan. | L28, L9, L6, L44 |
| `pile.end` | An effect that reads the draw pile does not name what happens when the pile is short. The default is to shuffle the discard in, as a draw does. | L144 |
| `choice.one-panel` | A choice over several cards is more than one action over one panel. | L141 |
| `arrival.waits` | (Fuzzed.) An enemy acts in the enemy turn after it arrives. | L117 |
| `stacks.twice` | A rule marked as stacking lacks the twice-played example and the frame of the second use. | L26, L142 |
| `regular.near-hard` | A Regular number is over 15%† from Hard's or was not generated. | L132 |
| `owner.pin` | An owner number lacks its dated comment or its pin test. | L72, P8 |
| `text.result-only` | Player text holds a date, "ruling", "owner", "changed from", "used to", or a rule sentence over 45 words. | L102 |
| `wiki.linked`, `wiki.pictures`, `wiki.gallery`, `wiki.starter`, `wiki.forms`, `wiki.exact`, `glossary.mapped` | Section 5.5. | L101 to L107, L54, L84, L112 |
| `story.joins`, `intro.exists` | An encounter lacks an opening or closing; a way in does not join a way out it can meet; no intro. | L109, L111 |
| `art.keys`, `art.places` | A content key has no picture; the manifest lacks the home, the map, a district, a service or the shop. | L110 |
| `ui.no-timer`, `ui.colour-literal` | An element counts down; a colour sits outside the skin. | L75 |
| `no-game-import`, `diff.shrink`, `procs.left`, `secrets` | A shared package imports a game; a source file shrank by half with no reason; a stage left a process; a diff holds a key or an address. | P11, L83, L91 |

**Evals**: section 3.6 for play, section 6.4 for the screen.

### 4.3 Catching conservatism

The first game's caution came from the harness itself: it found a real lock,
wrote "nothing grows without bound" as its own rule, and enforced it with
lint 22. Four things stand against that now.

- `cap.job` and the proposal gate make every limit name the job it does.
- The **spike**, **systems** and **ceiling** rows fail a pool where nothing
  goes off. No row can be met by making the player weaker.
- The **bold critic** in every card panel reads the pool for conditions and
  asks of each, "what breaks if this is removed?" Its list goes to the lab.
- **Breakers** report whether the best run felt like breaking the game. "It
  felt like solving it" and "nothing went off" are findings for stage A5.

A true infinite is still stopped: the loop finder runs on every pool, and the
plays-per-turn limit is the stop.

### 4.4 The asked step and one beyond

- Every stop serves two builds: `base`, tuned to the bands, and `bolder`, one
  step further on the swing measures (the best deck over the median deck; the
  spike ratio; the share of wins that went off), with enemy growth raised so
  the Hard win rate stays in its band.
- With no stops, `bolder` is the default build when its poor-start and
  rich-greed rows hold. The record says the harness's own centre sits one step
  timid (rank 3 of the corrections; P1 and P3 said the same seven months
  earlier). `base` stays beside it.
- A direction from the owner makes two more variants: that step, and one
  beyond.

### 4.5 What cannot be held

"I love the vibrancy of B." "I kinda dig it." "The overall difficulty is
well-tuned." The harness anchors on such a verdict once given (L121) and
carries it to the next game as a default. It cannot produce one.

## 5. Content generation

### 5.1 Order

Theme, then the defining mechanic, then the risk resource and statuses, then
the pool, then encounters, then the story's joins, then numbers. Each waits
for the one before (L13, L17). Art for people and places follows staged
encounters (section 6).

### 5.2 How content is written

1. **Designers** write a set design as a plan, not as code: each card's name,
   archetype, tags and effect in the vocabulary's words.
2. **Critics**, one lens each: sameness (with the signature lint's output),
   bold (4.3), buildable (does the vocabulary say it, or does it need a new
   operation), text (does the rendered text read in one line).
3. **An architect** turns the revised plan into typed stubs: every id, its
   file, its archetype and tags. The stubs are the contract between authors.
   The first game's content run skipped this step and its integration was the
   longest stage of the run.
4. **Authors** fill the stubs in parallel with `@yard/kit` (the DSL moved out
   of `content-noir`). `tsc` and `checkGame` are their error list.
5. **One integrator**, then a look, then a fix.

A card is done when the reference player plays it in whole runs, not when its
effect is correct (P6). The census holds that.

### 5.3 Rules, cards, relics, enemies, encounters, acts, story

| Thing | Comes from | Held by |
|---|---|---|
| Rules | Rule entries in core and the modules (A.3). A game writes entries only for its modules. | `wiki:check`: an example for every entry. |
| Statuses | The game names them and picks behaviours from core's list. | `status worth`; `glossary.mapped`. |
| Cards | 5.2. About 100 reward cards, 30/50/20 by rarity. Every card carries the defining module's data. | The shape lints and rows; `sameness.signature`; the census. |
| Relics | 5.2. 50 to 60. Some remove a rule of the mechanic; some push the risk resource; one pays for variety. | The same, and `variety.payer`. |
| Enemies | A pattern each (opener, cycle or weighted pick). Starting sizes from the reference curve. | `growth.curve`, `summon.lesser`; enemy sentences checked over 400 seeds. |
| Encounters | A shape tag, a staging, the module's data, a hint line, an opening and a closing. | `encounter.shapes`, `two-ways`, `offer.hint`, `story.joins`. |
| Acts | A spine, a variant pool (Act 1's the largest), elites, a boss. All three rough before any is fine. | `route.scarcity`; `leaving build`. |
| Story | A premise, a spine an act, joins between a way in and each way out it can meet. | `story.joins`, `intro.exists`, the first-look reader on the intro. |

### 5.4 Keeping text true

- Card, relic and intent text is rendered from the effects the engine runs. A
  check holds printed text to effects one to one.
- An enemy's page states its behaviour in a sentence, and the sentence is
  checked in simulated fights. Odds are rounded. "Always", "first" and "on
  turn N" need an example (L54).
- A rule cannot exist without a played example. A stacking rule's example
  plays it twice.
- The numbers a screen shows come from the same call the engine uses
  (`protocol/test/truth`).
- Player text carries no history (`text.result-only`).

### 5.5 The wiki

The generator is shared and holds no game's data. A game supplies its
glossary, its "how this differs" page, its examples and its art table (from
the art manifest, not from the client).

| Check | Holds |
|---|---|
| `wiki.pictures`, `wiki.gallery` | Every card, relic, enemy, person and place page has its picture. Galleries show every card, relic and enemy at a glance, with filters. |
| `wiki.linked` | No keyword, status or card name appears unlinked; each link has a tooltip and a glossary page. |
| `glossary.mapped` | Every game word maps to the genre's word ("this is your familiar Strength") or is declared new. |
| `wiki.forms` | Every encounter, and every form of one, has a page that says what selects it. |
| `wiki.starter` | A page for the starting deck. |
| Front page | At most 800 words†. A model player who has read only that page plays a run; rules that surprised it: at most 2† (L105). |

No strategy is published. The card table goes on the stop page.

## 6. Art, audio and the client

### 6.1 Made for each game, and reused

| Made for each game | Reused |
|---|---|
| A style packet (one format, one reader), from measured references. | `tools/art/codex_image.py`, matting, finals, review sheets. |
| Card and relic pictures; the hero's poses; a few poses an enemy; people; a plate an encounter; the home, the map, the districts, the services, the shop; a title. | The stage: figures standing in a plate, occluders, ways. |
| Cuts and hotspots measured on the paintings. | The measuring tools; the hub compositor. |
| Skin values, glyphs for the module's symbols, the mechanic panel. | The shell: fight screen frame, hand, intents, status chips, tooltips, rewards, shop, upgrade, rest, map, home, intro, act cards, credits. Frames, icons and effects drawn in code. |
| Sound patches chosen from a parameter palette; a music shortlist; the cue table for the module's events. | The synth, the CC0 downloader with its licence check, the loudness report, the playback engine. Chassis events have default cues. |

### 6.2 The art pipeline

1. **References first.** At least 40 real examples of the named style,
   measured.
2. **Treatments as screens.** Each candidate style is judged as composed game
   screens, never as a sheet.
3. **A pilot of about 30** images of every kind, placed on screens, before the
   batch.
4. **The manifest** is generated from the content and the game's scene, people
   and hub tables. It prints its count before anything is generated.
5. **The batch**, three at a time, only through `codex_image.py`, with
   provenance. Lookers return the sentence to change in a rejected image's
   prompt, so the prompt of record is the one that worked.
6. **Finals**, cuts and hotspots; `art:check`.
7. **One top-up a stop.** Finals are published by version; a build names the
   version it reads.

Art lives in Git LFS from the first picture.

### 6.3 The budget

| | A game |
|---|---|
| Style treatments | about 80 images |
| Pilot | about 30 |
| Finals | about 460 (the first game's count) |
| Redo and top-ups | about 15% |
| **Total** | **about 650 generations, about 3 hours at three at a time** |
| Hard cap | 900. The batch refuses to pass it without a row in `decisions.tsv`. |
| Music | 6 to 8 CC0 beds. Effects are synthesized. No account is needed. |

The first game threw away 162 batch images. Steps 1 to 3 are what stops that.

### 6.4 The look checks

All in the graphics loop, on recorded frames, with no game played.

| Check | Pass | Row |
|---|---|---|
| Hue | Share of saturated pixels by hue band against the references; red plus orange at most the references' share plus 5 points†. On the style sheet, the cast, and every batch. | L58 |
| Busyness | Edge density of composed screens within the references' range. | L57 |
| Words at rest | At most 30 on the fight screen and 60† on any other screen. Every screen is counted. | L74, L60 |
| Glyphs | Every intent is a glyph and a number. Every status is a chip with a count under its owner. | L74 |
| First look | For every kind of pending choice, and for the intro: a model shown only the frame says whose turn it is, what is being asked, who they are. 100%. The hand is visible. | L100, L109 |
| Clipping | Every control's box inside the window at every supported size. | L140 |
| Peek | Every card view shows the upgraded face on the peek action. | L118 |
| Look before you spend | For every committing action: enter, back out, the save is unchanged; a second entry shows the same offer. | L119 |
| Staging | Stage, open each kind of choice, close it: the staging is unchanged. | L143 |
| Second use | The frame of a stacking mechanic's second use shows what the first arranged. | L142 |
| Scene | A looker reads each step's frame and says who is where and why. | L78 (a proxy) |
| No timer | No element counts down. | L75 |
| Facing, scale, mattes, missing keys | `art:check`. | |
| Sound | Every engine event kind has a cue; every cue has a file; loudness rules hold; every bed is CC0 with its hash pinned. | L47 |

The `known.ts` list of findings that do not fail is capped at 30 entries, and
each entry carries a date and a reason.

### 6.5 The loops

| Command | Does | Budget |
|---|---|---|
| `pnpm game --game <id>` | Typechecks, fast tests, `content:check`, `mechanic:check`, `wiki:check`. No browser. | 90 s |
| `pnpm game:soak` | Whole runs, twins, the trace gate, a small census. | 6 min |
| `pnpm gfx`, `gfx:input` | Frames drawn frozen, checked and photographed; input on a held clock. No game played. | 6 min |
| `pnpm full` | The whole game in a real browser. | Once before each stop. |

A stage script may call only its own lane's loop. A loop over budget fails.
Loop commands reap leftovers first, hold one browser lock and close with a
hard timeout. Machine load is recorded with every result; load above the core
count for ten minutes is a defect to find.

## 7. Code, stage scripts, skills and documents

### 7.1 Code in the workspace

| Path | Is | State |
|---|---|---|
| `yard/packages/core` | The chassis: state, engine, interpreter, operations, statuses by behaviour, run layer, text, observation, examples, the mechanic contract, rule entries. | Exists, noir-shaped. Changes: A4 to A7. |
| `yard/packages/mechanics` | Noir's two modules, against the contract. | Exists behind two named slots. Change: A6. |
| `yard/packages/kit` | The authoring DSL and `indexById`. | New; `content-noir/src/dsl.ts` moves in. |
| `yard/packages/lint` | `checkGame`, every lint, the fault type. | New; logic exists in `content-noir/test`. |
| `yard/packages/content-noir`, `yard/games/noir/game.json` | Noir's content; its manifest. | Exists; the manifest is new. |
| `yard/games/toy` | The planted game. | New, generated by `packages/harness/src/plant.ts`. |
| `yard/packages/protocol` | The text game; reads `words` and each module's `narrate`. | Exists. |
| `yard/packages/sim` | Pool, seeds, A/B, overrides, census, fights, fit, bots. Adds `src/lab/`, the horizon leaf, the ladder, the eval runner. | Exists but for the additions. |
| `yard/packages/players` | Session driver, triage, reports. Adds the model-player runner for Claude and Codex, the four briefs, the claims format. | Driver exists; one brief and the Codex runner exist. |
| `yard/packages/wiki` | The generator. Reads rule entries and the game's wiki data. | Exists (v2 on `yard-wiki`); loses its noir examples and its client import. |
| `yard/packages/client` | The shell. | Exists as one noir client. Change: A10. |
| `yard/tools/art`, `yard/tools/audio` | The pipelines, keyed by the manifest. | Art exists; audio moves out of the client's tools. |
| `yard/tools/guard` | The browser and helper guard; its root a parameter. | Exists. |
| `yard/loops` | The loop commands, with `--game`. | Exists. |
| `yard/packages/harness` | The `yard` command: `new`, `next`, `status`, `stage start/end`, `stop`, `ledger add`, `tune propose`, `lab`, `art`, `audio`. `src/targets.ts`, `ledger/rows.ts`, `reference/` (growth, pace and difficulty data from the research briefs), `briefs/`, `stages/`. | New. |
| `scripts/roguelike/build-yard.sh` | Builds a game and a variant into a shelf folder. | Exists for one game; takes a game and a variant. |

### 7.2 Stage scripts

`yard/packages/harness/stages/<stage>.js` are templates. `pnpm yard stage
script <stage> --game <id>` emits one complete Workflow script into
`games/<id>/runs/`: the standard prefix of the `revive-workflow-agents`
skill, the generated briefs, the stage's body with one stable `step()` label
a stage of each unit, and `return finish({...})`. The first game's scripts in
`docs/yard/harness/process/workflow-scripts/` stay a record.

Each template holds the agent shapes that worked: independent look then fix;
several designers and one builder; architect, parallel units, one integrator;
two diagnosers and a refuter; the midcheck; deliberate breaks; lookers who
return the prompt sentence.

### 7.3 Skills and documents

| Path | Is |
|---|---|
| `.claude/skills/yard-game/SKILL.md` | What the owner types; how the session drives `yard next`; what is still confirmed. |
| `~/.claude/skills/revive-workflow-agents` | Unchanged. The prefix source. |
| `docs/yard/harness/README.md` | How the harness works, in the present tense. |
| `docs/yard/harness/owner-ledger.md` and the audits | The dated record. `ledger/rows.ts` is the live copy. |
| `docs/yard/research/` | The 16 briefs, reused. A theme adds only what it lacks. |
| `docs/yard/BRIEF.md` | The first game's brief. A new game's is `games/<id>/brief.md`. |

## 8. The backtest

For each correction: the stage and check that would have met it before the
owner did. "Caught" means a gate fails. "Earlier" means the owner still says
it, but at a stop, before anything is built on it. "Not caught" is honest.

| Correction (ledger rank, rows) | Stage | Check | Verdict |
|---|---|---|---|
| 1. Tuned to a newcomer, on Regular, with a fixed tax per fight (L64 to L69, L131, L132) | A6, every tuning stage | Targets name the reference player on Hard. A result needs its five labels. Regular is generated. `spread` has no band on the median. The ceiling rule moves a 96% measurement. | Caught |
| 1. Healing and Study cut so Rest would be used (L127, L128, L135) | A7 | The proposal gate refuses the purpose. No pick-rate target exists. The change list opens the stop page. | Caught |
| 2. The expert did not find what a player finds (L106, L120, L129, L130) | A4 | `players:ready` tests 2, 3, 5, 6. Lab modes for the spent-for-Grit card (measured in the audit: +19 ± 6 wins of 100). `engine.named`. | Caught |
| 2. The worth of an upgrade | A4 | `lab upgrades` puts an upgrade, a relic and a rest in one unit before any economy stage. | Caught |
| 3. Caps and conditions for safety (L124, L125) | A2, A3 | `cap.job`; `spike.per-archetype`; lint 22 deleted; the bold critic. | Caught |
| 3. No scaling routes, one scaling stat (L114, L122) | A5 | `spike`, `systems`, `top build`. | Caught |
| 3. Weak statuses (L116) | A5 | `status worth`. | Caught |
| 3. Enemies that do not grow (L123) | A3, A6 | `growth.curve` from reference data; `never built`. Sized against the reference player, not the cautious bot. | Caught |
| 3. Summons equal to the summoner (L126) | A3 | `summon.lesser`. | Caught, because the row exists. A new complaint of this kind ("feels a bit broken") is not derivable. |
| 4. A clock, and a screen of sentences (L74, L75) | T6, X2 | `no-countdown`, `ui.no-timer`, words at rest on every screen, glyphs. | Caught |
| 4. Lingering, fighting as a full way through, steps in order or together (L76, L79) | A3 | `two-ways`, `no-kill-reward`, `steps.relation`. | Caught |
| 4. Staging that makes sense (L78) | X4 | The scene looker. | A proxy. Not caught with certainty. |
| 5. Loops too heavy (L85 to L90) | Every stage | The two loops with budgets; `full` once a stop; load recorded; the guard; the play copy rebuilt on each merge; `status.json`. | Caught |
| 6. A style picked from sheets, then found busy (L57) | T5, T6 | Treatments judged as composed screens; the slice in two skins. | Earlier with stops. With none, the pick is the harness's: not caught. |
| 6. Orange and black (L58) | T5, X3 | Hue against 40 real references, before anything is shown and on every batch. | Caught |
| 7. No intro, no home, no map, no story joins (L109 to L111) | T3, A3, X2 | `yard bible check` asks for the places; `art.places`; `intro.exists`; `story.joins`; first-look on the intro. | Caught as carried defaults. A whole layer the owner pictures and has never named would not be. |
| 8. The scry tray read as the end of the turn (L100) | X2, X4 | First look on every pending choice. | Caught |
| 8. Arrivals that attack at once (L117) | A1 | `arrival.waits`, fuzzed. | Caught |
| 8. No peek, no backing out, staging undone, a clipped button (L118, L119, L140, L143) | X2, X4 | The four input and layout checks. | Caught |
| 8. Scry that does not stack; cards one at a time (L26, L141, L142) | A1 | `stacks.twice` with a frame of the second use; `choice.one-panel`. | Caught |
| 8. A scry that runs out of draw pile does not shuffle (L144) | A1 | `pile.end`: every effect that reads the pile says what a short pile does, and the default is to shuffle. | Caught |
| 9. Drinking built twice before the owner's table (L62, L72) | T4, stop 1 | `penalty.progress` fails the first design. The second and the owner's third differ only in the owner's numbers. | First design caught. The table: earlier with stops (variants are played at stop 1). With none: not caught. |
| 10. A wiki that told its history, unlinked, not visual (L101 to L105) | W1 | `text.result-only`, `wiki.linked`, `wiki.pictures`, `wiki.gallery`, the front-page player. | Caught |
| 11. Nothing pushed; leftovers (L83, L91, L93) | Every stage | `yard stage end` pushes and reaps. LFS from the first picture. | Caught |
| 12. Exact next-move tables (L54) | W1 | The enemy page template; `wiki.exact`. | Caught |
| Hard "well-tuned" (L121); the mechanic may be the easier way (L115) | | Verdicts. Held once given. | Not producible |
| A first-timer wins one in four (L43) | F3 | The newcomer rung. | Not caught: uncalibrated until an owner plays. |
| The owner played one build while another was tuned | J1 | One trunk; the play copy is the trunk. | Caught |

## 9. Risks: where a run with no stops goes wrong and does not notice

| Risk | Why it would be silent | Tripwire |
|---|---|---|
| The reference player is weak and consistent. | Its numbers agree with themselves, as the first expert's did. | Tests 1 and 2 run against answers the player cannot see. A model expert or breaker whose deck beats the reference in the lab reopens `players:ready`. The ceiling rule. |
| Tuning to the bands. | Every row turns green while the game gets worse. | Confirm seeds for acceptance, frozen seeds once a stop. A proposal needs a cause with a probe. The midcheck re-measures. Breakers and first-timers report in words, and their reports are on the page beside the rows. |
| The harness's own rule is wrong (lint 22 again). | It passes its own lint. | Every lint and target names its ledger row or reference. Those with neither are listed as invented on every stop page, first. |
| Cards that differ on paper and play alike. | `sameness.signature` passes. | `alike in play`; breakers' and experts' "these felt the same" lists. |
| A timid game that meets every row. | Rows have floors, not taste. | `bolder` is built and is the default; the ceiling is reported next to the reference game's. |
| The mechanic is a tax or a trap. | It works as written. | T4's use share (20 to 80%†); the surprise count; `two-ways`. |
| A module bug the tests share. | The builder wrote both. | The look with deliberate breaks; tier 0 fuzzing; the twins test; every rule's example. |
| The text game and the browser disagree. | Players play text; the owner plays the browser. | The truth tests, the frames, `full` once a stop, one model pilot through the browser. |
| Palette or style drift across batches. | Each image looks fine alone. | Hue on every batch; the pilot; lookers with the references. |
| A story that does not hold together. | Lints count joins, not sense. | First look on the intro; a continuity reader per act. Sense itself is not measured. |
| Game code leaking into the chassis. | It works for this game. | `no-game-import`; `toy` runs every command in `pnpm game`. |
| Tuning never ends. | Each round has a reason. | Round caps; a stop is reached with open rows listed. |
| The machine. | Slow looks like thorough. | Load with every result; one heavy job a lane; at most 8 workers; at most 8 web agents; three images at a time; `procs.left`; scratch and `sim/out` cleared at `stage end`. |
| Dead agents. | A stage returns nothing. | The prefix; a stage with no result stops its unit; `status.json` counts failed journal rows; revive from transcripts, never a fresh agent. |
| Readings of the owner built before seen. | The reading looks like the instruction. | Readings are rows in `decisions.tsv`; the readings list at each stop. With no stops, the reading and one alternative are built as variants where a variant can carry it. |
| The image budget. | Redo loops. | The manifest's count before the batch; the cap. |

## 10. The build order

Each unit ends in a state that can be checked. Noir is the regression case
throughout: a generalizing unit is proven by noir staying the same.

### 10.1 Before the second game

| # | Unit | Check that proves it | Needs |
|---|---|---|---|
| U1 | One trunk. | The four loop commands pass at the merged head. The Hard anchor is re-measured on the merged build and recorded. | The two running runs to end |
| U2 | Manifest, resolver, `--game`, the client's game alias, `no-game-import`. | Noir's trace digest unchanged. The lint passes. | U1 |
| U3 | `@yard/lint` and `@yard/kit`. Lint 22 deleted. The new lints, each with a planted-fault test. | `content:check --game noir` lists faults and each is true when read against the content (the owner's own findings predict `cap.job`, `spike.per-archetype` and `summon.lesser`). | U2 |
| U4 | The deck lab: values, modes, upgrades, pairs, search; the strategy file. | It reproduces the audit's table on build 17a6f39b (the spent-for-Grit card's mode value, upgrades at about +37 health a fight). | U1 |
| U5 | `plant.ts` and `games/toy` on the current rules. Test 1. | 5 of 6 plants found; nothing found among the equals. | U3, U4 |
| U6 | The horizon leaf, the drafter on the strategy file, the ladder, the model-player runner and briefs, claims. Tests 2 to 7 for noir. | The reference player beats the shipped expert on Hard by 15 points or more on 300 confirm seeds. | U4 |
| U7 | `targets.ts`, the eval runner with five labels, `yard tune propose`, Hard as the base table and `deriveRegular`, variants through to the browser and the shelf build. | A planted bad proposal of each refused kind is refused. Two noir variants are served side by side. | U2, U6 |
| U8 | Words as data; content-defined sets; statuses by behaviour. | Noir's rendered text byte-equal; trace unchanged; `toy` shows five statuses and other words. | U2 |
| U9 | The mechanic contract; noir's modules behind it; `mechanic:check`; `toy` gets its own small module. | Trace unchanged; noir's frames draw the same; `toy` passes `pnpm game` and `game:soak`. | U6, U8 |
| U10 | Rule entries; the generated rulebook; the wiki reading game data; `stacks.twice`, `pile.end`. | Noir's wiki holds the same rules; links resolve; `toy`'s rulebook builds with no bible. | U9 |
| U11 | The client shell and the skin folder; the mechanic panel slot; generic run and hub screens; the screen checks of 6.4. | Noir's frames draw the same; `toy` passes `pnpm gfx` and `gfx:input` with drawn stand-ins. | U9 |
| U12 | The art and audio manifests; one packet format; `art:check`, `art style`, `audio:check`. | Noir's catalog gives the same key set. The hue check fails the 126 set-aside images and passes the finals. | U2 |
| U13 | `ledger/rows.ts`, the briefs generator, the stage templates and emitter, `yard new`, `next`, `stage start/end`, `status`, `stop`, the skill. | The ledger test passes. `yard new` makes a game that passes `pnpm game`. One stage runs end to end on `toy` and merges through the gate. | U3, U7 |
| U14 | **Four Dollars through the harness**: stages A4 to A8, then F2 to F7, on noir, with `base`, `loose` and `extra loose`. | `yard status --game noir --for final` exits 0, or lists what is open on its stop page. | All |

Two lanes run side by side after U1: the players' lane (U4, U5, U6, U7) and
the generic lane (U2, U3, U8, U12). U9 waits for U6 so the leaf is rewritten
once. U14 is the harness's first whole use, and it is the fine-tune the owner
asked for.

### 10.2 Learned during the second game

| Left open | Why it can wait |
|---|---|
| The theme block (T1 to T7) has never run as designed. | It ends at a stop six hours in, with something to play. The second game runs with stops on. |
| Gaps in the mechanic contract. | The first foreign module will find them. Stage A1 has an architect and a contract revision is a core change with noir's trace as its proof. |
| New status behaviours and operations. | Added when a theme needs one, with an entry and an example. |
| A run layer other than the board of offers. | No theme has asked. |
| The bands marked †. | Each is a starting value. The first owner verdict on a new game sets the anchor. |
| The newcomer rung. | Calibrated on the owner's first runs. |
| How well the style panel picks. | Compared with the owner's pick at stop 1. |
| Music chosen for a theme. | A shortlist by an agent with the licence check; judged at stop 2. |
| The time estimate (62 hours to the finished game). | It is the process audit's figure for a quiet machine with nothing redone. The second game measures it. |

## 11. Where this departs from how the first game was built

| Departure | Why |
|---|---|
| The defining mechanic is a module against a contract, not types in core. | A second game needs its own. Core's types were the noir game's types in 58 of 86 files. |
| Content stays TypeScript; the generator's schema is the type, the kit and `checkGame`. No JSON Schema. | The authors are coding agents and `tsc` is their most exact error list. Owner details need dated comments, which JSON cannot hold. What was missing was a fault list as a function. |
| Rules are entries beside the code, each with a played example. The bible is not a source of rules. | Rule 87 promised stacking and the engine did not deliver it. The wiki generated from the bible told its own history. |
| A planted game lives in the workspace and every tool runs on it. | Nothing else keeps a shared package from growing back into the first game. It is also the test that the players find what is there. |
| Players before numbers, and a lab before whole-run arms. | Whole-run arms on Act 1 Regular could not see a card worth 15 wins in 100. |
| Hard is the table that is tuned. Regular is generated. | Five tuning passes held no measurement on Hard. |
| Shape, then fights, then economy. All acts rough before any is fine. | The card rework was the last stage of five scripts and never ran. Act 1 took three and a half days alone. |
| Tuning rounds are capped and a stop is reached with open rows. | Stop 2 was never reached. |
| A stop hands over a build and the harness's own readings, not questions. | Two of five questions were answered, after ten hours. Every correction followed something seen or played. |
| One trunk; a tool merges; the play copy is the trunk. | Five heads held unmerged work, and the owner played a build that was not the one being tuned. |
| Targets in one data file; briefs generated from the ledger. | Each script restated the corrections by hand and some were missed. |
| Art after staging; styles judged as screens against measured references. | 162 batch images were thrown away and six top-ups followed. |
| A reviewer hands in a failing test. No refuter per finding. | 44 refuters refuted nothing. |
| Model players on every tuned build: experts, breakers, first-timers. | One pilot ran, on rules replaced two days later. |
| The bolder build is the default when the run is alone. | The harness's own centre sat one step timid, twice on record. |
| The harness's first run is the first game's fine-tune. | It proves the stages on a game with a known answer before a new theme depends on them. |
