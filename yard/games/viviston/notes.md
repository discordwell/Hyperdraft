
# The pages (client/), one line each

- She is one canvas behind every page (`client/her-layer.tsx`), never made anew between pages; the pages say where she stands. What the client takes for granted of `createShip`: the canvas is see-through where she is not, her bow is to the right in `from: 'side'` (she sails right, to the city), `view.x` and `view.y` move her middle from the middle of the canvas in shares of its width and height (-0.5 to 0.5), zoom 1 fills about 0.86 of the width, `place`, `pick` are in CSS pixels of the canvas, and `set` with only another `lit` does not build her again.
- Racks as drawn: containers fill the places from the bow, parts that joined fill them from the stern, so a new part takes the last free place, and when there is none the last container is the one that goes.
# HOLD FAST: decisions on the run's rules, one line each

- `rules/types.ts`, `rules/observe.ts` and `rules/fight-door.ts` are the shapes everybody leans on. A change to them is written here, newest last, under "Changes of shape".
- The laws of `yard/games/broadside/notes.md` hold: the rules know no content, every name and sentence is in one place, a step is pure, `reveals` stops UNDO.
- The page draws `run.observe(state)`: `page` is what she stands before, with everything a press would change already reckoned (`Can`: open, or why not); the key a press sends stands beside the thing or in the comment of its type.
- `chart.stops[]`: `days`, `way` and `after` say what a press costs; `open` false has `halts`, the stop she would have to make first. The gate is a stop of its own kind, spent from the start. x and y are 0 to 1 on a chart `SHAPE` (1.8) times as wide as high.
- A stop is made once: leaving a port or quiet water makes it open water.
- Days are lost on arriving, so UNDO can take back a press that showed nothing.
- A part taken off a wreck, bought, grown or lifted takes a rack (`from` is not `start`). The parts she set out with take none, so one of them going home frees none.
- Outside a fight her blood never falls under 1.
- An `ask` waits before the place she is at: a fight's end asks `wrecks`, then `aboard` or `arm`; then the chart or the seam.

## Changes of shape
- 08:23 The rules walk: `content/game.ts` gives `run` (newRun, legal, step, ended, observe) with stand-in cards, people, foes, signals and names, and a stand-in fight (`rules/stand-in.ts`). Its `see` is `{ turn, blood, containers, guard, free, hands, hand, foes, ... }` and its keys come from `legal`: draw them as plain buttons until `fight/` comes.
- A part's words, hands and look come from `tongue.card(id, way)` (`way` null, `own` or `metal`), a person's or an arm's from `tongue.personWords(id)`; names from `content/names.ts`. All of it in `content/game.ts`.
- Aboard after a hard fight: the page shows them (`ask: "aboard"`), and they are hers with the press `on`.
