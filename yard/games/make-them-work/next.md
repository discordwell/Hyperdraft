# Where this game stands, for whoever takes it over

What the game is stands in `own.md`, and what players by hand have found in `hands.md`. This page is the rest: what is open, in what order, what
did not work, how one plays and counts it by program, and what surprised. Last written on 28 December 2026, 00:01 UTC.

## Where it stands

- The branch is `work/run`. Every push goes to the page the owner plays within two minutes, so only what builds and plays is pushed. It goes onto
  `yard-trunk` when main says so, and not before.
- It can be played from the title to both ends. Two people carried a whole run by hand on 27 December and both won, one on Regular at a desk, one
  on Hard on a phone. Neither run was without a wince; the first that is, is named to main with its commit.
- Two work on it. The fight (`fight/`) has a builder of its own, on `work/fight`, who mends the F lines of `hands.md`, crosses them out and pushes
  in small steps. Whoever leads mends the P lines (`client/`, `content/`), merges `work/fight` whenever it has moved, and writes new lines in.
  In `hands.md` the crossed-out line wins a conflict, whoever crossed it out.

## What is open, in this order

1. The F lines of `hands.md` that are not crossed out: F146 to F153 came from the third round. Most of them are one thing: a number, a chip or a sentence
   lies on another one, once many sit in the row (F146, F147, F148, F152).
2. The third round of players by hand is on its way: a whole run on Hard by somebody who knows deckbuilders, a whole run on a phone by somebody who
   does not, act 4 on Hard, and acts 3 and 4 on Hard by somebody who takes no email cards. The last fight on Hard is played, three times, and won three
   times. What they find goes into `hands.md`.
3. Rows that win by themselves, each met by several players. Calls before the Senior Partner, a step for her, The Seating Plan: won on day 1 in act 4.
   Cans for everybody from the Chief Efficiency Officer with somebody who works again. Steps for the Brand Coach, who raises whoever is lowest. On Hard
   half of the fights of acts 3 and 4 are over by day 3. No number is changed for it until the tool that measures how a great turn is earned has come
   from main; what was tried in a copy, one rule at a time, stands at the end of `hands.md`. What the players ask for is no curb but an answer: a boss who
   turns against the row, the steps, the emails or the cans, and who gets to do it before he is full (the Passive Income Man and the Philanthropist do).
4. Regular is too easy for whoever knows it (99 of 100), and Hard too hard for a first run (2 of 100, the aim is 5 to 10). The strongest wins 58 of 100 on
   Hard, and the aim is about half.
5. The figures (`client/figure/drawn/`) come whole from main and are never edited here: D2, D4, D5 and D6 are for main. The owner has still to choose
   between these figures and painted ones; `client/figure/` is the only place that knows how anybody is drawn.

## What was tried and did not work

- To hold a strong thing back until a later act. Whoever finds it early may build the whole run on it (the owner, 27 December); it costs its rarity and what
  it asks. Counted: an executive on a chair from the first stop on is worth nothing that can be told from chance, and of the twelve rares Reply All at
  most (80 runs of 100 in place of 65).
- To take the Senior Partner's emails away in one rule. Half of them each morning lands near half of the runs won and leaves her as far ahead as before; the
  harder rules make a run without her the better one.
- A drawn list that hangs in a window with a sleeping head beside it was read as the beaten boss, asleep. Whoever gives something has to be awake and hold it.
- Words that explain a picture. Where a reader who knew nothing did not follow, another picture helped (the last night bus, the chair kept for
  Dad, the broom), and a sentence more did not.
- A name that gets longer in place. Whatever grows by a sign or a line moves all that stands under it: rows keep their height (`client/list.tsx`).
- `drawScene` answers false when nothing was drawn anew. Whatever is painted over it must then not be painted either, or it is laid on twice.
- Sounds with a "small layer first": drawing the noises takes sixteen times as long as all the rest, so they are drawn ahead in a worker.

## How it is played and counted by program

All from `yard/`:

- `node harness/bin/yard.ts playable --game make-them-work`: whether it can be played through; about a minute. The one check before a push, with
  the three `tsc -p` (`client/`, the game, `audio/`) and `vitest run games/make-them-work packages/run`.
- `node harness/bin/yard.ts heads --game make-them-work --difficulty hard`: 60 whole runs of the newcomer and of the one who knows, half a minute.
- `players/tell.ts` (what runs are like, fight by fight; `--without night,copier` for the strongest without those), `players/last.ts` (the last fight, day by day), `players/great.ts` (a great turn to show),
  `players/run.ts` `keepsTo(1)` (whoever knows it, with cards of one kind).
- `players/states.ts OUT.json`: runs as they stand at each kind of page. With `?hooks=1` the page takes one: `window.__yard.loadSave(state)`. So any
  page is looked at in seconds, in both sizes (1440x800 and 844x390).
- By hand: `tools/hands` on `yard-trunk`. Chromium started with `--disable-gpu --disable-software-rasterizer` is some fifteen times as fast on a
  machine without a graphics card. This game draws on 2D canvases and loses nothing by it.

## What surprised

- What a player says of a build is said of the page as it was loaded. A run of an hour outlives five builds: each finding is checked on the newest one first.
- People love what is told without a word and miss what is told in small print, even when the small print is the joke.
- Both who played by hand on 27 December called the tense fights the good ones, and those were the ones that had made them wait or lose something: the
  Apartment with the Pool on both seats.
- The last building was the easiest fight of its act on Hard, since nobody was left whom Vivian could make work.
