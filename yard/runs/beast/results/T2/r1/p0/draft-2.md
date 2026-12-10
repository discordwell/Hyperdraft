# T2 r1 p0, draft-2: the report

The draft is `docs/yard/beast/story/draft-2.md` in the gameplay lane (`yard-trunk-lanes/gameplay`), uncommitted, as the
brief asks. It is one complete story, written blind.

## What it is

- **Frame.** No late note gives a seat a frame, so seat 2 takes research.md 4.1's second, *He Is the Box*, with the
  first frame's hundred days as the Beast's own count.
- **Title.** *Everybody Back In* (no game, film or book of that title; *Back in Your Box* and *Lock It All Up* the
  alternatives, section 2).
- **Hook.** Every monster in the Site breaks out, you included, and you'd rather lock every one of them back up, guards
  and all, than walk out the open door. As a player says it: "You're a monster who loves cages. The whole place breaks
  out, and instead of escaping you lock everybody back up, even the guards."
- **Story.** The Beast has locked himself in his own cell for a hundred days. On the ninety-ninth night the Porter, the
  thing the Site was walled around because anything that locks opens for him, opens every door. The Beast goes *up*
  through the Site to put everything back: the deep cells (boss: the Porter's dog), the offices (boss: the Director,
  who cut the Porter out and blamed the Beast on the speakers), the yard and the front gate (boss: the Porter). Moss
  walls the Porter into a room with no door; the Beast shuts the front gate from the inside and chalks day one.
  Everyone ends in a cell, the Beast's friends too. Okoro crosses out his class at every seam: Keter, Euclid, Pending,
  Thaumiel.
- **Run layer.** The floor plan: each act is one floor's evacuation plan. Open a door (fight, pay, catch), shut and lock
  it (contained, no fight, no pay, the way through gone), or walk past it (free now; the thing waits at the front gate).
  The home is the Beast's cellblock, where every catch has a cell with its days on the door.
- **Collectible.** A room with no door: the blocks of his old wall (fixed) plus weld, cement and glue, each taking one of
  the Porter's three tricks off at the gate.

## What was checked

- **The fifteen story rules.** Appendix B of the draft is the story as a bible, every line copied from its sections 7
  and 8. All fifteen rules of `yard/packages/lint/src/story` read it with nothing found: the three gates the stage
  registers among them (`pieces-read-as-intended`: 51 cases with ways in and out, 62 scenes over 1,000 sampled runs;
  `spine-must`: 14 facts and 3 bosses; `dates-agree`: 3 dated spans). The appendix was diffed against the file the
  rules ran on: equal.
- **A planted fault.** *The Workshop* moved to day 4, before the midpoint that says who cut the wall: `pieces` finds
  `story.named-before-introduced` there. At day 7 it finds nothing.
- **The kit, measured.** The first rule dealt a full kit on 850 of 1,000 routes, which would switch every trick of the
  last boss off on most runs (delve's kit fault). Cut to elites, the Act 2 torch and the glue: 38 / 263 / 474 / 225
  routes end with one / two / three / four pieces; eight finales.
- **Names.** `belongs.py check` on the draft: 8 hits, every one a line that names a thing to say the game does not use
  it (sections 5.4, 9, 10); none in a scene, a line or the data. The SCP Wiki's 10,336 entry titles (series 1 to 10 and
  the joke list) and its personnel dossier were read for every name. That is how "the Doorman" was dropped (SCP-303).
- **Copy checks that changed the design.** A lift of caged monsters (*The Cabin in the Woods*, comedy-28): the home is
  not the lift. A machine site announcer (genre-21): the speakers are the Director's own voice. Three named zones
  (genre-17): the floors have their own names. Pruitt and Hale (house-3, house-5): the stores clerk is Dunn.
- **Not run.** `pnpm yard check --stage T2 --game beast`: it reads `yard/games/beast/bible/`, which a draft does not
  write. The parity marks are in the draft's section 9 for `bible/screens.json`.

## Decisions an owner would have been asked

In the draft's section 13, each with its alternative and how to overrule it. The largest: the frame; the Porter (a
thing that wants out) as villain, with the Foundation's head as Act 2's boss and his servant; the run going up to the
front gate; everyone, the Beast's friends included, ending in a cell; the floor plan as the run layer; no genre turn
(defaults 2 and 7 dropped); a kit with no floor.

## Done, and open

Done: the story whole (hook, titles, villain, bosses and their reasons, cast, world by floor, the run between fights,
spine and pool for three acts, three sample runs, the intro, seams, ending and loss), the parity marks, the names
check, the story as data with all fifteen rules passing.

Open:

- The floor plan is a run-layer change (L in engine-costs.md 5); A1 builds it or keeps the board with its words.
- The introduction is three pictures; the shell holds lines only. Delve's run already asks this of the harness
  (`T2-intro-pictures`, open); this draft files no duplicate.
- The bible, `bible/screens.json`, the voice page and the manifest's title and hook are the synthesis's.
- What each kit piece takes off in numbers, and whether a run with only the blocks can be won on Hard, are A4's.
