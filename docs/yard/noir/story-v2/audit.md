# Four Dollars: the story and its pieces as they stand

The story, the seams between acts, Act 2's flood, the art that stands for more than one person, the optional steps, and the parts a cutscene can be built from, as of 2026-12-06. The owner's direction is BRIEF 5.14.

**Sources.** `yard-hub` at `61d32d09`, the three-act build the owner played: `yard/packages/content-noir/src`, `yard/packages/core/src/run`, `yard/packages/client/src`, `docs/yard/noir/bible` (`02-story.md`, `acts/run-whole.md`, `acts/act2-staged.md`, `acts/act3-staged.md`, `hub/office-and-city.md`). `yard-core2` at `5b18dbed`, Act 1's retune: the same Act 1 cases and words, Act 1 only, no city or story layer. The art that ships is `art-runs/yard-noir/final/B` in this worktree, with `manifest.json`. A path below is in `yard-hub` unless it says otherwise; `content/` means `yard/packages/content-noir/src/`.

**Summary.**

- **The run is held together by an object, not by a villain.** Dot's little black book passes from a gentleman to Dot, to the Ragman, to "the Dunne people", back to Dot, and up the Hill. No one finances the three bosses. Money flows up to the Hill instead: the Ragman's silver is sold to "a charity", Coyle pays "the Hill", and only the subway dig is paid for by City Hall.
- **Each boss is explained after the fight.** The player learns why the Ragman mattered from his dying words, and why Dunne mattered from his drowned payroll book. Before the fight, the reason is one line on the case card.
- **The owner's account differs from the build on five points.** Who Dot is, who the Act 2 boss is, where the mayor stands, who the last villain is, and who serves the subpoena. Section 1.2 sets the two side by side.
- **Between acts the player gets a reward screen, a 6-second typed passage and a 3-second card, then a fight.** The heal is 75% of missing HP on Regular and 50% on Hard.
- **Every enemy kind but one has a painting of its own.** The Ragman's runner wears the Pickpocket's. The reuse the owner saw comes from three places:
  - one painting shown under many names (85 cast names on 20 paintings);
  - a few people standing on another person's picture;
  - Dot painted three ways, two of which look like other people. Her Act 3 coat is the Lamplighters' lilac.
- **Twelve optional steps exist.** Six set a flag, and four of those flags pay off an act or two later or not at all. Each step's tooltip ends with "The case never needs it." The wiki writes "Nothing in the game reads it yet." for a flag with no reader.
- **The ritual already exists as mechanics, but nothing presents it.** Seven things a run can do bend the last fight, and a run carries two to five of them. None of them is shown as a thing found, and the mirror is a door Augie shuts, not one he opens.

---

## 1. The story today

### 1.1 The plot as the content tells it

**Act 1, The Pruitt Girl.**

- **Premise.** Harrow, 1931. Ida Pruitt pays Augie Sloane, an ex-cop, four dollars to find her daughter Dot, 19, eleven days gone (`content/story/channels.ts`, the intro's four panels). Dot is a pickpocket who lifted a little black book off a gentleman slumming on Fulton Street. The Flats belong to the Ragman, Silas Fenn, through debt. Big Sal collects for him and keeps his books.
- **What the cases turn up.**
  - Ashworth's house: the Ashworths' maid is in debt to Fritz Haller, who wants a letter about silver going up the Hill.
  - A chalk mark on the Kessler water tower, "a door with a man in it". Men who slept under the tower vanished and left their boots.
  - A gentleman in a gray homburg chalked the tower from a Packard with a city plate.
  - Crates of silver plate and hand mirrors, consigned "C.I.L., by hand".
  - A drowned man with chalked palms, whom Doc names Whistling Joe Mercer.
  - Sorkin's pawn tickets: the Ragman's silver goes to "a charity" that "melts it down for soup kitchens".
  - From Lottie Brandt at the Tar Street fire: Dot feared "a gentleman, not the Ragman".
- **The elites.**
  - Big Sal: Ida is in his ledger, nine dollars behind.
  - The Peacoat: a gray homburg paid him for a clerk's notes on men who go missing from the jungle.
  - The Professor's pickpocket school: Stanley, 19.
- **The midpoint, under the Viaduct.** Dot's bedroll holds lockpicks and a train ticket west she never used. Old Tuesday says, "She drew a mark on my pillar. One I never taught her."
- **The boss.** The Ragman's loft, in one of three forms. He dies.
- **The twist, told in the boss's closing passage.** "Dot had traded him the black book for a train ticket west. He'd sold the book to the Dunne people from the Cut, and told them where she slept." (`content/story/act1.ts:19-23`)

**Act 2, Dry Work.**

- **The call.** Rosa Quill telephones: Dot checks coats at Leland Coyle's Gilded Bell, and the police raid it tonight. Dot slips out of the raid holding the black book, which she has lifted back out of a coat. Nobody sees whose.
- **The setting.** The act follows Prohibition rye into the city's subway dig, the Crown Line.
  - Coyle ("the Deacon") runs the rye.
  - Harlan Dunne bosses Sandhogs Local 12 ("Union business, Sloane. Members only."). The bible has him running Coyle's liquor through the tunnels and skimming the dig's money (`02-story.md` §5). On screen the rye rides the dig in crates stenciled CROWN LINE and Dunne's men stand along the union hall's walls, but neither the liquor nor the money is ever said of him.
  - The shop steward Walt Pacek vanished after filing a report that the tunnel runs "the wrong way".
  - Emil Ostrow's glass plates put the tunnel's bearings under Crown Hill.
  - Section Four caves in, and "the company" calls it an act of God.
  - Coyle's Friday silver is signed for "C. Ashworth, for the C.I.L."
  - Three portraits of Mayor Hale hang over the union hall: "Family resemblance."
- **The midpoint.** Local 12 votes on walking out, with Dunne's men along the walls.
- **The boss.** Dunne opens Sluice Gate Nine to drown his books, and drowns.
- **The twist.** "The dig's money came from City Hall. The tunnel bends under Crown Hill, to no station. Dot has walked up the Hill to sell the book back." (`content/act2/spine.ts:184`)

**Act 3, The Long Night.**

- **The call.** "A Treasury man left a subpoena for Mayor Hale on my desk" (`content/story/act3.ts:216`).
- **The Ball.** Serving the subpoena at the Civic Improvement Ball makes the chandeliers die and a gilt mirror open. Something steps out of it.
- **The truth.** The League, Harrow's aldermen, judges and bankers, pays rent to the Landlord, a thing behind a silver mirror under Crown Hill, in people nobody looks for. The black book is the rent roll, written in hobo chalk. Hale is one man and has been since 1849.
- **The midpoint, the Athenaeum's reading room.** Augie and Dot read the book. Page eleven is Dot. She takes a gentleman's arm and goes up the Hill.
- **The cases.** Joe Mercer standing in the rain; a new League gas lamp at the Kessler yards; eleven paupers' obituaries set a day early; Ashworth's forty mirrors; the choir's forty-first voice; the Recorder's Octobers, all in one hand.
- **The boss, Under Crown Hill.** Hale with the Long Night meter, the Landlord as the room, and Dot on the dais in a League coat.
- **The ending.** The *Ledger*'s headline (HALE DEAD AT 71); Ida's doorstep, two ways; the last image under the Viaduct, two ways; then Room 9's win.

### 1.2 The owner's account beside what exists

| | The owner (BRIEF 5.14) | What exists |
|---|---|---|
| **What joins the acts** | One villain behind all three, who bankrolls the other two bosses; each boss runs a piece of the city for him. | The black book joins them. Nobody bankrolls the Ragman, and money flows up from him: his silver goes to the C.I.L. ("a charity", A1-8; "C.I.L., by hand", A1-4), and Coyle pays the Hill (A2-4). City Hall pays for the dig (the Act 2 twist), so Hale does stand behind Dunne's money. The Ragman is never named after Act 2's act card. |
| **Act 1's theme** | Debt. Families who can't pay give their children to the Ragman; "if they're lucky they get trained to be pickpockets". | Debt is there: the Ragman owns the Flats, and Ida is nine dollars behind in Big Sal's ledger. A pickpocket school exists (the Professor, a Hard-only elite), but its pupils are adults. The bible rules "Every character in the game is an adult" (`02-story.md` §0, §15 "Minors"). No child is given for a debt. |
| **The Ragman's notebook** | Snatched in the boss fight. It holds the victims' names and occult writing that "hurts to look at". Augie burns it with his lighter in a short scene. | The Ragman has a ledger chained to his wrist (steps *Read the debts*, *Dot's page*, *The ledger's last page*, *The tickets*). Nothing in it is occult, and nothing burns. The occult book is Dot's black book, and the game says it cannot be burned: Dot's opening line in the Reading Room is "Can't read it. Can't burn it. You read it, mister." Act 3 needs it twice, in the midpoint and in the boss's *Read the working backwards*. |
| **The occult** | Teased from Act 1, then overt in Act 3. | Deliberately kept hidden: "Nothing supernatural appears on screen before the Act 3 cold open" (`02-story.md` §0). Seven truths are each planted three times, with an innocent explanation said in the scene (`02-story.md` §6; `acts/run-whole.md` §1.5). Examples: the water-tower chalk, the crates of mirrors, Joe's chalked palms, Tuesday's mark, the three Hales ("Family resemblance"), the brass lamp pin, the tunnel to no station. |
| **Act 2's world** | Mine owners exploit their workers; workers in dire poverty borrow from the Ragman; the unions are "the good guys, mostly". | It is a subway dig, not a mine. The union's boss, Dunne, is the villain. The honest Sandhogs are leaned on and can be talked home. The owners exist only as "the company" in Section Four's lead. No worker borrows from the Ragman, and Act 2 never goes to the Flats. |
| **Who brings Augie into Act 2** | "Could always be Dot asking for your help." | Rosa telephones (`content/story/act2.ts:229`). Dot says one line in the cold open and runs. |
| **The Union Hall** | Comes near the end of the act and leads straight into the boss. Strikebreakers are there, and the union is trying to get its candidate elected. | It is the midpoint: the lead arrives on day 4 and must be followed by day 11. The vote is on walking out, with Dunne's men on the walls. There is no election and no candidate. Scabs appear only in a street case, Coffee on the Picket Line. |
| **Something down the mines** | Miners "not right in the head", "digging too deep for occult artifacts". | The tunnel "bends under Crown Hill, to no station", and Act 3's Spur is its end. Everyone in Act 2 is ordinary. |
| **The Act 2 boss** | "This should probably be the mayor." He looks like a man, has an amphibious status, and the flood doesn't hurt him. Everyone else the water spares wears an old diving suit. | Harlan Dunne, the union boss, in a green three-piece suit over hip waders with a valve key. The flood hurts only Augie (section 3.1), so nothing marks Dunne as odd. Statuses are a closed set of four (`core/src/statuses.ts:1-6`): an "amphibious" status would be an engine change. |
| **The mayor** | Act 2's boss. A cutscene shows Augie taking him out. | Mayor Ambrose Hale is Act 3's boss. He is on every wall in the intro and on the union hall's walls, speaks on the radio in A2-3, appears in Ostrow's 1889 plate, stands at the Ball, and his hand is in the Recorder's books. |
| **Dot** | A recurring ally who asks Augie for help. She knows the courts: "file a civil subpoena so we can do discovery ... I have a case against him from way back at the beginning of the game ... do it by the books." | Dot is the missing girl: Ida's daughter, a 19-year-old red-haired pickpocket. Act 1 shows only her traces. In Act 2 she appears once, says one line and is gone. In Act 3 she reads the book with Augie, goes over to the League, and is talked down off the dais, or not. Nobody in the run brings a case to court. |
| **The subpoena** | Dot's civil suit, built from evidence gathered over the run. Serving the papers opens Act 3. | A Treasury man's subpoena for Hale, left on Augie's desk. Serving it at the Ball opens Act 3 and the occult, which matches the owner's beat. No case stands behind it, the Treasury man is never seen, and nothing the run found goes into it. |
| **The last villain** | An unnamed "puppet master". He financed the mayor's campaign, uses some of the Ragman's children as sacrifices, and stops hiding by going behind the mirror. | The role is split. Hale is the boss and the face; his campaign has no financier. The League is a body of men: Ashworth in the gray homburg, who chose whom to take and whose book Dot stole (this is in the bible, `run-whole.md` §1.2, never on screen); Vail; Penhallow. The Landlord is a thing, not a person, named on screen only as the Scene's label and in Augie's last line. |
| **The mirror** | The villain goes behind it. The run's ritual opens it so Augie can confront him. | At the Ball the mirror opens by itself and Tenants come out. At the boss, Augie fights Hale in front of the mirror and closes it (*Shut the door*). Nobody goes behind it. |
| **The ritual** | About every other case yields a component (a bell, a candle, a line of the chant, a book), elites more often, three or four by the end; at the mirror Augie uses this run's. | No component exists as an object or a word. The same structure does exist in the boss's levers: seven things change the last fight (section 6.4). A run carries two to five of them. None is presented as something found or used. |
| **Between acts** | Cutscenes that close one act and motivate the next, a full or near-full heal, and no forced fight. | A typed passage and a one-line act card, a 75% (Hard 50%) heal, and the cold open's fight (section 2.1). |

### 1.3 The cast

"Motive on screen" asks whether a player can read, in the game's own words, why the character does what they do.

| Who | Who they are and what they want | Where they appear | Motive on screen |
|---|---|---|---|
| **Augie Sloane** | An ex-detective sergeant who testified against his captain. He wants to earn the four dollars. | Every case; tells every passage in the first person. | Yes: the four dollars and Dot. The bible's "one honest act still counts" is not on screen. |
| **Dot Pruitt** | 19, a red-haired pickpocket. She stole the gentleman's book, traded it for a ticket west she never used, took it back, tried to sell it on the Hill, and then took the League's arm rather than be its rent. | Intro panel 3 (a photograph). Act 1: traces in four cases. Act 2: the cold open (figure and line). Act 3: the Reading Room (bust, opening and line), the boss's dais (League coat, line), the optional *Talk Dot down*, the doorstep panel. | Partly. "Nobody looks for girls like me" and "I won't be taken" carry her Act 3 turn. Why she never used the ticket, how she got the book back, and what selling it was for are never said. |
| **Ida Pruitt** | A laundress who paid four dollars that she raised by pawning her wedding band. She wants Dot home. | Intro panel 2; the "Ida on the landing" channel (A1-7); A1-8B; Big Sal's ledger; the doorstep panels; Room 9's *Another Dollar*. | Yes. |
| **Old Tuesday** | Keeps the chalk and the fire under the Kessler Viaduct, and wants the jungle left alone. | Act 1: the midpoint, A1-3's lead, the Act 1 Coffee in the Jungle, the chalk channel. Act 3: the Man in the Rain, the Act 3 Coffee in the Jungle, the chalk channel, the last image. Absent from Act 2 by design. | Yes, in small lines: "Nobody draws that one", "That one's square". |
| **Lt. Abel Strand** | The Room 9 interrogator to whom every run is told. | Act 2 cold open's opening voice: "Raid at midnight, Sloane. Be somewhere else." After a death in Act 2 the line becomes "...And stay out of the Cut." Room 9. | No. Why he warns Augie off is never said. |
| **Rosa Quill** | Bartender at the Gilded Bell. "I sell drinks and I sell what I hear." | Act 2: the call, the cold open's closing passage, A2-3, A2-3B, the Raid Wagon, the Fence, the "rosa" channel. Act 3: the Fence. | Partly: she trades in what she hears. Why she rings Augie about Dot is never said. |
| **Doc Hennessy** | The morgue attendant. He wants names for the nameless dead. | A1-5 (a voice); the toe-tag channel in all three acts; Rest in Acts 2 and 3; A3-6's arrival; the Act 3 Dead Cart's passage; Room 9's *Toe Tag*; the morgue's keeper on the map. | Yes (A1-5's lead). |
| **Sgt. Benny Lusk** | Augie's old partner, on the take. | A1-10's lead text; Act 2 cold open as a bystander at the door with no line; A2-7, a Hard-only elite ("Three kids, Augie."). Room 9's scene 5 never plays: `eligible: () => false` (`client/src/run/Room9.tsx`). | Partly. He is bought, but who paid for the envelope with Augie's name on it is never said. |
| **Mayor Ambrose Hale** | One man since 1849, who keeps Harrow standing by paying the Landlord its rent in people. | Intro panel 1; the union hall portraits; A2-3's radio; A2-8's plate; the Ball (figure and line); A3-6's line; the boss; the *Ledger* panel. | At the boss: "Harrow endures, Mr. Sloane. Somebody always pays the rent." |
| **The Ragman (Silas Fenn)** | Owns the Flats through debt. He sold Dot's book and her hiding place. | Act 1 lead texts and passages: the "cousins" in her room, the lawyer at night court, the runner, Big Sal. From day 9: "The Ragman is paying for Augie Sloane's teeth". The boss in three forms. Act 2's card. The name "Fenn" appears once, in his death passage. | Only after his death. Before the fight he is the man who owns the Flats; why he matters to Dot is in his closing passage. |
| **Alderman Corwin Ashworth** | The gentleman in the gray homburg: the League's chooser, the man Dot robbed, and the signer of the C.I.L.'s account. | Act 1: the maid's and the study's master, the letter, the brass-lamp cufflink, and (unnamed) the homburg at the water tower, the Packard, and the Peacoat's paymaster. Act 2: the Hill account's signature. Act 3: an elite. | Barely: "It doesn't show the room. It shows the rent." That Dot robbed him is never said, and that he is the homburg is said only in A3-4's lead text. |
| **Big Sal** | The Ragman's collector on Tar Street. | Act 1's early elite. | Yes. |
| **The Peacoat** | A sailor paid to rob the *Ledger*'s night clerk. | Act 1's late elite. | Yes: a gray homburg paid him. |
| **The Professor, Stanley Kowalczyk** | A thieves' school, and a 19-year-old boxer kept in it. | Act 1's Hard-only elite; Mrs. Kowalczyk at the office door. | Yes. |
| **Abe Sorkin** | A pawnbroker who writes everything down and denies everything. | A1-8 and A1-8B; the Act 1 Fence; A3-4's arrival (his pawn ticket for forty mirrors). | Yes. |
| **Bridget, Fritz Haller, the housekeeper, the butler** | The Ashworth household thread: a maid in debt, the man she owes, a servant who lets Augie in, a servant who burns the papers. | A1-1 and A1-2. Haller, June, Leon and Stanley return as the Ragman's Debtors. | Yes. |
| **June Lacey, Leon Hatch** | A witness who saw Dot run, and the pimp the Nightbird whistles in. | Night Court; the Debtors. | June, yes. Leon is a fight. |
| **Lottie Brandt** | Dot's last friend still speaking to Ida. | A1-7, and A3-3's add if her fire went unanswered. | Yes. |
| **Leland Coyle** | Bootlegger and owner of the Bell, burning his books before the Treasury comes. | Act 2 lead texts, the office window (his car), the Act 2 calendar ("Coyle's people are asking"), the early elite. | Yes. |
| **Harlan Dunne** | Boss of Local 12. The bible has him running Coyle's rye through the dig. | Act 2: the union hall ("Dunne's men"), A2-2 and A2-8, the $50 on Augie's head from day 9, the boss. Named in Act 1's twist. Never mentioned in Act 3. | Partly: he drowns "his books". His link to Hale ("Dunne used Dot's book to squeeze the mayor", `02-story.md` §5) is on no screen. |
| **Gus Vukovich** | Pours concrete over men who talked to the Treasury. | Act 2's late elite. | Yes. |
| **Walt Pacek, Emil Ostrow** | A dead steward and the city's tunnel photographer. | A2-2's lead; A2-8. | Yes. |
| **The chairman, the shift boss, the old sandhog** | The union hall's chair; Section Four's foreman; a striker at his coffee barrel. | The midpoint; A2-9; a street case. | Yes. |
| **The Treasury man** | Phones in A2-5's tip; leaves the subpoena that opens Act 3. | Two passages. No face and no name. | No. |
| **Honoria Vail, Recorder Penhallow** | The League's choirmistress and the County Recorder. | Act 3's late and Hard-only elites. | Thin: lines in the fight. |
| **The night porter** | The Athenaeum's servant. He brings Dot's word, fights as an Usher in the Reading Room, and lets Augie into Study. | Act 3's midpoint arrival, the midpoint, and Act 3 Study. After *rent_roll_read*, "A new night porter". | Partly. |
| **The Landlord** | The thing behind the mirror. | The Scene's label in the boss case, and Augie's line "Rent's paid, Landlord." | No. |
| **Street voices** | The landlady, the desk sergeant, the brakeman, the vendor, the super, the drifter, the driver, the motorman, Mrs. Daly, Feld the cobbler, the widow. | One or two passages each. The super, the drifter, the driver and the motorman recur across acts (section 4.3). | Yes, within their own case. |

### 1.4 What a player is told: three runs

Each run below is a plausible path through the board: a cold open, the midpoint, four to six cases and the boss in each act. The facts are the ones the screen shows: the case card's opening, lines in the fight, the closing passage, the lead texts and their one-line hooks, flag meanings shown on leads, and the act card. Text that goes only to the log is marked *(log)*.

#### Run A, the chalk (Regular)

| Act | Cases | What the player now knows | Why the boss must fall, as the player knows it |
|---|---|---|---|
| 1 | Fulton Street at Dawn; Chalk on the Water Tower (copy the mark); The Gray Homburg; A Clean Pair of Hands; the Jungle (learn the marks); Sorkin (cracked fast, the runner stopped); Twelve Dollars and a Watch; Two Drunks Swinging; **Sorkin's Vault** | Dot lifted a little black book off a gentleman, and every fence wants it. Men vanish from under a chalked water tower. A gray homburg chalked it from a Packard with a city plate. Crates of silver mirrors are consigned "C.I.L., by hand". The drowned man with chalked palms is Joe Mercer. Dot never used her ticket west. Tuesday: "One I never taught her." The silver goes to "a charity", and the Ragman's vault is under his loft. The Peacoat was paid by a gray homburg for notes on missing men. | Sorkin's tickets point at the vault. The Ragman's people asked after the dead man's coat (A1-5's lead), and from day 9 he pays for Augie's teeth. Nothing ties him to Dot until he dies: "Dot had traded him the black book ... He'd sold the book to the Dunne people from the Cut, and told them where she slept." |
| 2 | Last Call at the Gilded Bell; The Steward in the Footing; Glass Plates; Crates Off the *Molly B.*; Union Hall (the lamp pin); The Deacon's Furnace; Rye on the Trolley; **Sluice Gate Nine** | Dot had the book back and is gone again. The tunnel bends under Crown Hill to no station; Ostrow's plates agree. "Eighteen eighty-nine. The mayor's grandfather. Spitting image." The rye crates are stenciled CROWN LINE. Three Hales: "Family resemblance." Coyle's pages: "rye down the Crown Line, money back up the Hill". | From day 9 every lead card reads "Dunne thinks Augie Sloane has the book, and has put fifty dollars on his head." The card's opening: "Dunne opened Sluice Gate Nine to drown his books." The tie to Dot is Act 1's "Dunne people". |
| 3 | The Civic Improvement Ball; The Man in the Rain (named, so he walks off); the Reading Room (marks +2, page nine); Ashworth's Mirrors; Stop Press; The Last Car; **The Spur** | The mirror opens. Joe walks off toward Tuesday's fire. The book is the League's rent roll in hobo chalk, and page eleven is Dot's. A gentleman walked her up the Hill *(log)*. Ashworth wears a gray homburg (A3-4's lead): this run can join him to the Packard, the chalk and the Peacoat's pay. "It doesn't show the room. It shows the rent." Eleven paupers' names pulled from the press. | Dot is on Hale's dais. The run's levers: the Spur form, *rent_roll_read*, *mirror_broken*, *column_pulled*, and *Talk Dot down* if filled. |

#### Run B, the street (Regular, fights often)

| Act | Cases | What the player now knows | Why the boss must fall |
|---|---|---|---|
| 1 | Somebody's Been in Her Room; Ninth Street Shakedown; Rats in the Coal Cellar; the Jungle (Tar Street went cold first: a Goon joins it); Big Sal's Back Office; The Shell Game; Two Drunks Swinging; **The Ledger Cage** | The "cousins" who searched Dot's room were the Ragman's. Dot kept a train schedule with one line underlined, and never used the ticket. Ida is nine dollars behind in Sal's ledger, and Augie tears the page out. Tuesday's unknown mark. **The black book is never mentioned until the boss's closing passage.** | "Every debt in the Flats was written down in the Ragman's loft. I went up to read mine." His men searched Dot's room, and Ida owes his collector. |
| 2 | Last Call; Rosa Hears Things; Crates Off the *Molly B.*; The Raid Wagon; Union Hall (passed by fighting); The Wake at the Anchor; Pour Night; **Sluice Gate Nine** | Somebody pays for the tunnel twice. Hale on the radio: "Harrow endures. Harrow improves. Harrow remembers its own." CROWN LINE rye. Three Hales. Gus pours men into footings. | Act 1's "Dunne people", Dunne's men, the $50, and "to drown his books". The tunnel under Crown Hill is first heard in Dunne's closing passage. |
| 3 | The Ball; The Lamplighters' Round; Two Drunks Swinging; the Reading Room (passed); The Dead Cart; The Athenaeum Choir; Rats in the Coal Cellar; **The Long Stair** | The mirror. The League's new lamp. "League pays a dollar a body." The rent roll, page eleven. The forty-first voice. Something "long and white" going back toward the Cut. **Ashworth, Joe Mercer and the C.I.L.'s full name are never shown, except in the Ball's title.** | Dot on the dais. Levers: *rent_roll_read*, *hymn_broken*. |

#### Run C, the house (Hard)

| Act | Cases | What the player now knows | Why the boss must fall |
|---|---|---|---|
| 1 | Night Court; Down in the Wine Cellar; Her Employer's Letter by the Ashworth Study (cufflink, letter found); Smoke Over Tar Street; the Jungle; Sorkin (passed by fighting, so the Ragman is warned); The School on Cable Street; Big Sal's Back Office; **The Roofs** | Dot ran from "a gentleman in a good coat". The letter in Ashworth's hand is about silver going up the Hill every Friday. The cufflink is "a little brass lamp". Lottie: "a gentleman, not the Ragman". The noise at Sorkin's "carried uptown". Stanley rides home. **No black book until the boss.** | "Somebody had warned the Ragman." The cufflink makes his first move a Hesitate. |
| 2 | Last Call; The Hill Account (the letter gives +1: "Ashworth's letter ... said silver up the Hill too"); Section Four went cold; Union Hall (the cave-in unanswered, so nobody goes home; the lamp pin); Rosa Hears Things; Benny's Envelope; **Sluice Gate Nine** | "C. Ashworth, for the C.I.L. The Civic Improvement League. Rich men who like the old lamps." The payroll twice. Benny: "Three kids, Augie." | As in Run B. |
| 3 | The Ball (the lamp pin: the doorman bows him in); Stop Press; the Reading Room; Every Death in Harrow; Ashworth's Mirrors (the letter makes him hesitate); The Man in the Rain (unnamed, so put down); **The Long Stair** | "Same hand since 1849. Ambrose Hale, every October." Ashworth's mirrors. The rent roll. Joe, put down without a name. | Dot on the dais. Levers: *rent_roll_read*, *column_pulled*, *october_struck*, *mirror_broken*. The last image is "alone" (*joe_put_down*). |

### 1.5 What the three runs show

- **Every run is told the same skeleton.** Dot is missing; the Jungle; the Ragman's twist when he dies; Act 2's card; Dot at the Bell with the book; the three Hales; Dunne's twist; the Ball's mirror; page eleven; Hale with Dot on the dais. The variable cases add texture and plants, never the reason to fight a boss.
- **Each boss is explained after it falls.** Before the fight, each case card gives one sentence of why: "I went up to read mine." "To drown his books." Dot on the dais is the only boss reason a player brings into the fight.
- **Two of three Act 1 runs never hear of the black book before the Ragman dies.** Only the Fulton Street cold open names it. Night Court and Her Room do not.
- **No run is shown, on any screen:**
  - that Ashworth is the man Dot robbed (a player can only infer it from the gray homburg);
  - why Dot never used the ticket;
  - how she got the book back;
  - that Dunne squeezed the mayor with it;
  - who the Treasury man is;
  - what the Landlord is;
  - that the Ragman, Dunne and Hale answer to anyone.
- **Pieces that already carry one of the owner's beats.** These can be kept when the story is rewritten.
  - Ida in the Ragman's debt (Big Sal's ledger).
  - A pickpocket school (the Professor).
  - The Ragman's ledger with the run's own people in it (the Debtors wear the faces of June, Leon, Haller and Stanley).
  - Honest workers who can be talked off the fight, and a union vote (the Sandhogs, the midpoint).
  - A company that calls a cave-in an act of God (A2-9).
  - Digging somewhere a tunnel should not go (the tunnel to no station).
  - City Hall's money behind the Act 2 villain.
  - Chalk, mirrors and chalked palms as Act 1's teases.
  - Dot's book as evidence held "from way back at the beginning".
  - A boss fight that reads what the run did (section 6.4).

---

## 2. The seams

### 2.1 From a boss to the next act, today

| # | What happens | Where |
|---|---|---|
| 1 | The boss's last step fills and the case closes (rule 39). | `core/src/engine` |
| 2 | The case's `onClose` runs. Act 2's twist goes to the log as `told`; Act 1's boss has no `told`. | `core/src/run/rewards.ts:196-206`; `content/act2/spine.ts:184` |
| 3 | Heal 5 HP (Hard 3) for the case, then 100 gold. | `rewards.ts:216`; `content/economy.ts:12,15` |
| 4 | Heal 75% of missing HP (Hard 50%), rounded down. Ending the Ragman at 30 of 70: Regular +5, then +26, for 61; Hard +3, then +18, for 51. | `rewards.ts:235`; `core/src/run/difficulty.ts:98`; `economy.ts:13` |
| 5 | The reward screen: a boss relic, 1 of 3, then a card, 1 of 3 at the boss tier (rares only, rule 124). | `rewards.ts:236-238` |
| 6 | The last pick ends the day. Open leads go cold, the act advances, the day becomes 1, `actStarted` is emitted, off-duty actions and the Fence's visits reset, act-long cards leave. | `core/src/run/days.ts:70-92` |
| 7 | Day 1 plays the next act's cold open at once. | `days.ts:59` |
| 8 | On screen, the boss's closing passage is typed over the boss's place for 6 s, because the next screen is a fight. Act 1: "Fenn died laughing in his rags. Dot had traded him the black book ..." Act 2: "Dunne went under with his valve key ... Dot had walked up the Hill to sell the book back." | `client/src/shared/session/session.ts:263`; `client/src/shared/timeline/durations.ts:172`; `client/src/run/hub/Close.tsx`; `content/story/act1.ts:19-23`, `act2.ts:160-164` |
| 9 | The act card, 3.2 s or a press: `bg/act/N` full bleed with Augie standing, a kicker (ACT TWO), the act's name, and one quoted line. Act 2: Fenn's "That book ain't worth what they paid. Somebody up the Hill wants it back bad." Act 3: "Dot has walked up the Hill to sell the book back.", which repeats the last sentence the player just read. | `client/src/run/ActCard.tsx`; `client/src/shared/app/store.ts:711`; `durations.ts:131`; `content/acts.ts:45,59` |
| 10 | Day 1's case card, carrying the act's call. Act 2: Rosa's telephone. Act 3: the Treasury man's subpoena. | `client/src/run/CaseCard.tsx:74`; `content/story/act2.ts:229`, `act3.ts:216` |
| 11 | Turn 1 of Last Call at the Gilded Bell, or of The Civic Improvement Ball. | |

The hub design puts the next act's office between the act card and the cold open's card (`docs/yard/noir/bible/hub/office-and-city.md` §1.1, §1.5). The build skips it: the step that ends the act lands on an encounter, so no office or map is shown. After the last boss the run pays nothing, and the ending plays (section 6.3).

**What the owner's change touches.**

- **The cold open.** "No forced fight" changes day 1 (`days.ts:59`, rules 107 and 150): the next act would open in the office, with the call as a passage and the cold open as the day's first lead or a scene.
- **The heal.** "Full or near-full" changes `bossHealMissing` (`economy.ts:13`, rules 101 and 133). Acts 2 and 3 were sized on the 75% heal (`acts/run-whole.md` §3.4), so they need measuring again.
- **The cutscenes.** These need a home between steps 5 and 10: a closing scene for the act that ended, and a scene that motivates the next (section 6.5).

### 2.2 Where Study, Rest and the Fence live

| Day off | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| **Rest** (heal 30% of max HP) | The cot in the office. Line: "I slept on the cot under the map, with my shoes on." | Doc's morgue, the Narrows. "Doc lent me a slab in the cold room. Nobody looks for a man there." Doc can pass a lead on: "Doc had a toe tag with news on it." | Doc's morgue, the same line. |
| **Study** (upgrade 2) | The desk lamp in the office (`duty/study`). "A pot of coffee, the notebook, and the lamp until two." | The Public Library, Lantern Row (`dayoff/library`). "The Public Library keeps the dig's contracts in the basement, by a kettle." | The Athenaeum's reading room (`bg/case/the_reading_room`). "The night porter let me into the reading room. The lamps lit themselves at six." After *rent_roll_read*: "A new night porter let me into the reading room. He didn't ask my name." |
| **The Fence** | Sorkin's pawnshop counter (`shop/pawnshop`). | The Gilded Bell, Rosa (`shop/gilded_bell`). | The Gilded Bell. "The Hill drinks here now. They tip in silver." |

Data: `content/city/harrow.ts:60-92` (`acts[n].rest`, `.study`, `.fence`), `content/story/act1.ts:256-265`, `act2.ts:212-224`, `act3.ts:194-211`, `client/src/run/Study.tsx:28` (`STUDY_ROOM`), `client/src/run/Rest.tsx:23-28`. The design's reasons for the moves are in `office-and-city.md` §2 ("Act 2 ... Rest moves to Doc's (story reason: the stairs are watched)"; "Act 3 ... Study moves to the Athenaeum") and §5. The owner's "the study in the city and the doctor in the city" are Acts 2 and 3's library, Athenaeum and morgue.

### 2.3 What moving Study and Rest into the office touches

- **Data.** Set `rest: "cot"` and `study: "desk"` for Acts 2 and 3 in `content/city/harrow.ts:78-79,89-90`. `dayOffBuilding` (`harrow.ts`, end) then returns the office, and `telling.ts` `placeOf` follows.
- **The office.** The cot and desk-lamp hotspots already exist and show whenever an act's rest is `"cot"` and its study is `"desk"` (`client/src/run/hub/Office.tsx:270-271`; `hotspots.json` `office/base` `cot`, `lamp_books`; `yard/tools/art/hubspots.ts:151-152`). `Rest.tsx` already draws the office for a cot rest. `Study.tsx`'s `STUDY_ROOM` maps Acts 2 and 3 to the library and the reading room, and would map every act to `duty/study`.
- **The map.** The morgue and the library are on the map only as day-off buildings (`harrow.ts` `buildings`; `client/src/run/hub/CityMap.tsx:178-263`; `places.ts:129`). Doc stands at the morgue as its keeper (`client/src/run/hub/District.tsx:77-78`). The morgue stays a case place (A1-5), and so does the Athenaeum (the Reading Room, the Choir, the Act 3 Shell Game).
- **Story lines.**
  - The Act 2 and 3 Rest lines and Doc's "hands" go. Doc's what-passing remains through the toe-tag channel.
  - The Act 2 Study line (the library) goes, and so does the Act 3 Study line with its *rent_roll_read* variant: the night porter who "didn't ask my name".
  - The Act 2 office caption, "Coyle's car across the way, motor running", was the story reason for leaving the office. It can stay as menace or be rewritten.
  - Owner's note: "As much as I like 'you study at the Athenaeum and then you have Dot meeting you at the Athenaeum' ... it just makes more game sense." The Reading Room midpoint stays at the Athenaeum. Only Study leaves it.
- **Docs.** `office-and-city.md` §1.1 (the flow's COT / DESK LAMP line "Act 1's"), §1.5, §2 (the office by act), §5 and §5.1, §10.2, §12.3, and §14's "Rest is the office cot in Act 1 and Doc's morgue from Act 2". `02-story.md` §7 calls Doc "the Rest screen".
- **Art.**
  - New: none. The office painting already has the cot and the lamp, and the window views for Acts 2 and 3 are painted (`office.window.2`, `.3`).
  - Freed: `dayoff/library` (painted) is no longer used. `bg/case/a_clean_pair_of_hands` and `bg/case/the_reading_room` stop doubling as day-off scenes.
- **Tests.** `content-noir/test/city.test.ts` and any client test that walks to a day-off building, for example `client/e2e/drive.ts` (`leaveFence`, `finishStudy`).

---

## 3. Act 2's flood, and every Act 2 and Act 3 case and enemy

### 3.1 The flood as built

**Rules.** Sluice Gate Nine (`content/act2/spine.ts:109-185`):

| | As built | The owner (BRIEF 5.14) |
|---|---|---|
| Who it hurts | **Only Augie.** The Scene "The Flood" deals 3 + 2 for each filled box of the rival meter "The water rises" to the player on every enemy turn: 3, 5, 7, 9. | Every enemy except the boss and the men in diving suits. |
| Who raises it | Only Dunne: *Open the Sluice* (Advance 1, and 1 Grit on himself) opens his pattern and comes every third action. Meter of 3; when full, *The payroll book* is rewritten from 4 to 6. | (Not said.) |
| When it drains | When *Close it* fills, the Scene's *The Flood* becomes *Draining*: 2 damage to Augie on every enemy turn. | While it drains it does not hurt the player. |
| Who is in it | Dunne, a Sandhog, the Sandhog Dunne calls with *Men in the Water* (up to 1), and Coyle's two Torpedoes off the catwalk each time the room is cleared. None of them takes water damage, and none is marked as protected. | Everyone untouched by the water should be in an old diving suit, except the boss, who looks like a plain man. |
| The steps | Together: *To the valve wheel* (3 of boot or key; +1 with *survey_read*) and *The payroll book* (4 of lens or book; +2 with *payroll_figure*). Then *Close it* (4 of key; +1 with *plates_read*). Then together: *Who paid* (3 of lips or book; the Sandhogs leave) and *Defeat Harlan Dunne* (210 HP). | The Union Hall leads straight into it. |

**On screen.**

- The Scene's chip sits at the floor's centre with the water glyph and its number.
- The rival meter shows three boxes, filled by Dunne.
- The stage draws teal water at half opacity across the whole floor, up the figures' legs: 0.07, 0.27, 0.50, then 0.70 of Augie's height as the boxes fill (`client/src/stage/look.ts:66-75,108-113`).
- The water covers Dunne, the Sandhogs and the Torpedoes as it covers Augie, and only Augie loses HP. A player can see the water reach everyone's knees and hurt only one person, with no reason given.
- After *Close it*, the chip reads *Draining 2*, but the drawn water stays at the meter's height, because the meter never empties.

**What the owner's version needs.**

- **Damage to a selection of enemies.** A Scene can already hit `allEnemies` (`core/src/ops.ts:65-76`), but no selector or trait excludes some enemies ("every enemy but the boss and the suits").
- **A mark the player reads.** Statuses are a closed set of four by rule 78 (`core/src/statuses.ts:1-6`), so an "amphibious" status is an engine change. A mark shown without being a status (a trait) is another way.
- **Painting.** A diving-suit figure (3 poses) is new.

### 3.2 Act 2 cases

| Case | Who and what, in the story | In play |
|---|---|---|
| **Last Call at the Gilded Bell** (cold open) | A raid on Coyle's club over a missed envelope. Dot, at the coat check, has lifted the black book back. Strand warns Augie off; Benny stands at the front door. | Bouncer (bars *Out the back*, +1) and the dry squad's Precinct Dick. A Flatfoot on turn 2; a Flatfoot and "Coyle's man" (a Torpedo) on turn 4 or 5, through the front door. *Get Dot talking* (4 of lens or lips; Dot says her line and leaves), then *Out the back* (4 of boot or key). |
| **Union Hall, Thursday Night** (midpoint) | After the cave-in, Local 12 votes on walking out, with Dunne's men on the walls. The chairman under three Hale portraits. | Picket Captain and Sandhog (from day 5 a second Captain). *Get the floor* (3 lips). Then together: *The buried safety reports* (3 of lens or book; every Sandhog leaves and the Captains stop calling, unless *cave_in_unanswered*) and *Hold the floor* (4 of boot or lips). Optional: *The lamp on the floor*. |
| **Sluice Gate Nine** (boss) | Dunne drowns his books. | Section 3.1. |
| **Crates Off the *Molly B.*** (A2-1/1B, boot) | Coyle's rye unloaded under fish and trucked into the dig. | "The dock boss" (a Bootlegger) and "the harbor dick". Torpedoes on turn 2 and turn 4 or 5. In order: the loading door, a crate cracked, the stencil (3 each). The act's straight fight. |
| **The Steward in the Footing** (A2-2, key) | Walt Pacek's survey: the tunnel bends under Crown Hill. | "The walking delegate" (a Picket Captain) keeps calling Sandhogs. Together: *The site office* (2 key) and *The men who won't say his name* (3 lips; the Sandhogs leave). Then *The survey* (4). Sets *survey_read*; follow-up A2-8. |
| **Rosa Hears Things** (A2-3/3B, lips) | A stud game with Coyle's bookkeeper. Hale on the radio. | Rosa pours a temporary Shot of Rye every other turn. The Bouncer bars *Read his tell*, and the Bookkeeper cooks *The payroll figure*. *Keep up with him* (2 lips), *Read his tell* (3), *The payroll figure* (3 book). Sets *payroll_figure*. |
| **The Hill Account** (A2-4, book) | Coyle's silver goes to "the Hill", signed for "C. Ashworth, for the C.I.L." | "The night man" (a Bouncer) guards the deposit books. *The teller's cage* (2 key), *The deposit books* (4 book; +1 with *letter_found*), *The signature* (3). |
| **Glass Plates** (A2-8, lens) | Ostrow's darkroom: plates of Section Four with bearings under Crown Hill, and the 1889 plate. | Together: *Develop the plate* (3) and *Keep them off the line* (3). Then *Read the bearings* (3 lens). Sets *plates_read*. |
| **Section Four** (A2-9, key, open 2) | A cave-in with four men tapping on a pipe. The company calls it an act of God. | No enemies. *The Fall*: 9 to Augie on every enemy turn, 5 once the set is shored. Together: *Shore the set* (3) and *The tapping* (3). Then *Dig them out* (4). Left to go cold: *cave_in_unanswered*. |
| **The Deacon's Furnace** (elite, early) | Coyle burns his books before the Treasury comes, reading Lamentations. | Stoker, Bookkeeper and Precinct Dick; Coyle arrives on turn 2. *The loading dock* (3), then *The pages that haven't burned* (4, cooked) together with *Defeat Leland Coyle*, then *Out of the fire* (3). |
| **Pour Night** (elite, late, open 2) | Gus pours footings over men who talked to the Treasury. | Gus's own pours fill the meter (3); when full, *Get the men out* rises to 6. *Over the site fence* (3); *The night roster* (3; the Sandhogs leave); then *Get the men out of the forms* (4) together with *Defeat Gus*. |
| **Benny's Envelope** (elite, Hard) | An old partner buys Augie a drink, then pulls a gun. | Benny opens by handing over a temporary Bourbon. Together: *The envelope* (3; it brings Benny in) and *Count the men* (3). Then *Defeat Benny Lusk* together with *Out of the Bell* (4). |
| **The street, 8** | The Policy Writer (Lantern Row's numbers); The Tunnel Mouth (crates up the dig); Rye Under the Bread (a bakery truck off Pier Nine); The Wake at the Anchor (a sandhog dead of bathtub gin); The Raid Wagon (Rosa against the dry squad's wagon); The Bag Man (Coyle's Friday money); Coffee on the Picket Line (scabs took the strikers' coffee); Rye on the Trolley (suitcases that clink). | Act 1's eight shapes with Act 2's people. 9 symbols in two steps, the calendar's people, and no flags. Optionals: *A case of rye* (15 gold) and *Share the coffee* (heal 5). |

### 3.3 Act 2 enemies

| Enemy | Who, in the story | In play | Where |
|---|---|---|---|
| Bootlegger | Coyle's crate men. | 26 HP. *Bottle* 8 plus 1 Drunk on Augie, alternating with *Stack Crates* (8 Block, 1 Grit). | 11 cases; 9 cast names (section 4.2). |
| Torpedo | Coyle's and Dunne's gunmen. | 22 HP. *Spray* 3 × 3 plus 1 Grit, alternating with *Reload*. | 16 cases. |
| Sandhog | The honest tunnel man, leaned on. | 30 HP. *Pick* 9 alternating with *Shore Up* (10 Block). Never grows. Talk sends him home. | 7 cases; also the old sandhog's figure. |
| Picket Captain | The union's sign-carrier. | 24 HP. *Call the Line* (a Sandhog, up to 2), then *Sign* 8, then *Rally* (+1 Grit to every enemy). | 4 cases, plus "the scab foreman". |
| Flatfoot on the Take | A bought beat cop. | 20 HP. Opens with *Look the Other Way*; then *Nightstick* 9 alternating with *Collect* (10 Block, 1 Grit). | 11 cases. |
| Precinct Dick | A plainclothes detective. | 24 HP. *Rabbit Punch* 8 alternating with *Book Him* (a Bruise on top of the draw pile). | 15 cases; 8 cast names. |
| Bouncer | The Bell's doorman. | 34 HP. Opens with *Bar the Door* (his step +1); then *Bounce* 11 alternating with *Fold Arms* (12 Block, 1 Grit). | 2 cases, plus "the night man" in 2 more. |
| Bookkeeper | Coyle's books. | 18 HP. Opens with *Cook the Books* (his step becomes "Defeat him, or" plus 1); then *Ledger Swat* 5 alternating with *Send for the Boys* (a Bootlegger). | 2 cases, plus "the policy writer". |
| Goon | Act 1's goon, carried over. | Act 1's pattern. | 7 Act 2 cases. |
| **Leland Coyle** (elite) | The Deacon. | 72 HP. *Execution Shot* 14 alternating with *Sermon* (+2 Grit to every enemy). | The Deacon's Furnace. |
| **Gus the Bricklayer** (elite) | Pours at night. | 80 HP. *Pour* (Advance 1, 1 Grit), *Trowel* 8 × 2, *Pour*, *Hod* 16. | Pour Night. |
| **Benny Lusk** (elite) | Augie's old partner. | 84 HP. Opens with *Have a Drink, Augie* (a temporary Bourbon); then *Pistol-Whip* 12 plus 2 Shaken, *Call It In* (a Flatfoot, up to 2), *Count the Envelope* (12 Block, 2 Grit). | Benny's Envelope, Hard. |
| **Harlan Dunne** (boss) | Local 12's boss. | 210 HP. Opens with *Open the Sluice*; then *Valve Key* 16, *Men in the Water* (a Sandhog, up to 1), *Open the Sluice*. After *Close it*, *Sinker* 8 × 2 plus 1 Grit replaces *Open the Sluice*. | Sluice Gate Nine. |

### 3.4 Act 3 cases

| Case | Who and what, in the story | In play |
|---|---|---|
| **The Civic Improvement Ball** (cold open) | Augie serves Hale the Treasury's subpoena. The chandeliers die, the mirror opens, and the band plays on. | The house Usher hushes the way out; "a footman" (a Lamplighter). *Serve the subpoena* (4 of boot or lips; +2 with *lapel_lamp*): when it fills, a Guest from Below and a Masked Guest come out of the mirror, *Out the side door* becomes *What is that* (4 book), the wordless panel `panel.ball` shows, and the room goes dark. Then *Out of the ballroom* (4). Two Lamplighters and a Masked Guest arrive by the service door on turn 4 or 5. |
| **The Reading Room** (midpoint) | Dot cannot read the book or burn it. They read it: the League's rent roll. She keeps page eleven and takes a gentleman's arm. | "The night porter" (an Usher) and Lamplighters; the reading lamps are a rival meter (4) that brings a Guest. *A reason to trust* (3 lips). Then together: *Tuesday's marks* (4 book; +1 each with *tuesday_taught* and *mark_copied*) and *Names for the missing* (4). Optional: *Page nine*. Sets *rent_roll_read*, passed or cracked. |
| **Under Crown Hill: The Long Stair** (boss, default) | Hale at the mirror, Dot on the dais. | Hale and two Ushers aimed at *Shut the door*. Scene: the Landlord. Rival: the Long Night (5, Hale's Advances); when full, Hale's Shadow stands up, and *Smash the black lamp* becomes "Defeat Hale's Shadow, or 7 of boot". *Into the chamber* (4), *Read the working backwards* (5; +2 with *rent_roll_read*), then together *Smash the black lamp* (5 boot) and *Defeat Mayor Hale* (250 HP), then *Shut the door* (6; +2 with *mirror_broken*). Optional: *Talk Dot down*. |
| **Under Crown Hill: The Spur** (boss, with *survey_read*) | Up Pacek's tunnel, which bends to no station. | Two Pale Crawlers; Hale comes down the stair on turn 4 or 5, or when *Read the working backwards* fills, so the Long Night starts late. Otherwise as The Long Stair. |
| **The Man in the Rain** (A3-1/1B, lips) | Whistling Joe Mercer, back. Tuesday won't go near him. | "The man in the rain" (the Hollow Man, 80 HP) and Ushers. *His chalked palms* (5), then *Say his name* (6 lips, +3 with *joe_named*; or kill him, which sets *joe_put_down* for the last image). |
| **The Lamplighters' Round** (A3-2/2B, boot) | A League lamp at the Kessler yards, the forty-second. | The lamp puts 2 Exposed on Augie every enemy turn until *Put out the lamp* (5). Then *Break up the round* (6). The act's straight fight. |
| **Stop Press** (A3-3, lens, open 2) | Eleven paupers' obituaries set a day early, on copy sent from the Hill. | Two Ushers hush *Pull the column*. *The reversed type* (5; +1 with *fire_unanswered*), then together *The foreman* (3 lips) and *Pull the column* (4). Sets *column_pulled*. |
| **Ashworth's Mirrors** (elite, early) | Forty silver mirrors in the Alderman's house. | Ashworth (100 HP) arrives on turn 2. Two Guests from Below come back whenever the room is cleared. *The front gate* (4 key), then *What the glass shows* (4) together with *Defeat Alderman Ashworth*, then *Break it* (4). Sets *mirror_broken*. |
| **The Athenaeum Choir** (elite, late) | Forty voices, and a forty-first. | Vail (100 HP) and Choristers. *Count the voices* (6) calls in "the Forty-First" (a Guest from Below). Then together: *Break the hymn* (6; the room stops growing) and *Defeat Honoria Vail*. Sets *hymn_broken*. |
| **Every Death in Harrow** (elite, Hard) | Every pauper's October death in one hand since 1849. | Penhallow (120 HP) puts a Chalked Palm on top of the draw pile. Rival: the office lamps (2) bring a Guest. *The October ledgers* (6 book), then *The signature* (6) together with *Defeat the Recorder*. Sets *october_struck*. |
| **The street, 8** | The Shell Game (a chalk pea on the Athenaeum steps); Rats in the Coal Cellar (rats fleeing something long and white); A Truck Off Pier Nine (a laundry truck bound up the Hill); Two Drunks Swinging (League ushers drinking a pauper's burial money); The Paddy Wagon (a drifter with a chalked hand, a black wagon); The Dead Cart (the League pays a dollar a body); Coffee in the Jungle (a faceless thing at Tuesday's fire); The Last Car Up the Hill (the marked passenger). | Act 1's eight shapes, turned strange, on Act 1's plates under Act 3's grade. Optionals: *The glovebox* (15 gold), *Share the coffee* (heal 6). |

### 3.5 Act 3 enemies

| Enemy | Who, in the story | In play | Where |
|---|---|---|---|
| Lamplighter | The League's livery and its flame. | 34 HP. *Brass Pole* 9 and *Chalk Your Palm* (5, and an act-long Chalked Palm, the first in an encounter only); then *Light a Lamp* (Advance 1, or 6 damage with no meter) alternating with *Brass Pole*. | 14 cases; 5 cast names. |
| Masked Guest | A League gentleman in a white half-mask. | 32 HP. *Ring for the Staff* (a Lamplighter, up to 2) alternating with *Shield* (12 Block to the enemy on its left). | 6 cases; 4 cast names. |
| Usher | League black. | 38 HP. *Show You Out* 9 plus 1 Grit, then *Hush* (his step +1), then *Show You Out* every turn. | 14 cases; 12 cast names. |
| Chorister | A League singer. | 40 HP. *Hold the Note* (+1 Grit to every enemy) alternating with *Hymnal* 9. | 2 cases. |
| Hollow Man | Whistling Joe, come back. | 80 HP. *Stands* alternating with *Reaches* 12. Leaves when named. | The Man in the Rain. |
| Guest from Below | A Tenant: shadow with one lit window. | 26 HP. *Strikes* 7 plus 2 Grit. Flees when any step fills. | 16 cases (most from day 9, by the calendar); "the Forty-First", "the new man". |
| Pale Crawler | A blind white salamander from the tunnels. | 42 HP. *Bite* 12 plus 1 Bleeding alternating with *Into the Dark* (15 Block). | The Spur; Rats in the Coal Cellar. |
| Sewer Rat | Act 1's rat, carried over. | 5 HP; bites 2. | Act 3's coal cellar and jungle. |
| Hale's Shadow (with the boss) | Hale's own shadow off the floor. | 70 HP. *Long Arm* 16 plus 1 Grit alternating with *Stand Over You* (3 Exposed). | The Long Night. |
| **Alderman Ashworth** (elite) | The gray homburg. | 100 HP. Opens with *A Long Look* (2 Shaken; *Hesitate* with *letter_found*, *Nothing to Hide* with *letter_burned*); then *Glass Edge* 14, *Turn Away* (18 Block, 2 Grit), *Glass Edge*, *Show You Yourself* (2 Shaken, 2 Exposed). | Ashworth's Mirrors. |
| **Honoria Vail** (elite) | The choirmistress. | 100 HP. *Crescendo* 6 × 3, *Downbeat* (+1 Grit to every enemy), *Crescendo*, *Rest*. After *Break the hymn*: *Downbeat, Alone* (2 Grit, herself only). | The Athenaeum Choir. |
| **Recorder Penhallow** (elite) | The County Recorder. | 120 HP. *Strike Through* 17 alternating with *Enter It in the Book* (a Chalked Palm on top of the draw pile, 1 Grit). | Every Death, Hard. |
| **Mayor Hale** (boss) | One man since 1849. | 250 HP. Opens with *Opens the Book* (Advance 1, 1 Grit; *Hesitate* with *hymn_broken*); then *Gavel* 18, *Recite* (Advance 1, 15 Block; no Advance with *october_struck*), *Harrow Endures* (Advance 1, 1 Grit; no Advance once Dot is talked down). After the lamp is smashed: *Sash of Office* (2 Shaken, 2 Exposed) and *Harrow Remembers* (12 × 2, 1 Grit). The Landlord, as the room: *Leans Closer* 7, *A Tenant Steps Out* (*It Waits* with *column_pulled*), *The Lamp Burns Black* (+1 Grit to every enemy; *Leans Closer* once the lamp is smashed). | Under Crown Hill, both forms. |

---

## 4. Art reuse

`final/B` paints 44 enemy figures, plus Augie's 16 poses. That is 37 of the content's 40 enemy kinds, and seven Debtor faces. The other three kinds borrow a painting:

- **Hale's Shadow** is Hale's poses filled black. This is the same man's shadow, so it stays.
- **The Debtor** shows the Mugger when no face is free. The seven faces cover it in practice.
- **The Ragman's runner** wears the Pickpocket's painting (`manifest.json` `characters.runner.shows: "pickpocket"`; `client/src/shared/assets/catalog.ts:140`). He is a new monster with no skin of his own. In Sorkin's back room a real Pickpocket arrives on turn 2 beside him.

The rest of the reuse is elsewhere.

### 4.1 The owner's example fits Dot

"The same chick that you've seen in three different acts, who was a dame but now she's a smuggler and now supposed to be like a lamplighter." The one woman drawn in all three acts is Dot, in four looks.

| Picture | Act | What it shows |
|---|---|---|
| `panel.intro.dot`, `bust.dot` | 1 (intro), 3 (the Reading Room's speaker) | Short **red** hair, gray tweed coat. |
| `person.dot` | 2 (the cold open) | **Black** bobbed hair, a black dress, a book clutched to her chest, in a liquor raid. |
| `person.dot_league` | 3 (the boss's dais) | Red hair, a long **lilac** coat: the same lilac as the Lamplighters' livery (`char.lamplighter`), standing among Lamplighters. |

The bible describes her as "small, self-hacked red hair" (`02-story.md` §7). The Act 2 figure loses the one feature that makes her recognizable, and the Act 3 coat borrows the enemy's colour. Only a name tag says these are one person, so the owner read three different women. The fix is two repaints (`person.dot` with her red hair; `person.dot_league` in a coat that is not the livery) and a story that tells the player who she is (section 1.5).

### 4.2 One enemy painting, many people

Content puts 85 cast names on 20 enemy paintings: 26 in Act 1 plus Leon Hatch, 32 in Act 2, and 26 in Act 3 (`content/act*/{spine,cases,street}.ts`, `cast(...)`). The name shows on the plate. The painting is the kind's. Grouped by what the reuse means:

**A different kind of person on the painting.** The name says one job and the picture shows another.

| Name | Painting shown | Case |
|---|---|---|
| the scab foreman | Picket Captain (a union man with an armband and a sign) | Coffee on the Picket Line (A2 street) |
| the night man (a bank guard who boxed) | Bouncer (the Bell's tuxedoed doorman) | The Hill Account; The Bag Man |
| the bag man (Coyle's courier) | Precinct Dick (a plainclothes cop) | The Bag Man |
| the inspector Gus paid | Precinct Dick | Pour Night |
| the policy writer | Bookkeeper (eyeshade, ledger) | The Policy Writer |
| the footman | Goon (flat cap, fists on hips) | The Ashworth Study |
| the Alderman's driver; the Packard's driver | Mugger (hunched, lead pipe) | The Ashworth Study; The Gray Homburg |
| the yard boss; the wagon driver | Mugger | Chalk on the Water Tower; The Paddy Wagon (A1 street) |
| the beat cop; the wagon cop (Act 1) | Yard Bull (a railroad bull with a lantern) | The Shell Game; The Paddy Wagon (A1 street) |
| the carter (a cart driver) | Lamplighter (a brass pole with a flame) | The Dead Cart |
| the Forty-First (the story says "in a choir robe") | a plain Guest from Below | The Athenaeum Choir |

**A named person who has a figure of their own, unused.** Fritz Haller fights as a Mugger at the Anchor, Leon Hatch as a Mack in Night Court, and Stanley Kowalczyk as a Pickpocket at Cable Street. `char.debtor_haller`, `char.debtor_leon` and `char.debtor_stanley` are painted with idle, attack and hit, but are drawn only when the Debtor wears their faces (`client/src/assets/cast.ts:61`; `catalog.ts:192`).

**One name, two pictures, two people.**

- "the shift boss": Section Four's bystander, a good man with his own bust; and an enemy Sandhog in the Steward's last wave.
- "the night foreman": a Bootlegger at the Tunnel Mouth (Act 2); and the *Ledger*'s composing-room foreman, the person `foreman`, in Act 3.
- "the shell man": a Pickpocket in Act 1; a Masked Guest in Act 3.
- "the beat cop": a Yard Bull in Act 1; a Flatfoot in Act 2.
- "the wagon cop": a Yard Bull in Act 1; a Precinct Dick in Act 2.
- "the inspector": Ostrow's person id; and "the inspector Gus paid".

**Members of a kind.** The other 67 names fit their painting: "Coyle's gun", "the dry agent", "the hearse man", "the dock boss", Feeney, "the brother", "the gentleman", "a footman" in League livery, and others.

### 4.3 Bystanders and busts across acts

| Picture | Shown as | Same person? |
|---|---|---|
| `person.driver` | Act 1's bakery-truck driver; Act 2's rye-under-the-bread driver; Act 3's laundry-truck driver with chalked palms | Three drivers in three trades on one figure. Act 2's could be written as Act 1's man; Act 3's is someone else. |
| `char.sandhog.idle` as `person.old_sandhog` | The old striker at the burn barrel (Act 2 street) | An enemy's painting standing in for a different man (`client/src/assets/cast.ts:46`). |
| `bust.desk_sergeant` | Night Court's desk sergeant (Act 1); the contact on A2-3B's pin, "a precinct sergeant [who] has lost his pension", who fights in Rosa Hears Things as "the sergeant" on a Precinct Dick | Two sergeants on one bust, or one sergeant on two pictures (`content/city/harrow.ts` `contact`). |
| `bust.shift_boss` | Section Four's speaker; the contact on A2-2's pin (`contact`) | The Steward case's "shift boss" is an enemy (section 4.2). |
| `char.benny.idle` as `person.benny` | Benny at the Bell's front door | The same man: kept. |
| `char.hale` as Hale's Shadow | The Long Night | The same man's shadow: kept. |
| `person.tuesday`, `person.drifter`, `person.motorman`, `person.super`, `person.rosa`, `bust.doc` | Recurring people across acts | The same people: kept. The Act 3 drifter repeats Act 1's "knew you at the Fourth", which Act 1's ending said was untrue. |

### 4.4 Plates reused, not characters

Act 2's street plays on `bg/district/{narrows,cut,lantern_row}` and on Act 1's truck, paddy-wagon, trolley and Anchor plates. Benny's Envelope reuses the Bell's floor. Act 3 reuses all eight Act 1 street plates, the Jungle (the Man in the Rain), the Water Tower (the Round), the Ashworth study (Ashworth's Mirrors, beat 2) and `bg/act/3` (Ashworth's gate). All of these show under the act's colour grade, by ruling R12 (`acts/run-whole.md` §7.2). The owner's sentence names characters, not places, so these are listed here and not counted.

### 4.5 With no picture of their own

- **Voices by design (bust only).** Strand, the shift boss. Doc and the desk sergeant also have full figures used on the map.
- **No picture at all.** The Treasury man; Mrs. Daly; Pacek's widow; the widow on Pier Nine; the League's chairman (named only in the bible's ending); the Landlord (the overlay `scene.landlord` is the room, not a figure).
- **Painted into a plate.** The trapped sandhog (Section Four).
- **On another painting.** The Ragman's runner; the old sandhog (section 4.3); every name in section 4.2's first and third groups.
- **Carried over a kind.** The Goon is in seven Act 2 cases, and the Sewer Rat in two Act 3 cases. These are the same kinds returning, not new monsters.

### 4.6 The count

What "every new monster needs a new skin" asks for (BRIEF 5.14: "No character's art is reused for a different person"):

| | Images | Or, at no art cost |
|---|---|---|
| The Ragman's runner, his own figure | 3 | none |
| Dot made one person: `person.dot`, `person.dot_league` repainted | 2 | none |
| The old sandhog's own figure | 1 | none |
| Act 2 and Act 3 drivers | 2 (1 if Act 2's driver is written as Act 1's) | none |
| A2-3B's sergeant (bust) | 1 | point the pin at the Bell instead |
| "the shift boss" in the Steward | 3 | rename him ("the gang boss") |
| Haller, Leon, Stanley on their own figures | 0 | a catalog change: their `debtor_*` figures are painted |
| **Required** | **7 to 12** | |
| The kind mismatches, one figure each: scab foreman, bank night man, bag man, paid inspector, policy writer, footman, the gentleman's chauffeur (both drivers), the yard boss and wagon driver, Act 1's city cop (beat cop and wagon cop), the carter, the Forty-First in a robe | 11 figures × 3 poses = **33** | recast each onto the kind that fits it, or rename it to the painting's kind |
| Name clashes (night foreman, shell man, beat cop, wagon cop, the inspector) | 0 | rename |
| A diving-suit man for the flood (section 3.1) | 3 | none |
| New Act 2 and 3 kinds in the rewritten story (mine owners' men, the miners "not right in the head", the puppet master, ritual keepers) | 3 per kind, 5 per boss | depends on the outline |

---

## 5. Optional steps

| Act | Case | Step | What filling it does today | What the player is told |
|---|---|---|---|---|
| 1 | The Jungle (midpoint, every run) | *Learn the marks*, 1 book | Sets *tuesday_taught*: +1 on *Tuesday's marks* in Act 3's Reading Room, two acts later. In Act 1 alone (`yard-core2`, `noirAct1`) nothing reads it. | Clue glyph; "In the casebook: Old Tuesday taught Augie the hobo marks." The closing passage adds "Then he taught me the rest of the marks." |
| 1 | The Ashworth Study (A1-2, house route) | *Pocket the cufflink*, 1 key | Sets *cufflink*: the Ragman's first move becomes Hesitate, in all three forms of his fight. | "In the casebook: Augie pocketed the cufflink in the Ashworth study." The passage adds "a little brass lamp". The Hesitate is not mentioned. |
| 1 | Chalk on the Water Tower (A1-3) | *Copy it into the notebook*, 1 book | Sets *mark_copied*: +1 on *Tuesday's marks*, two acts later. Nothing in Act 1 alone. | "In the casebook: Augie copied the chalk mark ..." plus "The mark went into my notebook." |
| 1 | A Truck Off Pier Nine (street) | *The glovebox*, 1 book | 10 gold. | Coin glyph, +10. |
| 1 | Coffee in the Jungle (street) | *Share the coffee*, 1 lips | Heal 4. | Heart glyph, +4. |
| 2 | Union Hall (midpoint, every run) | *The lamp on the floor*, 1 key | Sets *lapel_lamp*: *Serve the subpoena* at Act 3's Ball starts with 2. | "In the casebook: Augie picked up a brass lamp pin under the union hall's seats." The passage adds a line; so does the Ball's. |
| 2 | Rye Under the Bread (street) | *A case of rye*, 1 book | 15 gold. | +15. |
| 2 | Coffee on the Picket Line (street) | *Share the coffee*, 1 lips | Heal 5. | +5. |
| 3 | The Reading Room (midpoint, every run) | *Page nine*, 1 lens | Sets *joe_named*: *Say his name* in the Man in the Rain starts with 3. Nothing if that case is already done, or if Act 1's A1-5 already named him. | "In the casebook: The floater ... has a name: Whistling Joe Mercer." The passage adds "Whistling Joe Mercer was on page nine." |
| 3 | A Truck Off Pier Nine (street) | *The glovebox*, 1 book | 15 gold. | +15. |
| 3 | Coffee in the Jungle (street) | *Share the coffee*, 1 lips | Heal 6. | +6. |
| 3 | Under Crown Hill (boss, both forms) | *Talk Dot down*, 3 lips | Sets *dot_willing*: *Harrow Endures* loses its Advance, which slows the Long Night, and the doorstep panel shows Dot home with "It's four dollars, Ma. It's what there is." | "In the casebook: Dot Pruitt stepped down off the dais of her own will." |

**In sum.**

- Six steps pay at once: gold or a heal, all in street cases.
- Two bend a fight in the same act: the cufflink and *Talk Dot down*.
- Four pay an act or two later, and only on one step: the marks, the copied mark, the lamp pin, page nine. In the Act-1-only game, two of these pay nothing.
- None pays an extra card choice, triggers an elite, or carries a random reward.

**Where the text says it does nothing.**

- **The tooltip on every optional step:** "*‹name› · optional* — ‹goal›. If it fills: ‹reward›. **The case never needs it.**" (`client/src/encounter/band.ts:235`).
- **The clue glyph** that marks a flag reward: "Clue. **The story remembers this.**" (`client/src/shared/theme/symbols.ts:381-386`). It says where the effect goes, not what it is.
- **The wiki's flag page,** for a flag no case reads: "**Nothing in the game reads it yet.**" (`yard/packages/wiki/src/site/pages.ts:454`). In the three-act content every flag has a reader. In the Act-1-only content (`yard-core2`) *tuesday_taught*, *mark_copied*, *joe_named* and *letter_found* have none, so their pages print it.
- **The manual's glossary (rule 41):** "An optional step sits beside the case, **never has to be filled**, and disappears when the encounter ends." The first-fight note says "Optional. Fill it for a bonus." (`client/src/run/hub/Margin.tsx:38`). So the screen says "a bonus" and the tooltip says "never needs it".

---

## 6. What exists for telling a story

### 6.1 The telling system (between cases)

`content/story/` and `content/telling.ts` hold a model kept outside `game.content`, so no seed, hash or trace moves when the words change (`docs/yard/noir/bible/hub/office-and-city.md` §11).

- **Per case.** `CaseStory` (`story/types.ts:25-43`):
  - an `opening` for the case card (30 words at most), with `openingBy` a lead;
  - a closing **how** in two versions, `cracked` and `passed` (45 words at most);
  - flag variants: a `swap` replaces the how, an `add` appends one sentence;
  - `hands`, the joint that passes a lead on;
  - `knows`, the circles of Harrow the speaker would hear from;
  - a `speaker` (a bust, or Augie).
- **Per lead.** `LeadStory`: a **what** (25 words at most) with circles and a channel, or an `arrives` passage for the midpoint and elites, a `soured` line, and `add`s.
- **Channels.** `story/channels.ts`: the letter slot, the telephone, the paper, Tuesday's chalk on the door, Doc's toe tag, Ida on the landing, the window, Feld the cobbler, and Rosa's line. Each has a joint per act and an object in the painted office.
- **Days off.** A line each, with flag variants and hands.
- **Per act.** `ActStory`: an office caption, the act's call, the line for walking the beat, and teasers for hazed districts.
- **Joining.** `story/tell.ts` `tell` is a pure function. It joins what the player just did to the day's arrivals: the closing scene with at most one lead handed on, then the office passages by channel. The coherence rules (`office-and-city.md` §11.2) include "the dead and the gone do not speak again" and "no process in story text".
- **Where it is used.** `telling.ts` `toldOf` runs on every step that turns the day or starts an act. The client keeps the result in its journal, `Close.tsx` types it out, and the case card shows the opening. `story/joins.ts` `everyJoin` prints every passage the story can produce, for tests and for reading by eye.
- **Hooks.** Each lead has a one-line hook of 12 words at most on the board (`content/hooks.ts`, `act*/hooks.ts`).

### 6.2 Flags

- 27 flags across three acts: `content/flags.ts` (11), `act2/flags.ts` (7), `act3/flags.ts` (9). Each has a `meaning` sentence, shown as "In the casebook: ..." and on any lead that reads it (rule 105).
- Calendar flags (rule 185) mark the street hearing of Augie on days 5 and 9 of each act.
- Cross-act reads are tabled in `acts/run-whole.md` §2.1. Every flag set in the three-act content has a reader.

### 6.3 The screens between, and the art they use

| Piece | Data | Screen | Art |
|---|---|---|---|
| The run's opening | `story/channels.ts` `intro`: 4 × {panel, line}; `black`: "Start with the four dollars." | `client/src/run/hub/Prologue.tsx`: the cold open frozen, the black beat, 3 s per panel, once per profile | `panel.intro.{city,four_dollars,dot,stairs}` |
| The act card | `ActDef.card.line` (`core/src/content.ts:490-495`) | `ActCard.tsx`, 3.2 s | `bg/act/{1,2,3}` plus Augie idle |
| A beat's wordless panel | `BeatDef.panel` (`content.ts:331`) | `PanelCard`, over the stage | `panel.ball` |
| The closing passage | `CaseStory` hows | `Close.tsx`, typed with the speaker's bust over the case's place; 6 s as a beat before a fight | busts; the case plate |
| The act's call | `ActStory.call` | day 1's case card | channel objects |
| The ending | `ActDef.ending: EndingSlot[]`, each slot the first {when, panel, says} whose flags hold (`content.ts:496-505`; `content/act3/spine.ts:234-244`) | `Over.tsx` `EndingPanels`, 2.5 s or a press, line underneath; then the won Over screen with Strand's count of tellings | `panel.ledger`, `panel.doorstep_{home,shut}`, `panel.last_image{,_alone}`, `panel.ending` |
| Room 9 | `ROOM9_SCENES` in the client (`client/src/run/Room9.tsx:23-34`) | after a lost run | `panel.room9` |

Painted panels: 13, all listed above. Busts: 27. Act paintings: 3.

### 6.4 The last fight already reads the run

These are the parts the ritual can be made from. Each is a flag the Act 3 boss reads (`content/act3/enemies.ts:133-151`, `act3/spine.ts:116-227`):

| Lever | Set by | Effect at Under Crown Hill |
|---|---|---|
| *survey_read* | A2-2 (Act 2) | The Spur form: Hale arrives late. |
| *rent_roll_read* | the Reading Room (every run) | *Read the working backwards* +2. |
| *mirror_broken* | Ashworth's Mirrors (elite) | *Shut the door* +2. |
| *hymn_broken* | the Athenaeum Choir (elite) | Hale's opener becomes Hesitate. |
| *october_struck* | Every Death in Harrow (Hard elite) | *Recite* stops advancing the Long Night. |
| *column_pulled* | Stop Press | The Landlord waits instead of sending a Tenant. |
| *Talk Dot down* | the fight's own optional | *Harrow Endures* stops advancing. |

A run carries two to five of them (section 1.4). They come mostly from elites and the midpoint, which matches the owner's "elites are more likely to have things", and the count is near his "3 or 4". Missing: the run never sees them as objects found (a bell, a candle, a line of the chant, a book); the closing passages never name them as such; and the boss case never shows which ones Augie brings to the mirror. *Lapel_lamp* (the Ball) and *letter_found* / *letter_burned* (Ashworth) are the same kind of read on other cases.

### 6.5 What a cutscene can be built from, and what it lacks

- **Has.**
  - A painted-panel format at 16:9 with a line under it, played in order with flag-chosen alternatives (`EndingSlot`).
  - A full-bleed act painting with a kicker, a title and a quoted line (the act card).
  - A typed passage with a bust over a place (the close scene).
  - The intro's panel-and-line beat.
  - Flags to choose variants by what the run did.
  - The style-B painting pipeline for panels (`yard/tools/art/story.ts`, `hub.ts`).
- **Lacks.**
  - A sequence of panels between acts. `ending` is read only for the last act (`core/src/run/rewards.ts:285-293`, `endingPanels` takes `acts[acts.length - 1]`), and `card` holds one line.
  - A place in the flow for a scene between the rewards and the next act, other than the 6-second close beat.
  - An office visit before the next act's first case (section 2.1).
  - Panels for any act's close or opening other than the Ball and the ending.
  - Any record of which ritual pieces a run holds, beyond the flags themselves.
