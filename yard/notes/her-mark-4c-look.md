# Her Mark, stage 4 wave c: an independent look

Run: 2026-12-11, branch `yard-her-acts` at 85fad9bca (wave c as integrated, `her-mark-4c.md`). I changed no code and
moved no record. Log: `her-mark-4c.look.notes.md`. Shots, saves and my tools: `yard-hm-scratch/acts-c/look/`
(`shots/`, `saves/`, `driver.ts`, `mksave.ts`).

**How I looked.** I ran `pnpm wiki:build` (375 pages), then built the client with
`YARD_ART_OUT=<yard-wb>/art-runs/yard-noir/final/B-frozen-words3 pnpm client:build` (774 keys: 679 real, 95 drawn).
One Chromium (Playwright's new headless mode) served the build on port 4931, with my commands on 4932. The expert bot
played most fights by pressing the real controls through `e2e/drive.ts`, deciding from the page's own save. I made every
day choice, reward and story press by mouse and read every story string. I played these parts of fights by mouse: the
Ball's first three turns (Serve the papers filled), the Reading Room's *Read one more page*, the whole Man in the Rain
with *Say his name*, and the rite of the house in routes 1 and 3. The 2-3 seam I played straight through by hand at both
sizes. Saves came from headless runs (`mksave.ts`) and, for house forms no route reached, from the frames record.

| Route | Seed, size | What I chose in Act 3 |
|---|---|---|
| 1 | expert Regular 1063003, 1440x900 | Act 2's boss by the bot, the seam by hand. The Ball, The Man in the Rain, Ashworth's Mirrors, the Reading Room (page filled by mouse), A Truck Off Pier Nine, the Athenaeum Choir, rest, The Shell Game, Rats in the Coal Cellar, rest, the truck again (forced), the house (bell, chant, chalk), won |
| 2 | mid Regular 1063031, 1024x768 | Act 2's boss by the bot, the seam watched through. The Ball, The New Lamp, The Paddy Wagon, the Reading Room (passed), The Man in the Rain (named, by mouse), Stop the Presses (telegrams filled), rest, Ashworth's Mirrors, The Dead Cart, rest, the Dead Cart again (forced), the house (bell, candle, chant), won at 4 HP |
| 3 | expert Hard 1063045, 1440x900 | From the Ball. The New Lamp, Ashworth's Mirrors, The Man in the Rain (not named), the Reading Room, Every Death in Harrow, rest, the Athenaeum Choir (forced), The Dead Cart, The Paddy Wagon, rest, the house (bell, candle, chant), won |
| Frames | 1440x900 | The house without the chant (bell, candle, chalk): lost on turn 1 (Room 9); its beat 2; the Reflection's frame. Down Number Nine's two closes |
| Item 4 | expert Hard 1063045, 1440x900 | Act 1 day 10, Act 2 days 9 and 10, each with one way on |

No console error showed in any session. I closed the browser and the server.

I read WORDS.md, VOICE.md and the integrator's report before playing. I read Act 3's content files only to explain a
thing I had already seen, and story v3 `BUILD.md` section 5 and `BUILD-WORDS.md` section 3 only at the end.

## Verdict

**The spine of Act 3 holds on all three routes, and the 2-3 seam no longer contradicts itself.** Hale drowns at Sluice
Gate Nine. THE HARROW LEDGER says MAYOR LOST IN MINE FLOOD. Dot says they can sue the Trust. Then the Ball opens on
Ashworth eulogizing "Ambrose Hale" beside the mayor's portrait in crepe. Nobody named Hale stands anywhere in Act 3. The
Ball, the Reading Room, the Mirrors, the Choir, the house and the ending agree on every route I played. Every line is said
by someone the screen shows, and the kit is clear on screen.

Would the owner, who asked for a story that holds together from pieces, say this wave's part does? Mostly, and not yet.
He would stop on three things, each within one run:

- The house's one line needs the plan (finding 1).
- Every Death in Harrow loses its only line on the expert's own line of play (finding 2).
- The same laundry truck goes off the same pier twice, with the same driver saying the same words (finding 3).

The first two are words and placement. The third needs one content rule. With those fixed, I would say yes.

## What I understood, scene by scene

- **The 2-3 seam.** One press on the boss close. Then Hale's glove, sash and carnation float in the water. The men come
  up at dawn. The Ledger reads MAYOR LOST IN MINE FLOOD · GORSKI ELECTED · ASHWORTH TRUST SAYS MINERS STILL OWE. Then the
  heal, ACT THREE, and the office with Dot over a book. Ida's paper, set large, reads "Ida Pruitt, HER X MARK · ONE GIRL,
  ON ACCOUNT · PAY TO THE ASHWORTH TRUST · WITNESS A. Sloane, FOURTH PCT." Dot says "We can sue the Ashworth Trust over
  Ma's paper. You're the witness." Augie and Dot then pass the paper through a court clerk's window, and a road at
  night follows. I understood this as the mayor dead, the debt still standing, and Augie and Dot taking the Trust to
  court. It reads cold.
- **The Ball** (its name over the first frame). Alderman Ashworth at a lectern, the mayor's portrait in black crepe on an
  easel: "Ambrose Hale gave his whole life to this city." It is a memorial, and Augie has come to serve papers. *Serve the
  papers* started part full, and under the pointer it named why: "A brass lamp pin · Walt Pacek's reports · Ostrow's
  plates". When it filled, Ashworth said "Thank you, Mr. Sloane. I'll read every word." The lights went out, Ashworth was
  gone from the lectern, and faceless things with lit windows for faces came out of the gilt mirror. The close shows a
  man in a gray coat and homburg, the papers under his arm, stepping into the mirror, with no words. That is the gray
  gloves from Acts 1 and 2, and he is Ashworth. This is the strongest scene of the act.
- **The Man in the Rain.** Tuesday at his fire: "That's Whistling Joe. I buried him myself in August." A dead man stands
  in the rain. If I fight him down, Tuesday says "You never said his name, Sloane. His mark stays on my pillar." If I say
  his name, he walks off into the rain and Tuesday chalks a tally on his pillar. I knew the name only on the route that
  read one more page in the Reading Room.
- **Ashworth's Mirrors.** Sorkin: "I sold forty silver hand mirrors to Mr. Ashworth's house. Who needs forty mirrors?"
  At the gate, a butler (Act 1's, by his face): "Mr. Ashworth is not at home, sir." After the fight he sits on the stairs
  among broken mirrors: "He's downstairs, sir. He's expecting you." Clear, and it sets up the house.
- **The Reading Room.** Dot's card: "The judge ordered the Trust to open its books to me. They keep them where they held
  the ball. Meet me in the reading room at midnight." In the room: "They've come to burn the books. Don't let them near
  the table." The close is a ledger row, "PRUITT, DOROTHY · OCT. 1921 / WITNESS: A. SLOANE · UNPAID". Cracked, Dot adds
  "That's your name next to mine, mister. You'll tell the judge about that." The Trust's books hold Dot's debt with
  Augie as the witness. Clear.
- **The street and pool cases.**
  - The laundry driver with chalked palms: "A man paid me to drive up the Hill and wait at the gate, and he chalked my
    hands for luck."
  - The yard man under the new lamp: "Last time they lit a new lamp down here, the jungle was empty by spring."
  - The drifter: "Sloane! They chalked my hand! Don't let 'em take me!"
  - The cart driver: "League pays a dollar a body. Finders keepers."
  - At the press, an Usher: "The League has paid for this page, sir. Kindly step back."
  The chalk marks people for the League, and the League collects them. Each piece agrees with the others.
- **The Choir.** The cobbler's line on the card, "The paper says the League's choir has forty voices, but I count forty-one
  in the picture," then Honoria Vail and the Forty-First waiting on the risers. Her close: "Take it. Mr. Ashworth has us
  sing it every year." Clear.
- **Every Death in Harrow** (Hard). Doc: "Augie, every October the County Recorder puts the same cause of death on my
  paupers. His office shuts at six." The fight has no line on my route (finding 2). The close is two open ledgers, both
  signed "C. Ashworth", and a black candle. I read it as "Ashworth signs the deaths", not as "for eighty-two years".
- **The kit.** From the Ball on, the run bar holds four slots, and a note says "You'll need these in the last case, and
  you can carry four." Each case shows the piece it gives, and the receipt shows it going in, or struck through with
  +15. The office blotter carries the pieces. I understood all of it without a word of story.
- **The Ashworth House.** A cellar with the steps *Read the names*, *Ring the bell*, *Light the candle*, *Say the words*
  and *Chalk a door*, one for each piece I carried. Each piece is set along the dais as its step fills. Then a wordless
  picture: Augie before a gilt frame whose curtains part on a house of windows. On the reverse shot Ashworth stands in
  his gray coat: "Come in, Mr. Sloane. That one is yours." I could not tell which one (finding 1). I then beat him, opened
  the windows and went back through the glass. On the route without the chant, a silvered double of Ashworth fights
  beside him.
- **The ending.** THE HARROW LEDGER: ASHWORTH TRUST CLOSES ITS DOORS / ALDERMAN ASHWORTH MISSING, beside a crutch. Then
  the court, with Augie's one line: "I swore to what I'd witnessed, and the court threw out every debt in his books." At
  the doorstep Ida asks "What's it say?" and Dot answers "Nothing now, Ma." Last, Tuesday alone with a harmonica, or
  handing it to Joe if I said his name. Whole, and it pays the first act.
- **Room 9, Act 3.** Strand: "A man walked into a mirror? Tell it again, and leave the mirror out." Good.

## Findings, worst first

1. **The house's one line needs the plan.** On every route, as beat 2 opens, Ashworth says "Come in, Mr. Sloane. That one
   is yours." No picture shows which one. The planned picture of Ashworth pointing at the empty window was never painted
   (her-mark-4c.md lists it as not reached). Every window in the opened glass holds a silhouette, none empty. A newcomer
   guesses at a window, a Guest, or the glass. Story v3 `BUILD.md` section 5 (C10) gave the line a referent: "You
   witnessed their notes. One window is yours." `BUILD-WORDS.md` section 3 cut it to "That one is yours."
   - This is the act's climax line and the table's wording, so it is the maintainer's call.
   - One fix is the words, as the speaker would say them with the window named ("One of those windows is yours."). The
     other is the pointing picture.
2. **Every Death in Harrow can lose its only line, and with it the act's sign of how old Ashworth is.** The County
   Recorder says "Mr. Ashworth has signed the October pages himself for eighty-two years." as beat 2 opens
   (`act3/cases.ts:213`). Core drops an enemy's beat line when that enemy is gone (`core/src/engine/staging.ts:29-36`,
   `lineSaid`).
   - On route 3 the expert killed the Recorder before *Find the October books* filled. The log goes "The County Recorder
     is defeated." … "Next: Compare the signatures + Defeat the Recorder." … "Defeat the Recorder is filled.", and the
     line never plays.
   - The case has no opening line, and the close has no words. Two ledgers both signed "C. Ashworth" then say "he signs
     the deaths" and nothing about years.
   - Killing the elite first is the natural line on Hard, where this case is the act's third elite.
   - Fix by placement, moving no number: put the line in the case's opening (null today), or on the close beside the
     picture, or set the ledgers' years in code (W11).
3. **A named street case comes back as the same event.**
   - Route 1: A Truck Off Pier Nine came on day 5 and again on day 11, with the same Doc line ("…He isn't mine yet."),
     the same laundry driver and the same close ("A man paid me to drive up the Hill…"). On day 11 it was the board's
     only lead with no day off open, so the office door took the player straight into it.
   - Route 2: The Dead Cart came on day 9, was offered again on day 10 and forced on day 11, with the same widow's
     husband taken off Pier Nine.
   - Street leads returning is the base's rule. But this wave gave these two cases one named person and one event each
     (C9: "the laundry truck has its own driver"), so the repeat reads as the same thing happening twice.
   - Item 4's widening (the lone lead becomes the door) made the repeat the day's only way on.
   - Options: a street case that names one event does not return in the same act, or its card and close do not name
     one event.
4. **Page one never shows.** The book's find is page one's picture (`piece.page_one`: a book, a bell, a candle, a
   speaking mouth, a door), and it is the only telling of what the kit is for. It appears only as a 24 px slot in the run
   bar and a 45 px icon on the receipt (shots `r2-rr-receipt-crop-0-40.png`), and pressing either opens nothing. A player
   learns the kit's use from the game's note ("You'll need these in the last case…") and from the house's steps, never
   from the story. Showing the picture large once, as the book lands, would carry it with no words.
5. **The last fight can be won without its end, and the expert stalls in it.**
   - Route 1: the expert played 55 turns without filling *Say the words*. Each time the room cleared, the Guests came
     back, and Augie's Grit rose to 227 (a Haymaker read "Deal 1490 damage").
   - Route 3 on Hard: 41 turns, three of the four rite steps at 1 of 2. After I filled the rite by mouse, the bot
     killed Ashworth (286 HP) in one turn. The game said "Case closed by beating everyone": *Open the windows* and *Back through the
     glass* never filled, and the Reflection never came.
   - The ending still reads true. The house's length and this way out belong to the tuning wave, as her-mark-4c.md
     says. For the story, the climb back out of the glass can be skipped. I moved no number.
6. **A day with one way on leaves the case file a dead end.** On Act 1 day 10, Act 2 days 9 and 10, and Act 3 days 8 and
   11, opening the case file shows the readable cards with no FOLLOW, the forced one bordered red. Pressing the card, or
   the dimmed door under the file, does nothing; the player has to leave the file and press the lit door, and nothing on
   the file says so.
   - Item 4 is met: no screen offers one choice. This is its cost.
   - Latent: on a fresh profile, the office's first note "Press the map to go out." points at the map on a forced day.
     Only a loaded save meets a forced day first (shot `i4-a2d9-office.png`).
7. **Smaller things.**
   - Route 2's Man in the Rain lead is Tuesday's own: "There's a fellow standing under the Viaduct who won't sit and won't
     say his name. I ain't sleeping there till he's gone." He then opens the fight with "That's Whistling Joe. I buried
     him myself in August." He brought a man he did not know and knows him on sight. The road kid's version (routes 1
     and 3) has no such problem.
   - The Paddy Wagon's card says "at the rail yards"; its fight plate is a rainy tenement street.
   - At the Ball the footman (the Lamplighter figure) stands in front of the lectern and hides half of Ashworth, at both
     sizes (shot `seam-esc15.png`).
   - At 1024 the Ball's first note "Fill the steps to close the case." lies over the IN PLAY rail's second entry (the
     base's note placement, shot `r2-ball-t03-crop-0-110.png`).
   - *Serve the papers*' tip reads "When it fills, the next wave comes in and Rewrite step 2 to 4 of book." The keyword
     takes a capital mid-sentence, and "step 2 to 4 of book" reads like a workshop note.
   - Wiki pages of this wave's content carry the broken-condition class the integrator listed. Graves: "If Mr.
     Ashworth's letter when the fight starts, Hesitate replaces…". The Ball: "It starts with 1 if a brass lamp pin". The
     house: "Ashworth's Reflection arrives, up to Ashworth's Reflection."

**Checked and sound.**

- No player string says "carbon"; in the bundle it is a colour token, art keys and the journal's panel key, which the
  live region strips. Nothing says subpoena, Treasury, Crown Line, the Long Stair, the Spur or Hale's Shadow.
- No person stands on another person's painting except the two the rulings made. Graves is on the butler's paintings and
  reads as Act 1's butler. The Reflection is a silvered Ashworth and reads as his double.
- Every line I read had a face beside it. The lines with no speaker are closes with no words (the Ball, the Shell Game,
  the Paddy Wagon, the coal cellar, Every Death, a passed Reading Room or Stop the Presses), where the picture carries
  it.
- Nothing was clipped at 1024x768 on the Act 3 screens I met: case files of two and three leads, every close, the Ball,
  the house's three beats, the ending, the receipts and the kit slots.

## The seams and what the wave could have broken

- **What stands between Act 2's boss and Act 3's first fight** (one route, Act 2 has one boss form): the boss close (one
  press, no words), the closing's three panels, the heal, ACT THREE, the opening's four panels, then the Ball with its
  name over the first frame. That is about 25 s at Normal, with no safe place and no office. This is the plan's opening
  (W3). The Ball is a fight from turn 1, but its first step is a story action, not a brawl, so it does not feel like a
  second boss.
- **It cannot be pushed into a broken state.** Esc held down 15 times from the boss close lands on the Ball. A reload in
  the middle of the closing comes back to the title with CONTINUE, which goes straight to the Ball, as at wave b. With
  Instant and Reduced, the seam took 27 s (closing 10 s, heal 1 s, ACT THREE 3 s, opening 13 s); the cutscenes keep their
  pace, as at 4a and 4b. Esc skips each panel.
- **Old saves.** An Act 2 save made on the trunk's content (`yard-trunk` c27cf1f2b, whose content-noir is this wave's
  base; content hash 20e4ff9a4bcb43f6) shows "This save was made by a different version of the game." and no CONTINUE.
  Every content wave meets this rule. A trunk player mid-run loses that run when this ships.
- **Run recording.** With `?record=1`, the notice shows on the difficulty screen, and after the first fight the run log is
  POSTed (204).
- **The wiki.** One Mayor Hale page (Act 2, `mayor-hale.html`); `hale.html` is gone. Ashworth, Graves and the Reflection
  have pages. Ten pages for the house's forms. Rules 189 to 193 and the kit read plainly.

## The task's items, as a player meets them

1. One kind named Mayor Hale: true on screen and in the wiki. The Ball shows his portrait (named "The mayor's portrait"
   under the pointer), never his figure.
2. The Ball's opening is Ashworth's eulogy, said by Ashworth at the lectern with his face. No subpoena anywhere.
3. *Read one more page* pays a second card choice, shown as a dashed card on the receipt, then a second row of cards.
   *Read the telegrams* pays a ringed elite the next day, its "one day" mark on the card. *Search the glovebox* pays +15,
   dashed on the receipt. *Talk Dot down* is gone.
4. Met in all three acts (finding 6 for its cost).
5. With *walt_home*, Down Number Nine's close shows Walt and Nell with two drawn crate ends at the bottom right, «Consigned
   to / C. Ashworth» and «Civic Improvement League / Crown Hill», legible at 1440 and 1024. Without it, the black glass
   and the painted crates, as before. The drawn crates read as two plaques pasted on the corner of the picture; that is
   the stand-in's look, listed for the art run.

## For the maintainer

- Findings 1 and 2 are words and placement and move no number. Finding 2's mechanism (an enemy's beat line dropped when
  the enemy is gone) can hit any case whose line sits on a later beat and belongs to an enemy the player can kill first.
  A content lint for "a beat line said by a Defeat step's own enemy" would find the class.
- Finding 3 is one content rule for street cases that name a person and an event.
- Finding 5 is the tuning wave's. The story checks cannot see it, since the ending plays either way.
