# Act 2: the facts, and where a player gets each

Every fact the story needs a player to have from Act 2, from the bible (`yard/games/four-dollars/bible/story.ts`, its Act 2 facts and scenes) and the plan (`story-v3/STORY.md` 5.2, 6.2 and 9; `story-v2/BUILD.md` C2 to C7). For each, where a player now gets it: a line by its key in `act2.words.json`, or a picture (`act2.pictures.md`). Keys are shortened: `cases[x]` is `content.cases[x]`, `story[x]` is `noirStory.cases[x]`, `hook[x]` is `leadHooks[x]`.

## The spine (every run)

| Fact (bible id) | Where a player gets it now |
|---|---|
| Hale's miners owe on the Ragman's paper, and the Trust holds it (`miners-owe-ragman`) | The seams' opening cutscene (Dot's panel). Seen again at the Last Rally: a miner's note stamped «Pay to the order of the Ashworth Trust» (`new:close:the_last_rally:painted`). |
| Number Nine killed Tom Pruitt in 1921 (`tom-killed`) | The seams' opening cutscene. Not in Act 2's own rows. |
| The colliery left four men under a fall and called it God (`section-four`) | Dot, on Section Four's card: four men alive, a guard instead of a crew (`hook[a2_9_section_four]`). Strand at the gate: "company business" (`cases[section_four].opening.says`). The shift boss in the close: "The company's calling it an act of God, and I told them those props wouldn't hold." (`story[section_four].cracked[0]`). "As it called Tom Pruitt's death" rests on the seams' panel. |
| A fifth tapping under the four (the plan's wrongness) | The shift boss, as Dig them out opens (`new:fight:section_four:beat-line`); the fifth tap-mark drawn deeper. |
| Hale came for the photographers in wet shoes (the tell) | Picture only: Section Four's close. |
| The deep shift come up not knowing their wives; Walt is among them (`deep-shift`) | Nell, on Down Number Nine's card (`hook[a2_midpoint_union_hall_thursday_night]`); the miner as it opens (`new:fight:down_number_nine:opening-line`); the deep shift drawn dark and humming, their move The Hum (`new:enemy:deep_shift:hum`); with *walt_home*, Walt at the cage, silent (picture). |
| The deep heading digs black glass, and the crates go up the Hill to Ashworth's League (`cil-crates`) | Down Number Nine: the heading's face drawn as black glass; Augie's line "My face in the glass moved a moment after I did." (`plan:STORY.md §5.2 [Close (30 words, 41 with the add)]`); the crates' stencil «Consigned to C. Ashworth · Civic Improvement League · Crown Hill» (`new:close:down_number_nine:painted`). |
| The company hired Coyle's guns as special police (`special-police`) | The day 5 Casebook line, on every lead card's mark: "The company has hired gunmen as special police." (`content.flags[coyle_asking].meaning`, renamed *special_police*). Coyle's name is dropped there; his link is the Deacon's Furnace's. |
| A voice tells Augie the Hill remembers its witnesses (`hill-remembers`) | The seams' day 7. |
| Hale wants the strike broken before the vote (`strike-broken`) | The day 9 Casebook line: "Mayor Hale wants the strike broken before election day." (`content.flags[dunne_paying].meaning`, renamed *strike_broken*). |
| Gorski runs against Hale | The seams' handbill under the door on day 10, painted GORSKI FOR MAYOR; Gorski's close, "Nobody digs for Hale till then."; the seams' closing cutscene (Gorski elected). |
| The men's notes are made out to the Trust, and Dunne threatens the gate (`rally-notes`) | The painted note in the Rally's close; Dunne as the men walk out: "Go sit down in Number Nine, then! I've got the key to the sluice gate." (`plan:STORY.md §5.2 [Steps, the build's numbers re-keyed] #2`). |
| Dunne tells the floor Augie is company | Dunne, as the Rally opens: "That's a company man, boys. Throw him out." (`cases[union_hall_thursday_night].opening.says`). |
| The men sit down in Number Nine until the vote | Gorski's close: "We're going down to sit in Number Nine until election day, Mr. Sloane." (`story[union_hall_thursday_night].cracked[0]`). |
| Three portraits since 1889, one face (the tell, "family resemblance") | Picture only: the Rally's three portraits and their plaques «Mayor Hale 1889 · 1909 · 1929». The line "Family resemblance." is cut; the plaques are its dull cover. |
| Dunne opened the gate and the water took him | Picture: Dunne's green hat by the open valve wheel in the boss's first frame, after his threat at the Rally. No line says it. |
| Hale floods his own men's sit-down, and the water does not touch him (`hale-floods`) | The boss: Hale in the water, dry, "Come on in, Mr. Sloane. The water's fine." (`cases[sluice_gate_nine].opening.says`); no damage number over him; the strikers in the water; his trait chip (rules text, not this section). |
| Hale takes Ashworth's money (`hale-takes-money`) | Hale, when the paymaster's book fills: "Mr. Ashworth gives to every good cause in Harrow, Mr. Sloane, and I'm proud to take his money." (`plan:STORY.md §5.2 [Together]`). |
| The paymaster's book is stamped ASHWORTH TRUST (`paymaster-book`) | The boss's close: the book floating open, «Ashworth Trust» on every page (`new:close:sluice_gate_nine:painted`). |
| Hale went under; Gorski has City Hall; the Trust keeps its paper (`hale-gone`) | The seams' closing cutscene. |

## The pool, the elites and the street (some runs)

| Fact (bible id) | Where a player gets it now |
|---|---|
| City Hall's briefcase: Coyle's guns paid a week ahead as special police (`briefcase`) | Last Call's close: the briefcase's seal and pay list (`new:close:last_call:painted`). Coyle's name is in neither. |
| The mayor's hand is cold (the tell) | Rosa, in Last Call's close: "I shook the mayor's hand once, in August, and it was cold and wet." (`story[last_call_at_the_gilded_bell].cracked[0]`). |
| Every Friday's money is signed for C. Ashworth, for the League, and every Monday goes to the mayor's committee (`hill-account`) | The Hill Account's close: the signature painted (`new:close:the_hill_account:painted`) and the night man's "Every Monday the same money goes right back out, pal, to the mayor's campaign." (`story[the_hill_account].cracked[0]`). |
| The envelope with Augie's name carries the Hale-for-Mayor Committee's stamp (`benny-envelope`) | Benny's close: the envelope painted (`new:close:bennys_envelope:painted`). Benny's "Three kids" is his beat line. |
| City Hall pays the special police twice what strikebreakers cost (`hall-pays-guns`) | Rosa's close: "The city pays its special police double what strikebreakers get, Sloane." (`story[rosa_hears_things].cracked[0]`). |
| Hale's radio voice ("Harrow endures") | Rosa Hears Things, as the last beat turns (`cases[rosa_hears_things].beats[2].line.says`), his face beside it. |
| Gus pours over three men who talked to the union's lawyers (`pour-night`) | Pour Night's note (`new:lead:a2_6_pour_night:note`) and the close: "We only talked to the union's lawyer, mister." (`story[pour_night].cracked[0]`). |
| Coyle burns the special police payroll; the pages that won't burn read men down the shaft, money up the Hill (`coyle-burns`) | Gorski's lead (`hook[a2_5_the_deacons_furnace]`) and the scorched pages «Special police, Number Nine, 40 men · Balance to the Hill Account» (`plan:STORY.md §6.2 [The Deacon's Furnace, what it reveals]`). |
| Who Leland Coyle is (the bible's note: each case that names him says who he is) | Gorski's lead names him with his bottling plant and his payroll; COYLE BROS. is painted on the trucks and crates. No other line names him. |
| Coyle's rye rides colliery cars to the company store, bought at double (`rye-for-scrip`) | The Molly B.'s close: «Hale Colliery Stores» on the lid and the stevedore's "That's going up to the company store at Number Nine. The miners pay double for it." |
| Walt's four reports: Number Nine runs under the lake past the survey; they put him on the deep shift (`walt-reports`) | Nell's lead (`hook[a2_2_the_steward_in_the_footing]`) and the report and survey map in the close (`new:close:the_steward_s_report:painted`). |
| Ostrow's 1889 plate: forty drowned and the mayor's grandfather dry at the gate (`plate-1889`) | Ostrow's beat line (`cases[glass_plates].beats[1].line.says`) and the plate drawn, «Number Nine · 1889». |
| City Hall never looked at the inspector's plates | Ostrow's close. |
| Big Sal collects for the Trust: the Ragman's dead, his paper isn't (`sal-collects`) | The Numbers Man's close (`story[the_policy_writer_act2].cracked[0]`). |
| Company divers at a coal mine (the tell) and their cover | The Pit Mouth's close: the haulers in brass helmets (picture) and the miner's "Those are company divers, mister. They work the old flooded tunnels." |
| The exhibits for Act 3's Ball: Walt's survey, Ostrow's plates, the special police figure, the Hill Account's signature, Coyle's unburned pages | Each case's close, and the Casebook (`content.flags[survey_read]`, `[plates_read]`, `[payroll_figure]`, `new:flag:hill_signed`, `new:flag:coyle_pages`). |
| The lamp pin (*lapel_lamp*) | Drawn in the Rally's close and named in the Casebook (`content.flags[lapel_lamp].meaning`). |

## What I assumed of the other sections

- **Seams** (checked against `seams.words.json` as committed). The opening cutscene ends on Dot at the office door at night ("My pa died down there.") and Number Nine's pithead at dawn with HALE COLLIERY · NO. 9 on the headframe, so Dot brings Section Four in the morning; their note that "Act 2's call tells it next" is met by her lead card, the call itself being cut here. Their arrivals match this section's corners (`act2.pictures.md`), the Fish Trucks' evening paper included. Day 5's toe tag, day 7's gray glove and day 10's handbill (LAST RALLY BEFORE THE VOTE · GORSKI FOR MAYOR) are theirs; the handbill introduces the Last Rally, which has no lead card here, though their row reads as if it had one. The closing cutscene tells Hale's end and Gorski's win.
- **Act 1.** Dunne is known from the Ragman's close (`first-run.new.md` 113: "Dunne's people out at the Cut"), so "Dunne's delegate" and "Dunne's gunman" read; Big Sal is known from his elite; "the Hill" from the Ragman.
- **Chrome** (checked against `chrome.words.json`). The Miner (was Sandhog), the Hired Gun (was Torpedo), the Precinct Detective and the Cop on the Take, the union man (the Steward's delegate), Shore up the tunnel and Find the betting slips; Hale's name is Mayor Hale. Doc, Feld and Dot carry their names under their faces. The Casebook's heading and its "Writes in the casebook:" frame stay as built, so its lines here are exhibit names and short sentences.
- **Act 3.** Dot's "Nobody looks for girls like me" leaves Last Call for Discovery; the Ball's case card lists the exhibits by its own names.

## Lost: facts nothing carries any more

| Fact | Was carried by | Does the story still read? |
|---|---|---|
| Benny is Augie's old partner | Augie's narration in the lead text and opening | Yes: Benny calls him Augie, and he is godfather to two of Benny's kids. |
| Why the Bell was raided (a missed envelope to Coyle) | Last Call's lead text and opening | Yes: a raid needs no reason at a speakeasy. |
| Benny watched the raid and arrested nobody | Last Call's passed close | Only as a picture (Benny at the front door in the fight). |
| The miners are paid in scrip | The Molly B.'s close, the Numbers Man's (plan v2) | Yes: "the company store" and "pay double" carry the squeeze; the debt chain is the seams' Dot and the Rally's stamped notes. |
| "Local 12" by name | Leads and the Rally's opening | Yes: "the union" and the Union Hall say it. |
| Gorski's platform, "a mayor who's been down a shaft" | The Rally, when Get the floor fills | Yes: the seams' handbill says he runs; why the miners back him is the cave-in. |
| Hale's motive in his own words ("A strike is a kind of drowning. I simply hurried it.") | The boss, when Close the gate fills | Yes: day 9's line, Dunne's threat and Gorski's sit-down give it. |
| "Family resemblance" said aloud | Gorski at the Rally | As a picture: the three portraits and their plaques. A player who does not look misses the tell, which the plan allows (tells are optional). |
| Dunne went under at the wheel, said | The boss's opening | Only as a picture: his hat by the wheel. A player who misses it still sees he is gone. |
| The Deacon reads Lamentations to his men | The Furnace's lead text and opening | Yes: his opening line is Lamentations. |
| Gus pours a new headframe's footings | Pour Night's lead text (plan v2) | Yes: "pours at ten" and the forms say enough. |
| The coal heading was photographed the week Walt went down | Glass Plates' lead text (plan v2) | Yes: the plate of 1889 is what the case is for. |
| The deep shift's hum, said | The plan's tease line | As the move The Hum and a drawn hum-mark. |

Cut by the plan, not by this rewrite: the black book's path through Act 2 (Dot at the Bell, *dunne_paying*'s fifty dollars, the gate's `told`), the subway dig and the Crown Line, the Treasury men, *cave_in_unanswered*.
