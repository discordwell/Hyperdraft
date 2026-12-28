# YARD noir: the client spec

This is the one spec the browser client is built from. It merges two independent designs, [design-claude.md](design-claude.md) and [design-codex.md](design-codex.md), after checking both against the data in `yard/packages/core/src/view.ts`, `observe.ts` and `events.ts` on 2026-12-03. A builder needs nothing else from this folder.

The brief is [bible part 3 section 5](../bible/03-build-and-evals.md#5-presentation). The research behind it is `../../research/tech-core.md`, `art-pipeline.md`, `art-lessons-local.md` and `audio.md`. Words a player reads follow [brand.md](../../../design/brand.md): HYPERDRAFT is written in capitals, and the copy is plain and exact, with no praise and no tutorial voice.

The owner wants a game that works and is fun on the first try, and will not have time to playtest it. Two complaints about earlier work shape every choice here. Cards were samey, and mechanics did not do what their text promised. So the client computes no rule. It draws what `observe` returns, it animates what `step` returns, and every preview it shows comes from running the core.

Art direction is not chosen. The client is built to style packet A ([packet-A.md](../style/packet-A.md), ink and one lamp) as a provisional skin. Every colour, face, texture and motion comes from a token, and every image comes through one asset catalog, so another pick is a re-skin.

## Owner items

Items marked **(owner)** come from [BRIEF.md](../../BRIEF.md) and stay as written until the owner changes them. Code that encodes one carries a dated comment in this form: `// owner 2026-12-02, BRIEF §5: a card is played or spent; a few do both.`

| Owner item | Source | Where the client encodes it |
|---|---|---|
| A card is played for its effect or spent for its symbols; a few premium cards do both | BRIEF §5 | the card face's two halves (§5.6), PLAY and SPEND (§6.1, §6.3), the Both row (§5.8) |
| Playing a card shows the character acting; enemies have a couple of attack frames | BRIEF §1.6 | Augie's play poses (§8.2), the enemy rig (§8.5) |
| Death restarts the whole run | BRIEF §5 | the end of a run (§7.8): no checkpoint, no continue after a loss |
| The map shows whether an encounter is elite | BRIEF §1.4 | the red pencil ring and the word ELITE on a lead card (§7.1) |
| A lead does not show its encounter type outright; its text hints at what it needs | BRIEF §1.4 | the lead card shows the hint symbol and the text, never an enemy lineup (§7.1) |
| Sound effects are synthesized; music is CC0 | BRIEF §5 | the audio area (§8.7, §8.8) |
| The wiki explains mechanics exactly; strategy advice is not needed | BRIEF §1.7 | WIKI links, margin notes with no strategy (§11) |
| HYPERDRAFT in capitals | brand.md | the title screen (§7.9) |

## Contents

1. [Decisions](#1-decisions)
2. [What each design got wrong against the data](#2-what-each-design-got-wrong-against-the-data)
3. [How the client reads the core](#3-how-the-client-reads-the-core)
4. [Screen inventory](#4-screen-inventory)
5. [The encounter screen](#5-the-encounter-screen)
6. [The interaction model](#6-the-interaction-model)
7. [The run screens](#7-the-run-screens)
8. [Animation and sound](#8-animation-and-sound)
9. [Tokens for skin A](#9-tokens-for-skin-a)
10. [The asset catalog](#10-the-asset-catalog)
11. [Teaching](#11-teaching)
12. [Code layout and owners](#12-code-layout-and-owners)
13. [Requests outside the client](#13-requests-outside-the-client)
14. [Test hooks](#14-test-hooks)
15. [Acceptance list](#15-acceptance-list)
16. [Checks the build runs](#16-checks-the-build-runs)
17. [Left out, and why](#17-left-out-and-why)

## 1. Decisions

Where the two designs agreed, this spec keeps the shared idea without comment. Where they differed, it picks one. The encounter layout is Claude's, taken whole, with single ideas grafted from Codex's.

| # | Topic | Pick | Why |
|---|---|---|---|
| 1 | Encounter layout | Claude's: the case band across the top, a full-width stage, then the window column, the hand and the spend clip along the bottom | It gives the illustrated stage 1440 by 424 pixels, where Codex's is 1056 by 322 with 144 px figures. The case reads left to right where packet A's mock puts it, and the spend sits beside the button that commits it. |
| 2 | Spending a card | Claude's clip: a staged card leaves the hand row and sits in a clip slot | What you will spend is one place you see at once. Two presses do it, one that lifts the card and one that spends it, so spending never needs a drag and no single press spends a card. |
| 3 | Previews | Claude's: run `step` on `publicSample` and cut at the first reveal | The sample holds no seed, forced roll, draw order or hidden intent, so no filter bug can leak one. Codex runs the real state and filters the log. |
| 4 | Undo | Claude's: undo a play that revealed nothing | The core is pure and its rolls are keyed by what they decide, so an undo shows nothing a preview did not. Misdrops on a tablet are a likely failure. Codex has no undo. |
| 5 | Input during a replay | Claude's live controls during the player's own `play` replay. Codex's skip-only presses during every other replay | A play changes only cards the player is looking at. An end-of-turn replay redraws the hand, so a press there must never land on a new control. |
| 6 | A targeted card with one legal target | Claude's: PLAY plays it at once and the button names the target | One target leaves no choice to make. |
| 7 | Intents | Claude's: the observation's `text` verbatim in a bubble. Grafted from Codex: every bubble sits in one intent lane | One lane lets the eye compare threats at one height and keeps bubbles clear of the Scene plaque. |
| 8 | Stalling | Codex's: a line on the Scene plaque whenever `stalling` is not null | Rule 159 Stalling comes with enemies on the board (`why: "longFight"`). Claude's plaque appears only on an empty board. |
| 9 | Type faces | Claude's: League Gothic, Source Serif 4 and Courier Prime | brand.md gives Instrument Serif to the HYPERDRAFT lab frame and says each game keeps its own identity. Codex chose the lab's face. |
| 10 | Working title | Codex's: "Four Dollars", with "Harrow, 1931" under it | It is the story bible's draft name. Either way it is one theme token. |
| 11 | Lead board | Claude's: every lead as a full card in one row under a 12-day calendar | Choosing a lead is a comparison, and a list with one reading pane shows one lead at a time. Grafted from Codex: the wording of each `leadGone` reason in the day line. |
| 12 | Card art stand-ins | Codex's: a stand-in image only on the card it depicts; every other card gets its own code-drawn motif | Claude's put Haymaker's art on every Attack, which would print the owner's "samey" complaint on the faces. |
| 13 | A hand of more than five | Claude's: the cards overlap | Faces stay 152 px wide and readable. Codex's no-overlap row shrinks ten cards to 92 px at 1024. No hand over six occurred in 60 random runs (measured). |
| 14 | The end-of-turn receipt | Claude's: ghost pips on the case band and a line under END TURN | The preview sits where the symbols will land. Grafted from Codex: "you lose N HP" read from the sampled enemy turn, and CLOSE THE CASE when the spend ends the encounter. |
| 15 | Rest heal | Codex's: read from a sampled step of the Rest action | Claude's computes 30% of max HP in the client, which copies rule 110. |
| 16 | Teaching | Claude's guided wine cellar and margin notes. Grafted from Codex: forced rolls are cleared when the player leaves the script | The owner will not playtest, and the owner's own encounter teaches spending in five minutes. Codex found that a forced shuffle throws when the player strays. |
| 17 | Animation timings | Claude's durations and its 3-second cap on an enemy turn | Hit-stop and stamps need time to read. The speed setting covers impatience. |
| 18 | Animation engine | Neither: one hand-written timeline on one clock, no GSAP | A skip must land on the exact folded state, and tests must freeze time. One clock the client owns does both. |
| 19 | Speed setting | Codex's: one setting, Normal, Fast or Instant, for every replay | One control instead of two. |
| 20 | Asset file names | Claude's flat names, such as `char.augie.boot.png` | Art drops into one readable folder by file name. Grafted from Codex: each catalog row carries an anchor, a facing and a status read from disk. |
| 21 | Saves | Codex's: one localStorage slot written synchronously with each step, with schema and content hash | A state is about 3 KB of JSON (measured: 2,823 bytes at the start of seed 1), so a synchronous write commits with the step. Grafted from Codex: the last case receipt is saved too. |
| 22 | Who acts in an enemy turn | Codex found the gap | Two Sewer Rats give two `enemyAct` blocks labelled "Sewer Rat". Section 8.3 derives the actor exactly and asks the core for the field. |
| 23 | Room 9 | Claude's single panel, with Codex's scene order from story section 12 | The story sets which scene plays when. One panel keeps the stop between runs short. |
| 24 | Starting a run | Claude's: NEW RUN, then REGULAR or HARD | A seed field is a test tool, and the test hooks take seeds. |
| 25 | Intro beats | Codex's cold-open and boss cards, folded into the `encounterStart` cue | `newRun` returns its first encounter with no events, and Claude's design had no intro for it. |

## 2. What each design got wrong against the data

| Design | It says | The data says | This spec |
|---|---|---|---|
| Claude | Stalling shows as "NO ONE HERE" on an empty board | `stalling.why` is `"longFight"` for rule 159, with enemies present | Stalling is a Scene plaque line whenever it is not null (§4.2) |
| Claude | Places no `EncounterView.plays` | Rule 160's counter, shown from play 20 of 30 (`economy.playsPerTurn`) | Under the energy disc (§4.2) |
| Claude | Off the guided script, "the stated rolls still hold" | A forced shuffle throws unless it is a permutation of the pile (`core/src/rng.ts`, `rollShuffle`) | Clear `run.forced` at the first off-script action (§11.1) |
| Both | Place no `StepView.onFill` | Added by commit 7d2ba1b3 after both designs: the sentence rule 138 runs when the step fills ("When it fills, every Debtor flees."), or null | At the foot of the step card (§4.2, §5.7) |
| Claude | Animates the acting enemy | An `enemyAct` block carries only the enemy's name as its label | Derivation and request (§8.3) |
| Claude | Computes the Rest heal in the client | Rule 110 would live in the client | A sampled step (§6.4) |
| Both | A `trigger` block groups its effects; a `deaths` block removes bodies | The core declares both kinds and never emits them. `triggered` is a flat event before its effect's events, and `defeated` sits inline | `triggered` owns the flash. Both blocks keep typed 0 ms cues (§8.4) |
| Codex | A flag has no public line, so a `StoryPanel` type is needed | `content-noir/src/flags.ts` gives every flag a `meaning`, and `RunView.flags` is public | The casebook prints `meaning` (§7.10) |
| Codex | Previews run on the real state behind a public-prefix filter | `publicSample` (`core/src/engine/public-sample.ts`) redraws every hidden part | Previews run on the sample (§6.4) |

Facts this spec relies on, read from `step`'s real output with scratch scripts on 2026-12-03:

- Rest returns `[day "offDuty"]` holding an `hp` event with cause `heal` (absent at full HP), then a nested `[day "act 1 day N"]` block.
- Closing a case returns `[encounterEnd "victory"]` holding `encounterEnded`, a `cardRemoved` for each encounter-long Junk card, and `[reward <case name>]` with the heal and the gold.
- Taking a card returns `[reward "takeCard"]` holding `cardGained`, any follow-up `leadArrived`, and a nested `day` block.
- Following a lead returns `[day "follow"]` holding `leadGone` (`followed`), `[encounterStart]` and `[turnStart]`.
- In 60 random runs: at most 6 leads on the board (5 or more on 11 of 205 boards), 6 enemies, 45 events in one step, and intent text of at most 46 characters.

## 3. How the client reads the core

### 3.1 Four holders

| Holder | Holds | Read by |
|---|---|---|
| `Session` | the `GameState`, the current `Observation`, the journal (each committed action key with its narration lines from `@yard/protocol`'s `narrate`), the undo stack, the profile and the last case receipt | every decision: what is legal, card faces, intents, Incoming |
| `Timeline` | a cursor over the last step's `EventBlock[]`, depth first, and the presented `View` it folds event by event with `foldEvents` (each event wrapped in a one-child block, or a contiguous run of events at once) | every number that animates |
| `Preview` | pure functions that run `step` on `publicSample(noir, state, PREVIEW_SEED)` and keep the events before the first reveal | ghost pips, damage cuts, a Drink's next bill, END TURN's line, the Rest heal |
| `Layout` | one pure function from the viewport size and the counts (enemies, steps, hand) to rectangles | React and Pixi both, so a sprite and its plate never disagree |

### 3.2 Rules

1. **The core decides and the client draws.** Every control that sends an action maps to one `LegalAction.key`. A card is playable when a legal `play` names its uid. A card is spendable when some legal `endTurn` holds its uid, which covers the window's front card under Ahead of the Story. A target is legal when a `play` names that enemy. The only arithmetic the client does on observed data: it counts printed symbols in the deck, subtracts gold from a price, numbers scry gaps, and diffs two card texts in Study.
2. **One press, one action.** A control re-reads its key against the current `legal` when pressed. A key that is gone does nothing and the status line says "That is no longer possible." A `rejected` result from `step` does the same and leaves the save alone.
3. **Decisions read the newest observation** as soon as `step` returns. The drawing catches up. Section 6.10 says when input waits.
4. **Between replays the two layers agree.** After every replay the presented `View` must equal `projectView(state)`. In development a mismatch throws. In production the client snaps to `projectView(state)` and records the mismatch for `__yard.errors()`.
5. **Hidden things stay hidden.** `View.encounter.unseen` and `shuffled.order` hold the true draw order. Nothing draws them and the DOM never holds them. `intent.action` is never rendered, because under Smoked Glasses it names a hidden intent.

### 3.3 Starting a run

`newRun(noir, { seed, difficulty, profile })` returns a state already inside the cold open, with no events. The client sets the presented `View` to `projectView(state)` and plays the intro beat (§7.2) from the observation: the case title card, the steps dealt in, the enemies wiped in. Request K2 (§13) asks the core for those events.

### 3.4 Which screen shows during a replay

The screen of the step's first observation stays up until one of these.

- **`encounterStarted`** cuts to the encounter screen. The rest of `encounterStart` and the first `turnStart` animate there.
- **A `day` event**, when the step ends on the board, cuts to the board at that event, so leads leave and arrive on the board.
- **The end of the replay** cuts to the final observation's screen.

`encounterEnded` stays on the encounter screen for its stamp. The nested `reward` block's heal and gold then play on the run bar, and the end of the replay cuts to the reward. A `runEnded` with `lost` cuts to Room 9 (§7.8).

While a replay runs, faces of cards come from the final observation (`hand`, `window`, `discard` and the rest) by uid, and from `RunView.deck` for a card no final pile holds. A face's combat number can therefore read its final value a few hundred milliseconds early. Nothing hidden can show this way, because every final pile is public.

### 3.5 Saves

- One slot in localStorage, key `yard.noir.save`, written synchronously after every accepted step and every undo.
- The envelope is `{ v: 1, schema, contentHash, state, journal, profile, receipt }`. Settings live under `yard.noir.settings`.
- On load, `schema` and `contentHash` must match the running content. Otherwise the title says "This save is from another build." and offers NEW RUN. The old envelope stays until a new run replaces it.
- A reload returns to the exact moment, a pending scry included. Staging, selection and targeting reset.
- When storage throws, the game keeps playing and the run bar shows "Not saving: this browser blocked storage."
- The guided wine cellar and worked examples never write the slot.

### 3.6 The profile

The core's `Profile` (`runsPlayed`, `coldOpensSeen`) goes to `newRun`. The client applies `profileAfterRun` once, when `runEnded` commits. For Room 9 the client adds `deaths: { act: ActNo }[]` and `room9Seen: string[]` to the same object in the envelope.

## 4. Screen inventory

### 4.1 Screens

| Screen | Shown when | Draws from | Owner (§12) |
|---|---|---|---|
| Title | the page opens | the save, the profile | run |
| New run | NEW RUN on the title | nothing | run |
| Intro card | a run starts; `encounterStarted` | the case name, `heatTurn`, the act name, the boss's name | run, over the stage plate |
| Encounter | `screen.view` is `"encounter"` | `EncounterView`, `RunView`, the presented `View` | encounter and stage |
| Lead board | `"board"` | `BoardView`, `RunView`, the journal | run |
| Rest | REST on the board, during the `day "offDuty"` replay | the step's `hp` heal event | run |
| Card reward, boss relic | `"reward"` | `RewardView`, the case receipt | run |
| The Fence | `"fence"` | `FenceView` | run |
| Study | `"study"` | `StudyView`, `RunView.deck` | run |
| Room 9 | `runEnded` with `lost`, before the summary | the profile, story section 12 | run |
| Run summary | `"over"` | `OverView`, the journal, `RunView` | run |
| Guided wine cellar | THE WINE CELLAR, GUIDED on the title | `wineCellarExample` | run (teach), over the encounter screen |
| Drawers | DECK, RELICS, CASEBOOK, LOG or a pile | `RunView`, `EncounterView`, the journal | shared |
| Settings, Credits | the menu | the settings, the audio manifest | run |

### 4.2 Every field, placed

Three rules hold on every screen. Nothing a player needs this turn sits in a tooltip: hover and long press only enlarge what is drawn, or open reference. Each fact has one place per screen. A value at zero or absent is not drawn (statuses at 0, Block 0, an empty Both row, no optional step, no rival, no next-turn lines).

**`Observation`**

| Field | On screen |
|---|---|
| `run` | the run bar on every screen, the tables below |
| `screen` | the screen router, by `screen.view` |
| `legal` | every control: each `LegalAction.key` is on exactly one enabled element's `data-action-key`, and `LegalAction.action` is what that element sends |

**`RunView`**

| Field | On screen | Where |
|---|---|---|
| `act` | "ACT 1" and the act's name from content (`acts[].name`, "The Pruitt Girl"). The root element's `data-act` picks the spot colour | run bar, left |
| `day` | a strip of 12 day cells with today lit | run bar; the board's calendar |
| `difficulty` | a "HARD" stamp beside the act. Nothing on Regular | run bar |
| `hp`, `maxHp` | "HP 62/70" | run bar, except on the encounter screen, where the player plate owns it |
| `gold` | "GOLD 114" | run bar |
| `relics[]` | a shelf of relic emblems in the order gained, keyed by `relic`. Pressing the shelf opens the Relics drawer with each `name` and `text`. A relic flashes in place on `triggered` | run bar, middle |
| `deck[]` | "DECK 13", which opens the Deck drawer: every face, sortable by symbol, type and cost | run bar, right |
| `flags[]` | "CASEBOOK 2", which opens the casebook: each flag's `meaning` from content | run bar, right |

**`EncounterView`**

| Field | On screen | Where |
|---|---|---|
| `view` | routes to the encounter screen | |
| `case.name` | the case title in display type | case band, title block |
| `case.id` | not drawn. It keys the stage plate (`bg.case.<id>`) | stage |
| `turn`, `heatTurn` | the turn fuse: boxes 1 to `heatTurn`, the current one lit, "TURN 2". From the Heat turn on it reads "HEAT" and the count of Heat turns so far, `turn - heatTurn + 1` | case band, title block |
| `energy` | a struck-match disc with the number | left column, top |
| `energyCarry` | "KEEPS 2" under the disc, when not null | left column |
| `plays` | its `text` verbatim under the disc, when not null. `played` and `limit` go into the line's accessible name | left column |
| `drunk` | four glasses filled to `drunk` | spend clip |
| `spendLimit` | the number of open slots | spend clip |
| `block` | a Block badge on the player plate | player plate |
| `statuses` | one chip per status above 0: "GRIT 2", "EXPOSED 1", "SHAKEN 1", "BLEEDING 3" | player plate |
| `hand[]` | the hand row in core order, minus staged cards (§5.6, §6.3) | bottom centre |
| `window[]` | the window list, front first, one row per card: cost, name, symbols. Always shown (rule 85) | left column |
| `unseenCount` | "DRAW 5 UNSEEN" on the face-down pile. Its drawer lists the window in order, then the deck's cards that are in no shown pile, sorted by name, under "ORDER UNKNOWN" | left column |
| `discard[]` | "DISCARD 5", which opens the pile in order | left column |
| `exhausted[]` | "EXHAUSTED 1", which opens the pile | left column |
| `habits[]` | the IN PLAY rail: each Habit as a compact card with its full text | stage, top left |
| `enemies[]` | one sprite per enemy, left to right in order, each with a bubble in the intent lane and a plate below (the `EnemyView` table) | stage |
| `scene.name`, `scene.intent` | the Scene plaque: the name, and the intent's `text` when not null | stage, top right |
| `steps[]` | one step card each (the `StepView` table, §5.7) | case band |
| `optional` | the optional card: `name`, `text`, rings, "IF FILLED:" and `reward`, and the TAKE SYMBOLS FIRST toggle (§6.7). `optional.current` is not lit like a main step | case band, side column |
| `meter` | the rival strip: `name`, `size` boxes with `filled` inked, and "WHEN FULL:" with `result` | case band, side column |
| `pending` | the choice tray or banner (§6.6): `choice` picks it, `card` is the revealed face, `remaining` is the count | over the left column and the hand |
| `intentsHidden` | every enemy bubble shows "?" with no text, and Incoming reads "SHOWN THREATS ONLY" | stage, player plate |
| `nextTurn[]` | one line each under "NEXT TURN" | player plate |
| `nextPlayHasBoth` | a "NEXT CARD HAS BOTH" tag | spend clip |
| `bothSpends[]` | a "BOTH" row: each card's name and symbols, outside the slots | spend clip |
| `floorOff` | the FLOOR line reads "NO FLOOR THIS TURN" when two or more cards are staged | spend clip |
| `stalling` | the Scene plaque's second line: a clock glyph and `text` verbatim. `loss` goes into the line's accessible name. `why` picks the inspect link, rule 153 for `"noEnemy"` and rule 159 for `"longFight"` | stage, Scene plaque |
| `incoming.total`, `incoming.afterBlock` | "INCOMING 6 · 1 PAST BLOCK" beside HP. The HP bar marks `afterBlock` as a notch | player plate |

**`CardFaceView`, `CardView`, `HandCardView`** (§5.6)

| Field | On the face |
|---|---|
| `card` | keys the art (`card.<id>`), the rarity notch from content, and the wiki link |
| `name`, `upgraded` | the name line, with "+" after it when `upgraded` |
| `type` | the type line in small caps and the frame mark |
| `cost` | the cost disc. `null` (Junk) draws no disc |
| `symbols` | the spend band's glyphs in the given order, `wild` as the wild glyph |
| `text` | the body, verbatim |
| `uid` | `data-card-uid`, and the identity of every action on the card |
| `paired` | a PAIRED tab |
| `playable` | the cost disc lit, or knocked out when false. The spend band stays live, because an unplayable card is often still spendable |

**`EnemyView` and `IntentView`**

| Field | On screen |
|---|---|
| `EnemyView.uid` | `data-enemy-uid`, the sprite and plate key, and the target number's order |
| `EnemyView.enemy` | the art key (`char.<enemy>.<pose>`) and the wiki link |
| `EnemyView.name`, `EnemyView.cast` | the plate: `cast` large with `name` under it, or `name` alone |
| `EnemyView.hp`, `EnemyView.maxHp` | the plate's HP bar and "5/5" |
| `EnemyView.block` | a Block badge on the plate |
| `EnemyView.statuses` | chips on the plate |
| `EnemyView.intent` | the bubble in the intent lane above the slot. `null` draws no bubble |
| `IntentView.text` | the bubble's words, verbatim ("Club: 8 damage and 2 Shaken on you") |
| `IntentView.attack` | when not null, a fist icon and the attack frame on the bubble. `perHit` and `hits` print in the inspect panel: "8 damage, 1 hit, before Block" |
| `IntentView.hesitate` | a dashed bubble frame |
| `IntentView.name` | the inspect panel's heading |
| `IntentView.action` | not drawn |

**`StepView`** (§5.7)

| Field | On screen |
|---|---|
| `key` | `data-step-key`, the target of `placed`, `stepFilled` and `rewritten` |
| `name` | the step card's title, numbered by position: "2 FIND THE BOTTLE" |
| `text` | the body, with each symbol word drawn as its glyph: "2 of [lens] or [book]" |
| `placed`, `size` | `size` rings with `placed` filled. `size` null draws no rings |
| `survived` | clock ticks filled on a Survive step (request K3 gives the total) |
| `filled` | a DONE stamp |
| `current` | the lit card |
| `onFill` | the sentence verbatim at the foot of the card, in body type at `--fs-xs`, after a rule line. Absent when null. The optional step's is always null, because its reward line says what it does |

**`BoardView` and `LeadView`** (§7.1)

| Field | On screen |
|---|---|
| `leads[]` | one lead card each, in board order |
| `offDutyLeft` | that many tokens and "2 off-duty days left in this act" |
| `lead` | `data-lead-id`, and the letter tag that marks the lead's last day on the calendar |
| `title`, `text` | the title in display type and the whole text in the typewriter face. Flag lines the lead reads are already in `text` |
| `hints` | the hint glyph in a spot disc at the card's top right; a split lead puts one on each route button |
| `routes` | one route button each, with the route name and its hint glyph. Empty means one FOLLOW |
| `lastDay` | "OPEN TO DAY 5", or "LAST DAY" when it is today |
| `reward` | "PAYS" and the text |
| `cold` | "IF COLD" and the text |
| `redPencil` | a red-pencil ring around the title and the word ELITE under it **(owner)** |
| `soured` | a SOURED stamp and a torn edge |

**`RewardView`, `FenceView`, `StudyView`, `OverView`** (§7.3 to §7.8)

| Field | On screen |
|---|---|
| `RewardView.choice` with `choice: "card"` | `options` as faces at reading size, each with TAKE, and SKIP |
| `RewardView.choice` with `choice: "bossRelic"` | `options` as relic tiles (`relic` keys the emblem, `name`, `text`), each with TAKE |
| `FenceView.cards[]` | `card` as a face, `price` on its tag, a SOLD stamp when `sold` |
| `FenceView.relics[]` | a tile with `relic`, `name`, `text`, `price`, and SOLD when `sold` |
| `FenceView.removalPrice`, `removalUsed` | the REMOVE A CARD tile with the price, or "DONE THIS VISIT" |
| `StudyView.left` | "2 UPGRADES LEFT" |
| `StudyView.upgrades[]` | each upgradeable card as a pair: its face from `RunView.deck` and the upgraded face, changed words underlined |
| `OverView.result` | "The run is won." or "The run is lost.", then the summary |

**The presented `View`**, which the timeline folds during a replay. Each field drives the same element as its observation twin.

| Field | Element |
|---|---|
| `hp`, `gold`, `deck` | the player plate's HP (the run bar's elsewhere), GOLD, DECK's count |
| `encounter` | while null after `encounterEnded`, the encounter screen stays as a still picture until the cut |
| `encounter.turn` | the turn fuse |
| `encounter.energy`, `block`, `drunk`, `statuses` | the disc, the badge, the glasses, the chips |
| `encounter.hand[]` (`uid`, `paired`) | the hand row and its PAIRED tabs |
| `encounter.window`, `discard`, `exhausted`, `habits` | the window list, the pile counts, the IN PLAY rail |
| `encounter.unseen` | its length only, as DRAW n UNSEEN. Never its order |
| `encounter.enemies[]` (`uid`, `hp`, `block`, `statuses`) | the sprites and plates |
| `encounter.steps[]` (`TrackStep`: `key`, `placed`, `size`, `survived`, `filled`) | the step cards |
| `encounter.meter` | the rival's inked boxes |

## 5. The encounter screen

### 5.1 The idea

Each card goes one of two ways, and the screen gives each way a place. Up is the fight: drop a card on the stage, or on an enemy, to play it. Right is the case: put a card in the spend clip and its symbols go on the case when the turn ends. The hand sits between them. The case band runs across the top, so the steps read left to right as rule 30 says. The spend clip sits at the bottom right beside END TURN, because a spend happens when the turn ends.

### 5.2 1440×900

The fixture is Regular seed 1 opening on Somebody's Been in Her Room, with Shot of Rye and Case File staged. Dotted marks are previews. One character is about 16 pixels.

```
+--------------------------------------------------------------------------------------+
|ACT 1 THE PRUITT GIRL  DAY [1][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ][B]  GOLD 99  DECK 10  =  |
+--------------+-----------------------+------------------------+----------------------+
|SOMEBODY'S    |1 THE LANDLADY    LIT  |2 THE LOOSE FLOORBOARD  |3 DOWN THE STAIRS     |
|BEEN IN HER   |  1 of [lips]          |  2 of [lens] or [book] |  Defeat all enemies, |
|ROOM          |  (:)                  |  (:)(:)                |  or 3 of [boot] or   |
|TURN 1        |  [ DONE ] dotted      |  [ DONE ] dotted       |  [key]   ( )( )( )   |
|[1][2][3][4][H]                       |                        |                      |
+--------------+-----------------------+------------------------+----------------------+
|IN PLAY                                                        +---------------------+|
|                                                               |DOT'S ROOM           ||
|                                                               |1 Ragpicker arrives  ||
|                                                               +---------------------+|
|                                        +----------------+   <- intent lane          |
|        o                               |(fist) Hook 5   |                             |
|       /|\                              +----------------+                             |
|       / \                                    (R)                                     |
|      AUGIE                                 RAGPICKER                                 |
| +----------------------------------+  +----------------+                             |
| |AUGIE   HP 70/70 [##############] |  |RAGPICKER 14/14 |                             |
| |INCOMING 5 · 5 PAST BLOCK         |  |[##############]|                             |
| +----------------------------------+  +----------------+                             |
+--------------+-----------------------------------------------+-----------------------+
|ENERGY  (3)   | +--------+ +--------+ +--------+              |SPEND AT END OF TURN   |
|              | |1 JAB   | |1 DUCK  | |1 JAB   |              |+---------+ +---------+|
|WINDOW        | |ATTACK  | |SKILL   | |ATTACK  |              ||SHOT OF  | |CASE FILE||
| nothing seen | |[ art ] | |[ art ] | |[ art ] |              ||RYE      | |         ||
|              | |Deal 6  | |Gain 5  | |Deal 6  |              ||[lips]   | |[lens]   ||
|DRAW 5 UNSEEN | |damage. | |Block.  | |damage. |              ||         | |[book]   ||
|DISCARD 0     | |========| |========| |========|              |+---------+ +---------+|
|              | | [boot] | | [key]  | | [boot] |              |DRUNK [ ][ ][ ][ ]     |
|              | +--------+ +--------+ +--------+              |HUNCH lens lips book   |
|              |                                               |[UNDO]  [ END TURN   ] |
|              |                                               | fills 2 steps · -5 HP |
+--------------+-----------------------------------------------+-----------------------+
```

| Region | x, y, w, h | Layer |
|---|---|---|
| Run bar | 0, 0, 1440, 36 | React |
| Case band | 0, 36, 1440, 148 | React |
| Title block | 16, 44, 216, 132 | React |
| Step cards | from x 240. With a side column they share 240 to 1240: 192 wide with 10 between at 5 steps, at most 240 wide with fewer. Without one they share 240 to 1424 | React |
| Side column | 1248, 44, 176, 132, only with an optional step or a rival. With both, each takes 64 high | React |
| Stage | 0, 184, 1440, 424. The plate fills it | Pixi, React overlays |
| IN PLAY rail | 16, 192, 200, up to 280 | React |
| Scene plaque | 1104, 192, 320, 56, and 76 with a Stalling line | React |
| Intent lane | 600, 272, 800, 60. One bubble per enemy slot, at most 3 lines | React |
| Augie | feet at 300, 528. Idle height 280 | Pixi |
| Enemy row | 600 to 1400. Slot width is 800 divided by the enemy count, at most 220. Feet at y 528. A person is at most 190 tall, a rat about 100 | Pixi |
| Player plate | 32, 536, 544, 68, growing 22 upward per NEXT TURN line | React |
| Enemy plates | one per slot, y 536 to 604, at least 96 wide | React |
| Bottom panel | 0, 608, 1440, 292 | React |
| Left column | 16, 616, 224, 276: energy disc, KEEPS and plays lines, window list (24 px rows, scrolling, front row always shown), DRAW, DISCARD, EXHAUSTED | React |
| Hand | 256, 616, 816, 276. Cards 152 by 212, bottom edge at 888. A pending banner takes 256, 616, 816, 28 | React |
| Spend clip | 1088, 616, 336, 276: header, slots 156 by 72, BOTH row, DRUNK, HUNCH and FLOOR lines, UNDO, END TURN (200 by 56) and its line | React |
| Effects overlay | the whole window, no pointer events | SVG |
| Inspect panel | beside what it inspects, at most 360 by 480, kept inside the window | React |

### 5.3 1024×768

The fixture is the wine cellar on turn 3 with six Sewer Rats: the example's first shuffle only, two turns ended with nothing spent (HP 56/70, Incoming 12, measured).

```
+--------------------------------------------------------------+
|ACT 1 DAY [1][ ][ ][ ][ ][ ][ ][ ][ ][ ][ ][B] GOLD 99 DECK 13 =|
+--------+-----------+-----------+-----------+-----------------+
|DOWN IN |1 CALM HER |2 FIND THE |3 THE      |4 GET HER OUT    |
|THE WINE|  1 of     |  BOTTLE   |  LOCKED   |  1 of [boot] or |
|CELLAR  |  [lips]   |  2 of     |  DOOR     |  [lips]         |
|TURN 3  |  ( )  LIT |  [lens] or|  2 of     |  ( )            |
|[1][2][3][4][H]     |  [book]   |  [key]    |                 |
+--------+-----------+-----------+-----------+-----------------+
|IN PLAY                                  +-------------------+|
|                                         |THE CELLAR         ||
|                                         +-------------------+|
|                        Bite 2 Bite 2 Bite 2 Bite 2 Bite 2 Bite 2
|      o                                                        |
|     /|\                  r     r      r      r      r     r   |
|     / \                                                        |
| +---------------------+  RAT 1 RAT 2  RAT 3  RAT 4  RAT 5 RAT 6|
| |HP 56/70  INCOMING 12|  5/5   5/5    5/5    5/5    5/5   5/5  |
| |12 PAST BLOCK        |                                        |
| +---------------------+                                        |
+----------+------------------------------------+--------------+
|ENERGY (3)|+-----++-----++-----++-----++-----+ |SPEND AT END  |
|          ||1 JAB||1 SWT||1 SNP||0 SHT||1 DCK| |+----++----+  |
|WINDOW    ||ATTCK||SKILL||SKILL||SKILL||SKILL| ||    ||    |  |
| nothing  ||Deal ||Apply||Scry ||Gain ||Gain | |+----++----+  |
|          ||6 dmg||...  ||...  ||...  ||5 Bl.| |DRUNK [][][][]|
|DRAW 5    ||=====||=====||=====||=====||=====| |[UNDO]        |
|DISCARD 8 ||boot ||lips ||lens ||lips ||key  | |[ END TURN  ] |
+----------+------------------------------------+--------------+
```

The plate shows "SEWER RAT" in full. The abbreviations above only save columns.

| Region | x, y, w, h | Notes |
|---|---|---|
| Run bar | 0, 0, 1024, 30 | the relic shelf scrolls past 8 emblems |
| Case band | 0, 30, 1024, 120 | |
| Title block | 12, 36, 136, 108 | |
| Step cards | 156 to 896 with a side column (5 steps at 140 wide), 156 to 1012 without | step names wrap to 2 lines at 12 px |
| Side column | 904, 36, 108, 108 | |
| Stage | 0, 150, 1024, 350 | |
| IN PLAY rail | 12, 156, 148, up to 220 | compact cards: name and text at 11 px |
| Scene plaque | 760, 156, 252, 48, and 64 with a Stalling line | |
| Intent lane | 400, 214, 600, 54 | |
| Augie | feet at 200, 436. Idle height 220 | |
| Enemy row | 400 to 1000. Slot width 600 divided by the count, at most 170. Feet at 436. A person at most 160 tall | |
| Player plate | 16, 442, 368, 52 | |
| Enemy plates | y 442 to 496, at least 80 wide | |
| Bottom panel | 0, 500, 1024, 268 | |
| Left column | 12, 508, 148, 252 | |
| Hand | 168, 508, 616, 252. Cards 120 by 180 | |
| Spend clip | 792, 508, 220, 252. Slots 104 by 56 | |

### 5.4 Other sizes and tablets

- Between 1024 by 768 and 1440 by 900, `Layout` interpolates every rectangle linearly on width and height. A side past that range keeps its nearest size in it, and the box scales uniformly to fit the window whole and centres on ink: larger above 1440 by 900, smaller below 1024 wide or 768 high (a short window, or a browser zoomed to 125%). No control is ever cut by the window (2026-12-06, BRIEF 5.12).
- Below 60% of that box (about 614 by 461), a card says "Turn the device to landscape, or widen the window." Phones are out of scope.
- On a tablet in landscape the layout is the same. Every tap target is at least 44 by 44. A tap selects and a press of 400 ms inspects, because there is no hover. LOG and CASEBOOK fold into one MENU button.

### 5.5 Crowding

| What | Range | Rule |
|---|---|---|
| Enemies | 0 to 6 | Slots share the enemy row as §5.2 and §5.3 say. A sprite keeps its character's scale and shrinks only to fit its slot. A plate never goes below 96 px at 1440 or 80 px at 1024. Content has never put more than 6 on the board |
| Steps | 1 to 5, plus the side column | widths as the rectangle tables say |
| Hand | 0 to 10 (rule 18) | Up to 5 sit side by side, 12 px apart. From 6 on they overlap evenly, so at 10 each card shows its left 74 px at 1440 and 55 px at 1024: the cost disc, the start of the name and the first glyph of the spend band. The hovered or selected card lifts whole. The hand does not reflow while the pointer is over it |
| Window | 0 and up | 6 rows visible at 1440 and 5 at 1024, then the list scrolls. The front row never scrolls out |
| Habits | 0 and up | 4 compact cards show, then "+2 MORE" opens the drawer |
| Intent text | up to 46 characters measured | wraps to 3 lines in the slot's bubble. Longer text ends in "…", and the inspect panel has all of it |
| Lead cards | 1 to 6 | §7.1 |

### 5.6 The card face

A card has two halves, one per use: the play on top and the spend band at the bottom **(owner)**.

```
+------------------------+
|(1) JAB+             ◆  |   cost disc; name with "+" when upgraded; rarity notch from content
|ATTACK                  |   type line in small caps
|[ art strip, 3 : 1    ] |   the catalog's art, or the card's own code-drawn motif (§10)
|Deal 9 damage.          |   `text`, verbatim
|                PAIRED  |   a tab, only when paired
|========================|
| [boot]          SPEND  |   the spend band: glyphs
+------------------------+
```

- The text is the observation's `text`, untouched. In an encounter it already carries combat numbers. Keywords (Attack, Skill, Habit, Exhaust, Both, Drink, Pocket, Junk, Spent:) print in small caps where the text says them. The face adds no badge, so nothing is said twice.
- Type marks are shapes, never colours (from Codex). An Attack's frame cuts its top-right corner. A Skill has one rule under the type line. A Habit has a double rule, which matches the IN PLAY rail. Junk shows two crossed strokes where the cost disc would be, a torn bottom edge and no spend band.
- A temporary card carries a "TEMPORARY" corner tag, from the `cardGained` event's `lifetime` seen this session (request K6 covers a reload).
- Sizes: 152 by 212 at 1440 and 120 by 180 at 1024. Text sets at 13 px and 12 px, and at 11 px for the few texts over 90 characters. Hover lifts the card 16 px. The inspect panel shows it at 1.6 times with the upgraded face beside it.

### 5.7 The case band and the step card

```
 lit (current)          done                  waiting                two ways
+----------------+   +----------------+    +----------------+    +--------------------+
|2 FIND THE      |   |1 CALM HER      |    |3 THE LOCKED    |    |3 DOWN THE STAIRS   |
|  BOTTLE        |   |  1 of [lips]   |    |  DOOR          |    |  Defeat all        |
|  2 of [lens]   |   |    [DONE]      |    |  2 of [key]    |    |  enemies,          |
|  or [book]     |   |                |    |                |    |  or 3 of [boot] or |
|  (#)( )        |   |                |    |  ( )( )        |    |  [key]  ( )( )( )  |
+----------------+   +----------------+    +----------------+    +--------------------+
 paper card, the      paper card, a          ink card, paper        each way on its
 lamp over it         rubber stamp           text and outline       own line
```

- Only the current step is paper with the lamp over it. Every other unfilled step is ink with paper text, so it reads "not yet" and stays easy to read.
- Rings are hollow. A placed symbol fills one ring with paper. A preview fills a ring with a dotted outline and puts a dotted DONE on a step it would fill.
- A Survive step shows clock ticks in place of rings, one filled per survived turn.
- A Defeat step prints its words and nothing more. The enemies it names stand on the stage, and counting them is rule 35's job.
- A rewritten step keeps a "REWRITTEN" tag until the encounter ends, tracked from the `rewritten` event.
- A step with an `onFill` sentence prints it at the card's foot, so a player knows before spending that filling it makes the Debtors flee or sets a flag. At 1024 a card that runs out of room shows "WHEN IT FILLS…" and the inspect panel holds the sentence.
- The title block holds the case name and the turn fuse. The side column holds the optional card and the rival strip.

### 5.8 The spend clip

```
+-----------------------------------+
| SPEND AT END OF TURN              |
| +-------------+ +-------------+   |
| | SHOT OF RYE | | CASE FILE   |   |   staged cards, drawn as their spend bands
| |   [lips]    | | [lens][book]|   |
| +-------------+ +-------------+   |
| BOTH  Smoking Gun  [boot][lens]   |   only after a Both card is played
| DRUNK  [#][ ][ ][ ]               |   glasses filled to Drunk
| HUNCH  lens lips book             |   only when staged cards show 3 or more kinds
| FLOOR  +1 WILD                    |   only on a preview `floor`, or "NO FLOOR THIS TURN"
| [UNDO 1]   [ END TURN           ] |
|            fills 2 steps · -5 HP  |
+-----------------------------------+
```

- The clip holds `spendLimit` slots. A Grease Palm slides a third slot out on its `spendLimit` event. Drunk never changes the slots (rule 165, 2026-12-03); a Drink's preview shows its next bill instead (§6.5).
- A staged card is still in the hand as far as the core knows. A card such as Theory, which counts "the other cards in your hand", still counts it, and its printed number already says so.
- The HUNCH line names the kinds the staged cards and Both cards show. "+1 WILD" (or "+2 WILD") appears when the preview has a `hunch` event.
- END TURN's line comes from the spend preview (§6.4): the steps it fills and the HP the coming enemy turn takes. When the spend closes the case, the button reads CLOSE THE CASE and the line drops the HP, because nothing acts after a victory (rule 39).

### 5.9 What Pixi draws and what React draws

- **Pixi draws the world**: the plate, Augie, the enemies, the Scene's image when a case has one, hit flashes, smears, shakes, knockback and the lamp on the stage. Pixi never draws text.
- **React draws everything with words or input**: the run bar, the case band, the bubbles, the plates, the Scene plaque, the hand, the clip, the piles, the panels and every button, placed from `Layout`'s rectangles over the canvas.
- **The effects overlay** is one SVG layer over everything with no pointer events. It draws card flights between regions, glyph flights from the clip to the rings, and stamps.
- Pixi runs only on the encounter screen. Other screens are React with plain `<img>` art from the same catalog.
- Without WebGL, or when the context is lost, the stage draws the plate as a CSS background and the sprites as `<img>` with CSS transforms. Input never waits on the stage.

## 6. The interaction model

### 6.1 Selecting and playing a card

1. **Point** at a card and it lifts 16 px. Rest the pointer 500 ms, or right-click, to inspect it (§6.11).
2. **Press** the upper part of a card to select it. It lifts whole and two buttons appear above it **(owner)**:
   - PLAY, for a card with no target or with exactly one legal target, whom the aim line shows. AIM, when two or more are (§6.2). Disabled with a reason under it when no `play` action names the card (request K5; until then "You cannot play this now.").
   - SPEND, which stages the card (§6.3). Absent on Junk.
3. **Drag** a card, or lift it by a press or its key, and every place that takes it is marked at once, and none that would refuse it (the owner, 2026-12-24, of every game where something is carried: "we should show highlights of the acceptable positions"). `encounter/places.ts` is the one list the marks, a drop and the numbers read.
   - Red is played: a dashed ring, its floor lit, under every man the card is played on, and a frame round the room for a card that names nobody. Yellow is spent: the next free slot, each step of the case its symbols go on, the optional step, and the box that stops a man, he himself too where the card is not played on him.
   - A place where it does more wears a second line: it fells the man, stops a blow, fills the step or closes the case.
   - The card comes under the pointer with its middle, whatever part of it was taken, and its middle decides the place. A place reaches half the carried card beyond its edge, the nearest first.
   - Over a place it lies there before it is let go: on the man, under the step or the box, in the slot. His bar, the step's rings, the struck move, the symbols counted and the heart's red number are those it would leave.
   - Let go anywhere else it goes home and nothing is spent. One that cannot be played says why.
4. Press the selected card again, or Esc, to cancel.
5. A scry's cards are carried the same way (`ScryPanel.tsx`): the row, its numbers and the tray stand as they would with the card where it lies. A click of the mouse lifts one, and the next puts it down.

### 6.2 Targeting

AIM numbers each legal enemy's plate from 1, left to right, and lights it. Press an enemy, or its number key, to play. Left and Right move between targets and Enter confirms. Esc cancels and keeps the staging. While a target is pointed at or focused, its preview draws on it (§6.4).

### 6.3 Spending

1. A press anywhere on a card, its spend band too, lifts it and spends nothing. Stage a lifted card in any of three ways: press SPEND beside it, press the lit slot or a lit step, or press its key. Or drag it, lifted or not, to the clip or a step. The card snaps into the next free slot with a paper-clip sound and a 4 degree tilt.
2. Press a card in the clip to return it to its place in the hand. Drag it from the clip to the stage to play it instead, which unstages it first.
3. A full clip refuses another card, and the card returns with "2 of 2 spends used."
4. When some legal `endTurn` holds the window's front card (Ahead of the Story), that window row grows a spend band too.
5. Staging is client state: a set of uids and the optional-first toggle. After every step the client drops staged uids no longer in the hand. Then, while no legal `endTurn` key equals the staged set, it returns the most recently staged card with a glass clink and one line in the clip: "Duck returned: spend limit 1." A new turn clears the staging.

### 6.4 Previews

The client never places a symbol itself. Three pure functions run the core.

- `previewPlay(state, action)`
- `previewSpend(state, spend, optionalFirst)`, which builds the `endTurn` action
- `previewRest(state)`, which uses the `offDuty` Rest action

Each runs `step(noir, publicSample(noir, state, PREVIEW_SEED), action)` and keeps the events before the first reveal: a `cardMoved` out of `unseen` or into `revealed`, a `shuffled`, an `intent`, or an `arrived` (its cast is rolled). What it cuts shows as words: "then draws", "then scries", "then someone arrives". When nothing was cut, `previewPlay` also returns `observe` of the sampled result, from which a Drink's preview reads `bill.next`.

What each preview draws:

| Preview | Draws |
|---|---|
| Play, on the hovered target | the HP the hit removes as a cut in the enemy's bar; ghost status chips; energy and Drunk changes, and the next bill when it changes ("DRUNK 2 → 3 · NEXT TURN: BILL 1") |
| Spend | dotted rings where symbols land; a dotted DONE on each step it fills; leftover symbols falling off the band's right end with "LOST" and the count; HUNCH and FLOOR badges; END TURN's line |
| Rest | the REST tile's "Heal 8, to 70 of 70", from the first `hp` event with cause `heal`. No such event reads "You are at full HP" |

END TURN's line takes "fills N steps" from the `stepFilled` events in the `spend` block. When an `encounterEnd` block follows the spend, the button reads CLOSE THE CASE. Otherwise "-N HP" is the sum of the player's `hp` losses in the sample's `enemyTurn` and in the next `turnStart` before its first draw. When `intentsHidden` is true, or a reveal comes first, it falls back to `incoming.afterBlock` and adds "SHOWN THREATS ONLY".

Previews run on hover, on a staging change and on a target change, never on idle. They are cached by state revision and action key. A spend preview took 44 microseconds on average over 4,515 states from random play (Claude's design, measured in Node on 2026-12-03).

### 6.5 Drinking

Drunk is paid on the next turn, never the turn you drink (rules 165 to 172; the owner's "play now, pay later", 2026-12-03). A Drink card plays like any other and never touches the clip.

- **Before the drink.** While a Drink is dragged over the stage or its PLAY is pointed at, the DRUNK line shows the sampled result's `bill.next.text` when it is not null ("NEXT TURN: BILL 1 · EACH DRAWN CARD 20% BLURRED · 25% REELING").
- **Through the turn and the enemy turn.** The same line shows `bill.next.text` from the current observation, and END TURN's line carries it while the next bill is above 0.
- **On a billed turn.** A hand card with `blurred` wears a smeared-ink mark; its PLAY is disabled with `why`, unless `bill.blurred.playExtra` lets it be played for that much more energy, and it can be staged in the clip only when `bill.blurred.spend` is not `"no"` (as a wild under `"wild"`). While `bill.reeling` is set, a REELING notice stands over the hand, and each Attack card's text already reads "Miss.".

### 6.6 Pending choices

A pending choice owns the screen until it is answered. Its tray or banner gets a heavy spot frame. The rest of the screen keeps its picture and ignores input, with no scrim. END TURN is disabled with "Finish the choice first." Esc closes an inspect panel and never skips a choice.

- **Scry** (`pending.choice` is `"scryPlace"`; 2026-12-06, BRIEF 5.12). One panel over the stage, clear of the hand and the spend slots, shows every card at once in one row (two or three when many), numbered in draw order, 1 drawn next: the window's cards first (`pending.window`, paper numbers with the eye), then the new ones (`pending.revealed`, spot numbers; those turned up after rule 90's shuffle carry the discard glyph). The card that scries (`pending.by`) stands first, apart behind a dashed rule, unnumbered. The head holds SCRY, the eye with the window's count, +N new (none when the scry turned up nothing), the shuffle mark, "Drag to order: 1 is drawn next.", reset and DONE; a discard tray stands at the right. Drag a card to a gap or the tray, or tap a card then a gap or the tray; any card, an earlier one too, can go to the tray and come back until DONE, which sends one `scryPlace` with the kept cards, front first. Keys: a number picks a card (two digits past the 10th), Left and Right move it, Up and Down pick the next, Backspace sends it to the tray or back (with none picked, brings back the last), Enter is DONE. Staged spends stay staged through it.
- **Topdeck** (`"topdeck"`). The banner, over the spend slots (a choice cannot spend), reads "PUT A CARD ON TOP OF YOUR DRAW PILE" with the count. Each hand card shows the draw pile's glyph in place of its spend band, its words a tooltip. Each choice sends `chooseCard`, and the card flies to the front of the window.
- **Exhaust from hand** (`"exhaustFromHand"`). The banner reads "EXHAUST UP TO 2 CARDS", with DONE, which sends `doneChoosing` when that action is legal. Each hand card shows the Exhaust glyph. Each choice sends `chooseCard`, and the card burns.

A staged card that a choice takes unstages first.

### 6.7 The optional step

The optional card carries a TAKE SYMBOLS FIRST toggle whenever a legal `endTurn` with the staged set has `optionalFirst: true`. It is staging state, off at the start of each turn, and the preview redraws on change. The key is O.

### 6.8 Ending the turn

END TURN sends the legal `endTurn` whose spend equals the staged set in ascending uid order and whose `optionalFirst` equals the toggle.

- It needs a press and release on itself. A card dropped on it does nothing, and it ignores input for 250 ms after any drop.
- When the spend preview's prefix brings HP to 0, or holds an `encounterEnded` with `loss`, the button arms in two presses. The first turns it into "THIS KILLS YOU. PRESS AGAIN", which holds until the staging or the game changes or Esc takes it back; the second sends.
- In the player's first encounter of their first run only: ending a turn with nothing staged, while some single card would place a symbol on the current step (one `previewSpend` per spendable card), asks inline: "End without spending? Your hand is discarded." with END ANYWAY and BACK.

### 6.9 Undo

The owner, 2026-12-26: "honestly being able to undo all the way back to the beginning is kinda degen; IMO for easy mode it should be "when you started the fight."" (this takes the place of his "all the way up to the last act boss" of 2026-12-24), and 2026-12-24: "It should also let you undo shopping decisions and choices when you haven't moved on yet".

On REGULAR:

- In a case every step goes back to where the case began: draws, the foes' turns, and the blow the run was lost by. A case won stays won.
- Between two cases every choice goes back until he goes out to the next case or does something on the next day, what showed him something new too.
- Rolls are keyed by what they decide (rule 129), so whoever goes back and does the same gets the same.
- A lost run that is gone back into has not ended: its count, the profile's death and the record's end go with it, and what was sent of the record stands, the next line saying to where he went back (`back`). Lost again, it counts once.
- UNDO held, or right-clicked, lists the way back: a line a turn of the case he stands in, or a line for the reward and the morning, and under them why it ends there. A press on a line goes there; what he went back over stays on the list, to go forward by again, until he does something else.
- The save keeps how many steps go back (`back`) and nothing more for it. A run opened again is done over from its seed and its journal's keys between the page's frames (`Session.recall`), and where it does not come out at the run as saved, the way back begins at the reload.

On HARD, and in the tutorial:

- In a case a step is undoable when its action is `play`, `chooseCard` or `doneChoosing`, and its events hold no `cardMoved` out of `unseen`, no move into `revealed`, no `shuffled`, no `intent`, no `arrived`, no `turnStarted`, no `encounterEnded` and no `runEnded`.
- The client keeps the state before each undoable step. The stack clears at the first step that is not undoable, so in a case undo never crosses a draw, a scry, a shuffle, a new intent, an arrival or the end of a turn.
- Between two cases every choice can be taken back until he goes out to the next case, from the map too: what he bought, took, passed, had taken out or made better, a day off, an answer to a caller, with its money and health. The last goes first, and all that one press did goes at once. A step stands only if chance showed something by it that nobody could know: it is run again with all that is hidden drawn anew, and what then comes out otherwise was unknown (`session/undo.ts`). What the new day brings does not count. A day off is a new stop too, and what was chosen on the day before it stands.

On both:

- UNDO stands left of END TURN, and at that same place on every page between two cases while there is something to take back; its tooltip names it ("Takes back: Kickflip bought"). Z, Ctrl+Z or Command+Z does the same.
- An undo restores the state, the observation and the journal, rewrites the save, and snaps the drawing back. It plays nothing in reverse. A page between two cases stands as it stood when he chose, still: what it plays as it opens is not played, heard or paid a second time.

Rolls are keyed by what they decide (rule 129), so undoing and replaying a play gives the same result. On HARD an undoable step showed only what its preview showed, so undo takes back a misclick and nothing more.

### 6.10 Input during a replay

- **During a `play` replay** (the player's own card or choice), controls stay live against the new observation. A new action first jumps the running replay to its end. A card element the new observation no longer holds is inert while it animates out.
- **During every other replay** (the end of a turn, the enemy turn, the next turn's start, and every run-screen action), a press anywhere skips. The first press plays the rest at 4 times speed and the second jumps to the end. A press never reaches a control. END TURN, FOLLOW, TAKE, SKIP, BUY, LEAVE and DONE stay inert for 300 ms after such a replay ends.
- Space skips the same way. Esc closes an open panel first, and otherwise jumps to the end.

A skip changes timing only. The client folds the remaining events at once, plays the final intent flips, and the numbers end exactly where the state is. The LOG keeps every narration line.

### 6.11 Inspecting

Right-click, or a 400 ms press on a tablet, opens a reference panel. Nothing in it is needed for this turn.

- **An enemy**: its name and cast, HP, statuses with their rule sentences (rules 73 to 77), its intent's `name`, `text` and attack numbers, and a link to its wiki page. Once request K9 lands, it adds the enemy's pattern in plain sentences from `@yard/wiki`'s `describeEnemy`, so the client and the wiki say the same thing.
- **A card anywhere**: the face at 1.6 times, its upgraded face, and a link to its wiki page.
- **A pile**: its cards. The draw pile lists the window in order, then the other unseen cards sorted by name under "ORDER UNKNOWN".
- **A step**: its text and the rules it uses, linked to the wiki.

### 6.12 Keyboard

Every action has a key. **?** opens the key help.

| Key | In an encounter |
|---|---|
| 1 to 9, 0 | select hand card 1 to 10, left to right |
| P or Enter | play the selected card, or AIM it |
| 1 to 6 while aiming | pick that enemy |
| Left, Right while aiming | move between targets; Enter confirms |
| S | stage or unstage the selected card |
| O | toggle TAKE SYMBOLS FIRST |
| E | end the turn |
| Z or Ctrl+Z | undo |
| Space | skip a replay; a second press jumps to its end |
| Esc | cancel the selection, close a panel, or jump to a replay's end |
| D, X, K, C, L | draw pile, discard pile, deck, casebook, log |
| Tab, Shift+Tab | move focus between the hand, the enemies, the case band, the clip and the buttons |

| Key | On the board and the other screens |
|---|---|
| 1 to 6 | select a lead |
| Enter | follow the selected lead. A split lead asks for Left or Right, then Enter |
| R, S, F | Rest, Study, the Fence |
| 1 to 3, then Enter | take that reward card or relic |
| N | skip a card reward |

Shortcuts ignore repeats, modified keys and open dialogs.

### 6.13 Names, focus and screen readers

- Every element that sends an action is a real `<button>` with `data-action-key` set to the `LegalAction.key`. Its accessible name, and its `data-action-name`, are the name `@yard/protocol`'s `actionNames(obs)` gives that action, the same words the text game prints.
- A polite live region reads the narration lines `narrate(events, before, after)` writes for each step. A rejected action is announced assertively.
- The stage canvas is `aria-hidden`. Every target is reachable as a plate or bubble button.
- Focus order: run bar, case band, stage targets, hand, clip, buttons. A drawer traps focus and returns it to its opener.
- The OS reduced-motion setting is the default for the client's own.

### 6.14 Every action and its control

Each `Action.t` the core has, and the one control that sends it. The fields come from the matched `LegalAction`, never from the client.

| `Action.t` | Fields | Control | Key |
|---|---|---|---|
| `play` | `card`, `target` | PLAY, or AIM then an enemy; or a drop on the stage or an enemy | P or Enter; a number while aiming |
| `endTurn` | `spend`, `optionalFirst` | END TURN (or CLOSE THE CASE), with the staging and the toggle | E |
| `scryPlace` | `window` | DONE on the scry panel, after arranging its cards and its tray | a number, Left, Right, Up, Down, Backspace; Enter |
| `chooseCard` | `card` | The choice's glyph on a hand card during a topdeck or Exhaust choice | the card's number, then Enter |
| `doneChoosing` | none | DONE on the Exhaust banner | Enter on DONE |
| `follow` | `lead`, `route` | FOLLOW on a lead card, or one route button of a split lead | a number, then Enter (Left or Right for a route) |
| `offDuty` | `what` | the REST, STUDY or THE FENCE tile | R, S, F |
| `walkBeat` | none | WALK THE BEAT | Enter |
| `takeCard` | `card` | TAKE under a reward card | a number, then Enter |
| `skipCard` | none | SKIP | N |
| `takeRelic` | `relic` | TAKE under a boss relic | a number, then Enter |
| `buyCard` | `card` | BUY on a Fence card's tag | Tab to it, Enter |
| `buyRelic` | `relic` | BUY on a Fence relic | Tab to it, Enter |
| `removeCard` | `card` | REMOVE in the removal dialog, after picking a card | Tab to it, Enter |
| `leaveFence` | none | LEAVE | Tab to it, Enter |
| `upgrade` | `card` | UPGRADE under a Study pair | a number, then Enter |
| `finishStudy` | none | DONE STUDYING | Enter on it |

## 7. The run screens

Every run screen keeps the run bar. All of them are React. Rectangles are at 1440 by 900, and each screen's 1024 rule follows it.

### 7.1 The lead board

```
+--------------------------------------------------------------------------------------+
|ACT 1 THE PRUITT GIRL   HP 62/70   GOLD 114   relics [o][o]   DECK 13  CASEBOOK 1  =  |
+--------------------------------------------------------------------------------------+
| 1    2    3     4     [5]     6    7    8    9    10   11   12      OFF DUTY          |
|[NC] [CW] [STDY][FENC][TODAY] [ C ][ A ][   ][   ][   ][ B ][BOSS]   [x][x][ ][ ]       |
| DAY 5: The Gray Homburg went cold. Big Sal's Back Office went sour.  2 left            |
+---------------------+---------------------+---------------------+--------------------+
|A CHALK ON THE WATER |B DOWN IN THE WINE   |C BIG SAL'S BACK     |D HER EMPLOYER'S    |
|  TOWER       (lens) |  CELLAR       (lips)|  OFFICE  (key)(ring)|  LETTER            |
|                     |                     |  ELITE   SOURED     |                    |
|Old Tuesday says     |The Ashworths' maid, |Sal's collector came |Bridget owes Fritz  |
|somebody's been      |Bridget, went down   |by the laundry ...   |Haller eleven ...   |
|chalking marks on    |for a bottle of the  |                     |                    |
|the water tower ...  |'09 an hour ago ...  |                     |                    |
|OPEN TO DAY 6        |OPEN TO DAY 11       |OPEN TO DAY 6        |OPEN TO DAY 6       |
|PAYS 15 gold, a card |PAYS 15 gold, a card |PAYS 30 gold         |PAYS 15 gold, a card|
|IF COLD it vanishes  |IF COLD it vanishes  |IF COLD it vanishes  |IF COLD sets a flag |
|      [ FOLLOW ]     |      [ FOLLOW ]     |      [ FOLLOW ]     |[(boot) THE ANCHOR] |
|                     |                     |                     |[(key)  THE STUDY ] |
+---------------------+---------------------+---------------------+--------------------+
| YOUR DECK  boot 4  lens 3  lips 2  key 3  book 1  wild 0                              |
+-----------------------------+-----------------------------+----------------------------+
| REST                        | STUDY                       | THE FENCE                  |
| Heal 8, to 70 of 70.        | Upgrade cards.              | Buy cards and relics, or   |
| Uses the day and 1 off duty | Uses the day and 1 off duty | remove a card. GOLD 114    |
|                             |                             | Uses the day and 1 off duty|
+-----------------------------+-----------------------------+----------------------------+
```

The lead texts are cut short above. The real cards show the whole text.

| Region | x, y, w, h |
|---|---|
| Calendar | 16, 44, 1408, 88: 12 cells and the off-duty tokens at the right |
| Day line | 16, 132, 1408, 24 |
| Lead row | 16, 164, 1408, 548. Cards share the width with 16 px between, at most 336 and at least 220 wide |
| Deck strip | 16, 720, 1408, 32 |
| Off-duty row | 16, 760, 1408, 124: three tiles |

- **The calendar.** A past day shows what was done, from the journal: the case's short name, REST, STUDY or FENCE. Today is lit with the spot colour. Each open lead's letter sits on the cell of its last day. Day 12 reads BOSS.
- **The day line** says what changed this morning, from the step's `leadGone` events by their `title`, in log order: "went cold" (`vanish`), "went sour" (`sour`), "went cold:" and the old card's `cold` text (`consequence`), "was taken off the board" (`pushedOut`), "has no case left to lead to" (`closedRoute`). `followed` is not listed. The LOG keeps every day.
- **The lead cards** use one field order, so a player compares down a column: letter and title, hint glyph, the portrait inset when the catalog has one, the text in Courier Prime at 14 px, OPEN TO DAY, PAYS, IF COLD, and FOLLOW or one button per route. A lead that `legal` forces today reads FOLLOW TODAY, and every other control is disabled by `legal`.
- **The deck strip** counts the printed symbols of `RunView.deck`, wilds apart, so a player can match a lead's hint against the deck.
- **The off-duty tiles** each say "Uses the day and 1 off duty". REST shows the preview's heal. Each tile is enabled only by its `offDuty` action.
- **Walk the beat** replaces the lead row when `walkBeat` is the only legal action, with the words "No lead is open and no off-duty day is left, so you walk the beat."

**At 1024 by 768.** The calendar takes 64 px high with 2-letter cell labels. Up to 4 lead cards share the row. With 5 or 6 the row scrolls sideways, snapping to whole cards, and its right edge shows "+2 LEADS" as a button that scrolls. Lead text sets at 13 px. The off-duty tiles are 88 high.

```
+--------------------------------------------------------------+
|ACT 1  HP 62/70  GOLD 114  [o][o]  DECK 13  CASEBOOK 1      = |
|1  2  3  4 [5] 6  7  8  9  10 11 12            OFF DUTY [x][ ] |
|DAY 5: The Gray Homburg went cold.                            |
+--------------+--------------+--------------+--------------+--+
|A CHALK ON    |B DOWN IN THE |C BIG SAL'S   |D HER EMPLOY- |+2|
|  THE WATER   |  WINE CELLAR |  BACK OFFICE |  ER'S LETTER |LE|
|  TOWER (lens)|        (lips)|  ELITE (key) |              |AD|
|text ...      |text ...      |text ...      |text ...      |S |
|OPEN TO DAY 6 |OPEN TO DAY 11|OPEN TO DAY 6 |OPEN TO DAY 6 |  |
|PAYS ...      |PAYS ...      |PAYS ...      |PAYS ...      |  |
|IF COLD ...   |IF COLD ...   |IF COLD ...   |IF COLD ...   |  |
|  [FOLLOW]    |  [FOLLOW]    |  [FOLLOW]    |[ANCHOR][STUDY]  |
+--------------+--------------+--------------+--------------+--+
|DECK  boot 4  lens 3  lips 2  key 3  book 1                   |
| REST Heal 8       | STUDY Upgrade cards | FENCE GOLD 114     |
+--------------------------------------------------------------+
```

### 7.2 Following a lead, and the intro card

Following plays a 600 ms beat: the card lifts toward the camera, today's page tears, and the encounter cuts in. There is no loading screen, because the core is local and each act's art loads on the title and the board.

The intro card is part of the `encounterStart` cue. Over the stage plate it shows the case name in display type, "HEAT ON TURN 5" from `encounterStarted.heatTurn`, and on day 12 the boss's name from its `arrived` event's enemy. It holds 900 ms. A press skips it. A new run plays it from the first observation (§3.3), with "HARROW, 1931" and "DAY 1" above the case name. A `day` event with a new act adds an act card: "ACT 2" and the act's name for 1,200 ms, with the spot colour switching at the cut.

### 7.3 The card reward and the boss relic

```
+--------------------------------------------------------------------------------------+
| run bar                                                                              |
+--------------------+-----------------------------------------------------------------+
| CASE CLOSED        |  +--------------+  +--------------+  +--------------+          |
| Somebody's Been    |  |1 BLACK COFFEE|  |1 SUCKER PUNCH|  |1 RAINY DAY   |          |
| in Her Room        |  |SKILL         |  |ATTACK        |  |  FUND  HABIT |          |
| CLOSED ON TURN 3   |  |[ art ]       |  |[ art ]       |  |[ art ]       |          |
| HEALED 5, TO 69    |  |full text     |  |full text     |  |full text     |          |
| +15 GOLD           |  |[key]         |  |[boot][lens]  |  |[key]         |          |
|                    |  +--[ TAKE ]----+  +--[ TAKE ]----+  +--[ TAKE ]----+          |
| YOUR DECK boot 4 lens 3 ...                                             [ SKIP ]    |
+--------------------+-----------------------------------------------------------------+
```

- **The receipt**, at 16, 52, 288, 640, is built from the `encounterEnd` block: the case name, "CLOSED ON TURN n" from `encounterEnded.turn`, the heal that landed, the gold, and any relic gained as a tile with its text; an exhibit the fight gave (its close's, or its optional step's) by its name beside the Casebook's mark, its meaning under the pointer (Her Mark 5). It is saved in the envelope, so a reload on this screen still shows it.
- **The card choice**: the options at 1.4 times hand size, each with TAKE, and SKIP. Pointing at an option adds its symbols to the deck strip as ghosts.
- **The boss relic choice**: three tiles, 300 by 344, with the name, the whole text at 16 px, and TAKE. There is no SKIP, because no skip action is legal.
- **At 1024**: the faces at 1.2 times, and the receipt as a 72 px band above them.

### 7.4 The Fence

Rosa's bust stands at the left, from the catalog. Six cards sit in one row at 1440, and in two rows of three at 1024. Three relic tiles and the REMOVE A CARD tile sit below.

- Each card has a price tag from `price`. When content's list price for the card's rarity (`economy.cardPrice`) is higher, the tag shows the list price struck through beside the real one.
- An item no buy action names keeps its face, knocks out its tag, and says "NEED 25 MORE" (the price minus gold). A sold item stays in its slot with a SOLD stamp.
- REMOVE A CARD opens a 640 by 600 dialog of the deck with the price. A card with no `removeCard` action shows knocked out with "Cannot be removed." REMOVE commits the selected card.
- LEAVE says "Leave. This ends the day."

### 7.5 Study

Each upgradeable card shows as a pair: the face from `RunView.deck` and the face from `upgrades`, side by side, with changed words underlined in spot ink. The underline comes from a word diff of the two `text` strings. "2 UPGRADES LEFT" sits at the top. UPGRADE under a pair sends `upgrade`, and the card takes a "+" stamp. DONE STUDYING sends `finishStudy` and reads "Done. 1 upgrade unused." when one is left. At 1024 the pairs list scrolls.

### 7.6 Rest

Rest has no view of its own. Choosing REST plays Doc's morgue for 1.2 seconds over the board: Doc's bust, a hanging bulb, the heal number rising in the run bar, then the day turning. A press skips it.

### 7.7 Walking the beat

When `walkBeat` is the only action, the board shows one WALK THE BEAT button with the rule's words. The step plays like following a lead, with "ON THE BEAT" above the case name on the intro card.

### 7.8 The end of a run

**Lost.** The encounter ends on Augie's hurt pose and an ink wipe **(owner: death restarts the whole run)**. Then Room 9: one panel with no spot colour, green walls drawn as paper on ink, a hanging bulb and Strand at the desk. One scene plays, the first eligible in this order (story section 12), and each plays once:

| Order | Scene | Eligible when |
|---|---|---|
| 1 | Stop Telling It With the Mayor In It | the third death or later, with Mayor Hale seen on a stage |
| 2 | You Told It Different | the first death in Act 3 |
| 3 | Another Dollar | a death in Act 2 |
| 4 | Toe Tag | the second death in Act 1 |
| 5 | From the Top | the first death |

With none eligible, Strand reads back one true line from the dead run (story section 12's hint). A press moves on to the summary.

**The summary**, from the journal: the act and day reached, and the case and turn that ended the run; each case closed, with its turns and the HP it cost; the deck and the relics as they stood; the seed, with COPY. The button AGAIN, FROM THE FOUR DOLLARS starts a new run.

**Won.** The ending panel (`panel.ending` in the catalog), then the same summary and NEW RUN. The Act 1 build wins after the boss's rewards, and says "Act 1 complete."

### 7.9 The title and a new run

What starts a run is the same on every game's title (`docs/yard/shell/starts.md`: the words, the order, what is lit, what a press asks); Harrow draws it by itself.

- "HYPERDRAFT YARD" in small capitals over "Harrow, 1931". The title is a theme token **(owner: HYPERDRAFT in capitals)**.
- CONTINUE, when a save loads, with that save's day and HP.
- REGULAR, HARD and TUTORIAL, each one press. Over a saved run REGULAR and HARD first ask in their own place: "You have a run in act 2 on Hard. Press again to give it up". While a button asks, it alone is lit.
- THE LAST RUN after a run that is over, WIKI, SETTINGS and CREDITS, small.

The first press anywhere on the title starts the audio context.

### 7.10 Drawers

A drawer slides over the right 384 px (344 at 1024) and keeps the screen behind it. Esc closes it.

- **Deck**: every owned face, sortable by symbol, type and cost, with a count.
- **Relics**: each relic's emblem, name and text, in the order gained.
- **Casebook**: what you have found out, the newest day first and what you have not looked at yet marked and first in its day: what the steps turned up, what people said that matters later (`content-noir/src/story/found.ts`) and each set flag's `meaning`, each line once. Beside it, the promises made to you and today's leads. The tab's red number counts the lines not looked at, and opening the casebook clears it. LOG opens the log.
- **Log**: the journal's narration lines for this encounter or day, newest at the bottom, the last 200 kept on screen.
- **Piles**: the window, the draw pile, the discard and the exhausted pile, as §6.11 says.

### 7.11 Settings and credits

- Volume per bus: master, music, ambience, effects, interface.
- Replay speed: Normal, Fast or Instant.
- Motion: as the system says, reduced, or full.
- Margin notes: on or off, and RESET MARGIN NOTES.
- On iOS: "Play sound when the mute switch is on", which sets `navigator.audioSession.type` to `"playback"` where it exists.
- CREDITS lists every music and ambience file from the audio manifest with its author, licence and evidence link.

## 8. Animation and sound

### 8.1 Rules

- A step's events play in log order, depth first, as `foldEvents` reads them. Each event folds into the presented `View` as it starts, and motion is decoration over folded values. A block is a unit of timing. An `hp` or `block` event that follows a `hit` plays with the hit.
- Poses swap hard, with no crossfade, because a crossfade of two inked poses makes a brown double exposure (packet A).
- A hit flash fills the target's own silhouette with paper for 48 ms. A smear is a few ink speed lines, never a blur. At most 3 paper flashes show in any second; later hits keep their pose and numbers.
- Breathing is a vertical scale of 1.2% over 3.2 seconds. Pull-back, lunge, shake and knockback are plain transforms.
- Speeds: Normal is the table below. Fast halves every duration. Instant folds each replay at once, plays no event sounds, and shows only the final intent flips and stamps. Reduced motion turns every move into a cut with an 80 ms hold, with no shake, flash or sway.
- At most 3 effect sounds play at once, plus 1 interface sound. The same cue fired twice within 40 ms plays once.
- Hidden things stay hidden in motion. A card leaving `unseen` flies face down until it clears the pile. A shuffle animates backs.

### 8.2 Augie's poses

The story gives Augie 8 poses: idle, boot, lens, lips, key, book, drink and hurt. Playing a card shows Augie doing it, and spending a card shows him working the case **(owner)**.

| Moment | Pose | Stand-in until the art exists |
|---|---|---|
| Play an Attack | boot | `detective_punch` |
| Play a Drink card | drink | `detective_idle` with a 6 degree tilt |
| Play a card aimed at an enemy that is not an Attack | lips | `detective_idle` |
| Play a card whose first operation is a scry | lens | `detective_examine` |
| Play any other card | book | `detective_examine` |
| Each spent card lifting from the clip | the pose of that card's first symbol; a wild uses book | as above |
| A hit that gets past Block | hurt, for the hit-stop | a 6 px knockback on idle |
| Drunk 3 or more | idle with a code sway of 2 degrees | the same sway |

The table is theme data (`theme.poses`), keyed by card type, first operation and target kind, read from the card's content definition.

### 8.3 Who acts in an enemy turn

An `enemyAct` block's label is the enemy's name, so two Sewer Rats are indistinguishable by label. The core runs one `enemyAct` block per enemy of a snapshot of the row taken as the enemy turn starts, left to right, skipping one that is gone, and opens the block even when the enemy hesitates or has no intent (`core/src/engine/enemy-turn.ts`). So the client derives the actor exactly.

1. On entering an `enemyTurn` block, snapshot the presented row's uids and set a cursor at its start. Heat's Grit, which comes first, changes no one's place.
2. On entering each `enemyAct` block, move the cursor past every uid no longer in the presented row. The uid under the cursor is the actor. Then move the cursor one past it.
3. In development, assert that the label equals that enemy's name.

Measured on 2026-12-03 over 1,876 `enemyAct` blocks in 80 random runs (1,557 of them with more than one enemy): every derived actor's name equalled the label, and in the 279 blocks that open with the actor's own Block removal or Bleeding, that event's uid equalled the derived uid.

Request K1 asks the core to carry the uid on the block. When it lands, the client reads it and keeps the assertion.

### 8.4 Blocks

| Block | Budget at Normal | Shape |
|---|---|---|
| `play` | 500 to 700 ms | the card flies to the play point above Augie, Augie poses, the effects play, the card leaves for its pile |
| `trigger` | 0 ms | not emitted by the core today; `triggered` carries the flash |
| `turnStart` | at most 800 ms | Block drops, Bleeding ticks, a glass empties, energy relights, then the draws, 90 ms apart |
| `endTurn` | the `spend` block's time, then 200 ms | the unspent hand slides to the discard pile together; a Pocket card slides to the left end |
| `spend` | at most 1,400 ms | the turn's payoff: each spent card lifts from the clip, Augie takes its pose, glyphs fly to their rings, each filled step is stamped |
| `enemyTurn` | at most 3,000 ms | §8.6 |
| `enemyAct` | 450 to 600 ms with a hit, 300 ms otherwise, 200 ms for an empty block (a "…" pulse on the bubble) | wind-up 100, lunge 120, hit 80 plus hit-stop, return 150. The actor shows its attack pose for the lunge and its hit pose when hit |
| `sceneAct` | 400 ms | the plaque pulses, then its effects |
| `deaths` | 0 ms | not emitted by the core today; `defeated` carries the fall |
| `caseStep` | 500 ms | the stamp |
| `encounterStart` | 1,800 ms | the intro card (900), then the plate, the steps dealt left to right 80 ms apart, the enemies wiped in, the bubbles flipped together |
| `encounterEnd` | 1,200 ms on a victory, 1,600 ms on a loss | |
| `day` | 600 ms | the calendar's page tears |
| `reward` | 300 to 600 ms | the receipt lines count in |
| `fence` | 300 ms | the bought item stamps SOLD |
| `study` | 450 ms | the "+" stamp |

### 8.5 Events

Sound names are the cue ids of §8.7. "silent" means the event makes no sound of its own.

| Event | Case | What moves | ms | Sound |
|---|---|---|---|---|
| `cardMoved` | `unseen` or `window` to `hand` | a draw: the card flies from the pile (face down until it clears it when from `unseen`) or from the window list, and lands at `index` | 160, 90 apart | `card.draw`, rising with `index` |
| `cardMoved` | `hand` to `resolving` | the card lifts to the play point above Augie | 140 | `card.play` |
| `cardMoved` | `resolving` to `discard` | the card shrinks into the discard pile | 180 | `card.discard` |
| `cardMoved` | any to `exhausted` | the card burns: an ink edge eats it from the bottom up | 300 | `card.exhaust` |
| `cardMoved` | `resolving` to `habits` | the card shrinks into the IN PLAY rail and pins | 250 | `card.pin` |
| `cardMoved` | `hand` to `discard` in a `spend` block | the staged card leaves the clip for the discard pile once its glyphs leave it | 200 | `card.gather` |
| `cardMoved` | `hand` to `discard` elsewhere | at the end of a turn, the unspent cards slide off together | 200 | `card.gather`, once |
| `cardMoved` | `hand` to `window` or `unseen` | a topdeck: the card flies to the front of the window list or the draw pile | 200 | `card.tap` |
| `cardMoved` | `unseen` to `revealed` | a scry reveal: the card flips up into the scry panel | 220 | `card.flick` |
| `cardMoved` | `revealed` to `window` or `discard` | the card slides into its gap or the bin | 160 | `card.tap` |
| `cardMoved` | `deck` to a pile | a created card: Junk is slapped in from the acting enemy or the Scene plaque; any other card wipes in where it lands | 300 | `card.slap` for Junk, `card.draw` otherwise |
| `cardMoved` | to `gone` | a temporary card wipes out | 150 | silent |
| `cardMoved` | any other pair | the card flies between the two places, face down if either end is `unseen` | 200 | `card.discard` |
| `shuffled` | | backs riffle from the discard pile into the draw pile; at the encounter's start the deck squares into a stack | 400, or 300 at the start | `card.shuffle` |
| `paired` | | a PAIRED tab snaps onto each card and a short ink tie joins them for 120 ms | 160 | `card.pair` |
| `handFull` | | the hand bumps and "HAND FULL" shows at the draw pile | 400 | `ui.thud` |
| `cardGained` | | outside an encounter the card flies to DECK; inside, nothing until its `cardMoved` | 350 | `card.slide` |
| `cardRemoved` | | the card tears in two and drops | 400 | `card.rip` |
| `cardUpgraded` | | a "+" stamp hits the card and the changed words retype | 450 | `ui.stamp` |
| `hit` | | the target flashes paper, shakes 4 px and is knocked back 20 px, easing back over 300 ms. Hit-stop: 40 ms plus 6 ms per point, at most 100. `amount` pops over the target; `absorbed` pops a separate Block number that cracks | 220 plus hit-stop | `hit.attack` when `attack`, `hit.other` otherwise, louder with `amount`; `hit.blocked` for the absorbed part |
| `hp` | `damage` | the number ticks to `after` and the bar shortens, with the hit | 200 | silent |
| `hp` | `bleeding` | a drip mark and "-N" over the unit | 250 | `status.bleed` |
| `hp` | `stalling` | a clock face and "-N" over Augie; the Scene plaque's Stalling line pulses | 300 | `clock.toll` |
| `hp` | `heal` | "+N" rises and the bar fills | 300 | `heal` |
| `block` | | a gain slams the badge in; a loss to a hit cracks it; the loss at a turn's start empties it | 180 | `block.gain` on gains only |
| `status` | | a gain stamps the chip in; a drop shrinks it | 180 | on gains: `status.grit`, `status.exposed`, `status.shaken`, `status.bleed` |
| `energy` | | the disc relights on a gain and dims on a cost | 150 | `energy.gain` on gains outside `turnStart` |
| `drunk` | | a glass fills or empties | 250 | `drink.pour` on gains |
| `spendLimit` | | a slot slides out of the clip, or a padlock closes one; `lasts` sets "THIS TURN" or "THIS CASE" on it | 300 | `ui.drawer` or `ui.lock` |
| `arrived` | | the enemy walks in from the stage's right edge into the new right-end slot; the others slide left to make room. `cast` and `hp` fill its plate | 350 | `step.foot`, or `step.scurry` for a swarm |
| `defeated` | `killed` | the enemy holds its hit pose, turns solid ink and wipes away; its plate folds | 400 | `body.fall` |
| `defeated` | `fled` | the enemy turns and leaves to the right | 350 | `step.away` |
| `triggered` | | the source flashes with a spot ring: a relic emblem on the shelf, a Habit on the rail, or an enemy's plate. The events after it are its effect | 250 | `relic.tick` for a relic, `card.pin` for a Habit, silent for an enemy |
| `intent` | | the actor's bubble flips to the final observation's intent for that actor (a "?" under `intentsHidden`). The event's `action` is never drawn. At the end of an enemy turn every bubble flips at once | 150 | `paper.flick`, once per group |
| `spent` | | the staged cards lift from the clip and their glyphs detach; a Both card's glyphs come from the BOTH row | 200 | silent |
| `hunch` | | a HUNCH stamp in the clip and `wilds` wild glyphs appear | 400 | `case.hunch` |
| `floor` | | a FLOOR stamp in the clip and `wilds` wild glyphs appear | 350 | `case.floor` |
| `placed` | | `n` glyphs fly from the clip to the step's rings (the optional card when `optional`), each ring filling as it lands, up to `after` | 120 each, 60 apart | `case.place`, one note per glyph |
| `symbolsLost` | | `n` leftover glyphs drop off the band's right end and crumble | 300 | `case.lost` |
| `survived` | | a clock tick fills on the Survive step | 200 | `clock.tick` |
| `stepFilled` | | a rubber stamp hits DONE, the card turns paper and the lamp swings to the next step; the optional step takes a smaller stamp | 500 | `case.stamp` |
| `rewritten` | | the step card tears off the rail and a new card types itself in place, with `placed` filled and a REWRITTEN tag | 600 | `case.typewriter` |
| `meter` | | the rival's boxes ink in or clear one at a time | 200 per box | `pen.scratch` per box |
| `meterFull` | | a banner with the rival's result drops over the case band | 800 | `case.sting`, and the music ducks |
| `encounterStarted` | | the case band deals `steps` (with their starting progress) and the rival strip from `meter` | inside `encounterStart` | `case.open` |
| `turnStarted` | | the turn fuse advances its lit box | 300 | `clock.tick` |
| `heat` | | the fuse lights HEAT; the enemies' Grit comes in their own `status` events | 500 | `heat.whistle` |
| `encounterEnded` | `victory` | CASE CLOSED stamps across the case band | 1,200 | `case.closed`, and the music ducks 9 dB |
| `encounterEnded` | `loss` | Augie holds the hurt pose and an ink wipe closes the stage | 1,600 | `run.lost`, and the music stops |
| `gold` | | the gold number counts to `after` | 300 | `coins` |
| `flag` | | a casebook line types itself under the case band or the calendar: "Noted:" and the flag's `meaning` | 900, not blocking | `pencil.scratch` |
| `relic` | | the relic's emblem flies to the shelf | 600 | `relic.set` |
| `day` | | the calendar's page tears off; a new `act` adds the act card | 600 | `paper.tear` |
| `leadArrived` | | the lead card slides onto the board and pins, 120 ms apart; with `soured`, it lands with the SOURED stamp | 400 | `card.pin` |
| `leadGone` | `followed` | the card lifts away | 300 | silent |
| `leadGone` | `vanish` | the card burns | 400 | `card.exhaust` |
| `leadGone` | `sour` | the card crumples; its soured version arrives in the next event | 500 | `paper.crumple` |
| `leadGone` | `consequence` | the card burns and its cold text types into the day line | 600 | `card.exhaust`, `pencil.scratch` |
| `leadGone` | `closedRoute` | a pen line strikes the card through, then it lifts away | 400 | `pen.scratch` |
| `leadGone` | `pushedOut` | the card slides off the board's edge | 350 | `card.slide` |
| `runEnded` | `won` / `lost` | the ending panel, or the cut to Room 9 | 2,000 | `run.won`, or Room 9's room tone |

The timing and cue tables are typed as mapped types over the core's unions: `{ [K in GameEventKind]: ... }` and `{ [B in BlockKind]: ... }`. A new event or block kind in `events.ts` then fails to compile until every layer has written its cue, and "nothing" is written `null` or `"silent"`, never left out.

### 8.6 The enemy turn's budget, and skipping

**The budget.** An enemy turn, from the start of its `enemyTurn` block to its last `intent` flip, takes at most 3.0 seconds at Normal, whatever the enemy count.

**When it does not fit.** Acts start in order, left to right (rule 51). When their natural times add up to more than the budget, each act starts before the one before it ends. The gap between starts shrinks evenly, down to 150 ms. Hits on Augie still land one after another, so his HP counts down in readable steps. The final intent flip happens at once for every enemy.

**Skipping** is as §6.10 says. A skip never loses the narration, and the numbers end where the state is.

### 8.7 Sound cues

Every effect sound is rendered offline from a seeded patch (`scripts/render-sfx.ts`) at 48 kHz mono, in three variants each; a cue picks its variant by the event's serial number in the session. Patches are normalized in float before writing 16-bit PCM, because a raw render of a revolver shot peaked at +4.8 dBFS (audio.md). Cues are scheduled on the audio clock with a 25 ms scheduler and 100 ms lookahead. A skip ramps playing sounds out over 20 ms and drops queued ones.

| Cue | Patch sketch |
|---|---|
| `card.draw` | 100 ms seeded noise swish, band-pass 2.6 kHz falling to 740 Hz, pitch up 40 cents per hand index |
| `card.play` | 60 ms dry snap: a 36 ms filtered click and a 1.2 kHz tick |
| `card.discard`, `card.gather` | soft paper swish, 120 ms; `gather` doubles it 30 ms apart |
| `card.exhaust` | match flare (noise burst through 3 kHz) then a 200 ms crumple of paper grains |
| `card.pin`, `card.pair` | 55 ms 800 Hz pulse with a 1.6 kHz overtone; `pair` is two of them 13 ms apart |
| `card.tap`, `card.flick` | 36 ms click; `flick` is a 76 ms thin sweep 3.4 to 1.5 kHz |
| `card.shuffle` | 18 to 40 paper grains across the shuffle's duration, seeded levels within 2 dB |
| `card.slap`, `card.slide`, `card.rip` | a paper slap with an 80 Hz body; a 150 ms slide; a 250 ms tear of noise through a falling band |
| `hit.attack` | 110 ms noise slap with a sine body falling 112 to 54 Hz |
| `hit.other` | 144 ms 55 Hz thump with a low-passed crackle |
| `hit.blocked` | a wood knock: 70 ms damped 1.3 kHz partial over a 190 Hz tap |
| `block.gain` | a wood block, 60 ms |
| `status.grit`, `status.exposed`, `status.shaken`, `status.bleed` | a knuckle crack; a cloth rip; a 200 ms tremolo; a 90 ms drip swept 600 to 190 Hz |
| `heal` | 150 ms two soft sines, 330 then 440 Hz |
| `energy.gain` | a match strike, 80 ms |
| `drink.pour` | 180 ms band-passed noise, 450 to 1,300 Hz, with bubble pulses |
| `ui.drawer`, `ui.lock`, `ui.thud`, `ui.stamp` | a wooden slide; two square transients through 650 and 1,200 Hz; a dull 90 Hz bump; a paper slap with an 80 Hz sine |
| `step.foot`, `step.scurry`, `step.away` | a heel and toe 38 ms apart; four quick light ticks; the heel and toe fading |
| `body.fall` | 135 ms low-passed noise and a 72 Hz impact |
| `relic.tick`, `relic.set` | 90 ms impulse through 410 and 780 Hz bands; the same with a 180 ms tail |
| `paper.flick`, `paper.tear`, `paper.crumple` | a short sweep; a 300 ms tear; 250 ms of grains |
| `case.open` | a door: friction pulses through 125, 250 and 560 Hz ending in a 72 Hz knock, then a 300 ms two-note sting |
| `case.place` | 85 ms pitched strike: boot 146 Hz, lens 220, lips 247, key 330, book 185, wild 277. Without symbol names (request K8) every glyph uses 220 |
| `case.hunch` | a rising four-note figure on 220 and 277 Hz brushed tones |
| `case.floor` | a low two-note figure, 146 to 110 Hz |
| `case.lost` | a 110 ms low falling blip |
| `case.stamp` | a 130 ms paper slap and an 80 Hz sine, with a short chord |
| `case.typewriter` | a burst of 12 to 20 seeded key clicks |
| `case.sting` | three damped noise ticks at 0, 44 and 90 ms over a 270 Hz body |
| `case.closed` | 320 ms of two brushed tones at 196 and 293 Hz, and a dry stamp |
| `pen.scratch`, `pencil.scratch` | 110 ms seeded pulses between 700 and 2,200 Hz; the pencil softer |
| `clock.tick`, `clock.toll` | a 44 ms 1.2 kHz tick; a 240 ms toll of 123 and 185 Hz resonances |
| `heat.whistle` | a rising 500 ms whistle |
| `coins` | 120 ms impulse ringing at 690, 1,320 and 2,190 Hz |
| `run.lost`, `run.won` | a 300 ms descending triangle, 185 to 110 Hz; the case-closed figure an octave up |

Every sound-only distinction also shows on screen, so nothing depends on hearing.

### 8.8 Music and ambience

| Where | Track (audio.md section 2) |
|---|---|
| Title | Once In a While |
| Board, Study, Rest | Stay Around |
| The Fence | Drunken Saloon |
| Act 1 encounters | Moil, with its 1.75 s lead trimmed |
| Act 1 elites and the boss | Spy Loop, with its 1.47 s tail cut |
| Act 2 | Passenger |
| Act 3 | Ambient Horror Track 01, and When the Shadows Gather for elites and bosses |
| Room 9 | room tone only |

- Buses: master, then music, ambience, effects and interface, each with a user volume. A limiter on master at -1 dBTP.
- Music and ambience are normalized offline to -18 LUFS integrated, -1 dBTP. Long tracks play through `MediaElementAudioSourceNode`. Loops under 45 s play from buffers.
- Formats: WebM Opus first and AAC in `.m4a` as the fallback, chosen with `canPlayType`.
- Case stamps and boss arrivals duck the music 6 to 9 dB with `setTargetAtTime`, about 30 ms down and 300 ms back. Drunk 3 detunes the music bus 15 cents and Drunk 4, 30 cents.
- Rain and bar beds come from the CC0 Freesound recordings in audio.md on the ambience bus.
- The audio context starts on the first press on the title screen.
- `scripts/audio-manifest.ts` lists every file with its author, licence, evidence URL, the date checked, the trim and the measured loudness, and fails on a file whose licence, integrity, silence or loudness check fails.

## 9. Tokens for skin A

Every colour, face, texture, line and motion the client draws comes from a token. Components hold no literal colour, and a lint fails any hex, `rgb()` or `hsl()` literal in `src/` outside `src/shared/theme/`. Another style pick then changes token values, the glyph tables and the catalog, and nothing else.

One source, `src/shared/theme/skin-a.ts`, exports the tokens. At start-up it writes them as CSS custom properties for React, and Pixi imports the same object. The root element carries `data-act="1"`, `"2"` or `"3"`, which switches the spot.

### 9.1 Colour

| Token | Act 1 | Act 2 | Act 3 | Use |
|---|---|---|---|---|
| `--ink` | `#0F0D0C` | same | same | panels, outlines, shadows, text on paper |
| `--paper` | `#EFE4CB` | same | same | cards, the lit step, text on ink |
| `--spot` | `#E8931C` | `#A3161A` | `#8FC43A` | the act's one colour: the lamp, today, selection, the red-pencil ring |
| `--on-spot` | `--ink` | `--paper` | `--ink` | text and glyphs on a spot fill |
| `--spot-on-ink` | `--spot` | `--paper` | `--spot` | spot-coloured text or thin marks on ink |
| `--key` | `#0000FF` | same | same | never drawn; the matte key for sprites |

Contrast ratios behind `--on-spot` and `--spot-on-ink`, by the WCAG formula (computed 2026-12-03):

| Pair | Ratio |
|---|---|
| paper on ink | 15.35 |
| ink on amber | 7.96 |
| paper on amber | 1.93, so amber fills take ink text |
| ink on red | 2.48, so Act 2 marks on ink are paper, as packet A says |
| paper on red | 6.19, so red fills take paper text |
| ink on green | 9.35 |
| paper on green | 1.64, so green fills take ink text |

Only one spot colour is ever on screen: the current act's. Room 9 uses none. The title uses Act 1's.

### 9.2 States, without grey

Skin A has no grey and no tint, so a state is a shape, never a shade.

| Token | Value |
|---|---|
| `--state-hover` | a 2 px `--spot` outline |
| `--state-focus` | a 3 px `--paper` outline offset 3 px, with a 1 px `--ink` gap, so it shows on paper and on ink |
| `--state-selected` | a `--spot` fill with `--on-spot` text |
| `--state-disabled` | knocked out: an `--ink` fill, a 1.5 px `--paper` outline and `--paper` text |
| `--state-ghost` | a dotted 1.5 px outline, `--paper` on ink and `--ink` on paper, for previews |
| `--state-danger` | the element inverts and its frame doubles to 5 px. "THIS KILLS YOU" uses it. No hue carries danger |

Damage and healing have no colour either. Damage numbers fall and heal numbers rise.

### 9.3 Type

| Token | Value | Use |
|---|---|---|
| `--font-display` | League Gothic, OFL | names, titles, numbers, stamps, buttons |
| `--font-body` | Source Serif 4, OFL | card text, relic text, intents, rule sentences |
| `--font-type` | Courier Prime, OFL | lead text, the casebook, the log |
| `--fs-2xs` | 11 px | the shrink step for long card texts, and the smallest text anywhere |
| `--fs-xs` | 12 px | chips, pile counts, card text at 1024 |
| `--fs-sm` | 13 px | card text at 1440 |
| `--fs-md` | 14 px | lead text, intents, panel text |
| `--fs-lg` | 18 px | card names, step names at 1440 |
| `--fs-xl` | 24 px | the case title, END TURN |
| `--fs-num` | 40 px | energy, Incoming |
| `--fs-title` | 64 px | stamps, the title |
| `--lh-body` | 1.25 | |
| `--track-display` | 0.02 em | |

The three faces ship as self-hosted WOFF2 from the `@fontsource` packages, so the static site makes no external request. Georgia, a system sans and a monospace face are the fallbacks. Layout re-measures on `document.fonts.ready`. A number that counts sits in a box of fixed width, so its neighbours do not shift.

### 9.4 Shape, line and texture

| Token | Value |
|---|---|
| `--stroke-hair` | 1.5 px |
| `--stroke` | 3 px |
| `--stroke-heavy` | 5 px |
| `--corner-cut` | 6 px, a chamfer drawn with `clip-path`. Skin A has no rounded corners |
| `--shadow-hard` | 4 px right, 5 px down, `--ink`, no blur |
| `--edge-rough` | 1.2 px of seeded jitter on frame edges, drawn as an SVG path |
| `--texture-surface` | `none`. Packet A forbids paper texture; another skin may set an image |
| `--grain` | `none`. Another skin may set a film-grain filter |

### 9.5 Glyphs

Glyph sets are code-drawn SVG path tables on a 24 by 24 grid with 2 px minimum strokes, one table per skin, used the same way on faces, lead hints, step text and the clip.

| Token | Set |
|---|---|
| `glyphs.symbols` | boot (angled heel and toe), lens (a circle with an offset handle), lips (two meeting curves), key (a ring and toothed shaft), book (a spine and two pages), wild (an open diamond with four ticks) |
| `glyphs.status` | Grit (a taped fist), Exposed (an open coat), Shaken (tremor lines), Bleeding (a drop) |
| `glyphs.intent` | attack, plus the kinds request K7 would add: block, buff, debuff, summon, flee, junk, rewrite, advance, hesitate, hidden |
| `glyphs.ui` | energy (a struck match), Block (a hat brim), Drunk (a glass), gold (a coin), HP (a pulse line), Heat (a fuse), the clip, the lamp, the clock |

### 9.6 Motion, layout and layers

| Token | Value |
|---|---|
| `--t-cut` | 0 ms |
| `--t-fast` | 120 ms |
| `--t-base` | 200 ms |
| `--t-slow` | 350 ms |
| `--t-beat` | 600 ms |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--ease-in` | `cubic-bezier(0.7, 0, 0.84, 0)` |
| `--ease-snap` | `cubic-bezier(0.2, 1.4, 0.4, 1)`, a small overshoot for snaps into slots |
| `motion.hitStop` | 40 ms plus 6 ms per point, at most 100 ms |
| `motion.shake` | 4 px |
| `motion.knockback` | 20 px, eased back over 300 ms |
| `motion.breath` | 1.2% vertical, 3.2 s period |
| `motion.enemyTurnCap` | 3,000 ms |
| `motion.flashesPerSecond` | 3 |
| `--gutter` | 16 px |
| `--card-w`, `--card-h` | 152 by 212 at 1440, 120 by 180 at 1024 |
| `--tap-min` | 44 px |
| `layer.stage`, `layer.live`, `layer.preview`, `layer.flight`, `layer.inspect`, `layer.dialog`, `layer.announce` | z-index 0, 10, 20, 30, 40, 50, 60 |

### 9.7 Audio

| Token | Value |
|---|---|
| `audio.music.lufs`, `audio.ambience.lufs` | -18 LUFS integrated, -1 dBTP |
| `audio.effect.peak`, `audio.ui.peak` | -10 dBFS and -16 dBFS sample peak |
| `audio.gain.master`, `.music`, `.ambience`, `.effects`, `.ui` | -3, -6, -15, 0 and -4 dB |
| `audio.duck.music` | -7 dB, 30 ms down and 300 ms up |
| `audio.music.crossfade` | 700 ms between tracks |
| `audio.voices` | 3 effects, 1 interface |

## 10. The asset catalog

One catalog maps every content id to an image. The client asks the catalog for a key and never builds a path. Real art drops in by file name.

**Where files live.** Each skin has one folder, `yard/packages/client/public/art/<skin>/`, with flat file names. `scripts/sync-art.ts` fills it: it copies the skin's stand-ins from `art-runs/yard-noir/style/A/locked/` into `public/art/A/standin/` under their own names, copies any real art from the art pipeline's output folder under the names below, and writes `src/shared/assets/catalog.gen.ts` with each row's status read from the files on disk. `public/art/` is generated and gitignored. The bible puts the catalog builder in `tools/art`; until `tools/art` has a TypeScript side, this script is the builder, and it writes `catalog.keys.json` so the image wrapper knows every file to make.

**Names.** PNG or WebP; the script prefers WebP when both exist.

| Kind | Key | File | Generated from | Stand-in, then the code-drawn fallback |
|---|---|---|---|---|
| Character pose | `char/<id>/<pose>` | `char.<id>.<pose>.png` | `augie`, and every enemy id in content. Augie's poses: idle, boot, lens, lips, key, book, drink, hurt. An enemy's: idle, attack, hit. A boss (role `boss`): idle, attack1, attack2, hit, defeat | Augie: `detective_idle`, `detective_punch`, `detective_examine` (§8.2). Enemies with role `bruiser` or `minion` in Acts 1 and 2: `hoodlum_idle` and `hoodlum_attack`, red-recoloured in Act 2. Act 3: `cultist_idle`, and `summoned_idle` for summons. Every other enemy (rats, callers, elites, rivals, the Ragman): a silhouette drawn from its `role`, seeded by its id, so one stand-in never fills the whole stage |
| Bust | `bust/<character>` | `bust.<character>.png` | the story's speaking characters, listed in the script (augie, ida, strand, doc, rosa, tuesday, benny and the named lead characters) | a hat-and-shoulders silhouette seeded by the name |
| Case plate | `bg/case/<caseId>` | `bg.case.<caseId>.png` | every case id | the act plate. A case drawn on a district plate gets a copy of that plate under its own name |
| Act plate | `bg/act/<n>` | `bg.act.<n>.png` | every act | `bg_alley` for Act 1, `bg_alley_red` for Act 2, `bg_lodge` for Act 3 |
| Scene image | `scene/<caseId>` | `scene.<caseId>.png` | cases whose Scene is drawn (the Landlord) | none: the plaque alone |
| Card art | `card/<cardId>` | `card.<cardId>.png` | every card id | `card_haymaker` for Haymaker only and `card_rye` for Shot of Rye only, each with its act's recolour. Every other card: its own motif (below) |
| Relic | `relic/<relicId>` | `relic.<relicId>.png` | every relic id | an emblem: the relic's motif in a cut-paper medallion |
| Panel | `panel/<id>` | `panel.<id>.png` | room9, ball, ending | a typeset card with the panel's caption |

**A catalog row** is `{ key, kind, contentId, file, standin, status: "real" | "standin" | "drawn", facing: "left" | "right", poseScale }`. Characters face as packet A says: Augie faces right and enemies face left; a stand-in that faces the wrong way is mirrored in code, which overhead light allows. The stage measures each texture's alpha bounds at load, sets the feet on the baseline, and scales each character by one constant from its idle pose, times the row's `poseScale` (packet A measured the examine pose's head 16% large, so its row sets 0.86).

**Code-drawn fallbacks** live in `src/shared/assets/draw/` and follow packet A: flat ink with paper cut lines and one spot accent.

- A **silhouette** takes its height, width and hat from the enemy's `role`, and small seeded variations from its id. The plate under every enemy prints its name, so a stand-in never hides who is who.
- A **card motif** takes its subject from the card's type and first operation (a fist for an attack, a hat brim for Block, an open folder for a draw, a match and lens for a scry, a glass for a Drink, two profiles for a status on an enemy, a pinned note for a Habit), adds its first symbol as a small second mark, and seeds its crop, angle and offset from the card id. No two cards share a motif, and a test renders all of them and compares hashes.
- A **relic emblem** uses the same motif rules on the relic's first trigger or static.

## 11. Teaching

The brand's player wants "a calm room and an interesting box", not a tutorial. The owner wants the game to work the first time with no playtest. So teaching is offered and never forced, and it is made of the executable examples the wiki already runs, so a lesson cannot drift from the rules.

### 11.1 The guided wine cellar

On the very first launch, the title puts THE WINE CELLAR, GUIDED first, with "5 minutes. The rules beside you." A player can skip it.

The guided case is the owner's own encounter, built with `buildExampleState(noir, wineCellarExample.setup)`, so its draws and arrivals are the bible's (part 1 section 7). The real encounter screen runs it, with three changes.

- **The script suggests.** The example's next action pulses: the card to move and where to drop it. The player makes every move.
- **The checks caption.** After each action, the example's checks become captions written by the same caption writer the wiki uses.
- **Leaving the script ends the suggestions.** At the first action that differs from the script, the client removes every forced roll from the state (`state.run.forced = {}`), because a forced shuffle throws when the pile differs (§2). One line says "You are off the notes now. The rats keep coming." The encounter plays on with ordinary rolls.

| Beat | The player | The screen points at |
|---|---|---|
| 1 | reads the case band | the lit step, "1 of lips", and that steps fill left to right |
| 2 | plays Jab on Sewer Rat 1 | playing a card on an enemy |
| 3 | plays Rough Up on Sewer Rat 2 | the energy disc reaching 0 |
| 4 | stages Shot of Rye and Snoop | spending: the dotted rings, lips on Calm her, lens moving on to Find the bottle |
| 5 | ends the turn | Incoming, the bite landing, a rat arriving from the right |
| 6 | plays Case File | the shuffle, and two cards becoming Paired |
| 7 | plays Shot of Rye | energy up, Drunk 1 |
| 8 | plays Jab, Duck and Sweet Talk | Block, and Shaken lowering a bite |
| 9 | stages Gumshoe and Duck, ends the turn | two steps filling from one spend |
| 10 | stages Sweet Talk, ends the turn | CLOSE THE CASE: the case ends before the rats act |

The beats follow `wineCellarExample`'s actions in order. The guided case grants nothing, writes no save and does not count as a run. Its end offers START A RUN.

### 11.2 Margin notes

During real runs, the first time each idea matters, a margin note appears beside the element it is about: one or two plain sentences, the rule numbers, and two links, WATCH THE EXAMPLE and the wiki page. A note never blocks input or pauses the game. At most one new note appears per turn; when two are due, the one about the current decision wins.

WATCH THE EXAMPLE plays the matching wiki example in a small theatre over the stage: the real renderer, a sandboxed session, the example's actions at reading pace, captions from its checks. It runs 20 to 60 seconds, and Esc closes it.

| Idea | First shown when | Note | Example |
|---|---|---|---|
| Spending | the first turn of the first run, if the guided case was skipped | "A card you do not play can go in the clip. When you end the turn, its symbols go on the case." (rules 21, 22) | `hunch-and-floor` |
| The current step | the first spend preview that loses a symbol | "Only the lit step takes symbols. When it fills, the rest move on, and what no step can take is lost." (rules 28, 31, 33) | `hunch-and-floor` |
| Intent numbers | the first enemy with Grit, or the first Shaken applied | "An intent shows the hit as it will land if you end your turn now." (rule 47) | `grit-and-shaken` |
| Exposed | the first Exposed | "Exposed adds half again, rounded down." (rule 65) | `exposed-rounds-down` |
| The Floor and Hunch | the first Floor, or the first staged set showing 3 kinds | "Two spends that place nothing still earn one wild. Four different symbols in one turn's spends earn a wild too." (rules 26, 29) | `hunch-and-floor` |
| Bleeding and Exhaust | the first Bleeding, or the first Exhaust card in hand | "Bleeding costs HP as its owner's turn starts, past Block. An Exhausted card is gone until the encounter ends." (rules 6, 77) | `bleeding-and-exhaust` |
| Drinking | the first Drink that would take Drunk past the free amount | "Drunk past 2 is paid next turn: drawn cards may come up Blurred, and your first Attack may miss. Drunk drops by 1 each turn." (rules 82, 165, 166, 169) | `bill-paid` |
| Scry and the window | the first scry | "Place each revealed card in your window or discard it. You draw from the front of the window." (rules 86, 88) | `scry-and-the-window` |
| Both and Pocket | the first Both or Pocket card in hand | "A Both card's symbols are spent too, outside your limit. A Pocket card you keep stays in your hand." (rules 7, 8) | `both-and-pocket` |
| Optional steps, rivals, Rewrites | the first case with an optional step or a rival | "The side step is optional. The rival's meter fills from its intents, and when it is full its result happens." (rules 41, 60, 61) | `optional-rival-rewrite` |
| Arrivals | the first arrival from the Scene | "The Scene keeps sending enemies until the case closes. Closing the case ends the encounter, whoever is standing." (rules 39, 49, 54) | `wine-cellar` |
| Heat and Stalling | the first Heat turn | "From the Heat turn, enemies gain Grit each turn. With no enemy on the board, you lose HP at the end of each enemy turn instead." (rules 51, 153) | `stalling` |
| Paired | the first "Paired:" card in hand | "A drawn card that shares a symbol with the card to its left makes both Paired." (rule 91) | `paired-text` |
| Leads | the first board | "Each day you follow one lead or take a day off duty. A lead goes cold after its last day. Its symbol hints at what its case asks for." (rules 106, 108, 112, 113) | `day-two` |
| Off-duty days | the first board | "You have 4 off-duty days an act: Rest, Study or the Fence. Each uses a day." (rules 109, 110) | `rest-and-walk-the-beat` |
| Rewards | the first reward | "Take one of these cards into your deck, or skip." (rule 96) | none |

The note texts are first drafts in the brand's voice: plain, exact, no praise, no strategy **(owner: no strategy advice)**. The last three examples are run-level examples the wiki run is building now (`core/src/examples/run-level.ts`, `wiki/src/examples/run.ts`); a note whose example id is missing shows only its wiki link. Each note names its rules, and a check fails when a named rule's sentence changes in the bible (§16).

## 12. Code layout and owners

The client is one package, `yard/packages/client` (`@yard/client`), with five owner areas. An owner edits only its area; a change another area needs goes through that area's owner. Shared pieces change rarely and carry tests.

```
yard/packages/client/
  package.json            @yard/client
  index.html
  vite.config.ts          base "./" so the build works under any subpath
  playwright.config.ts
  scripts/
    sync-art.ts           [shared] stand-ins and real art into public/art/<skin>/, catalog.gen.ts, catalog.keys.json
    render-sfx.ts         [audio]  each patch to public/audio/sfx/<cue>.<variant>.wav
    audio-manifest.ts     [audio]  music and ambience checks, manifest.gen.ts
  public/                 generated and gitignored: art/, audio/
  src/
    main.tsx              [shared] fonts, catalog, session restore, <App/>
    shared/               [shared]
      app/                App.tsx (router, screen cuts §3.4), MenuButton
      session/            session.ts, journal.ts, undo.ts, save.ts, profile.ts, receipt.ts
      timeline/           timeline.ts (cursor, fold, clock, speed, skip), durations.ts, actor.ts (§8.3)
      preview/            preview.ts (§6.4)
      layout/             encounter.ts, board.ts, screens.ts
      theme/              skin-a.ts, css.ts, glyphs.ts, poses.ts
      assets/             catalog.gen.ts, resolve.ts, draw/ (silhouette, motif, emblem, bust)
      ui/                 CardFace, RelicTile, Glyph, Chip, Stamp, Button, Drawer, Inspect, LiveRegion, MarginNoteSlot
      hooks/              test-hooks.ts (window.__yard), fixtures.ts
    stage/                [stage]
      StageCanvas.tsx, app.ts, plate.ts, actors.ts, rig.ts, effects.ts, cues.ts, fallback.tsx
    encounter/            [encounter UI]
      EncounterScreen.tsx, CaseBand.tsx, StepCard.tsx, SideColumn.tsx, LeftColumn.tsx, WindowList.tsx,
      Piles.tsx, Hand.tsx, HandCard.tsx, SpendClip.tsx, PlayerPlate.tsx, EnemyPlate.tsx, IntentLane.tsx,
      ScenePlaque.tsx, InPlayRail.tsx, ScryTray.tsx, ChoiceBanner.tsx, staging.ts, targeting.ts, drag.ts,
      keys.ts, cues.ts
    run/                  [run screens]
      Title.tsx, NewRun.tsx, IntroCard.tsx, Board.tsx, LeadCard.tsx, Calendar.tsx, Reward.tsx, Fence.tsx,
      Study.tsx, Rest.tsx, Over.tsx, Room9.tsx, Settings.tsx, Credits.tsx, drawers/, cues.ts,
      teach/ (guided.ts, notes.ts, theatre.tsx)
    audio/                [audio]
      engine.ts (context, buses, limiter, unlock, ducking), cues.ts, sfx.ts, music.ts, ambience.ts, manifest.gen.ts
  test/                   vitest, one folder per area: shared/, stage/, encounter/, run/, audio/
  e2e/                    [shared] Playwright: acceptance shots (§15), legal-control coverage, replay and skip, save and reload
```

| Area | Owns | Its cue table |
|---|---|---|
| Stage | the Pixi canvas, plates, actors, the rig (breath, pull-back, lunge, hit, knockback, sway), effects, the no-WebGL fallback | `stage/cues.ts`: `{ [K in GameEventKind]: StageCue<K> \| null }` |
| Encounter UI | every React element of the encounter screen, staging, targeting, drag, the encounter's keys | `encounter/cues.ts`, the DOM side of encounter events |
| Run screens | the title, new run, intro and act cards, board, reward, Fence, Study, Rest, end of run, Room 9, settings, credits, drawers' contents, teaching | `run/cues.ts`, the DOM side of run events |
| Audio | the audio engine, buses, the sound for each event, music, ambience, the render and manifest scripts | `audio/cues.ts`: `{ [K in GameEventKind]: SoundCue<K> \| "silent" }` |
| Shared | the app shell, session, timeline, previews, layout, theme tokens and glyphs, the asset catalog and its drawings, UI primitives, save, test hooks, fixtures, the e2e suite | `timeline/durations.ts`: the ms of every event and block |

**Dependencies.** `@yard/core`, `@yard/content-noir` (which brings `@yard/mechanics`), `@yard/protocol` for `actionNames` and `narrate`, and `@yard/wiki` through the subpath exports of request K9. React 19.3.1 and Pixi 8.23.0 (the versions tech-core.md checked), Vite 8.4.1 (already in the workspace), `@vitejs/plugin-react`, the three `@fontsource` faces, `@playwright/test` and `node-web-audio-api` 2.3.0 as dev dependencies. Pin every version exactly, at least two weeks old. No state library, no animation library.

**Workspace commands** to add to `yard/package.json`: `client:dev`, `client:build` (writes `packages/client/dist/`), `client:test`, `client:e2e`, `client:art`, `client:sfx`; and `tsc -p packages/client` in `typecheck`.

## 13. Requests outside the client

Each request keeps a rule in the core, or a public fact the core already has, from being copied into the client. None changes a rule. The client ships with every fallback.

| # | To | Request | Why | Fallback until then |
|---|---|---|---|---|
| K1 | core (`events.ts`, `enemy-turn.ts`) | `EventBlock.actor?: EnemyUid` on `enemyAct` blocks | to lunge the right sprite without mirroring the engine's loop | the derivation of §8.3 |
| K2 | core (`run/new-run.ts`) | `newRun` also returns the events of the cold open's `encounterStart` and first `turnStart` | so the first encounter replays like every other | an intro played from the first observation (§3.3) |
| K3 | core (`observe.ts`) | `StepView.survive: number \| null`, the N of "Survive N enemy turns" | to draw the right number of clock ticks | `survived` ticks filled and the step's text |
| K4 | core (`observe.ts`) | Met on 2026-12-03 by `EncounterView.bill.free`, the Drunk a turn may start with before it pays a bill (rule 165) | to draw the line between free and costly glasses | none needed |
| K5 | core (`observe.ts`) | `HandCardView.unplayable: "energy" \| "noTarget" \| "drunk" \| "blurred" \| "playCap" \| null` | to say why PLAY is disabled | "You cannot play this now." |
| K6 | core (`observe.ts`) | `CardView.lifetime: CardLifetime` | the TEMPORARY tag after a reload | the tag from `cardGained` seen this session |
| K7 | core (`observe.ts`) | `IntentView.kinds: readonly ("block" \| "buff" \| "debuff" \| "summon" \| "flee" \| "junk" \| "rewrite" \| "advance")[]` | intent icons beyond the attack | the fist when `attack` is set, a plain bubble otherwise |
| K8 | core (`events.ts`, mechanics' case track) | `placed.symbols` and `symbolsLost.symbols` (`CardSymbol[]`) | glyph flights and per-symbol notes that name the symbol | neutral pip tokens, one 220 Hz note, and "N LOST" |
| K9 | wiki (`packages/wiki/package.json`) | subpath exports `"./examples": "./src/examples/index.ts"` and `"./behaviour": "./src/behaviour.ts"` | margin-note theatres, screenshot fixtures and enemy pattern sentences without importing `@yard/sim` | notes link to wiki pages only; fixtures use seeds (§14); the inspect panel shows no pattern |
| K10 | core (`observe.ts`) | `CardFaceView.spent: string \| null`, the Spent: clause apart from `text` | to print it in the spend band | the clause stays in the body, in small caps |
| K11 | core (`observe.ts`) | `EncounterView.hunchAt: number \| null`, the kinds a Hunch needs (V29) | "3 OF 4 KINDS" on the HUNCH line | the kinds alone, and the badge from the preview |

`core` belongs to the balance run, and `wiki` to the model-player run. The client run asks them and adds nothing to either package itself, except K9's two lines if the wiki run agrees.

## 14. Test hooks

The page exposes two surfaces so a bot can drive it: DOM attributes that are always present, and a `window.__yard` object installed when the URL has `?hooks=1`. A UI-driving bot clicks the attributes. A setup step uses the object.

### 14.1 Attributes

| Attribute | On |
|---|---|
| `data-action-key`, `data-action-name` | every element that sends an action (§6.13). Exactly one enabled element carries each legal key |
| `data-screen` | `<body>`: `title`, `newRun`, `intro`, `encounter`, `board`, `reward`, `fence`, `study`, `room9`, `over` |
| `data-busy` | `<body>`: `"true"` while a replay runs |
| `data-region` | each region of §5.2 and §7: `run-bar`, `case-band`, `stage`, `intent-lane`, `scene`, `player-plate`, `left-column`, `hand`, `clip`, `end-turn`, `calendar`, `leads`, `off-duty` and the rest |
| `data-card-uid`, `data-enemy-uid`, `data-step-key`, `data-lead-id`, `data-relic-id` | the element for that thing |
| `data-staged` | `"true"` on a card that sits in the clip |
| `data-preview` | `"true"` on any ghost mark |

### 14.2 `window.__yard`

```ts
type FixtureSpec =
  | { readonly newRun: { readonly seed: number; readonly difficulty: "regular" | "hard"; readonly coldOpen?: string } }
  | { readonly example: string; readonly at: "start" | "end" | number }   // a wiki example, after `at` of its actions
  | { readonly cellar: { readonly shuffles: number; readonly emptyTurns: number } }; // the wine cellar, first N stated shuffles, then empty end turns

interface YardHooks {
  readonly version: 1;
  ready(): Promise<void>;                           // fonts, catalog and the first screen settled
  load(spec: FixtureSpec, opts?: { readonly save?: boolean }): Promise<void>;
                                                    // replaces the session; writes the save only with save: true
  driveTo(view: "board" | "reward" | "fence" | "study" | "over", maxSteps?: number): Promise<boolean>;
                                                    // a simple built-in policy until the observation shows that view
  observation(): Observation;                       // the settled observation (public data only)
  legal(): readonly { readonly key: string; readonly name: string }[];
  act(key: string): Promise<{ readonly ok: true } | { readonly ok: false; readonly reason: string }>;
                                                    // through the same path as a press; resolves when idle
  stage(uids: readonly number[], optionalFirst?: boolean): void;   // set the staging
  staged(): { readonly spend: readonly number[]; readonly optionalFirst: boolean };
  select(uid: number | null): void;                 // select a hand card, as a press does
  idle(): boolean;                                  // no replay running, input live
  settle(): Promise<void>;                          // jump any replay to its end and resolve when idle
  setSpeed(speed: "normal" | "fast" | "instant"): void;
  clock: { freeze(): void; advance(ms: number): Promise<void>; release(): void };   // for mid-replay frames
  layout(): Record<string, { x: number; y: number; w: number; h: number }>;         // every data-region's rectangle
  foldOk(): boolean;                                // the last replay's presented View equalled projectView(state)
  log(): readonly string[];                         // the session's narration lines
  errors(): readonly string[];                      // console errors, failed asset loads, fold mismatches
}
```

- `observation()` returns the public observation, so a model player that reads it learns nothing a person could not see. No hook returns `GameState` or the presented `View`, because both hold the true draw order.
- `driveTo`'s policy plays the first playable card, ends the turn with the largest legal spend, takes the first reward, follows the first lead, and leaves the Fence and Study at once. It is for reaching a screen, not for playing well.
- Screenshot fixtures (§15) use `load` with wiki examples, read by path (`hooks/fixtures.ts`) until K9 exports them; `e2e/acceptance.spec.ts` names each shot's fixture.

## 15. Acceptance list

`e2e/acceptance.spec.ts` takes each shot from its named fixture with fonts loaded, at the named size, after `__yard.settle()`, into `shots/acceptance/`, checks every line a page or `__yard.observation()` can answer, and writes each line's result to `shots/acceptance.json`. A line marked (look) is ticked by reading the shot. The lines describe the combat screen of audit 5.3 (ui-v2; the owner, 2026-12-04, BRIEF 5.4: "there are way too many words ... I want the combat to be visual"), in skin B, and hold in skin A too when the run opens its pages there (`YARD_E2E_SKIN=A`).

**Every shot**
- [ ] No horizontal or vertical scrollbar on the page.
- [ ] No two regions overlap, and no text is clipped mid-glyph (look).
- [ ] No text is smaller than 11 px.
- [ ] HYPERDRAFT, where it appears, is in capitals.
- [ ] No turn number, Heat or timer (the owner: "I don't want a timer"); a card's or relic's rules text that names a turn is a rule, not a count.
- [ ] On an encounter, with the pictures on grey, orange is under 3% of the interface's saturated pixels and near-black under 12% of its pixels (the owner, 2026-12-03: not "primarily orange/black"); in skin A (`YARD_E2E_SKIN=A`), the first ink-and-paper look, every saturated pixel is the act's spot colour. Elsewhere the interface draws only in its skin's colours, over style B's picture (look).
- [ ] On an encounter at rest (settled, nothing pointed at, no choice open) with a hand of five or fewer: at most 30 words, the screen's and the cards' names and types, with card rules text counted beside them; and no block of five words or more but a line, card rules text, a prompt or an open tooltip. (S6's and S9's ten cards put their names over 30 by themselves: card names and types stay, ui-v2 D19.)

**S1 `encounter-first`**, 1440 by 900 and 1024 by 768. Fixture: `{ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }`, the first case as the content stages it.
- [ ] The run bar reads ACT 1, THE PRUITT GIRL (1440 only), day 1 lit, GOLD and DECK equal to the observation's.
- [ ] The case band names SOMEBODY'S BEEN IN HER ROOM only in its tooltip and accessible name, and shows no turn and no Heat.
- [ ] Two tiles open together, joined by +: WHO SENT YOU with 1 empty pip and THE LOOSE FLOORBOARD with 2, both lit and named; then a chevron and a slate tile with no name and 3.
- [ ] Augie stands left of the one Ragpicker; the landlady stands left of Augie with no plate and no chip, "Not in the fight." on pointing, her line a bubble over her.
- [ ] Augie faces the Ragpicker, and the Ragpicker faces Augie (look).
- [ ] The Ragpicker's chip is the hook and 5, with no words; its plate reads 14/14 and no name.
- [ ] The tell is the door chip with the Ragpicker's face and 1, with no words, where he comes in; its tooltip reads "1 Ragpicker comes in".
- [ ] Augie's plate reads 70/70 and the heart tag −5 (`incoming.afterBlock`), with no words.
- [ ] The left column shows the energy burst at 3, the draw pile 5 and the discard pile 0 as a glyph and a count, no window and no exhausted pile, and no words.
- [ ] The hand holds Jab, Shot of Rye, Jab, Duck, Case File in that order, with costs 1, 0, 1, 1, 1 and spend bands [boot], [lips], [boot], [key], [lens][book].
- [ ] The clip shows two empty spend slots and END TURN with nothing under it; no Drunk chip yet.

**S2 `encounter-staged`**, 1440 by 900. S1 with `stage` of Shot of Rye and Case File.
- [ ] The clip's slots show Shot of Rye and Case File as small cards with their symbols.
- [ ] The hand shows Jab, Jab and Duck, and an empty dashed outline in each staged card's place.
- [ ] WHO SENT YOU and THE LOOSE FLOORBOARD show every pip a ghost and are marked filled by the spend; the stairs' tile nothing.
- [ ] No Hunch wild, no Floor, nothing held or lost.
- [ ] The heart tag still reads −5: the spend leaves the case open and the hook still lands.
- [ ] Nothing stands under END TURN; its forecast says what the end of the turn does to the hand.
- [ ] The forecast's HAND row reads Jab, Jab, Duck to the discard pile.

**S3 `encounter-aim`**, 1440 by 900. S1 with the first Jab selected and the pointer on the Ragpicker.
- [ ] PLAY and SPEND stand beside the selected Jab.
- [ ] The Ragpicker's HP bar shows a cut of 6, from 14 to 8.
- [ ] A solid ring at the Ragpicker's feet and a dashed line from the Jab to him.

**S4 `encounter-crowded`**, 1024 by 768 and 1440 by 900. Fixture: `{ cellar: { shuffles: 1, emptyTurns: 2 } }`.
- [ ] Six Sewer Rats in one row, each plate 5/5 with no name and a bite 2 chip over it, the chips at one height, none touching another or the Scene's chips.
- [ ] The drain's arrival is its door chip dashed with 0, its door and the rat's face struck out, with no words.
- [ ] Augie's plate reads 56/70 and the heart tag −12, with no words.
- [ ] Four tiles one after another, CALM HER lit and the only name on the band.

**S5 `encounter-scry`**, 1440 by 900. The cellar's first turn (`{ cellar: { shuffles: 1, emptyTurns: 0 } }`, whose stated first shuffle deals Snoop) after playing Snoop.
- [ ] The scry panel shows every card the scry shows and the card that scries, each at reading size, clear of the hand.
- [ ] Its count equals the observation's `pending.remaining`.
- [ ] Gaps before, between and after the window's cards, with the discard pile's glyph at the end.
- [ ] END TURN is disabled and its title says "Finish the choice first."

**S6 `encounter-full-hand`**, both sizes. Example `full-hand`, at a moment with 10 cards in hand.
- [ ] Ten overlapping cards each show their cost disc and their spend band's first glyph.
- [ ] With the pointer on the fourth card, that card stands lifted and whole.

S7 `encounter-stalling` and S8 `encounter-long-fight` went with Stalling (encounter v2, 2026-12-04): no fight has a clock.

**S9 `encounter-plays`**, 1440 by 900. Example `thirty-plays`, at a moment with `plays` not null.
- [ ] Beside the burst, the plays as played/limit, `plays.text` in its tooltip and accessible name.

**S10 `encounter-side`**, both sizes. Example `optional-rival-rewrite`.
- [ ] The band ends in the optional step's dashed tile (its pips, its name in its tooltip) with its reward after it as a glyph and a number, and the rival's meter (the face of whoever fills it, its boxes, the glyph of what a full meter does, its name in its tooltip).
- [ ] With a card staged that a legal `optionalFirst` spend allows, the first toggle shows as its glyph with no words, "Fill this first" in its tooltip.

**S11 `encounter-drunk`**, 1440 by 900. Example `drunk-cap`.
- [ ] The Drunk chip's count equals `drunk`, and the open slots equal `spendLimit`.

**S12 `encounter-hit`**, 1440 by 900. S1, END TURN with nothing staged, the clock frozen 40 ms after the Ragpicker's `hit` starts.
- [ ] Augie shows a paper-filled silhouette or the hurt pose, and "-5" pops over him.
- [ ] The Ragpicker shows its attack pose or the lunge offset.
- [ ] `data-busy` is "true".

**S13 `board`**, both sizes. Example `a-full-board`.
- [ ] The calendar shows 12 cells with today lit and day 12 reading BOSS.
- [ ] Every lead card shows its letter, title, hint glyph, whole text, OPEN TO DAY, PAYS, IF COLD, and FOLLOW or one button per route.
- [ ] A lead with `redPencil` shows the ring and ELITE.
- [ ] The deck strip's counts equal the printed symbols of the observation's deck.
- [ ] The REST tile's heal equals the first heal of a Rest step on that state (look).
- [ ] At 1024 with more than 4 leads, "+N LEADS" shows at the row's right edge.

**S14 `reward`**, both sizes. S1 loaded with `{ save: true }`, then `driveTo("reward")`.
- [ ] The receipt shows the case name, how it ended (CASE CLOSED or CASE PASSED) and no turn, the heal and the gold of the `encounterEnd` block.
- [ ] Each offered card shows its whole face and TAKE. SKIP shows.
- [ ] After a reload of the page the receipt is still there.

**S15 `boss-relic`**, 1440 by 900. Example `the-boss`, at the boss relic choice.
- [ ] Three relic tiles show their whole text and TAKE. No SKIP.

**S16 `fence`**, both sizes. Example `the-fence`.
- [ ] Six card slots with prices, a struck-through list price on the half-price card, three relic tiles, REMOVE A CARD, and LEAVE with "This ends the day."
- [ ] An unaffordable item reads "NEED n MORE" with n equal to its price minus gold.

**S17 `study`**, 1440 by 900. Example `study`.
- [ ] Each pair shows the current face and the upgraded face with changed words underlined, and "UPGRADES LEFT" equals `left`.

**S18 `room9`** and **S19 `over-lost`**, 1440 by 900. A Hard run, seed 2, saved like a real one and driven to a loss (a fixture session keeps no profile, and S18 asks for a new profile's first death).
- [ ] Room 9 shows no spot colour, Strand, and one line of the From the Top scene on a new profile.
- [ ] The summary shows the act and day reached, the cases closed, the seed with COPY, and AGAIN, FROM THE FOUR DOLLARS.

**S20 `title`**, both sizes, on a new profile.
- [ ] "HYPERDRAFT YARD" in capitals over "Four Dollars" and "Harrow, 1931".
- [ ] THE WINE CELLAR, GUIDED is the first button.

**S21 `guided-4`**, 1440 by 900. The guided cellar after beats 2 and 3.
- [ ] Shot of Rye and Snoop pulse with an arrow to the clip, and a caption from the example's checks shows.

**S22 `inspect-enemy`**, 1440 by 900. S1 with a right-click on the Ragpicker.
- [ ] The panel shows RAGPICKER, 14/14, what it does now as the hook and 5, its pattern as chips with the move shown now ringed, and a wiki link.

**S23 `no-webgl`**, 1440 by 900. S1 with `?nowebgl=1`, the DOM stage.
- [ ] The plate, Augie and the Ragpicker still show, and every S1 line holds.

## 16. Checks the build runs

`client:test` (Vitest) and `client:e2e` (Playwright) run these, so a later change cannot quietly break the spec.

- **The spec names every field.** `node docs/yard/noir/ui/check-spec.mjs` lists every field of the observation types and the `View`, every event kind, block kind and action type that this file does not name in backticks, and exits 1 if any is missing. The balance run is still changing `observe.ts` (it added `StepView.onFill` while this spec was written), so whoever changes those types reruns it and places the new field here.
- **Every legal action has one control.** For the states of every fixture and for 200 states sampled from random play across every view, every `LegalAction.key` appears on exactly one enabled element's `data-action-key`, and no enabled element carries a key that is not legal.
- **Every event and block kind has a cue.** The mapped types of §8.5 and §12 fail to compile on a new kind.
- **The drawing ends where the state is.** For every step of 20 recorded runs at Normal, at Instant and with a skip injected at every leaf, `foldOk()` holds.
- **Who acts.** For every `enemyAct` block in 50 recorded runs, the derived actor's name equals the block's label, and when the block's first enemy event is a Block removal or Bleeding, its uid equals the derived uid.
- **Previews show nothing hidden.** Across sampled states, no kept preview event is a `cardMoved` out of `unseen` or into `revealed`, a `shuffled`, an `intent` or an `arrived`. A spend preview's case events (`spent`, `hunch`, `floor`, `placed`, `symbolsLost`, `stepFilled`, `rewritten`, `meter`) equal the real step's whenever no reveal precedes them.
- **Draw order never reaches the page.** After shuffles in a recorded run, the DOM's order of unseen cards is sorted by name and holds no `shuffled.order`.
- **On HARD undo never crosses a reveal.** A property test applies random legal actions with random undos and checks that no undone step held a reveal, and that undo then the same action gives an identical state.
- **The guided cellar survives a stray.** Leaving the script at each of its actions, then playing 3 turns of random legal actions, never throws.
- **An enemy turn fits its budget.** Every enemy turn in 50 recorded runs takes at most 3,000 ms at Normal on the timeline's clock.
- **No literal colours outside the theme**, by lint.
- **Contrast holds.** Every text-on-fill pair the tokens allow is at least 4.5 for body text and 3.0 for display text.
- **The layout holds** at 1440 by 900, 1280 by 800 and 1024 by 768, with 1, 3 and 6 enemies, 3 and 5 steps, with and without the side column, and 5 and 10 cards: no two regions overlap, and no text is under 11 px.
- **Card motifs are unique.** Every card id's drawn motif has a different hash.
- **Notes match the rules.** Each margin note names its rule numbers, and a test fails when one of those rules' sentences in the bible changed after the note was last reviewed.
- **A reload restores the moment.** Reloading during a scry, on a boss relic choice, on the board and in the Fence returns the same observation.

Every real bug found while building gets a regression test of its own beside these.

## 17. Left out, and why

- **A phone layout.** The brief says desktop first, landscape, usable on a tablet.
- **A seed field in the player's UI.** The test hooks take seeds, and the summary shows the seed with COPY.
- **Codex's `previewStep` core API.** `publicSample` and the cut at the first reveal give the same guarantee with no new core code.
- **Codex's event-time replay frames (`PublicReplayFrame`).** Faces during a replay read their final values, which can show a combat number a few hundred milliseconds early. Nothing hidden can show this way, and a core change for it does not earn its cost now.
- **Codex's `StoryPanel` type and `storyBeat` event.** Room 9's lines live in the client's teaching data until Acts 2 and 3 need authored panels in content.
- **Act 2 and Act 3 screens beyond the palette and the act card.** No content exists for them yet.
- **Codex's six-agent browser protocol before owner review.** Tier 2 belongs to the model-player run. This spec gives it the hooks.
- **Locking the save across tabs.** One tab is the expected case; the last write wins.
- **Claude's two prototype forks** (the clip against slots in the case band; a horizontal case band against a vertical checklist). This spec picks the clip and the horizontal band without a prototype. The measure stays: the share of turns that end with nothing staged while a spend would have placed, in Tier 2 browser runs. A bad number reopens the fork.
- **Claude's request for `EnemyView.actsNext`.** Incoming already leaves out an enemy that dies before it acts, and the intent stays shown as it would land.
- **Separate Instant enemy turns.** One speed setting covers it.
- **Adaptive music layers** (symbol motifs in the track's key, a filter opening with the case clock). The CC0 tracks have no stems, and the base audio comes first.
- **Weather on the stage.** Rain is drawn on the title only. Backgrounds carry the weather.
- **GSAP or any animation library.** One clock the client owns does the job and the tests.
