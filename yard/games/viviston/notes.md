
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
- 08:52 **THE REAL GAME IS JOINED** in `content/game.ts`: the parts of `content/parts/`, `content/people.ts`, `content/arms.ts`, the foes of `content/foes/` with `content/groups.ts`, and the engine. The stand-in fight, its cards, foes and verbs are gone. What nobody has written yet: a part has its words and grip but does nothing (`content/parts/missing.ts`), and acts 2 and 3 meet the first act's groups. Both fall away by themselves as the real ones come.
  - `tongue.card(id, way)` now has `grip`, `places` (and `gripChanged`, `placesChanged`), `called` (what that way is called: "Slap"), `text`, `spans`. `hands` is the same number as `places` and stays only until the pages ask for `places`. A part has no verbs any more: `book.cards[id].does` is gone (`client/handbook/parts.tsx` filters by it).
  - `tongue.personGives(id)` and `personAsks(id)` (or null): the two halves of what somebody does; `personWords(id)` is both in one line.
  - `CardInDeck.both`: it has grown both ways (Dr. Obuya, in quiet water only). `ask: "further"` then offers only the other way, and its `days` follow the part that is picked.
  - `ask: "wrecks"` has `feasts`: with Ferenc Szabo aboard, eating strips as well, and `strip` alone is not offered.
  - After a boss the arms on offer are those of that boss (`book.arms[id].boss`).
  - A hard ship frees whoever is locked up in it (`book.foes[id].frees`), and so does a boss, before its arm. People of tier `ship` come no other way.
- 08:52 **The story's signals are in** (`content/signals.ts` out of `story/signals.ts`, with the parts of `parts/found.ts`), each choice tested once. New: `begins` can hold `wounded` (the next fight starts with one wound open) and `weak` (waits for the act's boss: the first hand on it counts double). `told` on a stop of the chart: a port's deals, a graveyard's things, a lifeboat's people, or where the boss is thin, once she knows. `after` on every choice of a signal: what she has right after the press. `No` has `nothing`: a choice that would gain her nothing now.
- To the pages: `client/say.ts` holds `wilfAboard` false for ever once somebody has gone home; he can come back (`people` has `wilf`), and then it is true again and `wilfHome` is not.

## The fight (`fight/`)
- 08:36 **`fight/HOOKS.md` is there**: how a part, a person, an arm and a foe are written, the hooks and their order, the verbs, how to test one. The exact shapes: `fight/types.ts`. The engine behind it is being written now (about 08:55); write records against the types until then: `tsc` checks them.
- The names of parts stand in their records (`name`), so that a part is in one place; `content/names.ts` will read them from there. Foes' and people's names stay in `names.ts`.
- **hooks wanted** (one line each, with the part that wants it):
  - (C1) types.ts of 08:47 has nearly all I asked for (`lure`, `free`, `dry`, `thrown`, `hurls`, `loft`, `aloft`, `lands`, `flung`, `gathers`, `foeActs` of any foe, `foeFires`, `foesDone`, `covers`, `throws`, `swap`, `fresh`, `each`). Still open:
  - (C1) a thing thrown to nothing is a break: `broke`, `anyBroke`, `lying`, `by` = the foe it was thrown at. Jack-in-the-Box.
  - (C1) what is left of any throw that ends drifts, as POOL says of Long Nose and Wrong Way Up; I answer `comesBack: "there"` for both.
  - (C1) `grab` is told where the thing was before it: `"back" | "drift" | "air" | "stands" | null`. Bag of Bolts (only what drifts is bundled; a container off her back is just held).
  - (C1) `hitOnHeld`, `anyHurt`, `hurtHeld`: `by` of a shell that lands is the foe that lobbed it, and a throw's `by` is the thing thrown. Dog Lead, Dinner Gong, Jack-in-the-Box.
  - (A) `PartWay.name`: POOL names every way ("Both Hands", "Slap"). All parts.
  - (A) `c.weaken(f, x)`: every shot of that foe is x smaller for the fight, those it shows now too, never under 0. Hug, Headlock.
  - (A) `Let.caught` is false at every slip, the grip being 0 by then: noted before the hand tired. Hold Still.
  - (A) a foe that is kept and that no hand holds stands in front of nothing. Hold Still, Smother.
  - (A) a pass of a wound. Hand-Me-Down ("of anything another hand holds").
  - (A) `stow`: on the stack it came from; a wreck on her back counts as held when the fight ends. Pouch, Deep Pocket.
  - (A) `now.let`: each hand once a turn (a hand with two things, or Windmill twice, is one). Whip, Good Riddance.
  - (A) hook `closes(c, a, n, x, rib)`, as `bleeds`: what a wound it holds closes by, asked in `c.close`. Cork answers 0.
  - (A) `wound.was`: the largest since it opened (10, squeezed to 4, hit for 3: 10). Scab Over.
  - (C2) `x.card.ever.fell`: how often a card that is a thing was thrown or broke. Heavier.
  - (C2) `c.part(id)`: its record; `c.own(x)`: a thing's own number (law 5). Wisdom Tooth, Never Let Go.
  - (C2) `firesAt` passes over an act with `in` > 0. Captain's Chair.
  - (C2) `x.held` is 0 again when it drifts. Still Ticking.
  - (C2) a person with no fight rule cannot be held. Lap.
  - (C2) `carry` in `FightSetup` and `FightResult`, and kept by the run between fights. Never Let Go.
  - (C2, for whoever writes the people) On the Knee: a person's rule leaves off its cost while `c.holders("q" + id).some((h) => h.card === "lap" && h.way === "metal")`.
  - (D) `Rule.asks?: { text, on }`: the half after the bar. Told right after the person's own `on`, for the same moment; once, however many hands hold them (Lap doubles only `on`); not at all while a Lap grown the metal's way holds them. Tam, Lunt, Agnieszka, Fatoumata, Sunny, Bernadette, Sixtieth.
  - (D) a person's memory for one fight, never kept or shown: `c.note(person, key, v)`, `c.noted(person, key)` (`tally` goes on into the run, and the page prints it). Ulla, Warden, Sunny, Jun-ho, Bernadette, Usher, Wilf, Ifeoma.
  - (D) `drifts?(c, a: W, n, x)`, a moment: nobody holds this any more and it begins to drift; if a hand has it after, it does not. Jun-ho.
  - (D) `grab` is told the rib whose stack it was lifted from, else null. Keep Dry.
  - (D) `c.refresh(a)`: its printed grip again, with what it gained for the fight. Usher, Ifeoma.
  - (D) `Throw.was`: the thing as it was before the throw (kind, n, of, bag), and `c.like(x, n, how?)`: a new one of the same kind with number n. Wilf.
  - (D) `catches` is asked of the people too (now only of parts). Bernadette.
  - (D) `room` of a kind of place is asked once with `a` null, whether a hand is in it or not. Red Arm, Crane.
  - (B) `counts?(c, a, n, g, b)`: what the bare grip of a hand `b` (itself too) counts as, asked before any `power` or `lend`; now a doubling that comes earlier in the row doubles the 1 and not the 10. Last Gasp, Deathbed Scene.
  - (B) `Foe.whole`: ends of turns, one after another, on which it has lost no hull (beside `turns`). Hush, Lights Out.
  - (B) `pulled?(c, a, n, f)`, a moment: a foe it holds has lost pull. Welcome Aboard, Sign Here (until then it asks in `after`).

# The fight's page (client/fight/), what it leans on

- 08:46 It takes the place of `Table` through `FightBoard` in `client/fight.tsx` (I hand over `board` from `client/fight/board.tsx`; the page builder keeps `FightPage` and the seam). It wants the whole window's height under the bar and keeps the foot's UNDO and END TURN at the lower right.
- **To the fight's engine:** the board tries things before the player lets go: it calls `book.door.legal`, `step` and `forecast` on what it was shown. So `see(f)` should be a state the door itself takes: `f` with `deck` put in the order of its ids (its real order is hidden), a fixed value in place of the real dice, everything else as it is. What a try draws or throws is then not the truth, so the board never shows it: it says "draws 2", and all other numbers are exact. If `see` has to be something else, tell me and I ask for the state another way.
- The board plays `events` in order. It knows the toy's names (`rules.mjs`): `grab throw put letgo strike hurt break squeeze knit bleed drink grow gun land lob block wound claw slip gone draw`. New names are fine: one it does not know is passed over, so say them here with their fields.

## Stopping things (lead, 08:45)

Stop only what you started, by its PID. Never `pkill` or `killall` by name: several of us run files of the same name (it happened at 08:38).
