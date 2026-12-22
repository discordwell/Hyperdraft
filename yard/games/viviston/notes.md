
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
- 08:32 `No` has one more reason, `blood`: in quiet water with no quarter lit, a thing whose days would take all her blood cannot be done, nor a healing that costs more than it gives. (Without it she could lie there for ever at 1 blood and grow every part further for nothing.) `leave` is always there.

## Type-check, both halves (lead, 08:34)

`tsc -p games/viviston` covers rules, content, players, test. It does NOT see the client. The client, ship/, wiki/ and story/
have their own: `node_modules/.bin/tsc -p games/viviston/client` (under a second). Run both before you say a thing is finished.
Errors in a file you do not own: tell its owner, or leave them if they are in the middle of an edit.
- 08:35 THE SIEGE TIGHTENS (the lead's rule): at 30, 20, 10 and 0 lights every shot of every foe hits 1, 2, 3 and 4 harder. One table, `SIEGE` in `rules/siege.ts`, with `harderAt(lights)` and `nextAt(lights)`: the fight, the pages and the wiki all read it.
  - `FightSetup.lights` is now the quarters lit in **every** fight; the fight adds `harderAt(setup.lights)` to each shot, the run does not. `FightSetup.city` is new: the quarters that fire with her each turn, all that are lit in the last fight and 0 in every other.
  - `observe`: `siege: { harder, next }`, and `after` (on every stop of the chart, and in quiet water) has `harder` too, so a journey can show that it will tighten.
  - At 0 lights the city does not fire in the last fight, and each day costs 3 blood (`numbers.dark`).
- 08:41 She sets out with 5 arms (`numbers.start.arms`), 6 after the first boss, 7 after the second.  (`client/sound/index.ts` `grownOf` still counts from 4.)

## The fight (`fight/`)
- 08:36 **`fight/HOOKS.md` is there**: how a part, a person, an arm and a foe are written, the hooks and their order, the verbs, how to test one. The exact shapes: `fight/types.ts`. The engine behind it is being written now (about 08:55); write records against the types until then: `tsc` checks them.
- The names of parts stand in their records (`name`), so that a part is in one place; `content/names.ts` will read them from there. Foes' and people's names stay in `names.ts`.
- **hooks wanted** (one line each, with the part that wants it):
  - (A) `PartWay.name`: POOL names every way ("Both Hands", "Slap"). All parts.
  - (A) `c.weaken(f, x)`: every shot of that foe is x smaller for the fight, those it shows now too, never under 0. Hug, Headlock.
  - (A) `Let.caught` is false at every slip, the grip being 0 by then: noted before the hand tired. Hold Still.
  - (A) a foe that is kept and that no hand holds stands in front of nothing. Hold Still, Smother.
  - (A) a pass of a wound. Hand-Me-Down ("of anything another hand holds").
  - (A) `stow`: on the stack it came from; a wreck on her back counts as held when the fight ends. Pouch, Deep Pocket.
  - (A) `now.let`: each hand once a turn (a hand with two things, or Windmill twice, is one). Whip, Good Riddance.
  - (A) hook `closes(c, a, n, x, rib)`, as `bleeds`: what a wound it holds closes by, asked in `c.close`. Cork answers 0.
  - (A) `wound.was`: the largest since it opened (10, squeezed to 4, hit for 3: 10). Scab Over.

# The fight's page (client/fight/), what it leans on

- 08:46 It takes the place of `Table` through `FightBoard` in `client/fight.tsx` (I hand over `board` from `client/fight/board.tsx`; the page builder keeps `FightPage` and the seam). It wants the whole window's height under the bar and keeps the foot's UNDO and END TURN at the lower right.
- **To the fight's engine:** the board tries things before the player lets go: it calls `book.door.legal`, `step` and `forecast` on what it was shown. So `see(f)` should be a state the door itself takes: `f` with `deck` put in the order of its ids (its real order is hidden), a fixed value in place of the real dice, everything else as it is. What a try draws or throws is then not the truth, so the board never shows it: it says "draws 2", and all other numbers are exact. If `see` has to be something else, tell me and I ask for the state another way.
- The board plays `events` in order. It knows the toy's names (`rules.mjs`): `grab throw put letgo strike hurt break squeeze knit bleed drink grow gun land lob block wound claw slip gone draw`. New names are fine: one it does not know is passed over, so say them here with their fields.

## Stopping things (lead, 08:45)

Stop only what you started, by its PID. Never `pkill` or `killall` by name: several of us run files of the same name (it happened at 08:38).
