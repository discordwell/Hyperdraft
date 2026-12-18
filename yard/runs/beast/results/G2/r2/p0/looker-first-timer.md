# G2 r2 p0: looker-first-timer

Stage G2 (screens on fixtures) of `beast`, round 2, part 0. Lens: a first-time player who has read nothing. I fix
nothing. Notes: `run/notes/G2-r2p0-looker-first-timer.md`.

**Build played.** The graphics lane at `a3eed3557`, clean tree. Its built client (`build.json` "a3eed355"; no file under
`yard/games/beast/`, `yard/packages/shell/src` or `yard/packages/core/src` is newer) was copied to the seat's scratch and
served from the trunk's play server. I played it by mouse in a headless browser held in the browser slot. I wrote nothing
in the lane. The browser and the server are closed.

- **Run 1, Regular, 1280 by 720: won at 33 of 70.** The cover, the intro, Act 1 whole: 8 fights (one Hard), Nan's
  trophy, a shop (bought a card, took one out), two Rests (Ruth once, sleep once), the Stores, the Counting Man, the
  close, the end card, Past Videos and The Book.
- **Run 2, Hard, 1024 by 768: one fight won, one begun.** The draw pile and deck drawers, Settings with NAMES on and
  off, and a resize sweep on a fight page (1024, 1440, 1920, 1100, 800, 1024).

Shots are in the seat's scratch (`pnpm yard stage scratch G2 --game beast --round r2 --part p0 --seat
looker-first-timer`), at `shots/NNN-*.png` in play order, crops at `crops/`. The page threw no console errors.

**In one line.** Act 1 plays through from the cover, and a fight reads by eye. Last round's fixes hold: Hype drawn,
Ruth's count, Nan's picture, the push chip's class, the rested panel, the plotted course. Three things still draw
something false or cut. A door on two draws two cells while it shuts. Peer Pressure's chip reads "50 times the push".
The Unboxing+'s words are cut in the hand. Walking past a Hard room still has no cost a player can name.

## Findings, worst first

1. **The first door of a fight shut on two draws two cells while it shuts** (worst 2; `B5.29-page-says`).
   - END TURN says "The door shuts on two: one cell, out of the fight".
   - Through the door's beat, a cell is drawn round each thing at its own place. One wide cell appears only after the
     hits.
   - The cage plate keeps its bars, push and short chip through the beat, though "the cell takes every bar".
   - To see it again: shut one door on two things as the fight's first door, with things left.
     - Row 6 (chair and Drain Hands): shot 084, `shots/sheet-two.png`.
     - Cell Nine (rats and Drain Hands): `shots/sheet-c9d.png`. One cell shows at shots 090 and 138.
   - Cause, as I read it: `yard/games/beast/client/table.tsx` `cellGroups`. When the page's observation has no
     `cellHeads` yet (no door shut this fight), the last line splits the caught into one cell each
     (`heads.length === 0 ? caged.slice(at).map((u) => [u])`). Its own comment says that part is one cell.
   - Last round's regression test does not cover a first door.
2. **Peer Pressure's narrow face reads "✸ 50 × →|"** (worst 2; `B5.29-page-says`).
   - The card frightens by half the push. A first-timer reads the chip as fifty times the push.
   - It shows wherever a face is drawn without its words: the shop's take-out grid (shot 069, `crops/069-deckrow2.png`)
     and the deck drawer.
   - The narrow hand card uses the same chips (`NarrowCard`).
   - Cause: `yard/games/beast/mechanics/cage/cards.ts` gives `scareByPush` 50, a percentage. `NumberChip` in
     `yard/games/beast/client/fight.tsx` draws it as a number with "×".
3. **The Unboxing+'s words are cut in the hand at 1280 by 720** (worst 2; `L140`).
   - "Frighten a thing 9, and 3 more for each Hype. Loud 1." runs past both sides of its box: the "9" and the "e" of
     "each" are cut on the left, the "r" of "for" on the right.
   - The name "THE UNBOXING" touches the left edge (shot 078, `crops/078-unboxing.png`). The card fit before Ruth
     made it better.
   - The hover gives the whole text, but the card in the hand does not.
   - `screen.clipping` passed. No frame holds this face in a hand of five at this size.
4. **Walking past a Hard room has no cost a player can name** (worst 2; `LN22`, `LN172`).
   - Every stop on row 7 says it "walks past" one to three hard fights: "what is in them gets out and waits further
     on" (shot 094).
   - The bar then shows ↑2: "What was in it got out, and is waiting further on."
   - No page says where. In this build the run ends after Act 1 ("The run is won", shot 166), and nothing I walked past
     came back.
   - The flag's own meaning names the place: "climbs the stairs ahead of you to the front gate"
     (`yard/games/beast/content/fights.ts`). The hover and the bar drop it (`yard/games/beast/client/behind.ts`
     `walksPast`).
   - A route a player plots by this warning is weighed against nothing.
   - The thing's return belongs to Act 3 (ask `T5-walked-hard`). The page can say where it waits now.
5. **The days on a door still have no job** (worst 2; `LN171`, ask `T7-days-job`).
   - LOCKED UP says only what raises them: "You chalk a day on its door for each row of the plan you climb."
   - After the run, I can say what raises them, not why I would want them higher.
6. **A face drawn without its words misreads three cards** (worst 1).
   - Buffering's face is blank: no number, no glyph row, no words. Seen in the draw pile drawer (shot 173) and the
     deck drawer (shot 193).
   - "PEER PRES-SURE" and "THE UNBO-XING" are broken mid-word in the shop's take-out grid (shot 069).
   - Turn It Up shows only "🔥3 🔈1" and drops "draw a card for every 4 Hype".
7. **Hype's hover leaves out what Turn It Up does with it** (worst 1). It says "The cards that name it turn it into
   Fright, bars or Block". Turn It Up turns it into cards drawn (shot 060's hover).
8. **A won fight's prize money comes with no line on the page** (worst 1).
   - The money rises on the reward page with no word of how much or why: 20 to 29 for a door of three (shot 024).
   - "Your cells pay 9 prize money: each pays the square of its head count" is in the live region alone.
   - The bar's hover says "more the more it holds". That is the reason to shut many things in one door, and a
     first-timer meets it only by hovering the bar.
9. **The starter cards carry no rarity mark** (worst 1).
   - Put Up Bars, Duck, Surprise! and Hello, Everybody! have no pin. Every card won has one (grey, blue, pink).
   - The brief's affordance is "every card face carries its rarity mark".
10. **The Unknown room is a fight, and the screen list says no one fights in it** (worst 1).
    - The map says "A fight with one or two things in it", and the game deals one (`yard/games/beast/content/map.ts`
      `odd`).
    - `yard/games/beast/bible/screens.json` marks the Event screen `changed`: "with nobody to fight in it: a person, a
      find, or a thing that wants to be shut in".
    - A player is not misled, but the Event screen is never met in play.

## Carried, still there (each has its ask)

- **Nan is offered before she is met.** "Nan has kept these for sixty years" comes before the scene that says "This is
  Nan" (shots 025, 026; ask `T4-nan-order`). The same three trophies came in both runs (shot 177; ask `A3-nan-draw`,
  LN364).
- **Hard's curse names Nan on the first fight.** Buffering reads "Nan never takes it out" (shot 174; ask
  `G2-curse-nan`).
- **Pages go on with no map seen.** I saw it three times:
  - from the shop to the Rest (shot 072)
  - from Ruth's third card straight into row 6's scene, with no word that the three were made better (shot 075)
  - from the Stores into Cell Nine's scene (shot 127)

  Each was the only way on. The way taken is drawn the next time the map shows. Ask `T7-map-skipped`.
- **After a won run, CONTINUE replays the act's close** (shot 169; ask `T7-continue-won`).
- **The Tenant's man.** The caption says "This man's been reading the paper in his cell for eleven years". The only
  men drawn are the fallen staff on the floor. The win says "he waved" (shots 031, 042).
- **LN402.** "A Prize Nobody Asked For" is dealt and held in the hand on fight pages, wrapped on two lines (shots 090,
  142). The rename to four words is in A3's lane (ask `A3-card-renames`, to this lane).
- **LN399.** Selfie's Starstruck chip is a star with no count (`crops/181-starstruck.png`). To a person it reads fine:
  the chip is on or off, and the intent already shows the softer hit (3). The gate's fault waits on ask
  `T7-onoff-starstruck`.
- **The tooltip left over the hand** (ask `G2-tip-stuck`). I did not meet it this round. No card in my 1024 hands drew a
  card.

## What reads well

- **Plotting a course.** Clicking a far stop draws a dashed route to it, and the route stays through the fights. With
  it the tangled corridors of rows 2 to 3 and 7 to 9 can be planned (shots 030, 095). Without it, the bundles of side
  by side lines are hard to follow (ask `G2-map-fan`).
- **The aim preview reads by eye.** It shows the Fright to come and the check mark of a thing that runs in. It shows
  the push and the short chip, and HOLD DOOR with its price only when it applies (shot 079).
- **Every count I pointed at said its job.** Every enemy's hover gives its moves in order. A hidden move says "its
  intent shows once you aim a card at it", and END TURN's forecast says "it may be more".
- **Last round's fixes hold.** Hype is drawn from The Biscuit Tin with a hover that says nothing reads it yet. Ruth's
  page counts down ("Make two more better", "Skip the rest"). Nan sits in her armchair on both her pages. The push chip
  names the class. The rested panel shows his health and GO ON. A cell of two stands as one wide cell after the door.
- **The shop says what a click does.** Buying, picking a card to take out, and "Then nothing here is left that you can
  pay for, so your visit ends" are all clear.
- **The resize sweep showed no pop, jump or blank.** Between 150 ms and 1.35 s after each resize, 2.8 to 4.3 percent of
  the pixels changed, all inside the stage: its idle. At 800 by 600 every control fits.
- **Settings offers one tuning.** Its NAMES toggle, off by default, writes Bars, Push, Hit, Loud, Draw, Discard and
  Used up under the glyphs (shot 195).

## LN185 (3): what each count does, before and after

**Before**, on fight 1 at rest with no tip hovered. I had read the late notes and last round's first-timer and fixer
reports, and none of the game's documents.

- **Bars:** "Put up 6 bars" and the plate "▥ 0 / →| 0". I guessed it was how strong the cage is.
- **A thing's Fright:** "0/8" under each moth. I guessed that something happens at 8.
- **Hype, the pot, the days on the door:** nowhere on the fight page.

**After** the Regular run, with the tips read in play:

- **Bars:** clear. They must cover the push, or the door costs 2 health a bar short, or the cage bursts. They stay up
  while the cage is empty, and the cell takes them all. I want more for a bigger push: the boss pushed 24.
- **Fright:** clear. Full, the thing runs into the cage. Past its nerve, it is panic and pushes harder until Duck calms
  it. I want it exactly at the nerve.
- **Hype:** clear, and drawn from the first fight after The Biscuit Tin. I want it higher for The Unboxing (3 more
  Fright for each) and Turn It Up (a card for every 4).
- **The pot:** not in this build.
- **The days:** I can say what raises them, a row climbed. I cannot say what they do (finding 5).

## Done and open

Done:

- Act 1 played through on Regular at 1280 by 720, from the cover to the end card, Past Videos and The Book.
- A Hard fight won and a second begun at 1024 by 768.
- The drawers, Settings and a resize sweep, checked.
- The LN185 (3) readings, before and after.
- The browser and the play server are closed.

Open, worst first:

- Findings 1 to 3 and 6 to 9 are this lane's client.
- Finding 4 is the client's words, beside ask `T5-walked-hard`.
- Finding 5 waits on ask `T7-days-job`. Finding 10 is the screen list's or the map's rules (gameplay).
- The carried items wait on their asks.
- The gate's three failing checks (`screen.clipping`, `screen.glyphs`, `screen.installed-card-seen`) wait on the
  harness asks `T7-name-slack`, `T7-onoff-starstruck` and `T7-moment-installed`, as `run/verdicts/G2.json` stands.
