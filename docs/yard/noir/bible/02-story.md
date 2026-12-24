# Design bible, part 2: story

The world, cast, acts and enemies of Her Mark, the first YARD game, as the game is built. Content authors build from the content files and from `../story-v3/STORY.md`, the story's plan; artists draw from this file, whose sections 2, 3, 7, 10 and 11 and whose picture briefs the art tables read (`yard/games/four-dollars/art/story.ts`). Every line quoted in sections 1, 2, 5, 7 and 12 is the words table's (`../words/words.json`), as a player reads it. Where this file disagrees with `01-mechanics.md` on a rule, the mechanics bible wins.

This file began as story draft A, which the three judges chose (section 15). The owner asked for the story to be rebuilt around one villain met early, a recurring cast and the witness's signature on Ida's paper (BRIEF 5.14, 5.17), and story v2 and v3 planned it (`../story-v2/`, `../story-v3/`); stages 1 to 4 built it. Sections 8, 9 and 13 to 17 are the first draft's, kept as history and as the art tables' picture briefs, and section 18 keeps the first draft's ending and Room 9 for the same reason. Every character in the game is an adult.

## 1. Pitch and tone

**Pitch.** Harrow, 1931. Ida Pruitt, a laundress who cannot read, brings ex-cop Augie Sloane the 1921 paper that put her daughter Dot on account to the Ragman when Dot was nine, and asks him to read it to her and bring Dot home. The witness who signed it is Augie, and he reads her all of it but his name. Three acts follow the money up the city: the Ragman, who owns the Flats through debt (Act 1, On Account); Mayor Hale, whose colliery drowns its miners in black water (Act 2, Black Water); and Alderman Corwin Ashworth, the gentleman in gray gloves who stakes them both and keeps a roll of the people Harrow pays him in (Act 3, The Long Night). A run that wins ends in court, with Augie swearing to what he witnessed, and on Ida's doorstep.

**Tone.** Hammett: *Red Harvest*'s rotten town and *The Glass Key*'s politics. The weight comes from who gets hurt. Most people Augie fights are poor too, and the game notices whom he hits and whom he talks down. When the uncanny comes in Act 3, it is the same crime seen from the top. Harm is shown by implication (a pair of empty boots), never by wounds. The people in the picture talk to Augie; he says almost nothing (`../words/VOICE.md`).

> "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?" (Ida, the intro)

> "I read her all of it but my name." (Augie, the intro)

> "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." (the Ragman, as his loft opens)

## 2. The detective

**Augustine "Augie" Sloane**, 41. A patrolman at the Fourth Precinct in 1921 and 1922, when on Fridays he stood at the Ragman's stove and witnessed every note he was handed without reading one, and the precinct's detective sergeant until 1928, when he testified against his own captain in a graft trial. The captain walked and Augie was finished. He works from one room above a Cable Street shoe repair.

**Look.** Tall and badly stooped, with arms long enough to read at sprite size. Big raw hands, the left knuckles taped: a white patch at the end of a long sleeve. Broken nose, gray stubble. A dark brown fedora with a crushed crown. A dusty tan overcoat a size too big, worn open, with one mismatched brass police button. A loosened tie in the act's spot color: dried-blood red, then bottle green, then lamp gold.

**Poses (8).** Idle (cupping a match); boot (a short ugly right); lens (crouched, a struck match held low to the floor); lips (leaning in to talk); key (a hatpin in a lock); book (thumbing a rubber-banded notebook); drink (dented flask tipped back); hurt (doubled over). The drunk sway is a code tween.

**Voice and want.** He tells almost nothing (`../words/VOICE.md` rule 3): one plain sentence, beside his face, where nobody else would say it and no picture can show it. Act 1 has two, "I read her all of it but my name." in the intro and "I signed the Ragman's papers for two years and never read one." as Act 1 closes, and a won run ends on his third: "I swore to what I'd witnessed, and the court threw out every debt in his books." He wants Dot home, his name off her mother's paper, and one honest act that counts in Harrow. His flaw is the flask. No line excuses what he signed; the run is what he does about it.

## 3. The city

**Harrow**, a gray port city on a lake, autumn 1931. Prohibition holds, the Depression fills the rail yards with men, and Mayor Hale's posters cover every wall. Five districts, one painted plate each, with night and weather done by color map:

1. **The Flats.** Tenements, laundry lines, coal smoke, and the iron **Kessler Viaduct** over the rail yards with a hobo jungle under its arches. Act 1.
2. **The Narrows.** Pier Nine: fog, cranes, the fish market, warehouses with new locks on old doors, the county morgue. Acts 1 and 2.
3. **Lantern Row.** Marquees, wet neon, speakeasies behind barbershops, the Gilded Bell under its bronze bell sign. Act 2.
4. **The Cut.** The Hale Colliery on the lake shore: the Number Nine headframe over the shaft, coal tips, timber shoring and work lamps on wires, the company store and the Local 12 union hall. Act 2. Its old flooded workings run under Crown Hill.
5. **Crown Hill.** Mansions behind iron fences, City Hall's clock tower, the Athenaeum club with a facade of open-mouthed grotesques, and the last gas lamps, lit at dusk by lamplighters in the livery of the **Civic Improvement League**, a charity. Act 3.

## 4. How the data reads

Steps use the mechanics bible's notation. Each lead gives kind, days open, cold outcome (rule 118), hint symbol (rule 113), text, enemies, Scene and case. Unless stated, the Scene does nothing and the last wave comes as the act's bands have it by tier (§3.3). "On fill" is `stepFilled` (rule 138); "leaves" and "walks out" mean flee (rule 58); "rival" is a meter (rules 60 to 62); "shown as" is a cast name (rule 146); flags are in *italics*. Elites arrive *early* (by day 5), *late* (days 6 to 9) or on *Hard* only. Hit points come from tuning, and intent numbers, openers and enemy lists are drafts that content tuning adjusts until every case passes lint 8 (mechanics §5). The requests in section 16 are answered by mechanics rules 138 to 150 and §8.

## 5. The acts, as built

Each act is twelve days. Its spine (Act 1's day 1, the midpoint, the calendar's days 5 and 9 and the boss) is seen on every run and carries the plot alone; every other case shows one link of the chain, so any handful of cases reads as one story. The plan is `../story-v3/STORY.md` section 5; the content is `yard/packages/content-noir/src/act1/`, `act2/` and `act3/`, and the lines between acts are `content.acts` (`src/acts.ts`). Steps and numbers here are the content's at this writing; the content wins where they differ.

| | Act 1, On Account | Act 2, Black Water | Act 3, The Long Night |
|---|---|---|---|
| Day 1 | A cold open, one of three | The board, Section Four on a lead | The board, The Civic Improvement Ball on a lead |
| Day 4, the midpoint | The Jungle Under the Viaduct | Down Number Nine | The Reading Room |
| Day 5's calendar flag | *word_out* | *special_police* | *league_knows* |
| Day 9's calendar flag | *ragman_paying* | *strike_broken* | *tenants_out* |
| Day 11 | free | The Last Rally (the late case) | free |
| Day 12, the boss | The Ragman, in one of three forms | Sluice Gate Nine: Mayor Hale | The Ashworth House: Alderman Ashworth |

### Act 1, On Account: the Ragman

**Premise.** Dot Pruitt, nineteen and the Ragman's best dip, picked the book of debts off the chain at his wrist and ran. Eleven days later Ida brings Augie her paper. **Faction:** pickpockets, muggers, hoodlums, women on corners and their men, hobos and yard bulls. Over them sits **Silas Fenn, the Ragman**, who owns the Flats through debt on the Ashworth Trust's stake.

**The intro** (once a profile, before the first cold open; `noirStory.intro`). Four panels, no narrator. Panel 2, Ida with the paper folded in her handkerchief: "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?" Panel 3, Dot's photograph: "That's my Dot. I owed the Ragman money, and he took her for it when she was nine. She's run off from him now. Will you bring her home?" Panel 4, the 1921 note's foot painted large (the date, her X, her name, "Witness: A. Sloane"), a gray-gloved hand holding out the pen: "I put my X on that paper, and a policeman signed it for me." Then Augie, beside his face: "I read her all of it but my name."

**Day 1, a cold open,** one of three, each unseen first on a profile:
- *Somebody's Been in Her Room.* The landlady in the doorway: "Two fellas went up an hour ago. Said they were her cousins."
- *Night Court.* The desk sergeant: "Better be quick, Sloane. This girl says she saw Dot Pruitt run, and the Ragman's lawyer is on his way." June closes it: "A gentleman in gray gloves came looking for her, and she ran for the Viaduct."
- *Fulton Street at Dawn.* "Dot ain't here, mister, and we don't know nothing." Its close says what Dot took: "She give me the scarf, honest. She picked the Ragman's book of debts right off his wrist, and now every fence in town is after it."

**Midpoint (day 4), The Jungle Under the Viaduct.** Never cold. Hint lips. Old Tuesday's card: "That redhead you're after slept four nights at my fire, under the Viaduct. The boys won't want a cop in the jungle. Come anyhow." He opens it: "They can tell a cop by his shoes, Sloane." (1) *Not a bull*, (2) *Dot's bedroll*, (3) *Out past the bulls*; the optional *Learn the chalk marks* gives a card and *tuesday_taught*, and the chalk in Act 3's kit. Its close: "The Ragman taught her that. And she drew a mark on my pillar that ain't one of ours."

**The calendar.** From day 5 word is out that Augie is looking for Dot and cases bring harder people (*word_out*); from day 9 the Ragman's men have Dot and one of them joins every case (*ragman_paying*).

**Ashworth before he has a name.** A run meets some of these: June's gentleman in gray gloves; the Ashworths' wine cellar, their maid Bridget in debt to Fritz Haller and the letter Haller wants out of Mr. Ashworth's study (*letter_found*, or burned by the butler, *letter_burned*); the cufflink off his desk (*cufflink*); the water tower, "Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing."; the Peacoat's "swell in a gray homburg"; and Tar Street, "It wasn't the Ragman she was scared of, mister. It was some gentleman."

**Elites.** *Big Sal's Back Office* ("Sloane. You come to pay, or to borrow?"); he closes over the ledger page that reads the row, "There's your Pruitt. Look who witnessed it. Tear it out if you like, Sloane. It's still owed.", and Augie keeps the page (*sal_page*, one of the Ball's exhibits). *Twelve Dollars and a Watch*, the Peacoat. *The School on Cable Street* (Hard): Stanley's "Ma sent you, didn't she?", and Augie's one line of the act's cases, "He didn't say a word until his mother's stop."

**Boss (day 12): the Ragman,** in one of three forms chosen by flags (rule 107): *The Roofs* if he was warned (*ragman_warned*), *The Ragman's Vault* if Augie went through Sorkin's tickets (*sorkin_tickets*), and otherwise *The Ragman's Loft*. Each opens on him: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." Dot is in his vault, on his pigeon lofts or in his wire cage from the first turn, on a figure of her own; when the step that reaches her fills (*The vault door*, *Across the pigeon lofts*, *The wire cage*) she steps out and stands behind Augie for the rest of the fight. *Read out their debts* sends his Debtors out, and *The book on his wrist* takes the book. Dying, he closes it: "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper."

**Act 1's close** (four panels, `content.acts[0].closing`): the book in Augie's hands; its pages, his own name beside two years of names; the lighter, with his one line, "I signed the Ragman's papers for two years and never read one."; and the Hill, a man in gray gloves before a mirror.

### Act 2, Black Water: Mayor Hale

**Premise.** The book burned. The paper did not: the Trust holds every note, and half the miners of Number Nine owe on them. Mayor Ambrose Hale owns City Hall and the Hale Colliery, and his deep shift digs black glass under the lake for the Hill. **Faction:** bootleggers and torpedoes, Dunne's delegates (union men in Hale's pay), the honest miners they lean on, cops paid by both, and the company's special police.

**Act 2's opening** (`content.acts[1].opening`). Ida, at home, gives the paper back: "Keep it, Mr. Sloane. I won't have it in the house." Dot, in the office: "Half the miners at Number Nine signed one of these, mister. They're still paying on them." Then the pithead.

**Day 1: Section Four.** Four men under a fall in the heading. Strand at the gate: "This is company business, Mr. Sloane. Go home." The case has no enemies: *Shore up the tunnel*, *The tapping*, *Dig them out*. Its close: "That's all four of them. The company's calling it an act of God, and I told them those props wouldn't hold."

**Day 4, the midpoint: Down Number Nine.** Nell Pacek's card: "My Walt went down on the deep shift a month ago. The men who come back up don't know their own wives." The Miner opens it: "Turn that lamp out. They don't like the light down here." The deep shift digs with its lamps out: one of them and the Miner at first, a Pale Crawler out of the old workings, and two more of the deep shift last. The optional *Say Nell's name* brings Walt home (*walt_home*).

**The calendar.** From day 5 the company has hired gunmen as special police (*special_police*); from day 9 Hale wants the strike broken before the vote (*strike_broken*). Each brings one more man into every case.

**Day 11, the late case: The Last Rally.** Gorski's Local 12 runs him against Hale; three portraits of Hale hang behind the dais, three mayors with one face. Dunne tells the room Augie is company: "That's a company man, boys. Throw him out." When *The men's debts* fills he says it outright: "Go on, sit down in Number Nine! I hope you drown down there." The close: "We're going down to sit in Number Nine until election day. Nobody digs for Hale till then." The optional *The pin under the seats* gives the brass lamp pin (*lapel_lamp*).

**The money, said on the way.** The Hill Account: "It all goes out again on Monday, to the mayor's campaign." The Numbers Man: "That take belongs to the Ashworth Trust, Sloane. I collect for them now that the Ragman's dead." Rosa Hears Things: the city's new special police get double what strikebreakers get.

**Elites.** *Coyle's Furnace* (Leland Coyle: "Put every page in the fire, boys."), *Pour Night* (Gus: "Ten o'clock. I ain't never been late for a pour."), and *Benny's Envelope* (Hard; Benny Lusk: "Sit down. Let's talk about your pension.", and as it closes, "It was only money, Augie.").

**Boss (day 12): Sluice Gate Nine.** Dunne opened the gate on the sit-down and went under at the wheel; his green hat turns by the open valve wheel. Hale stands in the black water: "Come on in, Mr. Sloane. The water's fine." Two Divers stand beside him, and each one's *Stand Between* gives him 12 Block wherever it stands. The Scene, Black Water, hurts Augie and the Deep Shift and the Torpedoes that come in by the rival's filled boxes, and spares Hale and his Divers (their traits, *Amphibious* and *Diving Dress*, rule 188) and the strikers, who stand in the water until *Get the men out* fills. The steps: *To the valve wheel* and *The paymaster's book* together (on the book Hale says, "Mr. Ashworth has been very generous to this city."), then *Close the gate*, which turns the water to draining, then *Get the men out* and *Defeat Mayor Hale*. Hale's *Open the Gate* raises the water, a box a third action; when the meter fills, "The paymaster's book" asks 6.

**Act 2's close** (`content.acts[1].closing`): Hale under the water; the pithead at dawn, Walt among the men if *walt_home*; the *Ledger*'s front page.

### Act 3, The Long Night: Corwin Ashworth

**Premise.** Gorski wins, and the Trust still holds the paper. Dot files *Pruitt against the Ashworth Trust* in her own name; Augie swears to what he witnessed. Ashworth (who signed Harrow's charter in 1849 and looks sixty) is served at the League's memorial ball for Hale, and steps back into a mirror. **Faction:** the Civic Improvement League's lamplighters, ushers, masked guests and choristers; the dead who come back; and Faceless Guests, with a lit window for a face.

**Act 3's opening** (`content.acts[2].opening`): the office; Dot over her mother's paper, "We can sue the Ashworth Trust over Ma's paper. You're the witness."; the clerk's window; the road up the Hill.

**Day 1: The Civic Improvement Ball.** Ashworth at the lectern, in gray gloves, before a gilt mirror and Hale's portrait in crepe: "Ambrose Hale gave his whole life to this city." *Serve the papers* starts with 1 for each exhibit the run holds, 3 at most (Mr. Ashworth's letter, Sorkin's pawn tickets, Big Sal's ledger page, Walt Pacek's reports, Ostrow's plates, the special police's pay, C. Ashworth's signature and Coyle's payroll pages), and 1 more with the brass lamp pin. As it fills he says, "Thank you, Mr. Sloane. I'll read every word.", the room goes dark, the next wave comes out of the mirror, and "Out the side door" turns into "Back away from the mirror".

**Day 4, the midpoint: The Reading Room.** Dot's card: "The judge ordered the Trust to open its books to me. They keep them where they held the ball. Meet me in the reading room at midnight." She opens it: "They've come to burn the books. Don't let them near the table." The books are the rent roll, every name witnessed, and Dot is in it with Augie's name beside hers: "That's your name next to mine, mister. You'll tell the judge about that." The midpoint gives the book to the kit.

**The calendar.** From day 5 the League knows Augie served Ashworth and more of its men join every case (*league_knows*); from day 9 a League lamp is lit on Augie's landing and a Faceless Guest joins every case (*tenants_out*).

**Elites.** *Ashworth's Mirrors*: Graves, Act 1's butler, keeps the house ("Mr. Ashworth is not at home, sir."), and closes it, "He's downstairs, sir. He's expecting you." *The Athenaeum Choir*: Honoria Vail's forty-one voices; "Take it. Mr. Ashworth has us sing it every year." *Every Death in Harrow* (Hard): the County Recorder; "Mr. Ashworth has signed the October pages himself for eighty-two years."

**The kit** (rules 189 to 193). Across the act Augie gathers what he can for the night: the book from the midpoint, and at most three of the bell, the candle, the chant and the chalk, each named for the case it came from (Act 1's chalk carries over as Tuesday's mark or a mark in the notebook). A kit with fewer than two is topped up as the last boss starts, with the gate bell, a hall candle, the servants' hymn or Tuesday's mark on the gate.

**Boss (day 12): The Ashworth House,** in one of ten forms, by the kit's kinds. Down his cellar stairs, past the wine, to a door that never opened. (1) *Read the names*, with the kit's steps beside it (*Ring the bell*, *Light the candle*, *Say the words*, *Chalk a door*). While the rite is worked, the glass reaches for Augie every other turn and what it cuts bleeds (4 Bleeding), and lets a Faceless Guest out on the turns between; it stops when the glass opens. Behind the glass Ashworth is waiting: "Come in, Mr. Sloane. One of those windows is yours." Then *Defeat Alderman Ashworth* and *Open the windows*, and last *Back through the glass*. His rival meter, *His reflection steps out*, brings Ashworth's Reflection when it fills.

**The ending** (`content.acts[2].ending`), on a won run: the *Ledger*'s front page; the court, where Augie says his third line, "I swore to what I'd witnessed, and the court threw out every debt in his books."; Ida's doorstep, where she asks Dot, "What's it say?", and Dot tells her, "Nothing now, Ma."; and the last image under the Viaduct, Old Tuesday at his fire, with Joe's harmonica or without it (*joe_put_down*).

## 6. What a run learns, and where

The plan is `../story-v3/STORY.md` sections 2.5 (the thread) and 5 (the villain's tie on the spine). Each boss runs one piece of the city for the man above him, and the money runs down from the Hill: the Trust stakes the Ragman, the League elects the mayor, the mayor digs for the Trust. The spine says each link on every run; the other cases each show one link, in full.

| What | Where every run hears it | Where some runs see more |
|---|---|---|
| Augie witnessed Ida's paper | the intro (once a profile); the Ragman's opening; Act 1's close; Act 3's opening | Big Sal's ledger page |
| A gentleman in gray gloves is above the Ragman | the Ragman's close ("Go up Crown Hill and ask for Ida Pruitt's paper."); Act 1's close (the man in gray before a mirror) | Night Court, the water tower, the Peacoat, Tar Street, the Ashworth study |
| The paper outlived the book | Act 2's opening ("They're still paying on them.") | the Numbers Man; the Hill Account |
| Hale takes Ashworth's money | Sluice Gate Nine's paymaster's book ("Mr. Ashworth has been very generous to this city.") | Rosa Hears Things; the Hill Account |
| Hale is one man | the Last Rally's three portraits, one face | |
| The vanished come back drowned, with clean hands | Doc's toe tags | No Name on the Tag (Joe Mercer); the Man in the Rain |
| The roll is witnessed, and Dot is on it unpaid | the Reading Room's close | Every Death in Harrow |

Act 3's wiki pages sit behind a spoiler fold the reader opens by choice, so the hosted wiki shows every card and enemy (BRIEF §1.7) but spoils the turn only on request.

## 7. Recurring characters

Each has one look, a build, an age and one prop that reads in silhouette, and no picture stands for anyone else. The plan is `../story-v3/STORY.md` section 4; the people are `content.people` (`yard/packages/content-noir/src/people.ts` and each act's `people.ts`). The art tables read the first eight entries' looks and props.

1. **Dot Pruitt**, 19. Small, self-hacked red hair, a boy's tweed coat of gray, the same in every act. *Prop: a cigarette tin of lockpicks, a newspaper clipping of Augie's captain's trial folded under them.* "That's your name next to mine, mister. You'll tell the judge about that." (the Reading Room's close). Given to the Ragman at nine and his best dip by fifteen. In Act 1 she is traces, then the Ragman's prisoner, staged in his vault, on his lofts or in his cage, and stepping out behind Augie; in Act 2 she brings Augie a miner's note like her own and sits at the clerk's table at the Last Rally; in Act 3 she files the suit, reads the roll and tells her mother what the paper says now. Her five staged figures (`person.dot_vault`, `dot_loft`, `dot_cage`, `dot_clerk` and `dot_ledgers`) are poses of her one look.
2. **Ida Pruitt**, 46, looks sixty. Cracked red hands, blue housedress, a man's cardigan. *Prop: the knotted handkerchief with her paper in it.* "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?" (the intro). A laundress on Tar Street and Tom Pruitt's widow; in 1921 she never looked up from the stove, and she does not know the patrolman's face. "Keep it, Mr. Sloane. I won't have it in the house." (Act 2's opening); "What's it say?" (the ending).
3. **Old Tuesday**, about 70. Eyepatch, army greatcoat over newspaper. *Prop: yellow chalk behind his ear.* "They can tell a cop by his shoes, Sloane." (the Jungle, as it opens). He keeps the fire and the marks under the Kessler Viaduct, in Acts 1 and 3. "Hold still, Sloane. That's so you come back out." (Act 3's Coffee in the Jungle). The road kid who brings his leads says "Old Tuesday sent me." on each card.
4. **Lieutenant Abel Strand**, 50s. The Room 9 interrogator, and in the run the man at Section Four's gate. Narrow, gray suit, rimless spectacles. *Prop: a fountain pen he caps and uncaps.* "Sign it where it says witness." (Room 9). "This is company business, Mr. Sloane. Go home." (Section Four, as it opens).
5. **Rosa Quill**, 30s. Bartender at the Gilded Bell, and the Fence's drink counter. Marcel waves, green beaded dress, barman's apron. *Prop: a bar towel on one shoulder.* "I've got a bookkeeper in my back room who talks after his fourth drink. Want to hear him?" (Rosa Hears Things' card). She calls Augie in for Last Call at the Gilded Bell, and the Raid Wagon is hers.
6. **Doc Lyle Hennessy**, 60. Morgue attendant. Round, rubber apron. *Prop: a flask he calls formaldehyde.* "That's Whistling Joe Mercer's harmonica. He played it for nickels under the Viaduct. I'll put his name on the tag." (No Name on the Tag's close). One of two people who call Augie "Augie"; his toe tags come in every act.
7. **Sergeant Benny Lusk**, 44. Augie's old partner, on the take. Thick neck, tight uniform, gold tooth. *Prop: an envelope half out of his pocket.* "It was only money, Augie." (Benny's Envelope's close; Hard, Act 2).
8. **Mayor Ambrose Hale**, apparently 71. Silver hair, white tie, a red sash, perfect teeth. *Prop: the sash, a white carnation and a gavel.* "Come on in, Mr. Sloane. The water's fine." (Sluice Gate Nine, as it opens). Mayor of Harrow, as the city says his father and grandfather were, and owner of the Hale Colliery; Act 2's boss. He believes he built Harrow, and that Ashworth is a generous donor: "Mr. Ashworth has been very generous to this city."
9. **Alderman Corwin Ashworth**, the villain. Chairman of the Ashworth Trust and the Civic Improvement League, alderman for Crown Hill; he signed the city's charter in 1849 and looks sixty. Gray homburg, gray coat, gray kid gloves. *Prop: a sliver of mirror carried low.* "Ambrose Hale gave his whole life to this city." (the Ball, as it opens). A run knows him by his gloves for two acts (section 6) and by name only in Act 3. Served, he steps into a mirror; Act 3's boss, behind the glass: "Come in, Mr. Sloane. One of those windows is yours." He wants to own Harrow outright, every note and every year of everyone in it, and fears being read.
10. **Silas Fenn, the Ragman.** A coat of fifty coats, wider than tall, the book of debts chained to his wrist. Act 1's boss. "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." He thinks he is king of the Flats, and dies laughing, sure he was his own man.
11. **Matt Gorski**, chairman of the miners' Local 12 and the labor ticket's candidate for mayor; an old miner, on his bust and in the rally's chair (`bust.chairman`, `person.chairman_seated`). He holds his hall, leads the sit-down and wins the vote.
12. **Nell Pacek**, 38, the steward Walt Pacek's wife; she counts things. "My Walt filed four safety reports on Number Nine. After the fourth one, they put him on the deep shift." (the Steward's Report's card). She brings Down Number Nine, where saying her name brings Walt home.
13. **Harlan Dunne**, Local 12's business agent, on Hale's payroll, standing as a person: a green three-piece suit over hip waders, and a valve key. "That's a company man, boys. Throw him out." (the Last Rally, as it opens). His delegates fight in Act 2's cases; he opens Sluice Gate Nine on the sit-down and goes under at its wheel.
14. **Graves**, the Ashworth butler: the Butler who burns the letter in Act 1's study and keeps the house in Act 3's Ashworth's Mirrors, one man on one painting. "He's downstairs, sir. He's expecting you."
15. **Whistling Joe Mercer**, a harmonica man, drowned and given back clean. He says nothing: the floater in No Name on the Tag, the man in the rain in Act 3, and the last image's harmonica.

Leads also cast June Lacey, Leon Hatch, Lottie Brandt, Stanley Kowalczyk, Abe Sorkin ("The girl? Never heard of her. The Ragman? Never heard of him."), Big Sal, Bridget, Mrs. Daly, Fritz Haller, Emil Ostrow, Gus Vukovich, Leland Coyle, Honoria Vail and the County Recorder, each on a figure of their own or a cast name over an enemy.

## 8. Leads

> **History.** Sections 8 and 9 are the first draft's leads and archetype table, kept as written because the art tables find the leads' people by their sentences (`yard/games/four-dollars/art/tables.ts`, `PERSON`). The leads as built are each act's `leads.ts` in `yard/packages/content-noir/src/` and the words table's `leadHooks`, and the plan is `../story-v3/STORY.md` section 6.

Quoted text is exactly what the player reads. This section holds one text per case. Mechanics §5 budgets about 48 lead texts (each case reachable from 1 or 2), 9 Act 2 variant cases (7 are here) and 8 street cases (none are here yet); content authoring adds them.

### Act 1

**A1-1. Down in the Wine Cellar.** Normal, open 4, vanishes, hint lips. Follow-up: A1-2.
> The Ashworths' maid, Bridget, went down for a bottle of the '09 an hour ago and hasn't come back up. Cook says the rats have been bad since the river rose, and that the cellar door sticks.

The owner's encounter, as mechanics §7 plays it: the door locks behind Augie, and Bridget, among the barrels, says so. 3 Sewer Rats; the drain brings 1 or 2 each turn, up to 4, and backs up with 3 more on turn 4 or 5, still up to 4. In order: (1) *Calm her*: 1 of lips. (2) *Find the bottle*: 3 of lens or book (the owner's 2, made 3 by the maintainer's ruling of 2026-12-04). (3) *The locked door*: 2 of key. (4) *Get her out*: 1 of boot or lips.

**A1-2. Her Employer's Letter.** Split follow-up: one route closes the other. Open 2. Cold: consequence, sets *letter_burned*.
> Bridget owes Fritz Haller eleven dollars, and Haller has stopped asking for money. He wants a letter out of Alderman Ashworth's study. Haller drinks at the Anchor on Pier Nine with two friends until they close the place around him. The Alderman dines at the Athenaeum on Thursdays, and his butler has orders to burn his papers tonight. Today is Thursday.

- *Closing Time at the Anchor* (hint boot). A Goon shown as Fritz Haller, drinking alone: "Bridget sent you? She owes me eleven." At closing time (turn 4 or 5) his two friends, stevedores, come back. (1) *Corner Haller*: 3 of boot or lips, or Defeat Haller. (2) *Who wants the letter*: 4 of boot or lips. Sets *letter_found* however it closes: Haller had already lifted it.
- *The Ashworth Study* (hint key). Mechanics §6.5 as written: the housekeeper's warning, the Butler's race and the lamps he turns down, the cufflink (*cufflink*). Closing it sets *letter_found* unless the letter burned.

**A1-3. Chalk on the Water Tower.** Chain 1 of 3, open 4, vanishes with the chain, hint lens.
> Old Tuesday says somebody's been chalking marks on the water tower at the Kessler yards. Not hobo marks: he knows all those. Two men who bedded down under the tower this month were gone by morning, and they left their boots. The night brakeman saw something and keeps buying rounds to forget it. The railroad bulls have started sleeping in the yard office.

The brakeman, a voice: "Didn't see nothing. A gentleman. Buy me another." The gate bull (a Yard Bull) and a Ragpicker picking over the boots; the bulls turn out of the yard office on turn 4 or 5, a Yard Bull and the yard boss. (1) *The mark, by matchlight*: 4 of lens or book. (2) *Over the fence*: 3 of boot or key, or Defeat the gate bull. Optional: *Copy it into the notebook*: 1 of book; heals 3 and sets *mark_copied*.

**A1-4. The Gray Homburg.** Chain 2, open 4, vanishes, hint book.
> The brakeman swears a gentleman's Packard idled by the water tower at two in the morning while a man in a gray homburg chalked its legs like a schoolteacher. The Packard wears a city plate and parks nights behind a Pier Nine warehouse with a new padlock on an old door.

2 Sewer Rats; Scene, 1 arrives each turn, up to 4. The Packard's driver, a big man (a Mugger), comes back for the crates on turn 4 or 5. (1) *The new padlock*: 2 of key, at the door in the pier wall. Inside the warehouse: (2) *The crates*: 3 of lens or book (silver plate, hand mirrors, a candlestick with the parish filed off). (3) *The bill of lading*: 2 of book ("C.I.L., by hand").

**A1-5. A Clean Pair of Hands.** Chain 3, open 4, vanishes, hint lens. Closing sets *joe_named*.
> Doc Hennessy has a floater out of the Narrows with no name, no shoes, chalk ground into both palms and the cleanest fingernails Doc ever saw on a working man. Doc wants a name before the city buries him under a number, and can't be seen letting you in. The Ragman's people have been by twice, asking after the dead man's coat.

Doc, a voice: "Coal door's open. You didn't get it from me." A Ragpicker at the coat, a second in by the coal hatch on turn 2, two more on turn 4 or 5. (1) *The coat lining*: 2 of lens. (2) *Who he was*: 4 of lips or book. Whistling Joe Mercer.

**A1-6. Ninth Street Shakedown.** Normal, open 4, vanishes, hint boot.
> Two hoods have been leaning on the newsstand on Ninth for protection the vendor never asked for. He pays them Fridays. Today is Friday, and he'd rather pay you.

Mechanics §6.5: Mugger, Pickpocket; their collector (a Mack) waits across the street and comes with a Mugger on turn 4 or 5. (1) *What they took*: 2 of boot or lens. (2) *Run them off*: 4 of boot or lips.

**A1-7. Smoke Over Tar Street.** Clock, open 2, hint boot. Cold: consequence, sets *fire_unanswered*.
> Smoke over Tar Street. Number 112 is where Lottie Brandt boards, the last friend of Dot's who still speaks to Dot's mother. The landlord's fire insurance was paid up Monday. The fire company is out front, arguing about who's paying them.

No enemies; Scene, "Fire: 4 damage to you", and 6 once the door is open (mechanics §6.5). In order: (1) *Find her*: 2 of lens or lips. (2) *The jammed door*: 3 of key or boot. (3) *Out the window*: 2 of boot or key, Lottie in her doorway. Lottie says Dot feared "a gentleman, not the Ragman." *fire_unanswered* adds a Goon to the Act 1 midpoint and puts Lottie's name in A3-3.

**A1-8. Sorkin Writes Everything Down.** Normal, open 4, vanishes, hint book. Closing sets *sorkin_tickets*.
> Abe Sorkin has kept every pawn ticket he's written since 1903. The Ragman's people sell through him, which Sorkin will deny to your face. He denies it slower to men who know what they're talking about. Somebody has been in his back room twice this week, and not to pawn anything.

Sorkin behind his desk: "Never heard of her. Never heard of him." A Ragpicker, a Pickpocket on turn 2, two Ragpickers back from their rounds on turn 4 or 5. Rival: the Ragman's runner, an enemy who slips for the door (Advance 1 each turn) and never attacks, meter 3, result sets *ragman_warned*; the Scene ran him until encounter v2 (2026-12-04) made a meter something only enemies fill. (1) *Twenty-eight years of tickets*: 3 of book. (2) *The silver buyer*: 3 of lens or book. "A charity. Melts it down for soup kitchens." A reader beats the runner by finishing by turn 3; a slower deck warns the Ragman and meets the boot-heavy Roofs. A deck that passes the case by fighting stops the runner, but a brawl in the back room is heard uptown: passing also sets *ragman_warned* (the maintainer's ruling 18, 2026-12-04, his choice, marked for the owner: a consequence of the loud way, not a reward for it).

**A1-9. Big Sal's Back Office.** Elite (early), open 4, sours, hint boot.
> Big Sal collects on Tar Street for the Ragman, and he keeps the books himself, behind a door and two of his boys. He'll see anybody who owes him money. Everybody on Tar Street owes him money.

Mechanics §6.5: two Goons; Big Sal waits behind his desk ("Sloane. You come to pay, or to borrow?") until the talk is done; his collectors, a Goon and a Mugger, come on turn 5 or 6. (1) *Talk terms*: 2 of lips or key, or Defeat Big Sal (the maintainer's ruling 12, 2026-12-04: "Talk terms, or put Sal down"); Sal stands. Together: (2) *The ledger*: 4 of lens or book, and (3) Defeat Big Sal. The hint is boot, which two steps name, since a Defeat way names boot (rule 113).

**A1-10. Twelve Dollars and a Watch.** Elite (late), open 4, sours, hint boot.
> A night clerk from the *Harrow Ledger* got his head opened under the Kessler Viaduct for twelve dollars, a pocket watch, and his notes for a story about men who go missing from the jungle. The man who did it wears a sailor's peacoat and laughs the whole time. Sergeant Lusk would like it known that he'll be at the other end of his beat until eleven.

Payday under the viaduct: two Pickpockets work the crowd, and the Peacoat laughs on the viaduct steps: "Twelve bucks and a watch, flatfoot. Want the time?" He comes down on turn 2, or at once if the crowd is cleared; his shipmates, two Goons, come on turn 5 or 6 and again each time the room is cleared. (1) *Through the payday crowd*: 3 of lens or key. Together: (2) *Who paid him*: 4 of boot or lips, put to him or, once he is down, to his shipmates, and Defeat the Peacoat. He was paid by a gray homburg.

**A1-11. The School on Cable Street.** Elite (Hard), open 4, sours, hint lips.
> Stanley Kowalczyk is nineteen, a bantamweight with a glass jaw, and he hasn't been home in nine days. His mother has seen him outside the fish market holding a man's wallet. A man called the Professor runs a school in a cellar on Cable Street, and the lessons aren't in reading.

Augie trailed the pack from the fish market: "Bantamweight, glass jaw. That's Stanley, keeping the Professor's door." Three Pickpockets keep watch on Cable Street, one of them Stanley (rule 146); the Professor comes up the area steps on turn 2, or at once if his lookouts are down; the class letting in, two Pickpockets, come on turn 5 or 6 and again each time the room is cleared. (1) *Past the lookouts*: 3 of lips or key. In the school: "Class, we have a visitor. Pockets, please." Together: (2) *Talk Stanley out*: 3 of lips, and he walks out, or Defeat Stanley (the maintainer's ruling 12, 2026-12-04: a step that names a person fills only while that person is there, or has a second way), and (3) Defeat the Professor.

### Act 2

**A2-1. Crates Off the *Molly B.*** Normal, open 4, vanishes, hint boot.
> The *Molly B.* ties up at Pier Nine on Tuesday nights with a hold full of Canadian fish that doesn't smell like fish. Coyle's boys unload her by hand, fast, with the dock lights off. The trucks take the crates into the Cut, which is a funny place to take fish.

3 Bootleggers; Scene, turn 2, a Torpedo arrives. (1) *The gangway*: 3 of boot. (2) *The lead truck*: 2 of key or lens. (3) *Where it's bound*: Defeat all enemies, or 3 of lens or book.

**A2-2. The Steward in the Footing.** Normal, open 6, vanishes, hint key. Closing sets *survey_read*.
> Walt Pacek was shop steward for Local 12 until he filed a safety report on the Crown Line dig and went missing the same week. His widow says the report called the tunnel "going the wrong way." The site office keeps its own hours. The men he worked with won't say his name above a whisper.

Picket Captain, 2 Sandhogs. (1) *The site office*: 2 of key. (2) *The men who won't say his name*: 2 of lips; on fill, the Sandhogs leave. (3) *The survey*: 3 of book or lens. The tunnel bends under Crown Hill, to no station.

**A2-3. Rosa Hears Things.** Normal, open 4, vanishes, hint lips.
> Coyle's bookkeeper is playing stud tonight in the back room of the Gilded Bell with a precinct sergeant, and he plays worse the more he drinks. Rosa says she'll pour. You'd have to keep up with him.

Bouncer (Bar the Door aims at step 2), Flatfoot on the Take shown as Benny Lusk, Bookkeeper (Cook the Books aims at step 3). Scene: each turn Rosa pours, a temporary Shot of Rye into your hand. (1) *Buy in*: 1 of lips. (2) *Read his tell*: 3 of lens or lips. (3) *The payroll figure*: 2 of book.

**A2-4. The Hill Account.** Normal, open 4, vanishes, hint book. With *letter_found*, the second line shows and step 2 starts with 1.
> Coyle's money goes out every Friday to an account his bookkeepers call "the Hill," paid in silver, not cash. The Lantern Row Savings Bank clears it and keeps a night man who used to box.
> You have Ashworth's letter. You know whose name ought to be on the deposit slips.

2 Precinct Dicks moonlighting as guards. (1) *The night man*: Defeat all enemies, or 3 of lips or key. (2) *The deposit books*: 3 of book. (3) *The signature*: 2 of book or lens.

**A2-5. The Deacon's Furnace.** Elite (early), open 4, sours, hint lens.
> The Treasury men are coming for Leland Coyle on Friday, and Leland knows it. Tonight his books go into the furnace at the Coyle Brothers bottling plant, a page at a time, while he reads Lamentations aloud to the men feeding it. The Deacon doesn't go anywhere without his choir.

Coyle, 2 Torpedoes, Bookkeeper (Cook the Books aims at step 2). (1) *The loading dock*: 2 of key. (2) *The pages that haven't burned*: 3 of lens or book. (3) Defeat Leland Coyle. (4) *Out of the fire*: 4 of lens or boot.

**A2-6. Pour Night.** Elite (late), open 2, sours, hint boot.
> Gus Vukovich pours Local 12's footings, and lately he pours them at night, after the inspectors go home. Three men who talked to the Treasury are on tonight's roster. Gus has never once been late for a pour. The concrete truck is due at ten.

Gus the Bricklayer, 2 Sandhogs, Picket Captain. Rival: the concrete truck, run by the Scene (Advance 1 each turn), meter 5, result rewrites step 3 to 5 of boot or key. (1) *Over the site fence*: 3 of boot or key. (2) *The night roster*: 3 of lens or lips. (3) *Get the men out of the forms*: 4 of boot or key. (4) Defeat Gus.

**A2-7. Benny's Envelope.** Elite (Hard), open 4, sours, hint key.
> Benny Lusk wants to buy you a drink at the Gilded Bell, his treat, tonight only. He says it's about your pension. Benny never talked pensions in his life without two men standing behind him.

Benny Lusk, 2 Flatfoots on the Take. (1) *Hear him out*: 3 of lips or book. (2) *Count the men*: 3 of lens or key. (3) Defeat Benny Lusk. (4) *Out of the Bell*: 3 of key or boot.

### Act 3

**A3-1. The Man in the Rain.** Normal, open 4, vanishes, hint lips. Pays off the chain; fists or a name.
> A man is standing in the rain under the Kessler Viaduct, where the jungle used to be. He has stood there two days. He doesn't eat and he doesn't sit, and the rain runs off him like he's a lamppost. Old Tuesday won't go within a block of him, but he'll tell you who it looks like.

Hollow Man, 2 Sewer Rats; Scene, 1 or 2 arrive each turn, up to 4. (1) *Tuesday, from the end of the block*: 2 of lips. (2) *The chalk on his palms*: 3 of lens or book. (3) *Say his name*: Defeat the Hollow Man, or 3 of lips; starts with 2 if *joe_named*.

**A3-2. The Lamplighters' Round.** Normal, open 4, vanishes, hint boot. The act's straight fight.
> The lamplighters start their round on Crown Hill at dusk, forty-one lamps in the same order every night since 1849. Tonight they've added a stop at the Kessler yards, where nobody has paid for a gas lamp in thirty years. Somebody ought to be there when they light it.

3 Lamplighters, Masked Guest. Rival: the lamps, meter 5, result: a Guest from Below arrives; a dead Lamplighter lights no more. (1) *Stop the round*: Defeat all enemies, or 8 of boot or key.

**A3-3. Stop Press.** Normal, open 2, vanishes, hint lens.
> The composing room at the *Harrow Ledger* has set tomorrow's obituaries a day early: eleven paupers, all dead of the same thing, all in October. The copy came down from the Hill by hand and isn't to be touched. The type is still in the form, and type reads backwards.

2 Ushers (Hush aims at step 3), Lamplighter. (1) *Read the reversed type*: 3 of lens or book. (2) *The printer's wicket*: 2 of lips. (3) *Pull the column*: 3 of boot or key. With *fire_unanswered*, the lead adds: "One of the eleven is Lottie Brandt."

**A3-4. Ashworth's Mirrors.** Elite (early), open 4, sours, hint key.
> Alderman Corwin Ashworth wears a gray homburg and keeps a house at the top of Crown Hill with every curtain drawn. Over six years Abe Sorkin delivered forty silver hand mirrors there. Ashworth let his whole staff go on Monday. The lamps are lit in every room.

Ashworth, 2 Masked Guests; Scene, turn 3, a Guest from Below arrives. (1) *The front door, then the gallery*: 3 of key. (2) *The mirror that doesn't show the room*: 4 of lens or book. (3) Defeat Alderman Ashworth. (4) *Break it*: 4 of boot or key. With *letter_burned*, Ashworth starts with 2 Grit.

**A3-5. The Athenaeum Choir.** Elite (late), open 4, sours, hint boot.
> The League's choir rehearses Thursdays in the Athenaeum rotunda. Forty voices, says the *Ledger*'s society page, and it printed all forty names. The *Ledger*'s photographer counted forty-one, and he hasn't been back to the paper since. The rotunda doors lock at eight.

Honoria Vail, 3 Choristers. (1) *In before eight*: 2 of key. (2) *Find the forty-first voice*: 4 of lens or lips; on fill, the Forty-First (a Guest from Below in a choir robe) arrives. (3) Defeat Honoria Vail. (4) *Break the hymn*: 4 of boot or book.

**A3-6. Every Death in Harrow.** Elite (Hard), open 4, sours, hint book.
> The County Recorder keeps every death certificate since Harrow was a fort, and somebody up there writes the same cause of death on paupers every October. The office closes at six. The lamplighters start their round at dusk.

Recorder Penhallow, Lamplighter (rival, meter 4, result: a Guest from Below arrives). (1) *In after six*: 2 of key. (2) *The October ledgers*: 4 of book. (3) Defeat the Recorder. (4) *The signature*: 4 of lens or book.

## 9. Every archetype, every act

Hint symbols by rule 113, spine leads included. Every archetype has a lead in every act, and every act has one a pure combat deck can close by fighting.

| Hint | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| boot | Anchor route, Ninth Street, Tar Street, Big Sal, Peacoat | *Molly B.*, Pour Night | Lamplighters' Round, Athenaeum Choir |
| lens | Water Tower | Deacon's Furnace | Stop Press |
| lips | Wine Cellar, the Jungle, Cable Street (Hard) | Rosa, Union Hall | Man in the Rain |
| key | Ashworth Study, Clean Pair of Hands | Steward in the Footing, Benny (Hard) | Ashworth's Mirrors |
| book | Gray Homburg, Sorkin | Hill Account | Reading Room, Every Death (Hard) |

Act 1's spine now carries boot: every cold open has a Defeat-or-boot step, and the Ragman's Roofs case is mostly boot.

## 10. Enemies

Act 1's looks are the art tables' (`yard/games/four-dollars/art/story.ts` reads them); Acts 2 and 3 were painted from their own looks (`art/acts.ts`, `art/skins.ts`), which this section sums up. Patterns and numbers are the content's (`content-noir/src/act*/enemies.ts`, `spine.ts`, `house.ts`) and move with tuning; this section says what each one is and does. Each look names a distinct silhouette.

### Act 1, the street

Word gets around as the act goes on (mechanics rule 185, 2026-12-05): from day 5 the street knows a precinct man is asking after the Pruitt girl, and from day 9 the Ragman is paying for Augie's teeth. The ordinary cases bring one of their own harder men from then: Haller's friends in the Ashworths' cellar, a corner boy on Ninth, a second bull in the jungle, a razor man the Ragman pays.

- **Sewer Rat.** Fat wet rat, low and wide. Acts 1 and 3. Bites for 2.
- **Pickpocket.** Wiry young man in a newsboy cap and a too-long coat, one arm reaching: a diagonal. Jostle (5), then alternates Duck Away (6 Block) and Jostle.
- **Mugger.** Knit cap, hunched, lead pipe raised high. Swings for 3 every turn and gains 2 Grit each time, so each swing lands harder than the last.
- **Goon.** Flat cap, upright wide stance, fists on hips: a triangle. Punch (7) or Grab (3, 2 Exposed on you), never Grab twice running.
- **Nightbird.** Fox stole, cloche, cigarette held high. Character, not body. Never attacks. Whistle (a Mack arrives, up to 1), Distract (2 Exposed on you), Whistles Again (a Mack, up to 1); leaves on turn 4.
- **Mack.** Pinstripes, pomade, razor held low, one shoulder forward. Razor (6, 2 Bleeding) alternating with Patience (8 Block).
- **Jungle Buzzard.** Bearded heap of rags, broken bottle, crouched. Swig (2 Grit, and he passes you the bottle: a temporary Sneaky Pete, "Gain 2 energy. Drink 2. Exhaust.", lips) alternating with Bottle (6). The jungle pours for the stranger: drink with them for the energy, or spend the bottle's lips on proving you are not a bull (2026-12-04, drinking's third design: one Act 1 enemy pours a drink, as a choice and not a tax).
- **Yard Bull.** Long slicker, lantern in one hand, club in the other. Lantern Up (8 Block) alternating with Club (11, 2 Shaken on you).
- **Ragpicker.** Stooped under a bulging sack, hooked pole: a hump and a hook. Hook (6) alternating with Rags (a Bruise into your discard).
- **The Butler.** Tall, white-gloved, a tray of papers held toward a hearth. A rival. Feeds the Fire (Advance 1), then Turns Down the Lamps (Advance 1, and the study's search asks for lens alone), then Feeds the Fire every turn.
- **Debtor.** Another Act 1 sprite with a name and portrait inset: June, Leon, Haller or Stanley, whomever this run met (rule 146); otherwise "a yard man" on the Mugger. Shoves for 4. Leaves when *Read the debts* fills.

**Elites.** **Big Sal**, loan shark: huge, camel coat over his shoulders; mechanics §6.4. **The Peacoat**: a laughing sailor half again Augie's height; Two Swings (5 twice), Laugh It Off (12 Block, 1 Grit), repeating; 48 HP (the maintainer's ruling 2, 2026-12-04, resized to the expert's elite by tune-fights, 2026-12-06). **The Professor** (Hard): frail, in a mortarboard and moth-eaten gown, pointer raised; Rap the Knuckles (8, 2 Shaken on you), Hold Forth (12 Block, 2 Grit), Class Is in Session (a Pickpocket arrives, up to 1), repeating. Each of the three holds something worth taking (Big Sal's cash box, the Peacoat's watch money, the Professor's stash of lifts): closing an Act 1 elite's case pays its take, a second card reward of three rares (mechanics rule 100; teeth, 2026-12-06).

**Boss, the Ragman.** A coat of fifty coats, wider than tall, a ledger chained to his wrist. One round behind his Debtors: Open the Ledger (a Debtor arrives, up to 2), Hooked Pole (10), Foreclose (4, once for each Debtor), Call in a Debt (a Debtor, up to 2, and 1 Grit). Then he fights, the debts read or not: Hooked Pole, Hooked Pole, Count It Twice (7 twice, 1 Grit), repeating (teeth, 2026-12-06). *Read the debts* inside his first round ends his hiding at once: Call in a Debt becomes Count It Twice and Foreclose a second Hooked Pole. 180 HP (the maintainer's ruling 1, 2026-12-04, resized to the expert's boss by tune-fights, 2026-12-06, and grown for the bold build by tune-cards, 2026-12-06); with *cufflink* Open the Ledger becomes Hesitate (rule 139); warned (the Roofs), he fights so from his first turn.

### Act 2, the colliery and the mob

- **Bootlegger.** Coveralls, a crate of bottles at chest height: a box on legs. Pours you one (Drunk, rule 143) and stacks crates.
- **Torpedo.** Double-breasted suit, Thompson at the hip; the drum reads as a disc. Reloads (his Hesitate), then sprays, each spray a little harder. From day 5 the company's special police.
- **Miner.** A big tunnel worker in a red flannel shirt, mud to the chest, a carbide lamp on his helmet and a pick on his shoulder (the Sandhog's painting). The honest man: Pickaxe and Shore Up, and he is talked down in every case he is in.
- **Union Man**, Dunne's delegate. A union man in Hale's pay: moss-green work shirt, a white armband, a blank picket sign held high. Call the Line brings a Miner; Stir Them Up gives the room Grit.
- **Flatfoot on the Take.** Uniform a size too tight, an envelope at the breast pocket. Looks the other way, then Nightstick and Collect.
- **Precinct Dick.** Plainclothes: derby, belted raincoat, notebook out, leaning back. Book Him (a Bruise on top of your draw pile) and Rabbit Punch.
- **Bouncer.** Shaved head, tight tuxedo, arms folded: a block with no neck. Bar the Door makes his step ask 1 more, once; then Bounce and Fold Arms.
- **Bookkeeper.** Sleeve garters, green eyeshade, ledger held like a shield. Cook the Books makes his step ask 1 more or his defeat, once; then he swats and sends for the boys.
- **Deep Shift.** A gaunt miner with a slack, empty face and his lamp out, a collarless violet shirt, hands black to the elbow: a man who came up not right. Dig and The Hum (the room's Grit, and you Shaken).
- **Pale Crawler.** A blind white salamander as long as a man, flat to the floor. Bite (and Bleeding) alternating with Sinks into the Coal (Block). In Act 2 under Down Number Nine, and in Act 3's coal cellar at Act 3's numbers.
- **Diver.** A big man in old diving dress: a round brass helmet with its face port dark, sage-green canvas, lead boots, an air hose. Stand Between gives Mayor Hale 12 Block wherever the Diver stands; Shove. *Diving Dress*: the water can't reach him.

**Elites.** **Leland Coyle**, the Deacon: preacher's black, Bible and revolver; he burns the special police payroll at his bottling plant. **Gus the Bricklayer**: short and enormous, trowel, a hod of bricks on his shoulder; he pours footings at night over the men who talked. **Benny Lusk** (Hard): his own sprite, revolver drawn; Augie's old partner, who buys him a drink and calls the precinct.

**Boss, Mayor Hale.** Full evening dress, a red sash across his chest, a white carnation and a heavy gavel, standing in the black water to his waist. Open the Gate (Advance 1: the water rises), Gavel, Speech and Hold Him Under. *Amphibious*: the water doesn't hurt him. Harlan Dunne, his union man, stands as a person (section 7), never as an enemy.

### Act 3, the League and the house

- **Lamplighter.** League livery, a brass pole twice his height with a flame on top. Lights a lamp (Advance on its case's meter) and chalks your palm (a Chalked Palm into your discard). Cast as "a footman" at the Ball.
- **Masked Guest.** White tie, plain white half-mask, a coupe held out. Shield (Block to the enemy on its left) and Ring for the Staff (a Lamplighter).
- **Usher.** League black, a black enamel plate held flat. Hush makes his step ask 1 more, once; then Show You Out.
- **Chorister.** White surplice, open mouth, hymnal high: a pale column. Hold the Note (the room's Grit) and Hymnal.
- **Dead Man.** One of the drowned, standing in the rain with clean hands; a wall of HP that leaves when his name is said (Joe Mercer, in the Man in the Rain).
- **Faceless Guest.** A man-shape of dark with one lit window for a face, out of the mirrors. It leaves when any step fills (rule 140).
- **Pale Crawler.** As in Act 2, at Act 3's numbers.
- **Sewer Rat.** As in Act 1.

**Elites.** **Graves.** Tall, white-gloved: the Butler of Act 1's study, the same man on the same painting (section 7), keeping the house in Ashworth's Mirrors. **Honoria Vail**, choirmistress: tall, in silver, baton raised. **The County Recorder** (Hard): bent under a standing desk strapped to his back, quill raised; Every Death in Harrow.

**Boss, Alderman Ashworth.** Gray homburg, dove-gray overcoat, gray gloves, a sliver of mirror held low like a knife. Behind the glass his moves change with the kit's pieces (rule 193): the bell, the candle, the hymn and the chalk each take one of his moves away. **Ashworth's Reflection.** His silvered double, out of the glass, when his rival meter fills (*His reflection steps out*): Lunge and Stand Over You. It serves him and counts with him.

**Chalked Palm**, the Act 3 Junk card: "Your palm is chalked. Leaves your deck at the end of the act." (rule 145)

## 11. Names: cards, relics, drinks

Names are the mechanics bible's own (§6), so card data and art share one list.

**Cards (20).**
- **Jab** [boot]: "Not to hurt him. To make him listen."
- **Haymaker** [boot]: "Slow, honest and from the shoulder."
- **Flurry** [boot, key]: "The second punch had less distance to travel."
- **Bar Brawl** [boot, lips]: "Every chair in the Flats was hung together by a drunk."
- **Snoop** [lens]: "Half a block back, other side of the street."
- **Canvass** [lens, lips]: "Forty doors. Thirty-nine people who saw nothing."
- **Paper Trail** [lens, book]: "Every erasure casts a shadow."
- **Smoking Gun** [boot, lens]: "Turkish tobacco. Nobody in the Flats smokes Turkish."
- **Sweet Talk** [lips]: "She said go to hell. We were talking."
- **Bluff** [lips, lips]: "I said the Ragman sent me. He didn't. It worked."
- **Rumor Mill** [lips, book]: "By noon the whole Flats knew. By one it was true."
- **Con Artist** [lips]: "I didn't touch him. I stood where he'd have to."
- **Pick the Lock** [key]: "A hatpin, borrowed from a lady at the trolley stop."
- **Lie Low** [key, lens]: "There's room if you breathe out."
- **Grease Palm** [key, lips]: "A dollar opens a door. Five opens the one behind it."
- **Ace in the Hole** [key, lips]: "They took the badge. Nobody asked for the leather."
- **Cross-Reference** [book, lens, key]: "Arrested 1924, 1926, 1929. A creature of habit."
- **Deduce** [book]: "Every crime here was done once already, by somebody's father."
- **Hit Him with Everything** [book, boot]: "Five good reasons, and each disagreed with the others."
- **Eureka** [book, book]: "Twelve years of notebooks only I can read."

**Relics (10).**
- **Brass Knuckles**: "A dollar, off a kid in the Flats. The only honest dealer I met."
- **Pocket Loupe**: "Sorkin's spare. He wants it back."
- **Rap Sheet**: "Benny's carbon. He thinks he burned it."
- **Matchbook**: "From the Anchor, half a phone number inside."
- **Little Black Book**: "Not that one. Mine only has phone numbers in it."
- **Press Card**: "Off the *Ledger*'s night clerk, who won't need it for a while."
- **Hip Flask**: "Courage, by the ounce."
- **Iron Liver**: "Doc says it's the size of a football. Doc says that like it's a compliment."
- **Gin Mill**: "Rosa's back room, and a key to it."
- **Desk Sergeant's Ledger**: "Every name booked at the Fourth since 1920, and what they paid to leave."

**Drinks (6).**
- **Shot of Rye** [lips], the starter: "The third finger is for courage, and courage never paid a bill."
- **Bourbon** [lips]: "Nobody's my friend until the second drink."
- **Bathtub Gin** [wild]: "It opens doors, mostly the wrong ones."
- **Needle Beer** [boot]: "Near beer with the alcohol shot through the cork. A brawl for a nickel."
- **Coffee Royale** [lens]: "The rye keeps you warm on a stakeout. The coffee keeps you there."
- **Sacramental Wine** [book]: "Legal, if you're Father Benedek. He pours if you sit through the homily."

**Renamed in the game** (story v3, stage 1). The relic Four Dollars is **The Float** (id `float`), a boss relic with no line, the game's one money object; the card Mark is **Size Him Up** (id `mark`), so on screen "mark" means only an X, a chalk sign or the Hill's choosing (`04-cards-and-relics.md`). The lists above are the first draft's names and lines, kept for the art tables; the content's names are in `content-noir/src/cards/` and `relics/`.

## 12. Between runs: Room 9

Death restarts the whole run (rule 99). After a lost run, one panel plays in **Room 9** of the Fourth Precinct: green walls, a hanging bulb, no clock, a bare table, and Lieutenant Strand across it, his face beside his line. Each run is Augie's statement, and a death is a telling that stopped. One scene plays, the first in this order that the profile has not seen and whose condition holds, each once; each is one thing on the table, its own painting (`yard/packages/client/src/run/Room9.tsx`, BUILD-WORDS W10). The corner names the room, ROOM 9, FOURTH PRECINCT, and GO ON moves on to the run's summary.

1. **Told Different** (a first death in Act 3; the statement face down): "A man walked into a mirror? Tell it again, and leave the mirror out."
2. **Strand's Pen** (a death in Act 2; the statement and the pen): "Sign it where it says witness."
3. **Toe Tag** (a second death in Act 1; a blank toe tag): "The morgue sent this up. It's off a John Doe with tape on his knuckles, like yours."
4. **From the Top** (any death; the coffee): "You say you died, Mr. Sloane, and here you are drinking my coffee. Take it from the top."

With no scene left, Strand reads back from the statement's last page: "Your statement stops here. Take it from the top, slower this time." The scenes never change what the seed deals.

## 13. Art list

> **History.** Sections 13 to 17 are the first draft's art list, ideas, change log, requests to the mechanics bible and referee pass, kept as written. The art as built is `yard/games/four-dollars/art/` and `art-runs/yard-noir/`.

One image per pose, never multi-frame sheets. About 176 images:

- Augie: 8 poses.
- Regular enemies: 24 designs × 3 poses (idle, attack, hit) = 72. Debtor, Hollow Man and Hale's Shadow derive from other sprites.
- Elites: 9 × 3 = 27. Bosses: 3 × 5 (idle, two attacks, hit, defeat) = 15. The Landlord: 1 Scene image.
- Speaking busts: 8 recurring and 7 named lead characters = 15.
- Backgrounds: 5 district plates and 30 case rooms (13, 9 and 8 by act; the Water Tower, the Viaduct and Ninth Street use district plates).
- Story panels: Room 9, the ball going dark, the ending = 3.

Procedural: all text and chalk, the flood plane, lamp flames, the drunk sway, the Guest's brightening window.

## 14. Ideas held for later

- **The drunk second layer** (draft B): past Drunk 2, each district shows a hidden detail pointing at an open lead. Cost: about 18 overlay sprites (a crossfade to second plates fails, since the image tool cannot register them), a client layer system, and a fork on whether it makes drinking a must.
- **Benny's buy-off changing Act 3**: needs an Act 3 flag reader.
- **Story relics unlocked by deaths** (draft A): meta-progression, against a pure roguelike.

## 15. Change log

**Grafts applied.** From B: the owner's cellar and his docks-or-house split (A1-1, A1-2) with B's "Today is Thursday" copy; lifespans; the Ragman's three flag-chosen cases; Dunne's telegraphed hauls; the miscounted choir; one usable Room 9 hint per act; Willie's count as Tuesday's tallies; a pose per symbol; the Bent Cop as the Precinct Dick. From C: the Mourning Page as the Usher; each filled step lowering the flood; Stop Press; the wordless panel at the ball; the quiet last image; the Athenaeum grotesques; intents shown on the sprite; three card lines. From the judges: the Landlord and its Tenants, props and ages for the cast, Augie's exaggerated stoop and taped hand, Debtors on reused sprites, procedural signs, one plate per district, gated Act 3 wiki pages.

**Grafts declined.** B's drunk second layer (out of scope, section 14). B's weird in Acts 1 and 2, its thirteen motif and its watch rewind: they break "Act 3, it turns weird". C's register, serial, spatial bosses and most of its roster: off-genre and beyond a pose-swap rig. A's Bookkeeper removing paid symbols: progress never goes backward. A's Room 9 relic unlock: meta-progression.

**Defects fixed.** Minors: Dot and Stanley are 19, Cutpurses are adult Pickpockets, the Tenement Fire's child is Lottie Brandt, Nightbirds are drawn as characters. Real harm: Jamaica Ginger and Canned Heat cut. Act 1 boot starvation and Act 3's missing combat lead (section 9). Every spine scene and Hale's race now has steps. The ending's "which symbol paid" is the *dot_willing* optional step. Symbols paid to enemies became flee, Hesitate and on-fill removal. Debtors have a fallback. A1-8's generic elite now ties to the homburg. Mavis Dunleavy became Lottie Brandt. Mugger and Goon, Yard Bull and Flatfoot have distinct silhouettes. Names match the mechanics samples.

## 16. Requests to the mechanics bible

All fourteen are answered; the Referee section says how.

1. `stepFilled` that removes named enemies, summons, rewrites a later step and changes an enemy's or the Scene's pattern.
2. An enemy hook for "when any step fills" (Guest from Below).
3. Flag-gated starting progress on a step.
4. Rival results that summon as well as rewrite.
5. A two-part Scene intent and an amount that counts filled steps (the flood).
6. Enemy ops: add Drunk to you, give Block to an ally, cover the current step until hit, make each named ally attack.
7. Rewrite targets named per case (Bouncer, Bookkeeper, Mouth).
8. A Scene op adding a temporary card to the hand (Rosa).
9. A Junk card that leaves at the end of the act (Chalked Palm).
10. Debtor names and portraits from run flags.
11. A split lead with one text and a hint symbol per route.
12. Lifespans: §7's cellar says 3 days, §3.2 allows 2, 4 or 6.
13. Enemy count: §5 budgets 25 with elites; this file has 28 regular, 9 elites, 3 bosses.
14. Wiki gating for Act 3, and a profile input for Room 9 and "unseen first", kept out of the seed.

## 17. Referee

A consistency pass against `01-mechanics.md` and BRIEF.md on 2026-12-02. 27 lead texts and 38 cases were checked for notation, roster, rules, hint symbols, case sizes and last steps.

**Symbol coverage**, counting each step once for each symbol it names and a Defeat step as boot, across every lead and spine case: Act 1 boot 23%, lens 16%, lips 24%, key 18%, book 19%; Act 2 boot 24%, lens 21%, lips 19%, key 19%, book 17%; Act 3 boot 25%, lens 17%, lips 15%, key 23%, book 21%. All are inside 12 to 30%. Every hint symbol in §8 and §9 matches rule 113.

**How section 16 was answered.** 1: mechanics rules 138 and 139. 2: rule 140. 3: rule 141. 4: rule 61. 5: the amount `filledSteps`, and a Scene intent's parts run in order (rule 68). 6: rule 143 for Drunk; `gainBlock` on the enemy to the left; Foreclose became one attack per Debtor; the Usher's "cover the step until hit" needed new placement rules, so it became a Rewrite. 7: rule 142, with each case naming the step. 8: rule 144. 9: rule 145. 10: rule 146, chosen from the cases closed this run. 11: rule 147. 12: the cellar is 4 days. 13: 25 regular types once the Debtor and Hale's Shadow count with their bosses and the Mouth in the Wall is cut. 14: rule 150 for the profile. Act 3's wiki pages are folded instead of gated, because BRIEF §1.7 (owner) wants the wiki to show every card and enemy so a player can read up on what to expect, and a hosted page cannot know who has met what.

**Changes.**
- §4: "leaves" means flee, and "shown as" is a cast name. Intent numbers are drafts until lint 8 passes. The [R] markers are removed, since each is answered.
- Night Court: the Nightbird was in the roster but in no case, which left the owner's Act 1 "prostitutes" unplayed. She now opens the case with a Pickpocket, and her whistle brings Leon Hatch, a Mack. The old lineup's turn-1 incoming of 10 was also over the band top of 8.
- A1-2: Haller was not an enemy type, so the Anchor route has 3 Goons, the first shown as Fritz Haller. The Study sets *letter_found* only if the letter did not burn.
- A1-7: the fire adds 2 a turn, to match mechanics §6.5 and lint 8.
- A1-8: a Pickpocket has no Advance intent, so it could not fill the runner's meter. The Scene runs the runner instead, and a slow deck meets the Roofs.
- A2-3: "each opens with three Hesitates" had no rule, and it left turns 1 to 3 at zero incoming, against lint 8. It is removed. A2-3 has no key step, so the Bouncer and the Bookkeeper name their steps; the Act 2 cold open names the Bouncer's step too. Rosa's Shot is temporary.
- A2-6: the Scene's Advance is stated.
- Reading Room: its rival now summons a Guest from Below. The Mouth in the Wall is cut. Its only Rewrite aimed at step 1, which is nearly always filled before the Mouth arrives on turn 3 or later.
- Act 3 boss: "his Recite intents fill it" is now "his Advance intents", because Harrow Endures advances too.
- A3-3: the Ushers' Hush aims at step 3, and the lead shows *fire_unanswered* (rule 105).
- §6: Act 3 wiki pages are folded, not gated (see 14 above).
- §8: the intro says which budgeted content is still to write.
- §9: the Fulton Street cold open does not end on a Defeat-or-boot step, so the sentence now says every cold open "has" one.
- §10: the counts. Yard Bull's Club 9 becomes 8, the Act 1 normal single-hit top. The Professor's "Recite" becomes "Hold Forth", because it clashed with Hale's Recite. The Ragman's Foreclose becomes an amount, and the *cufflink* Hesitate becomes a swap. The Bouncer and Bookkeeper aim at "its case's step". The Lamplighter's "every enemy gains 2 Exposed" helped the player, so it becomes "2 Exposed on you". The Masked Guest shields itself when no enemy stands to its left. The Usher is redefined.
- §13: 24 regular designs, so about 176 images.

**Not resolved here.**
- Lint 8 (incoming per turn) was never computed for the story's cases, and many fail with the patterns as written. Examples: the Act 2 cold open's turn 2 (Bounce 10 plus two Nightsticks of 8, so 26 against a top of 15); A2-4 (0, 14, 0 against a bottom of 9); the Reading Room and A3-2, whose enemies deal nothing on turns 1 to 3; the Peacoat's turn 1 (24 against 14); the Ragman (0, 4, 20 against 10 to 16). Fixing them means choosing openers, HP and enemy lists per case, which is content tuning, so §4 now says so.
- Content still owed to mechanics §5: about 21 more lead texts, 2 Act 2 variant cases and the 8 street cases.
- 50 steps take one route only: 35 accept a single symbol, and 15 are bare Defeat steps (elites, bosses and the Anchor route). A single-symbol step still takes wilds from the Floor, Hunch and Fill, a Defeat step takes any damage, and the owner's own cellar has single-symbol steps, so none was changed.

## 18. Picture briefs kept from the first draft

> **History.** The first draft's ending and two of its Room 9 lines, kept because the art tables' story panels still find their sentences (`yard/games/four-dollars/art/tables.ts`, `PANEL`: `ledger`, `doorstep_home`, `doorstep_shut`, `last_image`, `ending`, `ball`), and its Night Court, whose sentence finds June Lacey and Leon Hatch (`PERSON`). The game as built ends as section 5 says and plays Room 9 as section 12 says.

**Ending.** The *Ledger* runs MAYOR HALE DEAD AT 71, HEART FAILURE, and the League elects a new chairman that week. With *dot_willing*, Dot walks home beside Augie and gives her mother the four dollars back. Without it, Augie drags her out; she comes home and never speaks to him again. Last image, wordless: under the Viaduct a man in a washed-out coat sits down on an oil drum, and Old Tuesday hands him a harmonica.

4. **You Told It Different** (first death in Act 3). "'The chandeliers went out.' Last time you said the band stopped." "I never told you about a last time." Strand wears a brass lamp pin from now on.

**The win.** Strand writes the number of runs on the file tab. "Seven tellings, Mr. Sloane. This is the one we'll keep." The file goes into the Athenaeum library under a brass lamp. Last image: the stenographer's shorthand is hobo chalk.

**The first draft's Night Court.** The desk sergeant, a voice: "Your witness is on the bench. Ragman's lawyer's on his way." June Lacey, who saw Dot run, sits behind the rail. A Nightbird and a Pickpocket have come for her; the Nightbird's whistle brings a Mack shown as Leon Hatch, and she whistles again on her third action, one Mack at a time: put her down before she whistles and no Mack comes; once he is in, he fights on without her. The lawyer's men, a Mugger and a Pickpocket, come on turn 4 or 5. (1) *June's story*: 3 of lips or lens. (2) *Out before the lawyer*: 3 of boot or book.
