# Pages the shell draws, and what a game places on its own

Paths are from `yard/packages/shell/`.

## A phone held sideways

`forms: ["desk", "phone"]` on the client. The shell then lays a small window out in a box of its own size, 712 by 300 to 932 by
430, one design pixel to one of the screen's (`src/layout/screens.ts`). Every view, the stage and the layout functions branch on
`box.form`. What a finger presses is 44 px high (`--tap-min`). An iPhone in Safari held sideways is **750 by 340** (712 by 300 on
a small one), so look at those two first, in WebKit. A desk window of 1728 by 934 is the owner's: `fillsWindow: true` lets
pages reach its sides.

## A card taken out of the deck

`<TakeOut>` (`src/ui/TakeOut.tsx`). The page keeps one `useState`; a button named `TAKE_OUT.open` opens it. The deck shows only
after that press, the first press on a card only picks it, one button takes it, and Back, Escape or a press outside pays
nothing. The shortest whole one is `ShopWithDeck` in `games/only-skating/client/shop.tsx`.

- `key: null` leaves a card in: it stands dim, and `why` says why.
- `copy` puts cards alike in one pile. `wide` gives the picked card a phone's whole column, for cards that say much.
- `draw` puts the game's own card in place of the shell's.
- The gesture names both presses, or a bot stops there: `via: [TAKE_OUT.open, TAKE_OUT.pick(uid)]`, each as `[data-control="…"]`.

## Cards that stay in play

`<InPlay faces fired phone zone />` (`src/ui/InPlay.tsx`), a row of plaques that light as their card does something. Give it the
cards of the presented view, and `fired` from the slice's `onCue` for core's `triggered` event.

## The game remembers him

The shell counts each finished run by itself. A game says where it stands and what beat it with `runSaid` (`howFar` and
`whatBeat` in `packages/protocol`), and a page it draws itself places the parts from `src/ui/Past.tsx`: `<StreakLine />` and
`<LastRuns />` by NEW RUN, `<GivesUp />` where a new run ends a saved one, `<BeatBy />` and `<EndLine />` on an ending. A streak
ends at a loss; a run given up counts as neither, and the page says so. A browser that finished no run sees none of it.

## Before the script

A game's script takes five seconds and more on a poor line. The build draws the title and the new-run page in Node, for each
size and for what a browser keeps, and puts them into the page (`node/early.ts`, `src/app/early.ts`). NEW RUN, BACK and the two
difficulties answer at once; a press on any other button is kept until the script stands. A game does nothing for it. It loses
it where its title cannot be drawn in Node, and the build says so.

## Pictures

- No picture is sent larger than it is drawn: twice its widest at 1728 by 934. `sent` names a game's own rows, by how its
  pictures' names begin (`src/art/sent.ts`). `node gfx/drawn.ts --game <id>` measures what is drawn.
- `nextPictures(obs)` lists what the player meets next, nearest first. The shell fetches it behind the page, one at a time.
- Until a picture is here its frame shows the drawing in code that stands in for it (`ArtTable.standIn`).
- What only a fight needs (a 3D stage, a library) comes behind the title: `src/app/later.ts`.

## Looking at a page

`index.html?hooks=1&motion=off` gives `window.__yard`: `frames()` lists every page the game can be put on, `loadSave` and `place`
open one, `act(key)` plays. Browser tests are `gfx/input/*.spec.ts` for the mouse and `*.touch.spec.ts` for a finger in both
engines.
