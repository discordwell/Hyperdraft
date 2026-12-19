# T2 r2 p0, draft-3: the story, one draft

The draft is `docs/yard/only-skating/story/draft-3.md` in the gameplay lane, uncommitted. It replaces this seat's
round 1 draft at that path. I wrote no other path in the lane.

## The story in brief

- **Frame:** research 4.1, Frame 3, by seat number: rival dark gods who lend power and let a debt go for a big trick.
  The joke is the gods' boredom; the debt is played straight.
- **Title:** *Only Skating*, kept (LN309). Searched with *Consequences Are for Other People* and *The Oldest Pool* in
  English Wikipedia, Open Library and Steam: no work holds any of the three.
- **Hook:** skate across a grim far future at war to the oldest pool there is, with the army after your booty, the
  brutes after a meal, an ancient collector who wants you off his ground, and the dark gods selling power that never
  ends well, unless you land a trick as big as a 720. "As big as" because the 720 is the owner's example of a top
  trick, one of several (LN522, LN523).
- **Carried from round 1:** Scuff, Wheels, Velvet (the gods' salesman, who asked never to fall and so never lands),
  Nibs, Sergeant Tolley, Colonel Grimshaw, Suet the Cook, Lord Alabaster and the Attendants; the three acts; the
  fifteen parties; the zine as the run page; the turn ("I can't, kid"); the ending read by a fact of the run. The
  owner faulted the words, not these.
- **Every line written again.** 124 lines and 960 words where round 1's bible had 176 and 1,504. Every way out of a
  fight is a picture but two; the zine's notes on every spot are cut; the gods speak in lower case, like his line. A
  census of the shapes LN494 names (clauses stacked on "and", a made-up saying, three short beats) finds 7, 7 and 7 in
  round 1's lines and 0, 0 and 0 in this draft's. Section 7.3 shows the worst old lines beside what replaced them.
- **Round 1's referee findings mended:** one drop into the pool, as the last boss opens (finding 2); Nibs's board
  breaks, never hers (finding 1); the armoured knights ride up on the lifted square and are a hard fight in the dome
  (finding 4, LN281); three hard fights an act, and Act 2's tip points at a real fight (finding 9).
- **The new rules in the world:** an Ultimate of any kind lets a debt go, the 720 being spin's, and the gods say the
  owner's line at each one (LN498, LN509, LN533). Wheels names both ways out in Act 2, in talk. Nothing hangs on a
  ride losing the line (LN501).
- **The late look rows:** the world is written for a dark, heavy look whose colours are T6's (LN518, LN526), and every
  party fights with a weapon of its kind: the Attendants' brooms, the brutes' forks and the Sisters' door are gone
  (LN520, LN524).

## Checked

- **Names:** `belongs.py check` over the whole draft exits 0, and over its fifteen proper names one by one. The owner's
  parties are named by role in the draft, so the theme's own names appear nowhere in it.
- **New names searched** in Open Library and Steam, and in Wikipedia and Wikidata where they answered (both refused
  most requests with a rate limit). Nothing found for *The Shrine of Wheels*, *The Unbending, Kept*, *The Whole
  Section* or *The Famous Stairs*; cookbooks for *The Cook's Kitchen* and a book for *the Carver*, both plain nouns;
  many works for "Ultimate", the owner's word. `names/searched.json` is the research's file, so I left it alone; the
  synthesis searches the names the bible takes with `names.py search` (LN358).
- **The census** is a script in this seat's scratch. It reads words, not meaning; I read every line aloud as well.
- **The stage's gate** was not run. Its checks read `bible/story.ts` and `bible/screens.json`, which the synthesis
  writes; this draft writes neither.

## Late notes

Read at the start (LN257 to LN504), again at each note (LN509 to LN515 came in), and before finishing (LN516 to LN533
came in). Each row is in the result, taken or not mine.

## Done

The story whole: hook, title, villain and why each boss falls, the cast, the world act by act, the run between fights,
the spine and pool of each act with every line, the tease, three sample runs, the intro, both seams, the ending and the
loss, the strings, the screen list against both parity tables (39 lines), the names, the owner's rows, and what was
carried, changed and dropped.

## Open

- The bible, the screen marks, the voice page and the hook in `game.json` are the synthesis's to write from the drafts.
- The names Wikimedia did not answer, and the cast names, wait for `names.py search`.
- Wheels's way-out line follows T3's answer to LN499 (whether an Ultimate needs an upgrade).
- The counts' sayings (`mechanics/line/counts.ts`, `mechanics/debt/observe.ts`) are offered plainer in section 10;
  those files are T3's and T4's.
- No reader who has not seen the plan has read these lines. The cold read does that at T7.
