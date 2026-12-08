# Crown Hill: the hook

The angle: a small job opens onto the whole city. A routine missing-person job for a client who is not what he seems, and by the end of Act 1 it is plain what the job was. The title names the place.

Sources: BRIEF 5.14 and 5.17; `story-v2/STORY.md`, `BUILD.md`, `art-list.md` and `for-the-harness.md`; the build in `yard-join/yard` (`packages/content-noir/src`, `packages/client/src`); the pictures in `art-runs/yard-noir/final/B`. Section numbers like "v2 5.1" are sections of `story-v2/STORY.md`. Everything in v2 stands unless this file says otherwise.

## Why the four dollars fail

1. A number for a title promises a wry, small-stakes caper. The owner: "It would make sense if it were a little bit of a parody," and nothing else in the game is.
2. Beside bought children, a drowned strike and a man who lives on other people's years, four dollars is too small to carry the stakes. The run's real stake, a girl's life, never touches the sum.
3. It is an anecdote, not a stake. Nobody wants the money, nothing threatens it, and the villain never touches it, so it cannot give the last boss a reason to fall.
4. To read straight it needs a lesson in 1931 money: a dime on the dollar a week, a tender refused before a witness. A hook that has to be explained has already failed.
5. The player meets it in the title, the epigraph, the black beat, the intro, the office prop, a relic, Room 9 and the Over button, and v2 added a refusal, a payment into court and a doorstep gift. "Baked into everything" is a count, and the weakest note is the loudest.

---

## 1. The hook

**In one sentence.** Alderman Corwin Ashworth climbs the stairs over a Cable Street shoe repair and hires Augie to find Dot Pruitt, nineteen and eleven days gone, and bring her up the Hill. By the end of Act 1 Augie knows the Hill is where the Ragman's book marked her to be taken, in his client's own hand.

**To a friend:** "You're hired to find a runaway girl for the man hunting her." (12 words)

**How it holds.**

- **Why the case is Augie's from the first panel.** He is hired. A rich man pays a detective to find a missing girl, and no one needs telling why a detective takes that job.
- **Why Ashworth hires him.** Dot ran from Ashworth himself (Night Court: "a gentleman in a good coat"; Lottie: "scared of a gentleman. Not the Ragman."). She took the Ragman's book, and its back pages are in Ashworth's hand. Fenn's men have hunted her for eleven days. The Flats talk to neither the Ragman nor the Hill. They talk to the one cop who testified against the Ragman's captain.
- **What he says the job is.** A girl from the League's files ran off with something of his. Find her before the Ragman does, and bring her up the Hill.
- **What the job is.** Delivery. Her name is marked for the Hill in the back of the Ragman's book, in the same pencil as the back of her photograph. Ashworth's rent is paid in people nobody looks for, and Augie was hired to bring in one who got away.
- **When the player knows.** Doubt on day 1: Ida asks "Who for, Mr. Sloane?". On day 4, every run, the client's phrase comes back as a fate: Tuesday's "The rest go up the Hill." At Act 1's close it is certain: "Past the names, my client's hand." Pool cases add to it (June's and Lottie's gentleman, and "my client's hand" on the letter that renews Mr. Fenn's stake).
- **The object: Dot's photograph.** Ashworth lays it face down on the desk in panel 2. On its back is a rubber stamp, CIVIC IMPROVEMENT LEAGUE · CROWN HILL, and "Pruitt, D." in his pencil. It is the Hill's claim on her. Augie carries it through Act 1, finds its hand in the book, keeps it face down through Act 2, and enters it in evidence in Act 3. The court hands it back, and Dot gives it to her mother, who never had a picture of her grown. The title is the address on its back.
- **Why the last boss must fall, felt.** He hired Augie to deliver her. He marked her. His roll holds her, unpaid (Discovery). In Act 3 he lights a lamp under her mother's window. Behind the glass he takes Augie in her place: "You never brought her up, Mr. Sloane. Come in. You'll do." Augie answers the way a detective closes a job: "You hired me to find her. I found her. She's home."
- **The owner's "case from way back at the beginning of the game."** It is now literal: the hiring is the second panel of the game. Dot's suit rests on her carbon and on the man who hired a detective to fetch her.
- **On what the player does.** Following leads to find a person is the plainest thing a detective game asks. Every Act 1 case is the job's legwork, and the photograph sits on the blotter while the player plans the next one. Each run starts with the hiring, told to Strand ("Start with who hired me."). After a death Strand sends Augie back to it ("Start with who hired you."). On a second run the player knows who is on the stairs and takes the job anyway, because it is the only way to reach her first. "From the top", Room 9's refrain, now also means from the Hill, and nobody says so.

---

## 2. The intro

v2's budgets kept: a panel's line 12 words at most, the four panels 46 at most. Speaker labels are shown and not counted. The freeze on the cold open's first frame plays first, as built.

| # | Picture | Line | Words |
|---|---|---|---|
| | black | Start with who hired me. | 5 |
| 1 | `panel.intro.city` (kept): Harrow from the lake at dusk, Hale's billboard | Harrow, 1931. Hale's face on every wall. Men in every boxcar. (kept) | 11 |
| 2 | `panel.intro.desk` (new): a gray kid-gloved hand lays a photograph face down on Augie's green desk under the brass lamp; on its back a League stamp and a pencilled name, set in code; the crown of a gray homburg at the desk's corner | Alderman Ashworth: "Find her, Mr. Sloane, and bring her up the Hill." | 10 |
| 3 | `panel.intro.dot` (kept): Dot's photograph, red hair and gray tweed, in Augie's taped hand | Dot Pruitt, nineteen. Eleven days gone, with something of his. | 10 |
| 4 | `panel.intro.stairs` (kept): Augie going down his stairs to the street | The Flats talk to me. I used to be the police. | 11 |
| | | **Panels** | **42** |

Words set in code on panel 2: the stamp CIVIC IMPROVEMENT LEAGUE · CROWN HILL, and in pencil, Pruitt, D.

Then the act card, ACT ONE · ON ACCOUNT, and the cold open. Its case card carries Act 1's call, on Ida's channel (23 words):

> Ida Pruitt on my landing, smelling of lye: "They say you're looking for my Dot. Who for, Mr. Sloane? Bring her home first."

The new-run screen's epigraph (`client/src/run/NewRun.tsx`) keeps its first sentence word for word:

> The Flats smell like wet coal and other people's laundry. Crown Hill smells of nothing at all.

---

## 3. The thread

The object is the photograph. Its holder is named at every row, with no gap. The client's notes and lines are listed too, because the client is the hook's person.

| # | Where | On screen | The line | The photograph is with |
|---|---|---|---|---|
| 1 | The black beat, every run | black | Augie, to Strand: "Start with who hired me." | |
| 2 | Intro panel 2 | Ashworth's glove lays it face down: stamp and pencil | Alderman Ashworth: "Find her, Mr. Sloane, and bring her up the Hill." | Ashworth, then Augie |
| 3 | Intro panel 3 | it, face up, in Augie's taped hand | Dot Pruitt, nineteen. Eleven days gone, with something of his. | Augie |
| 4 | Act 1's call (the cold open's case card) | Ida on the door glass | Ida Pruitt on my landing, smelling of lye: "They say you're looking for my Dot. Who for, Mr. Sloane? Bring her home first." | Augie |
| 5 | Act 1's office, between every case | face down on the blotter | Caption: "Cable Street, over the shoe repair. Her photograph on the blotter." Tooltip, *Her photograph*: "Pruitt, D., in his pencil. 'Bring her up the Hill, Mr. Sloane.'" | the blotter |
| 6 | Act 1's midpoint, the Jungle, every run | Tuesday | "Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill." (v2, kept) | Augie |
| 7 | Act 1, day 11's office passage (new) | the letter slot | A note under the door, in pencil: "Tomorrow, Mr. Sloane. Before Mr. Fenn moves her. C.A." | the blotter |
| 8 | Act 1's boss opens (all three forms) | the Ragman | "Come for the girl, Mr. Sloane? You cost me a captain once. I been carrying it." | Augie |
| 9 | Act 1's boss: her cage step fills (all three forms) | Dot steps out behind Augie | Dot: "Who gave you my picture, mister?" | Augie |
| 10 | Act 1's boss, the close | | Fenn died laughing in his rags. "Hill stakes me," he said. "Her paper went back up." Dot came out on her own feet. I took the book off his wrist. | Augie |
| 11 | Act 1's closing cutscene, panel 2 | its back laid on the book's page: one pencil | Past the names, my client's hand. It hurt to look at. | Augie |
| 12 | Act 1's closing cutscene, panel 4 | the homburg before the mirror | Up on the Hill, he felt it burn. | Augie |
| 13 | Act 2's opening cutscene, panel 1 | the stoop; Augie holds it face down | I brought Dot home to Tar Street. Not up the Hill. | Augie |
| 14 | Act 2's office, between every case | face down on the blotter | Caption: "Rain on Cable Street. Her photograph face down on the blotter." Tooltip, *Her photograph*: "Pruitt, D., in his pencil. The same hand as the book." | the blotter |
| 15 | Act 2, day 3's office passage (new) | the letter slot | A note under the door, damp from the stairs: "I await your report, Mr. Sloane. C.A." | the blotter |
| 16 | Act 2's boss: *The paymaster's book* fills | Hale | Mr. Ashworth is a generous man. He hired us both. | the blotter |
| 17 | Act 3's opening cutscene, panel 2 | Dot's carbon | Dot: "My paper. And he hired you to fetch me. That's a case." | Augie |
| 18 | Act 3's opening cutscene, panel 3 | the clerk's counter: it face down beside the carbon | Clerk: "Pruitt against the Ashworth Trust. Exhibit one, a photograph." | the court |
| 19 | Act 3's office | the blotter bare where it lay; the kit's pieces on it | (v2's Act 3 office, with "where her photograph lay") | the court |
| 20 | Act 3's cold open, the Ball | Ashworth, served | "Serve me, by all means. I've waited eighty years for the paperwork." (v2, kept) | the court |
| 21 | Act 3's boss, behind the glass | Ashworth | "You never brought her up, Mr. Sloane. Come in. You'll do." | the court |
| 22 | Act 3's boss, *Back through the glass* | Augie | "You hired me to find her. I found her. She's home." | the court |
| 23 | The ending, panel 3 | the clerk passes it back across the rail | Judgment for the Pruitts. Every note in his books, void. | Dot |
| 24 | The ending, panel 4 | Dot puts it in Ida's hands | Ida: "I never had one of you grown." | Ida |
| 25 | Room 9, *From the Top* (first death) | Strand | "You say you died in an alley on Tar Street, Mr. Sloane. You're drinking my coffee. Again. Start with who hired you." | |
| 26 | Room 9, *Face Down* (a death in Act 2) | Strand, the photograph on his table | Strand turns Dot's photograph over, reads the back, and lays it face down. | |
| 27 | The Over screen, a lost run | | AGAIN, FROM THE TOP | |

**It never recurs by coincidence.** The photograph is handed over once (row 2) and handed on twice, by the court (23) and by Dot (24). Nobody finds, matches or buys it. The client's notes come through the letter slot, as a client's notes do, signed as the Hill Account signs him (C. Ashworth). "Up the Hill" is Harrow's name for a place, said by people who live under it.

---

## 4. The title

| Title | What it names | What a search found | Verdict |
|---|---|---|---|
| **Crown Hill** | the place: Ashworth's house, the address on the photograph's back, where the unlucky go | No film, novel, TV show or game of that title. Wikipedia's "Crown Hill" lists only places: a Seattle neighbourhood, a Colorado park, places in Ontario, Auckland, West Virginia and South Dakota, and Crown Hill Cemetery. Searches of Steam and itch.io found none. The nearest title is *Crown Heights* (2017 film, Sundance Audience Award): other words, another place. | **Pick** |
| **Up the Hill** | the arrangement: where the Ragman's unlucky children go | A 2016 short film, *Up the Hill* (IMDb); the novel *Up the Hill and Over* (Isabel Ecclestone Mackay); the 2024 film *Went Up the Hill*; and the famous neighbour *Up the Junction*. None is famous, but the field is crowded, and the phrase carries "Jack and Jill". | No: generic, with a nursery note. |
| **Civic Improvement** | the institution: Ashworth's League | No work of that title. | No: it reads as irony. A title that winks over a straight story is the owner's complaint about the four dollars. |

**Why Crown Hill.**

- It is a place, like *Chinatown*. It needs no explaining on the title screen, and by day 4 every run has learned what going there means.
- Every run hears it on the spine: the client's line and the stamp in panel 2, "The rest go up the Hill" at Act 1's midpoint, "Some marked for the Hill" and "Up on the Hill" in Act 1's close, "Hill stakes me", the crates sent up the Hill in Act 2, and Act 3's road and house.
- It follows the hook: it is where the job was to deliver her, printed on the object the run carries.
- It is played straight: no number, no irony, two words. "Harrow, 1931" stays under it on the title screen.

Search sources: [Wikipedia, Crown Hill](https://en.wikipedia.org/wiki/Crown_Hill); [Crown Heights (film)](https://en.wikipedia.com/wiki/Crown_Heights_(film)); [Up the Hill (2016), IMDb](https://imdb.com/title/tt4658538); [Up the Hill and Over](https://litres.ru/book/isabel-ecclestone-mackay/up-the-hill-and-over-51273151); [Went Up the Hill](https://www.nzonscreen.com/title/went-up-the-hill-2024/credits); [Up the Junction](https://www.wikipedia.org/wiki/Up_The_Junction).

---

## 5. What changes

BRIEF 5.17 reads "cracking fixes" as sweeping: every place the four dollars live changes. 5.17 also rules that no identifier in code carries the title or the hook, so the new ids below are plain.

### 5.1 `story-v2/STORY.md`, section by section

| v2 | Changes | Stays word for word |
|---|---|---|
| Title | "Four Dollars: the story" becomes "Crown Hill: the story". | The opening paragraph and Sources. |
| Summary | Bullet 1 becomes: "**The hook is the job.** Alderman Corwin Ashworth hires Augie to find Dot Pruitt and bring her up the Hill, and leaves her photograph with her name on its back in his pencil. At Act 1's close the same hand marks her in the Ragman's book: the job was delivery. The photograph goes into court in Act 3 and to her mother at the end. The title is **Crown Hill**." | Bullets 2 to 6. |
| 1 | In "It makes Dot's 'case from way back...' literal", the clause "and the Ragman refuses Ida's four dollars in front of her at Act 1's boss" becomes "and at Act 1's close her name is in the Ragman's book in the hand of the man who hired Augie to fetch her". | Everything else. |
| 2 | Replaced whole by this file's sections 1 to 3. Its three tables (the money's path, what four dollars is, every money line) go. | Nothing. |
| 3 | The Pruitts: "Ida borrowed four dollars from the Ragman for coal" becomes "Ida borrowed from the Ragman for coal". Act 1, from "She runs." to the end, becomes: "She runs, and the gentleman whose hand is in the book comes down for her himself and loses her toward the Viaduct. Eleven days later Ashworth climbs Augie's stairs with her photograph and hires him to find her and bring her up the Hill, because the Flats talk to the one cop who said no to the Ragman. Augie works the Flats while the Ragman's men hunt Dot, and on day 9 they find her and the book. Augie kills the Ragman, gets Dot out of the cage, and takes the book off his wrist. Past the names is his client's hand, the pencil on the back of her photograph, and it hurts to look at. He burns the book, and up on the Hill his client feels it burn." Act 3: "The Ragman refused Ida's four dollars in front of her, and her carbon names the Trust: that is a case. She pays the four dollars into court in..." becomes "Her carbon names the Trust, and the Trust's chairman hired a detective to fetch her: that is a case. She files *Pruitt against the Ashworth Trust* with the carbon and the photograph, and Augie serves the papers..." How it ends: "and gives back the four dollars, and Dot gives them to her mother on her doorstep" becomes "and hands the photograph back across the rail, and Dot gives it to her mother on her doorstep". | Before the game; the Trust, League and Recorder list; the Ragman and Hale; Act 2; the rest of Act 3; How a run holds together; Children. |
| 4, Augie | Wants: "Dot home and Ida's debt off the books" becomes "Dot home, not up the Hill, and his word believed once". Voice: intro panel 4 becomes "The Flats talk to me. I used to be the police."; the last boss line becomes "You hired me to find her. I found her. She's home." (*Back through the glass*). Change: "He burns the first evidence he finds, and he ends carrying a court's papers into a rich man's house." becomes "He takes a rich man's job, burns the first evidence he finds, and ends serving his own client a court's papers." | Age, history, fears, the lighter line, and "The papers bring Ashworth out. The mirror still needs a man to walk into it." |
| 4, Dot | Voice: Act 3's panel 2 becomes "My paper. And he hired you to fetch me. That's a case."; "It's four dollars, Ma. You don't owe it." goes; new first line, "Who gave you my picture, mister?" (the loft, as her cage step fills). Where: Act 1 adds "the loft's cage step". Change: "and gives her mother the four dollars" becomes "and gives her mother the only picture of her grown". | Description, wants, fears, the other three lines, Look. |
| 4, Ida | "the knotted handkerchief" goes from her description. Wants becomes "Dot home, and not up the Hill." Voice: Act 1's call becomes "They say you're looking for my Dot. Who for, Mr. Sloane? Bring her home first."; "Keep it, Mr. Sloane. I won't have it in the house." and "It's Friday." go; new: "I never had one of you grown." (the ending). Change becomes "From asking Augie who he works for, to the plaintiffs' table, and her daughter's picture in her hands on the doorstep." | Age, trade, fears, "He gave me a paper. I signed it. Who reads?" |
| 4, Ashworth | Fears: "and a debt somebody refuses to owe" becomes "and his own hand shown beside them". Voice adds "Find her, Mr. Sloane, and bring her up the Hill." (intro panel 2); the last boss line becomes "You never brought her up, Mr. Sloane. Come in. You'll do." Where before Act 3, new first bullet: "Augie's office in intro panel 2, every run: he hires Augie and leaves her photograph"; the closing-cutscene bullet adds "the pencil on her photograph"; new bullet: "his notes under the door, Act 1 day 11 and Act 2 day 3"; the Hale bullet becomes "Mr. Ashworth is a generous man. He hired us both." Change becomes "In plain sight from the intro as a client; by Act 1's close his job is plain, and for an act he hides behind a bank and a charity. Served, he stops hiding and steps behind his mirror." | Description, wants, both Ball lines, the other bullets. |
| 4, the Ragman | The loft's line: "Come about a debt, Mr. Sloane?" becomes "Come for the girl, Mr. Sloane?" | "You cost me a captain once. I been carrying it.", "Principal ain't the debt, Mr. Sloane. Interest is.", "Hill stakes me. Her paper went back up.", Change. |
| 4, Hale | "Mr. Ashworth is a generous man. I take his money. Nobody takes me." becomes "Mr. Ashworth is a generous man. He hired us both." | Every other line. |
| 4, the others | None. | All, Strand's "From the top, Mr. Sloane. Slower this time." included. |
| 5, the table | Act 1's reason: "The intro (a girl went for four dollars)" becomes "The intro (a girl eleven days gone, a rich man paying to have her found)". Act 3's reason gains, first: "Act 1's close (he hired Augie to deliver her)". Act 1's villain tie gains, first: "the intro (he hires Augie)". Act 2's Hale quote becomes "He hired us both." | Every other cell. |
| 5.1 | The intro bullet becomes "A girl eleven days gone, and a rich man paying to have her found before the Ragman finds her. It is the first thing the run shows." Day 9: "Before day 9 the reason to want him down is Ida." becomes "Before day 9 the reason is the job." The boss bullet ends at "in his cage". Boss step 1: the Ragman's line as in section 4. Step 2 adds: "Dot, as the next beat opens: 'Who gave you my picture, mister?'" Step 3 becomes "*Read the debts* fills as built, and the Debtors walk out. The Ragman: 'Principal ain't the debt, Mr. Sloane. Interest is.'" The Ledger Cage's opening becomes "The Ragman kept Dot in a wire cage in his loft. My client wanted her by morning." The close becomes "Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Her paper went back up.' Dot came out on her own feet. I took the book off his wrist." (31 words). | What he runs; Big Sal; the Debtors; day 9's flag and passage; the cold opens; the Jungle's closes and add; no late case; Sorkin's Vault and the Roofs openings; the occult's share. |
| 5.2 | The line when *The paymaster's book* fills: as section 4. | Everything else. |
| 5.3 | Behind the glass, Ashworth: as section 4. *Back through the glass*, Augie: as section 4. | Everything else. |
| 6.1 | Wine Cellar: in its cracked line (built), "a letter out of the Alderman's study" becomes "a letter out of my client's study". Her Employer's Letter: "Ashworth's hand" becomes "My client's hand" in the Anchor's cracked and passed and the Study's passed; "in Ashworth's own hand" becomes "in my client's own hand" in the Study's cracked; the Study's opening "The Alderman dined" becomes "My client dined"; its swap on *letter_burned*, "The paper was Ashworth's" becomes "The paper was my client's". Sorkin: "for the Ragman's four dollars" becomes "to pay the Ragman's interest". The loft's row: "The four dollars refused." becomes "Dot asking who gave Augie her picture." | Every other row; "a gentleman" stays in Night Court, Smoke Over Tar Street, the Gray Homburg and Twelve Dollars, because the doubt is the point. |
| 6.2 | Sluice Gate Nine: "He takes Ashworth's money." becomes "Ashworth hired him, as he hired Augie." | Everything else. |
| 6.3 | None. | All. |
| 6.4 | "the refused four dollars" becomes "her photograph". | The rest. |
| 7 | Format and order: none. 7.1: this file's section 2. 7.2: closing panel 2 is repainted and its line becomes "Past the names, my client's hand. It hurt to look at." (11); panel 4's becomes "Up on the Hill, he felt it burn." (8); total 40. Opening panel 1 is repainted and its line becomes "I brought Dot home to Tar Street. Not up the Hill." (11); total with the act card 37. 7.3: opening panel 2's line becomes "My paper. And he hired you to fetch me. That's a case." (12); panel 3 is repainted and its line becomes Clerk: "Pruitt against the Ashworth Trust. Exhibit one, a photograph." (9); total with the act card 47. The Act 3 office: "where the four dollars lay" becomes "where her photograph lay". 7.4: panel 3 is repainted (line kept); panel 4 is repainted and its line becomes Ida: "I never had one of you grown." (7); total 38. Room 9: *Friday* becomes *Face Down*: "Strand turns Dot's photograph over, reads the back, and lays it face down." (a death in Act 2; Strand's Act 2 warning then adds "...And stay out of Number Nine."). *From the Top* ends "Again. Start with who hired you." 7.5: the counts in section 6 here. | 7.2 closing panels 1 and 3; 7.2 opening panels 2 and 3 and the Act 2 call; 7.3 closing whole, opening panels 1 and 4, the Act 3 call; 7.4 panels 1, 2, 3's line, 5. |
| 8 | 8.2: "on the office blotter where the four dollars lay" becomes "where her photograph lay". | All else. |
| 9 | None. | All. |
| 10 | 10.2's passage table adds two rows: "1, day 11 · the letter slot · A note under the door, in pencil: 'Tomorrow, Mr. Sloane. Before Mr. Fenn moves her. C.A.'" and "2, day 3 · the letter slot · A note under the door, damp from the stairs: 'I await your report, Mr. Sloane. C.A.'" | 10.1, 10.3, the calendar. |
| 11 | "The game: Four Dollars" becomes "Crown Hill". New row: "The photograph: Dot's, from the League's files; on its back CIVIC IMPROVEMENT LEAGUE · CROWN HILL, and 'Pruitt, D.' in Ashworth's pencil". The relic row adds its id: The Float, `float`. | Every other name. |
| 12 | Pictures: section 6 here (2 new, 6 repainted, 3 retired). | The rest. |
| 13 | Bullet 1 becomes "**The four dollars are gone** (BRIEF 5.17). The hook is the job: the villain hires Augie to fetch Dot." New bullet: "**Ashworth is seen from the intro.** He hides in plain sight as a client until Act 1's close, then behind a bank and a charity. Serving him papers still makes him stop hiding what he is." | The other bullets. |
| 14 | critique-owner 2: "Superseded: no fee and no sum (story-v3)." critique-runs 7: "Intro panels 2 to 4 and the Ragman's opening." critique-runs 8: panel 3 now reads "with something of his", and "why now" is Ashworth giving up on Fenn's men. critique-runs 12: "Moot." critique-cost 11: The Float keeps its name and takes the id `float`. | Every other answer. |

### 5.2 `story-v2/BUILD.md` and `story-v2/art-list.md`

- **BUILD.md.** The title. C1's table: the Wine Cellar's cracked, the Anchor's cracked and passed, the Study's opening, cracked, passed and swap, A1-8B's what and lead text, the Ledger Cage's opening, the loft's opening line and cracked, as in 5.1; new rows for Dot's cage line and Act 1's day 11 passage. Act 2: the office caption (its line 468) and the gate's Hale line; a new row for day 3's passage. The cutscene unit's table (its lines 627 to 648): the black beat, intro panels 2 to 4, the call, Act 1's closing, Act 2's opening, Act 3's opening, the ending, Room 9, the office prop (`Office.tsx`: *Her photograph* with the two tooltips in section 3, rows 5 and 14; no prop in Act 3), the relic (name The Float, id `float`, picture `relic.float`). Its frames (line 756): *Face Down* for *Friday*. Tuning question 2 (The Float and the heal) stands.
- **art-list.md.** The title. New briefs for `panel.intro.desk`, `office.prop.blotter` and `relic.float`. Rewritten briefs for `panel.a1.pages`, `panel.a2.home`, `panel.a3.clerk`, `panel.end.court` and `panel.doorstep_home` (section 6).

### 5.3 The game as built (`yard-join/yard/packages`)

| File | Now | Becomes |
|---|---|---|
| `content-noir/src/story/channels.ts:26` | `black = "Start with the four dollars."` | "Start with who hired me." |
| `content-noir/src/story/channels.ts:30-32` | the intro's panels 2 to 4 | section 2's lines; panel 2's key `panel/intro/desk` |
| `content-noir/src/story/act1.ts:228` | A1-8B's what, "to make my four dollars" | v2's line with "to pay the Ragman's interest" |
| `content-noir/src/story/act1.ts:269` | "Four dollars on the blotter." | "Her photograph on the blotter." |
| `content-noir/src/act1/leads.ts:153` | "to make up your four dollars" | "to pay the Ragman's interest" |
| `content-noir/src/act3/spine.ts:240` | the doorstep, Dot: "It's four dollars, Ma..." | Ida: "I never had one of you grown." (every won run) |
| `content-noir/src/relics/boss.ts:55` | id `four_dollars`, name Four Dollars | id `float`, name The Float, same effect |
| `content-noir/src/city/types.ts:21`, `city/harrow.ts:210`; `client/src/run/hub/city.ts:71` | office thing `four_dollars` | `blotter_item` |
| `content-noir/src/wiki/index.ts:10` | title "Four Dollars" | "Crown Hill" |
| `content-noir/src/wiki/index.ts:18` | Ida: "Your client. She pays you four dollars..." | "Dot's mother, a laundress on Tar Street." A new entry, Ashworth: "Alderman for Crown Hill. He hires you to find Dot Pruitt." |
| `content-noir/src/wiki/differ.ts:9` | "Four Dollars is a roguelike deckbuilder..." | "Crown Hill is..." |
| `client/src/run/hub/Office.tsx:323-325` | `FourDollars`, "Ida Pruitt's four dollars." | the photograph, tooltips by act (section 3) |
| `client/src/run/Room9.tsx:31` | *Another Dollar* | *Face Down* (section 3, row 26) |
| `client/src/run/Room9.tsx:33` | "...Again, from the four dollars." | "...Again. Start with who hired you." |
| `client/src/run/Over.tsx:236` | AGAIN, FROM THE FOUR DOLLARS | AGAIN, FROM THE TOP |
| `client/src/run/NewRun.tsx:27` | the epigraph's second sentence | "Crown Hill smells of nothing at all." |
| `client/src/shared/theme/skin-a.ts:22` | `name: "Four Dollars"` | "Crown Hill" (the page titles follow) |
| `client/src/shared/assets/draw/hub.ts:130-181,248`; `catalog.gen.ts:491,558` | stand-ins and catalog rows for the bills and `panel/intro/four_dollars` | the photograph, `panel/intro/desk`, `relic/float` (regenerate the catalog) |
| `client/e2e/screens.spec.ts:26`; `e2e/acceptance.spec.ts:580,592`; `gfx/input/variants.spec.ts:39,57` | expect the old strings | expect the new |
| `tools/play-server/serve.ts:99,120` and its test | "Four Dollars" | "Crown Hill" |
| `core/src/manifest.ts:12`, `games/four-dollars/`, `tools/art/check/references/four-dollars.json`, the harness's `game:four-dollars` rows | the game id `four-dollars` | a plain id, `noir` (5.17: no identifier carries the title) |
| comments: `Prologue.tsx:2`, `Title.tsx:7`, `Over.tsx:7`, `Reward.tsx:36`, `wiki/src/model.ts:288`, `wiki/src/glossary.ts:95` | name the four dollars | say the new line or the game |

`content-anchor` is the frozen anchor game (tag `yard-anchor`) and stays as it is. In the docs, `noir/bible/02-story.md` (pitch, epigraph, Augie's want, Act 1's premise, the ending, Ida, Room 9 scenes 1 and 3), `noir/bible/04-cards-and-relics.md:268` (the relic) and `noir/ui/SPEC.md:61,848,1515,1518` (the title and the Over button) change. Drafts, judges' notes and research are records and stay.

### 5.4 What stays word for word

The villain, the cast and every name but the game's; the act titles; intro panel 1; "I used to be the police."; Tuesday's Jungle lines; the Ragman's three lines after his first four words; "It hurt to look at."; the lighter line; Act 2's cutscenes after panel 1 and the Act 2 call; every Act 2 case line but Hale's one; Act 3's closing cutscene, its opening panels 1 and 4, both Ball lines, Discovery, every Act 3 case; the ending's panels 1 to 3; Strand's read-back, "From the top, Mr. Sloane. Slower this time."; the ritual, the water, the office, the optional pays, and every number.

---

## 6. The pictures

I looked at all four intro panels, every v2 story panel, the office base and props, the relic, Room 9 and the ending panels in `final/B`.

**Still serve, unchanged (25).** `panel.intro.city`; `panel.intro.dot`, which is already the photograph (Dot, red hair and gray tweed, looking off, in Augie's taped hand); `panel.intro.stairs`; `panel.a1.book`, `panel.a1.lighter`, `panel.a1.hill` (the homburg before the gilt mirror reads now as the client, from behind); `panel.a2.office`, `panel.a2.pithead`, `panel.a2.under`, `panel.a2.dawn`, `panel.a2.dawn_walt`; `panel.ledger`; `panel.a3.office`, `panel.a3.carbon`, `panel.a3.road`; `panel.end.windows`; `panel.mirror_open`; `panel.ball`; `panel.last_image`, `panel.last_image_alone`; `panel.room9`; `office.base`; `office.glass.ida` (her call); `char.ashworth`; `bust.ida`.

**Repaint (6).** Each keeps its framing, cast and palette and changes one thing.

| Picture | Now | Becomes |
|---|---|---|
| `panel.a1.pages` | Augie's taped hand holds the book open, pencilled names, pale curling marks | the same, with the photograph laid face down across the lower right page; a blank strip on its back and one on the page beside it, where the client sets "Pruitt, D." in one pencil hand |
| `panel.a2.home` | Augie on the step with the knotted handkerchief in his palm | Augie on the step holding the photograph face down; Dot and Ida as painted |
| `panel.a3.clerk` | a knotted handkerchief of bills on the clerk's counter | the photograph face down beside the folded carbon; Augie's taped hand and Dot's, her gray tweed cuff |
| `panel.end.court` | the clerk passes the knotted handkerchief across the rail | the clerk passes the photograph to Dot |
| `panel.doorstep_home` | Dot presses the knotted handkerchief into Ida's hands | Dot puts the photograph in Ida's hands, Ida looking down at it; Augie holds his hat |
| `relic.four_dollars`, filed as `relic.float` | a knotted blue handkerchief of bills, Ida's money in all but name | a fold of worn bills in a paper bank band, no handkerchief |

**New (2).**

- `panel.intro.desk`: framed as `panel.intro.four_dollars` was. Augie's green desk, close, under the brass lamp with its green shade. A man's hand in a gray kid glove, a gray coat cuff, laying a cream photograph face down. On its back a blank rectangle for the stamp and a blank strip for the pencil, set in code. The crown and brim of a gray homburg at the desk's corner. No face.
- `office.prop.blotter`: the photograph face down, cut out at `office.prop.dollars`'s size and angle, the stamp shown as a shape. Room 9's *Face Down* draws it on Strand's table: one object, one picture.

**Retired (3).** `panel.intro.four_dollars`, `office.prop.dollars`, and `relic.four_dollars` under that name. (`panel.doorstep_shut` is already retired by v2.)

---

## 7. The risks

| Risk | Where | The guard |
|---|---|---|
| **Coincidence: why would the villain hire a detective?** | intro | Panel 3 says he lost something ("with something of his"). Panel 4 says why Augie ("The Flats talk to me. I used to be the police."). The Ragman's opening says why the Flats trust him ("You cost me a captain once."). Day 11's note ("Before Mr. Fenn moves her.") shows Ashworth working around his own man. Night Court, when it is the cold open, shows he already tried himself. |
| **Too plain too early: the rich client is obviously evil.** | intro to day 4 | The twist is not who but what. Day 1 gives only Ida's question. Day 4 gives the phrase back as a fate. The close makes it certain. It is suspense, not surprise. On later runs the player knows, and "Start with who hired me" turns it into dread, which suits a story told to a cop. |
| **It reads as parody: the hero works for the villain.** | throughout | Nobody remarks on the irony. Ashworth never winks; his lines are a client's ("Find her, Mr. Sloane, and bring her up the Hill." "I await your report."). "My client" is Augie's flat narration, never a joke. "From the top" keeps meaning what Strand already meant, and the Hill reading is left unsaid. |
| **Weak: a photograph is a small prop.** | every seam | It does work at each seam: proof of the hand (Act 1), what Augie refuses to deliver (Act 2), evidence (Act 3), a mother's only picture (the end). The stake is a life, not a sum. |
| **Augie looks like a dupe.** | Act 1 | He takes a job to find a girl the Ragman is hunting; the job and his conscience agree until the close. He never delivers. The moment he knows, he chooses: "I brought Dot home to Tar Street. Not up the Hill." |
| **Coincidence: Tuesday uses the client's phrase.** | the Jungle | "Up the Hill" is how the whole Flats names Crown Hill (the Jungle, the School on Cable Street, the Anchor's letter, the Ragman). The client uses it as an address. Nothing in the lines points at the echo. |
| **The client's notes read as taunts.** | Act 1 day 11, Act 2 day 3 | Business register, no threats, signed as the Hill Account signs him. |
| **The court and a photograph is thin law.** | Act 3 opening | The clerk only names the exhibit. The suit rests, as in v2, on her carbon, endorsed to the Trust. The photograph ties the Trust's chairman to the Ragman's book by hand, and Augie testifies to the hiring. |
| **Ghosts of the four dollars.** | the relic, the bills prop, the knotted handkerchief panels | Every picture that shows the knotted handkerchief or Ida's bills is repainted or retired (section 6). Nothing in the game names a sum. The debt itself stays, with no amount. |
| **Children.** | the photograph, the doorstep | The photograph is of Dot at nineteen. "I never had one of you grown." implies the child Ida lost and shows none. |
| **The title.** | the title screen | *Crown Heights* (2017) is near in sound. "Harrow, 1931" under the title, and the noir title art, set it apart. Crown Hill in Seattle and Indianapolis is a place name, not a work. |
