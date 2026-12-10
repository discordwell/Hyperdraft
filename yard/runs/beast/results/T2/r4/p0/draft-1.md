# T2 r4, draft-1: the report

The draft is `docs/yard/beast/story/draft-1.md` in the gameplay lane (branch `yard/beast/T2`). It is one complete
story, blind, built from the owner's send-back (LN17 to LN24) on everything he did not fault.

## What the draft decides

- **Whose camera (LN18).** The Site's own. Every camera that can see the Beast turns to film him; that is part of what
  he is, as opening doors is part of the Porter. The screen is the video those cameras make. It is his, under a name the
  Foundation has blacked out, on a site with no name, and he is its host: he says his count to the camera in the first
  picture and "Day one" to it in the last. Nobody in the Site watches it, and no count of viewers does anything (row
  `comedy-34`). The narrator stays outside the video, telling "you" under the pictures as before.
- **The frame on screen (LN17, LN24).** A video player of the game's own round every screen: a play triangle, a
  progress bar whose chapters are the acts, a view count, a thumbs-up and a bell. In a fight the video is paused while
  the player chooses, and the play triangle plays the enemies' turn; it is the end-turn control and says "End turn".
  No real site's name, logo, red box, layout or type; no viewfinder. One line of the Beast's carries the joke: "Please
  go back to your cells, and don't forget to subscribe."
- **The map (LN21, LN22, LN23).** Each floor's plan, taken off the wall of its guard post, marked room by room in
  grease pencil by the guards before they ran. The whole floor is on it from the first look: every way across and the
  kind of every stop. The key has six plain words (Fight, Hard fight, Unknown, Stores, Rest, Shop), and the boss is
  drawn at the stair up. The Beast plots his course in chalk, and the player can draw on it first.
- **What is this game's own on that map.** Every Keter (a hard fight) left loose on a floor goes up the stairs ahead
  of him and is at the front gate at the end, in the queue and in the Porter's fight. Each floor narrows to two
  landmarks where the spine plays. Rest is any empty cell; the shop is a stair down to Nan in Cell One.
- **Who is afraid of him (LN19).** Every horror in the Site, the biggest most of all; only the Porter is not. Each
  act's spine has one exchange that every run meets: the Counting Man found ("One hundred! Found you!"), then hiding
  under its bunk ("Found you!" "Not again."); the yard running for the gate at his voice, and the thing at the back of
  the queue ("It's him. Please let me go next."). Five new pool pieces carry more: *The Bottom Stair*, *The Vent*,
  *Lab Six* (now a cold open), *Every Warning* and *The Flagpole*.

## Carried, changed and dropped

The draft's section 14 is the table. In short:

- **Carried as written.** The hook sentence, the title, the Porter and "After you.", the three acts, their bosses and
  every reason read before each fight, *Day One*, Ruth, Nan and Gus, the book, the Beast's voice, LN12's lines, the
  seams' order and closes, and every pool piece but those named below. The owner did not fault them, and BRIEF 5.27
  says they stand.
- **Dropped.** The fire plan that showed only the doors in reach (LN21 to LN23 replace it). "The big things fear
  nothing" (LN19).
- **Changed.** "Every door walked past goes up ahead" became "every Keter left loose goes up ahead": on a plan that
  shows every room, any route leaves most rooms, so a cost on every one would be no choice. Home as one service in
  place of a door became rest in any empty cell and a shop down a stair, because the owner's own list of kinds names a
  shop. *Shut Out* moved off his cell to the plan's second row, since there is no cell to climb into once the plan is
  taken. The Counting Man's fear moved from "losing count" to "being found". *Lab Rats* went to the pool for *Lab Six*.
  Ruth's Act 2 home line was cut and Nan's moved to her shop, to keep that scene at its old length with the Counting
  Man's two lines in it. *The Guard Post* piece became *The Barricade*, because the guard post is where the plan
  hangs. *Lab Four*'s close now says "every one you caught", so its follow-up's "got away from you" is true (the last
  round's open item).

## Checks run

- `belongs.py check` on the draft: exit 0. It first flagged a source address that held the reference's title; the
  citation now names the site and the page instead.
- `entries.py check` on the draft: exit 0.
- Every name against the SCP Wiki's entry titles: 10,388 titles read on 2026-12-10 from the series I to X index pages
  and the joke list, into this seat's scratch folder (`T2/r4/p0/draft-1/titles.tsv`). Two names were changed: "The
  Water Tower" is entry 2646's whole title, and "The Archive" sits inside three titles.
- The three titles by web search on 2026-12-10: no game, film or book of any of them.
- The reference's reasons are quoted from its makers: Anthony Giovannetti in Game Developer's *Road to the IGF*
  interview, and Casey Yano on the page of his episode of Justin Gary's *Think Like A Game Designer*.
- `pnpm yard check --stage T2 --game beast` in the lane: 16 of 16 pass. The gate reads the bible, which a draft does
  not change, so this says the lane is no worse, not that the draft is right.

## Asks

- Filed `T2-titles-list` to the harness: beast's research keeps no titles list, so the titles check that unit HM
  added asks this game nothing.
- The plan's run layer waits on `T2-site-plan` (to the harness, open, filed this round by another seat). It already
  asks for every part this draft needs: rows of rooms, every kind shown from the start, landmarks every path passes,
  scenes at a row, a drawn route, and a flag on rooms left of one kind for the gate fight. A second ask would only
  repeat it.

## Late notes

Read at the start, at each append to the notes, and before finishing: LN6 to LN24, 19 rows, with none added while the
seat worked. The result's `late_notes` lists each row.

## Done, and open

Done: the story, whole, in one draft, with its screen list, names checked and the decisions listed for the owner in
its section 13.

Open:
- The plan's run layer is not in the core or the shell (`T2-site-plan`).
- No titles list holds this game's names (`T2-titles-list`).
- Every new line has been read aloud only by its writer. T7's cold read is its first test.
- That no wiki entry already has "every camera turns to it" rests on one web search.
