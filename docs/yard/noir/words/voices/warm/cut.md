# What the warm version cuts

Each fact is told once, where the player first needs it, by the person who would know it. The picture, a name or an icon carries everything else. Most of what goes is repetition: the old Act 1 told each lead three or four times (passage, lead card, case card, speech bubble) and put the same wall of labels on the office ten times. The opening is the one place that grows, because nobody could follow the premise as it was told.

## Totals, Act 1 (the owner's first run, `first-run.md` beside this file)

Counted with the census's word rule (`yard/tools/words/rows.ts`): `node tools/words/count.ts` and `node tools/words/tally.ts` from `yard/`, each given `../docs/yard/noir/words/first-run.md` and this folder's `first-run.md`. "Story" is narration and speech: `tally.ts`'s sentences less the game's own notices and pencil notes (110 words built, 112 warm). The census's own story total for Act 1 is the same 1156.

| | Built | Warm | Change |
|---|---:|---:|---:|
| Words, each string once | 2178 | 1714 | −21% |
| Words as shown, repeats included | 2770 | 2032 | −27% |
| Story words, each string once | 1156 | 752 | −35% |
| Sentence words as shown (story, notices, notes) | 1294 | 864 | −33% |
| Card and relic text, each string once (not this voice's) | 473 | 473 | 0 |
| Words before the first fight, first run | 196 | 160 | −18% |
| Words before the first fight, every later run | about 150 | 48 | −68% |
| Office screens: words as shown | 251 | 108 | −57% |
| Screens with no words at all | 0 | 14 | |

Where the story words are, each string once:

| | Built | Warm |
|---|---:|---:|
| New-run epigraph, frozen frame, black line | 40 | 0 |
| Intro panels | 45 | 96 |
| Case cards (call, openings) | 193 | 56 |
| Lead cards | 83 | 0 |
| Office passages and caption | 260 | 189 |
| Speech bubbles in fights | 90 | 75 |
| Closes, hand-offs and days off | 430 | 336 |
| Act 2's card | 15 | 0 |

The rules text on cards and relics, which BRIEF 5.4 governs, is about a quarter of what is left, and this voice leaves it alone.

## Each kind of screen

The kinds are the census's. "Gone" means the screen still shows but carries no text of that kind.

**Gone entirely**

- *Black line.* "Start with what I signed." was a riddle (he witnessed, he didn't sign). The black is now a fade.
- *The frozen first frame's bubble.* The landlady's line showed three times in case 1. The frozen room is enough of a hook on its own.
- *New-run notices:* the smell epigraph, the "NEW RUN" and "HYPERDRAFT YARD" headers, and "A death starts the whole run again." Dying is something the player learns from the loss screen (AGAIN, FROM THE TOP), right when it matters.
- *Lead-card lines.* Each one repeated the passage of the day before. A lead card is now its picture, title, days and pay.
- *Case-card headings* ("DAY 2 · THE FLATS") and *second titles* ("Smoke Over Tar Street", "Down in the Wine Cellar").
- *Case openings* on seven of the ten cases, where they retold the passage or the title (Sorkin, the Fire Bell, the Jungle, the Peacoat, the School, the water tower, the vault).
- *Office caption* ("Cable Street. Ida's carbon on the blotter, my name on it."). The paper on the blotter is in the picture, and hovering over it reads "Ida's paper. I read her all of it but my name."
- *Channel lead-ins* ("The telephone. A voice that gave no name:", "Through the window, from Tar Street:", "Tuesday's chalk on my door frame, and a road kid:"). The picture beside each page already shows the ringing telephone, the window, the door or the chalk.
- *Hand-off lead-ins* ("She had one more thing, for free.", "One of Sal's boys had something to sell."). The sentence that hands on the lead says who told him.
- *Run-bar words in a fight* ("ACT 1", "HARD"). Hard is a small mark beside the hearts, and the act is shown on the office wall.
- *Office labels after the first visit.* Each plaque shows on the profile's first office visit and on hover after that. "GO OUT" is gone (the door still leads out), "ON ACCOUNT" is gone from the office, and "CLOSED" becomes a small closed sign on the cot and the lamp.
- *The walk home's "OFFICE".* The office's sign on the map is a picture.
- *Reward headings* ("Big Sal's take", "The School on Cable Street: the take"). The receipt shows the case's own picture.
- *"LOOKING"* on Study becomes its mark, and its tooltip says nothing is spent until the first upgrade.
- *The act card's quoted line* for Act 2. An act card shows the act's number and name.
- *Street jobs' passages.* A job from the street (the bakery truck on day 9) is a pin, and its one line is on its lead card, so it is read only by a player who opens it.

**One sentence, or two short ones**

- *The act call.* Ida's one line on the first case card, every run: "They say you're honest, Mr. Sloane. Bring my Dot home."
- *Office passages:* one per lead that comes to Augie. A call, a visit or a note tells the news once, and gives each new name what it is.
- *Kept case openings* (three): Dot's room, where the cousins are the case, and Big Sal and Mrs. Daly, where the line is a joke worth its seconds.
- *Speech bubbles:* only lines a person says to Augie that nobody else on screen has said. The readers passed all ten that are kept (Tuesday's first is the fix a reader gave), and five of them are lines the readers named as good.
- *Day-off lines:* the cot and the coffee, one sentence each.
- *Pencil notes* (once a profile): one plain instruction each, rewritten so a player new to the game can act on it ("Fill this step with the symbols on your cards.", "Put a card here to use its symbols instead of playing it.").
- *The recording notice:* "We record each run anonymously to balance the game. You can turn this off in Settings." Shown on a profile's first new run only.

**More, and why**

- *Intro panels* (four, about two sentences each, 96 words in place of 45). This is the premise: who Augie is, what Ida brought him, what the paper did to Dot, and whose name is on it. The cold readers could not decode the old 45 words ("It put Dot on the Ragman's account at nine"). These play once a profile, and each panel waits for a press.
- *Case closes* (two or three sentences): what the case found, and usually one person being themselves. The close is the payoff, and it is the only text the readers said they kept reading. Four closes hand part of their load to a picture beside the words: the underlined timetable, Dot's tin and unused ticket, Ida's page in Sal's ledger, and the chalk door.

**Unchanged**

Card names and text, relic names and text, enemy names (two renamed so they say who they are: "the Ragman's man", "one of the Ragman's men"), map names (shown on the first visit, then on hover), intent names, screen-reader labels, tooltips, settings, the wiki and the log. Six step names that read as speech or as captions become things to do: "Ask who sent them", "Go through his tickets", "Find who buys the silver", "Win the camp over", "Find out who paid him" and "Read the mark by matchlight". One case is renamed: "Sorkin's Vault" becomes "The Ragman's Vault", because the vault is his. One button is renamed: "THE WINE CELLAR, GUIDED" becomes "LEARN TO PLAY".

## Where each fact went

| Fact | Was in the words | Now carried by |
|---|---|---|
| Harrow, 1931, hard times | epigraph, panel 1, case heading | the title screen, and panel 1's picture of men in boxcars |
| Who the player is | only the door plaque, "A. SLOANE" | panel 1 ("I'm Augie Sloane"), the door glass, and Ida's "Mr. Sloane" |
| He used to be a policeman | "your captain" (implied) | panel 4 ("a policeman ... That was me"), the blue sleeve in panel 4's picture, Tuesday's "smell the precinct on you" |
| Hale | panel 1's words | the billboard in panel 1's picture; he is not named in Act 1, where nothing turns on him |
| The paper is a carbon copy | "carbon", four times | the picture: the lilac copy in Ida's handkerchief, on the blotter, in panel 2 |
| Ida can't read | panel 2 | panel 2, said once |
| The paper gave Dot to the Ragman at nine; she ran | "on the Ragman's account at nine. She ran." | panel 3, in plain words |
| Augie witnessed it, and didn't tell Ida | "Start with what I signed", panel 4, the call, the office caption | panel 4 once; the ledger page's picture at Big Sal's close; the blotter's tooltip |
| Dot has no cousins | freeze, case opening, fight bubble | the case card: "two men calling themselves Dot's cousins" |
| Dot meant to leave by train | close | the timetable in the close's picture; the unused ticket at the Jungle |
| A lead's news | passage, lead card, case card, bubble | the passage, once; the notebook keeps it |
| Which day it is | case-card heading, calendar | the calendar and the map's day strip |
| How to leave the office | "The map is the way out." plus THE MAP and GO OUT | the plaque THE MAP on the first visit |
| Why a day off is closed | the word CLOSED twice, and a note | a closed sign, its tooltip, and one note |
| "Jungle" means a hobo camp | used before it was explained | "an old hobo", "the camp under the Viaduct", then the case title |
| Lottie matters to the story | nothing said | "Dot's friend Lottie Brandt" |
| Dot's lockpicks and ticket west | close | the close's picture |
| The mark is a door with a man in it | close | the close's picture |
| Fenn is the Ragman | "Fenn", never introduced | "the Ragman" only |
| The "Dunne people" | never introduced | "a man named Dunne out at the dig in the Cut" |
| Sorkin's twenty-eight years, since 1903 | lead, passage, step, close | the case title "Sorkin Writes Everything Down" |
| The butler burns the letter tonight | close | the follow-up lead's days on its card |
| The bakery truck | passage | its lead card, if opened |
| Whose loot a reward is | "X's take" | the receipt's picture |

## What else this needs, outside the words

- **Pictures:** a card in the door reading «SEE SAL»; the train timetable, the tin and the ticket marked «WEST», Ida's ledger page («1921», «A. Sloane»), and the chalk door, each set beside its close; smoke in the office window on day 3; Mrs. Kowalczyk on the door glass; panel 4's sleeve reading as a policeman's. These seven painted words are not in `count.ts`'s totals above; `tally.ts` counts them, and puts the warm run at 1742 words each string once.
- **The client:** plaques and district names on the first visit, then on hover; a mark for Hard; a closed sign in place of CLOSED; panels that wait for a press; street jobs as pins with no passage; the recording notice once a profile.
- **Left for others, found on the way:** the story bible's hook check asks for the word "carbon" on every run's call. Rule 2 of WORDS.md overrules it, and the picture carries the carbon. Room 9's refrain, "Again, from what you signed.", echoed the black line, which is now silent. Two card texts read as repeats to both readers (Telegraphed's and Rotgut's second "twice" and "gain 2 energy" want "again"), and about ten keywords are used before any tooltip has shown them. Those are rules text, so they are not changed here. And a case card that now holds only a title is close to WORDS.md rule 8, a screen with nothing to choose: it could fold into the fight's first frame.
