# Her Mark's words, before and after

Every string a player of Her Mark reads, rewritten under `VOICE.md` (`docs/yard/harness/WORDS.md` is the standard), joined from the five sections into `words.json`, the one table the builders apply (`BUILD-WORDS.md`). Made by `yard/tools/words/join.ts`; run `node tools/words/join.ts` from `yard/` after a section changes (`--check` says whether this page and `words.json` are current). Where each fact the story needs now reaches a player is `facts.md`.

## Totals

### What one run reads

The run is the census's: the owner's run r-a7cea61f on Hard, its first ten minutes and Act 1 as he played them, then the census's walk to a win (`census.md`, "What one run reads"). Counted the way `census.md` counts: every string shown at rest on each screen, each distinct string once; tooltips and screen-reader labels are left out. "After" is the same walk with each string replaced by its new text, or gone when it is cut, the case cards and the walks home after a day in the office gone (`first-run.new.md`), and the new strings the owner's route shows (Augie's line and the note's foot on intro panel 4, Sal's card and ledger page, the paper's masthead, Stanley's line) on their screens. Acts 2 and 3 on this walk are the built cases with their new words; the plan's new cases (Down Number Nine, the Last Rally's and Sluice Gate Nine's new lines) are in the acts' own read-throughs and in the word counts below, not on this walk. Words painted into a picture are a line of their own.

| | First ten minutes: before | after | Act 1: before | after | A whole won run: before | after |
|---|---:|---:|---:|---:|---:|---:|
| story (narration and speech) | 447 | 195 | 1156 | 539 | 3368 | 1074 |
| the screen's own words (buttons, headings, labels, notices) | 97 | 58 | 161 | 67 | 281 | 83 |
| names (cases, leads, steps, enemies, cards, places) | 117 | 115 | 343 | 344 | 832 | 802 |
| card and relic text | 113 | 113 | 436 | 436 | 852 | 852 |
| pencil notes (once a profile) | 69 | 74 | 82 | 97 | 82 | 97 |
| painted into a picture (a sign, a page, a ledger row) | 0 | 13 | 0 | 33 | 0 | 33 |
| **Words, each string once** | **843** | **568** | **2178** | **1516** | **5415** | **2941** |
| Distinct strings | 136 | 116 | 307 | 260 | 675 | 497 |
| Words as shown, repeats included | 984 | 685 | 2770 | 2004 | 7463 | 4545 |
| Screens | 39 | 36 | 114 | 102 | 316 | 280 |
| Screens with no words | 0 | 8 | 0 | 19 | 1 | 68 |

### Strings and words, by section

Every row of the census that is not rules text is in exactly one section; "new" are strings a screen needs that the census did not hold (painted words, lines moved to a new speaker). Words by the census's rule, each row once.

| Section | Kept | Rewritten | Cut | New | Words before | Words after |
|---|---:|---:|---:|---:|---:|---:|
| seams | 8 | 17 | 124 | 10 | 1934 | 244 |
| act1 | 219 | 141 | 179 | 9 | 5617 | 2333 |
| act2 | 149 | 117 | 127 | 27 | 3927 | 1400 |
| act3 | 123 | 116 | 165 | 20 | 3724 | 1350 |
| chrome | 820 | 298 | 86 | 2 | 5556 | 5284 |
| **All** | **1319** | **689** | **681** | **68** | **20758** | **10611** |

## The story, in play order

The rows of the four story sections (seams, act1, act2, act3), in the order the census's walk meets them, stretch by stretch, grouped by the case or screen they show on; chrome's buttons, notices, tooltips and names are in `words.json`. Each row says what kind of string it is, its words before, and its words after: *kept* when they stand, *cut* when they go (`words.json` says what carries each one now). A new string stands under the row its screen shows beside it. Acts 2 and 3 are in the census's order of the built cases; the plan's days are in `sections/act2.read.md` and `sections/act3.read.md`.

## Before the run

### every visit

| | Before | After |
|---|---|---|
| title screen | HYPERDRAFT YARD | *kept* |
| title screen | Her Mark | *kept* |
| title screen | Harrow, 1931 | *kept* |

### every new run

| | Before | After |
|---|---|---|
| new-run screen | The Flats smell like wet coal and other people's laundry. Mrs. Pruitt's hands smelled like lye, and her carbon copy smelled like both. | *cut* |

## The run's opening

### Somebody's Been in Her Room

| | Before | After |
|---|---|---|
| case line | Two of them went up an hour ago. Said they were cousins. | Two fellas went up an hour ago. Said they were her cousins. |

### every run

| | Before | After |
|---|---|---|
| black line | Start with what I signed. | *cut* |

### once a profile (until a run shows the last panel)

| | Before | After |
|---|---|---|
| intro panel | Harrow, 1931. Hale's face on every wall. Men in every boxcar. | *cut* |
| intro panel | Ida Pruitt can't read. She brought me her carbon from '21. | I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me? |
| intro panel | It put Dot on the Ragman's account at nine. She ran. | That's my Dot. I owed the Ragman money, and he took her for it when she was nine. She's run off from him now. Will you bring her home? |
| intro panel | An X isn't a signature without a witness. I was the witness. | I put my X on that paper, and a policeman signed it for me. |
| new |  | I read it all to her except the line with my name. |
| new |  | OCT. 1921 |
| new |  | Ida Pruitt, her mark |

### between acts, and after the intro panels

| | Before | After |
|---|---|---|
| act card | ACT {ORDINAL[c.act] ?? c.act} | *kept* |

### once a profile, after the intro panels

| | Before | After |
|---|---|---|
| act card | On Account | *cut* |

### once a profile (until a run shows the last panel)

| | Before | After |
|---|---|---|
| intro panel | IDA PRUITT, | *cut* |
| intro panel | HER | *cut* |
| intro panel | X | *cut* |
| intro panel | MARK | *cut* |
| intro panel | WITNESS | *cut* |
| intro panel | A. SLOANE, | *cut* |
| intro panel | FOURTH PCT. | *cut* |
| intro panel | X | *kept* |
| intro panel | WITNESS | Witness: A. Sloane, Fourth Pct. |

## Act 1, day 1

### every run that reaches Act 1

| | Before | After |
|---|---|---|
| act call | Ida Pruitt on the landing, smelling of lye: 'They say you stood up to your captain. Read me this carbon. Bring my Dot home.' | *cut* |

### Somebody's Been in Her Room

| | Before | After |
|---|---|---|
| case card | Somebody's Been in Her Room | *kept* |
| case opening | Ida gave me the key to Dot's room. The landlady said two cousins had gone up an hour before me. Dot has no cousins. | *cut* |
| step name | Who sent you | Ask who sent them |
| step name | The loose floorboard | *kept* |

### whenever Ragpicker is in a case (Act 1)

| | Before | After |
|---|---|---|
| enemy name | Ragpicker | *kept* |

### Somebody's Been in Her Room

| | Before | After |
|---|---|---|
| enemy name | the Ragman's yard man | the Ragman's man |
| step name | Down the stairs | *kept* |
| case close | The cousins were the Ragman's, and they left by the window with nothing. Under the floorboard Dot had kept a train schedule, one line underlined. The landlady watched me read it. 'She paid on time,' she said. 'Mostly.' | Ragman's men, the both of them. Cousins! Well. She paid her rent on time. Mostly. |
| case close | She had one more thing, for free. | Here's one for nothing. |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Abe Sorkin had written a pawn ticket for every deal since 1903. The Ragman's people sold through him. Somebody had been in his back room. | *cut* |

### Somebody's Been in Her Room

| | Before | After |
|---|---|---|
| room name | Dot's Room | *kept* |
| case close | The cousins left by the window, one of them limping. The landlady swept up the glass and talked while she swept. Dot paid on time, mostly, and kept odd hours. | Out my window, the both of them, and one of them limping. Ragman's men, I'd say. And who pays for the glass? |

## Act 1, day 2

### an elite

| | Before | After |
|---|---|---|
| office passage | A card in my door: SEE SAL. Everybody on Tar Street owed Big Sal. He kept the Ragman's books himself, behind two of his boys. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | The Ashworths' maid went down for the Alderman's wine an hour ago and hadn't come up. Cook said the rats were bad. | *cut* |

### Act 1

| | Before | After |
|---|---|---|
| channel passage | The telephone. A voice that gave no name: | *cut* |

### every run that reaches Act 1

| | Before | After |
|---|---|---|
| office caption | Cable Street. Ida's carbon on the blotter, my name on it. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | Sorkin Writes Everything Down | *kept* |
| lead card | Sorkin keeps every pawn ticket. Somebody wants into his back room. | The Ragman's people pawn at Abe Sorkin's, and somebody's been in his back room. |

### Sorkin Writes Everything Down

| | Before | After |
|---|---|---|
| case opening | Sorkin's back room was behind a curtain. He saw me coming in the glass of his counter. | *cut* |
| case line | Never heard of her. Never heard of him. | The girl? Never heard of her. The Ragman? Never heard of him. |
| step name | Twenty-eight years of tickets | Sorkin's tickets |
| step name | The runner reaches the Ragman | *kept* |

### whenever The Runner is in a case (Act 1)

| | Before | After |
|---|---|---|
| enemy name | The Runner | *kept* |

### Sorkin Writes Everything Down

| | Before | After |
|---|---|---|
| step name | The silver buyer | Who buys the silver |

### whenever Pickpocket is in a case (Act 1)

| | Before | After |
|---|---|---|
| enemy name | Pickpocket | *kept* |

### whenever Mugger is in a case (Act 1)

| | Before | After |
|---|---|---|
| enemy name | Mugger | *kept* |

### Sorkin Writes Everything Down

| | Before | After |
|---|---|---|
| case close | Twenty-eight years of tickets, and Sorkin had never heard of anybody. The silver buyer was a charity. 'Melts it down for soup kitchens,' he said. One ticket put the Ragman's vault under his loft. | The silver? A charity buys it and melts it down for the soup kitchens. You saved my back room, so I'll tell you this much. The Ragman keeps a vault under his loft. |

## Act 1, day 3

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | The fire box on Tar Street had rung ten minutes and no engine came. Lottie Brandt was in the third-floor back. | *cut* |

### Act 1

| | Before | After |
|---|---|---|
| channel passage | Through the window, from Tar Street: | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | The Fire Bell | *kept* |
| lead card | The fire box rings on Tar Street. No engine comes. | Mr. Sloane! Fire on Tar Street, and no engine's come! Dot's friend Lottie is still up there! |

### Smoke Over Tar Street

| | Before | After |
|---|---|---|
| case card | Smoke Over Tar Street | *kept* |
| case opening | The fire box was still ringing. No engine. Lottie was in the third-floor back. | *cut* |
| step name | Find her | *kept* |
| step name | The jammed door | *kept* |
| step name | Out the window | *kept* |
| case close | Lottie came out the window coughing and wouldn't let go of the sill. Dot had been scared of a gentleman, she said. Not the Ragman. A gentleman. | You're the one looking for Dot? It wasn't the Ragman she was scared of, mister. It was some gentleman. |

## Act 1, day 4

### every run, day 4 (the midpoint; it must be followed by day 11)

| | Before | After |
|---|---|---|
| office passage | Old Tuesday climbed my stairs, which he never does. A red-haired girl had slept four nights in the jungle under the Viaduct. The jungle wouldn't want me. He'd come anyway. | *cut* |

### Act 1

| | Before | After |
|---|---|---|
| day off | A pot of coffee, the notebook, and the lamp until two. | *cut* |

## Act 1, day 5

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Mrs. Daly, who cooks for the Ashworths, could hear the maid down in the cellar, and the rats. She wasn't going down after either. | *cut* |

### every run, day 4 (the midpoint; it must be followed by day 11)

| | Before | After |
|---|---|---|
| lead card | The Jungle Under the Viaduct | *kept* |
| lead card | A red-haired girl slept four nights in the hobo jungle. | That redhead you're after slept four nights at my fire, under the Viaduct. The boys won't want a cop around. Come anyhow. |

### The Jungle Under the Viaduct

| | Before | After |
|---|---|---|
| case opening | Tuesday's fire under the Viaduct. Every man at it could tell a cop by his shoes. | *cut* |
| case line | They don't like your smell, Sloane. Precinct. | They can tell a cop by his shoes, Sloane. |
| enemy name | the road kid | the young tramp |
| step name | Learn the marks | Learn the chalk marks |
| step name | Dot's bedroll | *kept* |
| case line | Hers is the third roll from the fire. | *cut* |
| case close | Dot's bedroll held a cigarette tin of lockpicks and a train ticket west, never used. Tuesday walked me out past the bulls. 'She drew a mark on my pillar,' he said. 'One I never taught her.' | She had a ticket west and never used it. And she drew a mark on my pillar that ain't one of ours. |

## Act 1, day 6

### an elite

| | Before | After |
|---|---|---|
| office passage | The *Ledger*'s night clerk got his head opened under the Viaduct for twelve dollars and his notes. A man in a peacoat laughed the whole time. | *cut* |
| lead card | Big Sal's Back Office | *kept* |
| lead card | Big Sal keeps the Ragman's books behind one of his boys. | *cut* |

### Big Sal's Back Office

| | Before | After |
|---|---|---|
| case opening | Sal sees anybody who owes him. I told his boys at the door I owed him plenty. | *cut* |
| case line | Sloane. You come to pay, or to borrow? | *kept* |
| step name | Talk terms | *kept* |
| step name | The ledger | *kept* |
| step name | Defeat Big Sal | *kept* |
| case line | That's enough talk. | Boys. |

### whenever Big Sal is in a case (Act 1)

| | Before | After |
|---|---|---|
| enemy name | Big Sal | *kept* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Two hoods leaned on the newsstand on Ninth every Friday, for money the vendor never owed. It was Friday. | *cut* |

### Big Sal's Back Office

| | Before | After |
|---|---|---|
| case close | Sal's ledger had every name on Tar Street. Ida Pruitt's page said one girl, on account, 1921, and the witness was me. I tore it out, and Sal watched me do it. | There's your Pruitt. Look who witnessed it. Tear it out if you like, Sloane. It's still owed. |
| new |  | PRUITT, IDA · ONE GIRL, ON ACCOUNT · OCT. 1921 · WITNESS: A. SLOANE |
| new |  | TAR STREET · COLLECTED FOR THE RAGMAN |
| case close | One of Sal's boys had something to sell. | Want a tip? Costs a dollar. |

## Act 1, day 7

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | The Cook Won't Go Down | *kept* |
| lead card | The cellar kept the maid. Cook won't go after her. | This is Mrs. Daly, the Ashworths' cook. Would you come and get our Bridget out of the cellar? |

### Down in the Wine Cellar

| | Before | After |
|---|---|---|
| case card | Down in the Wine Cellar | *kept* |
| case opening | Mrs. Daly pointed at the cellar door with a ladle and went back to her stove. | *cut* |
| case line | It locks behind you, mister. | I dropped the bottle in the dark when the rats came, and now the door won't open! |
| step name | Calm her | *kept* |
| step name | Find the bottle | *kept* |
| step name | The locked door | *kept* |
| step name | Get her out | *kept* |
| case close | Bridget held my sleeve all the way up. She owed Fritz Haller eleven dollars, and Haller didn't want money now. He wanted a letter out of the Alderman's study. The butler had orders to burn it tonight. | Would you speak to Fritz Haller for me? I owe him eleven dollars, and now he wants a letter out of Mr. Ashworth's study instead. |

## Act 1, day 8

### an elite

| | Before | After |
|---|---|---|
| office passage | Mrs. Kowalczyk on my landing in her church hat. Her Stanley, nineteen, a bantamweight, hadn't been home in nine days. She'd seen him at the fish market holding a man's wallet. | *cut* |
| lead card | Twelve Dollars and a Watch | *kept* |
| lead card | A man in a peacoat laughed while he split a clerk's head. | Seen the paper? A fellow in a peacoat beat up one of their reporters under the Viaduct, and laughed the whole time. |

### Twelve Dollars and a Watch

| | Before | After |
|---|---|---|
| case opening | Payday under the Viaduct, a crowd to hide in. The Peacoat sat on the steps, laughing. | *cut* |
| case line | Twelve bucks and a watch, flatfoot. Want the time? | *kept* |
| step name | Through the payday crowd | *kept* |
| step name | Who paid him | Ask who paid him |
| step name | Defeat the Peacoat | *kept* |

### whenever The Peacoat is in a case (Act 1)

| | Before | After |
|---|---|---|
| enemy name | The Peacoat | *kept* |

### Twelve Dollars and a Watch

| | Before | After |
|---|---|---|
| case close | The Peacoat stopped laughing long enough. A gentleman in a gray homburg had paid him for the clerk's notes, a story about men who go missing from the jungle. I took the notes back to the *Ledger*. | All right, all right! Some swell in a gray hat paid me for that reporter's notebook. It was all about bums going missing out of the jungle. |

## Act 1, day 9

### a street case

| | Before | After |
|---|---|---|
| channel passage | A bakery truck went off Pier Nine before dawn with the driver in the cab. The harbor police were coming after lunch. | *cut* |

### an elite

| | Before | After |
|---|---|---|
| lead card | The School on Cable Street | *kept* |
| new |  | You won't tell my ma about the wallets, will you? |
| lead card | The Professor teaches pickpockets in a Cable Street cellar. | My Stanley hasn't been home in nine days, Mr. Sloane. He's a good boy. Then I saw him at the fish market, holding another man's wallet. |

### The School on Cable Street

| | Before | After |
|---|---|---|
| case opening | I trailed the class back from the fish market to Cable Street. Stanley was keeping the door. | *cut* |
| case line | Bantamweight, glass jaw. That's Stanley, keeping the Professor's door. | Ma sent you, didn't she? |
| enemy name | Stanley Kowalczyk | *kept* |
| step name | Past the lookouts | *kept* |
| step name | Talk Stanley out | *kept* |
| step name | Defeat the Professor | *kept* |
| case line | Class, we have a visitor. Pockets, please. | *kept* |

### whenever The Professor is in a case (Act 1)

| | Before | After |
|---|---|---|
| enemy name | The Professor | *kept* |

### The School on Cable Street

| | Before | After |
|---|---|---|
| case close | Stanley walked out of the school with his hands in his own pockets. I rode the trolley home with him. He didn't say a word until his mother's stop. | He didn't say a word till we got to his mother's stop. |

## Act 1, day 10

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Somebody was chalking marks on the Kessler yards' water tower. Not hobo marks. Two men who slept under it were gone, boots left behind. | *cut* |

### Act 1

| | Before | After |
|---|---|---|
| channel passage | Tuesday's chalk on my door frame, and a road kid: | Old Tuesday sent me. |
| day off | I slept on the cot under the map, with my shoes on. | *cut* |

## Act 1, day 11

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | Chalk on the Water Tower | *kept* |
| lead card | Strange chalk on the water tower, and two men gone. | Somebody's chalking the water tower down the yards, and it ain't our marks. Two fellas who slept under it are gone. Left their boots. |

### Chalk on the Water Tower

| | Before | After |
|---|---|---|
| case opening | Tuesday wouldn't come within a block of the tower. I found the brakeman instead, and bought him another. | *cut* |
| case line | Didn't see nothing. A gentleman. Buy me another. | Buy me another and maybe I'll remember. |
| step name | The mark, by matchlight | The chalk mark |
| step name | Copy it into the notebook | *kept* |
| enemy name | the yard boss | *kept* |
| step name | Over the fence | *kept* |
| case close | By matchlight the mark was a door with a man in it. The brakeman sobered up enough to say the rest: a Packard at two in the morning, a gray homburg chalking the tower. City plate. It slept behind a Pier Nine warehouse. | Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing. |

## Act 1, day 12

### Sorkin's Vault

| | Before | After |
|---|---|---|
| case card | Sorkin's Vault | The Ragman's Vault |
| case opening | Sorkin's tickets put the Ragman's vault under his loft. I went in under it. | *cut* |
| case line | Sorkin's tickets said under the loft. There's his vault. | *cut* |
| enemy name | Stanley Kowalczyk | *cut* |
| enemy name | a yard man | *cut* |
| step name | The vault door | *kept* |
| step name | The tickets | *kept* |
| step name | Read the debts | Read out their debts |
| step name | Defeat the Ragman | *kept* |
| case line | Reading my tickets, Mr. Sloane? Every one's a debt. | *kept* |
| step name | The loft stairs | *kept* |

### whenever The Ragman is in a case (Act 1)

| | Before | After |
|---|---|---|
| enemy name | The Ragman | *kept* |

### The Roofs

| | Before | After |
|---|---|---|
| case close | Fenn died laughing in his rags. Dot had traded him the black book for a train ticket west. He'd sold the book to the Dunne people from the Cut, and told them where she slept. | You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper. |

## Act 1, not on the walk

### Act 1, on hover

| | Before | After |
|---|---|---|
| office caption | I read it to her. Not the last line. | *cut* |

### Night Court

| | Before | After |
|---|---|---|
| case card | Night Court | *kept* |
| case opening | June Lacey saw Dot run, and the Fourth was holding her for vagrancy. I reached night court before the Ragman's lawyer. Just. | *cut* |
| case line | June Lacey's on the bench. Ragman's lawyer's on his way. | Better be quick, Sloane. This girl says she saw Dot Pruitt run, and the Ragman's lawyer is on his way. |
| room name | Night Court | *kept* |
| enemy name | the lawyer's man | *kept* |
| step name | June's story | *kept* |
| step name | Out before the lawyer | *kept* |
| case close | June told it twice, the same both times. Dot ran from a gentleman in gray gloves, not from the Ragman's boys. She ran toward the Viaduct. | It wasn't the Ragman's boys she ran from. It was a gentleman in gray gloves, and she ran for the Viaduct. |
| case close | The lawyer's men went out the side door and June went out the front. On the steps she told it fast: a gentleman in gray gloves, and Dot running for the Viaduct. | A gentleman in gray gloves, that's who she ran from, and she went toward the Viaduct. Now I'm going, before they come back. |
| case close | June knew one more thing. | *cut* |

### Fulton Street at Dawn

| | Before | After |
|---|---|---|
| case card | Fulton Street at Dawn | *kept* |
| case opening | Dot ran with a crew of dips off Fulton Street. They split the night's take on a stoop at dawn. One of them had something of hers. | *cut* |
| case line | Dot's old crew. One of them is carrying something of hers. | Dot ain't here, mister, and we don't know nothing. |
| room name | Fulton Street | *kept* |
| step name | Which one has it | Which one has her scarf |
| step name | Corner him | *kept* |
| step name | What Dot took | *kept* |
| case close | The kid with her scarf talked to keep his teeth. Dot had lifted a little black book off a gentleman slumming on Fulton. Since then every fence in Harrow wanted it. | She give me the scarf, honest. She picked the Ragman's book of debts right off his wrist, and now every crook in town is after it. |
| case close | The crew ran and left the kid with her scarf in the gutter. He talked to keep his teeth: a little black book, off a gentleman slumming on Fulton. | She give me the scarf, honest. She picked the Ragman's book of debts right off his wrist, and now every crook in town is after it. |
| case close | He had one more thing to trade. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | Down in the Wine Cellar | *kept* |
| lead card | The Ashworths' maid went down for wine an hour ago. | Our maid went down to the cellar an hour ago and hasn't come back up. Mr. Ashworth won't have the police in the house. |
| lead card | The Ashworths' maid, Bridget, went down for a bottle of the '09 an hour ago and hasn't come back up. Cook says the rats have been bad since the river rose, and that the cellar door sticks. | *cut* |

### Down in the Wine Cellar

| | Before | After |
|---|---|---|
| case opening | Cook let me in the kitchen door. The maid had been down an hour, and the cellar door sticks. | *cut* |
| room name | The Drain | The Wine Cellar |
| intent name | Rats | *kept* |
| intent name | Rats | *kept* |
| case close | I carried Bridget up past the dead rats. No bottle, and Cook docked her for it. On the stairs she told me the rest: Fritz Haller, eleven dollars, and a letter the butler would burn tonight. | Cook will dock me for that bottle, and I owe Fritz Haller eleven dollars besides. Now he wants a letter out of Mr. Ashworth's study instead. |

### when Down in the Wine Cellar closes (a follow-up)

| | Before | After |
|---|---|---|
| lead card | Her Employer's Letter | Mr. Ashworth's Letter |
| lead card | Haller drinks at the Anchor. The Alderman's papers burn tonight. | I'm to bring it to Fritz at the Anchor at closing time, if the butler don't burn it first. |
| lead card | Bridget owes Fritz Haller eleven dollars, and Haller has stopped asking for money. He wants a letter out of Alderman Ashworth's study. Haller drinks at the Anchor on Pier Nine with two friends until they close the place around him. The Alderman dines at the Athenaeum on Thursdays, and his butler has orders to burn his papers tonight. Today is Thursday. | *cut* |
| tooltip | The butler burns the Alderman's papers. | The butler burns the letter. |
| tooltip | Closing Time at the Anchor | *kept* |
| tooltip | The Ashworth Study | *kept* |

### Closing Time at the Anchor

| | Before | After |
|---|---|---|
| case card | Closing Time at the Anchor | *kept* |
| case opening | Haller drank at the Anchor on Pier Nine until they closed it around him. Bridget's eleven dollars was my excuse. | *cut* |
| case line | Bridget sent you? She owes me eleven. | Bridget sent you? Then tell her we're square. |
| room name | The Anchor | *kept* |
| enemy name | Fritz Haller | *kept* |
| step name | Corner Haller | *kept* |
| step name | Who wants the letter | Get the letter |
| case close | Haller had the letter already, folded small in his hatband. He couldn't read it. I could. Ashworth's hand, about silver going up the Hill every Friday. | Take it. I can't read it anyhow. |
| case close | His friends went home early, carried. Haller gave up the letter from his hatband before I asked twice. Ashworth's hand, about silver going up the Hill. | All right! It's in my hatband. |
| case close | Haller sold me one more thing for a beer. | *cut* |

### The Ashworth Study

| | Before | After |
|---|---|---|
| case card | The Ashworth Study | *kept* |
| case opening | The Alderman dined at the Athenaeum on Thursdays. His housekeeper let me in by the area door and didn't watch. | *cut* |
| case line | Mr. Ashworth dines out Thursdays. You were never here. | *cut* |
| room name | The Study | *kept* |
| enemy name | the footman | *kept* |
| enemy name | the Alderman's driver | the Ashworths' driver |
| step name | Search the study | *kept* |
| step name | The locked cabinet | *kept* |
| step name | Pocket the cufflink | *kept* |
| step name | The letter burns | The butler burns the letter |
| case close | The letter was in the cabinet, in Ashworth's own hand, about silver going up the Hill. The housekeeper let me out the way I came. 'You were never here,' she said again. | *cut* |
| case close | The footman and the driver left by the kitchen. The butler stood at his fire with nothing to burn. The letter was in the cabinet: Ashworth's hand, silver going up the Hill. | *cut* |
| case close | The butler got the letter into the fire first. I read the ash. The paper was Ashworth's, and so was the hand. The housekeeper let me out. 'You were never here.' | *cut* |
| case close | I kept a cufflink off his desk: a little brass lamp. | *cut* |
| case close | At the area door she said one more thing. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | Mrs. Daly cooks for the Ashworths and doesn't care for policemen, even former ones. The maid went down for the Alderman's wine and the cellar kept her. Mrs. Daly can hear her down there, and the rats, and she isn't going down after either one. | *cut* |
| lead card | Old Tuesday says somebody's been chalking marks on the water tower at the Kessler yards. Not hobo marks: he knows all those. Two men who bedded down under the tower this month were gone by morning, and they left their boots. The night brakeman saw something and keeps buying rounds to forget it. The railroad bulls have started sleeping in the yard office. | *cut* |

### Chalk on the Water Tower

| | Before | After |
|---|---|---|
| case card | Chalk on the Water Tower | *kept* |
| case opening | I paid the brakeman's tab at the Anchor. He walked me as far as the yard fence. | *cut* |
| room name | The Yard Office | The Water Tower |
| case close | The bulls went back to their office with their lanterns broken. At the fence the brakeman said the rest: a Packard at two in the morning, a gray homburg chalking. City plate. It slept on Pier Nine. | Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing. |
| case close | The mark went into my notebook. | *cut* |

### when Chalk on the Water Tower closes (a follow-up)

| | Before | After |
|---|---|---|
| lead card | The Gray Homburg | The Packard on Pier Nine |
| lead card | A gray homburg chalked the tower. His Packard sleeps on Pier Nine. | *cut* |
| lead card | The brakeman swears a gentleman's Packard idled by the water tower at two in the morning while a man in a gray homburg chalked its legs like a schoolteacher. The Packard wears a city plate and parks nights behind a Pier Nine warehouse with a new padlock on an old door. | *cut* |

### The Gray Homburg

| | Before | After |
|---|---|---|
| case card | The Gray Homburg | The Packard on Pier Nine |
| case opening | The Packard slept behind a Pier Nine warehouse. New padlock, old door. I brought a hatpin. | *cut* |
| room name | Under the Pier | *kept* |
| intent name | Rats | *kept* |
| enemy name | the Packard's driver | *kept* |
| step name | The new padlock | *kept* |
| step name | The crates | *kept* |
| step name | The bill of lading | The shipping papers |
| case close | The crates held silver: plate, hand mirrors, a candlestick with the parish filed off. The bill of lading said C.I.L., by hand. Under the pier, the harbor police were hauling out a man with no shoes and chalk in his palms. | That's three this month out of the lake with no shoes on. |
| new |  | CIVIC IMPROVEMENT LEAGUE · CROWN HILL |
| case close | The Packard's driver went off the pier and came up somewhere else. Under the pier, the harbor police were hauling out a man with no shoes and chalk in his palms. | That's three this month out of the lake with no shoes on. |

### when The Gray Homburg closes (a follow-up)

| | Before | After |
|---|---|---|
| lead card | A Clean Pair of Hands | No Name on the Tag |
| lead card | Doc has a nameless floater with chalk ground into both palms. | I've got your man from under the pier, Augie. He's got no name, and there's chalk ground into both his palms. The Ragman's people keep asking for his coat. |
| lead card | Doc Hennessy has a floater out of the Narrows with no name, no shoes, chalk ground into both palms and the cleanest fingernails Doc ever saw on a working man. Doc wants a name before the city buries him under a number, and can't be seen letting you in. The Ragman's people have been by twice, asking after the dead man's coat. | *cut* |

### A Clean Pair of Hands

| | Before | After |
|---|---|---|
| case card | A Clean Pair of Hands | No Name on the Tag |
| case opening | Doc left the coal door open and his back turned. The floater had a number. I meant to get him a name. | *cut* |
| case line | Coal door's open. You didn't get it from me. | *cut* |
| room name | The Morgue | *kept* |
| step name | The coat lining | *kept* |
| step name | Who he was | *kept* |
| case close | The coat lining held a harmonica reed and nothing else. Doc knew the reed. Whistling Joe Mercer, who played for nickels under the Viaduct. Doc wrote the name on the tag and drank to it. | That's Whistling Joe Mercer's harmonica. He played it for nickels under the Viaduct. I'll put his name on the tag. |
| case close | The pickers left without the coat. Doc held up a harmonica reed from the lining and knew it: Whistling Joe Mercer. He wrote the name on the tag and drank to it. | That's Whistling Joe Mercer's harmonica. He played it for nickels under the Viaduct. I'll put his name on the tag. |
| case close | Doc poured two and told me one more thing. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | The night brakeman at the Kessler yards was drinking to a pair of empty boots under the water tower. He'd seen something. | *cut* |
| lead card | The Brakeman's Tab | *kept* |
| lead card | The brakeman drinks to empty boots under the water tower. | The brakeman at the yards saw something under the water tower. He's been drunk ever since. |
| lead card | The night brakeman at the Kessler yards has run up a tab at the Anchor that a brakeman can't pay. He drinks to a pair of boots standing under the water tower with nobody in them. There's chalk on the tower's legs, he says, and it isn't any mark the bums use. The yard bulls won't let anybody close enough to read it. | *cut* |
| lead card | Ninth Street Shakedown | *kept* |
| lead card | Two hoods squeeze the Ninth Street newsstand. Today is Friday. | Two fellas lean on the newsstand man on Ninth every Friday, for money he never borrowed. It's Friday. |
| lead card | Two hoods have been leaning on the newsstand on Ninth for protection the vendor never asked for. He pays them Fridays. Today is Friday, and he'd rather pay you. | *cut* |

### Ninth Street Shakedown

| | Before | After |
|---|---|---|
| case card | Ninth Street Shakedown | *kept* |
| case opening | Friday on Ninth. The vendor saw me coming and put his cigar box under the counter. | *cut* |
| case opening | I bought a paper I didn't want and stood where the hoods would have to walk around me. | *cut* |
| room name | Ninth Street | *kept* |
| enemy name | their collector | the collector |
| step name | What they took | *kept* |
| step name | Run them off | *kept* |
| case close | The vendor got his week back and counted it twice. He didn't want me next Friday. He wanted to watch them go, and he had. | I never borrowed a dime from the Ragman, and they've been taking interest off me every Friday since spring. |
| case close | The hoods left Ninth holding their arms, and the collector held his. The vendor counted his week twice and gave me a paper for nothing. | I never borrowed a dime from the Ragman, and they've been taking interest off me every Friday since spring. |
| case close | He folded the paper with a page turned down. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | The newsstand man on Ninth left a leg at the Marne. Two hoods took his week out of a cigar box every Friday. | *cut* |
| lead card | The Cigar Box | *kept* |
| lead card | Every Friday two hoods count a one-legged man's week. | Every Friday two hoods clean out the cigar box at the newsstand on Ninth. |
| lead card | The man who runs the newsstand on Ninth left a leg at the Marne and doesn't run anywhere now. Every Friday two hoods take his week out of the cigar box he keeps it in, and he watches them count it. He'd like it back. Mostly he'd like to watch them go. | *cut* |
| channel passage | Smoke over Tar Street. Number 112, where Lottie Brandt boards, Dot's last friend. The fire company was out front, haggling. | *cut* |
| lead card | Smoke Over Tar Street | *kept* |
| lead card | Tar Street is burning, with Dot's last friend inside. | There's a fire on Tar Street, at the house where Dot's friend Lottie boards. Would you go? |
| lead card | Smoke over Tar Street. Number 112 is where Lottie Brandt boards, the last friend of Dot's who still speaks to Dot's mother. The landlord's fire insurance was paid up Monday. The fire company is out front, arguing about who's paying them. | *cut* |
| tooltip | The act's midpoint case gains a Goon. | The Jungle Under the Viaduct gets one more enemy. |

### Smoke Over Tar Street

| | Before | After |
|---|---|---|
| case opening | Smoke out of every window of 112. The stairs had gone first. Lottie was still up there. | *cut* |
| room name | The Fire | *kept* |
| intent name | Fire | Smoke |
| intent name | Fire | Flames |
| case close | Wrapped in my coat, she told me one more thing. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | The box on the corner of Tar Street has been ringing for ten minutes and no engine has come. A woman in the street says the girl in the third-floor back is Lottie Brandt, who still writes to Dot's mother. The stairs went first. The fire company is two blocks off, waiting to hear who's paying. | *cut* |
| lead card | Abe Sorkin has kept every pawn ticket he's written since 1903. The Ragman's people sell through him, which Sorkin will deny to your face. He denies it slower to men who know what they're talking about. Somebody has been in his back room twice this week, and not to pawn anything. | *cut* |

### Sorkin Writes Everything Down

| | Before | After |
|---|---|---|
| case card | Sorkin Writes Everything Down | *kept* |
| case opening | I put Ida's pawn ticket on Sorkin's counter. He looked at it like it owed him money. | *cut* |
| room name | The Back Room | *kept* |
| case close | The back room was kindling, and Sorkin was under his desk. His tickets put the Ragman's vault under the loft. The noise carried uptown. The Ragman would know I was coming. | Look at my back room, Mr. Sloane! All right, the Ragman keeps a vault under his loft. And you think he didn't hear all that? |
| case close | Twenty-eight years of tickets, and Sorkin had never heard of anybody. The silver buyer was a charity. 'Melts it down for soup kitchens,' he said. One ticket put the Ragman's vault under his loft. | The silver? A charity buys it and melts it down for the soup kitchens. You saved my back room, so I'll tell you this much. The Ragman keeps a vault under his loft. |
| case close | His runner was out the back before I turned a page. | And the boy who went out the back while you read? Where do you think he's running? |
| case close | The back room was kindling, and Sorkin was under his desk. His tickets put the Ragman's vault under the loft. The noise carried uptown. The Ragman would know I was coming. | Look at my back room, Mr. Sloane! All right, the Ragman keeps a vault under his loft. And you think he didn't hear all that? |
| case close | Sorkin had heard of one thing, for a dollar. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Ida pawned her wedding band at Sorkin's for the Ragman's interest. 'He gave me a paper,' she said. 'I made my mark. Who reads?' | *cut* |
| lead card | A Wedding Band | *kept* |
| lead card | Ida pawned her wedding band at Sorkin's. He keeps every ticket. | Ida Pruitt pawned her wedding ring at Sorkin's to pay the Ragman. |
| lead card | Ida Pruitt pawned her wedding band at Sorkin's to meet the Ragman's interest. Sorkin wrote her a ticket the way he writes everybody one, in a hand like a bank's, and he keeps a copy. If anybody in the Flats wrote down where Dot sold what she took, it was Abe Sorkin. He'll tell you he never heard of her. | *cut* |

### every run, day 4 (the midpoint; it must be followed by day 11)

| | Before | After |
|---|---|---|
| lead card | Old Tuesday keeps the chalk for the jungle under the Kessler Viaduct, and Tuesday says a red-haired girl slept there four nights running. The jungle doesn't like men who smell of the precinct. The yard bulls come through at dark. | *cut* |

### The Jungle Under the Viaduct

| | Before | After |
|---|---|---|
| case card | The Jungle Under the Viaduct | *kept* |
| room name | The Jungle | *kept* |
| case close | The bulls carried their own out. Tuesday found her bedroll himself: lockpicks in a cigarette tin, a train ticket west, never used. He didn't thank me. He poured me coffee. | She had a ticket west and never used it. And she drew a mark on my pillar that ain't one of ours. |
| case close | Then he taught me the rest of the marks. | *cut* |
| case close | Tuesday spat in the fire and had one more. | *cut* |

### an elite

| | Before | After |
|---|---|---|
| office passage | Sal heard I was coming and doubled the boys at his door. | *cut* |
| office passage | Sal had heard a precinct man was asking. | *cut* |
| lead card | Big Sal collects on Tar Street for the Ragman, and he keeps the books himself, behind a door and one of his boys. He'll see anybody who owes him money. Everybody on Tar Street owes him money. | *cut* |

### Big Sal's Back Office

| | Before | After |
|---|---|---|
| case card | Big Sal's Back Office | *kept* |
| room name | The Back Office | Sal's Office |

### an elite

| | Before | After |
|---|---|---|
| office passage | The Peacoat signed on a coal boat, jumped ship, and came back. He'd heard. | *cut* |
| office passage | The notes were about men like Joe Mercer. | *cut* |
| lead card | A night clerk from the Harrow Ledger got his head opened under the Kessler Viaduct for twelve dollars, a pocket watch, and his notes for a story about men who go missing from the jungle. The man who did it wears a sailor's peacoat and laughs the whole time. Sergeant Lusk would like it known that he'll be at the other end of his beat until eleven. | *cut* |

### Twelve Dollars and a Watch

| | Before | After |
|---|---|---|
| case card | Twelve Dollars and a Watch | *kept* |
| room name | Under the Viaduct | *kept* |
| case close | The clerk, bandaged, gave me a tip for them. | *cut* |

### an elite

| | Before | After |
|---|---|---|
| office passage | The Professor moved his school one cellar over and doubled the lookouts. | *cut* |
| lead card | Stanley Kowalczyk is nineteen, a bantamweight with a glass jaw, and he hasn't been home in nine days. His mother has seen him outside the fish market holding a man's wallet. A man called the Professor runs a school in a cellar on Cable Street, and the lessons aren't in reading. | *cut* |

### The School on Cable Street

| | Before | After |
|---|---|---|
| case card | The School on Cable Street | *kept* |
| room name | The Cellar School | *kept* |
| case close | At the door Stanley found his voice. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | A shell game on Cable and Ninth drew a crowd that never won. The shell man's friend carried a pipe. | *cut* |
| lead card | The Shell Game | *kept* |
| lead card | A crowd that never wins, and a shell man with fast hands. | Nobody ever wins at that shell game on Cable and Ninth. |
| lead card | There's a shell game on the corner of Cable and Ninth with a crowd around it that never seems to win. The man moving the shells has fast hands and a friend with a length of pipe. The beat cop gets a dollar a day to like card tricks. | *cut* |

### The Shell Game

| | Before | After |
|---|---|---|
| case card | The Shell Game | *kept* |
| case opening | Cable and Ninth. I watched three rounds of the shells before I watched the hands. | *cut* |
| case line | Find the pea, mister. Two bits a look. | *kept* |
| room name | Cable and Ninth | *kept* |
| enemy name | the shell man | *kept* |
| enemy name | the muscle | *kept* |
| enemy name | the beat cop | *kept* |
| step name | Watch the shells | *kept* |
| step name | The crowd's money | *kept* |
| case close | The crowd got its money back and didn't thank me. The shell man kept his hands. I kept the pea. | *cut* |
| case close | A man in the crowd owed me now. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | The super at 40 Tar Street couldn't light the furnace for the rats. The tenants were burning their chairs. | *cut* |
| lead card | Rats in the Coal Cellar | *kept* |
| lead card | Rats in the coal cellar, and the tenants burning their chairs. | The furnace has been out all week at 40 Tar Street. |
| lead card | The super at 40 Tar Street can't light the furnace, because the coal cellar is full of rats and he won't go down. The tenants are burning their chairs. He's offered a dollar to anybody who will, and the dollar is still in his pocket. | *cut* |

### Rats in the Coal Cellar

| | Before | After |
|---|---|---|
| case card | Rats in the Coal Cellar | *kept* |
| case opening | The super held the lantern at the top of the stairs and not one step lower. | *cut* |
| case line | Dollar's yours if you light it. I ain't going down. | *kept* |
| room name | The Coal Chute | *kept* |
| intent name | Rats | *kept* |
| intent name | Scratching | Boarded up |
| step name | Block the chute | *kept* |
| step name | The furnace | Light the furnace |
| case close | The furnace caught on the second match. The super paid me the dollar and looked like he wanted it back. | *cut* |
| case close | He leaned on his shovel and talked. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| lead card | A Truck Off Pier Nine | *kept* |
| lead card | A bakery truck went off Pier Nine with the driver inside. | *cut* |
| lead card | A bakery truck went off the end of Pier Nine before dawn with the driver still in the cab. The water is cold enough to stop a heart in ten minutes. The harbor police are coming by launch, which means they're coming after lunch. | *cut* |

### A Truck Off Pier Nine

| | Before | After |
|---|---|---|
| case card | A Truck Off Pier Nine | *kept* |
| case opening | The cab was going down nose first. The harbor police were still at lunch. | *cut* |
| room name | The Cold Water | The Lake |
| intent name | Cold water | *kept* |
| intent name | Cold water | Rising water |
| step name | The cab door | Force the cab door |
| step name | The driver's belt | Haul the driver out |
| step name | Up the ladder | *kept* |
| step name | The glovebox | Search the glovebox |
| case close | The driver came up blue and swearing about his bread. I sat on the pier with him until his teeth stopped. | *cut* |
| case close | When his teeth stopped, he talked. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | Two stevedores were swinging at each other outside the Anchor, over a woman neither had met. The crowd was betting. | *cut* |
| lead card | Two Drunks Swinging | *kept* |
| lead card | Two stevedores swinging outside the Anchor, and the crowd betting. | *cut* |
| lead card | Two stevedores came out of the Anchor swinging at each other over a woman neither of them has met. They're big enough that the crowd is betting instead of stepping in. Sooner or later one of them is going to kill the other by accident. | *cut* |

### Two Drunks Swinging

| | Before | After |
|---|---|---|
| case card | Two Drunks Swinging | *kept* |
| case opening | Outside the Anchor the crowd made a ring and laid money on it. | *cut* |
| case line | Nobody talks about Rosie like that. Nobody! | *kept* |
| room name | The Crowd | *kept* |
| intent name | A Round | A drink for you |
| intent name | Bets | Laying bets |
| enemy name | the big one | *kept* |
| enemy name | the little one | *kept* |
| enemy name | the crowd's champion | *kept* |
| step name | Get between them | *kept* |
| step name | Break it up | *kept* |
| case close | Both stevedores woke up friends. Neither had met Rosie. They bought me a beer to prove it. | *cut* |
| case close | Over the beer, one of them talked. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | A yard bull had a drifter against a boxcar at the Kessler yards. The drifter said he knew me from the Fourth. | *cut* |
| lead card | The Paddy Wagon | *kept* |
| lead card | A yard bull has a drifter who knew me at the Fourth. | A railroad cop's got a drifter against a boxcar at the yards. The drifter says he knew you on the force. |
| lead card | A yard bull has a drifter off the morning freight up against a boxcar at the Kessler yards, and somebody has called the wagon. The drifter says he knew you at the Fourth, back when you had a badge. The wagon doesn't stop for old times. | *cut* |

### The Paddy Wagon

| | Before | After |
|---|---|---|
| case card | The Paddy Wagon | *kept* |
| case opening | The drifter saw me from the boxcar and called me by my old rank. | *cut* |
| case line | Sloane! From the Fourth! Tell him I'm all right! | Sloane! Tell him you know me! Tell him I'm all right! |
| room name | The Wagon | *kept* |
| enemy name | the wagon cop | *kept* |
| enemy name | the wagon driver | *kept* |
| step name | The drifter's story | Hear him out |
| step name | Get him clear | *kept* |
| case close | The wagon went back empty. The drifter had never been at the Fourth; he'd read my name in the paper, at the trial. He thanked me anyway. | I never knew you, Mr. Sloane. I read about you in the paper, when you went up against your captain. Thanks all the same. |
| case close | He had one thing worth a dime. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | A picker lifted a dead man's burial coat off a bench on Pier Nine. His widow wanted it back. | *cut* |
| lead card | The Ragman's Cart | *kept* |
| lead card | A picker lifted a dead man's burial coat off a bench. | A widow wants her husband's good coat back. The Ragman's pickers took it off his body on Pier Nine. |
| lead card | A widow on Pier Nine says one of the Ragman's pickers lifted her husband's good coat off the bench where he died, before the morgue wagon came. It's the coat he was to be buried in. The picker's cart is two streets over, and the yard bulls don't trouble him. | *cut* |

### The Ragman's Cart

| | Before | After |
|---|---|---|
| case card | The Ragman's Cart | *kept* |
| case opening | Two streets from the widow, a cart piled with other men's coats. | *cut* |
| case line | Finders keepers, mister. Dead man don't need a coat. | Finders keepers. Dead man don't need a coat. |
| room name | Pier Nine | *kept* |
| enemy name | June Lacey | *cut* |
| enemy name | Leon Hatch | *cut* |
| enemy name | Fritz Haller | *cut* |
| enemy name | Stanley Kowalczyk | *cut* |
| enemy name | a yard man | *cut* |
| step name | Which cart | *kept* |
| step name | The good coat | *kept* |
| case close | The widow got the good coat back, still warm from the picker. She'd bury him in it Thursday. | *cut* |
| case close | She pressed a nickel and a rumor on me. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | A new man in the jungle wouldn't share his fire or his name, and the coffee had gone short. | *cut* |
| lead card | Coffee in the Jungle | *kept* |
| lead card | A new man in the jungle is drinking everybody's coffee. | Somebody's been taking the coffee since the new man came. |
| lead card | There's a new man in the jungle under the Viaduct who won't share his fire or give his name. Old Tuesday says the coffee has gone short since he came, and the coffee was most of what they had. Tuesday would like a word said to him, by somebody else. | *cut* |

### Coffee in the Jungle

| | Before | After |
|---|---|---|
| case card | Coffee in the Jungle | *kept* |
| case opening | Tuesday pointed with his chin at a man alone by his own fire. | *cut* |
| case line | Won't share his fire. Won't give a name. Coffee's short. | That's him, Sloane. He won't listen to me, but he might listen to you. |
| room name | The Jungle | *kept* |
| enemy name | the new man | *kept* |
| enemy name | the road kid | the young tramp |
| enemy name | the new man's partner | *kept* |
| step name | Ask Tuesday about him | *kept* |
| step name | Share the coffee | *kept* |
| case close | The new man shared his fire after that, and his name, which was Carl. The coffee came back. Tuesday said nothing, which is his thanks. | *cut* |
| case close | Tuesday spat in the fire and had one more. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | Two dips worked the Cable Street trolley at the shift change. The motorman got a quarter not to look. | *cut* |
| lead card | Dips on the Trolley | Pickpockets on the Trolley |
| lead card | Two dips work the Cable Street trolley at the shift change. | The motorman on the Cable Street trolley takes a quarter to look the other way. |
| lead card | Two dips work the Cable Street trolley at the shift change, one to jostle and one to lift. The motorman sees it every night and gets a quarter for every stop he doesn't look back at. The next stop is the car barn, and nobody gets off there but them. | *cut* |

### Dips on the Trolley

| | Before | After |
|---|---|---|
| case card | Dips on the Trolley | Pickpockets on the Trolley |
| case opening | I rode the Cable Street car to the end of the line, standing. | *cut* |
| case line | Next stop, the car barn. End of the line. | *kept* |
| room name | The Trolley | *kept* |
| enemy name | the jostler | *kept* |
| enemy name | the lifter | *kept* |
| enemy name | the motorman's friend | *kept* |
| step name | Before the next stop | *kept* |
| case close | The dips got off at the car barn, and so did I. The motorman looked back for the first time in a year. | *cut* |
| case close | At the barn, the motorman had a word. | *cut* |

### Act 1

| | Before | After |
|---|---|---|
| channel passage | A note under the door, in pencil: | *cut* |
| channel passage | The evening *Ledger*, thrown up the stairs: | *cut* |
| channel passage | A toe tag through the slot, in Doc's hand: | *cut* |
| channel passage | Ida Pruitt on the landing, smelling of lye: | *cut* |
| channel passage | Feld the cobbler, up the stairs with a message: | *cut* |
| day off | Front counter's for buying, Mr. Sloane. I never heard of anybody. | *cut* |
| day off | Front counter only, Mr. Sloane. The back room's closed for repairs. | *cut* |
| day off | Wrapping the parcel, Sorkin mentioned something. | *cut* |
| walk line | Nothing new on the desk, nobody on the stairs. I walked the beat. | *cut* |

### The Roofs

| | Before | After |
|---|---|---|
| case card | The Roofs | *kept* |
| case opening | Somebody had warned the Ragman. He was waiting on the roofs over his loft, in the rain. | *cut* |
| case line | Heard you were coming, Mr. Sloane. | *kept* |
| room name | The Ragman's Loft | The Roofs |
| intent name | Interest due in 5 | *kept* |
| intent name | Interest due in 4 | *kept* |
| intent name | Interest due in 3 | *kept* |
| intent name | Interest due in 2 | *kept* |
| intent name | Interest due in 1 | *kept* |
| intent name | Interest | *kept* |
| enemy name | June Lacey | *cut* |
| enemy name | Leon Hatch | *cut* |
| enemy name | Fritz Haller | *cut* |
| enemy name | Stanley Kowalczyk | *cut* |
| enemy name | a yard man | *cut* |
| enemy name | June Lacey | *cut* |
| enemy name | Leon Hatch | *cut* |
| enemy name | Fritz Haller | *cut* |
| enemy name | Stanley Kowalczyk | *cut* |
| enemy name | a yard man | *cut* |
| step name | Across the pigeon lofts | *kept* |
| step name | Read the debts | Read out their debts |
| step name | Defeat the Ragman | *kept* |
| step name | The ledger's last page | The book on his wrist |
| step name | Down the fire escape | *kept* |

### Sorkin's Vault

| | Before | After |
|---|---|---|
| room name | The Ragman's Loft | *kept* |
| intent name | Interest due in 5 | *kept* |
| intent name | Interest due in 4 | *kept* |
| intent name | Interest due in 3 | *kept* |
| intent name | Interest due in 2 | *kept* |
| intent name | Interest due in 1 | *kept* |
| intent name | Interest | *kept* |
| enemy name | June Lacey | *cut* |
| enemy name | Leon Hatch | *cut* |
| enemy name | Fritz Haller | *cut* |
| enemy name | June Lacey | *cut* |
| enemy name | Leon Hatch | *cut* |
| enemy name | Fritz Haller | *cut* |
| enemy name | Stanley Kowalczyk | *cut* |
| enemy name | a yard man | *cut* |
| enemy name | June Lacey | *cut* |
| enemy name | Leon Hatch | *cut* |
| enemy name | Fritz Haller | *cut* |
| enemy name | Stanley Kowalczyk | *cut* |
| enemy name | a yard man | *cut* |
| case close | Fenn died laughing in his rags. Dot had traded him the black book for a train ticket west. He'd sold the book to the Dunne people from the Cut, and told them where she slept. | You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper. |

### The Ledger Cage

| | Before | After |
|---|---|---|
| case card | The Ledger Cage | The Ragman's Loft |
| case opening | Every debt in the Flats was written down in the Ragman's loft. I went up to read mine. | *cut* |
| case line | Come about a debt, Mr. Sloane? | *kept* |
| room name | The Ragman's Loft | *kept* |
| intent name | Interest due in 5 | *kept* |
| intent name | Interest due in 4 | *kept* |
| intent name | Interest due in 3 | *kept* |
| intent name | Interest due in 2 | *kept* |
| intent name | Interest due in 1 | *kept* |
| intent name | Interest | *kept* |
| enemy name | June Lacey | *cut* |
| enemy name | Leon Hatch | *cut* |
| enemy name | Fritz Haller | *cut* |
| enemy name | Stanley Kowalczyk | *cut* |
| enemy name | a yard man | *cut* |
| step name | Read the debts | Read out their debts |
| step name | The wire cage | *kept* |
| step name | Dot's page | The book on his wrist |
| step name | Defeat the Ragman | *kept* |
| step name | Out the rag chute | *kept* |
| case close | Fenn died laughing in his rags. Dot had traded him the black book for a train ticket west. He'd sold the book to the Dunne people from the Cut, and told them where she slept. | You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper. |

### Act 1, as the plan places it

| | Before | After |
|---|---|---|
| case opening | The Ragman kept Dot in a wire cage in his loft. I went up to read his book. | *cut* |
| case opening | Sorkin's tickets put the Ragman's vault under his loft, and Dot in it. I went in under. | *cut* |
| case opening | Somebody had warned the Ragman. He waited on the roofs in the rain, Dot in his pigeon loft. | *cut* |
| tooltip | The Ragman's men found Dot, and his book. Every hard case on the waterfront wants his money. | The Ragman's men have Dot. One of them joins every case. |
| office passage | Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her. | Old Tuesday sent me. The Ragman's men got the girl you're after off the yards this morning. |
| case close | Under Dot's lockpicks, a clipping: my picture, from the captain's trial. "Ragman's kid," Tuesday said. "Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill. She drew a mark I never taught her." | The Ragman taught her that. He teaches the lucky ones to pick pockets, and the rest go up Crown Hill and don't come back. And she drew a mark on my pillar that ain't one of ours. |
| new |  | SERGEANT SLOANE TESTIFIES AGAINST CAPTAIN |
| case close | The bulls carried their own out. Tuesday brought me her bedroll: lockpicks, and my picture from the captain's trial. "Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill." | The Ragman taught her that. He teaches the lucky ones to pick pockets, and the rest go up Crown Hill and don't come back. And she drew a mark on my pillar that ain't one of ours. |
| case line | Come about a debt, Mr. Sloane? You witnessed hers, at my stove. | Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove. |
| case line | Principal ain't the debt, Mr. Sloane. Interest is. | *cut* |
| case close | Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Her paper went back up.' Dot came out on her own feet. I gave her back her tin. She didn't take my hand. I took the book off his wrist. | You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper. |
| case opening | The cellar door sticks, she said, and the one below it doesn't open. | *cut* |
| case close | Lucky ones learn pockets. The rest went up the Hill in a laundry truck. | *cut* |
| case close | Hill stakes me. Her paper went back up. | *cut* |

### when Pickpocket shows it

| | Before | After |
|---|---|---|
| intent name | Jostle | *kept* |
| intent name | Duck Away | *kept* |

### when Mugger shows it

| | Before | After |
|---|---|---|
| intent name | Swing | *kept* |

### when Nightbird shows it

| | Before | After |
|---|---|---|
| intent name | Whistle | *kept* |
| intent name | Distract | *kept* |
| intent name | Whistles Again | Whistle Again |
| intent name | Leave | *kept* |

### when Mack shows it

| | Before | After |
|---|---|---|
| intent name | Razor | *kept* |
| intent name | Patience | Hang Back |

### when Jungle Buzzard shows it

| | Before | After |
|---|---|---|
| intent name | Swig | *kept* |
| intent name | Bottle | *kept* |

### when Yard Bull shows it

| | Before | After |
|---|---|---|
| intent name | Lantern Up | Raise the Lantern |
| intent name | Club | *kept* |

### when Ragpicker shows it

| | Before | After |
|---|---|---|
| intent name | Hook | *kept* |
| intent name | Rags | *kept* |

### whenever The Butler is in a case (Act 1)

| | Before | After |
|---|---|---|
| enemy name | The Butler | *kept* |

### when The Butler shows it

| | Before | After |
|---|---|---|
| intent name | Feeds the Fire | Feed the Fire |
| intent name | Turns Down the Lamps | Turn Down the Lamps |

### when The Runner shows it

| | Before | After |
|---|---|---|
| intent name | Slips for the Door | Make for the Door |

### when Big Sal shows it

| | Before | After |
|---|---|---|
| intent name | Shakedown | *kept* |
| intent name | Call the Boys | *kept* |
| intent name | Count the Money | *kept* |

### when The Peacoat shows it

| | Before | After |
|---|---|---|
| intent name | Two Swings | *kept* |
| intent name | Laugh It Off | *kept* |

### when The Professor shows it

| | Before | After |
|---|---|---|
| intent name | Rap the Knuckles | *kept* |
| intent name | Hold Forth | *kept* |
| intent name | Class Is in Session | *kept* |

### when The Ragman shows it

| | Before | After |
|---|---|---|
| intent name | Open the Ledger | Call a Debtor |
| intent name | Hooked Pole | *kept* |
| intent name | Foreclose | Collect |
| intent name | Call in a Debt | Call Another Debtor |
| intent name | Count It Twice | Two Hooks |
| intent name | Hesitate | *kept* |

### whenever Debtor is in a case (Act 1)

| | Before | After |
|---|---|---|
| enemy name | Debtor | *kept* |

### when Debtor shows it

| | Before | After |
|---|---|---|
| intent name | Shove | *kept* |

### in the cases they stand in

| | Before | After |
|---|---|---|
| person name | Bridget | *kept* |
| person name | The landlady | *kept* |
| person name | Lottie Brandt | *kept* |
| person name | June Lacey | *kept* |
| person name | Abe Sorkin | *kept* |
| person name | Doc Hennessy | *kept* |
| person name | The desk sergeant | *kept* |
| person name | The housekeeper | *cut* |
| person name | The brakeman | *kept* |

### once the flag is set, or on a lead that reads it

| | Before | After |
|---|---|---|
| tooltip | The Ashworth butler burned the Alderman's papers. | The butler burned the letter. |
| tooltip | Augie has the letter Fritz Haller wanted out of the Ashworth study. | Mr. Ashworth's letter |
| tooltip | Augie pocketed the cufflink in the Ashworth study. | You took a cufflink off Mr. Ashworth's desk. |
| tooltip | Nobody answered the fire on Tar Street. | *kept* |
| tooltip | Old Tuesday taught Augie the hobo marks. | Old Tuesday taught you the chalk marks. |
| tooltip | Augie copied the chalk mark off the Kessler yards water tower. | You copied the chalk mark off the water tower. |
| tooltip | Augie read Abe Sorkin's pawn tickets. | Sorkin's pawn tickets |
| tooltip | Word is out that a precinct man is asking after the Pruitt girl, and harder men are turning up. | Word is out that you're looking for Dot. Cases have more enemies now. |
| tooltip | The Ragman is paying for Augie Sloane's teeth, and every hard case on the waterfront wants the money. | The Ragman has put a price on you. One of his men joins every case. |
| tooltip | The Ragman was warned. | *kept* |

## Between Acts 1 and 2

### every run that reaches Act 2

| | Before | After |
|---|---|---|
| act card | Dry Work | *cut* |
| act card | That book ain't worth what they paid. Somebody up the Hill wants it back bad. | *cut* |

### every run that wins Act 1

| | Before | After |
|---|---|---|
| seam panel | A. Sloane | *kept* |
| seam panel | Ten years of names. Some marked for the Hill. Hers, too. | *cut* |
| seam panel | A. Sloane, every row. Past them, marks that hurt to look at. | *cut* |
| seam panel | I'd witnessed two years of them and never read one. | I signed the Ragman's papers for two years and never read one. |
| seam panel | Up on the Hill, a man in gray gloves felt it burn. | *cut* |

### every run that reaches Act 2

| | Before | After |
|---|---|---|
| act card | ACT TWO · BLACK WATER | *cut* |
| seam panel | Dot went home. Ida wouldn't have her carbon back in the house. | Keep it, Mr. Sloane. I won't have it in the house. |
| seam panel | You know the Ragman's paper, mister. Hale's miners owe on it. | Half the miners at Number Nine signed one of these, mister. They're still paying on them. |
| seam panel | Number Nine killed Tom Pruitt in '21. It fell again at dawn. | *cut* |
| act call | The colliery whistle at six, three long blasts: men under a fall. By seven the company was calling it God. | *cut* |

## Act 2, day 1

### every run that reaches Act 2

| | Before | After |
|---|---|---|
| act call | The telephone, after midnight. Rosa Quill at the Gilded Bell: 'Your redhead checks coats here. The cops come tonight.' | *cut* |

### Last Call at the Gilded Bell

| | Before | After |
|---|---|---|
| case card | Last Call at the Gilded Bell | *kept* |
| new |  | Last Call at the Gilded Bell |
| new |  | Sloane? The cops are raiding me at midnight. Come take a briefcase out of my coat room before they do. |
| case opening | Rosa's redhead checked coats at the Gilded Bell, and the cops were coming tonight. I got there at a quarter to midnight. | *cut* |
| case line | Raid at midnight, Sloane. Be somewhere else. | Coat room's closed, pal. |
| step name | Get Dot talking | The coat check |

### whenever Bouncer is in a case (Act 2)

| | Before | After |
|---|---|---|
| enemy name | Bouncer | *kept* |

### Last Call at the Gilded Bell

| | Before | After |
|---|---|---|
| enemy name | Coyle's man | *cut* |
| step name | Out the back | *kept* |
| new |  | SPECIAL POLICE |
| case line | Nobody looks for girls like me, mister. | *cut* |
| case close | Dot went out through the coat room with a little black book held to her chest. In the alley Rosa lit my cigarette. 'Lifted it back out of a coat tonight,' she said. 'Whose, I didn't see.' | Take it with you. I never saw it. |
| new |  | Office of the Mayor, City of Harrow · Special police: one week paid in advance |
| case close | Rosa had heard one more thing. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Coyle's money went out every Friday to an account his bookkeepers called the Hill, paid in silver. The Lantern Row Savings Bank cleared it. | *cut* |

## Act 2, day 2

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Section Four of the Crown Line caved in on four men. The company called it an act of God. Under it, somebody was still tapping. | *cut* |

### Act 2

| | Before | After |
|---|---|---|
| channel passage | The evening *Ledger*, wet from the stoop: | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | The *Molly B.* tied up at Pier Nine Tuesday nights with Canadian fish that didn't smell like fish. Coyle's boys unloaded her in the dark. | *cut* |

### Act 2

| | Before | After |
|---|---|---|
| channel passage | Feld the cobbler, up the stairs with a message: | *cut* |

### every run that reaches Act 2

| | Before | After |
|---|---|---|
| office caption | Rain on Cable Street. Coyle's car across the way, motor running. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | Section Four | *cut* |
| lead card | Section Four caved in this morning. Men are still tapping. | *cut* |

### Section Four

| | Before | After |
|---|---|---|
| case opening | Section Four. The company's guard had a rifle and his orders. The men under the fall had a pipe and a hammer. | *cut* |
| case line | Four men under it. They're still tapping. | This is company business, Mr. Sloane. Go home. |
| step name | The tapping | *kept* |
| step name | Dig them out | *kept* |
| new |  | That's five of them tapping. There's only four men down there. |
| case close | We brought all four up by their tapping. The shift boss counted them twice and sat down in the mud. 'Company said act of God,' he said. 'God don't shore with green timber.' | That's all four of them. The company's calling it an act of God, and I told them those props wouldn't hold. |

## Act 2, day 3

### an elite

| | Before | After |
|---|---|---|
| office passage | Benny Lusk telephoned, friendly as a bill. A drink at the Gilded Bell tonight, his treat, about my pension. Benny never talked pensions without two men standing behind him. | *cut* |

### Act 2

| | Before | After |
|---|---|---|
| day off | The Public Library keeps the dig's contracts in the basement, by a kettle. | *cut* |

## Act 2, day 4

### every run, day 4 (the midpoint; it must be followed by day 11)

| | Before | After |
|---|---|---|
| office passage | A union handbill under the door, in two languages. Local 12 voted Thursday night on walking out. Dunne's men would line the walls, and the men in the seats knew their faces. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | The Hill Account | *kept* |
| lead card | Coyle pays an account called the Hill, in silver, every Friday. | Every Friday the company banks its silver at the Lantern Row Savings Bank, for somebody up on Crown Hill. I want to know who. |

### The Hill Account

| | Before | After |
|---|---|---|
| case opening | The Lantern Row Savings Bank after hours. The night man used to box, and told me so. | *cut* |
| case line | Bank's closed. I went ten rounds with Greb once. | *cut* |
| enemy name | the night man | *kept* |
| step name | The teller's cage | *kept* |
| step name | The deposit books | *kept* |
| step name | The signature | Who signed for it |
| case line | The Civic Improvement League. Rich men who like the old lamps. | *cut* |

### whenever Bootlegger is in a case (Act 2)

| | Before | After |
|---|---|---|
| enemy name | Bootlegger | *kept* |

### The Hill Account

| | Before | After |
|---|---|---|
| case close | Every Friday's silver was signed for in one careful hand: C. Ashworth, for the C.I.L. The Civic Improvement League. Rich men who like the old lamps. I copied the signature and left the silver where it was. | It all goes out again on Monday, to the mayor's campaign. |
| new |  | Received in silver · C. Ashworth, for the Civic Improvement League |

## Act 2, day 5

### an elite

| | Before | After |
|---|---|---|
| office passage | The telephone after hours, a Treasury man who wouldn't give his name. Leland Coyle was burning his books tonight at the bottling plant, reading Lamentations to the men who fed the furnace. | *cut* |
| office passage | Coyle's people had been asking who I worked for. | *cut* |
| lead card | Benny's Envelope | *kept* |
| lead card | Benny Lusk wants to buy me a drink. His treat. | Let me buy you a drink at the Gilded Bell tonight, Augie. My treat. |

### Benny's Envelope

| | Before | After |
|---|---|---|
| case opening | Benny had the corner table at the Bell and an envelope half out of his pocket. Two men stood behind him. | *cut* |
| case line | Sit down, Augie. Let's talk about your pension. | Sit down. Let's talk about your pension. |
| step name | The envelope | *kept* |
| step name | Count the men | The men behind him |
| enemy name | the squad car | Benny's driver |
| step name | Defeat Benny Lusk | *kept* |
| step name | Out of the Bell | Out the kitchen door |
| case line | Three kids, Augie. You got a flask. | I got three kids. Don't make me do this. |

### whenever Benny Lusk is in a case (Act 2)

| | Before | After |
|---|---|---|
| enemy name | Benny Lusk | *kept* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | A precinct sergeant had lost his pension to Coyle's bookkeeper, one Thursday at a time, in the Bell's back room. Tonight he wasn't playing. | *cut* |

### Benny's Envelope

| | Before | After |
|---|---|---|
| case close | Benny sat on the Bell's floor holding his jaw. The envelope had my name on it in his hand. I left it on the table. 'Three kids, Augie,' he said. I knew. I'd stood up at two christenings. | It was only money, Augie. |
| new |  | A. Sloane · Hale-for-Mayor Committee |
| case close | Benny, from the floor, had one more thing. | *cut* |

## Act 2, day 7

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Three Coyle Brothers fish trucks drove past the fish market every Tuesday night and into the Crown Line dig. Sandhogs don't eat that much fish. | *cut* |
| lead card | The Sergeant's Game | *kept* |
| lead card | A precinct sergeant loses to Coyle's bookkeeper every Thursday night. | A bookkeeper took a police sergeant's whole pension at my card table, and he's back tonight. Come sit in. |

### Rosa Hears Things

| | Before | After |
|---|---|---|
| case card | Rosa Hears Things | *kept* |
| case opening | The sergeant gave me his chair and a pension's worth of advice. Rosa kept the bottle moving. | *cut* |
| case line | Deal the stranger in. His money spends. | *cut* |
| enemy name | the sergeant | *kept* |
| step name | Keep up with him | Drink with him |

### whenever Bookkeeper is in a case (Act 2)

| | Before | After |
|---|---|---|
| enemy name | Bookkeeper | *kept* |

### Rosa Hears Things

| | Before | After |
|---|---|---|
| enemy name | Coyle's bagman | *cut* |
| step name | Read his tell | *kept* |
| case line | He's on his fourth. Watch his left hand. | *cut* |
| step name | The payroll figure | *kept* |
| case line | Harrow endures. Harrow improves. Harrow remembers its own. | *cut* |
| case close | On his fifth drink the bookkeeper gave up the dig's payroll figure like a coat: twice what the digging cost. Rosa wiped the table after. 'Somebody's paying for a tunnel twice,' she said. 'Once for the hole.' | The city pays those special police double what strikebreakers get. |

## Act 2, day 8

### an elite

| | Before | After |
|---|---|---|
| office passage | A note under the door in a sandhog's block capitals. Gus Vukovich poured footings at ten tonight. Three men on his roster had talked to the Treasury. | *cut* |
| lead card | Pour Night | *kept* |
| new |  | GUS VUKOVICH POURS CONCRETE AT TEN TONIGHT. THE THREE WHO TALKED TO THE UNION LAWYER ARE ON HIS CREW. |
| lead card | Gus pours footings at night. Three Treasury talkers are on the roster. | *cut* |

### Pour Night

| | Before | After |
|---|---|---|
| case opening | Ten o'clock at the Cut. The concrete truck was backing up to the forms. Gus had never once been late. | *cut* |
| case line | Ten o'clock. I ain't never been late for a pour. | *kept* |
| enemy name | the inspector Gus paid | the detective Gus paid |
| step name | Over the site fence | *kept* |
| step name | The pour | *kept* |

### whenever Gus the Bricklayer is in a case (Act 2)

| | Before | After |
|---|---|---|
| enemy name | Gus the Bricklayer | *kept* |

### Pour Night

| | Before | After |
|---|---|---|
| step name | The night roster | Find the three |
| step name | Get the men out of the forms | *kept* |
| step name | Defeat Gus | *kept* |

### whenever Picket Captain is in a case (Act 2)

| | Before | After |
|---|---|---|
| enemy name | Picket Captain | Union Man |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Walt Pacek, Local 12's steward, filed a safety report on the Crown Line and vanished that week. It said the tunnel ran the wrong way. | *cut* |

### Pour Night

| | Before | After |
|---|---|---|
| case close | The three men came out of the forms gray to the knees and shaking. Gus went down in his own wet concrete. One of the three walked me to the gate and wouldn't let go of my hand. | We only talked to the union's lawyer. That's all we did. |
| case close | At the gate, one of the three had one more. | *cut* |

## Act 2, day 10

### a street case

| | Before | After |
|---|---|---|
| channel passage | Scabs took the strikers' coffee off the picket line at the Cut, while the old sandhog at the burn barrel watched. | *cut* |

### Act 2

| | Before | After |
|---|---|---|
| channel passage | A note under the door, damp from the stairs: | *cut* |

### an elite

| | Before | After |
|---|---|---|
| lead card | The Deacon's Furnace | Coyle's Furnace |
| lead card | Coyle burns his books tonight, a page at a time, reading Lamentations. | Leland Coyle's burning the special police payroll at his bottling plant tonight. The union needs those pages. |

### The Deacon's Furnace

| | Before | After |
|---|---|---|
| case opening | The Coyle Brothers bottling plant, the furnace door open. The Deacon was reading Lamentations, chapter one. | *cut* |
| case line | How doth the city sit solitary. Feed the fire, boys. | Put every page in the fire, boys. |
| enemy name | the stoker | *kept* |
| step name | The loading dock | *kept* |
| enemy name | his choir | *kept* |
| step name | The pages that haven't burned | *kept* |
| step name | Defeat Leland Coyle | *kept* |
| case line | Ashes to ashes, Mr. Sloane. | *cut* |
| step name | Out of the fire | *kept* |

### whenever Leland Coyle is in a case (Act 2)

| | Before | After |
|---|---|---|
| enemy name | Leland Coyle | *kept* |

### The Deacon's Furnace

| | Before | After |
|---|---|---|
| case close | Coyle went down quoting Jeremiah. The pages that hadn't burned were the dig's, in his own hand: rye down the Crown Line, money back up the Hill. I beat out my sleeve and kept them. | *cut* |

## Act 2, day 11

### every run, day 4 (the midpoint; it must be followed by day 11)

| | Before | After |
|---|---|---|
| lead card | Union Hall, Thursday Night | Down Number Nine |
| new |  | Down Number Nine |
| new |  | Nell Pacek |
| lead card | Local 12 votes tonight on walking out. Dunne's men line the walls. | My Walt went down on the deep shift a month ago. The men who come back up don't know their own wives. |

### Union Hall, Thursday Night

| | Before | After |
|---|---|---|
| case opening | Local 12's hall on a Thursday. Dunne's men stood along the walls with their arms folded. Nobody had the floor. | *cut* |
| case line | Chair don't recognize you, mister. Sit down. | That's a company man, boys. Throw him out. |
| new |  | Mayor Hale 1889 · Mayor Hale 1909 · Mayor Hale 1929 |
| step name | Get the floor | *kept* |
| step name | The lamp on the floor | The pin under the seats |
| step name | The buried safety reports | The men's debts |
| step name | Hold the floor | *kept* |
| case line | Three Hales up there. Family resemblance, they say. | *cut* |
| case close | I read the buried safety reports into the microphone, one a minute. The sandhogs put on their caps and went home. The chairman walked me out under the three Hales. 'Family resemblance,' he said. | We're going down to sit in Number Nine until election day. Nobody digs for Hale till then. |
| new |  | Pay to the order of the Ashworth Trust |

## Act 2, day 12

### Sluice Gate Nine

| | Before | After |
|---|---|---|
| case card | Sluice Gate Nine | *kept* |
| new |  | Diver |
| case opening | Dunne opened Sluice Gate Nine to drown his books. The water was already moving. | *cut* |

### whenever Harlan Dunne is in a case (Act 2)

| | Before | After |
|---|---|---|
| enemy name | Harlan Dunne | *kept* |

### Sluice Gate Nine

| | Before | After |
|---|---|---|
| case line | Union business, Sloane. Members only. | Come on in, Mr. Sloane. The water's fine. |
| step name | To the valve wheel | *kept* |
| step name | The payroll book | The paymaster's book |
| step name | The water rises | *kept* |
| enemy name | Coyle's gun | *cut* |
| step name | Close it | Close the gate |
| step name | Who paid | Get the men out |
| step name | Defeat Harlan Dunne | Defeat Mayor Hale |
| case line | Then you go down with the books. | *cut* |
| case close | Dunne went under with his valve key. His payroll book said it plain: the dig's money came from City Hall, and the tunnel bent under Crown Hill to no station. Dot had walked up the Hill to sell the book back. | *cut* |

## Act 2, not on the walk

### Act 2, on hover

| | Before | After |
|---|---|---|
| office caption | “Keep it, Mr. Sloane. I won't have it in the house.” | *cut* |

### Last Call at the Gilded Bell

| | Before | After |
|---|---|---|
| case line | Raid at midnight, Sloane. Be somewhere else. | This is company business, Mr. Sloane. Go home. |
| case line | Raid at midnight. And stay out of the Cut. | This is company business, Mr. Sloane. Go home, and stay out of Number Nine. |
| new |  | C. Ashworth's signature |
| new |  | Coyle's payroll pages |
| new |  | Walt Pacek is home. |
| room name | The Bell | The Gilded Bell |
| case close | The raid took the Bell apart and never found the coat-check girl. Benny Lusk watched from the front door and arrested nobody. In the alley Rosa lit my cigarette. 'Your redhead had a little black book,' she said. | Take it with you. I never saw it. |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | Crates Off the Molly B. | *kept* |
| lead card | The Molly B. unloads Canadian fish that doesn't smell like fish. | Those fish crates off the Molly B. clink when they set them down. |
| lead card | The Molly B. ties up at Pier Nine on Tuesday nights with a hold full of Canadian fish that doesn't smell like fish. Coyle's boys unload her by hand, fast, with the dock lights off. The trucks take the crates into the Cut, which is a funny place to take fish. | *cut* |

### Crates Off the Molly B.

| | Before | After |
|---|---|---|
| case card | Crates Off the Molly B. | *kept* |
| case opening | Pier Nine on a Tuesday, the dock lights out. The *Molly B.* rode low for a boat full of fish. | *cut* |
| case opening | I followed the fish trucks back to where they loaded: Pier Nine, lights out, and the *Molly B.* | *cut* |
| case line | Fish, mister. Canadian fish. Keep walking. | It's fish. Keep walking. |
| room name | Pier Nine | *kept* |
| enemy name | the dock boss | *kept* |
| step name | The loading door | *kept* |
| step name | A crate, cracked | Crack a crate |
| step name | The stencil | Where it's headed |
| case close | Under the fish the crates held Canadian rye, packed in straw. Every lid was stenciled CROWN LINE, by hand. Coyle's rye was riding the city's subway before the city did. | That's going up to the company store at Number Nine. The miners pay double for it. |
| case close | The dock boss went into the lake and his boys went in after him. The crates stayed on the pier: rye under the fish, every lid stenciled CROWN LINE. | That's going up to the company store at Number Nine. The miners pay double for it. |
| case close | A stevedore who'd watched from the crane had one more. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | The Fish Trucks | *kept* |
| lead card | Fish trucks drive into the subway dig every Tuesday night. | *cut* |
| lead card | Every Tuesday night three trucks lettered COYLE BROS. FRESH FISH drive past the fish market without stopping and down the ramp into the Crown Line dig. Nobody digging a subway eats that much fish. The trucks load off Pier Nine, where the dock lights go out at ten. | *cut* |
| lead card | The Steward in the Footing | The Steward's Report |
| lead card | A shop steward filed a safety report and vanished that week. | Walt filed four safety reports on Number Nine. After the fourth one, they put him on the deep shift. |
| lead card | Walt Pacek was shop steward for Local 12 until he filed a safety report on the Crown Line dig and went missing the same week. His widow says the report called the tunnel "going the wrong way." The site office keeps its own hours. The men he worked with won't say his name above a whisper. | *cut* |

### The Steward in the Footing

| | Before | After |
|---|---|---|
| case card | The Steward in the Footing | The Steward's Report |
| case opening | Walt Pacek's widow said the site office kept its own hours. So did I. | *cut* |
| case line | Site's closed. Local Twelve men only. | *cut* |
| room name | The Cut | *kept* |
| enemy name | the dig's cop | the company cop |
| enemy name | the shift boss | the gang boss |
| enemy name | Dunne's gunman | *cut* |
| step name | The site office | *kept* |
| step name | The men who won't say his name | *kept* |
| step name | The survey | *kept* |
| case close | Pacek's survey was in the drafting table, under the payroll. The tunnel bent under Crown Hill, to no station. The city's inspector had photographed every heading on glass, and Dunne's men were asking where he kept the plates. | *cut* |
| case close | The men walked off and Dunne's gunman went down the ladder the fast way. Pacek's survey was in the drafting table: the tunnel bent under Crown Hill, to no station. Pinned to it, a receipt for the city inspector's glass plates. | *cut* |

### when The Steward in the Footing closes (a follow-up)

| | Before | After |
|---|---|---|
| lead card | Glass Plates | *kept* |
| new |  | E. Ostrow, photographer · Six prints from glass plates, Number Nine · Paid, W. Pacek |
| lead card | The city's tunnel inspector photographed Section Four. Dunne wants the plates. | *cut* |
| lead card | Emil Ostrow photographs every heading on the Crown Line for the city, on glass, the old way. He photographed Section Four the week before it caved in, and the week Walt Pacek went missing. Dunne's men have been asking at the camera shop where Ostrow keeps his darkroom. The plates are still wet. | *cut* |

### Glass Plates

| | Before | After |
|---|---|---|
| case card | Glass Plates | *kept* |
| case opening | Emil Ostrow photographed every heading for the city, on glass. Dunne's men had found his darkroom before I did. | *cut* |
| case line | They broke the door. They want my plates. | *kept* |
| room name | The Darkroom | *kept* |
| enemy name | the man with the kerosene | *kept* |
| step name | Develop the plate | Develop the pictures |
| step name | Keep them off the line | Keep them off Ostrow |
| step name | Read the bearings | The old plate |
| new |  | Number Nine · 1889 |
| case line | Eighteen eighty-nine. The mayor's grandfather. Spitting image. | That's the mayor's grandfather, at the flood in 1889. Spitting image, isn't he? |
| case close | Ostrow wrapped the dry plates in his undershirt and gave them to me. The bearings ran under Crown Hill, the same as Pacek's survey. 'The city paid for every one,' he said. 'Nobody at City Hall ever looked.' | You keep the plates. Those men will be back for them. |
| case close | The man with the kerosene never struck his match. Ostrow's plates came through wet and whole, and he gave them to me in his undershirt. The bearings ran under Crown Hill. | You keep the plates. Those men will be back for them. |
| case close | Ostrow, packing up his trays, told me one more. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Coyle's bookkeeper played stud tonight in the Bell's back room against a precinct sergeant. He played worse the more he drank. The house was pouring. | *cut* |
| lead card | Rosa Hears Things | *kept* |
| lead card | Coyle's bookkeeper plays stud tonight, and Rosa pours. Keep up. | I've got a bookkeeper in my back room who talks after his fourth drink. Want to hear him? |
| lead card | Coyle's bookkeeper is playing stud tonight in the back room of the Gilded Bell with a precinct sergeant, and he plays worse the more he drinks. Rosa says she'll pour. You'd have to keep up with him. | *cut* |

### Rosa Hears Things

| | Before | After |
|---|---|---|
| case opening | Rosa poured me into the back room's empty chair. The bookkeeper dealt me in like I was money. | *cut* |
| room name | Rosa Pours | Rosa's Back Room |
| intent name | A Round | *kept* |
| intent name | Wipes the Bar | *kept* |
| case close | Coyle's boys left by the peephole door, and the bookkeeper left under the table. He'd said a number on the way down: twice what the dig cost. Rosa poured me the last of his bottle. | The city pays those special police double what strikebreakers get. |
| case close | Rosa topped me up and had one more. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | A precinct sergeant has lost his pension to Coyle's bookkeeper one Thursday at a time, in the back room of the Gilded Bell. The bookkeeper keeps the Bell's books in his head and gets them wrong after the fourth drink. Rosa Quill pours. She says the chair across from him is empty tonight. | *cut* |
| channel passage | Ashworth's letter, still in my coat, said silver up the Hill too. | *cut* |
| lead card | Coyle's money goes out every Friday to an account his bookkeepers call "the Hill," paid in silver, not cash. The Lantern Row Savings Bank clears it and keeps a night man who used to box. | *cut* |

### The Hill Account

| | Before | After |
|---|---|---|
| case card | The Hill Account | *kept* |
| room name | The Savings Bank | *kept* |
| enemy name | the beat cop | *kept* |
| case close | The night man went ten rounds again, short. I left with the deposit books under my coat. Every Friday's silver, signed for in one careful hand: C. Ashworth, for the C.I.L. | It all goes out again on Monday, to the mayor's campaign. |
| case close | The night man, sitting up, sold me one more. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | The heading on Section Four of the Crown Line came down at six this morning with four men under it. The company has posted a guard and called it an act of God. The men on the surface can hear tapping on the pipe. Nobody has been sent down, because the company is still deciding whose fault it is. | *cut* |
| tooltip | The union hall's sandhogs won't sit down for the reports. | *cut* |

### Section Four

| | Before | After |
|---|---|---|
| case card | Section Four | *kept* |
| room name | The Fall | The Roof |
| intent name | The Fall | Rockfall |
| intent name | Settling | Loose Stones |
| case close | The shift boss, still sitting, told me one more. | *cut* |

### every run, day 4 (the midpoint; it must be followed by day 11)

| | Before | After |
|---|---|---|
| lead card | After the cave-in on Section Four, Local 12 votes tonight on walking out. Dunne's men will be standing along the walls, and the men in the seats know their faces. Somebody has to get the floor and hold it. | *cut* |

### Union Hall, Thursday Night

| | Before | After |
|---|---|---|
| case card | Union Hall, Thursday Night | The Last Rally |
| room name | Local 12 | The Union Hall |
| case close | Dunne's men went out the back doors the hard way. The vote went to the floor, and the floor walked out. Under the three Hales, the chairman shook my hand like it might go off. | We're going down to sit in Number Nine until election day. Nobody digs for Hale till then. |
| case close | I read the buried safety reports into the microphone, one a minute. Section Four's shift sat in the back and wouldn't stand for anybody. The chairman walked me out under the three Hales. 'Family resemblance,' he said. | *cut* |
| case close | Dunne's men went out the back doors the hard way. The vote went to the floor, and the floor walked out. Under the three Hales, the chairman shook my hand like it might go off. | *cut* |
| case close | A brass lamp pin from under the seats went in my pocket. | *cut* |
| case close | The chairman had one more thing for me. | *cut* |

### an elite

| | Before | After |
|---|---|---|
| office passage | Coyle heard. He doubled his choir and fed the furnace faster. | *cut* |
| lead card | The Treasury men are coming for Leland Coyle on Friday, and Leland knows it. Tonight his books go into the furnace at the Coyle Brothers bottling plant, a page at a time, while he reads Lamentations aloud to the men feeding it. The Deacon doesn't go anywhere without his choir. | *cut* |

### The Deacon's Furnace

| | Before | After |
|---|---|---|
| case card | The Deacon's Furnace | Coyle's Furnace |
| room name | The Bottling Plant | *kept* |
| case close | Coyle's stoker, hands up, had one more. | *cut* |

### an elite

| | Before | After |
|---|---|---|
| office passage | Gus heard, and moved the pour up an hour. The truck was already turning. | *cut* |
| office passage | Dunne had put fifty dollars on my head. | *cut* |
| lead card | Gus Vukovich pours Local 12's footings, and lately he pours them at night, after the inspectors go home. Three men who talked to the Treasury are on tonight's roster. Gus has never once been late for a pour. The concrete truck is due at ten. | *cut* |

### Pour Night

| | Before | After |
|---|---|---|
| case card | Pour Night | *kept* |
| room name | The Cut at Night | *kept* |

### an elite

| | Before | After |
|---|---|---|
| office passage | Benny brought four men instead of two, and a squad car. | *cut* |
| lead card | Benny Lusk wants to buy you a drink at the Gilded Bell, his treat, tonight only. He says it's about your pension. Benny never talked pensions in his life without two men standing behind him. | *cut* |

### Benny's Envelope

| | Before | After |
|---|---|---|
| case card | Benny's Envelope | *kept* |
| room name | The Bell | The Gilded Bell |

### a street case

| | Before | After |
|---|---|---|
| channel passage | A policy writer on Lantern Row paid sixty to one on the number, and nobody on the Row had ever collected. | *cut* |
| lead card | The Policy Writer | The Numbers Man |
| new |  | 417 |
| lead card | A policy writer on Lantern Row pays sixty to one. Nobody collects. | *cut* |
| lead card | A policy writer on Lantern Row pays sixty to one on the number, and nobody on the Row has ever collected. He keeps the day's slips in his hat and a Coyle man at his elbow. The beat cop hasn't decided whose side he's on. | *cut* |

### The Policy Writer

| | Before | After |
|---|---|---|
| case card | The Policy Writer | The Numbers Man |
| case opening | The policy writer worked the corner by the barbershop, slips in his hat and a Coyle man at his elbow. | *cut* |
| case line | Play a number, mister. Nickel gets you sixty. | *kept* |
| room name | Lantern Row | *kept* |
| enemy name | the policy writer | the numbers man |
| enemy name | his muscle | *kept* |
| enemy name | the lookout | *kept* |
| enemy name | the beat cop | *kept* |
| enemy name | Coyle's collector | the collector |
| step name | The day's take | *kept* |
| case close | Every slip in his hat carried the same number. The Row got its nickels back. The policy writer got a head start. | That take belongs to the Ashworth Trust, Sloane. I collect for them now that the Ragman's dead. |
| case close | A barber in his doorway had one more. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | Crates came up out of the Crown Line dig every night, carried by men who weren't sandhogs. Nobody ever dropped the timber gate. | *cut* |
| lead card | The Tunnel Mouth | The Pit Mouth |
| lead card | Crates come up out of the subway dig every night. | *cut* |
| lead card | Crates come up out of the Crown Line dig every night, carried by men who aren't sandhogs. They come up faster than anybody can count them. There's a timber gate on the tunnel mouth that nobody ever drops. | *cut* |

### The Tunnel Mouth

| | Before | After |
|---|---|---|
| case card | The Tunnel Mouth | The Pit Mouth |
| case opening | The tunnel mouth at night, lamps on wires, crates coming up hand over hand. | *cut* |
| room name | The Crown Line's Mouth | The Pithead |
| intent name | Crates Stacked | *kept* |
| intent name | Up the Tunnel | Up the Shaft |
| intent name | The Load's Up | *kept* |
| intent name | Gate Down | *kept* |
| enemy name | the tunnel cop | the company cop |
| enemy name | the night foreman | the night boss |
| step name | Drop the gate | *kept* |
| step name | The crates | *kept* |
| case close | The timber gate came down like a church door. The crates stayed in the tunnel, and so did the men who carried them, until morning. | Those are company divers. They work the old flooded tunnels. |
| case close | A sandhog off the night shift had one more. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | A bakery truck went off Pier Nine before dawn, too heavy for bread, the driver still in the cab. The back of it clinked. | *cut* |
| lead card | Rye Under the Bread | *kept* |
| lead card | A bakery truck went off Pier Nine, heavy with rye. | A bakery truck went off Pier Nine with the driver still in the cab, Augie. Hurry. |
| lead card | A bakery truck went off the end of Pier Nine before dawn, heavy for a load of bread, with the driver still in the cab. The water is cold enough to stop a heart. The cases in the back clink. | *cut* |

### Rye Under the Bread

| | Before | After |
|---|---|---|
| case card | Rye Under the Bread | *kept* |
| case opening | The bakery truck was going down nose first and the bread was floating. The rye wasn't. | *cut* |
| room name | The Cold Water | The Lake |
| intent name | Cold water | *kept* |
| intent name | Cold water | Rising water |
| step name | The cab door | Force the cab door |
| step name | The driver's belt | Haul the driver out |
| step name | Up the ladder | *kept* |
| step name | A case of rye | *kept* |
| case close | The driver came up blue and asked after his cases before his breath. I let him think they were on the bottom. | *cut* |
| case close | When his teeth stopped, he talked. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | A sandhog died of bathtub gin, and his wake at the Anchor had found the man who sold it. The whole room was standing rounds. | *cut* |
| lead card | The Wake at the Anchor | *kept* |
| lead card | A sandhog died of bathtub gin. His brother found the seller. | A miner died of bad gin, and his brother has the man who sold it by the collar. |
| lead card | A sandhog died of bathtub gin, and his wake at the Anchor has found the man who sold it. The brother has him by the collar, and the whole room is standing rounds. Somebody is going to swing before the toast is done. | *cut* |

### The Wake at the Anchor

| | Before | After |
|---|---|---|
| case card | The Wake at the Anchor | *kept* |
| case opening | The wake had the bootlegger by the collar. Nobody had the dead man's brother by the arm. | *cut* |
| case line | He drank your gin, Feeney. Now he's dead. | *kept* |
| room name | The Wake | *kept* |
| intent name | A Round for the Dead | *kept* |
| intent name | A Toast | *kept* |
| enemy name | the brother | *kept* |
| enemy name | Feeney | *kept* |
| enemy name | the widow's brother | *kept* |
| step name | Get between them | *kept* |
| step name | Break it up | *kept* |
| case close | Nobody swung. Feeney paid for the coffin and the brother let him live. They drank to the dead man together, which is the Anchor's idea of justice. | *cut* |
| case close | Over the last round, the brother talked. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | The dry squad had Rosa Quill against their wagon on Lantern Row, in the rain. She said she only poured the stuff. | *cut* |
| lead card | The Raid Wagon | *kept* |
| lead card | The dry squad has Rosa Quill against the wagon. | *cut* |
| lead card | The dry squad has Rosa Quill up against the wagon in the rain, and the wagon's men are climbing down. She says she only pours the stuff. They'd like her to say it to a judge. | *cut* |

### The Raid Wagon

| | Before | After |
|---|---|---|
| case card | The Raid Wagon | *kept* |
| case opening | The wagon's doors were open, and Rosa was halfway to them, telling the dry squad about her rights. | *cut* |
| case line | Sloane! Tell him I only pour the stuff! | *kept* |
| room name | The Wagon | *kept* |
| enemy name | the wagon cop | *kept* |
| step name | Rosa's story | Back up Rosa's story |
| step name | Get her clear | *kept* |
| case close | The wagon went back to the Fourth with nobody in it. Rosa fixed her waves in its mirror. 'I only pour it,' she said. 'You I'd pour for free.' | *cut* |
| case close | Rosa, dry again, had one more. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | Coyle's bag man walked Friday's money down Lantern Row, and the Bell's night man waited under the bell sign. Only one bag was money. | *cut* |
| lead card | The Bag Man | *kept* |
| new |  | Deposit · Hale-for-Mayor Committee |
| lead card | Coyle's bag man walks Friday's money down Lantern Row. | A bag man comes down Lantern Row tonight with two bags. Find out where the money goes. |
| lead card | Coyle's bag man walks Friday's money down Lantern Row with a bootlegger for company, and the Bell's night man waits under the bell sign to take it in. Only one of the bags is the money. | *cut* |

### The Bag Man

| | Before | After |
|---|---|---|
| case card | The Bag Man | *kept* |
| case opening | Friday on Lantern Row. Two bags, one man carrying both, and the night man waiting under the bell. | *cut* |
| case line | Coyle's money, pal. Walk around. | *cut* |
| room name | Lantern Row | *kept* |
| enemy name | the bag man | *kept* |
| enemy name | the night man | *cut* |
| step name | Which bag | Find the right bag |
| step name | The bag | Take the bag |
| case close | The right bag held Friday's take and a deposit slip for the Lantern Row Savings Bank. The night man never got it. Neither did Coyle. | *cut* |
| case close | A shoeshine boy under the bell had one more. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| lead card | Coffee on the Picket Line | *kept* |
| lead card | Scabs took the strikers' coffee. Somebody ought to say something. | *cut* |
| lead card | Scabs took the strikers' coffee off the picket line at the Cut, and the old sandhog at the burn barrel watched them do it. Somebody ought to say something. The scabs came on a wagon, and the wagon has more of them. | *cut* |

### Coffee on the Picket Line

| | Before | After |
|---|---|---|
| case card | Coffee on the Picket Line | *kept* |
| case opening | The old sandhog at the burn barrel didn't look up. The scabs were drinking his coffee. | *cut* |
| case line | Coffee's for working men. You working, mister? | Coffee's for working men. You working? |
| room name | The Picket Line | *kept* |
| enemy name | the scab foreman | the special policeman |
| step name | Ask the old man | *kept* |
| step name | Off the scabs' wagon | Get the coffee back |
| step name | Share the coffee | *kept* |
| case close | The scabs' wagon went back empty and the coffee came back hot. The old sandhog poured me the first cup, which on a picket line is a speech. | *cut* |
| case close | Over the second cup, the old man talked. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | Two men rode the Cable Street trolley with suitcases that clinked. The dry agents boarded at the car barn, end of the line. | *cut* |
| lead card | Rye on the Trolley | *kept* |
| lead card | Two men ride the Cable Street trolley with suitcases that clink. | *cut* |
| lead card | Two men ride the Cable Street trolley with suitcases that clink. The motorman says the dry agents board at the car barn, end of the line. Whatever is in the suitcases had better be gone by then. | *cut* |

### Rye on the Trolley

| | Before | After |
|---|---|---|
| case card | Rye on the Trolley | *kept* |
| case opening | The Cable Street car, two men and four suitcases, and every suitcase clinked on the turns. | *cut* |
| case line | Next stop, the car barn. End of the line. | *cut* |
| room name | The Trolley | *kept* |
| enemy name | the one with the suitcase | *kept* |
| step name | Which suitcases | Find the rye |
| step name | Before the next stop | *kept* |
| case close | The suitcases went off the back platform at Ninth into a coal cart. The dry agents boarded at the barn and found two men with nothing to carry. The motorman winked. | *cut* |
| case close | At the barn, the motorman had a word. | *cut* |

### Act 2

| | Before | After |
|---|---|---|
| channel passage | The telephone. A voice that gave no name: | *cut* |
| channel passage | A toe tag through the slot, in Doc's hand: | *cut* |
| channel passage | The telephone. Rosa, over the band: | *cut* |
| day off | Doc lent me a slab in the cold room. Nobody looks for a man there. | *cut* |
| day off | Doc had a toe tag with news on it. | *cut* |
| day off | I sell drinks and I sell what I hear. Only one of them's watered. | *cut* |
| day off | Rosa poured one more and sold me something. | *cut* |
| walk line | Nothing new on the desk but the rain. I walked the beat. | *cut* |

### Sluice Gate Nine

| | Before | After |
|---|---|---|
| room name | The Flood | Black Water |
| intent name | The Flood | Rising |
| intent name | Draining | *kept* |
| log line | The dig's money came from City Hall. The tunnel bends under Crown Hill, to no station. Dot has walked up the Hill to sell the book back. | *cut* |

### Act 2, as the plan places it

| | Before | After |
|---|---|---|
| tooltip | The company hired Coyle's guns as special police. | *cut* |
| tooltip | Hale wants the strike broken before the vote. | *cut* |
| case opening | Section Four of the Hale Colliery. The company's guard had a rifle and his orders. Under the fall, four men tapping on a pipe, and under them, something tapping back. | *cut* |
| case line | Company business, Sloane. Be somewhere else. | *cut* |
| case close | We brought all four up by their tapping. The shift boss sat down in the mud. 'God don't shore with green timber.' Hale came down for the photographers after, in wet shoes. | *cut* |
| office passage | Nell Pacek on my landing in her husband's pit coat. Walt went down on the deep shift a month ago. The ones who come up don't know their wives. | *cut* |
| case opening | The cage down Number Nine at the shift change. Below the third level, every lamp was out. | *cut* |
| step name | Down the cage | *kept* |
| new |  | Turn that lamp out. They don't like the light down here. |
| new |  | Deep Shift |
| new |  | Dig |
| new |  | The Hum |
| step name | What they're digging | What the deep shift digs |
| step name | The men who still know their names | Talk the miner out |
| step name | Up before the shift change | *kept* |
| step name | Say Nell's name | *kept* |
| case close | The deep heading wasn't coal. It was black glass, and my face in it moved a little late. The crates going up the shaft were stenciled C.I.L.: Mr. Ashworth's League. | *cut* |
| case close | Walt came up holding Nell's hand. He never said a word. | *cut* |
| office passage | A union handbill under the door: Gorski's last rally before the vote, tomorrow night at Local 12's hall. The company's special police would line the walls. | LAST RALLY BEFORE THE VOTE · MINERS' UNION HALL · GORSKI FOR MAYOR |
| case opening | Local 12's last rally before the vote. Gorski in the chair, special police on the walls, and Dunne telling the floor I was company. | *cut* |
| case line | A mayor who's been down a shaft. That's the whole platform. | *cut* |
| case line | Sit down in Number Nine, then. Gate Nine's mine to open. | Go on, sit down in Number Nine! I hope you drown down there. |
| case close | I read the men's notes into the microphone, every one endorsed to the Ashworth Trust. The men walked out with Gorski to sit down in Number Nine. Gorski looked up at the three Hales. 'Family resemblance.' | *cut* |
| case close | A brass lamp pin went in my pocket. | *cut* |
| case opening | The night before the vote, Dunne opened Sluice Gate Nine on the sit-down. The water took him at the wheel. Hale was standing in it, talking. | *cut* |
| case line | Come on in, Mr. Sloane. The water's fine. | *cut* |
| case line | Mr. Ashworth is a generous man. I take his money. Nobody takes me. | Mr. Ashworth has been very generous to this city. |
| case line | A strike is a kind of drowning. I simply hurried it. | *cut* |
| case close | The gate held. The water went down, and Hale went down with it, smiling. The paymaster's book floated past me, open. Every page was stamped ASHWORTH TRUST. | *cut* |
| case close | Shook the mayor's hand once. Like something off the bottom of the icebox. | *cut* |
| case close | men down the shaft, money up the Hill | Special police, Number Nine, 40 men · Balance to Crown Hill |
| intent name | Open the Sluice | Open the Gate |
| intent name | Gavel | *kept* |
| intent name | Harrow Endures | Speech |
| step name | Close the gate | *cut* |
| intent name | Harrow Remembers | Hold Him Under |
| intent name | Stand Between | *kept* |
| intent name | Shove | *kept* |
| case line | Spitting image. | *cut* |
| day off | Rain on the glass all night. Doc came up at six and sewed what he could. | *cut* |
| day off | Dot brought the colliery's safety reports. We read them under the lamp till two. | *cut* |
| office passage | Doc's toe tag, by a boy: "Two miners, drowned. Salt in their lungs. Harrow's a lake, Augie." | Two drowned miners came in with salt water in their lungs. Where'd they find salt water in Harrow? |
| office passage | The telephone. A voice that gave no name: "The Hill remembers its witnesses, Mr. Sloane." | *cut* |
| step name | Rosa's tip | *kept* |
| office caption | Rain on Cable Street. Ida's carbon on the blotter, still. | *cut* |

### when Bootlegger shows it

| | Before | After |
|---|---|---|
| intent name | Bottle | *kept* |
| intent name | Stack Crates | *kept* |

### when Torpedo shows it

| | Before | After |
|---|---|---|
| intent name | Spray | *kept* |
| intent name | Reload | *kept* |

### when Sandhog shows it

| | Before | After |
|---|---|---|
| intent name | Pick | Pickaxe |
| intent name | Shore Up | *kept* |

### when Picket Captain shows it

| | Before | After |
|---|---|---|
| intent name | Call the Line | Call a Miner Over |
| intent name | Sign | Picket Sign |
| intent name | Rally | Stir Them Up |

### when Flatfoot on the Take shows it

| | Before | After |
|---|---|---|
| intent name | Look the Other Way | *kept* |
| intent name | Nightstick | *kept* |
| intent name | Collect | *kept* |

### when Precinct Dick shows it

| | Before | After |
|---|---|---|
| intent name | Rabbit Punch | *kept* |
| intent name | Book Him | *kept* |

### when Bouncer shows it

| | Before | After |
|---|---|---|
| intent name | Bar the Door | *kept* |
| intent name | Bounce | *kept* |
| intent name | Fold Arms | *kept* |

### when Bookkeeper shows it

| | Before | After |
|---|---|---|
| intent name | Cook the Books | *kept* |
| intent name | Ledger Swat | *kept* |
| intent name | Send for the Boys | *kept* |

### when Leland Coyle shows it

| | Before | After |
|---|---|---|
| intent name | Execution Shot | *kept* |
| intent name | Sermon | *kept* |

### when Gus the Bricklayer shows it

| | Before | After |
|---|---|---|
| intent name | Pour | *kept* |
| intent name | Trowel | *kept* |

### when Benny Lusk shows it

| | Before | After |
|---|---|---|
| intent name | Have a Drink, Augie | Pours a Drink |
| intent name | Pistol-Whip | *kept* |
| intent name | Call It In | *kept* |
| intent name | Count the Envelope | *kept* |

### when Harlan Dunne shows it

| | Before | After |
|---|---|---|
| intent name | Open the Sluice | *cut* |
| intent name | Valve Key | *cut* |
| intent name | Men in the Water | *cut* |

### in the cases they stand in

| | Before | After |
|---|---|---|
| person name | Rosa Quill | *kept* |
| person name | Lt. Abel Strand | *kept* |
| person name | The chairman | Matt Gorski |
| person name | Emil Ostrow | *kept* |
| person name | The men in the forms | *kept* |
| person name | The shift boss | *kept* |

### once the flag is set, or on a lead that reads it

| | Before | After |
|---|---|---|
| tooltip | Coyle's people are asking who Sloane works for. | The company has hired gunmen as special police. One of them joins every case. |
| tooltip | Dunne thinks Augie Sloane has the book, and has put fifty dollars on his head. | One more man joins every case. |
| tooltip | Augie read Walt Pacek's survey: the tunnel bends under Crown Hill, to no station. | Walt Pacek's reports |
| tooltip | Augie knows the dig's payroll figure from Coyle's bookkeeper. | What the city pays its special police |
| tooltip | Augie has read Ostrow's plates of Section Four. | Ostrow's plates |
| tooltip | Nobody went down for the men under Section Four. | *cut* |
| tooltip | Augie picked up a brass lamp pin under the union hall's seats. | A brass lamp pin |

## Between Acts 2 and 3

### every run that reaches Act 3

| | Before | After |
|---|---|---|
| act card | The Long Night | *cut* |
| act card | Dot has walked up the Hill to sell the book back. | *cut* |

### every run that wins Act 2

| | Before | After |
|---|---|---|
| seam panel | Hale went under like a man going home. He never came up. | *cut* |
| seam panel | The men came up at dawn. Most of them. | *cut* |
| seam panel | Gorski had City Hall by midnight. The Trust still had its paper. | *cut* |

### every run that reaches Act 3

| | Before | After |
|---|---|---|
| act card | ACT THREE · THE LONG NIGHT | *cut* |
| seam panel | You burned it? That was evidence. There's a whole legal system. | *cut* |
| seam panel | Ma's carbon. Your name under her mark. That's a case. | We can sue the Ashworth Trust over Ma's paper. You're the witness. |
| new |  | Ida Pruitt, her mark · ONE GIRL, ON ACCOUNT · PAY TO THE ASHWORTH TRUST · Witness: A. Sloane, Fourth Pct. |
| seam panel | Plaintiff's name? | *cut* |
| seam panel | Dorothy Pruitt. Spell it right. | *cut* |
| seam panel | Serve him at the League's ball. By the books, mister. | *cut* |
| act call | The lamp outside my window lit itself at dusk. Nobody climbed the pole. | *cut* |

## Act 3, day 1

### every run that reaches Act 3

| | Before | After |
|---|---|---|
| act call | A Treasury man left a subpoena for Mayor Hale on my desk, and no way in. The Civic Improvement Ball was Saturday. | *cut* |

### The Civic Improvement Ball

| | Before | After |
|---|---|---|
| case card | The Civic Improvement Ball | *kept* |
| new |  | Alderman Ashworth |
| new |  | THE CIVIC IMPROVEMENT LEAGUE |
| case opening | A Treasury man's subpoena for Mayor Hale, and a charity ball on Crown Hill to serve it at. The band was playing. | *cut* |
| case line | His Honor gets served tonight, charity ball or not. | Ambrose Hale gave his whole life to this city. |
| enemy name | the house usher | *cut* |
| enemy name | a footman | *kept* |
| step name | Serve the subpoena | Serve the papers |
| enemy name | a guest who doesn't run | *cut* |
| step name | Out the side door | *kept* |
| case line | Do enjoy the music, Mr. Sloane. | Thank you, Mr. Sloane. I'll read every word. |
| step name | Out of the ballroom | *kept* |

### whenever Lamplighter is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Lamplighter | *kept* |
| new |  | Graves |

### whenever Masked Guest is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Masked Guest | *kept* |

### whenever Guest from Below is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Guest from Below | Faceless Guest |

### The Civic Improvement Ball

| | Before | After |
|---|---|---|
| case close | I served Hale, and the chandeliers went out. The mirror didn't break. It opened, the way a mouth opens, and the band kept playing. Hale folded the subpoena into his sash and smiled at me. | *cut* |
| case close | A guest running the other way had one more. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | The lamplighters climbed Crown Hill at dusk, forty-one lamps in order since 1849. Tonight they'd added a stop at the Kessler yards. | *cut* |

## Act 3, day 2

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | A man had stood two days in the rain under the Kessler Viaduct, where the jungle used to be. He didn't eat or sit. | *cut* |

### Act 3

| | Before | After |
|---|---|---|
| channel passage | Tuesday's chalk on my door frame, and a road kid: | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | The *Ledger*'s composing room had set tomorrow's obituaries a day early: eleven paupers, all dead of the same thing, all in October. | *cut* |

### Act 3

| | Before | After |
|---|---|---|
| channel passage | The telephone. A voice that gave no name: | *cut* |

### every run that reaches Act 3

| | Before | After |
|---|---|---|
| office caption | A gas lamp outside my window. The Flats never had one. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | Stop Press | Stop the Presses |
| lead card | Tomorrow's obituaries are set a day early: eleven paupers. | Somebody paid to run eleven death notices tomorrow, all for folks from the Flats who never had a dime. I don't like it. |

### Stop Press

| | Before | After |
|---|---|---|
| case opening | The *Ledger*'s composing room, the forms locked up, the Hill's copy on the stone. Type reads backwards. | *cut* |
| case line | This copy is the League's, sir. Kindly step back. | The League has paid for this page, sir. Kindly step back. |
| step name | The reversed type | Read the type backwards |

### whenever Usher is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Usher | *kept* |

### Stop Press

| | Before | After |
|---|---|---|
| step name | The foreman | Ask the foreman |
| step name | Pull the column | *kept* |
| case close | I lifted the column out of the form, eleven names in lead. The foreman let me take the slugs. 'Never set the dead early,' he said. 'Not once in thirty years.' | Take them with you. Nobody in that column is dead yet. |

## Act 3, day 3

### an elite

| | Before | After |
|---|---|---|
| office passage | A pawn ticket under my door in Abe Sorkin's hand: forty silver hand mirrors, delivered over six years to Alderman Ashworth on Crown Hill. Ashworth had let his staff go Monday. | *cut* |
| office passage | His papers had burned. He had nothing left to fear. | *cut* |

### Act 3

| | Before | After |
|---|---|---|
| day off | The night porter let me into the reading room. The lamps lit themselves at six. | *cut* |

## Act 3, day 4

### every run, day 4 (the midpoint; it must be followed by day 11)

| | Before | After |
|---|---|---|
| office passage | The Athenaeum's night porter came up my stairs with his cap in his hands. Dot had sent word: the library, after hours, alone. She had something she couldn't read and couldn't burn. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | The Man in the Rain | *kept* |
| lead card | A man stands in the rain where the jungle used to be. | A man's been standing in the rain under the Viaduct two days now, and it ain't raining anyplace else. |

### The Man in the Rain

| | Before | After |
|---|---|---|
| case opening | Rain under the Viaduct, and only there. Tuesday kept his fire at the end of the block and pointed with his chin. | *cut* |
| case line | Looks like Whistling Joe. I won't go nearer. | That's Whistling Joe. I buried him myself in August. |
| enemy name | the man in the rain | *kept* |
| enemy name | the League's usher | *cut* |
| step name | His chalked palms | Look at his hands |
| enemy name | the hearse man | *kept* |
| step name | Say his name | *kept* |
| case close | I said his name, Joe Mercer, and he walked off into the rain toward Tuesday's fire. Tuesday rubbed out a tally on his pillar. 'That one's square,' he said. | *cut* |

## Act 3, day 5

### an elite

| | Before | After |
|---|---|---|
| office passage | Doc sent a toe tag up with a boy, and a note. The County Recorder wrote the same cause of death on paupers every October, in the same hand. The office closed at six. | *cut* |
| lead card | Every Death in Harrow | *kept* |
| lead card | Somebody writes the same cause of death on paupers every October. | Augie, every October the County Recorder puts the same cause of death on my paupers. His office shuts at six. |

### Every Death in Harrow

| | Before | After |
|---|---|---|
| case opening | The County Recorder's office after six. Every death since Harrow was a fort, on shelves to the ceiling. | *cut* |
| case line | Office is closed, sir. Death keeps regular hours. | *cut* |
| step name | The October ledgers | Find the October books |
| step name | The office lamps | *kept* |

### whenever Recorder Penhallow is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Recorder Penhallow | The County Recorder |

### Every Death in Harrow

| | Before | After |
|---|---|---|
| enemy name | the night clerk | *kept* |
| step name | The signature | Compare the signatures |
| step name | Defeat the Recorder | *kept* |
| case line | Same hand since 1849. Ambrose Hale, every October. | Mr. Ashworth has signed the October pages himself for eighty-two years. |
| new |  | C. Ashworth |
| case close | Every October, one hand: Ambrose Hale, since 1849. I struck the Octobers through, one ledger at a time. The Recorder watched me do it and wrote down the time. | *cut* |

## Act 3, day 6

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | The gas company had no account for a new lamp at the Kessler yards. It went up all the same, to be lit at dusk. | *cut* |

### Act 3

| | Before | After |
|---|---|---|
| channel passage | Through the window, from under the new lamp: | *cut* |

## Act 3, day 7

### a street case

| | Before | After |
|---|---|---|
| channel passage | The last trolley up Crown Hill ran empty but for whoever two men in black picked at the bottom. That passenger never rode back down. | *cut* |

### Act 3

| | Before | After |
|---|---|---|
| channel passage | Feld the cobbler, up the stairs with a message: | *cut* |

### a street case

| | Before | After |
|---|---|---|
| lead card | The Last Car Up the Hill | *kept* |
| lead card | Two men in black ride the last car, marking a passenger. | Every night two men in black ride my last car up the Hill and take a passenger off with them at the top. Ride up with me tonight. |

### The Last Car Up the Hill

| | Before | After |
|---|---|---|
| case opening | The last car up Crown Hill, two men in black, and one passenger who didn't know yet. | *cut* |
| case line | Next stop, Crown Hill. End of the line. | *cut* |
| enemy name | the hymn-singer | *kept* |
| step name | Spot the marked man | *kept* |
| enemy name | an usher boarding | *cut* |
| step name | Before the Hill stop | Keep him on the car |
| case close | The marked man rode back down with me, white as his collar. The motorman rang the bell twice at the bottom, which he never does. | *cut* |

## Act 3, day 8

### an elite

| | Before | After |
|---|---|---|
| office passage | The *Ledger*'s society page printed forty names for the League choir. Its photographer counted forty-one voices and hadn't been back to the paper since. The rotunda locked at eight. | *cut* |
| office passage | The League knew my face by then. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | The Kessler Lamp | The New Lamp |
| lead card | A new gas lamp at the Kessler yards, and nobody paid. | Somebody put a gas lamp up at the yards, and the gas company never heard of it. They're lighting it at dusk. |

### The Lamplighters' Round

| | Before | After |
|---|---|---|
| case card | The Lamplighters' Round | The New Lamp |
| case opening | The new lamp stood where the water tower's shadow used to fall. The lamplighters were early. | *cut* |
| case line | Forty-two lamps tonight. You'll want to stand clear, sir. | *cut* |
| enemy name | the gentleman | a masked gentleman |
| step name | Put out the lamp | *kept* |
| enemy name | the gentleman's man | *cut* |
| step name | Break up the round | Run off the lamplighters |
| case close | The new lamp went out and stayed out. The lamplighters climbed back up the Hill in good order, as if they'd meant to. The yard men stood under the dark post a long time. | Last time they lit a new lamp down here, the jungle was empty by spring. |

## Act 3, day 9

### a street case

| | Before | After |
|---|---|---|
| channel passage | A laundry truck went off Pier Nine before dawn, the driver still in the cab. It was bound up the Hill with no linen aboard. | *cut* |

### Act 3

| | Before | After |
|---|---|---|
| channel passage | A toe tag through the slot, in Doc's hand: | *cut* |

## Act 3, day 10

### a street case

| | Before | After |
|---|---|---|
| channel passage | A widow on Pier Nine said a cart came for her husband before the morgue wagon could. The League paid a dollar a body. | *cut* |

### an elite

| | Before | After |
|---|---|---|
| lead card | Ashworth's Mirrors | *kept* |
| lead card | Alderman Ashworth let his staff go. His lamps burn in every room. | I sold forty silver hand mirrors to Mr. Ashworth's house. Who needs forty mirrors? |

### Ashworth's Mirrors

| | Before | After |
|---|---|---|
| case opening | The top house on Crown Hill, every curtain drawn and every lamp lit. Ashworth answered his own door, in a gray homburg. | *cut* |
| case line | Forty mirrors, Mr. Sloane. Abe Sorkin never asked why. | Mr. Ashworth is not at home, sir. |
| enemy name | the Hill's lamplighter | *cut* |
| enemy name | the League's brother | *cut* |
| step name | The front gate | Open the gate |
| step name | What the glass shows | Look in the mirror |
| step name | Defeat Alderman Ashworth | Defeat Graves |
| case line | It doesn't show the room. It shows the rent. | *cut* |
| step name | Break it | *kept* |

### whenever Alderman Ashworth is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Alderman Ashworth | *kept* |

### Ashworth's Mirrors

| | Before | After |
|---|---|---|
| case close | The mirror broke the way ice breaks, and the room was only a room. Ashworth sat among the pieces in his homburg. 'It showed the rent,' he said. 'It always showed the rent.' | He's downstairs, sir. He's expecting you. |

## Act 3, day 11

### an elite

| | Before | After |
|---|---|---|
| office passage | The choir moved its rehearsal up an hour. The doors were already locked. | *cut* |

### every run, day 4 (the midpoint; it must be followed by day 11)

| | Before | After |
|---|---|---|
| lead card | The Reading Room | *kept* |
| lead card | Dot sent word: the Athenaeum library, after hours. Come alone. | The judge ordered the Trust to open its books to me. They keep them where they held the ball. Meet me in the reading room at midnight. |

### The Reading Room

| | Before | After |
|---|---|---|
| case opening | The Athenaeum's reading room after hours. Dot at the long table, the book under both hands. The lamps were lighting one by one. | *cut* |
| case line | Can't read it. Can't burn it. You read it, mister. | They've come to burn the books. Don't let them near the table. |
| enemy name | the night porter | *kept* |
| step name | A reason to trust | Show the porter the order |
| step name | Page nine | Read one more page |
| step name | The reading lamps | *kept* |
| step name | Tuesday's marks | Read the marks |
| step name | Names for the missing | Find the missing men |
| case line | Page eleven's me, mister. Nobody looks for girls like me. | *cut* |
| case close | By the last lamp we read it: the League's rent roll, in hobo chalk, the names of people nobody looks for. Page eleven was Dot's. She tore it out and kept it. At the door a gentleman offered his arm, and she took it. | That's your name next to mine, mister. You'll tell the judge about that. |
| new |  | PRUITT, DOROTHY · OCT. 1921 · WITNESS: A. SLOANE · UNPAID |

## Act 3, day 12

### Under Crown Hill

| | Before | After |
|---|---|---|
| case card | Under Crown Hill | The Ashworth House |
| case opening | Under Crown Hill, at the foot of the League's stair. Hale waited by the mirror, and Dot stood on the dais in a League coat. | *cut* |

### whenever Mayor Hale is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Mayor Hale | *cut* |

### Under Crown Hill

| | Before | After |
|---|---|---|
| case line | Harrow endures, Mr. Sloane. Somebody always pays the rent. | *cut* |
| step name | Into the chamber | *cut* |
| step name | Talk Dot down | *cut* |
| step name | The Long Night | His reflection steps out |
| case line | They take who nobody looks for. I won't be taken. | *cut* |
| step name | Smash the black lamp | *cut* |
| step name | Defeat Mayor Hale | Defeat Alderman Ashworth |
| step name | Shut the door | Back through the glass |
| case line | Rent's paid, Landlord. Nobody else goes in. | *cut* |
| case close | The black lamp went out, and the door in the mirror shut the way a mouth shuts. Hale was an old man on a cold floor, as old as his posters said. | *cut* |

## Act 3, not on the walk

### The Civic Improvement Ball

| | Before | After |
|---|---|---|
| room name | The Band | *kept* |
| case close | The ballroom emptied through the French doors, and something went back into the mirror. Hale never took the paper. He stood by the glass and let the band play on. | *cut* |
| case close | The doorman had bowed me in for the brass lamp on my lapel. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | A man is standing in the rain under the Kessler Viaduct, where the jungle used to be. He has stood there two days. He doesn't eat and he doesn't sit, and the rain runs off him like he's a lamppost. Old Tuesday won't go within a block of him, but he'll tell you who it looks like. | *cut* |

### The Man in the Rain

| | Before | After |
|---|---|---|
| case card | The Man in the Rain | *kept* |
| case opening | Tuesday met me at the end of the block, as near as he'd go. The man by the third pier hadn't moved. | *cut* |
| room name | Under the Viaduct | *kept* |
| case close | I put him down, and he went the way the rain goes, into the cinders. Tuesday never said the name. He left the tally on his pillar where it was. | You never said his name, Sloane. His mark stays on my pillar. |
| case close | Tuesday spat in the fire and had one more. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| channel passage | Old Tuesday had stopped sleeping under the Viaduct. A man he'd buried in August stood by the third pier and wouldn't say his name. | *cut* |
| lead card | Tuesday's Tally | The Man in the Rain |
| lead card | Tuesday says a man he buried is standing under the Viaduct. | There's a fellow standing under the Viaduct who won't sit and won't say his name. I ain't sleeping there till he's gone. |
| lead card | Old Tuesday has stopped sleeping under the Viaduct. He says a man he buried in August is standing by the third pier, and won't sit down, and won't say his name. Tuesday chalked that man's tally himself. He'd like it rubbed out. | *cut* |
| lead card | The Lamplighters' Round | The New Lamp |
| lead card | Forty-one lamps since 1849. Tonight there are forty-two. | Says here the lamplighters are lighting a new lamp at the rail yards tonight. It's the first new lamp down here in thirty years. |
| lead card | The lamplighters start their round on Crown Hill at dusk, forty-one lamps in the same order every night since 1849. Tonight they've added a stop at the Kessler yards, where nobody has paid for a gas lamp in thirty years. Somebody ought to be there when they light it. | *cut* |

### The Lamplighters' Round

| | Before | After |
|---|---|---|
| case opening | Dusk at the Kessler yards. A new lamp on an iron post, and the lamplighters coming down the Hill in their livery. | *cut* |
| room name | The New Lamp | The Lamp Post |
| intent name | Lamplight | Caught in the Light |
| intent name | Dark | The Lamp Is Out |
| case close | The round went back up the Hill in pieces. The new lamp burned on behind me, and nobody at the yards would stand under it. | *cut* |
| case close | A yard man under the post had one more. | *cut* |

### when the lead is drawn (day 2 onward)

| | Before | After |
|---|---|---|
| lead card | The gas company has no account for a lamp at the Kessler yards. The lamp went up on Tuesday all the same, and the lamplighters are coming to light it at dusk. The yard men say the last time Harrow lit a new lamp, the jungle was empty by spring. | *cut* |
| channel passage | One of the eleven was Lottie Brandt. | *cut* |
| lead card | The composing room at the Harrow Ledger has set tomorrow's obituaries a day early: eleven paupers, all dead of the same thing, all in October. The copy came down from the Hill by hand and isn't to be touched. The type is still in the form, and type reads backwards. | *cut* |

### Stop Press

| | Before | After |
|---|---|---|
| case card | Stop Press | Stop the Presses |
| room name | The Composing Room | *kept* |
| case close | The ushers went down the back stairs. I lifted the column anyway, eleven names in lead, and the foreman looked the other way while I did. | *cut* |
| case close | Lottie Brandt's name was the fourth slug. | *cut* |
| case close | The foreman, wiping his hands, had one more. | *cut* |

### every run, day 4 (the midpoint; it must be followed by day 11)

| | Before | After |
|---|---|---|
| lead card | Dot sent word by the Athenaeum's night porter: the library, after hours, come alone. She has something she can't read and can't burn. The reading lamps are gas, and somebody lights them whether or not anyone is reading. | *cut* |

### The Reading Room

| | Before | After |
|---|---|---|
| case card | The Reading Room | *kept* |
| room name | The Library | *kept* |
| log line | Dot kept page eleven. A gentleman walked her up the Hill. | *cut* |
| case close | The ushers went out through the stacks. Dot let me read it anyway: the League's rent roll, in hobo chalk. Page eleven was hers. She kept it, and took a gentleman's arm at the door. | *cut* |
| case close | Whistling Joe Mercer was on page nine. | *cut* |

### an elite

| | Before | After |
|---|---|---|
| office passage | Ashworth drew his curtains tighter, and his guests came early. | *cut* |
| office passage | His letter about the silver was still in my coat. | *cut* |
| lead card | Alderman Corwin Ashworth wears a gray homburg and keeps a house at the top of Crown Hill with every curtain drawn. Over six years Abe Sorkin delivered forty silver hand mirrors there. Ashworth let his whole staff go on Monday. The lamps are lit in every room. | *cut* |

### Ashworth's Mirrors

| | Before | After |
|---|---|---|
| case card | Ashworth's Mirrors | *kept* |
| room name | Crown Hill | *kept* |
| case close | Ashworth, among the pieces, had one more. | *cut* |

### an elite

| | Before | After |
|---|---|---|
| lead card | The Athenaeum Choir | *kept* |
| lead card | The Ledger counted forty voices in the League choir. Then forty-one. | The paper says the League's choir has forty voices, but I count forty-one in the picture. |
| lead card | The League's choir rehearses Thursdays in the Athenaeum rotunda. Forty voices, says the Ledger's society page, and it printed all forty names. The Ledger's photographer counted forty-one, and he hasn't been back to the paper since. The rotunda doors lock at eight. | *cut* |

### The Athenaeum Choir

| | Before | After |
|---|---|---|
| case card | The Athenaeum Choir | *kept* |
| case opening | The Athenaeum rotunda before eight. Forty robes on the risers, and one more at the back. | *cut* |
| case line | We are forty voices, sir. You make forty-two. | *cut* |
| room name | The Rotunda | *kept* |
| enemy name | the Forty-First | *kept* |
| enemy name | the second rank | the back row |
| step name | Count the voices | *kept* |
| step name | Break the hymn | Stop the singing |
| step name | Defeat Honoria Vail | *kept* |
| case close | The hymn broke in the middle of a word, and the forty-first voice went out like a lamp. Honoria Vail sat down on the risers and did not sing again. | Take it. Mr. Ashworth has us sing it every year. |
| case close | A chorister, shaking, had one more. | *cut* |

### an elite

| | Before | After |
|---|---|---|
| office passage | The Recorder kept his lamps lit past six now, and his door locked. | *cut* |
| lead card | The County Recorder keeps every death certificate since Harrow was a fort, and somebody up there writes the same cause of death on paupers every October. The office closes at six. The lamplighters start their round at dusk. | *cut* |

### Every Death in Harrow

| | Before | After |
|---|---|---|
| case card | Every Death in Harrow | *kept* |
| room name | The Recorder's Office | *kept* |
| case close | The Recorder, wiping his pen, had one more. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | A gentleman in a white mask ran a shell game on the Athenaeum steps. The swells who lost went home with chalk on their palms. | *cut* |
| lead card | The Shell Game | *kept* |
| lead card | A shell game on Crown Hill, and nobody leaves with clean hands. | Some of my swells came in tonight with chalk on their palms. They lost at a shell game on the Athenaeum steps. |
| lead card | A gentleman in a white mask is running a shell game on the steps by the Athenaeum, and the swells are lining up to lose. Whoever loses goes home with chalk on his palm. Nobody has asked what the pea is made of. | *cut* |

### The Shell Game

| | Before | After |
|---|---|---|
| case card | The Shell Game | *kept* |
| case opening | The Athenaeum steps, a white mask, three shells, and a line of swells waiting to lose. | *cut* |
| case line | Find the chalk, sir. Everybody plays tonight. | *cut* |
| room name | Crown Hill Steps | *kept* |
| enemy name | the shell man | *kept* |
| enemy name | the muscle | *kept* |
| enemy name | the corner's lamplighter | *cut* |
| step name | Watch the shells | *kept* |
| step name | The chalked hands | Stop the game |
| case close | The pea was a chalk pellet. The swells went home with clean hands and didn't know why they'd been scared. I kept the pea. | *cut* |
| case close | A swell with clean hands had one more. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | The rats at 40 Tar Street poured up out of the coal chute all at once, like the cellar was on fire. It wasn't. | *cut* |
| lead card | Rats in the Coal Cellar | *kept* |
| lead card | The rats are fleeing up the coal chute, not coming down. | The rats are all coming up out of my coal chute at once. Will you come down and look? |
| lead card | The super at 40 Tar Street says the rats are pouring up out of his coal chute, all of them at once, like the cellar's on fire. It isn't. Something long and white was down there this morning, and he isn't going back. | *cut* |

### Rats in the Coal Cellar

| | Before | After |
|---|---|---|
| case card | Rats in the Coal Cellar | *kept* |
| case opening | The super held the lantern at the top of the stairs again. This time the rats were coming up. | *cut* |
| case line | Rats come up the chute like something's behind 'em. | I saw something long and white down there this morning. I ain't going back down. |
| room name | The Coal Chute | *kept* |
| intent name | Rats | *kept* |
| intent name | Scratching | Boarded up |
| step name | Block the chute | *kept* |
| step name | The furnace | Light the furnace |
| case close | The chute stayed shut and the furnace stayed lit. Whatever was long and white went back the way it came, toward the Cut. The super paid me two dollars and didn't want them back. | *cut* |
| case close | He leaned on his shovel and talked. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| lead card | A Truck Off Pier Nine | *kept* |
| lead card | A laundry truck went off Pier Nine with the driver inside. | A laundry truck went off Pier Nine before dawn with the driver still in it. He isn't mine yet. |
| lead card | A laundry truck went off the end of Pier Nine before dawn with the driver still in the cab. It was bound up the Hill with a load of linen and no linen in it. The harbor police are coming after lunch. | *cut* |

### A Truck Off Pier Nine

| | Before | After |
|---|---|---|
| case card | A Truck Off Pier Nine | *kept* |
| case opening | Another truck off Pier Nine, nose first. A laundry truck, riding high. | *cut* |
| room name | The Cold Water | The Lake |
| intent name | Cold water | *kept* |
| intent name | Cold water | Rising water |
| step name | The cab door | Force the cab door |
| step name | The driver's belt | Haul the driver out |
| step name | Up the ladder | *kept* |
| step name | The glovebox | Search the glovebox |
| case close | The driver came up with chalk on both palms and no idea who'd hired him. He'd been told to drive up the Hill and wait. I told him to drive anywhere else. | A man paid me to drive up the Hill and wait at the gate, and he chalked my hands for luck. |
| case close | When his teeth stopped, he talked. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | Two League ushers drank a pauper's burial money at the Anchor. Now they were swinging at each other in the street. | *cut* |
| lead card | Two Drunks Swinging | *kept* |
| lead card | Two League mourners swinging at each other outside the Anchor. | Two fellows in funeral black are fighting outside the Anchor, and buying the whole street drinks to watch. |
| lead card | Two of the League's ushers buried a pauper at the potter's field this morning and drank his burial money at the Anchor. Now they're in the street swinging at each other, and they're buying the crowd rounds to watch. | *cut* |

### Two Drunks Swinging

| | Before | After |
|---|---|---|
| case card | Two Drunks Swinging | *kept* |
| case opening | Outside the Anchor, two ushers in mourning black swinging at each other, and the League buying the crowd's rounds. | *cut* |
| case line | Buried a nobody today. Drinks on the League! | *kept* |
| room name | The Crowd | *kept* |
| intent name | A Round | A drink for you |
| intent name | Bets | Laying bets |
| enemy name | the big one | *kept* |
| enemy name | the little one | *kept* |
| enemy name | the undertaker's man | *kept* |
| step name | Get between them | *kept* |
| step name | Break it up | *kept* |
| case close | Both ushers went home on a dray. The crowd drank the rest of the pauper's money to his name, which nobody knew. | *cut* |
| case close | Over the last round, a stevedore talked. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | A drifter off the morning freight had chalk on his palm, and a black wagon was backing up to him at the Kessler yards. | *cut* |
| lead card | The Paddy Wagon | *kept* |
| lead card | A black wagon, and a drifter with a chalked hand. | There's a fellow at the rail yards with chalk on his hand and a black wagon backing up to him. He's yelling for you. |
| lead card | A drifter off the morning freight is up against a boxcar at the Kessler yards with chalk on his palm, and a black wagon with no markings is backing up to him. He says he knew you at the Fourth. | *cut* |

### The Paddy Wagon

| | Before | After |
|---|---|---|
| case card | The Paddy Wagon | *kept* |
| case opening | The drifter saw me and called me by my old rank. The black wagon had no markings at all. | *cut* |
| case line | Sloane! They chalked my hand! Don't let 'em take me! | *kept* |
| room name | The Black Wagon | *kept* |
| enemy name | the hearse man | *kept* |
| enemy name | the chalker | *kept* |
| step name | The drifter's story | Hear him out |
| step name | Get him clear | *kept* |
| case close | The black wagon went back up the Hill empty. The drifter scrubbed his palm raw in a rain barrel and shook my hand with it. | *cut* |
| case close | He had one thing worth a dime. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| lead card | The Dead Cart | *kept* |
| lead card | The League pays a dollar a body. A widow wants hers back. | The League's cart took a widow's husband off Pier Nine before my wagon got there. She wants him buried under his own name. |
| lead card | A widow on Pier Nine says a cart came for her husband before the morgue wagon could, with a man in League livery driving and a gentleman walking beside it. They pay a dollar a body. She wants him buried in his own name. | *cut* |

### The Dead Cart

| | Before | After |
|---|---|---|
| case card | The Dead Cart | *kept* |
| case opening | Two streets from the widow, the League's cart, a man in livery driving and a gentleman walking beside. | *cut* |
| case line | League pays a dollar a body. Finders keepers. | *kept* |
| room name | Pier Nine | *kept* |
| enemy name | the carter | the cart driver |
| enemy name | the gentleman | a masked gentleman |
| enemy name | the undertaker | *kept* |
| step name | Which body | Find her husband |
| step name | The widow's man | Get her husband back |
| case close | The widow's man went to Doc's cold room under his own name. The gentleman walked on beside an empty cart, back up the Hill. | *cut* |
| case close | She pressed a nickel and a rumor on me. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| channel passage | Something sat at Tuesday's fire under the Viaduct every night now, drinking the coffee. It had no face, just a window. | *cut* |
| lead card | Coffee in the Jungle | *kept* |
| lead card | Something with no face is drinking Tuesday's coffee. | Something's been sitting at my fire every night drinking my coffee. I'd like somebody else to have a word with it. |
| lead card | Old Tuesday came back to the jungle to keep the fire lit, and something has been sitting at it every night since. It drinks the coffee. It has no face, just a window. Tuesday would like a word said to it, by somebody else. | *cut* |

### Coffee in the Jungle

| | Before | After |
|---|---|---|
| case card | Coffee in the Jungle | *kept* |
| case opening | Tuesday pointed with his chin at the thing by his fire. It held a cup like it remembered how. | *cut* |
| case line | Sits at my fire. Drinks the coffee. Got no face. | *cut* |
| room name | The Jungle | *kept* |
| enemy name | the new man | *kept* |
| step name | Ask Tuesday about him | *kept* |
| step name | Share the coffee | *kept* |
| case close | The thing at the fire went out like a window going dark. Its bindle held a pair of work boots with nobody's feet in them. Tuesday kept the boots by the fire. | Hold still, Sloane. That's so you come back out. |
| new |  | Tuesday's chalk |
| case close | Tuesday spat in the fire and had one more. | *cut* |

### a street case

| | Before | After |
|---|---|---|
| lead card | The last trolley up Crown Hill runs empty but for whoever two men in black have picked out at the bottom. The motorman sees it every night. The passenger they mark gets off at the top and doesn't ride back down. | *cut* |

### The Last Car Up the Hill

| | Before | After |
|---|---|---|
| case card | The Last Car Up the Hill | *kept* |
| room name | The Last Car | *kept* |
| case close | At the barn, the motorman had a word. | *cut* |

### Act 3

| | Before | After |
|---|---|---|
| channel passage | A note under the door, in pencil: | *cut* |
| channel passage | The *Ledger*, a story below the fold: | *cut* |
| channel passage | The telephone. Rosa, over the band: | *cut* |
| day off | Doc lent me a slab in the cold room. Nobody looks for a man there. | *cut* |
| day off | Doc had a toe tag with news on it. | *cut* |
| day off | A new night porter let me into the reading room. He didn't ask my name. | *cut* |
| day off | The Hill drinks here now. They tip in silver. | *cut* |
| day off | Rosa poured one more and sold me something. | *cut* |
| walk line | Nothing new on the desk. The lamp outside lit for nobody. I walked the beat. | *cut* |

### Under Crown Hill

| | Before | After |
|---|---|---|
| case card | Under Crown Hill | *cut* |
| case opening | Pacek's tunnel ran to no station. I walked it to the end and found the station, and Dot on its dais. | *cut* |
| case line | Tunnel to no station. Here's the station. | *cut* |
| room name | The Landlord | *cut* |
| intent name | Leans Closer | *cut* |
| intent name | A Tenant Steps Out | *cut* |
| intent name | The Lamp Burns Black | *cut* |
| intent name | It Waits | *cut* |
| step name | Into the chamber | *cut* |
| case line | They take who nobody looks for. I won't be taken. | *cut* |
| step name | Smash the black lamp | *cut* |
| step name | Defeat Mayor Hale | *cut* |
| case line | You came in the back way, Mr. Sloane. | *cut* |
| step name | Shut the door | *cut* |
| case line | Rent's paid, Landlord. Nobody else goes in. | *cut* |
| step name | Talk Dot down | *cut* |
| step name | The Long Night | *cut* |
| case close | Dot came down off the dais by herself. | *cut* |
| room name | The Landlord | The Mirror |
| intent name | Leans Closer | Something Reaches Out |
| intent name | A Tenant Steps Out | A Guest Steps Out |
| intent name | The Lamp Burns Black | *cut* |
| intent name | It Waits | *cut* |
| case close | The black lamp went out, and the door in the mirror shut the way a mouth shuts. Hale was an old man on a cold floor, as old as his posters said. | *cut* |
| case close | Dot came down off the dais by herself. | *cut* |

### Act 3, as the plan places it

| | Before | After |
|---|---|---|
| case line | You're on the roll. | *cut* |
| tooltip | The League knows who served Ashworth. Its lamps lit the length of Cable Street. | *cut* |
| tooltip | A lamp was lit on my landing. | *cut* |
| office passage | Feld the cobbler, up the stairs with a message: a League lamp burned on my landing. Nobody had carried it up. | *cut* |
| step name | Serve the papers | *cut* |
| case line | Everyone in Harrow owes somebody, Mr. Sloane. In the end, me. | *cut* |
| case line | Serve me, by all means. I've waited eighty years for the paperwork. | *cut* |
| step name | What is that | Back away from the mirror |
| case opening | The League's memorial ball for Mayor Hale. Ashworth gave the eulogy. I knew his gray gloves. He had something of mine. I had papers for him, my affidavit on top. | *cut* |
| case close | Ashworth read my affidavit and smiled. He took his gray homburg from a footman, and the mirror behind him opened like a mouth. He stepped into it. The chandeliers went out. The band kept playing. | *cut* |
| case close | The doorman bowed me in for my lapel's brass lamp. | *cut* |
| office passage | The Trust's lawyers said Mr. Ashworth was abroad. The court ordered its books produced anyway, at the Athenaeum at midnight. Dot was already there. | *cut* |
| case opening | The Athenaeum's reading room at midnight. The Trust's books on the long table, Dot across from me, the reading lamps lighting one by one. | *cut* |
| case line | Nobody looks for girls like me, mister. That's the whole trick. | *cut* |
| step name | The court's order | *cut* |
| case close | A rent roll from 1849, every name witnessed. Dot was in it, unpaid. Beside her name, mine. Page one said how his door opens: names read, something rung, something lit, words said, a door drawn. Three will do. | *cut* |
| case line | The Long Night. Ashworth's front door stood open. His cellar stairs went down past the wine, to a door that never opened. It was open. | *cut* |
| case line | This time I read every one. | *cut* |
| case line | Come in, Mr. Sloane. You witnessed their notes. One window is yours. | Come in, Mr. Sloane. That one is yours. |
| step name | Open the windows | *kept* |
| case close | Ashworth came apart like an old coat. I opened every window and came back through the glass. After that it was only a mirror. | *cut* |
| case close | The ballroom emptied through the French doors. Ashworth took the papers, and his gray homburg, and stepped back into the mirror as if it were a door. The band played on. | *cut* |
| case close | The lamplighters went out through the stacks. A rent roll from 1849, every name witnessed, Dot unpaid, my name beside hers. Page one: names read, something rung, something lit, words said, a door drawn. Three will do. | *cut* |
| step name | Read the names | *kept* |
| step name | Ring the bell | *kept* |
| intent name | The House Calls | Call a Guest |
| new |  | His Reflection Stirs |
| intent name | The House Is Quiet | *kept* |
| step name | Light the candle | *kept* |
| intent name | In the Dark | Hide in the Dark |
| intent name | In the Light | The Candle Finds Him |
| step name | Say the words | *kept* |
| intent name | The Words Are Turned | The Hymn Holds It Back |
| step name | Draw the door | Chalk a door |
| label | The water tower's mark | A mark in the notebook |
| label | Graves's bell | A service bell |
| label | found on the way down | *cut* |
| label | The gate bell | *kept* |
| label | A hall candle | *kept* |
| label | The servants' hymn | *kept* |
| label | Tuesday's mark on the gate | *kept* |
| tooltip | He rang it twice at the bottom and unscrewed it for me. | *cut* |
| intent name | Glass Edge | *cut* |
| intent name | Show You Yourself | *cut* |
| label | The Trust's rent roll. The choir's hymn. The Recorder's candle. Tuesday's mark. | *cut* |
| day off | The lamp outside burned till dawn. I slept with the blind down. | *cut* |
| day off | Dot and the Trust's ledgers, and the lamp until two. | *cut* |
| step name | The night wire | Read the telegrams |

### when Lamplighter shows it

| | Before | After |
|---|---|---|
| intent name | Brass Pole | *kept* |
| new |  | Carving Knife |
| new |  | Ring for Help |
| intent name | Chalk Your Palm | *kept* |
| intent name | Light a Lamp | *kept* |

### when Masked Guest shows it

| | Before | After |
|---|---|---|
| intent name | Ring for the Staff | *kept* |
| intent name | Shield | *kept* |

### when Usher shows it

| | Before | After |
|---|---|---|
| intent name | Show You Out | *kept* |
| intent name | Hush | *kept* |

### whenever Chorister is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Chorister | *kept* |

### when Chorister shows it

| | Before | After |
|---|---|---|
| intent name | Hold the Note | *kept* |
| intent name | Hymnal | *kept* |

### whenever Hollow Man is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Hollow Man | Dead Man |

### when Hollow Man shows it

| | Before | After |
|---|---|---|
| intent name | Stands | Just Stands There |
| intent name | Reaches | Reaches for You |

### when Guest from Below shows it

| | Before | After |
|---|---|---|
| intent name | Strikes | *kept* |

### whenever Pale Crawler is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Pale Crawler | *kept* |

### when Pale Crawler shows it

| | Before | After |
|---|---|---|
| intent name | Bite | *kept* |
| intent name | Into the Dark | Sinks into the Coal |

### whenever Hale's Shadow is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Hale's Shadow | Ashworth's Reflection |

### when Hale's Shadow shows it

| | Before | After |
|---|---|---|
| intent name | Long Arm | Lunge |
| intent name | Stand Over You | *kept* |

### when Alderman Ashworth shows it

| | Before | After |
|---|---|---|
| intent name | A Long Look | Look You Over |
| intent name | Glass Edge | *kept* |
| intent name | Turn Away | Bar the Door |
| intent name | Show You Yourself | Make You Look |
| intent name | Hesitate | *kept* |
| intent name | Nothing to Hide | Stand Firm |

### whenever Honoria Vail is in a case (Act 3)

| | Before | After |
|---|---|---|
| enemy name | Honoria Vail | *kept* |

### when Honoria Vail shows it

| | Before | After |
|---|---|---|
| intent name | Crescendo | *kept* |
| intent name | Downbeat | *kept* |
| intent name | Rest | *kept* |
| intent name | Downbeat, Alone | Nobody Sings |

### when Recorder Penhallow shows it

| | Before | After |
|---|---|---|
| intent name | Strike Through | *kept* |
| intent name | Enter It in the Book | *kept* |

### when Mayor Hale shows it

| | Before | After |
|---|---|---|
| intent name | Opens the Book | *cut* |
| intent name | Gavel | *cut* |
| intent name | Recite | *cut* |
| intent name | Harrow Endures | *cut* |
| intent name | Hesitate | *cut* |
| intent name | Recites a Struck Name | *cut* |
| intent name | Sash of Office | *cut* |
| intent name | Harrow Remembers | *cut* |
| intent name | Harrow Endures, Alone | *cut* |

### in the cases they stand in

| | Before | After |
|---|---|---|
| person name | The night foreman | *kept* |

### once the flag is set, or on a lead that reads it

| | Before | After |
|---|---|---|
| tooltip | The League knows a precinct man served the mayor, and its servants are watching for Augie Sloane. | The League knows you served Ashworth his papers. More of its men join every case. |
| tooltip | The Long Night is close, and the Landlord's Tenants walk Harrow after dark. | A League lamp was lit on your landing. A Faceless Guest joins every case. |
| tooltip | Augie read the black book with Dot in the Athenaeum library: the League's rent roll, in hobo chalk. | *cut* |
| tooltip | Augie pulled the eleven paupers' column from the Harrow Ledger's stone: the rent is eleven short. | *cut* |
| tooltip | Augie broke Alderman Ashworth's mirror on Crown Hill. | *cut* |
| tooltip | Augie broke the Athenaeum choir's hymn: no choir sings for the Long Night. | *cut* |
| tooltip | Augie struck Ambrose Hale's October from the County Recorder's ledgers. | *cut* |
| tooltip | Augie put down the man in the rain under the Viaduct, and never said his name. | You put down the man in the rain without saying his name. |
| tooltip | Dot Pruitt stepped down off the dais of her own will. | *cut* |

## The ending

### every won run

| | Before | After |
|---|---|---|
| ending | THE HARROW LEDGER | *kept* |
| ending | MAYOR HALE DEAD AT 71 | ASHWORTH TRUST CLOSES ITS DOORS |
| ending | HEART FAILURE | ALDERMAN ASHWORTH MISSING |
| ending | LEAGUE NAMES NEW CHAIRMAN | *cut* |
| ending | I swore to what I'd witnessed. Every note in his books, void. | I swore to what I'd witnessed, and the court threw out every debt in his books. |
| ending | What's it say? | *kept* |
| ending | Nothing now, Ma. | *kept* |
| ending | The windows opened. The ones who could walked out. | *cut* |
| ending | Nobody found Ashworth. They found his gloves, and a lot of dust. | *cut* |

## After the run

### at the end of every run

| | Before | After |
|---|---|---|
| won screen | {word.charAt(0).toUpperCase()}{word.slice(1)} {n === 1 ? "telling" : "tellings"}, Mr. Sloane. This is the one we'll keep. | That'll do, Mr. Sloane. We'll keep this one. |
| loss screen | CASE CLOSED | *cut* |
| won screen | The run is won. | You won. |
| loss screen | LT. ABEL STRAND | *cut* |
| loss screen | HP {l.hpClose}. | No HP lost{l.healed > 0 ? `, then healed ${l.healed}` : ""}. |
| loss screen | HP {l.hpIn} to {l.hpClose}. | HP {l.hpIn} to {l.hpClose}{l.healed > 0 ? `, then healed ${l.healed}` : ""}. |
| loss screen | Augie went down. | You died here. |
| loss screen | Closed{l.healed > 0 ? `, healed ${l.healed}` : ""}. | Closed the case. |
| loss screen | HP {l.hpIn} to {l.hpOut}. | *kept* |
| loss screen | The run is lost. | You lost. |
| loss screen | Augie went down in {fatal.name} on day {fatal.day}. | *cut* |
| loss screen | SEED {snap.seed} | *cut* |
| loss screen | ×{g.n} | *kept* |

### after a loss, one scene a profile

| | Before | After |
|---|---|---|
| room 9 | Stop Telling It With the Mayor In It | *cut* |
| room 9 | End it on Dunne, Augie. Everybody likes Dunne for it. | *cut* |
| room 9 | You Told It Different | *cut* |
| room 9 | 'The chandeliers went out.' Last time you said the band stopped. | A man walked into a mirror? Tell it again, and leave the mirror out. |
| room 9 | Where It Says Witness | *cut* |
| room 9 | Strand slides a statement across and uncaps his pen. 'Where it says witness, Mr. Sloane.' | Sign it where it says witness. |
| room 9 | Toe Tag | *cut* |
| room 9 | Doc lifts a sheet on a John Doe with taped knuckles and chalked palms, writes "unknown," and drinks. | The morgue sent this up. It's off a John Doe with tape on his knuckles, like yours. |
| room 9 | From the Top | *cut* |
| room 9 | You say you died in an alley on Tar Street, Mr. Sloane. You're drinking my coffee. Again, from what you signed. | You say you died, Mr. Sloane, and here you are drinking my coffee. Take it from the top. |
| room 9 | From the top, Mr. Sloane. Slower this time. | *cut* |
| room 9 | You say you went down in {caseName}, Mr. Sloane. From the top. Slower this time. | Your statement stops here. Take it from the top, slower this time. |
| room 9 | ROOM 9, FOURTH PRECINCT | *kept* |
| room 9 | Room 9 | *cut* |

## New strings with no row beside them

| | Before | After |
|---|---|---|
| seams | | *cut* |
| seams | | HALE COLLIERY · NO. 9 |
| seams | | RE-ELECT MAYOR HALE |
| seams | | MAYOR LOST IN MINE FLOOD · GORSKI ELECTED |
| seams | | ASHWORTH TRUST SAYS MINERS STILL OWE |
| seams | | PLAINTIFF |
| seams | | Dorothy Pruitt |
| act1 | | *cut* |
| act1 | | BIG SAL · LOANS · TAR STREET |
| act1 | | SEE SAL |
| act1 | | THE HARROW LEDGER |
| act1 | | Have Friday's silver brought up the Hill as usual, and lend the Ragman whatever he asks. Burn this. C. A. |
| act2 | | Consigned to C. Ashworth · Civic Improvement League · Crown Hill |
| act2 | | *cut* |
| act2 | | Report No. 4. The heading is past the survey line, out under the lake. It is not safe. W. Pacek, Steward |
| act2 | | Ashworth Trust |
| act3 | | *cut* |
| act3 | | LOTTIE BRANDT |
| act3 | | Tuesday's mark |
| act3 | | You'll need these in the last case, and you can carry four. |
| act3 | | The Trust's books |
| act3 | | The choir's hymn |
| act3 | | A black candle |
| act3 | | Yellow chalk |
| act3 | | A lamplighter's taper |
| act3 | | A hymn verse |
| act3 | | A tallow candle |
| act3 | | A trolley bell |
