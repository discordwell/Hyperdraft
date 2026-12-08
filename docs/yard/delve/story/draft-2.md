# Holing Through: the story (T2 draft-2, the eerie frame)

Stage T2 (story, cast and world) for `delve`, round 1, draft-2, written blind on 2026-12-08. It takes the eerie frame of
`research/research.md` section 4.1 and changes it where the research flags a risk (section 14 below). It holds the ten
parts LN13 asks for, in LN13's order after the first section. The synthesis writes the winner as
`yard/games/delve/bible/story.ts`; section 15 says how this draft maps onto `packages/lint/src/story/types.ts`.

Player-facing lines keep the first game's limits: a cutscene panel 12 words, a cutscene 48 with its act card, a case
opening 30, a closing 45.

---

## 1. The hook, the title and the villain

**The hook, in one sentence.** Something under the hill town of Saltcote is digging up toward it, a little higher every
night, and you are the digger hired to go down and meet it before it breaks through.

**In the ten words a player would say to a friend:** "Something's digging up to the town. You dig down first."

**Why the stakes fit the tone.** The eerie frame needs a threat that is slow, unseen and close. Knocking under a
kitchen floor, each night a little higher, is all three. The stakes are a whole town and everyone the player meets in
it, not a sum or a single life, so they hold against a last boss. Nothing in the hook winks.

**Why it carries the whole run.** The hook is the run's shape. Each act is one depth further down toward the thing
digging up. Each boss is someone helping it climb. The last fight is at the meeting point, where the two tunnels hole
through. The title is the miners' word for that moment. The cost is the player's own: the top half of the road the
Borer climbs is the tunnel the player dug down, and Fell says so at the last fight ("You dug the top half. I only drew
it."). A player who loses in Act 2 can still say what the game was about, and a player who wins has seen the hook paid
off at the exact place it pointed to.

**Two hooks I weighed and set aside.**
- "The town's board counts one more worker home every morning than went down." This is eerie and quick to say, but it is
  an impostor story. It needs townsfolk who are secretly things from below, which pulls toward a double of a known face
  and puts the art rule "one face, one person" under strain. The digging hook keeps the threat below the floor.
- "The knocking has stopped." The warm frame's premise (4.1 A). It names a loss, not a threat, and its stakes do not
  rise act by act.

**The title.** Three were checked against games, films and books on 2026-12-08 (web searches, standard and extended,
and site searches of Steam, IMDb, Goodreads, BoardGameGeek and itch.io).

| Title | What it means | Found as an existing work | Verdict |
|---|---|---|---|
| **Holing Through** | The miners' and tunnellers' word for the moment two tunnels, dug from both ends, meet | None. The phrase turns up only as a tunnelling term and in "post-holing through snow" | **Picked.** It names the hook's last scene and the threat at once, and it is searchable |
| The Sill | The pale seam the town swore never to cut | None as a game, film or book; the name is a houseplant retailer's brand, so it searches badly | Kept as Act 3's place name |
| Inbye | Mining dialect: toward the face, away from the shaft | None | Too obscure to say aloud; needs teaching before it means anything |

The title is the game's display name only. No identifier in code or content carries it or the hook (LN12): the game's id
stays `delve`, and story ids name roles (`surveyor`, `banksman`, `act1-boss`), never `holing` or `saltcote`.

**The villain: Orrin Fell, the town surveyor.** Sixty-four, thin, exact, gentle, never out of doors by day. Forty years
ago he was the youngest of twelve who went below the sill against the town's old terms. Only he came up. Since then he
has drawn every plan of the hill, and the town trusts his sheets more than its own eyes. He is met on the first day of
every run: he hands the player the map. What he wants is to finish it. Under the sill he saw a people and a country, and
he has spent forty years drawing them a road up into Saltcote, because he believes they should have the sky. He fears
dying above ground with the last sheet blank.

---

## 2. The premise in three sentences (L14)

Saltcote has dug its salt hill for three hundred years, under old terms with the Folk Below: dig to the sill and no
further, bring every light back up, give back a tenth. This autumn the knocking came back under the cellars, a little
higher every night, and nobody in town will go down. The town hires an outside well-digger, Merryn Tull, who digs down
through the town cuts, the shut White Halls and the country under the sill to meet what is digging up, and finds the
town surveyor has drawn it the way.

---

## 3. The world

### 3.1 Light, night and the terms

- **No flame below.** Saltcote burns nothing after dark. Its lamps hold **daystones**: pale stones set out in the sun all
  day on the Lamp House roof. A daystone gives back a day's light, green-white, and dims as the night goes on. The
  town's windows glow that colour at night.
- **The town's rule, and the true one under it.** The town says flame is banned below because of bad air. Caddock, the
  old hewer, says the Folk Below will not walk where daylight has been since dawn, and a daystone carries daylight down.
  Flame is not daylight, so flame keeps nothing off. Both are said in Act 1; only the second is true.
- **What night is.** On the surface, night is the real night: fog and moon, blue-violet, never black. Below, it is always
  night except where a daystone burns. So a night below comes when the stones dim. In a fight the tell is the lamps
  thinning and knocking starting; arrivals come around then, never on an announced turn (L75). Nothing counts down.
- **The terms.** Dig to the sill and no further. Bring every light back up. Give back a tenth of the salt, left at the
  sill. The town stopped giving the tenth generations ago and nobody alive remembers why. That is the Folk Below's
  grievance, and it is real: the ending does not pretend the town was blameless.
- **The Shutting.** Forty years ago a crew of twelve cut through the sill on a captain's order. That night the White Halls
  went quiet. Three days later Orrin Fell came up alone, unhurt, with a sheet of the country below that nobody could
  have drawn. The cut through the sill was found closed, as if it had never been made. The town walled the halls off with
  a stopping and has not gone down since.

### 3.2 The three acts as three depths

Colour comes from sky, fog, stone, salt and glow, never from wood, earth or flame (finding 7, LN9). Darks are indigo and
plum, never near-black. Each act's lead hue sits on a different part of the wheel.

| Act | Place | Ground colour | Its light | What lives there | Why it fights |
|---|---|---|---|---|---|
| 1, **The Downs** | Saltcote on Callow Down: the chalk hill, the town, its shallow workings (the town cuts) | Chalk white, sage turf, blue-grey flint | Overcast sky by day; fog and moon by night; daystones green-white | Barrow-hares, chalk-worms, salt-crabs, the White Hare; Jago Treen's night crew | The animals come up the old shafts at night because something is coming up behind them. Treen's crew fights because Fell pays them |
| 2, **The White Halls** | The town's old salt workings, shut forty years | Milk-white salt banded with slate-blue halite | Daystone light through salt walls: ice-blue and pearl | The Hushed (townsfolk who followed Fell down and keep silence); lickers; the first Tappers and Snuffers | The Hushed guard Fell's work and believe the lost are waiting below. The Folk Below's first comers are scouting the road |
| 3, **Under the Sill** | The country below the pale seam: the Folk Below's own | Malachite and verdigris green, with violet crystal | Their own glow: cold green fox-fire on the walls, violet from the crystal | Tappers, Snuffers, the Quiet Hall's elders, the Borer, Fell | You are a digger in their country, and Fell has told them the town is theirs by the terms the town broke |

**The Folk Below** are a people, not monsters. In Acts 1 and 2 they are only heard. In Act 3 they are seen: small, quiet,
long-fingered, lit faintly from inside like salt held to a lamp. They copy what they see, which is why their tunnels are
cut square like a town's. The town never names them; old people say "them below".

**Kinds that fight** (A4 gives each its picture, with idle, hit and attack poses; none is built from boxes):
- **Tapper.** A small digger of the Folk Below that copies the player's last move.
- **Snuffer.** Drinks a daystone's light; where it has fed, the dark is theirs.
- **The Borer.** The great digging beast of the Folk Below, the size of a street. It climbs Fell's road.
- **The Hushed.** People. They fight with picks and salt axes and do not speak.
- Act 1's animals: **barrow-hare**, **chalk-worm**, **salt-crab**, and the **White Hare** (miners' folklore: a white
  hare seen near a mine foretells a fall).

### 3.3 Materials (for A3 to take or change)

The tool ladder by depth: **flint** (the chalk downs), **bronze** drawn in its weathered verdigris, **halite steel**
(steel quenched in brine from the halls, blue-grey), and **sillstone**, cut from the pale seam itself, drawn lilac-white.
Sillstone is the spike: the hardest edge in the game, cut from the one thing the town swore not to cut, and every cut is
heard below. Pim sells it in Act 3 with the warning in the shop's own words. No tier is drawn cyan, and the order is
none of the founder's (D8).

---

## 4. The cast

Nine named people: the player and eight more. Ages are now; the Shutting was forty years ago.

| Person | Role | Age | Want | Fear | A line | First met | Introduced by |
|---|---|---|---|---|---|---|---|
| **Merryn Tull** | The player: a well-digger from the coast, hired because no one local will go down | 30 | At first the fee; from Act 1's end, to keep Saltcote above ground | Being shut in | "Ground's ground. It does what you let it." | The intro | The narrator |
| **Orrin Fell** | The villain: the town surveyor | 64 | To finish the map: a road from the country below into Saltcote | Dying above ground with the last sheet blank | "Every map is a promise. I keep mine." | Act 1, the hire | Hester |
| **Hester Vosper** | Banksman: keeps the shaft head, the board of tokens and the bell | 58 | Every token back on its hook by dusk | The bell rung from below | "One, stop. Two, lower. Three, raise. There is no four." | Act 1, the hire | The narrator |
| **Dov Anning** | Onsetter: rides the cage, keeps the station at each level (the home) | 19 | To be trusted with the shaft when Hester stops | The dark between stations | "Lamp's lit, cage is down, kettle's on. That's a station." | Act 1, the station | Hester |
| **Agnes Kitto** | Lampwright: suns the daystones on the Lamp House roof and sends them down | 47 | To know why the stones dim faster each night | The stones going dark for good | "A stone holds what you give it. Give it a whole day." | Act 1, the station | Dov |
| **Caddock** | The old hewer: worked the White Halls before the Shutting; knows the terms | 71 | That the town remembers the terms | That he was wrong to keep quiet about what came up with Fell | "Knock once, they listen. Never knock three times." | Act 1, midpoint | Agnes |
| **Pim Sallow** | Chandler: rides down on the cage with a crate (the shop) | 52 | To get rich on fear | Being left below when the cage goes up | "Everything's for sale till the bell rings." | Act 1, the station | Dov |
| **Jago Treen** | Captain of the day cuts; Act 1's boss | 44 | Double pay, and the halls' salt for his own | Fell's work coming to nothing, and with it his pay | "Day cuts are mine. Night's nobody's." | Act 1, the hire | Hester |
| **Verity Sayle** | Widow of one of the twelve; leads the Hushed; Act 2's boss | 62 | Thomas back, or to go down to him | That the knocking is not him | "Thomas knocks for me, most nights." | Act 1, midpoint | Caddock |

Minor people: Old Wynn the shepherd (two linked cases), Mrs. Bray of Weir Row, the sexton, Nan Dyer the
flint-knapper and the Wheatsheaf's landlord (one case each), and Mal Corey, Treen's second (the late case, and a Hard elite). Thomas Sayle, Verity's husband, is named but
never shown.

**Who is gone, and where.** Caddock walks down alone on the night between Acts 1 and 2; his token is gone in Act 2's
opening and he never speaks again. His lamp and slate are found in Act 3. Fell goes down with the Folk Below in the
ending. Nobody else dies on screen. No child appears or is spoken of as present.

**Refrains, once each speaker.** Hester's bell code. Dov's "That's a station." Caddock's "Never knock three times."
Agnes's "Give it a whole day." Pim's "till the bell rings." Fell's "Every map is a promise."

---

## 5. The spine, and why each boss must fall

Each act has a fixed spine every run sees (L15): an opening, the station, a cold open, a midpoint, a late case, the boss
and a closing. Days are digs; an act runs about thirteen (finding 16's "about a dozen" fights).

The ties every run hears (default 4): Treen answers to Fell (Act 1, late). Verity serves Fell (Act 2, midpoint). Fell is
Act 3's boss.

### 5.1 Act 1, The Downs: Jago Treen

**Why Treen must fall, in words the player reads before the fight:** "Treen's crew is cutting through the old stopping
that shut the White Halls, at night, on Mr. Fell's sheets. They took Caddock down to listen for it."

| Day | Scene | Slot | What happens | Lines that carry the spine |
|---|---|---|---|---|
| 0 | The intro | intro | Cutscene (section 8) | States the hook |
| 0.5 | **The Hire** | call | The shaft head at dawn. Hester hires Merryn and offers an advance: one of three. Fell hands over the first sheet. Treen sizes Merryn up | Hester: "Nobody stays below after dark. That's the first rule here." Hester, of the bell: "One, stop. Two, lower. Three, raise. There is no four." Hester: "Jago Treen's crew does the day cuts. Mr. Fell keeps the plans." Treen: "Day cuts are mine. Night's nobody's." Fell: "Orrin Fell. I've drawn every cut under this town. Your first sheet." Merryn: "Ground's ground. It does what you let it." Fell: "Every map is a promise. I keep mine." A chalked cross sits under the square on the sheet; Fell: "Not surveyed yet. Old cuts, no plans." (hint, with that cover) |
| 0.75 | **The Station** | office | The home's first showing: the cage, the cot, the forge, Pim's crate, Agnes's stones | Dov's refrain. Agnes: "A stone holds what you give it. Give it a whole day." Agnes: "Flame's no good below. Only a day's light keeps the dark honest." Pim: "Everything's for sale till the bell rings." A slow knock under the floor; Dov: "Timber settling. Cold does that." (hint, with cover) |
| 1 | **Cold open**, one of three | cold-open | (a) The Chapel Undercroft, (b) Weir Row, (c) The Lamp House Yard (section 6.1). Each is the first dig and the first fight, and each hears the knocking with a plain cover | |
| 6 | **The Old Hewer** | midpoint | Agnes takes Merryn to Caddock at the deepest of the town cuts. Verity is there, listening. Dusk comes on during the talk, the stones thin, and barrow-hares come up the cut | Caddock: "Forty years since they shut the halls. Twelve went below the sill. One came up." Caddock: "Orrin Fell. Twenty-four, and not a scratch on him." Caddock gives the terms, then: "Knock once, they listen. Never knock three times." Caddock: "That's not timber. Timber doesn't keep time." Agnes: "Water in loose stones, Caddock. You taught me that." (hint, cover) Verity: "Thomas knocks for me, most nights." Agnes, low: "Grief hears what it wants." (hint, cover) |
| 10 | **The Night Crew** | late | At dusk Caddock's token is gone from the board. Lamps move in the town cuts after dark: Treen's crew. A fight with the night crew | Hester: "Nobody signs out after dark." Mal Corey: "The old man knows where the stopping runs. We took him down to listen." Treen: "Mr. Fell draws it. We dig it. Pay's good." |
| 12 | **Treen at the Face** | boss | The deepest face of the town cuts. Treen holds Caddock to the rock with a lamp. Behind them, the old stopping, half cut | Opening: "Treen holds Caddock to the stopping that shut the halls, listening for the soft place." Treen: "He says it's close. Fell pays double tonight." Caddock: "Don't let him through." |
| 13 | Closing | cutscene | Section 8 | The first thing nothing explains: three knocks answer |

### 5.2 Act 2, The White Halls: Verity Sayle

**Why Verity must fall, before the fight:** "Verity's people cut the pillars under Weir Row, and the Lamp House went into
the ground with Agnes inside. If the last pillar under the square goes, Saltcote drops into the halls."

| Day | Scene | Slot | What happens | Lines that carry the spine |
|---|---|---|---|---|
| 0 | Opening | cutscene | Section 8: three tokens gone, the halls open | Names Verity |
| 0.75 | **The Halls Station** | office | Dov sets the station at the halls' level; Pim comes down; Agnes's note in the crate | Dov: "Halls level. Mind the salt, it bites." Agnes's note: "Stones dim faster down there. Bring one back so I can see why." Small square cuts in the station wall; Dov: "Old hand-cuts. The halls are full of them." (hint, cover) |
| 1 | **Cold open**, one of two | cold-open | (a) The First Hall, (b) The Quiet Gallery (section 6.2). Each meets the Hushed and says they knock to talk | A slate: "We keep silence. We knock to talk." (the plain cover for every knock in Act 2) |
| 6 | **Verity's Table** | midpoint | A table set for two in a side hall. Verity pours tea for an empty chair, then her people close in | Verity: "Mr. Fell says Thomas is below, waiting. Forty years this winter." Verity: "He's drawn the way. We only have to clear it." A knock under the table, two then one; Verity: "My people. They work late." (hint, cover) |
| 10 | **The Robbed Pillars** | late | The pillars under Weir Row cut thin as wrists. Above, a crack: the Lamp House goes down. Merryn digs Agnes out of a salt pocket, alive, her arm broken. A fight with the cutters | Agnes: "They cut the pillars on her word. The whole town stands on sticks." Small figures cut the salt the way Merryn does and stop when looked at; Agnes: "The Hushed. They copy diggers to learn." (hint, cover) |
| 12 | **Verity at the Last Pillar** | boss | The last pillar under the square. The Hushed cut one blow at a time, in silence | Opening: "Under the square, Verity's people cut the last pillar, one blow each, in silence." Verity: "When it falls, the town comes down to Thomas. All of us." Between blows, a knock answers from below; Verity: "My people under us, cutting too." (hint, cover) Close: Verity: "He said they'd kept Thomas for me." |
| 13 | Closing | cutscene | Section 8: the hole in the sill; Fell's voice | The turn is overt: "They've been talking to you all the way down." |

### 5.3 Act 3, Under the Sill: Orrin Fell

**Why Fell must fall, before the fight:** "Fell sent Caddock down to speak for him, and Caddock did not come back.
Tonight, on Fell's last sheet, the Borer holes through under Saltcote's square."

| Day | Scene | Slot | What happens | Lines that carry the spine |
|---|---|---|---|---|
| 0 | Opening | cutscene | Section 8: the bell rings four times; Fell's last sheet pinned in the station | Names Fell and the holing |
| 0.75 | **The Low Station** | office | The last station, below the sill. Pim sells sillstone. Agnes's last stones come down | Dov: "Last station. Below here there's no rope." Pim: "Sillstone. Best edge you'll ever hold. Every cut, they hear." Agnes's note: "These are all the sun we had. Bring them back lit." Far off, knocks answer each other like people at work (overt hint) |
| 1 | **The Green Below** | cold-open | The rock turns green, lit by its own glow. Something small copies Merryn's cuts. The first fight with the Folk Below seen | |
| 6 | **Caddock's Lamp** | midpoint | A lamp on a ledge, still lit: Caddock's. Beside it his slate, knocked full of holes: the old terms, knocked the way they speak. A note in Fell's hand. Snuffers come for the lamp | Note: "Sent ahead to speak for us. O.F." Merryn: "He went down to give them the terms. Fell let him." The slate is the kit's fixed piece (section 7) |
| 10 | **The Borer's Road** | late | A tunnel wide as a street climbs toward the sill, its walls cut square like a town's. Each knock of the Borer shakes salt from above | Fell's voice: "It's only following my sheet. It wants to see the sky." |
| 12 | **Fell at the Holing** | boss | Where the two roads meet. Fell waits with his last sheet open; the Borer knocks above him. Merryn builds a stopping across the road from what the run brought down (section 7) | Fell: "I was twenty-four. I came up alone. I've drawn their way up ever since." Fell: "You dug the top half. I only drew it." Fell: "You'd wall them out of the sun?" Narrator: "Set the terms first. Then what you carried, block by block." Close: Fell: "Let me go down with them, then." |
| 13 | The ending | ending | Section 8 | |

**The genre turn (defaults 2 and 7).** The knocking is speech: the Folk Below are a people, and they knock to talk.
Act 1 teases it with plain covers said in the same scene (timber, water in loose stones, grief, wind on the rope, pipes,
hares before frost). Act 1's closing holds the first thing nothing explains: three knocks answer Merryn's three. Act 2
covers its knocks with the Hushed, who really do knock to talk, so every knock in the halls has an innocent reading until
Fell's voice at Act 2's close. Act 3 is overt. The hint count rises by act (section 13).

---

## 6. The pool around the spine

Every pool case states its own fact in its opening, names only people met on the spine before its first day or in
itself, and has a way in and a way out. The reason each fight happens is from `story-sources.md` section 9. Every
optional step pays at once (section 13, default 10). Act 1's pool is the largest (L15).

### 6.1 Act 1, The Downs: the cold opens and fourteen pool cases

The cold opens (one a run, day 1):
- **The Chapel Undercroft.** In: "Knocking under the chapel floor since Sunday. The sexton wants it found before the
  bells." Chalk-worms come up a crack. Hint: the knocks keep time; the sexton: "Old timbers. They creak in time."
  Out: "You fill the crack with flint. The knocking stops, then starts again, farther down."
- **Weir Row.** In: "Mrs. Bray's kitchen floor dropped a hand's depth in the night. Her dresser stands in a hole."
  Barrow-hares in the hole. Hint: the hole's sides are cut square; Mrs. Bray: "My grandad dug a cellar there. Must be
  his." Out: "The floor is shored. Mrs. Bray puts the kettle on, and doesn't sit down."
- **The Lamp House Yard.** In: "Agnes Kitto's sunning yard has a hole in it, and the stones nearest it have gone dim."
  Hint: the dimming runs in a line toward the hole; Agnes: "Cold ground drinks light. Every frost." Optional: *Save a
  stone*: a daystone goes in the kit for Act 3. Out: "Agnes counts her stones. One short, and she says nothing."

| Case | Slot, from day | Reason | Way in | Way out | Optional step: pays |
|---|---|---|---|---|---|
| The Barrow Flock | pool, 2 | It came up at nightfall | "Old Wynn's sheep walked into a shaft on the downs at dusk. Something walked out after them." | "You cap the shaft with flint. Wynn counts his ewes twice." | *Cap it with flint*: gold |
| Wynn's Hut | follow-up of the Barrow Flock, 3 | It came up at nightfall | "Wynn won't leave his hut, and the things from the shaft won't leave it alone." | "Dawn. Wynn opens the door and gives you his last cheese." | *Hold till dawn*: a heal |
| Cross Lane Well | pool, 2 | The dig broke into it | "The bucket at Cross Lane came up full of salt, its rope chewed through." | "Clean water again. The salt came from somewhere far below." | *Dig the glint*: gold |
| Pim's Charms | pool, 2; no fight | A choice | "Pim sold tin knock-charms all week. Tonight the buyers want their money back." | "Pim pockets what's left and calls it a lesson." | *Make Pim pay up*: gold; or *take a charm*: a card |
| The Flash on Mill Street | pool, 3 | The roof came in | "A crater opened on Mill Street overnight. A cart and its horse are at the bottom." | "Horse up, cart up. The crater keeps the rest." | *Prop the edge*: a heal |
| The Thin Pillar | follow-up of the Flash, 4 | Someone contests the claim | "Under the flash, an old pillar cut thin. Fresh pick marks, and Treen's men, who don't want you here." | "Treen's men run. The pillar stands, for now." | *Shore it*: a card |
| Treen's Tally | pool, 4 | Someone contests the claim | "Two of Treen's men say your cut is theirs, and mean to keep it." | "They go. Your cut stays yours." | *Dig the glint*: gold |
| The Bell at Noon | pool, 3; no fight | A choice | "The shaft bell rings at noon, three times, and nobody's hand is on the rope." Hester: "Wind on the rope." (hint, cover) | "Hester ties the rope off and doesn't look at you." | *Sit with Hester*: a tip |
| The Chalk Pit | pool, 2 | The dig broke into it | "Nan Dyer knaps flint in the old chalk pit. Her pit broke into a cut nobody dug." | "Nan shows you how to strike a better edge." | *Learn the edge*: a card |
| The Salt Cellar | pool, 5 | The noise called it up | "At the Wheatsheaf the landlord tapped a cask in the salt cellar. Something tapped back." The landlord: "Pipes." (hint, cover) | "Quiet again. The landlord swears off tapping." | *Fill a sack for the road*: salt goes in the kit for Act 3 |
| The Dim Stones | pool, 5 | The air turned | "In one cut the stones go dim in minutes. Agnes wants to know why." | "Dead air, pooled low. Agnes keeps the dimmest stone." | *Bring Agnes the stone*: a tip |
| **The White Hare** | elite, 5 | It came up at nightfall | "A white hare the size of a dog runs the downs at night. Miners say it means a fall." Hint: it stops at the shaft head and listens; Hester: "Hares listen before frost." | "The hare is gone. The downs are very quiet." | *Follow its track*: gold |
| **The Old Adit** | elite, 4 | The dig broke into it | "A tunnel into the hillside, older than the town. Something lives at the end of it." | "Salt-crab shells, and a wall of square cuts nobody made." | *Dig the glint*: gold |
| **Mal Corey** | elite, Hard only, 8 | Someone contests the claim | "Treen's second, Mal Corey, waits in your cut with a crowbar and two friends." | "Corey limps off toward the town cuts." | *Search his bag*: gold |

### 6.2 Act 2, The White Halls: the cold opens and eleven pool cases

The cold opens (one a run, day 1), each meeting the Hushed:
- **The First Hall.** In: "The first hall is white and very quiet. People sit along the walls, not speaking." They knock
  to each other, two then one; a slate: "We keep silence. We knock to talk." (hint, cover) Lickers come out of a side hall.
- **The Quiet Gallery.** In: "A gallery of lamps hung in rows, every one lit, nobody tending them." Hint: the lamps are
  carved from salt; a slate: "We carve them for the twelve. We knock to talk." Snuffers come for the lamps.

| Case | Slot, from day | Reason | Way in | Way out | Optional step: pays |
|---|---|---|---|---|---|
| The Salt Stair | pool, 2 | The roof came in | "A stair cut in salt runs down to the lower halls. Three steps from the top, it gives." Under the steps, someone is cutting new ones; Dov: "Salt cracks as it dries." (hint, cover) | "You cut new steps. The stair holds." | *Cut a handhold*: a heal |
| The Carved Hall | pool, 2 | Someone contests the claim | "The Hushed carve Saltcote's founders in salt here, and don't want them seen." Hint: the faces are fresh; a slate: "We recarve them every year." | "The Hushed go back to their carving." | *Read the founders' names*: a tip |
| The Hushed Kitchen | pool, 3; no fight | A choice | "The Hushed eat in silence round a salt stove. They offer you bread and a slate." | "You leave fed. Nobody said a word." | *Take the salt bread*: a heal, and salt goes in the kit for Act 3 |
| The Pillar Cutters | pool, 3 | Someone contests the claim | "Four of the Hushed cut at a pillar, one blow each, in turn." | "The pillar holds. The cutters' marks are numbered." | *Shore it*: a card |
| **The Pillar Captain** | elite, follow-up of the Cutters, 5 | Someone contests the claim | "The Hushed's best cutter waits at the next pillar, axe up." | "The axe stays in the salt. You can't pull it out." | *Dig the glint*: gold |
| The Halls Board | pool, 4 | A choice, then the Lickers | "The halls kept their own board. Twelve hooks are empty. One token hangs alone, stamped O.F." | "You lift the board from its pegs. It is lighter than it looks." | *Bring the board up*: a token goes in the kit for Act 3 |
| The Old Lamp | pool, 5 | A choice | "A lamp, still lit, on a hook no one has touched in forty years." Hint; Dov: "A good stone holds a long time." (cover) | "You carry it. It doesn't dim." | *Take it to Agnes*: a card |
| The Lickers | pool, 2 | It came up at nightfall | "Long pale beasts lick the walls of the lower hall, and the walls are thinning." | "The walls stop thinning." | *Dig the glint*: gold |
| The Lower Station | pool, 6 | The noise called it up | "The old cage hangs stuck at a lower station. Its bell is ringing on its own." Dov: "Rope's swinging. That's all." (hint, cover) | "You tie the bell off. The rope keeps swinging." | *Free the cage*: gold |
| **The Copying Room** | elite, 4 | A made thing turned | "A room of tools carved in salt: picks, lamps, a cage. Small hands are using them." A slate: "Our carvings. Left out." (hint, cover) | "The salt tools crumble when you touch them." | *Take a salt pick*: a card |
| **The Long Hall** | elite, Hard only, 7 | It came up at nightfall | "The longest hall. Its lamps go out, one by one, ahead of you." | "The lamps behind you are lit again." A slate on the floor: "We keep the lamps." (hint, cover) | *Relight the hall*: a heal |

### 6.3 Act 3, Under the Sill: nine pool cases, and what each puts in the kit

Every Act 3 scene, these nine and the spine's seven, carries at least one line of knocking with no cover: near by, knocks
pass back and forth, two then one, the Folk Below talking. In Act 3 only the Tenth and the three elites put a block in
the kit; the others pay through their optional step. That keeps "fewer" a real outcome (section 7).

| Case | Slot, from day | Reason | Way in | Way out | Find (section 7), or optional step: pays |
|---|---|---|---|---|---|
| The Green Gallery | pool, 2 | The dig broke into it | "Your cut opens into a gallery whose walls glow green. Tappers are cutting it wider." | "You cut through. The Tappers don't follow." | *Dig the glint*: gold |
| The Crystal Throat | pool, 3 | The roof came in | "A passage of violet crystal, narrowing. The rock above it creaks." | "The roof settles. The way down is clear." | *Prop the roof*: a heal |
| The Lost Lamps | pool, 2 | A guardian takes its due | "Town lamps, dozens of them, hung in a cave. The Folk Below have kept them lit." | "You leave them burning. One knock follows you out." | *Trim the lamps*: a card |
| The Tenth | pool, 4 | A guardian takes its due | "A cave stacked with old salt bricks, each stamped with Saltcote's mark: the tenth, given back once." | "You take a brick. Nobody stops you." | find: salt, "from the tenth" |
| Eleven Lamps | pool, 5 | A guardian takes its due | "On a ledge, eleven lamps in a row, long dark. A token under each." | "You leave the lamps and the tokens. Hester can come for them." | *Light them again*: a card |
| The Fox-fire Stair | pool, 2 | It came up at nightfall | "A stair of glowing stone. The glow goes out where your foot falls." | "You reach the bottom lit by your own stone." | *Rest on the landing*: a heal |
| **The Quiet Hall** | elite, 4 | A guardian takes its due | "Where the Folk Below gather. When you walk in, they all knock at once." | "They let you pass. One lamp is left burning for you." | find: daystone, "from the Quiet Hall" |
| **The Borer's Wake** | elite, 7 | The dig broke into it | "Rubble the size of houses, and the Borer's young, feeding on what it cut." | "In the rubble, a clean block of sill." | find: sillstone, "from the Borer's wake" |
| **The Second Saltcote** | elite, 5 | A made thing turned | "A street cut in the rock: Saltcote, copied house by house from Fell's sheets." | "Their board hangs by the copied shaft. One token is real." | find: token, "from the second Saltcote" |

### 6.4 Links between encounters (L14)

- The Barrow Flock leads to Wynn's Hut; the Flash on Mill Street to the Thin Pillar; the Pillar Cutters to the Pillar
  Captain.
- Act 1's Salt Cellar and Act 2's Hushed Kitchen and Halls Board put pieces in Act 3's kit; the Lamp House Yard does too.
- Treen's men in the Thin Pillar and Treen's Tally are the crew that digs at night in the late case. The square cuts in Weir Row, the Old
  Adit and the Copying Room are the Folk Below's, which Act 3 shows. The Old Lamp, the Lost Lamps and Eleven Lamps are
  the same habit of theirs: they keep what came down lit.

---

## 7. The collectible: the stopping

**What it is.** At the holing point Merryn builds a stopping, a wall across the Folk Below's road, from what the run
brought down. Forty years ago the town shut the halls with a stopping; Treen cut it; the run ends by building a new one,
on new terms. It is the block world's own verb, build, spent at the last boss.

**The kinds.**

| Kind | What the block is | Where it comes from | What it does in the last fight (A4 numbers it) |
|---|---|---|---|
| **The terms** (fixed) | Caddock's slate, the old terms knocked in holes | Act 3's midpoint, every run | It is why the fight can end: when Fell falls, the Folk Below stop |
| **Sillstone** | A cut block of the pale seam | Act 3's Borer's Wake (elite); otherwise cut on the last stretch down | A wall block that takes the Borer's blows |
| **Daystone** | A stone holding a day's light | Act 1's Lamp House Yard (optional step); Act 3's Quiet Hall (elite) | Lights Fell's sheet: his hidden moves show |
| **Salt** | A brick of the hill's salt: the tenth, given back | Act 1's Salt Cellar and Act 2's Hushed Kitchen (optional steps); Act 3's Tenth | A line the Tappers will not cross: one wave held back |
| **Token** | A brass token from a board: a name the town keeps | Act 2's Halls Board (optional step); Act 3's Second Saltcote (elite) | Hester's bell: Dov comes down the cage once |

**The dealing rule** (in the harness's collectible shape). The kit holds the fixed slate outside the cap, and at most
three other blocks, one of each kind. A block carried from an optional step in Act 1 or 2 goes in when Act 3 starts. In
Act 3 an elite's block always goes in, replacing a same-kind block or the oldest non-elite one; the Tenth's salt goes in
only when the kit lacks salt and has room. If the kit is thin at the boss, Fell's last sheet shows where sill and salt
lie by the holing, and Merryn cuts what is missing on the way: the boss tops the kit up to two blocks besides the slate.
So every finale holds the slate and two or three blocks: **three or four pieces, every run**.

**Measured.** The harness's own collectible check (`packages/lint/src/story/collectible.ts`, 1,000 routes, its seed 7,
each optional step taken half the time), run on a skeleton of this draft's scenes (every slot, day, group, follow-up and
Hard flag in sections 5 and 6) and this kit: no finding; **3 pieces in 296 routes, 4 in 704; 10 different finales.**
With a block on every Act 3 pool case, as I first drew it, the split was 36 and 964: "fewer" almost never happened,
against the owner's "sometimes you have more components, sometimes you have fewer" (B 5.14). So in Act 3 only the Tenth
and the elites give a block.

**The finale names kinds, never sources.** "Set the terms first. Then what you carried, block by block." Each block's
tooltip names where it came from ("Salt, from the tenth"; "Token, from the second Saltcote").

---

## 8. The cutscenes and the ending

Panels at most 12 words, a cutscene at most 48 with its act card. Counts below include the speakers' names, which the data holds apart, so they run high.

**The intro (before Act 1).** (42 words with the act card)
1. Saltcote has dug its hill for three hundred years.
2. This autumn the knocking came back under the cellars.
3. Something is digging up. Every night, a little higher.
4. Nobody in town will go down. So they sent for you.
- Act card: *Act 1: The Downs*

**Between Acts 1 and 2.** In order: Treen's close, the rewards, the closing, a heal (full on Regular, 80% of missing
health on Hard), the act card, the opening, the station, then the cold open. No fight comes between Treen's close and the
station.

*Closing* (41 words). The first thing nothing explains is panel 5.
1. Treen's coat holds a sheet in Mr. Fell's neat hand.
2. A line climbs from the bottom of it to a chalked cross.
3. The cross is under Saltcote's square.
4. Caddock: "Don't." You knock three times on the stopping.
5. Three knocks come back.

*Opening* (46 words with the act card)
- Act card: *Act 2: The White Halls*
1. At dawn, three tokens are gone from the board.
2. Hester: "Caddock's. Mr. Fell's. Verity Sayle's."
3. Hester: "Nobody signed them out."
4. The old shaft to the White Halls stands open.
5. Dov: "Cage is ready. I'll set the station."
6. Hester: "Bring them up."

**Between Acts 2 and 3.** The same steps.

*Closing* (47 words). The turn becomes overt.
1. Verity sits by the pillar, her pick at her feet.
2. Under the pillar runs the sill, the pale seam.
3. Someone has cut a hole through it from below.
4. Green light comes up. And a voice you know.
5. Fell: "They've been talking to you all the way down."

*Opening* (44 words with the act card)
- Act card: *Act 3: Under the Sill*
1. The bell at the shaft head rings four times.
2. Dov: "There's no four. That's not Hester."
3. Fell's last sheet is pinned to the station wall.
4. Under the square, a chalked cross: "Holing through."
5. Dov: "Then we dig down first."

**The ending.** (48 words)
1. You set the last block. You knock the terms.
2. Fell steps through before it closes. He doesn't look back.
3. At dawn Hester hangs the tokens. Two hooks stay empty.
4. Fell's last sheet goes up beside them, bottom blank.
5. Far down, once a night, one knock. The terms, kept.

The deep is not cleared; it is given new terms (K40), as the Popol Vuh's underworld is (research finding 14). The town
pays its tenth again; the two empty hooks are Caddock's and Fell's; the map is never finished. After the ending come the
credits and the run's summary.

---

## 9. The run between fights

**What moving through this world is: one descent, three depths.** Each act is one sheet of Fell's survey: a
cross-section of the hill at that depth. The player starts at the station where the cage lands and digs a route across
and down the sheet, one pocket a day: sideways along a drift, or down through a winze. The boss's place is on the sheet
from the start, marked with Fell's chalked cross at the bottom. Between acts the cage carries the player down to the next
level's station.

**What the sheet shows.** Only what can be heard or seen from the lit end of the tunnel: knocking (something to fight), a
glint (ore: an optional seam), a lamp (a person), a draft (a hollow: a choice, or a quick way down), a cold patch (an
elite). Pockets beyond the lit tunnel show nothing. Fell's lines are drawn faintly on the sheet too; in Act 3 the Folk
Below's road appears on it a little higher each night.

**The home: the station.** In every act the cage stops at a station: Dov's kettle, the cot (rest), the forge (raise a
tool a tier, or upgrade a card, with the result and its price shown before paying), Pim's crate (the shop: look, buy or
leave), the bell to the surface (each act's call comes down it), and the board (the kit, shown as blocks). The station is
the safe place every seam ends at. It is not a centre the world spreads from (D10): there are three stations, one a
depth, and the player leaves each behind.

**What the player carries:** health, the pack (the deck), the belt (one-use things: a charge, a daystone chip to throw,
a pinch of salt), pay (the one currency), the stock of daystones (light), the kit, and the route dug so far.

**What the player can lose:** health, and light. A lamp put out on the route leaves a dark stretch, and the next night
comes along it heavier. Nothing takes back a card, a tool tier, pay or a kit block (L62, L7). Death ends the run.

**How it differs from the first game's lead board.** The lead board lists leads on a district map, each a case that
can go cold. Here nothing goes cold and there is no list: the route is spatial, each dig must touch what is already dug,
what lies beyond is only heard, and the tunnel the player cut stays and matters, because night arrivals come along it.

**How it differs from Spire's map.** Spire shows a whole pre-drawn graph of typed rooms. Here the player cuts the route
through rock, the marks are sounds and are uncertain, and the choice is also how deep and how long a dark road to leave
behind. Going deep fast reaches more finds and the boss sooner, and leaves a longer road for the night. That trade is
the hook made into a route: every tunnel you dig down is a road they can climb.

**Engine size.** A run layer behind an interface is L (`engine-costs.md` section 6; research finding 4), and the depth
choice lands before A4 (engine section 7). The lead board renamed would be cheaper and reads as a reskin (binds section
4), so this draft pays for the L.

---

## 10. Three runs, as a player would tell them

**Run one (three pieces).** "I came in through the chapel, knocking under the floor; the sexton said it was old timbers. The
old hewer told me never to knock three times. I knocked, at the end of Act 1, on the wall Treen was cutting, and
something knocked back. In the halls I took their old board up the stairs, the one with twelve empty hooks, and there
was a room where little hands were using salt copies of my tools. Under the sill I found Caddock's lamp, still lit, and
Fell's note. There was a cave of lost town lamps, still burning, and then a whole copy of Saltcote cut in the rock; the
token on their board was real, so it went in place of the old one. At the end I set Caddock's terms, that token, and a
block of sill I cut on the last stretch down. Fell went through before the wall closed."

**Run two (three pieces, a different finale).** "Weir Row first: a kitchen floor dropped into a hole with square sides.
Treen's men tried to take my cut twice. I filled a sack of salt in a pub cellar where something tapped back at the
landlord. In the halls I ate with the Hushed and stopped them cutting a pillar, then fought their captain. Below, I fought
Tappers in a green gallery and found a clean block of sill in the Borer's rubble. My stopping was the terms, the salt
from that pub cellar and the Borer's sill. Same ending, different wall."

**Run three (four pieces, on Hard).** "I saved one of Agnes's stones from the hole in her yard. Mal Corey jumped me with
a crowbar. In the halls I carried their old board up, and a whole hall's lamps went out ahead of me and were lit again
behind me. Under the sill I took a brick from the tenth, the salt the town used to give back. The elders in the Quiet
Hall knocked all at once and left a lamp for me, so Agnes's stone came out of my kit for theirs. My wall had the terms,
their daystone, the old halls' token and the tenth's salt."

Each telling holds the hook (something digging up), the villain on every act (Fell's sheet, Fell's promise to Verity,
Fell at the holing), each boss's reason before the fight, and a kit that reads as the right one.

---

## 11. The screens, against both parity tables

Marked **ours** (present, as the reference has it), **changed** (present, our way), or **absent**, with the reason.

### 11.1 Spire's fifteen (`yard/harness/reference/parity.json`)

| Screen | Mark | Delve |
|---|---|---|
| Title and character select | changed | Title, Regular or Hard, one figure (Merryn); her starting pack and belt shown. No character select: one digger |
| Neow (run start) | changed | The Hire: Hester's advance, one of three |
| Map | changed | Fell's survey sheet, one an act (section 9): the route is dug, marks are sounds, the boss's cross shows from the start, open from any screen |
| Top bar | ours | Health, pay, belt, keepsakes, depth, difficulty, daystones, the kit; hover any for its text |
| Combat | ours | Intents as glyphs with numbers; hover for text; statuses under each body; no timer. The turn itself is T3's |
| Card reward | ours | One of three or skip; inspect with the upgrade shown; rarity by a mark (T6); a boss offers only rares |
| Combat rewards | ours | Take each, leave any |
| Rest site | changed | The station: rest at the cot or use the forge, with the result shown before paying and a cancel |
| Merchant | changed | Pim's crate at the station: enter, look, leave; cards, keepsakes, belt things; removal once a visit |
| Event (? room) | ours | Lamps and drafts on the sheet: a short scene with two to four choices, each stating its cost and gain |
| Treasure | changed | A glint: an optional seam in a fight that always pays, take or leave |
| Boss relic choice | ours | One of three boss keepsakes, or skip |
| Deck view | ours | Every card, the upgrade toggle, sort |
| Death and victory | ours | The run summary; on death, Hester hangs your token back |
| Run history and compendium | ours | Past runs, and every card and keepsake seen |

### 11.2 The founder's seventeen (`docs/yard/delve/research/parity.json`)

| Screen | Mark | Delve |
|---|---|---|
| Starting a world | changed | Start a run: Regular or Hard, a seed shown and replayable. One life always; no modes or world types |
| First-time hints | changed | A short chain of hints in the first sheet and first fight, gone after Act 1's first day |
| The world, with its bar and meters | changed | The fight screen and the top bar. No clock: night is read from the lamps' glow and the knocking |
| Inventory and its small grid | changed | The pack view and the belt. No grid: a recipe of typed inputs is the first game's mechanic (finding 1, LN3) |
| Crafting table and recipe book | changed | The need (each find points to the next thing to make) is met at the forge, which shows what a raise makes and its price before paying, and by every card's upgraded face shown anywhere (L118) |
| Furnace | changed | The forge at the station. No fuel waiting: the founder's wait is a clock |
| A chest | absent | Nothing carried is ever dropped (L62), so a safe store answers no need |
| Sleeping and the night | changed | The cot heals. Night is not skipped: it comes as arrivals in a fight, with a tell |
| Death and respawn | changed | Death ends the run and says what did it; there is nothing to run back for |
| Goals screen | absent | A run has a written story and an end; "what now?" is answered by the sheet's cross and each act's call down the bell |
| The map | changed | Fell's survey: filled by digging, and it shows what is below ground, which the founder's map does not |
| Enchanting | absent | A gamble on a half-seen offer goes against looking before spending (L118, L119); the forge shows the whole result |
| The anvil | changed | The forge raises one tool and keeps its upgrades, showing the result and price first |
| Trading | changed | Pim's crate: one currency, no ranks |
| Smithing, the ladder's top step | changed | Sillstone raises a tool and keeps its upgrades; it is found only below the sill, and every cut is heard there |
| Winning: closing text and credits | ours | The ending cutscene, the credits, then the run summary |
| Pause and statistics | ours | Pause, options, and the run's counts |

**Consumables (K8).** Present, as the belt: one-use things that fit the world (a charge, a daystone chip, salt). Which
ones, and whether light is the risk resource, are T3's.

---

## 12. Every proper name, against "Belongs to one game"

Checked against every row of the list at the end of `research.md`, against Four Dollars' docs and content by grep
(`docs/yard/noir`, `content-noir/src`), and by web search for the title and "daystone".

| Name | Closest row on the list | Verdict |
|---|---|---|
| Holing Through | none | Ours; no existing work found |
| Saltcote, Callow Down, Weir Row, Mill Street, Cross Lane, the Wheatsheaf | none | Ours. Generic English place words |
| The town cuts, the White Halls, the Sill, Under the Sill | The Nether, Overworld, the Deep Dark, Deepslate, the Underdark | Ours. None uses those words; "the deep dark" is never written |
| The Shutting, the terms, the tenth, the stopping, the station, the cage, banksman, onsetter, the board, tokens | none | Mining words (`story-sources.md` section 3) and folklore (the tenth at Ransom Mine, research finding 14). Public |
| Daystone | Darkest Dungeon's light meter; the founder's numbered light levels | Ours. Light kept by stored sunlight, not a meter or a spawn level. No work found by that name |
| Sillstone, halite steel, flint, bronze | The founder's ladder and the cyan gem; Netherite | Ours. Order and colours differ; no tier is cyan |
| Merryn Tull, Hester Vosper, Dov Anning, Agnes Kitto, Caddock, Pim Sallow, Jago Treen, Verity Sayle, Thomas Sayle, Wynn, Nan Dyer, Mal Corey, Mrs. Bray | Four Dollars' cast | Ours. Grep found Quill (Rosa Quill), Lusk (Benny Lusk), Pell, Ruth and Vane in Four Dollars; all were changed |
| Orrin Fell | Four Dollars has "fell" only as a verb | Ours |
| The Folk Below, "them below" | Knockermen (Pratchett), the Tommyknockers (King), Core Keeper's Cavelings | Ours. "Knockers" is public but has a crude second meaning in English, so it is not used |
| Tapper, Snuffer, the Borer | Drill Core's Terrabors; Dig Dug | Ours. "Tapper" is also the title of a 1983 arcade game about a bar; no creature, kept |
| The Hushed | none | Ours |
| Barrow-hare, chalk-worm, salt-crab, lickers | Silverfish; spiders | Ours. Organic, each its own picture |
| The White Hare | none | Folk omen: a white hare seen near a mine foretells a disaster (general knowledge of Cornish lore, not read in T1's sources; the naming pass checks it). Public |
| The Second Saltcote | none | Ours. "Under-Town" was dropped as too near Undertale |
| The Forge, the cot, Pim's crate | Spire's Smith and campfire; the founder's anvil and furnace | Ours. "Smith" and "anvil" are not used |
| The Hire | Neow | Ours |
| The bell code (one stop, two lower, three raise) | none | Shaft signals by bell are real practice and vary by mine; this code is ours |
| Words avoided | Warden (the founder; Into the Restless Ruins), the Neighbours (Hello Neighbor), the Floor, cases, leads, Study (Four Dollars), the rain | In no player-facing line. "Case" is the harness's data word for an encounter and appears in this document only |

---

## 13. The defaults of method (DESIGN 6.2), and the gates

All ten defaults are taken. Taking them is what B 5.14 binds for one villain, a recurring cast, cutscenes and optional
steps that pay (`what-binds.md` section 5 item 1).

| # | Default | Taken | Where it shows |
|---|---|---|---|
| 2 | A genre turn on the spine | yes | The turn fact ("the Folk Below are a people; the knocking is them talking") is stated in Act 2's closing, which every run sees |
| 3 | Each boss's reason felt before the fight | yes | Treen took Caddock (Act 1 late, day 10); Verity's people sank the Lamp House with Agnes in it (Act 2 late, day 10); Fell sent Caddock down (Act 3 midpoint, day 6). All before the fight, all on the spine |
| 4 | One villain behind every act | yes | Treen answers to Fell (Act 1 late). Verity serves Fell (Act 2 midpoint). Fell is Act 3's boss |
| 5 | Recurring people with wants and placed lines | yes | Section 4: each recurring person has a want, a fear and a placed line. Caddock speaks last in Act 1's closing; Fell's last words are in Act 3's boss close |
| 6 | A collectible makes the path the right one | yes | Section 7: three or four pieces every run, kinds differ by route |
| 7 | The turn teased, never sprung | yes | Act 1: 11 hint lines over all its scenes; the 10 before the closing each have a cover said in the same scene, and the closing's "Three knocks come back." is the first with none. Act 2: 13, covered (mostly by the Hushed) until its closing. Act 3: at least 16, one in each of its scenes, overt. The count rises act by act |
| 8 | Cutscenes at the seams, a heal, no forced fight after a boss | yes | Section 8: closing, heal, act card, opening, station, every seam |
| 10 | An optional step that pays | yes | Every optional step in section 6 pays gold, a heal, a card, a tip or a piece |
| 11 | One object carries the hook | yes | **Fell's survey.** Merryn takes the first sheet at the Hire; holds it at the seam into Act 2 and the seam into Act 3 (with Treen's sheet and the last sheet added); at the end she leaves the last sheet with Hester, its bottom left blank. The hook's words ("holing through", "the cross under the square") appear only where the survey is in the scene |
| 12 | Refrains once a speaker | yes | Section 4's list |

**The gates for any story.** Rule 1 (pieces read as intended): every pool case names only spine people met before its
first day (Caddock and Verity, met on day 6, appear in no Act 1 pool case; Act 2's pool names Fell only by his token).
Rule 2 (the spine holds what must be seen): the hook, the terms, the Shutting, each boss's reason, the two ties and the
turn are all in spine lines. Rule 9 (a picture each): every kind in section 3.2 and every person in section 4 is its own
picture; the Hushed are a kind with members, not a person. Rule 10 (no text says a thing does nothing): no line does.
Rule 12 (dates agree): the Shutting is forty years ago everywhere; Fell 24 then and 64 now; Caddock 31 then and 71 now;
Verity 22 then and 62 now; the town three hundred years.

---

## 14. Against the research and the owner's rows

- **Not a colliery (finding 14, LN8, K3).** The mine is salt and hard rock. No coal, scrip, company, union, strike,
  special police, flood or divers. Research frame B's lost shift that "still works" below was dropped: it is a deep
  shift that comes up wrong, which is Four Dollars' Act 2. Here nobody comes up wrong; one man came up, and what changed
  in him is what he believes.
- **The noun count against Four Dollars' Act 2.** Section 16 gives it.
- **One villain, met early (finding 15, B 5.14).** Fell is met on the first day, on screen in every act, and fought last.
- **No ghost-double of the player** (the founder's fan lore). The Folk Below copy the town's work, not Merryn; the Second
  Saltcote copies houses, not people.
- **No core at the start (D10).** The home is a station a depth, left behind each act.
- **A creature that bursts** is not needed by this story; if A4 adds one it shows its tell (D11).
- **Hook first (LN12).** Section 1 opens with the hook, the title and the villain, for the theme stop's page.
- **No clock (L75).** Arrivals come as the stones thin and the knocking starts, around a turn, never on an announced one.
  Act 3's road climbing on the sheet is shown as marks that move around nights, not a count.
- **LN10's bench sketch.** This story gives it what it needs without choosing it: a wall that takes blows (sillstone), a
  light that shows hidden intents at night (daystone), a forge between fights, and an optional seam whose noise brings
  arrivals (the glint; "every cut, they hear"). It equally fits any T3 draft with digging, building and night arrivals.

---

## 15. For the synthesis: this draft as `story.ts`

- **Slots.** The station is the `office` slot (day 0.75, takes no day). Cold opens are `cold-open` with `group` set
  (Act 1 three, Act 2 two). Follow-ups use `follows`. Hard-only elites set `hard: true`.
- **Facts and ties.** `hook`, `terms`, `shutting`, `treen-cuts-stopping`, `treen-took-caddock` (harm: treen to
  caddock), `treen-answers-fell` (tie: treen answers to fell), `verity-serves-fell` (tie: verity serves fell),
  `verity-sank-agnes` (harm: verity to agnes), `last-pillar`, `fell-sent-caddock` (harm: fell to caddock), `holing`,
  `turn`. `spine.must` holds `hook`, `terms`, `shutting` and `turn`; the bosses' `why` add the rest.
- **The turn.** `{ fact: "turn", scene: "act1-closing" }`. Hint lines carry `hint: { cover }`; the closing's "Three
  knocks come back." carries `hint: { cover: null }`.
- **Seams.** `boss-close`, `rewards`, `closing`, `heal` (regular 1, hard 0.8), `act-card`, `opening`, `safe` (the
  station), `case` (the cold open).
- **Objects.** `survey` (the hook object, held by Merryn at 1-2 and 2-3, by Hester at the end); `slate` (Caddock's).
- **Collectible.** `act: 3`, `kinds: [terms, sillstone, daystone, salt, token]`, `fixed: { kind: terms, scene:
  act3-midpoint }`, `cap: 3`, `floor: 2`, `promised: [3, 4]`, `carried` from the Lamp House Yard (daystone), the Salt
  Cellar (salt), the Hushed Kitchen (salt) and the Halls Board (token); `finds`: the Tenth (salt), and the elites the
  Quiet Hall (daystone), the Borer's Wake (sillstone) and the Second Saltcote (token). This is the shape section 7
  measured.
- **Meetings.** The Hire meets Hester (narrator), Fell and Treen (Hester). The Station meets Dov (Hester), Agnes and
  Pim (Dov). The Old Hewer meets Caddock (Agnes) and Verity (Caddock). The Night Crew meets Mal Corey (Treen); his Hard
  elite meets him itself. Every minor person is met in the one case they are in.
- **Gone.** Caddock at Act 2's opening; Fell at the ending.
- **Limits.** `panelWords: 12`, `cutsceneWords: 48`. Chronology: `now` is year 0; the Shutting is −40.
- **Ids.** Role ids, never the title or the hook (LN12).

---

## 16. The overlap count with Four Dollars' Act 2

Measured on 2026-12-08: `grep -oiw` over `docs/yard/noir/story-v2/STORY.md` sections 5.2, 6.2 and 9 (Act 2's outline,
cases and water; 2,949 words) and over sections 1 to 10 of this draft (8,273 words).

| Noun | Four Dollars' Act 2 | This draft | Reading |
|---|---|---|---|
| scrip, colliery, flood, union, coal, company, police, divers, diving, lake | 65 in all | 0 | The spent material is absent |
| shift | 12 | 0 | Frame B's "lost shift" dropped; the late case is the Night Crew |
| glass | 8 | 0 | No black glass; the lamp case is the Old Lamp |
| water | 30 | 3 | Two folk covers ("water in loose stones") and one well |
| deep | 11 | 3 | Adjective use; "the deep" names no place here |
| black | 11 | 2 | Both say "never black" |
| miner, miners | 14 | 4 | Folklore attributions ("miners say") |
| strike | 3 | 1 | The verb: striking a flint edge |
| shaft, cage, bell, captain, mine, pit | 23 | 52 | Any mine's words, used much more here |
| lamp, lamps, hall, salt, night | 22 | 138 | This story's own centre: light, the halls, salt and the night |

So Act 2's colliery is not retold. What the two share is the vocabulary of any shaft mine, which this draft leans on far
more, and its own nouns (sill, stopping, terms, tenth, token, board, station, daystone, sheet) do not appear in Four
Dollars' Act 2 at all.

---

## 17. What is open

- The mechanic is T3's. This story fixes the night's shape (stones thin, knocking, arrivals around a turn) and the
  finale's blocks, not their numbers.
- The run layer is L. If T3 or the build plan cannot afford it, the fallback is the same sheets with fixed routes
  between pockets, which keeps the story and loses the dark-road trade.
- The look of the Folk Below, the Borer and the Hushed is T6's and G1's: silhouettes, not boxes.
- The parity marks are by hand until a check reads a game's own table (ask `T1-parity`), and the story gates cannot read
  delve's telling until the harness lists delve (ask `T1-story-table`).
