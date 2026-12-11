# Harrow 1931, the whole run: one pass across the three acts

**Goal.** The owner, 2026-12-06: "I'd like you to go ahead and start building the next two acts just so I can see how they all fit together." Act 1 is built (`yard/packages/content-noir/src/act1/`). Act 2 is staged in `act2-staged.md` and Act 3 in `act3-staged.md`, by two designers working apart. This file is the maintainer's reading of the three as one run, and the decisions that join them. It is a first pass: numbers are checked for shape across the acts, not tuned.

**What changed because of it.** Both act documents were edited to apply the rulings below, and each says so in its change list (Act 2 section 12 item 18, Act 3 section 11 item 16). No code changed.

**What no longer holds (Her Mark stage 4, waves c and d, 2026-12-10 and 2026-12-11).** This file is the first pass's reading of the run (2026-12-06), kept as history; the game as built is `02-story.md` section 5 and `../../story-v3/STORY.md` sections 2 to 9, whose story the owner asked for (BRIEF 5.14, 5.17). What changed:
- **The hook.** Ida brings Augie her 1921 paper, and its witness is Augie; there is no fee and no money object but the relic The Float. Section 1's "four dollars" and Room 9's *Another Dollar* are history; the run's end is `content.acts[2].ending` (the court, Ida's doorstep, the last image) and Room 9 is `yard/packages/client/src/run/Room9.tsx`.
- **Act 2** is Black Water, the Hale Colliery, with Mayor Hale as its boss at Sluice Gate Nine (`content-noir/src/act2/`); Dry Work, the Crown Line dig, Dunne as a boss and the Treasury men are history.
- **Act 3** follows story v2's C8 to C10 and the kit's rules 189 to 193 (`01-mechanics.md`): the last boss is Alderman Ashworth in the Ashworth House, one case for each kit the rules can leave (the book and two or three of the bell, candle, chant and chalk), and Mayor Hale is Act 2's boss alone. So this file's Act 3 boss (Hale, 280 HP, the Spur form by *survey_read*, Hale's Shadow), the subpoena, the Landlord, *rent_roll_read*, *dot_willing*, *mirror_broken*, *hymn_broken*, *october_struck* and *column_pulled* are history here; the rulings that read them (R5's *rent_roll_read*, section 3.10's doorstep by *dot_willing*) are replaced by the kit. Ashworth's Mirrors' letter swaps (R4) are Graves's now.
- **The flags that cross acts** are each act's `flags.ts`; the exhibits the Ball reads are `content-noir/src/act3/spine.ts` `BALL_EXHIBITS` (STORY.md 6.4).

**Sources.** BRIEF 1.3, 1.4 and 5 to 5.6 (the owner); `02-story.md` (the story bible); `01-mechanics.md` (the rules); `yard/notes/design-v2/encounter-v2.md` and `rulings.md` (the model and rulings 1 to 29); the Act 1 code, `flags.ts`, `acts.ts`, `core/src/run/days.ts` and `rewards.ts`, and `content-noir/test/content.test.ts`'s list of Act 1 flags read in later acts.

## The rulings on one page

| # | Ruling |
|---|---|
| R1 | The black book has one path through the run, and three of its stations are new on screen: Dot holds the book in Act 2's cold open, Dunne's day-9 price is for the book, and the Reading Room's close sends Dot up the Hill. |
| R2 | Strand's in-run warning is the Act 2 cold open's opening voice, and after an Act 2 death the profile picks the variant that names the Cut. Benny stands at the Bell's front door in that cold open on every difficulty. |
| R3 | Two plants are added so every truth has three before Act 3: Hale on the radio (A2-3) and the League's lamps (A2-4). |
| R4 | Ashworth's Mirrors reads *letter_burned* again, which Act 1's code already expects: Ashworth opens on 2 Grit. |
| R5 | The Reading Room passed by fighting sets *rent_roll_read*, as rule 181 says ("the same rewards"). Act 3's open item 1 closes without the owner. |
| R6 | The curve is ×1.4 a step for regulars and for elites. Act 2's elites are pinned to Act 1's retuned elites times 1.4. Hale stays at 280. Act 3's elite band floor is 16, not 14. |
| R7 | At most one act-long Chalked Palm joins the deck per case; any other chalk in that encounter is temporary (rule 144). |
| R8 | Between acts, in this order (rule 186): the boss's rewards, the act's **closing cutscene**, the **heal between acts**, the next **act card** (its painting, kicker and name, no quoted line), its **opening cutscene**, then its office with day 1's cold open as the one pin. |
| R9 | The last boss pays nothing. The ending plays at once, and the won Over screen is Room 9's win. Fenn's line moves to Act 2's act card. |
| R10 | Two cases changed so no two share one idea: A2-2's delegate keeps calling after the men go home, and the Choir's *Break the hymn* silences the room's growth. Five other overlaps are kept, each with the difference named (section 6). |
| R11 | Stop Press's *Pull the column* takes key or lens, so its hint computes to lens. As staged it computed to book, and Act 3 had no lens lead. |
| R12 | The art lists merge to 103 painted images: 6 fewer than the two lists. Augie's tie is 16 masks made by script, used by both acts. Paint order follows exposure. |
| R13 | Every open item in both documents is ruled (section 9). |

## 1. The through-line, case by case

### 1.1 What each act learns

| Act | Augie learns | Where the player sees it |
|---|---|---|
| 1, The Pruitt Girl | Dot stole a gentleman's little black book, traded it to the Ragman for a train ticket she never used, and the Ragman sold it to the Dunne people from the Cut and told them where she sleeps. | Fulton Street's *What Dot took*; the Jungle's *Dot's bedroll*; the Ledger Cage's *Dot's page*; Fenn's dying line. |
| 2, Dry Work | Dunne used the book to squeeze the mayor, the dig's money came from City Hall, and the tunnel bends under Crown Hill to no station. Dot took the book back and has gone up the Hill to sell it. | The cold open (Dot with the book, R1); the union hall's portraits; the Steward's survey; Glass Plates; Dunne's twist. |
| 3, The Long Night | The book is the League's rent roll in hobo chalk. Harrow pays the Landlord in people nobody looks for, Hale is one man, and Dot is on page eleven. | The Ball's mirror; the Reading Room; the Recorder's ledgers; the chamber. |

Each act's question is one size larger than the last: a girl, a city's money, the city itself. Each boss is the man the last act's twist named: the Ragman, then the Dunne people, then the Hill.

### 1.2 The black book's path (R1)

| # | Station | Act | Shown by |
|---|---|---|---|
| 1 | Ashworth, in a gray homburg, keeps the rent roll and chooses whom to take. | 3 | His homburg (A3-4's painting) against Act 1's Gray Homburg and the Peacoat's paymaster |
| 2 | Dot lifts it from him while he is slumming in the Flats. | 1 | The premise; Lottie: "a gentleman, not the Ragman" |
| 3 | She trades it to the Ragman for a train ticket. | 1 | Fulton Street, *What Dot took* |
| 4 | Fenn sells it to the Dunne people and tells them where she sleeps. | 1 | Fenn's twist, on Act 2's act card (R8) and in the log |
| 5 | Dunne squeezes the mayor with it. | 2 | Dunne's twist, in the log |
| 6 | **Dot lifts it back out of a coat at the Bell's coat check.** | 2 | **New:** `person.dot` holds the little black book to her chest in the cold open, and her step's on-fill takes her and it out the coat room |
| 7 | **Dunne thinks Augie has it.** | 2 | **New:** *dunne_paying*'s sentence on day 9: "Dunne thinks Augie Sloane has the book, and has put fifty dollars on his head." |
| 8 | Dot walks up the Hill to sell it back. | 2 | The twist, as Act 3's act card line |
| 9 | She can't read it or burn it, sends for Augie, and hands it over once she trusts him. Page eleven is her. | 3 | The Reading Room, beat 1's on-fill and beat 2's line |
| 10 | **The League takes her up the Hill with an offer, not a rope.** | 3 | **New:** the Reading Room's close line in the log: "Dot kept page eleven. A gentleman walked her up the Hill." |
| 11 | Augie reads the working backwards out of it. | 3 | The boss's *Read the working backwards*, +2 with *rent_roll_read* |
| 12 | The telling goes into the Athenaeum under a brass lamp. | end | Room 9's win |

Before R1 the book left the story between stations 5 and 8. Act 2's twist said Dot had it again, and no case showed how.

### 1.3 Dot's arc

- **Act 1: traces.** She is never drawn. Her room, her old crew, her bedroll and her page are. The player hunts a girl the city wrote off.
- **Act 2: seen and lost.** Day 1 is the only time she stands in front of Augie before Act 3. Talking to her is what lets her go: "Nobody looks for girls like me, mister." She has the book (R1).
- **Act 3: she chooses.** In the Reading Room she trusts him or doesn't. On the dais she has taken the League's coat over being its rent: "They take who nobody looks for. I won't be taken." *Talk Dot down* is the run's last talk, and it decides the doorstep.

The arc holds. Her Act 2 line and her Act 3 line are one thought, first as a trick and then as a fear. Augie looking for her is the answer to both.

### 1.4 The recurring characters (R2)

| Character | Act 1 | Act 2 | Act 3 | Between runs |
|---|---|---|---|---|
| Dot Pruitt | traces only | the cold open, with the book | the Reading Room; the dais; the doorstep | |
| Ida Pruitt | the four dollars; A1-8B's lead text | | the doorstep, both ways | Room 9's *Another Dollar* |
| Old Tuesday | the Jungle; Coffee in the Jungle | (absent: Act 2 never goes to the Flats) | the Man in the Rain; Act 3's Coffee in the Jungle; the last image | his tallies on the pillar |
| Lt. Abel Strand | | **the cold open's opening voice (new)** | | Room 9, every scene |
| Rosa Quill | the Fence | A2-3; the Raid Wagon; the Fence | the Fence | |
| Doc Hennessy | A Clean Pair of Hands (voice); Rest | Rest | Rest | Room 9's *Toe Tag* |
| Sgt. Benny Lusk | A1-10's lead text | **at the Bell's front door in the cold open (new)**; Benny's Envelope (Hard) | | Room 9's scene 5 |
| Mayor Hale | named only | the union hall's portraits; Ostrow's 1889 plate; **the radio in A2-3 (new)** | the Ball; the boss | |

- **Strand.** The story bible makes him "in the run the cop who warns Augie off", and Room 9's scene 3 says "his Act 2 warning now names the Cut". No act staged that warning. It is now the Act 2 cold open's opening, a voice with `bust.strand` at the front door: "Raid at midnight, Sloane. Be somewhere else." After a death in Act 2 the profile shows "Raid at midnight. And stay out of the Cut." That widens rule 150 by one line of words: the profile may choose Strand's Act 2 warning, which never changes what a seed deals. Rosa's old tip line goes. She keeps three appearances, and Dot is named in the picture and on her step.
- **Benny.** On Regular, Benny was met only in a lead text, and Room 9's scene 5 has him bring cigarettes to a man who never saw him. The raid is over a missed envelope, so the envelope's sergeant stands at the front door as a bystander: his elite idle at bystander scale, no line, the drifter's precedent. No new art. The raid's last wave loses its cast name "the raid sergeant", since a person is one person (rule 146).
- **Tuesday's absence from Act 2** is kept. Act 2 never goes to the Flats, and his return in the rain is the stronger for it.

### 1.5 The foreshadowing plan: three plants per truth, and the payoff (R3)

Plants are what a run can see before Act 3. "Every run" means the case is spine or the plant is a step name every player reads.

| Truth | Plant 1 | Plant 2 | Plant 3 | Act 3 payoff |
|---|---|---|---|---|
| Chalk marks the chosen | the Jungle: "Nobody draws that one" (A1 midpoint, every run) | the Water Tower's mark (A1-3) | Joe's chalked palms (A1-5) | the rent roll in hobo chalk; Joe's palms; the Chalked Palm in the deck |
| A gentleman picks the offered | Lottie: "a gentleman, not the Ragman" (A1-7) | the Gray Homburg (A1-4) | the Peacoat's paymaster (A1-10) | Ashworth in the homburg; the masked gentlemen of the Round and the Dead Cart |
| Silver mirrors are doors | the crates of hand mirrors (A1-4) | Sorkin's soup-kitchen buyer (A1-8) | the Hill Account, signed "C. Ashworth, for the C.I.L." (A2-4) | the Ball's mirror; Ashworth's forty mirrors; the chamber's door |
| The vanished come back washed | the boots under the water tower (A1-3's lead) | the clean floater (A1-5) | Doc's lines about palms (Rest, after Room 9's *Toe Tag*) | Joe in the rain; the Landlord's windows; the last image |
| The lamps are the working | the Butler turns down the study's lamps (A1-2) | the brass lamp pin under the union hall's seats (A2 midpoint's optional, a step name every player reads) | **new:** A2-4's beat 3 line, Augie reading the slip: "The Civic Improvement League. Rich men who like the old lamps." | the Lamplighters; the reading lamps; the black lamp; *lapel_lamp* at the Ball |
| Hale is one man | the three portraits (A2 midpoint, every run), "Family resemblance" | Ostrow's 1889 plate, "Spitting image" (A2-8) | **new:** A2-3's beat 3 line, Hale on the back room's radio (a voice with `bust.hale`): "Harrow endures. Harrow improves. Harrow remembers its own." | "Same hand since 1849"; his intent names Harrow Endures and Harrow Remembers; DEAD AT 71 |
| The tunnel leads to the chamber | the buried safety reports (A2 midpoint, every run) | Pacek's survey (A2-2); Ostrow's bearings (A2-8) | Dunne's twist (A2 boss, every run) | the chamber's plate in both forms shows the spur's open gate under the stair; the Spur form with *survey_read* |

- **Why the two new plants.** The lamps had one Act 2 plant, an optional step's name. Hale's third, "posters and the radio", was never staged: the district plates paint no posters, and no case had a radio.
- **The radio line is Hale's own.** It is the story's line, and it is the line his boss intents are named from, so the payoff is heard as well as seen. A2-3's plate gains a cathedral radio on Rosa's bar.
- **No ghost before the Ball** holds in both documents. Each odd detail carries its cover story, spoken in the scene: family resemblance, graft on a private spur, silver for soup kitchens, and now rich men who like old lamps.

## 2. Flags that cross acts (R4)

### 2.1 Every cross-act read

| Flag | Set in | By | Read in | Effect |
|---|---|---|---|---|
| *letter_found* | Act 1 | either route of A1-2, unless the letter burned | A2-4 | the lead's second line; *The deposit books* starts with 1 |
| | | | A3-4 | A Long Look becomes Hesitate |
| *letter_burned* | Act 1 | the Study's Butler; A1-2 going cold | A3-4 | **restored (R4):** A Long Look becomes Nothing to Hide (2 Grit on himself), rule 139's flag swap. The lead shows "Ashworth's papers burned. He has nothing left to fear." |
| *fire_unanswered* | Act 1 | A1-7 going cold | A3-3 | the lead names Lottie; *The reversed type* starts with 1 |
| *tuesday_taught* | Act 1 | the Jungle's optional | the Reading Room | *Tuesday's marks* +1 |
| *mark_copied* | Act 1 | the Water Tower's optional | the Reading Room | *Tuesday's marks* +1 |
| *joe_named* | Act 1 (and Act 3) | A1-5; the Reading Room's *Page nine* | A3-1 | *Say his name* starts with 3 |
| *lapel_lamp* | Act 2 | the midpoint's optional | the Ball | *Serve the subpoena* starts with 2 |
| *survey_read* | Act 2 | A2-2 | Sluice Gate Nine; Under Crown Hill | the wheel +1; the Spur form |

Act 1's calendar flags (*word_out*, *ragman_paying*) and Act 2's (*coyle_asking*, *dunne_paying*) last the run (rule 103), and no later case reads them. Each act's ordinary cases read only their own act's calendar.

**R4.** Act 3's staging moved Ashworth's read from *letter_burned* (the story's 2 Grit) to *letter_found*'s Hesitate. That left *letter_burned*'s cold write in A1-2 with no reader, and rule 118 would turn A1-2's consequence into "vanishes". `content.test.ts` (`READ_IN_LATER_ACTS`) lists that write as waiting for Act 3's Ashworth case. The two flags never both hold, because the Study sets *letter_found* only when the letter did not burn. So Ashworth reads both: the letter in your hand makes him hesitate, and the letter gone lets him open on Grit. Every entry in that test's list now has its reader.

### 2.2 Every read has a cause the player saw

A cross-act read shows its flag's meaning where it bites: on the reading lead before it is chosen, or as the encounter starts for a cold open or boss (rule 105). Each flag's meaning names the earlier event in words. Checked against `flags.ts` and the two documents:

| Flag | Its meaning names | The cause the player saw |
|---|---|---|
| *letter_found* | "the letter Fritz Haller wanted out of the Ashworth study" | closing A1-2 |
| *letter_burned* | "The Ashworth butler burned the Alderman's papers." | the Butler's meter filling, or A1-2's cold line |
| *fire_unanswered* | "Nobody answered the fire on Tar Street." | A1-7's lead leaving the board, cold |
| *tuesday_taught*, *mark_copied* | Tuesday's marks; the water tower's chalk | an optional step the player filled |
| *joe_named* | "Whistling Joe Mercer" | *Who he was* in the morgue, or *Page nine* |
| *lapel_lamp* | "a brass lamp pin under the union hall's seats" | an optional step the player filled |
| *survey_read* | "the tunnel bends under Crown Hill" | closing A2-2 |

A consequence lead's cold line names only its nearest reader, so A1-7's says the midpoint gains a Goon. Its Act 3 read is a reveal on the reading lead, in the flag's own words, so it is never a hidden cost.

## 3. The difficulty curve (R6, R7)

### 3.1 The deck that arrives, and what it meets

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| **Deck at the act's start** | the starter: 10 cards, no relics, 2 to 2.5 symbols placed a turn | about 18 to 20 cards, 4 or 5 relics (Act 1's three, its boss relic, a Fence one), 6 to 8 upgrades, 3.5 to 4 symbols a turn (measured late Act 1: about 4) | about 24 to 26 cards, 8 to 10 relics, about 12 upgrades, half its offers upgraded (rule 125), 4.5 to 5 symbols a turn (inferred) |
| **HP entering** | 70 | Act 1's exit plus 75% of what is missing (Hard 50%) | the same from Act 2 |
| Regular HP | 18 to 32, mean about 21 | 20 to 40, mean about 29 | 30 to 48, mean about 40; the Hollow Man 90 |
| Regular single hit | 5 to 11 | 8 to 12; the Torpedo 3×4 and growing | 8 to 13; the Crawler 12; Hale's Shadow 16 |
| Ordinary case | 6 to 8 symbols (street 7) | 8 to 10 (street 9), and the Bouncer's or Bookkeeper's +1 | 11 to 13 (street 10 to 12) |
| Symbols asked ÷ symbols a turn at the act's start | about 3, falling to 1.75 as Act 1's deck grows | about 2.4 | about 2.5 |
| Elite | 36 to 44 HP, 6 to 8 symbols and a Defeat | 72 to 84 HP, 10 and a Defeat | 100 to 120 HP, 12 or 13 and a Defeat |
| Boss | the Ragman 140 HP, 12 and a Defeat | Dunne 230 HP, 15 and a Defeat | Hale 280 HP, 20 and a Defeat (16 with *rent_roll_read* and *mirror_broken*) |
| Lint 8 band: normal, elite, boss | 5–12, 9–20, 10–16 | 9–18, 14–28, 16–26 | 10–24, **16**–32, 20–32 |
| Calendar tops (day 5, day 9) | 30, 45 | 40, 55 | 48, 64 |
| Act-on-act HP factor: regular, elite, boss | | ×1.4, ×1.9, ×1.64 | ×1.4, ×1.4, ×1.22 |

### 3.2 What the table shows, and the rulings

- **Ordinary cases rise slowly, as they should.** The case asked divided by the deck's pace goes 2.4 then 2.5. With the enemies' tail, that is the bible's 4 to 5 turns for both later acts (part 1 section 3.3), and longer than the 1.75 of the late Act 1 cases the arriving deck has just been playing. Act 3's jump from 9 to 12 symbols is the deck's growth, not a harder ask. Kept.
- **Regulars rise ×1.4 a step, both steps.** Kept.
- **Elites (R6).** Act 2's ×1.9 was taken against Act 1's elites as committed, which the expert skips as too cheap and which the retune is raising (rulings 22 and 23). The rule for the run is ×1.4 a step, the regulars' factor. So Act 2's 72 to 84 holds if Act 1's retuned elites land near 52 to 60, and moves with them if they do not. Act 3's 100 to 120 is ×1.4 of Act 2's.
- **Bosses (R6).** Hale's HP step is the smallest (×1.22), and that is kept. His case grows most in everything else: symbols ×1.33 (15 to 20), a race that ends in a 70 HP Shadow, and the Landlord's 6 a turn and its Tenants. Raising his HP as well would push the fight past the bible's 9 to 10 turns. The boss is judged by HP, case and pressure together, and that rises about ×1.3.
- **Act 3's elite band floor is 16 (R6).** Act 3 staged it at 14, the same as Act 2, so the act whose elites have 1.4 times the HP had no higher floor. All three Act 3 elites already average 16 or more (17.3, 23, 16), so nothing moves. The normal floor stays at 10: it is set by one grown Block card (Act 2 section 2), and Block grows less than damage between Acts 2 and 3.
- **Every band and top rises act on act.** Floors go 5, 9, 10; normal tops 12, 18, 24; elite 20, 28, 32; boss 16, 26, 32; calendar 30/45, 40/55, 48/64.

### 3.3 The Chalked Palm load (R7)

Act 3 estimated 6 to 8 Chalked Palms by the boss. Counted from its own cases, that is low. Every Lamplighter that lives to its second action chalks once. A Lamplighter is in the first or second wave of the Ball, the Reading Room (two), the Round (two from turn 1), Ashworth's Mirrors (two), Every Death, and four of the eight street cases. From day 5 the calendar adds one to every ordinary first wave. An inferred 1.5 to 2.5 chalks a case, over 8 cases, is 12 to 20 act-long Junk in a 25-card deck. That decides the act by itself, against the owner's "it should still make sense" for a deck the player built.

**R7.** The first Chalked Palm an encounter adds is act-long (rule 145). Every later one in the same encounter is temporary (rule 144) and leaves when it ends. That caps the act-long load at one a case, 8 or fewer by the boss, Act 3's own target. The in-fight clog stays: the Recorder's draw-pile palms still bite in his fight. The build may do it in rule 145's text or in the Chalked Palm's add op. Either is one sentence.

### 3.4 The act transition

| | |
|---|---|
| **Heals** | 5 for the case as it closes (Hard 3; rule 96), then, after the rewards, all missing HP between the acts (Hard 90%), rounded down (rules 101, 133, 186). The heal between acts is not a heal on closing a case, so The Float does not stop it. |
| **Carries** | HP, gold, the deck with every upgrade, relics, and every flag (rule 103). |
| **Leaves** | Act-long cards (rule 145; none exist before Act 3). Leads still open go cold (rule 158), and a consequence no later case reads vanishes (rule 118). |
| **Resets** | Day 1. Four off-duty actions, none before a lead is followed (rule 109). The Fence's visit count. A fresh board. |
| **The player chooses** | 1 of 3 boss relics, and 1 of 3 rares or skip (rule 101). The 100 gold is spent at the next Fence. |

The engine does this in one step (`days.ts` `endDay`, rule 186): the step that answers the boss's last reward choice logs the leads going cold, `actEnded` with the act's closing chosen by the flags then, the heal (an `hp` event, none when nothing is missing), `actStarted` with the next act's name and opening, then day 1 and the cold open. The client plays them in that order, then the cold open, with no office on day 1 (section 4.1; BUILD-WORDS W3).

### 3.5 Act 2's late case (R2)

Act 2 has a late case: the Last Rally, on day 11 (rule 107, `ActDef.lateCase`). Day 11 starts it as day 12 starts the boss: the calendar's flags are set, the leads still open go cold, and the case plays with no board. So Act 2 has nine free days, 2 to 10, and the boss comes the day after the rally.

Every last day a lead can be followed is a day earlier in that act (`leads.ts` `lastFreeDay`):

| | An act with no late case | Act 2 |
|---|---|---|
| The midpoint must be followed by (rule 120) | day 11 | day 10 |
| Hard's first elite must be followed by (rule 132) | day 10 | day 9 |
| A lead's last open day, a follow-up's and a soured lead's, at most | day 11 | day 10 |
| The last day the hot tip brings an elite (rule 187) | day 10 | day 9 |
| The days off still usable are counted to (rule 109) | day 11 | day 10 |

A new lead still arrives on each of days 3 to 10 (rule 114), so a lead that arrives on day 10 is open that day only. A lead that would sour on day 11 vanishes instead (rule 158). The midpoint and Hard's first elite are never due on the same day, since the elite's deadline is the day before the midpoint's. What the lost free day costs is the tuning wave's to measure (story v2 BUILD section 5, questions 4 and 5).

## 4. The acts on screen (R8, R9)

### 4.1 Between a boss and the next act's cold open (R8)

Rule 186 (Her Mark, story v3 7; 2026-12-09, stage 4 wave a):

1. **The boss's last step fills** and the case closes (rule 39); its close types in full.
2. **The rewards screen**, as for any case, with rule 101's boss relic and rare.
3. **The closing cutscene** of the act that ended (`ActDef.closing`), painted panels with a line or two under each, about 3 seconds a panel or a press, Esc to the end.
4. **The heal between acts**, shown as the HP bar filling, with no words.
5. **The act card.** Full-bleed, the next act's painting (`bg/act/2` or `bg/act/3`), with Augie's idle standing in it in the new act's tie colour, laid out like the title screen. It shows a kicker (ACT TWO) and the act's name in display type (BLACK WATER), and no quoted line: the cutscenes carry the twist.
6. **The opening cutscene** of the next act (`ActDef.opening`).
7. **The next act's office**, the act's call its first passage and day 1's cold open its only pin. No fight comes before the player follows it; Rest, Study, the Fence and the map are shut on day 1 (rule 109).
8. **Day 1's case card**, then the cold open's opening tableau, then turn 1.

**Why no line on the card.** The owner: "way too many words". The act card is a title; the closing and opening cutscenes tell the twist in pictures, each line 12 words or fewer. The tie colour is the act's only other change on Augie, and the card is where it is first seen.

### 4.2 The run's end, both ways (R9)

**Won.** *Shut the door* fills in Act 3's boss case.
1. The chamber picture (Act 3 section 3.10 step 1).
2. **No rewards (R9).** Rule 102 is reworded: closing the Act 3 boss's case wins the run, and it pays nothing. A card, gold and a heal after the last fight buy nothing, and a reward screen there is a non-event between the climax and the ending. This closes Act 3's open item 3.
3. The *Ledger* panel, the doorstep (two ways by *dot_willing*), and the last image (two ways by *joe_put_down*), as Act 3 section 3.10 stages them.
4. **The Over screen (won) is Room 9's win.** It shows `panel.ending` and Strand's line with the run count ("Seven tellings, Mr. Sloane. This is the one we'll keep."). The stenographer's shorthand is drawn in code as a line of hobo chalk. Today's won line, Fenn's, moves to the Act 2 act card (R8), because with three acts the Ragman's fall no longer ends a run.

**Lost**, in any act. The Over screen (lost) shows where Augie went down, as today, with AGAIN, FROM THE FOUR DOLLARS. The new run opens on Room 9's scene chosen by the profile (story section 12): *Another Dollar* after a death in Act 2 (which also switches Strand's Act 2 warning, R2), *You Told It Different* after the first death in Act 3, and *Stop Telling It With the Mayor In It* on the third death with Hale seen. Then Act 1's unseen cold open.

## 5. Every archetype, every act (R11)

Hint symbols computed by rule 113 from the staged steps, not copied from the documents.

| Hint | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| boot | Anchor route, Ninth Street, Tar Street, Big Sal (elite), Peacoat (elite) | *Molly B.*, Pour Night (elite) | the Lamplighters' Round, the Athenaeum Choir (elite) |
| lens | Water Tower | Glass Plates, Deacon's Furnace (elite) | **Stop Press (after R11)** |
| lips | Wine Cellar, the Jungle (midpoint), Cable Street (Hard) | Rosa, Union Hall (midpoint) | the Man in the Rain |
| key | Ashworth Study, Clean Pair of Hands | Steward in the Footing, Section Four, Benny (Hard) | Ashworth's Mirrors (elite) |
| book | Gray Homburg, Sorkin | Hill Account | the Reading Room (midpoint), Every Death (Hard) |

**R11.** As staged, Stop Press's steps named book twice (*The reversed type*, *Pull the column*) and lens once, so rule 113 gives book, and Act 3 had no lens lead at all. *Pull the column* now takes key or lens: the quoin key, or finding which slugs are the column. Lens is now named by two steps and book by one, so the hint is lens. Lens over boot keeps Act 3's boot share under the referee's 30% ceiling: a boot here would make it 14 of 46. Every other hint in both documents was recomputed and matches.

Act 3's key and book live in an elite and the midpoint. That is the story's table and is kept: the elite is offered to every run (rule 121), the midpoint is followed by every run (rule 120), and the Shell Game street case is key.

## 6. No act repeats another's mechanism (R10)

Each staged case's one idea, set against the nearest case of another act. The street cases repeat Act 1's eight shapes by design (part 1 section 5: "8 shared, scaled per act"), so they are left out.

| Case | Its one idea | Nearest elsewhere | Verdict |
|---|---|---|---|
| Act 2 cold open | a step whose on-fill takes away the person it was worked on | none | new |
| Union Hall (A2 midpoint) | one talk spend takes half the room off and silences its callers | the Jungle (A1): talk sends the first wave off and brings the bulls | kept: the Jungle's talk pulls the next wave in, the hall's stops it coming |
| A2-2 Steward in the Footing | a caller who refills the room against a talk that empties it | **the Union Hall, identically staged** (same roster, same 10/18/10, same on-fill) | **changed (R10):** the men walk off but the delegate keeps calling, so kill him first and talk once, or talk first and meet the men he calls back. As staged, the on-fill also silenced him, which contradicted the case's own stated idea. |
| A2-3 Rosa | the drinking case; a room that pours | the Jungle Buzzard's bottle; Two Drunks | kept: Rosa is the bottle made a person, the drink pose on a step |
| A2-4 Hill Account | read through a wall (a 40 HP Bouncer) | none | new |
| A2-8 Glass Plates | one job in two steps: develop the plate and guard the line | none | new |
| A2-9 Section Four | a room that hurts less once you work on it | Tar Street (A1): hurts more once you open the door | kept: the inverse is the point |
| A2-5 Deacon's Furnace | a buffer elite: his Sermon grows the whole room, so kill order is the case | **the Athenaeum Choir (A3), staged as "a whole room that grows together: the kill order is the case"** | the Choir changed (below) |
| A2-6 Pour Night | the elite is the race: his own pours fill the meter | the Ashworth Study (A1): the Butler races to burn the letter | kept: the Butler is a regular you kill or Bluff cheaply, Gus is the 80 HP Defeat himself, so the race cannot be bought by a kill |
| A2-7 Benny's Envelope | an old friend pours you a drink before he hits you | the Buzzard's pour | kept: an elite's opener that helps you now and bills you next turn |
| Sluice Gate Nine | the boss raises a level that hurts every turn | Under Crown Hill: the boss fills a meter toward one event | kept: Dunne's water costs every turn and Block answers it; Hale's Long Night costs once, all at once, and three earlier choices of the run defuse it. Same op, different question. |
| The Ball | a step whose name and symbols change under you | the Study's lamps; the Dips' car barn | kept: here the player's own fill causes the Rewrite, and it is the act's turn |
| The Reading Room | a race against lamps lighting in the picture | Sorkin's runner; the Butler | kept: the meter is drawn as the room's own lamps, and its result is a person (a Tenant) |
| A3-1 Man in the Rain | kill the man or say his name, and the ending remembers | Cable Street's *Talk Stanley out* (A1) | kept: Stanley's choice ends with his case, Joe's reaches the last image |
| A3-2 the Round | a room that helps the enemy: the lamp Exposes you until put out | Section Four's Fall | kept: the Fall deals damage, the lamp multiplies theirs |
| A3-3 Stop Press | a step that grows by how long two named men stand | the Bouncer's Bar the Door (A2) | kept, with a binding difference: **the Usher's Hush is always his second action, never his first**, so killing him in time prevents it; the Bouncer's acts on turn 1 and can only be read |
| A3-4 Ashworth's Mirrors | break the thing the enemies come out of | the coal chute (A1 street) | kept: an elite's returning wave tied to a thing in the picture |
| A3-5 the Choir | **changed (R10):** a step that stops a room growing, at a price | the Deacon | *Break the hymn*'s on-fill swaps every Chorister's Hold the Note for Hymnal and Vail's Downbeat for Downbeat, Alone (2 Grit on herself). The room stops growing and starts singing at you. The Deacon's room is answered only by killing, the Choir's by a step. |
| A3-6 Every Death | a fight against the next draw | none | new |
| Under Crown Hill | a meter three different things can stop | Sluice Gate Nine | as above |

The Chorister's committed sample (`act3/enemies.ts`) is unchanged by R10. The swap is the case's, by rule 139.

## 7. Art across both acts (R12)

### 7.1 Merged and deduplicated

| Kind | Act 2 | Act 3 | Merged | What changed |
|---|---|---|---|---|
| New case plates | 9 | 6 | **15** | none; Ashworth's gate is `bg/act/3` under an alias |
| Overlays | | `fx.mirror_door`, `scene.landlord` | **2** | |
| Regular enemies × 3 poses | 8 = 24 | 6 = 18 | **42** | |
| Elites × 3 | 9 | 9 | **18** | |
| Bosses × 5 | 5 | 5 | **10** | |
| People | 7 | 4 | **8** | `person.dot_cloakroom` is Act 2's `person.dot`, now painted holding the black book (R1). `person.trapped_sandhog` is painted into the Section Four plate, as Act 1's truck driver is painted into his. `person.old_sandhog` is the Sandhog's idle at bystander scale (the drifter's precedent) and has no line. Benny at the door is his elite idle. |
| Busts | 6 | 0 | **3** (`bust.ostrow`, `bust.chairman`, `bust.shift_boss`) | `bust.coyle`, `bust.gus` and `bust.dunne` are cut. An enemy's line bubble shows the enemy as drawn (`LineBubble.tsx`), and Act 1 painted no bust for Sal, the Peacoat, the Professor or the Ragman. |
| Panels | | 5 | **5** | |
| **Painted total** | 60 | 49 | **103** | 6 fewer |
| Derived, not painted | 16 tie masks | 3 Shadow poses | **19** | the masks serve both acts |

### 7.2 What reuses Act 1's art

- **District plates:** the Narrows (*Molly B.*), the Cut (the Steward, the Tunnel Mouth, Coffee on the Picket Line), Lantern Row (the Policy Writer, the Bag Man).
- **Act 1 case plates:**
  - Act 2's street: the truck, the wagon, the trolley, the Anchor.
  - Act 3: all eight street plates, the Jungle (the Man in the Rain), the Water Tower (the Round) and the Ashworth study (Ashworth's Mirrors).
  - Act 2 itself: the Bell's floor is used twice (the cold open, Benny's Envelope).
- **Figures:** the Goon (Act 2) and the Sewer Rat (Act 3); `char.chorister`; the busts of Dot, Rosa, Benny, Hale, Strand, Doc, Tuesday, the super, the drifter and the motorman; `bg/act/2` and `bg/act/3` for the act cards; `panel.ball` and `panel.ending`.
- **Every reused plate is shown under its act's grade.** This answers Act 2's open item 6. Act 3 already asks for a lookup-table grade. The same mechanism per act (Act 2's teal and violet, Act 3's chartreuse and plum) makes the trolley in Act 2 read as the same city later, not as a repeat. The client grades stand-ins by act today (`resolve.ts` `recolour`), not painted plates.

### 7.3 Augie's tie (R12)

Story section 2: "dried-blood red, then bottle green, then lamp gold". Augie has 16 painted images: ten poses, and six of them also face left. One tie mask per image is cut by a script that keys the tie's red, checked by eye. The client swaps the hue by act. That means 16 masks made once for both acts, against 32 repaints. Act 2's open item 2 and Act 3's tint note close together.

### 7.4 Paint order, by how many runs see it

1. Act 2's spine: the Bell, the union hall, the sluice gate, the 8 regulars, Dunne, `person.dot`, the three busts.
2. Act 3's spine: the Ball, the Reading Room, Under Crown Hill, the two overlays, the 6 regulars, Hale, `person.hale`, `person.dot_league`, the five panels.
3. The pool cases' plates and people, then the regular elites.
4. Hard-only last: Every Death's plate and Penhallow. Benny's case already reuses the Bell.

An unpainted case plate falls back to its act's painting (`resolve.ts` `plateKeyOf`), and an unpainted figure to its stand-in, so the run is playable end to end before the art is.

## 8. Edits made to the act documents

**Act 2** (`act2-staged.md`, change list item 18):
- the cold open (Strand's voice, Dot with the book, Benny at the door, the last wave uncast);
- A2-2's on-fill;
- A2-3's radio line and plate;
- A2-4's beat 3 line;
- *dunne_paying*'s sentence;
- the act card line;
- Coffee on the Picket Line's opening;
- the art counts;
- the open decisions, each marked ruled.

**Act 3** (`act3-staged.md`, change list item 16):
- Stop Press's *Pull the column*;
- Ashworth's *letter_burned* read;
- the Choir's on-fill;
- the Reading Room's pass and close line;
- the Chalked Palm cap;
- the elite band floor;
- the last boss's pay;
- the act card before day 1;
- `person.dot_cloakroom` merged;
- the open items, each marked ruled.

## 9. The open items of both documents, ruled (R13)

| Item | Ruling |
|---|---|
| Act 2, 1: one cold open and one boss form | **Yes**, for both later acts. `days.ts` already plays `coldOpens[0]` outside Act 1. Act 3's two boss forms stay, because they are the tunnel's payoff. |
| Act 2, 2: Augie's green tie | Masks by script (7.3). |
| Act 2, 3: `meterFilled` for the flood | **Build it.** Without it the water changes once, at full, and the flood's whole idea (a level you watch rise) goes. |
| Act 2, 4: the Act 2 bands | First-pass bands, monotone with the others (3.2). Measured when played. |
| Act 2, 5: the Sandhog never grows | **Kept.** He is answered by talk in every case he is in. Revisit only if measurement shows him held up cheaply. |
| Act 2, 6: Act 1's plates reused by the street | **Kept**, under the act's grade (7.2). |
| Act 3, 1: the Reading Room passed reads no book | **Overruled (R5).** Rule 181 says passing pays "the same rewards", and the model's section 2.3 lists on-close flags among them. Sorkin's case already sets *sorkin_tickets* when passed. Ruling 18 added a consequence to the loud way. It never withheld what cracking gives. So nothing goes to the owner. |
| Act 3, 2: two reads depend on Act 2 | **Closed.** Act 2 sets *lapel_lamp* (the midpoint's optional) and *survey_read* (A2-2). |
| Act 3, 3: the card offer after the last boss | **The last boss pays nothing (R9).** |
| Act 3, 4: every number a guess | Stands. Section 3 checks the shape across the acts, and the gameplay loop measures the expert first. |
| Act 3, 5: the Chalked Palm load | **R7.** |
| Act 3, 6: an Act 3 toast | **Declined.** Act 3's Two Drunks keeps Act 1's crowd standing rounds, so Act 3 already pours once. Drinking's design has Act 2's four pours to measure first. |

## 10. What the build needs, both acts merged

Each item is small. The ones that come from this file are marked **(run)**.

1. **(run)** The act card screen (4.1), and the Over screen's won line moving to Strand (4.2).
2. **(run)** Rule 102 reworded: the last boss's case pays nothing.
3. **(run)** Rule 145, or the Chalked Palm's add: the first an encounter adds is act-long and the rest are temporary.
4. **(run)** Rule 150 widened by one line: the profile may choose Strand's Act 2 warning.
5. **(run)** A grade lookup table per act for painted plates, not only stand-ins.
6. **(run)** The tie-mask script and the client's hue swap by act.
7. `meterFilled`, and a rival drawn as a level (the water, the concrete). From Act 2.
8. New `how` glyphs: `earth` (Act 2) and `reach` (Act 3).
9. Rule 185 and lint 8 per act: `incoming.ts`'s `BAND` and `CALENDAR_TOP` by act, with section 3.1's numbers, Act 3's elite floor 16 included.
10. `BeatDef.panel`, `Place.dark` with a way overlay, an optional step's reward restaging a person, a close condition `defeated`, the ending as data, and a plate alias (`bg/case/ashworths_gate`). From Act 3.
11. Counts tests for Acts 2 and 3. The Chorister test's numbers change. `content.test.ts`'s `READ_IN_LATER_ACTS` empties as the readers land, *letter_burned* included (R4).
