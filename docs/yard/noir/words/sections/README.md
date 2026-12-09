# Her Mark's words, in five sections

Five writers rewrite the rest of Her Mark's words under `../VOICE.md`, side by side. This page says who holds which rows of the census (`../census.json`) and the order a player meets them. It is made by the census tool: run `node tools/words/census.ts sections` from `yard/` (with `--check` it writes nothing and fails when these files are out of date); do not edit it by hand. The census files must be current first.

Each `<section>.keys.json` beside this page lists that section's rows in the order of a read-through: its census key, kind, act, status, words, the stretch of the run it stands in, the walk's screen that first shows it (`met`), the screen of `../first-run.new.md` that already decides it (`firstRunNew`; those lines stand as written unless a reader finds a fault), why chrome holds a name (`breaks`), and its text.

Every row of the census is in exactly one section, except the rules and glossary text (the exact text on cards, relics, statuses and intents), which is in none and is not rewritten for voice. Each section is a test of a row, written the way its brief reads; the command puts every row to all five and fails when a row is in no section or in two.

## The sections

Rows and words, built and planned. "Met on the walk" counts the rows the census's walk shows; "decided" counts those its first 115 screens show, which `first-run.new.md` rewrote screen by screen.

| Section | Built: rows / words | Planned: rows / words | All: rows / words | Met on the walk | Decided by first-run.new.md |
|---|---:|---:|---:|---:|---:|
| [act1](act1.keys.json) | 527 / 5399 | 12 / 205 | 539 / 5604 | 118 | 118 |
| [act2](act2.keys.json) | 359 / 3532 | 34 / 395 | 393 / 3927 | 107 | 0 |
| [act3](act3.keys.json) | 359 / 3246 | 44 / 450 | 403 / 3696 | 112 | 0 |
| [seams](seams.keys.json) | 140 / 1712 | 7 / 115 | 147 / 1827 | 59 | 14 |
| [chrome](chrome.keys.json) | 1247 / 5701 | 0 / 0 | 1247 / 5701 | 157 | 108 |
| **All five** | **2632 / 19590** | **97 / 1165** | **2729 / 20755** | **553** | **240** |
| Rules and glossary, in none | | | 732 / 10662 | | |

## How a row is placed

By its kind, then its act, then its key:

| Kind | Section |
|---|---|
| lead card, case card, case opening, freeze line, case line, step name, room name, case close | its act's |
| enemy name, intent name, person name, tooltip, label, log line | its act's when it has one act; chrome when it belongs to several or to none (a client string, an enemy kind or a person in two acts, a flag set in two acts) |
| act call | Act 1's: seams (it is the run's opening, and first-run.new.md moved it into the intro panels); Acts 2 and 3's: the act's |
| office passage, channel passage, day off | Act 1's: act1; Acts 2 and 3's: seams |
| title screen, new-run screen, black line, intro panel, act card, seam panel, office caption, walk line, won screen, loss screen | seams, in every act |
| ending, room 9 | act3 |
| page, notice, button, heading, screen reader, settings, map, card name, relic name, wiki | chrome |
| rules, glossary | none |

Choices the briefs left open, made here:

- **The office.** Act 1's brief holds its days off and passages, so act1 has every Act 1 passage, arrival and day off; the seams' brief holds the office, so the seams have those of Acts 2 and 3, and every act's caption and walk line. Under `VOICE.md` a lead arriving is a picture in the office and its words are on its lead card, so for Acts 2 and 3 the seams writer pictures the arrival and the act's writer writes the card: one lead, told once.
- **The calls.** Act 2's brief names its call; Act 3's is held the same way. Act 1's is the seams', with the black beat and the intro.
- **After the last boss.** The ending of a won run (with the Ledger's front page set on its panel) and Room 9 are act3's; the summary screen after a won or lost run is the seams'.
- **The census's acts.** A person belongs to the one act whose cases they stand or speak in, a flag to the one act whose content sets it, and a plan line in the case tables to its case's act. Names, people and flags of several acts are chrome's, so one writer keeps each name the same everywhere.
- **Names one writer settles for the whole game** go to chrome wherever they stand, matched by text: a name that breaks the standard, and a name that keeps its period word (`../VOICE.md` rule 4):

- "Not a bull" (step name, Act 1): a period word, kept (a bull is a railroad policeman); one word with the Yard Bull's plate in the same fight.
- "Out past the bulls" (step name, Act 1): a period word, kept; one word with the Yard Bull's plate.
- "Spot the dips" (step name, Act 1): a period word, kept (a dip is a pickpocket); the Pickpocket plates beside it say what one is.
- "Off his bindle" (step name, Act 1, Act 3): a period word, kept (a hobo's bedroll), the same step in Acts 1 and 3.
- "Shore the set" (step name, Act 2): a miner's words a newcomer cannot read.
- "Spot the slips" (step name, Act 2): a newcomer cannot tell the numbers game's slips.
- "Read the working backwards" (step name, Act 3): "the working" is the ritual's word, never shown.
- "the dry squad dick" (enemy name, Act 2): period words, kept (a Prohibition detective); one plate in both its cases.
- "the harbor dick" (enemy name, Act 2): a period word, kept (a dick is a detective).
- "Precinct Dick" (enemy name, Act 2): a period word, kept.
- "Flatfoot on the Take" (enemy name, Act 2): a period word, kept (a flatfoot is a patrolman).
- "Torpedo" (enemy name, Act 2): a period word, kept (a hired gunman); his gun and armband say what he is.
- "the stoolie" (enemy name, Act 1): a period word, kept (an informer).
- "Mack" (enemy name, Act 1): a period word, kept (a pimp); his razor says what he does.
- "Nightbird" (enemy name, Act 1): a period word, kept (a woman of the night streets); her moves say what she does.
- "Jungle Buzzard" (enemy name, Act 1): a period word, kept (a hobo who preys on the camps).
- "Yard Bull" (enemy name, Act 1): a period word, kept (a railroad policeman); his badge and lantern say what he is.
- "the yard bull" (enemy name, Act 1): a period word, kept; one name with Yard Bull.
- "the gate bull" (enemy name, Act 1): a period word, kept; one name with Yard Bull.
- "Sandhog" (enemy name, Act 2): a tunnel digger's word, wrong in the plan's coal pit; the plan makes him a Miner.
- "The old sandhog" (person name, Act 2): the same word.
- "The trapped sandhog" (person name, Act 2): the same word.
- "the walking delegate" (enemy name, Act 2): a period word, kept (a union's paid organizer).
- "the dry agent" (enemy name, Act 2): a period word, kept (a federal liquor agent).
- "The envelope's sergeant" (person name, Act 2): two names for one man: his plate in the fight says Benny Lusk.
- "Hod" (intent name, Act 2): a bricklayer's word a newcomer cannot read.
- "Sinker" (intent name, Act 2): a newcomer cannot tell what the move is.

Card and relic names are all chrome's, since no act holds them; their text is rules text and in no section.

## The order met

The walk is the census's own (`route.ts`): the owner's run r-a7cea61f on Hard, so its screens 1 to 115 are `first-run.new.md`'s screens 1 to 115, then Acts 2 and 3 as built, by one fixed rule for the days. No fight is played. A row the walk shows stands where it is first shown. A row it does not show stands at the end of its stretch of the run, in the census's order (the order the game's tables give a run): another cold open on day 1, an act's other cases, outcomes and flags at the end of that act, a cutscene between its acts, the plan's lines where the plan puts them, the names and the client's other strings at the end. Acts 2 and 3 are walked as built; the plan moves some cases (Section Four to day 1, Union Hall to day 11, a new midpoint), so their writers lay those out by `STORY.md` section 5.

### act1

Act 1: every case in its pool on every outcome and flag (lead cards, openings, lines, closes, step and room names), its people, its boss, its days off and its office passages.

| Stretch | Walk screens | What the walk shows there | Rows met there | Rows placed there, not met | Words |
|---|---|---|---:|---:|---:|
| The run's opening | 3–9 | the frozen first frame, black, the intro panels, the act card | 1 | 0 | 12 |
| Act 1, day 1 | 10–15 | Somebody's Been in Her Room | 10 | 2 | 145 |
| Act 1, day 2 | 16–26 | a passage; Sorkin Writes Everything Down | 14 | 0 | 145 |
| Act 1, day 3 | 27–36 | a passage; The Fire Bell | 10 | 0 | 93 |
| Act 1, day 4 | 37–41 | a passage; Study | 2 | 0 | 41 |
| Act 1, day 5 | 42–51 | a passage; The Jungle Under the Viaduct | 10 | 0 | 114 |
| Act 1, day 6 | 52–62 | a passage; Big Sal's Back Office | 13 | 0 | 137 |
| Act 1, day 7 | 63–71 | The Cook Won't Go Down | 10 | 0 | 89 |
| Act 1, day 8 | 72–82 | a passage; Twelve Dollars and a Watch | 10 | 0 | 122 |
| Act 1, day 9 | 83–94 | a passage; The School on Cable Street | 13 | 0 | 133 |
| Act 1, day 10 | 95–99 | a passage; Rest | 3 | 0 | 46 |
| Act 1, day 11 | 100–108 | Chalk on the Water Tower | 9 | 0 | 99 |
| Act 1, day 12 | 109–114 | Sorkin's Vault | 13 | 0 | 96 |
| Act 1, not on the walk |  | not on the walk | 0 | 419 | 4332 |

Not met on the walk, by what each row is part of (421 rows):

| Part | Stretch | Rows | Words |
|---|---|---:|---:|
| Case: Somebody's Been in Her Room | Act 1, day 1 | 2 | 32 |
| Case: Night Court | Act 1, not on the walk | 10 | 108 |
| Case: Fulton Street at Dawn | Act 1, not on the walk | 10 | 120 |
| Lead: Down in the Wine Cellar | Act 1, not on the walk | 3 | 52 |
| Case: Down in the Wine Cellar | Act 1, not on the walk | 5 | 59 |
| Lead: Her Employer's Letter | Act 1, not on the walk | 6 | 88 |
| Case: Closing Time at the Anchor | Act 1, not on the walk | 10 | 103 |
| Case: The Ashworth Study | Act 1, not on the walk | 15 | 166 |
| Lead: The Cook Won't Go Down | Act 1, not on the walk | 1 | 45 |
| Lead: Chalk on the Water Tower | Act 1, not on the walk | 1 | 63 |
| Case: Chalk on the Water Tower | Act 1, not on the walk | 5 | 68 |
| Lead: The Gray Homburg | Act 1, not on the walk | 3 | 66 |
| Case: The Gray Homburg | Act 1, not on the walk | 10 | 107 |
| Lead: A Clean Pair of Hands | Act 1, not on the walk | 3 | 78 |
| Case: A Clean Pair of Hands | Act 1, not on the walk | 9 | 120 |
| Lead: The Brakeman's Tab | Act 1, not on the walk | 4 | 98 |
| Lead: Ninth Street Shakedown | Act 1, not on the walk | 3 | 42 |
| Case: Ninth Street Shakedown | Act 1, not on the walk | 10 | 106 |
| Lead: The Cigar Box | Act 1, not on the walk | 4 | 87 |
| Lead: Smoke Over Tar Street | Act 1, not on the walk | 5 | 81 |
| Case: Smoke Over Tar Street | Act 1, not on the walk | 5 | 31 |
| Lead: The Fire Bell | Act 1, not on the walk | 1 | 56 |
| Lead: Sorkin Writes Everything Down | Act 1, not on the walk | 1 | 51 |
| Case: Sorkin Writes Everything Down | Act 1, not on the walk | 8 | 140 |
| Lead: A Wedding Band | Act 1, not on the walk | 4 | 98 |
| Lead: The Jungle Under the Viaduct | Act 1, not on the walk | 1 | 40 |
| Case: The Jungle Under the Viaduct | Act 1, not on the walk | 5 | 55 |
| Lead: Big Sal's Back Office | Act 1, not on the walk | 3 | 57 |
| Case: Big Sal's Back Office | Act 1, not on the walk | 2 | 7 |
| Lead: Twelve Dollars and a Watch | Act 1, not on the walk | 3 | 89 |
| Case: Twelve Dollars and a Watch | Act 1, not on the walk | 3 | 17 |
| Lead: The School on Cable Street | Act 1, not on the walk | 2 | 63 |
| Case: The School on Cable Street | Act 1, not on the walk | 3 | 15 |
| Lead: The Shell Game | Act 1, not on the walk | 4 | 84 |
| Case: The Shell Game | Act 1, not on the walk | 11 | 71 |
| Lead: Rats in the Coal Cellar | Act 1, not on the walk | 4 | 80 |
| Case: Rats in the Coal Cellar | Act 1, not on the walk | 10 | 68 |
| Lead: A Truck Off Pier Nine | Act 1, not on the walk | 3 | 60 |
| Case: A Truck Off Pier Nine | Act 1, not on the walk | 11 | 64 |
| Lead: Two Drunks Swinging | Act 1, not on the walk | 4 | 78 |
| Case: Two Drunks Swinging | Act 1, not on the walk | 13 | 67 |
| Lead: The Paddy Wagon | Act 1, not on the walk | 4 | 83 |
| Case: The Paddy Wagon | Act 1, not on the walk | 10 | 74 |
| Lead: The Ragman's Cart | Act 1, not on the walk | 4 | 83 |
| Case: The Ragman's Cart | Act 1, not on the walk | 13 | 69 |
| Lead: Coffee in the Jungle | Act 1, not on the walk | 4 | 83 |
| Case: Coffee in the Jungle | Act 1, not on the walk | 11 | 80 |
| Lead: Dips on the Trolley | Act 1, not on the walk | 4 | 84 |
| Case: Dips on the Trolley | Act 1, not on the walk | 10 | 70 |
| Act 1's channels, the first line of a passage | Act 1, not on the walk | 5 | 40 |
| Act 1's days off | Act 1, not on the walk | 3 | 28 |
| Case: The Roofs | Act 1, not on the walk | 25 | 89 |
| Case: Sorkin's Vault | Act 1, not on the walk | 21 | 93 |
| Case: The Ledger Cage | Act 1, not on the walk | 21 | 118 |
| STORY.md §5.1, planned | Act 1, not on the walk | 8 | 160 |
| STORY.md §6.1, planned | Act 1, not on the walk | 3 | 35 |
| STORY.md §6.5, planned | Act 1, not on the walk | 1 | 10 |
| Enemy kinds and their intents | Act 1, not on the walk | 35 | 68 |
| People's names | Act 1, not on the walk | 9 | 18 |
| Flags, as the Casebook says them | Act 1, not on the walk | 10 | 99 |

### act2

Act 2 as the plan rebuilds it, built rows and planned: its call, its cases, its people, the water, its boss.

| Stretch | Walk screens | What the walk shows there | Rows met there | Rows placed there, not met | Words |
|---|---|---|---:|---:|---:|
| Between Acts 1 and 2 | 115 | the act card | 0 | 1 | 20 |
| Act 2, day 1 | 116–121 | Last Call at the Gilded Bell | 11 | 0 | 113 |
| Act 2, day 2 | 122–132 | a passage; Section Four | 7 | 0 | 79 |
| Act 2, day 4 | 138–147 | a passage; The Hill Account | 11 | 0 | 100 |
| Act 2, day 5 | 148–158 | a passage; Benny's Envelope | 13 | 0 | 111 |
| Act 2, day 7 | 163–173 | a passage; The Sergeant's Game | 15 | 0 | 110 |
| Act 2, day 8 | 174–184 | a passage; Pour Night | 14 | 0 | 119 |
| Act 2, day 10 | 189–199 | a passage; The Deacon's Furnace | 13 | 0 | 102 |
| Act 2, day 11 | 200–208 | Union Hall, Thursday Night | 10 | 0 | 100 |
| Act 2, day 12 | 209–214 | Sluice Gate Nine | 13 | 0 | 91 |
| Act 2, not on the walk |  | not on the walk | 0 | 285 | 2982 |

Not met on the walk, by what each row is part of (286 rows):

| Part | Stretch | Rows | Words |
|---|---|---:|---:|
| STORY.md §7.2, planned | Between Acts 1 and 2 | 1 | 20 |
| client/src/encounter/LineBubble.tsx | Act 2, not on the walk | 2 | 16 |
| Case: Last Call at the Gilded Bell | Act 2, not on the walk | 2 | 40 |
| Lead: Crates Off the Molly B. | Act 2, not on the walk | 3 | 67 |
| Case: Crates Off the Molly B. | Act 2, not on the walk | 12 | 131 |
| Lead: The Fish Trucks | Act 2, not on the walk | 3 | 61 |
| Lead: The Steward in the Footing | Act 2, not on the walk | 3 | 72 |
| Case: The Steward in the Footing | Act 2, not on the walk | 12 | 126 |
| Lead: Glass Plates | Act 2, not on the walk | 3 | 66 |
| Case: Glass Plates | Act 2, not on the walk | 12 | 132 |
| Lead: Rosa Hears Things | Act 2, not on the walk | 3 | 50 |
| Case: Rosa Hears Things | Act 2, not on the walk | 6 | 68 |
| Lead: The Sergeant's Game | Act 2, not on the walk | 1 | 53 |
| Lead: The Hill Account | Act 2, not on the walk | 1 | 35 |
| Case: The Hill Account | Act 2, not on the walk | 5 | 49 |
| Lead: Section Four | Act 2, not on the walk | 2 | 69 |
| Case: Section Four | Act 2, not on the walk | 5 | 16 |
| Lead: Union Hall, Thursday Night | Act 2, not on the walk | 1 | 39 |
| Case: Union Hall, Thursday Night | Act 2, not on the walk | 7 | 133 |
| Lead: The Deacon's Furnace | Act 2, not on the walk | 1 | 50 |
| Case: The Deacon's Furnace | Act 2, not on the walk | 3 | 13 |
| Lead: Pour Night | Act 2, not on the walk | 1 | 45 |
| Case: Pour Night | Act 2, not on the walk | 2 | 6 |
| Lead: Benny's Envelope | Act 2, not on the walk | 1 | 35 |
| Case: Benny's Envelope | Act 2, not on the walk | 2 | 4 |
| Lead: The Policy Writer | Act 2, not on the walk | 3 | 60 |
| Case: The Policy Writer | Act 2, not on the walk | 12 | 78 |
| Lead: The Tunnel Mouth | Act 2, not on the walk | 3 | 51 |
| Case: The Tunnel Mouth | Act 2, not on the walk | 13 | 76 |
| Lead: Rye Under the Bread | Act 2, not on the walk | 3 | 54 |
| Case: Rye Under the Bread | Act 2, not on the walk | 11 | 68 |
| Lead: The Wake at the Anchor | Act 2, not on the walk | 3 | 59 |
| Case: The Wake at the Anchor | Act 2, not on the walk | 13 | 85 |
| Lead: The Raid Wagon | Act 2, not on the walk | 3 | 48 |
| Case: The Raid Wagon | Act 2, not on the walk | 9 | 74 |
| Lead: The Bag Man | Act 2, not on the walk | 3 | 48 |
| Case: The Bag Man | Act 2, not on the walk | 10 | 72 |
| Lead: Coffee on the Picket Line | Act 2, not on the walk | 3 | 57 |
| Case: Coffee on the Picket Line | Act 2, not on the walk | 10 | 81 |
| Lead: Rye on the Trolley | Act 2, not on the walk | 3 | 52 |
| Case: Rye on the Trolley | Act 2, not on the walk | 9 | 81 |
| Case: Sluice Gate Nine | Act 2, not on the walk | 4 | 32 |
| STORY.md §5.2, planned | Act 2, not on the walk | 23 | 338 |
| STORY.md §6.2, planned | Act 2, not on the walk | 2 | 21 |
| STORY.md §9, planned | Act 2, not on the walk | 8 | 16 |
| Enemy kinds and their intents | Act 2, not on the walk | 31 | 63 |
| People's names | Act 2, not on the walk | 6 | 17 |
| Flags, as the Casebook says them | Act 2, not on the walk | 7 | 75 |

### act3

Act 3 as the plan rebuilds it, built rows and planned: its call, its cases, its people, the ritual, the last boss, the ending of a won run, and Room 9 after a death.

| Stretch | Walk screens | What the walk shows there | Rows met there | Rows placed there, not met | Words |
|---|---|---|---:|---:|---:|
| Act 3, day 1 | 216–221 | The Civic Improvement Ball | 16 | 0 | 125 |
| Act 3, day 2 | 222–232 | a passage; Stop Press | 10 | 0 | 80 |
| Act 3, day 4 | 238–247 | a passage; The Man in the Rain | 10 | 0 | 93 |
| Act 3, day 5 | 248–258 | a passage; Every Death in Harrow | 12 | 0 | 94 |
| Act 3, day 7 | 264–273 | a passage; The Last Car Up the Hill | 9 | 0 | 80 |
| Act 3, day 8 | 274–283 | a passage; The Kessler Lamp | 10 | 0 | 89 |
| Act 3, day 10 | 290–300 | a passage; Ashworth's Mirrors | 13 | 0 | 107 |
| Act 3, day 11 | 301–310 | a passage; The Reading Room | 12 | 0 | 118 |
| Act 3, day 12 | 311–314 | Under Crown Hill | 13 | 0 | 107 |
| Act 3, not on the walk |  | not on the walk | 0 | 275 | 2625 |
| The ending | 315–318 | the ending's panels | 7 | 2 | 53 |
| After the run | 319 | the summary of a won run | 0 | 14 | 125 |

Not met on the walk, by what each row is part of (291 rows):

| Part | Stretch | Rows | Words |
|---|---|---:|---:|
| Case: The Civic Improvement Ball | Act 3, not on the walk | 3 | 45 |
| Lead: The Man in the Rain | Act 3, not on the walk | 1 | 57 |
| Case: The Man in the Rain | Act 3, not on the walk | 5 | 69 |
| Lead: Tuesday's Tally | Act 3, not on the walk | 3 | 55 |
| Lead: The Lamplighters' Round | Act 3, not on the walk | 3 | 60 |
| Case: The Lamplighters' Round | Act 3, not on the walk | 6 | 61 |
| Lead: The Kessler Lamp | Act 3, not on the walk | 1 | 50 |
| Lead: Stop Press | Act 3, not on the walk | 1 | 50 |
| Case: Stop Press | Act 3, not on the walk | 5 | 46 |
| Lead: The Reading Room | Act 3, not on the walk | 1 | 38 |
| Case: The Reading Room | Act 3, not on the walk | 5 | 58 |
| Lead: Ashworth's Mirrors | Act 3, not on the walk | 1 | 47 |
| Case: Ashworth's Mirrors | Act 3, not on the walk | 3 | 11 |
| Lead: The Athenaeum Choir | Act 3, not on the walk | 3 | 56 |
| Case: The Athenaeum Choir | Act 3, not on the walk | 11 | 79 |
| Lead: Every Death in Harrow | Act 3, not on the walk | 1 | 38 |
| Case: Every Death in Harrow | Act 3, not on the walk | 3 | 15 |
| Lead: The Shell Game | Act 3, not on the walk | 3 | 58 |
| Case: The Shell Game | Act 3, not on the walk | 11 | 75 |
| Lead: Rats in the Coal Cellar | Act 3, not on the walk | 3 | 59 |
| Case: Rats in the Coal Cellar | Act 3, not on the walk | 10 | 84 |
| Lead: A Truck Off Pier Nine | Act 3, not on the walk | 3 | 58 |
| Case: A Truck Off Pier Nine | Act 3, not on the walk | 11 | 73 |
| Lead: Two Drunks Swinging | Act 3, not on the walk | 3 | 52 |
| Case: Two Drunks Swinging | Act 3, not on the walk | 13 | 79 |
| Lead: The Paddy Wagon | Act 3, not on the walk | 3 | 53 |
| Case: The Paddy Wagon | Act 3, not on the walk | 10 | 78 |
| Lead: The Dead Cart | Act 3, not on the walk | 3 | 59 |
| Case: The Dead Cart | Act 3, not on the walk | 11 | 75 |
| Lead: Coffee in the Jungle | Act 3, not on the walk | 3 | 56 |
| Case: Coffee in the Jungle | Act 3, not on the walk | 9 | 86 |
| Lead: The Last Car Up the Hill | Act 3, not on the walk | 1 | 41 |
| Case: The Last Car Up the Hill | Act 3, not on the walk | 3 | 17 |
| Case: Under Crown Hill | Act 3, not on the walk | 25 | 151 |
| STORY.md §5.3, planned | Act 3, not on the walk | 19 | 275 |
| STORY.md §6.5, planned | Act 3, not on the walk | 2 | 68 |
| STORY.md §8.1, planned | Act 3, not on the walk | 10 | 32 |
| STORY.md §8.2, planned | Act 3, not on the walk | 8 | 37 |
| STORY.md §8.4, planned | Act 3, not on the walk | 3 | 17 |
| Enemy kinds and their intents | Act 3, not on the walk | 42 | 88 |
| People's names | Act 3, not on the walk | 1 | 3 |
| Flags, as the Casebook says them | Act 3, not on the walk | 9 | 116 |
| STORY.md §7.4, planned | The ending | 2 | 21 |
| client/src/run/Room9.tsx | After the run | 14 | 125 |

### seams

Everything between: the title and new-run screens, the black beat, the intro panels, Act 1's call, the act cards, the cutscenes that close and open each act, the office's captions, Acts 2 and 3's office passages, arrivals and days off, the walk lines, and the summary after a won or lost run.

| Stretch | Walk screens | What the walk shows there | Rows met there | Rows placed there, not met | Words |
|---|---|---|---:|---:|---:|
| Before the run | 1–2 | the title and new-run screens | 4 | 0 | 29 |
| The run's opening | 3–9 | the frozen first frame, black, the intro panels, the act card | 7 | 16 | 76 |
| Act 1, day 1 | 10–15 | Somebody's Been in Her Room | 1 | 0 | 24 |
| Act 1, day 2 | 16–26 | a passage; Sorkin Writes Everything Down | 1 | 0 | 11 |
| Act 1, not on the walk |  | not on the walk | 0 | 2 | 22 |
| Between Acts 1 and 2 | 115 | the act card | 1 | 9 | 88 |
| Act 2, day 1 | 116–121 | Last Call at the Gilded Bell | 1 | 0 | 24 |
| Act 2, day 2 | 122–132 | a passage; Section Four | 5 | 0 | 77 |
| Act 2, day 3 | 133–137 | a passage; Study | 2 | 0 | 43 |
| Act 2, day 4 | 138–147 | a passage; The Hill Account | 1 | 0 | 32 |
| Act 2, day 5 | 148–158 | a passage; Benny's Envelope | 3 | 0 | 65 |
| Act 2, day 7 | 163–173 | a passage; The Sergeant's Game | 2 | 0 | 40 |
| Act 2, day 8 | 174–184 | a passage; Pour Night | 2 | 0 | 52 |
| Act 2, day 10 | 189–199 | a passage; The Deacon's Furnace | 2 | 0 | 30 |
| Act 2, not on the walk |  | not on the walk | 0 | 25 | 409 |
| Between Acts 2 and 3 | 215 | the act card | 1 | 9 | 79 |
| Act 3, day 1 | 216–221 | The Civic Improvement Ball | 1 | 0 | 22 |
| Act 3, day 2 | 222–232 | a passage; Stop Press | 5 | 0 | 75 |
| Act 3, day 3 | 233–237 | a passage; Study | 3 | 0 | 51 |
| Act 3, day 4 | 238–247 | a passage; The Man in the Rain | 1 | 0 | 32 |
| Act 3, day 5 | 248–258 | a passage; Every Death in Harrow | 1 | 0 | 34 |
| Act 3, day 6 | 259–263 | a passage; Study | 2 | 0 | 33 |
| Act 3, day 7 | 264–273 | a passage; The Last Car Up the Hill | 2 | 0 | 34 |
| Act 3, day 8 | 274–283 | a passage; The Kessler Lamp | 2 | 0 | 36 |
| Act 3, day 9 | 284–289 | a passage; Study | 3 | 0 | 55 |
| Act 3, day 10 | 290–300 | a passage; Ashworth's Mirrors | 1 | 0 | 24 |
| Act 3, day 11 | 301–310 | a passage; The Reading Room | 1 | 0 | 13 |
| Act 3, not on the walk |  | not on the walk | 0 | 18 | 267 |
| After the run | 319 | the summary of a won run | 4 | 9 | 50 |

Not met on the walk, by what each row is part of (88 rows):

| Part | Stretch | Rows | Words |
|---|---|---:|---:|
| client/src/run/set-words.ts | The run's opening; Between Acts 1 and 2 | 17 | 24 |
| client/src/run/hub/Office.tsx | Act 1, not on the walk; Act 2, not on the walk | 2 | 20 |
| Act 1: the walk line | Act 1, not on the walk | 1 | 13 |
| The act cards | Between Acts 1 and 2; Between Acts 2 and 3 | 15 | 151 |
| STORY.md §7.2, planned | Between Acts 1 and 2 | 1 | 4 |
| Lead: Rosa Hears Things | Act 2, not on the walk | 1 | 25 |
| Lead: The Hill Account | Act 2, not on the walk | 1 | 12 |
| Lead: The Deacon's Furnace | Act 2, not on the walk | 1 | 11 |
| Lead: Pour Night | Act 2, not on the walk | 2 | 22 |
| Lead: Benny's Envelope | Act 2, not on the walk | 1 | 11 |
| Lead: The Policy Writer | Act 2, not on the walk | 1 | 21 |
| Lead: The Tunnel Mouth | Act 2, not on the walk | 1 | 23 |
| Lead: Rye Under the Bread | Act 2, not on the walk | 1 | 24 |
| Lead: The Wake at the Anchor | Act 2, not on the walk | 1 | 25 |
| Lead: The Raid Wagon | Act 2, not on the walk | 1 | 22 |
| Lead: The Bag Man | Act 2, not on the walk | 1 | 24 |
| Lead: Rye on the Trolley | Act 2, not on the walk | 1 | 23 |
| Act 2's channels, the first line of a passage | Act 2, not on the walk | 3 | 23 |
| Act 2's days off | Act 2, not on the walk | 3 | 38 |
| Act 2: the walk line | Act 2, not on the walk | 1 | 12 |
| STORY.md §5.2, planned | Act 2, not on the walk | 2 | 55 |
| STORY.md §10.2, planned | Act 2, not on the walk | 1 | 17 |
| STORY.md §10.4, planned | Act 2, not on the walk | 1 | 10 |
| STORY.md §7.3, planned | Between Acts 2 and 3 | 1 | 5 |
| Lead: Tuesday's Tally | Act 3, not on the walk | 1 | 24 |
| Lead: Stop Press | Act 3, not on the walk | 1 | 7 |
| Lead: Ashworth's Mirrors | Act 3, not on the walk | 2 | 20 |
| Lead: Every Death in Harrow | Act 3, not on the walk | 1 | 13 |
| Lead: The Shell Game | Act 3, not on the walk | 1 | 25 |
| Lead: Rats in the Coal Cellar | Act 3, not on the walk | 1 | 24 |
| Lead: Two Drunks Swinging | Act 3, not on the walk | 1 | 21 |
| Lead: The Paddy Wagon | Act 3, not on the walk | 1 | 24 |
| Lead: Coffee in the Jungle | Act 3, not on the walk | 1 | 21 |
| Act 3's channels, the first line of a passage | Act 3, not on the walk | 3 | 20 |
| Act 3's days off | Act 3, not on the walk | 3 | 29 |
| Act 3: the walk line | Act 3, not on the walk | 1 | 15 |
| STORY.md §5.3, planned | Act 3, not on the walk | 1 | 24 |
| client/src/run/Over.tsx | After the run | 9 | 30 |

### chrome

The game's own words (VOICE.md rule 7): buttons, labels, headings, notices, pencil notes and the tutorial, tooltips, settings, the map, log lines, screen-reader labels, the record notice, the page's title and the wiki; the names of cards and relics; the enemies, intents and people of no one act; and every name one writer settles for the whole game (sections/README.md).

| Stretch | Walk screens | What the walk shows there | Rows met there | Rows placed there, not met | Words |
|---|---|---|---:|---:|---:|
| Before the run | 1–2 | the title and new-run screens | 11 | 28 | 188 |
| The run's opening | 3–9 | the frozen first frame, black, the intro panels, the act card | 0 | 1 | 2 |
| Act 1, day 1 | 10–15 | Somebody's Been in Her Room | 16 | 12 | 89 |
| Act 1, day 2 | 16–26 | a passage; Sorkin Writes Everything Down | 27 | 0 | 70 |
| Act 1, day 3 | 27–36 | a passage; The Fire Bell | 7 | 0 | 21 |
| Act 1, day 4 | 37–41 | a passage; Study | 6 | 0 | 7 |
| Act 1, day 5 | 42–51 | a passage; The Jungle Under the Viaduct | 10 | 0 | 24 |
| Act 1, day 6 | 52–62 | a passage; Big Sal's Back Office | 6 | 0 | 11 |
| Act 1, day 7 | 63–71 | The Cook Won't Go Down | 3 | 0 | 6 |
| Act 1, day 8 | 72–82 | a passage; Twelve Dollars and a Watch | 6 | 0 | 17 |
| Act 1, day 9 | 83–94 | a passage; The School on Cable Street | 5 | 0 | 12 |
| Act 1, day 10 | 95–99 | a passage; Rest | 1 | 0 | 1 |
| Act 1, day 11 | 100–108 | Chalk on the Water Tower | 4 | 0 | 9 |
| Act 1, day 12 | 109–114 | Sorkin's Vault | 6 | 0 | 12 |
| Act 1, not on the walk |  | not on the walk | 0 | 8 | 41 |
| Act 2, day 1 | 116–121 | Last Call at the Gilded Bell | 5 | 0 | 13 |
| Act 2, day 2 | 122–132 | a passage; Section Four | 4 | 0 | 10 |
| Act 2, day 4 | 138–147 | a passage; The Hill Account | 4 | 0 | 6 |
| Act 2, day 5 | 148–158 | a passage; Benny's Envelope | 3 | 0 | 6 |
| Act 2, day 8 | 174–184 | a passage; Pour Night | 7 | 0 | 13 |
| Act 2, day 10 | 189–199 | a passage; The Deacon's Furnace | 4 | 0 | 7 |
| Act 2, day 11 | 200–208 | Union Hall, Thursday Night | 1 | 0 | 3 |
| Act 2, day 12 | 209–214 | Sluice Gate Nine | 4 | 0 | 8 |
| Act 2, not on the walk |  | not on the walk | 0 | 11 | 36 |
| Act 3, day 1 | 216–221 | The Civic Improvement Ball | 1 | 0 | 3 |
| Act 3, day 2 | 222–232 | a passage; Stop Press | 1 | 0 | 1 |
| Act 3, day 5 | 248–258 | a passage; Every Death in Harrow | 5 | 0 | 10 |
| Act 3, day 7 | 264–273 | a passage; The Last Car Up the Hill | 1 | 0 | 2 |
| Act 3, day 8 | 274–283 | a passage; The Kessler Lamp | 2 | 0 | 6 |
| Act 3, day 10 | 290–300 | a passage; Ashworth's Mirrors | 3 | 0 | 8 |
| Act 3, day 12 | 311–314 | Under Crown Hill | 1 | 0 | 4 |
| Act 3, not on the walk |  | not on the walk | 0 | 2 | 7 |
| After the run | 319 | the summary of a won run | 3 | 11 | 43 |
| Anywhere, not on the walk |  | not on the walk | 0 | 1017 | 5005 |

Not met on the walk, by what each row is part of (1090 rows):

| Part | Stretch | Rows | Words |
|---|---|---:|---:|
| client/index.html | Before the run | 1 | 2 |
| client/src/run/NewRun.tsx | Before the run | 12 | 52 |
| client/src/run/Title.tsx | Before the run | 14 | 55 |
| protocol/src/runlog/words.ts | Before the run | 1 | 37 |
| client/src/run/hub/Prologue.tsx | The run's opening | 1 | 2 |
| client/src/run/CaseCard.tsx | Act 1, day 1 | 12 | 48 |
| Case: The Paddy Wagon | Act 1, not on the walk | 1 | 2 |
| Case: The Ragman's Cart | Act 1, not on the walk | 1 | 3 |
| Case: Coffee in the Jungle | Act 1, not on the walk; Act 3, not on the walk | 2 | 6 |
| Case: Dips on the Trolley | Act 1, not on the walk | 1 | 3 |
| Act 1: the hazed districts | Act 1, not on the walk | 3 | 29 |
| Enemy kinds and their intents | Act 1, not on the walk; Act 2, not on the walk; Anywhere, not on the walk | 6 | 6 |
| Case: Crates Off the Molly B. | Act 2, not on the walk | 1 | 3 |
| Case: The Steward in the Footing | Act 2, not on the walk | 1 | 3 |
| Case: The Policy Writer | Act 2, not on the walk | 1 | 3 |
| Case: The Raid Wagon | Act 2, not on the walk | 1 | 4 |
| Case: Rye on the Trolley | Act 2, not on the walk | 1 | 3 |
| Act 2: the hazed districts | Act 2, not on the walk | 1 | 9 |
| People's names | Act 2, not on the walk; Anywhere, not on the walk | 12 | 29 |
| Case: Under Crown Hill | Act 3, not on the walk | 1 | 4 |
| client/src/run/Over.tsx | After the run | 10 | 37 |
| client/src/run/Room9.tsx | After the run | 1 | 2 |
| client/src/encounter/ChoiceBanner.tsx | Anywhere, not on the walk | 7 | 43 |
| client/src/encounter/DragLayer.tsx | Anywhere, not on the walk | 3 | 6 |
| client/src/encounter/EnemyPlate.tsx | Anywhere, not on the walk | 2 | 14 |
| client/src/encounter/HandCard.tsx | Anywhere, not on the walk | 15 | 70 |
| client/src/encounter/InPlayRail.tsx | Anywhere, not on the walk | 2 | 4 |
| client/src/encounter/Inspect.tsx | Anywhere, not on the walk | 3 | 4 |
| client/src/encounter/LeftColumn.tsx | Anywhere, not on the walk | 7 | 47 |
| client/src/encounter/Pattern.tsx | Anywhere, not on the walk | 4 | 17 |
| client/src/encounter/PlateParts.tsx | Anywhere, not on the walk | 2 | 7 |
| client/src/encounter/PlayerPlate.tsx | Anywhere, not on the walk | 11 | 60 |
| client/src/encounter/ScryPanel.tsx | Anywhere, not on the walk | 19 | 109 |
| client/src/encounter/SpendClip.tsx | Anywhere, not on the walk | 36 | 241 |
| client/src/encounter/Standers.tsx | Anywhere, not on the walk | 3 | 14 |
| client/src/encounter/WayChips.tsx | Anywhere, not on the walk | 2 | 21 |
| client/src/encounter/WindowList.tsx | Anywhere, not on the walk | 3 | 16 |
| client/src/encounter/band.ts | Anywhere, not on the walk | 20 | 102 |
| client/src/encounter/chips.ts | Anywhere, not on the walk | 39 | 205 |
| client/src/encounter/cues.ts | Anywhere, not on the walk | 18 | 36 |
| client/src/encounter/drag.ts | Anywhere, not on the walk | 3 | 14 |
| client/src/encounter/fx/fx.ts | Anywhere, not on the walk | 1 | 2 |
| client/src/encounter/keys.ts | Anywhere, not on the walk | 2 | 8 |
| client/src/encounter/plan.ts | Anywhere, not on the walk | 4 | 43 |
| client/src/run/Calendar.tsx | Anywhere, not on the walk | 7 | 29 |
| client/src/run/Fence.tsx | Anywhere, not on the walk | 35 | 132 |
| client/src/run/LeadCard.tsx | Anywhere, not on the walk | 40 | 229 |
| client/src/run/Ledger.tsx | Anywhere, not on the walk | 2 | 7 |
| client/src/run/Rest.tsx | Anywhere, not on the walk | 6 | 20 |
| client/src/run/Reward.tsx | Anywhere, not on the walk | 12 | 44 |
| client/src/run/Seam.tsx | Anywhere, not on the walk | 3 | 6 |
| client/src/run/Study.tsx | Anywhere, not on the walk | 9 | 43 |
| client/src/run/account.ts | Anywhere, not on the walk | 9 | 33 |
| client/src/run/hub/CityMap.tsx | Anywhere, not on the walk | 25 | 123 |
| client/src/run/hub/Close.tsx | Anywhere, not on the walk | 4 | 10 |
| client/src/run/hub/District.tsx | Anywhere, not on the walk | 12 | 47 |
| client/src/run/hub/Margin.tsx | Anywhere, not on the walk | 3 | 17 |
| client/src/run/hub/Office.tsx | Anywhere, not on the walk | 33 | 102 |
| client/src/run/hub/dayoff.tsx | Anywhere, not on the walk | 26 | 110 |
| client/src/run/parts.tsx | Anywhere, not on the walk | 2 | 11 |
| client/src/run/set-words.ts | Anywhere, not on the walk | 2 | 9 |
| client/src/shared/theme/symbols.ts | Anywhere, not on the walk | 219 | 854 |
| client/src/shared/ui/RunBar.tsx | Anywhere, not on the walk | 18 | 64 |
| client/src/shared/ui/card/Card.tsx | Anywhere, not on the walk | 7 | 45 |
| client/src/shared/ui/card/keywords.ts | Anywhere, not on the walk | 4 | 4 |
| client/src/shared/ui/card/rarity.tsx | Anywhere, not on the walk | 4 | 25 |
| core/src/observe.ts | Anywhere, not on the walk | 8 | 51 |
| client/src/run/Credits.tsx | Anywhere, not on the walk | 5 | 33 |
| client/src/run/Settings.tsx | Anywhere, not on the walk | 38 | 140 |
| client/src/run/drawers/Drawers.tsx | Anywhere, not on the walk | 14 | 55 |
| client/src/run/teach/GuidedEnd.tsx | Anywhere, not on the walk | 3 | 8 |
| client/src/run/teach/Teach.tsx | Anywhere, not on the walk | 2 | 12 |
| client/src/run/teach/guided.ts | Anywhere, not on the walk | 16 | 129 |
| client/src/shared/app/App.tsx | Anywhere, not on the walk | 1 | 9 |
| client/src/shared/app/store.ts | Anywhere, not on the walk | 7 | 54 |
| client/src/shared/session/session.ts | Anywhere, not on the walk | 1 | 5 |
| client/src/shared/ui/CardFace.tsx | Anywhere, not on the walk | 1 | 2 |
| client/src/shared/ui/Drawer.tsx | Anywhere, not on the walk | 1 | 1 |
| client/src/shared/ui/Inspect.tsx | Anywhere, not on the walk | 2 | 2 |
| client/src/shared/ui/Peek.tsx | Anywhere, not on the walk | 5 | 6 |
| client/src/shared/ui/ScrollMore.tsx | Anywhere, not on the walk | 3 | 8 |
| client/src/shared/ui/Sym.tsx | Anywhere, not on the walk | 1 | 2 |
| client/src/shared/ui/flags.ts | Anywhere, not on the walk | 1 | 5 |
| protocol/src/narrate.ts | Anywhere, not on the walk | 49 | 292 |
| Card names | Anywhere, not on the walk | 46 | 104 |
| Relic names | Anywhere, not on the walk | 36 | 68 |
| Flags, as the Casebook says them | Anywhere, not on the walk | 1 | 12 |
| The log's words | Anywhere, not on the walk | 24 | 44 |
| The map's names and tags | Anywhere, not on the walk | 12 | 42 |
| The wiki | Anywhere, not on the walk | 40 | 851 |
