# HG-B: the shell, the template and the contract

The record of harness unit HG-B, 2026-12-09, branch `yard-hg-b` (cut from `origin/yard-hf` at `a31eba243`; `origin/yard-hf`
and `origin/yard-trunk` merged in at the end). It answers the second game's open asks to the harness that fall to the
shell, the client template and the mechanic contract, for any game: the harness names no game. The running log, with
every measurement: `harness-HG-b.notes.md`. The tools: `hg-b-tools/` (below).

## The asks, answered

Each line can be quoted as the ask's answer.

| Ask | The line to quote |
|---|---|
| `T7-card-name-ink` | HG-B: the shell's card title box (`ui/card/name.ts`) holds its letters' ink: a line box of 1.15 em and 0.15 em of room above and below its lines inside the box that clips it, and the last step takes a third line; the facts walker reads each run's ink past a clipping box from the font's outlines (`TextRun.inkCut`), and `screen.clipping` fails it (plant `screen.v2-ink-cut`; `gfx/input/ink.spec.ts` shows the walker sees a planted cut and the old box's cut, and the box now holds every step's ink). |
| `T7-unread-chip` | HG-B: the shell's unread stamp carries `data-chip-glyph="unread"` and no number, and draws the game's own `unread` glyph where its glyph set has one, so the facts read a hidden intent as a chip on any game. |
| `T7-plate-guard` | HG-B: `GameWords.block: { word, line }` words the plate's shield and its tooltip ("Guard 4"); absent, Block. A game keeps the shell's shield. |
| `T7-template-beats` | HG-B: the client template's cue table sets each attack on the start of the play or the act it is made in, before its hits, so the figure winds up; a hit pops what reached health and is `blocked` when Block and a module took all of it; a felled foe's weight is read from the step's first observation, which the replay now carries (`Replay.before`, `CueTable.beats`' `at.before`). The bench fixture's `test/bench/template-beats.test.ts` holds each. |
| `T7-mech-about` | HG-B: `emitMech(es, by, ev, n, say?, about?)`: the mech event carries `about: { card?, block?, foe? }`, and so does what the risk module hears; an event given none is logged exactly as before (the first game emits none: its text digest, trace and wiki are unchanged). |
| `T5-forecast-member` | HG-B: `EndTurnPayloads.forecast(es, payload)` lists what a turn's end would fire (`PayloadFire`: place, card, tier, which fire of the card), run by core's `payloadForecast(es, payload)` on a public copy of the fight with the log off, null for a payload `problem` refuses; X4-contract.md names it, and the gate holds its shape. |
| `T5-contract-members` | HG-B: X4-contract.md ("What HG added") names `HubOffer.gives`, `run.carried`, `hitWords`, `EndTurnPayloads.read`, `RejectReason.why`, `Words.eliteLead`, and the run layer's acts on every board day and the reward screen, rule 121's elite days from the days a lead joins, and rule 132's day before the midpoint's; `mechanic.contract` holds each module member, and the fixture's tests ("HG 3") hold the run layer, each with a plant. |
| `T5-found-tier` | HG-B: X4-contract.md says a card found in a run starts at the starter's tier (`Tuning.starterTier`), one up where the act's chance upgrades it (core `foundTier`), held by "HG 3". |
| `T5-chassis-text` | HG-B: by the game's Words and its modules, never by its id: a module's count of what it told (`coming`) keeps the screen from saying the last of the foes are in; `Words.actorLead` leads a foe's act by its screen name and does not repeat it; `Words.totals` gives a total as ", to 8"; `Words.hesitates` words a lost move; a game whose Scenes never act prints no Scene; a card raised in a game that words tiers "is raised to bluesilver"; a hit a module takes whole "you take nothing of 4"; a mend says what lands. The first game's words state its own lines. Delve states its words at its next stage (below). |
| `T5-wiki-hint` | HG-B: the wiki's case facts read core's `caseHint` and draw no hint for a case whose steps name none; a run example's lead check names an elite's tag by `Words.eliteLead` (the first game's red pencil ring as before). |

The X4c check's nit (the text game's mend says the amount, not what lands) and its open 1 (the gate's probe never had the
risk module's say speak with something told or owed) are answered in items 8 and 7 below.

## What was built, item by item

### 1. A card title holds its ink (T7-card-name-ink)

**Measured first.** In Chromium on this machine, Rockwell (delve's display face) reports a font ascent the browser
rounds down (7 px at 11 px, 10 at 14 and 15, 12 at 18), while its capitals' ink rises 0.75 em; the browser also floors
the half-leading. At a line box of 1 the ink stood 0.5 to 1.5 px above the line box at every size from 11 to 18; at 1.15
alone it still stood up to 1.23 px above at 11 px. The walker's reading (a line's content box top, plus the rounded
ascent, less the ink ascent from `measureText`) matched a pixel scan of a 4x screenshot within 0.3 px at every size.

- **The fix** (`packages/shell/src/ui/card/name.ts`): the title's box has a line box of 1.15 em and 0.15 em of room
  above and below its lines, inside the box that clips it; its maximum height counts both. The ask's "about 1.15"
  alone is not enough for this face.
- **The check.** The facts walker (`gfx/facts.ts`) marks a text run `inkCut` when its letters' ink, line by line, stands
  past a box that clips it on the vertical (overflow hidden or clip; a scroller's box is not one), by more than 0.1 px.
  It measures only runs under such a box, and line by line only where the whole run's ink may be cut. Every line of a run
  in view is read, so a line its box hides whole is cut. `screen.clipping` fails each such run: "the words ... have
  their letters' ink cut by a box around them".
- **What it found.** On its first pass over the stub it found a real cut the old checks could not see: "Scaffold
  Brace" on a 96 px card on the Study and the Fence broke into three lines at the last step, whose box held two, and
  its third line was cut away. The last step now takes a third line. `pnpm gfx --game stub` is green with no run cut.
- **Plants:** `screen.v2-ink-cut` (a card title's run marked cut on the v2 base fight at 1024x768; the check fails it).
  `gfx/input/ink.spec.ts`, in the browser: every step of the title box in four faces holds its ink; the old box cuts
  Rockwell's capitals; a planted line box of 0.6 cuts capitals in any face and the same words with nothing clipping
  them pass; a title broken into three lines in a two-line box is cut whether a sliver of its third line shows or none.

### 2. A hidden intent is a chip (T7-unread-chip)

`UnreadStamp` (`ui/plate/IntentChips.tsx`) carries `data-chip-glyph="unread"` (`UNREAD_GLYPH`) and no `data-chip-n`, so
the walker's intent reading finds one chip with a glyph and no number, which `screen.glyphs` passes. It draws the game's
`unread` glyph where the game's glyph set has one (delve's has), and "?" otherwise. Tests in `test/parts.test.ts`.

### 3. The shield takes the game's word (T7-plate-guard)

`GameWords.block?: { word, line }`; `BLOCK_TIP(n, words)` titles the shield "Guard 4". The shield's label said the
number twice ("Block 4 4"); it now says its title. Test in `test/parts.test.ts`.

### 4. The template winds a figure up (T7-template-beats)

- **The shell.** `Replay.before` (the store passes `Committed.before`) reaches the timeline, and `CueTable.beats`' `at`
  carries `before` beside `obs`; the fixture replayer passes it too. A cue table that reads none is unchanged.
- **The template** (`harness/scaffold/client/beats.tsx`): a `play` block's start carries the hero's pose and an attack
  at the figures its attack hits strike, as many hits as it lands; an `enemyAct` block's start carries the light and the
  actor's attack at the hero; a `hit` is only its hit beat, `amount` what reached health (all of it when nothing did)
  and `blocked` when Block and a module's share took all of it; `weightAt` reads the step's first observation, then its
  last.
- **The proof** (`packages/shell/test/bench/template-beats.test.ts`, the bench fixture's real steps laid out by the
  shell's own timeline at light motion, the scaffold's one foe made a boss by `vi.mock` as a game's would be): the
  hero's attack is on the play's start, its blow on a later cue, the attack's cue lasting until it lands; a foe's
  attack on its act's start before its hit; every hit on the hero with 999 Block blocked; a foe felled by the blow that
  ends its fight falls as a boss. Each of the three faults planted back fails it; so do the timeline and the bench
  dropping `before`.

### 5. A module's event says what it is about (T7-mech-about)

`MechAbout = { card?: CardUid; block?: number; foe?: EnemyUid }`; `emitMech(es, by, ev, n, say?, about?)` logs `{ e:
"mech", by, ev, n, told?, about? }` and gives the risk module the same `about` in `heard`. The narration names none of
it. The contract's fixture's cairn says what its strikes and stones are about; "HG 1" holds both, and that an event given
none has no `about` key.

### 6. A turn's forecast (T5-forecast-member)

`EndTurnPayloads.forecast?: (es, payload) => readonly PayloadFire[] | null`, `PayloadFire = { at, card, tier, times }`.
Core's `payloadForecast(es, payload)` (engine/forecast.ts; core already has `forecastTurn`, the enemy turn's) runs it on
a copy of the fight drawn from public information (`redrawPiles`) with the log off, only for a payload `problem` takes,
so it changes nothing and reads nothing hidden; undefined for a module with none. The fixture's cairn states one, from
the same `workStack` its turn's end runs; "HG 2" holds the fires, that the state is unchanged, that the fires are the
stones the step then works (card and place, read off the step's mech events' `about`), and null for a refused payload.

### 7. The contract's members, the gate's holds and its reach (T5-contract-members, T5-found-tier; the X4c check's open 1)

`mechanic.contract` (`harness/checks/mechanic/contract.check.ts`) now holds, each with a gate test that fails with its
hold taken out (`harness/test/mechanic-contract.test.ts`, "HG's holds"):

| Member | The hold |
|---|---|
| `hitWords` | a function; every hit word the game's enemies use worded as a clause or null (`mechanic.hit-words`) |
| `run.carried` | a function; words or null, read without changing the run (`mechanic.carried`) |
| `HubOffer` | its name and price words, `gives` a sentence or nothing (`mechanic.hub-offer`) |
| `endTurn.read` | a function; a turn the probe takes and the module does not list, typed by its own name through the text game's parser, reads back as the same cards (`mechanic.read`) |
| `endTurn.forecast` | a function; a list of fires at each probed end of the turn, each at a place, of a card of the run, at a tier of the game, counted from 1, the same when read twice (`mechanic.forecast`) |
| `Words.eliteLead` | a word where given (`mechanic.words`) |
| `coming` (item 8) | a function; a whole number from 0, read without a write (`mechanic.coming`) |

`RejectReason.why`, the run layer's three changes and a found card's tier are core's, not a module's: the fixture's
"HG 3" holds each (the mason's act on a day a lead must be followed and on the reward screen; 40 Hard runs' elite days
all join days and none the midpoint's; rule 132's day the day before the midpoint's when the economy says later; a found
card at a starter tier of 1 offered at 1 or 2; a refused turn's `why` the module's words).

**The reach.** A fifth walk ends each turn on the payload (of the module's seeds and the first growths of the two best)
whose leaf leaves the risk module the least value, and of those the loudest (the defining module's events it hears);
and the room is felled at each probed leaf too, where what the turn's end told still waits. A gate test plants a risk
say that writes the defining module's state only while something it told waits, and the gate fails it (L62). On the
second game (`hg-b-tools/gate-delve.ts`, its noise given that say, counting the say's calls over the whole probe):

| Probe | Say calls | With something told or owed |
|---|---|---|
| the base's | 631 | 11 |
| HG without the loud walk | 681 | 20 |
| HG without the leaf's felling | 640 | 15 |
| HG | 694 | 27 |

The X4c check measured 0 of 103 on X4c's delve; today's delve (after its T5) reaches a told arrival at the base too,
and the planted say fails at the base as at the head. HG's two changes more than double the reach. On the fixture the
random walks already reach the echo's owed at the leaf, so the loud walk's plant stays green there (named below). Delve
passes the gate as it stands, with every new hold.

### 8. The chassis's text on a game with its own words (T5-chassis-text; the X4c check's nit)

What delve's text screen showed at this unit's start (x4c `typed.ts`, two runs and four fights): "The last of them are
in" on 61 lines while a tell could still come, "Salt-Eel: Salt-Eel 2 has 2 Rise." 18 times, "gains 10 Guard (10)" 20,
"Scene: The Salt; does nothing" 110, "intends Hesitate" 4, "Pick (bluesilver) is upgraded." 8, "you take 4: 0 into
Guard, 4 taken by your walls, 0 off your HP" 15. Rule numbers, "passed" and the window were already gone (X4c).

- **What a module told** (fault 1): `Mechanic.coming(es, s)`, summed by core `mechComing` (a risk module's under the L62
  comparison). Where the last written wave is in and something told still comes, `fightThrough` carries `coming` (absent
  otherwise, so the first game's observation is unchanged) and the text says "Beat the 3 standing to win the fight
  before the one told comes in."
- **A foe's lines** (fault 2): `Words.actorLead` "name" (the chassis's) leads a foe's act by the name the screen gives
  it, "Starving Wolf 3: you take 8.", and a line naming it is not led again, "Salt-Eel 2 has 2 Rise."; "kind" is the
  first game's. `Words.totals` "to" (the chassis's) says "gains 10 Guard, to 10."; "brackets" is the first game's. The
  first game's words (`content-noir/src/words.ts`) state both, so its lines are its own.
- **The furniture** (fault 3): a game none of whose cases' Scenes act has `scene` among its unused parts (the first
  game's: 21 of 65 act; delve's: 0 of 20), and the text prints no Scene, only "At the end of the enemy turn 1 Starving
  Wolf comes in."; `Words.hesitates` words a lost move ("loses its next move" in place of "intends Hesitate" and "will
  Hesitate"; absent, the first game's); a card raised a tier in a game that words tiers "Mattock is raised to
  bluesilver."; a hit a module takes whole "you take nothing of 4: 0 into Guard, 4 taken by your walls, 0 off your HP."
- **The nit**: a mend's intent words are capped by the HP its one target is short at the state the text reads, as its
  part is: "mends Scaffold Dummy 3" for a dummy 3 short.
- Tests: "HG 4" in the contract's tests, each failing with its change planted away.

### 9. The wiki's hints (T5-wiki-hint)

`CaseFacts.hint` is core's `caseHint` (null for a case whose steps name no symbol), and the case page draws no "Hint
symbol" row for null; a run example's lead check says "is tagged elite" by `Words.eliteLead`, and the first game's "carries
a red pencil ring" as before. `packages/wiki/test/hints.test.ts`, on the fixture (every case null, no row on any page)
and the first game (its hints its cases' own).

## What delve's next stage changes to use these (gameplay's, and graphics' for the client)

I edited nothing under `yard/games/delve`. The lines, for the stage that next takes delve's mechanics and client:

1. **The forecast member** (`mechanics/course/forecast.ts`, `mechanics/course/index.ts`). Split `forecast` into the
   member's body and give it to the course's `endTurn`:
   ```ts
   // forecast.ts: the member's body; core's payloadForecast makes the copy and checks the row with `problem` first.
   export function fires(es: EncSim, payload: string): PayloadFire[] {
     const c = courseOf(es);
     const r = workRules(es.game, c.place);
     const out: PayloadFire[] = [];
     work(c, laidCards(es, rowOf(payload)!, r.t), { ...coursePort(es), fired: (at, uid, tier, times) => void out.push({ at, card: uid as CardUid, tier, times }) }, r);
     return out;
   }
   // index.ts, the course's endTurn: { ..., forecast: fires }
   ```
   and `forecast(game, state, payload)` becomes `payloadForecast(encSim({ game, state, log: createLog(false) }),
   payload)`, its callers reading `card` where they read `uid` (or keep a one-line map). The text game and the client
   then read it through core.
2. **What a course event is about** (`mechanics/course/port.ts` `emitAbout`): pass the About on as the sixth argument,
   `emitMech(es, COURSE, ev, n, () => tellAbout(...), { ...(about.card === undefined ? {} : { card: about.card as
   CardUid }), ...(about.block === undefined ? {} : { block: about.block }), ...(about.foe === undefined ? {} : { foe:
   about.foe as EnemyUid }) })`. Delve's events then carry it, and its client can stamp the shied foe, fly a wall from
   its block and move the seam's ore on each cue.
3. **What the noise told** (`mechanics/noise/index.ts`): `coming: (_es, s) => s.told.length + (s.owed === null ? 0 :
   1)`.
4. **Delve's words** (`content/index.ts` `words`): `hesitates: "loses its next move"`. `actorLead` and `totals` come
   from the chassis's plain words already.
5. **The client** (graphics): `words.block = { word: "Guard", line: <its line> }` in the client's GameWords, then drop
   its own `GuardShield` and pass the plate its block; a hidden intent may be the shell's stamp again (`unread: true`),
   which draws its `unread` glyph; its cue table may read `at.before` for a felled foe's weight in place of its boss
   rule (`beats.tsx` `weightOf`).

## For the integrator

- **Files of the other two units I touched**, each because my item needed it: `packages/shell/gfx/facts.ts` (the
  walker's `inkCut`, one block in `collectFacts` and one field), `harness/checks/screen/clipping.check.ts` (it reads
  `inkCut`), `harness/plants/screen/v2-ink-cut.plant.ts` (new) and its test in `harness/checks/screen/test/
  v2-checks.test.ts`, `packages/shell/gfx/input/ink.spec.ts` (new). The loops' `pnpm gfx:input` runs every spec in
  `gfx/input`; this one draws its own pages and needs no build.
- **Lines in a file not mine**: `packages/players/src/screen.ts` line 38 prints "Flags set: none" for a game that sets
  no flags (the ask's fault 3); the turns record's "B0 E0/0 D0" and "nothing placed", the one-line end screens and the
  story's "No story yet: it starts when the first case closes" are the players' package too. None is fixed here.
- `packages/content-noir/src/words.ts` states `actorLead: "kind"` and `totals: "brackets"`, the first game's lines.
- HG-A deleted `gfx/input/policy.ts`; the bench's header named it, and I took the name out of it.

## Checks

At `57a40168f` (the trunk and `yard-hf` merged at `dca1d341e`; after it only a rename in the narration and these notes) unless said:

| Check | Result |
|---|---|
| `pnpm typecheck` | clean (every package, the template, the bench, the tests) |
| The shell's tests | 39 files, 235 pass |
| The harness's tests (the contract's gate among them) | 25 files, 228 pass |
| The screen checks' tests | 13 files, 142 pass |
| The shell's browser spec `gfx/input/ink.spec.ts` | 3 pass |
| `pnpm gfx --game stub` (2 runs) | green: 31 frames, 47 pictures, 0 failing; 24 of 24 plants shown; no run's ink cut |
| The first game's text digest (x4c `text-shard.ts`, one process; "run expert regular 1063010" left out, as the X4c check did: it stalls in Act 3 for hours at the trunk) | the same 100 lines at the base `a31eba243` and at `11e59fbc7`, the last commit that touched core, protocol, sim or the first game's content |
| The first game's trace (x4c `trace-shard.ts` against its record, which holds 100 of 101; one process, 16 min 39 s) | at `11e59fbc7`: 100 the same, 0 differ; 1063010 not recorded, not played |
| The first game's wiki, built at the base and the head | byte for byte the same, 365 files |
| `pnpm game --game four-dollars --workers 2` | ok in 252.1 s, 38 steps: fast tests 4003 pass (225 files; core, protocol, the contract's, players', wiki's and delve's among them), harness tests 228, screen check tests 142, briefs 68, the wiki check's 360 pages, `yard ledger check` ok. Its first run failed one step, the art check's, on pictures that were LFS pointers in this worktree; with that folder pulled (`git lfs pull --include="art-runs/yard-noir/review/b-quiet/img/**"`) the step passes (47) and the whole loop is green |
| The plants (`hg-b-tools/plants.py`, 49) | 48 caught; the loud walk's is green on the fixture (open 1) |

## Open

1. **The loud walk is green on the fixture.** Its random walks already reach the echo's owed at the leaf, so only the
   second game's count shows the loud walk's worth (20 to 27 of the say's calls with something told).
2. **"HP" beside "health"** on the text screen (the ask's fault 3) is not changed: some 20 sites in protocol and core
   say "HP", and a word for it in one place would leave the others; the first game's word is HP.
3. **"Exhausted: N" counts what stands on the course** (the ask's fault 3): a module's member for the cards that stand
   would say it truly; not built.
4. **A lone foe's number** ("The Great Tor 1"): the number is the enemy's handle in typed commands; dropping it for a
   lone foe needs the parser to read both. Not built.
5. **Rise met in an intent before its note** (the ask's same family): not built.
6. **The players' package's lines** (integrator, above).
7. **Not run:** `pnpm game:soak`; `pnpm gfx --game bench` and the bench's specs (the bench's client changed only its
   cue table's `before` and a comment).
