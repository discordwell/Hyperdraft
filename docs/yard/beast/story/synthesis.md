# Everybody Back In

Story, cast and world for the third YARD game (id `beast`). Stage T2's synthesis, written 2026-12-10 from five blind
drafts and three judges, and revised the same day against the referee's ten findings and then its five.

Three drafts reached the same villain on their own: a polite thing that opens every door. This story is built on that.
Its villain's rule and first exchange are draft-4's, its ending is draft-1's, its companion, its book and its cell with
no lock are draft-3's, and the shape of its data and its hook sentence are draft-2's. Section 13 says what came from
each draft, what was dropped, and where the judges disagreed. The story as data is `yard/games/beast/bible/story.ts`;
the title and the hook are in `yard/games/beast/game.json`.

## On one page

- **The hook.** Every monster in the Site breaks out, you included, and you'd rather lock every one of them back up,
  guards and all, than walk out the open door.
- **As a player would say it.** "You're a monster who loves cages. The whole place breaks out, and instead of escaping
  you lock everybody back up, even the guards."
- **The title.** *Everybody Back In*.
- **The villain.** The Porter: a small, neat, very old man in a hall porter's coat, who smiles at doors and never at
  you. Anything that locks, opens for him. He holds a door for whoever is behind him and goes through last. On the
  first night of every run he is holding the Beast's own cell door: "After you."
- **The premise in three sentences.** You are the Beast, a monster who loves a cell so much that yours has no lock,
  and you are one day short of a hundred in it. That night the Porter opens every door in the Site, and when you
  politely tell him to go first he does, all the way up toward the front gate, with everything in the Site walking
  out behind him. You go after him, and you put every monster, every guard and the Director back in a cell before
  you shut the gate from the inside.
- **The run, act by act.** The run goes up.
  - Act 1, *The Deep Cells*. Your own block, in the dark at the bottom of the Site. Fill the cells again, and catch the
    Counting Man, which the Porter let out by hand and which found the whole night shift.
  - Act 2, *The Offices*. The Foundation's own floor, under lights that never go off. Cage the staff by their own rule,
    and cage the Director, who is opening the way out so that her people can go home.
  - Act 3, *The Yard*. The front gate, at night in the rain, with a town at the bottom of the hill. Cage everything
    that got this far, and then the Porter, who is holding the gate.
- **What it costs.** Every door you walk past, its thing goes up the stairs ahead of you, and it is at the front gate at
  the end. A sleep, a card raised or a visit to Nan at home is paid the same way, with a door. The rule that lets you
  cage the staff takes Ruth: you shut her in yourself, and to use the rule on the Director you have to open a cell,
  which you have never done. The Director turns her key before you reach her, so the gate opens whatever you do. And the
  only thing that holds the Porter is you: he holds your cell door for as long as you do not walk out of it, so you
  never can.

## 1. The hook

**One sentence.** Every monster in the Site breaks out, you included, and you'd rather lock every one of them back up,
guards and all, than walk out the open door.

**As a player would say it.** "You're a monster who loves cages. The whole place breaks out, and instead of escaping
you lock everybody back up, even the guards."

**The owner's words, and where each is.**

| The owner said | In the story | On the screen |
|---|---|---|
| You are the Beast, an SCP, a send-up of the challenge-video host (LN6, LN12 (1)) | An anomaly the Site keeps, with a host's habits: everything is a challenge, a count, a prize, and he plays to the Site's security cameras as if they were his own | A shaggy, grinning monster a head taller than any door, in a Site jumpsuit far too small, chalk behind his ear, grinning up at the camera in the corner of his cell |
| He lives to put things into cages (LN6) | Everything he beats goes into a cell on his own block, with its days chalked on the door | His block fills over the run, one door a catch |
| "What happens if I lock this guy in a cage for a hundred days" (LN7) | He was on day ninety-nine of his own hundred when the doors opened. The run ends on day one of the next | Ninety-nine chalk marks on his wall; one mark on every door he shuts; one mark at the end |
| SCPs are breaching and so are you (LN8) | Every door in the Site opens in the run's second picture, his among them | Every cell door down the block stands open |
| Locking up is more important than escaping; the Foundation too (LN8) | He turns the way out down three times: at his own door, when the Porter offers it at the gate, and on the road outside. The guards, the staff in their shelters and the Director all end behind a chalk mark | The gate shut from the inside; his cell door standing open in the last picture, and him not going through it |
| Comedy meets horror (LN11, LN12 (4)) | The Site plays it straight and the things in it are dangerous. Only the Beast thinks it is a great day | The speakers' flat voice over the Beast's grin |
| Abilities are video references (LN10) | The formats are in the pieces through his eye (section 12), and are A3's to name cards from | Section 7's pool |

**Its stakes fit the tone.** There are two, one for each half of the tone, and both carry the whole run.

- The comic stake is the Beast's. His hundred days were spoiled one day short, and he will not stand for a Site with
  its doors open. It is said in his first lines and paid in his last.
- The horror stake is the Site's. A town lies at the bottom of the hill, and Ruth lives on its first street. It is
  said once, by her, at the last fight, and it is never a joke.

**It carries the whole run.** The first picture is his cell: no lock, ninety-nine marks, and his count said up at the
camera in the corner. The second is the Porter holding its door. The last is the same cell, the same door held open
by the same hand, and the Beast on his bunk making one mark and saying it to the same camera.

## 2. The title

Two drafts picked the same title without seeing each other, and each searched it on 2026-12-10.

| Title | What the drafts' searches found | Verdict |
|---|---|---|
| ***Everybody Back In*** | draft-2 and draft-4: no game, film or book of that title | **The pick.** It is what the Beast says when the doors open and at the last fight, it is the goal, and it turns the genre's "everybody out" round. It carries no "Beast" |
| *Everybody In* | draft-1: no work of that title | Second. Shorter, and it loses "back": the joke is that they were in already |
| *A Cell for Everything* | draft-3: no work of that title | Third. A good line, and quieter than what he shouts |

The title is clear of the SCP Wiki's entry titles (section 10).

**Neither the title nor the hook is in any identifier.** The title is `title` in the manifest and the hook is `hook`
beside it. The bible's keys name roles: `player`, `villain`, `keeper`, `trader`, `guard`, `boss-1`, `boss-2`; facts are
`hook.*`, `rule.*`, `boss-1.*`, `boss-2.*`, `villain.*`; scenes are act and slot. `yard/games/beast/test/story.test.ts`
reads the title from the manifest and fails on any key that carries one of its words or a cast member's name.

## 3. The villain, and why each boss must fall

### The Porter

- **Who.** A small, neat, very old man in a long hall porter's coat with brass buttons and a peaked cap. His hands
  are bare. He smiles at doors and never at people. He does not hurry, and wherever he has walked, the doors stand
  open. He is small and smiling so that he cannot read as any tall, faceless figure.
- **What he is.** Anything that locks or latches opens for him. So the Foundation kept him in a room with no door.
  Last month somebody fitted that room with a fire door, because every room has to have one.
- **His manners.** He holds a door for whoever is behind him, and he goes through last. Tell him "after you", and he
  cannot say no: he goes first. The Beast tells him so in the run's first exchange, as a joke, and the Porter has been
  ahead of him ever since. The same two words put him in a cell at the end.
- **What he wants.** Every door open, and everything out through it ahead of him.
- **What he fears.** A room with no door.
- **When he is met.** The run's second picture, holding the Beast's cell door: "After you."
- **How he is in every act.** Act 1: he stops on his way up the block to hold one more door, and the Counting Man
  comes out of it. Act 2: he is heard over the Director's open microphone, offering to hold the gate for her staff. Act
  3: he holds the front gate, and lets things out one at a time.
- **How he fights.** He never raises a hand. He holds the gate, and he opens doors round the yard, and what comes
  through them is what the run walked past on the way up (section 6.1). A4 writes the moves.
- **How he ends.** In the Beast's own cell, holding its door open from the inside, waiting for the Beast to go first.
  The Beast never will.

**Why this villain.** He is the Beast turned inside out: the Beast cannot walk past an open door, and the Porter
cannot leave one shut. Nobody needs that said; it is in every scene they share. He is a loose thing that wants out
(research fork 8.10), not a light-hoarder, a gloved banker or a man who pays three bosses.

### The chain from each boss to him

A thing that opens doors gives no orders, so each tie is something the player sees or hears him do.

| Boss | Tie | Where every run gets it |
|---|---|---|
| The Counting Man (Act 1) | serves | The call, in the picture and the narration: "Halfway up the block he stops and holds one more door. Something big shuffles out of it and puts its face to the wall." |
| The Director (Act 2) | answers to | Act 2's call, over her open microphone. The Porter: "I'll hold the gate for them myself, Director. The shutters I leave to you." |
| The Porter (Act 3) | the villain | |

### Why each boss must fall, in the words read before the fight

- **The Counting Man.** A big, stooped thing that counts the way a child counts for hide and seek: aloud, with its
  face to the wall and its forehead on its arm. At a hundred it turns round and finds whoever is hiding. Looking at it
  does nothing; hiding from it is the mistake. Section 10 says how the look is its own.
  - Act 1's midpoint, Gus, through a locker door: "We all hid in these. It counted to a hundred, and then it found
    everyone but me." Nobody says what became of the night shift.
  - Act 1's late scene, Ruth reading its page: "The Counting Man. Do not hide from it." Then: "I've been hiding
    behind you all night."
  - At the fight: "At the end of the block, in the dark, something big with its face to the wall has counted to
    ninety-nine."
- **The Director.** The head of the Site for thirty years. She is a voice on the speakers, then a woman in a coat with
  a key.
  - Act 1, after the first door, on the speakers: "The shelters are shut, and they stay shut. If you are not in one,
    I'm sorry." Ruth: "She shut the shelter with me outside it."
  - Act 2's opening: "Anyone who has been near it is to be held." Ruth: "That means me."
  - Act 2's call: "I have two hundred people in the shelters, and I'm taking them home." "And everything else walks
    out behind them."
  - Act 2's midpoint: "The junior with the binder has been near the Beast all night. She is off my staff. Hold her."
    Ruth: "Six years, and she doesn't know my name."
  - Act 2's late scene: "Through the glass the Director turns her key, and the light for the front gate goes green."
  - At the fight: "The Director stands at the lift to the yard with her coat on and her key in her hand." "Stand
    aside. My people are going home."
- **The Porter.**
  - The intro: he holds the Beast's door on day ninety-nine. The Beast: "I had one day to go!"
  - Act 3's opening: "They are all walking to the front gate, and the Porter is holding it open." The Porter:
    "Everyone's leaving. You could go too."
  - At the fight, Ruth: "If they get through that gate, all of it goes down my street."

The Director is not a villain. She is saving her own people at the cost of strangers, by the book, and she is going
in a cell for it.

## 4. The cast

Seven people: the fewest that carry a villain, two bosses, a home and someone to walk beside the Beast.

| Person | Key | Who | Wants | Fears | A line of theirs | Introduced by, where |
|---|---|---|---|---|---|---|
| **The Beast** | `player` | the player; an anomaly the Site keeps in a cell with no lock | everything in the Site in a cell, with its days chalked on the door | a door left open behind him | "Right. Everybody back in." | the narrator, the first picture |
| **The Porter** | `villain` | section 3 | every door open, and everything out through it ahead of him | a room with no door | "After you." | the narrator, the second picture; Nan names him |
| **Ruth** | `keeper` | the junior who has brought his tray and read him his rules for six years; she carries the Site's book | to get through the night, and to see the Director answer for shutting her out | being shut in a cell, by anyone | "Morning. Same rules as always. No boxes, no locks, and no counting." | the narrator, the first picture; the Beast names her |
| **Nan** | `trader` | the oldest thing in the Site: a tiny old woman in a cardigan and an armchair, whose shadow on the wall is far too big. Sixty years in Cell One, and her door has stood open all night | to be left alone in Cell One with her door shut | being moved | "Shut the door behind you, dear. There's a draught." | the narrator, Act 1, at home |
| **Gus** | `guard` | the night guard who was on the Beast's door | to go home | the thing that counts, and after it anything that opens doors | "Don't look at me. I got out." | the Beast, Act 1's midpoint |
| **The Counting Man** | `boss-1` | Act 1's boss | to finish its count and find whoever is hiding | losing count | "Ninety-nine." | the narrator, the call |
| **The Director** | `boss-2` | Act 2's boss; she has no name in the game, only her title | her two hundred staff out of the shelters and home, whatever walks out behind them | a cell of her own | "This is the Director." | herself, on the speakers, Act 1 |

**Named, not cast.** The night guards, office security, the burn team and its captain, the tenant, the clerks, the
town. Each is a kind of fighter or a one-scene voice the narrator tells.

**Where each ends up.** Nobody the player knows dies. Gus is shut in his locker in Act 1, is out again in Act 2, and
asks to be locked in something in Act 3. Ruth is shut in the cell next to Nan's at Act 2's midpoint, by the Beast, and
let out at its close; she is the only thing he ever lets out. The Director is in a cell from Act 2's end, with her coat
on. The staff stay in their shelters, and each shelter door gets a chalk mark. Nan never leaves Cell One. The Beast
ends in his own cell, with the Porter.

**The Beast.** He is built from the SCP side and looks like no real person: no human face, no mark on his clothes, his
number blacked out on his jumpsuit and on his page (LN12 (1); every number up to 9999 is an entry of the wiki). He
talks like the host of a challenge video and never in the real man's words. He speaks at spine moments, one line at
a time; most of what he is shows in his face. He has no camera of his own: he plays to the Site's, the one in the
corner of his cell first (section 8).

**The book.** A fat binder with a page for every thing in the Site, each a flat rule. Ruth reads from it, and the page
is what the thing is: "Do not hide from it." The Beast's own page has a class on it, and the pictures at the seams show
it crossed out and written again (section 8).

## 5. The world

### 5.1 How it works

- **The Site.** A Foundation site under a hill outside a town, built in three floors. The cells are at the bottom, the
  staff work in the middle, and the yard and the front gate are on top. Nobody in the game gives it a number or a
  name: it is "the Site".
- **The Beast's cell.** It has no lock, because he has never once wanted to leave it. He counts his days in chalk, which
  his rules forbid, and tonight is ninety-nine.
- **Tonight.** The Porter's room has a door, so he is out, and every door in the Site opens at once. The staff run for
  the shelters, and the Director shuts them.
- **What the Beast does with what he beats.** He never kills it (LN12 (3)). It goes into a cage, then into a cell on
  his own block, and he chalks its first day on the door. That holds for guards and staff as much as for monsters.
  Every cell he fills is on his own block: on the floors above, a filled cage waits until it is taken down the stair.
- **The rule.** The book says anyone who has been near an anomaly is held for observation. A guard who comes at him
  with a net needs no rule: he cages whatever fights him, from the first fight on. The rule is for the Site's people
  who do not fight. He learns it at Act 1's midpoint and uses it on Gus, and at Act 2's close it holds the Director.
  Before that the Director turns it on Ruth, and the Beast, who follows a rule more eagerly than the staff do, shuts
  her in himself.
- **The lockdown.** Steel shutters are down over every way out. A shutter has nothing on it to open, so it is the
  one thing the Porter cannot get past. It lifts from the control room, with the Director's key.
- **Why things fight him.** The small things of the bottom floor are frightened of him and bite when cornered. The
  staff fight because to them he is one more thing out of its cell. The big things in the yard are not frightened of
  anything.

### 5.2 Three floors, going up

Neither earlier game of this yard goes up: the first walks a city and the second digs down.

| Act | Place | Ground | Light | What lives there | Why it fights |
|---|---|---|---|---|---|
| 1, *The Deep Cells* | The bottom floor: the Beast's own block and the halls round it, the laundry, the showers, the guard post, the deep store, the gym | Pale institutional green walls, cream tile, grey concrete underfoot | The emergency strips along the floor, a pale green-white, and the white strip lights stuttering on and off. Between them the dark is a deep green, never black | The Site's small and strange things; the night guards; the Counting Man | They are out for the first time in years, and frightened of him. The guards want him back in his cell |
| 2, *The Offices* | The middle floor: the typing pool, the filing room, the labs, the print room, the control room, the shelters with their doors shut | Cream floor tiles, grey-blue carpet, paper everywhere | Every strip light on full, flat and shadowless: the brightest act. Smoke where the burn team has been | Office security with nets; the burn team; things up from the labs; staff who never reached a shelter | The staff have their orders. The burn team burns what it cannot catch. The lab things are cornered |
| 3, *The Yard* | The top: the loading yard under the open sky, the motor pool, the kennels, the floodlight poles, the gatehouse and the front gate, with a road running down the hill to a town | Wet concrete, chain-link, the night sky's deep blue; the gate in hazard stripes | White floodlights with rain falling through them; the town's lights far off. The ending comes at first light, pale and cool | Everything that got up the stairs, bigger than it was below; the last guards; whatever the run walked past | The gate is open, and he is standing between them and it |

**The Beast's colour.** One bright colour that only he and his things wear: his chalk marks and the tags on his cages.
It never goes on the ground. The style stage picks it; a lemon yellow must not drift to gold. No place is led by red,
orange or near-black.

**Comic shots far, dread close.** The Beast at his work is seen from across the room. A thing coming at you is seen
close. The Porter is never seen close until the last picture.

### 5.3 The two voices

- **The Site plays it straight.** The Director, the book, a guard on duty and the report of a loss talk flat, and
  none of them jokes. The Director speaks for herself on the speakers, in her own words; she is no machine announcer.
- **The Beast is the only bright voice.** After Act 2 the speakers are his, for one line. After it the Site's flat
  voice is gone, and the yard is quiet but for the rain. The narrator tells the night the way he sees it, so a close
  may be funny. Nan and Gus are dry, as people are on a bad night; neither is having a good one.
- **The horror stays heavy.** A thing he cages is still dangerous in the next fight. The night shift is not seen
  again. The burn team leaves nothing in a cage it opens. No joke is on the dead, on the player or on anything real.

### 5.4 What is left out, and why

- **No real entry of the wiki, and no entry number.** Every thing here is the game's own, in the wiki's manner (LN12
  (2)). The setting's general words (the Foundation, a Site, an anomaly, the classes) are the wiki's, credited to it.
- **No escape plot.** The way out is offered and turned down.
- **No clock.** Nothing counts down, and the town is a place in a picture (L75). The hundred days in a fight are T3's.
- **No culprit.** Nobody let the Porter out on purpose. A fire door did it, by the book.
- **No machine announcer, no lift full of cages, no hotel.** Each belongs to one work (rows `genre-21` and
  `comedy-28`; the hotel is draft-1's finding, its section 5.4).
- **Every door does open at once.** Row `comedy-28` asks a copy check on any breach that frees every cage at once,
  and offers one cell at a time. The check, made here: a breach of the whole Site is the owner's premise (LN8) and the
  genre's own. What is that one film's is the lift, the glass cells and the staff who watch, and none of them is here.
  No rule of the game frees every cage at once: in a fight the Porter opens one door at a time (section 12).
- **Nothing the real man owns:** no name, face, voice, channel, product or prize brand (`belongs/format.json`), and
  none of the real events the research lists as not for any joke.

## 6. The run between fights

### 6.1 Moving through this world: a floor of open doors

- **The plan.** Each act is one floor of the Site, drawn as its fire plan, the kind on the wall by every stair: halls
  and doors, seen from above. You come up the stair at one end, and the stair up is at the other.
- **What a door shows.** From where the Beast stands, two or three doors are in reach. Each shows what is behind it
  before it is chosen, as a shape through wired glass: eyes for a fight, a person, a crate. A door with a red lamp
  over it is worse and pays more, and says what it pays.
- **An outing.** He goes through one door and deals with what is there. Then he shuts the door and chalks a mark on
  it. It stays shut on the plan for the rest of the run, so the plan ends as the record of what he caught.
- **What a door costs.** A door he walks past is drawn as an empty doorway: what was in it has gone up the stairs
  ahead of him. It is at the front gate in Act 3, in the queue and in the last fight. The old watchtower in the yard
  shows the crowd before the fight asks for it. A thorough run reaches the gate tired and finds it thin; a fast run,
  or one that went home often, reaches it fresh and finds a crowd.
- **The spine sits by distance.** The midpoint plays halfway along the floor, the late scene near its far end, and
  the boss stands at the stair up. Section 7's days order stretches of the floor, not a calendar.
- **Home.** Walking back down the stair to his block is free. Using it is not. A sleep, a card raised or a visit to
  Nan is that outing, taken in place of a door in reach, and a door left waiting too long is a door walked past. So
  rest is bought the way everything else is here: with what goes up ahead. How many such outings an act allows, and
  how long a door waits, are A1's numbers.

**Why this sits on the chassis's board, and what is its own.** A breach is reported room by room, so the doors in reach
are the board's leads for the day, and a lead that goes cold is a door walked past. The board already lets a cold lead
set a flag that lasts the run, and lets a later fight hold an enemy only when a flag is set (judge-buildable:
`ColdOutcome` and `EnemySlot.ifFlag` in core). So the rule that makes this map cost something is content today, and the
plan is a drawing of it. Home's cost is the board's own too: on it a rest, a raised card and a visit to the shop are
each the day's one action, a few an act (`packages/core/src/run/off-duty.ts`, `fence.ts`). Two things are this game's
own: nothing a player passes goes away, and what he leaves is his own last fight.

**Not taken.** A door that can be shut and locked with no fight and no pay (draft-2): it is a free way out of the
cost above. Every door of the floor open at once from the first day (draft-1): the board brings leads a day at a
time, and A1 may change that if it wants the whole floor on show.

### 6.2 The home: his own block

His cell and the cells round it, on the bottom floor. In every act the stair down leads back to it.

| Service | Who | What it is |
|---|---|---|
| Rest | his own bunk | He sleeps with the door shut |
| Raise a card | Ruth, with the book | She reads him a page, and a card gets its better face; it is shown before it is taken and can be put back (L118). While she is held in Act 2 he reads it himself, with the book upside down |
| A visit to Nan: buy, or have a card taken away | Nan, through the bars of Cell One | Sixty years of things the staff gave her. She charges nothing for looking. Her prices go up in Act 2: "There's a breach on." |
| The cells | everything he has caught | Each behind its door, with its days chalked on it. What the hundred days ask of them is T3's |
| The deck | his bunk | |

**What a service costs.** One use is one outing (6.1): his bunk, a page read or a visit to Nan, in place of a door.
A look at what Nan has is a visit: it costs the outing, though she charges nothing for looking. Ruth's service opens
when she comes back, after the first door.

**The run's opening choice.** At home after the first fight, Nan holds three things out through her bars: "I've kept
these for sixty years. Take one." What the three are is the mechanic's. It is the run's start, and it costs no door.

**The block fills.** In Act 1 every door on it stands open. In Act 2 most are shut, each with a mark. In Act 3 every
one is shut, and Nan has not heard it this quiet in sixty years.

### 6.3 What the player carries, and what can be lost

- **Carried between fights.** Health; the deck; prize money; keepsakes; the chalk; the cells he has filled; what he
  walked past, waiting at the gate; Ruth and the book.
- **What can be lost.** Health, and the run when health is gone. Ruth, from Act 2's midpoint to its close. Whether a
  caught thing can get out of its cell is T3's (research fork 8.6). The story holds either answer and promises
  neither: no line says that what he shuts stays shut. If a hold can break, its story is the Porter passing that door,
  one door at a time.

### 6.4 How this differs from the earlier games' run layers and from the reference's map

| | Four Dollars' lead board | Delve's tunnels | The reference's map | This run layer |
|---|---|---|---|---|
| What appears | One new lead a day | The cells beside your tunnels | The whole act's graph at once | The doors in reach on the floor's plan, each showing what is behind it |
| What a choice costs | Days | What you dig is heard | Nothing beyond the room | A door walked past is at the gate at the end |
| What decays | Leads go cold | Nothing | Nothing | Nothing goes away: it goes ahead of you |
| How you move | Pick a lead | Dig left, right or down | Up one node, never back | Along the floor, through a door in reach; home in place of a door |
| What the map becomes | Nothing | Your tunnels | The path you took | A plan of shut doors, each with his mark |
| Rest, upgrade, shop | The office and the city | The house | Nodes on the map | His own block, down the stair; each use in place of a door |

The reference shows the whole act so that a player can plan a route past elites and to rest sites (L80: its reason).
This plan shows only the doors in reach, because the choice here is not a route but how many doors to leave open.

The reference makes rest scarce in two ways. A rest site is a room on the route, taken in place of another room.
At one the player rests or raises a card, never both (the Rest site line of `yard/harness/reference/parity.json`). The
reason, read from the screen's own shape and not from a statement of its makers: health is spent and bought back by
choices, never topped up for nothing. Here home is one stair away in every act, so place cannot make it scarce. Doors
do: each use of home is one service, taken in place of a door, and what was behind that door is at the gate.

## 7. The spine, the pool, and three runs

The spine is what every run sees, act by act (L15). The pool sits round it, and Act 1's is the largest (16, 11, 10).
Every case has a way in and a way out (L111). A pool piece names only people and things the spine has shown by its day,
or that it shows itself. Every optional step pays at once, and a way out is true whether or not the run takes the step:
it leaves the step to do and never says it was done. One pair an act is linked as a follow-up (L14). The narration says
"you". The lines below are the bible's.

### 7.1 Act 1, *The Deep Cells*

| Slot | Day | Scene | What it shows and says |
|---|---|---|---|
| intro | 0 | *Ninety-Nine* | Pictures 1 and 2 of the introduction (section 8) |
| call | 0.5 | *After You* | Picture 3. The Beast: "No, no. After you." "He touches his cap and goes first. Halfway up the block he stops and holds one more door. Something big shuffles out of it and puts its face to the wall." The Counting Man: "One. Two. Three." The Beast: "I had one day to go!" Then: "Right. Everybody back in." |
| cold open, one of three | 1 | *Hall Moths* / *Two Guards* / *The Drain* | The first fight, on his own block (below) |
| home | 1.5 | *Cell One* | "The cell at the end of your block has stood open all night, and the old woman in it hasn't got up from her armchair." Nan: "Shut the door behind you, dear. There's a draught." Nan: "That was the Porter at your door. Never tell him to go first." The Beast: "I told him to go first." Nan: "I've kept these for sixty years. Take one." The opening choice |
| home, after the first door | 3 | *Shut Out* | The Director, on the speakers: "This is the Director. The shelters are shut, and they stay shut. If you are not in one, I'm sorry." "The young woman who brings your tray comes running back down the block with her binder, and climbs into your cell." The Beast: "Ruth! You came back." Ruth: "She shut the shelter with me outside it. Move over." The Beast: "That's my cell." |
| midpoint | 6 | *The Night Shift's Lockers* | "Every locker in the night shift's row hangs open and empty, except the one at the end, and things have gathered round that one." After the fight, Gus, through the locker door: "We all hid in these. It counted to a hundred, and then it found everyone but me." The Beast: "Gus! There's a cell free next to mine." Gus: "You can't put me in a cell. I'm staff." Ruth, reading from the book: "Anyone who has been near an anomaly is held for observation." The Beast: "You've been near me." Gus: "So has she!" The Beast: "She's got the book." Its close: "You shut Gus back in his locker, and he holds the door closed from the inside." |
| late | 10 | *Cell Nine* | "Cell Nine stands open. Its walls are scratched all over with tally marks, in rows of a hundred." The Beast: "It's been counting in here for years. I like it already." Ruth, reading its page: "The Counting Man. Do not hide from it." Ruth: "I've been hiding behind you all night." Its close: "Close by, in the dark, the counting gets to ninety." |
| boss | 12 | *The Counting Man* | "At the end of the block, in the dark, something big with its face to the wall has counted to ninety-nine." The Counting Man: "Ninety-nine." The Beast: "One hundred! Found you!" Its close: "The Counting Man puts its face to the wall of its cell and starts again from one, very quietly." |
| cutscene | 13 | *Ninety-Nine to Go* | Section 8 |

**The cold opens** (a run sees one).

| Scene | Way in | Way out |
|---|---|---|
| *Hall Moths* | "Moths as big as dogs are batting at every light on your block." | "The last moth goes into its cage, still trying to get at the light." |
| *Two Guards* | "Two night guards come round the corner with nets. 'Back in your cell!' one of them shouts." The Beast: "You first." | "You shut them both in one cell, and chalk a mark on the door for each of them." |
| *The Drain* | "Grey hands are coming up out of the drain in the floor of your cell, feeling for ankles." | "You put the grate back and stand on it." |

**Pool** (16).

| Piece | Day | Kind | Way in | Way out | Optional step, and its pay |
|---|---|---|---|---|---|
| *The Tenant* | 2 | no fight | "A man in a dressing gown sits in his open cell with a newspaper. 'I've lived here eleven years,' he says. 'I'm not going out in that.'" The Beast: "You're my favourite." | "You shut his door for him, and he waves." | Stay for tea: healing |
| *The Coat Rack* | 2 | fight | "A coat rack is following you down the block, one step behind." | "It stands in its cell, one step back from the door." | Cage it with the coats still on: a card |
| *The Laundry* | 2 | fight (hall moths) | "Every dryer in the laundry is still turning, and moths are fluttering out of each one." | "The dryers stop, one by one." | Go through the pockets: prize money |
| *The Drains* | 3 | fight (rats) | "The drains are full of rats, and they all move together, like one animal." | "They all go into one cage, and not one of them will keep still." | Count every one of them: a card |
| *Two Chairs* | 3 | fight | "Two office chairs roll after you down the block, side by side." | "You wheel them into a cell and shut the door." | Ride one to its cell: prize money |
| *The Third Chair* | 6 | fight, follows *Two Chairs* | "There were three chairs. This one is angry about the other two." | "It gets the cell opposite, where it can glare at them." | |
| *The Guard Post* | 3 | fight (night guards) | "Four night guards have barricaded the guard post, and every net they have is pointed at you." | "You give each of them a cell of his own, and one asks if he can keep his helmet on." | Leave them an enormous tip: a tip |
| *The Prize Cupboard* | 3 | no fight | "A cupboard of things nobody wanted: forty left shoes, a box of keys to nothing, and a trophy for second place." | "You take the trophy. Somebody down here is going to win it." | Take the lot: a card |
| *The Showers* | 4 | fight (drain hands) | "Every shower in the staff block is running, and grey hands are coming up through the plugholes." | "You turn the taps off, one by one." | Wash the night off: healing |
| *The Room With No Door* | 4 | no fight | "A room with four blank walls, and in one of them a brand-new fire door, standing open under a green sign." Ruth: "We kept the Porter in a room with no door. Last month somebody fitted it with a fire door. Every room has to have one." | "You shut the fire door. It swings open again behind you." | Read the notice on the door: a tip |
| *The Padded Cell* | 4 | no fight | "Something is tapping from inside the wall of an empty cell, very softly. 'Could I have the one with the felt on the walls?' it asks." | "You give it the padded cell. It taps once, and goes quiet." | Fetch it a blanket: healing |
| *A Thousand Crates* | 5 | fight | "The deep store holds a thousand crates, and something is hiding in one of them." | "It was in the last crate you looked in." | Count to ten before you start looking: a card |
| *The Mirror* | 5 | no fight | "In the mirror at the end of the block, you are already in a cell." The Beast: "Looks good on me." | "You turn it to face the wall." | Have a proper look first: a tip |
| *The Hall Monitor* | 6 | elite | "Something in a guard's cap is walking the block, shutting doors on anyone it finds." The Beast: "Hey. That's my job." | "It goes into a cell, and shuts the door itself." | |
| *Side by Side* | 7 | elite | "Two cells next to each other, both open, and the same thing standing in both doorways." | "You shut them in together. They seem happier." | |
| *The Gym* | 8 | fight | "Something in the gym is doing push-ups, and it hasn't stopped once in years." The Beast: "What number are you on?" | "It goes on doing them in a cell, and you chalk its count on the door." | Count them with it: a card |

Between the first fight and the first door a run reads one home scene, *Cell One*: five lines, and the opening
choice. Ruth comes back after that door, in *Shut Out*, and is with him from then on, so a piece of day 3 or later may
give her a line; one does. Gus is met at the midpoint, and no pool piece has him. *The Room With No Door* comes no
earlier than day 4, after Nan has named the Porter and Ruth has come back. It says why he was loose, for a run that
finds it, and costs nothing to a run that never does.

### 7.2 Act 2, *The Offices*

| Slot | Day | Scene | What it shows and says |
|---|---|---|---|
| cutscene | 0 | *The Offices* | Section 8 |
| call | 0.5 | *The Microphone* | "The Director has left her microphone on." The Director: "Thirty years I've kept this place shut. I have two hundred people in the shelters, and I'm taking them home." The Porter: "I'll hold the gate for them myself, Director. The shutters I leave to you." The Director: "And everything else walks out behind them." The Porter: "Everything that wants to." The Beast: "Nobody's going home. Everybody's going in a cell." |
| home | 0.7 | *The Block, Busier* | "Most of the doors on your block are shut now, each with a chalk mark on it. Gus's locker is open and empty." Gus, running past the end of the block: "Don't look at me. I got out." Nan: "Prices have gone up, dear. There's a breach on." Ruth: "They'll come for me up there. I've been with you all night." |
| cold open, one of two | 1 | *Nets* / *Lab Rats* | Below |
| midpoint | 6 | *Held* | The Director, on the speakers: "The junior with the binder has been near the Beast all night. She is off my staff. Hold her." Ruth: "Six years, and she doesn't know my name." The Beast: "Nobody puts Ruth in a cell but me." The fight: the guards who come for her. After it, Ruth: "You didn't mean that." The Beast: "It's a very nice cell. It's next to Nan's." Its close: "You shut Ruth in the cell next to Nan's. She pushes the book out through the bars at you." |
| late | 10 | *The Board* | "The last guards stand three deep outside the control room. Through the glass, every light on the big board is red." Its close: "Through the glass the Director turns her key, and the light for the front gate goes green." |
| boss | 12 | *The Director* | "The Director stands at the lift to the yard with her coat on and her key in her hand." The Director: "Stand aside. My people are going home." The Beast: "Congratulations, Director. You've won a hundred days in a cell!" Its close: "The Director sits in a cell with her coat still on." |
| cutscene | 13 | *The Only Door* | Section 8 |

**The cold opens** (a run sees one).

| Scene | Way in | Way out |
|---|---|---|
| *Nets* | "Guards with nets are waiting at the top of the stair." | "They go down the stair in cages, still holding their nets." |
| *Lab Rats* | "The rats from Lab Two have got out, and they're the size of cats." | "Every rat in the corridor is in a cage, and not one of them looks sorry." |

**Pool** (11). No piece gives Ruth or Gus a line: she is held from the midpoint on, and a piece can come on any day
past its own.

| Piece | Day | Kind | Way in | Way out | Optional step, and its pay |
|---|---|---|---|---|---|
| *The Typing Pool* | 2 | fight | "Forty typewriters are all typing the same page by themselves." | "They stop, all on the same letter." | Read the page: a tip |
| *The Filing Room* | 2 | no fight | "Clerks are hiding in the filing cabinets, one to a drawer." The Beast: "Alphabetical. I love it." | "You chalk a mark on every drawer." | Shut every drawer: prize money |
| *The Meeting* | 2 | fight | "A meeting has gone on in this room since the doors opened, and nobody at the table has stood up." | "The meeting is over." | Take the minutes: a tip |
| *Overtime* | 3 | fight (office staff) | "A whole office is still at its desks, because nobody told them to stop. They look up, and every one of them reaches for the alarm." | "Every one of them gets a cell, and goes on working in it." | Give every one of them a prize: a card |
| *Lab Four* | 3 | fight (lab things) | "Lab Four's small things are out, and every one of them is terrified of you." | "Every one of them has a cell of its own, and is hiding at the back of it." | Give each of them a nicer cell than the lab did: a card |
| *The Last One in Lab Four* | 5 | fight, follows *Lab Four* | "One of Lab Four's small things got away, and it isn't small any more." | "It's in a cell, and it's still growing." | |
| *The White Room* | 4 | no fight | "A white room with the lights on full, and a tally on the wall up to ninety-nine. Something inside is waiting for one more day." The Beast: "One more day. I can do one more day." | "You shut the door for it. It still has one day to go." | Give it its hundredth day: prize money |
| *Her Desk* | 4 | no fight | "A desk in the corner of the typing pool, with six years of notes about you pinned over it, all in Ruth's handwriting." | "You put everything back where it was." | Read what she wrote about you: a tip |
| *Burned Open* | 5 | fight (the burn team) | "A cage you filled an hour ago has been burned open, and there is nothing left in it. Men in masks are walking away." The Beast: "That one was mine." | "They go into the cage next to it." | |
| *The Copier* | 5 | elite | "In the dark print room the copier is running, and wrong copies of you are walking off the tray." | "The copier jams. The last wrong Beast goes into a cell, and it's sulking." | |
| *The Burn Team* | 7 | elite | "Men in masks with flamethrowers have come down to burn whatever is loose, and that includes you. 'We don't do cages,' their captain says." | "They do now." | |

### 7.3 Act 3, *The Yard*

| Slot | Day | Scene | What it shows and says |
|---|---|---|---|
| cutscene | 0 | *The Yard* | Section 8 |
| home | 0.7 | *The Block, Full* | Nan: "Much quieter. I haven't heard it this quiet in sixty years." "Gus is sitting on the floor outside his locker, with his arm in a sling." Gus: "I've hidden in six rooms tonight, and he's opened every one. Lock me in something. Please." The Beast: "Gladly." |
| cold open, one of two | 1 | *Loose Dogs* / *The Loading Dock* | Below |
| midpoint | 6 | *First One Out* | "Something gets through the gate, and the Porter waves it off down the road toward the town." The fight is on the road. After it: "You catch it halfway down the hill, and carry it back up in your arms." The Beast: "Nobody leaves early." Its close: "It goes into a cage with a view of the gate." |
| late | 10 | *The Queue* | "Everything left in the yard has lined up at the gate, and the Porter is letting it out one at a time." The Beast: "Excuse me. Sorry. Coming through." How long the queue is, is what the run walked past. Its close: "The front of the queue is in cages, and the rest have gone very quiet." |
| boss | 12 | *The Front Gate* | "The Porter stands in the open gate with the town's lights behind him, and everything still loose in the Site is coming across the yard." The Porter: "Do come through, all of you." Ruth: "If they get through that gate, all of it goes down my street." The Beast: "Nobody's leaving. Everybody back in!" Its close: "The yard is empty. The Porter stands alone in the gateway, still holding the gate." |
| ending | 13 | *Day One* | Section 8 |

**The cold opens** (a run sees one).

| Scene | Way in | Way out |
|---|---|---|
| *Loose Dogs* | "Three of the Site's dogs are loose in the yard, and each has far too many teeth." | "Three dogs, three cages, and one of them is wagging." |
| *The Loading Dock* | "Things are coming up under the loading dock's shutters." | "The shutters are down again, and you've parked a truck against them." |

**Pool** (10).

| Piece | Day | Kind | Way in | Way out | Optional step, and its pay |
|---|---|---|---|---|---|
| *Over the Fence* | 2 | fight (fence walkers) | "Long thin things are stepping over the fence as if it were a garden wall." | "Nothing tall is left on the fence." | Close the gap: a card |
| *The Floodlights* | 3 | fight (floodlight moths) | "Moths as big as cars are battering the floodlights." | "The floodlights come back on, one pole at a time." | Leave one light on for them: a tip |
| *The Kennels* | 3 | fight (kennel dogs) | "The tracking dogs are out, and one of them is walking on its back legs." | "You count them back in. There's one more than the chart says." | Read the kennel chart: a tip |
| *The Extra Dog* | 5 | fight, follows *The Kennels* | "The dog that isn't on the chart is sitting in the yard, waiting for you." | "It walks into a kennel of its own and lies down." | |
| *The Storm Drains* | 4 | fight (storm hands) | "Out by the motor pool, hands are coming up out of a storm drain as wide as a car." | "The drain gurgles, and gives up something shiny." | Feel down the drain for it: prize money |
| *The Gatehouse* | 4 | fight (gate guards) | "The last guards are holding the gatehouse, and they've been told you are the worst thing in the yard." | "The guards are in cages. From there they can see who is holding the gate." | Drink their tea while it's hot: healing |
| *The Motor Pool* | 4 | elite | "In the motor pool, a Site van has started its own engine, and it's pointed at the gate." | "The van idles in its cage. It seems very disappointed." | |
| *The Radio Room* | 5 | no fight | "The gatehouse radio is on, and a voice from the town keeps asking what all the noise is." | "You switch the radio off." | Tell the town it's a storage company having a busy night: a tip |
| *The Old Watchtower* | 5 | no fight | "An old watchtower stands by the fence, with its searchlight dark." | "From up here you can see the whole yard, and everything heading for the gate." | Turn the searchlight on: a tip |
| *The Thing from the Bottom* | 8 | elite | "The biggest thing from the bottom of the Deep Cells has climbed all the way up, and it's standing in the yard." | "It goes into its cage like a dog into its basket." | |

### 7.4 No kit: what the run walked past, instead

Default 6 of the method, a kit built from finds and spent at the last boss, is not taken. What makes a run's path its
own is what it left open: those things are the queue and the last fight, and the last picture is the run's own block
with its own catches behind its own marks. Two routes meet two last fights. A kit that took the Porter's doors off
one by one would pay the same thoroughness a second time, and make the last fight easier for exactly the runs that
already found it thin.

No report claims a catch the run did not make. The ending shows only what this run caged, and what it walked past is
shown as caught at the gate.

### 7.5 No genre turn

Defaults 2 and 7 are dropped. Comedy against horror is on the screen from the first picture, so there is no second
genre to turn into, and a teased turn is story text in every act. All five drafts dropped it for the same reason.

### 7.6 Three runs, as players would tell them

**A careful run, on Regular.** "You're this huge monster in a cell with no lock, on day ninety-nine of a hundred, and
a girl brings your breakfast and reads you your rules. That night a little old porter is holding your door and says
'After you.' You say 'No, no, after you,' and he goes, and it turns out that's the worst thing you could have said. I
went through nearly every door on the bottom floor: a coat rack that follows you, a cage full of rats that I stopped
and counted, a man in a dressing gown who wouldn't leave his cell. I locked a guard in his own locker, because the
rulebook says anyone who's been near a monster gets held. Then there's a thing that counts to a hundred and comes
looking, and when it got to ninety-nine I shouted a hundred. Upstairs the Director is opening the place up so her
staff can go home, and she orders my girl held. So I held her. Me. In a very nice cell. I had to let her out again to
read the rule to the Director, and that's the only door he ever opens. Up top the porter's holding the gate, but I'd
shut nearly everything on the way, so it was mostly him. Then I walked him all the way back down, held my own cell
door, said 'After you,' and he went in. I went in after him and sat down. He's holding the door for me. He's still
holding it. Day one."

**A fast run, on Hard.** "I went straight for the stairs on every floor and walked past half the doors. The counting
thing was easy and the Director was easy. In the yard I went up the old watchtower and saw what was queuing at the
gate, and it was everything I'd left: moths the size of cars, the chairs, the big thing from the bottom floor that I
never even saw down there. Hardest fight I've had. Same ending, though. He's still waiting for me to go first."

**A thin run.** "I kept getting the quiet ones: the man with the newspaper, a thing in a wall that wanted the padded
cell, a mirror that showed me already locked up. Hardly any big fights, so hardly any keepsakes. Upstairs the men
with flamethrowers had burned one of my cages open, and I lost a lot of health putting them in the one next to it.
One thing got out of the gate and I carried it back up the hill. Then it's me on my bunk and the porter holding my
door, and the girl comes round with the tray as if nothing had happened."

None needs a piece another run had, and the spine gives each the same story: the cell with no lock, "After you", the
rule, the counting, Ruth held and let out, the key, the gate, the door held open, day one.

## 8. The intro, the seams, the ending and the loss

**The intro: three pictures** (L109). Each has a line or two under it, and the first fight comes straight after the
third. No picture has painted words; the tallies are marks. The camera in the first picture is the Site's, a thing
in the room: no picture is seen through it.

1. A cell with its door ajar and no lock on it, only a handle. A huge shaggy monster grins on the bunk with a stick of
   chalk; the wall behind him is covered in tally marks. A young woman stands in the doorway with a tray and a fat
   binder. A security camera sits high in the corner, and he is grinning straight up at it. "You're the Beast. Your cell
   has no lock, because you've never once wanted to leave it." Ruth: "Morning. Same rules as always. No boxes, no locks,
   and no counting." The Beast: "Ninety-nine. One more day."
2. Night, dim green. Every cell door down the block stands open. A small old man in a porter's coat holds the Beast's
   door, smiling at it. "That night every door in the Site opens at once, and a little old man in a porter's coat is
   holding yours." The Porter: "After you."
3. The block from the Beast's doorway. The Porter is walking away up it; halfway along he holds one more door, and a
   big stooped shape has shuffled out of it and stands with its face to the wall. The call's lines (7.1).

The shell's introduction holds lines only today. Pictured screens are asked of the harness (`T2-intro-pictures`).

**Each seam** plays in this order: the boss's close, the rewards, a closing cutscene, a heal (full on Regular,
near-full on Hard; A6 sets the share), an act card, an opening cutscene, then home. No fight comes before home. Each
cutscene is one picture with its lines under it, inside a budget of 48 words with its act card; the longest is 42.

**His page at every seam.** Each closing picture shows the Beast's page in the book, with its class crossed out. It is
the run's one refrain in pictures, and it is how the Foundation's view of him moves. Ruth says one line about it, once.
The page is a thing the client draws, so the class words are type, not paint.

| Cutscene | The picture | The lines |
|---|---|---|
| Act 1's close, *Ninety-Nine to Go* | The Counting Man in a cell with its face to the wall, the Beast chalking one mark on its door. Ruth on the floor with the book open at his page: "Keter" crossed out, "Euclid" written beside it. Beyond them, the stair door standing open | The Beast: "That's day one. Ninety-nine to go." Ruth: "Keter means it gets out. You keep putting things in." "The stair door at the end of the block is standing open. The Porter has been through it already." |
| Act card | | *Act Two: The Offices* |
| Act 2's opening, *The Offices* | The top of the stair: an office under flat strip lights, desks knocked over, paper everywhere, shelter doors shut along the far wall, a steel shutter down over the lift at the far end, a line of guards with nets | The Director, on the speakers: "The Beast is on the office floor. Anyone who has been near it is to be held." Ruth: "That means me." |
| Act 2's close, *The Only Door* | The Beast holding a cell door open, Ruth stepping out, the book changing hands. On his page "Euclid" is crossed out in chalk, with a little cage drawn beside it. Behind them, the Director in a cell in her coat | The Director: "You can't hold me. I'm the Director." "For the first time in your life, you open a cell and let someone out." Ruth: "Thank you." The Beast: "Don't tell anyone." Ruth: "Anyone who has been near an anomaly is held for observation. It's your book, Director." |
| Act card | | *Act Three: The Yard* |
| Act 3's opening, *The Yard* | The loading yard at night in the rain, under white floodlights. Things crossing it toward the front gate. The Porter holding the gate open. Past it, down the hill, a town's lights | The Beast, on the yard's speakers: "Hello, everybody. This is the Beast. Please go back to your cells." "Nothing in the yard turns round. They are all walking to the front gate, and the Porter is holding it open." The Porter: "Everyone's leaving. You could go too." |

**The ending, *Day One*.** The panels every run sees:

1. The front gate at first light, shut, with the town below. Then the way back down: every cell full, a mark on every
   shelter door. "You shut the front gate from the inside, and walk him back down through the Site. Every cell you
   pass is full, and every shelter door has a chalk mark on it."
2. His own cell, the door with no lock. The Beast holds it open. The Beast: "After you."
3. "He can't say no to that. He steps into your cell, and you follow him in and sit down."
4. The Porter holds the cell door open from the inside. The Porter: "After you." The Beast: "Oh, I'm not going
   anywhere."
5. "He is still waiting."
6. Morning. Ruth in the doorway with a tray and the book, writing a new class on his page. Ruth: "There's a word for
   the one that holds all the rest. I never thought I'd write it."
7. Ruth: "Morning. Same rules as always. No boxes, no locks, and no counting."
8. The Beast makes one chalk mark on a freshly painted wall, and says it up at the camera in the corner. The Beast:
   "Day one."

Under it, the run's own block: only what this run caged, each behind its door.

The cell with no lock is the one cell in the Site the Porter cannot open, because there is nothing on it to open. He
is held by his manners, and by the Beast staying put. The door stands open for good, and the Beast never goes through
it: the owner's sentence, as a picture.

**The loss.** One picture: his own cell with a new lock on the door and the wall freshly painted over. The Site's
report: "Incident closed. The Beast is back in his cell, and this time it has a lock." The Beast: "Hey! Who locked
this?" The joke turns on him here and nowhere else, and it takes away the thing the first picture gave him. The two
lines are in the bible's `strings`.

## 9. The screen list against the parity table

The theme names no game beyond the reference, so the research keeps no second table, and only the reference's fifteen
lines are marked. The marks are `yard/games/beast/bible/screens.json`. No screen is drawn through a camera (research
fork 8.19): the Top bar's mark says so for every screen, and section 13 says why.

| Screen | Mark | How, or why |
|---|---|---|
| Title and character select | changed | One hero, so no character select. New run, continue, Regular or Hard, the run's seed. The title picture is his cell wall. No ascension ladder |
| Neow (run start) | changed | Nan's three things, at home after the first fight. No blessing-giver |
| Map | changed | The floor's fire plan (6.1): the doors in reach, what is behind each, a red lamp over a worse door, a chalk mark on every shut door, an empty doorway where he walked past. Never shown whole. No legend, no drawing |
| Top bar (every screen) | ours | Health, prize money, keepsakes, the act and how far along the floor, the deck, the plan. No viewfinder frame, recording mark or camera feed on any screen |
| Combat | ours | The turn is the mechanic's. Intents as a symbol and a number, statuses as chips (L74). No timer. A cage is a frame and a few thick bars |
| Card reward | ours | One of three or skip; the raised face on inspect; a boss offers rares; a red-lamp door offers better |
| Combat rewards | ours | Prize money, a keepsake, a card reward, each taken or left. What he beat goes to his block on its own |
| Rest site | changed | His own block, every act, never a place on the plan. His bunk; Ruth reading a page, shown first and cancellable. One service a visit, taken in place of a door (6.1, 6.4) |
| Merchant | changed | Nan, through her bars. She charges nothing for looking; she takes a card away for a price. A visit is taken in place of a door, whether or not he buys |
| Event (? room) | changed | A door with nobody to fight behind it, and an optional step that says what it pays and pays at once |
| Treasure | changed | A cupboard, a locker or a drain behind a door, taken or left |
| Boss relic choice | ours | One of three keepsakes from the boss's own room, or none |
| Deck view | ours | Every card, its raised face on a toggle, sorted |
| Death and victory | changed | The loss: his cell with a lock on it. The win: *Day One*. Under either, the run's own block. No score, no unlocks |
| Run history and compendium | changed | Past runs replay as each floor's plan with its shut doors. The compendium is the Site's book, a page a kind caged |

## 10. Every proper name, checked

Each name was checked three ways on 2026-12-10: with `belongs.py check` and `entries.py check` on this file, the voice
page and the bible (section 14), and by hand against the SCP Wiki's entry titles, read from its series 1 to 10 and joke
index pages (10,420 titled entries). No check holds that third list yet (ask `T2-entry-titles`).

| Name | What it is | Result |
|---|---|---|
| *Everybody Back In* | the title | Clear on the titles; two drafts' web searches found no work of the name |
| the Beast | the player | The owner's word (LN6), bare, never with a common noun after it |
| the Porter | the villain | Clear on the titles. Chosen over "the Doorman", which is the title of entry 303, and over "the Bellhop", which says hotel. He takes nothing from that entry |
| the Counting Man | Act 1's boss | Clear on the titles. One entry's title names a hide-and-seek champion (entry 9386); this takes nothing from it. Its look is held by eye, below |
| Ruth, Nan, Gus | the cast | Clear on the titles and on every row of `belongs/` |
| the Director | Act 2's boss | A title, not a name. Other entries hold the word in longer titles |
| the Site, the Foundation, anomaly, Keter, Euclid, Thaumiel, containment | the setting's own words | The wiki's, credited to the wiki and its object-classes guide (research 3.3) |
| the Deep Cells, the Offices, the Yard, Cell One, Cell Nine | the places | Clear on the titles. Not the three zones of row `genre-17` |
| the Hall Monitor, the Burn Team, the Copier, the Thing from the Bottom, the Tenant | elites and one-scene voices | Clear on the titles |
| hall moths, drain hands, night guards, fence walkers, floodlight moths, storm hands, kennel dogs | the kinds | Plain words; clear on the titles |
| every piece title in section 7 | the pool and the spine | Clear on the titles as whole titles. *The Mirror*, *The Meeting*, *Overtime* and *The White Room* are common words that longer entry titles also hold. One title holds "fence" (entry 2604's), and *Over the Fence* is not it |
| prize money, keepsakes | the coin, the relics | Plain words; no real brand |

**Dropped for a title.** draft-3's nesting dolls (entry 707 has that title, and its subject), draft-1's cutting paper
(entry 7344's title), "the Twins" (two entries) and a piece called "Rats" (entry 862), which is *The Drains* here.

**Overlap with the yard's other games, and the rows no tool reads.** The names check reads the rows of `belongs/`
that carry words to match, and finds none of them here, the `house` rows among them. It cannot read the rows that
carry no words, the ones a reader checks by eye: 105 of the 263. Those were read against every name above on
2026-12-10, and two bear on one:

- Row `house-8` holds the first game's shop, the Fence. The piece at the wire fence in Act 3 is *Over the Fence*, and
  no service here is called a fence or a study.
- Row `genre-3` holds another game's overseer, the Board. *The Board* here is a wall of lights in a control room, and
  it stays.

The cage is the hero's own, never a villain's prison. The one time someone the hero cares for is in a cell, he put her
there and he lets her out.

**Looks, held by eye.** A name can be clear when a look is not, and no tool holds a look. What is said of an entry
below is the writer's own knowledge of it: the research read those entries' licence records, not their looks, and
holds both as unsettled and not for the game.

- **The Counting Man.** A tall grey thing with its hands over its face is the outline of the wiki's shy entry (096).
  The Counting Man is not that. It is big and stooped, not thin. It keeps its face to a wall and its forehead on its
  arm, as a child counts, and its hands are not on its face. It is set off by a number, not by being seen, and it goes
  after whoever hides, not whoever looked. T6 draws it from that.
- **The Porter.** A very old man whom no wall stops is the wiki's old man (106). The Porter is small, neat, uniformed
  and polite. He opens doors and walks through them like anybody; he does not pass through walls, he hurts nobody
  himself, and nothing about him is rotten or dark.

## 11. The owner's rows and late notes, met

| Row | Where it is met |
|---|---|
| L5 (the reference; one card pool) | Section 9 marks all fifteen screens; one hero, one pool |
| L13-story (the outline before the mechanic) | This is the outline. Section 12 says what it hands T3 and what it leaves open: no line promises that a hold cannot break |
| L32 (research before design) | The frames, tone rules, copy checks and names are the research's |
| L80 (a reference read for its reasons) | 6.4: why the reference shows a whole act, and why this plan does not; why it makes rest scarce, and what makes it scarce here |
| B5.14-pieces (any handful reads as intended) | The gate `story.pieces-read-as-intended` reads 53 cases and 65 scenes over 1,000 sampled runs and finds nothing; 7.4's rule on what an ending may claim; no way out says its optional step was done (section 7) |
| L14 (a premise in three sentences, one spine an act, links) | On one page; 7.1 to 7.3; one follow-up pair an act; one home scene of five lines between the first fight and the first door |
| L15 (a fixed spine, a pool, Act 1's the largest) | 16, 11 and 10 pieces; three, two and two cold opens |
| LN6, LN9 | Section 1's table; the camera, the telling and how much he talks are choices listed in section 13 |
| LN7 (the hundred days, loose) | His own count, in chalk, from ninety-nine to day one. The dated comment is in the bible's head; T3 builds the example first as given |
| LN8 (lock everything, the Foundation too; not escape) | The way out is turned down three times (section 1); guards, staff and the Director end behind a mark, the staff in the shelters by a choice listed in section 13; the gate is shut from the inside |
| LN10 (abilities reference the videos) | Section 12's table of formats, for A3 |
| LN11 (comedy against horror) | 5.3; the voice page |
| LN12 (1) to (4) | (1) 5.4 and section 10. (2) no entry is taken, no look is an entry's (section 10), and the setting's words are credited. (3) every fight ends in a cage, and the villain ends in a cell. (4) 5.3 |
| LN13, LN14 | Not this stage's: the mechanic's routes and its scales member |

## 12. Handed to the later stages, by name

### The built things of a fight

| Thing | What it is in this world | For |
|---|---|---|
| a cage | What the Beast builds in a fight: a frame and a few thick bars. What goes in one is out of the fight and goes to a cell on his block. How a thing gets in is the mechanic | T3, T7 |
| a chalk mark | The day count on a cage or a cell door. The hundred days are counted in these (LN7) | T3 |
| a door | Every fight is in a room with doors. In the last fight the Porter opens them and others come through. The Hall Monitor shuts them | T3, A4 |
| a red lamp | Over a worse door on the plan; it says what the fight pays | A1 |
| a net | How the Site's people cage: guards, office security | A4 |
| a shelter door | Staff behind it. It is marked, never fought | A4, T6 |

### The light and dark of each place

Section 5.2's table. In one line each: the Deep Cells are deep green with pale strips of light and stuttering tubes;
the Offices are flat and too bright, with smoke; the Yard is night blue under white floodlights and rain, and pale at
the end. The Beast's one bright colour is on his things only.

### What is made from what

| Made | From |
|---|---|
| A card's better face | Ruth reading him its page from the book |
| Nan's stock | Sixty years of things the staff gave her, bought with prize money |
| Prize money | What he finds in pockets, drains and drawers; he has always had some, and nobody knows where it comes from |
| A keepsake | An elite's or a boss's own room |
| A cell | Any door he shuts |
| A tip | A page, a chart, a notice, a look from the watchtower: a word about what lies ahead |
| The last fight | What the run walked past |

### The kinds, by act

A handful of kinds an act, grown from act to act (L123), each with its own picture.

| Act | Kinds | Elites | Boss |
|---|---|---|---|
| 1 | hall moths, as big as dogs, drawn to any light; drain hands; rats that move as one; night guards with nets; the block's walking furniture (the coat rack, the chairs) | the Hall Monitor; Side by Side | the Counting Man |
| 2 | office security; office staff; lab things, small and frightened; lab rats the size of cats; typewriters | the Copier, with its wrong copies of the Beast; the Burn Team | the Director, with her last guards |
| 3 | floodlight moths, as big as cars; storm hands; kennel dogs; fence walkers; gate guards | the Van; the Thing from the Bottom | the Porter, with what the run walked past |

### The formats the story already gives a place

For A3 (LN10). Every card name is held to `belongs/format.json`.

| Format | Where the story puts it |
|---|---|
| A hundred days | His own cell; every door's mark; *The White Room*; "You've won a hundred days in a cell!" |
| Last to leave | The Porter's manners; *The Queue*; "Nobody leaves early." |
| Hide and seek at scale | The Counting Man; *A Thousand Crates* |
| Counting very high | *The Drains*: every rat counted, as its optional step; *The Gym* |
| A prize nobody asked for | *The Prize Cupboard*; a prize for every cell in *Overtime* and a nicer cell in *Lab Four*, as their optional steps |
| Giving a stranger something absurd | *The Guard Post*: an enormous tip |
| The host shown in the cell | The first picture, the last, and the loss |
| The host playing to a camera | The Site's camera in the corner of his cell, in the first picture and the last |

### To T3, the mechanic

- A fight ends in a cage, never a kill. The villain's own end is a cell.
- The hundred days are built first as the owner gave them, with the dated comment, and the no-clock variant beside
  them. The story uses the count only as his chalk and holds either.
- Whether a hold can break is open. If it can, the Porter does it, one door at a time, and his opening the Beast's
  cages in the last fight is offered as his second move.
- The class is how hard a thing is to hold, never a stat line; the Beast's own page runs the ladder backwards.
- What is walked past is at the gate. How many a run may leave, and how one fight caps them, are A1's and A4's.

## 13. Decided here

### What came from each draft

| Draft | Taken | Dropped, and why |
|---|---|---|
| draft-1, *Everybody In* | The ending: the hero locked in with the villain, by choice. The chalk as the hook's object. The Counting Man, "One hundred! Found you!" and "That's day one. Ninety-nine to go." What is left open goes up ahead and is the last fight. No kit. The Director's key that turns whatever the player does. The fire door. Fighters by kind, grown by act. "Congratulations, Director." | The name "the Doorman": an entry's title. The key turning after the fight: it made Act 2's reason false. Every door open at once: the board does not bring leads that way. The cell on wheels: the cell with no lock does more. Dr. Lund's briefings |
| draft-2, *Everybody Back In* | The title and the hook sentence. The run going up to a front gate, and the gate shut from the inside. Appendix B as the form of the bible, and its planted check. The Beast on the speakers. *First One Out* and "Nobody leaves early." *The Queue*. His page's class crossed out at each seam, with one line kept. The best of its pool | The kit, with the reason in 7.4. The shut-and-lock door: a free way out of a door's cost. The Director's lie and signed order: a culprit plot nobody needs. Three of four lines that explain a word. The floor plan by adjacency: a new map |
| draft-3, *A Cell for Everything* | Ruth, the book and the pages she reads. The cell with no lock. The rule and its three uses. Nan. Gus. "Putting people in cells" by the Foundation's own book. The cell he opens, and "Don't tell anyone." The loss with a lock. The run layer on the board as built, with its reason. The Director's own voice giving her orders | Act 2 as written: Ruth in the Captain's cell is the yard's spent beat. Here the cell is his own. The Director as villain. A breach with no cause. The kit. The nesting dolls |
| draft-4, *Everybody Back In* | "No, no. After you." and "He can't say no to that." The Porter's look: small, old, smiling at doors. Hollis's arc, given to Gus, to "Lock me in something. Please." The stake said by the one who lives on that street. *The Tenant*, the kennels and the extra dog, the burn team's "They do now." | The ring and the tower: a new map for little gain. The name "the Bellhop". The kit of keys. "Nothing he has locked comes open again": it binds T3. The Director caged at a midpoint. An ally who walks out at the end |
| draft-codex, *One Cage Per Customer* | The cage as a prize. A Director who saves her own people at strangers' cost. The thing that asks for the padded cell. The rule that no ending claims a catch the run did not make. The dated comment for LN7 | The freight yard: it is hard to follow cold, and no way out is ever offered to turn down. The hundred days as a painted sign. Small pools |

### Where the judges disagreed

| On | judge-rows | judge-buildable | judge-bold | Decided | To overrule |
|---|---|---|---|---|---|
| The base | draft-2 | draft-3 | draft-1 | None alone. draft-2's form, draft-3's cast and run layer, draft-1's costs and ending, on the villain three drafts share | Pick one draft at the theme stop; the bible's keys are roles, so a cast swaps in place |
| A kit | Keep draft-2's, as dealt | Keep one, dealt before it is kept | None: the run's leavings are the boss | None (7.4). The leavings are built today and carry a price; a kit would pay thoroughness twice | Set `collectible` in the bible to draft-2's rule (one fixed piece, the two elites, one piece carried from Act 2), take default 6, and run `story.collectible` |
| The run layer | draft-2's three things to do with a door, as a proposal | The board as built | draft-1's rule that what is left goes up | The board as built, with draft-1's rule as its cost, and no safe shut door | A1 puts every door on show at once, or adds the shut door |
| The Director's key | Drop it: the reason is false | | Keep it: the gate opens anyway | It turns in the late scene, before the fight. The gate opens on every run, and the reason read before the fight is true | Let a fast Act 2 keep the gate shut, and write Act 3's opening twice |
| An ally left out of the cells | | | The owner's sentence softened | Ruth is caged in Act 2 and let out. At the end she is inside the shut gate, with the trays and the book | In the ending's sixth panel Ruth takes the cell next to Nan's, and Nan says the rules |
| Whether a hold can break | Leave it to T3 | | Caught things get out | Left to T3; the story promises neither | T3 decides |

### The defaults of method

| # | Default | Taken | How, or why not |
|---|---|---|---|
| 2 | A genre turn on the spine | no | 7.5 |
| 3 | Each boss's reason felt before the fight | yes | The night shift, Gus's own, and Ruth hunted; Ruth shut out, ordered held and held; the Beast's door opened a day short |
| 4 | One villain behind every act | yes | The Porter holds the door the Counting Man comes out of, and is heard making the Director's deal |
| 5 | Recurring people with wants and placed lines | yes | Section 4; every cast line plays |
| 6 | A collectible that makes the path the right one | no | 7.4 |
| 7 | The turn teased | no | No turn |
| 8 | Cutscenes at each seam, a near-full heal, no forced fight | yes | Section 8 |
| 10 | An optional step pays | yes | 27 steps, each paying at once: a card, prize money, healing or a tip |
| 11 | One object carries the hook | yes | The chalk: ninety-nine marks, a mark on every door, one mark at the end. The word names nothing else |
| 12 | A refrain once a speaker | no | Four are kept on purpose: Ruth's rules open and end the run; the book's rule cages Gus and then the Director; the title's words start the run and the last fight; the thing in the white room has the Beast's own "one more day" said back to it |

### Choices the owner might have been asked about

| Choice | The alternative | Why | To overrule |
|---|---|---|---|
| The villain is a thing that opens doors, named the Porter | The Director as villain (draft-3, draft-codex) | Three drafts reached him blind; he is the hero's opposite; the Foundation's head is still caged, in Act 2 | Make the Director Act 3's boss and the Porter her last thing loose |
| The hero ends in his cell with the villain, as the lock | He shuts the gate and the run ends there | It is the owner's sentence as a picture: the door stands open and he does not go | Cut the ending's panels 2 to 5; the gate shuts and the run ends on the block |
| The Beast cages Ruth himself | She stays beside him all run | It is the rule's price, and it turns the yard's spent beat round | Cut the midpoint's last three lines and the close's second; she reads the rule to the Director from beside him |
| Nobody let the Porter out on purpose | The Director cut him out and blamed the Beast (draft-2) | One fewer thing to follow, and the Foundation is undone by its own book, as it is caged by it | Add draft-2's signed order at Act 2's midpoint |
| The Director has no name and is a woman | A named Director | She is a voice and a title until Act 2's end | One string in the cast |
| The title | *Everybody In*, *A Cell for Everything* | Section 2 | One string in `game.json` |
| His cell has no lock, and he walks out of it (LN8: "you're breaching too") | A locked cell that the Porter opens | The hook says "you included", his page says Keter, and the loss turns on the lock | Give the cell a lock the Porter opens, and rewrite the intro's first line and the loss |
| No line a player reads says "SCP" or "the Foundation" (LN6, LN9) | The name on a sign, the book's cover or the title screen | Every number is an entry of the wiki, and LN12 (2) prefers the game's own things. The Site, an anomaly, the book, the Director and the classes carry the setting | Say where the name is shown; no line needs to say it |
| The hundred days are his own count, and the run is one night (LN7) | Days pass on the plan, and a caged thing reaches day two on screen | The example is loose, and T3 builds it as given in a fight | T3 or A1 lets days pass on the plan |
| Every door in the Site opens at once | One cell at a time, as row `comedy-28` offers | 5.4: the breach is the owner's premise and the genre's own | Open the Site a floor at a time, and redraw the intro's second picture |
| One line says what a class word means: "Keter means it gets out. You keep putting things in." | The page shows the word crossed out, and nobody says it | It is Ruth's reason for crossing the word out, and no picture carries a reason | Cut the line |
| Ruth comes back after the first door, not straight after the first fight | Both home scenes before the first door | L14: one home scene of five lines between the first two fights, where there were two scenes and eleven lines | In the bible set *Cell One*'s day to 1.8 and *Shut Out*'s to 1.5, so that Ruth is in *Cell One* again, and change the test that holds one home scene there. What she says in it is the writer's |
| The Counting Man counts with its face to the wall | Tall and grey, with its hands over its face | Section 10: that outline is an entry's, and the entry is not for the game | Take the entry with its credit, once the research settles it |
| A visit home is paid with a door | Home for nothing | 6.1 and 6.4: on the board as built each service is the day's one action, and free rest would make "tired" mean nothing | A1 sets the outings an act allows to as many as it likes |
| The Beast plays to the Site's own security cameras, and has no camera, show or audience of his own (LN6, LN9: the Beast as a reference to the video host) | He films the night: a camera in his hand or on a tripod, and lines said to his viewers. Four of the five drafts gave him one | LN12 (1) keeps the send-up to the formats, and LN10 puts the references in his abilities. A count of views fed by danger and a camera that makes a card of what it catches are each one game's (rows `comedy-34`, `capture-14`). The Site's cameras are in the place already, and treating them as his is the joke | Give him his own camera: on a tripod in the intro's first picture, with lines said to it. T6 then answers fork 8.19 again |
| No screen is drawn through a camera (research fork 8.19) | The whole run, or some screens, seen through the Beast's camera: the research's look direction E | He has no camera of his own, and a viewfinder laid over play is one game's look (row `look-4`). The Site's cameras are things in a picture | T6 takes direction E for the screens it names, and section 9's marks say which |
| A narrator who says "you" tells the run, the way the Beast sees it, and the Site's own voices play it straight (research fork 8.11) | The Beast's own show, told by him to his viewers; the Foundation's reports; a site announcer; pictures alone | "You" puts the player in the cell from the first sentence. His own telling needs the viewers he has not got. The Site's report is kept for the loss, the one place the joke turns on him. A machine announcer is one work's (5.4) | The bible marks every line's speaker: rewrite the 120 lines by `narrator` as his own, said to the camera |
| The Beast speaks 34 of the bible's 195 lines, one at a time: 26 in scenes every run sees and 8 in pieces a run may not meet (research fork 8.12) | Often, with a line in every piece; or only at the loss and the win | Most of what he is shows in his face (section 4), and a joke of his in every piece would leave the narrator none. Every cutscene is inside its budget (section 8) | Cut his 8 lines in the pieces, or his lines on the spine down to the intro, the loss and the ending; or ask for more of them |
| The two hundred staff stay in the shelters the Director shut, and he chalks a mark on each shelter door (LN8: "and the Foundation") | A shelter is opened and its people are walked down to cells | A shut shelter with his mark on it is a cell already. He opens one door in his whole life, at Act 2's close, and opening a shelter would spend that | A shelter is opened and its people walked down to cells, as a piece an act or in the ending's first panel |

## 14. The story as data, checked

- **The gate.** `pnpm yard check --stage T2 --game beast`, run in the lane on 2026-12-10: 16 of 16 pass, the four
  gates (`parity.screen-list`, `story.dates-agree`, `story.pieces-read-as-intended`, `story.spine-must`) among them.
- **What the rules read.** 53 cases with ways in and out; 65 scenes over 1,000 sampled runs; 17 facts every run must
  see and 3 bosses; 6 dated mentions; 27 optional steps; 2 named objects; 15 screen marks.
- **Who speaks.** 195 lines: 120 the narrator's, 34 the Beast's, 16 Ruth's, 7 the Director's, 6 the Porter's, 5 each
  for Nan and Gus, 2 the Counting Man's.
- **How much a run reads.** On the spine, 43 lines in Act 1, 31 in Act 2 and 30 in Act 3. Between the first fight and
  the first door, one home scene of 5 lines.
- **Three faults planted, each found.** A day-2 piece that names Gus, four days before he is met:
  `story.named-before-introduced`, in 475 of 1,000 runs. The rule stated only in a pool piece: `story.must-off-spine`.
  The word "chalk" in a scene that does not carry it: `story.hook-coincidence`.
- **The refrains, listed.** With default 12 taken, the rule lists five sentences, all of the four refrains above.
- **Names.** `belongs.py check` and `entries.py check` on this file, the voice page and the bible; the wiki's titles
  by hand (section 10).
- **The game's own tests.** `yard/games/beast/test/story.test.ts`: no key carries a word of the title or a cast
  member's name; the hook is one sentence in the manifest; the loss is story text in the bible; the Counting Man is
  "it" in every line and is never drawn with its hands over its face; one home scene plays between the first fight
  and the first door; Ruth has no line between the intro and her return; the four closes the referee named do not say
  their optional step was done; no way out puts a cell in sight of the gate.
- **Dates.** Sixty years (Nan), thirty (the Director), eleven (the tenant), six (Ruth), ninety-nine days. No line gives
  a year or an age.

## 15. Left for later stages

- **T3.** The turn; what a cage is in a fight; the hundred days, both ways; whether a hold can break.
- **A1.** The plan on the board, the red lamp, the walked-past door's flag, and how many a run may leave. What a visit
  home costs in doors: how many outings an act, and how long a door waits. *Shut Out* as a home scene that plays after
  the first door (the first game has home scenes on later days).
- **A3, A4.** The cards and their names from the formats; the kinds and their numbers; the Porter's doors and how the
  last fight caps what comes through them. No story check proves that two routes meet two last fights: the fights lab
  does.
- **T6, G1.** The look of each floor; the Beast from the SCP side, never a man's likeness; Nan's shadow; the Porter
  small and far off; the Counting Man big and stooped with its face to the wall (section 10); the cast's pictures,
  which the bible's table waits for. Fork 8.19, answered for T6: no screen is drawn through a camera, and the Site's
  security camera is a thing in the corner of his cell, in the first picture and the last.
- **T7.** The lines, read cold by readers who have not seen this page. His page drawn by the client.
- **W1.** The SCP Wiki credited for the setting; no entry is taken, so none needs its own credit.
- **The harness.** Pictured introduction screens (`T2-intro-pictures`); a check that holds names to the wiki's entry
  titles (`T2-entry-titles`).
