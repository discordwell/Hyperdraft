# Design bible, part 3: build and evals

How the noir game gets built and how it is proven to work. Part 1 says what
the game is and part 2 says what is in it. This part is the maintainer's, and
it settles the technical conflicts listed in `../../research/CONFLICTS.md`.
Sources are the briefs in `../../research/`: `tech-core.md`,
`wiki-and-executable-rules.md`, `auto-balance.md`, `llm-players.md`,
`hyperdraft-lessons.md` and the `gap-*.md` files.

## 1. What gets built

YARD is a TypeScript workspace under `yard/` in this repository. It shares
nothing with the Python engine.

| Package | Holds | Depends on |
|---|---|---|
| `core` | State, actions, the effect interpreter, the text renderer, random streams. No DOM, no Node, no dependencies. | nothing |
| `mechanics/case`, `mechanics/drink` | The case track and drinking, each registering its operations, hooks, statuses, text and examples. | `core` |
| `content-noir` | Cards, relics, enemies, cases, leads, flags, and the theme. Data only. | `core`, mechanics |
| `protocol` | What a player sees as JSON and text, and a line-based driver for agents. | `core` |
| `sim` | The bots, the worker pool, and the metrics. | `core`, `protocol` |
| `wiki` | The page generator and the executable examples. | `core`, content |
| `client` | The browser game. | `core`, content |
| `tools/art` | The image wrapper, the asset catalog built from content, and the quality checks. | content |

A second game is a new content package and, if it has a new defining
mechanic, one new mechanics module. That boundary is what makes this a
harness.

## 2. The core

Three pure functions over plain data:

```ts
step(content, state, action)  -> { state, events } | { rejected, legal }
legalActions(content, state)  -> LegalAction[]
observe(content, state)       -> Observation
```

- **State is plain data and can be saved at any moment.** A choice that
  pauses an effect, such as placing a scried card, is stored as data in
  `state.pending`. Nothing in state is a function.
- **An effect is data.** It is one of a closed set of typed operations
  (`damage`, `block`, `draw`, `applyStatus`, `scry`, `fill`, `drink` and the
  rest of part 1 section 8). A trigger is a hook, a filter and operations. A
  status changes numbers at a named point in one damage function.
- **Each operation is one module with two functions:** one that executes it
  and one that writes its sentence. Card text, enemy intents and wiki entries
  all come from the second function. A card's text therefore cannot disagree
  with what the card does.
- **Custom operations are the exception.** A card the vocabulary cannot
  express gets a hand-written operation, hand-written text, and an executable
  example for every sentence of that text. More than 5% of cards being custom
  means the vocabulary is missing an operation, and the operation gets added.
- **Events are a second output, not the mechanism.** `step` returns a nested
  log of what happened with the values at the time. The client animates by
  replaying it. A test checks that replaying the events over the old view
  gives the new view.

### Determinism

- Integer math only. Percentages are basis points, rounded down once.
- No `Math.random`, no clock, no unordered iteration. A lint rule enforces
  this in `core`.
- **Every random roll is keyed by what it decides.** A roll is a hash of the
  run seed and a name such as `intent/<encounter>/<enemy>/<turn>` or
  `reward/<encounter>`. Changing one card therefore cannot shift any other
  roll, which is what makes paired-seed comparisons valid. This settles
  conflict 11 in favour of `auto-balance.md`.
- A replay is the content hash, the seed, the actions, and a state hash per
  step. With the same content hash it must reproduce exactly.

### Speed

The target is 10 microseconds per action on one thread, which is about 2,000
random-policy runs per second on this machine. Each `step` copies the state
once with a generated typed copy. A benchmark runs in CI and fails on a 20%
regression.

## 3. The wiki

The wiki is generated from content and is a required deliverable.

- **Pages:** one per card, relic, enemy, status and mechanic; one sortable
  table each for cards, relics and enemies with their numbers on regular and
  hard; one short page of ordering rules. One page per case, behind a spoiler
  fold by act: its steps, enemies, what the Scene does and when, its
  rival and reward, and which leads reach it, with Scene sentences
  checked like enemy sentences. One flags page: what sets each flag and what
  it changes. The lead board in the game still hides all this (part 1 rule
  112); the wiki is where a player reads up.
- **Enemy behaviour is plain sentences,** exact where it is fixed ("always
  opens with", "every third turn") and approximate where it is random ("about
  30%, never twice in a row"). The reader sees no state graphs.
- **Every rule has a worked example.** An example is one object: a starting
  state, a list of actions, and typed checks. The build runs it. The wiki
  shows it, and its caption is written from the checks. The tutorial reuses
  the same objects. The wine cellar playtest in part 1 section 7 is the first.
  An encounter example starts in a case; a run example starts from a stated
  run (the day, the board, gold, deck, relics, flags) and checks days, leads,
  rewards, the Fence and Study. A rule that cannot have an example (a
  definition, a rule about authoring content, or one whose content does not
  exist yet) is marked so in the wiki's rules data with its reason, and the
  checks page lists it.
- **The wiki's checks:** every numbered rule is covered by at least one
  example; stated odds are within a tolerance of simulated frequencies; every
  "always" and "never" holds across all simulated fights; no two cards have
  the same text and different effects.
- **Site:** a small generator in `packages/wiki` that writes plain HTML files
  with a search index, and deploys them as static files. Astro with Starlight
  was tried first and dropped: its build makes every link root-absolute, so
  one build serves one fixed base path, and its search fetches its index, so
  the site does not open from disk. The generator's pages link relatively, so
  the same files work at the root, under any subpath and from `file://`, and
  it adds no dependencies to the workspace. Act 2 and Act 3 material, case
  pages included, sits behind spoiler folds by act.
- **Manual:** `pnpm wiki:manual` writes the manual, one Markdown file built
  from the same data as the site, which the site also shows as a page. It is
  what a first-time player, or a model newcomer, reads before playing: the
  rules in plain words, then every card (its name, type, cost and symbols;
  its text and upgrade are on the card and its page), relic and Act 1 enemy,
  and a glossary. It holds no case walkthroughs and nothing from Acts 2 and 3.

## 4. The evals

A gate that fails blocks the next phase. Missing data counts as a failure. No
run declares itself converged.

**Tier 0, does it work.** Runs on every change.
- Property tests pick random legal actions: replays match, state survives a
  save and load, no card is lost, no state lacks a legal action, events add up
  to the new state, and no enemy turn of a case with enemies starts on an empty
  board (part 1 rule 180).
- Every example passes. Every card, relic and enemy intent fires in a scripted
  fight.
- Lints from part 1: a one-symbol deck can close every case; a bot that only
  attacks passes every ordinary case with enemies (rule 181); every case's
  incoming damage sits in its act's band; no step has a single route unless
  wilds can reach it; every case with enemies has a last wave (lint 14).
- Every mechanic has a counter (steps filled, Hunch fired, pairs formed, Drunk
  reached, scry depth, Floor used) that self-play must move above zero.

**Tier 1, is it balanced.** Search bots at volume.
- The ladder: random, greedy, turn search with a beam (the volume bot),
  encounter search (audits, and the expert's at a boss, whose threat can come
  after the one enemy turn a turn search sees), and a run policy that scores
  leads, rewards and shop choices. Bots see only what a player sees. A separate seer mode reads
  the seed and is used only to ask whether an encounter was winnable. This
  settles conflict 12.
- Per card: pick rate by archetype and act, play rate when drawn, spent
  against played share, and the win change when the card is forced in or
  forced out on paired seeds.
- Per case: death rate, health lost, no-damage rate, turns to close, and the
  spread across archetype decks.
- Per turn: the share of turns that are forced, clear, close, or a trap.
- A change is kept only when it holds on a second pool of seeds under two bot
  policies. A third pool is never used for tuning.
- The forks in part 1 section 9 are each settled here, by the stated
  measurement.

**Tier 2, is it fun and fair for a person.** Model players.
- A player sees the game through `protocol` only: the screen, the legal
  actions by name, and computed consequences such as damage arriving after
  Block.
- The ladder: three Claude tiers with no notes, the expert harness, and Codex
  as an independent player on its own notes.
- **The newcomer** has read the wiki and nothing else. Which rung counts as
  the newcomer is calibrated against the owner's own first runs of Act 1 at
  review stop 2.
- **The expert** is a harness: memory kept within a run, short triggered
  rules, and helper code kept only when held-out seeds confirm it. Search
  audits its play and does not play for it.
- Reports are trusted for confusion, wording, exploits and bugs, each tied to
  a line in the play log. Numeric ratings of fun are not collected.
- Any claim from a model player is quarantined until a replay reproduces it.

**Tier 3, the designer loop.** Agents read the numbers and reports, propose a
change, and Tier 1 accepts or rejects it.

### Difficulty targets

| Setting | Player | Target | Status |
|---|---|---|---|
| Regular | Newcomer | about 25%, as roughly 80%, 57% and 55% survival by act | owner's number |
| Regular | Expert | 75% or more | hypothesis; reported, not forced |
| Hard | Expert | about 25% | owner's number; tuned last, against a frozen expert |

## 5. Presentation

- **Client:** React for cards, the hand, the case track, leads and menus,
  where text and hover matter. Pixi on WebGL for the stage: backgrounds,
  characters and effects. Desktop first, landscape, usable on a tablet.
- **Characters** are a few generated poses each, moved by code: breathing,
  pull-back, pose swap with a lunge, hit pause, shake, knockback.
- **Images** come from `tools/art/codex_image.py` on the owner's ChatGPT
  login: one image per pose, real transparency, the character's model sheet
  passed by path with the full description in text. `../style/PROBE.md` has
  the measured recipe. The asset catalog is generated from content, and its
  status is read from the files on disk.
- **Frames, icons, the case track, effects and all text** are drawn in code.
- **Audio:** sound effects synthesized offline from seeded parameters; CC0
  music from the checked shortlist in `../../research/audio.md`, loudness
  normalized.

## 6. Order of work after review stop 1

1. `core`, `mechanics`, `protocol`, and the starter content from part 1
   section 6. The wine cellar example passes. The game is playable in text.
2. Tier 0 and the first bots. The forks in part 1 section 9 get settled.
3. The wiki generator, live from this point on.
4. Act 1 content in full, tuned by Tiers 1 and 2. In parallel: the chosen art
   style applied to Act 1, the client, audio.
5. Review stop 2: a playable Act 1 with art and animation.
6. Acts 2 and 3, hard difficulty, the expert harness, full validation.
7. Review stop 3: the finished game.
8. The harness extracted as a skill and scripts, and proven on a second theme.
