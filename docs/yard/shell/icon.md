# The icon and the sent link

A game's picture in the browser's tab, on a phone's home screen and beside its address when somebody sends it. The build cuts
them out of a picture the game has. Nobody draws one for this.

One line in `yard/games/<id>/game.json`, beside `cover`:

```json
"icon": { "picture": "yard/games/<id>/cover.webp", "crop": [690, 225, 220], "ground": "#8a2fb0" }
```

- `picture`: a painting of the hero, or of the thing the game is about. A path from the repository's root, in the game's folder
  or its art run.
- `crop`: the square that says what the game is, in that picture's own pixels: left, top, side. A head and no more: in a tab it is
  32 dots wide, and most screens show 16. Without it the square goes round all that is painted.
- `ground`: what lies behind a cut-out. Take a strong colour of the game's that no other game's icon has. Without it: the ground of the first skin.

Without the line the icon is the hero as he stands, where that is a painting, and else the first letter of the title.

## What the build makes of it

| File beside the page | Where it is seen | What it shows |
| --- | --- | --- |
| `icon-32.png` | the tab | the square, edge to edge |
| `icon-180.png` | an iPhone's home screen | the square in the middle 68 %, and round it the picture goes on: a phone cuts the corners off |
| `icon-192.png`, `icon-512.png` | Android's home screen, an installed page | the same |
| `share.jpg` | a sent link, 1200 by 630 | the `cover`, and without one the icon's picture on its ground |

The page's head names them, with the game's title and the shelf's line (`hook`). The link's picture is named only in the build
the site makes, since a reader of links wants a whole address (`packages/shell/node/link.ts`). `share.jpg` keeps its name from
build to build: who publishes may lay a newer photograph of the game over it.

A browser that is told of a manifest fetches it and an icon of 65 KB at once. So the page tells it once everything a run needs is
here (`packages/shell/src/app/home-screen.ts`), and the icon is not beside the script on a first visit.

A picture that cannot be read stops no build. The build says so and takes the letter.

## A game that has no painting

`pnpm yard icon --game <id> --at left,top,side` photographs that square of its title, in a window 1440 by 810, writes
`yard/games/<id>/client/icon.webp` (40 KB at most, a plain file in git) and prints the line for `game.json`. Run it again when the
title looks different.

## Before it is pushed

Look at `icon-32.png` beside the other games' (`packages/shell/dist/<id>/`), at its own size. If you have to know what it is to
see it, the square is too large.
