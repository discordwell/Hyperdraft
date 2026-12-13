# T2 r1 p0, draft-4: report

The story draft is `docs/yard/only-skating/story/draft-4.md` in the gameplay lane
(`yard-trunk-lanes/only-skating/gameplay`), written blind. No code, bible file or manifest was changed.

## The draft in brief

- **Frame.** Frame 4 of research.md 4.1 (F-grimdark-2), the story seen from the empire's side. No late note or research
  line names a frame for a seat; research.md numbers four, and this is the fourth seat.
- **Hook.** The army has signed an order for your booty, board and all, and the only man who can cancel it is the
  Quartermaster at the top of the city, so you skate there.
- **Title.** *Only Skating*, the owner's two words (on `own.txt`), kept. Second *Nobody Ordered This*, third *Grind
  Dark*. A web search on 2026-12-13 found no game, film or book of any of the three exact names.
- **Villain.** Quartermaster Ormerod, who keeps the city's count. Every wheel is in his ledger but the four under Bex's
  board. He speaks the game's first line and comes to the front in person at Act 1's midpoint. All three bosses tie to
  him: the Carver holds his licence to eat her, Lord Aumbry took his clock to hand her over, and the third boss is
  Ormerod himself.
- **Cast.** Bex (the skater); Sergeant Tolley, who carries the order, never catches her and closes every act with a
  report; the voices in the drains (the dark gods); Captain Fairweather, a licensed trader; Minder Grieve; Private
  Nye; the Carver; Lord Aumbry.
- **Acts.** *The Wire* (the front, at night under flares), *The Galleries* (polished halls under the city, the best
  skating in the world), *The High City* (white stone above the smog). Each has a spine of seven scenes and pools of
  14, 10 and 9 pieces, with the opening of every piece written out.
- **Turn.** The Quartermaster bought his perfect count from the drains, and their price is the day his count is wrong.
  A board that never stops is the one thing he cannot count. There are six teases, one, two and three by act, each with
  a plain reading.
- **Ending.** Tolley closes the order with words that are still true ("Lost in the fighting"). Bex lands a 720 off the
  dome, and the voices say the owner's line, which is built as given with a dated comment (LN264).
- **Run page.** Tolley's map board: the act's sheet, his red pencil behind her, the ways that are shut stamped over,
  each stop's kind and its spot's shape (rail, bowl, stairs) shown ahead, and the order with its tally of coins clipped
  to the corner.
- **Parties.** Twenty-five, each a trope a player knows at a glance, each with its own want and its own way of coming
  at her. Eight are marked core for the art.
- **Screens.** All 15 reference rows and all 24 founder rows are marked ours, changed or absent.

## Checks run

- `belongs.py check --dir docs/yard/only-skating/research <draft> --section "10.1 The names"`: no hit, exit 0. A planted
  list (Trazyn, the Space Marines, Hype Man, Grimdark Future, the King Below) fails the same command, so the check
  works. Run over the whole file, it hits only lines where the draft names what it does not take.
- The yard's own games were searched with `grep -rw` for every name. Three collisions were renamed before writing:
  Sallow became Ormerod, the Cook became the Carver, and Gilded became the Goldcoats.
- `pnpm yard check --stage T2` was not run. Its story checks read `bible/story.ts`, which the synthesis writes; a draft
  holds none.

## Decisions

Each is listed with its alternative and how to overrule it in the draft's section 13. The main ones are the frame, the
title, a villain behind every boss, the turn, Bex's want, why the collector pushes rather than keeps, twenty-five
parties, "booty" said once, a skateboard with wheels, no clock, and dropping the collectible.

## What was done

One complete story draft, blind, in the lane. This report and the notes file
(`run/notes/T2-r1p0-draft-4.md`) are under `run/`.

## What is open

- The session clock is still the owner's question (ask `T1-session-clock`). The draft has no clock, as L75 sets by
  default.
- The synthesis turns this into data: `bible/story.ts`, `bible/screens.json` (the marks in section 9), the voice page
  (its period and trade words are listed in section 14), and `hook` in `game.json`.
- T3 owns what the line counts, the bail's size and the slips' prices. A3 and T6 decide how many of the twenty-five
  parties are painted.
