# Her Mark: the story

The story the game is built from. It covers the hook, the villain behind the three acts, the cast, every act and case, the cutscenes between acts, Room 9, the ritual, Act 2's water, the office and the names. It is story v2 (`../story-v2/STORY.md`) carried over section for section with a new hook worked through every part of it, so a builder needs no other file. It answers BRIEF 5.14 and 5.17, read with 5.4 (few words), 5.7 (the office and the city) and 5.10 (build bold). Player-facing lines keep v2's limits: a case opening 30 words, a closing passage 45 with its adds, a lead's what 25, a hook 12, a cutscene panel 12, a cutscene 48 with its act card, the intro's black beat 5 and its panels 46. Every new line below carries its count, made by splitting on spaces with speaker labels and the act card's dot left out.

Sources: BRIEF 1.4, 5.x and 5.17; the five hooks, three judges and the census beside this file; story v2's `STORY.md`, outlines, critiques and `for-the-harness.md`; the build on `yard-join` (`yard/packages/content-noir/src`, `yard/packages/client/src`); the story bible and checks on the harness's trunk (`yard/games/four-dollars/bible/story.ts`, `yard/packages/lint/src/story`); the pictures in `art-runs/yard-noir/final/B`, each looked at. `content/` is `yard/packages/content-noir/src/`. `changes-from-v2.md` lists every changed string old beside new with its file, `art-list.md` every picture, and `title.md` the title search. This revision answers the three critiques beside this file (`critique-owner.md`, `critique-pieces.md`, `critique-build.md`); section 14 says what it did with each fault. `BUILD.md` beside this file is the order to build it.

## Summary

- **The hook is Augie's signature.** In October 1921 Augie Sloane, a patrolman, stood at the Ragman's stove and witnessed the note that put Dot Pruitt, nine, on account. A gentleman in gray gloves held out the pen. Augie wrote Ida's name around her X and signed beneath, and never read it. Ten years later Ida, who cannot read, brings him her carbon of that note and asks him to read it to her and bring Dot home. He reads her all of it but the last line. In Act 3 he swears to it in open court, and the court voids every note in the Trust's books. The title is **Her Mark**. No sum is named anywhere, and the hook carries no number.
- **The villain is Alderman Corwin Ashworth**, chairman of the Ashworth Trust and of the Civic Improvement League. He signed Harrow's charter in 1849 and lives on the years of the people he sends behind his mirror. His Trust stakes the Ragman, and his League pays for every Hale campaign. Every run hears both on its spine. He is the gray gloves: seen in the intro, at Act 1's close, at the Ball and behind the glass, so he is known by sight before he is named.
- **Dot is the missing girl in Act 1 and the ally after it.** Augie finds her in the Ragman's cage. In Act 2 she asks for his help. In Act 3 she sues the Trust in her own name on her mother's carbon, and the witness on it is her case.
- **Act 1, On Account:** the Ragman and debt. **Act 2, Black Water:** Mayor Hale's colliery, a union mostly in the right, a deep shift that comes up wrong, and a flood that spares only the mayor and his divers. **Act 3, The Long Night:** the papers served, Ashworth gone behind his mirror, Augie's own name on his roll, and a ritual made of what the run found.
- **Between acts:** the rewards, a closing cutscene, a full or near-full heal, the act card, an opening cutscene, and then the office. No fight follows a boss.
- **The ritual:** five kinds of piece. The book comes every run. Bell, candle, chant and chalk come from elites, about half the pool and street cases, and Act 1's chalk, and the boss tops a thin kit up. Every run ends with three or four. Each piece is a step at the mirror, and the bell, candle and chant each take one weapon from Ashworth behind it.
- **Every run opens on the same line.** "Start with what I signed." plays on black at the start of every run. The four intro panels play to each profile until a run has shown the last of them, and once more to a profile that saw an older intro. Act 1's call plays every run.

---

## 1. The base, and what it takes from the others

**The base is outline-villain.**

- **It reads the owner's puppet master most directly.** One man, Ashworth, is also what waits behind the mirror. The build's Landlord folds into him, so there is one villain, not a man and a thing.
- **It keeps Act 1 as the owner played it.** Dot stays the missing girl, and every trace the Act 1 cases give her now means something. Act 1's encounters, enemies and numbers stay as `yard-core2` tunes them. Act 1 changes in four places beyond its words, and `yard-core2` measures them: three optional steps pay at once (section 10.3), and the flag *sal_page* is new.
- **It handles children the way the owner asked.** Dot went on account ten years ago, so the person in danger on screen is nineteen. Children are present by implication only.
- **It makes Dot's "case from way back at the beginning of the game" literal.** Her mother's carbon is the intro's first object, with its witness line set where the player reads it. Every run then hears Ida ask Augie to read it, sees "my name on it" in the office, and hears the Ragman name its witness in front of Dot at Act 1's boss.

**Where the base is weak, and what replaces it.**

- **Act 2's shape.** From outline-run: Section Four as the cold open, with no enemies, right after a boss; a new midpoint down the shaft; and the Union Hall late in the act. From critique-cost: the Union Hall is a fixed day-11 case, so it always comes last before the boss and never collides with the midpoint.
- **Act 2's mine.** From outline-run and outline-people: a coal colliery under the lake, and one source for everything strange, the black glass and its water.
- **Cutscene length.** From outline-run: a closing and an opening cutscene at each seam, three or four panels each.
- **The ritual.** From outline-run: one step per piece with a fixed total ask, each piece answering one of Ashworth's weapons, Act 1's chalk carried in, and the margin list. From outline-people: five kinds, and the boss card naming each piece by where it came from. From critique-runs and critique-cost: the book outside the cap, an elite's piece always taken, finds on about half the cases with no alternation, and the top-up at the boss.

**Also from outline-run:** Act 1's title, On Account; Augie's 1928 testimony against his captain; the Hill Account's money going to the Hale-for-Mayor Committee; rising water that hurts enemies too.

**Also from outline-people:** Dot's exhibits as a rule at the Ball; Nell and Walt Pacek; Graves the butler, from Act 1's study to Act 3's mirrors; the miners borrowing on the Ragman's paper; Doc's salt water in a lake town's lungs; the word Amphibious on Hale's chip.

**From story v3's five hooks and three judges.** The hook is `hook-augie.md`'s, with the judges' faults fixed rather than accepted:

- from `hook-free.md`: the gray gloves and homburg on the villain from the intro on, and "something of mine";
- from `hook-person.md`: Dot names herself at the clerk's window, "Dorothy Pruitt. Spell it right.";
- from `hook-city.md`: the proof in the picture, here the witness column set in code on the Ragman's page;
- from `hook-object.md`: one name for the carried thing, and a line on a step the player fills at the last boss.

**Left out of all three outlines and the first draft:**

- a missing boy, which puts a child in danger on screen for one to three acts and rewrites thirty Act 1 passages;
- a second form of the last boss (the Spur);
- a sixth or seventh kind of piece;
- the Silver Kitchen's new elite and its new enemy painting;
- an Act 3 late case (Ashworth's Gate), and with it the new Hard elite Night Court, Again and Every Death's move to Regular (critique-cost 3);
- the Company Store as a new case (critique-cost 8);
- Dunne as an enemy at the gate (critique-cost 4);
- office composites: the two office panels are painted (critique-cost 6 and 7).

**Left out of story v3's hooks:** a client who is the villain (`hook-free`, `hook-city`, `hook-object`), because a hook that is a reveal is spent after the first run of a game begun again every run; Dot taken a second time (`hook-person`); a surety in law on the witness, because it needs a second rule (section 2, the choices).

---

## 2. The hook: Augie's signature

**In one sentence.** Ida Pruitt, who cannot read, brings Augie Sloane her carbon of the 1921 note that put her daughter Dot on account to the Ragman, and the witness who signed it is Augie.

**To a friend (11 words).** "A detective hunts a missing girl. His own signature sold her."

**Why this hook.** The game is begun again every run. A hook that is a reveal is spent after the first run. A hook that is a guilt said in the first line, "Start with what I signed.", holds on the fiftieth. It is also the only hook where the case is Augie's by something he did. The four dollars go from every line, picture and name (BRIEF 5.14, 5.17), and nothing with a number replaces them.

### 2.1 What stands under it

- **1921, the Ragman's stove.** The Fourth Precinct's captain sells the Ragman the precinct's witness. On Fridays a patrolman stands at the stove in the Ragman's loft and witnesses every note put in front of him. In 1921 and 1922 that patrolman is Augie Sloane, thirty-one. It is a post his captain gave him. He never reads one note, and he never asks. Ida never looks up from the stove, and does not know the patrolman's face.
- **The mark.** A debtor who cannot write makes an X. The witness writes her name around it and signs beneath. Without the witness the X binds nothing. One line on screen says this (intro panel 4: "An X isn't a signature without a witness. I was the witness."). No screen says more.
- **October 1921.** Ida, who borrowed from the Ragman for coal that February and cannot meet the interest, makes her mark on the note that puts Dot, nine, on account. A gentleman in gray gloves, down from the Hill for this one, holds the pen out to the patrolman. Augie writes "Ida Pruitt, her mark" around the X and "Witness A. Sloane, Fourth Pct." beneath. The original goes into the Ragman's book and up the Hill to the Trust. Ida keeps the carbon, knotted in her handkerchief, for ten years, and never reads it.
- **1926 and 1928.** Dot, fourteen, reads her mother's carbon. In 1928 Augie testifies that his captain took the Ragman's envelopes. He never says what he signed. The captain walks, and Augie is finished at the Fourth. Tar Street remembers the cop who stood up to his captain. Dot, sixteen, clips the trial and keeps it under her lockpicks.
- **1931.** Dot lifts the Ragman's book and runs. Eleven days later Ida climbs Augie's stairs with her carbon: "Read me this carbon. Bring my Dot home." He reads his own hand. He reads her all of it but the last line.
- **Why the villain wants a witness.** Ashworth's door takes only what is given before a witness. That is why the Trust pays the Fourth's captain, and why the Ragman's book and the Trust's roll keep a witness beside every name. No screen states the rule. The player sees the witness column on the Ragman's page (Act 1's close) and hears Augie find his own name on the roll (Discovery).
- **Why the last boss falls, felt.** Guilt and threat, both Augie's. The lit windows behind the mirror hold people sent up the Hill on notes he witnessed. His own name is on the roll beside Dot's. The League's lamps come for him: one at his window, then the length of his street, then his landing. Behind the glass Ashworth tells him one of the windows is his. Dot is not taken again: she is the plaintiff.
- **How it ends.** Augie swears in open court to what he witnessed. Every note in the Trust's books was witnessed so, and the court voids them all. Ida hears whose name was under her mark at the plaintiffs' table. On her doorstep she asks Dot what her carbon says now.

### 2.2 The one object: Ida's carbon

- **One name.** The carried thing is **Ida's carbon**: the carbon copy of her note, from her knotted handkerchief. Augie's narration says "her carbon" where Ida is the subject, and Dot says "Ma's carbon". The word "carbon" names nothing else in the game: the Steward's Report's lead, which said "carbons", now says "kept copies" (`changes-from-v2.md` section 2). The epigraph says "her carbon copy", once, where a player first meets the word, so it cannot read as coal.
- **"Paper" stays the trade's word** for notes in general: "the Ragman's paper", "The Trust still had its paper", "His paper ain't". The Ragman's dying "Her paper went back up" is the original, named once and never shown.
- **One copy on screen.** Only the carbon is ever painted. The original lives in the Trust's books and is voided with them.
- **Its path.** Ida's hands (intro) → the office blotter (Act 1) → Augie's palm on Ida's stoop, because she won't have it in the house (Act 2's opening) → the blotter (Act 2) → open under Dot's hand beside her tin (Act 3's opening) → under the clerk's bars, an exhibit (Act 3's opening) → the court (Act 3; the blotter is bare) → back across the rail to Dot (the ending) → Ida's hands on her doorstep (the ending).
- **For the harness.** The bible's object is `{ id: "hook", name: "Ida's carbon", hook: ["carbon", "her mark"], held: { "1-2": "Augie, on the blotter: Ida won't have it in the house", "2-3": "Augie on the blotter, then the court: filed at the clerk's window", end: "Ida, from Dot on the doorstep" } }`. The hook lint matches word starts, so "carbon" alone is safe: no other line says it. The bible on the harness's trunk holds it so and passes every story check (`BUILD.md` H1).

### 2.3 The gray gloves

Ashworth wears fine gray kid gloves and a gray homburg in every picture of him. The gloves are how the player knows him before the Ball names him. Hale's gloves are white (`panel.a2.under`), so every line that means Ashworth says "gray".

| Where | Seen | The picture | The words |
|---|---|---|---|
| Intro panel 4 | once a profile (7.1) | `panel.intro.stove`: a gray-gloved hand holds the pen out to a patrolman's bare hand, a gray homburg's brim at the edge | (the rule line) |
| Night Court, cold open | one first day in three | none | "Dot ran from a gentleman in gray gloves, not from the Ragman's boys." |
| Act 1's closing, panel 4 | every run that wins Act 1 | `panel.a1.hill`, repainted: his gray-gloved hand on the mirror's frame | "Up on the Hill, a man in gray gloves felt it burn." |
| The Ball | every run in Act 3 | `person.ashworth`, as painted: gray gloves holding the folded notes of his eulogy | "Ashworth gave the eulogy. I knew his gray gloves. He had something of mine." |
| Behind the glass | every run at the last boss | `char.ashworth`, as painted: gray gloves, gray homburg | "Come in, Mr. Sloane. You witnessed their notes. One window is yours." |
| The ending, panel 2 | every won run | `panel.ledger` | "Nobody found Ashworth. They found his gloves, and a lot of dust." |

The pool already gives him the homburg (the water tower, A1-4, the Peacoat) and his name in Act 1 (the Wine Cellar, A1-2). The spine names him in Act 2 (Down Number Nine's "Mr. Ashworth's League", Hale at the gate) and shows him at the Ball.

### 2.4 How it sits on what the player does

- **Reading.** The man who never read what he signed fills *Read the debts* at the Ragman's loft and *Read the names* at the mirror. When *Read the names* fills he says "This time I read every one." The book steps are his penance, with no new rule.
- **Leads and cases.** Every case is a page of the same paper trail: notes, ledgers, tickets, books. The hook adds no case.
- **Drinking.** Unchanged. The flask needs no new reason.
- **From the top.** Room 9 was always Augie's statement to Strand at the Fourth Precinct. Every run opens on its first line, "Start with what I signed." A death is a statement that did not hold, and Strand sends him back: "Again, from what you signed." The won run is "the one we'll keep": testimony that stands.
- **The office.** Ida's carbon lies on the blotter in Acts 1 and 2. In Act 3 it is filed with the court and the blotter holds the ritual's pieces.
- **No price.** No line names what Augie was paid or any sum. The Float is the only money object, a relic with no story line.
- **The tone.** Straight. Augie did it, never read one, and is not excused: no line pleads orders or youth for him. The run is what he does about it. The wit stays in how people talk ("Principal ain't the debt, Mr. Sloane. Interest is."), never in the stakes.

### 2.5 The thread

Every moment Ida's carbon or the gray gloves are on screen, in the order a run meets them. "Every run" means every run that reaches the place. The last column says who holds the carbon. Nothing recurs by chance: Augie's name turns up in the Ragman's book, in Big Sal's ledger and on the Trust's roll because every note is entered with its witness, and he witnessed two years of them.

| # | Where | Seen | On screen | The line | Words | The carbon is with |
|---|---|---|---|---|---|---|
| 1 | New run, the epigraph (`client/run/NewRun.tsx`) | every run | words only | "The Flats smell like wet coal and other people's laundry. Mrs. Pruitt's hands smelled like lye, and her carbon copy smelled like both." | 23 | Ida |
| 2 | The black beat | every run | black; Augie to Strand | "Start with what I signed." | 5 | |
| 3 | Intro panel 2 | once a profile | `panel.intro.desk`: Ida's hands untie her handkerchief; the carbon's band set in code: IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT. | "Ida Pruitt can't read. She brought me her carbon from '21." | 11 | Ida, then Augie |
| 4 | Intro panel 3 | once a profile | `panel.intro.dot`: Dot's photograph in Augie's taped hand | "It put Dot on the Ragman's account at nine. She ran." | 11 | Augie |
| 5 | Intro panel 4 | once a profile | `panel.intro.stove`, 1921: a gray-gloved hand holds out the pen over the note on the Ragman's stove; the band set: the X, and WITNESS with nothing after it | "An X isn't a signature without a witness. I was the witness." | 12 | (being made) |
| 6 | Act 1's call, on the cold open's case card | every run | Ida's shape on the door glass | Ida Pruitt on the landing, smelling of lye: "They say you stood up to your captain. Read me this carbon. Bring my Dot home." | 24 | Augie |
| 7 | Night Court's close (a cold open) | one run in three | | "...Dot ran from a gentleman in gray gloves, not from the Ragman's boys..." | | the blotter |
| 8 | The office, Act 1 | day 2, every run | `office.prop.blotter` on the desk | Caption: "Cable Street. Ida's carbon on the blotter, my name on it." Tooltip *Ida's carbon*: "I read it to her. Not the last line." | 11; 9 | the blotter |
| 9 | A1-8B's what (pool) | some runs | Ida, on the cobbler's word | "Ida pawned her wedding band at Sorkin's for the Ragman's interest. 'He gave me a paper,' she said. 'I made my mark. Who reads?'" | 24 | the blotter |
| 10 | Big Sal's close (elite) | some runs | | "...Ida Pruitt's page said one girl, on account, 1921, and the witness was me..." | | the blotter |
| 11 | The Jungle's close (midpoint) | every run | | "Under Dot's lockpicks, a clipping: my picture, from the captain's trial..." | | the blotter |
| 12 | The Ragman's Loft opens, all three forms | every run | Dot in his cage, listening | The Ragman: "Come about a debt, Mr. Sloane? You witnessed hers, at my stove." | 12 | the blotter |
| 13 | The loft's close | every run | | "...Dot came out on her own feet. I gave her back her tin. She didn't take my hand. I took the book off his wrist." | | the blotter |
| 14 | Act 1's closing, panel 2 | every run | `panel.a1.pages`, repainted: a witness column beside every name, set in code: A. Sloane | "A. Sloane, every row. Past them, marks that hurt to look at." | 12 | the blotter |
| 15 | Act 1's closing, panel 3 | every run | `panel.a1.lighter` | "I'd witnessed two years of them and never read one." | 10 | the blotter |
| 16 | Act 1's closing, panel 4 | every run | `panel.a1.hill`, repainted: the gray glove on the mirror's frame | "Up on the Hill, a man in gray gloves felt it burn." | 12 | the blotter |
| 17 | Act 2's opening, panel 1 | every run | `panel.a2.home`, repainted: Ida's carbon, folded in thirds, on the open handkerchief in Augie's palm on Ida's stoop | "Dot went home. Ida wouldn't have her carbon back in the house." | 12 | Augie |
| 18 | Act 2's opening, panel 2 | every run | `panel.a2.office`: the handkerchief on the blotter, Dot in the door | Dot: "You know the Ragman's paper, mister. Hale's miners owe on it." | 11 | the blotter |
| 19 | The office, Act 2 | day 2, every run | `office.prop.blotter` | Caption: "Rain on Cable Street. Ida's carbon on the blotter, still." Tooltip *Ida's carbon*: "'Keep it, Mr. Sloane. I won't have it in the house.'" | 10; 11 | the blotter |
| 20 | Act 2, day 7's passage (telephone) | every run | | The telephone. A voice that gave no name: "The Hill remembers its witnesses, Mr. Sloane." | 7 after the lead-in | the blotter |
| 21 | Act 3's opening, panel 2 | every run | `panel.a3.carbon`: the carbon open under Dot's hand beside her tin; its band set: IDA PRUITT, HER X MARK · ONE GIRL, ON ACCOUNT · PAY TO THE ASHWORTH TRUST · WITNESS A. SLOANE, FOURTH PCT. | Dot: "Ma's carbon. Your name under her mark. That's a case." | 10 | the blotter |
| 22 | Act 3's opening, panel 3 | every run | `panel.a3.clerk`, repainted: Augie pushes the carbon, open on its handkerchief, under the bars; Dot's hand on the marble in her grey tweed sleeve | Clerk: "Plaintiff's name?" Dot: "Dorothy Pruitt. Spell it right." | 7 | the court |
| 23 | The office, Act 3 | day 2, every run | the blotter bare where the carbon lay; the kit's pieces on it | (as built: "A gas lamp outside my window. The Flats never had one.") | | the court |
| 24 | The Ball's opening | every run | `person.ashworth` in gray gloves | "...Ashworth gave the eulogy. I knew his gray gloves. He had something of mine. I had papers for him, my affidavit on top." | | the court |
| 25 | The Ball's close | every run | | "Ashworth read my affidavit and smiled..." | | the court |
| 26 | Discovery's close (midpoint) | every run | | "...Dot was in it, unpaid. Beside her name, mine..." | | the court |
| 27 | Act 3, day 9 | every run | the flag on every lead card | "A lamp was lit on my landing." | 7 | the court |
| 28 | The last boss, *Read the names* fills | every run | | Augie: "This time I read every one." | 6 | the court |
| 29 | Behind the glass, as beat 2 opens | every run | `char.ashworth` in gray gloves before `scene.landlord`, whose head is an empty lit window | Ashworth: "Come in, Mr. Sloane. You witnessed their notes. One window is yours." | 12 | the court |
| 30 | The ending, panel 2 | every won run | `panel.ledger`, ASHWORTH TRUST CLOSES ITS DOORS | "Nobody found Ashworth. They found his gloves, and a lot of dust." | 12 | the court |
| 31 | The ending, panel 3 | every won run | `panel.end.court`, repainted: the clerk passes Ida's carbon, open on its handkerchief, back across the rail to Dot; Ida beside her | "I swore to what I'd witnessed. Every note in his books, void." | 12 | Dot |
| 32 | The ending, panel 4 | every won run | `panel.doorstep_home`, repainted: Dot presses Ida's carbon, open on its handkerchief, into Ida's hands; Augie a step below, hat in hand | Ida: "What's it say?" Dot: "Nothing now, Ma." | 6 | Ida |
| 33 | The won Over screen | every won run | Strand's file | "Seven tellings, Mr. Sloane. This is the one we'll keep." (as built; the count is the profile's) | | |
| 34 | Room 9, *From the Top* | the first loss in Act 1 | Strand | "You say you died in an alley on Tar Street, Mr. Sloane. You're drinking my coffee. Again, from what you signed." | 21 | |
| 35 | Room 9, *Where It Says Witness* | the first loss in Act 2 | Strand and his fountain pen | "Strand slides a statement across and uncaps his pen. 'Where it says witness, Mr. Sloane.'" | 15 | |
| 36 | The lost Over screen | every loss | the button | AGAIN, FROM THE TOP | 4 | |

**Who knows, and when.** Augie, always. Dot since she was fourteen, which is why she keeps his picture and will not take his hand. The Ragman and Ashworth, always. The player from intro panel 4 (once a profile), and from the call and the office caption on every run. Ida in court (ending panel 3), at the plaintiffs' table. After it she speaks only to Dot.

### 2.6 The choices this story made

Where the decision left a choice, this is what was chosen and why, one line each.

1. **The title is Her Mark.** A search found one 2022 jam game by that name and no film, novel or known game (`title.md`). The grifter card *Mark* becomes *Size Him Up* and rule 192's chips are *traits*, so on screen "mark" means only an X, a chalk sign or the Hill's choosing.
2. **The intro keeps four panels and 45 words, and the 1921 stove replaces the stairs.** The villain had to be on screen in the intro, and four panels fit the budget; `panel.intro.stairs` stays in the finals, unused. Panel 3 names the Ragman, the creditor every cold open leans on.
3. **The rule line plays on the stove panel,** over the picture of the act it describes, the one place it can say "I was the witness" without a second explaining line.
4. **At the Ball Augie knows the gloves, and says the man had something of his.** "I knew his gray gloves." makes the Ball a recognition on every run that reaches Act 3, reaching back to the stove and to Act 1's close. "He had something of mine." (the line the decision took from `hook-free.md`) is a question the run answers at its midpoint, every run: "Beside her name, mine."
5. **Act 3's threat is Augie's name on the roll, not a surety in law.** The roll already holds every witness, so Discovery's "Beside her name, mine.", the lamp on his landing and "One window is yours." make the threat felt with no second rule, on screens every run sees.
6. **The black beat plays every run** (a build change, `changes-from-v2.md`), so the guilt is the first line of every run, not only the first. Esc on the freeze goes to the black line; the panels play to a profile until a run has shown the last one; and the profile keeps which intro it saw, so a profile from the four-dollar build, the owner's among them, sees the new panels once (7.1).
7. **The call asks Augie to read her carbon** ("Read me this carbon."), so the object is named on every run, Ida's illiteracy and his silence play every run, and the ending's "What's it say?" answers a line every run hears.
8. **The doorstep line is "Nothing now, Ma.",** so "void" is said once, in the court.
9. **The step line is on *Read the names*,** the one ritual step every run's mirror holds.
10. **The ending finds his gloves, not his coat,** so the last thing seen of him is the first thing the player saw.
11. **Night Court's gentleman wears gray gloves** (was "a good coat"), so one first day in three ties the gloves to Dot.
12. **Act 2 gains one passage on day 7,** "The Hill remembers its witnesses, Mr. Sloane.", so the hook and the threat are on screen mid-act at the cost of one line. It says "the Hill", which Act 1's spine names four times; the Trust is first named on day 11.
13. **Big Sal's page names the witness,** so the pool's one ledger agrees with the book and the roll.
14. **Hook words are "carbon" and "her mark"**, which nothing else says.
15. **Act 1's closing panel 2 says the column while it shows it:** "A. Sloane, every row. Past them, marks that hurt to look at." With the column on the page, "another hand" could point at Augie's own name; the line puts the hurt on the marks, where the owner put it.
16. **Dot takes her tin back, not his hand.** Augie has had her tin since the Jungle; the loft's close hands it back on screen, and "She didn't take my hand." stays word for word.
17. **The lamps come in order:** one at Augie's window (the call), the length of Cable Street (day 5), his landing (day 9).
18. **Three painted knots become the carbon.** `panel.a2.home`, `panel.end.court` and `panel.doorstep_home` each painted a knot the size of a few coins, too small for the folded form `panel.a3.carbon` shows. Each is repainted so the carbon lies folded in thirds on the open handkerchief, and Ida asks "What's it say?" of the paper.
19. **The last boss's opening says "a door that never opened"**, so a run without the Wine Cellar is not pointed at a door it never heard of; a run with it still hears the echo.

---

## 3. The story on one page

**Before the game.** In 1849 Harrow was a fort on a cold lake, and Corwin Ashworth kept its books. Under the lake bed he found a seam of black glass, and in it a door. A person sent through the door sits in a lit window while their years run out into whoever sent them, and when the years are spent the window goes dark. Ashworth has lived eighty-two years on other people's years, and looks sixty. He calls it rent. The rent must be given before a witness, so every name on his roll has a witness beside it.

The rent is paid two ways. A mirror of silver takes the living whole and leaves their boots. The black water under the lake takes them by drowning and gives the body back, salt in its lungs and its hands clean. Either way the years go through the door.

He built the city to collect it.

- **The Ashworth Trust** holds the Flats' mortgages and stakes the Ragman the money the Ragman lends. Every note the Ragman writes is endorsed to the Trust. The Trust pays the Fourth Precinct's captain, and on Fridays one of his patrolmen stands at the Ragman's stove and witnesses every note.
- **The Civic Improvement League**, his charity, buys silver "for soup kitchens" and makes it into mirrors, and every silver mirror is a small door. Its lamplighters mark the streets where the rent will be taken. It pays for the mayor's campaigns.
- **The County Recorder** enters each October's paupers in Ashworth's hand.

He pays the rent with people nobody looks for: drifters chalked under the water tower, drowned men with clean hands, and the debtors' children the Ragman sends up the Hill. Two men run pieces of the city for him, and each believes the piece is his own.

- **Silas Fenn, the Ragman,** owns the Flats through debt, on the Trust's stake. When a family can't pay, a child pays on account. The lucky ones learn pockets. The ones a gentleman marks in the back of Fenn's book go up the Hill.
- **Mayor Ambrose Hale** owns City Hall and the Hale Colliery. In 1889 his Number Nine shaft broke into black water under the lake. Forty men drowned, and Hale came out of it younger. He has gone down into that water ever since, under three portraits with one face. The League pays for his campaigns and the Trust holds his bonds. His deep shift digs Ashworth's black glass, and his miners, paid in scrip, borrow on the Ragman's paper.

**The Pruitts are the chain in one family, and Augie is a link in it.** Tom Pruitt died in Number Nine in January 1921, and the company called it an act of God. That February Ida borrowed from the Ragman for coal. By October she could not meet the interest, and she made her mark on the note that put Dot, nine, on account. A gentleman in gray gloves held out the pen to the Friday patrolman, Augie Sloane, who wrote her name around the X and signed beneath as witness. He witnessed every Friday's notes for two years and never read one. Ida kept the carbon in her handkerchief and never read it either. Dot was one of the lucky ones: she learned pockets. At fourteen she read her mother's carbon. At sixteen she clipped the trial where its witness stood up to his captain, and kept it under the picks in her cigarette tin.

**Act 1, On Account.** Dot, nineteen and the Ragman's best dip, picks the lock on the chain at his wrist and lifts his book. In its back pages, past the names, a gentleman's other hand marks some of them for the Hill, and hers is one. She runs. Eleven days later Ida, who cannot read, brings Augie her carbon and asks him to read it to her and bring Dot home. The witness on it is him. He reads her all of it but that line. Augie works the Flats while the Ragman's men hunt Dot, and on day 9 they find her and the book. In the loft, with Dot in his cage, the Ragman names her witness to Augie's face. Augie kills him, gets Dot out of the cage, and takes the book off his wrist. His own name stands beside two years of its names, and its back pages hurt to look at. He burns it, and up on the Hill a man in gray gloves feels it burn.

**Act 2, Black Water.** The book burned. The paper did not: the Trust holds every note, and half of Number Nine owes on them. Dot comes to Augie, who knows the Ragman's paper. Section Four caves in on four men, and the company calls it God, as it did Tom Pruitt. Down the shaft the deep shift digs black glass with its lamps out, comes up not right, and sends the glass up the Hill in crates stenciled C.I.L. Local 12 runs Matt Gorski against Hale for mayor, and the company hires Coyle's guns as special police. At the last rally the union holds its hall and walks out to sit down in Number Nine until the vote. That night Dunne opens Sluice Gate Nine on the sit-down and goes under at the wheel. Hale stands in the black water talking as if he were dry. It hurts every man in it but the mayor and his divers. Augie shuts the gate, and Hale goes under like a man going home.

**Act 3, The Long Night.** Gorski wins, and the Trust still holds the paper. Dot says there is a whole legal system. Her mother's carbon names the Trust, and its witness is alive and sitting across the desk: that is a case. Dot files *Pruitt against the Ashworth Trust* in her own name, and Augie swears an affidavit to what he witnessed. He serves the papers, his affidavit on top, at the League's memorial ball for Hale. Ashworth gives the eulogy in gray gloves. He reads the affidavit, smiles, takes his gray homburg, and steps back into a mirror. He has stopped hiding. His lamps come down into the Flats, and things with a lit window for a face walk out of the glass. The court orders the Trust's books produced anyway. They are the rent roll, every name witnessed, and Dot is in it, unpaid, with Augie's name beside hers. The first page says how the door opens. The League's lamps light his window, then the length of Cable Street, then his landing. Augie gathers what he can across the city. On the Long Night he goes down Ashworth's cellar stairs, past the wine, to a door that never opened, does what this run found, reading every name on the roll, and the mirror opens.

**How it ends.** Behind the glass Ashworth is a house of lit windows with somebody sitting in each, and one empty, waiting for its witness. Augie puts him down and opens every window, and the ones who can walk out. The windows of the long-ago stay dark. Nobody finds Ashworth, only his gloves and a lot of dust. Augie swears in open court to what he witnessed, with Ida at the plaintiffs' table, and the court voids every note in his books. On her doorstep Ida asks what her carbon says now, and Dot tells her.

**How a run holds together.** Each boss runs one piece of the city for the man above him, and the money runs down from the Hill: the Trust stakes the Ragman, the League elects the mayor, the mayor digs for the Trust. The spine says each of those links on every run (section 5's table names the line). Every other case shows one link of the chain, said in full, so any handful of cases reads as one story and adds to it. The hook rides the spine too: the call, the office, the loft, Act 1's close, Act 2's opening, Act 3's opening, Discovery and the mirror all carry Ida's carbon or Augie's name beside it (section 2.5).

**Children.** No child appears on screen. Children are present by implication: "on account", names marked in a book, small coats on pegs, "lucky ones learn pockets, the rest go up the Hill". The carbon says "ONE GIRL, ON ACCOUNT"; the photograph shows Dot at nineteen; the 1921 panel shows only hands. Everyone on screen is an adult, as the bible rules (`02-story.md` §0). The ones who walk out of the windows at the end are the recent, and all of them are grown.

---

## 4. The cast

Each person below has one picture, and no picture stands for anyone else (`art-list.md`). Every line listed under a person plays on a screen, at the place named.

### Augie Sloane

Forty-one. A patrolman at the Fourth in 1921 and 1922, when he stood the Ragman's Fridays, and its detective sergeant until 1928. He has one room over a Cable Street shoe repair, and a flask.

- **Wants** one honest act that counts in Harrow: Dot home, and his name off her mother's note.
- **Fears** that nothing he does sticks, that fists and a lighter are all he has, and that Ida learns whose name is under her mark.
- **Voice.** Short declaratives, similes from work, weather and money.
  - "Start with what I signed." (the black beat, every run)
  - "An X isn't a signature without a witness. I was the witness." (intro panel 4)
  - "I'd witnessed two years of them and never read one." (Act 1's closing cutscene)
  - "I knew his gray gloves. He had something of mine." (the Ball, as it opens)
  - "This time I read every one." (the last boss, when *Read the names* fills)
  - "I swore to what I'd witnessed. Every note in his books, void." (the ending, every won run)
  - "Rent's paid, Landlord. Nobody else goes in." (the last boss, as *Back through the glass* opens)
- **Change.** He reads Ida all of her carbon but his own name, and burns a book with his name in it two years deep. He ends reading every name on the Hill's roll, his own among them, and swearing in open court to what he witnessed, with Ida in the room. The papers bring Ashworth out. The mirror still needs a man to walk into it.
- **Not excused.** He witnessed two years of the Ragman's notes and never read one. No line pleads orders or youth for him. The run is what he does about it.

### Dot Pruitt

Nineteen. Self-hacked red hair, a boy's gray tweed coat, and a cigarette tin of lockpicks with a newspaper clipping folded under them: Augie, at his captain's trial. Given to the Ragman at nine and his best dip by fifteen. She learned the courts from night court's gallery. From Act 2 she types for the Harrow Legal Aid Society, whose lawyer signs what she writes.

- **Wants** the note that put her on account voided, and nobody else on account. Then she wants it written down where nobody can burn it.
- **Fears** paper with her name on it, and being owned again.
- **Voice.** Quick and exact, Flats vowels, law words learned by ear.
  - "You know the Ragman's paper, mister. Hale's miners owe on it." (Act 2's opening cutscene)
  - "You burned it? That was evidence. There's a whole legal system." (Act 3's opening cutscene)
  - "Ma's carbon. Your name under her mark. That's a case." (Act 3's opening cutscene)
  - "Dorothy Pruitt. Spell it right." (Act 3's opening cutscene, at the clerk's window)
  - "Nobody looks for girls like me, mister. That's the whole trick." (Discovery, as it opens)
  - "Nothing now, Ma." (the ending, when Ida asks what her carbon says)
- **Where.** Act 1: her traces, and the Ragman's cage. Act 2: the opening cutscene; the clerk's table at the Last Rally; Study (she brings the safety reports). Act 3: the opening cutscene, Discovery, Study, the court and the doorstep.
- **Knows** since she was fourteen that Augie witnessed her note. She keeps his picture and will not take his hand, and in Act 3 he is her case.
- **Change.** Missing, then found. Then she is the one who teaches Augie to do it by the books. She ends free of her paper, telling her mother what it says now.
- **Look.** One look in every act: red hair, gray tweed. `person.dot` and `panel.doorstep_home` are repainted to it, and `panel.a3.clerk`'s sleeve is too, and `person.dot_league` retires.

### Ida Pruitt

Forty-six, looks sixty. A laundress on Tar Street and Tom Pruitt's widow. Chapped red hands, a man's cardigan, the knotted handkerchief with her carbon in it. She cannot read. In 1921 she never looked up from the stove, and she does not know the patrolman's face.

- **Wants** Dot home, and someone she trusts to read her carbon to her.
- **Fears** that Dot will never forgive her for making her mark.
- **Voice.** Few words, plain.
  - "They say you stood up to your captain. Read me this carbon. Bring my Dot home." (Act 1's call, every run)
  - "He gave me a paper. I made my mark. Who reads?" (A1-8B's what)
  - "Keep it, Mr. Sloane. I won't have it in the house." (the Act 2 office prop's tooltip)
  - "What's it say?" (the ending, on her doorstep)
- **Change.** From trust on Augie's landing to the plaintiffs' table, where she hears whose name was under her mark. After it she speaks only to Dot.

### Alderman Corwin Ashworth, the villain

Chairman of the Ashworth Trust and of the Civic Improvement League, and alderman for Crown Hill. Gray homburg, gray coat, gray kid gloves, and a sliver of mirror he carries low (`char.ashworth`). The gloves are how a run knows him before it knows his name (section 2.3). He signed Harrow's charter in 1849 and looks sixty.

- **Wants** to endure and to own Harrow outright: every deed, every note, every year of everyone in it. He has never thought of it as evil. It is bookkeeping.
- **Fears** being read: his books opened in a public room, and a witness who swears.
- **Voice.** Courteous, financial, never raised.
  - "Everyone in Harrow owes somebody, Mr. Sloane. In the end, me." (the Ball, as it opens)
  - "Serve me, by all means. I've waited eighty years for the paperwork." (the Ball, when *Serve the papers* fills)
  - "Come in, Mr. Sloane. You witnessed their notes. One window is yours." (the last boss, as the beat behind the glass opens)
- **Where he is before Act 3.** A run sees some of these:
  - the gray-gloved hand that held out the pen in 1921 (intro panel 4, once a profile);
  - the gentleman in gray gloves Dot ran from (Night Court, one cold open in three);
  - the house with the wine cellar and the study, the maid in debt, and his letter ("Mr. Fenn's stake renewed");
  - the brass-lamp cufflink;
  - the gray homburg chalking the water tower from a Packard with a city plate;
  - the Peacoat's paymaster;
  - the gentleman's other hand in the back of the Ragman's book, and the man in gray gloves before a mirror (every run, in Act 1's closing cutscene);
  - the C.I.L. on Down Number Nine's crates: "Mr. Ashworth's League" (every run);
  - "Mr. Ashworth is a generous man. I take his money." (every run, Hale at the gate);
  - "The Hill remembers its witnesses, Mr. Sloane." (every run, a voice on the telephone, Act 2's day 7);
  - the Hill Account's signature and the Hale-for-Mayor Committee;
  - the Trust's stamp in the paymaster's book (every run).
- **Change.** Hidden for two acts behind a bank, a charity and a pair of gloves. Served, he stops hiding and steps behind his mirror, where he means to collect the witness.

### Silas Fenn, the Ragman (Act 1's boss)

A coat of fifty coats, wider than tall, with a black book chained to his wrist. He owns the Flats through debt, on the Trust's stake.

- **Wants** to be owed by everyone below the Hill. He thinks he is king of the Flats.
- **Fears** the gentleman, though he never says so.
- **Voice.**
  - "Come about a debt, Mr. Sloane? You witnessed hers, at my stove." (the loft, as it opens, with Dot in his cage)
  - "Principal ain't the debt, Mr. Sloane. Interest is." (when *Read the debts* fills)
  - "Hill stakes me. Her paper went back up." (dying, in the close)
- **Change.** He dies laughing, sure he was his own man.

### Mayor Ambrose Hale (Act 2's boss)

Mayor of Harrow, as the city says his father and grandfather were, and owner of the Hale Colliery. The union hall hangs all three: 1889, 1909 and 1929, one face. Silver hair, white tie, a red sash, a white carnation and a gavel (`char.hale`).

- **Wants** Harrow forever, with his face on it. He believes he built it, and that Ashworth is a generous donor.
- **Fears** dry land: a count, a recount, daylight on Number Nine.
- **Voice.** The radio's: warm, plural, certain.
  - "Harrow endures. Harrow improves. Harrow remembers its own." (the radio in Rosa Hears Things, as built)
  - "Come on in, Mr. Sloane. The water's fine." (Sluice Gate Nine, as it opens)
  - "Mr. Ashworth is a generous man. I take his money. Nobody takes me." (when *The paymaster's book* fills)
  - "A strike is a kind of drowning. I simply hurried it." (when *Close the gate* fills)
- **Change.** He goes under in his own water and does not come up.

### Old Tuesday

About seventy. Eyepatch, an army greatcoat over newspaper, yellow chalk behind his ear. He keeps the fire and the marks under the Kessler Viaduct.

- **Wants** the jungle left alone, and a tally on his pillar of everyone who never came back.
- **Fears** the mark nobody draws.
- **Voice.**
  - "Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill." (the Jungle's close)
  - "That one's square." (the Man in the Rain, as built)
  - "So you come back out." (Act 3's Coffee in the Jungle, every run that plays it)
- **Where.** Act 1: the midpoint, day 9's chalk on Augie's door, and the chalk channel. Act 3: the Man in the Rain; Coffee in the Jungle; the last image. Act 2 has no Tuesday, as built.

### Matt Gorski

Chairman of the miners' Local 12 and the labor ticket's candidate for mayor (`bust.chairman` and `person.chairman`, renamed: the same old miner).

- **Wants** a mayor who's been down a shaft, and safe headings.
- **Fears** his men selling the vote for a week's scrip.
- **Voice.**
  - "A mayor who's been down a shaft. That's the whole platform." (the Last Rally, when *Get the floor* fills)
  - "Family resemblance." (the Last Rally's close)
- **Where.** The Last Rally; Gorski's telephone call that brings the Deacon's Furnace; Act 2's closing cutscene (elected).
- **Change.** He holds his hall, leads the sit-down and wins the vote. Then he learns, with Dot, that City Hall was never where the power was.

### Nell Pacek

Thirty-eight. Wife of Walt Pacek, Local 12's steward, who filed four reports on Number Nine and was put on the deep shift. She counts things.

- **Wants** Walt home.
- **Fears** the men forgetting him for the company's money.
- **Voice.**
  - "Walt filed four reports. They answered the fourth one." (the Steward's Report's lead)
- **Where.** The Steward's Report's lead; Down Number Nine's arrival and its optional step; Act 2's closing cutscene at the pithead. She needs a bust and a figure of her own.

### Harlan Dunne

Local 12's business agent, on Hale's payroll. A green three-piece suit over hip waders, and a valve key (`char.dunne`, standing as a person). He is the "mostly" in "the good guys, mostly".

- **Wants** Hale's money, and the chair Gorski holds.
- **Fears** the men's notes read aloud.
- **Voice.**
  - "Sit down in Number Nine, then. Gate Nine's mine to open." (the Last Rally, when *The men's notes* fills)
- **Where.** His delegates in the Steward's Report and the Last Rally; himself on the rally floor, telling the room Augie is company; the wheel of Sluice Gate Nine, where the water takes him in the case's opening.

### The others who recur

| Who | Want, and fear | Lines that play, and where | Where |
|---|---|---|---|
| **Doc Lyle Hennessy**, the morgue | A name for every body. Fears the ones that come in clean. | "Two miners, drowned. Salt in their lungs. Harrow's a lake, Augie." (Act 2, day 5's toe tag) / Act 2 Rest: "Doc came up at six and sewed what he could." | A Clean Pair of Hands; the toe-tag channel in every act. |
| **Rosa Quill**, the Gilded Bell | To stay open on both sides of every law. Fears the Hill drinking at her bar, which it does in Act 3. | "I sell drinks and I sell what I hear. Only one of them's watered." (the Act 2 Fence, as built) / "Shook the mayor's hand once. Like something off the bottom of the icebox." (Last Call's close) / "The Hill drinks here now. They tip in silver." (the Act 3 Fence, as built) | The Fence in Acts 2 and 3; Rosa Hears Things and its optional *Rosa's tip*; Last Call; the Raid Wagon. |
| **Lt. Abel Strand** | The file closed and the city quiet. Fears a telling that is true. | "Again, from what you signed." (Room 9, *From the Top*) / "Where it says witness, Mr. Sloane." (Room 9, *Where It Says Witness*) / "From the top, Mr. Sloane. Slower this time." (Room 9, as built) / "Company business, Sloane. Be somewhere else." (Section Four, as it opens; after an Act 2 death, "...And stay out of Number Nine.") | Room 9; Section Four's gate. |
| **Sgt. Benny Lusk**, Augie's old partner | His three kids fed. Fears being the one who said no. | "Three kids, Augie." (Benny's Envelope, as built) | Hard only: Benny's Envelope (Act 2). |
| **Abe Sorkin**, pawnbroker | To keep his tickets and stay out of it. | "Front counter's for buying, Mr. Sloane. I never heard of anybody." (the Act 1 Fence, as built) | The Fence in Act 1; A1-8; under Dot's subpoena his ticket for forty mirrors brings Act 3's early elite. |
| **Graves**, the Ashworth butler | His master's house kept. | "He's downstairs. He's expecting you." (Ashworth's Mirrors' close) | Burns papers in Act 1's study; keeps the house in Ashworth's Mirrors (`char.butler`). |
| **Whistling Joe Mercer** | A harmonica man, drowned and given back | (none) | The floater with chalked palms in Act 1; the man in the rain in Act 3; the last image. |
| **Big Sal** | The ledger square. | "Ledger don't lie. Ledger don't forgive either." (Act 1, as built) / "Ragman's dead. His paper ain't." (the Policy Writer's close, Act 2) | Act 1's early elite; Act 2's Policy Writer, in words. A collector outlives his boss. |
| **Walt Pacek** | Local 12's steward; says nothing after the deep shift | (none) | Down Number Nine with *Say Nell's name*; Act 2's closing cutscene's dawn panel with *walt_home*. |
| **Tom Pruitt** | Dot's father, killed in Number Nine in 1921 | (none) | Named in Act 2's opening cutscene. |

The rest keep their places and lines as built, changed only where section 6 says: the Professor, Stanley Kowalczyk, the Peacoat, June Lacey, Leon Hatch, Lottie Brandt, Bridget, Fritz Haller and Mrs. Daly (Act 1); Leland Coyle, Gus Vukovich and Emil Ostrow (Act 2); Honoria Vail and Recorder Josiah Penhallow (Act 3).

---

## 5. The acts

Each act is twelve days, as built. Its spine is seen on every run and carries the plot alone.

| | Act 1, On Account | Act 2, Black Water | Act 3, The Long Night |
|---|---|---|---|
| Before day 1 | The intro, then the act card | Act 1's close, the act card, Act 2's opening, the office | Act 2's close, the act card, Act 3's opening, the office |
| Day 1 | A cold open, one of three, thawing from the intro | Section Four | The Civic Improvement Ball |
| Day 4, the midpoint | The Jungle Under the Viaduct | Down Number Nine (new) | Discovery |
| The midpoint's last day | Day 11 | Day 10 | Day 11 |
| Day 9's calendar flag | The Ragman's men found Dot, and his book. | Hale wants the strike broken before the vote. | A lamp was lit on my landing. |
| Day 11 | Free | Union Hall, the Last Rally (fixed) | Free |
| Day 12, the boss | The Ragman's Loft, one of three forms | Sluice Gate Nine | The Ashworth House |
| Why the boss must fall, said before the fight | The intro (a girl went on account, and Augie witnessed it), the call (bring my Dot home), day 9 (Dot in his hands), the boss's opening (Dot in his cage; he names her witness) | Section Four (his company calls it God), the midpoint (the deep shift), day 9, the Last Rally (his special police, Dunne's threat to the gate), the boss's opening (he flooded the sit-down) | The Ball (served, he walks into a mirror), Discovery (Dot on his roll, unpaid, and Augie's name beside hers), day 9 (a lamp on Augie's landing), the boss's opening ("One window is yours.") |
| The villain's tie, said on the spine | The Jungle ("the rest go up the Hill"); the Ragman's close ("Hill stakes me"); the closing cutscene (names marked for the Hill, the man in gray gloves before a mirror) | Down Number Nine's close ("C.I.L.: Mr. Ashworth's League"); Hale at the gate ("Mr. Ashworth is a generous man. I take his money."); day 7's voice ("The Hill remembers its witnesses"); the paymaster's book stamped ASHWORTH TRUST | Everything |

The Union Hall is Act 2's late case: a fixed case on day 11, as the boss is on day 12. In an act with a late case, the midpoint must be followed by day 10, and Hard's first elite by day 9, so no day has two leads that must be followed.

### 5.1 Act 1, On Account: the Ragman

**What he runs, and for whom.** The Flats' debt: every loan, every collector, Big Sal's ledger and the Professor's school. He lends on the Ashworth Trust's stake, and every note he writes is endorsed to it. The gentleman who writes in the back of his book chooses which of his children go up the Hill. The Ragman thinks the money is his and the gentleman is a customer.

**Why he must fall, felt in play.**

- **The intro and the call.** A girl went on account, and the witness was Augie: the first thing every profile is shown. Every run, Ida asks him to read her carbon and bring Dot home.
- **The cold opens.** Each puts his trade in the room: his "cousins" in Dot's room, his lawyer at night court, her crew with his book.
- **Big Sal's ledger** (early elite): Ida's page reads "one girl, on account, 1921", with Augie as its witness, and he tears it out.
- **The Debtors.** In the boss fight they wear the faces of people this run met, as built.
- **Day 9.** The calendar flag *ragman_paying* now means "The Ragman's men found Dot, and his book. Every hard case on the waterfront wants his money." It shows on every lead card and the boss card from day 9, and one of his men joins ordinary cases, as built. Day 9's office passage says it once, on Tuesday's channel: "Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her." Before day 9 the reason to want him down is Ida. From day 9 it is Dot in a cage.
- **The boss.** Dot is in the room, in his cage, and he names her witness to Augie's face.

**Cold open (day 1).** The three built variants stand, unseen first: Somebody's Been in Her Room, Night Court, Fulton Street at Dawn. Each finds Dot's trail. Fulton Street changes one fact (section 6.1). Act 1's call is on the cold open's case card.

**Midpoint (day 4), The Jungle Under the Viaduct.** Every run hears the owner's line here, from Tuesday. Dot's bedroll holds her tin, and under the picks a clipping of Augie at his captain's trial: she has known her witness for years. She drew a mark on Tuesday's pillar that nobody draws.

> Cracked (36, 44 with the add): Under Dot's lockpicks, a clipping: my picture, from the captain's trial. "Ragman's kid," Tuesday said. "Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill. She drew a mark I never taught her."
>
> Passed (34, 42 with the add): The bulls carried their own out. Tuesday brought me her bedroll: lockpicks, and my picture from the captain's trial. "Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill."
>
> With *tuesday_taught*, both add: He taught me the rest of the marks.

**The late case.** None fixed, because Act 1's numbers and rules stay as `yard-core2` tunes them, and its three boss forms already say how the run got in: Sorkin's tickets lead to the Vault, a warning to the Roofs, and Big Sal's ledger or nothing to the Cage.

**The boss, The Ragman's Loft.** All three forms keep their steps' symbols, numbers and order. The changes are names, lines and Dot.

1. **Arrival.** Dot is in his cage, a bystander: the wire cage in the Ledger Cage, the vault in Sorkin's Vault, the last pigeon loft on the Roofs. The Ragman's opening line: "Come about a debt, Mr. Sloane? You witnessed hers, at my stove." She hears it, and she already knew. In the Vault he says it from the ladder, as a wave waiting to come in (rule 175).
2. **Her cage.** When *The wire cage*, *The vault door* or *Across the pigeon lofts* fills, Dot steps out and stands behind Augie for the rest of the fight.
3. ***Read the debts*** fills as built, and the Debtors walk out. The Ragman: "Principal ain't the debt, Mr. Sloane. Interest is." All three forms have this step and the opening line, so every run hears her witness named with Dot watching.
4. ***The book on his wrist*** (was *Dot's page* in the Cage and *The ledger's last page* on the Roofs), together with Defeat the Ragman. In the Vault the book comes off his wrist when he falls.
5. **The way out**, with Dot.

Openings (case card):

| Form | Opening |
|---|---|
| The Ledger Cage | The Ragman kept Dot in a wire cage in his loft. I went up to read his book. |
| Sorkin's Vault | Sorkin's tickets put the Ragman's vault under his loft, and Dot in it. I went in under. |
| The Roofs | Somebody had warned the Ragman. He waited on the roofs in the rain, Dot in his pigeon loft. |

The close, for all three (41 words): "Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Her paper went back up.' Dot came out on her own feet. I gave her back her tin. She didn't take my hand. I took the book off his wrist." Then the rewards, the heal and Act 1's closing cutscene (section 7.2).

**The occult's share: a tease.** Each piece has a plain cover story said in the scene:

- the chalk door with a man in it, on the water tower, on Tuesday's pillar and on Joe Mercer's palms (hobo code);
- the boots left under the tower (men move on);
- the gray homburg in a Packard (a rich man slumming);
- crates of silver hand mirrors (a charity);
- a drowned man with clean hands (the river);
- the cellar door below the cellar door that doesn't open (an old house).

Nothing on screen moves that is not a man or a rat. The book's back pages, in the closing cutscene, are the first thing the game cannot explain, and the man in gray gloves before his mirror, with the book burning in the glass, is the act's last image.

### 5.2 Act 2, Black Water: Mayor Hale

**What he runs, and for whom.**

- **City Hall and the Hale Colliery.** Number Nine runs under the lake from the Cut, whose painted trench and derrick are the colliery's open cut and pithead.
- **The company store**, which pays in scrip, so the miners borrow on the Ragman's paper. The Trust has held that paper all along.
- **The deep heading**, which has left the coal for black glass. The glass goes up the Hill in crates stenciled C.I.L.
- **For whom.** For Ashworth, whose Trust holds the colliery's bonds and whose League paid for every one of Hale's campaigns.

**Why he must fall, felt in play.**

- **Section Four** (every run): four men under a fall at the Hale Colliery, a guard with orders, and the company calling it God, as it called Tom Pruitt's death in 1921.
- **The deep shift** (every run, at the midpoint): men his foremen sent down, come up not knowing their wives.
- **Day 5**, the calendar flag *coyle_asking*, renamed *special_police*: "The company hired Coyle's guns as special police." One of them joins ordinary cases, as built. Day 5's office passage is Doc's toe tag: "Two miners, drowned. Salt in their lungs. Harrow's a lake, Augie."
- **Day 7's** office passage, on the telephone: "The Hill remembers its witnesses, Mr. Sloane." It is not Hale's line. It keeps the hook on screen mid-act and starts the threat Act 3 closes on.
- **Day 9**, the flag *dunne_paying*, renamed *strike_broken*: "Hale wants the strike broken before the vote." Dunne's delegates join ordinary cases.
- **Day 10's** office passage, the handbill for the Last Rally.
- **The Last Rally** (every run, day 11): his special police along the walls of the union's hall, and Dunne's threat to the gate.
- **The boss**: he floods his own men, and the water does not touch him.

**Cold open (day 1), Section Four.** It moves here from the pool, and its rules stay as built. There are no enemies, only the Fall, which deals 9 to Augie on every enemy turn and 5 once the set is shored. Together: *Shore the set* and *The tapping*. Then *Dig them out*. Because it is a cold open it is always followed, so *cave_in_unanswered* retires. The first fight after a boss is a rescue with nobody to hit.

- Opening (30 words): "Section Four of the Hale Colliery. The company's guard had a rifle and his orders. Under the fall, four men tapping on a pipe, and under them, something tapping back."
- Said as it opens (Strand): "Company business, Sloane. Be somewhere else."
- Close (32 words): "We brought all four up by their tapping. The shift boss sat down in the mud. 'God don't shore with green timber.' Hale came down for the photographers after, in wet shoes."

**Midpoint (day 4), Down Number Nine.** A new case on a new plate (`bg/case/down_number_nine`).

- **Arrives:** "Nell Pacek on my landing in her husband's pit coat. Walt went down on the deep shift a month ago. The ones who come up don't know their wives."
- **Opening:** "The cage down Number Nine at the shift change. Below the third level, every lamp was out."
- **Who.** Two of the Deep Shift (a new kind) and one honest Miner, who can be talked up the ladder. A Pale Crawler comes out of the old workings on turn 3 (moved from Act 3, at Act 2's numbers).
- **Steps (first pass).** *Down the cage*: 3 of key. Then together: *What they're digging*, 3 of lens or book, and *The men who still know their names*, 3 of lips, on which the Miner climbs out. Then *Up before the shift change*: 4 of boot or key.
- **Optional.** *Say Nell's name*, 1 of lips. Walt follows Augie up. It pays a heal of 5 at once (Nell's coffee at the cage) and sets *walt_home*.
- **Close (30 words, 41 with the add):** "The deep heading wasn't coal. It was black glass, and my face in it moved a little late. The crates going up the shaft were stenciled C.I.L.: Mr. Ashworth's League." With *walt_home* it adds "Walt came up holding Nell's hand. He never said a word."

**The late case (day 11), Union Hall, the Last Rally.** It was the midpoint and is now a fixed case on day 11, the day before the boss.

- **Day 10's office passage:** "A union handbill under the door: Gorski's last rally before the vote, tomorrow night at Local 12's hall. The company's special police would line the walls."
- **Opening (24 words):** "Local 12's last rally before the vote. Gorski in the chair, special police on the walls, and Dunne telling the floor I was company."
- **Who.** Dunne's delegates (the Picket Captain kind, renamed), the special police (Torpedoes), a Goon, and honest Miners, who fight because Dunne told them Augie is company. Dunne stands on the floor as a bystander on his own figure. Dot stands at the clerk's table with Legal Aid's papers (`person.dot`). Gorski holds the chair (`person.chairman`). The three portraits of Hale hang behind the dais.
- **Steps, the build's numbers re-keyed.** *Get the floor*: 3 of lips; Gorski: "A mayor who's been down a shaft. That's the whole platform." Then together: *The men's notes*, 3 of book or lens, on which every Miner stands up with Gorski and leaves and the delegates stop calling, and Dunne says "Sit down in Number Nine, then. Gate Nine's mine to open."; and *Hold the floor*, 4 of boot or lips.
- **Optional.** *The lamp on the floor*, 1 of key. It pays 10 gold and sets *lapel_lamp*, which counts at Act 3's Ball.
- **Close (36 words, 44 with the add):** "I read the men's notes into the microphone, every one endorsed to the Ashworth Trust. The men walked out with Gorski to sit down in Number Nine. Gorski looked up at the three Hales. 'Family resemblance.'" With *lapel_lamp* it adds "A brass lamp pin went in my pocket."

**The boss (day 12), Sluice Gate Nine.** Hale stands on the drowned heading's floor in white tie. Section 9 has the water.

1. **Opening (26 words):** "The night before the vote, Dunne opened Sluice Gate Nine on the sit-down. The water took him at the wheel. Hale was standing in it, talking." Hale: "Come on in, Mr. Sloane. The water's fine."
2. **Together:** *To the valve wheel*, 3 of boot or key, +1 with *survey_read*; and *The paymaster's book*, 4 of book or lens, +2 with *payroll_figure*. When the book fills, Hale: "Mr. Ashworth is a generous man. I take his money. Nobody takes me."
3. ***Close the gate*** (was *Close it*): 4 of key, +1 with *plates_read*. The water drains. Hale: "A strike is a kind of drowning. I simply hurried it."
4. **Together:** *Get the men out* (was *Who paid*), 3 of lips, on which the striking miners climb out of the water; and Defeat Mayor Hale (first pass 210 HP, Dunne's band).
5. **Close (27 words):** "The gate held. The water went down, and Hale went down with it, smiling. The paymaster's book floated past me, open. Every page was stamped ASHWORTH TRUST."

**The occult's share: wrongness, with no ghost.**

- a fifth tapping under Section Four;
- the mayor in wet shoes at a dry pithead;
- the deep shift humming with their lamps out;
- black glass that shows a face a little late;
- blind white crawlers in the old workings;
- salt water in a lake town's drowned (Doc, day 5);
- three portraits with one face, and Ostrow's 1889 plate;
- divers at a coal mine;
- a mayor the water does not touch.

Nobody names any of it. The closing cutscene shows his sash going under, and the papers say he was lost.

### 5.3 Act 3, The Long Night: Corwin Ashworth

**What he runs.** Everything, now in the open: the League's lamplighters, ushers and choir; the Recorder's ledgers; the Trust; and the Tenants that step out of mirrors, each a piece of his dark carrying one lit window. Behind his glass he is the Landlord, a house of lit windows with somebody sitting in each.

**Why he must fall, felt in play.**

- **The Ball** (every run): served, he steps into a mirror, and things come out of it.
- **The Chalked Palm**, the act's junk card, as built: his mark on Augie. "You're on the roll."
- **Day 5**, the flag *league_knows*: "The League knows who served Ashworth. Its lamps lit the length of Cable Street."
- **Discovery** (every run): his roll holds Dot, unpaid, with Augie's name beside hers, and the League sends its servants for the books.
- **Day 9**, the flag *tenants_out*: "A lamp was lit on my landing." The Tenants walk into ordinary cases, as built. Day 9's office passage, on the cobbler's channel: "Feld the cobbler, up the stairs with a message: a League lamp burned on my landing. Nobody had carried it up." The League's lamps have come closer: one at Augie's window (the act's call), the length of Cable Street (day 5), his landing (day 9).
- **The boss** (every run): behind the glass Ashworth tells Augie he witnessed their notes, and one window is his.

**Cold open (day 1), The Civic Improvement Ball.** It is the League's memorial ball for Mayor Hale, and Ashworth gives the eulogy. The build's case stands, served on Ashworth instead of Hale. Ashworth stands in the picture as a bystander on his own figure (`person.ashworth`).

- *Serve the subpoena* becomes *Serve the papers*: 6 of boot or lips. It starts with 1 for each of the run's exhibits, up to 3, and with 1 more for *lapel_lamp* (section 6.4).
- Ashworth's opening line: "Everyone in Harrow owes somebody, Mr. Sloane. In the end, me." When *Serve the papers* fills: "Serve me, by all means. I've waited eighty years for the paperwork." The wordless `panel.ball` plays (it shows no Hale, so it stays as painted). Tenants come out of the glass, and *Out the side door* becomes *What is that*, as built.
- **Opening (30 words):** "The League's memorial ball for Mayor Hale. Ashworth gave the eulogy. I knew his gray gloves. He had something of mine. I had papers for him, my affidavit on top." The case card lists "My affidavit" first among the papers, above the exhibits; it is not an exhibit and adds nothing to *Serve the papers*.
- **Close (35 words, 45 with the add):** "Ashworth read my affidavit and smiled. He took his gray homburg from a footman, and the mirror behind him opened like a mouth. He stepped into it. The chandeliers went out. The band kept playing." With *lapel_lamp* it adds "The doorman bowed me in for my lapel's brass lamp."

**Midpoint (day 4), Discovery.** It plays on the Reading Room's plate and rules.

- **Arrives:** "The Trust's lawyers said Mr. Ashworth was abroad. The court ordered its books produced anyway, at the Athenaeum at midnight. Dot was already there."
- **Opening:** "The Athenaeum's reading room at midnight. The Trust's books on the long table, Dot across from me, the reading lamps lighting one by one." Dot, as it opens: "Nobody looks for girls like me, mister. That's the whole trick."
- **Who.** The night porter (an Usher, as built) and Lamplighters, sent to burn the books. The reading lamps are the rival meter, as built. Dot is a bystander at the table (`person.dot`).
- **Steps.** *A reason to trust* becomes *The court's order*: 3 of lips. Then together, as built: *Tuesday's marks* (+1 each with *tuesday_taught* and *mark_copied*) and *Names for the missing*.
- **Optional.** *Page nine*, 1 of lens. It pays a second card choice at this case's reward and sets *joe_named*.
- **Yields:** the book, every run (section 8).
- **Close (38 words, 45 with the add):** "A rent roll from 1849, every name witnessed. Dot was in it, unpaid. Beside her name, mine. Page one said how his door opens: names read, something rung, something lit, words said, a door drawn. Three will do." With *joe_named* it adds "Whistling Joe Mercer was on page nine."
- **The margin list.** The case card, the office blotter and the boss card show the pieces this run holds, in Ashworth's cramped hand, on a page with room for four. Lines for pieces not held stay blank.

**No late case.** Act 3 has no fixed day-11 case. Its early elite, Ashworth's Mirrors, carries the house and its butler, and the boss tops up a thin kit (section 8.2).

**The boss (day 12), The Ashworth House.** It plays on `bg/case/under_crown_hill`, kept and renamed: a gilt mirror over a dais in a vault, now the room behind the second door at the bottom of Ashworth's cellar stairs. Act 1's wine cellar mentions that door ("the one below it doesn't open"); the opening says "a door that never opened", so it reads on a run without the Wine Cellar. Section 8.4 has the steps.

1. **Before the glass.** Opening (25 words): "The Long Night. Ashworth's front door stood open. His cellar stairs went down past the wine, to a door that never opened. It was open." Augie works the ritual while the house's men fight. When *Read the names* fills, Augie: "This time I read every one." (6 words; every run, since every kit holds the book.) When the beat's last step fills, `panel.mirror_open` plays and Augie steps through.
2. **Behind the glass.** The same room in reverse, its walls full of lit windows (`scene.landlord`, whose head is one lit window with nobody in it). Ashworth, in his gray gloves, as the beat opens: "Come in, Mr. Sloane. You witnessed their notes. One window is yours." Together: Defeat Corwin Ashworth and *Open the windows*. The Long Night is his rival meter.
3. ***Back through the glass.*** Augie: "Rent's paid, Landlord. Nobody else goes in."
4. **Close (24 words):** "Ashworth came apart like an old coat. I opened every window and came back through the glass. After that it was only a mirror." Then the ending (section 7.4).

**The occult's share: open.** The mirror at the Ball, the Tenants, Joe Mercer standing in rain that falls nowhere else, lamps that light themselves, the forty-first voice, and a house behind the glass. The League's servants carry light. Ashworth's things are shadow with one lit window, as built.

---

## 6. Every case

Each row says what the case reveals, in words that hold alone. Where two cases touch one fact, each says it in full, so a run that holds both reads it from two sides. **Keep** means the case stands and only its words change where a row says so. An exhibit (6.4) or a find (section 8) is named in its row. `BUILD.md` section 2 holds every new line.

### 6.1 Act 1, On Account

| Case | Slot | Change | What it reveals |
|---|---|---|---|
| Somebody's Been in Her Room | cold open | keep | The Ragman's "cousins" are hunting Dot. Under her floorboard is a train schedule with one line underlined: she meant to run. |
| Night Court | cold open | one phrase and the freeze line (6.5) | June Lacey saw Dot run from a gentleman in gray gloves, not from the Ragman's boys, toward the Viaduct. The Ragman's lawyer wants June gone. |
| Fulton Street at Dawn | cold open | one fact | Dot picked the lock on the Ragman's wrist chain and lifted his own book, and every fence in Harrow wants it. The build's "off a gentleman slumming on Fulton" goes. |
| The Jungle Under the Viaduct | midpoint | close rewritten (5.1) | Dot is a Ragman's kid: "Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill." Her tin holds a clipping of Augie at his captain's trial. She drew a mark nobody draws. Optional *Learn the marks* (10.3). |
| Down in the Wine Cellar (A1-1, 1B) | pool | one clause | The big house is Alderman Ashworth's, and even his maid is in debt: Bridget owes Fritz Haller, who wants a letter from the study. The opening plants the boss's door: "The cellar door sticks, she said, and the one below it doesn't open." |
| Her Employer's Letter: Closing Time at the Anchor, or The Ashworth Study (A1-2) | follow-up | one clause | The letter in Ashworth's hand: silver up the Hill every Friday, "and Mr. Fenn's stake renewed". The bank on the Hill stakes the Ragman. In the Study, the butler burns papers and the cufflink is a little brass lamp. Exhibit *letter_found*. Optional *Pocket the cufflink* (10.3). |
| Chalk on the Water Tower (A1-3, 3B) | pool | keep | A chalk door with a man in it. The men who slept under it are gone, boots left. A gray homburg chalked it from a Packard with a city plate. Optional *Copy it into the notebook* (10.3). |
| The Gray Homburg (A1-4) | follow-up | keep | Crates of silver plate and hand mirrors consigned "C.I.L., by hand", and under the pier a drowned man with chalked palms. |
| A Clean Pair of Hands (A1-5) | follow-up | keep | Doc names the floater Whistling Joe Mercer. The Ragman's people wanted his coat. |
| Ninth Street Shakedown (A1-6, 6B) | pool | keep | The Ragman's collectors take interest on interest, even from a man who never borrowed. |
| Smoke Over Tar Street (A1-7, 7B) | pool | keep | Lottie: Dot was scared of a gentleman, not the Ragman. Left cold, Lottie is one of Act 3's eleven (*fire_unanswered*, as built). |
| Sorkin Writes Everything Down (A1-8, 8B) | pool | 8B's lead, hook and what (6.5) | The Ragman's silver goes to "a charity" that melts it down for soup kitchens, and his vault is under his loft. From 8B: Ida pawned her wedding band for the Ragman's interest, and "I made my mark. Who reads?" Exhibit *sorkin_tickets*. |
| Big Sal's Back Office | elite, early | one line (6.5) | Ida's page reads "one girl, on account, 1921", and the witness was Augie. He tears it out while Sal watches. Exhibit *sal_page* (new). |
| Twelve Dollars and a Watch | elite, late | keep | A gray homburg paid the Peacoat for a night clerk's notes on men who go missing from the jungle. |
| The School on Cable Street | elite, Hard | one line | Small coats on the pegs by the door, nobody in them. Stanley: "Lucky ones learn pockets. The rest went up the Hill in a laundry truck." |
| The street, 8 | street | keep, with renames | As built. The Paddy Wagon's drifter "knew you at the Fourth" because he read the trial, as built. Cast names that stood on another kind's painting are renamed to it (`BUILD.md` C5). |
| The Ragman's Loft: the Roofs, Sorkin's Vault, the Ledger Cage | boss | names, lines, Dot (5.1) | Dot in his cage. The Ragman names her witness. The book off his wrist. "Hill stakes me. Her paper went back up." |

### 6.2 Act 2, Black Water

The subway dig becomes the Hale Colliery. "Crown Line" becomes "Number Nine", "the dig" the colliery or the shaft, "tunnel" the heading. Sandhogs Local 12 becomes the miners' Local 12. The Sandhog kind becomes the **Miner**, on the same painting, which already shows a miner's lamp, a pick and mud. The Picket Captain kind becomes **Dunne's delegate**: a union man in Hale's pay, with the armband and the sign.

| Case | Slot | Change | What it reveals |
|---|---|---|---|
| Section Four | cold open (was A2-9) | moved (5.2) | The Hale Colliery left four men under a fall and posted a guard to call it God. Under their tapping, a fifth, deeper, answers. Hale comes for the photographers when the work is done, in wet shoes. |
| Down Number Nine | midpoint | new (5.2) | The deep shift comes up not knowing their wives. The heading has left the coal for black glass, and the crates go up the Hill stenciled C.I.L.: Mr. Ashworth's League. Walt Pacek is among them. |
| Union Hall, the Last Rally | fixed, day 11 | moved and rewritten (5.2) | The union runs Gorski for mayor. Dunne tells the floor Augie is company, and the special police line the walls. The men's notes are endorsed to the Ashworth Trust. Dunne threatens the gate. Three portraits, one face: "Family resemblance." |
| Sluice Gate Nine | boss | Hale replaces Dunne (5.2, section 9) | Hale floods the sit-down, and the water does not touch him. He takes Ashworth's money. The paymaster's book is stamped ASHWORTH TRUST. |
| Crates Off the *Molly B.* (A2-1, 1B) | pool | stencil and close | Coyle's rye comes in under fish and rides Hale Colliery coal cars to the company store, where scrip buys it at double. |
| The Steward's Report (A2-2; was The Steward in the Footing) | pool | renamed; Nell brings it; its lead says she "kept copies" (6.5) | Walt filed four reports that Number Nine ran under the lake "past anything on the survey". They answered the fourth by putting him on the deep shift. Sets *survey_read*. Its enemy "the shift boss" is renamed "the gang boss". |
| Glass Plates (A2-8) | follow-up of A2-2 | lines | Ostrow photographs every heading for the mine inspector. His 1889 plate of Number Nine's first flood shows forty drowned and the mayor's "grandfather" standing dry at the gate: "Spitting image." Sets *plates_read*. |
| Rosa Hears Things (A2-3, 3B) | pool | lines; a new optional | Coyle's bookkeeper: City Hall pays Coyle's guns as special police, at twice what strikebreakers cost. Hale on the radio: "Harrow endures." Sets *payroll_figure*. 3B's contact becomes Rosa, so its sergeant is not a second man on the desk sergeant's bust. Optional *Rosa's tip* (10.3). |
| The Hill Account (A2-4) | pool | close | Every Friday's money is signed for "C. Ashworth, for the C.I.L.", and every Monday the same sum goes to the Hale-for-Mayor Committee. The League pays for the mayor. Sets *hill_signed* (new; exhibit). |
| Last Call at the Gilded Bell (new lead A2-10) | pool (was the cold open) | moved; Dot replaced | The dry squad raids the Bell over a missed envelope. The coat check holds City Hall's briefcase: Coyle's guns, paid a week ahead as special police. Rosa: "Shook the mayor's hand once. Like something off the bottom of the icebox." |
| The Deacon's Furnace | elite, early | arrival and close | Gorski telephones it in. Coyle burns the special police payroll before the union's lawyers can subpoena it. The pages that won't burn read "men down the shaft, money up the Hill". Sets *coyle_pages* (new; exhibit). |
| Pour Night | elite, late | one word | Gus pours the new headframe's footings at night over three men who talked to the union's lawyers (was: to the Treasury). |
| Benny's Envelope | elite, Hard | close | The envelope with Augie's name on it carries the Hale-for-Mayor Committee's stamp. "Three kids, Augie." |
| The street, 8 | street | words | The Policy Writer (the numbers pay out in scrip; Big Sal collects there for the Trust: "Ragman's dead. His paper ain't."). The Pit Mouth (was The Tunnel Mouth): crates come up the shaft at night, and two of the haulers wear diving dress, at a coal mine. Rye Under the Bread (Act 1's bakery driver again). The Wake at the Anchor (a miner dead of bathtub gin). The Raid Wagon. The Bag Man (Friday's bag goes to the Hale-for-Mayor office). Coffee on the Picket Line (scabs took the strikers' coffee; the old miner on a figure of his own). Rye on the Trolley. |

### 6.3 Act 3, The Long Night

Hale is dead, so every Act 3 line that named him as the one hand since 1849 names Ashworth. The Tenants (Guests from Below) stay as built. "Find" is the piece a case can yield (section 8.2).

| Case | Slot | Change | Find | What it reveals |
|---|---|---|---|---|
| The Civic Improvement Ball | cold open | served on Ashworth (5.3) | none | Ashworth is the gray gloves and the gray homburg, and he can walk into a mirror. |
| Discovery (was The Reading Room) | midpoint | rewritten (5.3) | the book: "The Trust's rent roll" | The Trust's books are the rent roll, back to 1849, every name witnessed. Dot is on it, unpaid, and Augie's name beside hers. Page one says what opens his door. |
| Ashworth's Mirrors | elite, early | Graves in Ashworth's place | bell: "Graves's bell" | Under Dot's subpoena, Sorkin's ticket for forty silver mirrors. The mirrors are forty small doors, and Graves keeps the house while his master is behind the glass: "He's downstairs. He's expecting you." |
| The Athenaeum Choir | elite, late | keep | chant: "The choir's hymn" | Forty voices and a forty-first. The hymn is the working's words. |
| Every Death in Harrow | elite, Hard | one name | candle: "The Recorder's candle" | Every October's paupers since 1849, in one hand: C. Ashworth. Penhallow writes by a black candle. |
| The Ashworth House (was Under Crown Hill, both forms) | boss | rebuilt (8.4) | tops up, then spends them | Section 5.3. |
| The Man in the Rain (A3-1, 1B) | pool | keep | chalk: "Joe Mercer's chalk" | Joe Mercer stands in rain that falls nowhere else. Say his name and he walks to Tuesday's fire; put him down and Tuesday leaves the tally. |
| The Lamplighters' Round (A3-2, 2B) | pool | keep | candle: "A lamplighter's taper" | A new League lamp at the Kessler yards marks where the rent will be taken. |
| Stop Press (A3-3) | pool | keep; *column_pulled* retires; a new optional | chant: "The *Ledger*'s verse" | Eleven paupers' obituaries set a day early on copy from the Hill, a hymn verse set under the names. Lottie is the fourth slug with *fire_unanswered*. Optional *The night wire* (10.3). |
| Rats in the Coal Cellar | street | one line | candle: "The super's candle" | Rats fleeing something long and white that came up the chute from Number Nine's drowned heading. |
| Coffee in the Jungle | street | close | chalk: "Tuesday's chalk" | A faceless thing at Tuesday's fire, humming. When it goes, Tuesday chalks a door on Augie's palm: "So you come back out." Every run that plays it. |
| The Last Car Up the Hill | street | keep | bell: "The motorman's bell" | Two men in black mark a passenger. The motorman rings twice at the bottom, which he never does. |
| The Shell Game | street | keep | none | A white mask runs shells on the Athenaeum steps, the pea is a chalk pellet, and the losers go home chalked. |
| A Truck Off Pier Nine | street | keep | none | A laundry truck bound up the Hill with no linen, and a chalk-palmed driver told to wait at the gate. The driver has a figure of his own. |
| Two Drunks Swinging | street | keep | none | League ushers in mourning black drink a pauper's burial money. |
| The Paddy Wagon | street | keep | none | A black wagon with no markings backs up to a drifter with a chalked hand. |
| The Dead Cart | street | keep; the carter renamed | none | The League pays a dollar a body. The widow's man goes to Doc's cold room under his own name. |

**Cut:** Hale's Shadow; the Spur form; *Talk Dot down* and the dais; the Treasury man; the black book's path across three acts; *rent_roll_read*, *mirror_broken*, *hymn_broken*, *october_struck*, *column_pulled* and *dot_willing*.

### 6.4 The exhibits

Dot's "gather your evidence" is a rule. An exhibit is a flag the run set in Acts 1 and 2. Every run holds three more that do not count, because every run has them: Ida's carbon, Augie's affidavit, and the paymaster's book.

| Exhibit | From | Flag |
|---|---|---|
| Ashworth's letter to Fenn | Her Employer's Letter (A1-2) | *letter_found* |
| Sorkin's tickets | Sorkin (A1-8, 8B) | *sorkin_tickets* |
| Ida's page, "on account" | Big Sal (Act 1 early elite) | *sal_page* (new) |
| Walt's survey | The Steward's Report (A2-2) | *survey_read* |
| Ostrow's plates | Glass Plates (A2-8) | *plates_read* |
| The special police figure | Rosa Hears Things (A2-3) | *payroll_figure* |
| The Hill Account's signature | The Hill Account (A2-4) | *hill_signed* (new) |
| Coyle's unburned pages | The Deacon's Furnace | *coyle_pages* (new) |

**What they change.** At the Ball, *Serve the papers* starts with 1 for each exhibit the run holds, up to 3, and 1 more with *lapel_lamp*. The Ball's case card lists them under the papers, by rule 105, as it shows any flag. A run with three exhibits serves Ashworth in a turn or two. A run with none pushes papers on a man surrounded by his League.

### 6.5 Every case line the hook changes

The lines below replace v2's (and the build's) in these cases. Every other case line stands as v2 and its `BUILD.md` wrote it. Counts are of the new line; limits are a case opening 30, a close 45 with its adds, a lead's what 25 and a hook 12.

| Case | Where | New | Words |
|---|---|---|---|
| Night Court (cold open) | close, cracked | June told it twice, the same both times. Dot ran from a gentleman in gray gloves, not from the Ragman's boys. She ran toward the Viaduct. | 26 |
| | close, passed | The lawyer's men went out the side door and June went out the front. On the steps she told it fast: a gentleman in gray gloves, and Dot running for the Viaduct. | 32 |
| | the freeze line, the desk sergeant (`content/act1/spine.ts`; was "Your witness is on the bench. ...") | June Lacey's on the bench. Ragman's lawyer's on his way. | 10 |
| The Jungle Under the Viaduct (midpoint) | close, cracked | Under Dot's lockpicks, a clipping: my picture, from the captain's trial. "Ragman's kid," Tuesday said. "Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill. She drew a mark I never taught her." | 36 (44 with the add) |
| | close, passed | The bulls carried their own out. Tuesday brought me her bedroll: lockpicks, and my picture from the captain's trial. "Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill." | 34 (42 with the add) |
| | add, *tuesday_taught* | He taught me the rest of the marks. (kept) | 8 |
| Sorkin Writes Everything Down, from A1-8B (pool) | lead text (`content/act1/leads.ts`) | "Ida Pruitt pawned her wedding band at Sorkin's to meet the Ragman's interest." Then as built from "Sorkin wrote her a ticket..." | |
| | hook (`content/act1/hooks.ts`) | Ida pawned her wedding band at Sorkin's. He keeps every ticket. | 11 |
| | what (office passage, the cobbler) | Ida pawned her wedding band at Sorkin's for the Ragman's interest. "He gave me a paper," she said. "I made my mark. Who reads?" | 24 |
| The Steward's Report (A2-2, pool) | lead text (`content/act2/leads.ts`) | Walt Pacek was Local 12's steward at Number Nine. He filed four safety reports saying the heading ran out under the lake past anything on the survey, and the company answered the fourth by putting him on the deep shift. His wife Nell kept copies. The site office keeps its own hours. (was "His wife Nell has the carbons.") | |
| Big Sal's Back Office (elite) | close, cracked | Sal's ledger had every name on Tar Street. Ida Pruitt's page said one girl, on account, 1921, and the witness was me. I tore it out, and Sal watched me do it. | 32 |
| The Ragman's Loft, the Ledger Cage | opening | The Ragman kept Dot in a wire cage in his loft. I went up to read his book. | 18 |
| The Ragman's Loft, all three forms | the boss's opening line | The Ragman: "Come about a debt, Mr. Sloane? You witnessed hers, at my stove." | 12 |
| | *Read the debts* fills | The Ragman: "Principal ain't the debt, Mr. Sloane. Interest is." (kept) | 8 |
| | close, all three forms | Fenn died laughing in his rags. "Hill stakes me," he said. "Her paper went back up." Dot came out on her own feet. I gave her back her tin. She didn't take my hand. I took the book off his wrist. | 41 |
| The Civic Improvement Ball (cold open) | opening (case card) | The League's memorial ball for Mayor Hale. Ashworth gave the eulogy. I knew his gray gloves. He had something of mine. I had papers for him, my affidavit on top. | 30 |
| | close, cracked | Ashworth read my affidavit and smiled. He took his gray homburg from a footman, and the mirror behind him opened like a mouth. He stepped into it. The chandeliers went out. The band kept playing. | 35 (45 with the add) |
| | close, passed | The ballroom emptied through the French doors. Ashworth took the papers, and his gray homburg, and stepped back into the mirror as if it were a door. The band played on. (kept) | |
| | the case card's list | "My affidavit" first, then the run's exhibits (6.4). It is not an exhibit and adds nothing to *Serve the papers*. | |
| Discovery (midpoint) | close, cracked | A rent roll from 1849, every name witnessed. Dot was in it, unpaid. Beside her name, mine. Page one said how his door opens: names read, something rung, something lit, words said, a door drawn. Three will do. | 38 (45 with the add) |
| | close, passed | The lamplighters went out through the stacks. A rent roll from 1849, every name witnessed, Dot unpaid, my name beside hers. Page one: names read, something rung, something lit, words said, a door drawn. Three will do. | 37 (44 with the add) |
| | add, *joe_named* | Whistling Joe Mercer was on page nine. (kept) | 7 |
| The Ashworth House (boss) | opening (case card) | The Long Night. Ashworth's front door stood open. His cellar stairs went down past the wine, to a door that never opened. It was open. | 25 |
| | *Read the names* fills | Augie: "This time I read every one." | 6 |
| | as beat 2 opens | Ashworth: "Come in, Mr. Sloane. You witnessed their notes. One window is yours." | 12 |

---

## 7. The cutscenes

**Format.** Painted 16:9 panels with one or two lines under each, played like the intro (`client/src/run/hub/Prologue.tsx`): about 3 seconds a panel or a press, and Esc to the end. A panel's line is 12 words at most, and a cutscene's lines total 48 at most with its act card. Speaker labels are not counted. Panels are chosen by flags in the shape the ending already uses (`EndingSlot`). Every panel is a painting: **Kept** is painted in `final/B` and serves as painted, **Repainted** changes one named thing in its `final/B` picture, **New** is to paint, and words drawn in a picture (a headline, a carbon's band) are set by the client over a blank, as `panel.ledger` is: printed words in type, names and the X in a hand face the client hosts, each box measured on the final painting (`BUILD.md` K10). The notebook replays every cutscene the run has seen.

**Between acts the order is:**

1. the boss's last step fills, and its close types;
2. the rewards (a boss relic, then a rare card);
3. the closing cutscene, which caps the act;
4. the heal between acts, shown as the HP bar filling with no words: rule 101's, full or near full (the story assumes all missing HP on Regular and 80% on Hard; `yard-core2` sets and measures the number). It is not a heal on closing a case, so The Float does not stop it;
5. the act card: the kicker and the act's name over `bg/act/N`, with no quoted line;
6. the opening cutscene;
7. the next act's office, with the act's call as its first passage;
8. day 1's cold open, as the office's only pin.

No fight comes before the player follows that pin. Act 1 keeps its thaw: the cold open's first frame frozen, then the black beat, the panels (once a profile) and the act card, and the cold open's first turn, with the office after it, as built. The owner liked being thrown into the middle of a case at the start of a run; his complaint was forced fights between acts.

### 7.1 Before Act 1: the black beat and the intro

**Every run.** The cold open's first frame, frozen, then black with Augie's line to Strand, then the cold open's case card with Act 1's call. This is a build change: as built the black beat plays only when the panels do (`store.ts`, `advancePrologue`). Now the freeze always goes to black, Esc included, and black goes to the panels on a profile that has not seen this intro and to the card on one that has. The profile keeps the version of the intro it last saw in full (`introSeen` becomes a number: a stored `true` reads as 1, this intro is 2), and the panels count as seen only when a run has shown the last of them. So a profile from the four-dollar build, the owner's among them, sees the stove, the glove and the rule line once, and a player who presses Esc through the panels meets them again on the next run.

**Once a profile** the four panels play between black and the act card.

| # | Picture | Line | Words |
|---|---|---|---|
| | black, every run | Start with what I signed. | 5 |
| 1 | `panel.intro.city` (kept): Harrow from the lake at dusk, Hale on the billboard, men riding the boxcars | Harrow, 1931. Hale's face on every wall. Men in every boxcar. (kept) | 11 |
| 2 | `panel.intro.desk` (repainted from `panel.intro.four_dollars`): Ida's chapped hands untie her knotted handkerchief on Augie's green desk under the brass lamp; in it her carbon, folded in thirds and opened; its band set in code: IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT. | Ida Pruitt can't read. She brought me her carbon from '21. | 11 |
| 3 | `panel.intro.dot` (kept): Dot's photograph, red hair and gray tweed, in Augie's taped hand | It put Dot on the Ragman's account at nine. She ran. | 11 |
| 4 | `panel.intro.stove` (new): October 1921, the top of the Ragman's stove; a gray-gloved hand holds a fountain pen out across a note to a patrolman's bare, untaped hand in a blue wool cuff; a gray homburg's brim at the edge; the band set in code: the pencil X, and WITNESS with nothing after it | An X isn't a signature without a witness. I was the witness. | 12 |
| | | **Panels** | **45** |

Then the act card, ACT ONE · ON ACCOUNT, and the cold open, whose case card carries Act 1's call on Ida's channel (24 words; v2's was 25):

> Ida Pruitt on the landing, smelling of lye: "They say you stood up to your captain. Read me this carbon. Bring my Dot home."

The intro ends on the act and the hand that offered it, and the call comes straight after: the player has just heard the confession when Ida asks the witness to read her his own name. "Your captain" says whose captain, so a run that dies before the Jungle's clipping still understands it. Panel 3 names the Ragman, whom every cold open leans on. `panel.intro.stairs` leaves the intro and stays in the finals unused.

### 7.2 Between Acts 1 and 2

**Closing Act 1: the book and the lighter.**

| # | Picture | Line | Words |
|---|---|---|---|
| 1 | `panel.a1.book` (kept): the loft after the fight, rag lines still swaying, the coat of coats empty on the boards. Dot in her gray tweed by the open cage, her cigarette tin in her hands. Augie under the skylight with a small black book open, its chain hanging from it. | Ten years of names. Some marked for the Hill. Hers, too. (kept) | 11 |
| 2 | `panel.a1.pages` (repainted): the open pages, close, in Augie's taped hand. Beside every row of pencilled names, a ruled column with a witness's name, set in code in a pencil hand: A. Sloane, row after row. Partway down the right page the names stop, and below them run the marks in another hand that the eye slides off. | A. Sloane, every row. Past them, marks that hurt to look at. | 12 |
| 3 | `panel.a1.lighter` (kept): Augie's lighter under the book's corner, the flame taking, the strange marks the last to catch | I'd witnessed two years of them and never read one. | 10 |
| 4 | `panel.a1.hill` (repainted): a window on Crown Hill at night. A man in a gray homburg seen from behind before a tall gilt mirror, his gray-gloved hand on its frame. In the glass, small and far, a book burning. | Up on the Hill, a man in gray gloves felt it burn. | 12 |
| | | **Total** | **45** |

Panel 2 says the column while it shows it, and the marks below it are what hurts to look at. Panel 3 is his confession to the run, every run: he witnessed for two years and read nothing.

**The act card:** ACT TWO · BLACK WATER (4 words).

**Opening Act 2: Number Nine.**

| # | Picture | Line | Words |
|---|---|---|---|
| 1 | `panel.a2.home` (repainted): morning on Ida's stoop. Dot in her gray tweed at the open door, looking back at Augie; Ida in the doorway behind her; Augie on the step below with Ida's carbon, folded in thirds, on the open handkerchief in his palm. | Dot went home. Ida wouldn't have her carbon back in the house. | 12 |
| 2 | `panel.a2.office` (kept): the office at night, rain on the window, Dot in the doorway with a sheaf of the Trust's notices; the knotted handkerchief small on the blotter | Dot: "You know the Ragman's paper, mister. Hale's miners owe on it." | 11 |
| 3 | `panel.a2.pithead` (kept): Number Nine's headframe against the lake at dawn, a HALE AGAIN poster blank of words on the lamp house, women at the shaft gate | Number Nine killed Tom Pruitt in '21. It fell again at dawn. (kept) | 12 |
| | | **Total, with the act card** | **39** |

Dot's "You know the Ragman's paper" is said to the man who witnessed it. Then the Act 2 office. The call, on the window's channel: "The colliery whistle at six, three long blasts: men under a fall. By seven the company was calling it God."

### 7.3 Between Acts 2 and 3

**Closing Act 2: the mayor goes under.** Word for word as v2.

| # | Picture | Line | Words |
|---|---|---|---|
| 1 | `panel.a2.under` (kept): black water closing over a red sash, a white carnation turning on the surface, a diver's brass helmet behind | Hale went under like a man going home. He never came up. | 12 |
| 2 | `panel.a2.dawn`, or `panel.a2.dawn_walt` with *walt_home* (kept): the cage coming up Number Nine at dawn, full of miners in blankets; Nell Pacek at the gate, and in the second, Walt beside her | The men came up at dawn. Most of them. | 9 |
| 3 | `panel.ledger` (kept); headline set in code: MAYOR LOST IN MINE FLOOD · GORSKI ELECTED | Gorski had City Hall by midnight. The Trust still had its paper. | 12 |
| | | **Total** | **33** |

**The act card:** ACT THREE · THE LONG NIGHT (5 words).

**Opening Act 3: by the books.**

| # | Picture | Line | Words |
|---|---|---|---|
| 1 | `panel.a3.office` (kept): the office at night under the green lamp, Dot sitting on the desk's corner in her gray tweed with a fat law book open on her knee, Augie in his chair | Dot: "You burned it? That was evidence. There's a whole legal system." (kept) | 11 |
| 2 | `panel.a3.carbon` (kept): Dot's cigarette tin open on the blotter, and Ida's carbon unfolded under her hand; its band set in code: IDA PRUITT, HER X MARK · ONE GIRL, ON ACCOUNT · PAY TO THE ASHWORTH TRUST · WITNESS A. SLOANE, FOURTH PCT. | Dot: "Ma's carbon. Your name under her mark. That's a case." | 10 |
| 3 | `panel.a3.clerk` (repainted): a county clerk's barred window; Augie's taped hand pushes Ida's carbon, folded in thirds on its open handkerchief, under the brass bars to the clerk's reaching hand; Dot's hand on the marble at the lower left, in the sleeve of her grey tweed coat | Clerk: "Plaintiff's name?" Dot: "Dorothy Pruitt. Spell it right." | 7 |
| 4 | `panel.a3.road` (kept): Augie in his good coat on the Crown Hill road at dusk, papers in his breast pocket, the gas lamps climbing to a lit house | Dot: "Serve him at the League's ball. By the books, mister." (kept) | 10 |
| | | **Total, with the act card** | **43** |

Dot frames the case in ten words, and no screen explains the law: the intro's one line already said what a witness is. She files in her own name; the clerk's question lets her spell it out. Augie hands over the carbon with his name on it.

Then the Act 3 office: the gas lamp outside the window, and the blotter bare where Ida's carbon lay, the ritual's pieces on it. The call, on the window's channel: "The lamp outside my window lit itself at dusk. Nobody climbed the pole."

### 7.4 The ending

After *Back through the glass* fills and its close types, the run pays nothing (as built), and these play on every won run.

| # | Picture | Line | Words |
|---|---|---|---|
| 1 | `panel.end.windows` (kept): behind the glass, the house of lit windows with every blind thrown up, grown men and women stepping down past Augie into lamplight, some windows high up dark | The windows opened. The ones who could walked out. (kept) | 9 |
| 2 | `panel.ledger` (kept); headline set in code: ASHWORTH TRUST CLOSES ITS DOORS | Nobody found Ashworth. They found his gloves, and a lot of dust. | 12 |
| 3 | `panel.end.court` (repainted): a courtroom, Dot standing at the plaintiffs' table, Ida beside her in her good coat, the Trust's ledgers stacked at the rail, a clerk passing Ida's carbon, folded in thirds on its open handkerchief, back across it | I swore to what I'd witnessed. Every note in his books, void. | 12 |
| 4 | `panel.doorstep_home` (repainted): Dot presses Ida's carbon, folded in thirds on its open handkerchief, into Ida's hands at her door; Augie a step below, his hat in his hands | Ida: "What's it say?" Dot: "Nothing now, Ma." | 6 |
| 5 | `panel.last_image`, or `panel.last_image_alone` with *joe_put_down* (kept) | (none) | 0 |
| | | **Total** | **39** |

The hook closes here on every won run. The man whose first line was "Start with what I signed." swears to it with Ida in the room, and the confession is one narrated line. Ida never speaks to him after it. She asks her daughter the question she asked Augie in the call, and the paper that said "one girl, on account" for ten years says nothing now. Then the won Over screen: "Seven tellings, Mr. Sloane. This is the one we'll keep." (as built; the count is the profile's).

### 7.5 Room 9, and the refrain when a run starts again

Room 9 is Augie's statement to Lt. Strand at the Fourth Precinct, the precinct whose captain sold the Ragman its witness. After a loss it plays one scene, the first in this list that is due and unseen on the profile (`client/run/Room9.tsx`), then Strand's read-back when none is left.

| Scene (id) | Plays | Line | Words |
|---|---|---|---|
| *Stop Telling It With the Mayor In It* (`mayor`) | never (as built) | as built | |
| *You Told It Different* (`told-different`) | the first loss in Act 3 | "'The chandeliers went out.' Last time you said the band stopped." (as built) | |
| *Where It Says Witness* (`strands-pen`; was *Another Dollar*, `another-dollar`) | the first loss in Act 2 | "Strand slides a statement across and uncaps his pen. 'Where it says witness, Mr. Sloane.'" | 15 |
| *Toe Tag* (`toe-tag`) | the second loss in Act 1 | as built | |
| *From the Top* (`from-the-top`) | any loss, when none above is due (so a first loss in Act 1) | "You say you died in an alley on Tar Street, Mr. Sloane. You're drinking my coffee. Again, from what you signed." | 21 |
| Strand's read-back | when every scene is seen | "You say you went down in [the last case], Mr. Sloane. From the top. Slower this time." (as built) | |

**The refrain.** A lost run ends on AGAIN, FROM THE TOP (`client/run/Over.tsx`, was AGAIN, FROM THE FOUR DOLLARS). The next run opens on the epigraph, the freeze and "Start with what I signed.", then the call. So every run is the same statement begun again from the same line, and Strand's pen in *Where It Says Witness* is the 1921 pen held out a second time. A won run ends on "This is the one we'll keep.": the telling that held.

### 7.6 Pictures the cutscenes and the intro need

| | Count |
|---|---|
| New: `panel.intro.stove` | 1 |
| Repainted, one named thing each unless said: `panel.intro.desk` (from `panel.intro.four_dollars`: the bills become the carbon), `panel.a1.pages` (a witness column), `panel.a1.hill` (the gray glove on the frame), `panel.a3.clerk` (two: the bills become the carbon, and Dot's plum sleeve becomes her grey tweed), `panel.a2.home`, `panel.end.court` and `panel.doorstep_home` (the small knot becomes the carbon, folded in thirds on the open handkerchief) | 7 |
| Kept, serving as painted: `panel.intro.city`, `panel.intro.dot`, `panel.a1.book`, `panel.a1.lighter`, `panel.a2.office`, `panel.a2.pithead`, `panel.a2.under`, `panel.a2.dawn`, `panel.a2.dawn_walt`, `panel.ledger`, `panel.a3.office`, `panel.a3.carbon`, `panel.a3.road`, `panel.ball`, `panel.mirror_open`, `scene.landlord`, `panel.end.windows`, both last images, `panel.room9` | 0 |
| Retired: `panel.intro.four_dollars` (replaced by its repaint); `panel.intro.stairs` leaves the intro; `panel.doorstep_shut` (v2); `panel.ending` stays unused | 0 |

Beyond the cutscenes: the office prop `office.prop.blotter` (new, replacing `office.prop.dollars`) and the relic `relic.float` (new; it keeps nothing of `relic.four_dollars`). Ten jobs in all, three new and seven repaints; `art-list.md` has each brief.

---

## 8. The ritual

The owner's example, kept: "You make it so you're kind of like a dungeon master and whatever track the players went on ends up being the right one." Ashworth wrote the working down when he found the door, as bookkeepers do. Discovery's first page names it in general terms: names read, something rung, something lit, words said, a door drawn, and three will do. It does not say where any of them are kept. So whatever this run found is what the page meant, and each find carries the name of where it came from, as if the run had gone looking for it.

### 8.1 The five kinds

| Kind | At the mirror | Symbol | Behind the glass |
|---|---|---|---|
| **The book** | *Read the names* | book | The working itself. It opens the way, and every run holds it. |
| **The bell** | *Ring the bell* | boot | The house falls quiet: *The House Calls* becomes *The House Is Quiet*. |
| **The candle** | *Light the candle* | lens | The dark is lit: *In the Dark* becomes *In the Light*. |
| **The chant** | *Say the words* | lips | The words are turned: both of his *The Long Night* become *The Words Are Turned*, and the meter never fills. |
| **The chalk** | *Draw the door* | key | A door is drawn: *Back through the glass* starts with 2 of its 4. |

The book is the fixed piece and sits outside the cap. The other four are where runs differ: a run holds two or three of them.

### 8.2 How a case yields a piece

The run keeps a kit: the book, and at most three of the other kinds, each with the name of where it came from. It is shown in Act 3 on the run bar as four slots and on the office blotter where Ida's carbon lay.

1. **The chalk can come from Act 1.** *Learn the marks* at the Jungle ("Tuesday's mark") or *Copy it into the notebook* at the water tower ("The water tower's mark") puts the chalk in the kit when Act 3 starts.
2. **The midpoint gives the book**, every run, cracked or passed: "The Trust's rent roll".
3. **An elite's piece always goes in.** Ashworth's Mirrors gives the bell ("Graves's bell"), the Choir the chant ("The choir's hymn"), and Every Death, on Hard, the candle ("The Recorder's candle"). If the kit already holds that kind, the elite's piece replaces it. If the kit already holds three pieces besides the book, the elite's piece replaces the oldest of them that did not come from an elite.
4. **Six pool and street cases carry a find:** the Man in the Rain (chalk), the Lamplighters' Round (candle), Stop Press (chant), Rats in the Coal Cellar (candle), Coffee in the Jungle (chalk) and the Last Car Up the Hill (bell). Each gives its piece when the kit lacks that kind and holds fewer than three besides the book. Otherwise it pays 15 gold, with no sentence about it.
5. **The boss tops a thin kit up.** As the boss case opens, a kit with fewer than two pieces besides the book gets the missing ones, "found on the way down": the kinds it lacks, chosen by the symbols the deck holds most (ties in rule 1's order). Their names: "The gate bell", "A hall candle", "The servants' hymn", "Tuesday's mark on the gate". The boss card says "On the way down:" before them.
6. **The Ball and A Truck Off Pier Nine give none.**

**What the player sees.** A lead whose case would give a piece today shows that piece's small picture on its pin and card, beside the pay. The board redraws the pins after every case, so a pin is true when it is shown. A find appears on the case's reward receipt with its picture, its name, and a line in its tooltip in the voice ("He rang it twice at the bottom and unscrewed it for me."). A player can steer toward the pieces a deck wants, and a player who doesn't still ends with a working rite.

### 8.3 Why every run ends with three or four

- **The floor is three.** Discovery is a midpoint, which never goes cold and must be followed, so every run holds the book. Rule 5 then brings every kit to two more as the boss opens.
- **The ceiling is four:** the book and three others, by rules 3 and 4. A find past the third pays gold.
- **An elite run shows its elites.** On Hard with every elite taken, the boss card names the three elites' pieces, whatever came before them.
- **The usual case.** A run that carries Act 1's chalk and takes an elite reaches four by about day 6, and its later finds pay gold.

### 8.4 At the mirror: the last fight

**The boss's case card** lists this run's pieces by where they came from, four words each at most, for example: "The Trust's rent roll. The choir's hymn. The Recorder's candle. Tuesday's mark." This is where a run's pieces are seen as one plan.

**Beat 1, before the glass.** The house's men are two Ushers. The glass is the Scene: *Leans Closer* deals 7 to Augie, and *A Tenant Steps Out* brings a Guest from Below, up to 1. The ritual is one step for each piece the kit holds, all open together, eight symbols in all whatever the count: with three pieces the steps ask 3, 3 and 2, the book's being the 2; with four, each asks 2. Each step shows its piece's picture and asks its kind's symbol. When *Read the names* fills, Augie: "This time I read every one." It is the line the hook closes on in play, as the Ragman's "Principal ain't the debt" plays when *Read the debts* fills. When the beat's last step fills, the next beat opens and does three things as it opens: `panel.mirror_open` plays and the room turns to the house of windows, the Ushers stay behind (they leave the fight), and Ashworth is in the room. The glass stops acting behind it.

**Beat 2, behind the glass.** Together: Defeat Corwin Ashworth (first pass 260 HP) and *Open the windows* (5 of book or lips). His pattern, first pass, cycling:

| # | Intent | Effect | Answered by | Answered, it becomes |
|---|---|---|---|---|
| 1 | *The Long Night* | Advance 1, 1 Grit | the chant | *The Words Are Turned*: 6 damage |
| 2 | *Glass Edge* | 14 damage, 1 Grit | | |
| 3 | *In the Dark* | 18 Block | the candle | *In the Light*: 6 damage |
| 4 | *The Long Night* | Advance 1, 1 Grit | the chant | *The Words Are Turned*: 6 damage |
| 5 | *Show You Yourself* | 8 damage, 2 Shaken, 2 Exposed, 1 Grit | | |
| 6 | *The House Calls* | a Tenant arrives, up to 2 | the bell | *The House Is Quiet*: 6 damage |

An answered intent is swapped for its named action for the whole encounter (rule 139), as Hesitate is. Its name says what happened, and no caption is added. **The Long Night** is his rival meter, 3 boxes: without the chant it fills on his 7th action, and Ashworth's Reflection steps out of the glass and joins the fight, on Hale's Shadow's built numbers and Ashworth's own poses silvered.

**Beat 3.** *Back through the glass*: 4 of key or boot. It starts with 2 with the chalk.

**What the number changes.** The ask at the mirror is eight symbols either way, so a fourth piece never costs. Behind the glass the bell, the candle and the chant each answer one of his three answerable weapons, and the chalk shortens the way back. With three pieces Ashworth keeps one or two of those weapons; with four, none or one. Tuning measures the fight at three and at four first.

**What the kind changes.** It decides which symbols the mirror asks of the deck, and which weapons remain. A run without the candle fights through his Block, without the bell through his Tenants, and without the chant against the Long Night and his Reflection. Two runs with three pieces each meet two different fights.

**Retired.** The boss levers the pieces replace: *rent_roll_read*, *mirror_broken*, *hymn_broken*, *october_struck* and *column_pulled*. Their wiring (a flag that swaps an action, rule 139) is kept, read from the kit instead of a flag. *survey_read* pays in Act 2's boss and as an exhibit.

---

## 9. Act 2's water and the tell

**Why it floods.** Number Nine runs out under the lake. Sluice Gate Nine is the bulkhead between the new heading and the workings drowned in 1889. The water behind it is black, salt and colder than the lake, because it comes through the black glass from the far side of Ashworth's door. After the Last Rally, Local 12 sits down in Number Nine to hold it until the vote. The night before the vote, Dunne opens the gate for Hale and goes under at the wheel. It drowns the strike, buries the glass heading before anyone brings it into daylight, and covers the paymaster's book. Hale did the same in 1889: Ostrow's plate shows forty drowned and the same face, dry at the gate.

**Why it spares only two kinds of man.** The black water hurts any man standing in it. The company's **divers** work the heading in brass-helmet diving dress, so it cannot reach them. Hale has gone down into that water since 1889. It is what keeps him, and it has never hurt him.

**The rule.** The Scene is *Black Water*. Its level is the rival meter "The water rises", 3 boxes, filled by Hale's *Open the Sluice* alone.

| | Each enemy turn, it hurts | First pass |
|---|---|---|
| **Rising** | Augie, and every enemy in it except anyone **Amphibious** (Hale) or in **Diving Dress** (the Divers) | 3, plus 2 a filled box, to Augie; 4, plus 2 a filled box, to each enemy it hurts |
| **Draining**, once *Close the gate* fills | every enemy it hurts while rising; **not Augie**, who stands on the gate step. Then the water drops a box, and at none it is gone | 2 for each filled box to each enemy it hurts |

The water is a choice, not a tax. Rising, it costs Augie and also thins Coyle's guns and the deep shift. Draining, it works for him and falls a box a turn. The drawn water follows the meter both ways, so the picture always matches the rule.

**Who is in the room.**

- **Hale**, the boss (first pass 210 HP). *Open the Sluice* (Advance 1, 1 Grit) opens his pattern and comes every third action, so the meter fills on turn 7, the rate the build measured for Dunne. Between: *Gavel*, 16, and *Harrow Endures*, +1 Grit to every enemy. After *Close the gate*, *Harrow Remembers* (8 × 2) replaces *Open the Sluice*.
- **Two Divers** (a new kind, unarmed, 34 HP). They alternate *Stand Between*, 12 Block to Hale, and *Shove*, 7: a man in lead boots and a brass helmet leaning his weight. Killing them is a choice. Leaving them keeps Hale's Block up.
- **The deep shift**, one of them coming up out of the water on turn 3.
- **The striking miners**, as people, not enemies, waist-deep by the far wall. The water does not hurt them, nothing targets them, and when *Get the men out* fills they climb out of the picture.
- **Coyle's special police** down the catwalk whenever the room is cleared, as built.
- **Dunne** is not in the fight. The water took him at the wheel in the case's opening.

**How an attentive player reads Hale as not human before anyone says so.**

1. **Before the fight.** Each of these has a dull explanation said in its scene:
   - wet shoes at Section Four, every run;
   - Doc's toe tag on day 5, every run: "Two miners, drowned. Salt in their lungs. Harrow's a lake, Augie.";
   - three portraits since 1889 with one face at the Last Rally, every run ("Family resemblance");
   - Ostrow's 1889 plate (pool): "Spitting image.";
   - Rosa in Last Call (pool): "Shook the mayor's hand once. Like something off the bottom of the icebox.";
   - the Pit Mouth's haulers in diving dress (street).
2. **In the picture.** The water is drawn up every figure's legs, Hale's too. Everyone the water spares but one wears a brass helmet. The one is a man in white tie with his carnation dry above black water to his waist, talking as if on a dais.
3. **In the numbers.** On every tick a damage number rises over each head in the water, and each figure flinches into its hit pose. Over the Divers, nothing; their status row shows a helmet chip, *Diving Dress*, which explains them. Over Hale, nothing either, and he never flinches. From turn 1 his status row shows one chip, a webbed hand with no count: **Amphibious**, whose tooltip reads "The water doesn't hurt him." Nothing else names it.
4. **After.** Only the closing cutscene answers it: "Hale went under like a man going home. He never came up."

**What it asks of the engine.** A trait: a permanent, countless chip drawn in the status row with a tooltip, from a short list of its own, so rule 78's four statuses stay four. The water's damage is one op for each kind it hurts, on the `named` selector `core/src/ops.ts` already has. The drain is the `meter` op (V14), allowed in a Scene's intent. `BUILD.md` R6 has the rule text.

---

## 10. The office, the days off, and optional steps

### 10.1 Study and Rest are in the office, every act

Rest is the cot and Study is the desk lamp, as Act 1 has them (`content/city/harrow.ts`: `rest: "cot"` and `study: "desk"` for Acts 2 and 3). The city keeps the Fence: Sorkin's counter in Act 1, the Gilded Bell in Acts 2 and 3. The Act 2 and 3 library and morgue lines go, and `dayoff.library` is freed. Dot meets Augie at his desk to study, which keeps the scene the owner liked in the place he asked for.

| Act | Rest | Study |
|---|---|---|
| 1 | I slept on the cot under the map, with my shoes on. (kept) | A pot of coffee, the notebook, and the lamp until two. (kept) |
| 2 | Rain on the glass all night. Doc came up at six and sewed what he could. | Dot brought the colliery's safety reports. We read them under the lamp till two. |
| 3 | The lamp outside burned till dawn. I slept with the blind down. | Dot and the Trust's ledgers, and the lamp until two. |

### 10.2 The calendar (rule 185), and a day's passage

| Act | Day 5 | Day 9 |
|---|---|---|
| 1 | *word_out*, as built | *ragman_paying*: "The Ragman's men found Dot, and his book. Every hard case on the waterfront wants his money." |
| 2 | *special_police* (was *coyle_asking*): "The company hired Coyle's guns as special police." | *strike_broken* (was *dunne_paying*): "Hale wants the strike broken before the vote." |
| 3 | *league_knows*: "The League knows who served Ashworth. Its lamps lit the length of Cable Street." | *tenants_out*: "A lamp was lit on my landing." |

A day may also bring one office passage, said once, on a channel (`ActStory.days`). Each passage below carries its own lead-in, so the channel prints no joint before it (`BUILD.md` R8):

| Act, day | Channel | Passage |
|---|---|---|
| 1, day 9 | Tuesday's chalk | Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her. |
| 2, day 5 | Doc's toe tag | Doc's toe tag, by a boy: "Two miners, drowned. Salt in their lungs. Harrow's a lake, Augie." |
| 2, day 7 | the telephone | The telephone. A voice that gave no name: "The Hill remembers its witnesses, Mr. Sloane." (7 words after the lead-in) |
| 2, day 10 | the letter slot | A union handbill under the door: Gorski's last rally before the vote, tomorrow night at Local 12's hall. The company's special police would line the walls. |
| 3, day 9 | the cobbler | Feld the cobbler, up the stairs with a message: a League lamp burned on my landing. Nobody had carried it up. (21 words with the joint) |

### 10.3 Every optional step pays something small

An optional step pays at once when it fills, and its glyph shows the pay. Any flag it sets still pays later. The tooltip's "The case never needs it." (`client/src/encounter/band.ts`), the clue glyph's "The story remembers this." (`client/src/shared/theme/symbols.ts`) and the wiki's "Nothing in the game reads it yet." (`yard/packages/wiki/src/site/pages.ts`) all go. Rule 41's glossary says an optional step "pays something small when it fills". The table of pays, the same in every act:

- **gold**, 10 or 15;
- **a heal**, 4 to 6;
- **a second card choice** at the case's reward (the `reward` op's card grant, rule 43);
- **a hot tip**: the act's next elite lead that has not arrived joins the board tomorrow and goes cold at the end of that day. Followed, it is that elite; let go, that elite is lost for the act. It never brings Hard's first elite, and with no such elite left it pays 15 gold. It starts in Act 2.

| Act | Optional | Pays now | Also |
|---|---|---|---|
| 1 | *Learn the marks* (the Jungle) | a second card choice | *tuesday_taught*, +1 at Discovery; the chalk in Act 3's kit |
| 1 | *Pocket the cufflink* (the Ashworth Study) | 15 gold, Sorkin's price for brass | *cufflink*: the Ragman opens on a Hesitate |
| 1 | *Copy it into the notebook* (the water tower) | a heal of 5 | *mark_copied*, +1 at Discovery; the chalk in Act 3's kit |
| 1 | *The glovebox*; *Share the coffee* (street) | 10 gold; a heal of 4 (as built) | |
| 2 | *Rosa's tip* (Rosa Hears Things, new; 1 of lips) | a hot tip | |
| 2 | *Say Nell's name* (Down Number Nine) | a heal of 5 | *walt_home*: Walt on the dawn panel |
| 2 | *The lamp on the floor* (the Last Rally) | 10 gold | *lapel_lamp*: +1 on *Serve the papers*, and the doorman bows Augie in |
| 2 | *A case of rye*; *Share the coffee* (street) | 15 gold; a heal of 5 (as built) | |
| 3 | *Page nine* (Discovery) | a second card choice | *joe_named*: *Say his name* starts with 3 |
| 3 | *The night wire* (Stop Press, new; 1 of book) | a hot tip | |
| 3 | *The glovebox*; *Share the coffee* (street) | 15 gold; a heal of 6 (as built) | |

Act 1's pays are built on `yard-core2`, under its tuning, from this same table; the hot tip is not used in Act 1 while that act is being tuned.

### 10.4 The office and its prop, by act

The office is the run's safe place between cases (BRIEF 5.7). Its blotter carries the hook in Acts 1 and 2. The caption shows on day 2 of each act, every run, when no passage is being read (`Office.tsx`, as built). When only the walk is left, the line over the blotter says nothing is new rather than that the desk is bare: "Nothing new on the desk, nobody on the stairs. I walked the beat." (Act 1, 13), "Nothing new on the desk but the rain. I walked the beat." (Act 2, 12), "Nothing new on the desk. The lamp outside lit for nobody. I walked the beat." (Act 3, 15). The prop's tooltip shows on hover and names the thing.

| Act | On the blotter | Caption | The prop's tooltip | Words |
|---|---|---|---|---|
| 1 | `office.prop.blotter` (new): Ida's carbon, folded in thirds, in her half-open knotted handkerchief | Cable Street. Ida's carbon on the blotter, my name on it. | *Ida's carbon*: I read it to her. Not the last line. | 11; 9 |
| 2 | the same prop | Rain on Cable Street. Ida's carbon on the blotter, still. | *Ida's carbon*: "Keep it, Mr. Sloane. I won't have it in the house." | 10; 11 |
| 3 | no prop: the carbon is filed with the court, and the kit's pieces lie where it lay | A gas lamp outside my window. The Flats never had one. (as built) | | |

The calls are Ida's in Act 1 (section 7.1), the colliery whistle in Act 2 and the lamp outside the window in Act 3. The door's glass reads A. SLOANE, INQUIRIES, as built: the name the carbon's witness line sets. The prop is the code-drawn stand-in, a folded lilac form, until the painting lands (`client/src/shared/assets/draw/hub.ts`).

---

## 11. The names

**The villain is Alderman Corwin Ashworth.** He is chairman of the Ashworth Trust and of the Civic Improvement League, alderman for Crown Hill, the man in gray gloves, and, behind his mirror, the Landlord.

| | Name |
|---|---|
| The game | **Her Mark** (`title.md`) |
| The acts | 1, On Account. 2, Black Water. 3, The Long Night. |
| The detective | Augie (Augustine) Sloane; a patrolman at the Fourth in 1921 and 1922, its detective sergeant until 1928 |
| The Pruitts | Ida; Dorothy (Dot), her daughter; Tom, dead in Number Nine, 1921 |
| The object | Ida's carbon |
| Act 1's boss | Silas Fenn, the Ragman |
| Act 2's boss | Mayor Ambrose Hale, owner of the Hale Colliery |
| Act 3's boss | Corwin Ashworth |
| The bank | the Ashworth Trust |
| The charity | the Civic Improvement League (C.I.L.) |
| The mayor's money | the Hale-for-Mayor Committee |
| The mine | the Hale Colliery and its Number Nine shaft, under the lake; its pithead stands in the Cut |
| The union | the miners' Local 12; chairman and candidate Matt Gorski; business agent Harlan Dunne; steward Walt Pacek and his wife Nell |
| Dot's lawyers | the Harrow Legal Aid Society |
| The gate | Sluice Gate Nine |
| Ashworth's house | on Crown Hill; Graves, the butler |
| What is behind the glass | the Landlord's house of lit windows; the Tenants, each a piece of his dark with one lit window |
| The water | black water |
| The night | the Long Night |
| The suit | *Pruitt against the Ashworth Trust* |
| New cases | Down Number Nine; Union Hall, the Last Rally; Discovery; The Ashworth House |
| Renamed cases | The Steward's Report (was The Steward in the Footing); The Pit Mouth (was The Tunnel Mouth) |
| New optional steps | *Rosa's tip*; *The night wire* |
| New enemy kinds | the Deep Shift; the Diver; Ashworth's Reflection (from Ashworth's poses) |
| Renamed kinds | the Sandhog becomes the Miner; the Picket Captain becomes Dunne's delegate |
| Renamed relic | Four Dollars becomes **The Float** (id `float`), on a new picture, with no line of text |
| Renamed Room 9 scene | *Another Dollar* becomes *Where It Says Witness* (id `strands-pen`) |
| New intro panel | `panel.intro.stove` (1921) |
| The traits | Amphibious; Diving Dress (rule 192's countless chips, called traits so that "mark" on screen is the title's) |
| Renamed card | the grifter's *Mark* becomes *Size Him Up* (its id `mark`, effect and picture kept) |

The rest keep their built names: Old Tuesday, Whistling Joe Mercer, Doc Lyle Hennessy, Rosa Quill, Lt. Abel Strand, Sgt. Benny Lusk, Abe Sorkin, Big Sal, the Professor, Stanley Kowalczyk, the Peacoat, June Lacey, Leon Hatch, Lottie Brandt, Bridget, Fritz Haller, Mrs. Daly, Feld the cobbler, Leland Coyle "the Deacon", Gus Vukovich, Emil Ostrow, Honoria Vail and Recorder Josiah Penhallow. The places stay too: Harrow, the Flats, Tar Street, Cable Street, the Kessler Viaduct, the Narrows, Pier Nine, Lantern Row, the Gilded Bell, the Cut, Crown Hill and the Athenaeum.

**Identifiers.** No identifier carries the title or the hook (BRIEF 5.17), so the next change to either touches strings and pictures only. The game id is `noir`, matching the package, the save keys, the art run and the docs folder, once the harness reads a game's name from its manifest's `title` (census step 2), so the owner's pages say Her Mark and never Noir. The hook's pictures and things are named for what they show or where they sit: `panel/intro/desk`, `panel/intro/stove`, `office/prop/blotter` and the office thing `blotter`, the relic `float`, the Room 9 scene `strands-pen`, the bible's object `hook`. `changes-from-v2.md` lists every rename.

---

## 12. What the builders change

`BUILD.md` in story v2 stays the plan: rules, content with every new line, the client, the tuning questions and the order, in units that each name their files. Its rows that carry a line this story changes are listed, old beside new, in `changes-from-v2.md`, and `art-list.md` beside this file replaces v2's for the hook's pictures. In short, on top of v2's plan:

- **Rules:** none. No step, number, flag, case or ritual rule changes for the hook. The black beat plays every run and the intro plays by version (client changes in `advancePrologue` and the profile), and the office prop shows in Acts 1 and 2 (v2 already planned its Act 2 tooltip). Rule 192's chips are called traits.
- **Content:** the lines in sections 2.5, 5, 6.5, 7 and 10; two new office passages (Act 2 day 7; Act 3 day 9 moves from Mrs. Daly's telephone to the cobbler); the relic's id and name; the card *Size Him Up*.
- **Client:** the black beat every run, Esc on the freeze included; the intro by version; the intro's panel list (`desk` and `stove` in place of `four_dollars` and `stairs`); the office prop and its tooltips by act; Room 9's two scenes; the Over button; words set in code on three pictures (the intro desk, the stove, the Ragman's page) besides `panel.a3.carbon`'s band and the headlines, in a hand face the client hosts; the title token; the wiki's "Only in Her Mark."
- **Pictures:** ten jobs: three new (`panel.intro.stove`, `office.prop.blotter`, `relic.float`) and seven repainted (`panel.intro.desk`, `panel.a1.pages`, `panel.a1.hill`, `panel.a3.clerk`, `panel.a2.home`, `panel.end.court`, `panel.doorstep_home`). No figure is new and no person's look changes.
- **Identifiers and the sweep:** census.md's W1 to W25, the harness reading names from the manifest (census step 2), then the game id to `noir`, the hook's identifiers, the tests that quote them, and the harness's bible and two plants (`changes-from-v2.md`; `BUILD.md` has the order).

---

## 13. Where this departs from the owner's examples, and why

- **The four dollars are gone** (BRIEF 5.17). The hook is Augie's signature on Ida's note, and the title follows it. No sum replaces them: no line names what anyone paid, and the hook carries no number.
- **Dot's "case from way back at the beginning of the game" is her mother's carbon and its living witness.** Both are in the first minute of the first run, and every run hears Ida ask Augie to read it.
- **The hero did something wrong, and it is not excused.** The owner asked for the story played straight. Augie witnessed two years of the Ragman's notes unread, and no line pleads for him. Children stay implied (the paper says "ONE GIRL, ON ACCOUNT"; the 1921 panel shows hands), as the owner asked: "We don't have to go hard on the child abuse themes."
- **The villain is on screen in the intro** as a pair of gray gloves, because the owner could not remember his name, and every profile sees it once, the owner's included. The gloves come back at Act 1's close, at the Ball and behind the glass, and the ending finds them.
- **Dot is the missing girl in Act 1 and the ally after it.** The owner remembered her as an ally who asks for help; the build made her the missing girl. She is both, in that order. This keeps Act 1 as the owner played it.
- **The mayor is also the mine owner.** The owner said "the mine owner" and "this should probably be the mayor". One man, Hale, is both, so the act's boss is the man behind its exploitation.
- **The union's candidate runs for mayor.** "Trying to get their candidate elected" can mean a union election or the city's. The city's joins the rally to the mayor, which is what "leads directly into the final confrontation" asks.
- **The Union Hall is a fixed case on day 11**, the day before the boss. That is the owner's "always going to be near the end" exactly, and no deadline can collide with it.
- **The puppet master has a name, Corwin Ashworth.** The owner did not remember one. Act 1 plants him in the intro's gloves, the house, the letter, the homburg and the Peacoat's pay.
- **The puppet master is what lives behind the mirror.** The build split the role between Hale, the League and a thing called the Landlord. The owner's man "goes behind the mirror", so the Landlord is Ashworth.
- **Children are seen only by implication.** Dot went on account ten years ago, the unlucky ones are names marked in a book and coats on pegs, and every person on screen is an adult.
- **The flood hurts Augie while it rises.** "When it's draining it shouldn't hurt you anymore" implies it hurts before. It also hurts the enemies while it rises, as the owner asked.
- **The amphibious status is a trait, not a fifth status.** It is drawn where statuses sit and named *Amphibious*, as the owner said, but it has no count and does not join rule 78's closed four.
- **The divers act, though unarmed.** "They're not armed" stands: they shield Hale and shove, with no weapon. Killing them is a choice.
- **Dunne does not fight.** He opens the gate and drowns in the case's opening, so the fight is the mayor's, and the striking men in the water are people to get out, not enemies.
- **The ritual is dealt by a rule, not by "every other encounter" exactly.** The midpoint and every elite always give a piece, about half the pool and street cases give one when the kit has room, and the boss tops a thin kit up. That holds the owner's "3 or 4" on every run, where a literal every-other count could fall to two.
- **Five kinds of piece.** The owner's bell, candle, chant and book, plus the chalk, which Act 1 plants on every run. "From the choristers, you learn the chant" is kept as written.
- **The papers are served on the puppet master, not the mayor.** The mayor is dead by then, and the owner's beat is that serving them makes the villain stop hiding.
- **Act 1 has no fixed late case, and neither has Act 3.** Act 1's three boss forms already lead in from the run's own cases, and fixing one would move the numbers `yard-core2` is tuning. Act 3's early elite carries the house, and the boss tops up the kit.

---

## 14. The critiques, answered

Each finding of the three critiques, by number, and what this revision did with it.

### critique-owner.md

1. **The three ties are not on the spine.** Fixed. The Jungle's close says "The rest go up the Hill", Act 1's closing panel 1 says "Some marked for the Hill. Hers, too.", the Ragman dies saying "Hill stakes me", Down Number Nine's close names "Mr. Ashworth's League", and Hale says "I take his money" at the gate. Every run sees all five (section 5's table).
2. **The hook still reads as a fee.** Moot: no money changes hands. The hook is Augie's signature (section 2), and no sum is named.
3. **Union men are enemies, and the flood drowns the strikers.** Fixed. The rally's opening gives the reason the honest miners fight (Dunne told them Augie is company) and puts Gorski in the chair. At the gate the strikers are people, not enemies, and the water does not hurt them (section 9).
4. **Act 2's first panel paints Dot as a Lamplighter.** Fixed. New `panel.a2.home` shows Dot in her gray tweed looking back; `panel.doorstep_shut` retires.
5. **The motive lines are placed nowhere.** Fixed. Every line in section 4 names where it plays. Dot's "You burned it? That was evidence." opens Act 3; the Ragman's witness line opens the loft; Hale's line plays at the gate; Ashworth's opens the Ball; Ida's "Who reads?" is A1-8B's lead; Gorski's plays on *Get the floor*; Dunne's on *The men's notes*; Nell's is the Steward's Report's lead. Lines that had no place were cut from section 4.
6. **Act 1's objects change hands off screen.** Fixed. Day 9 reads "The Ragman's men found Dot, and his book."; `panel.a1.book` shows Dot holding her tin; Ida's carbon never leaves the blotter in Act 1 (section 2.2).
7. **Act 2's opening names the wrong villain, and Dot is in three places.** Fixed. Panel 2 names Hale's miners, panel 3 names Number Nine and Tom Pruitt, the pithead panel has no Dot, and the office's call is the colliery whistle.
8. **The Trust buys paper it already held.** Fixed. The Trust holds the notes from the start; every note is endorsed to it (sections 3 and 5.2).
9. **The ending's windows hold the children, unaged.** Fixed. A person in a window ages as their years run out, and a window goes dark when they are spent; the panel paints grown men and women and some dark windows (sections 3 and 7.4). The body question is settled: the mirror takes the living whole and leaves boots, the black water drowns and gives the body back.
10. **Act 3's opening runs backwards, and the Ball never joins Ashworth to the homburg.** Fixed. The panels go office, carbon, clerk, the road with Dot's "Serve him at the League's ball"; the call is the lamp outside the window; the Ball's close has Ashworth take his gray homburg.
11. **§1 says no Act 1 number moves.** Fixed. Section 1 names the four changes (three optional pays and *sal_page*), and section 10.3 says they land on `yard-core2` under its tuning.
12. **Sorkin acts against his want.** Fixed. His ticket arrives under Dot's subpoena: the suit does the work (6.3).
13. **Small.** The combat-screen sentence: fixed, an answered intent is a named action and needs no caption (8.4). Faint ink: fixed, the margin list shows only pieces held, on blank lines (5.3). Dunne's want: fixed (section 4). Period words: fixed, the Hale-for-Mayor Committee, and "by midnight". Dates: fixed, 1921 throughout.

From its tables:

- **Ask 5, Act 2's boss unnamed before Section Four's close.** Fixed: Section Four's opening and Act 2's opening cutscene name Hale.
- **Benny "arraigns" Augie.** Moot: Night Court, Again is cut.
- **Strand is thin at a company gate.** Kept as is, as the critique allowed: Room 9 carries him.
- **The watch on `panel.a1.hill`** (the burning book in Ashworth's mirror cannot be explained away before Act 3). Declined. The owner asked for the occult "teased" from Act 1 so the switch is not sprung; one unexplained image as the act's last panel is that tease, and Act 2 stays deniable.

### critique-runs.md

1. **The cap and first-come order sell the pieces a run fought hardest for.** Fixed. An elite's piece always goes in, replacing the same kind or the oldest piece not from an elite (8.2 rule 3). Run D now ends with Graves's bell, the choir's hymn and the Recorder's candle.
2. **The must-follow leads can play backwards or collide on day 11.** Fixed. Act 2's late case is a fixed day-11 case; in that act the midpoint is due by day 10 and Hard's first elite by day 9. Act 3 has no late case.
3. **The spine never says Ashworth pays for the mayor.** Fixed. Hale's line at the gate and Down Number Nine's close (every run).
4. **On Regular, no screen says what happens to the unlucky ones, or why Dot ran.** Fixed. Act 1's closing panel 1 and the Jungle's close (every run), and Discovery's "Dot was in it, unpaid."
5. **The every-other rule shows as broken promises.** Fixed. The alternation is gone; a find gives its piece when the kit lacks it and has room, the pins are redrawn after every case, and Tuesday chalks Augie's palm in Coffee in the Jungle's close on every run.
6. **"Sorkin would buy it" cannot be said of words or chalk.** Fixed. A find the kit cannot take pays 15 gold with no sentence.
7. **No run is told why Augie takes the case.** Fixed. His name is on the note: intro panel 4 on a first run, the office caption on every run, and the Ragman's opening line in all three loft forms. Ida came to him for his 1928 testimony (the call).
8. **The intro points at the wrong place and leaves "why now" open.** Fixed. Panel 3: "It put Dot on the Ragman's account at nine. She ran."; the call: "Read me this carbon. Bring my Dot home."
9. **Act 2 names Hale's mine only by inference.** Fixed. Section Four's opening names the Hale Colliery.
10. **The court carries on as if the Ball never happened.** Fixed. Discovery's arrival: the Trust's lawyers say Mr. Ashworth is abroad, and the court orders the books produced anyway.
11. **Fulton Street's book is back on the Ragman's wrist.** Fixed. Day 9's meaning.
12. **The four dollars reach the table in only one form.** Moot: there is no tender. The Ragman names her witness as all three forms open.
13. **"Everybody said the same thing. The loft." repeats.** Fixed. The add is gone; day 9's office passage says it once.
14. **Smaller.** The Deacon's Furnace's Treasury man: fixed, Gorski telephones it in. "The butler who burns papers": fixed, the eve is cut and Ashworth's Mirrors names "Graves, the Ashworths' butler".

### critique-cost.md

1. **The ritual.** The book shut out: fixed, the book sits outside the cap. The chant does nothing: fixed, the Long Night has 3 boxes and two Advances in a cycle of six, so it fills on his 7th action. The lints: fixed, every action between two quiet ones hits, Grit comes on three of six actions, and each answered action deals 6, so lints 16 and 17 hold on all ten kits (`BUILD.md` checks them). False pins: fixed (runs 5). Beat 1 with no engine: fixed, ten boss cases chosen by `BossDef.variants` from the kit, with one engine addition, a beat's on-open effect (Ashworth summoned, the Ushers leaving, the glass's actions swapped for quiet ones). Answered intents: fixed, named swaps. "Keep the built lever flags": partly declined. Pieces can be replaced, and flags last the whole run (rule 103), so the kit is run state; the levers' wiring, a swap by rule 139, is kept and reads the kit.
2. **Two must-follow leads on day 11.** Fixed, as the critique proposed for Act 2 (runs 2). The deadlines move only in an act with a late case, so Act 1's tuning stands.
3. **Act 3's eve.** Fixed, as proposed: the top-up is at the boss, Ashworth's Mirrors stays the early elite with Graves, Every Death stays Hard-only, and Night Court, Again is cut. Sorkin's ticket now brings the Mirrors.
4. **The flood.** The strikers: fixed, people. Dunne: fixed, out of the fight. The rate: fixed, Hale alone advances, every third action, as built. The Divers and lint 16: fixed, but not by letting *Haul* advance the water (that would double the rate the critique also faults); they alternate *Stand Between* and *Shove*, a hit. The drain: fixed, a box a turn, damage by boxes, stopping at none; the meter can rise again only if something advances it, and its result happens once (`BUILD.md` R6). *Amphibious*: fixed, from turn 1. The Scene target: fixed, `named` once per kind.
5. **Act 1 is not words-only.** Fixed. The pays are gold, a heal and the existing second card choice; the hot tip starts in Act 2; Act 1's words land on `yard-hub` after `yard-core2`'s numbers merge, and its pays on `yard-core2`.
6. **Between acts is not small.** Fixed in size rather than sized up: core's day 1 does not change. Day 1 still plays the cold open, which in Act 2 has no enemies; the client shows the office before it, where rule 109 allows nothing else on day 1 anyway. Act 1's thaw is kept. The Float does not stop the heal between acts. There are no composites: the two office panels are painted.
7. **The pictures are undercounted.** Fixed in `art-list.md`: 43 pictures, counted one by one, and up to 8 more on two palette checks. Two the first draft missed beside the critique's: Ashworth and Dunne stand as people (the Ball, the Last Rally), and a bystander holds no weapon, so each needs a figure painted from his own. Of the critique's misses: the lilac `doorstep_shut` is replaced by a new panel; the exhibit props are not painted (the Ball's case card lists the exhibits); the dawn panel's Walt is a second painting; Walt at the rally is cut; Dot sits only in a painted panel; no new speaker needs a bust (Augie tells the closes Graves and Big Sal speak in). Declined: playing Down Number Nine on Section Four's plate. The black glass face is Act 2's one tease every run sees, and it needs its own picture. The intro's pairing: each panel's line fits its picture; two pictures change (`panel.intro.desk`, `panel.intro.stove`).
8. **The Company Store.** Fixed, as proposed: cut; Big Sal's line closes the Policy Writer; Last Call is kept in the pool with Dot replaced.
9. **What a builder still has to decide.** Each is decided in `BUILD.md`: the Deep Shift's numbers, Dunne (out), Graves's numbers, Benny in Act 3 (cut), the Company Store (cut), Down Number Nine's waves, the boss's beat 2, Doc's toe tag (a day's passage), the find sentence (the receipt's tooltip, so no telling-layer state), the Act 2 and 3 texts (written in full), Strand's warning ("...And stay out of Number Nine."), Room 9's fifth scene (stays off), the Pit Mouth's divers (words only), and the chalk (2 of 4 to start, never a step born full).
10. **What tuning must answer.** Taken into `BUILD.md` section 5, with the changes since.
11. **Small.** Rule 65: fixed, section 9 now names `core/src/ops.ts`'s selector. "Keeps the act's free picks": fixed, section 13 no longer says it. The relic's name: The Float, with the id `float` and its picture repainted, so nothing in the player's hand shows the old hook. Two "kept" pictures: fixed (7.5, `art-list.md`).

### The judges of story v3, on `hook-augie.md`

Each fault the three judges found in the chosen hook, and what this story did with it. None is accepted as it stood.

| Judge, fault | Fixed by |
|---|---|
| owner: it needs a law lesson (three rules) | One line carries the one rule: intro panel 4, "An X isn't a signature without a witness. I was the witness." That a bought witness voids the notes is shown (Augie swears; the court voids), not explained. The door's need for a witness is on no screen: the witness column is seen instead (Act 1's close) and the roll is "every name witnessed" (Discovery). |
| owner: it puts the hero inside the child trade | Kept, played straight, and not excused (section 2.4). No child is on screen or said to be present: the 1921 panel is hands, the carbon says "ONE GIRL, ON ACCOUNT", and Dot's photograph is at nineteen. |
| owner, pieces: the villain is off screen until Act 3 | The gray gloves: intro panel 4, Night Court (one run in three), Act 1's close (every run), the Ball, behind the glass, and the ending's "They found his gloves" (section 2.3). |
| owner, pieces, cost: *Witness My Hand* reads as a card pun | The title is **Her Mark** (`title.md`). |
| pieces, cost: "paper" names four things, and the hook lint would fire on all of them | The object is "Ida's carbon", and "carbon" names nothing else. "Paper" is the trade's word. The bible's hook words are "carbon" and "her mark" (section 2.2). |
| pieces: the black line was said to open every run, and as built it does not | It does now: a build change in `advancePrologue` (section 7.1). |
| pieces, cost: A1-8B's lead card says "to pay me" | "Ida pawned her wedding band at Sorkin's. He keeps every ticket." (section 6.5). |
| pieces: later runs lose panel 4, and the confession lives in a hover | The Act 1 office caption says "my name on it" on day 2 of every run, and Act 1's closing panel 3, "I'd witnessed two years of them and never read one.", plays every run. |
| pieces: rule 12, "what I signed" twice in ten seconds | Panel 4 carries the rule line, so "what I signed" is said once, on black. |
| pieces: the last boss's reason is guilt, not threat | Augie's name is on the roll beside Dot's (Discovery), the League's lamps come to his landing (day 9), and behind the glass Ashworth says "One window is yours." Dot is not taken again. |
| cost: "What's it say?" over a closed knot, and "void" three times in two panels | Ida asks without opening it, because she cannot read it; Dot answers "Nothing now, Ma." "Void" is said once, in the court. |
| cost: the sweep missed W1, W19 and W22 to W25 | `changes-from-v2.md` takes census W1 to W25 whole and adds what the census missed. |
| cost: end on a line every run hears | The call is "Read me this carbon." on every run, and the doorstep answers it. |
| cost: close the hook on a step the player fills | *Read the names* fills: "This time I read every one." (section 8.4). |
| cost: the intro's carbon, the prop and `panel.a3.carbon` must show one paper | Both new briefs paint the lilac-grey carbon folded in thirds from `panel.a3.carbon` (`art-list.md`). |
| cost: Act 2 drifts | One passage on Act 2's day 7: "The Hill remembers its witnesses, Mr. Sloane." |

### The critiques of story v3

Each fault the three critiques beside this file found, and what this revision did with it. Every changed line is counted against its budget where it is written above.

**`critique-owner.md`**

| # | Fault | Done |
|---|---|---|
| 1 | The owner's profile never sees the new intro | Fixed. The profile keeps which intro it saw (`introSeen` a number; a stored `true` reads as 1; this intro is 2), so every four-dollar profile sees the new panels once (7.1; `BUILD.md` K9). |
| 2 | The hook's last pictures show a coin purse | Fixed. `panel.doorstep_home`, `panel.end.court` and `panel.a2.home` are repainted, one change each: the knot becomes the carbon, folded in thirds on the open handkerchief (7.6; `art-list.md` jobs 8 to 10). |
| 3 | "carbon" after "wet coal" on the first screen | Fixed. "...and her carbon copy smelled like both." (23). |
| 4 | "Mark" is a card, a rule and a chip | Fixed. The card *Mark* becomes *Size Him Up* (id kept) and rule 192's chips are *traits*; the title stands (`title.md`). |
| 5 | "You witnessed these windows." does not parse | Fixed. "Come in, Mr. Sloane. You witnessed their notes. One window is yours." (12). |
| 6 | Nothing says Augie knows the gloves | Fixed. "I knew his gray gloves." "He had something of mine." stays, because the decision took it from `hook-free.md`; Discovery answers it on every run ("Beside her name, mine."). The opening is 30 words, at its limit. |
| 7 | Day 7 names the Trust before the spine does | Fixed. "The Hill remembers its witnesses, Mr. Sloane." |
| 8 | Discovery's list reads as a riddle | Fixed. v2's list is back and paid for in the first sentence (38, 45 with the add); the passed close carries it too (37, 44). |
| 8 | Strand hands him his own statement | Fixed. "Strand slides a statement across and uncaps his pen. 'Where it says witness, Mr. Sloane.'" (15). |
| 8 | Ida climbs the stairs of the man at her stove | Fixed. 2.1, 4 and the bible say she never looked up from the stove; no line has her know him. |
| | What must not be lost | Kept, with one change of words: the call's "Read it to me." is "Read me this carbon." (critique-pieces 3). Ida still asks to be read to, and the doorstep still answers her. "She didn't take my hand." stays word for word. |

**`critique-pieces.md`**

| # | Fault | Done |
|---|---|---|
| 1 | A pool lead still says "carbons" | Fixed. "His wife Nell kept copies." (6.5; `changes-from-v2.md` section 2). |
| 2 | Day 7 names the Trust | Fixed, as owner 7. |
| 3 | The call never names the carbon | Fixed. "They say you stood up to your captain. Read me this carbon. Bring my Dot home." (24 with the joint as built, "Ida Pruitt on the landing, smelling of lye:"). |
| 4 | Esc throws the intro away | Fixed. Esc on the freeze goes to the black line, and the panels count as seen only when a run has shown the last of them (7.1). |
| 5 | The witness column competes with its line | Fixed. "A. Sloane, every row. Past them, marks that hurt to look at." (12; the closing 45 of 48). |
| 6 | The lamps walk away from Augie | Fixed. Day 5: "The League knows who served Ashworth. Its lamps lit the length of Cable Street." (14). 5.3 says window, street, landing. |
| 7 | The passed Discovery has nothing to count | Fixed, as owner 8. |
| 8 | The last boss's opening leans on a pool case | Fixed. "...to a door that never opened. It was open." (25). |
| 9 | An exhibit is named for an 8B-only scene | Fixed. "Sorkin's tickets". |
| 10 | Augie says his refrain twice | Fixed. "The Ragman kept Dot in a wire cage in his loft. I went up to read his book." (18). |
| 11 | Dot's tin changes hands off screen | Fixed another way: "I gave her back her tin. She didn't take my hand." (the close 41 of 45), so the owner critic's line stays word for word. |
| 12 | 5.3 puts the Ball on the wrong figure | Fixed. `person.ashworth`; `art-list.md` says it holds the folded notes of his eulogy. |
| 13 | "carbon" beside "coal" | Fixed, as owner 3. |
| | The base: R8's joint | Decided: R8 prints no joint before a passage that carries its own lead-in, and all five passages in 10.2 do. |

**`critique-build.md`**

| # | Fault | Done |
|---|---|---|
| 1 | The intro never names the Ragman | Fixed. Panel 3: "It put Dot on the Ragman's account at nine. She ran." (11; the panels 45). "Eleven days ago" goes; "She ran." keeps why now. |
| 2 | The trunk's story test fails on the bible section 8 asks for | Fixed in the bible as written (`BUILD.md` H1): the black line is Augie's; captions and tooltips are lines of the office scenes; Room 9 and words set on pictures are `strings`; Dot's carbon and its fact are gone and a clipping fact is in; the four stale facts are rewritten; Discovery states `augie-on-roll`; "two years" stays undated. All fifteen checks pass on it with Joe Mercer's one entry (measured). The two plants that name the old hook wait for a harness stage (H1). |
| 3 | The id `noir` shows "Noir" | Fixed. Census step 2 comes first, and `game.json` says "Her Mark" (`BUILD.md` N1, N2). |
| 4 | The caption shows on day 2 only | Fixed by the claim: day 2 of each act, every run (10.4). The bible's day-2 office scenes carry the hook. |
| 5 | `panel.a3.clerk` is a three-change repaint | Fixed. Two named changes: the bills become the carbon, and the plum sleeve becomes Dot's grey tweed, her one look. The complaint, its band and the pen go. |
| 6 | "Another hand" points at Augie | Fixed by pieces 5's line rather than "a gentleman's hand": the column is said while it shows, and panel 4's gloves tie the marks to the gentleman. |
| 7 | Set words have no face, box or ink | Fixed. A hand face the client hosts, boxes measured on the finals beside `LedgerType`, a picture check at 1024 and 1440; the carbons' hand in carbon violet, the Ragman's pages in grey pencil (`BUILD.md` K10; `art-list.md` section 3). |
| 8 | Night Court opens on "Your witness" | Fixed. "June Lacey's on the bench. Ragman's lawyer's on his way." (10). |
| 9 | "Nothing on the desk" over the carbon | Fixed. "Nothing new on the desk" in all three acts (10.4). |
| 10 | The art tool cannot run job 2; job 7 is new | Fixed. `INTRO_SCENES` gains `PanelScene`'s `repaint` field in `main`'s tool; `relic.float` is counted new. |
| 11 | "Her Mark's own." in the wiki | Fixed. `familiarLine` says "Only in Her Mark.", and `findTerms` skips the title's words (`BUILD.md` K11). |
| 12 | Rows the changes lack | Fixed. `telling.test.ts` (K9); the loft's three forms' lines (C1); Ida's joint as built; the relic loses its text, which `RelicDef` cannot hold; `float` joins `objectOf`'s bills row; `panel/intro/stairs` leaves the intro list, `INTRO_SCENES`, the stand-ins and the catalog, and its file stays; `game.json`, ledger rows LN3 and LN5, and two comments; `person.ashworth` has a pictures entry in the bible. |
| 13 | The painter's two notes | Taken: the patrolman's cuff and button lie against the cream form (job 1). `panel.a3.carbon`'s empty tray stays as painted: no line says the clipping lies there, and its band is the panel's point. |

---

## 15. Three runs, as the player tells them

Each run was told against the draft (`hook-augie.md` with the decision's fixes), and each thing the teller got wrong or could not say was fixed in the sections above. The tellings below are of the story as it now stands.

### Run A: a profile's first run, lost in Act 1

**What it showed.** The epigraph; the freeze, black and the four panels; ACT ONE · ON ACCOUNT; Night Court as the cold open, with the call on its card; the office; Ninth Street Shakedown; Smoke Over Tar Street, and a death there on day 3; Room 9's *From the Top*; AGAIN, FROM THE TOP.

**The player's telling.** "I'm an ex-cop in Harrow in 1931, telling a police lieutenant what happened, and it starts: 'Start with what I signed.' A laundress who can't read brought me the carbon of a 1921 note that put her nine-year-old on account to the Ragman. Then a flashback: a man's hand in a gray glove held out a pen, and the witness was me. The daughter, Dot, ran. The mother asked me to read her carbon and bring Dot home, and the office tells me my name's on it and I read her all of it but the last line. At night court a girl said Dot ran from a gentleman in gray gloves, so the man who handed me the pen is after her. I died in a fire on Tar Street. The lieutenant said to start again, from what I signed."

**What the draft left out, and the fix.**
- The draft's call said "the captain", and a run that dies before the Jungle never meets the trial. The call says "your captain" (section 7.1).
- The draft never showed the man who held the pen, so Night Court's gentleman meant nothing on day 1. The stove panel shows the gray glove, and Night Court's gentleman wears gray gloves (sections 2.3, 6.1).
- The draft's confession, after the first run, lived in a tooltip. The caption says "my name on it" on day 2 of every run.

What A does not know yet, and should not: why a patrolman witnessed a loan shark's notes (the loft and Act 1's close say), and whose gloves they are (the Ball says).

### Run B: a later run, won, with most optional cases skipped

**What it showed.** No panels. The epigraph, the freeze, "Start with what I signed." and the call; Somebody's Been in Her Room; a street case most days; the Jungle; the Ledger Cage; every seam; Section Four, Down Number Nine, the Last Rally and the gate; the Ball, Discovery and the Ashworth House with a kit topped up at the boss; the ending. No follow-ups and no elites.

**The player's telling.** "Same first line. Ida asks me to read her carbon and bring Dot home, and my name's on it. Under Dot's lockpicks in the jungle was a newspaper picture of me from my captain's trial. In the loft the Ragman said I'd witnessed her at his stove, in front of her, and she took her tin back from me but not my hand. His book had my name down a whole column: I'd witnessed two years of those notes and never read one. I burned it, and a man in gray gloves up on the Hill felt it burn. In Act 2 Dot came to me about the mayor's miners owing on the Ragman's paper, somebody on the phone said the Hill remembers its witnesses, and the mayor drowned his own strike in water that didn't touch him. In Act 3 Dot sued on her mother's carbon with me as her case, and spelled her name for the clerk. At the Ball I knew his gray gloves, and he had something of mine. I served him with my affidavit on top, and he walked into a mirror. His books were the rent roll, every name witnessed, Dot unpaid and my name beside hers: that was what he had. The lamps lit my street, and then a lamp was lit on my landing. At the mirror I read every name this time. He said I'd witnessed their notes and one window was mine. I won, swore in court to what I'd witnessed, and every note was voided. Ida asked what the paper says now. Nothing."

**What the draft left out, and the fix.**
- The draft's black line played only on a profile's first run, so a later run opened on the call alone. The black beat plays every run (section 7.1).
- The draft's last boss was guilt alone. Augie's name is on the roll, the lamps come to his landing, and Ashworth says "One window is yours." (sections 5.3, 10.2).
- The draft's affidavit turned up at the Ball's close from nowhere. The Ball's opening carries it: "I had papers for him, my affidavit on top."
- The draft's doorstep answered a pool line, "Who reads?". It now answers the call, which every run hears.
- The draft's Act 2 carried the hook in two panels. Day 7's telephone adds one line, and it starts the threat Act 3 closes on.

A profile that presses Esc on the freeze still meets the black line, and the panels play to it on later runs until one has shown the last of them; a profile saved by the four-dollar build meets the four new panels once. Between, it hears the guilt on black every run, reads "my name on it" in the office, sees the column and hears "I'd witnessed two years of them", and reads the ending as cause and effect: he swore to what he witnessed, and the notes he witnessed are void.

### Run C: a win on Hard that saw everything

**What it showed.** Everything in B, with Night Court as the cold open; the Wine Cellar and the Ashworth Study; the water tower, the Gray Homburg and A Clean Pair of Hands; Ninth Street; Smoke Over Tar Street; Sorkin from 8B; Big Sal, Twelve Dollars and the School; all of Act 2's pool and elites; all of Act 3's pool and elites; three exhibits at the Ball.

**The player's telling.** "Everything from the short run, and more of the same man everywhere. The gentleman's letter renewing the Ragman's stake, in Ashworth's hand. A gray homburg chalking the water tower and paying the Peacoat. Crates of mirrors for his League. Ida pawned her wedding band for the Ragman's interest the year Dot went: 'I made my mark. Who reads?' Big Sal's ledger had her page with my name as witness, and I tore it out for Dot's case. The League's money elected the mayor. At the Ball I had three exhibits and served him in a turn. Penhallow's book had every pauper since 1849 in his hand. Nothing contradicted anything."

**What the draft left out, and the fix.**
- A1-8B's lead card said "to pay me", a fee from the old hook, on a run that also hears Augie was never paid. It says "He keeps every ticket." (section 6.5).
- Big Sal's page, the one ledger in the run, kept no witness. It names Augie (section 6.5).
- Night Court's "good coat" left the gloves for the Ball. It says "gray gloves".

A run like C learns Ashworth's name in Act 1 from the pool. The Ball keeps its reveal, which is the mirror, not the name.
