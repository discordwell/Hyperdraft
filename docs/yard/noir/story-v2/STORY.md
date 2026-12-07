# Four Dollars: the story

The story the game is built from. It covers the villain behind the three acts, the cast, every act and case, the cutscenes between acts, the ritual, Act 2's water and the names. It answers BRIEF 5.14 and its additions, read with 5.4 (few words), 5.7 (the office and the city) and 5.10 (build bold). Player-facing lines are in the game's voice and inside its limits: a case opening 30 words, a closing passage 45 with its adds, a lead's what 25, a hook 12, a cutscene panel 12 and a cutscene 48 with its act card. Section 14 answers the three critiques finding by finding. The plan to build it is `BUILD.md`, and the pictures are `art-list.md`.

Sources: BRIEF 1.4 and 5.x; `story-v2/audit.md`, the three outlines and the three critiques beside this file; `yard-hub` (`yard/packages/content-noir/src`, `docs/yard/noir/bible`); the art in `art-runs/yard-noir/final/B`. Paths below are in `yard-hub` unless they say otherwise, and `content/` is `yard/packages/content-noir/src/`.

## Summary

- **The four dollars stay, as a debt.** In 1921 Ida Pruitt borrowed four dollars from the Ragman, and her daughter Dot, nine, went to him on account. Ida brings the four dollars to Augie to pay it. The Ragman refuses them in front of Dot, and that refusal is Dot's case: she pays the same four bills into court, and the court gives them back when it voids the note. The title stays **Four Dollars**.
- **The villain is Alderman Corwin Ashworth**, chairman of the Ashworth Trust and of the Civic Improvement League. He signed Harrow's charter in 1849 and lives on the years of the people he sends behind his mirror. His Trust stakes the Ragman, and his League pays for every Hale campaign. Every run hears both on its spine.
- **Dot is the missing girl in Act 1 and the ally after it.** Augie finds her in the Ragman's cage. In Act 2 she asks for his help. In Act 3 she sues the Trust on her own paper, which every run has seen folded in her tin of lockpicks.
- **Act 1, On Account:** the Ragman and debt. **Act 2, Black Water:** Mayor Hale's colliery, a union mostly in the right, a deep shift that comes up wrong, and a flood that spares only the mayor and his divers. **Act 3, The Long Night:** the papers served, Ashworth gone behind his mirror, and a ritual made of what the run found.
- **Between acts:** the rewards, a closing cutscene, a full or near-full heal, the act card, an opening cutscene, and then the office. No fight follows a boss.
- **The ritual:** five kinds of piece. The book comes every run. Bell, candle, chant and chalk come from elites, about half the pool and street cases, and Act 1's chalk, and the boss tops a thin kit up. Every run ends with three or four. Each piece is a step at the mirror, and the bell, candle and chant each take one weapon from Ashworth behind it.

---

## 1. The base, and what it takes from the others

**The base is outline-villain.**

- **It reads the owner's puppet master most directly.** One man, Ashworth, is also what waits behind the mirror. The build's Landlord folds into him, so there is one villain, not a man and a thing.
- **It keeps Act 1 as the owner played it.** Dot stays the missing girl, and every trace the Act 1 cases give her now means something. Act 1's encounters, enemies and numbers stay as `yard-core2` tunes them. Act 1 changes in four places beyond its words, and `yard-core2` measures them: three optional steps pay at once (section 10.3), and the flag *sal_page* is new.
- **It handles children the way the owner asked.** Dot went on account ten years ago, so the person in danger on screen is nineteen. Children are present by implication only.
- **It makes Dot's "case from way back at the beginning of the game" literal.** Her carbon is folded in the tin in her bedroll at Act 1's midpoint, and the Ragman refuses Ida's four dollars in front of her at Act 1's boss. Every run sees both.

**Where the base is weak, and what replaces it.**

- **Act 2's shape.** From outline-run: Section Four as the cold open, with no enemies, right after a boss; a new midpoint down the shaft; and the Union Hall late in the act. From critique-cost: the Union Hall is a fixed day-11 case, so it always comes last before the boss and never collides with the midpoint.
- **Act 2's mine.** From outline-run and outline-people: a coal colliery under the lake, and one source for everything strange, the black glass and its water.
- **Cutscene length.** From outline-run: a closing and an opening cutscene at each seam, three or four panels each.
- **The ritual.** From outline-run: one step per piece with a fixed total ask, each piece answering one of Ashworth's weapons, Act 1's chalk carried in, and the margin list. From outline-people: five kinds, and the boss card naming each piece by where it came from. From critique-runs and critique-cost: the book outside the cap, an elite's piece always taken, finds on about half the cases with no alternation, and the top-up at the boss.

**Also from outline-run:** Act 1's title, On Account; Augie's 1928 testimony against the Ragman's captain; the Hill Account's money going to the Hale-for-Mayor Committee; rising water that hurts enemies too; the table of money lines.

**Also from outline-people:** Dot's exhibits as a rule at the Ball; Nell and Walt Pacek; Graves the butler, from Act 1's study to Act 3's mirrors; the miners borrowing on the Ragman's paper; Doc's salt water in a lake town's lungs; the word Amphibious on Hale's chip.

**Left out of all three outlines and the first draft:**

- a missing boy, which puts a child in danger on screen for one to three acts and rewrites thirty Act 1 passages;
- a second form of the last boss (the Spur);
- a sixth or seventh kind of piece;
- the Silver Kitchen's new elite and its new enemy painting;
- an Act 3 late case (Ashworth's Gate), and with it the new Hard elite Night Court, Again and Every Death's move to Regular (critique-cost 3);
- the Company Store as a new case (critique-cost 8);
- Dunne as an enemy at the gate (critique-cost 4);
- office composites: the two office panels are painted (critique-cost 6 and 7).

---

## 2. The hook: four dollars

**The choice.** Keep the four dollars, played straight, and change what they are. They are no longer Augie's fee. They are Ida Pruitt's debt to the Ragman, the price a girl went for. At the loft they become a tender the Ragman refuses. In Act 3 they are paid into court as the ground of Dot's suit, and at the end the court gives them back. As a fee, four dollars against a mayor and a thing in a mirror reads as a joke the story never tells. As a debt, the smallness is the horror: in Harrow a girl goes for four dollars. As a refused tender, the same four bills are evidence. They are one object, the bills from Ida's knotted handkerchief, from the first panel to the last, and the sum never turns up by coincidence.

A new hook was weighed and set aside. It would lose the title, the painted intro panel, the epigraph ("Start with the four dollars."), the office prop and Room 9's refrain, all of which keep working under the new reading. The owner's complaint was that a four-dollar fee is inconsistent with a story played straight, and the debt answers that without a wink.

**What four dollars is in Harrow, 1931.**

- A week of Ida's washing. A few weeks' coal for one room. Half a month's rent on Tar Street.
- On the Ragman's paper, a dime on the dollar a week: forty cents every Friday, forever. The principal never comes due, because the interest is the debt.
- A tender: money offered in full payment of a debt. Refused before a witness, it stops the interest from that night, and a court will hold it for the debtor while it decides. Dot learned that from night court's gallery, where dips work the crowd.

**Why Augie takes the case.** Nobody else in the Flats will carry money up the Ragman's stairs. In 1928 Augie testified that his captain took the Ragman's envelopes. The captain walked, with the Trust's lawyers beside him, and Augie was finished at the Fourth. Ida comes to the one cop who ever said no to the Ragman. Augie is never paid. The screen says this twice: intro panel 4 ("Nobody carries money up his stairs. I used to be the police.") and the Ragman's opening line at the loft ("You cost me a captain once. I been carrying it.").

**The path of the money.**

| When | Where the four dollars are |
|---|---|
| The intro | Ida unties them on Augie's desk. |
| Act 1's call | "It's four dollars. It's what there is. Pay him, Mr. Sloane. He won't take it from me." |
| Act 1's boss | When *Read the debts* fills, Augie holds them out. The Ragman knocks them to the boards: "Principal ain't the debt, Mr. Sloane. Interest is." Dot is in the cage, watching. After the fight Augie picks them up. |
| Between Acts 1 and 2 | Dot goes home. Ida won't take the money back into the house. |
| Act 2 | On the blotter. Its tooltip is Ida's: "Keep it, Mr. Sloane. I won't have it in the house." |
| Between Acts 2 and 3 | Dot: "He wouldn't take your four dollars. That's a case." The county clerk: "Four dollars, paid into court." |
| Act 3 | The blotter is bare where they lay. The court holds them. |
| The ending | The court voids every note in the Trust's books and hands the four dollars back across the rail. Dot gives them to her mother on the doorstep: "It's four dollars, Ma. You don't owe it." |

**The tone.** Straight. The dry beat lives in how people talk about money, never in the stakes or in the sum turning up by chance: the Ragman's "Principal ain't the debt. Interest is.", Ida's "Who reads?", and Room 9's Friday. "It's what there is" is said once, by Ida, so the doorstep line answers it.

**The title stays Four Dollars.** It names the one object the run carries from the first panel to the last: a debt, a refused tender, a payment into court, and a gift.

**Every line that mentions the money.**

| Where | Now | Becomes |
|---|---|---|
| The black beat; the epigraph (`client/src/run/NewRun.tsx`) | Start with the four dollars. | Kept. |
| Intro panel 2 (`content/story/channels.ts`) | Ida Pruitt paid me four dollars. It was what there was. | Four dollars. What Ida Pruitt had owed the Ragman since '21. |
| Intro panel 3 | Her girl, Dot. Nineteen, red hair, eleven days gone. | He took Dot for it, at nine. Eleven days ago she ran. |
| Intro panel 4 | The police wrote her off. I used to be the police. | Nobody carries money up his stairs. I used to be the police. |
| Act 1's call (new; `ActStory.call`, Ida's channel; shown on the cold open's case card) | | Ida Pruitt on my landing, smelling of lye: "It's four dollars. It's what there is. Pay him, Mr. Sloane. He won't take it from me." |
| Act 1 office caption | Cable Street, over the shoe repair. Four dollars on the blotter. | Kept. |
| The office prop's tooltip (`client/src/run/hub/Office.tsx`) | Ida Pruitt's four dollars. | Act 1: "Ida Pruitt's four dollars. For the Ragman." Act 2: "Ida's four dollars. 'Keep it, Mr. Sloane. I won't have it in the house.'" Act 3: no prop; the blotter holds the ritual's pieces. |
| Act 2 office caption | Rain on Cable Street. Coyle's car across the way, motor running. | Rain on Cable Street. Four dollars on the blotter, still. |
| A1-8B lead text (`content/act1/leads.ts`) | ...to make up your four dollars. | ...to make up the four dollars she owed the Ragman. |
| A1-8B what (`content/story/act1.ts`) | Ida had pawned her wedding band at Sorkin's to make my four dollars. Sorkin keeps a copy of every ticket he writes. | Ida pawned her wedding band at Sorkin's for the Ragman's four dollars. "He gave me a paper," she said. "I signed it. Who reads?" |
| Big Sal's close | ...Ida Pruitt's was in it, nine dollars behind... | ...Ida Pruitt's page said one girl, on account, 1921... |
| The Ragman's Loft, *Read the debts* | | The Ragman: "Principal ain't the debt, Mr. Sloane. Interest is." |
| The Ragman's close | | ...and Ida's four dollars off the floor. |
| The cutscenes | | Act 2's opening panel 1; Act 3's opening panels 2 and 3; the ending's panel 4 (section 7). |
| The ending's doorstep (`content/act3/spine.ts`) | Dot: "It's four dollars, Ma. It's what there is." (only with *dot_willing*) | Dot: "It's four dollars, Ma. You don't owe it." (every won run) |
| Room 9, *Another Dollar* (`client/src/run/Room9.tsx`) | Ida leaves another dollar at the desk, since it's taking longer than four. | The scene becomes *Friday*: "Ida puts forty cents on the desk. 'It's Friday,' she says." |
| Room 9 *From the Top*; the Over screen's AGAIN, FROM THE FOUR DOLLARS; the title | | Kept. |
| Boss relic `four_dollars` (`content/relics/boss.ts`) | Four Dollars | **The Float**, with the same effect and picture: a case starts two ahead, and Augie never heals after one. Borrowed now, paid later. The four dollars are a story object the whole run, so no relic carries their name. |

---

## 3. The story on one page

**Before the game.** In 1849 Harrow was a fort on a cold lake, and Corwin Ashworth kept its books. Under the lake bed he found a seam of black glass, and in it a door. A person sent through the door sits in a lit window while their years run out into whoever sent them, and when the years are spent the window goes dark. Ashworth has lived eighty-two years on other people's years, and looks sixty. He calls it rent.

The rent is paid two ways. A mirror of silver takes the living whole and leaves their boots. The black water under the lake takes them by drowning and gives the body back, salt in its lungs and its hands clean. Either way the years go through the door.

He built the city to collect it.

- **The Ashworth Trust** holds the Flats' mortgages and stakes the Ragman the money the Ragman lends. Every note the Ragman writes is endorsed to the Trust.
- **The Civic Improvement League**, his charity, buys silver "for soup kitchens" and makes it into mirrors, and every silver mirror is a small door. Its lamplighters mark the streets where the rent will be taken. It pays for the mayor's campaigns.
- **The County Recorder** enters each October's paupers in Ashworth's hand.

He pays the rent with people nobody looks for: drifters chalked under the water tower, drowned men with clean hands, and the debtors' children the Ragman sends up the Hill. Two men run pieces of the city for him, and each believes the piece is his own.

- **Silas Fenn, the Ragman,** owns the Flats through debt, on the Trust's stake. When a family can't pay, a child pays on account. The lucky ones learn pockets. The ones a gentleman marks in the back of Fenn's book go up the Hill.
- **Mayor Ambrose Hale** owns City Hall and the Hale Colliery. In 1889 his Number Nine shaft broke into black water under the lake. Forty men drowned, and Hale came out of it younger. He has gone down into that water ever since, under three portraits with one face. The League pays for his campaigns and the Trust holds his bonds. His deep shift digs Ashworth's black glass, and his miners, paid in scrip, borrow on the Ragman's paper.

**The Pruitts are the chain in one family.** Tom Pruitt died in Number Nine in January 1921, and the company called it an act of God. That February Ida borrowed four dollars from the Ragman for coal. By the autumn she could not meet the interest, and Dot, nine, went to him on account. Dot was one of the lucky ones: she learned pockets. At fourteen she lifted the carbon of her own note, endorsed to the Ashworth Trust, and kept it under the picks in her cigarette tin.

**Act 1, On Account.** Dot, nineteen and the Ragman's best dip, picks the lock on the chain at his wrist and lifts his book. In its back pages, past the names, a gentleman's other hand marks some of them for the Hill, and hers is one. She runs. Eleven days later Ida brings Augie the four dollars she never could pay. Augie works the Flats while the Ragman's men hunt Dot, and on day 9 they find her and the book. In the loft Augie holds out Ida's four dollars, and the Ragman knocks them to the boards. Augie kills him, gets Dot out of the cage, takes the book off his wrist and Ida's money off the floor. The book's back pages hurt to look at. He burns it, and up on the Hill somebody feels it burn.

**Act 2, Black Water.** The book burned. The paper did not: the Trust holds every note, and half of Number Nine owes on them. Dot comes to Augie for help. Section Four caves in on four men, and the company calls it God, as it did Tom Pruitt. Down the shaft the deep shift digs black glass with its lamps out, comes up not right, and sends the glass up the Hill in crates stenciled C.I.L. Local 12 runs Matt Gorski against Hale for mayor, and the company hires Coyle's guns as special police. At the last rally the union holds its hall and walks out to sit down in Number Nine until the vote. That night Dunne opens Sluice Gate Nine on the sit-down and goes under at the wheel. Hale stands in the black water talking as if he were dry. It hurts every man in it but the mayor and his divers. Augie shuts the gate, and Hale goes under like a man going home.

**Act 3, The Long Night.** Gorski wins, and the Trust still holds the paper. Dot says there is a whole legal system. The Ragman refused Ida's four dollars in front of her, and her carbon names the Trust: that is a case. She pays the four dollars into court in *Pruitt against the Ashworth Trust*, and Augie serves the papers at the League's memorial ball for Hale. Ashworth reads them, smiles, takes his gray homburg, and steps back into a mirror. He has stopped hiding. His lamps come down into the Flats, and things with a lit window for a face walk out of the glass. The court orders the Trust's books produced anyway. They are the rent roll, Dot is in it, unpaid, and the first page says how his door opens. Augie gathers what he can across the city. On the Long Night he goes down Ashworth's cellar stairs, past the wine, to the door that doesn't open, does what this run found, and the mirror opens.

**How it ends.** Behind the glass Ashworth is a house of lit windows with somebody sitting in each. Augie puts him down and opens every window, and the ones who can walk out. The windows of the long-ago stay dark. Nobody finds Ashworth, only his coat and a lot of dust. The court voids every note in his books and gives back the four dollars, and Dot gives them to her mother on her doorstep.

**How a run holds together.** Each boss runs one piece of the city for the man above him, and the money runs down from the Hill: the Trust stakes the Ragman, the League elects the mayor, the mayor digs for the Trust. The spine says each of those links on every run (section 5's table names the line). Every other case shows one link of the chain, said in full, so any handful of cases reads as one story and adds to it.

**Children.** No child appears on screen. Children are present by implication: "on account", names marked in a book, small coats on pegs, "lucky ones learn pockets, the rest go up the Hill". Everyone on screen is an adult, as the bible rules (`02-story.md` §0). The ones who walk out of the windows at the end are the recent, and all of them are grown.

---

## 4. The cast

Each person below has one picture, and no picture stands for anyone else (`art-list.md`). Every line listed under a person plays on a screen, at the place named.

### Augie Sloane

Forty-one. A detective sergeant at the Fourth until 1928. He has one room over a Cable Street shoe repair, and a flask.

- **Wants** one honest act that counts in Harrow: Dot home and Ida's debt off the books.
- **Fears** that nothing he does sticks, and that fists and a lighter are all he has.
- **Voice.** Short declaratives, similes from work, weather and money.
  - "Nobody carries money up his stairs. I used to be the police." (intro panel 4)
  - "I had a lighter. It burned slower than paper should." (Act 1's closing cutscene)
  - "Rent's paid, Landlord. Nobody else goes in." (the last boss, as *Back through the glass* opens)
- **Change.** He burns the first evidence he finds, and he ends carrying a court's papers into a rich man's house. The papers bring Ashworth out. The mirror still needs a man to walk into it.

### Dot Pruitt

Nineteen. Self-hacked red hair, a boy's gray tweed coat, and a cigarette tin of lockpicks with her carbon folded under them. Given to the Ragman at nine and his best dip by fifteen. She learned the courts from night court's gallery. From Act 2 she types for the Harrow Legal Aid Society, whose lawyer signs what she writes.

- **Wants** her paper back and nobody else on account. Then she wants it written down where nobody can burn it.
- **Fears** paper with her name on it, and being owned again.
- **Voice.** Quick and exact, Flats vowels, law words learned by ear.
  - "Hale's miners owe on the Ragman's paper. Help me, mister." (Act 2's opening cutscene)
  - "You burned it? That was evidence. There's a whole legal system." (Act 3's opening cutscene)
  - "My paper. And he wouldn't take your four dollars. That's a case." (Act 3's opening cutscene)
  - "Nobody looks for girls like me, mister. That's the whole trick." (Discovery, as it opens)
  - "It's four dollars, Ma. You don't owe it." (the ending)
- **Where.** Act 1: her traces, and the Ragman's cage. Act 2: the opening cutscene; the clerk's table at the Last Rally; Study (she brings the safety reports). Act 3: the opening cutscene, Discovery, Study, the court and the doorstep.
- **Change.** Missing, then found. Then she is the one who teaches Augie to do it by the books. She ends free of her paper and gives her mother the four dollars.
- **Look.** One look in every act: red hair, gray tweed. `person.dot` and `panel.doorstep_home` are repainted to it, and `person.dot_league` retires.

### Ida Pruitt

Forty-six, looks sixty. A laundress on Tar Street and Tom Pruitt's widow. Chapped red hands, a man's cardigan, the knotted handkerchief.

- **Wants** Dot home, and the debt paid as she understands it: the four dollars she borrowed.
- **Fears** that Dot will never forgive her for signing.
- **Voice.** Few words, plain.
  - "It's four dollars. It's what there is. Pay him, Mr. Sloane. He won't take it from me." (Act 1's call)
  - "He gave me a paper. I signed it. Who reads?" (A1-8B's lead)
  - "Keep it, Mr. Sloane. I won't have it in the house." (the Act 2 office prop's tooltip)
  - "It's Friday." (Room 9)
- **Change.** From shame on Augie's landing to the plaintiffs' table, and her daughter paying her back on the doorstep.

### Alderman Corwin Ashworth, the villain

Chairman of the Ashworth Trust and of the Civic Improvement League, and alderman for Crown Hill. Gray homburg, gray coat, gloves, and a sliver of mirror he carries low (`char.ashworth`). He signed Harrow's charter in 1849 and looks sixty.

- **Wants** to endure and to own Harrow outright: every deed, every note, every year of everyone in it. He has never thought of it as evil. It is bookkeeping.
- **Fears** being read: his books opened in a public room, and a debt somebody refuses to owe.
- **Voice.** Courteous, financial, never raised.
  - "Everyone in Harrow owes somebody, Mr. Sloane. In the end, me." (the Ball, as it opens)
  - "Serve me, by all means. I've waited eighty years for the paperwork." (the Ball, when *Serve the papers* fills)
  - "You've brought me something, Mr. Sloane. Come in. The rent's due, and you're on the roll." (the last boss, as the beat behind the glass opens)
- **Where he is before Act 3.** A run sees some of these:
  - the house with the wine cellar and the study, the maid in debt, and his letter ("Mr. Fenn's stake renewed");
  - the brass-lamp cufflink;
  - the gray homburg chalking the water tower from a Packard with a city plate;
  - the Peacoat's paymaster;
  - the gentleman's other hand in the back of the Ragman's book, and the homburg before a mirror (every run, in Act 1's closing cutscene);
  - the C.I.L. on Down Number Nine's crates: "Mr. Ashworth's League" (every run);
  - "Mr. Ashworth is a generous man. I take his money." (every run, Hale at the gate);
  - the Hill Account's signature and the Hale-for-Mayor Committee;
  - the Trust's stamp in the paymaster's book (every run).
- **Change.** Hidden for two acts behind a bank and a charity. Served, he stops hiding and steps behind his mirror.

### Silas Fenn, the Ragman (Act 1's boss)

A coat of fifty coats, wider than tall, with a black book chained to his wrist. He owns the Flats through debt, on the Trust's stake.

- **Wants** to be owed by everyone below the Hill. He thinks he is king of the Flats.
- **Fears** the gentleman, though he never says so.
- **Voice.**
  - "Come about a debt, Mr. Sloane? You cost me a captain once. I been carrying it." (the loft, as it opens)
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
| **Lt. Abel Strand** | The file closed and the city quiet. Fears a telling that is true. | "From the top, Mr. Sloane. Slower this time." (Room 9, as built) / "Company business, Sloane. Be somewhere else." (Section Four, as it opens; after an Act 2 death, "...And stay out of Number Nine.") | Room 9; Section Four's gate. |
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
| Day 9's calendar flag | The Ragman's men found Dot, and his book. | Hale wants the strike broken before the vote. | A lamp was lit under Ida Pruitt's window. |
| Day 11 | Free | Union Hall, the Last Rally (fixed) | Free |
| Day 12, the boss | The Ragman's Loft, one of three forms | Sluice Gate Nine | The Ashworth House |
| Why the boss must fall, said before the fight | The intro (a girl went for four dollars), day 9 (Dot in his hands), the boss's opening (Dot in his cage) | Section Four (his company calls it God), the midpoint (the deep shift), day 9, the Last Rally (his special police, Dunne's threat to the gate), the boss's opening (he flooded the sit-down) | The Ball (served, he walks into a mirror), Discovery (Dot on his roll, unpaid), day 9 (a lamp under Ida's window), the boss's opening |
| The villain's tie, said on the spine | The Jungle ("the rest go up the Hill"); the Ragman's close ("Hill stakes me"); the closing cutscene (names marked for the Hill, the homburg before a mirror) | Down Number Nine's close ("C.I.L.: Mr. Ashworth's League"); Hale at the gate ("Mr. Ashworth is a generous man. I take his money."); the paymaster's book stamped ASHWORTH TRUST | Everything |

The Union Hall is Act 2's late case: a fixed case on day 11, as the boss is on day 12. In an act with a late case, the midpoint must be followed by day 10, and Hard's first elite by day 9, so no day has two leads that must be followed.

### 5.1 Act 1, On Account: the Ragman

**What he runs, and for whom.** The Flats' debt: every loan, every collector, Big Sal's ledger and the Professor's school. He lends on the Ashworth Trust's stake, and every note he writes is endorsed to it. The gentleman who writes in the back of his book chooses which of his children go up the Hill. The Ragman thinks the money is his and the gentleman is a customer.

**Why he must fall, felt in play.**

- **The intro.** A girl went for four dollars. It is the first thing the run shows.
- **The cold opens.** Each puts his trade in the room: his "cousins" in Dot's room, his lawyer at night court, her crew with his book.
- **Big Sal's ledger** (early elite): Ida's page reads "one girl, on account, 1921", and Augie tears it out.
- **The Debtors.** In the boss fight they wear the faces of people this run met, as built.
- **Day 9.** The calendar flag *ragman_paying* now means "The Ragman's men found Dot, and his book. Every hard case on the waterfront wants his money." It shows on every lead card and the boss card from day 9, and one of his men joins ordinary cases, as built. Day 9's office passage says it once, on Tuesday's channel: "Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her." Before day 9 the reason to want him down is Ida. From day 9 it is Dot in a cage.
- **The boss.** Dot is in the room, in his cage, and he knocks the four dollars to the floor.

**Cold open (day 1).** The three built variants stand, unseen first: Somebody's Been in Her Room, Night Court, Fulton Street at Dawn. Each finds Dot's trail. Fulton Street changes one fact (section 6.1). Act 1's call is on the cold open's case card.

**Midpoint (day 4), The Jungle Under the Viaduct.** Every run hears the owner's line here, from Tuesday. Dot's bedroll holds the tin with the carbon under the picks. She drew a mark on Tuesday's pillar that nobody draws.

> Cracked (37, 45 with the add): Dot's bedroll held a tin of lockpicks, a carbon folded under them. "Ragman's kid," Tuesday said. "Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill. She drew a mark I never taught her."
>
> Passed (34, 42 with the add): The bulls carried their own out. Tuesday brought me her bedroll: a tin of lockpicks, a carbon under them. "Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill."
>
> With *tuesday_taught*, both add: He taught me the rest of the marks.

**The late case.** None fixed, because Act 1's numbers and rules stay as `yard-core2` tunes them, and its three boss forms already say how the run got in: Sorkin's tickets lead to the Vault, a warning to the Roofs, and Big Sal's ledger or nothing to the Cage.

**The boss, The Ragman's Loft.** All three forms keep their steps' symbols, numbers and order. The changes are names, lines and Dot.

1. **Arrival.** Dot is in his cage, a bystander: the wire cage in the Ledger Cage, the vault in Sorkin's Vault, the last pigeon loft on the Roofs. The Ragman's opening line: "Come about a debt, Mr. Sloane? You cost me a captain once. I been carrying it." In the Vault he says it from the ladder, as a wave waiting to come in (rule 175).
2. **Her cage.** When *The wire cage*, *The vault door* or *Across the pigeon lofts* fills, Dot steps out and stands behind Augie for the rest of the fight.
3. ***Read the debts*** fills as built, and the Debtors walk out. Augie holds out the four dollars; the Ragman knocks them to the boards: "Principal ain't the debt, Mr. Sloane. Interest is." All three forms have this step, so every run sees the tender refused, with Dot watching.
4. ***The book on his wrist*** (was *Dot's page* in the Cage and *The ledger's last page* on the Roofs), together with Defeat the Ragman. In the Vault the book comes off his wrist when he falls.
5. **The way out**, with Dot.

Openings (case card):

| Form | Opening |
|---|---|
| The Ledger Cage | The Ragman kept Dot in a wire cage in his loft. I went up with Ida's four dollars. |
| Sorkin's Vault | Sorkin's tickets put the Ragman's vault under his loft, and Dot in it. I went in under. |
| The Roofs | Somebody had warned the Ragman. He waited on the roofs in the rain, Dot in his pigeon loft. |

The close, for all three (37 words): "Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Her paper went back up.' Dot came out on her own feet. I took the book off his wrist and Ida's four dollars off the floor." Then the rewards, the heal and Act 1's closing cutscene (section 7.2).

**The occult's share: a tease.** Each piece has a plain cover story said in the scene:

- the chalk door with a man in it, on the water tower, on Tuesday's pillar and on Joe Mercer's palms (hobo code);
- the boots left under the tower (men move on);
- the gray homburg in a Packard (a rich man slumming);
- crates of silver hand mirrors (a charity);
- a drowned man with clean hands (the river);
- the cellar door below the cellar door that doesn't open (an old house).

Nothing on screen moves that is not a man or a rat. The book's back pages, in the closing cutscene, are the first thing the game cannot explain, and the homburg before his mirror, with the book burning in the glass, is the act's last image.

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
- **Day 5**, the flag *league_knows*: "The League knows who served Ashworth, and its lamps reached Cable Street."
- **Discovery** (every run): his roll holds Dot, unpaid, and the League sends its servants for the books.
- **Day 9**, the flag *tenants_out*: "A lamp was lit under Ida Pruitt's window." The Tenants walk into ordinary cases, as built. Day 9's office passage: "The telephone at dusk, Mrs. Daly on Tar Street: a League lamp had lit itself under Ida Pruitt's window."

**Cold open (day 1), The Civic Improvement Ball.** It is the League's memorial ball for Mayor Hale, and Ashworth gives the eulogy. The build's case stands, served on Ashworth instead of Hale. Ashworth stands in the picture as a bystander on his own figure (`char.ashworth`, idle).

- *Serve the subpoena* becomes *Serve the papers*: 6 of boot or lips. It starts with 1 for each of the run's exhibits, up to 3, and with 1 more for *lapel_lamp* (section 6.4).
- Ashworth's opening line: "Everyone in Harrow owes somebody, Mr. Sloane. In the end, me." When *Serve the papers* fills: "Serve me, by all means. I've waited eighty years for the paperwork." The wordless `panel.ball` plays (it shows no Hale, so it stays as painted). Tenants come out of the glass, and *Out the side door* becomes *What is that*, as built.
- **Opening (21 words):** "The League's memorial ball for Mayor Hale. Ashworth was giving the eulogy. I had papers for him in my good coat."
- **Close (35 words, 45 with the add):** "Ashworth read every page and smiled. He took his gray homburg from a footman, and the mirror behind him opened like a mouth. He stepped into it. The chandeliers went out. The band kept playing." With *lapel_lamp* it adds "The doorman bowed me in for my lapel's brass lamp."

**Midpoint (day 4), Discovery.** It plays on the Reading Room's plate and rules.

- **Arrives:** "The Trust's lawyers said Mr. Ashworth was abroad. The court ordered its books produced anyway, at the Athenaeum at midnight. Dot was already there."
- **Opening:** "The Athenaeum's reading room at midnight. The Trust's books on the long table, Dot across from me, the reading lamps lighting one by one." Dot, as it opens: "Nobody looks for girls like me, mister. That's the whole trick."
- **Who.** The night porter (an Usher, as built) and Lamplighters, sent to burn the books. The reading lamps are the rival meter, as built. Dot is a bystander at the table (`person.dot`).
- **Steps.** *A reason to trust* becomes *The court's order*: 3 of lips. Then together, as built: *Tuesday's marks* (+1 each with *tuesday_taught* and *mark_copied*) and *Names for the missing*.
- **Optional.** *Page nine*, 1 of lens. It pays a second card choice at this case's reward and sets *joe_named*.
- **Yields:** the book, every run (section 8).
- **Close (38 words, 45 with the add):** "The books were a rent roll, back to 1849, in the hand from the Ragman's book. Dot was in it, unpaid. Page one said how his door opens: names read, something rung, lit, said, drawn. Three will do." With *joe_named* it adds "Whistling Joe Mercer was on page nine."
- **The margin list.** The case card, the office blotter and the boss card show the pieces this run holds, in Ashworth's cramped hand, on a page with room for four. Lines for pieces not held stay blank.

**No late case.** Act 3 has no fixed day-11 case. Its early elite, Ashworth's Mirrors, carries the house and its butler, and the boss tops up a thin kit (section 8.2).

**The boss (day 12), The Ashworth House.** It plays on `bg/case/under_crown_hill`, kept and renamed: a gilt mirror over a dais in a vault, now the room behind the second door at the bottom of Ashworth's cellar stairs. Act 1's wine cellar mentions that door ("the one below it doesn't open"). Section 8.4 has the steps.

1. **Before the glass.** Opening (25 words): "The Long Night. Ashworth's front door stood open. His cellar stairs went down past the wine, to the door that doesn't open. It was open." Augie works the ritual while the house's men fight. When the beat's last step fills, `panel.mirror_open` plays and Augie steps through.
2. **Behind the glass.** The same room in reverse, its walls full of lit windows (`scene.landlord`). Ashworth, as the beat opens: "You've brought me something, Mr. Sloane. Come in. The rent's due, and you're on the roll." Together: Defeat Corwin Ashworth and *Open the windows*. The Long Night is his rival meter.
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
| Night Court | cold open | keep | June Lacey saw Dot run from a gentleman in a good coat, not from the Ragman's boys, toward the Viaduct. The Ragman's lawyer wants June gone. |
| Fulton Street at Dawn | cold open | one fact | Dot picked the lock on the Ragman's wrist chain and lifted his own book, and every fence in Harrow wants it. The build's "off a gentleman slumming on Fulton" goes. |
| The Jungle Under the Viaduct | midpoint | close rewritten (5.1) | Dot is a Ragman's kid: "Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill." Her bedroll holds the tin and the carbon. She drew a mark nobody draws. Optional *Learn the marks* (10.3). |
| Down in the Wine Cellar (A1-1, 1B) | pool | one clause | The big house is Alderman Ashworth's, and even his maid is in debt: Bridget owes Fritz Haller, who wants a letter from the study. The opening plants the boss's door: "The cellar door sticks, she said, and the one below it doesn't open." |
| Her Employer's Letter: Closing Time at the Anchor, or The Ashworth Study (A1-2) | follow-up | one clause | The letter in Ashworth's hand: silver up the Hill every Friday, "and Mr. Fenn's stake renewed". The bank on the Hill stakes the Ragman. In the Study, the butler burns papers and the cufflink is a little brass lamp. Exhibit *letter_found*. Optional *Pocket the cufflink* (10.3). |
| Chalk on the Water Tower (A1-3, 3B) | pool | keep | A chalk door with a man in it. The men who slept under it are gone, boots left. A gray homburg chalked it from a Packard with a city plate. Optional *Copy it into the notebook* (10.3). |
| The Gray Homburg (A1-4) | follow-up | keep | Crates of silver plate and hand mirrors consigned "C.I.L., by hand", and under the pier a drowned man with chalked palms. |
| A Clean Pair of Hands (A1-5) | follow-up | keep | Doc names the floater Whistling Joe Mercer. The Ragman's people wanted his coat. |
| Ninth Street Shakedown (A1-6, 6B) | pool | keep | The Ragman's collectors take interest on interest, even from a man who never borrowed. |
| Smoke Over Tar Street (A1-7, 7B) | pool | keep | Lottie: Dot was scared of a gentleman, not the Ragman. Left cold, Lottie is one of Act 3's eleven (*fire_unanswered*, as built). |
| Sorkin Writes Everything Down (A1-8, 8B) | pool | 8B's lead (section 2) | The Ragman's silver goes to "a charity" that melts it down for soup kitchens, and his vault is under his loft. From 8B: Ida pawned her wedding band for the Ragman's four dollars, and "Who reads?" Exhibit *sorkin_tickets*. |
| Big Sal's Back Office | elite, early | one line | Ida's page reads "one girl, on account, 1921". Augie tears it out while Sal watches. Exhibit *sal_page* (new). |
| Twelve Dollars and a Watch | elite, late | keep | A gray homburg paid the Peacoat for a night clerk's notes on men who go missing from the jungle. |
| The School on Cable Street | elite, Hard | one line | Small coats on the pegs by the door, nobody in them. Stanley: "Lucky ones learn pockets. The rest went up the Hill in a laundry truck." |
| The street, 8 | street | keep, with renames | As built. The Paddy Wagon's drifter "knew you at the Fourth" because he read the trial, as built. Cast names that stood on another kind's painting are renamed to it (`BUILD.md` C5). |
| The Ragman's Loft: the Roofs, Sorkin's Vault, the Ledger Cage | boss | names, lines, Dot (5.1) | Dot in his cage. The four dollars refused. The book off his wrist. "Hill stakes me. Her paper went back up." |

### 6.2 Act 2, Black Water

The subway dig becomes the Hale Colliery. "Crown Line" becomes "Number Nine", "the dig" the colliery or the shaft, "tunnel" the heading. Sandhogs Local 12 becomes the miners' Local 12. The Sandhog kind becomes the **Miner**, on the same painting, which already shows a miner's lamp, a pick and mud. The Picket Captain kind becomes **Dunne's delegate**: a union man in Hale's pay, with the armband and the sign.

| Case | Slot | Change | What it reveals |
|---|---|---|---|
| Section Four | cold open (was A2-9) | moved (5.2) | The Hale Colliery left four men under a fall and posted a guard to call it God. Under their tapping, a fifth, deeper, answers. Hale comes for the photographers when the work is done, in wet shoes. |
| Down Number Nine | midpoint | new (5.2) | The deep shift comes up not knowing their wives. The heading has left the coal for black glass, and the crates go up the Hill stenciled C.I.L.: Mr. Ashworth's League. Walt Pacek is among them. |
| Union Hall, the Last Rally | fixed, day 11 | moved and rewritten (5.2) | The union runs Gorski for mayor. Dunne tells the floor Augie is company, and the special police line the walls. The men's notes are endorsed to the Ashworth Trust. Dunne threatens the gate. Three portraits, one face: "Family resemblance." |
| Sluice Gate Nine | boss | Hale replaces Dunne (5.2, section 9) | Hale floods the sit-down, and the water does not touch him. He takes Ashworth's money. The paymaster's book is stamped ASHWORTH TRUST. |
| Crates Off the *Molly B.* (A2-1, 1B) | pool | stencil and close | Coyle's rye comes in under fish and rides Hale Colliery coal cars to the company store, where scrip buys it at double. |
| The Steward's Report (A2-2; was The Steward in the Footing) | pool | renamed; Nell brings it | Walt filed four reports that Number Nine ran under the lake "past anything on the survey". They answered the fourth by putting him on the deep shift. Sets *survey_read*. Its enemy "the shift boss" is renamed "the gang boss". |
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
| The Civic Improvement Ball | cold open | served on Ashworth (5.3) | none | Ashworth is the gray homburg, and he can walk into a mirror. |
| Discovery (was The Reading Room) | midpoint | rewritten (5.3) | the book: "The Trust's rent roll" | The Trust's books are the rent roll, back to 1849, in the hand from the Ragman's book. Dot is on it, unpaid. Page one says what opens his door. |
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

Dot's "gather your evidence" is a rule. An exhibit is a flag the run set in Acts 1 and 2. Every run holds three more that do not count, because every run has them: Dot's carbon, the refused four dollars, and the paymaster's book.

| Exhibit | From | Flag |
|---|---|---|
| Ashworth's letter to Fenn | Her Employer's Letter (A1-2) | *letter_found* |
| Ida's pawn ticket | Sorkin (A1-8, 8B) | *sorkin_tickets* |
| Ida's page, "on account" | Big Sal (Act 1 early elite) | *sal_page* (new) |
| Walt's survey | The Steward's Report (A2-2) | *survey_read* |
| Ostrow's plates | Glass Plates (A2-8) | *plates_read* |
| The special police figure | Rosa Hears Things (A2-3) | *payroll_figure* |
| The Hill Account's signature | The Hill Account (A2-4) | *hill_signed* (new) |
| Coyle's unburned pages | The Deacon's Furnace | *coyle_pages* (new) |

**What they change.** At the Ball, *Serve the papers* starts with 1 for each exhibit the run holds, up to 3, and 1 more with *lapel_lamp*. The Ball's case card lists them under the papers, by rule 105, as it shows any flag. A run with three exhibits serves Ashworth in a turn or two. A run with none pushes papers on a man surrounded by his League.

---

## 7. The cutscenes

**Format.** Painted 16:9 panels with one or two lines under each, played like the intro (`client/src/run/hub/Prologue.tsx`): about 3 seconds a panel or a press, and Esc to the end. A panel's line is 12 words at most, and a cutscene's lines total 48 at most with its act card. Speaker labels are not counted. Panels are chosen by flags in the shape the ending already uses (`EndingSlot`). Every panel is a painting: **Kept** is painted in `final/B`, **New** is to paint, and words drawn in a picture (a headline, a carbon) are set by the client over a blank, as `panel.ledger` is. The notebook replays every cutscene the run has seen.

**Between acts the order is:**

1. the boss's last step fills, and its close types;
2. the rewards (a boss relic, then a rare card);
3. the closing cutscene, which caps the act;
4. the heal between acts, shown as the HP bar filling with no words: rule 101's, full or near full (the story assumes all missing HP on Regular and 80% on Hard; `yard-core2` sets and measures the number). It is not a heal on closing a case, so The Float does not stop it;
5. the act card: the kicker and the act's name over `bg/act/N`, with no quoted line;
6. the opening cutscene;
7. the next act's office, with the act's call as its first passage;
8. day 1's cold open, as the office's only pin.

No fight comes before the player follows that pin. Act 1 keeps its thaw: the intro's freeze on the cold open's first frame, then the black beat, the panels and the act card, and the cold open's first turn, with the office after it, as built. The owner liked being thrown into the middle of a case at the start of a run; his complaint was forced fights between acts.

### 7.1 Before Act 1: the intro

| # | Picture | Line | Words |
|---|---|---|---|
| | black | Start with the four dollars. (kept) | 5 |
| 1 | `panel.intro.city` (kept): Harrow from the lake at dusk | Harrow, 1931. Hale's face on every wall. Men in every boxcar. (kept) | 11 |
| 2 | `panel.intro.four_dollars` (kept): Ida's hands untie four bills from a knotted handkerchief on Augie's green desk | Four dollars. What Ida Pruitt had owed the Ragman since '21. | 11 |
| 3 | `panel.intro.dot` (kept): Dot's photograph, red hair and gray tweed, in Augie's taped hand | He took Dot for it, at nine. Eleven days ago she ran. | 12 |
| 4 | `panel.intro.stairs` (kept): Augie going down his stairs to the street | Nobody carries money up his stairs. I used to be the police. | 12 |
| | | **Panels** | **46** |

Then the act card, ACT ONE · ON ACCOUNT, and the cold open, whose case card carries Act 1's call: Ida Pruitt on my landing, smelling of lye: "It's four dollars. It's what there is. Pay him, Mr. Sloane. He won't take it from me."

### 7.2 Between Acts 1 and 2

**Closing Act 1: the book and the lighter.**

| # | Picture | Line | Words |
|---|---|---|---|
| 1 | **New** `panel.a1.book`: the loft after the fight, rag lines still swaying, the coat of coats empty on the boards. Dot in Augie's overcoat by the open cage, her cigarette tin in her hands. Augie under the skylight with a small black book open, its chain hanging from it. | Ten years of names. Some marked for the Hill. Hers, too. | 11 |
| 2 | **New** `panel.a1.pages`: the open page, close. Columns of pencilled names end; below them, marks in another hand, pale strokes that curl back into themselves, painted doubled and out of register so the eye slides off. | Past the names, another hand. It hurt to look at. | 10 |
| 3 | **New** `panel.a1.lighter`: Augie's lighter under the book's corner, the flame taking, the strange marks the last to catch. | I had a lighter. It burned slower than paper should. | 10 |
| 4 | **New** `panel.a1.hill`: a window on Crown Hill at night. A gray homburg seen from behind, before a tall gilt mirror. In the glass, small and far, a book burning. | Up on the Hill, somebody felt it burn. | 8 |
| | | **Total** | **39** |

**The act card:** ACT TWO · BLACK WATER (4 words).

**Opening Act 2: Number Nine.**

| # | Picture | Line | Words |
|---|---|---|---|
| 1 | **New** `panel.a2.home`: morning on Ida's stoop. Dot in her gray tweed at the open door, looking back at Augie; Ida in the doorway behind her; Augie on the step below with the knotted handkerchief in his palm. | Dot went home. Ida wouldn't take the four dollars back. | 10 |
| 2 | **New** `panel.a2.office`: the office at night, rain on the window, Dot in the doorway in her gray tweed with a sheaf of the Trust's notices | Dot: "Hale's miners owe on the Ragman's paper. Help me, mister." | 10 |
| 3 | **New** `panel.a2.pithead`: Number Nine's headframe against the lake at dawn, a HALE AGAIN poster blank of words on the lamp house, women at the shaft gate | Number Nine killed Tom Pruitt in '21. It fell again at dawn. | 12 |
| | | **Total, with the act card** | **36** |

Then the Act 2 office. The call, on the window's channel: "The colliery whistle at six, three long blasts: men under a fall. By seven the company was calling it God."

### 7.3 Between Acts 2 and 3

**Closing Act 2: the mayor goes under.**

| # | Picture | Line | Words |
|---|---|---|---|
| 1 | **New** `panel.a2.under`: black water closing over a red sash, a white carnation turning on the surface, a diver's brass helmet behind | Hale went under like a man going home. He never came up. | 12 |
| 2 | **New** `panel.a2.dawn`, or `panel.a2.dawn_walt` with *walt_home*: the cage coming up Number Nine at dawn, full of miners in blankets; Nell Pacek at the gate, and in the second, Walt beside her | The men came up at dawn. Most of them. | 9 |
| 3 | `panel.ledger` (kept); headline set in code: MAYOR LOST IN MINE FLOOD · GORSKI ELECTED | Gorski had City Hall by midnight. The Trust still had its paper. | 12 |
| | | **Total** | **33** |

**The act card:** ACT THREE · THE LONG NIGHT (5 words).

**Opening Act 3: by the books.**

| # | Picture | Line | Words |
|---|---|---|---|
| 1 | **New** `panel.a3.office`: the office at night under the green lamp, Dot sitting on the desk's corner in her gray tweed with a fat law book open on her knee, Augie in his chair | Dot: "You burned it? That was evidence. There's a whole legal system." | 11 |
| 2 | **New** `panel.a3.carbon`: Dot's cigarette tin open on the blotter, lockpicks and a folded carbon; the carbon's words set in code: PRUITT · ONE GIRL · ON ACCOUNT · PAY TO THE ASHWORTH TRUST | Dot: "My paper. And he wouldn't take your four dollars. That's a case." | 12 |
| 3 | **New** `panel.a3.clerk`: a county clerk's window, the knotted handkerchief open on the counter, four worn bills, Augie's taped hand and Dot's | Clerk: "Four dollars, paid into court. Pruitt against the Ashworth Trust." | 10 |
| 4 | **New** `panel.a3.road`: Augie in his good coat on the Crown Hill road at dusk, papers in his breast pocket, the gas lamps climbing to a lit house | Dot: "Serve him at the League's ball. By the books, mister." | 10 |
| | | **Total, with the act card** | **48** |

Then the Act 3 office: the gas lamp outside the window, and the blotter bare where the four dollars lay. The call, on the window's channel: "The lamp outside my window lit itself at dusk. Nobody climbed the pole."

### 7.4 The ending

After *Back through the glass* fills and its close types, the run pays nothing (as built), and these play.

| # | Picture | Line | Words |
|---|---|---|---|
| 1 | **New** `panel.end.windows`: behind the glass, the house of lit windows with every blind thrown up, grown men and women stepping down past Augie into lamplight, some windows high up dark | The windows opened. The ones who could walked out. | 9 |
| 2 | `panel.ledger` (kept); headline set in code: ASHWORTH TRUST CLOSES ITS DOORS | Nobody found Ashworth. They found his coat, and a lot of dust. | 12 |
| 3 | **New** `panel.end.court`: a courtroom, Dot standing at the plaintiffs' table, Ida beside her in her good coat, the Trust's ledgers stacked at the rail, a clerk passing the knotted handkerchief back across it | Judgment for the Pruitts. Every note in his books, void. | 10 |
| 4 | `panel.doorstep_home`, **repainted**: Dot's coat becomes her gray tweed (it is the League's lilac now). Dot presses the knotted handkerchief into Ida's hands; Augie holds his hat. | Dot: "It's four dollars, Ma. You don't owe it." | 8 |
| 5 | `panel.last_image`, or `panel.last_image_alone` with *joe_put_down* (kept) | (none) | 0 |
| | | **Total** | **39** |

Then the won Over screen and Room 9, as built.

**Room 9** keeps its scenes. *Another Dollar* becomes *Friday*: "Ida puts forty cents on the desk. 'It's Friday,' she says." The ineligible fifth scene stays off.

### 7.5 Pictures the cutscenes need

| | Count |
|---|---|
| New panels: `a1.book`, `a1.pages`, `a1.lighter`, `a1.hill`, `a2.home`, `a2.office`, `a2.pithead`, `a2.under`, `a2.dawn`, `a2.dawn_walt`, `a3.office`, `a3.carbon`, `a3.clerk`, `a3.road`, `end.windows`, `end.court`, plus `mirror_open` for the boss (wordless: the big mirror's glass opening like a mouth, lamplight behind it) | 17 |
| Repainted: `panel.doorstep_home` (Dot's coat) | 1 |
| Kept: the four intro panels, `panel.ledger`, both last images, `panel.ball` | 0 |
| Retired: `panel.doorstep_shut` (its Dot wears the lilac, and the ending no longer turns her away); `panel.ending` stays unused | 0 |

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

The run keeps a kit: the book, and at most three of the other kinds, each with the name of where it came from. It is shown in Act 3 on the run bar as four slots and on the office blotter where the four dollars lay.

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

**Beat 1, before the glass.** The house's men are two Ushers. The glass is the Scene: *Leans Closer* deals 7 to Augie, and *A Tenant Steps Out* brings a Guest from Below, up to 1. The ritual is one step for each piece the kit holds, all open together, eight symbols in all whatever the count: with three pieces the steps ask 3, 3 and 2, the book's being the 2; with four, each asks 2. Each step shows its piece's picture and asks its kind's symbol. When the beat's last step fills, the next beat opens and does three things as it opens: `panel.mirror_open` plays and the room turns to the house of windows, the Ushers stay behind (they leave the fight), and Ashworth is in the room. The glass stops acting behind it.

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

**What it asks of the engine.** A mark: a permanent, countless chip drawn in the status row with a tooltip, from a short list of its own, so rule 78's four statuses stay four. The water's damage is one op for each kind it hurts, on the `named` selector `core/src/ops.ts` already has. The drain is the `meter` op (V14), allowed in a Scene's intent. `BUILD.md` R6 has the rule text.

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
| 3 | *league_knows*: "The League knows who served Ashworth, and its lamps reached Cable Street." | *tenants_out*: "A lamp was lit under Ida Pruitt's window." |

A day may also bring one office passage, said once, on a channel (`ActStory.days`):

| Act, day | Channel | Passage |
|---|---|---|
| 1, day 9 | Tuesday's chalk | Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her. |
| 2, day 5 | Doc's toe tag | Doc's toe tag, by a boy: "Two miners, drowned. Salt in their lungs. Harrow's a lake, Augie." |
| 2, day 10 | the letter slot | A union handbill under the door: Gorski's last rally before the vote, tomorrow night at Local 12's hall. The company's special police would line the walls. |
| 3, day 9 | the telephone | The telephone at dusk, Mrs. Daly on Tar Street: a League lamp had lit itself under Ida Pruitt's window. |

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

---

## 11. The names

**The villain is Alderman Corwin Ashworth.** He is chairman of the Ashworth Trust and of the Civic Improvement League, alderman for Crown Hill, and, behind his mirror, the Landlord.

| | Name |
|---|---|
| The game | Four Dollars |
| The acts | 1, On Account. 2, Black Water. 3, The Long Night. |
| The detective | Augie (Augustine) Sloane |
| The Pruitts | Ida; Dot, her daughter; Tom, dead in Number Nine, 1921 |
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
| Renamed relic | Four Dollars becomes The Float |
| The marks | Amphibious; Diving Dress |

The rest keep their built names: Old Tuesday, Whistling Joe Mercer, Doc Lyle Hennessy, Rosa Quill, Lt. Abel Strand, Sgt. Benny Lusk, Abe Sorkin, Big Sal, the Professor, Stanley Kowalczyk, the Peacoat, June Lacey, Leon Hatch, Lottie Brandt, Bridget, Fritz Haller, Mrs. Daly, Leland Coyle "the Deacon", Gus Vukovich, Emil Ostrow, Honoria Vail and Recorder Josiah Penhallow. The places stay too: Harrow, the Flats, Tar Street, the Kessler Viaduct, the Narrows, Pier Nine, Lantern Row, the Gilded Bell, the Cut, Crown Hill and the Athenaeum.

---

## 12. What the builders change

`BUILD.md` is the plan: rules, content with every new line, the client, the tuning questions and the order, in units that each name their files on `yard-hub` and their check. `art-list.md` is every picture, with its brief and its batch. In short:

- **Rules:** the seam between acts (the client holds the office before day 1; no core change to day 1), Act 2's fixed day-11 case and the earlier deadlines it brings, the kit and its deal, the boss built from the kit, the exhibits' capped start, the water's marks and drain, the optional pay table and the hot tip, and a day's office passage.
- **Content:** Act 1's words and Dot's staging (landed on `yard-hub` after `yard-core2`'s numbers merge; the pay lands on `yard-core2`); Act 2 rebuilt as the colliery; Act 3 served on Ashworth with the kit-built boss.
- **Client:** a cutscene player, the office between acts, Study and Rest in the office, the kit on the run bar, blotter, pins, receipt and boss card, the flood's tell, and the optional-step words.
- **Pictures:** 43, and up to 8 more if two moved figures fail Act 2's palette check (`art-list.md`).

---

## 13. Where this departs from the owner's examples, and why

- **The four dollars are kept**, against "the $4 is the problem". The problem was the fee. As Ida's debt and then a refused tender, the number fits a story played straight, it is the ground of Dot's case, and the title, intro panel, epigraph, office prop and Room 9's refrain all keep working.
- **Dot's "case from way back at the beginning of the game" is the refused four dollars and her carbon.** The owner did not say what the case was. Both are on every run's Act 1 spine.
- **Dot is the missing girl in Act 1 and the ally after it.** The owner remembered her as an ally who asks for help; the build made her the missing girl. She is both, in that order. This keeps Act 1 as the owner played it.
- **The mayor is also the mine owner.** The owner said "the mine owner" and "this should probably be the mayor". One man, Hale, is both, so the act's boss is the man behind its exploitation.
- **The union's candidate runs for mayor.** "Trying to get their candidate elected" can mean a union election or the city's. The city's joins the rally to the mayor, which is what "leads directly into the final confrontation" asks.
- **The Union Hall is a fixed case on day 11**, the day before the boss. That is the owner's "always going to be near the end" exactly, and no deadline can collide with it.
- **The puppet master has a name, Corwin Ashworth.** The owner did not remember one. Act 1 already plants Ashworth in the house, the letter, the homburg and the Peacoat's pay.
- **The puppet master is what lives behind the mirror.** The build split the role between Hale, the League and a thing called the Landlord. The owner's man "goes behind the mirror", so the Landlord is Ashworth.
- **Children are seen only by implication.** Dot went on account ten years ago, the unlucky ones are names marked in a book and coats on pegs, and every person on screen is an adult. The owner: "We don't have to go hard on the child abuse themes."
- **The flood hurts Augie while it rises.** "When it's draining it shouldn't hurt you anymore" implies it hurts before. It also hurts the enemies while it rises, as the owner asked.
- **The amphibious status is a mark, not a fifth status.** It is drawn where statuses sit and named *Amphibious*, as the owner said, but it has no count and does not join rule 78's closed four.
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
2. **The hook still reads as a fee.** Fixed. The intro's lines now fit their pictures and say the debt, the taking and why now (7.1). Room 9 is *Friday*, the interest, not a dollar for Augie. The clerk's coincidence is gone: the four dollars are paid into court as a refused tender, not a filing fee, so the sum never turns up by chance (section 2).
3. **Union men are enemies, and the flood drowns the strikers.** Fixed. The rally's opening gives the reason the honest miners fight (Dunne told them Augie is company) and puts Gorski in the chair. At the gate the strikers are people, not enemies, and the water does not hurt them (section 9).
4. **Act 2's first panel paints Dot as a Lamplighter.** Fixed. New `panel.a2.home` shows Dot in her gray tweed looking back; `panel.doorstep_shut` retires.
5. **The motive lines are placed nowhere.** Fixed. Every line in section 4 names where it plays. Dot's "You burned it? That was evidence." opens Act 3; the Ragman's captain line opens the loft; Hale's line plays at the gate; Ashworth's opens the Ball; Ida's "Who reads?" is A1-8B's lead; Gorski's plays on *Get the floor*; Dunne's on *The men's notes*; Nell's is the Steward's Report's lead. Lines that had no place were cut from section 4.
6. **Act 1's objects change hands off screen.** Fixed. Day 9 reads "The Ragman's men found Dot, and his book."; `panel.a1.book` shows Dot holding her tin; the Ragman's close has Augie pick the four dollars off the floor.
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
7. **No run is told why Augie takes the case.** Fixed. Intro panel 4, and the Ragman's opening line in all three loft forms.
8. **The intro points at the wrong place and leaves "why now" open.** Fixed. Panel 3: "He took Dot for it, at nine. Eleven days ago she ran."; the call: "He won't take it from me."
9. **Act 2 names Hale's mine only by inference.** Fixed. Section Four's opening names the Hale Colliery.
10. **The court carries on as if the Ball never happened.** Fixed. Discovery's arrival: the Trust's lawyers say Mr. Ashworth is abroad, and the court orders the books produced anyway.
11. **Fulton Street's book is back on the Ragman's wrist.** Fixed. Day 9's meaning.
12. **The four dollars reach the table in only one form.** Fixed. The refusal plays when *Read the debts* fills, which all three forms have.
13. **"Everybody said the same thing. The loft." repeats.** Fixed. The add is gone; day 9's office passage says it once.
14. **Smaller.** The Deacon's Furnace's Treasury man: fixed, Gorski telephones it in. "The butler who burns papers": fixed, the eve is cut and Ashworth's Mirrors names "Graves, the Ashworths' butler".

### critique-cost.md

1. **The ritual.** The book shut out: fixed, the book sits outside the cap. The chant does nothing: fixed, the Long Night has 3 boxes and two Advances in a cycle of six, so it fills on his 7th action. The lints: fixed, every action between two quiet ones hits, Grit comes on three of six actions, and each answered action deals 6, so lints 16 and 17 hold on all ten kits (`BUILD.md` checks them). False pins: fixed (runs 5). Beat 1 with no engine: fixed, ten boss cases chosen by `BossDef.variants` from the kit, with one engine addition, a beat's on-open effect (Ashworth summoned, the Ushers leaving, the glass's actions swapped for quiet ones). Answered intents: fixed, named swaps. "Keep the built lever flags": partly declined. Pieces can be replaced, and flags last the whole run (rule 103), so the kit is run state; the levers' wiring, a swap by rule 139, is kept and reads the kit.
2. **Two must-follow leads on day 11.** Fixed, as the critique proposed for Act 2 (runs 2). The deadlines move only in an act with a late case, so Act 1's tuning stands.
3. **Act 3's eve.** Fixed, as proposed: the top-up is at the boss, Ashworth's Mirrors stays the early elite with Graves, Every Death stays Hard-only, and Night Court, Again is cut. Sorkin's ticket now brings the Mirrors.
4. **The flood.** The strikers: fixed, people. Dunne: fixed, out of the fight. The rate: fixed, Hale alone advances, every third action, as built. The Divers and lint 16: fixed, but not by letting *Haul* advance the water (that would double the rate the critique also faults); they alternate *Stand Between* and *Shove*, a hit. The drain: fixed, a box a turn, damage by boxes, stopping at none; the meter can rise again only if something advances it, and its result happens once (`BUILD.md` R6). *Amphibious*: fixed, from turn 1. The Scene target: fixed, `named` once per kind.
5. **Act 1 is not words-only.** Fixed. The pays are gold, a heal and the existing second card choice; the hot tip starts in Act 2; Act 1's words land on `yard-hub` after `yard-core2`'s numbers merge, and its pays on `yard-core2`.
6. **Between acts is not small.** Fixed in size rather than sized up: core's day 1 does not change. Day 1 still plays the cold open, which in Act 2 has no enemies; the client shows the office before it, where rule 109 allows nothing else on day 1 anyway. Act 1's thaw is kept. The Float does not stop the heal between acts. There are no composites: the two office panels are painted.
7. **The pictures are undercounted.** Fixed in `art-list.md`: 43 pictures, counted one by one, and up to 8 more on two palette checks. Two the first draft missed beside the critique's: Ashworth and Dunne stand as people (the Ball, the Last Rally), and a bystander holds no weapon, so each needs a figure painted from his own. Of the critique's misses: the lilac `doorstep_shut` is replaced by a new panel; the exhibit props are not painted (the Ball's case card lists the exhibits); the dawn panel's Walt is a second painting; Walt at the rally is cut; Dot sits only in a painted panel; no new speaker needs a bust (Augie tells the closes Graves and Big Sal speak in). Declined: playing Down Number Nine on Section Four's plate. The black glass face is Act 2's one tease every run sees, and it needs its own picture. The intro's pairing: fixed by new lines that fit the pictures as they stand, not by swapping them.
8. **The Company Store.** Fixed, as proposed: cut; Big Sal's line closes the Policy Writer; Last Call is kept in the pool with Dot replaced.
9. **What a builder still has to decide.** Each is decided in `BUILD.md`: the Deep Shift's numbers, Dunne (out), Graves's numbers, Benny in Act 3 (cut), the Company Store (cut), Down Number Nine's waves, the boss's beat 2, Doc's toe tag (a day's passage), the find sentence (the receipt's tooltip, so no telling-layer state), the Act 2 and 3 texts (written in full), Strand's warning ("...And stay out of Number Nine."), Room 9's fifth scene (stays off), the Pit Mouth's divers (words only), and the chalk (2 of 4 to start, never a step born full).
10. **What tuning must answer.** Taken into `BUILD.md` section 5, with the changes since.
11. **Small.** Rule 65: fixed, section 9 now names `core/src/ops.ts`'s selector. "Keeps the act's free picks": fixed, section 13 no longer says it. The relic's name: declined. The four dollars are a story object from the first panel to the last, and a boss relic of the same name would be a second "four dollars" in the player's hand; the wiki's change is one generated page. Two "kept" pictures: fixed (7.5, `art-list.md`).
