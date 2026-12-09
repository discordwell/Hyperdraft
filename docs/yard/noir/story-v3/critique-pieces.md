# Her Mark, judged as pieces

The goal is a first game whose hook is Augie's signature on Ida's note, played straight, with no number in it, that reads as one plan from any handful of cases. This file judges the third story under one lens: a run is a handful of pieces. It applies every rule of `story-v2/for-the-harness.md` to `STORY.md`, read with `changes-from-v2.md`, `art-list.md` and `title.md`.

Also read for it: the rows of story v2's `BUILD.md` that v3 keeps; the build on `yard-join` (`content-noir/src/story/*.ts`, `content-noir/src/act1/leads.ts`, `client/src/shared/app/store.ts`, `client/src/run/Room9.tsx`); BRIEF 5.14 and 5.17; and eight paintings in `final/B` (`panel.a1.pages`, `panel.a1.hill`, `person.ashworth`, `panel.a2.home`, `panel.a3.carbon`, `panel.end.court`, `panel.doorstep_home`, `panel.intro.four_dollars`).

**Verdict.** The story holds. The carbon changes hands on screen every time, with no gap. Every boss's reason is on the spine before its fight. The gray gloves make the villain known by sight on every run before the Ball names him. Thirteen faults remain. Two break the hook's own rules: a pool lead still says "carbons", and day 7 of Act 2 says "the Trust" before any screen has said what the Trust is. Every fix is a line or a word in the story's own budgets, plus one branch in the client. No fix moves a rule, a number or a picture.

---

## 1. The faults, worst first

**1. A pool lead still says "carbons".** Story v2's `BUILD.md`, row A2_2, the Steward's Report's lead text, which v3 keeps: "His wife Nell has the carbons."
- Rule 11 fails: the hook's object recurs as a second thing. The bible's hook lint matches the word start "carbon", so the story check fails too.
- A player who draws the lead reads a second set of carbons, or Ida's carbon in Nell's hands.
- `STORY.md` 2.2 says "carbon" names nothing else in the game. That is untrue until this line changes.
- **Fix:** "His wife Nell kept copies." Add the row to `changes-from-v2.md` section 2.

**2. "The Trust" is named before any screen says what it is.** Act 2, day 7, every run: "The Trust remembers its witnesses, Mr. Sloane."
- No spine line before day 7 names the Trust. Act 1 never says the word: the build's Act 1 text and v2's new Act 1 lines have no "Trust", and the letter says only "Mr. Fenn's stake renewed". Act 2 first says it on day 11, in the Last Rally's "endorsed to the Ashworth Trust".
- On day 7 the player hears a threat from a name they don't know (rule 1).
- **Fix (7 words after the joint):** "The Hill remembers its witnesses, Mr. Sloane." Act 1's spine says "the Hill" four times ("go up the Hill", "marked for the Hill", "Up on the Hill", "Hill stakes me"). The line then lands on every run and still starts the threat Act 3 closes on.

**3. The call never names what Ida wants read.** Every run's first spoken line, on the cold open's card: "They say you stood up to your captain. Read it to me. Bring my Dot home."
- On a profile's first run, the panels have just shown the carbon.
- On every later run, the card shows no object. "It" points back to the epigraph, a screen earlier. The office caption that names "Ida's carbon" comes after the cold open.
- Rule 11: the hook's object is unnamed at the one place every run meets it.
- **Fix (16 words; the call stays at 24):** "They say you stood up to your captain. Read me this carbon. Bring my Dot home." The ending's "What's it say?" then answers the call's own words.

**4. One key loses the intro for good, and Strand quotes a line the run never said.** `advancePrologue` (`store.ts:542-557`): Esc on the freeze goes to the case card and marks the panels seen. v3 keeps this ("Esc still goes straight to the card").
- A profile that pressed Esc on its first run never sees the stove, the gray glove holding out the pen, or the rule line, unless it opens Settings. Rule 2: this spine piece is never seen.
- On any run where Esc is pressed, the black beat is skipped as well. Room 9's "Again, from what you signed." then points back at a line the player did not hear.
- **Fix, in the branch v3 already changes:** Esc on the freeze goes to the black line, not to the card. The panels count as seen only after one has been shown and left. The cost is five words, about 1.4 seconds.

**5. The witness column competes with its own line.** Act 1's closing, panel 2, every run. The repaint sets "A. Sloane" in pencil, small, in each of thirty-odd rows. The kept line is "Past the names, another hand. It hurt to look at."
- In three seconds the player reads the line and looks where it points: at the big marks. The pencil column is easy to miss.
- A player who does see the column finds two candidates for "another hand". "It hurt to look at" can then read as guilt, not as the act's first thing that cannot be explained (rule 7).
- **Fix (12 words; the cutscene totals 45 of 48):** "A. Sloane, every row. Past them, marks that hurt to look at." The column is said while it is seen, and the owner's "it hurts to look at" (BRIEF 5.14) stays on the scribbles.

**6. The lamps walk away from Augie.** Act 3, every run.
- Day 1, the call: "The lamp outside my window lit itself at dusk." The office caption: "A gas lamp outside my window."
- Day 5's flag: "The League knows who served Ashworth, and its lamps reached Cable Street." His window is on Cable Street, so on day 5 the lamps fall back.
- `STORY.md` 5.3 calls this a climb "from Augie's window ... to his street ... to his door". As written, the threat meant to land on Augie stalls halfway (rule 3).
- **Fix (14 words):** "The League knows who served Ashworth. Its lamps lit the length of Cable Street." The order is then one lamp at his window, the whole street, his landing. Correct 5.3's sentence to match.

**7. The passed Discovery says "Three will do." with nothing to count.** Discovery's passed close drops the list the cracked close has ("names read, something rung, lit, said, drawn"). Only the find's tooltip has it, on hover. Rule 1: the variant does not state its fact.
- **Fix (33 words, 40 with the add):** "The lamplighters went out through the stacks. A rent roll from 1849, every name witnessed, Dot unpaid and mine beside her. Page one: names read, something rung, lit, said, drawn. Three will do."

**8. The last boss's opening leans on a pool case.** The Ashworth House, every run: "His cellar stairs went down past the wine, to the door that doesn't open. It was open."
- Only the Wine Cellar (A1-1, pool) plants that door. Without it, "the door" is one the player has never heard of (rule 1).
- **Fix (25 words):** "...to a door that never opened. It was open." A run that played the Wine Cellar still hears the echo.

**9. An exhibit is named for a scene some routes never show.** Section 6.4 names the *sorkin_tickets* exhibit "Ida's pawn ticket", and the Ball's case card lists it.
- A run that reaches Sorkin by A1-8 never meets Ida's ticket. That route's case is the Ragman's silver and his vault. Only 8B's opening puts her ticket on the counter (`content/story/act1.ts:121-125`).
- **Fix:** list it as "Sorkin's tickets". Both routes show his tickets.

**10. Augie says his refrain twice.** He says "Start with what I signed." on black every run, and the Ledger Cage opens "I went up to read what I'd signed." Rule 12 allows a refrain once per speaker. Strand's "Again, from what you signed." is another speaker's and stays.
- **Fix (18 words):** "The Ragman kept Dot in a wire cage in his loft. I went up to read his book."

**11. Dot's tin changes hands off screen.** In the Jungle, Augie goes through her tin (cracked), or Tuesday gives him her bedroll (passed). In `panel.a1.book`, Dot holds the tin. Rule 11 asks that a traced object never jump.
- **Fix (the loft's close goes to 39 words):** "She took her tin from me, not my hand." in place of "She didn't take my hand."

**12. Section 5.3 names the wrong figure for the Ball.** It says Ashworth stands on `char.ashworth`, idle. Sections 2.3 and 2.5, `art-list.md` and v2's `BUILD.md` all put him on `person.ashworth`.
- The idle figure wears the gray homburg. The Ball's close has him take that homburg from a footman.
- **Fix:** 5.3 reads `person.ashworth`.
- A smaller point: `art-list.md` says that figure holds "the served papers". As painted, they are folded notes for the eulogy, which reads correctly before he is served.

**13. Nit: "carbon" beside "coal".** The epigraph, the first words of every run: "The Flats smell like wet coal and other people's laundry. ... her carbon smelled like both." On a first run, before the panels, "carbon" one sentence after "coal" reads as coal. That is close to the wordplay the owner objected to.
- **Fix (23 words):** "...and her carbon copy smelled like both."

**Already in the base:** Act 1's day 9 and Act 2's days 5 and 10 passages carry their own lead-ins ("Chalk on my door at dawn, in Tuesday's hand:", "Doc's toe tag, by a boy:", "A union handbill under the door:"). Their channels already print a joint (`content/story/channels.ts`), so the passages read doubled if R8 prints the joint. R8 should say which it does.

---

## 2. Five runs, as the player tells them

### Run 1: a loss in Act 1, a new profile's first run, Esc on the freeze

**What it showed.** The epigraph. The freeze, then Esc. Fulton Street at Dawn's card with the call, then the case. The office. A Wedding Band (A1-8B) on the board and its cobbler passage. Sorkin's. Smoke Over Tar Street, and death on day 3. Room 9's *From the Top*. AGAIN, FROM THE TOP.

**The telling.** "It opens on Mrs. Pruitt's hands and her carbon. A woman on my landing says I stood up to my captain, and asks me to read it to her and bring her Dot home. A girl named Dot picked the Ragman's wrist chain and lifted his book. In my office, Ida's carbon is on the blotter with my name on it. Ida pawned her ring for the Ragman's interest: 'I made my mark. Who reads?' I died in a fire. A lieutenant told me to start again from what I signed."

**Lines this player could not understand:**
- "Read it to me." Read what? (fault 3)
- "my name on it." As what: the borrower, the lender, a cop? The stove panel answers this, and it is now marked seen. (4)
- "Again, from what you signed." This run never said what he signed. (4)
- "her carbon smelled like both." Coal? (13)

Ida's illiteracy, the Ragman, Dot's flight and the office's guilt all read. Why a policeman's name is on a debt note is left open, and that is fine at day 3.

### Run 2: a loss in Act 2, a later run

**What it showed.** No panels. The epigraph, black and the call. Night Court. The Wine Cellar, then Closing Time at the Anchor. Ninth Street. Big Sal. Day 9's passage, then the Jungle followed on day 10. The Ledger Cage. Act 1's close and Act 2's opening. Section Four. Down Number Nine with *Say Nell's name*. Doc's toe tag on day 5. The Steward's Report. The day 7 telephone. Glass Plates. The day 10 handbill. The Last Rally, and death there. Room 9's *Where It Says Witness*.

**The telling.** "Same line, same call. At night court, Dot ran from a gentleman in gray gloves, like the glove that held out my pen. Haller's letter, in Ashworth's hand, sent silver up the Hill. Big Sal's ledger had Ida's page, and the witness was me. On day 9 the Ragman had Dot. The next day Tuesday gave me her bedroll, with my picture from the trial in it. I went up to read what I'd signed, and the Ragman said I'd witnessed hers, with her in his cage. My name ran down his book, and a man in gray gloves felt it burn. Ida wouldn't have the carbon back. Dot came about the miners' debts. Four men were under a fall. The deep shift dug black glass for Mr. Ashworth's League. Nell has the carbons. Which carbons? Then a voice said the Trust remembers its witnesses. What trust? I died at the rally, and Strand held out his pen where it says witness."

**Lines this player could not understand:**
- "His wife Nell has the carbons." (1)
- "The Trust remembers its witnesses." (2)
- "Past the names, another hand." His hand or the marks? (5)
- "I went up to read what I'd signed." The refrain again. (10)

Checked and fine: day 9's "in Tuesday's hand" comes before this run's Jungle, but Tuesday's day 4 arrival passage has already introduced him (`content/story/act1.ts:217`). The Jungle after day 9 still reads: the bedroll was left behind.

### Run 3: a win, a later run, the spine and street cases only

**What it showed.** Somebody's Been in Her Room. Street cases. The Jungle, cracked. The Ledger Cage. Every seam. Section Four, Down Number Nine, the Last Rally and the gate. The Ball, passed. Discovery, passed. The Ashworth House with a kit topped up at the boss. The ending.

**The telling.** "Start with what I signed. Ida wants her carbon read; my name's on it. Under Dot's lockpicks was my picture from my captain's trial. I went up to read what I'd signed, and the Ragman said I'd witnessed hers at his stove, with her in his cage. She wouldn't take my hand. His book had a column I didn't catch, and another hand that hurt to look at. I'd witnessed two years of them and never read one. In Act 2 the Trust remembered its witnesses, the mayor drowned his own strike, and the water never touched him. In Act 3 Dot sued on her mother's carbon, with my name under her mark, and spelled her name for the clerk. At Hale's memorial Ashworth wore the gray gloves. He had something of mine. He took my papers and stepped into a mirror. A lamp lit itself outside my window. Then the lamps 'reached Cable Street', where my window already is. The Trust's books were a rent roll, every name witnessed, Dot in it and my name beside hers. That was what he had of mine. Page one said how his door opens. Three will do. Three what? A lamp burned on my landing. His cellar went down to the door that doesn't open. Which door? I read every name this time. He said one window was mine. I swore in court, and every note was void. Ida asked Dot what it said. Nothing now."

**Lines this player could not understand:**
- "I went up to read what I'd signed." The refrain again. (10)
- The witness column, missed. (5)
- "The Trust remembers its witnesses." (2)
- "its lamps reached Cable Street." (6)
- "Three will do." (7)
- "the door that doesn't open." (8)

"He had something of mine" waits three days for Discovery, as intended. The ending reads as cause and effect.

### Run 4: a win on Regular, a middle handful

**What it showed.** Somebody's Been in Her Room. The water tower with *Copy it into the notebook*, then the Gray Homburg. Sorkin from A1-8. Twelve Dollars. Sorkin's Vault. In Act 2: Rosa Hears Things with *Rosa's tip*, the Hill Account, and the Deacon's Furnace from the tip. In Act 3: Ashworth's Mirrors, the Lamplighters' Round and Coffee in the Jungle. Three exhibits at the Ball.

**The telling.** "A gray homburg chalked the tower from a Packard and paid the Peacoat. Crates of mirrors went to the C.I.L. Sorkin's tickets put the Ragman's vault under his loft, with Dot in it. In Act 2 the Hill Account was signed C. Ashworth for the C.I.L., and the same money went to Hale-for-Mayor. At the Ball my case card listed Ida's pawn ticket. I never had Ida's pawn ticket. In Act 3 a new League lamp marked where the rent would be taken, so the lamp on my landing meant me. Graves said his master was downstairs and expecting me."

**Lines this player could not understand:**
- "Ida's pawn ticket." (9)

This run also shows what the Lamplighters' Round adds. With it, the lamp on Augie's landing is a known mark. Without it, the lamp is dread. Rule 3 asks for a reason that is felt, not explained, so no fix is needed beyond fault 6.

### Run 5: a win on Hard that saw nearly everything

**What it showed.** Fulton Street. The Wine Cellar, then the Ashworth Study with the cufflink. A Wedding Band, then Sorkin. Big Sal. The School. Twelve Dollars. The Ledger Cage. All of Act 2's pool and elites, Benny's Envelope among them. All of Act 3's pool and elites.

**The telling.** "The letter in Ashworth's hand renewing the Ragman's stake. A brass-lamp cufflink, then a brass-lamp pin at the rally, then the doorman bowing me in for it. Ida's ring, pawned: 'I made my mark. Who reads?' Big Sal's page, with my name as witness, torn out and served at the Ball. Nell has the carbons. Ostrow's plate of the same mayor in 1889. Every pauper since 1849 in one hand. Dot held her tin in the loft, though I'd had it since the Jungle."

**Lines this player could not understand:**
- "His wife Nell has the carbons." (1)
- Dot's tin, back in her hands with no handover. (11)
- If the Ball is built from 5.3, Ashworth stands there in the homburg that the close then has him take from a footman. (12)
- The column, and the refrain, as in Run 3. (5, 10)

Everything else adds, and nothing else contradicts.

---

## 3. The traces

**Ida's carbon.**
1. Ida's hands, on the first run's desk panel.
2. The Act 1 blotter, every visit.
3. Augie's palm on her stoop (`panel.a2.home`, painted with the small knotted bundle).
4. The Act 2 blotter.
5. Under Dot's hand.
6. Under the clerk's bars.
7. The court: the Act 3 blotter is bare.
8. Back across the rail to Dot (`panel.end.court`, as painted).
9. Ida's hands (`panel.doorstep_home`, as painted).

Every move is painted or said, and there is no gap in custody. One copy is painted. The original is named once ("Her paper went back up") and never shown. The two breaks are naming breaks, not custody breaks: the later-run call (fault 3) and Nell's carbons (fault 1).

**The coincidence.** Ida brings her note to its own witness. The story answers this on the spine. She chose him for the 1928 trial (the call). His name is on two years of the Flats' notes (Act 1's closing, panel 3). A run lost before Act 1's close holds this as a question, not a contradiction.

**The gloves.**
- The stove panel, on the first run.
- Night Court, one cold open in three.
- Act 1's closing, panel 4, on every run. Even a profile that lost the intro meets the gloves here, before the Ball names him.
- The Ball.
- Behind the glass.
- "They found his gloves."

Hale's glove in `panel.a2.under` is white, so Act 2's close does not read as the gray-gloved man going under.

**The bosses.**

| Boss | Felt before the fight, every run | Tie to Ashworth, every run |
|---|---|---|
| The Ragman | The call, day 9 ("The Ragman had her"), Dot in his cage, "You witnessed hers, at my stove." | "Hill stakes me"; the man in gray gloves at Act 1's close |
| Hale | Section Four's "God", the deep shift, the special police, Dunne's threat to the gate, the flooded sit-down | "Mr. Ashworth's League"; "I take his money." |
| Ashworth | The Ball, then Discovery (Dot on the roll, Augie's name beside hers), then the lamp on his landing. "One is yours." opens the last beat. | His own |

All three hold. The last boss's threat climbs once fault 6 is fixed. The run now carries Act 3's threat on screens every run sees, it lands on Augie, and it needs no second rule.

**The rules.**

| Rule | Result |
|---|---|
| 1, any combination | Fails at faults 2, 7, 8 and 9. Every other changed line states its fact in full. |
| 2, the spine alone | Holds, except the intro that Esc throws away (fault 4). |
| 3, boss reasons felt first | Holds for all three. Fault 6 is in the way of Act 3's threat. |
| 4, one villain | Holds. Each act's tie is on the spine. |
| 5, recurring people | Holds. Every line in section 4 is placed. No dead or gone person speaks. Ida speaks only to Dot after the court. |
| 6, collectibles | Not re-run here. v3 changes no dealing rule. |
| 7, the turn teased | Holds. Fault 5 protects Act 1's first unexplained thing. |
| 8, seams | Holds. Each close names what ended, each opening names the next goal, and no fight follows a boss. |
| 9, pictures | One slip in the text (fault 12). The seven art jobs cover every new picture. |
| 10, objectives pay | Unchanged from v2. |
| 11, one object | Custody holds. Faults 1, 3 and 11. |
| 12, tone | Faults 10 and 13. Dates and ages agree: Dot is 9 in October 1921, 14 in 1926, 16 in 1928 and 19 in 1931. Augie is 31 at the stove and 41 now. No child is on screen or said to be present. |

I recounted every new line against its budget. The panels are at most 12 words. The intro's panels total 46, and the cutscenes 43, 39, 33, 43 and 39. The openings are at most 30, the closes at most 45 with their adds, the call 24, and the black line 5. All hold.

---

## 4. What is right, and must not be lost in revision

- **"Start with what I signed." on black, every run.** The restart frame is built on it. A loss is a statement that did not hold ("Again, from what you signed.", *Where It Says Witness*). A win is "the one we'll keep."
- **One name for the object.** It is "Ida's carbon", and "paper" stays the trade's word. One painted copy stays in its knotted handkerchief from the desk to the doorstep, by the custody chain above.
- **The call asks him to read it, and the doorstep answers it.** "What's it say?" and "Nothing now, Ma." close the hook on words every run heard. Ida asks Dot, not Augie, and the picture carries that without a line.
- **"This time I read every one."** It plays on *Read the names*, the one step every kit holds. The hook closes in play.
- **The Ragman's "You witnessed hers, at my stove."** It plays in all three forms, with Dot in his cage, followed by "She didn't take my hand." Act 1's reason and the hook are in one line.
- **"I'd witnessed two years of them and never read one."** It plays every run and is played straight. No line pleads orders or youth for him.
- **The gray gloves, from the stove to the dust.** Hale's gloves are white. The Ball names a man the player has already seen.
- **"Your captain" in the call.** It reads without the Jungle's clipping.
- **The threat moved off Dot.** The day 9 lamp is on Augie's landing, not Ida's window. Then "One is yours.", with no surety rule. Dot is the plaintiff, not the prize: "Dorothy Pruitt. Spell it right." Do not add the surety rule. The spine already carries the threat.
- **The pool lines that agree with the hook.** Big Sal's page names the witness. A1-8B's card has no fee. Night Court's gentleman wears gray gloves.
- **The title.** "HER X MARK" on `panel.a3.carbon` and "Your name under her mark." show it on every run. No card, relic or screen makes it a pun.
- **No number anywhere.** The relic is The Float, on a new picture. No identifier carries the title or the hook.
- **The owner's own words.** "There's a whole legal system", "Lucky ones learn pockets", and the book that hurts to look at all stand. Fault 5's fix keeps the last of these on the scribbles.
