# What Broadside takes from the harness, and what it writes

2026-12-22. "Ran" means tried: a throwaway game (31 lines of rules, a 3D board, no import of core) was built with the
shell in a scratch copy and played in Chromium at 1728 by 934 and 844 by 390. The rest is from the code. Paths are
from `yard/packages/` unless they start with `yard/`.

## Recommendation

**Write our own rules, and let the whole shell host them.** This is road B, with one change: take no pieces out of the
shell. Its contract is `GameClient` with `Engine` (`shell/src/game.ts`, `engine.ts`).

1. **The shell does not need core.** No file of core is in the built page (ran). All its types are ours
   to choose.
2. **The shell does not come apart.** Rendered alone, 10 of 17 parts throw "useStore outside StoreContext", among them the
   card, map, run bar, drawer, offer and scry panel (ran). Copying them means copying the store.
3. **Core's fight cannot say a ship's move.** A fight allows `play` (one enemy as target, or none), `endTurn` with a text,
   and answers to a choice. A free helm act and a card aimed at a place are both refused (ran).
4. **The toys already have the engine's shape.** `start`, `legal`, `step` and `over` become `newRun`, `legal`, `step`
   and `ended`; `forecast` feeds the board; `value` and `guess` feed the test players.

The throwaway game had, with no change to the shell: title, Hard, map, hand, dragging, undo, held explanation with the
upgrade, scry panel, save and reload, sound, phone layout and run log; the in-game wiki too, with the second mend below.

### The work, counted

| | A: module of core | B: own rules in the shell |
|---|---|---|
| Fight rules | 4,898 to 11,106 lines of `mechanics/` in the four newest games | The chosen toy's `rules.mjs`, typed |
| Bending | Helm as a card or as end-of-turn text; ships as core enemies; up to 46 optional members | None |
| Run: map, rewards, shop, events, upgrades | Given | Write, about 1,500 lines (my estimate) |
| Card verbs, words, worth | Written again per game | Write once, about 900 (estimate) |
| Test players | Given, but blind to a game's own state | Grow `_bench/bench.mjs`, about 900 (estimate) |
| Client | 10,014 to 28,849 lines without tests | The same |
| Lost | Nothing | Text game, `sim`, `discover`, the content checks, the static wiki builder |

A saves the run layer and pays for it in the fight, the part that must be new.

## Pieces

"Store" means it works only inside the shell's page, which we have.

| Piece | Verdict | File | Needs | Faults |
|---|---|---|---|---|
| Page, routes, keys | use | `shell/src/main.tsx`, `app/App.tsx` | `GameClient` | Pixi is always bundled; main file 370 kB zipped |
| Saves, undo | use | `session/session.ts`, `save.ts` | JSON state, `schema`, `contentHash`, `undoable` | `legal` is given the observation, not the state: put the legal list in it |
| Hand | use | `ui/hand.ts` `handRow` | Count, width, card size | Gives places only; we draw the row |
| Card | use | `ui/card/Card.tsx` | `CardFace`; store | One fixed face; our marks fit only cost, rarity and a foot band |
| Dragging a card | use | `ui/drag.ts`, `DragLayer.tsx` | `data-drop` elements | The drop names a target, not a point, and the drag is cleared first: keep the last point from `drags.subscribe` |
| Tooltips, held explanations | use | `ui/Tip.tsx` `useThing` | Title, line, page id | Anchors are page elements: a ship on the canvas needs an unseen one over it |
| Upgrade on inspect | use | `GameClient.upgradesOf` | Card to upgraded faces | None met |
| Scry | use | `ui/Sort.tsx`, `GameClient.sort` | Core's shape of a pending look, about 5 lines to fake; keys `scryPlace:3,1` | See the replay fault below |
| Drawer | use | `ui/Drawer.tsx` | Title, children; store | No pile viewer inside: write one grid for deck, draw and discard |
| Map picture | use | `ui/RunMap.tsx` | Stops, paths, kinds, open keys; store | Draws only |
| Map maker | write | (`core/src/run/map.ts`) | | Core's is tied to its run |
| Reward, shop, event, rest pages | write | `ui/Offer.tsx` for one artifact | Picture, name, text, key; store | None in the shell; each game draws its own |
| Undo button | write | (`ui/UndoButton.tsx`) | `send({ kind: "undo" })` | Draws an arrow with no word |
| 3D board | write | `three` 0.180, in the shell | `views.stage: () => null` | The shell's stage is two rows of figures and takes no input |
| Phone | use | `layout/screens.ts`, `theme/css.ts` `PHONE` | `forms: ["desk", "phone"]` | A second layout for each page is ours |
| Sound | use | `audio/`, `GameAudio` | Sounds and beds drawn in code | See below |
| Run log | use | `session/record.ts`, `runlog.ts` | Nothing | See below |
| In-game wiki | use | `wiki/Panel.tsx` | `words.terms`; `wiki/ask.json` | Its writer reads core's content |
| Test players | write | `yard/design/broadside/_bench/bench.mjs` | `lock/src` `lease` for shared threads | `sim`'s jobs are all core's |

**Two things the board must know (both ran).** At 1728 by 934 the desk box is 1,494 px wide, so 117 px stay empty on
each side; a canvas in a layer before `#root` fills the window. And the end of a turn gets its time from one beat,
`{ beat: "hold", ms: 2500 }`; the board reads the clock from `store.replayer.progress()`, so speed and skip work. Keep
hover and drag out of the store: each message to it redraws the page.

**Two shared faults to mend on `yard-trunk`, a few lines each (both tried in the copy).**
- `shell/node/replay.ts` refuses a recorded action that `legal` did not list, though the page took it. A freely dragged
  course would make every such run unreadable. Without that check both recorded runs replayed.
- `wiki/bin/ask.ts` builds `ask.json` from core's content and fails on ours. Let a pack export its own `ask`.

## Running, building, hosting

- **Node 24 is enough here.** Install only warns; the shell's 665 tests and the build pass (ran). The site's build uses
  Node 25.
- **Build:** `pnpm shelf:build --game broadside --out <dir>`, from `yard/`. It took 12 seconds (ran). It writes
  `index.html`, `assets/`, icons and two JSON files. All addresses are relative; it ran under `/roguelike/broadside/`.
- **It needs** `yard/games/broadside/game.json`: `id`, `title`, `hook`, `client`, and a `pack` module that exists. A
  `cover` (16:10) is optional. The build also loads the client in Node, so no file may touch the page as it loads.
- **On the shelf** a game is listed by `yard/games/broadside/release.json`: `{ commit, art: null, note }`. The site builds
  that commit from `yard/` and `docs/yard/` alone, with the frozen lockfile. The
  hosting session moves the pin; we give it a pushed full commit.
- **To play a build locally:** `node tools/play-server/serve.ts --dir <dir> --game broadside --logs <folder>` (ran).

**Wired as in Delve and the Beast** (Only Skating and Last Train have no sound or wiki yet):
- *Wiki:* `wiki/terms.ts` holds each term once. The client passes it as `words.terms`; every sentence then marks its terms.
  The panel and the site's question box read `wiki/ask.json` beside the page. A wiki beside
  the game (`wiki/index.html`) comes from a builder that wants core, so ours must be a small page of our own.
- *Sound:* `audio/patches.ts` draws effects with `client/tools/audio/synth.ts`; `audio/cues.ts` maps events to them. Their
  built music is not in git, and I found no step of the site's build that makes it for a shell game. Draw our
  ambience in code (`{ seconds, draw }`; it played, ran), or commit small files.
- *Run log:* automatic. The page posts to `runlog` beside it. `pnpm sim:runlog <folder>` replays runs through our engine.
  Add `marks` to the engine to get a table per fight.

## The first ten files, in `yard/games/broadside/`

1. `game.json`: the manifest.
2. `rules/types.ts`: state, actions and events as plain JSON; the seeded dice.
3. `rules/verbs.ts`: each verb once: what it does, its words, its worth, what it makes and reads.
4. `rules/fight.ts`: the chosen toy's fight, with `forecast` as `step` on a copy.
5. `rules/run.ts`: map, rewards, shop, events, upgrades, three acts.
6. `content/index.ts`: cards, artifacts, foes and events as data; exports the pack and its `ask`.
7. `client/engine.ts`: our rules as the shell's `Engine`.
8. `client/index.tsx`: the `GameClient`: views, words, skin, sound.
9. `client/board.tsx`: the 3D board, dragging, forecast and playback on the replay clock.
10. `players/search.ts`: the bench's search over whole runs, its key made of the whole state.

Then `test/rules.test.ts`: the forecast is what happens, one seed gives one fight, no fight locks up.
