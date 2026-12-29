# Every picture this game lacks, or shows with a stand-in

For whoever paints them, all in one go and in one hand. Written by a program out of the game's own lists on 28 December 2026, so nothing is forgotten; what stands there now can be seen in `pictures/*.png`, each under the name it has here.

Painted already, by the figures' module (`client/figure/drawn/`): Doug and all his clothes, Tess, 36 strivers at work, signing and behind a mower, his room at 7:00, at 11:40 and at 5:00, the night bus itself, the tag. All else is drawn by a program in plain shapes and waits for this.

## Sizes

- **A room is cut open and has two floors, one for each row:** the upper one's boards from 122 to 146, a dark slab to 153, the lower one's boards from 205 to 246. On a phone it goes up by 16 dots, and the same floors fit.
- **From act 2 on the room's own thing is as high as both floors** (70 to 238): the panel with the windows lies over its upper half early in a fight, a full row sits before its lower half late in it, and one half is always seen.
- **An act's opening is 512 x 288** and fills the page; he, and Bryce on the first morning, are drawn into it (client/figure/opens.ts).
- **A whole picture: 640 x 360 dots**, a PNG without half-transparent edges. One dot is 3 points wide on a desk and 1.5 on a phone. The middle 480 x 228 is seen on every screen; the rest is wall, sky and floor that may be cut off.
- **A room of a fight** is a whole picture with people in front of it. Counted from the upper left: they stand upstairs with their feet at 128, his row sits with its feet at 222, both from 88 to 400 across. STILL UPSTAIRS covers 415 to 555 across and 55 to 142 down; the cards cover all below 240. So the room's own thing stands at **394 to 540 across, its foot at 236, up to 90 high**, and is known from there. A long line of floor at 236.
- **Everything is grey** (`G` in client/figure/cities.ts). Colour is his, that of whoever has signed, and of a mown lawn. So a street comes twice: as it is, and mown (or its lawns apart, 6 plots of 92 x 24).
- **Somebody**: as in `drawn/` (a sheet of 132 x 158, the feet at 148), or as pictures of that size: work (4), wait, signed (2), sit (2), mow (8 paces on the wider sheet), and a face of 56 x 58, calm and asleep. In colour; the grey is made from it.
- **A card: 80 x 72 dots**, the floor's middle at 40, 44; what counts lies between 18 and 62 across, for a hand of ten shows no more.

A painted file goes into client/figure/painted/ under its name here, and the drawn one steps back by itself: `room/slides.png` for the room of a fight, `dayton/street.png`, `elevator/pitch.png`, `opens/2.png`, `shop.png`. Whoever leads the game connects a name that has no place there yet when its first file comes. One can come without the others.

## 1. Not there at all, or somebody else stands in

| No. | Name | What | Where in the game | What is seen now | Size |
|---|---|---|---|---|---|
| 1, done | `covers` | **The Temp.** At somebody else's desk, with somebody else's badge. Does what whoever sits after him does. | fights of all four acts, from the first office on; may sit in the row for a whole run | the office worker of the sheet | somebody |
| 2, done | `opens/2` | **Act 2 opens.** Tuesday, 5:30: he gets out of the bus before a city of three floors. | after the night bus, before the calendar | nothing; the calendar comes at once | whole |
| 3, done | `opens/3` | **Act 3 opens.** Thursday, 4:30: a larger one, it is still dark. | after the night bus, before the calendar | nothing; the calendar comes at once | whole |
| 4, done | `opens/4` | **Act 4 opens.** Friday, 3:00: New York or San Francisco, he very small in front of it. | after the night bus, before the calendar | nothing; the calendar comes at once | whole |
| 5, done | `opens/1` | **Act 1 opens.** Saturday, 7:00, he in the door with the list and the sign, the street before him, Bryce mowing. | after the kitchen, before the first calendar | nothing | whole |
| 6, done | `lawn` | **Two Lawns**, the first fight of many runs: only the street; it wants Bryce's lawn beside Doug's, one like a carpet and one knee-high. | act 1, a fight | the plain street of the town | whole |
| 7, done | `lunch` | **Lunch with Dad**: a laid table, two chairs, one with DAD on it; nothing at the right. | act 1, the last building | the terrace of all outdoor rooms | whole |
| 8, done | `breakfast` | **Second Breakfast**: a laid table, an empty chair; nothing at the right (it wants a second breakfast, much too large). | act 3, the last building | the same terrace | whole |
| 9 | `closet` | **Where he dresses**: his mirror, a chair with what he has taken off. | the opening, and after every piece found | a striped wall and empty hangers | whole; clothes lie over the middle |
| 10, done | `robe` with gloves | **The Bathrobe with gloves on.** Its cuffs end like two clubs, and whatever gloves he wears are hidden (hands.md D4, D7). | the mirror, every fight | the robe without hands | the figure's |
| 11, done | `chinos` | **The Pressed Chinos** have the very colour of his hands: he looks as if he had no trousers on (D2). | the mirror, every fight | as said | the figure's |
| 12, done | `pass` with cards | **The last night**: he has none of the staff cards at his neck (D5). | the bed before the last building | as said | the scene's |

## 2. The rooms of the fights (47 more)

Seen longest of all: a fight takes two to ten minutes, and nothing else is on the page behind it. Whole pictures. The first of each kind helps most; the four kinds are office, apartment, terrace and roof lawn, and a room is one of them with its own thing at the right.

| No. | Name | Its own thing, as it is drawn now | Act | Kind | What waits at the top |
|---|---|---|---|---|---|
| 13, done | `recoveryroom` The Recovery Room | an old butcher's shop; bath robes on the hooks, in the open cold store a massage table on a hill of ice | 1, a fight | office | Biohacker |
| 14, done | `smoothie` The House with the Blender | a blender as large as a child on a kitchen island | 1, a fight | apartment | Morning Person |
| 15, done | `slides` Consulting, Second Floor | a slide on a screen, 1 OF 94 | 1, a fight | office | Motivational Speaker |
| 16, done | `kitchen` The Office Kitchen | fridge, coffee machine, WASH YOUR CUP | 1, a fight | office | Motivational Speaker |
| 17, done | `study` The Study Room | a wall of books, a lamp | 1, a fight | office | First-Year Lawyer |
| 18, done | `errands` The Run Club's Office | a shelf of running shoes, 5K | 1, a fight | office | Thought Leader |
| 19, done | `golfhouse` The House on the Golf Course | a putting green, a bag of clubs | 1, a luxury apartment | apartment | Senior Partner |
| 20, done | `homeoffice` The House with the Home Office | three screens and a ring light | 1, a luxury apartment | apartment | Brand Coach |
| 21, done | `sauna` The House with the Sauna | a sauna of planks, 90 degrees | 1, a luxury apartment | apartment | Chief Efficiency Officer |
| 22, done | `phones` The House with the Three Phones | three old phones ringing | 1, a luxury apartment | apartment | Chief of Staff |
| 23, done | `boxes` The House with the Moving Boxes | a white empty house, the sun throws a window cross over everything; sofa, bed and television are still boxes | 1, a luxury apartment | apartment | Team Lead |
| 24, done | `lawoffice` The Law Office | all white, two thousand binders alike; on a pair of scales one sheet of paper weighs more than a mountain of files | 2, a fight | office | Senior Partner |
| 25, done | `nightdesk` The Night Desk | three clocks, a camp bed under them | 2, a fight | office | Team Lead |
| 26, done | `garage` The Garage | a roller door, tools, a tyre | 2, a fight | office | Team Lead |
| 27, done | `longtable` The Long Table | one table with sixteen chairs | 2, a fight | office | Chief of Staff |
| 28, done | `thesis` The Doctorate Office | the deepest cellar of a library; somebody has lived there for fourteen years, with a Christmas tree that has no needles left | 2, a fight | office | Senior Partner |
| 29, done | `standing` The Standing Desks | an old school gymnasium; all chairs are pulled up on the climbing ropes, one stands in a glass case | 2, a fight | office | Chief Efficiency Officer |
| 30, done | `villa` The Retirement Villa | two deck chairs, a parasol, a pool bar | 2, a luxury apartment | terrace | Senior Partner |
| 31, done | `penthouse` The Penthouse | a grand piano nobody plays | 2, a luxury apartment | apartment | Chief of Staff |
| 32, done | `triplex` The Triplex | a black house at night; a white staircase that ends at the ceiling, a bust | 2, a luxury apartment | apartment | Chief Efficiency Officer |
| 33, done | `retreat` The Writing Retreat | a typewriter, crumpled paper | 2, the last building | apartment | Serial Founder |
| 34, done | `thirteenth` The Thirteenth Car Wash | a car between the brushes, 13 | 2, the last building | office | King of the Car Washes |
| 35, done | `studio` The Podcast Studio | ON AIR, foam on the wall, two microphones | 3, a fight | office | Brand Coach |
| 36, done | `glassfloor` The Glass Floor | a glass bridge between two skyscrapers, the city under one's shoes; a plant wears a blindfold; DO NOT LOOK DOWN | 3, a fight | office | Senior Partner |
| 37, done | `corridor` The Corridor | the corridor of a ministry that goes round in a ring; a tree has grown out of a mail trolley on its way | 3, a fight | office | Chief of Staff |
| 38, done | `boathouse` The Boathouse | two rowing boats on a rack, oars | 3, a fight | office | Team Lead |
| 39, done | `places` The Kindergarten Office | a slide, letter blocks, small chairs | 3, a fight | office | Chief Efficiency Officer |
| 40, done | `screens` Eight Screens | eight screens, one chair | 3, a fight | office | Senior Partner |
| 41, done | `sleeplab` The Sleep Lab | the ward of an old lung hospital in the stripes of its blinds; a paper strip that has never stopped hangs over all the beds | 3, a fight | office | Brand Coach |
| 42, done | `gym` The House with the Gym | a barn made over; in every stall a dumbbell, each larger than the last, with a blanket and a bucket | 3, a luxury apartment | apartment | Team Lead |
| 43, done | `members` The Members' Club | two leather chairs, a portrait | 3, a luxury apartment | apartment | Philanthropist |
| 44, done | `heights` Marina Heights | a white round room of 1967 over a harbour, a pit to sit in; a telescope that looks at a model yacht in a bowl | 3, a luxury apartment | apartment | Passive Income Man |
| 45, done | `quiet` The Quiet Floor | an old flat with stucco where nothing may make a sound: the clock wears a coat, the door handles wear mittens; SHH | 4, a fight | office | Senior Partner |
| 46, done | `tower` The Tower | a skyscraper that is not finished; a whole office hangs on the hook of a crane | 4, a fight | office | Chief of Staff |
| 47, done | `gala` The Charity Run | FINISH, a cheque of $10,000 | 4, a fight | office | Philanthropist |
| 48, done | `summit` The Summit | a painted mountain, a lectern | 4, a fight | office | Team Lead |
| 49, done | `waiting` The Waiting List | a disused station hall; a pot plant has grown along its whole arch; NOW 0012, YOU 9048 | 4, a fight | office | Chief Efficiency Officer |
| 50, done | `helpline` The Help Line | booths with headsets, WAITING: 9 | 4, a fight | office | Chief of Staff |
| 51, done | `plunge` The Cold Plunge | an old swimming bath frozen over, a hole in the ice; four bath robes have frozen stiff and wait their turn; 2:00 | 4, a fight | office | Brand Coach |
| 52, done | `winewall` The Apartment with the Wine Wall | a wall of bottles | 4, a luxury apartment | apartment | Senior Partner |
| 53, done | `pool` The Apartment with the Pool | a terrace at night; the pool is empty but for one puddle, and in it a rubber duck; his row sits on the bottom | 4, a luxury apartment | terrace | Passive Income Man |
| 54, done | `garden` The Garden on the Roof | raised beds with price tags | 4, a luxury apartment | roof lawn | Philanthropist |
| 55, done | `rooflawn` The Lawn on the Roof | a lawn on a tower, a sprinkler, KEEP OFF | 4, the last building | roof lawn | Bryce's Father |
| 56, done | `plsfix` Pls Fix | a printer, a drift of paper, V19 FINAL FINAL 2 | 4, the last building | office | Vivian |
| 57, done | `smalltable` The Very Small Table | a dark old lecture theatre, all its portraits look at one very small table on a stone | 4, the last building | office | The Admissions Lady |
| 58, done | `posted` Keep Me Posted | the sorting hall of a post office at night; six chutes, one rack of boxes, all of it for one person | 4, the last building | apartment | The Investor |
| 59, done | `lighthouse` The House Where the Light Is Always On | a lighthouse in a living room | 4, the last building | apartment | Twelve Founders |

## 3. The streets (20)

Behind every offer of cards, every choice of who comes along, and the calendar's edge. Whole pictures, with the lawns mown and not. The true thing of the town stands at the right, 40 to 100 dots wide, its foot at 252.

| No. | Name | Act | What is seen there |
|---|---|---|---|
| 60, done | `dayton/street` Dayton, Ohio | 1 | A wing sticks out of a neighbour's garage. |
| 61, done | `madison/street` Madison, Wisconsin | 1 | A plastic flamingo in your grass. Only the head shows. |
| 62, done | `muncie/street` Muncie, Indiana | 1 | A man with a notebook on the sidewalk, looking from Bryce to you. |
| 63, done | `akron/street` Akron, Ohio | 1 | Bryce mows the devil strip too. |
| 64, done | `duluth/street` Duluth, Minnesota | 1 | The bridge is up. Bryce runs on the spot in front of it. |
| 65, done | `syracuse/street` Syracuse, New York | 1 | A traffic light with the green on top. |
| 66, done | `binghamton/street` Binghamton, New York | 1 | A carousel, and a line of people each holding one piece of litter. |
| 67, done | `yakima/street` Yakima, Washington | 1 | A sign: THE PALM SPRINGS OF WASHINGTON. |
| 68, done | `lincoln/street` Lincoln, Nebraska | 1 | A storm comes; on the roof of a diner, tied down with ropes, a bowl of chili with a cinnamon roll in it. |
| 69, done | `mobile/street` Mobile, Alabama | 1 | Beads in the tree. Bryce is up there getting them out. |
| 70, done | `pueblo/street` Pueblo, Colorado | 1 | A burger in a bowl, somewhere under the chile. |
| 71, done | `altoona/street` Altoona, Pennsylvania | 1 | Square pizza with a slab of yellow cheese on it. They know. |
| 72, done | `saltlake/street` Salt Lake City | 2 | Somebody walks down the corridor in ski boots. |
| 73, done | `raleigh/street` Raleigh | 2 | Somebody is defending his doctorate to the ice machine. |
| 74, done | `pittsburgh/street` Pittsburgh | 2 | Six alarms next door, four minutes apart. |
| 75, done | `austin/street` Austin | 3 | A man screams in an ice bath. Then he does it again for the camera. |
| 76, done | `boston/street` Boston | 3 | Rowers on the river, and somebody small with a megaphone. |
| 77, done | `washington/street` Washington | 3 | Through the wall: "Let's circle back." |
| 78, done | `newyork/street` New York | 4 | A mower, far above you. |
| 79, done | `sanfrancisco/street` San Francisco | 4 | A calm voice through the wall, all night. |

## 4. The elevators (12, and what comes of each choice)

The words of 27 December; what is said and done there now is in `content/events.ts`, and was written to these paintings. The buses are `painted/ride/`, by the same names.

At the left third of the page on a desk: **the middle 202 x 255 dots are seen**, on a phone 169 x 228. Doug stands at 215 across with his feet at 276, all else is the elevator and who is in it. In a painted one he is 1.6 times as large as in the drawing (`paintInElevator`), for a cabin is narrow: whoever is with him is about 165 dots high, and the cabin fills 195 to 398 across. All twelve and what each shows after either choice are painted (`elevator/NAME.png`, `elevator/NAME-CHOICE.png`).

| No. | Name | What | After a choice |
|---|---|---|---|
| 80, done | `elevator/accounts` Somebody from Accounts | The elevator stops between two floors. The man beside you has a spreadsheet, and now he has time. | `hear`: "And that was only the first tab," he says. The doors open.<br>`yours`: He shuts the spreadsheet. He asks how the hammock is hung. |
| 81, done | `elevator/mirror` The Mirrored Elevator | All four walls are mirrors. Somebody has left a coat bag on the rail. | `bag`: It is a vest. In the mirrors, four of you try it on.<br>`speech`: Four of you say "sure". One of them means it. |
| 82, done | `elevator/movers` Forty Boxes | A woman is taking forty boxes down by herself. This is the second. | `carry`: "Keep the jacket," she says. "It was in box nine."<br>`sort`: She tapes it shut and writes MISC on it. |
| 83, done | `elevator/clipboard` The Girl with the Clipboard | It is Bring Your Daughter to Work Day. She is nine, she has a clipboard, and she runs the elevator. | `form`: She reads it twice. Then she gives you her pen.<br>`rules`: "Everybody does one thing," she says. "At the same time. I say when." |
| 84, done | `elevator/voice` The Voice in the Elevator | "Somebody will be with you in two hours," says the voice. A courier on the floor says that it said so two hours ago. | `sleep`: It was for somebody on the ninth floor. It is very good.<br>`climb`: Up there are cables, and somebody's driving gloves. |
| 85, done | `elevator/pitch` The Elevator Pitch | He has until the top floor to explain his company. The elevator stops, and he starts again from the beginning. | `hear`: "So, are you in?" he asks. You get it in writing.<br>`what`: He crosses out one line after the other. One of them is yours. |
| 86, done | `elevator/leaving` Somebody's Last Day | There is a cake on the floor, and a card that everybody has signed. Nobody can say who is leaving. | `slice`: It said GOOD LUCK and a name. You have eaten the name.<br>`you`: Everybody claps. There is an envelope, and you have to say a few words. |
| 87, done | `elevator/alarms` Six Alarms | A doctor in training has sat down for a moment and is asleep. Six alarms are set, four minutes apart. | `off`: It is quiet all the way up. Somebody else takes the shift.<br>`take`: The one for 4:55. Nobody will miss it. |
| 88, done | `elevator/retired` Retired at Forty | He retired at forty, and he has a schedule for it. Now is when he stretches. | `join`: He writes down eleven minutes for you. You are ahead of the plan.<br>`after`: He looks at the schedule for a long time. Then he lies down on the floor. |
| 89, done | `elevator/sleep` The Woman Who Sells Sleep | She sells an app for falling asleep. She has been up with it for two nights. | `buy`: It is rain on a tent. You are gone before the tent is up.<br>`show`: You shut your eyes. She writes down: "No app?" |
| 90, done | `elevator/bet` The Bet | He runs in the elevator, so as not to lose the time. He has bet that you get out first. | `stay`: On the ninth floor he is out of breath, and you are still standing there. He pays.<br>`plug`: The belt stops. "Keep it," he says. "I have one on every floor." |
| 91, done | `elevator/club` Have You Two Met? | He owns a club, and looks past you for somebody better. There is nobody else in the elevator. | `past`: He turns round to see who it is. It takes him four floors.<br>`know`: He gives you the plan of the tables. You may sit where you like. |

## 5. The beds (20)

Once or twice in every act. **On a desk one dot is 2 points here: 720 x 287 are seen**, so these are 720 x 360. He stands or lies in it himself (`drawn/`); Tess's cap and a note are on the pillow.

| No. | Name | What |
|---|---|---|
| 92, done | `<town>/bed`, one for all twelve towns of act 1 | a hammock between two trees in a neighbour's yard; the town's thing stands beside it |
| 93, done | `saltlake/bed` Salt Lake City | the attic of a ski lodge under a pointed roof; a trout in goggles, skis that drip |
| 94, done | `raleigh/bed` Raleigh | a motel room, narrow, the town's thing has come in with him |
| 95, done | `pittsburgh/bed` Pittsburgh | a cellar; in its one slit of a window other people's shoes; a chair kept free in here too |
| 96, done | `austin/bed` Austin | a low glass room at a dark pool; six guitars with blankets, tuned and put to bed |
| 97, done | `boston/bed` Boston | a cabin with ribs and a porthole; a sailor suit hangs on an oar |
| 98, done | `washington/bed` Washington | a state room far too large, a bed like a ministry for one person, a door behind a rope |
| 99, done | `newyork/bed` New York | deep night, a hundred floors up, glass from edge to edge; a bed so wide that those at its two ends ring each other up |
| 100, done | `sanfrancisco/bed` San Francisco | the house leans and books put it right; the steep street in seven panes; oranges have rolled into the corner |

## 6. Pages that come once or often

| No. | Name | What | Where | Size |
|---|---|---|---|---|
| 101, done | `kitchen` | the fridge with THIS WEEKEND on it, he takes the list and goes out | the first minute | whole |
| 102, done | `shop` | a closing-down sale, a clerk at the door, ALL MUST GO | once or twice an act, behind ten cards: quiet in the middle | whole |
| 102a, done | `closet` | where he dresses: an old mirror, bare hangers, the chair with all he has ever taken off | what he has found, and what he puts on: quiet in the middle | whole |
| 103, done | `neighbour` | somebody holds a list out of the window; asleep once he has given it | after every fight, beside the cards: eight people, four in a wooden house and four in a tower | 132 x 140 each, awake and asleep |
| 104 | `bus` | the stop, the skyline and the road; the bus and whoever is in it are the module's | after acts 1 to 3 | 844 x 360 |
| 105 | `bushome` | the same by night, nobody at the stop | the end | 844 x 360 |
| 106 | `givenin`, acts 2, 3 and 4 | five in the morning, he is up; whoever beat him is glad for him outside the window | a lost run | whole |
| 107 | `calendar` | the ground under the map: streets, blocks, water, for each of the 20 cities | every choice of a way | today drawn from lines in client/plans.ts, 5 dots a cell; can stay |
| 108, done | `cover` | the picture of the game outside it: he in bed and laughing, they mow | the page of all games | 1280 x 720, and a square of 512 |

## 7. The cards (66)

80 x 72 dots each, all of them drawn now and readable; last in the row unless one hand is to have done everything. Name, and what is in the picture of `pictures/cards.png`.

`lawn` The Lawn · `gutters` The Gutters · `garage` The Garage · `drawer` The Drawer Nobody Opens · `duck` Shrug · `you` Mine Too · `promotion` Promotion · `agency` Unpaid Internship · `allhands` All Hands · `welcome` Welcome Pack · `offer` Job Offer · `hotdesk` Hot Desk · `firstday` First Day · `nightshift` Crate of Cans · `quick` One More Thing · `alarm` Alarm, 4:55 · `everyone` Everybody, Now · `noclocks` Vending Machine · `fasttrack` Fast Track · `demotion` Demotion · `titles` Titles for All · `sametitle` Same Title · `month` Employee of the Month · `team` Healthy Competition · `gossip` Humblebrag · `carpool` Up at Five · `meeting` Stand-Up · `openplan` Open Plan · `readout` Per My Last Email · `ooo` Out of Office · `conference` Quick Call · `copier` Reply All · `everybody` Cc Everybody · `archive` 4,000 Unread · `hedge` The Hedge · `recycling` The Recycling · `sowhat` So What · `sleepin` Sleep In · `referral` Referral Bonus · `headcount` Headcount · `wedding` Somebody's Wedding · `friends` Bring a Friend · `letgo` Let Him Go · `party` Block Party · `treadmill` The Treadmill · `sleepwalk` Sleepwalking · `snooze` Snooze · `dayoff` A Day Off · `openbar` Open Bar · `attic` The Attic · `bookcase` The Bookcase · `passwords` The Passwords · `overqualified` Overqualified · `cake` Birthday Cake · `options` Stock Options · `groupchat` The Group Chat · `parking` The Parking Space · `olympics` Team Olympics · `seating` The Seating Plan · `trophy` Trophy Shelf · `urgent` URGENT · `voicemail` Forty Voicemails · `unsubscribe` Unsubscribe · `thread` The Long Thread · `inboxzero` Inbox Zero · `receipts` Read Receipts

## Which first

1. The Temp. 2. The four acts' openings. 3. One room of each of the four kinds (`slides`, `golfhouse`, `breakfast`, `rooflawn`), so that we see them behind a fight before the other 46 are painted. 4. The rest of the rooms. 5. Streets, elevators, beds. 6. The rest.

## The buses (29 December)

`painted/ride/`: ten buses for the encounters of that kind, and what twelve choices change in them (`NAME-CHOICE`, a lost gamble `NAME-CHOICE-lost`). Each is another bus, at another hour,
seen another way, and all of them are grey but Tess's own, whose poles and seats have their colours. The game draws Doug in them, his feet at 270, 275 of the 640 by 360, and whoever the story is about at 350, 275; the page shows about 216 to 424
across, and what tells the story lies within that. The lamps of the traffic light (`race`) and the telephone on the floor (`shoulder`) are set by program and not painted.
