# W1 r2 p0: looker-first-timer

The lens: a first-time player who has read nothing. I read only the wiki's front page (`index.html` and the Quick start
it leads to, `differ.html`), played Act 1 in the text game on Hard, and counted the rules that surprised me. After the
play I read the wiki's own pages only to place each finding.

- Wiki: built from the lane at its head (eec6c61c8) with `pnpm wiki:build --game beast --out <the seat's scratch>/site`.
  All 13 build checks passed: 356 pages, 27 of 27 rules covered, 57 of 57 examples passing, 47 of 47 statements over
  400 seeds, 26,257 links resolving. The Quick start is 682 words, under `front-page.words`.
- Play: `pnpm play --game beast --hard --seed 1000143` (dev pool). Every command is in the seat's scratch
  (`cmds.txt`, `run.jsonl`). I won Act 1: 10 fights, 2 rests, no shop. I took the Hard fight A Thousand Eyes (9d) and
  beat The Counting Man on turn 5 at 4/70 health. I stopped on Act 2's first screen.

## Surprises: 1, against `front-page.surprises` at most 2

The line is `front-page.surprises` in `yard/harness/targets.ts` (first-timer, Hard). I count a surprise when a rule I
met in Act 1 is missing from the front page, or the front page says otherwise, and the rule changed an outcome or acted
when I could not predict it. I did not count what the screen explained when it appeared.

1. **A Hard fight I could not reach was sent to the front gate.** Item 12 says "If you go past a Hard fight on the
   map". From 6a I took 7c, whose only way on is 8d. On reaching 8d the game printed "you went past the Hard fight with
   The Hall Monitor in it, and it has gone on ahead of you to the front gate". The Hall Monitor was at 8a, and only 7a
   leads there. So passing counts every Hard fight on a row where you take another stop, reachable or not. The fight
   page says this exactly ("If you go past its stop and take another on the same row", `cases/beast-monitor.html`).
   The front page does not. On this seed's map no route takes all three of Act 1's Hard fights (7b, 8a, 9d). The most
   any route takes is 7b and 9d. To see it again: seed 1000143 on Hard, take 2a, 3a, then 7c from 6a.

Not counted:

- Things the screen told when I met them: more things coming in when a room is cleared, fight bonuses, the Counted
  note, "Creeped Out lands on ...", the dare's line, "No card in your deck reads Hype yet", the big noise line, and
  Buffering's text.
- The heal at the end of the act (59, to 63/70). The front page says only "Your health carries over", and the manual
  gives 90% on Hard. A boss heal is standard in the genre, and the front page says most of the game will be familiar.

Everything else on the front page held exactly in play:

- Fright reaching nerve, and the thing running in after the card.
- Loud landing on its own target and on the cage.
- Panic adding push, and calm taking it off.
- Holding the door at 2 a bar (4 for 2 short, 8 for 4 short).
- The cell taking every bar, and an empty cage keeping its bars.
- Prize money by the square of the head count (5 = 4 + 1).
- The dare paying 15 for three in one door, and Creeped Out landing with the first card.
- The first hand holding Duck in all 11 fights.

The changes since round 1 cleared all four of round 1's surprises. Items 11 and 12 covered the big noise, Hype,
Creeped Out and the Hard fight sent ahead. Item 3 is now right about Quiet cards.

## Findings for the fixer

Worst first. Each says where it shows.

1. **The front page leads with no picture, and the build counts pointer files as pictures** (L101).
   - In this lane, `art-runs/yard-beast/final/gloss/` holds Git LFS pointers, not pictures.
   - `fillPictures` in `yard/packages/wiki/src/pictures.ts` takes any `.png` or `.webp` by its name and never reads its
     bytes.
   - The built site's `art/` folder holds 25 files. Every one is a 130-byte text pointer ("version
     https://git-lfs.github.com/spec/v1"). 556 of the site's 7,033 frames have a `src` that points at one of them.
   - In a browser, the page's script (`dropBroken`) removes each such source. So `index.html` shows 16 empty frames
     (Cards, Enemies, Trophies, Fights) and no picture. The screenshot is in the seat's scratch (`shots/index.png`).
   - Round 1's gate table says "25 finals fill 556 frames". On this machine none of those frames shows a picture.
   - To see it: build as above, then run `file site/art/*`.
   - Wanted: the build tells a pointer from a picture and says in its report how many finals are pointers and how to
     fetch them. Otherwise a hosted build ships with no pictures and no warning.
2. **Front page item 12 leaves out the row rule** (surprise 1). Wanted: "If you take another stop on a Hard fight's
   row, its thing goes on ahead ...", as the fight pages say it.
3. **"Hard" names both a role and a difficulty on the fight pages, beside the wrong figure** (LN450, LN4001). The
   enemy tile on `cases/beast-eyes.html` reads "Hard · 29 nerve left", and on Hard the thing had 32. The tile on
   `cases/beast-boss.html` reads "Boss · 68 nerve left", and on Hard he had 75. A player on Hard reads "Hard · 29" as
   the Hard figure. The enemy page has it right ("68; on Hard 75", `enemies/beast-counting.html`). The tile also says
   "nerve left" for a full nerve. The front page makes nerve the line that Fright rises to.
4. **Front page item 8 says "A fight is won when the last thing is shut in."** In The Laundry I shut in the room's
   last moth and the fight went on ("The room is cleared: more come in."). The fight page ("More come in") and the
   screen both say it, so I did not count it. The item is still not exact.
5. **The basics name "Stores" and never say what it is.** They also leave out Unknown stops, and on my map 8 of the 22
   stops were Unknown. Only the map's Ahead line ("Stores, a trophy") and the manual ("A Stores stop holds no fight: it
   offers a choice of 2 trophies") explain Stores. No stop kind in that line is a link with a tooltip (L103).
6. **Item 9: "and 3 more for each dare still open when you took it."** The "it" can be read as the forfeit. The
   Barricade page's example (7, then 10 beside it, then 13 beside both) shows the meaning. Wanted: "for each other dare
   open when you played this one".
7. **Rule labels read "Rules 4", "Rules 10" and "Rules 19"** where they name one rule.
8. **Words the wiki cannot mend.** Each belongs to another lane, so each needs an ask, not an edit:
   - **The Barricade's tip (gameplay).** "It pays a tip: the plan names the Fight nearest ahead", then "The plan now
     names the Fight ahead: The Drains." (`yard/games/beast/mechanics/cage/steps.ts` lines 137 and 155). The screen
     calls the map "Map", and the wiki page says "the map names". The tip named 5a, the only stop ahead of 4a. The game
     then walked into 5a without showing the map (LN676's walk-in). I paid 3 prize money and saw nothing for it.
   - **The text game's title (harness).** The text game opens on "HYPERDRAFT YARD, beast-probe."
     `yard/packages/protocol/bin/play.ts` prints `content.name`, and `yard/games/beast/content/index.ts` sets it to
     "beast-probe". The cover and the wiki say "Everybody Back In".
   - **Things are numbered by slot (harness).** Cell Nine had "Drain Hands 2" and "Drain Hands 3" with no 1, and the
     boss fight had "Hall Moth 2" and "Hall Moth 3". In the first fight the actions say "Hall Moth 3" where the enemy
     line says "Hall Moth".
   - **Nan's lines (gameplay).** Day 1 offers "Nan has kept these for sixty years. Take one:" before Nan is introduced.
     On day 2, after the trophy is taken, she says "I've kept these for sixty years. Take one."

Still seen, and already asked in round 1:

- "[scene/a1-close]" and "[scene/a2-open]" are printed before the lines. This waits on W1-rule-words.
- "Not in the fight: Ruth." appears in every fight with no reason given. This waits on W1-shell-words.
- "Window: empty" appears in every fight. This waits on W1-shell-words.
- The credits page puts the 3.0 "same licence" lines above the 4.0 Licence part. This waits on W1-drawer-notice.

Seen and owned elsewhere:

- From 3a, 4a, 5a and 7c the game walked into the next stop without showing the map. Act 2 also opened straight into
  a fight. This is LN676 (A5) and `story.seams` (LN667, A6).

## The owner's rows, through this lens

- L51, L104: there is a manual, and the Cards page shows every card. The fight pages I checked against play (The
  Laundry, The Barricade, The Hall Monitor, The Counting Man) say what I met: the bonus, more coming in, reach and pay.
- L54, LN4001:
  - The Counting Man's enemy page states his count, and it held in play: 6, then 9, 6x2, 17 and 10.
  - The fight pages' tiles give the Regular nerve under a "Hard" or "Boss" label (finding 3).
- L101: no picture shows in this build. The frames with a source point at LFS pointers (finding 1), and the rest wait
  on W1-wiki-standins.
- L103, LN473, LN496, LN536, LN537:
  - On the Quick start, every rule word is a link with a tip to its glossary entry, including big noise, Hype and
    Creeped Out.
  - In a browser, hovering "big noise" opened its tip: "The Loud of every card of Loud 3 or more played this turn, as
    it landed, added up." The screenshot is in the seat's scratch (`shots/differ-hover-big-noise-2.png`).
  - The stop kinds are not links (finding 5).
  - The screen's half waits on W1-client-terms.
- B5.26-licence, LN231: every page's foot links the credits. The credits page lists the SCP Wiki, SCP-3125 by qntm and
  the seven music beds, and says 4.0 in its Licence part. The 3.0 line waits on W1-drawer-notice.
- L84: what I met in Act 1's fights is on their pages. What a passed Hard fight costs is right on the fight page and
  short on the front page (finding 2).
- L112: open. The manual's "The starter deck" section gives the deck and says that no reward offers a starter card.
  The front page neither names nor links the deck.
- LN494, LN534, B5.14-tone: the front page's sentences are plain. None stacks clauses or ends on a made-up saying.
  Item 9 is the densest (finding 6).
- LN495: the cards I met explain Spooked, Starstruck and On Camera in their text, and not Creeped Out. The row allows
  either, so I call it no defect.

## Done and open

Done:

- I read the front page alone, played Act 1 on Hard, and counted 1 surprise against the line of 2.
- Each finding says where it shows and how to see it again.

Open:

- Findings 1 to 8 are the fixer's. Finding 1 is in this lane's generator. Finding 8's items need asks to gameplay and
  the harness.
- I filed no ask, because my paths are this report and my notes.
- The pictures (W1-wiki-standins, W1-pages-source), the screen's terms (W1-client-terms), the credits' 3.0 line
  (W1-drawer-notice) and the printed words (W1-rule-words, W1-shell-words) wait on asks already filed.
