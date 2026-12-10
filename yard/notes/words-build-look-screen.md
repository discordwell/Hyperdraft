# Her Mark, the words build: the screens, looked at

Build: `art-runs/yard-noir/review/play-build-words` (yard-words-build 0656ce6dc, art B-frozen-words3), served on port 4961.
Browser: Playwright Chromium. Every move was a mouse click or drag on screen coordinates. Fresh profiles were empty
browser contexts. Working notes: `notes/words-build-look-screen.notes.md`. All screenshots are in
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/` (git-ignored).

What I played:
- **Run 1**, new profile, 1440x900, Regular. Title, intro, Her Room, Cigar Box, Big Sal (elite), Ragman's Cart, a rest,
  Water Tower, Pier Nine, then Twelve Dollars (elite) on day 8. I ended the turn into the kill warning on purpose.
  After that: Room 9, the summary, and AGAIN, FROM THE TOP.
- **Run 2**, same profile, 1440x900. Night Court, Tar Street, Wine Cellar, the Pawnshop, Ashworth Study, Sorkin, rests,
  the Jungle, Coffee in the Jungle, then the Ragman's Vault boss, the boss rewards, the Act 1 close, the seam, and the
  first frame of Act 2.
  - From day 9, my plain autopilot kept dying, so I raised HP through `?hooks=1` `__yard.loadSave` to finish the act.
    That call rewrites the client profile, so anything "shown once a profile" after day 9 of run 2 proves nothing.
    The fights from there on are no balance verdict.
- **1024x768**, a second new profile. Title, intro and days 1 to 3 (Her Room, The Fire Bell, The Brakeman's Tab). I
  died on day 3 and saw Room 9 and the summary. Then a second run on that profile to day 2, where I opened the office's
  folder and notebook and looked into the Pawnshop.

I read every screen's drawn text from the DOM (font size, angle, box), not only from the pictures. Fights after the
first few were played quickly: a script I wrote clicked the cards by mouse. Every lead, reward, rest and shop choice
was mine.

## Verdict

The faces-beside-lines idea mostly landed on the case closes that have a painted picture: Lottie, Sal's ledger, the
letter, the clipping and the seam's book read with almost no words. Everywhere else the game still explains itself in
sentences. Tilted typewriter notes over the map and over the case strip, third-person lead blurbs beside someone's
face, a six-row word table on every lethal end turn, a log that reads like a debugger, and a Pawnshop of paragraphs.
Two things are plainly broken: the pawnbroker's speech box prints empty quote marks, and the log traps a mouse player.
The owner would call the notes and the blurbs claudeslop on sight.

## Findings, worst first

1. **Tutorial notes in typewriter strips, laid over the game.** These are sentences that explain the interface. They
   are tilted -2°, on paper strips, over the busy map and over the case's objective strip. Several cover the tile they
   describe.
   - "Press the map to go out." (office, day 1 of a profile):
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/836-s-office-d2.png`
   - "Each pin is a lead. You can follow one a day." and "Leads ringed in red are harder and pay a relic.":
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/125-map-d2-4.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/849-s-map-d3.png`
   - "Both pins lead to the same case, so you can only follow one." The red string between the pins already says it:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/638-r2-d4-map.png`
   - "This one is optional. It pays if you fill it." lies across the third objective tile:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/851-s-brake-in.png`
   - "Close the case before this fills." (study and Sorkin):
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/645-r2-study-in.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/654-r2-sorkin-in.png`
   - "Fill the steps to close the case." lies across tiles 2 and 3 of the boss's strip:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/698-r2-d12-0.png`
   - The office's hover tip "Today's leads / Follow one, or go out to the map." is the same thing.

2. **The pawnbroker's speech box is empty.** It shows `“”` (two quote marks, `p.host-line.rosa-line`), and under it an
   empty dashed box with a $ sign. This is a face beside a line with no line, on both profiles and at both sizes.
   - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/639-r2-pawnshop.png`
   - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/874-s2-pawnshop-look.png`

3. **The lead blurbs are narrator text beside a bringer's face.** The face says it is someone speaking. The words are a
   synopsis.
   - "The brakeman at the yards saw something under the water tower. He's been drunk ever since." (the face in the
     corner is the brakeman or his barman):
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/850-s-lead-brakeman.png`
   - "The Ragman's people pawn at Abe Sorkin's, and somebody's been in his back room." (beside the landlady):
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/872-s2-folder.png`
   - "A widow wants her husband's good coat back. The Ragman's pickers took it off his body on Pier Nine.":
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/270-lead-cart.png`
   - Hovering a pin shows narrator text with no face: "Every Friday two hoods clean out the cigar box at the newsstand
     on Ninth.":
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/126-hover-cigar.png`
   - The casebook repeats every blurb in typewriter beside 40 px faces, about 95 words:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/311-casebook.png`

4. **One case wears two names.** The lead's title and the case name on the fight and its receipt differ. Across runs,
   the same case is offered under different titles.
   - "The Cigar Box" becomes "NINTH STREET SHAKEDOWN" on the fight and receipt (run 1). In run 2 and at 1024 the lead
     itself is titled "Ninth Street Shakedown":
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/127-lead-cigar.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/162-close2-5.png`
   - "The Fire Bell" becomes "SMOKE OVER TAR STREET":
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/839-s-lead-firebell.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/845-s-fire-close-3.png`
   - "The Brakeman's Tab" becomes "Chalk on the Water Tower", which in run 1 was the lead's own title:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/851-s-brake-in.png`

5. **The log traps a mouse player.** It opens scrolled to the bottom. Its only ✕ sits 3,584 px up inside its own
   scroll. The panel covers the Log and Menu buttons and END TURN. Clicking outside it does nothing; only Esc gets out.
   Its lines read like a debugger: "DAY 8 · PLAY GUMSHOE #10 -> THE PEACOAT 3", "The Peacoat: The Peacoat 3 has 9
   Grit.", "1 Floor wild lost: no step could take it."
   - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/497-log.png`
   - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/499-after-outside-click.png`

6. **Faces that are wrong, cropped or missing.**
   - **The Peacoat's bubble face** is an empty circle with a sliver of face at its right edge. His tell chip has the
     same crop:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/458-twelve-in-6.png`
   - **Big Sal's bubble face** is cut at the brow. The fedora is gone and he reads as a bald stranger beside the hatted
     Sal on stage:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/193-sal-in-11.png`
   - **Sorkin's bubble** has his face, but its tail points at a black waiting silhouette that stands in front of him.
     Sorkin is hidden behind it:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/654-r2-sorkin-in.png`
   - **The seam speaks Ida's and Dot's lines as captions** with a name in capitals and no face. One beat earlier,
     Augie's line stood beside his portrait:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/771-r2-seam3-13.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/773-r2-seam3-15.png`
   - **Two faces for one lead.** The map pin shows one person and the lead card's corner another: Pier Nine's pin is
     an old harbor man and its card the brakeman; the Fire Bell's pin is Lottie and its card a shouting runner.
     - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/396-lead-packard.png`
     - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/839-s-lead-firebell.png`
   - **Speakers who are not in the picture.** The desk sergeant opens Night Court from a bubble in the corner. The
     brakeman talks with no figure on stage. The inspector in Room 9 talks over an empty chair:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/582-run2-intro-15.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/851-s-brake-in.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/528-dead-13.png`
   - **The Ragman's Cart pin face** is a dark green smear. No face reads:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/180-map-d3.png`

7. **Screens that still exist only to carry a line or hold one click.**
   - **Closes with no painted picture.** Each is a dimmed stage plate, a face, one line, and a next-lead row with no
     verb. The page is there for the sentence.
     - Cigar Box: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/168-close2b-5.png`
     - Night Court: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/610-r2-close1-5.png`
     - Sorkin (30 words): `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/658-r2-sorkin-close-3.png`
   - **Room 9:** one line and GO ON:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/528-dead-13.png`
   - **Rest:** pressing the cot opens a zoomed confirm with REST and BACK:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/324-rest-11.png`
   - **The casebook in a fight:** "CASEBOOK 0 / Nothing yet. When you learn something that changes a later case, it goes
     here.":
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/854-s-casebook.png`
   - **Today's leads:** a second way to follow the same leads, 80 words of blurbs:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/872-s2-folder.png`
   - **The day-off pictures** (Augie asleep, the pawnbroker) have no words but still wait for a click:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/338-rested-13.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/641-r2-after-shop.png`

8. **Words on every lethal or empty end turn.**
   - The pennant squeezes "THIS KILLS YOU. PRESS AGAIN" into 18 px, tilted -3°. Beside it opens a six-row table: "AT
     THE END OF THIS TURN / SPEND / CASE / HAND / THEN / YOU", about 40 words. At 1024 the table covers the third
     enemy and its HP:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/514-death-13.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/853-s-brake-reward.png`
   - Ending a turn without spending asks "End without spending? Your hand is discarded." with BACK and END ANYWAY:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/815-s-reward1.png`

9. **The office arrivals do not read without a page.** None has a hover or a click. Nothing says which lead each one
   brought.
   - **The telephone** is ringing marks on the phone and nothing more:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/392-office-d7-9.png`
   - At 1024 on day 2, the ringing marks sit around the window's boot sign, so the cobbler's sign seems to ring. It is
     probably the Fire Bell:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/836-s-office-d2.png`
   - **The card in the door** is a blank white card until you hover it. The hover shows Sal's card large and reads
     well. Clicking it does nothing:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/846-s-office-d3.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/847-s-hover-door.png`
   - **The face at the glass** is an anonymous blur (the cobbler, a woman, the road kid). No name, no hover:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/265-office-d4-8.png`,
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/448-office-d8b-1.png`
   - **The chalk mark on the door and the crumpled note on the floor** have no hover either:
     `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/873-s2-notebook.png`
   - **The pin** is a red dot on the office's map painting. You cannot tell which pin is new.

10. **Set words too small, tilted or over a busy ground.**
    - **"INQUIRIES"** on the door glass is 8.5 px, mirrored, at 72% opacity, in every office.
    - **Sal's card** in the lead card's corner sets its words at roughly 6 to 8 px and tilts them:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/181-lead-sal.png`
    - **District names** are 12 to 13 px, three of them at 75% opacity, over the painted map:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/125-map-d2-4.png`
    - **The Pawnshop's relic plates** are grey paper paragraphs tilted -1°:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/639-r2-pawnshop.png`
    - **Her Room's found paper** is a sheet of grey bars. The thing the case found has no words to read:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/835-s-close1c-3.png`
    - **The dot rows** on the pins and lead cards have no label. In two cases the pin and its own card showed different
      dot counts (Cigar Box, Jungle), which I counted from crops:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/268-map-d4.png`,
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/269-lead-jungle.png`

11. **Overlaps, clipping and flashes.**
    - **Intro start:** a new run first flashes a grey, frozen, full fight screen, then black, then an empty bordered
      frame, before panel 1 paints:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/011-intro-0.png`,
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/784-s-intro-0.png`
    - **Intro pacing:** the panels autoplay at about 2 to 3.5 s each, including Ida's 25-word Dot line.
    - **A hand of six** overlaps and cuts rules text ("Deal 4 damage. Gain", "Appl"):
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/038-played-casefile.png`
    - **A selected card's PLAY ▲ and SPEND ▸** sit over the neighbouring card:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/037-click-casefile.png`
    - **Boss day:** pressing past Coffee in the Jungle's close drops straight into the vault fight. There is no office,
      no Ragman and no opening line, and an enemy info panel ("DEBTOR 8/8 NOW REPEATS WIKI") opens under the mouse. The
      Ragman first appears on turn 5:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/698-r2-d12-0.png`
    - **Waiting silhouettes** are drawn over Augie:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/370-tower-et3-4.png`
    - **A dashed placeholder box** covers the words of the "OUT PAST THE BULLS" tile. This was right after a hook
      load, so it may be mine:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/682-r2-hooked.png`
    - **The seam** holds about 2 s of black with only the top bar before ACT TWO:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/767-r2-seam3-9.png`
    - **The title picture** ends short and leaves an empty band (about 90 px at 1440, 190 px at 1024). At 1024 the
      office and map are letterboxed with dark bands:
      - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/782-s-title.png`
      - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/838-s-map-d2.png`
    - **The difficulty chooser:**
      - Coming from NEW RUN, the mouse lands on HARD, and HARD's tip covers REGULAR whole.
      - On the second visit the privacy line is gone and every button jumps up about 60 px, so the same click hits the
        stats row.
      - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/002-newrun.png`
      - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/867-s2-start.png`
    - **Settings** is 141 words. At 1440 its last row (PROLOGUE, SHOW NOTES AGAIN) sits on the fold:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/500-menu2.png`

12. **Rules words that carry nothing.**
    - Marked Bill reads "POCKET. PAIRED: gain 1 energy. SPENT: next turn, draw 1 card. EXHAUST.", four keywords on one
      card:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/296-cart-close-5.png`
    - Rubber Stamp says "The Floor gives you 2 wilds". No screen ever names the Floor:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/240-sal-kill-7.png`
    - Hovering a reward or shop card says "It goes into your deck." Every card does:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/249-hover-take.png`
    - The boss relic choice is three cream cards on a blank field, with no heading and no skip:
      `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/715-r2-boss-end.png`

## The questions, answered

- **A face beside every spoken line, and that person?**
  - Yes for the intro (Ida, then Augie), the painted closes, most fights' opening bubbles, the Notebook, and Room 9's
    inspector.
  - No for:
    - the Peacoat (empty circle) and Sal (cropped);
    - Sorkin (tail at the wrong figure);
    - the seam's Ida and Dot lines (no face);
    - the pawnbroker (a face with no line);
    - every lead blurb and pin tip (narrator words beside a face, or no face at all).
- **A portrait or close picture that crops its subject or words?**
  - Yes: the Peacoat and Sal bubbles, the Ragman's Cart pin, and Her Room's found paper (grey bars, no words).
  - Lead-card pictures are crops of stage plates. The Fire Bell and Ninth Street cards are mostly blank wall.
  - Sal's card in the corner is too small to read.
- **A set word too small, tilted off its paper, or over a busy ground?**
  - Yes: INQUIRIES at 8.5 px, the Sal card thumbnail, the district names, the tilted typewriter notes on the map and
    the case strip, the kill pennant, the tilted relic plates.
  - These set words read well: the ledger (50/37 px), the letter, the clipping, the stencil, the seam's signature book.
- **A screen that exists only to carry text or hold one choice?** Yes. The picture-less closes (Cigar Box, Night
  Court, Sorkin), Room 9, the Rest confirm, the empty casebook, the Today's leads folder, and the day-off pictures.
- **Do the office arrivals read without a page?**
  - No. The telephone, the face at the glass, the chalk and the floor note have no hover and no name.
  - The card in the door reads only on hover.
  - The pin is a dot on a painting.
  - Nothing ties an arrival to its lead.
- **Overlap, clip or flash?** Yes: the grey fight flash before the intro, the six-card hand, the log, the kill table
  over the third enemy at 1024, the boss-day info panel, the silhouettes over Augie, the seam's black hold, and the
  title and office letterbox bands.

## The wordiest screen left

**The Pawnshop: 147 visible words at 1024**, ahead of Settings (141, a menu), the run 1 casebook (about 95), the fight
at 1024 (83) and Today's leads (80).
- `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/874-s2-pawnshop-look.png`

What a picture or a symbol could carry:
- The relic plates are paragraphs, and each one is an icon line:
  - "At the start of your turn, if it is turn 1, change every enemy's intent to Hesitate." becomes a turn-1 mark and
    the Hesitate intent chip.
  - "Whenever a step fills, next turn, gain 1 energy." becomes a filled-step tick and a +1 energy star.
  - "Leads stay open 1 day longer." becomes a pin and +1 day.
  - "The Floor gives you 2 wilds..." becomes the wild symbol ×2.
- The card rules strings ("Draw 1 card, plus 1 for each Drunk you have. Your Drunk becomes 0. Exhaust.") want the
  same symbol strip the fight already uses.
- The keeper's empty `“”` box should go, or carry one sayable line.
- "REMOVE A CARD" could be its card-with-a-minus icon alone.

The second wordiest play view is the lethal end turn: the six-row table plus the pennant. The intent chips already show
the incoming damage, so one red number on Augie's bar would say it.

## What a second run on the same profile no longer shows

At 1440, run 2, before any hook load, and the second run at 1024:
- **The intro.** NEW RUN goes straight into a fight with a different cold open (Night Court instead of Her Room).
  - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/582-run2-intro-15.png`
- **The map's teaching.** The district names, the "Each pin is a lead" and "ringed in red" notes, and the office's
  "Press the map to go out." are gone. The pins and their fact rows stay.
  - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/612-r2-map-d2.png`
- **The bringer's name** under the lead card's corner, which run 1 showed (OLD TUESDAY).
  - `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/yard/packages/client/shots/wb-look-screen/269-lead-jungle.png`
- **The privacy line** on the difficulty chooser. The buttons move up as a result (see finding 11).
- **Still shown in run 2,** because each was the first of its kind: "Both pins lead to the same case...", "Close the
  case before this fills.", and "Fill the steps to close the case." (boss day, after my hook load, so unproven). Once a
  profile, but still sentences on the art.

## Reads well (for the record, no credit asked)

- The painted closes: Lottie, Sal's ledger with set words, Ashworth's letter in hand, the jungle clipping, the widow,
  and Tuesday's coffee.
- The seam's book of "A. Sloane" signatures.
- The summary: case thumbnails, HP deltas and deck chips, about 25 words.
- Room 9's picture.
- Fight intents as icon plus number.
