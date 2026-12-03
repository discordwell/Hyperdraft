# Brief: design the UI of the noir game

You are designing the whole user interface of a browser game, from its data.
Write the design to one file:
`docs/yard/noir/ui/design-codex.md` (paths in this brief are relative to the
repository root, which is your working directory).

The owner asked that more of the UI design come from Codex. Another designer
is producing a separate design for the same game at the same time. Yours must
be independent of it, so do not read it (see "Rules of this run").

## 1. The project

HYPERDRAFT YARD is a harness for building roguelike deckbuilders. Its first
game is a film noir detective game set in Harrow, 1931: ex-cop Augie Sloane
takes four dollars from a laundress to find her missing daughter, and the trail
runs from street crime (Act 1) through Prohibition gangs (Act 2) to an occult
society at the top of the city (Act 3).

The owner wants a game that works and is fun on the first try. The owner will
not have time to playtest it. The owner has two standing complaints about
earlier work:

1. Cards were samey.
2. Mechanics did not do what their text promised.

Both complaints apply to the UI as much as to the content.

What exists today: a deterministic TypeScript core, the full card and relic
set, all of Act 1, search bots that play it, and a generated wiki. The
typecheck is clean and about 2,150 tests pass. There is no browser client yet.

## 2. The game in one paragraph

You have 3 energy and draw 5 cards into a row. You play cards for their
effects. At the end of the turn you may spend up to 2 of the cards left in
your hand for their symbols (boot, lens, lips, key, book), which fill the
case: a row of steps filled left to right, such as "2 of lens or book",
"Defeat all enemies" or "Survive 2 enemy turns". A card is played or spent,
never both, except cards marked Both. The encounter ends the moment the last
step fills. Enemies and the room itself (the Scene) show intents for the
coming enemy turn. Drinks give energy but add Drunk, and Drunk above 2 lowers
the spend limit. Between encounters, each day you follow one lead from a board
of leads that go cold, or take an off-duty action (Rest, Study, the Fence).
Health carries over, and death restarts the run. The full rules are numbered
in `docs/yard/noir/bible/01-mechanics.md`; cite them by number.

## 3. What to read

Read these first:

- `yard/README.md`, then the parts of `yard/DESIGN.md` you need.
- `yard/packages/core/src/observe.ts`: the `Observation` a player sees (run,
  screen, legal actions) and every nested type.
- `yard/packages/core/src/view.ts`: the `View`, the presented state a client
  keeps and advances event by event.
- `yard/packages/core/src/events.ts`: `GameEvent` (39 kinds) and `EventBlock`
  (16 block kinds), the nested log that `step` returns.
- `yard/packages/core/src/actions.ts`: every `Action` a player can take.
- `docs/yard/noir/bible/01-mechanics.md` (rules, numbers, forks),
  `02-story.md` (world, cast, names, Room 9, art list),
  `03-build-and-evals.md` (section 5 is the client's brief),
  `04-cards-and-relics.md` (the cards and relics).
- `docs/yard/BRIEF.md`: the owner's asks. Items marked **(owner)** are the
  owner's own design details. Where your design encodes one, say so and cite
  it.
- `docs/yard/research/tech-core.md`, `art-pipeline.md`, `art-lessons-local.md`
  and `audio.md`: the research behind the client.
- `docs/design/brand.md`: governs every word a player reads.
- `docs/yard/noir/style/packet-A.md` and `docs/yard/noir/style/PROBE.md`: the
  provisional art style.

### Play the game before you design it

From `yard/`, `pnpm play` starts the text game: a whole run on Regular, seed 1.
It reads one command per line from stdin, so piped input works:
`printf '1\n5\n' | pnpm -s play`. Options: `--seed N`, `--hard`,
`--example wine-cellar` (the bible's worked example), and `--json`, which
prints one JSON line per state with `happened` (narration lines), the
`observation` and the numbered `actions`. Play at least one whole encounter,
a reward and a board day, so your design reflects real states and real text
lengths.

The narration is not the event log. To see the raw nested events `step`
returns, write a throwaway script under `docs/yard/noir/ui/codex/scratch/`
and run it with `node`. This one works:

```ts
const Y = `${process.cwd()}/yard/packages`; // run from the repository root
const { noir } = await import(`${Y}/content-noir/src/index.ts`);
const { newRun, seed, step, legalActions, observe } = await import(`${Y}/core/src/index.ts`);
let state = newRun(noir, { seed: seed(1), difficulty: "regular" });
const end = legalActions(noir, state).find((l: any) => l.action.t === "endTurn" && l.action.spend.length === 2)!;
const r = step(noir, state, end.action);
console.log(JSON.stringify(r.ok ? r.events : r, null, 1));
```

## 4. The client you are designing for

These are settled. Design within them.

- **Stack.** React for cards, the hand, the case track, leads and menus, where
  text and hover matter. Pixi 8 on WebGL for the stage: backgrounds,
  characters and effects (bible part 3, section 5).
- **Runs entirely in the browser as a static site.** The core's `step`,
  `legalActions` and `observe` run client-side. There is no server.
- **Animation is a replay of the event log.** `step` returns the new state and
  a nested log of what happened, with the values at the time. The client keeps
  a presented `View` and advances it one event at a time, depth first. A test
  already proves that folding the events over the old view gives the new view
  (`foldEvents` in `view.ts`), so a skipped animation can jump straight to the
  folded result.
- **`step` is pure and cheap** (about 10 microseconds), so the client can run
  it on a copy of the state to preview an action's outcome without committing
  it.
- **Rules text comes from the core.** Card text, intent text, step text, lead
  text and relic text are rendered by the engine from the same data that runs
  the effect, so text cannot disagree with behaviour. The UI shows these
  strings; it does not write its own rules text.
- **Desktop first, landscape, usable on a tablet.** A tablet has no hover.
- **Characters** are a few generated poses each, moved by code: breathing,
  pull-back, pose swap with a lunge, hit pause, shake, knockback. Poses swap
  hard; packet A forbids crossfades between poses.
- **Audio:** sound effects synthesized offline from seeded parameters; CC0
  music from the shortlist in `docs/yard/research/audio.md`, loudness
  normalized.

### Art direction is not chosen yet

The owner is choosing among four style packets
(`docs/yard/noir/style/packet-A.md` to `packet-D.md`, with sample sprites and
mock screens under `art-runs/yard-noir/style/{A,B,C,D}/`). The maintainer
recommends A, "ink and one lamp". Design to A as a provisional skin, with
every colour, typeface and texture behind tokens, so that another pick is a
re-skin and not a rewrite.

- Generate no images.
- Use A's sample sprites (`art-runs/yard-noir/style/A/sprites/`, and the
  palette-locked copies and two backgrounds in `.../A/locked/`) as stand-ins
  where they fit, and code-drawn silhouettes elsewhere. All of it goes through
  one asset catalog, keyed so that real art drops in by filename.
- Frames, icons, the case track, effects and all text are drawn in code.
- The mock screens in `art-runs/yard-noir/style/A/mock/` are mood pictures an
  image model made for the style packet before any UI existed. Their numbers,
  card text and layout are invented. Use them for the look, not as a layout.
- You may view any image in those folders.

### Words

`docs/design/brand.md` governs every word a player reads. HYPERDRAFT is
always written in capitals. The audience treats unfamiliar rules as a puzzle,
not friction: "they don't want a tutorial; they want a calm room and an
interesting box." The game's own voice is in `02-story.md`.

## 5. What to deliver

One Markdown file, `docs/yard/noir/ui/design-codex.md`, with these sections in
this order. Each section must be concrete: sizes in pixels, durations in
milliseconds, levels in dB, field names and event kinds spelled exactly as in
the source, rule numbers where a rule drives a choice. The bar is that an
engineer could build the client from this file without asking you a question.

1. **The choices.** One page: the ten decisions that most shape the UI, each
   with its reason.
2. **Screen inventory.** Every screen and overlay the player can reach,
   including the ones the core has no screen for (title, run start and
   difficulty, Room 9 between runs, act and day transitions, the Rest result,
   deck and relic views, the window and piles, settings, the wiki link). For
   each: its purpose, how the player enters and leaves it, the legal actions
   it offers, and its regions. Then two tables:
   - **Every field placed.** One row for every field of `Observation` and of
     every type nested in it (`RunView`, each `ScreenView` variant,
     `CardFaceView`, `CardView`, `HandCardView`, `IntentView`, `EnemyView`,
     `StepView`, every field of `EncounterView`, `LeadView`, `BoardView`,
     `RewardView`, `FenceView`, `StudyView`, `OverView`), and for every field
     of `View` in `view.ts`. Each row names the screen, the element, and when
     the field is visible (always, on hover or long-press, in a drawer). A
     field you choose not to show gets a row saying why.
   - **Every action issued.** One row for each `Action` type in `actions.ts`:
     the control that issues it, by mouse, keyboard and touch.
3. **Encounter wireframes at 1440x900 and 1024x768.** For each size, a region
   table with pixel coordinates and an ASCII drawing. Show a typical state and
   a crowded one: the largest enemy row the content can produce (find it in
   the content), a 10-card hand, the longest case track in Act 1, an optional
   step and a rival meter at once, and a pending scry. Give minimum text sizes
   and say what collapses at 1024x768.
4. **Play against spend.** The interaction model for the game's central
   choice: how a card is played and targeted; how cards are marked to spend
   and unmarked; how ending the turn commits the spend set and `optionalFirst`;
   how the player sees, before committing, what the spend will place (step
   fills, Hunch, Floor, symbols lost, the optional step); Both cards and
   `bothSpends`; the spend limit and Drunk; Pocket; pairs and the hand as a
   row; the pending choices (`scryPlace`, `topdeck`, `exhaustFromHand`,
   `chooseCard`, `doneChoosing`); `incoming` and `stalling`; what happens on an
   attempt the legal actions do not allow; and whether there is undo, with
   your reason.
5. **Animation and sound per event.** A table with one row for each of the 39
   `GameEvent` kinds and one for each of the 16 `BlockKind`s: the animation
   (stage or DOM layer), its duration, what it waits for, the sound cue (a
   named sound with its synthesis sketch), and its behaviour when skipped.
   Then the timeline rules: ordering and nesting, pacing and speed settings,
   skip, input during playback, and how the presented `View` stays exact.
6. **Run screens.** The board of leads (with split leads, soured leads, red
   pencil, last day and the calendar), the card reward and the boss relic,
   the Fence, Study, Rest, walking the beat, the act's cold open and boss, act
   transitions, run start, Room 9, and the end of a run won or lost. A
   wireframe for each at 1440x900, ASCII allowed.
7. **Tokens for skin A.** Colour, type, spacing, stroke and radius, motion
   durations and easings, layers, and sound levels, with semantic names so
   that skin B, C or D is a token file swap. Give A's values, the act spot
   colour swap (amber, red, green), and packet A's rule for blood red on ink.
   Name the typefaces and where they load from. Then the asset catalog: the
   key and filename scheme, the stand-in order (A sprite, then code-drawn
   silhouette), and how real art replaces a stand-in.
8. **First-time teaching.** How a first run teaches play against spend, the
   case, intents and incoming, Drink, scry and the window, pairs, and leads
   going cold, for an audience that does not want a tutorial. The wiki's
   worked examples (the wine cellar first) are executable and may be reused.
   Say what appears on the first encounter, what appears later, and what never
   appears unasked.
9. **The ten likeliest failures.** Ranked. For each: how it shows up for a
   player, how to catch it before the owner does (automated where possible;
   model players will drive the real client through browser automation), and
   the design's guard against it.
10. **Data gaps.** Anything the UI needs that `observe`, `View` or the events
    do not provide, each as a proposed field or event with its type. Do not
    edit code.
11. **Open questions.** Decisions you could not settle, each with your
    recommendation.

## 6. Rules of this run

- Other agents are editing this repository right now. Write only
  `docs/yard/noir/ui/design-codex.md`, plus throwaway files under
  `docs/yard/noir/ui/codex/scratch/`. Edit no other file.
- Run no git command that changes anything: no add, commit, stash, reset,
  checkout, clean or rebase. Install nothing. Generate no images.
- Do not open or search `docs/yard/noir/ui/` other than this brief, your
  output file and your scratch folder, and do not open or search
  `yard/packages/client/`. They hold, or will hold, the other design. Exclude
  both from any recursive search.
- You have 90 minutes of wall-clock time, after which the run is stopped.
  Write a complete first pass of every section into the file by about the
  50-minute mark, then deepen it. A file that stops mid-section is the worst
  outcome.
- Write the document in plain English: short declarative sentences, tables
  where a table fits, no filler.
- When you finish, reply with the ten choices from section 1 in one line each,
  and name any section you consider thin.
