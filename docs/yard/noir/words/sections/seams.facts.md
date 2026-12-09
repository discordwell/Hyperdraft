# The facts the seams carry

Every fact the story needs a player to have from the seams, taken from the bible (`yard/games/four-dollars/bible/story.ts`, its `facts` by id where it has one) and the plan (`story-v3/STORY.md`, by section), and where a player now gets it: a line, by its key in `seams.words.json`, or a picture (`seams.pictures.md`). A fact no line or picture carries any more is under **Lost**, with whether the story still reads without it. "Every run" and "once a profile" are when the player gets it.

## The hook, before Act 1

| Fact | From | Where a player gets it now | When |
|---|---|---|---|
| Harrow, 1931: a hard year, Hale's face everywhere | intro panel 1 | `yard/packages/client/src/shared/theme/skin-a.ts:23:3` («Harrow, 1931»); panel 1's picture (the billboard, men on the boxcars) | every run; once a profile |
| Ida cannot read, and brings Augie her paper (*ida-cannot-read*) | 2.1, 7.1 | `noirStory.intro[1].line` ("I can't read, Mr. Sloane. Would you read this to me?"); panel 2's handkerchief and paper | once a profile |
| Ida owed the Ragman, and he took Dot, nine, for it (*dot-on-account*) | 2.1 | `noirStory.intro[2].line`; the note's date, `new:intro-panel-4:date` | once a profile |
| Dot has run from the Ragman (*dot-ran*) | 2.1 | `noirStory.intro[2].line` ("She's run off from him now.") | once a profile |
| Ida asks Augie to bring Dot home (*ida-asks*) | 7.1 (the call) | `noirStory.intro[2].line` ("Will you bring her home?"); the call itself is cut | once a profile |
| Ida made her mark, and a policeman witnessed it | 2.1 | `noirStory.intro[3].line`; `yard/packages/client/src/run/set-words.ts:75` («X»), `new:intro-panel-4:her-mark` | once a profile |
| The witness was Augie (*augie-witness*) | 2.1 | `yard/packages/client/src/run/set-words.ts:75:2` («Witness: A. Sloane, Fourth Pct.») against the door's glass A. SLOANE (chrome's); every run, Ida's paper on the blotter opens to that line | once a profile; every run |
| Augie was a policeman | 2.1 | panel 4's blue wool cuff; Ida's "a policeman" | once a profile |
| A gentleman in gray gloves held out the pen | 2.3 | panel 4's picture | once a profile |
| Augie read Ida all of it but his name (*name-on-carbon*) | 2.1, 10.4 | `new:intro-panel-4:augie` ("I read her all of it but my name.") | once a profile |

## Closing Act 1

| Fact | From | Where a player gets it now | When |
|---|---|---|---|
| Augie has Dot back and the Ragman's book | 7.2 panel 1 | panel 1's picture (Dot by the open cage with her tin, Augie with the book and chain) | every run that wins Act 1 |
| Augie's name is in the witness column of every row (*witness-column*) | 7.2 panel 2 | `yard/packages/client/src/run/set-words.ts:47` («A. Sloane» on every row) | every run that wins Act 1 |
| Some names are marked in another hand, Dot's too (*marked-for-the-hill*) | 7.2 panel 1 | `new:act1-close-panel-2:row` («Pruitt, Ida · one girl», a mark in the other ink after it) and the marks below the names | every run that wins Act 1 |
| He witnessed two years of them and never read one (*augie-witnessed*) | 7.2 panel 3 | `plan:STORY.md §7.2 [Closing Act 1, panel 3]`, Augie's line, kept | every run that wins Act 1 |
| He burns the book | 7.2 panel 3 | panel 3's picture (the lighter) | every run that wins Act 1 |
| The back pages hold marks that hurt to look at, and a man in gray gloves on the Hill feels the book burn (*book-unexplained*, the turn) | 7.2 panels 2, 4 | panel 2's marks, painted so the eye slides off; panel 4's picture (the gloved hand on a mirror high over the city, the book burning in the glass) | every run that wins Act 1 |

## Between Acts 1 and 2

| Fact | From | Where a player gets it now | When |
|---|---|---|---|
| Dot went home, and Ida won't keep the paper | 7.2 panel 1, 10.4 | panel 1's picture; `plan:STORY.md §7.2 [Opening Act 2, panel 1]`, Ida: "Keep it, Mr. Sloane. I won't have it in the house." | every run in Act 2 |
| The miners owe on the Ragman's notes (*miners-owe-ragman*) | 7.2 panel 2 | `plan:STORY.md §7.2 [Opening Act 2, panel 2]`, Dot | every run in Act 2 |
| Number Nine killed Tom Pruitt (*tom-killed*) | 7.2 panel 3 | the same line of Dot's: "My pa died down there." (the year 1921 is not said) | every run in Act 2 |
| Number Nine is a shaft of the Hale Colliery, and Hale is running for mayor | 5.2, 7.2 panel 3 | `new:act2-open-panel-3:headframe`, `new:act2-open-panel-3:poster`, with the billboard's face | every run in Act 2 |
| The mine fell again at dawn | 7.2 panel 3 | panel 3's picture (women at the shaft gate); Act 2's call (act2's) | every run in Act 2 |

## Act 2's office

| Fact | From | Where a player gets it now | When |
|---|---|---|---|
| Ida's paper stays on the blotter | 10.4 | the office's picture; it opens to its witness line | every day of Act 2 |
| Drowned miners have salt water in their lungs, in a lake town (day 5) | 5.2, 9, 10.2 | `plan:STORY.md §10.2 [2, day 5, Doc's toe tag]`, painted on the tag in Doc's hand | every run, day 5 |
| The Hill remembers its witnesses: Augie is known, and threatened (*hill-remembers*, day 7) | 5.2, 10.2 | the gray glove on Ida's paper, across its witness line | every run, day 7 |
| Gorski's last rally before the vote, at Local 12's hall (day 10) | 5.2, 10.2 | `plan:STORY.md §5.2 [Day 10's office passage]`, painted on the handbill | every run, day 10 |
| Each lead's arrival in Act 2: who brought it | 6.2 | the office's arrival pictures; its card's corner and speech are act2's | when it arrives |
| Down Number Nine: Nell's husband went down on the deep shift, and the men who come up don't know their wives (*deep-shift*, its arrival) | 5.2 | Nell behind the glass in his pit coat; the words are on Down Number Nine's lead card, written by act2 (assumed) | every run, day 4 |
| Act 2's study and rest are in the office: Dot brings the colliery's reports; Doc comes up and sews Augie | 10.1 | the closes' pictures | when taken |
| Rosa sells what she hears | 4 | the Fence's picture (Rosa pouring), and the lead she hands on | when taken |

## Closing Act 2

| Fact | From | Where a player gets it now | When |
|---|---|---|---|
| Hale went under and never came up (*hale-gone*) | 7.3 panel 1 | panel 1's picture; `new:act2-close-panel-3:headline` («MAYOR LOST IN MINE FLOOD») | every run that wins Act 2 |
| The men came up at dawn, most of them; Walt with them on *walt_home* | 7.3 panel 2 | panel 2's picture (women still waiting as the cage empties); `panel.a2.dawn_walt` | every run that wins Act 2 |
| Gorski won City Hall | 7.3 panel 3 | `new:act2-close-panel-3:headline` («GORSKI ELECTED») | every run that wins Act 2 |
| The Trust still holds the paper | 7.3 panel 3 | `new:act2-close-panel-3:below` («ASHWORTH TRUST SAYS MINERS STILL OWE») | every run that wins Act 2 |

## Between Acts 2 and 3

| Fact | From | Where a player gets it now | When |
|---|---|---|---|
| Dot learns he burned the book, which was evidence | 7.3 panel 1 | `plan:STORY.md §7.3 [Opening Act 3, panel 1]`, Dot | every run in Act 3 |
| Ida's paper pays to the Ashworth Trust and puts one girl on account, witnessed by Augie | 7.3 panel 2 | `new:act3-open-panel-2:band`, painted on the paper | every run in Act 3 |
| Dot sues the Trust on it, with Augie as witness (*the-suit*) | 7.3 panels 2, 3 | `plan:STORY.md §7.3 [Opening Act 3, panel 2]`, Dot: "We can sue the Trust on Ma's paper. You're the witness." | every run in Act 3 |
| She sues in her own name | 7.3 panel 3 | `new:act3-open-panel-3:form` («PLAINTIFF»); `plan:STORY.md §7.3 [Opening Act 3, panel 3] #2`, "Dorothy Pruitt. Spell it right." | every run in Act 3 |
| The paper goes to the court | 7.3 panel 3, 2.2 | panel 3's picture (Augie's hand pushes it under the bars); the bare blotter in the Act 3 office | every run in Act 3 |
| Augie goes up the Hill with the papers to serve | 7.3 panel 4 | panel 4's picture (the papers in his breast pocket, the lit house); where (the League's ball) is on the Ball's lead card (act3's) | every run in Act 3 |

## Act 3's office

| Fact | From | Where a player gets it now | When |
|---|---|---|---|
| A lamp nobody lit stands outside Augie's window | 5.3, 10.4 | the office's window: a new gas lamp, lit; the call is act3's | every day of Act 3 |
| The League's lamps lit the length of Cable Street (*league-knows*, day 5) | 5.3 | the window from day 5; the calendar flag is act3's | every run, from day 5 |
| A lamp burned on Augie's landing, and nobody carried it up (*lamp-on-landing*, day 9) | 5.3, 10.2 | a brass lamp on the landing, seen through the door's glass, nobody near it | every run, from day 9 |
| The kit's pieces lie where Ida's paper lay | 8.2, 10.4 | the blotter's picture | every day of Act 3 |
| Discovery: the court ordered the Trust's books produced at the Athenaeum at midnight, Ashworth is "abroad", and Dot is already there | 5.3 | the night porter behind the glass; the words are on Discovery's lead card, written by act3 (assumed) | every run, day 4 |
| Each lead's arrival in Act 3: who brought it | 6.3 | the office's arrival pictures; its card's corner and speech are act3's | when it arrives |
| Lottie, left in the fire, is one of the eleven paupers (*fire_unanswered*) | 6.3 | LOTTIE BRANDT on Stop Press's slugs (act3's case) | runs that left the fire cold |
| The Hill drinks at Rosa's bar now | 4 | the Fence's picture (men in gray, silver on the bar) | when taken |

## After the run

| Fact | From | Where a player gets it now | When |
|---|---|---|---|
| A won run is the telling that holds; the profile's count of tellings | 2.4, 7.4 | `yard/packages/client/src/run/Over.tsx:35`, Strand beside his portrait | every won run |
| Where a lost run ended | 7.5 | the struck tile; its tooltip (`yard/packages/client/src/run/Over.tsx:129`) | every lost run |

## Lost

| Fact | From | Story reads without it? |
|---|---|---|
| An X binds nothing without a witness (*mark-needs-witness*), as a rule | 2.1 | Yes. Panel 4 shows the witness signing beside her X and Ida says a policeman signed it for her; why a witness matters is never needed to play, and the plan says no screen explains the law. |
| Augie "stood up to his captain" (Act 1's call) | 2.1, 7.1 | Yes. Dot's clipping of the captain's trial at the Jungle (act1's) carries it on every run that reaches the midpoint. |
| The hook said on every run, not only once a profile (the black line and the call) | 2.6 | Mostly. After a profile's first run, Ida's ask and Augie's confession are not repeated in words; Ida's paper on the blotter, opening to its witness line, carries the guilt every run, and Act 1's close carries it to every run that wins Act 1. |
| "Start with what I signed.": the run as Augie's statement to Strand, from the first screen | 2.4, 7.1 | Yes, later: Room 9 (act3's) frames it after the first death, and Strand's won line closes it. A player who wins without dying meets Strand only on the won screen, with his face. |
| Tom Pruitt died in 1921 | 7.2 | Yes. "My pa died down there" gives the death; the year is not needed. |
| The special police would line the union hall's walls (day 10) | 5.2 | Yes. The day-5 calendar flag and the Union Hall's opening (act2's) carry them. |
| Flag echoes in the office: Ashworth's letter "still in my coat" at the Hill Account and Ashworth's Mirrors (*letter_found*), his papers burned (*letter_burned*), Coyle's men asking, Dunne's fifty dollars, the League knowing his face | built 11.3 | Yes. Each was a sentence added to an arrival that is now a picture; the calendar flags and the exhibits at the Ball (act2, act3) carry what matters. A run that found the letter no longer hears it named again in the office. |
| Why a soured elite is harder (Benny's four men, Gus moving the pour, the choir's locked doors, the Recorder's lamps) | built 11.3 | Yes. The lead card's pay shows it pays no card; the case itself is harder. |
| The built Act 2 and 3 passages' facts (the Crown Line, Treasury men, Coyle's car across the street, the reading room's porter) | built story | Yes. The plan replaces that story; act2 and act3 tell their leads on the cards. |

## What this section assumed of others

- act1 builds the plan's boss: Dot in the Ragman's cage and the book taken off his wrist. Act 1's closing cutscene shows Augie with the book and burns it. On the built boss, where the Ragman sold the book on (`first-run.new.md` screen 113), panels 1 to 3 would not hold.
- act2 and act3 put Nell's words on Down Number Nine's lead card and the court's order on Discovery's, since the arrivals that held them (my plan rows) are now pictures.
- act2 may leave the Union Hall's lead card without a speech: the handbill says it, as Sal's card does in Act 1.
- act3's Room 9 keeps Strand taking Augie's statement, so "You've told it seven times" has a frame; and act3 sets one masthead for the Ledger (THE LEDGER in Act 1, THE HARROW LEDGER in `Over.tsx:43`).
- The act cards: `first-run.new.md` screen 114 shows ACT TWO alone because Dry Work does not read cold. With the plan's name, Black Water, the card shows it, and The Long Night on Act 3's.
