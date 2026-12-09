# Her Mark, read as the owner reads

This file judges `STORY.md`, `changes-from-v2.md`, `art-list.md` and `title.md` in this folder against the owner's words in BRIEF 5.4, 5.10, 5.14 and 5.17. It reads every line a player reads, in the order a run meets it, as someone who has never seen the documents. The build checked is `yard-join` (`yard/packages/content-noir/src`, `yard/packages/client/src`), and the pictures are `art-runs/yard-noir/final/B`, each one named below looked at.

## The verdict

- **The hook is not weak, odd or a parody.** It is a guilt said in the first line of every run, "Start with what I signed.", and it holds on the fiftieth run as well as the first. No line pleads for Augie. The wit stays in how people talk ("Principal ain't the debt"), never in the stakes. He would repeat it to a friend: "A detective hunts a missing girl. His own signature sold her."
- **No sum is left on the hook.** The sums still in the city are wages, bribes and robberies: *Twelve Dollars and a Watch*, "a dollar a body", Bridget's eleven dollars, a nickel for a rumor. None touches Augie or the Pruitts, and the years ('21, 1921) are dates. Checked by a grep of the built content against `changes-from-v2.md`; every hook string the grep finds is in its tables.
- **The old hook still shows in three kept pictures, and the first line of every run has an accidental pun** (faults 2 and 3).
- **He would remember the villain after one run, if he sees the intro.** Ashworth is the gray-gloved hand that held out the pen, the glove on the mirror at Act 1's close, three spine lines in Act 2 that name him, and the gloves at the Ball and behind the glass. What makes him stick is the pen: the villain is tied to the hero's own sin. That tie is on one panel that plays once a profile, the owner's profile will never play it (fault 1), and on later runs no screen says the gloves are the pen's (fault 6).
- **Every fight has a reason he would feel.** Act 1: Dot, then Dot in a cage and Augie's name said in front of her. Act 2: a mayor who floods his own strike. Act 3: the lamps climb to Augie's landing, and behind the glass "One is yours." Ordinary fights keep v2's reasons, and the hook adds no case, which is right.
- **The title.** He would accept *Her Mark* but not yet be glad of it. "Mark" is already a card, a rule and a kind of chip in this game, the same kind of clash that sank *Witness My Hand*, and alone on a plate it reads like the romances the title search itself found (fault 4).
- **Read cold, a run makes sense.** The stumbles are the ones listed below. Three things that look like stumbles are not: "WITNESS A. SLOANE" on intro panel 2 comes before the player knows Augie's surname, and panel 4 pays it six seconds later; "on account" is the act's title and Tuesday's line explains it at the Jungle; Tom Pruitt is first named in Act 2's opening, and his surname says who he was.
- **The word budgets hold.** Recounted: the intro's panels 46, Act 1's close 43, Act 2's opening 39 and Act 3's 43 with the act card, the ending 39, the call 24, the Ball's opening 28, the Jungle 36 (44), Big Sal 32.

## The faults, worst first

### 1. The owner will never see the new intro

- **Where.** `client/src/shared/session/profile.ts:14`: `introSeen` is a boolean. `save.ts:1-4`: a new build keeps the profile ("a new build keeps the player's history"), under the save key `yard.noir.save`, which the rename keeps. `shared/app/store.ts:546`: a profile with `introSeen` gets no panels. `changes-from-v2.md` §8 even plans a test that such a profile "still meets the black line and no panel". Room 9's new scene plays once to an old profile because its id is new; the intro has no id.
- **Why he would mind.** Every profile that played Four Dollars skips all four new panels: the carbon with its witness line, Dot's photograph, the stove, the gloves and the rule line. His profile is the first of them. The villain was put in the intro because he could not remember the villain. He will open the new build, hear "Start with what I signed." on black, and go straight to Ida's call. He first meets the gloves after Act 1's boss, as a stranger at a mirror. He never sees the hand hold out the pen unless he finds Settings' PROLOGUE.
- **Smallest fix.** Record which intro a profile saw, not whether it saw one. `introSeen` becomes a number, an old `true` parses as 1, this intro is 2, and the panels play once to a profile below 2. The planned test becomes: a profile saved by the four-dollar build sees the four new panels once, then the black line alone. No word changes.

### 2. The close of the hook shows a coin purse, not the carbon

- **Where.** `panel.doorstep_home`, `panel.end.court` and `panel.a2.home`, all kept in `art-list.md`. Each was painted for four bills knotted in a handkerchief, and in each the knot is the size of a few coins. `panel.a3.carbon` paints the carbon as a full printed form, folded in thirds and wider than Dot's hand. `art-list.md`'s own rule is that "Ida's carbon is one paper in every picture ... folded in thirds, as `panel.a3.carbon` painted it". These three pictures break it.
- **Why he would mind.** Two of them are the hook's last images, on every won run. In the doorstep panel Dot presses what reads as a handkerchief into her mother's hands, and Ida asks "What's it say?" of a handkerchief. A knot of cloth in a palm is how the poor carried money in 1931: the four dollars show through at the place the hook closes. He has caught pictures that don't match their story before (5.14, the same woman in three acts).
- **Smallest fix.** Repaint `panel.doorstep_home` and `panel.end.court`, one named thing each, the way `panel.doorstep_home`'s coat was repainted. The knot becomes the lilac carbon, folded in thirds, with the handkerchief open under it: Dot presses the paper into Ida's hands; the clerk passes the paper back across the rail with the handkerchief around it. `panel.a2.home` can stay, because its line names the carbon, or take the same change. That is two or three jobs on top of the seven, and no line changes.

### 3. The first line of every run puns on its first noun

- **Where.** The epigraph (`NewRun.tsx`, census W3): "The Flats smell like wet coal and other people's laundry. Mrs. Pruitt's hands smelled like lye, and her carbon smelled like both."
- **Why he would mind.** On a first run "carbon" comes before any picture of it, one clause after "wet coal". Coal is carbon. Read cold, a carbon that smells like coal is a chemistry joke, or a lump of coal. It is the one accidental wink in the story, and it opens every run.
- **Smallest fix.** "...and her carbon copy smelled like both." (23 words). The object keeps its one name, and "copy" says what it is, once, where the player first meets it.

### 4. "Mark" is already a card, a rule and a kind of chip

- **Where.** The grifter card *Mark* (`content-noir/src/cards/grifter.ts:49` on `yard-join`, `:41` on the trunk). Rule 192 in story v2's `BUILD.md` (R6): "an enemy may carry a mark, such as *Amphibious* or *Diving Dress*". `STORY.md` §11 lists "The marks". `title.md` says "no card, relic or screen reads 'mark' as a joke" and does not name the card.
- **Why he would mind.** *Witness My Hand* was dropped because in a deckbuilder "hand" is a game word. Here "mark" is one too: a card in the player's deck, a rule in the wiki, and the glossary's name for Hale's chip. It is milder than "hand", which is on screen every turn, but it is the same kind of fault. And the nearest titles the search found are a romance (*His Mark*), a romcom (the 2022 jam game) and a young-adult novel (*Making Her Mark*). Under the noir cover with "Harrow, 1931" beneath it, the title holds. Alone, on the shelf's plate or the tab, it reads like them.
- **Smallest fix.** Rename the card (*Size Him Up*, say; its id and effect stay) and call rule 192's chips *traits* in the rules and the glossary. Rule 192 is not built, so that costs one word. *Marked Deck* and *Marked Bill* use "marked" in its crime sense and can stay. Then "mark" on screen means only an X, a chalk sign or the Hill's choosing, the readings `title.md` gives, and `title.md`'s line can be made true. If the card keeps its name, *What I Signed* is the better title: it is the first line of every run, and it clashes with nothing.

### 5. "You witnessed these windows."

- **Where.** The last boss, as beat 2 opens, every run: "Come in, Mr. Sloane. You witnessed these windows. One is yours."
- **Why he would mind.** It is the one hook line that does not parse. Augie witnessed notes, not windows, and "to witness a window" also means to see one, so at the climax it reads as wordplay. It is the odd line in a story otherwise played straight.
- **Smallest fix.** "Come in, Mr. Sloane. You witnessed their notes. One window is yours." (12 words, was 11). "Their" points at the people in the windows, whom the picture shows.

### 6. The Ball names the gloves, but nothing says Augie knows them

- **Where.** The Ball's opening, every run in Act 3: "The League's memorial ball for Mayor Hale. Ashworth gave the eulogy in gray gloves. He had something of mine. I had papers for him, my affidavit on top."
- **Why he would mind.** The gloves are in the intro so that the man is known by sight before he is named, and the Ball is where he is named. But the pen in a gray glove is on a panel shown once a profile, and the gloves at Act 1's close are only "a man in gray gloves". On a later run no screen says these are the gloves that held the pen. "He had something of mine" is the stock line the judges named, turned around, and no screen says what it is. Discovery's "Beside her name, mine." answers it only by echo, two cases later.
- **Smallest fix.** "...Ashworth gave the eulogy in gray gloves. I knew the gloves. I had papers for him, my affidavit on top." (27 words; the limit is 30). Recognition is the beat. It plays on every run that reaches Act 3, and for a profile that saw the intro, "knew" reaches back to the stove. If "something of mine" must stay, it needs a screen that says what the something is.

### 7. Day 7's voice names the Trust four days before the spine does

- **Where.** Act 2, day 7, on the telephone: "The Trust remembers its witnesses, Mr. Sloane."
- **Why he would mind.** No spine line names "the Trust" until the Last Rally's close on day 11, so a run like Run B, with no follow-ups and no elites, may meet it first on the telephone. The built Acts 1 and 2 never say it, and story v2's first spine use is the Last Rally. A voice that threatens in the name of something the player has not heard of is noise, not dread.
- **Smallest fix.** "The Hill remembers its witnesses, Mr. Sloane." (same count). "The Hill" is on the spine from Act 1 ("The rest go up the Hill", "Hill stakes me", "Up on the Hill, a man in gray gloves felt it burn"), so the voice is the gloves' without a name.

### 8. Smaller

- **Discovery's list reads as a riddle.** The cracked close is the one place a run is told how the mirror opens, and "names read, something rung, lit, said, drawn" does not scan. Restore v2's list and pay for it in the first sentence: "A rent roll from 1849, every name witnessed. Dot was in it, unpaid. Beside her name, mine. Page one said how his door opens: names read, something rung, something lit, words said, a door drawn. Three will do." (38 words, 45 with *joe_named*'s add.)
- **Room 9's *Where It Says Witness* hands him the wrong paper.** "Strand slides the statement across" makes it Augie's own statement, and nobody signs his own statement as its witness. "Strand slides a statement across and uncaps his pen. 'Where it says witness, Mr. Sloane.'" (15 words). Strand wants him to witness someone else's, which is the 1921 pen held out again.
- **Ida climbs the stairs of the man who stood at her stove.** No line says why she does not know his face, and none needs to on screen. §2.1 and the bible should say she never looked up from the stove, so that no later line has her recognise him.

## What is right, and must not be lost in revision

- "Start with what I signed." on black on every run, by the build change in `advancePrologue`. The guilt is the first line of the fiftieth run, and nothing in it can be spoiled.
- "I read it to her. Not the last line." The Act 1 office tooltip says the whole hook in nine words.
- One line of rule, over the picture of the act it describes: "An X isn't a signature without a witness. I was the witness." No screen explains more.
- The Ragman naming the witness in front of Dot, in all three forms, and "She didn't take my hand." Here "my hand" is literal, in a sentence about a cage, and is not the title's pun.
- "I'd witnessed two years of them and never read one." over the lighter. The burn now carries guilt as well as horror, so the owner's own line, "You burned it? That was evidence.", lands twice.
- The reading motif in play: Augie reads the men's notes into the microphone at the Last Rally, and "This time I read every one." when *Read the names* fills. The hook closes on a step the player fills.
- Ida's arc in four lines: "Read it to me." on the landing, the plaintiffs' table, then "What's it say?" asked of Dot and not of Augie, and "Nothing now, Ma." She never speaks to him again, and no line says so.
- "Dorothy Pruitt. Spell it right." Dot is the plaintiff, not a prize a second time.
- Act 3's threat lands on Augie by cause, with no second rule: he served Ashworth (day 5), the lamps climb to his landing (day 9), and behind the glass the boss's head is an empty lit window. "One is yours."
- One name for the object, "Ida's carbon", with "paper" left as the trade's word. "Gray" is said only of Ashworth; Hale's gloves are white.
- No price for Augie anywhere, and the city's small sums kept as the city's.
- Children by implication only. The 1921 panel shows hands, the carbon says ONE GIRL, ON ACCOUNT, and everyone on screen is grown.
- The shelf's line: "Harrow, 1931. A laundress who can't read brings an ex-cop the paper that sold her daughter. His name is on it. A noir detective deckbuilder."
- The witness column on `panel.a1.pages`, set in code, is the decision's "seen, not only said". When it is repainted, look at a frame at the size the client plays it and confirm "A. Sloane" reads.
- The refrain with no sum in it: "Again, from what you signed." and AGAIN, FROM THE TOP, and the won run is "the one we'll keep".
