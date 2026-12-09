# What the talk voice cuts

The rule behind every row: a story line is a person talking to Augie, told once; everything else is the picture, a number, a name, or a plain instruction. The kinds are the census's (`../../census.md`), with what the built game holds of each.

## Each kind of screen

### Loses its words entirely

| Kind | Built now | Why it goes, and what carries it instead |
|---|---|---|
| case opening | 74 / 1323 | Augie's narration on the case card, which retold the lead a second or third time. The case card keeps its title; the fight's first speech bubble opens the case. |
| act call | 3 / 65 | Ida's call on the first case card, every run. Its words move into the intro panels, which a profile sees until it has seen them through. A returning player already knows the job. |
| office caption | 3 / 33 | "Cable Street. Ida's carbon on the blotter, my name on it." The paper lies on the blotter in the picture; pointed at, it opens large enough to read the witness line. |
| day off | 11 / 141 | One narrated line after Rest or Study. The picture says it: the lamp and the clock at two; Augie asleep on the cot with his shoes on. |
| walk line | 3 / 40 | The walk home is the map and a dotted line to the office's sign, the shoe repair's iron boot. After a day spent in the office it should not play at all. |
| room name | 65 / 159 | Never needed at rest. |
| heading | 10 / 22 | NEW RUN and STUDY name the screen the player just chose. "Big Sal's take" and the other takes go: the elite's portrait heads the receipt. |
| label (most) | 161 / 290 | The office's eleven plaques, ACT 1 and HARD on every fight, ACT 1 ON ACCOUNT and HARD on every office, the case card's "DAY 2 · THE FLATS", and LOOKING. Each office thing names itself when pointed at; the act and difficulty were chosen and need no reminder; the calendar holds the day. Kept: the calendar's number, and the door glass painted A. SLOANE · INQUIRIES, which is part of the room. |
| the lead-in of a channel passage | the joints in `story/channels.ts` | "The telephone. A voice that gave no name:", "Through the window, from Tar Street:" and the rest. The picture beside the passage is the telephone ringing, the window, or the person at the door glass. |

### Keeps one sentence, or one short speech

| Kind | Built now | What it carries in this voice |
|---|---|---|
| black line | 1 / 5 | Strand, unseen: "From the top, Mr. Sloane." Every run. It names the hero, says he is giving a statement, and is the line a death sends him back to (AGAIN, FROM THE TOP). |
| intro panel | 4 / 45 | Ida speaks under panels 2 to 4, introducing herself, the job and the paper. Panel 1, the city, has no words. |
| act card | 5 / 33 | The act's number only. "On Account" and "Dry Work" fail a cold read; the act's subject is said by the people in it. The Act 2 card's quoted line was the Ragman's dying line, and goes back into his mouth at the boss's close. |
| case card | 65 / 238 | One title, the one on the lead the player just followed. The second titles ("Smoke Over Tar Street", "Down in the Wine Cellar") go. |
| lead card | 186 / 3751 | The title, the picture, the days and the pay. The line under the title goes: whoever brought the lead already said it. |
| case line | 80 / 646 | The fight's first bubble, said by a person in the room, and a beat's line where a person speaks. Lines Augie said to nobody ("Sorkin's tickets said under the loft. There's his vault.") go, or pass to someone in the room ("School's closed, mister. Go on home."). |
| channel passage, office passage | 98 / 1769 | One speech by the person who brings the lead, the first time it arrives, in that person's words, read in a breath. Where a person would hand over a thing and say nothing, the thing is the passage (a card in the door: SEE SAL). |
| case close | 163 / 3484 | One speech by the person in the close's portrait, saying what the picture cannot. A lead handed on at the close is a second short speech under the rule, by the same person or the one who sells it. |
| notice: pencil notes | 12 in Act 1 / 82 | Once a profile, as now, but plain sentences of whatever length the instruction needs: "Each pin is a lead. You can follow one a day." The eight-word cap in `Margin.tsx` is what made "The map is the way out." and goes. "Closed today. Point at it for why." goes: the dimmed thing says why when pointed at. |
| notice: the record | 1 / 21 | "We keep a record of each run, without your name, to balance the game. You can turn it off in Settings." On a profile's first run, then in Settings. The new-run screen's quotation and "A death starts the whole run again." go: the first death says it, in Room 9. |
| page | 3 / 31 | The browser tab and the page's own title: the game's name. |
| button | 61 / 137 | One or two words each, as now. THE WINE CELLAR, GUIDED becomes TUTORIAL. |
| map | 23 / 94 | OFFICE, the way back. District names and the pawnshop's name show when pointed at; the pins are the map. |
| person name | 27 / 65 | A portrait carries a name the first time only when later talk needs it (OLD TUESDAY, because "Tuesday sent me" comes later). Everyone else introduces themselves or is known by the picture. |

### Keeps more, and why

| Kind | Built now | What it carries in this voice |
|---|---|---|
| rules, card name, relic name | 564 / 8973; 112 / 232; 56 / 109 | Unchanged: they are what the cards do, and BRIEF 5.4 rules them. One fault: Telegraphed reads "deal 5 damage twice" for its second hit, where the card deals it twice more; the generator should say "twice more". This is now the largest share of the act's words, and the next cut belongs there (symbols for Block and damage), not in the story. |
| step name | 202 / 626 | Kept, because a step is a thing the player fills and must be told apart from the others. Short, and an action where a noun said nothing: "Who sent you" becomes "Ask who sent them", "Twenty-eight years of tickets" becomes "Sorkin's tickets", "The silver buyer" becomes "Who buys the silver", "Not a bull" becomes "Not a cop", "The mark, by matchlight" becomes "The chalk mark". |
| enemy name | 165 / 399 | Kept. The Ragman's Debtors are labelled "Debtor" with the face of someone the run met; a label reading "Stanley Kowalczyk" made a reader think the boy Augie took home had turned on him. |
| tooltip, intent name, screen reader, log line | 499 / 2670; 165 / 356; 30 / 74; 68 / 357 | Shown only on a point or a press, or read only by a screen reader. Held to rules 4, 5 and 7 of `voice.md`; the office's plaque names move here. |
| settings, wiki, glossary | 25 / 121; 40 / 851; 162 / 1488 | The manual, where the rules are explained in full. Plain, never in a character's voice. |
| room 9, ending, seam panel (planned), loss and won screens | 14 / 125; 3 / 18; 15 / 151 planned | Already a person talking (Strand, Dot, Ida) in the best of them. Under this voice a seam panel is a picture with one spoken line at most, and many have none. The four lines of Act 1's planned closing cutscene, for instance, become the book, the witness column in pencil, the lighter, and the gloved hand on the mirror, with at most Augie's one line on the lighter. |

## Act 1, before and after

Counted the census's way on the owner's first run (r-a7cea61f), screens 1 to 114: a word is a run of characters between spaces holding a letter or a digit; each distinct string once, card text the first time it is read; "as shown" counts every showing. The script that counts both files gives the census's own totals for the built run (2178 and 2770). Words drawn into a picture that the player must read (SEE SAL, the witness line, the ledger's row) are counted as story.

| | Built | This voice | Change |
|---|---:|---:|---:|
| Story: speech, passages, closes, the intro | 1137 | 671 | -41% |
| The screen's own words: labels, headings, buttons, the record | 186 | 62 | -67% |
| Names: cases, leads, steps, enemies, cards, places | 337 | 317 | -6% |
| Card and relic text | 436 | 437 | 0 |
| Pencil notes, once a profile | 82 | 98 | +20% |
| **Words, each string once** | **2178** | **1585** | **-27%** |
| **Words as shown, repeats included** | **2770** | **1881** | **-32%** |
| Distinct strings | 307 | 243 | |
| Screens with no words at all | 0 | 15 | |
| First ten minutes (screens 1 to 39), each string once | 843 | 602 | -29% |
| First ten minutes, story only | 426 | 255 | -40% |

The story and the screen's own words, which are what the owner called added text, go from 1323 words to 733. The pencil notes grow by sixteen words because they are now sentences, and they show once a profile. What is left is mostly card text.

## What carries each fact the words no longer say

| Fact | Said in the built game by | Carried now by |
|---|---|---|
| Harrow, 1931 | the title, panel 1, the first case card | the title screen only |
| Hale's face on every wall | panel 1's line | panel 1's billboard; nobody needs his name before Act 2 |
| The smell of the Flats, lye on Ida's hands | the new-run quotation, the call | nothing; it was never needed |
| Ida cannot read | panel 2's narration | Ida: "I can't read, Mr. Sloane." |
| The paper is a carbon copy of a 1921 note | "her carbon from '21" | the picture of the paper in her handkerchief; the word "carbon" is never needed |
| The note gave Dot to the Ragman at nine | "It put Dot on the Ragman's account at nine." | Ida: "I owed the Ragman, and he took her for it when she was nine." |
| An X needs a witness, and Augie was the witness | panel 4's narration; Big Sal's close | panel 4's picture, the patrolman's hand signing "Witness: A. Sloane" large enough to read; Ida's "a policeman signed it for me"; Sal's ledger row and "Look who witnessed it"; the paper on the blotter, pointed at |
| Dot has run, and Ida wants her home | the call, every run | Ida under panel 3, once a profile: "Will you bring her home?" |
| Augie stood up to his captain | the call | nobody in Act 1; it is backstory the player does not need to play Act 1. The plan's clipping in Dot's bedroll can carry it as a picture. |
| Augie was a cop | "captain", implied | Strand's statement in the dark; Ida's "a policeman"; Tuesday's "They can tell a cop by his shoes, Sloane." |
| His name | the door plaque | Strand and Ida say "Mr. Sloane" before the first case; the door glass |
| Dot has no cousins | the case opening | the landlady: "Said they were her cousins." and later "Cousins!" |
| Dot meant to leave by train | the close | the close's picture (the schedule, one line underlined) and the landlady's "And what's that, a train schedule?" |
| Why Sorkin talks, and where the vault is | the close's narration, the vault's case card, the vault's first bubble | Sorkin, because Augie saved his back room; the boss case's name, The Ragman's Vault; the Ragman's "Reading my tickets, Mr. Sloane?" |
| Who Big Sal is, and that he keeps the Ragman's books | the passage, the lead card, the case card | the card in the door (SEE SAL), the picture of a loan shark's office, Sal's "You come to pay, or to borrow?", the step "The ledger", and his close |
| "Jungle" means the hobo camp | the lead card's "hobo jungle" | Tuesday: "at my fire, under the Viaduct... a cop in the jungle", then the lead's picture of the camp |
| Dot carried lockpicks | the close's narration | the close's picture (the tin open in the bedroll) |
| The maid's household | "the Ashworths' maid", "the Alderman's wine", "the Alderman's study" | one name: the Ashworths; Bridget says "Mr. Ashworth's study" |
| Stanley came home ashamed | the close's narration, the best-liked line of the built run | the close's picture (his hands deep in his own pockets on the trolley) and his one question to Augie |
| The chalk mark is a door with a man in it | the close's narration | the close's picture, the mark by matchlight |
| The Ragman is Fenn, and he died laughing | the boss's close | his portrait, dying and laughing; the name Fenn is not needed in Act 1 |
| Someone up the Hill wants the book | the Act 2 card, unattributed | the Ragman's own last words, where the build first had them |
| Where the office is (Cable Street) | the caption | nothing; a reader took the pickpockets' school, also on Cable Street, for Augie's building |

## Faults found on the way, outside this voice

- Telegraphed's rules text (above).
- Two leads to the wine cellar arrive in one run (days 2 and 5), so the maid is down the cellar for five days. Told once each, the calls stand alone, but the run still hears the hook twice.
- The walk home plays after Rest and Study, which happen in the office.
- The guided case is the wine cellar, so its button named a place the player had not seen.

## The three lines I am least sure of

Read aloud line by line, every line in `first-run.md` passes as speech. These three pass and may still fail a cold reader:

1. "I put my X on that paper, and a policeman signed it for me." (screen 8). The hook now rests on the player reading "A. Sloane" in the 1921 picture and joining it to the "Mr. Sloane" that Strand and Ida have just said. If the picture is not read, a run that skips Big Sal hears nothing in Act 1 that says Augie was the witness.
2. "Your Dot sold me a little black book for a ticket west. I sold it on to Dunne's people out at the Cut, and told them where she sleeps." (screen 113). It is how the Ragman would say it, but the act's payoff brings in a book nobody has seen and a name nobody has said. The built story put them there; this line only makes them speech.
3. "You won't tell my ma about the wallets, will you?" (screen 92). The voice turns the built run's best-liked line, a narrated silence on a trolley, into speech. The picture keeps his hands in his own pockets, but the question may be weaker than the silence it replaces.
