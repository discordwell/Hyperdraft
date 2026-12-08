# X5, the client shell: the plan

2026-12-08. A study and a plan, with no code changed. The census, its scripts, the prototype and the in-flight branches
are in `yard/notes/x5-shell.notes.md`. Paths are under `yard/` and, where a path starts with `src/`, `test/`, `gfx/`
or `e2e/`, under `yard/packages/client/`.

## What changes

The owner wants to play the second game next (BRIEF 5.18, 5.19). The harness's stage T7 for `delve` draws one fight
in the browser and gates on `pnpm gfx` and six screen checks. Today the browser client draws Four Dollars and nothing
else. `loops/steps.ts needClient` refuses any other game. `harness/checks/screen/facts.ts:54` pins the screen checks to
`four-dollars`, so on delve they read "examined 0".

X5 makes the client a shell that draws any game whose manifest names a client. The game's client is a folder,
`yard/games/<id>/client/`, with one export the shell types (`GameClient`, section 2). The first game moves there
unchanged, its pictures byte-equal. A stub game made from the scaffold's templates proves the shell end to end. The
loops and the screen checks read frames and facts per game.

**Landing order.** X5.0 and X5.1 start now, in files no in-flight run touches. X5.2, the move, waits for the three
in-flight runs to merge and, if it is close, for the story's N2 (the id becomes `noir`). Then X5.3a, X5.4, X5.5 and
X5.6 run as one wave of four builders in disjoint files. X5.7a, the stub's fight, closes what T7 needs. The rest
follows T7.

```
X5.0 ─┐
X5.1 ─┼─> [the three runs merge] ─> [N2, if close] ─> X5.2 ─┬─> X5.3a ─┐
      │                                                     ├─> X5.4  ─┼─> X5.7a ══> T7 can draw delve
      │                                                     ├─> X5.5  ─┤
      │                                                     └─> X5.6  ─┘
      └─────────────────────────────────────────────────────────────────> later: X5.3b, X5.7b, X5.8 to X5.11
```

**The least T7 needs:** X5.1, X5.2, X5.3a, X5.4, X5.5, X5.6 and X5.7a. That is 52 to 77 hours for one builder. With
X5.1 done while the merges land and four builders in the wave, the wall clock is X5.2, then X5.5 (the longest of the
wave), then X5.7a: 26 to 38 hours. These are estimates from the census's line counts and the first game's rates.

## 1. The census

Every file of `packages/client` (sources, tests, gfx, e2e, scripts, audio tools, public, root files), the five loops
that drive it and `harness/checks/screen/**`. A script lists the code lines that name the first game (N), assume its
fight's turn (F) or assume its run layer (R). The reader sorted each file into a pile, written as data in
`classify.mjs` (notes). The appendix of the notes lists every file with its pile, and every mixed file with its lines.

| Area | Shell | Mixed | The first game's |
|---|---|---|---|
| `src` | 43 files, 2,479 lines | 56, 16,249 | 104, 17,771 |
| `test` | 10, 755 | 38, 4,629 | 45, 6,216 |
| `gfx` | 13, 1,141 | 7, 898 | 26, 5,303 |
| `e2e` | 4, 155 | 0 | 9, 1,553 |
| `scripts`, `tools/audio` | 5, 533 | 4, 678 | 2, 437 |
| root files | 4, 134 | 3, 389 | 0 |
| the five loops | 2, 117 | 3, 1,119 | 0 |
| `harness/checks/screen` | 10, 690 | 5, 589 | 0 |
| **All** | **91, 6,004** | **116, 24,551** | **186, 31,280** |

- **Shell** is true for any game today. It is the stage's clock and keyframed channels (`stage/motion.ts`,
  `shared/timeline/clock.ts`), the design box and the window fit (`shared/layout/screens.ts`, `app/viewport.ts`),
  tooltips (`ui/Tip.tsx`), buttons, drawers, the live region, the undo rule, the save format's file, the audio mixer
  and its file index, the synth and loudness tools, the frames runner (`gfx/run.ts`, `frames.ts`, `serve.ts`,
  `sheets.ts`), and four of the six screen checks.
- **The first game's** is its screens (`src/run/**`: title, new run, the office, the city map, districts, the Fence,
  Study, Room 9, the ending), its fight furniture (`src/encounter/**`: the case band, the spend clip, the scry panel,
  the hand, the piles), its stand-in drawings (`src/assets/**`), its skins A and B, its symbols and glyphs, its
  catalog, its cue and bed tables, and the specs that open its states.
- **Mixed** is shell by role with the first game written in. About 2,370 of its code lines name the first game or its
  turn or run layer. The heaviest are `stage/director.ts` (2,135 lines, about 182 such), `app/store.ts` (1,144, about
  156), `hooks/checks.ts` (932, about 150), `stage/app.ts` (630, about 82) and `shared/facts.ts` (820, about 47). The
  kinds of line, with an example of each:
  - it imports the game: `main.tsx:10` `import { noir } from "@yard/content-noir"`; `store.ts:24`;
    `session.ts:29-30` (`noirStory`, `toldOf`); `card/keywords.ts:16`.
  - it routes the first game's screens: `App.tsx:62-85`, the switch over `title | newRun | encounter | board |
    reward | fence | study | room9 | over`.
  - it holds the first game's view state: `store.ts:87-176`, 49 snapshot fields, of which about 27 are the first
    game's (staging a spend, aiming, the hub's place, the case receipt, the intro and act cards, `told`).
  - it names the hero, the lamp and Drunk: `stage/director.ts:516` (`lamp: Who | null = "augie"`), `rig.ts:231`
    (Augie sways when drunk), `actors.ts:161`, `audio/engine.ts:346` (music detuned by Drunk).
  - it reads the first game's observation: `facts.ts:273-274` (`enc.hand`, `screenView.leads`), `facts.ts:619`
    (`[data-energy]`), `harness/checks/screen/words.ts:28` (`engine.view === "encounter"`).
  - it keys storage to the first game: `save.ts:21-22`, `runlog.ts:23-26` (`yard.noir.*`).
  - it pins the game: `harness/checks/screen/facts.ts:54`, `loops/steps.ts:112`, `loops/frames.ts:30` (the city).
  - its type is the first game's: `theme/skin.ts` (the energy burst, the END TURN pennant, the case band's step
    colours, symbol chips), `ui/card/Card.tsx` (the spend band, the cost disc, the habit bar).

## 2. What a game must supply

One module, `yard/games/<id>/client/index.ts`, default-exports a `GameClient`. The build reaches it through the alias
`@yard/game`, which `vite.config.ts` resolves from the manifest's `client` field of the game `YARD_GAME` names (the
loops and `pnpm client:build --game <id>` set it; the default is the manifest's default game). The shell never
imports a game by name. The types below go in `src/shell/game.ts` (X5.0), and are a sketch to architect against, not
final code.

```ts
/** A game's id from its manifest. Never a literal in the shell. */
export type GameId = string & { readonly __brand: "GameId" };

/** What a game hands the shell: the one default export of yard/games/<id>/client/index.ts. */
export type GameClient<E extends Engine = Engine, M = unknown, L = unknown> = {
  readonly id: GameId;
  /** Every stored key is `yard.<ns>.<name>`. The first game keeps "noir", so its saves survive. */
  readonly ns: string;
  readonly title: string;
  readonly engine: E;
  readonly skin: SkinSet;
  readonly art: ArtTable;
  readonly words: GameWords;
  readonly views: Views<M>;
  readonly slice: Slice<E, M, L>;
  readonly cues: CueTables<KindOf<E>>;
  readonly stage: StageTable;
  readonly gestures: Gestures<ActionOf<E>>;
  readonly frames: FrameSource<StateOf<E>>;
  readonly facts: FactsTable<ObsOf<E>>;
  readonly audio: AudioTable<KindOf<E>>;
  readonly hooks: GameHooks;
};
```

**The engine.** The browser's face of the mechanic contract (DESIGN 6.1, built in X4). The session is still the only
holder of the state. Everything else sees `observe` and the presented view. For both games today this is core's own
functions with the game's content, so the first game's adapter is a thin object over `step`, `legalActions`,
`observe`, `playerView`, `foldEvents`, `narrate` and `actionNames`. The type is generic so that no shell file names
`EncounterView`, `BoardView` or `Drunk`.

```ts
export type Engine<S = unknown, O = unknown, A = unknown, K extends string = string, P = unknown> = {
  readonly schema: number;
  contentHash(variant: string | null): string;
  variants(): readonly { readonly name: string; readonly title: string; readonly isDefault: boolean }[];
  newRun(setup: { readonly seed: number; readonly difficulty: "regular" | "hard"; readonly variant: string | null }): S;
  legal(state: S): readonly { readonly key: ActionKey; readonly action: A }[];
  step(state: S, action: A): { readonly state: S; readonly log: readonly LogEntry<K>[] };
  observe(state: S): O;
  /** What a replay starts from and folds each event into. */
  present(state: S): P;
  fold(view: P, log: readonly LogEntry<K>[]): P;
  name(obs: O, key: ActionKey): string;
  narrate(log: readonly LogEntry<K>[], before: O, after: O): readonly string[];
  /** The run's end, and where the recorder closes a chunk (today: a case's end, a new day, the run's end). */
  ended(log: readonly LogEntry<K>[]): "won" | "lost" | null;
  closesChunk(log: readonly LogEntry<K>[]): boolean;
  hash(state: S): string;
  /** A state with what the player cannot see redrawn, for previews (core `publicSample`). */
  sample(state: S, seed: number): S;
};
```

**The views.** The game's screens are its own React components. The shell routes to them, fits them in the design
box, lays the tooltip, peek and live-region layers over them, and turns a press during a replay into a skip. `route`
is the switch that sits in `App.tsx` today. A view reads its model and sends input. It never reads the engine.

```ts
export type ViewProps<M> = { readonly frame: Frame; readonly model: M; readonly send: (i: Input) => void };
export type View<M> = ComponentType<ViewProps<M>>;
export type Route = { readonly view: "title" | "newRun" | "run" | "fight" | "reward" | "rest" | "ending" } | { readonly view: "service"; readonly service: string };
export type Views<M> = {
  readonly title: View<M>;
  readonly newRun: View<M>;
  /** The run layer: the first game's office, city and districts; the second's dig grid and the house. */
  readonly run: View<M>;
  /** The fight's table: the game's own composition of the shell's stage, plates, chips, cards and drag. */
  readonly fight: View<M>;
  readonly reward: View<M>;
  /** Shop and upgrade and their kin: the first game's Fence and Study; the second's forge, Tansy's counter, the raise. */
  readonly services: Readonly<Record<string, View<M>>>;
  readonly rest: View<M> | null;
  /** Story panels laid over any screen: the opening, an act card, a case card, a closing scene. */
  readonly panels: View<M>;
  readonly ending: View<M>;
  readonly drawers: Readonly<Record<string, View<M>>>;
  route(model: M, shell: ShellState): Route;
  keys(e: KeyboardEvent, model: M, send: (i: Input) => void): boolean;
};
```

**The skin.** Shell tokens are what every shell part draws with. A game's own tokens are what only its views read.
The colour-literal lint (`test/shared/theme.test.ts`) extends to every game folder, so a game's colours live in its
skin files alone. Fonts load from the game's module, so the shell carries no face of its own.

```ts
export type ShellTokens = {
  readonly ink: string; readonly paper: string; readonly onPaper: string; readonly ground: string;
  readonly line: string; readonly shadow: string; readonly focus: string;
  readonly hot: Fill; readonly button: Fill & { readonly frame: string }; readonly tip: Fill;
  /** A plate under a figure. A health bar's fill is keyed by the owner's kind (the second game: hero, enemy, villain). */
  readonly plate: Fill & { readonly frame: string; readonly trough: string; readonly back: string; readonly health: Readonly<Record<string, string>> };
  readonly card: Fill & { readonly frame: string; readonly back: Fill };
};
export type Skin<T = unknown> = { readonly id: string; readonly tokens: ShellTokens; readonly game: T; readonly fonts: FontSet; readonly art: string };
export type SkinSet = { readonly skins: readonly Skin[]; pick(fromAddress: string | null, saved: string | null): Skin };
export type FontSet = { readonly faces: Readonly<Record<"display" | "body" | "mono" | "hand", string>>; load(doc: Document): Promise<void> };
/** A card's frame is the shell's; what goes in its slots is the game's. */
export type CardSlots = { readonly cost: ReactNode | null; readonly rarity: ReactNode; readonly band: ReactNode | null; readonly art: ReactNode };
/** Glyphs by name, as SVG bodies: the shell's `Sym` and `Glyph` draw from this table. */
export type GlyphSet = Readonly<Record<string, { readonly svg: string; readonly title: string }>>;
/** The art catalog: every key a picture or a drawing made in code; the resolver is the shell's. */
export type ArtTable = { readonly rows: Readonly<Record<string, ArtRow>>; standIn(key: string): string };
```

**The stage table.** The stage's Pixi app, its rigs and its choreography stay the shell's. What is the first game's
in them becomes a table. The second game fills it differently, and nothing in the shell names a hero.

```ts
export type StageTable = {
  readonly hero: string;
  poses(id: string): readonly string[];
  weight(id: string): "small" | "medium" | "heavy" | "boss";
  /** The light under whoever acts: the first game's lamp pool (a glow), the second's rings of flat ink, or none. */
  readonly pool: "lamp" | "rings" | null;
  readonly weather: "rain" | null;
  /** How a figure takes a hit and how it goes down: a flash toward a colour, a lift out of register, stone. */
  effects(id: string): { readonly hit: HitEffect; readonly defeat: DefeatEffect };
  /** The picture behind the fight: a painted plate by key, or a drawing made in code (the second game's blocks). */
  backdrop(place: string, act: number): { readonly picture: string } | { readonly drawn: (g: Graphics, box: Rect) => void };
  /** Idle modifiers (the first game's drunken sway), the hero's act colour (its tie), things built in a fight. */
  readonly extras: StageExtras;
};
```

**The store's game slice.** The shell's store keeps the press path, the replay, skip, undo, the save, settings, the
drawer, the status line and the announcements. Everything else in today's snapshot is the game's. A model comes from
the newest observation and the presented view, never from the state, so a view is always a function of what a player
may see. Local state is what a view does before an action: a card selected, a spend staged, a slot dragged to, the
dig cursor.

```ts
export type ShellState = {
  readonly busy: boolean; readonly replayKind: "own" | "other" | null; readonly inert: boolean;
  readonly drawer: string | null; readonly status: string | null; readonly announce: readonly string[];
  readonly undoDepth: number; readonly settings: Settings; readonly save: SaveLoad; readonly revision: number;
};
export type Slice<E extends Engine, M, L> = {
  init(): L;
  /** Pure. */
  model(obs: ObsOf<E> | null, shown: PresentedOf<E> | null, local: L, shell: ShellState): M;
  local(local: L, msg: unknown, obs: ObsOf<E> | null): L;
  /** After an accepted step, and as each cue lands: the first game opens its case card, walks home, cuts a screen. */
  onStep?(step: Committed<E>, local: L): L;
  onCue?(cue: Delivered<KindOf<E>>, local: L): L;
  /** The part of local state a reload keeps (the first game: its journal and case receipt). */
  readonly kept?: { write(local: L): unknown; read(raw: unknown): L | null };
};
```

**The input a view may send.** One path steps the engine. The gesture table is DESIGN 7.5's, filled by X4: the input
tests and the lockstep driver of `pnpm full` read it, so a game's browser tests are generated.

```ts
export type Input =
  | { readonly kind: "act"; readonly key: ActionKey }
  | { readonly kind: "local"; readonly msg: unknown }
  | { readonly kind: "drawer"; readonly open: string | null }
  | { readonly kind: "skip" } | { readonly kind: "undo" } | { readonly kind: "cancel" }
  | { readonly kind: "settings"; readonly patch: Partial<Settings> };
export type Gesture = { readonly kind: "click"; readonly control: string } | { readonly kind: "drag"; readonly from: string; readonly to: string } | { readonly kind: "key"; readonly key: string };
export type Gestures<A> = Readonly<Record<TypeOf<A>, Gesture>>;
```

**The frames the graphics loop photographs.** A frame stays `{ id, tags, save }`, and the shell loads it with
`__yard.loadSave` and `__yard.place`. A game gives frames two ways. Scripted frames are states built from its
examples, which need the engine and no player. Recorded frames come from `pnpm game:frames`, which needs a player
that can play the game and the contract's `frameTags`. The slice can be drawn from scripted frames before any pilot
plays the second game.

```ts
export type FrameSource<S> = {
  scripted(): readonly { readonly id: string; readonly tags: readonly string[]; readonly save: S }[];
  /** The tag values the recorder must cover. */
  readonly vocabulary: readonly string[];
  /** Moves the page to a frame's moment past its save: a drawer open, the run layer's cursor. */
  place(tags: readonly string[], send: (i: Input) => void): void;
};
```

**The facts the screen checks read.** The facts walker stays one self-contained function that reads the DOM. It
stops reading the first game's observation. The page says its kind on `body[data-page-kind]`. Cards say their zone
on `[data-card-uid][data-card-zone]`. A number says its field on `[data-value-of]`, and screen truth compares it to
`__yard.truth()`.

```ts
export type PageKind = "title" | "newRun" | "run" | "fight" | "reward" | "service" | "rest" | "panel" | "ending";
export type FactsTable<O> = {
  pageKind(route: Route): PageKind;
  /** Words at rest by kind of page. The fight's is the owner's 30 (targets.ts); the rest are the game's. */
  readonly budgets: Readonly<Record<PageKind, number>>;
  /** Every number the screen shows, by field, as the engine says it. */
  truth(obs: O): Readonly<Record<string, number>>;
  /** The zones a pending choice must leave uncovered: the first game's hand; the second's bench and hand. */
  readonly reach: readonly string[];
};
```

**Cues, audio and hooks.** Each cue table stays typed over the game's event kinds, so a new kind still fails to
compile until every table has its entry. The shell gives the entries for the chassis's kinds (a hit, block, a status,
a card moved, an enemy's arrival and defeat), and the game adds its own. `AudioTable` names the beds by kind of page
and any modulation (the first game's Drunk pitch). `GameHooks` adds what `window.__yard` offers past the shell's
(`driveTo`, the galleries, the symbol sheet).

### Where the seam exists today, and where it is cut

| Part | Already a seam | Cut |
|---|---|---|
| Engine | `session.ts` is the only file that holds a `GameState`; nothing else reads it | `session.ts` imports core's functions and `noirStory` directly; it takes `game.engine` and the game's narration |
| Views | `App.tsx` picks a screen from `snap.screen` | the switch names nine first-game screens; it becomes `views[route.view]` |
| Slice | every press goes through `store.press(key)`; the snapshot is one object | the snapshot's first-game fields (`store.ts:87-176`) move to the first game's slice |
| Input | `ActionButton` is enabled exactly when its key is legal | no local-message path and no gesture table yet (X4 fills the table) |
| Skin | one binding (`theme/skin.ts`), CSS custom properties, a lint against colour literals | the `Skin` type is the first game's; it splits into shell tokens and game tokens |
| Card frame | one face for every screen (`ui/card/Card.tsx`) | the spend band, cost disc, symbols and habit bar become slots |
| Glyphs | `Sym` and `Glyph` draw from one table | the table is the first game's symbols; it comes from the game |
| Stage | the director has no Pixi; rigs are pure; the driver keeps time | the hero, the lamp, Drunk's sway, the tie and the rain become the stage table |
| Art | the catalog is generated from content; the resolver falls back to stand-ins | `sync-art.ts` writes one game's catalog; it takes `--game` |
| Frames | `{ id, tags, save }`, loaded by hooks | one frames file for every game; it becomes one a game |
| Facts | the walker is self-contained and reads the DOM | it reads the first game's observation and its `data-energy` and `data-hand-uid` |
| Storage | the save carries a schema, a content hash and a variant | the keys are `yard.noir.*` constants; they come from `game.ns` |
| Cues | every cue table is typed over core's event kinds | one table an area, each the first game's; they move to the game, with shell defaults |

## 3. The second game against it

What the story and the style packet fix today, and who supplies each part. T3 decides the fight within hours, so the
fight's table is the game's view throughout. Nothing here waits on T3's pick.

| The second game needs | The shell gives | The game supplies | Waits on |
|---|---|---|---|
| A run layer: the act's layer in cross-section, a dig grid of blocks beside the well, the tunnel dug, lit cells showing what they hold, depth marks, noise as rose rings | the design box, resizing, keys and focus, tooltips, the peek, drawers, the run bar's slots | `views.run`, drawn in code (SVG or a canvas); the model's cells from the observation | the run layer behind an interface in the engine (engine-costs §6) |
| The house hanging in the well, growing one thing an act, its four services (bunk, forge, counter, raise) | drawers, the peek ("the result before taking", L118), card frames, the tooltip layer | `views.services`, `views.rest`, the house drawn in code | the engine's services (T3, A4) |
| A fight whose table is its own: a bench of slots that fire left to right, or whatever T3 picks | the stage with figures, rigs, idle breath, lean, lunge and flash; plates with health bars; intent and status chips; card frames; drag; the effects overlay; tooltips; label mode | `views.fight`, composed from those parts; its slots and their gesture | X4 (its module behind the contract); T3's pick |
| Intents as square stamps, a dashed `?` stamp unread past the light, statuses as glyph and numeral under the owner's bar | the intent row and status chips, which draw a game's glyphs at a game's shape | `GlyphSet` and the stamp's frame | |
| Health bars by owner: sea-glass for Wren, madder for an enemy, violet for Stowe | `plate.health` keyed by owner kind | the three inks | |
| Card frames with rarity cut into the frame (hollow, half and full seal), no cost seal, a glyph on slate for a card with no picture | the frame with slots, the rarity mark's slot on every card view | `CardSlots` | |
| Block terrain drawn in code: a ground of blocks with a room dug out, the back wall a step darker, a light as two rings of flat ink | the stage draws a game's backdrop drawing behind the figures, scaled with the screen (4:3 shows more ground) | `stage.backdrop` as a drawing | |
| No flame: no lamp pool, no glow, no warm window | the light under whoever acts becomes a table entry | `stage.pool = "rings"`, `weather = null` | |
| The print finish: flat inks, an indigo keyline round every figure, a hit flash toward pale sky, defeat as two tinted copies slipping out of register (people) or stone again (risen stones) | effects by name on the stage's channels (flash toward a colour, an outline, a split, a tint) | `stage.effects`; the keyline in the skin | |
| A figure past the light, printed in the ground's dark ink with a pale rim | a tint and rim effect | which figures, from the model | T3 (what the light reads) |
| Words at rest in a fight of 12 or 13 | the word counter and the budget check | `facts.budgets` | |
| Its own fonts, if the print takes faces of its own | `FontSet` loaded before the first layout | the faces | T6's packet names none yet |
| The bell as a sound, not a drawing | the audio engine, beds by kind of page | `AudioTable` | M2's audio picker |

## 4. The plan

Each step ends green: `pnpm game`, `pnpm gfx` and `pnpm gfx:input` on the first game, unchanged. The picture proof
is `pnpm gfx:pictures take <base> --build` on the step's base, `take <step> --build` on the step, then `diff`. It
must be clean, or each changed picture is listed with why. It is software-rendered, about 1 s a frame, 366 frames
today. The motion proof is the stage's tests and `gfx/input/motion.spec.ts`, because a frozen frame cannot show
motion. Each step names its files, its risk, how it is proven and its hours for one builder.

### X5.0 The interface and the import lint (now)

- [ ] Depends on: nothing.
- [ ] Files: new `src/shell/game.ts` (types only); new `test/shell/imports.test.ts`.
- [ ] Change: the types of section 2. A lint that lists every import of `@yard/content-noir`, of a first-game folder or
  (after X5.2) of `@yard/game`'s first-game names, from any shell or mixed file. Today's imports are its allowlist,
  and it prints their count. A new one fails. Each later step shrinks the list, and X5.11 makes it empty.
- [ ] Result: the count is the progress meter of X5. Today it is 134 imports in 38 shell and mixed files under
  `src` (measured by a script over the census's piles, in the notes).
- [ ] Verified: the test passes on the trunk; a planted import from `src/stage/` fails it.
- Risk: low. Size: 2 to 3 h.

### X5.1 Frames, facts and the screen checks per game (now)

- [ ] Depends on: nothing. Tell N2's author that `harness/checks/screen/facts.ts:54` goes away here.
- [ ] Files: `loops/{frames,gfx,gfx-input,facts,resize,picture-diff,steps}.ts`, `loops/README.md`,
  `gfx/{frames,run,client-frames}.ts` (paths only), `harness/checks/screen/{facts,resize-sweep.check}.ts`,
  `harness/plants/screen/{base,make-base}.ts`, `harness/readers/stage.ts`, their tests.
- [ ] Change: one folder a game, `loops/.cache/<id>/`, holds its frames, facts and resize record;
  `gfx/out/<id>/` holds its client frames. `FACTS_SUBDIR` becomes `factsDir(gameId)`. `CLIENT_GAME` is deleted. A
  check reads `ctx.gameId`'s facts, and is blind with "no frame facts for <id>: run pnpm gfx --game <id>" when the
  game has none. The first game moves to the same layout, with no special path. `needClient` is unchanged in this
  step.
- [ ] Result: `yard check --stage T7 --game four-dollars` examines the same pages as before. On delve the checks are
  blind for the right reason.
- [ ] Verified: the screen checks' tests and plants pass; the examined counts before and after are equal (recorded
  in the unit's notes); `pnpm gfx` green.
- Risk: medium. The plants' base and the readers' cache find the facts by this path. Size: 5 to 7 h.

### X5.2 The move: the first game's client into its folder, loaded through the manifest

- [ ] Depends on: X5.0; the story rewrite, the tuning and the site merged into the trunk; N2 if it is within a day.
- [ ] Files: every file of the first game's pile (`git mv`, by the census list) to
  `yard/games/<id>/client/{src,test,gfx,e2e}/`, keeping each file's path below `packages/client/`; new
  `games/<id>/client/{index.ts,tsconfig.json}`; `games/<id>/game.json` (`client`); `vite.config.ts`; `src/main.tsx`;
  `src/shared/app/App.tsx`; the import lines of every mixed file; `gfx/playwright.config.ts`, `playwright.config.ts`;
  `vitest.config.ts`'s client project; `package.json`'s typecheck line (the integrator's); the wiki's four imports of
  client files (paths only).
- [ ] Change: a script moves the files and rewrites their relative imports, with a dry run. It is idempotent: run on
  a moved tree, it changes nothing. The game's `index.ts` exports the `GameClient` object. At this step its members
  are today's components and tables under their own names. `App.tsx` routes through `game.views` and `game.route`.
  `main.tsx` imports `@yard/game` and nothing of the first game. The game's index imports its fonts. Vite resolves
  `@yard/game` from the manifest of the game `YARD_GAME` names (default `DEFAULT_GAME`), with `resolve.dedupe` for
  `react`, `react-dom` and `pixi.js` and `server.fs.allow` for `yard/games`. The game folder's `tsconfig.json` uses
  bundler resolution with `paths` into the client's `node_modules`, as the prototype in the notes passed.
- [ ] Result: the first game builds, plays and draws exactly as before, from its own folder.
- [ ] Verified: the picture diff clean; `pnpm game`, `pnpm gfx`, `pnpm gfx:input` green; the client's vitest count
  equal before and after; `git log --follow` follows a moved file (the move commit edits import lines only, so each
  file stays over 90% similar); vitest runs a test inside the game's folder (the prototype did not try it; first
  thing in this step).
- Perf: the built bundle's size for the first game within 1% of the base (it should be equal; one game a build).
- Risk: high. It is the widest change, and the reason it waits for the merges. Size: 8 to 12 h.

### X5.3a The engine adapter, the session and storage per game

- [ ] Depends on: X5.2.
- [ ] Files: `src/shared/session/{session,save,save-format,runlog,profile}.ts`, `src/shared/preview/preview.ts`,
  `src/shared/timeline/{timeline,durations}.ts`, the session's wiring in `src/shared/app/store.ts`, `scripts/save-format.ts`;
  in the game's folder: `engine.ts`, its story hooks, `durations.ts` (its own kinds); the tests of those.
- [ ] Change: `Session<E>` over `game.engine`. The first game's `Told` and `noirStory` calls move behind its engine's
  narration. Every storage key is `yard.<game.ns>.*`; the first game's `ns` is "noir", so its keys do not change. The
  save envelope gains `game: ns`, and a save of another game reads as stale. The replay's timings come from the shell's
  table for the chassis's kinds and the game's for its own.
- [ ] Result: no shell file in session, preview or timeline imports `@yard/content-noir`. The lint's count drops.
- [ ] Verified: the save, runlog, replay and undo tests and soaks; the picture diff clean; a save written by the base
  build loads in the new one (the story run brings `test/run/old-build-save.test.ts`; extend it to this step's base).
- Risk: medium. Size: 5 to 8 h.

### X5.4 The skin, fonts, card frame, glyphs and art table

- [ ] Depends on: X5.2.
- [ ] Files: `src/shared/theme/{skin,css}.ts`, `src/shared/ui/{Sym,Glyph,Face,CardFace,Peek,RunBar,flags}.tsx`,
  `src/shared/ui/card/{Card,rarity,keywords}.ts(x)`, `src/shared/assets/{resolve,catalog}.ts`,
  `scripts/{sync-art,wiki-art}.ts`, `test/shared/theme.test.ts`; in the game's folder: its skins, symbols, glyphs,
  poses, inks and catalog.
- [ ] Change: the `Skin` type splits into `ShellTokens` and the game's tokens. `Sym` and `Glyph` draw from the game's
  `GlyphSet`. The card frame takes `CardSlots`, and a `null` cost draws no seal. `sync-art.ts --game` writes the game's
  catalog into its folder. The colour lint covers every game folder.
- [ ] Result: a game can bring its own look, and the shell draws none of the first game's.
- [ ] Verified: the picture diff clean in skins A and B; `pnpm client:art --game four-dollars` writes
  `catalog.gen.ts` byte-equal; the theme lint passes and fails on a planted literal in a game folder.
- Risk: medium. Size: 8 to 12 h.

### X5.5 The stage and the fight's shell parts

- [ ] Depends on: X5.2.
- [ ] Files: `src/stage/{app,actors,rig,effects,plate,director,cues,StageCanvas,fallback,rain}.ts(x)`,
  `src/stage/harness/*`; the fight's shell parts move from the first game's folder back to the shell, cut of its
  words: `EnemyPlate`, `PlayerPlate`, `PlateParts` (one plate with a health bar, Block and statuses), `IntentChips`,
  `Pattern`, `fx/`, `drag.ts`, `LabelLayer`, `Inspect`; in the game's folder: its stage table (`scene.ts`, `look.ts`,
  `look-layer.ts` and `tie.ts` stay the first game's), its tests.
- [ ] Change: the director reads `game.stage`: the hero's id, the poses, the weight classes, the light under whoever
  acts (the lamp's glow for the first game), the weather, the effects of a hit and a defeat, the idle modifiers
  (Drunk's sway), the backdrop as a picture key or a drawing made in code.
- [ ] Result: the stage draws a fight with no "augie" in the shell.
- [ ] Verified: the picture diff clean; the stage's tests (`motion`, `director`, `stage`, `staging`, `reach`,
  `crossing`, `dash`, `returns`) pass with only their imports changed; `gfx/input/motion.spec.ts` and `stage-v2.spec.ts`
  green.
- Perf: `gfx/idle.ts` on an open fight, cores used within the base's reading plus its noise.
- Risk: high. The director is 2,135 lines with about 182 lines that name the first game. Size: 12 to 18 h.

### X5.6 Hooks, facts and the live checks

- [ ] Depends on: X5.2.
- [ ] Files: `src/shared/hooks/{test-hooks,checks,words,cue-rows,rarity-sheet}.ts(x)`, `src/shared/facts.ts`,
  `loops/facts.ts`, `harness/checks/screen/{words,pending-choice.check}.ts`, their tests and plants; in the game's
  folder: its hooks (`driveTo`, galleries, the symbol sheet, scenarios, reference states, fixtures) and its facts
  table.
- [ ] Change: `window.__yard` is the shell's hooks plus `game.hooks`. The walker reads `data-page-kind`,
  `data-card-zone` and `data-value-of`, and `__yard.truth()` for screen truth. The checks read the page kind
  "fight", not `engine.view === "encounter"`. `FACTS_VERSION` goes to 2, so the caches are read again.
- [ ] Result: the facts of any game's page are read the same way.
- [ ] Verified: `node loops/facts.ts` shows no mismatch against the live checks and shows both plants; each screen
  check's verdict on the first game has the same faults and the same examined count as before (recorded); `pnpm gfx`
  green.
- Risk: medium. The facts step holds itself to the live page, so both sides change in one commit. Size: 8 to 12 h.

### X5.7a The stub game's fight, and the loops drawing any game with a client

- [ ] Depends on: X5.1, X5.3a, X5.4, X5.5, X5.6.
- [ ] Files: new `harness/scaffold/client/**` (the template); new `games/stub/game.json` (its pack is
  `harness/scaffold/content/index.ts` and its client `harness/scaffold/client/index.ts`); `harness/scaffold/scaffold.ts`
  (`yard new` copies the client template); `loops/steps.ts` (`needClient`: the manifest's client exports a
  `GameClient`); `loops/frames.ts` (scripted frames for a game with no recorder vocabulary); `gfx/resize.ts` (the
  screens to sweep come from the game's routes).
- [ ] Change: the stub draws the scaffold's pack in a fight composed of the shell's parts, with drawn stand-ins for
  every picture, its own neutral skin and its own glyphs. Its frames are scripted. `pnpm gfx --game stub` and
  `pnpm gfx:input --game stub` run.
- [ ] Result: the shell is shown not to be the first game's shape by a second game drawn through it.
- [ ] Verified: `pnpm gfx --game stub` green; T7's six screen checks on `stub` examine at least 5 pages each and pass
  or list their faults; the scaffold's test makes a client folder that typechecks; the first game's picture diff clean.
- Risk: medium. Size: 6 to 8 h.

At this point T7 can start on delve. Its first unit copies the client template into `games/delve/client/` and names
it in `game.json`, in the graphics lane, which owns that file. X5 writes nothing in delve's folder while delve's run
holds it.

### Later steps

| Step | What | Files | Proven by | Size |
|---|---|---|---|---|
| X5.3b | The store's game slice: the snapshot's first-game fields, its cuts on cues, its keys, into the first game's `Slice`; `ShellState` alone in the shell | `src/shared/app/store.ts`, the game's `slice.ts` | the store and replay-screens tests; the picture diff; `gfx:input` | 8 to 10 h |
| X5.7b | The stub's title, new run, a run layer (the board's leads as cells in a grid) and a reward | `harness/scaffold/client/**` | `pnpm gfx --game stub` on every route; the words budgets | 4 to 6 h |
| X5.8 | The wiki's game data: `wiki/src/game.ts` and `src/examples/**` to `games/<id>/wiki/`; the manifest's `wiki` names it; `bin/which-game.ts` reads any game; output `packages/wiki/dist/<id>/` | `packages/wiki/**`, `games/<id>/wiki/**` | the wiki builds for the first game and for the anchor; its tests | 4 to 6 h |
| X5.9 | Audio per game: beds by page kind, the Drunk pitch as the first game's modulation, the cue table and patches from the game's folder | `src/audio/{engine,install}.ts`, `tools/audio/{music,patches}.ts`, the game's audio | the audio report; `gfx/input/audio.spec.ts` | 3 to 5 h |
| X5.10 | The site builds each game: `pnpm client:build --game <id>` into `dist/<id>/`, with its own `save-format.json` and wiki; `scripts/roguelike/build-yard.sh` loops over the games with a client (the site's server already mounts every built folder at `/roguelike/<id>/`) | `vite.config.ts`, `package.json` scripts (the integrator's), the site's script | a local build serves both games under `/roguelike/<id>/`, each continuing only its own saves | 2 to 3 h |
| X5.11 | The lint's allowlist empty; the move script deleted; the client's README rewritten for the shell | `test/shell/imports.test.ts`, `README.md` | the lint at zero | 2 to 3 h |
| (X4) | The gesture table filled, and the input tests generated from it | X4's paths | X4's check | X4's |

## 5. Choices for the maintainer

**One shell package with game folders, or a package a game.** Recommended: one shell package, `packages/client`, and
each game's client in `yard/games/<id>/client/`, which is not a workspace package. The game folder is where a game's
art, audio, bible and content already live, so a lane, `yard new` and N2's rename each touch one folder. A package a
game adds workspace and lockfile edits (BUILD.md's rule 2 keeps those for the integrator) and one Vite config a game.
The cost of the outside folder is resolution, because pnpm here hoists nothing to `yard/node_modules`. The prototype
in the notes settled it for tsc (bundler resolution, `paths` into the client's `node_modules`, `@types` first) and for
Vite (`resolve.dedupe` and the alias). Vitest is unproven and is X5.2's first check. If it fails, the fallback is
`packages/client/src/games/<id>/`, at the price of a second place a rename must reach.

**Cut the first game's store in place, or write a new store beside it.** Recommended: in place, as X5.3a now and
X5.3b after T7. A new store for new games would leave two press paths, and the next fix to one (the 300 ms hold after
a commit, a skip rule) would miss the other. The picture diff makes the cut provable. If the wave runs late and T7 is
waiting, X5.3b is the step to defer, as the plan already does.

**Saves and the schema on one site.** localStorage belongs to the origin, not the path, so `/roguelike/noir/` and
`/roguelike/delve/` share one store. Recommended:
- every key is `yard.<ns>.<name>`. The first game's `ns` stays "noir", so no save is lost and no migration is needed.
- the envelope gains `game: ns`, and a save of another game is refused as stale.
- the schema stays core's one `SCHEMA`, and the content hash stays per game. Each game's `save-format.json` sits at
  its own path, so the shelf offers to continue only a run that game will load.
- settings stay per game. Skins A and B are the first game's, and a game may add switches of its own.
- the anonymous player id becomes one key for the site, `yard.player`, read once from `yard.noir.player` where that
  exists. Stat capture can then tell one browser's runs across games. The only runs recorded so far are the owner's.

**How the wiki and the recorder name the game.** Recommended: the wiki takes `--game`, reads the data module the
manifest's `wiki` names, writes `packages/wiki/dist/<id>/`, and takes its page titles from the manifest's `title`. The
recorder's header keeps `game` as the content's name, because `protocol/src/runlog/replay.ts:85` refuses a record of
another content. The endpoint the site run is adding files each record by the path it came in on
(`/roguelike/<id>/runlog`, since `VITE_YARD_RUNLOG` defaults to `runlog` beside the page), and `yard owner-runs` reads
a game's folder with `--game`. That needs no change to the record's format. Note that delve's
content is still named "scaffold" until T4 and A3 replace its pack.

**The first game's id becoming `noir`.** Recommended: run N2 before X5.2 if it is within a day, so the client folder
is created once, at `games/noir/client/`. Either way:
- X5 writes no literal id. It reads `DEFAULT_GAME` and the manifests.
- X5.1 deletes `CLIENT_GAME`, so N2's list drops `harness/checks/screen/facts.ts:54`.
- If X5.2 lands first, N2's script also rewrites the manifest's `client` path, and the per-game caches under
  `loops/.cache/four-dollars/` are rebuilt on the next `pnpm gfx` (minutes).
- The storage namespace "noir" and the site's path `/roguelike/noir/` (the story's S3) agree, so no key and no URL
  moves twice.

**Where the stub lives.** Recommended: a fixture game, `games/stub`, whose pack and client are the scaffold's
templates. It stays current with what `yard new` makes, and it proves the shell the way the rehearsal proves the
engine. The other way is to prove on delve directly. That writes into a folder a live run's lanes own.

**Where the slice's frames come from.** Recommended: scripted frames from the game's examples for T7, because they need
no pilot. Recorded frames come when a player can play delve (X4's contract, Q4a), with the contract's `frameTags` as
the recorder's vocabulary in place of the first game's cases, beats and city.

## 6. Risks

| Risk | Where | What holds it |
|---|---|---|
| The move collides with the three runs' edits | X5.2 touches `main.tsx`, `store.ts`, `session.ts`, `test-hooks.ts`, `Settings.tsx`, `NewRun.tsx` and most of `src/run/**` | X5.2 waits for the merges; X5.0 and X5.1 touch none of their files |
| A rename lost in history or a merge | X5.2 | the move commit edits import lines only, so rename detection holds; content changes come in the next commits |
| The picture diff is unsteady | every step | software rendering; a frame either take drew two ways is listed and not judged (`picture-diff.ts`) |
| Motion changes that a frozen picture cannot see | X5.5 | the stage's motion tests and `motion.spec.ts`, run before and after |
| Facts and live checks drift apart | X5.6 | `loops/facts.ts` holds each fact verdict equal to the live page's on every frame |
| The screen plants and the readers' cache lose their facts | X5.1 | they take `factsDir(gameId)`; their tests run in the step |
| A shell part keeps a first-game word that only shows on the second game | X5.4 to X5.7a | the import lint; the stub drawn through every part; the word counter on the stub's frames |
| T7 arrives before the wave lands | the wave | the wave's four steps are disjoint and run in parallel; X5.3b and X5.7b are deferred |
| X4 needs X5, and T7 needs X4's module in the browser | the order of units | X5 to X5.7a lands first; X4 then fills `Engine` and `Gestures` for delve |

## 7. Not proven by this study

- Vitest resolving a test inside a game folder outside `packages/` (X5.2 checks it first).
- The hour estimates. They come from the line counts and the first game's rate, and none was run.
- Whether the stage's row of spots fits T3's pick. A grid of figures needs a new stage (engine-costs §6), and that
  would be T7's work, not X5's.
- How the second game's run layer reaches the browser. It needs an engine interface that does not exist yet.
