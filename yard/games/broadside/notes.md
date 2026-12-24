# Broadside: decisions on the run's rules, one line each

- The rules know no content: `rules/` never imports `content/`. `content/game.ts` puts cards, words, numbers and the fight into one Book and hands it to `sail(book)`.
- Every name is in `content/names.ts`, every sentence in `content/words.ts`; TypeScript refuses an id without its name or a verb without its sentence.
- Worth is counted in points of hull, the unit the fight's `value` uses; 3 gold is a point.
- Files: `rules/` types, dice, verbs (registry), run-verbs, chart, stock (offers, shelves), reckon (bent numbers), run (steps), observe, fight-door, stand-in (throwaway fight); `players/run.ts` test player and table.
- The chart promises 4 to 6 fights on any path with hard ones counted in: eleven stops cannot hold 4 plain fights, 3 hard ones and everything else.
- Two promises were added to the chart: a hard fight is never the only way on, and a fork always leads to two different kinds.
- Which foes stand at a stop is drawn on arrival, so the chart holds nothing hidden; only the boss is named from the start.
- A state is a place and a queue of asks (an offer, a pick from the deck); the first ask is the page. Shops, docks, events and artifacts all ask through it.
- A step says `reveals` when any die was rolled or the fight drew: undo stops there.
- An event can always be left, so none can lock a run; a fight can be a price, and its gain comes when it is won.
- Outside a fight the hull never falls under 1: ships are lost in fights.
- More placeholder artifacts than the ten asked for (22): with fewer, one run sees them all and the table of what a run pays is wrong.
- A dock's work that needs a card asks for the card first and does the rest after, so that looking at the deck costs nothing.
- An artifact won in a hard fight is taken up last: what it does after a fight begins with the next one.
- One card of every offer after a fight is of a build the deck holds least of (`docs/yard/broadside/cards.md`, rule 2).
- The door has four calls more than a toy: `read` (an act by its key, so a freely dragged course can be recorded), `see` (what the player may see), `result`, and `reveals` on a step (undo stops there). An adapter for the chosen toy is those four and `start`.
- To put the real fight in: its verb table takes the stand-in's place in `content/verbs.ts`, its door in `content/game.ts`, its sentences in `content/words.ts`, its foes in `content/foes.ts`; then `rules/stand-in.ts` goes.
- Run everything from `yard/`: `node_modules/.bin/vitest run --project game --maxWorkers 2 games/broadside`, `node_modules/.bin/tsc -p games/broadside`, `node games/broadside/players/run.ts [--wheel strong] [--habits careful]` (the table, in a minute).

# Broadside: decisions on the page around the fight, one line each

- The client draws `observe(s).page` and nothing else; every string it shows is in `content/words.ts` or `content/names.ts`, every colour and typeface in `client/theme.ts`.
- `content/index.ts` is what tools import (the game and the `ask` text of the shell's Rules panel); the page imports `content/game.ts`, so it does not carry that text. (The shell's build puts the manifest's pack in place of a client's import of `../content/index.ts`.)
- A step's log is the run's own events and then one `now` event that carries the new view, so a replay always ends on the truth; only the fight's end of turn holds time (2500 ms), everything else settles at once.
- The fight's board stands behind one small interface (`client/board.tsx` `FightBoard`), its canvas in a layer before `#root`; the chosen toy replaces that file.
- Type: Barlow and Barlow Condensed (OFL, `client/fonts/`), so the page looks the same on every machine.
- Cards that are the same stand as one with a number, in the grids and in a fight's hand keys; where whole cards would be too small to read (a phone), they stand as tiles and the picked one is shown large beside them.
- A finger picks a card first and confirms with the button beside it (or a second tap); a mouse picks at once, since UNDO stands next to it.
- The chart's places are moved apart until no two touch (`client/chart.tsx` `placesOf`), so any chart the rules draw fits both screens.
- On the title a run that ended on this page is neither offered to go on with nor asked to be given up.
- Three type projects: `tsc -p games/broadside`, `-p games/broadside/client`, `-p games/broadside/test`. To see it: `pnpm shelf:build --game broadside --out <dir>`, then `node tools/play-server/serve.ts --dir <dir> --game broadside`.
- A card's picture is what is special about it, drawn large, and its horn small beside it; the mark in the picture's corner is what the card gives at the wheel (`client/card.tsx` `Scene`, `client/pictures.tsx` `OF_VERB`: a new verb needs a line there).
- What a price or an artifact names (a ticket, the Smith) can be looked at before saying yes: `namedIn` in `client/card.tsx`.
- A thing sold leaves its place on the shelf empty, so that nothing moves under the pointer.
- The two halves of a boss's page say that each is a choice of its own.
- Mending that would mend nothing cannot be chosen or bought.
- What every way meets (a dock, a shop, an unknown) stands in at least two rows of the chart, so that ways differ in when they meet it.

# The handbook (wiki/, client/handbook/), one line each

- One book in two places: a page of its own beside the game (`node games/broadside/wiki/build.ts` writes `wiki/index.html` into the client's build, one file, opens from a disk too) and `<Handbook />` inside the game, which opens wherever the shell would open its Rules panel.
- A page is made from the data the rules read (`wiki/pages.ts`); a new card, souvenir or stop has its page the day it is written. The handbook's own sentences are in `wiki/words.ts`, and their numbers come from `content/numbers.ts`.
- What goes well with what is read from what verbs make and want. The rarer the thing two cards share, the closer they stand; where more than twelve share it, it names none.
- A stop only met after a choice at another stands behind a button, answers to its own name alone, is left out of `ask.json`, and no page names it.
- What people ask is answered by playing it: `test/wiki.test.ts` has a proof for each answer, and TypeScript asks for one when a question is added.
- It holds nothing on the helm but the eight words the cards already used: the board is changing.
- `packages/wiki` can only build a static page from core's content, so this game brings its own.
