# Her Mark: the facts the story needs, and where a player gets each now

The rewrite under `VOICE.md` took words off the game, so a fact a cut line carried must now reach the player some other way, or be given up on purpose. This page lists every fact the story needs and where a player now gets it. It joins two sources: the bible's facts and story checks (`yard/games/four-dollars/bible/story.ts`: its `facts`, each boss's `why`, the spine's `must` and its turn), and the five sections' facts files (`sections/<section>.facts.md`), which go case by case. Where they disagree, the ruling is here. A key is a row of `words.json`; "picture" means a painting or a drawn state in `BUILD-WORDS.md`'s list.

"Every run" means a run that reaches that point of the act; "once a profile" means the intro panels, which a profile sees in full once; "some runs" means a case a run may not follow.

## The spine: what every run must have

The bible's `must` list, each boss's reasons, and the turn. Every one still reaches every run that gets that far.

| Fact (bible id) | Where a player gets it now | When |
|---|---|---|
| Augie was the witness on Ida's note (`augie-witness`, must) | Intro panel 4: the note's foot painted large, «Witness: A. Sloane, Fourth Pct.», with Ida's "a policeman signed it for me" and Augie's "I read her all of it but my name." (`new:intro-panel-4:augie`); every run after, Ida's paper on the blotter opens to that line when pointed at | once a profile; every run |
| Augie witnessed two years of the Ragman's notes and never read one (`augie-witnessed`, must) | Closing Act 1, panel 3, Augie beside his portrait: "I signed the Ragman's papers for two years and never read one." (`plan:STORY.md §7.2 [Closing Act 1, panel 3]`), after panel 2's witness column, «A. Sloane» on every row | every run that wins Act 1 |
| The Hill stakes the Ragman, and the note went back up to it (`hill-stakes-ragman`, must) | The Ragman dying, in every boss form: "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper." (`noirStory.cases[the_roofs].cracked[0]` and its two twins). Some runs also read the letter («...lend the Ragman whatever he asks»). | every run that wins Act 1 |
| Some of the Ragman's names are marked for the Hill in another hand (`marked-for-the-hill`, must) | Picture: closing Act 1, panel 2, a small mark in another ink after some names, that hand's marks below them. "Dot's too" is lost (below). | every run that wins Act 1 |
| The book's back pages hold marks that hurt to look at, and a man in gray gloves on the Hill feels the book burn (`book-unexplained`, must; the turn, at Act 1's close) | Pictures: panel 2's marks, painted so the eye slides off them; panel 4, the gray-gloved hand on a mirror's frame high over the city, the book burning small in the glass | every run that wins Act 1 |
| The deep heading digs black glass, and the crates go up the Hill to Ashworth's League (`cil-crates`, must) | Pictures only: Down Number Nine (the midpoint) draws the heading's face as black glass, and its close shows the glass in Augie's hand and the crates' stencil «Consigned to C. Ashworth · Civic Improvement League · Crown Hill» (`new:close:down_number_nine:painted`) | every run, Act 2 day 4 |
| Hale takes Ashworth's money (`hale-takes-money`, must) | Hale at the gate as the paymaster's book fills: "Mr. Ashworth has been very generous to this city." (`plan:STORY.md §5.2 [Together]`); the close, «Ashworth Trust» on every page (`new:close:sluice_gate_nine:painted`) | every run that reaches Act 2's boss |
| Dot sues the Ashworth Trust in her own name on Ida's paper, with Augie as its witness (`the-suit`, must) | Act 3's opening: Dot, "We can sue the Ashworth Trust over Ma's paper. You're the witness."; the paper's foot (`new:act3-open-panel-2:band`); the clerk's form «PLAINTIFF» «Dorothy Pruitt» (`new:act3-open-panel-3:*`); the Reading Room's card, "The judge ordered the Trust to open its books to me." | every run in Act 3 |
| Page one says how his door opens: names read, something rung, something lit, words said, a door drawn (`door-working`, must) | Picture: the book's find is page one, five drawings and no words (`new:reward:find:the-reading-room`); the ritual steps at the mirror, each drawn with its piece. "Three will do" is lost (below). | every run, Act 3 day 4 on |
| Augie swears to what he witnessed, and the court voids every note in the Trust's books (`notes-void`, must) | The ending's court panel, Augie: "I swore to what I'd witnessed, and the court threw out every debt in his books."; the front page «ASHWORTH TRUST CLOSES ITS DOORS»; on the doorstep, Dot's "Nothing now, Ma." | every won run |
| Act 1's boss: Dot went on account at nine (`dot-on-account`) | Intro panel 3, Ida: "I owed the Ragman money, and he took her for it when she was nine."; the note's «OCT. 1921»; Sal's ledger row (some runs) | once a profile; the blotter every run |
| Act 1's boss: the Ragman's men found Dot (`ragman-has-dot`) | Day 9, the road kid at the door: "Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning."; the chalked cage on the door frame; the mark on every lead card, "The Ragman's men have Dot. One of them joins every case." | every run, from Act 1 day 9 |
| Act 1's boss: Dot is in his cage (`dot-in-cage`) | Picture: Dot behind wire, behind the vault's bars or in the last pigeon loft, in every boss form's first frame | every run |
| Act 1's boss: he names Augie her witness in front of her (`loft-accusation`) | The Ragman as the fight opens: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." | every run |
| Act 2's boss: the colliery left four men under a fall and called it God (`section-four`) | Section Four, Act 2's cold open: Strand, "This is company business, Mr. Sloane. Go home."; the shift boss's close, "The company's calling it an act of God, and I told them those props wouldn't hold." The clause "as it called Tom Pruitt's death" is lost (below). | every run |
| Act 2's boss: the deep shift come up not knowing their wives, Walt among them (`deep-shift`) | Nell's card: "My Walt went down on the deep shift a month ago. The men who come back up don't know their own wives."; the deep shift drawn dark and humming | every run, Act 2 day 4 |
| Act 2's boss: Hale floods his own men's sit-down, and the water does not touch him (`hale-floods`) | Dunne's shout at the Rally; Dunne's hat by the open wheel; Hale dry in the water, "Come on in, Mr. Sloane. The water's fine."; no damage number over him | every run |
| Act 3's boss: Ashworth is the gray gloves and the gray homburg, and served, he walks into a mirror (`ashworth-is-homburg`) | The Ball, Act 3's cold open: his name under his figure, Alderman Ashworth; his gray-gloved hand taking the papers, the glove of intro panel 4; "Thank you, Mr. Sloane. I'll read every word."; the close, half through the mirror in his homburg | every run |
| Act 3's boss: Dot is on the Trust's roll, unpaid (`dot-on-roll`) | The Reading Room's close: the row «PRUITT, DOROTHY · OCT. 1921 · WITNESS: A. SLOANE · UNPAID» (`new:reading-room-close:roll-row`) under Dot's finger | every run, Act 3 day 4 |
| Act 3's boss: Augie's name is beside hers (`augie-on-roll`) | The same row's witness; Dot: "That's your name next to mine, mister. You'll tell the judge about that."; behind the glass, "Come in, Mr. Sloane. That one is yours." | every run |
| Act 3's boss: a League lamp burned on his landing, nobody carried it up (`lamp-on-landing`) | Picture: the lamp behind the door's glass from day 9, nobody near it; the mark, "A League lamp was lit on your landing. A Faceless Guest joins every case." | every run, from Act 3 day 9 |

## The bible's other facts

| Fact (bible id) | Where a player gets it now | When |
|---|---|---|
| Ida cannot read, and brings Augie her paper (`ida-cannot-read`) | Intro panel 2, Ida: "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?" | once a profile |
| Ida never looked up from the stove (`ida-never-looked-up`) | Said on no screen, on purpose (the bible's own note) | never |
| Dot ran from the Ragman (`dot-ran`) | Intro panel 3: "She's run off from him now." | once a profile |
| An X is not a signature without a witness (`mark-needs-witness`) | Lost as a rule; panel 4 shows the witness signing beside her X | (lost) |
| Ida asks Augie, who stood up to his captain, to bring Dot home (`ida-asks`) | Intro panel 3: "Will you bring her home?" The captain moves to the Jungle's clipping (`dot-clipping`) and the drifter (some runs). | once a profile |
| Augie's name is on Ida's paper, and he read her all of it but that line (`name-on-carbon`) | Intro panel 4, Augie's line | once a profile |
| Augie's name stands in the witness column of the Ragman's book (`witness-column`) | Closing Act 1, panel 2: «A. Sloane» on every row | every run that wins Act 1 |
| The Ragman's children who do not learn pockets go up the Hill (`rest-go-up-the-hill`) | Half of it: the Jungle's close, Tuesday over Dot's tin of picks, "The Ragman taught her that." (the plan's closes, `plan:STORY.md §5.1 [Cracked]` and `[Passed]`). Where the rest go is lost from Act 1 (below) | every run, Act 1 day 4 |
| Dot keeps a clipping of Augie at his captain's trial (`dot-clipping`) | Picture: under her picks, «SERGEANT SLOANE TESTIFIES AGAINST CAPTAIN» (`new:jungle-close:clipping`) | every run |
| Dot ran from a gentleman in gray gloves (`dot-ran-from-gloves`) | Night Court, June (one cold open in three); Lottie's "It was some gentleman" (some runs); the gloved hand of panel 4 | some runs |
| The big house is Ashworth's, and even his maid is in debt (`ashworth-house`) | The housekeeper's or Mrs. Daly's card ("Mr. Ashworth", "the Ashworths' cook"); Bridget, "I owe him eleven dollars". "Alderman" waits for Act 3. | some runs |
| Ashworth's letter: Friday's silver up the Hill, and the Ragman's stake (`letter-fenn-stake`) | Painted letter (`new:letter-close:letter`), signed C. A. "Mr. Fenn" is gone with the name. | some runs |
| A gray homburg chalked the water tower from a Packard (`homburg-chalks`) | The brakeman: "Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing." The city plate is lost (below). | some runs |
| Crates of silver hand mirrors go up the Hill to the League (`cil-mirrors`) | Pier Nine's crates, «CIVIC IMPROVEMENT LEAGUE · CROWN HILL» (`new:pier-close:crate-stencil`); in Act 3, Sorkin's forty mirrors | some runs |
| Doc names the drowned man Whistling Joe Mercer (`joe-named`) | Doc: "That's Whistling Joe Mercer's harmonica. He played it for nickels under the Viaduct." | some runs |
| The Ragman's collectors take interest on interest (`interest-on-interest`) | The newsstand man: "I never borrowed a dime from the Ragman, and they've been taking interest off me every Friday since spring." | some runs |
| Dot feared a gentleman, not the Ragman (`dot-feared-gentleman`) | Lottie | some runs |
| The Ragman's silver goes to a charity; his vault is under his loft (`silver-to-charity`) | Sorkin's close: "A charity buys it, and who am I to ask?" That it melts it down for soup kitchens is lost (below) | some runs |
| Ida pawned her wedding band at Sorkin's (`ida-pawned`) | The cobbler's card, A Wedding Band. "Cannot read what she marked" rests on the intro. | some runs |
| Ida's page in Sal's ledger, witnessed by Augie (`sal-page`) | The painted row and page head (`new:sal-close:ledger-row`, `:ledger-head`); Sal: "There's your Pruitt. Look who witnessed it." | some runs (an elite) |
| A gray homburg paid the Peacoat for notes on men gone from the jungle (`homburg-pays-peacoat`) | The Peacoat: "Some swell in a gray homburg paid me for that reporter's notebook." | some runs |
| Small coats on the school's pegs (`coats-on-pegs`) | Picture | some runs (Hard elite) |
| Hale's miners owe on the Ragman's paper, and the Trust holds it (`miners-owe-ragman`) | Act 2's opening, Dot with the miners' papers: "Half the miners at Number Nine signed one of these, mister. They're still paying on them."; the Rally's stamped note; the front page «ASHWORTH TRUST SAYS MINERS STILL OWE» | every run in Act 2 |
| Number Nine killed Tom Pruitt in 1921 (`tom-killed`) | Lost (below) | (lost) |
| The company hired Coyle's guns as special police (`special-police`) | The armband «SPECIAL POLICE» on every Torpedo; the day-5 mark, "The company has hired gunmen as special police. One of them joins every case." Coyle's part is his Furnace's (some runs). | every run, Act 2 day 5 on |
| The Hill remembers its witnesses (`hill-remembers`) | Picture: day 7, a gray kid glove across Ida's paper, over its witness line | every run, Act 2 day 7 |
| Hale wants the strike broken before the vote (`strike-broken`) | Shown, not said: the special police on the union's walls, Gorski's "Nobody digs for Hale till then.", the flood; the day-9 mark is Hale's gavel | every run |
| The men's notes are made out to the Trust, and Dunne threatens the gate (`rally-notes`) | The Rally's close, «Pay to the order of the Ashworth Trust»; Dunne: "Go on, sit down in Number Nine! I hope you drown down there." | every run, Act 2 day 11 |
| The paymaster's book is stamped ASHWORTH TRUST (`paymaster-book`) | Sluice Gate Nine's close | every run |
| Hale went under; Gorski has City Hall; the Trust keeps its paper (`hale-gone`) | Closing Act 2: the sash going under; «MAYOR LOST IN MINE FLOOD · GORSKI ELECTED» | every run that wins Act 2 |
| Coyle's rye goes to the company store at double (`rye-for-scrip`) | The stevedore at the Molly B. Scrip is lost. | some runs |
| Walt's four reports; they put him on the deep shift (`walt-reports`) | Nell's card for the Steward's Report and the painted report (`new:close:the_steward_s_report:painted`) | some runs |
| Ostrow's 1889 plate (`plate-1889`) | Ostrow: "That's the mayor's grandfather, at the flood in 1889. Spitting image, isn't he?"; «Number Nine · 1889» | some runs |
| City Hall pays the special police double (`hall-pays-guns`) | Rosa: "The city pays those special police double what strikebreakers get." | some runs |
| Friday's money signed for C. Ashworth, Monday's to the mayor's campaign (`hill-account`) | The deposit book painted; the night man: "It all goes out again on Monday, to the mayor's campaign." | some runs |
| City Hall's briefcase pays the special police ahead (`briefcase`) | Painted pay list (`new:close:last_call:painted`) | some runs |
| Coyle burns the payroll; the balance goes to Crown Hill (`coyle-burns`) | Gorski's card; the scorched pages, «Special police, Number Nine, 40 men · Balance to Crown Hill» | some runs (an elite) |
| Gus pours over three men who talked to the union's lawyer (`pour-night`) | The note in block capitals (`new:lead:a2_6_pour_night:note`); "We only talked to the union's lawyer." | some runs (an elite) |
| The envelope with Augie's name carries the committee's stamp (`benny-envelope`) | Painted envelope (`new:close:bennys_envelope:painted`) | some runs (Hard elite) |
| Big Sal collects for the Trust now (`sal-collects`) | Sal: "That take belongs to the Ashworth Trust, Sloane. I collect for them now that the Ragman's dead." | some runs |
| The League knows who served Ashworth; its lamps line Cable Street (`league-knows`) | The day-5 mark, "The League knows you served Ashworth his papers. More of its men join every case."; the office window, lamps the length of Cable Street | every run, Act 3 day 5 on |
| Forty silver mirrors, and Graves keeps the house (`forty-mirrors`) | Sorkin's card; Graves's two lines | some runs (an elite) |
| Forty voices and a forty-first; the hymn is the working's words (`forty-first-voice`) | The cobbler's card; the robe with a lit window for a face; the hymn becomes Say the words at the mirror | some runs (an elite) |
| Every October's paupers since 1849 in one hand, C. Ashworth (`paupers-1849`) | The County Recorder: "Mr. Ashworth has signed the October pages himself for eighty-two years."; «C. Ashworth» on both ledgers | some runs (Hard elite) |
| A new League lamp marks where the rent will be taken (`rent-taken`) | The yard man: "Last time they lit a new lamp down here, the jungle was empty by spring." | some runs |
| One window is Augie's (`one-window`) | Ashworth pointing at the empty window: "Come in, Mr. Sloane. That one is yours." Whose notes filled the others is lost (below). | every run |
| Ashworth came apart, and the windows opened (`ashworth-gone`) | Pictures: gloves and homburg in the dust; the windows panel; «ALDERMAN ASHWORTH MISSING» | every won run |

## What the sections add

Each section's facts file lists the facts its cases need beyond the bible, case by case, and where each lands now: `sections/act1.facts.md` (the cold opens, the pool, the street, the plan's Act 1), `sections/act2.facts.md`, `sections/act3.facts.md`, `sections/seams.facts.md` (the intro, the seams, the offices, after the run) and `sections/chrome.facts.md` (the game's own facts: the districts, the office as Augie's home, Prohibition, and every rule a player needs, each carried by a note, a tooltip or a drawn state). Every one of them is carried; the losses are below. The editor changed three of their rows: the Ball's facts (no lead card on day 1, F1), Act 3's lamp at the window (carried again, F1) and `tom-killed` (lost, not carried by the seams).

## Lost, and the ruling on each

"Accept" means the story reads without it and nothing is put back. Each was cut by a section for a reason its file gives; the ruling here is the editor's, reading the five as one game.

**The maintainer's rulings, 2026-12-09** (`notes/rulings.md`)

- **Where the Ragman's other children go** (`rest-go-up-the-hill`, the second half). Accept. Tuesday's close said "the rest go up Crown Hill and don't come back" as a warning about a later act, in 37 words on every run, and `VOICE.md` lists its older form as his wrong line. He now says whose she was, over her picks. The Ragman's own close sends Augie up Crown Hill, and Act 3's house of windows, somebody sitting in each, shows where they went.
- **The soup kitchens** (`silver-to-charity`). Accept. Sorkin had no reason to say what the charity does with the silver. Pier Nine's crates, «CIVIC IMPROVEMENT LEAGUE · CROWN HILL», show where it goes on the runs that reach them.

**The hook, and the frame**

- **That an X binds nothing without a witness, as a rule** (`mark-needs-witness`). Accept: panel 4 shows the witness signing beside her X, and nothing a player does turns on the law.
- **"Stood up to his captain" in Ida's ask.** Accept: the clipping under Dot's picks says it on every run that reaches the Jungle, and the drifter on some.
- **The hook said on every run, not only once a profile** (the black line and Act 1's call). Accept. After the first run the paper on the blotter opens to the witness line every run, the Ragman names Augie her witness in his loft, and Act 1's close burns the book with «A. Sloane» on every row. Saying it again each run is the repetition the owner called out.
- **"Start with what I signed."**: the run as Augie's statement, from the first screen. Accept: Room 9 frames it after a death, and Strand's won line closes it on a profile that has lost.

**Act 1**

- **The Ragman's name, Silas Fenn.** Accept (`VOICE.md`: Fenn not used). The bible's `letter-fenn-stake` loses "Mr. Fenn"; the letter says "the Ragman".
- **Dunne named in Act 1.** Accept: he is first named under his own figure at the Last Rally. `VOICE.md`'s terms row now says so.
- **"The Alderman" in Act 1.** Accept: Act 1 says Mr. Ashworth; his plate at the Ball names his office.
- **The Packard's city plate, the door below the cellar door, Stanley's laundry truck up the Hill.** Accept: each was a plant for Act 3 (`VOICE.md` rule 6), and Act 3 reads without it.
- **"Ten years ago" in the Ragman's close; Ida's "Who reads?"; why June was held; the street closes' last words; the soured leads' flavor; Benny named in Act 1.** Accept: each repeated what a picture or another line already says.
- **Dot's name marked in the Ragman's book** ("hers, too"). Accept: the Trust's roll shows her, unpaid, in Act 3, where it matters.
- **Dot learning that Augie burned the book.** Accept: nothing later needs the burning named.

**Act 2**

- **Number Nine killed Tom Pruitt, Dot's father** (`tom-killed`, and the clause in `section-four`). Accept, against `act2.facts.md`'s first assumption that the seams carry it: Dot's "My pa died down there" was cut because nothing joined it to the miners' debt. Dot's reason to bring Augie the miners' papers is the paper she and her mother were on. The bible drops the fact and the clause (`BUILD-WORDS.md`, W12).
- **Benny is Augie's old partner; why the Bell was raided; the mayor's cold hand; "Somebody's making money"; scrip; Local 12 by name; Gorski's platform; "a strike is a kind of drowning"; the Deacon; the headframe's footings.** Accept: each is shown another way or reads without saying (`act2.facts.md`, Lost).
- **Hale's radio slogan, said; Hale saying outright that he takes the money; "Hale wants the strike broken", said.** Accept: he is heard once, at the gate, and the stamped book says the rest.
- **"Family resemblance"; Augie's face moving late in the glass; Dunne going under at the wheel.** Kept as pictures (the three plaques, the face in the glass, the hat by the wheel). A player who does not look misses a tell, which the plan allows.

**Act 3**

- **"Rent", "the Landlord", "the Tenants".** Accept: the roll says paid and unpaid, the windows hold people, and the things from the mirror have one name, Faceless Guest. `join.ts --check` bans the words.
- **"Three will do."** Accept: the boss tops a thin kit up to three, so the player never has to count.
- **That Ashworth signed in 1849 and is impossibly old,** said only in the Hard elite as "eighty-two years". Accept, with less wonder on Regular; the dust where his gloves lie carries it. Listed for the owner below.
- **"This time I read every one."** Accept: the step Read the names carries the turn in play, and the court line says it at the end. Listed for the owner below.
- **Whose notes put the people in the windows; "He had something of mine"; Augie's affidavit; the hymn as the working's words, said; "a door that never opened"; Ashworth "abroad"; the crawler from the drowned mine; LEAGUE NAMES NEW CHAIRMAN; the choir's photographer.** Accept (`act3.facts.md`, Lost).
- **The lamp at Augie's window that lights itself.** Carried again: it lights itself as Act 3's first office opens, on day 2 (F1).

**The seams, the office and the chrome**

- **The acts' names on their cards** (On Account, Black Water, The Long Night). Accept: none reads cold, and the three cards match.
- **The flag echoes in the office** (the letter "still in my coat", Dunne's fifty dollars, the League knowing his face), **why a soured lead is harder, the count of tellings on the won screen, the special police lining the hall (day 10).** Accept: each was a sentence on an arrival that is now a picture; the calendar marks, the exhibits at the Ball, the pencil note "This lead went sour. It's harder now and pays no card." and the cases carry what matters.
- **"A death starts the whole run again." before the first run; the heart's and the coin's lines; "Home, over the shoe repair."; the closed districts' teasers; Crown Hill as "Uptown"; the fence as a trade; Doc's name on the morgue; the Nightbird's trade; the wiki's other-game names; the record's list; the count of runs.** Accept (`chrome.facts.md`, Lost).

## What the owner may still want back

Each is one line or one picture, and each was cut on a reader's word or by a rule, not because it failed:

1. **Ashworth's age on Regular.** One painted line on the Recorder's or the Reading Room's ledger (a brown page dated 1849, signed C. Ashworth) would give every run the wonder the Hard elite has.
2. **"This time I read every one."** Augie's one line as Read the names fills. `VOICE.md` gives him two lines in Act 1; Act 3 now has one (the court).
3. **Tom Pruitt.** A painted photograph on Ida's wall in Act 2's first panel would carry it without a word.
