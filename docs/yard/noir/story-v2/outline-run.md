# Four Dollars: the story outline, built from the run

The whole story of Four Dollars as the owner asked for it on 2026-12-06 (BRIEF 5.14 and its additions): one villain behind three acts, recurring people with wants and voices, cutscenes between acts, a ritual made of what the run found, Act 2's flood, and a hook that fits a story played straight. It is written from the run outward. A run shows a handful of cases, so every case below says what it reveals in a way that holds whichever other cases the run held. The spine (cutscenes, cold opens, midpoints, the late case before a boss, bosses) carries the plot on every run.

Sources: BRIEF 1.4, 5.4, 5.7, 5.10, 5.14 and its additions; `story-v2/audit.md`; `yard-hub` content (`content-noir/src`: act1 to act3, story, city, people, hooks, telling), the bible (`02-story.md`, `acts/run-whole.md`, `hub/office-and-city.md`); the art set `art-runs/yard-noir/final/B` and its manifest; `docs/design/brand.md`.

## Summary

- **The four dollars stay, and change job.** They are no longer Augie's fee. They are what Ida Pruitt owed the Ragman, a day late, and he took her boy for it. Augie carries them for three acts because nobody will take them. In the end they pay the filing fee on the suit that brings the villain to court, and the court gives them back. The title stays: **Four Dollars**.
- **One villain: Alderman Corwin Ashworth**, the gray homburg Act 1 already plants. He chairs the Harrow Savings & Trust and the Civic Improvement League. The Trust's money is what the Ragman lends in the Flats, and the League paid for Mayor Hale's campaign. Both bosses run a piece of the city for him and send him people nobody looks for. When the court reaches for him, he steps behind his mirror.
- **Dot Pruitt is the ally, not the missing girl.** She is Ida's daughter, 21, a typist at the Harrow Legal Aid Society who reads law at night. At nine she worked off her father's debt in the Ragman's pickpocket school. Her little brother Eddie, 11, is the one taken. She brings Augie the case, the miners' case, and the subpoena.
- **Act 2 is a coal mine.** The Hale Colliery under the Cut and the lake. Mayor Hale owns it, floods it on his own striking men, and is not hurt by the water. The union is on the right side, all but one bought man. The Union Hall rally for the union's candidate for mayor is the late case that leads into the flood.
- **The ritual is dealt like a dungeon master deals it.** Six kinds of component, found in about twenty places. A rule hands one out about every other case in Act 3, always at the midpoint and at elites, never a duplicate, and never fewer than three or more than four by the last fight. Each one Augie holds is a step at the mirror and takes one weapon away from Ashworth behind it.
- **Between acts:** a full heal on Regular (80% of what is missing on Hard), five or six painted panels that close one act and open the next, and the next act starts in the office, not in a fight.
- **Study and Rest are the desk lamp and the cot in the office in every act.** Every optional step pays something small, and no text says a step does nothing.

## The hook: the four dollars, kept and made to belong

**The choice.** The four dollars stay, played straight, as a debt. The fee is gone.

**Why.** The owner's objection was the mismatch. A detective takes on the mayor and a secret society for four dollars, and a story that is otherwise straight plays it straight, so it reads as odd rather than wry. The number itself is good. In Harrow in 1931 four dollars is a laundress's week, a month's rent on a room in the Flats, and the price the Ragman puts on a boy. As a debt it is the act's theme (the poor owned through their debts) in one object, and it is small on purpose: the smallness is the horror, not a joke. A changed hook would lose the title, the painted intro panel, the epigraph, the office prop and Room 9's refrain, all of which keep working under the new reading.

**Why Augie takes the case.** Not for money. He was a sergeant at the Fourth when the Ragman's envelopes paid his captain. He testified in 1928, the captain walked, and Augie was finished. Dot comes to him because he is the one cop in the Flats who ever said no to the Ragman. He takes Ida's four dollars to the Ragman to pay the debt and bring the boy home. The Ragman won't take them.

**What the four dollars buy by the end.** In Act 1 nobody will take them: not the Ragman, and after Eddie is home not Ida ("Keep it. I don't owe anybody now."). They sit on Augie's blotter through Act 2. At the start of Act 3 they are the filing fee for *Pruitt against the Harrow Savings & Trust*, Dot's suit over that same debt, which gives her the subpoena. In the ending the court voids the debt and returns four dollars, and costs. Ida holds them on her doorstep.

**The tone.** Straight, with Augie's dry understatement where the money comes back ("Filing fee was four dollars. I had four dollars."). It is never a parody.

**The title.** Three were weighed: *Four Dollars* (the debt, the fee and the judgment), *On Account* (the Ragman's phrase for taking a child), and *Harrow Endures* (Hale's slogan and the bargain). **Four Dollars** is kept: it names the one object the run carries from the first panel to the last.

**What changes, line by line.** Every line that mentions the money:

| Where | Now | Becomes |
|---|---|---|
| Intro panel 2 (`panel.intro.four_dollars`) | "Ida Pruitt paid me four dollars. It was what there was." | "Ida Pruitt owed the Ragman four dollars. She had it a day late." |
| The black beat | "Start with the four dollars." | Kept. |
| The epigraph (`NewRun.tsx`) | "...and her four dollars smelled like both." | Kept. |
| Act 1 office caption | "Cable Street, over the shoe repair. Four dollars on the blotter." | Kept. |
| Office tooltip | "Ida Pruitt's four dollars." | "Ida Pruitt's four dollars. The Ragman's, if he'll take them." Act 2: "Four dollars nobody will take." Act 3 the prop is the court's receipt: "Received of A. Sloane, four dollars." |
| Act 2 office caption | "Rain on Cable Street. Coyle's car across the way, motor running." | "Rain on Cable Street. Four dollars on the blotter, still." |
| Act 3 office caption | "A gas lamp outside my window. The Flats never had one." | Kept; the blotter holds the receipt and the ritual's pieces. |
| A1-8B lead and its what | "Ida had pawned her wedding band at Sorkin's to make my four dollars." | "Ida pawned her wedding band at Sorkin's to make the Ragman's four dollars. A day late." |
| Ida's bible line | "It's four dollars. It's what there is." | Kept: Ida says it as she leaves the four dollars on the blotter, the Act 1 office's first passage. |
| The doorstep (ending) | Dot: "It's four dollars, Ma. It's what there is." | Ida, the judgment's four dollars in her hand: "Four dollars. It's what there was." |
| Room 9, *From the Top* | "...Again, from the four dollars." | Kept. |
| Room 9, *Another Dollar* | "Ida leaves another dollar at the desk, since it's taking longer than four." | Retitled *On Account*: "Ida Pruitt leaves a dollar at the desk, on account. Strand writes her a receipt." |
| The lost Over screen | AGAIN, FROM THE FOUR DOLLARS | Kept. |
| Boss relic `four_dollars` | "Four Dollars" | Renamed **Ida's Handkerchief** (same effect): the four dollars are on the blotter, not in a relic slot. |
| Bible §1 pitch, §2 "He wants to earn four dollars" | | Rewritten from section 1 below. |

## 1. The story in one page

**Before the game.** Harrow was founded on the lake in 1849, in a cholera year. That October its first families struck a bargain behind a silver mirror in the cellar of the Ashworth house on Crown Hill: the city would endure and grow rich, and every October it would pay rent in people nobody looks for. The Ashworths have kept the books ever since, as the Harrow Savings & Trust and the Civic Improvement League, a charity that lights the Hill's gas lamps. Corwin Ashworth keeps them now. He wears a gray homburg and has looked fifty for a very long time.

Ashworth runs Harrow through two men.

- **Silas Fenn, the Ragman,** owns the Flats through debt. He lends the Trust's money at a dime on the dollar a week. When a family can't pay, he takes what it has, and when it has nothing he takes a child "on account". The lucky ones go to the Professor's school on Cable Street to learn pockets. The others get a mark in Fenn's black notebook and go up the Hill.
- **Mayor Ambrose Hale** owns City Hall and the Hale Colliery, whose Number Nine seam runs under the lake. The League paid for every one of his campaigns since 1849, under three first names, a grandfather, a father and a son, who are one man. Hale pays his miners in scrip, short-weighs their coal, and when they borrow to eat, they borrow from the Ragman. For Ashworth he is driving Number Nine toward something old under the lake.

Augie Sloane was a sergeant at the Fourth Precinct. In 1928 he testified that his captain took the Ragman's envelopes. The captain walked, with Trust lawyers beside him, and Augie was finished. He works from one room over a Cable Street shoe repair.

Ida Pruitt is a laundress on Tar Street. Years ago her husband owed the Ragman, and their daughter Dot, nine, worked it off in the Professor's school. Dot got out, taught herself to type, and now clerks at the Harrow Legal Aid Society and reads law at night.

**The game.**

- **Act 1, On Account.** Ida owes the Ragman four dollars and has them a day late. He takes her son Eddie, eleven, instead. The police call it a private debt. Ida and Dot climb Augie's stairs, and Ida unties the four dollars on his desk. Augie works the Flats: the debts, the school, the chalk marks no hobo uses, a gentleman in a gray homburg who chalks a water tower from a Packard, silver going up the Hill. In the Ragman's loft Augie finds Eddie and three other children behind the rag bales, and takes the black notebook off the Ragman's wrist. It holds names he knows from Tar Street, and beside some of them writing that hurts to look at. He burns it with his lighter. Ida won't take her four dollars back.
- **Act 2, Number Nine.** The Ragman is dead, but his paper isn't: the Trust bought the notes, and forty miners' families are in them. Dot brings Augie the miners' case for Legal Aid. Section Four caves in on four men and the company calls it God. Down Number Nine the deep shift dig in their sleep and come up wrong, and the seam has broken into old stone under the lake marked with the same chalk door. The union runs its chairman, Matt Gorski, against Hale for mayor, and Hale's strikebreakers break up the rally. The miners sit down in Number Nine. Hale opens the old lake gate on them and comes down to watch. The water hurts every man in it but two hired divers in brass helmets, who are hauling something up, and the mayor, who stands in it to his chest and talks as if he were dry. Augie shuts the gate and Hale goes under like a man going home.
- **Act 3, By the Books.** Dot: there is a whole legal system. Her mother's debt is a case from the beginning, *Pruitt against the Trust*, and a civil suit brings discovery and a subpoena. They gather what the run found, file with the four dollars, and Augie serves the papers on Ashworth at the League's charity ball. Ashworth reads them, smiles, and steps into the ballroom's mirror. The chandeliers die and things with one lit window for a face come out of the glass. The occult is in the open from here. The League's books, produced under the court's order, are the rent roll, and the margins hold the working that opens Ashworth's door: a bell, a candle, the words, a book, chalk, silver. Augie gathers what he can across the city while the lamps come down to Tar Street and someone chalks Ida's door. The court writes Ashworth into contempt and Augie carries the writ through his gate. In the cellar under the house he stands before the big mirror and uses what he found. The mirror opens and Augie goes through.

**How it ends.** Behind the glass the house is the same house reversed, its windows lit with the people it was paid. Augie puts Ashworth down there. Every window he answered goes dark, and he comes back through. The *Ledger* reports the chairman missing and the Trust's books in court. The court voids Ida's note and returns four dollars, and costs. Ida stands on her doorstep with Eddie and the four dollars. Under the Viaduct, Old Tuesday hands a harmonica to a man who has come back out of the rain, or sits alone if Augie put that man down. Room 9 keeps the telling.

## 2. The cast

### 2.1 Who Dot is

Dot Pruitt is Ida's daughter and Eddie's sister, 21, red hair she cuts herself, a boy's tweed coat, a satchel of carbons. She keeps the cigarette tin of lockpicks from the school she worked a debt off in at nine. She types for the Harrow Legal Aid Society by day and reads law at night; the Society's lawyer signs what she writes.

This settles the build and the owner's account together. The build's Dot was a red-haired pickpocket in the Ragman's world; the owner's Dot is a recurring ally who asks for help, knows the courts, and holds a case "from way back at the beginning of the game". She is both, at different ages: the pickpocket is her past, which is how she knows the Ragman's ways, and the law is what she chose after. Her name, her red hair, her tin of picks, her bust and her line "Nobody looks for girls like me" all carry over. What goes: the stolen black book, the coat check, the League's coat and the dais.

### 2.2 The recurring people

| Who | Wants | Fears | What changes |
|---|---|---|---|
| **Augie Sloane**, 41, ex-sergeant | To be the cop he quit being, without the badge: bring one boy home and make one honest act count in Harrow. | That nothing he does sticks: the captain walked, and fists and fire are all he has. His flaw is the flask. | He starts with fists and burns the evidence. He ends serving papers and carrying a writ, and still has to go through the glass himself. |
| **Dot Pruitt**, 21, Legal Aid clerk | Eddie home, and the Ragman's kind of paper made worthless in a court, so it can't be written again. | Going back into anybody's book. That the law is only for the Hill, and Augie's way is the only way. | She asks for help twice, then leads: Act 3 runs on her suit. She ends at the rail reading the judgment. |
| **Ida Pruitt**, 46, laundress | Her boy home. | Owing. Every knock on her door. | She stops paying and lets her daughter sue. |
| **Eddie Pruitt**, 11 | To go home. | Nothing on screen; he is found, not heard. | Never in a fight. Seen twice: the loft's close and the doorstep. |
| **Old Tuesday**, about 70, keeps the chalk under the Kessler Viaduct | The jungle left alone, and his tallies square. | The mark nobody draws. | He teaches Augie the marks in Act 1, refuses to go near what comes back in Act 3, and hands Joe Mercer his harmonica at the end. |
| **Lt. Abel Strand**, the Room 9 interrogator | To keep his precinct breathing under the Hill. | Standing next to Augie when the Hill falls on him. | Warns Augie off in Acts 2 and 3; files the last telling under a brass lamp. |
| **Rosa Quill**, bartender at the Gilded Bell | To sell what she hears and stay out of the wagon. | Coyle. | The Fence of Acts 2 and 3, and the one who hears Hale's money moving. |
| **Doc Hennessy**, morgue attendant | Names for the nameless dead. | That the river is getting cleaner. | Names Joe Mercer in Act 1; counts the drowned miners in Act 2. |
| **Sgt. Benny Lusk**, Augie's old partner | His pension and his three kids fed. | Choosing a side he can't take back. | On the Hill's envelope in Act 2 (Hard); in Act 3 (Hard) he wears the League's lamp pin and tries to book Augie on its complaint. |
| **Silas Fenn, the Ragman**, Act 1's boss | Every debt paid, in whatever the debtor has. | Nothing he says. | Dies laughing in his rags: the Hill keeps a copy. |
| **Mayor Ambrose Hale**, Act 2's boss | To endure: the mine, the office, the deep under the lake he answers to. | Dry land, and losing the November vote that keeps the Hill's money coming. | Goes under in his own flood and does not come up. |
| **Alderman Corwin Ashworth**, the villain | The bargain kept: Harrow standing and himself unchanged, paid for in people nobody looks for. | Being looked at. A public record with his name on it, which no money withdraws. | Hides behind his men for two acts; served, he steps behind his mirror; behind it he is put down in his own house. |
| **Matt Gorski**, chairman of the miners' Local 12, the union's candidate for mayor | Safe headings and a mayor who goes down the shaft. | That his men sell the vote for a week's scrip. | Beaten at his own rally; leads the sit-down strike. |
| **Harlan Dunne**, the company's man inside Local 12 | Hale's envelope and the local's chair. | Gorski winning. | The one bought union man ("mostly"). He brings the strikebreakers into the hall. |

### 2.3 Voices

Three sample lines each, in the game's voice: short declaratives, work and weather and money.

- **Augie.** "The police wrote him off. I used to be the police." / "Filing fee was four dollars. I had four dollars." / "Consider yourself served, Mr. Ashworth."
- **Dot.** "If he's lucky they'll teach him pockets, mister. I was lucky." / "You burned it? That was evidence." / "We do it by the books. Then nobody can unwrite it."
- **Ida.** "It's four dollars. It's what there is." / "Keep it, Mr. Sloane. I don't owe anybody now." / "Four dollars. It's what there was."
- **Old Tuesday.** "A cat means a kind lady. That one? Nobody draws that one." / "The boy drew it on my pillar. One I never taught him." / "That one's square."
- **Strand.** "From the top, Mr. Sloane. Slower this time." / "Raid at midnight, Sloane. Be somewhere else." / "The Hill doesn't get subpoenas. The Hill sends them."
- **Rosa.** "I sell drinks and I sell what I hear. Only one of them's watered." / "Shook the mayor's hand once. Like something out of the bottom of the icebox." / "Coyle's boys are on the city payroll now. Special police."
- **Doc.** "Third floater this month with no name and clean fingernails." / "Lake water in his lungs and coal on his hands. That's Number Nine." / "Coal door's open. You didn't get it from me."
- **Benny.** "Three kids, Augie. You got a flask." / "Sit down, Augie. Let's talk about your pension." / "It's a League complaint, Augie. It's legal now."
- **The Ragman.** "Come about a debt, Mr. Sloane?" / "You cost me a captain, Mr. Sloane. I've been carrying it." / "Burn it if you like. The Hill keeps a copy."
- **Hale.** "Harrow endures. Harrow improves. Harrow remembers its own." / "The lake gives, Mr. Sloane. The lake takes." / "I swim every November. Ask the papers."
- **Ashworth.** "Every city pays rent, Mr. Sloane. I only collect it." / "I'm afraid I can't be served here. I don't live here." / "The rent is always due."
- **Gorski.** "A mayor who's been down a shaft. That's the whole platform." / "Chair recognizes the gentleman from the Fourth. Former." / "Number Nine's breathing, mister. Mines don't breathe."
- **Dunne.** "Union business, Sloane. Members only." / "The company pays Friday. Gorski pays in speeches." / "Count the hands again, chairman."

### 2.4 The rest

The elites and street people keep their places and change only where a line below says so: Big Sal, the Peacoat, the Professor and Stanley Kowalczyk, Abe Sorkin, Bridget and Fritz Haller, June Lacey, Leon Hatch, Lottie Brandt (Act 1); Leland Coyle, Gus Vukovich, Emil Ostrow, Walt Pacek (Act 2); Recorder Penhallow, Honoria Vail, the night porter, Whistling Joe Mercer (Act 3).

## 3. The acts

### 3.0 What every act has, and what every run sees

Each act is twelve days, as now. The spine below is seen on every run and carries the plot alone; the pool, elite and street cases add pieces that each stand on their own.

| Slot | Act 1, On Account | Act 2, Number Nine | Act 3, By the Books |
|---|---|---|---|
| Cutscene in | the intro (5 panels) | Act 1's close and Act 2's call (6 panels) | Act 2's close and Act 3's call (6 panels) |
| Day 1, from the office | a cold open, 1 of 3 | Section Four | The Civic Improvement Ball |
| Day 4, the midpoint | The Jungle Under the Viaduct | Down Number Nine (new) | The Reading Room |
| Day 9, the eve (must be followed by day 11) | none: the boss's form is chosen by the run's flags, as now | Union Hall, the Night Before | Ashworth's Gate |
| Day 12, the boss | The Ragman's Loft, 1 of 3 forms | Sluice Gate Nine | Behind the Glass |
| What the spine alone tells | A boy taken for four dollars; the Ragman's debts; a mark nobody draws; the boy found; the notebook burned | The Hill bought the debts; the company buries men; the deep is wrong; the rally broken; the mayor floods his mine and the water doesn't touch him | The suit; Ashworth steps into a mirror; the rent roll and its working; the writ; the ritual; the judgment |

The eve is a second must-follow lead (rule 120 widened): it arrives on day 9 and never goes cold before day 11. Act 1 has none because its three boss forms already read how the run got there.

### 3.1 Act 1, On Account

**The boss.** Silas Fenn, the Ragman, owns the Flats through debt for Ashworth. The money he lends is the Trust's; the notes are written on the Trust's forms; the silver he collects goes up the Hill as "charity"; the children he marks go up the Hill too.

**Why the player wants him down, in play.**
- The intro: a boy taken for four dollars, the first thing the run shows.
- Every cold open puts his machine in the room: his collectors in the Pruitts' room, his lawyer at night court, Eddie's cap on his crew.
- The run's own people stand in his loft as Debtors (rule 146): whoever the player helped this act is on his books.
- From day 9 he pays for Augie's teeth (the calendar, as now), and every case closed from day 9 adds one sentence to its close: "Everybody said the same thing about the boy. The loft." (an `add` on *ragman_paying*).
- In the fight his first exchange is about the money. The case's opening line is his: "Come about a debt, Mr. Sloane?" Beat 1's line, when *Read the debts* fills, is his answer to the four dollars on the table: "Interest, Mr. Sloane. The boy's on account."

**The cold open.** One of three, unseen first (section 4.1). Each says that a boy was taken for a debt and shows one face of the Ragman's trade.

**The midpoint.** The Jungle Under the Viaduct. Eddie ran from the school and slept four nights at Tuesday's fire; the Ragman's men took him back, and a Packard waited at the end of the block with a gentleman in a gray homburg in it. Tuesday: "The boy drew it on my pillar. One I never taught him."

**The late case.** No fixed eve. The loft's form is chosen as now: the Roofs if the Ragman was warned, Sorkin's Vault with Sorkin's tickets, the Ledger Cage otherwise. The day-9 sentence above makes whatever case the run took last the one that pointed at the loft.

**The boss fight's beats** (all three forms; step names change, symbols and numbers stay):
1. The way in (the lofts, the vault door, or *Read the debts* first in the Cage), and *Read the debts*: the Debtors walk out, as now. The Ragman refuses the four dollars.
2. *The rag bales* (was *The wire cage*, *The tickets* or *The ledger's last page*): on fill Eddie and three other children are seen in the back of the loft, `person.eddie` among them, out of the fight and never touched.
3. *The black notebook* (was *Dot's page*), together with Defeat the Ragman: the notebook on the chain at his wrist. This is the thing snatched in the fight.
4. Out (the rag chute, the loft stairs, the fire escape), Eddie by the hand.

His dying line, typed in the close: "Burn it if you like. The Hill keeps a copy."

**The occult's share: a tease.** The chalk door with a man in it (Tuesday's pillar on every run; the water tower; Joe Mercer's palms), the gray homburg, and the notebook's writing in the cutscene. Nothing on screen moves that is not a man or a rat.

### 3.2 Act 2, Number Nine

**The boss.** Mayor Ambrose Hale runs City Hall and the Cut for Ashworth. The League paid for his campaigns; in return he keeps the police bought, pays his miners in scrip so they borrow from the Trust's paper, and drives Number Nine under the lake toward what Ashworth wants down there.

**Why the player wants him down, in play.**
- The act's call (cutscene): Dot's file box, forty miners' families on the Ragman's paper, bought by the Trust.
- Section Four (every run): four men under a fall, a company guard with orders to let nobody down, and Hale arriving for the photographers in wet shoes when the work is done.
- From day 5 Coyle's guns are "special police" on the city payroll and come into ordinary cases (the calendar, as now, renamed); from day 9 Hale's men are breaking strikers' heads.
- The eve (every run): his strikebreakers break up the union's rally for Gorski, under three portraits of Hale.
- The boss: he floods his own mine on his own men, and watches from inside the water.

**The cold open.** Section Four, moved from the pool (section 4.2). No enemies: the Fall hurts every turn until the set is shored, as built.

**The midpoint.** Down Number Nine (new). The deep shift has stopped coming up right. Augie rides the cage down with a miner's wife's question: where is her husband's pay going, and why does he dig in his sleep.

**The late case.** Union Hall, the Night Before (moved from the midpoint and rewritten): the rally for Gorski. Scabs and strikebreakers on the floor, Harlan Dunne counting hands for the company. Cracked or passed, the union sits down in Number Nine that night, and from then the gate's pin waits on the map for day 12.

**The boss fight's beats.** Section 7 has the water.
1. Hale on the gate's walkway, dry-suited men on the line behind him: "The lake gives, Mr. Sloane. The lake takes." Together: *To the valve wheel* and *The paymaster's books* (was *The payroll book*; an exhibit for Act 3).
2. *Close the gate* (was *Close it*). The water starts to drain.
3. Together: *Get the men out* (the striking miners leave; was *Who paid*) and *Defeat Mayor Hale*. His line: "I swim every November, Mr. Sloane."
4. Optional: *Cut the bell's line* (1 key), open until the divers' third haul (section 6.3).

**The occult's share: wrongness.** A fifth tapping under Section Four's pipe that is not one of the four. The deep shift humming, their lamps out, digging in their sleep. Blind white crawlers in the old workings. Chalk doors cut into stone under the lake that no miner cut. Hale's three portraits since 1849, Ostrow's 1889 plate of the last flood, and a mayor the water does not hurt. No one names any of it.

### 3.3 Act 3, By the Books

**The boss.** Alderman Corwin Ashworth, who runs the Hill and, through the Trust and the League, everything under it. Behind the glass he is the Landlord the build named; here the Landlord is a man and his house.

**Why the player wants him down, in play.**
- The act's call: the suit, the four dollars as its fee, and the papers with his name.
- The Ball (every run): served, he steps into a mirror and things come out of it.
- The Reading Room (every run): his rent roll holds the names the run met, the Ragman's marked children and Hale's drowned miners, each entered "paid".
- From day 5 the League knows Augie's face; from day 9 the lamps come down to Tar Street and the office passage reads "Chalk on Ida's door. The mark." (calendar adds, as now, rewritten). The roll has Eddie under "owing".
- The eve: his gate, his forty mirrors, his butler from Act 1, and the court's writ for "the body of Corwin Ashworth".

**The cold open.** The Civic Improvement Ball, served on Ashworth instead of Hale. The run's exhibits start *Serve the papers* (section 6.5).

**The midpoint.** The Reading Room: the League's books, produced under the court's order and laid out in the Athenaeum after hours. Dot reads them with Augie: the rent roll, and in its margins the working that opens the door.

**The late case.** Ashworth's Gate (was the elite Ashworth's Mirrors, moved to the eve): the writ, the gate, the gallery of forty hand mirrors, and the butler who burned the letter in Act 1.

**The boss fight's beats.** Section 6.4 gives the steps.
1. The cellar under the house, the big mirror, Ashworth in the glass: "You'll want the front door, Mr. Sloane. This one's mine." The ritual: one step for each component the run holds.
2. The mirror opens (a panel). Behind the glass, the same cellar reversed, its walls full of lit windows. Together: *Defeat Corwin Ashworth* and *Answer the windows*. His line: "Every city pays rent, Mr. Sloane. I only collect it."
3. *Back through the glass*. Augie's line: "Rent's paid. Nobody else goes in."

**The occult's share: open.** The mirror at the Ball, Tenants with one lit window for a face, Joe Mercer standing in the rain, lamps that light themselves, the forty-first voice, a house behind the glass. The League's servants carry light; the house's things are shadow, as built.

## 4. Every case

Each row says what the case reveals in a sentence or two that is true alone. No case's reveal depends on another case having been seen; where two cases touch the same fact, each says it in full in its own words, so a run that holds both reads it twice from two sides, and a run that holds one reads it once. "Exhibit" marks a flag Dot can use in Act 3 (section 6.5); "component" marks a ritual piece (section 6).

### 4.1 Act 1, On Account

| Case | Reveals | Change |
|---|---|---|
| **Somebody's Been in Their Room** (cold open; was *Her Room*) | The Ragman's collectors come back for Ida's mangle: he takes whatever a family has, and children "on account". The note under the floorboard is on the Harrow Savings & Trust's printed form. The landlady: "Kids work it off for him. The lucky ones learn pockets." | Room and steps as built; *The loose floorboard* finds Ida's note, not Dot's schedule. |
| **Night Court** (cold open) | June Lacey saw the collectors take a boy off Tar Street, and a gentleman in a good coat waiting in the back of a car. Dot is at the rail: she found the witness. | Dot stands at the rail, `person.dot`, no line in the fight; her line in the close. |
| **Fulton Street at Dawn** (cold open) | Dot's old crew has Eddie's cap. The Ragman's new ones are put to pockets in the Professor's school on Cable Street, and Eddie was there one day and "sent on". | *What Dot took* becomes *Whose cap*. |
| **The Jungle Under the Viaduct** (midpoint) | Eddie slept four nights at Tuesday's fire after running from the school. The Ragman's men took him back while a gentleman in a gray homburg waited in a Packard. The boy drew Tuesday a mark "nobody draws": a door with a man in it. | *Dot's bedroll* becomes *The boy's bedroll*. Optional *Learn the marks* stays (component: chalk). |
| **Down in the Wine Cellar** (A1-1, 1B) | Even the Hill's servants are in somebody's book: Bridget owes Fritz Haller, who wants a letter out of the Alderman's study. | Line edits only. |
| **Her Employer's Letter**: *Closing Time at the Anchor* / *The Ashworth Study* (A1-2) | The letter is in Ashworth's hand, sending the Flats account its Friday money: "F. to collect as usual." The Alderman pays the Ragman. Exhibit (*letter_found*). Burned, the ash still shows the Trust's crest. | The letter's subject changes from "silver up the Hill" to money down to the Flats. Optional cufflink stays (the brass lamp; Hesitate on the Ragman, as now). |
| **Chalk on the Water Tower** (A1-3, 3B) | Somebody chalks the door mark on the Kessler water tower, and men who sleep under it are gone by morning, boots left behind. | As built. Optional *Copy it into the notebook* stays (component: chalk). |
| **The Gray Homburg** (follow-up) | A gentleman's Packard with a city plate; crates of silver mirrors consigned "C.I.L., by hand"; a drowned man with chalked palms under the pier. | As built. |
| **A Clean Pair of Hands** (follow-up) | Doc names the floater Whistling Joe Mercer, a harmonica man from the jungle; the Ragman's people have been asking after his coat. | As built. |
| **Ninth Street Shakedown** (A1-6, 6B) | The hoods collect for the Ragman's paper: the vendor's week goes into the same book as everyone's. | Close line edit. |
| **Smoke Over Tar Street** (A1-7, 7B) | The building is the Trust's, and so is its fire insurance, paid up Monday. Lottie Brandt: "Ida paid Fenn every week for nine years. Then she was a day late." | Lottie's line changes; *fire_unanswered* stays. |
| **Sorkin Writes Everything Down** (A1-8, 8B) | The Ragman's silver goes to "a charity" that melts it for soup kitchens; his vault is under his loft. Exhibit (*sorkin_tickets*). | A1-8B's money line (the hook table). |
| **Big Sal's Back Office** (early elite) | Sal's ledger has every name on Tar Street, Ida Pruitt's among them: "E. Pruitt, on account. To the loft." Augie tears the page out. Exhibit (new flag *sal_page*). | Close line; new flag. |
| **Twelve Dollars and a Watch** (late elite) | A gentleman in a gray homburg paid the Peacoat for a night clerk's notes on men who go missing from the jungle. | As built. |
| **The School on Cable Street** (Hard elite) | Small coats on a row of pegs and nobody in them. The Professor: "The lucky ones stay with me. The others go up to the loft, and then up the Hill." Stanley walks out. | The pupils are shown only by their coats; the case's people are adults, as built. |
| **The Ragman's Loft** (boss, 3 forms) | Section 3.1. Eddie found; the notebook taken; "The Hill keeps a copy." Exhibit, always (*ragman_ledger*: the debts ledger, which Augie keeps; the notebook he burns). | Step names; close passage; new flag. |
| **The street, 8** | Each keeps its shape and adds one fact about debt in the Flats: the shell man pays the Ragman a cut (Shell Game); 40 Tar Street is Trust paper (Coal Cellar); Hale's posters on the drowned truck (Truck Off Pier Nine); the stevedores owe the same collector (Two Drunks); the drifter was the Ragman's runner once, years ago (Paddy Wagon, which loses the false "knew you at the Fourth"); pickers take a dead man's coat against his debt (Ragman's Cart); Carl at the new fire walked from a foreclosed farm (Coffee in the Jungle); the dips at shift change are the Professor's graduates (Dips on the Trolley). | Line edits. |

### 4.2 Act 2, Number Nine

The subway dig becomes the Hale Colliery. The Cut keeps its painting (timber, derricks, lamps on wires, a shaft mouth); the Crown Line becomes the Number Nine seam; Sandhogs Local 12 becomes the miners' Local 12 and the Sandhog kind becomes the **Miner**, the same painting. Coyle's rye stays: it comes in under Hale Coal on the colliery's barges, and his guns are Hale's strikebreakers.

| Case | Reveals | Change |
|---|---|---|
| **Section Four** (cold open; was a pool lead) | The company left four men under a fall and posted a guard to call it God. Under the four men's tapping, a fifth, deeper, that answers. Hale arrives for the photographers when the work is done, in wet shoes. | Moved to day 1; no enemies, as built; its cold consequence goes (a cold open is always followed). `person.hale` at the end. |
| **Down Number Nine** (midpoint, new) | The deep shift is paid double and comes up wrong: they hum, their lamps are out, they dig in their sleep. The seam has broken into old dressed stone under the lake, cut with the chalk door. Blind white crawlers in the old workings. | New case on a new plate (`bg/case/number_nine`). Enemies: the Deep Shift (new), Pale Crawlers (moved from Act 3), a Miner who can be talked up the ladder. |
| **Union Hall, the Night Before** (eve; was the midpoint) | The union runs Gorski for mayor. Scabs and strikebreakers work the floor while Dunne counts hands for the company, under three Hales: "Family resemblance." The rally ends in a sit-down strike in Number Nine. | Moved to day 9; enemies become Scabs (new), Torpedoes and Dunne (his own painting); the Picket Captain leaves the enemy list. Optional *The lamp on the floor* stays: a League lamp pin, paying something small at once and counted as an exhibit at the Ball. |
| **Sluice Gate Nine** (boss) | Section 3.2 and section 7. Exhibit, always (*paymaster_books*). Component, optional: the bell. | Boss is Hale; Dunne's case goes. |
| **Crates Off the *Molly B.*** (A2-1, 1B) | Coyle's rye comes in under coal on Hale Coal barges, and the colliery's own rail spur carries it. | Stencil and close edits. |
| **The Steward's Report** (A2-2; was *The Steward in the Footing*) | Walt Pacek reported Number Nine driving under the lake "past anything on the survey", and went missing that week. *survey_read* now starts the boss's valve wheel only. | Rename; lines; the Spur form it fed is cut. |
| **Rosa Hears Things** (A2-3, 3B) | Coyle's bookkeeper: the city pays Coyle's guns as "special police", twice what a strikebreaker costs. Hale on the radio: "Harrow endures." Exhibit (*payroll_figure*). | Line edits. |
| **The Hill Account** (A2-4) | Coyle's money goes up the Hill, signed "C. Ashworth, for the C.I.L.", and comes back down as the Committee to Re-elect Hale. The League paid for the mayor. Exhibit (new flag *hill_signature*). | Close line; new flag. |
| **Glass Plates** (follow-up of A2-2) | Ostrow photographs every heading for the mine inspector. His 1889 plate shows the last flood of Number Nine, forty drowned, and the mayor's "grandfather" standing dry at the gate. Exhibit (*plates_read*). | Line edits. |
| **Last Call at the Gilded Bell** (pool; was the cold open) | A raid over a missed envelope: Coyle was late paying Hale's campaign, and Benny is at the front door to see he remembers. | Becomes a pool lead; Dot's step becomes *Coyle's back office* (lens or lips). |
| **The Deacon's Furnace** (early elite) | Coyle burns his books before the Treasury comes; the pages that survive say "rye down, money up the Hill, back to City Hall". | Close line. |
| **Pour Night** (late elite) | Gus pours a concrete seal across Number Nine's old workings tonight, with three men who talked to the inspector behind it. | Footings become the seal; steps as built. |
| **Benny's Envelope** (Hard elite) | The envelope with Augie's name was filled by Hale's committee. "Three kids, Augie." | Close line. |
| **The street, 8** | The Policy Writer (the numbers pay out in scrip); The Pit Mouth (was *Tunnel Mouth*: crates up the colliery shaft); Rye Under the Bread; The Wake at the Anchor (a miner dead of bathtub gin, in the Trust's debt); The Raid Wagon; The Bag Man (Friday's bag goes to the Re-elect office); Coffee on the Picket Line (scabs took the strikers' coffee; the old miner gets his own figure); Rye on the Trolley. | Line edits; *Tunnel Mouth* renamed. |

### 4.3 Act 3, By the Books

Hale is dead, so every Act 3 line that names him as the one hand since 1849 names Ashworth, and the League's chooser is the League's chairman. The Landlord's things (the Tenants, Guests from Below) stay as built.

| Case | Reveals | Change |
|---|---|---|
| **The Civic Improvement Ball** (cold open) | Served, Ashworth reads the papers, smiles, and steps into the ballroom mirror: "I'm afraid I can't be served here, Mr. Sloane. I don't live here." The chandeliers die and Tenants come out of the glass. | Served on Ashworth (his own figure at the mirror, then gone into it); *Serve the subpoena* becomes *Serve the papers* and reads the exhibits. |
| **The Reading Room** (midpoint) | The League's books, produced under the court's order: the rent roll. Names the run knows are in it (the Ragman's marked children as "F., delivered"; Number Nine's drowned as "paid"; Joe Mercer on page nine), and Eddie Pruitt under "owing". In the margins, the working that opens a door. Component, always. | The books arrive under the court's order instead of Dot's message, and Dot reads them with Augie; the night porter fights as the League's Usher, as built. *A reason to trust* becomes *The court's order* (lips). Optional *Page nine* stays (Joe named; pays small). |
| **Ashworth's Gate** (eve; was the elite *Ashworth's Mirrors*) | The court's writ of attachment for "the body of Corwin Ashworth". His butler from Act 1 keeps the gate; the gallery's forty hand mirrors (Sorkin's, over six years) are forty small doors, and things come out of each until they break. Component if the run holds fewer than three. | Re-tiered from elite to the eve; Ashworth is absent (he is behind his glass); the Butler leads the house's men. *letter_found* and *letter_burned* move to the boss's opener. |
| **Behind the Glass** (boss; was *Under Crown Hill*) | Section 3.3 and section 6.4. | One form; the Spur, Hale's Shadow, *Talk Dot down* and the Long Night are cut. |
| **The Man in the Rain** (A3-1, 1B) | Whistling Joe Mercer is back under the Viaduct in rain that falls nowhere else. Say his name and he walks to Tuesday's fire; put him down and Tuesday leaves his tally standing. Component: chalk (his palms). | As built. |
| **The Lamplighters' Round** (A3-2, 2B) | The League has put a new gas lamp at the Kessler yards; the last time Harrow lit a new lamp, the jungle was empty by spring. Component: candle (the lamplighter's taper). | As built. |
| **Stop Press** (A3-3) | The *Ledger* has set eleven paupers' obituaries a day early, on copy sent down from the Hill. Component: book (the column of names, in lead). | As built. |
| **Every Death in Harrow** (early elite; was Hard) | The County Recorder's Octobers since 1849, every pauper's cause of death in one hand: Ashworth's. Component: book. | Moved from Hard to early; "Ambrose Hale, every October" becomes "C. Ashworth". |
| **The Athenaeum Choir** (late elite) | Forty voices on the society page and a forty-first in the rotunda. Component: the chant (the hymn, learned from the choristers). | As built. |
| **Night Court, Again** (Hard elite, new) | Benny Lusk, a brass lamp on his lapel, tries to arraign Augie on the League's complaint before a judge who isn't there. Component: silver (Benny's badge, polished like a mirror). | New case on the Night Court plate; Benny's own figure. |
| **The street, 8** | The Shell Game (the pea is silver: component silver); Rats in the Coal Cellar (rats fleeing something long and white, back toward Number Nine: component candle, the super's stub); A Truck Off Pier Nine (a laundry truck bound up the Hill with no linen aboard, only a hamper of League silver: component silver); Two Drunks Swinging (League ushers drinking a pauper's burial money: component bell, their mourning bell); The Paddy Wagon (a drifter with a chalked hand: component chalk); The Dead Cart (the League pays a dollar a body: component candle, the wake candle); Coffee in the Jungle (a faceless thing at Tuesday's fire, humming: component chant); The Last Car Up the Hill (the motorman rings his bell twice at the bottom: component bell). | Line edits; components added. |

### 4.4 What a second and a tenth run still find

- **A second run** meets another Act 1 cold open, another route through the wine cellar's letter, other elites' reveals (the gray homburg's pay, Ida's page in Sal's ledger), a different set of components and so a different ritual and a different fight behind the glass, a different shelf of exhibits on Dot's desk, and Room 9's first scenes.
- **A tenth run** still finds what only some runs reach: the Hard elites (the School's empty coats, Benny's envelope, Night Court again); the bell from Number Nine carried into Act 3; all six kinds of component across its runs, each with its own answer behind the glass; the taken walking home at dawn (the chalk door drawn); Joe's two last images; Lottie's name in the column when her fire went unanswered; the letter burned or found, which changes Ashworth's first move behind the glass; Strand saying things Augie never told him; and Tuesday's last tally.

## 5. The cutscenes

Each is a run of painted 16:9 panels with a line or two under each, in the intro's format (`Prologue.tsx`: about 3 s a panel, a click moves on, Esc skips to the end). Between acts the order is: the boss's last step fills, the rewards, the heal (full on Regular, 80% of missing HP on Hard), the closing panels, the act card (the next act's name and painting), the opening panels, then the next act's office with the cold open on the wall map as day 1's only lead. No fight follows a boss.

"Kept" is a panel already painted in `final/B`; "repaint" changes a painted one; "new" is to paint.

### 5.1 Before Act 1: the intro

The freeze on the cold open's first frame and the black beat ("Start with the four dollars.") stay as built.

| # | Picture | Line |
|---|---|---|
| 1 | Harrow from the lake at dusk, Hale's posters on the warehouses. `panel.intro.city`, kept. | Harrow, 1931. Hale's face on every wall. Men in every boxcar. |
| 2 | Ida's cracked hands untying four dollars from a knotted handkerchief. `panel.intro.four_dollars`, kept. | Ida Pruitt owed the Ragman four dollars. She had it a day late. |
| 3 | A tenement doorway, a boy's cap on a nail, an empty cot made up small. `panel.intro.eddie`, new. | He took her boy Eddie instead. On account. |
| 4 | Dot on Augie's landing, red hair, tweed coat, a satchel of carbons. `panel.intro.dot`, repaint. | Her girl Dot clerks for Legal Aid. The law called it a private debt. |
| 5 | Augie on the stairs down to Cable Street. `panel.intro.stairs`, kept. | The police wrote him off. I used to be the police. |

### 5.2 Between Acts 1 and 2

Closing Act 1:

| # | Picture | Line |
|---|---|---|
| 1 | The loft after the fight: rag lines, the Ragman's coat of coats empty on the boards, Augie under the skylight with a small black notebook open. New. | The Ragman's notebook. Names I knew from Tar Street. |
| 2 | The page close: neat names in a clerk's hand, and beside some of them a scrawl that will not hold still. Painted so the scrawl is hard to look at (blurred doubled lines, the eye slides off). New. | Beside some of them, writing that hurt to look at. I stopped looking. |
| 3 | Augie's lighter under the notebook's corner, the flame taking the page, the scrawl last to burn. New. | It took a long time to catch. |
| 4 | Ida on her landing with Eddie held against her apron; Augie two steps down, holding out four dollars. New. | Ida: "Keep it, Mr. Sloane. I don't owe anybody now." |

Opening Act 2 (after the act card, NUMBER NINE):

| # | Picture | Line |
|---|---|---|
| 5 | The office at night, rain on the glass, four dollars on the blotter, Dot setting down a file box. New. | Dot: "Forty miners' families were on the Ragman's paper, Mr. Sloane. The Trust bought it." |
| 6 | The Hale Colliery's headframe against the lake at night, a HALE AGAIN poster on the lamp house, men crowded at the shaft. New. | Section Four came down this morning on four men. The company calls it God. |

### 5.3 Between Acts 2 and 3

Closing Act 2:

| # | Picture | Line |
|---|---|---|
| 1 | The flooded gallery, black water to the timbers; Hale's silver head going under, calm, eyes open; a brass diving helmet rising behind. New. | Hale went under like a man going home. He never came up. |
| 2 | The *Ledger*'s front page. `panel.ledger`, kept; the headline in code: MAYOR HALE LOST IN COLLIERY FLOOD. | The papers said heart failure. In the water. |

Opening Act 3 (after the act card, BY THE BOOKS):

| # | Picture | Line |
|---|---|---|
| 3 | The office, morning; Dot behind Augie's desk with law books open; Augie with a bandaged hand in the doorway. New. | Dot: "There's a whole legal system, Mr. Sloane. A civil suit. Discovery. A subpoena." |
| 4 | The desk from above: the run's exhibits laid out (Ashworth's letter, Sal's page, Sorkin's tickets, Ostrow's plates, the paymaster's books, the Hill signature), drawn in code from the run's flags on a painted desk. New (the desk); the exhibits are props. | Dot: "Mama's four dollars is a case from the beginning. Pruitt against the Trust. We do it by the books." |
| 5 | A courthouse clerk's counter, a stamp coming down, Augie's hand leaving four worn bills. New. | Filing fee was four dollars. I had four dollars. |
| 6 | Crown Hill's gas lamps climbing the switchback; papers folded in Augie's coat. New. | The papers named Corwin Ashworth. He'd be at the League's ball Saturday. |

Panel 4 is the owner's dungeon-master principle made visible: whatever evidence this run gathered is the evidence. Two exhibits are always on it (the Ragman's ledger and the paymaster's books, both from bosses), so the desk is never bare. With *letter_burned*, the letter's ash is on the desk in a saucer.

### 5.4 The ending

After *Back through the glass* fills, no rewards (as built, R9), then:

| # | Picture | Line |
|---|---|---|
| 1 | The *Ledger*. `panel.ledger`, kept; headline in code: TRUST CHAIRMAN MISSING · BOOKS TO COURT. | none |
| 2 | A courtroom: Dot at the rail with a paper, the bench above, a clerk counting bills. New. | Dot: "Pruitt against the Trust. Judgment for the plaintiff. Four dollars, and costs." |
| 3 | A Tar Street doorstep: Ida with four dollars in her hand, Eddie on the step, Dot beside them. `panel.doorstep_home`, repaint (Eddie added; Ida, not Dot, holds the bills). | Ida: "Four dollars. It's what there was." |
| 4a | With the chalk used at the mirror: dawn on Crown Hill, people with clean palms walking down the switchback, the Ashworth house dark. New. | none |
| 4b | Without it: the Ashworth house at dawn, every window dark. New (or 4a's plate with nobody on the road). | none |
| 5 | Under the Viaduct: Tuesday hands a harmonica to a man in a washed-out coat (`panel.last_image`), or sits alone with it if Joe was put down (`panel.last_image_alone`). Kept, both. | none |

Then Room 9's win, as built.

Cut: `panel.doorstep_shut`. The Ball's wordless panel (`panel.ball`, the chandeliers dying) is kept; if Hale is painted in it, it is repainted with Ashworth at the mirror.

## 6. The ritual

### 6.1 The components

Six kinds, about twenty places to find them, so no two runs need hold the same set. Each kind is a step at the mirror with its own symbol, and each answers one of Ashworth's weapons behind the glass.

| Kind | What Augie does at the mirror | Step's symbol | Behind the glass it | Found in |
|---|---|---|---|---|
| **The bell** | rings it | boot | silences the house: no Tenant arrives, and those in the room leave when it rings | Act 2 boss's optional (the drowned bell); A3 Last Car Up the Hill (the motorman's bell); A3 Two Drunks Swinging (the ushers' mourning bell) |
| **The candle** | lights it | lens | lights the dark: Ashworth's *In the Dark* (18 Block) does nothing | A3 Lamplighters' Round (the taper); A3 Dead Cart (the wake candle); A3 Rats in the Coal Cellar (the super's stub) |
| **The chant** | says it | lips | turns his hymn: *Rent Collected* (+2 Grit on him) does nothing | A3 Athenaeum Choir (elite); the Reading Room (the margin); A3 Coffee in the Jungle (what the thing at the fire hums) |
| **The book** | reads the names | book | answers the windows: *Rent Due* (he heals 12 from them) does nothing | A3 Every Death (elite: the October ledger); A3 Stop Press (the column in lead); the Reading Room (the roll) |
| **The chalk** | draws the door | book or key | leaves a way back: *Back through the glass* starts full, and the ending shows the taken walking home (5.4, 4a) | Act 1 Jungle's *Learn the marks* or Water Tower's *Copy it*; A3 Man in the Rain (Joe's palms); A3 Paddy Wagon (the drifter's hand) |
| **The silver** | holds it up | key | shows him himself: *Show You Yourself* (2 Shaken, 2 Exposed) lands on him | Ashworth's Gate (eve: the one unbroken hand mirror); A3 Shell Game (the pea); A3 Truck Off Pier Nine (a hamper of League silver); Night Court, Again (Hard elite: Benny's badge) |

### 6.2 How a run always ends with three or four

The game deals components the way a dungeon master does: what the run took turns out to be what it needed. A run holds its pieces in a list (`ritual: Kind[]`), shown on Augie's blotter in the Act 3 office where the four dollars lay.

1. Pieces from Acts 1 and 2 count: the chalk (an Act 1 optional) and the bell (Act 2's boss optional).
2. **Cap:** a run never holds more than four. A case that would give a fifth pays 15 gold instead.
3. **Never a duplicate:** a case gives the first of its kinds the run lacks; with none, it pays 15 gold.
4. **The midpoint always gives one** (the chant or the book).
5. **An elite always gives one** ("elites are more likely to have things").
6. **A pool or street case gives one every other time:** it gives when the last pool or street case closed this act did not.
7. **The eve gives one if the run holds fewer than three.**
8. **Dot's floor:** if the run reaches the boss with fewer than three (rules 4 to 7 leave no path to it; this is the guard), Dot puts the League's roll in Augie's hand at the cellar door: the book, or the run's first missing kind.

Worst case, checked by hand: days 2 to 11 are ten days, so a run that takes all four days off still follows six leads: the midpoint, the eve and four others. With no elites and no earlier pieces, the midpoint gives one and the every-other rule gives two of the four (the act's first pool or street case always gives), so the run holds three before the eve. A run that follows fewer pool cases follows more elites, and each of those gives one. A run that chases elites and earlier optionals reaches four by about day 8 and is paid gold after.

A lead whose case would give a piece shows that piece's icon on its pin and card (the pay row, BRIEF 5.7's lead tag), so a player can steer toward a ritual that suits the deck: a lips deck wants the chant, a boot deck the bell.

### 6.3 Where the reading comes from

The Reading Room (every run) is where the player learns there is a ritual. Dot reads the roll's margin aloud in the close: "A bell. A candle. The words. The names. A door in chalk. Silver to show him himself. It says three will do." The margin lists all six in cramped hand; the client lights the ones this run holds and leaves the others as faint ink, so the list always reads as the run's own. Its close adds the run's count: "We had two. We'd need one more." or "We had them."

The bell's thread starts in Act 2: Number Nine broke into an old chamber under the lake where a bronze bell lay, and Hale's divers are hauling it up during the flood for Ashworth. *Cut the bell's line* (1 key) is open in the boss fight until the divers' third haul; filled, the bell sinks into the gallery where Augie can reach it after, and goes on the blotter. Unfilled, it goes up the line, and Act 3's Ball shows it on a stand by the ballroom mirror.

### 6.4 The last fight

**Behind the Glass**, at the Ashworth house, in the cellar (`bg/case/under_crown_hill`, kept and renamed in place).

*Beat 1, before the mirror.* The house's men: the Butler and two Ushers, and Tenants through the glass on the last wave. Ashworth is in the glass, acting as the Scene, as the Landlord did: *Leans Closer* (7 to Augie) and *A Tenant Steps Out*. Opening: "You'll want the front door, Mr. Sloane. This one's mine."

The ritual is one step per piece the run holds, together, eight symbols in all whatever the count: three pieces ask 3, 3 and 2; four ask 2 each. Each step shows its piece's picture and asks its kind's symbol. When the last fills, the mirror opens (a panel, `panel.mirror_open`, new), the room's men stay behind, and Augie steps through.

*Beat 2, behind the glass.* The same cellar mirrored (the existing reverse shot), its walls lit with windows. Together: *Defeat Corwin Ashworth* (first pass 260 HP, the run's boss band) and *Answer the windows* (5 of book or lips). His line: "Every city pays rent, Mr. Sloane. I only collect it."

Ashworth's pattern behind the glass, first pass: *Glass Edge* (14), *Show You Yourself* (2 Shaken, 2 Exposed), *In the Dark* (18 Block), *Rent Due* (heal 12), *Rent Collected* (+2 Grit), *The House Calls* (a Tenant, up to 2), cycling. Each piece held swaps one of them for nothing, or for its reverse (the silver), by rule 139's flag swap. With *letter_found* his first action is Hesitate; with *letter_burned* he starts with 2 Grit (both as the old Ashworth elite read them).

*Beat 3. Back through the glass* (4 of key or boot), starts full with the chalk. Augie's line: "Rent's paid. Nobody else goes in."

**What the number changes.** The ask before the mirror is the same eight symbols for three pieces or four, so a fourth piece never costs. Behind the glass it removes one more of five weapons: with three he keeps three, with four he keeps two (or, with the chalk among them, the way back is already drawn). Measured first: the fight's length at three pieces against four.

**What the kind changes.** Which symbols the ritual asks (the deck's fit), and which of Ashworth's weapons remain: a run without the candle fights through his Block; without the bell, through Tenants; without the book, through his heals. Two runs with three pieces each can meet two different fights.

### 6.5 The exhibits: evidence that matters at the Ball

Dot's line "gather your evidence" is a rule. *Serve the papers* at the Ball asks 6 of boot or lips and starts with 1 for each exhibit the run holds beyond the two every run has (the Ragman's ledger and the paymaster's books), up to 3. The exhibits: *letter_found*, *sal_page*, *sorkin_tickets*, *payroll_figure*, *hill_signature*, *plates_read*, *survey_read*, and *lapel_lamp* (the doorman bows him in, as built). They are the props on Dot's desk in the cutscene (5.3, panel 4).

## 7. Act 2's water

**Why it floods.** Number Nine runs under the lake. Its old drainage adit from the 1889 workings ends at Sluice Gate Nine, a lake gate built to let the mine's water out. After the Union Hall rally the union sits down in Number Nine. Hale comes down and opens the gate the wrong way: the lake comes in. It drowns the strike, drowns the paymaster's books, and drowns again the old chamber the deep shift broke into, while his divers bring up the one thing in it Ashworth wants. He has done it before: Ostrow's 1889 plate shows the last flood, forty men, and the same face dry at the gate.

**Why it hurts everyone but Hale and the divers.** It is lake water in November, black with coal, full of timber, and something comes in with it from the old chamber. It hurts any man standing in it. The divers are sealed in standard dress: brass helmets, canvas suits, lead boots, air hoses up to the walkway. They carry no weapon; they haul. Hale belongs to it.

**The rule.** The Scene is the water. Its level is the rival meter that only Hale fills (*Open the Gate*, as built for Dunne).

| | Who it hurts, each enemy turn | Amount, first pass |
|---|---|---|
| *The Flood* (rising) | Augie and every enemy except Hale and the divers | 3 + 2 a level to Augie; 4 + 2 a level to each enemy |
| *Draining* (after *Close the gate*) | every enemy except Hale and the divers; not Augie | 4 to each enemy |

This makes the water a choice, not a tax. Rising, it costs Augie and also thins Coyle's guns and the Deep Shift; closing the gate early saves his health and gives up the help. Draining, it is the player's ally.

**Who is in the room.** Hale; two Divers (new kind, unarmed: *Haul*, which advances the bell's line, and *Hold Fast*, Block on themselves; they leave after their third haul); the Deep Shift coming up out of the water (*Men in the Water*, up to 1, as built for Dunne's Sandhog, now the new kind); striking Miners who leave when *Get the men out* fills; Coyle's guns down the catwalk when the room is cleared (as built).

**How an attentive player reads Hale as not human before anyone says so.**
1. **Before the fight.** Three portraits since 1849 at the Union Hall ("Family resemblance", every run). Ostrow's 1889 plate of the same face dry at the flooded gate (Glass Plates). Wet shoes at Section Four (every run). Rosa: "Shook the mayor's hand once. Like something out of the bottom of the icebox." The radio: "I swim every November." Each has a dull explanation said in the scene.
2. **In the picture.** Everyone else the water spares is in a brass helmet. Hale stands in it to the chest in a gray suit, hat dry, talking as if on a dais. The drawn water covers every figure (as built); his figure alone has no wet line and makes no splash when hit.
3. **In the numbers.** On every flood tick each enemy's health drops with a splash number. Hale's never does, turn after turn. Under him, where statuses sit, is one mark from the first tick: a webbed hand, no count. Its tooltip says only "The water doesn't touch him." Nothing else names it.
4. **After.** Only the closing passage says it: "Hale went under like a man going home. He never came up."

**Engine.** Two small changes. A Scene attack whose target is "every enemy without the mark" (a selector over the rule 65 `allEnemies`). And the mark itself: a permanent, countless trait drawn in the status row with a tooltip (`waterproof`), on Hale and on the Divers. It is not a fifth status, so rule 78's four stay four. The owner's word was "amphibious status"; on screen it is drawn where statuses are and reads as one, without joining the closed set.

## 8. What must change in what is built

### 8.1 Rules and engine (each small)

| Change | Where | Size |
|---|---|---|
| Between acts: rewards, heal (Regular full; Hard 80% of missing), closing panels, act card, opening panels, the next act's office with the cold open as day 1's only lead. No fight follows a boss. | `rewards.ts` `bossHealMissing`; `days.ts:59`; rules 101, 107, 133, 150; `ActDef` gains `cutscene: { close, open }`, each a list of `EndingSlot` (flag-chosen panels, the shape the ending already uses); a client screen reusing `Prologue.tsx`'s panel player. | Small. Acts 2 and 3 were sized on the 75% heal and need measuring again. |
| The eve: a second must-follow lead on day 9, open through day 11. | `ActDef.eve`; rule 120 widened; Acts 2 and 3 only. | Small. |
| The ritual: `ritual: Kind[]` in run state; the dealing rule (6.2) as one pure function of the case and the run; the boss's first beat built from the list; the piece's swaps by flag (rule 139); the blotter prop and the pin icon. | core run state, content Act 3, client office and pins. | Medium, the largest item. |
| Exhibits: a start progress that counts a set of flags, capped. | `startProgress` on *Serve the papers*. | Small. |
| The water: a Scene target "every enemy without the mark", and the `waterproof` mark drawn in the status row with a tooltip. | `ops.ts` selector; enemy trait; client status row. | Small. |
| Optional steps: each pays something small at once: 10 to 15 gold, one more card to choose from, a heal of 5, or a hot tip (an elite lead that must be followed tomorrow or is gone), drawn at random per step, plus its flag where it has one. Its tooltip shows a small wrapped parcel, not the prize. "The case never needs it", "The story remembers this." and "Nothing in the game reads it yet." go; rule 41's glossary says an optional step "pays something small". | `band.ts:235`; `symbols.ts:381`; wiki `pages.ts:454`; `Margin.tsx:38`; rule 41; each optional's `reward`. | Small. |
| Study and Rest in the office in every act. | `harrow.ts` (`rest: "cot"`, `study: "desk"` for Acts 2 and 3); `Study.tsx` `STUDY_ROOM`; the day-off lines (8.2). | Small (audit 2.3 lists every touch). |
| Act 1's day-9 sentence ("Everybody said the same thing about the boy. The loft."). | an `add` on *ragman_paying* in each Act 1 case story. | Small. |

### 8.2 Content and words

- **Act 1 (about 25 passages, 3 step names, 2 flags).** The Dot lines become Eddie lines (cold opens, Jungle, Sal, Lottie, Sorkin's 8B, the boss); the loft's steps (*The rag bales*, *The black notebook*); new flags *sal_page*, *ragman_ledger*; Dot at Night Court's rail; Dot's telephone joins the channels ("The telephone. Dot, from the Legal Aid office:"). The days off: Rest "I slept on the cot under the map, with my shoes on." (kept); Study "A pot of coffee, the notebook, and the lamp until two." (kept).
- **Act 2 (most of its 40 passages and 20 leads).** The dig becomes the colliery; Section Four becomes the cold open; *Down Number Nine* is new; the Union Hall moves to the eve and is rewritten around Gorski, Dunne and the scabs; the boss is rebuilt around Hale; the Steward is renamed; Last Call becomes a pool lead; *hill_signature* and *paymaster_books* are new; the calendar's day 5 is "Coyle's men are special police" and day 9 "Hale's men are breaking strikers' heads". Days off: Rest "I slept on the cot with a chair under the doorknob. Coyle's car stayed till dawn."; Study "Dot brought the colliery's safety reports. We read them under the lamp till two."
- **Act 3 (about 30 passages).** Hale becomes Ashworth where the one hand since 1849 is named; the Ball serves Ashworth; Ashworth's Mirrors becomes the eve; Every Death moves to early; *Night Court, Again* is new (Hard); the boss is rebuilt; sixteen cases carry a piece; the calendar's day 9 adds "Chalk on Ida's door. The mark." Days off: Rest "I slept on the cot. The lamp outside lit itself at six."; Study "Dot read me the League's minutes till the lamp outside went out." Rosa's Fence line stays.
- **Enemies.** New kinds: the Diver, the Deep Shift, the Scab. Moved: Hale to Act 2 (his Act 3 numbers rescaled to Act 2's boss band, Dunne's 210 as the start), the Pale Crawler to Act 2, Ashworth to Act 3's boss (from elite). Dunne stays as the Union Hall's company man on his own painting. Cut: Hale's Shadow, the Landlord as a separate Scene (Ashworth in the glass replaces it), the Picket Captain as an enemy (the union is on the right side; his painting stands among the union men in the hall).
- **Room 9.** *Another Dollar* retitled *On Account* (the hook table); *Stop Telling It With the Mayor In It* becomes "End it on the Ragman, Augie. Everybody likes the Ragman for it." The rest stay.
- **The bible.** `02-story.md` §1, §2, §5, §6, §7 and §10 are rewritten from this file; `run-whole.md` §1 (the book's path and Dot's arc) is replaced by sections 1 to 3 here; `office-and-city.md` §2 and §5 follow 8.1.

### 8.3 Pictures

Every person keeps one picture and every picture one person (the audit's section 4 fixes are adopted: recast or rename at no art cost wherever a name sits on another kind's painting).

| | Images |
|---|---|
| New enemy kinds: the Diver, the Deep Shift, the Scab, 3 poses each | 9 |
| The Ragman's runner, his own figure (audit 4) | 3 |
| Ashworth as a boss: two more poses on his three | 2 |
| People: `person.eddie`; `person.dot` repainted (red hair, tweed, satchel); the old miner | 3 |
| Panels: `intro.eddie`; `intro.dot` repainted; the notebook; the page; the lighter; Ida's landing; Dot's file box; the pithead; Hale going under; Dot's law books; the exhibits desk; the clerk's counter; the Hill's lamps; `mirror_open`; the courtroom; `doorstep_home` repainted; dawn on the Hill, two ways | 18 |
| Plate: `bg/case/number_nine` | 1 |
| The six pieces, small props for the blotter and the steps | 6 |
| **Total** | **42** (36 if the pieces are drawn in code) |

Retired: `person.dot_league`, `panel.doorstep_shut`, `dayoff.library`, Hale's Shadow (derived). Kept and moved: `char.hale` (Act 2), `char.dunne` (the Union Hall), `char.pale_crawler` (Act 2), `char.ashworth` (Act 3's boss), `char.butler` (the eve), `char.benny` (Act 3's Hard elite).

### 8.4 What to cut to keep it small

- No eve in Act 1; its three boss forms already answer how the run got there.
- One boss form in Act 3.
- Street cases change words and gain pieces, never mechanics.
- The ending's dawn panel can be one picture with two lines instead of two pictures.
- The exhibits desk can be drawn in code on the office painting instead of a new panel.
- *Night Court, Again* can wait; Act 3 Hard has two elites until it lands.
- Act 2's opening panel 6 can be the Cut's district plate with its line.

With all of these, the new pictures fall to about 30.

## 9. Where the owner's examples were changed, and why

- **The four dollars are kept,** against "the $4 is the problem": the problem was the fee, and as a debt the number fits a story played straight and keeps the title (see The hook).
- **The Union Hall's candidate runs for mayor.** The owner's sentence can read as a union election or as the union's candidate in the city election. The mayor's race joins the rally straight to the mayor, which is what "leads directly into the final confrontation" asks.
- **Act 2's boss is the mayor who owns the mine,** joining the owner's "mine owner" and "this should probably be the mayor" in one man.
- **Dot is both** the build's pickpocket (her past) and the owner's legal ally (her present), so her bust, her line and her lockpicks carry over.
- **The missing child is Dot's brother,** and he comes home at the end of Act 1. The owner's "you capped off one problem but now there's another problem" asks for a close each act; the roll's "owing" brings Eddie back into danger in Act 3 without undoing that close.
- **The puppet master has a name, Ashworth,** because Act 1 already plants him (the homburg, the letter, the Peacoat's pay, the C.I.L.). The owner did not name him.
- **The flood hurts Augie while it rises,** reading "when it's draining it shouldn't hurt you anymore" as implying it does before.
- **"Amphibious status"** is a mark drawn in the status row, not a fifth status, so the closed set of four stays.
- **Children are seen only by implication:** a cap on a nail, coats on pegs, four small figures behind the bales who are never in a fight. The owner: "We don't have to go hard on the child abuse themes."
