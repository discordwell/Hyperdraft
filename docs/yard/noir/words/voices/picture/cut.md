# What each screen says in the picture voice, and what carries the rest

The owner reads by eye. In BRIEF 5.4 he asked for symbols, numbers and pictures, with text as the last resort, and on 2026-12-09 he said there was a lot of added text. This version cuts the first act's story words by two thirds. Each fact that leaves the words is carried by something named below: a picture, a name, an icon, a number, or one later line. Nothing that happens changes. The cases, people, fights, rewards and order of screens are the same as `../../first-run.md`. The words a player reads change, and so does where a few facts are drawn.

## The first act's words, before and after

"Before" is the census (`../../census.md`, the owner's run r-a7cea61f through Act 1). "After" is `first-run.md` beside this file, counted the same way: each distinct string once, sorted into the census's classes, then every showing. Words painted into a picture (a sign, the witness line on a paper, the door's glass) are words a player reads, so they get a row of their own rather than being hidden in "picture".

| Act 1 | Before | After |
|---|---:|---:|
| story (narration and speech) | 1156 | 376 |
| the screen's own words (buttons, headings, labels, notices) | 161 | 47 |
| names (cases, leads, steps, enemies, cards, relics, speakers) | 343 | 330 |
| card and relic text | 436 | 436 |
| pencil notes (once a profile) | 82 | 0 |
| words painted into pictures | 0 | 37 |
| **Words, each string once** | **2178** | **1226** |
| Words as shown, repeats included | 2770 | 1487 |
| Screens | 114 | 114 |
| Screens with no words at all | 0 | 40 |
| Screens with no sentence | 49 | 81 |

The story keeps 376 of its 1156 words, about a third. Leaving out card text, which is the rules and stays exact, the act goes from 1742 words to 790. Repeats are where most of the old text was, and most of the cut comes from them. Each lead used to be told three or four times: in an office passage, on its card, in a case opening and in a fight bubble. The office showed eleven plaques on each of its ten visits. Now each lead is told once.

`yard/tools/words/tally.ts` repeats the count on any first run written in this format, so the four voices can be compared on one table. It sorts strings by their shape (sentences, labels, rules text, painted), with no list of kinds. Run from `yard/` with both files as arguments, it gives 2199 words before and 1247 after, each string once, and 2770 before and 1487 after as shown. The two methods differ by about 20 words because of where a few strings fall.

## Screen by screen kind

| Kind of screen | Before: words (as shown) | After | What it shows now, and why |
|---|---:|---:|---|
| Title | 15 | 14 | The name, *Harrow, 1931* and the buttons. THE WINE CELLAR, GUIDED becomes HOW TO PLAY, because it named a cellar no player had seen yet. |
| New run | 58 | 21 | Two difficulty buttons and BACK. The heading, the epigraph and "A death starts the whole run again." go: the epigraph's smell of paper on a difficulty screen meant nothing to any reader, and a roguelike's first death teaches the rest. **One sentence stays**: the recording note, shown once a profile, because consent is the one thing a picture cannot say. |
| Frozen first frame | 12 | 0 | The fight's first frame, grey and still. The landlady's line waits for the fight, where it is said once rather than three times. |
| Black | 5 | 0 | A breath of black. "Start with what I signed." goes: every reader stumbled on it (he witnessed, he didn't sign), and the stove panel shows the act it confesses. |
| Intro panels | 45 | 44 + 4 names + 11 painted | **These keep the most words, because they carry the premise and nothing else can.** Panel 1, the city, has no line: the title has just said where and when. Panels 2 and 3 are Ida speaking under her name, in her own words. Panel 4 is Augie's one line over the 1921 stove, whose paper is painted large: the date, the X, *IDA PRUITT, HER MARK*, and the patrolman's pen finishing *WITNESS: A. SLOANE, 4TH PRECINCT*. |
| Act card | 23 | 8 | The act's number and name. Act 2's quoted line goes, because the Ragman's dying words just said where the book went. |
| Act call | 24 | 0 | Goes. The panels have just told what Ida asks, in words she would use. On a profile that has seen the panels, the paper on the office blotter stands for her. |
| Case card | 261 | 7 | **No longer a screen.** FOLLOW goes straight to the fight, since a screen with nothing to choose is removed (WORDS rule 8). The cold open and the boss have no lead card, so their names lie over the fight's first frame for a moment. A followed lead's case shows no name, because its card just named it. The day and district heading goes (the calendar keeps the day). The second case names go (*Smoke Over Tar Street*, *Down in the Wine Cellar*): one case, one name. The openings go, because each one told the lead a second time. |
| Fight | 502 | 421 | Everything a hand needs stays: card names and text, enemy names, step names and END TURN. **People's lines stay**, one bubble as a fight opens and one as a beat turns, because they are people talking in the room. Tuesday's two are rewritten into sentences someone would say. Augie's two remarks to himself go ("Bantamweight, glass jaw...", "Sorkin's tickets said under the loft..."): the name over the doorkeeper and the vault door in the picture say them. ACT 1 and HARD leave the top of every fight. Four step names are renamed so they say what Augie does: *Sorkin's tickets*, *The runner warns the Ragman*, *Not a cop anymore*, *The chalk mark*. The five fight notes become a moving demonstration on a profile's first fight (see below). |
| Reward | 576 | 563 | Unchanged except the elites' headings ("Big Sal's take"), which become the elite's portrait at the head of the receipt. Card and relic text is the reward and stays exact. |
| Close | 430 | 136 + 7 pin names + 10 painted | **One line a case**: what someone in the picture said, or one sentence of what Augie did. It is chosen for what the picture cannot show, and the picture is changed to show the rest (the timetable, the bedroll, the chalk mark, Sal's page). The hand-on sentence ("She had one more thing, for free.") becomes a pin with the next lead's picture and name. The two day-off closes have no words: a desk at 2 a.m. and a man asleep on a cot with his shoes on are pictures. |
| Walk home | 11 | 0 | The dotted line on the map ends at the shoe repair's iron boot sign, not at the word OFFICE. After a day off in the office there is no walk at all, since he never left. |
| Office passage | 265 | 2 painted | **No words.** The way a lead arrived is a thing in the office: the telephone rings, a calling card is stuck in the door (*SEE SAL*), smoke shows through the window, a shape is behind the frosted glass, chalk is on the frame, the evening paper lands on the floor. A new pin then appears on the wall map, and the lead's card tells it once. The lead-ins ("The telephone. A voice that gave no name:") are what the props show, so they go. |
| Office | 251 | 40 painted | **No plaques.** Each thing shows its name only under the pointer. The door's glass is painted *A. SLOANE · INQUIRIES*, which is how the player learns his name and trade. The calendar's page shows the day. Whether a day off can be taken shows as a lit cot and lamp, or a dark cot and lamp with a small padlock. The blotter caption goes because the paper lies on the blotter. |
| Map | 125 | 0 | **No names at rest.** A district's name shows under the pointer. Sorkin's shop is his three brass balls, and the way back is the boot sign. The four map notes become drawn states (below). |
| Lead card | 127 | 161, 6 of them speakers' names | **The one place a lead is told**, so it keeps a line. Each line is in the voice of whoever brought the lead, with their name when they will matter again (*Old Tuesday*, *Mrs. Kowalczyk*, *The landlady*), or one sentence of Augie's when nobody did. The lines are a few words longer than the old 12-word hooks, because they replace the office passage, the case opening and the case card, which used to tell the same lead three more times. |
| Study and Rest | 40 | 38 | The buttons and the cards. Study's heading and LOOKING go: the lamp's pool of light shows where he is. |

## What the board shows in place of the notes

The pencil notes (82 words once a profile) and the fight's teaching lines all go. Each becomes something drawn. Fights are read by eye (BRIEF 5.4), and the guided fight, now HOW TO PLAY, teaches by playing.

| The note | What shows it instead |
|---|---|
| "Fill the lit step with these symbols." / "Spend a card for its symbols instead." | On a profile's first fight a pale copy of a card rises from the hand and slides onto the lit step. Its symbols light the step's matching ones, and the card is spent. A second pale card goes to the enemy, and his number drops. Both ways to use a card are shown once, side by side. |
| "More are coming. Here, next turn." | A dark figure waits in the window glass with the number of turns until he comes in. |
| "If this fills first, it costs you." | The rival step is drawn in red, with the runner's face on a track that fills toward the Ragman's mark and the cost drawn at its end. |
| "Optional. Fill it for a bonus." | The optional step's frame is dotted, and what it pays (a card, a heal) is drawn on it. |
| "The map is the way out." | The wall map glows once. |
| "Closed today. Point at it for why." / "A day off: rest, study or shop." | The cot and the lamp are lit, each with its symbol, and Sorkin's sign glows. On a day with no day off, they are dark with a padlock. The reason stays in the tooltip. |
| "Each pin is a lead. One a day." | The first time, each pin lifts and the day strip's next square glows. |
| "Red pencil: a hard case. Pays a relic." | The red-pencilled pin shows a relic among its pay symbols. |
| "Last day. Tomorrow it goes cold." | The pin's last dot is red, and its paper curls. |
| "One case, two ways in. Follow one." | The red string between the two pins. |

## Where each fact went

Each fact the old words carried, and what carries it now.

| Fact | Carried by |
|---|---|
| Harrow, 1931, a poor city in the Depression | The title's second line; panel 1's city with men on the boxcars |
| Ida cannot read, and made an X | Her X on the paper (panel 2); "I made my mark on this"; Augie's "She can't read" |
| The paper is from 1921 and put Dot, nine, on account to the Ragman | Ida: "I owed the Ragman... he took my Dot." and "She was nine."; *OCT. 1921* on the paper; the act's name; *ONE GIRL, ON ACCOUNT, 1921* on Sal's page |
| Augie signed it as witness, and hides it from Ida | The patrolman's pen finishing *WITNESS: A. SLOANE* (panel 4) under "all but the last line"; *WITNESS: A. SLOANE* again on Sal's page as he tears it out |
| He is Augie Sloane, an ex-cop, now a private detective | Ida's "Mr. Sloane"; the door's glass; the 1921 patrolman's cuff; Tuesday's "They can smell a cop on you"; the step *Not a cop anymore*. The first name *Augie* is never said in Act 1, here or in the build. |
| Dot is Ida's daughter, nineteen now, and ran from the Ragman | "my Dot", "She was nine", "She's run from him now, and I want her home", over the photograph of a grown young woman |
| The "cousins" were the Ragman's men | The enemies' names: *Ragpicker*, *the Ragman's yard man* |
| Dot meant to leave town | The timetable under the floorboard with a westbound train underlined (close 1); the unpunched ticket in her bedroll (the jungle) |
| Sorkin's tickets lead to the Ragman's vault | The close: "One of Sorkin's tickets said the Ragman kept a vault under his loft." The boss is then *Sorkin's Vault*, and its opening and Augie's bubble are not needed. |
| Dot feared a gentleman, not the Ragman | Lottie's close |
| Dot drew a mark nobody taught her, and the same mark is on the water tower | Tuesday's close, and the same chalk door drawn on his pillar and on the tower's leg |
| Ida's page in Sal's ledger, with Augie as witness | The painted page and the tearing hand. Sal's line says the debt outlives the paper. |
| The maid owes Haller, who wants a letter from the Ashworths' study | Bridget's close. *Mr. Ashworth* is her employer's name, said by her maid's mouth, and *the Alderman* goes. |
| A gentleman in a gray hat paid for notes on men going missing, and chalked the tower from a city Packard | The Peacoat's and the brakeman's closes. The gray homburg is painted wherever he is. |
| Stanley is Mrs. Kowalczyk's son | Her name over her line and *Stanley Kowalczyk* over the doorkeeper. The surname makes the link, and Augie's bubble goes. |
| The Ragman sold the book Dot traded, and told the buyers where she sleeps | The Ragman's dying line. *Fenn*, *the Dunne people* and *the Cut* are left for Act 2 to show. |
| Facts kept for later acts: Hale; the silver buyer's soup-kitchen charity; the night clerk's *Ledger*; the butler burning the letter tonight; the Packard sleeping on Pier Nine | Cut from Act 1's words. Hale is on the billboard, the silver buyer is a step's name, and a follow-up's urgency is its pin's single day. Each later act teaches its own. |

## New pictures and changes

Fourteen pictures change or are added: the 1921 panel's paper set large; the timetable under the floorboard; Sorkin's ticket in Augie's hand; Lottie at the sill; Dot's opened bedroll and the chalk door on the pillar; Sal's page being torn out; Bridget on the stairs; the Peacoat on the steps; Stanley on the trolley; the chalk door by matchlight; the Ragman dying; the desk at 2 a.m.; Augie asleep on the cot; Mrs. Kowalczyk behind the frosted glass. The UI needs the office props listed above, the first-fight demonstration, the drawn states for the map and steps, and the boot and brass-ball signs. No rule, number, case, fight or reward changes.

## What this voice keeps

- **Card and relic text, word for word.** It is the reward. The untaught keywords (*window*, *Paired*, *Both*, *Grit*, *Drunk*, *spend limit*, *Hunch*, *wild*) are a separate job: each would get its icon in the text and its meaning on a press, the way statuses already sit under the fighters (BRIEF 5.4). *Telegraphed* says "deal 5 damage twice" twice, which looks like a card-text fault for whoever owns the cards.
- **Every name.** Names are cheap, and in this voice they do the teaching: a name over a face is how a player learns who someone is without a sentence.
- **The fight's speech bubbles.** The cold readers' favourite lines were these, people talking in the room: Sal, the Peacoat, the Professor, the brakeman.

## The risk

The hook now depends on one painting. If panel 4's witness line is too small or too stylised to read, the player loses "his name is on it" until Sal's page on day 6. A player who skips the intro never sees it. Both pictures must be readable on a laptop at a glance. The wordless first fight is the other risk: if the demonstration doesn't teach spending a card for its symbols, one short note ("Drag a card here to spend its symbols.") is the fallback, and it is the only one this voice would allow back.

## The three lines I am least sure of

1. **"She can't read, so I read it to her, all but the last line."** (panel 4). The whole hook rests on it, and it only works if the 1921 picture under it is read: the last line is the patrolman's *WITNESS: A. SLOANE*, and Ida called the man at the desk Mr. Sloane. It is 1931 narration over a 1921 picture. A reader who misses the painted name hears a man skipping a line and doesn't know why.
2. **"Tear it out if you like, Sloane. It's still owed."** (Big Sal's close). The line is new for Sal. The painted page carries "and the witness was me", so if the page isn't legible the second sight of Augie's name is lost. The line could also be read as Sal talking about Augie's own debt.
3. **"The Pruitt girl traded me a little black book for a ticket west. I sold it, and I told the buyers where she sleeps."** (the Ragman's close). It is the act's longest line and does the most work. The black book has not been seen anywhere on this route, "the buyers" stays vague until Act 2, and the Ragman now says, while dying, what Augie used to narrate.
