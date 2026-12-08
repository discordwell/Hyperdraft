# Judging the five hooks: a run is a handful of pieces

The goal is a hook for HYPERDRAFT YARD's first game that replaces the four dollars (BRIEF 5.14, 5.17). This file judges the five candidates in `story-v3/hook-*.md` under one lens: a run shows a handful of the story's cases, in an order the player chose. Each hook is checked against `story-v2/for-the-harness.md`. Does it read as intended from any handful? Is its person or object traced from the first panel to the last, with no gap and no coincidence? Does every boss fall for a reason the player has felt? Does starting the run again still make sense?

**The verdict.** *Witness My Hand* (`hook-augie.md`) first, then *The Pruitt Girl* (person), *Something of Mine* (free), *Crown Hill* (city) and *The Ragman's Book* (object). The winner should take one idea from each of the other four (section 4).

Read for this: the five hooks and `census.md`; `story-v2/STORY.md` sections 1 to 10 and `for-the-harness.md`; BRIEF 5.14 and 5.17; `docs/design/brand.md`; the build in `yard-join/yard` (`client/src/shared/app/store.ts`, `client/src/run/Room9.tsx`, `client/src/run/NewRun.tsx`, `content-noir/src/act1/hooks.ts`, `content-noir/src/acts.ts`); and the paintings `panel.a2.home` and `panel.end.court` in `final/B`.

## 1. Three facts from the build that bear on every hook

1. **The intro panels and the black beat play on a profile's first run only.** `advancePrologue` (`store.ts:542-557`) moves from the freeze to the black beat only while panels remain, and panels are 0 once `introSeen` is set. Pressing Esc on the freeze also marks them seen. On every later run, a hook lives only in these places:
   - the NEW RUN epigraph, every run;
   - Act 1's call on the cold open's case card, every run;
   - the office caption and prop;
   - the spine;
   - after a loss, Room 9 and the Over button.

   City, object and augie each say their black line opens every run. It does not. Only free says so correctly.
2. **Room 9 plays one scene per loss**, the first eligible, and each scene once a profile (`Room9.tsx:22-37`). *From the Top* plays on the first loss and the Act 2 scene on the first Act 2 death. After that Strand reads back the last case.
3. **A1-8B's lead card** (`act1/hooks.ts:30`) reads "Ida pawned her wedding band at Sorkin's to pay me." Only free changes it. Under object and city Ida pays nobody, so any handful that draws 8B contradicts the hook. Under person and augie it puts a fee back on the board, and augie says Augie is never paid.

Fact 1 splits the five hooks.
- **Ida is the client (person, augie).** The hook's first scene replays on every run, because the call is the hire.
- **The villain is the client (object, city, free).** The hire is shown once a profile. Later runs only imply it through Ida's call and the office tooltip.

## 2. The three imagined runs

- **Run A, a short loss in Act 1.** The profile's first run. The player sees the epigraph, the black beat and the four panels, the act card, and Night Court as the cold open with the call on its card. Then the office twice, Ninth Street Shakedown, and death on day 3. Room 9 plays *From the Top*, then the Over button. The next run opens on the epigraph, the freeze and the call, with no black beat and no panels.
- **Run B, a win that skipped most optional cases.** A later run, so no panels. Every spine piece is seen, plus a street case most days. There are no follow-ups and no elites, and the kit is topped up at the boss.
- **Run C, a win that saw everything.** Hard. The run takes every pool case and every elite: Night Court, Lottie, the Wine Cellar into the Study, Sorkin 8B, Big Sal, Twelve Dollars, all of Act 2's pool and all of Act 3's.

## 3. The five hooks

### Witness My Hand (augie): first

**Strongest point.** This is the only hook where the case is Augie's by something he did. The game's restart frame already fits it. Room 9 is Augie giving a statement to a cop. Under this hook a lost run is a statement that did not hold, the won Over screen's "This is the one we'll keep" is testimony that stands, and the title is the formula written under a sworn statement.

**Worst fault.** Its object's name is shared. On the spine, "paper" means four things:
- Ida's carbon ("Ida's paper on the blotter");
- its original ("Her paper went back up");
- the Trust's notes ("The Trust still had its paper");
- the miners' debts ("the Ragman's paper").

Rule 11 wants the carried thing to be one thing whenever it is named. The harness's hook-word check would also flag every one of these lines.

**The four checks.**
- **Any handful.** The hook is carried on the spine in all three acts: the call, the office, the Jungle's clipping, the loft's opening, Act 1's closing, Act 2's opening, Act 3's opening, the Ball, the boss and the ending. Every changed pool line adds to it. The one break is fact 3.
- **The thread.** Ida's carbon stays in her knotted handkerchief the whole way. It goes from the desk to the blotter in Act 1, to Augie's palm on her stoop, back to the blotter in Act 2, under Dot's hand, to the clerk's window, to the court, then back through the clerk and Dot to Ida. There is no gap. The handkerchief paintings serve as painted: `panel.a2.home` and `panel.end.court` show a small knotted bundle with no bills.
  The coincidence is that Ida, who cannot read, picks the one ex-cop whose name is on her paper. Two things answer it on screen. She picks him for the 1928 trial (the call), and he witnessed "half of them" (Act 1's closing). Dot's clipping gives her a cause of her own.
- **Each boss.**
  - The Ragman: Dot is in his cage, and he says "You witnessed hers, at my stove."
  - Hale: unchanged. The hook adds only Dot's "You know the Ragman's paper".
  - Ashworth: Dot is on his roll, unpaid, a lamp is lit under Ida's window, and he says "You witnessed them." This last reason is guilt more than threat.
- **Starting again.** The best of the five. "Again, from what you signed." and *Where It Says Witness* turn each restart into the statement taken again. The call replays the hire every run.

**The runs.**

| Run | What the player understood |
|---|---|
| A | The whole hook in four panels: a missing girl, a mother who cannot read, and the detective's own name on the paper that sold her. The call adds the irony that she came to him because he stood up to the captain. After the death, the next run opens on the call and the paper on the blotter, and it reads as the same statement told again. |
| B | No panels this run. The Jungle's clipping raises a question: why does she carry my picture? The loft answers it aloud with Dot watching, and Act 1's closing gives the scale. Act 3 turns the confession into the case: "You weren't one", "I read it first", the affidavit at the Ball, "You witnessed them", and "Void, Ma." Act 2 carries the hook in two lines only. |
| C | 8B adds "I made my mark. Who reads?", the same blindness from Ida's side of the paper. Big Sal's page adds to it. The one contradiction is 8B's lead card, "to pay me". |

### The Pruitt Girl (person): second

**Strongest point.** The hook is on screen in every act, and its last boss has the most felt reason of the five. On Act 3's day 9 the rent takes Dot, and Ida climbs the stairs with her boots. The last fight has *Open her window*. The thread is the cleanest of the five: one photograph goes from Ida to the blotter in every act and back to Ida.

**Worst fault.** The case is Augie's only because a mother hired him. "The police wrote her off. I used to be the police." gives no reason it is his rather than any detective's. "Find the missing girl" is the genre's oldest premise. Between the loft and Act 3's day 9, the stake is one abstract line, "The Hill had her name". Dot is also rescued twice, which leans on the damsel shape the file guards against.

**The four checks.**
- **Any handful.** The hook is carried on the spine. Five every-run lines set up day 9's collection before it comes, so the second loss is a cause and not chance. Fact 3 brings back a fee.
- **The thread.** Clean, with one photograph and never a second.
- **Each boss.** The Ragman: Dot in the cage and "She's spoke for." Hale: unchanged, plus one seam line and her father's pithead. Ashworth: Dot taken.
- **Starting again.** Strong. *Closed in a Day* ("We closed her file in a day, Mr. Sloane. You keep opening it.") makes each restart the act of looking again, which is Dot's own thesis at Discovery. The call is the hire every run, and it carries the whole hook even past an Esc'd intro.

**The runs.**

| Run | What the player understood |
|---|---|
| A | A girl given to the Ragman at nine has run, and her mother came to the one ex-cop who will look. Night Court adds a gentleman. The hook is plain and straight. It raises no question about Augie. |
| B | Act 1 is "find her". "She's spoke for" says someone above the Ragman owns her. Act 2 holds the hook with one line. Act 3 has her sue, then her name read at the Ball, then her taken, then her window. "Somebody looked, Ma." answers Discovery. Understood as one girl, lost twice to one mark. |
| C | Everything adds. 8B's lead card puts a fee on the board. |

### Something of Mine (free): third

**Strongest point.** It reads best from any handful. Every gentleman already in the pool becomes Augie's client with no new case: Night Court, Lottie, the water tower's homburg, the Peacoat's paymaster and the Study's hand. Ida asks a question on day 1 of every run ("Nobody ever took Dot's picture, Mr. Sloane. Who give you that?"). The spine answers it at Discovery: the roll keeps a picture by every name, and hers is gone. Free is also the only file that traced 8B's lead card and the once-a-profile intro.

**Worst fault.** Augie is the villain's paid man from panel 2 to the end. Nothing on screen says what becomes of the money. Three bosses say so ("his dog", "So did you", "You'll do"). Every restart puts the player back in the villain's pay. Ida stops being the client, so the run's first scene, the hire, never replays after the first run. Strand's question "Again: who hired you?" then asks about a scene the player saw once.

**The four checks.**
- **Any handful.** The best of the five.
- **The thread.** One gap. The photograph is in Augie's coat through the Ball, Discovery and the boss. Then the clerk hands it back across the rail, and nothing shows the court taking it. The file also promises that by run four Strand wears the League's brass lamp, and it places this nowhere (rule 5).
- **Each boss.** All three name Augie's part, and the last reason is betrayal, which is felt.
- **Starting again.** It works as an interrogation, but see the worst fault.

**The runs.**

| Run | What the player understood |
|---|---|
| A | A faceless client, a girl who has "something of mine", and a mother asking where the picture came from. When Night Court is the cold open (one run in three), its gray gloves make the twist plain on day 1. |
| B | "My client's." makes it certain at Act 1's close. Two acts of complicity follow, then Discovery answers Ida's question. "You'll do." Gloves and dust. The photograph's move to the court is not shown. |
| C | Every gentleman is the client, and A1-2 names him in Act 1. Nothing contradicts. |

### Crown Hill (city): fourth

**Strongest point.** It puts a detective's proof on the spine. At Act 1's close, the pencil on the photograph's back matches the hand in the Ragman's book, and the repainted `panel.a1.pages` shows both. Custody is clean, with the photograph in court for all of Act 3. The last exchange closes the job in the player's terms: "You hired me to find her. I found her. She's home."

**Worst fault.** A careful handful exposes the villain. Alderman Ashworth is named, stamped and signing from panel 2:
- he climbs the stairs himself;
- he leaves a League-stamped photograph in his own pencil, which becomes the court's "Exhibit one";
- he sends notes signed "C.A." to the man he hires.

That is evidence handed over by the one man the story says fears being read. Day 11's "Before Mr. Fenn moves her" also has him racing his own man for a girl that man holds for the Hill, with no reason on any screen.

**The four checks.**
- **Any handful.** Carried on the spine. Fact 3 contradicts the hook, because Ida pays nobody.
- **The thread.** Clean.
- **Each boss.** Felt, through betrayal.
- **Starting again.** "Start with who hired you." works, though the hire it names is shown once a profile.

**The runs.**

| Run | What the player understood |
|---|---|
| A | A named rich client, "bring her up the Hill", and the mother's "Who for?". It plays as suspense from the first minute, with no mystery about who. |
| B | Certainty climbs from "Who for?" to "The rest go up the Hill" to "my client's hand". Day 11's note puzzles the player. The bosses are felt. |
| C | The Wine Cellar and the Study become Augie breaking into his own client's house, which plays well. 8B's lead card contradicts the hook. |

### The Ragman's Book (object): fifth

**Strongest point.** It has the best pitch of the five: "You're hired to find a stolen book, and your name's in it." It is built on the owner's own object. The Ragman's notebook is hunted in Act 1, carried through Act 2, filed in Act 3 and read aloud at the mirror.

**Worst fault.** In Act 3 the book is in two places at once, on every run.
- The opening cutscene files it at the clerk's window as Exhibit A, and the repainted `panel.a3.clerk` shows it on the court's marble with a tag.
- The office then shows it on Augie's blotter.
- The mirror needs it in his hands.
- The ending has the clerk hand it back.

Rule 11 fails on the spine. Rule 2 fails as well: Augie's name is in the back pages, in the client's hand, and the file says the cause is "never said aloud". A player reads "Hers. Mine." at Act 1's close and is never told why.

**The four checks.**
- **Any handful.** Fact 3 contradicts the hook. The story also has to rename the Trust's books to ledgers and the paymaster's book to the payroll, and change the ritual's rule 8.2.
- **The thread.** It fails in Act 3, as above. Ashworth also leaves his book with Augie for all of Act 2.
- **Each boss.** Felt, through betrayal and Augie's own mark.
- **Starting again.** "Again, from the book." is a commission repeated, and it gives the loop no meaning.

**The runs.**

| Run | What the player understood |
|---|---|
| A | A shady client, a girl with his book, and Ida's push: "bring my Dot home first". This is a good opening question. |
| B | "Mine." is never answered. The book is filed at the court and then sits on the blotter. The Ball's "the voice that hired me" reveals what Act 1's homburg already showed. |
| C | 8B's lead card contradicts the hook. |

## 4. Ranking, reasons, and the grafts

| Rank | Hook | Why |
|---|---|---|
| 1 | Witness My Hand | Augie's own reason for the case, the best fit with the restart frame, a clean thread, and the cheapest pictures (four image jobs, with every handkerchief panel kept). Its faults can be fixed with words. |
| 2 | The Pruitt Girl | The cleanest thread and the most felt last boss. It also survives an Esc'd intro, because the call is the hire. It loses on why the case is Augie's. |
| 3 | Something of Mine | The best reading from any handful. It loses on the restart, which re-enlists the player as the villain's man, and on the hire being shown once. |
| 4 | Crown Hill | Clean custody and a real proof, but a villain who hands over his own evidence, and a hole about Fenn. |
| 5 | The Ragman's Book | The best pitch, but two spine failures on every run, and the most churn to the rest of story-v2. |

**Trying to break the first choice.**

1. **Coincidence.** Holds. The 1928 trial and "half of them" are said on the spine, and Dot's clipping gives her a cause.
2. **Later runs lose panel 4.** Partly breaks. The confession then lives in a hover tooltip until the loft. Fix: put "Her mark. Under it, mine." in Act 1's office caption, which is shown on every visit.
3. **Tone.** The owner said not to go hard on the child themes, and the hero witnessed a girl put on account. Holds. No child is shown, and the weight moves onto the hero's guilt, which is noir's ground.
4. **The villain's need for a witness is on no screen.** Holds for play, since "You witnessed them" is enough. The graft from free makes it visible at no cost.
5. **Act 2 goes quiet.** Holds. The hook has two lines there, and no rival's Act 2 is thicker.
6. **Dot's agency.** Holds. She frames the case ("A mark needs an honest witness, mister. You weren't one."), files it, and reads Ida the word.
7. **The title's pun.** Partly breaks. See section 5.
8. **Rule 12.** Augie says "what I signed" in the black beat and again in panel 4, ten seconds apart. Change one of them.

It holds. It is kept.

**What the winner should take from each losing hook.**

- **From The Pruitt Girl: the day 9 collection.** On Act 3's day 9 the note Augie witnessed in 1921 comes due, before the court can void it.
  - Dot is taken, and Ida brings her boots.
  - The last fight gains *Open her window*.
  - Ashworth's line folds in: "Miss Pruitt was entered in 1921, Mr. Sloane. You witnessed it."

  This gives the last boss a threat to feel as well as guilt. The cost is one figure (`person.dot_window`), one prop and one passage. She is taken for suing, which is the damsel guard.
- **From Something of Mine: a day-1 question answered on the spine at Discovery.** Discovery's roll keeps a witness beside every name, and Augie finds his own beside two years of them. That puts the villain's need for a witness, and the ground for voiding every note, on a screen every run. Take its 8B fix too: the lead card drops "to pay me".
- **From Crown Hill: the proof in the picture.** Set the witness column in code on `panel.a1.pages` (or `panel.a1.book`), the way Crown Hill sets the pencil on the photograph's back. "Mine was beside half of them." is then seen as well as said.
- **From The Ragman's Book: one name for the carried thing.** The object hook renamed the Trust's books so that "the book" means one thing. Here, call the carried thing "Ida's carbon" in every line, tooltip and story-bible hook word. Keep "paper" for the trade's notes. This fixes the winner's worst fault.

**One build change all five assumed.** Every hook wrote its black line as if it opened every run. Playing the five-word black beat on every run, and the panels once a profile, would make "Start with what I signed." land on each restart. It costs 1.4 seconds a run and a branch in `advancePrologue`. Otherwise, correct the claim in the winner's text.

## 5. The titles

| Title | Stands on its own? |
|---|---|
| **Witness My Hand** | Yes. It is grave, period and three words, and it reads as an oath before the story explains it. The risk: in a card game "my hand" is the cards, so the title screen offers a pun every session, and a wink is what the owner objected to. The legal lines that would steer the reading (the black beat, panel 2) play once a profile. The hook's own alternates are colder (*Countersigned*) or name someone else (*Her Mark*). The owner should see the pun named before he rules. |
| **The Pruitt Girl** | Yes. It reads straight, as a period case name, and the owner has already played under it as Act 1's name (`acts.ts:22`). It sits near the 2010s "Girl" thrillers. |
| **Something of Mine** | Weakly. It is a line of dialogue whose turn lands only after play. Cold, it could title a romance as easily as a noir, and it is a stock villain line. |
| **Crown Hill** | No. A place name promises nothing without "Harrow, 1931" under it. The two files also disagree on prior use: city found no work by the name, and free found a 2014 small-press novel and a 1951 *Mark Saber* episode. |
| **The Ragman's Book** | Yes. It is a curious object title. "Ragman" leans to horror (DC's Ragman and two horror novels), and it names a thing whose owner dies in Act 1. |
