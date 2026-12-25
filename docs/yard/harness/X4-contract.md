# The mechanic contract (X4, X4b, X4c, HG, HR-A)

`yard/packages/core/src/mechanic.ts`. It replaces the first game's two engine slots (`CaseTrack`, `DrinkRules`) and
answers ask `T3-contract`. A game's `Rules` is `{ ops, goals, mechanics: { defining, risk? } }`: the operations, the
case's goals (beats, steps, the optional step, the rival meter: the chassis's own structure, `caseGoals` from
`@yard/mechanics` for every game), and its two modules. The engine reaches a module only through the members below
and the runners in `mechanic.ts`, by role, never by name.

## A module

```ts
type Mechanic<S extends Json = Json, R extends Json = Json> = {
  id; role: "defining" | "risk"; secondWay: boolean;
  writes: readonly string[];                 // module ids and chassis parts it writes; the check reads it ("drunk" shows Drunk)
  tuning; rules: readonly MechRule[];        // its numbers by name; one entry a rule, with its text
  check: (game) => readonly MechFault[];     // its own faults in the game's content (its `mech` data on cards, cases, enemies)
  init?: (es, run: R | null) => S;           // fight state, enc.mech[id]; runs after the first shuffle; may order the draw pile, never change it
  run?: { init: (game, run) => R; close: (es, s: S | null, r: R) => R; carried?: (game, r: R) => string | null };   // run state, run.mech[id]; T5: what the run line says it carries
  hub?: { menu: (game, run, r) => HubOffer[]; apply: (sim, r, payload) => R };   // X4b: its acts between fights
  hooks: { turnStart?: (es, s) => void; turnEnd?: (es, s, end: { payload; heard }) => void };
  canPlay?: (es, s, card, face) => string | null;   // why the card cannot be played now
  enemyOp?: { apply: (es, s, ev, n, by) => void; text: (ev, n, lands?) => string; hit?: (es, s, ev, n, by) => { n, now } | null };   // X4b: an enemy's { op: "mech", id, ev, n }
  hitWords?: (game, flag) => string | null;   // T5: its words for an attack's hit word, shown with the intent
  endTurn?: { none; menu; problem; name; cards; read?; forecast?; search: { seeds; grow? } };   // the defining module's payload; T5: read, HG: forecast
  beforeBlock?: (es, s, hit: { amount, attack, flags, source }) => { pass: number; block: boolean };
  draw?: (es, s, chassis: number) => number;
  intentHidden?: (es, s, enemy) => boolean;
  coming?: (es, s) => number;                // HG: arrivals it told that have not come in
  progress?: (es, s) => number;              // 0 to 1 in this fight; never falls (the gate's probe holds it)
  value?: (es, s) => number;                 // X4b: its fight state's worth at a search's leaf, in HP
  cardText?: (game, card, tier) => string | null;   // X4b: the words of a card it fires, at a tier
  tierWord?: (tier) => string;               // X4c: the game's word for a tier ("bluesilver"); a card reads "Pick (bluesilver)"
  scales?: (game, card) => readonly string[];   // HJ: what a card it fires grows with ("fires before it this Work", "turns"), or none
  measures?: { stress?: "named"; baseWindow?: "late"; strikesFrom?: number };   // where the harness's measures read this game otherwise (below)
  cleared?: { most: number; say: (es, s, heard) => void };   // X4c: its say as a cleared room would end, at most `most` times a fight
  observe?: (es, s) => Json; narrate?: (view, words) => readonly string[];
  tell?: (ev: MechEvent, words) => string | null;   // X4b: its words for one of its events in the narration
};
```

- **State** is plain JSON in the save, `enc.mech[id]` and `run.mech[id]`, absent for a module that keeps none, so the
  first game's saves and observations gain nothing. Hooks mutate their own `s` in the step's copy; the engine's clone
  copies it whole.
- **Public events.** `emitMech(es, by, ev, n, say?, about?)` logs `{ e: "mech", by, ev, n, told?, about? }`. The
  defining module's events of a turn end reach the risk module's `turnEnd` as `heard`, also with the log off (the sim).
- **The one action** is the end-turn payload, a string: `{ t: "endTurn", payload }`, key `endTurn:<payload>`. The
  first game's payload is its spend, `"4,9"` or `"4,9:opt"` (`spendPayload` in core), so every key, the behaviour
  digest and every recorded run log read as before. `legalActions` lists the module's `menu`; `legalAction`, `step`,
  the bots and the text game take any payload `problem` passes. The observation names each listed one
  (`endTurnNames`), so a screen built from the observation alone can name it.
- **What it reads and writes.** A module reads anything public in `es` and calls core's exported verbs (`dealHit`,
  `addBlock`, `addEnemy`, `gainGold`, `emitMech`). **A risk module writes none of the defining module's state (L62).**
  Its hooks are given only their own state; its `writes` may not name the defining module (`mechanic.contract`);
  and every risk member the engine calls (`init`, the hooks, `canPlay`, `beforeBlock`, `draw`, `intentHidden`,
  `observe`, `run.close`, `enemyOp`, `hub`, `cleared.say`) runs under a comparison of the defining module's JSON before and after, which throws
  `L62: the risk module ... wrote the defining module ...'s state`. Its bill lands through chassis paths (an
  arrival), which meet the defining module's step before Block as any hit does.
- **What a payload would do.** `endTurnPlan(game, state, payload)` carries the modules' events of that turn end
  (`mech`, absent when they say nothing), so a screen shows a row's price before Work.
- **Left out of A.2:** `legal`, `apply` mid-turn, `won`, `features`, `frameTags`, and the hooks `cardPlayed`,
  `cardDrawn`, `enemyDefeated`. Each comes back with its first reader and its test. X4c's `cleared` is a module's say
  at the one moment a fight ends by its room, not A.2's `won`: a module still cannot win a fight by itself.

## What X4b added (the X4 check's findings 1 to 13)

Each member below has a test on the fixture game (`packages/sim/test/contract/contract.test.ts`, named after the member)
that fails with the member taken out (`yard/notes/x4b-tools/plants.py`). The first game's modules state none of them, so
its play and its words are unchanged (the trace gate and the full text digest, `yard/notes/harness-X4b.notes.md`).

### A module's value at the search's leaf (`value`)

`value(es, s)` is what the module's fight state is worth to the player where a search stops, in the leaf's unit: one
point of the player's health. `mechValue(es)` sums the two modules'; the sim's evaluation adds it in one place
(`packages/sim/src/eval.ts` `evaluate`, beside the first game's own terms), at an open leaf and at a won one, and the
bend that keeps a won fight above every open state (`underTheWin`) carries it. Every player that searches reads it
there: T2, the expert's turn search (T2 at the expert's weights), C3's rollouts and P4's lookahead, whose rollouts are
T2. A loss is a loss: its leaf has no module value.

**How a game's author sets its size, without tuning by win rate.** Price each part of the state by what the game's own
rules turn it into, in HP:

- What a resource buys, at its price. Delve's ore: the forge raises a card one tier for a plain seam's ore (4 on the
  Fell); a tier adds the magnitude table's step to the card's hit each time it is drawn, over the fights the act has
  left; that damage is worth what the leaf prices an enemy's HP (`EVAL_WEIGHTS.enemyHp`, 0.6 HP an enemy HP). Ore is
  that over the price.
- What a bill costs when it lands. A told arrival: its intent's hits for the turns it stands, at the deck's damage a
  turn (the fixture's `arrivalCost` reads both from the content). It is 0 once the fight is won: what was told never
  comes.
- Nothing the leaf already counts. A wall that will take the coming hit is in the leaf's HP after its enemy turn; only
  what lies past the leaf (next turn's draw, the run's ore, the next fight's level) is the module's to price.

Then check the size by behaviour, never by the win rate: the player with `value` must do the thing a player without
it never does (the fixture's tests: a guard stacked under a killing strike, a telling stone held back), and the share
of turns it does it must sit between none and all where the design says it is a choice (delve's forks F4 and F10: the
share of each act's seam ore the reference player takes). A size at which the player always digs, or never does, is
wrong whatever the win rate says.

### Acts between fights (`hub`)

`hub.menu(game, run, r)` lists `HubOffer`s, `{ payload, name, price }`, best first and only what the player can take
now; the board lists each as the action `{ t: "mech", id, payload }` (key `mech:<id>:<payload>`) after the day's
actions, and none ends the day. `hub.apply(sim, r, payload)` writes the run (a card's tier with `raiseTier`, gold) and
returns the module's run state. The board's view carries `hub: [{ key, by, name, price }]` (absent when none), the text
game lists them ("Between fights") and names each "name (price)", a run log records and replays them as any action, and
the sim's run policy takes the first listed before anything else. A module whose offers a player may leave (a gift with
a price) says so with `hub.leave` (HX-b, ask T3-hub-refuse), optionally with `worth(game, payload)` in health a fight:
the run policy then takes an offer only where its worth is above 0, the best first, and the lookahead weighs each
listed offer against leaving it (the run policy's best action that is no module act) on the same futures. A risk
module's menu and apply run under the L62 comparison of the defining module's run state.

### A card's words (`cardText`)

`cardText(game, card, tier)` gives the words of a card the module fires, or null for one the chassis words from its
face's operations. `cardTextAt(tc, def, tier)` (core `text/render.ts`) is the one reading: every face of the
observation (the hand, the deck, rewards, the Fence, Study, the upgrade peek, which shows the next tier's words up to
`Tuning.topTier`), and so the text game and the client's cards, and the wiki's card page and its text check. No game
writes its own hand list.

### A fight screen free of another game's parts

`unusedParts(game)` (core `chassis.ts`) names the chassis's parts a game does not use: `energy` when the economy gives
none a turn (no pool), `drunk` when no module writes Drunk, `spendLimit` at a spend limit of 0. The fight's view carries
them as `unused` (absent for the first game), and the text game and the client template print none of them. A game
with no pool plays its cards free of energy: no card shows a cost in energy or is refused for one (rule 15). A case may
have no step (`beats: []`): it is never cracked, it is won by clearing the room, passed (rule 181), and its fight shows
no track. A cleared room is named in the game's words ("the fight is passed").

### The small ones

- **An enemy's word to a module.** The intent operation `{ op: "mech", id, ev, n }` reaches the module `id`'s
  `enemyOp.apply` with no hit (delve's rime); its words in the intent and its part (`{ part: "mech", text }`) are
  `enemyOp.text`'s. Where the number is a hit's, `enemyOp.hit` says how much it is as the fight stands, before any
  status; the words are given what that lands for (`lands`), and while the word is that one hit now (`now`) its part is a
  hit's (last-train: 4 for each loaded carriage; a brake thrown for 40, a hit from the front carriage only).
- **The chassis's verbs a module calls:** `hesitate(es, uid)` (rule 56: loses its next move) and an arrival's weight,
  `addEnemy(es, enemy, { ..., hp })`.
- **Module data on content:** `mech?: Record<MechanicId, Json>` on a card, a case and an enemy, which the module reads
  and its `check` holds; the engine reads none of it.
- **A starting tier:** `tier` beside `upgraded` on `RunSetup.deck`, the sim's `EncounterSetup.deck` and the `addCard`
  operation, and `Tuning.starterTier` for the starter deck.
- **A module's words for its events** (`tell`): the narration prints them in place of "course: built.".
- **Nits.** An `init` that changes the draw pile's cards (not only their order) stops the fight's start: the same uids,
  each the card and tier it was. The first
  game's case module takes one key for one spend, its cards in ascending order. A save migration step that does not
  raise the schema is an error.

## What X4c added (the second game's T4 asks)

Each has a test on the fixture game (`packages/sim/test/contract/contract.test.ts`, named after the member) that fails with
it taken out, and the gate holds each where a break would be silent. The first game's modules state none of them and its
words keep its own, so its play and its words are unchanged (the full text digest and the trace gate,
`yard/notes/harness-X4c.md`).

### A card's tier, read in one place (`tierWord`; ask T4-tier-word)

Core's `tierMark(game, card, tier)` (observe.ts) is the one reading of a card's tier, which the observation's every face
carries as `tierMark: { word, plus }` and `cardLabel(face)` says: where a module words tiers, the card reads by the word,
"Pick (bluesilver)", with no "+"; else it is marked "+" once for each tier above the game's starting tier
(`Tuning.starterTier`), so a game whose starter is above tier 0 shows its starter plain, and a card raised twice reads
"++". Junk has no upgrade and reads by its name. The text game's names, narration and card heads, the row names, the
players' screens, the wiki and the client template's card read it. `upgraded` stays on the face: it says which of the
chassis's two faces a card plays.

### An enemy's mend (`mend`; ask T4-mend-enemy)

Beside the player's `heal`, the intent operation `{ op: "mend", amount, target: self | named }` heals the actor itself
or every enemy of a type on the board, never past its max HP. Its event is `hp`, cause "heal", on the enemy; the
narration says "Aldous Stowe 1 mends 12, to 600."; its part on the intent, `{ part: "mend", amount, who, name }`, is what
lands at the state the actor comes to act in (0, and the action does nothing, at full HP). The searching players read
it through the state, as any enemy operation: the leaf after the enemy turn holds the mended HP.

### A module's say as a cleared room would end (`cleared`; ask T4-won-fight)

Once no enemy stands and no written wave is left, and before the room ends (the fight won, or an elite's or boss's last
wave again, rule 182), each module's `cleared.say(es, s, heard)` runs, defining then risk, the risk module's under the
L62 comparison. It may bring in what it told (`addEnemy`, as at a turn's start); while anyone it brought stands, the room
is not cleared and the fight goes on. `heard` is the defining module's public events of the turn end that cleared the
room, as far as it went (what the risk module's `turnEnd` hears after it, so a module that bills them here marks them
billed), empty when no turn end cleared it: so the winning Work's own noise can be billed. The screen's "Clear the room"
line, read by the engine's own kill path on a copy, says who comes, and while a say would bring someone the screen does
not say that beating those standing wins the fight (the X4c check). A module holds a room open at most `most` times in
one fight (the engine counts it in `EncounterState.held`), and `most` is a whole number from 1 to `CLEARED_MOST` (3). A
say that brings no one is not counted. A say that ends the fight itself has ended it: last-train's herd, felled with the
last foe, can cost the player the last of her health, and that is a loss. Delve's fork `won-fight` has its second arm in it: the noise's say bringing in
what it told and what the winning Work woke, under a switch of the noise's tuning, which delve's next stage adds.

### The rest

- **Folds read the game's statuses** (asks T4-fold-scaffold, T4-fold-client): the client template's engine, the shell's
  bench engine and the first game's client timeline (`TimelineOptions.statuses`, which its store fills from its game)
  fold with `statusTableOf(game)`.
- **The wiki** lists a module-worded card's words at every tier to the top, each named as screens name it; a game with
  no energy pool shows no cost on the card page, in the cards index or in the manual; the text check reads every tier of
  such a card by the module's words (`cardFaces`).
- **A Study of no upgrades** ends the day as it opens, and a Study lists no upgrade once its count is spent.
- **The room's words are the game's** (`Words.pass`, `Words.passed`: the chassis's "win" and "won", the first game's
  "pass" and "passed"), and its lines name a rule only where `Words.ruleNumbers` says so (the first game's). The X4c
  check put every other citation of the text game and the chassis's refusals behind the same word (core `ruleCited`).
- **The window** is a part a game does not use when no card of it scries (`unusedParts` names `window`); the text game
  then prints no window.

## What HG added (the second game's T5 and T7 asks)

The second game's T5 rounds added members in the gameplay lane, and its T7 slice asked for two more. Each is optional, so
the first game states none of them and plays and reads as before. Each has a test on the fixture game
(`packages/sim/test/contract/contract.test.ts`, named after the member) or a hold in the gate
(`harness/test/mechanic-contract.test.ts`, "HG's holds") that fails with it taken out.

### What T5 added to a module

- **`HubOffer.gives`**: what taking an act between fights makes, a sentence (delve's forge: the card's words a tier up),
  where the offer's name alone does not say. The gate holds an offer's name and price to words, and `gives` to a
  sentence or nothing.
- **`run.carried(game, r)`**: what the player carries of the module's run state, a few words the run line shows beside
  the gold on every screen ("ore: 5 bluesilver"), or null for nothing. The gate holds it to words or null, read without
  changing the run.
- **`hitWords(game, flag)`**: the module's words for an attack's hit word (`flags`, which its `beforeBlock` reads), a
  clause the intent shows after the hit ("reaches past your walls"), or null for a word it does not read. The gate holds
  every hit word the game's enemies use to a clause or null.
- **`endTurn.read(typed, card)`**: the payload a typed turn names, in `name`'s words, or `{ refused }` in the module's
  words, or null for other text. The text game takes a turn the list does not name so. The gate types each turn the
  probe takes and the module does not list, by its own name, and holds the parse to the same cards.
- **`RejectReason.why`**: a refused end of the turn carries the defining module's `problem` words.
- **`Words.eliteLead`**: how the board tags an elite's lead ("elite" for delve, the first game's red pencil by default).
  The gate holds a game's word to a word.

### What T5 changed in the run layer

- **Acts between fights** are listed on every board day, a day a lead must be followed included, and on the reward
  screen; none ends the day or the reward.
- **Rule 121's elite days** are drawn from the days a lead joins the board (core `leads.ts` `joinDays`: day 2, then days
  3 to the act's last but two), never the midpoint's.
- **Rule 132's day** is never later than the day before the midpoint's (`firstEliteBy`), whatever the economy says.
- **A found card's tier.** A card offered in a run (a reward, the Fence) starts at the starter's tier
  (`Tuning.starterTier`), one up where the act's chance upgrades it (core `rewards.ts` `foundTier`), so no card found is
  weaker than the same card in the starter deck.

### A module's event says what it is about (`about`; ask T7-mech-about)

`emitMech`'s last parameter, `about: { card?, block?, foe? }`, rides on the logged event and on what the risk module
hears: the card that did it, its place in the module's own order (delve's block, from 0), the enemy it touched. A screen
stamps the enemy, flies the card from its place and moves the place's numbers on the event's own cue, where before they
changed only when the step settled. The narration names none of it (`tell` and `say` word it). An event given none is
logged exactly as before.

### What it told and has not brought in (`coming`; ask T5-chassis-text 1)

`coming(es, s)` counts the arrivals the module has told that have not come in (delve's noise: its told and its owed).
Where the last written wave is in and something told still comes, the observation's `fightThrough` carries the count
and the screen says "Beat the 3 standing to win the fight before the one told comes in." in place of "The last of them
are in". A risk module's runs under the L62 comparison. The gate holds it to a whole number from 0, read without a write.

### The chassis's text on a game with its own words (ask T5-chassis-text)

By the game's `Words` and its modules, never by its id; the first game's words state its own lines, so its text is
unchanged. `Words.actorLead`: a foe's act is led by its kind (the first game's) or by the name the screen gives it, which
a line naming it does not repeat (the chassis's: "Salt-Eel 2 has 2 Rise."). `Words.totals`: a new total in brackets
(the first game's) or ", to 8" (the chassis's). `Words.hesitates`: what a foe that loses its next move does, as the
screen and the narration say it (absent: "intends Hesitate", the first game's). A game none of whose Scenes act has
`scene` among its unused parts, and the text game prints no Scene line, only what comes in. A card raised a tier, in a
game that words tiers, "is raised to bluesilver". A hit a module takes whole says "you take nothing of 4". A mend's
words say what lands on its one target, as its part does.

### A turn's forecast (`endTurn.forecast`; ask T5-forecast-member)

`forecast(es, payload)` lists what ending the turn on the payload would fire, in order: each fire's place, card, tier,
and which fire of that card it is (`PayloadFire`). Core's `payloadForecast(es, payload)` runs it on a copy of the fight
drawn from public information with the log off, so it reads nothing hidden and changes nothing, and only for a payload
`problem` takes (null otherwise; undefined for a module with none). A screen draws it before Work: "what is shown is what
happens" (delve's rule 2.3, promise 3). The fixture's cairn forecasts its stack, and its test holds the forecast to the
stones the step then works, card and place. The gate holds every forecast the probe reads to a list of fires at a place,
of a card of the run, at a tier of the game, counted from 1, the same when read twice; whether a game's forecast is what
its own step does is its module's test, as no event of the chassis says what a module fired.

## What HH added (the rest of ask T5-chassis-text, and OFF's pace)

Each is optional. Absent, it says what the first game said, so the first game reads as before.

- **`Mechanic.standing(es, s)`**: the cards of the exhausted pile that stand on the module's board now, not spent
  (delve's course keeps a Cairn standing on it in the exhausted pile, and the text read "Exhausted: 1"). The
  observation carries them as `EncounterView.standing`, and the text game says "Exhausted: 0. Standing: 1."
- **`Words.health`**: a figure's health, mid-sentence ("health 20/20"); absent, "HP".
- **`Words.foeNumbers`**: "every" (absent: the first game's) numbers every foe; "twins" numbers only a foe that stands
  beside another of its name ("The Great Tor: health 130/130" for a lone Tor). Typed actions keep the number either
  way, so the parser reads them.
- **`Words.notesOnIntent`**: true prints a status's note from the turn a readable intent names it; absent, once it
  stands on someone.
- **`Words.storyStarts`**: when the story between fights first speaks, for the text game's `story` before any passage
  ("No story yet: it starts ..."); absent, only "No story yet.". The first game states "when the first case closes".
- **`CueTable.beats`' `at.level`**: the motion level a beat is timed at, so a game's own holds follow OFF's pace
  (`packages/shell/src/stage/timing.ts`: at OFF nothing waits for a move, and a number holds as long as it takes to
  read).

Tests: `packages/protocol/test/chassis-words.test.ts`, `packages/core/test/standing.test.ts`,
`packages/players/test/story.test.ts`, `packages/shell/test/stage/timeline.test.ts`. The scaffold's pack keeps the
chassis's words, which the mechanic contract's fixture reads; a new game states the new words in its own pack.

## What HJ added (BRIEF 5.24: how the game scales)

**`Mechanic.scales(game, card)`**: for a card that carries this module's `mech` data, the counts its effect grows with,
each in the module's words ("fires before it this Work", "ore dug this fight"), or core's "turns" for a thing that grows
each turn by itself; an empty list for a card that grows with nothing. The scaling measure (`pnpm discover:routes`,
`packages/discover/src/scalers.ts`) reads core's operations as data and a module's card only through this member, to
find the game's scalers and the routes that feed them. It states what a card reads, not how much: whether the count
grows is the measure's.

- Absent on a defining module whose game's cards carry module data: `mechanic.scales` (T4's gate,
  `yard/harness/checks/mechanic/scales.check.ts`) fails, naming the cards, and at the pool stage the bold checks fail by
  `bold.unread`. A statement that throws, or gives a card anything but a list of words, fails the same gate.
- `mechanic.scales-said` (T4's gate, harness unit HR-C) reads each card's statement against its own words at every
  tier, by the words the game's plan gives each count (`Plan.scalesSaid`): a card whose words say a count states it,
  and states no other.
- Both gates read a module's card as the measure does: a card with a `mech` table or a `mech` operation on a face, by
  the statement of either module (`moduleData`, `moduleScalesOf` in `scalers.ts`).
- Given and not a function: `mechanic.contract` fails it as a type.
- The first game's modules state none; its cards carry no module data, so the gate passes it and nothing it plays reads
  the member. The second game's course states none yet (22 cards unread); the measure's stand-in for it is
  `yard/notes/harness-HJ-a/delve-scales.ts`, which the gate's test passes.

## What HR-A added (the third game's T3 asks: a game not won by killing)

The third game's fights are won by caging, and nothing in them is killed. Each member below is generic: a game states
it, and a game that states nothing plays as before (the first two games' traces and text do not move). The worked
example of all of them is the herd fixture, `yard/packages/sim/test/contract/herd.ts` (its proof is the end of
`contract.test.ts` beside it): foes that stay at 0, a fold the turn's end closes on every foe at 0 as one batch, cards that speak to the
module with a count core keeps and with their target, a risk module that hears a wager, and a played card kept out of a
shuffle.

### A foe at 0 that stays (`atZero: "stays"`; ask T3-zero-say)

On the defining module. Absent, the chassis's `settle` removes every enemy at 0 health as killed (rule 58). With
`"stays"`, an enemy at 0 stays on the board, its health held at 0, showing its intent and acting, until the module
removes it; no card can aim at it (`aimable`: the legal targets and `cannotPlay` read it). What else read a foe at 0
as gone now reads the statement: the observation's "if cleared" probe (it removes every foe with `defeatEnemies`), the
simple bot's weakest target, the turn search's `killCanWin`, the fight log's lethal reading, and the routes measure's
stress (below). The search's leaf counts a foe at 0 as standing until it is removed; the module's `value` prices the
removal (the herd fixture's: a caged foe is worth its health, else a searching player never closes the fold).

### A third way off the board, and a batch (`defeatEnemies(es, uids, "caged")`; ask T3-caged)

`defeatEnemy(es, uid, how)` and `defeatEnemies(es, uids, how)` take `"killed"`, `"fled"` or `"caged"`. A batch removes
each foe of `uids` still on the board, then settles once: a room it clears brings its next wave in after the whole
batch (never into it), victory is checked once (the last cage wins the fight at every tier when `secondWay` is false),
and `enemyDefeated` fires once for each, on your turn. The `defeated` event of a cage is `{ how: "killed", caged: true
}`: drawn as a foe down where it stood (the shell's `fall`, T6-cage-stays's look), told apart by the field, `defeatHow`
reads the three ways back. A field and not a third `how`: the first game's client names the two ways in its tables.
The narration says the game's word (`Words.caged`, after a foe's name: "is caged"; absent "is caught"), and the room's
line says what the player does to the last standing (`Words.beat`: "cage the 1 standing"; absent "beat"); the
observation lists the caged of the fight (`EncounterView.caged`: uid, enemy, name, cast) and the text game prints them,
so a screen drawn from a save draws their cages; the view's fold keeps them (`View.encounter.caged`).

### A card's word to a module (`cardOp`; asks T3-card-mech, T3-card-aim)

The card slot allows `{ op: "mech", id, ev, n, target? }`. `n` is an amount: a number, or `{ base, per, of: <a core
count> }`, read as the card plays. The module it names (defining or risk) does it in `cardOp.apply(es, s, ev, n, {
card, target })`: `target` is the enemy the card was aimed at while it stands on the board (null for a card aimed at
no one, or once its target is gone). `target: { sel: "chosen" }` on the operation makes the card aimed (rule 71) when
nothing else on it names a target, and the operation does nothing once its target is gone (rule 70). A risk module's
`cardOp` runs under the L62 comparison; one card may carry both modules' operations, each firing its own part.
`cardOp.text(ev, n, said)` words it as a clause on the card ("throw 1 rope, plus 1 for each card you played this
turn": `said(noun)` gives the amount as core words every amount), so the card's text is rendered from its data; a
module that words the whole card keeps `cardText`. The scaling measure reads such a card as module data
(`moduleData`): an amount `per` a core count is a scaler by core's reading, anything else through `scales` (the
defining and the risk module's statements both). An enemy's `mech` operation keeps `enemyOp` and a whole number.

### A played card kept out of a shuffle (`Tuning.playedStaysOut`; ask T3-played-out)

In the content's tuning. A card whose play has finished this turn stays in the discard pile when the draw pile is
shuffled again in the turn (rule 19, a scry's rule 90 too), so no card is played twice in a turn where every card is
free; after the turn's end a later shuffle takes it. A pile of only such cards shuffles nothing.

### The plan's events say what they are about (ask T3-plan-about)

`endTurnPlan(game, state, payload).mech` keeps each event's `about`, as the log's events do: a screen draws who runs
into the pen and who is caught before the press.

### What the routes measure needs of such a game (asks T3-routes-shape, T3-routes-size)

- **`atZero: "stays"`**: the measure's stress then keeps each foe's own health and fills the room again with each
  case's own foes as it is cleared (30 times), so what the module does with a foe at 0 happens inside the windows it
  reads; any other game's foes take ten times their health. The result says which (`stressBy`).
- **Health lowered through the chassis**: Fright, a scare, a lure's last nerve are `damage` operations or core's
  `loseHp`/`dealHit`, so each is an `hp` event the lab counts as damage dealt. A module that writes `hp` directly is
  not read.
- **`value`**: what the module's state and its removals are worth at the leaf, so the lab's pilot plays the press.
  Price a removal above the room it brings in: the stress fills a room again only once it is cleared, and a pilot that
  sees a full room walk in leaves the last foe at 0 rather than clear it. On the HR check's scratch game, a cage worth
  its foe's health left the boss's room stalled from turn 5 (the base's damage a turn late fell from 8.2 to 1.0, and a
  scaler's partner went unread); worth ten times it, the room kept clearing. Price what the module keeps too (a
  growing count, a store of power): a card whose payoff is only module state is never played otherwise.
- **`scales`** for every card carrying the module's data, as before.
- A game whose hand grows with its deck needs no statement: the measure reads a fight's first hand with the starter
  and with six cards more (`drawGrowsWithDeck`), and then reads each deck against a base of its own size (`sized`).

## What HS-a added (the second game's search; WHY.md ask 1; LN90)

### Growth in every order (`endTurn.search.grow`)

The turn search scores every seed, keeps the best `beam` of each round and grows only those
(`packages/sim/src/turn-search.ts` `growUnderBeam`). The chassis cannot read a payload's parts, so the order a payload
grows in is the module's. A module that adds a card in one place only (after the cards already in the payload, or
before them) reaches a payload only through that order's prefixes. When two cards are worth something only together,
the beam drops the one that is worth nothing alone, and the pair is never laid:

- **A set-up first.** A card that lifts the cards after it is worth nothing until they are laid. Grown rightward, the
  second game's row lost its Cairn to the beam before the cards it lifts came. The strong player won 61.0% of Hard
  runs so, and 88.5% with the row grown by insertion (WHY.md, 55 runs gained and none lost).
- **A pay-off second.** A card that reads the cards before it is worth nothing until it is laid after them. Grown
  leftward only, it is dropped the same way.

**The rule.** `grow(es, payload)` adds each card it can lay in every place that card can go: before, between and after
the cards in the payload. Then a payload can be grown with its cards added in any order, and the card that is worth
nothing alone can be the last one added. The fixture's cairn (`packages/sim/test/contract/fixture.ts` `growStack`) is
the worked example: a stone is put under, between or on the stones in the stack. Delve's course does it with
`grownInto` (`games/delve/mechanics/course/row.ts`). A module with no `grow` has nothing for the beam to drop, because
every seed is scored.

**The check.** `growthOrderFaults(game)` (`packages/sim/src/grow-order.ts`) reads each case's first turn with the
starter, and again with one of every card a reward can offer. On each fight state it takes every ordered pair the
module can lay, A before B, and plants both halves on a leaf of its own. For the set-up, A alone is worth nothing, B
alone pays, and A before B pays more. For the pay-off, B alone is worth nothing. It then runs the search's own beam
(`growUnderBeam`), narrowed to the payloads of the card that pays alone. A module that never reaches A before B fails
with `search.one-order`, which names the half and the pairs missed. On the fixture, growth upward only fails the
set-up and growth downward only fails the pay-off (`contract.test.ts`, "finds a set-up card"). On the second game, the course as the owner
played it (rightward) fails 444 pairs, and the course on the trunk (insertion) passes. A narrow beam is also where
the player shows it: at a beam of 2, the cairn grown upward stacks its guard on top of two strikes, and grown in every
order it lays the guard under them.

### The run's resource at the players' price (`Tuning.runWorth`, `value`'s `runWorth`)

A leaf prices a resource the fight carries into the run (delve's ore) by what it buys next. A raise at the forge pays
on every later fight, so a player at that price skips the run's growth. Delve's shipped expert raised its cards 3
times a Hard run, took no card and won 0 of 200 runs, where the owner raised 16 times, took 7.6 cards and won 2 of 5.
Delve's lane priced ore at three times the leaf's price by wrapping the course's `value` in its own player
(`games/delve/players/runs.ts` `oreAt`), so the harness's players never saw it.

**The member.** `value(es, s, runWorth)` multiplies the terms for what the fight carries into the run by `runWorth`,
and no other terms. It reads 1 when `runWorth` is not given. The chassis passes the game's `Tuning.runWorth` (1 when
unset) at every leaf (`mechValue`), so every player that searches prices the carry the same way. The fixture's cairn
prices its stones carried and its gold by it. A probe sets it with `--tuning runWorth=N` on any game.

**How it is sized.** Set it by behaviour, never by the win rate. Use the growth-use reading (`pnpm sim:growth`;
`packages/sim/src/growth.ts`), which reads the measuring player's runs beside a person's recorded runs. It fails a
player that wins less than the person did (below the 95% lower bound of the person's rate) or that uses less than half
of the person's growth acts a run (rewards taken, buys, removals, upgrades, a module's acts). With the course passing
`runWorth` through and `runWorth: 3`, delve's expert raised 10.4 times a run and won 11 of 200. It still fails, because
it takes no card (see the selective drafter, `packages/sim/src/drafter.ts`).

## The order of play

| When | The engine runs, in order |
|---|---|
| Fight start | the case's goals; the first shuffle; each module's `init` (defining, then risk), reading its run state |
| Turn start | Block goes; Bleeding; **risk `turnStart`, then defining `turnStart`**; the draw, sized by each `draw` |
| Turn end | **defining `turnEnd(payload)`, then risk `turnEnd(heard)`**, the risk module's also on a turn end that won the fight; the hand discarded; statuses drop |
| A hit on you | its number; **each `beforeBlock`, defining first**; Block, unless one said `block: false`; HP |
| Intents shown | hidden where `hideIntents` stands or any module's `intentHidden` says so, enemy by enemy |
| Room cleared | the next wave; with none left, each module's `cleared.say` (defining, then risk) while it has held the room fewer than its `most` times, and the room goes on while anyone it brought stands (X4c); then the fight won, or the last wave again only when the defining module has a `secondWay` |
| Fight won | each module's `run.close`, then the case closes and pays |
| A play | the chassis's checks; each module's `canPlay`; the card's operations in order, a `mech` one its module's `cardOp.apply` with the card and its target (HR-A) |
| An enemy acts | its intent's operations in order; a `mech` one is its module's `enemyOp.apply` (X4b); a `mend` heals it or an enemy of a type (X4c) |
| A settle | the player at 0 loses; an enemy at 0 is removed as killed, unless the defining module keeps it (`atZero: "stays"`), which removes it itself (`defeatEnemies`, one settle a batch) (HR-A) |
| A board day | the day's actions, then the modules' acts between fights, defining first; taking one keeps the day (X4b) |
| A search's leaf | the chassis's terms, then each module's `value`, defining then risk (X4b) |

## The eight things of ask T3-contract

| # | Built as | It generalises | Delve's reading |
|---|---|---|---|
| 1 | `beforeBlock(es, s, hit) => { pass, block }`; `flags` on an enemy's `attack` operation, carried and never read by the engine; the `hit` event's `taken` | `dealHit`'s Block step (rule 72). The forecast's `pastBlock` subtracts `taken`, so Incoming and the dying tag follow; the text game says "taken before Block"; Tier 0's fold reads HP from `hp` events | walls take the hit; `batter`, `reach` are flags; round 2's dark hit returns `block: false` |
| 2 | `endTurn.search.seeds` and `grow`: the leaf scores every seed, then keeps the best `beam` (T2's, 10) of each round and grows them until none grows | the first game's spend options at the leaf (`turn-search.ts leafValue`), now its module's seeds with no `grow` | a row grown one card at a time, each card laid on any free block before, between or after the cards laid (growth in every order); round 2's `plans(value, width)` and `accepts` are `seeds`/`grow` and `problem` |
| 3 | `draw(es, s, chassis) => n`, defining then risk | rule 13's draw and `drawPerTurn` | two more than the course's blocks. Round 2's opening hand needs no path: `init` runs after the first shuffle and may order the draw pile (tested) |
| 4 | `run.init`, `run.close(es, s, r) => r`; gold paid at once with `gainGold`, a card or relic pushed to `enc.bonusRewards` | `bonusRewards`, paid by `closeCase` | the pack's ore; the act's count keyed by `run.act` (no act hook); a lost fight ends the run, so `close` runs on a win |
| 5 | **No engine path.** `addEnemy(es, enemy, { origin: arrivalOrigin(es, enemy), ... })` in a `turnStart`; the cleared-room rule reads only the case's waves | summons and waves; rule 54 makes it just in | round 2's `tellArrival`: the module keeps the told list, shows the tell through `observe`/`narrate`, scales an arrival by setting its HP and statuses |
| 6 | `intentHidden(es, s, enemy)`; core's `intentHidden(es, uid)` is the one read at each site that read `hideIntents`; the observation's enemy has `intentHidden` | `hideIntents`, now the case where every enemy is hidden | the Fell's back rank, lit by a lampstone |
| 7 | `CardInstance.tier` (0 as made); `CardOffer.tier`; `cardGained.tier`; `Tuning.topTier` (1 when unset); Study raises one tier; schema 13; `migrateSave` reads a schema-12 save | `upgraded: boolean`. A tier of 1 or more plays the `upgraded` face; numbers past it are the module's, read from the tier. The observation keeps `upgraded` beside `tier` | the ladder slate to roots-metal; round 2's `level` is this tier. A count of the tier for core's operations is not built (open) |
| 8 | fixed by role in `runTurnEnd` and `runTurnStart`: at the end defining then risk, which hears the defining module's events; at the start risk then defining | the first game's two slots, called at those points | the Work, then the noise reads `dug` and `rang`; at the next start the noise bills, then the course thaws |

## The first game behind it

`case` (defining, `secondWay: true`): its payload is the spend; `turnEnd` is rule 21 steps 2 to 6; its seeds are the
search's old spend options; `spendSets` and `spendableCards` moved here from core. `drink` (risk): `turnStart` drops
Drunk, `canPlay` refuses a drink at the cap. Both keep their state in chassis fields the chassis's features read (the
case's goals, Drunk), so neither has `init`. The spend limit is a chassis limit (`spendLimit` in core).

## The gate's check

`mechanic.contract` (`yard/harness/checks/mechanic/contract.check.ts`): T4's gate, which T3's gate text names (T3's
session reads the mechanic document against this page; the modules are T4's to write, and a blind gate holds its
stage). The plan (`yard/games/<id>/bible/plan.ts`, written by T4) names a defining and a risk module; each is the
game's, with its role and its members' types, and neither is a first-game module the scaffold's pack lends; the risk
module's `writes` names nothing of the defining module's; the plan names three or more distinct growth systems (L9);
every enemy's `mech` operation names a module with `enemyOp`; every card has words at every tier to the top (its face's
or a module's `cardText`). A probe plays four walks (five since HG) under the L62 guard: three runs' first turns, each turn ending on a
payload the module lists or grows, chosen at random, and one run by the sim's greedy player, whose leaf reads the
modules' `value` and so earns what a module sells between fights (random turns earn nothing). It holds the modules'
state to plain JSON, the defining module's `progress` to never falling, and the modules' `value` to a finite number that
changes nothing it reads, at each state and at the leaf each end of the turn makes (a fight won by it included); and on
every board a walk reaches it takes each listed act between fights, then the first listed until none is, so a risk
module that writes the defining module's state between fights fails (L62) and so does a module that would list an act
forever. X4c: a module's `tierWord` is a word at every tier from 0 to the top; a `cleared.most` is a whole number from 1
to `CLEARED_MOST`, and at every fight state a walk reaches the probe fells the room on a copy (its waves spent, the fight
ordinary) until it ends, so a say that never lets it end fails, and so does a risk module's say that writes the defining
module's state (L62); every enemy's or Scene's `mend` names the actor (an enemy) or an enemy the game has. HG: the members
above, each where a break would be silent; a fifth walk ends each turn on the payload whose leaf leaves the risk module
the least value, and of those the loudest (the defining module's events it hears), so the risk module has something told
or owed; and the room is felled at each leaf too, where what the turn's end told still waits, so a risk module's say
that writes the defining module's state only when it has something to bring fails (L62; the X4c check's open 1). A game
with no plan is blind, with that reason.

## What HW added (harness unit HW, builder B)

Each is absent on the first game's modules, so its play and words are unchanged; each has its test.

- **`hooks.afterDraw(es, s)`** (ask last-train T3-run-after-draw, built at its T4): after rule 13's energy and the
  turn's draw, before the turn-start triggers and the first play; defining then risk, the risk module's under the L62
  comparison. `mechanic.contract` holds it, and every member below, to be a function where stated
  (`packages/sim/test/contract/contract.test.ts`, "a turn's start").
- **`keepsBlock(es, s)`** (ask delve A3-guard-stays): the hero's Block kept through the next turn's start, read before
  rule 13 drops the rest (`packages/core/test/engine/module-verbs.test.ts`).
- **`amountNow(es, s, card)`** (ask beast T5-card-now, core's half): the amount a card's number reads now, or null.
- **`relicWorth(game, relic)`** (ask beast T5-relic-value): what a relic the module reads by its id is worth a fight, in
  the leaf's unit; the run policy weighs it as a passive that heals as much (`packages/sim/test/relic-worth.test.ts`).
- **`cause`** (ask beast T7-pen-source, core's half): the words a module's own effects are named by, an `EffectSource`
  `{ src: "module", id }`.
- **`endTurn.before`** (ask delve A1-forecast-bounds): what a forecast fire at place -1 is, in the module's words; a
  fire's tier is any whole number from 0.
- **`CountDef.empties: "turn-end"`** (asks beast T5-loss-read-as-lock, T5-lock-healthy): a count the module empties at
  every turn's end by rule, which `fights.every-fight-ends` never reads as work undone
  (`packages/sim/test/lost-not-locked.test.ts`).
- **`CountMove` `"pays"` and `"charges"`** (ask beast T5-count-money): the run's money a step pays or takes, read only
  where both steps end the fight alike (`yard/harness/test/counts-reading.test.ts`).
- **Core verbs** `loseBlock`, `moveEnemy` and `loseForRun` (asks delve A3-block-strip, A3-move-foe, last-train
  T3-lose-for-run).
- **A foe at 0 that stays**: the probe fells a room through `defeatEnemies` where the defining module keeps foes at 0,
  so its walks run on such a game (asks beast T4-cleared-stays, T4-held-falls-masked; `yard/harness/test/contract-stays.test.ts`).

## What HX-b added (harness unit HX, builder B)

Each is absent on the first game's modules, so its play and words are unchanged; `mechanic.contract` holds each to be a
function where stated.

- **`fellToWin(es, s)`** (built at last-train's T4; ask last-train T4-fell-to-win): the foes whose fall alone wins the
  fight where the module's rules end it before every foe falls; carried on the observation as `EncounterView.fellToWin`
  and said by the text game's goal line.
- **`cardWorth(game, card, upgraded)`** (ask beast T5-run-blind): what one play of a card does through the module's
  operations, in the leaf's unit; the run policy weighs it as it weighs `relicWorth` (`packages/sim/test/card-worth.test.ts`).
- **`hub.leave`, with an optional `worth(game, payload)`** (ask only-skating T3-hub-refuse): the module's offers between
  fights are ones a player may leave; the run policy takes one only where its worth is above 0, and the lookahead weighs
  each against leaving it (`packages/sim/test/hub-leave.test.ts`).
- **`CountDef.standsIn`** (ask last-train T4-counts-reading): the cases whose fights alone a count stands in (a boss's own
  count); `content.counts-explained` lists such a count apart when no run met those fights.

## What the harness backlog added

Each is absent on the modules built before it, so their play and their readings are unchanged; each has its test.

- **`CountDef.lands`** (ask delve A3-counts-later): the turns past the next turn's start a count's work may take to
  show, a whole number from 1. `content.counts-explained` follows the fight the count was taken away on along the plays
  as made through the rest of that turn and `lands` turns more, stopping where the copy refuses a play or a turn's end,
  and reads every later step for what that step itself did, each move at the gate where its own reading parts, a foe
  one foe in both fights by its origin (rule 129, not its uid), a foe only one of the two fights holds read by what it
  does (`yard/harness/test/counts-reading.test.ts`). The stand-ins of `content.count-twice` still compare the one step,
  and are tried only for the moves the one step shows.

## What the measures read of a board game (`measures`)

On the defining module: where a game's fights are not the reference game's kind, the game says so, and each measure
named reads it otherwise. Every key is optional; a game that states none, or no `measures`, reads exactly as before (the
same numbers, rolls and result). Each key has its test.

- **`stress: "named"`** (ask T3-stress-hunter), for a game whose lesser foes must die in a fight: what falls feeds its
  count, as a hunt's kin feed the fall. The measures' stress (discover `shaped`: the routes measure, the later horizon)
  raises the health of the foes the module's `fellToWin` names as each case's fight opens, and every other foe keeps
  its own, so the kin still fall inside the windows the routes measure reads. A game whose `fellToWin` names no foe
  is refused. The routes result says so (`stressBy: "named"`). `yard/packages/discover/test/routes-hunt.test.ts`.
- **`baseWindow: "late"`** (ask T3-routes-board-growth), for a game whose creatures stay on the board: a new one cannot
  strike the turn it joins and one card is drawn a turn, so the board fills up as a fight runs, and every deck, the
  starter's too, cleared `routes.line` against the base's early turns. The routes measure then reads the base over the
  late window, as every deck: growth is a deck's late damage a turn against the base's late damage a turn. The line's
  number is the same; it was set on controls of the first games' kind. The result says so (`baseWindow: "late"`) and
  its page words it. `yard/packages/discover/test/routes-seed.test.ts`, "a game whose creatures stay on the board".
- **`strikesFrom`** (ask T3-wait-first-strike), for a game whose creatures cannot strike the turn they join: the first
  turn of a fight a creature of the player's could strike, a whole number from 1 (2 where one joins on turn 1).
  `fights.safe-wait`'s waiter plays as the plain player before it and holds back its `wait.turns` turns from it, so
  its window holds attacks to hold back; absent, it holds back from turn 1. The reading says so (`from`) and the
  check's evidence names the turn. `yard/packages/sim/test/wait-window.test.ts`.
