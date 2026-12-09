# act2 reviser's notes (round 2, after cold read r1)

Section: act2. Revising the four files under sections/ (act2.words.json, .read.md, .pictures.md, .facts.md) against cold2/act2.r1.md.

## Progress
- 2026-12-09: started. Read worker.md, WORDS.md, VOICE.md, voice-decision.md, first-run.new.md, notes/act2.md, cold2/act2.r1.md, the four act2 files, seams.read.md, STORY.md 3 to 5.2, 6.2, 9, 10; checked act2 content (steps, moves, flags) in yard/packages/content-noir/src/act2.
- Counts before this round (recomputed, match the file): per row 1663, each string once 1471; tally.ts on act2.read.md 1471 (769 sentences, 573 labels, 129 painted); Part 1 747 (400 sentences).
- [x] act2.words.json: 71 rows changed (16 of them now cut) by a keyed script (scratchpad act2_r2.py; each row's current `new` asserted, each `why` starts "Round 2"), plus one new painted string (new:enemy:hired_gun:armband, SPECIAL POLICE).
- [x] act2.read.md rewritten on the same screens (1 and 2 kept as "not shown"); every string in it is a `new` of the json and every `new` is in it (checked by script).
- [x] act2.pictures.md, act2.facts.md revised.
- [x] Read aloud, Part 1 then Part 2; fixed Gorski's lead (shorter, "The union needs those pages"), three Rosa lines that all ended on "Sloane", screen 7's "office as on day 1".
- [x] Counts after: per row 1455; each string once 1296 (591 sentences, 577 labels, 128 painted; tally.ts agrees); Part 1 662 (315 sentences). Rows: 162 kept, 105 changed, 126 cut; 27 new strings stand, 1 cut.
- [x] Committed and pushed: dab215574 on yard-words.

## The cold read, answered

Fixed means the four files now carry the change; stands means one clause why.

| Reader's point | Answer |
|---|---|
| "My face in the glass moved a moment after I did." | Cut. The close is a picture: the glass, his face turned wrong in it (moving late if the close can move), the crates. |
| "The company has hired gunmen as special police." | Rewritten as the game's words to "you": "Special police now come into your cases." What they are is drawn: every Hired Gun wears an armband lettered SPECIAL POLICE (new painted string), and the day 5 mark is that armband. |
| "Mayor Hale wants the strike broken before election day." | Rewritten as the game's words: "The mayor's men now come into your cases, too." The want is shown by the special police on the union hall's walls, Gorski's close and the flood. |
| "How doth the city sit solitary. Feed the fire, boys." | Rewritten: "Put every page in the fire, boys." |
| "Walt Pacek came up out of Number Nine with Nell." | Rewritten in the Casebook's voice, as Acts 1 and 3 write flags: "You brought Walt Pacek up to Nell." |
| Dunne never introduced before his sluice-gate line | Fixed: the kind "Dunne's delegate" is now "Union Man" and "Dunne's gunman" is cut, so his name is not used before he is shown; at the Rally his name is under his figure as he speaks; his shout is "Go on, sit down in Number Nine! I hope you drown down there.", with the valve key in his fist. |
| Number Nine used before explained | Stands: the seams' opening, just before, shows it (Dot's "Half the men at Number Nine owe...", the headframe HALE COLLIERY · NO. 9); read.md screen 1 now says so. |
| the Cut used before explained | Stands: the map names it once a profile, and the two scenes that name it are its own picture. |
| "Special police" not explained until a tooltip | Fixed: the armband on every Hired Gun, from the raid at the Gilded Bell on, before any line uses the words. |
| Hale has no stated role until the gavel tooltip | Stands: the name plate "Mayor Hale" is under his portrait wherever he speaks, and the Rally's plaques say it on every run; read.md now shows the plate. |
| "Ashworth" known only from Act 1's cook | Stands: Act 1's cook and study are how VOICE says the name is shown; on a run without them, Down Number Nine's crate stencil shows it first, on every run. |
| "The Hill / Hill Account" not explained | Fixed: Coyle's pages now read "Balance to Crown Hill"; the account's name is used only in the case that finds it, where Dot says it is an account. |
| Rosa's "cold and wet" hand | Cut: "Take it with you, Sloane. I never saw it." The tell is dropped (facts.md, Lost). |
| Settling | Renamed Loose Stones (and the Fall's other move, which was also "The Fall", is Rockfall). |
| Keep up with him | Renamed Drink with him. |
| Call the Line, Sign, Rally | Renamed Call a Miner Over, Picket Sign, Stir Them Up. |
| Pick | Renamed Pickaxe. |
| The lamp on the floor | Renamed The pin under the seats. |
| Which bag (and The bag) | Renamed Find the right bag, Take the bag. |
| Rosa's story | Renamed Back up Rosa's story. |
| Develop the plate (and Read the plates, Keep them off the line) | Renamed Develop the pictures, The old plate, Keep them off Ostrow. |
| Which suitcases, Before the next stop | The first renamed Find the rye; Before the next stop stands, read after it as its deadline. |
| The signature, The stencil | Renamed Who signed for it, Where it's headed (the stencil itself is cut). |
| The men who still know their names | Renamed Talk the miner out. |
| "The Bell" names two fights | Both scenes are "The Gilded Bell", one name for the house; Benny's way out is "Out the kitchen door"; "the Bell's doorman" is cut to the kind's name. |
| Two "Count" steps | Benny's step is "The men behind him"; his move Count the Envelope stays. |
| The Deacon unexplained | The case and lead are "Coyle's Furnace"; his Bible and Sermon keep the preacher. |
| The Water Rises / The water rises | The scene's move is "Rising"; the meter keeps its name. Hale's "Open the Sluice" is "Open the Gate", to match "Close the gate". |
| Harrow Endures / Harrow Remembers as a parallel set | Stands: they are Hale's radio slogans, and the reader read them that way. |
| Pour Night's note ("pours", "roster") | Fixed: "POURS CONCRETE", "ON HIS CREW"; the step is "Find the three". |
| Could go: Deal the stranger in; Greb; Site's closed; Feeney's coffin; next drink; Not your money; coffee close; trolley opening and close; Did my cases | All cut. |
| Lead cards in one shape ("Mr. Sloane, and...") | Rewritten: most vocatives gone, each card says what its bringer wants or saw in that person's way (a call, a question, one sentence, an ask). Section Four's card is cut (WORDS rule 8: the cold open has nothing to choose). |
| Closers' neat ironies | Cut or flattened: Benny's "godfather" (his kids are said once, in his beat), Rosa's "somebody's making money", the night man's "right back out", Ostrow's "paid for every one". |
| Stenciled props all name villains | The Molly B.'s "Hale Colliery Stores" is cut (the stevedore says it) and Coyle's pages no longer name the Hill Account; the rest stand as each case's one found thing, in front, which VOICE's close row asks for. |
| Twenty labels in a row on the big fights | Stands: the read-through lists them in a column; in play each name sits on its own figure, step or move. Several are now plainer. |
| Coyle's scripture; Part 2's lead cards after the third | Rewritten (above). |
| Ostrow's close "a bit long"; the Sergeant's "give you his chair" | Shortened; rewritten. |
| The reader's story missed that Dunne opened the gate and Hale flooded his own men | The failure was Dunne: unnamed and threatening a gate never shown. Fixed above; his hat by the open wheel is the answer. |
| ... missed Gorski running against Hale | Stands: the seams' handbill (GORSKI FOR MAYOR) and closing page carry it, outside the reader's file; Gorski's close says "until election day". |
| ... missed the black glass going up the Hill | Now a picture only (Augie's line was cut): the glass in hand and the crates stenciled to C. Ashworth, Crown Hill, in one close. |
| Writer's doubt: Section Four's lead card | Cut (rule 8); the seams' pithead panel goes straight into the fight. Dot's line had no other home; the fight carries its facts. |
| Writer's doubt: Strand at Section Four's gate | Stands: the reader understood him from his face and name; VOICE's "first seen in Room 9" was decided for Act 1, and the plan puts him at the gate. |
| Writer's doubt: Rosa's tell | Cut (above). |

## For the other writers
- Seams: with Section Four's lead card cut, the day-1 office holds nothing to choose (rule 8); the last opening panel should go straight into the fight.
- Chrome: the Picket Captain kind is now "Union Man" here (to match chrome's "the union man"); Hired Guns carry the SPECIAL POLICE armband in their painting.
- Act 1: Act 2 no longer needs Dunne known from the Ragman's close.
- Act 2's exhibits are noun phrases in the Casebook, Acts 1 and 3 write "You ..." sentences; the reader found the noun phrases fine, so only walt_home changed. A later pass may want one style.
