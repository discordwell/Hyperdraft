# The King Below

Story, cast and world for the second YARD game (working id `delve`). Stage T2, round 3, the synthesis, written
2026-12-10. It replaces *The Buried Sun* whole: the owner played the slice, said the mechanic stands, and said he
expected more of the block-world game he named and less of "you're underground and chasing down the sun" (LN48).

The base is draft-3 of this round. The shape of the data and the foes kept kind for kind are draft-2's. Section 13
says what came from each draft, what was dropped, and where the judges disagreed. The story as data is
`yard/games/delve/bible/story.ts`; the title and the hook are in `yard/games/delve/game.json`.

## On one page

- **The hook.** Every night the king under the ground sends his things up to pull your house down, so you dig down
  to him.
- **As a player would say it.** "Build a house, last the nights, dig down to the king."
- **The title.** *The King Below*.
- **The villain.** The King. He is huge and very old, with a crown of rough ore and roots grown into his beard. Under
  the valley lies an older country that was roofed over long ago, and the valley's grass is that roof. He wants his sky
  back with nothing built on it. He climbs out of the ground on the first night of every run, looks at your new house
  and says one thing: "You're building on my roof."
- **The premise in three sentences.** Under a green valley in a world of blocks lies an older country, roofed over
  long ago, and its king still lives down there. Every night his things climb out of the ground to pull down whatever
  has been built on his roof. You come into the valley with nothing, build a house in a hill, hold the first night, and
  dig down through his caves to his door.
- **The run, act by act.**
  - Act 1, *The Long Meadow*. Build the house, hold the nights, dig into the hill, and break the Great Tor, the rock
    that walks.
  - Act 2, *The King's Stair*. Go down the stair his Mason is building up toward your house, and take the door at its
    foot.
  - Act 3, *The Old Country*. Walk under a sky of stone, beat what keepers of his you can, beat the King, and shut his
    door with the keystone.
- **What it costs.** Every block you dig, he hears, and more of his things come to the fights after. The night you
  open his door, his things come up through it and take your roof. Every keeper of his you leave standing is at his
  side in the last fight.

## 1. The hook

**One sentence.** Every night the king under the ground sends his things up to pull your house down, so you dig down
to him.

**As a player would say it.** "Build a house, last the nights, dig down to the king."

**The owner's verbs, and where each is** (LN48: gather, mine, craft, build, last the night, go deeper for better ore).

| Verb | In the story | In the mechanic, which stands | On the screen |
|---|---|---|---|
| Gather and dig | The first picture ends with a pick and a door. Every outing is your own tunnel, one cell further; every block cut is heard below | The seam's face, ore to the forge, the noise | A block taken out of the cross-section; a vein's glint behind the next face |
| Craft | Keld makes edges, lights and walls from what you dig, and raises a card a metal at a time | The ladder's tiers, the hone | A card's face shows its metal |
| Build | The house, one thing built on it an act, its roof taken and put back; walls and props in every fight | Built things keep their block | Stacked blocks on the course; the house at the top of the cross-section |
| Last the night | The first fight is the first night, at your own door. On the meadow every fight is a night. Underground it is always night | Each place's dark, and the light that answers it | Blue night and lampstone; home shown by day |
| Go deeper for better ore | Bluesilver in the hill, lake-iron in the caves, roots-metal only in the Old Country's sky | The ladder's last step is a jump | Each act's ore has its own colour |

The story adds one thing to the sandbox: a reason the nights come, and someone at the bottom to beat.

**Its stakes fit the tone.** The tone is a block-world adventure played straight: a lone builder, a wild valley,
something under it. The stakes start as small as a sandbox's (your house, tonight) and grow to the size of the frame
(the whole top of the world is his roof). Nobody explains them. On the first night the player sees a king climb out of
the ground and hears why he came.

**It carries the whole run.** Act 1's first fight is at your own door. In Act 2 a stair is coming up under the house,
and you go down it. At Act 3's opening his things take the roof. The last panel puts the last block back on it. The
house, the hook's object, is in the second picture and the last.

**How a grand frame is played small.** The size is in the pictures: a crown of ore, a stair whose top is out of
sight, a stone sky with ore in it like stars. The King says one line a scene. Nobody tells the world's history: the
King says it is his roof, Marl says what is under the caves, and that is all the lore there is. Nothing is a joke.

## 2. The title

| Title | What a search found (2026-12-10) | Verdict |
|---|---|---|
| ***The King Below*** | No game, film or book of that title, in draft-3's search and in the synthesis's own. Near it: *The King Under The Mountain* (a small folklore game), *King under the Mountain* (a 2021 settlement game), *The World Below* (a tabletop game), *For the King* (a roguelike). | **The pick.** It names the villain and the direction of the run in three plain words. It is not "under the mountain", the phrase one well-known book made its own. |
| *Walls Before Dark* | No work of that title (draft-2's search). | Second, and the stop page's alternative. It is the genre's first lesson. It goes with draft-2's story, section 13. |
| *Roofbreaker* | No work of that title; an iOS runner is called *Roof Breaker Game*. | Third. It says both sides of the run, and a search would confuse it. |

**Neither the title nor the hook is in any identifier (LN12).** The title is one string, `title` in the manifest, and
the hook sentence is `hook` beside it. Every key in the story's data names a role: `player`, `villain`, `smith`,
`boss-1`; facts are `hook.night`, `villain.wants`, `boss-1.harm`; scenes are act and slot; the kit's kinds are what
each takes off the last boss (`mend`, `call`, `dark`, `blow`). `yard/games/delve/test/story.test.ts` reads the title
from the manifest and fails on any key of the bible or the pack that carries one of its words. The King's display name
shares a word with the title; that is text, and a new title changes no key.

## 3. The villain, and why each boss must fall

### The King

- **Who.** The last king of the Old Country. The valley's grass, its hill and its river lie on his roof.
- **What he wants.** His sky back, with nothing built on it.
- **What he fears.** Being shut under for good.
- **When he is met.** On the first night of every run, in its third picture: the Great Tor gets up out of the hole in
  the hill, he climbs out after it, looks at the house and says his line. His things come down the hill, and the run's
  first fight is at your door.
- **How he is in every act.** Act 1: his things come up each night, and the Great Tor is his. Act 2: his Mason builds
  his stair up toward the valley, and something knocks under the door at its foot. Act 3: his country, his keepers,
  his hall, and him.
- **How he fights (LN45, LN54).** He does not sit still. Every turn he calls his folk up in rows in front of him, and
  the row has to cut through them to reach him. His four keepers help: his menders patch him, his horn-blowers bring
  more folk, his lamp-thief keeps the hall dark, his shield-bearer takes the first great blow meant for him. A keeper
  beaten on the way is not there (7.4). His own call and his own blows stay live whatever the kit holds.
- **How he ends.** He goes down on one knee. You climb back to his door and set the keystone in it. He is shut under
  for good, which is the thing he feared. That night nothing comes up out of the ground. There are no terms.

### The chain from each boss to the King

| Boss | Tie | The line every run hears |
|---|---|---|
| The Great Tor (Act 1) | serves | Keld, the first morning: "That's the Great Tor. It's the King's." |
| The Mason (Act 2) | serves | Marl, Act 2's call: "That's the King's mason. He's building it up to us." |
| The King (Act 3) | the villain | |

### Why each boss must fall, in the words read before the fight

- **The Great Tor.** By day it stands in the hole in the hill like a crag. At night it walks.
  - The first morning, Keld: "That rock up there got up last night and walked over my cottage."
  - Act 1's midpoint, Marl: "The only way down is the hole in the hill, and that rock stands in it all day like a
    plug."
  - At the fight: "The Great Tor fills the hole." Wren: "You're not walking over my house."
- **The Mason.** He builds the King's stair up through the caves, toward the house. He took Marl.
  - Act 2's opening, Marl: "That's coming up under the meadow. Under your house."
  - Act 2's midpoint, chalked on a step by Marl: "The Mason's got me. Gone down."
  - At the fight: "The Mason stands on the door, and Marl is tied up on the stair behind him." The Mason: "This stair
    comes up under your house. I'm nearly done."
- **The King.**
  - Act 3's opening: "That night his things came up through the open door. By morning your house had no roof."
  - At the fight, the King: "Every night I'll come up, until there's nothing left on my roof." Wren: "You took my
    roof. I'm shutting your door."

## 4. The cast

Seven people. LN13 asked round 1 for about eight; LN48 asks for little story, so the cast is the fewest that carries a
villain, two bosses, a home and a guide down.

| Person | Key | Who | Wants | Fears | A line of theirs | Introduced by, where |
|---|---|---|---|---|---|---|
| **Wren** | `player` | the player; came into the valley with nothing | a house of her own that stands | having no roof again | "You're not walking over my house." | the narrator, the first picture |
| **The King** | `villain` | the villain | his sky back, with nothing built on it | being shut under for good | "You're building on my roof." | the narrator, the first night |
| **Keld** | `smith` | an old smith; the Great Tor walked over her cottage, so she sets up her forge at your door | to make one edge from the deepest metal there is | her hands going cold for good | "Bring me what you dig, and I'll make you better than that pick." | the narrator, the first morning |
| **Tansy** | `trader` | a trader who walks the valley road with a mule and sells from your door | a road that is safe after dark | being caught out at night | "Never build next to a rock you don't remember." | Keld, the first morning |
| **Marl** | `surveyor` | an old digger who has lived in his own tunnels for fifty years | to see the King's country before he dies | dying in the dark where nobody finds him | "Fifty years I've dug under this meadow, and you're the first company I've had." | the narrator, Act 1's midpoint |
| **The Great Tor** | `boss-1` | Act 1's boss; a rock by day, a walker by night. It does not speak | to flatten everything on the King's roof | daylight, which stops it where it stands | | the narrator, the first night; Keld names it |
| **The Mason** | `boss-2` | Act 2's boss; the King's builder | to finish the King's stair to the top | a stair that falls | "This stair comes up under your house." | Marl, Act 2's call |

**Named, not cast.** The King's folk and his keepers (the menders, the horn-blowers, the lamp-thief, the
shield-bearer), the Mason's watch and his foreman, and a tinker caught up a tree. Each is a kind of fighter or a
one-scene voice with a picture of its own (rule 9).

**Who leaves, and what happens to each want.** The Great Tor falls into blocks at Act 1's close. The Mason falls down
his own stair. The King is shut under. Nobody the player knows dies: Keld's cottage goes, Marl is taken and cut loose,
the roof is taken and put back. Wren's house stands with its roof on. Keld gets roots-metal to work. Tansy's road is
safe: nothing comes up at night. Marl sees the Old Country at Act 2's close. Everyone a boss harmed is in a panel of
the ending that every run sees (`test/threads.test.ts`).

## 5. The world

### 5.1 How it works

- **It is a world of blocks.** Grass, stone, ore, water and trees are blocks. A dug cell is a block taken out. A
  house is blocks stacked. The figures are built of blocks too (LN48 withdraws the rule against it). When the Great
  Tor falls, it falls apart into blocks.
- **Under the valley is the Old Country.** Long ago a roof of stone was laid over it, and the valley grew on top. Its
  king is still down there.
- **Every night his things come up.** They climb out of the hole in the hill and out of cracks in the ground. One
  caught above ground at dawn stands still as a rock until dark, which is why the meadow has rocks in it that were not
  there yesterday.
- **On the meadow, every fight is a night.** In Act 1 an outing is a day's digging, and the fight it finds is that
  night's. Nothing counts the days and no clock is shown (L75). Home is always shown by day.
- **Underground, it is always night.** So every fight of Acts 2 and 3 is a night fight with no telling needed.
- **He hears you dig.** Every block you take out is a knock on his roof, and the more you dig, the more come. This
  is the noise the mechanic already bills (6.1). The story gives it an owner and never states it as a rule. A tinker
  in the pool says it the way people say such things: "Light a lamp before you dig. They come to the sound."
- **Lampstone.** A pale stone that soaks up daylight and gives it back in the dark. The King's things flinch from it
  as they do from a dawn. Broken open, it lets out all its light at once, and night things near it freeze as if morning
  had come.

### 5.2 Three places, three depths

The ground colours go round the wheel: green, teal, violet. Each act has more than one hue on screen (LN16): the cast
takes colours its ground does not. No place is led by red, orange or near-black (LN9's colour rule stands).

| Act | Place | Ground | Light | What lives there | Why it fights |
|---|---|---|---|---|---|
| 1, *The Long Meadow* | A green valley: meadow, a wild orchard, woods, a river, and a hill with a hole in its top. The house is dug into the hill's foot, and your shaft goes down from its floor | Green grass on brown-grey soil; grey-blue stone in the hill. At night the green goes blue | By day, the sky, at home. At night, moonlight, blue-white, and lampstone, pale green-white | Risen stones, starving wolves that come up the hole, blind diggers that tunnel under houses, a bear the digging woke, something frozen in an ice cave. The Great Tor | The King sends his things to pull down what is built on his roof. The wolves and the bear are hungry |
| 2, *The King's Stair* | The caves under the meadow: a cave too big for a lamp to cross, an underground lake, a ravine, an old camp. The King's Stair winds up through them, half built | Teal and grey-green stone; still water | Glow moss, blue-green, on the walls and roof, and the lake gives it back. Lampstone. The watch's own lamps | Pale crawlers that graze the moss. Eels and a coiled shell-beast in the lake, and something bigger under it. The Mason's watch, hauling stone | The watch is building the stair for the King. The cave's own things are half starved in the dark |
| 3, *The Old Country* | The King's country under the roof: stone fields, old squares and doors, his hall. Overhead, a sky of stone, with the valley's roots hanging through it | Violet and indigo stone | The ore in the stone sky glints like stars: white, gold, a little rose. It is too faint to read a move by. Lampstone. The lamp-thief's sack, every colour it stole | The King's folk, his menders, his horn-blowers, his lamp-thief and his shield-bearer. Lamp-eaters. Stone hounds | They defend their king and his hall, and they want the top back too |

### 5.3 The dark and the light of each place

Each place's dark does one thing, and a light set down answers it. The rules are the mechanic's as they stand; the
story gives each its reason and one line that every run hears at the house.

| Act | The dark here | What it does in a fight (the rule as built) | What a light set down does | The line |
|---|---|---|---|---|
| 1 | Night on the meadow and in the hill | What stands behind the front cannot be read, and it strikes past Guard | Shows it; a night thing flinches from it and loses a move | Keld: "They'll be back tonight. Keep a light by you, or you won't see them coming." |
| 2 | The caves' dark | The cave's things are ravenous in it and hit harder | Settles them: they stop hitting harder | Marl: "They're half starved down there, and mean with it. Show them a light and they settle." |
| 3 | Starlight, under the stone sky | Nothing shows what it will do until it is lit | Shows it | Marl: "It's too dim down there to tell what anything's about to do." |

**An answer a player can see (LN53).** The balance read found the dark's answer was hardly ever laid. The story puts
lampstone where a player looks before he needs it: by the door in the second picture; in *A Lampstone Seam*, where
two rocks stand frozen half out of the wall beside it; on Tansy's counter in Act 3 ("I've never sold so much lampstone
in my life"); and spilling out of the lamp-thief's sack. For the stages that own the rule, draft-codex's direction is
handed on: a foe looked at in a dark fight shows the order of the moves it repeats.

**Lights.** Moonlight (blue-white), lampstone (pale green-white), glow moss (blue-green), the ore-stars (white and
gold), the thief's sack (every colour). There is no torch or candle. Keld's forge is the one warm light, small and at
home.

**Which things are night things.** A night thing is one of the King's stone things, or a beast of the dark. It
flinches from a light on the meadow, and a False Dawn stops it. The others, and why:

| Not a night thing | Why |
|---|---|
| Diggers (Act 1) | They are blind. A light means nothing to them |
| The Mason's watch, and the Mason (Act 2) | They work by their own lamps |
| The King's folk, his menders, his lamp-eaters, and the King (Act 3) | They are the Old Country's people, not his stone things. A lamp is only a lamp to them, and a lamp-eater comes to it |

### 5.4 The genre the owner named, and how each piece is this game's own

He expected "more Minecraft reference" (LN48). LN7 still holds: nothing that is that game's own. So the story takes
the genre's moments, which are every block game's (research finding 15), and names and draws each its own way.

| The genre's moment | Here | Not the founder's |
|---|---|---|
| Arrive with nothing; a first tool and a shelter by dark | The first two pictures: nothing in the morning; by dark a pick, a door and a house in the hill | No "punch a tree", no crafting grid |
| The first night in a hole you dug, things coming in the dark | The run's first fight is the first night, at your own door | Risen stones, wolves and diggers; none of its night creatures |
| Light keeps them off | Lampstone; night things flinch from it | No torch, no light levels as numbers |
| The first ore, and what the noise brings | *Bluesilver*: "Your pick rings on bluesilver, loud enough for the whole hill to hear." | Our metal, our colour |
| Never dig straight down | *Straight Down*: the floor drops you into a den of wolves. "Next time, you'll dig down in steps." | Played as a plain lesson, no wink |
| A cave too big to see across; an underground lake; a ravine; an old abandoned camp | Act 2's opening and its pool | None of its structures |
| Better tools from better ore, rarer the deeper you go | Wood, stone, bluesilver, lake-iron, roots-metal; the last a jump | Our names and colours past the first two; no cyan gem |
| The base that grew | The house: a hole in a hill, one thing built on it an act, Keld's forge and Tansy's mule at its door | |
| A gate to a worse place | The door at the foot of the King's Stair | No dark-stone frame lit by fire |
| A last boss whose helpers you break first | The King and his four keepers | No dragon, pillars or crystals |
| The credits, and the world goes on | Marl, at the end: "Plenty of country left down there." | No end poem |

### 5.5 What is left out, and why

- **The buried sun and everything that served it** (LN48): the splinter, the well, the night that never ends, the
  pieces of the morning, the Hanging House on its chain, the Salt, the Noon Hall, Stowe, Hester, Amos, Pip, Maren.
- **No colliery** (LN8). No coal, company, scrip, union, strike, flood or shift. The mine is one digger's.
- **Not "dug too deep and woke something."** The King was always there. He comes up because of what was built on his
  roof.
- **Not a villain who hates building.** He has nothing against building. He wants his sky back.
- **Not the book the pieces sit near.** A king under the ground, stone things the dawn stops and a door with a
  keystone are each folk stock; together they sit near one well-known book. So the title is not "under the mountain",
  the Great Tor is a crag and not a troll, the King is no dwarf or goblin, and nothing here is a hoard.
- **No name from any myth, and nothing on the list** (section 10).

## 6. The run between fights

This is the run layer the last round decided and the owner's words do not fault (LN28, LN46). A1 is to build it; it is
not built yet.

### 6.1 Moving through this world: down, by your own shaft and tunnels

- **The layer.** Each act is one layer of ground, shown as a cross-section of blocks. In Act 1 the house sits on the
  meadow at the top, and your shaft goes down from its floor. In Acts 2 and 3 the cross-section shows the shaft running
  up to the house, so the way home is always on screen.
- **A dig.** Each outing you dig one cell next to a tunnel you have already dug: left, right or down. Those are your
  three ways on, and the rock everywhere else stays shut (LN46). Going back up your own tunnels costs nothing.
- **What the light shows.** Your lamp lights the cells next to your tunnels and shows what is behind each face: eyes
  in a hollow for a fight, a glint of ore for a vein, the corner of a chest for a find, a lamp for a person. Every
  other cell shows only its block.
- **The harder way, and what it pays** (LN45, LN46). A cell beside a vein is louder and richer: more eyes show in
  the dark around it. Its face is marked as harder, and it shows what it pays, by name, before it is chosen. The rule
  and the amounts are A1's and A4's. The story asks only that the richer way reads as the louder one.
- **The spine is set by depth.** The top of the layer is day 0. The first time you reach the middle band, its
  midpoint plays; the late band plays the late scene; the boss waits in the bottom row's middle cell: the bottom of the
  hole, the foot of the stair, the King's hall. A boss's cell goes straight to its fight, with the fight's own opening
  (WORDS.md rule 8). The days in section 7 order depth bands, not a count of digs.
- **The pool is set by place.** Pool pieces sit in cells, at or below the depth section 7 gives them. A follow-up
  appears only next to the cell of the piece it follows.
- **What digging costs: he hears it.** Every cell opened and every block of ore dug is heard below. The more you have
  dug in an act, the more come out of the dark in each fight after. It is one count an act, it starts again at each
  seam, it shows no number, and it never takes back what was dug. One who dives reaches the boss light and quiet. One
  who sweeps finds more and fights heavier.

### 6.2 The home: the house

A hole dug into the foot of the hill, with a door and a lampstone by it. It is the hook's object, and nothing else in
the game is called a house: Keld's is a cottage and the King's is a hall.

| Service | Who | What it costs | Every act |
|---|---|---|---|
| Rest | the bunk | bread from the pack | yes |
| Forge: make, and raise a card | Keld | what was dug; the result is shown before it is taken | yes |
| Build one thing on the house | Keld and you, from what was dug | stone, lampstone or ore from the pack | once an act |
| Trade, and card removal | Tansy, at the door | coin; looking and leaving are free | yes |
| The deck and the pack | the bunk | | yes |

**The house is built up over the run.** Once an act, at the house, the player picks one thing to build on it. What is
built stands from then on and is seen on the house in every later picture. Four things for three acts, so one is never
built. What each does is the mechanic's, as before.

| Built thing | What it is | What it serves |
|---|---|---|
| The lampstone lantern | a lantern of lampstone on a post by the door | light: the lamp shows more of the layer below |
| The larder | a stone-lined cold store dug into the hill | rest: food keeps, and a rest restores more |
| The workbench | a long bench beside Keld's forge | the forge: Keld makes more at a visit |
| Tansy's shelves | a wall of shelves by the door | trade: a wider stock |

**The roof.** Act 3's opening takes the roof. All of Act 3 the house is drawn open to the sky, with everything built
on it still standing. The ending puts the last block back. It is story and a picture, not a rule.

**The run's opening choice.** On the first morning Keld has pulled three things out from under her cottage: "I got
these out from under it. Take one." It comes after the first night's fight. What the three are is the mechanic's.

**What Keld makes from what was dug.** There is one forge and one maker. No recipe grid and no typed list of parts
(LN3).

| What was dug | What Keld makes |
|---|---|
| Ore: bluesilver, lake-iron, roots-metal | edges (picks, mattocks, chisels, sledges); a tier on a card, up to that ore's metal |
| Lampstone | lights (a Lampstone set down in a fight); a False Dawn, a lampstone made to break |
| Stone | walls, props, hones and cairns, the things that stand in a fight; stock toward what is built on the house |

### 6.3 What the player carries, and what can be lost

- **Carried between fights.** Health; the deck; the pack (ore, stone, lampstone, bread); coin; keepsakes; what is built
  on the house; the act's tunnels, which are the player's own map; in Act 3, the keystone and the keepers' things.
- **What can be lost.** Health, and the run when health reaches nothing. The pack is never taken.

### 6.4 How this differs from the first game's lead board and from Spire's map

| | Four Dollars' lead board | Spire's map | This run layer |
|---|---|---|---|
| What appears | One new lead a day, at random | The whole act's graph at once | Nothing appears: the ground is fixed for the act, and the lamp shows the cells beside your tunnels |
| What decays | Leads go cold | Nothing | Nothing |
| What a choice costs | Days | Nothing beyond the room | What you dig is heard, and later fights are heavier |
| How you move | Pick a lead | Up one node a floor; never back | Dig left, right or down from your tunnels; climb back up for nothing |
| Rest, upgrade, shop | The office and the city | Nodes on the map | Always at the house, up the shaft |
| What you build | Nothing | Nothing | The house, one thing an act |
| Who draws the map | The game | The game | You do. Its shape is the record of your run |

## 7. The spine, the pool, and three runs

The spine is what every run sees, act by act (L15). The pool sits around it; Act 1's is the largest (16, 11, 8). Each
piece opens with a line that says what you find and closes with a line that leads out (L111). A pool piece names only
people and things the spine has shown by its depth, or that it shows itself. The narration says "you" throughout.

The words are in `bible/story.ts`, which is their one home. The tables below give each scene and what it is for.

### 7.1 Act 1, *The Long Meadow*

| Slot | Day | Scene | What it shows or says |
|---|---|---|---|
| intro | 0 | *Nothing but a Pick* | Pictures 1 and 2 of the intro (section 8) |
| call | 0.5 | *The First Night* | Picture 3. The King: "You're building on my roof." His things start down the hill toward your door |
| cold open, one of three | 1 | *Wolves at the Door* / *Walking Rocks* / *Under the Floor* | The first night's fight, at the house: wolves off the hill; the rocks in the meadow get up; something digs up through the floor |
| house | 1.5 | *The First Morning* | Keld comes down the hill. The Great Tor walked over her cottage, and it is the King's. They will be back tonight; keep a light by you. "Bring me what you dig." The opening choice |
| house | 1.8 | *A Mule at the Door* | Keld: "That's Tansy. She'll sell to anyone still standing." Tansy: "Never build next to a rock you don't remember." |
| midpoint | 6 | *An Old Tunnel* | You break into an old tunnel where rocks have an old man cornered. After the fight, Marl: caves under the meadow, the King's country under the caves, and the only way down is the hole the rock plugs |
| late | 10 | *The Bottom of the Hole* | Rocks stand in a ring round something much bigger. Wren: "I can hear it breathing." |
| boss | 12 | *The Great Tor* | "The Great Tor fills the hole." Wren: "You're not walking over my house." It cracks down the middle |
| cutscene | 13 | *Rubble* | Section 8 |

**Pool** (16). Every optional step pays at once. Two pairs are linked (L14).

| Piece | Day | Kind | What it is | Optional step, and its pay |
|---|---|---|---|---|
| *The Lone Rock* | 2 | fight | "There's a rock in the field that wasn't there yesterday." | Haul the stone home: a card |
| *More Rocks* | 3 | fight, follows *The Lone Rock* | Three more rocks in the field, all facing your house | Sell Tansy the stone: coin |
| *The Wild Flock* | 2 | fight | Wild sheep, and wolves up out of the hole after them | Pen them by your door: healing |
| *The Orchard* | 2 | fight | Something digs under the trees of an old orchard | Fill your pack: healing |
| *Bear in the Hill* | 3 | fight | Your pick breaks into a cave, and a bear wakes up | Light the back of the cave: a card |
| *Bluesilver* | 3 | fight | Your pick rings on bluesilver, and the hill hears it | Dig out the whole vein: coin |
| *Keld's Cottage* | 4 | no fight | Flat to the ground, with one footprint across it as long as a cart | Carry her anvil home: a card |
| *Caught Out* | 4 | fight | A tinker up a tree, the night's things underneath. "Light a lamp before you dig. They come to the sound." | Walk him to your door: coin |
| *The Ice Cave* | 4 | elite | A cave of blue ice, and something in it thawing | |
| *Straight Down* | 5 | fight | You dig straight down into a den of wolves. "Next time, you'll dig down in steps." | |
| *The Burrow* | 5 | fight | Something has been digging toward your house | Follow its tunnel a way: a tip |
| *The Burrow's End* | 7 | fight, follows *The Burrow* | Diggers as big as a cart, coming up in a line | |
| *The Stone Ring* | 6 | elite | Seven rocks in a ring on the hill, all facing in tonight | |
| *Marl's Old Diggings* | 7 | fight | His old tunnels, and something chewing the props | Read his marks: a tip |
| *A Lampstone Seam* | 8 | no fight | A seam of lampstone, and two rocks frozen half out of the wall beside it | Take the whole seam: a card |
| *Tansy's Mule* | 9 | fight | Her mule has run off down your tunnel. Tansy: "That mule owes you. So do I." | Lead it home: coin |

### 7.2 Act 2, *The King's Stair*

| Slot | Day | Scene | What it shows or says |
|---|---|---|---|
| cutscene | 0 | *The Caves* | Section 8 |
| call | 0.5 | *The Mason* | Far down the stair, something huge sets one stone on another. Marl: "That's the King's mason." The door at the bottom is the only way into his country. Wren: "Then I'm going down his stair." |
| cold open, one of three | 1 | *Crawlers* / *Watch on the Shelf* / *Out of the Lake* | Pale crawlers down the cave wall; the Mason's watch on a shelf above the stair; eels out of the lake |
| house | 1.5 | *Home, Built Up* | Keld on lake-iron. Marl, up for bread, on the starving dark. Keld: "There's room for one more thing on the house. What'll it be?" |
| midpoint | 6 | *Marl's Lamp* | His lamp on the stair, still lit, and Marl gone. After the fight, chalked on a step: "The Mason's got me. Gone down." |
| late | 10 | *The Foot of the Stair* | The stair ends at a door set flat in the floor. Under it, something knocks, slow and patient |
| boss | 12 | *The Mason* | He stands on the door, Marl tied up behind him. "This stair comes up under your house. I'm nearly done." Wren: "Let Marl go." He falls down his own stair |
| cutscene | 13 | *The Door* | Section 8 |

**Pool** (11).

| Piece | Day | Kind | What it is | Optional step, and its pay |
|---|---|---|---|---|
| *The Still Lake* | 2 | fight | A lake as flat as glass, and something big under it | Fill your flasks: healing |
| *Glow Moss* | 2 | fight | Pale crawlers grazing a wall of glowing moss | Scrape some off for the house: a card |
| *The Horn-blower* | 3 | fight | One of the King's horn-blowers, come up the stair to call more of his folk | Take his horn: a piece of the kit, carried into Act 3 |
| *The Ravine* | 3 | fight | Things climbing out of a crack deeper than your light | Prop a bridge across: a card |
| *Lake-iron* | 4 | fight | Lake-iron along the shore, and your pick rings on it | Dig the whole bed: coin |
| *The Scaffold* | 4 | fight | The Mason's crew hauling stone up a scaffold. "The stair won't grow tonight." | Take their good tools: a card |
| *The Mason's Foreman* | 6 | fight, follows *The Scaffold* | He comes looking for his scaffold, with a hammer as big as you are | |
| *Marl's Chalk* | 5 | no fight | An arrow chalked on the wall, and under it, "Older than anything up top." | Read the rest of his marks: a tip |
| *Shell and Eel* | 5 | fight | A shell as big as a cart, coiled on the shore, and something living in it | Take its pearl: coin |
| *The Thing in the Lake* | 6 | elite | It comes up onto the shore | |
| *An Old Camp* | 7 | no fight | A bedroll, a cold pan, a lamp gone out, and a loaf in a tin | Eat it: healing |

*Marl's Chalk* is what he wrote on an earlier trip, so it reads the same before or after the Mason takes him. No other
pool piece of Act 2 has Marl in it.

### 7.3 Act 3, *The Old Country*

| Slot | Day | Scene | What it shows or says |
|---|---|---|---|
| cutscene | 0 | *No Roof* | Section 8 |
| call | 0.5 | *The King's Hall* | Far off under the stone sky, the King sits in his hall with his keepers round him. "That up there was my sky, and you've built all over it." Marl: "He won't fight you on his own." |
| cold open, one of three | 1 | *His Folk* / *Lamp-eaters* / *A Mender at the Wall* | His folk come out of their doors; things that eat light come for your lamp; a mender is building a wall across your road |
| house | 1.5 | *No Roof Yet* | Keld: "No roof till he's dealt with. We can still build one more thing." Tansy on lampstone. Marl on the dim |
| midpoint | 6 | *The Keystone* | Marl finds a stone in the road, cut to fit a door, and the King's folk are coming for it. "That's the stone for his door. It'll shut it." You carry it on |
| late | 10 | *The King's Gate* | His folk stand in rows in front of his hall. Behind the rows, the King gets up |
| boss | 12 | *The King* | He calls his folk up in rows. "Every night I'll come up, until there's nothing left on my roof." Wren: "You took my roof. I'm shutting your door." One line for each keeper's thing the kit holds (7.4). He goes down on one knee |
| ending | 13 | *The Last Block* | Section 8 |

**Pool** (8). Two rooms and two elites give a keeper's thing (7.4). The deeper the keeper, the nearer his hall.

| Piece | Day | Kind | What it is | Optional step, or what it gives |
|---|---|---|---|---|
| *A Laid Table* | 2 | no fight | An open door, and a table laid for people long gone. On the wall, a painting of a blue sky | Set the chairs straight: a tip |
| *A Dry Fountain* | 2 | fight | His folk guard a fountain dry longer than anyone remembers. You dig under it, and water comes up | Drink: healing |
| *The Menders' Yard* | 3 | fight | His menders, mixing mortar. They drop their bucket and run | gives the menders' bucket |
| *The Low Sky* | 4 | no fight | The stone sky comes down low enough to touch, and the stars in it are ore | Dig one out: coin |
| *Stone Hounds* | 4 | fight | Let out of the King's kennels. They lie down and are only stone again | Look in the kennels: a card |
| *The Horn Hall* | 5 | fight | A hall of horn-blowers, practising the King's call | gives a horn |
| *The Lamp-thief* | 7 | elite | A thief with a sack on its back, glowing through the cloth | gives the sack, always |
| *The Shield-bearer* | 9 | elite | Behind a shield as tall as a door | gives the shield, always |

### 7.4 The collectible: the King's keepers

- **What they are.** The King does not fight alone. Four keepers help him. Beat one on the way and you take its
  thing, and it is not at his side. This is the genre's "break the last boss's helpers first", in this world's shape.
- **The fixed piece.** The keystone, found at Act 3's midpoint on every run. The ending sets it in his door.
- **The dealing rule.** The kit holds the keystone and at most four others, one of each kind. *The Horn-blower* in
  Act 2 can carry a horn in. In Act 3, *The Menders' Yard* and *The Horn Hall* give their thing when the kit lacks that
  kind; *The Lamp-thief* and *The Shield-bearer* always give theirs. Nothing is given at his hall: there is no floor.
  A keeper nobody beat stands beside him.
- **Measured.** The lint's dealer played it over 1,000 sampled routes (`story.collectible`): the keystone alone on 4
  routes, with one keeper's thing on 46, two on 217, three on 437, all four on 296; 16 different finales. The dealer
  picks at random among what a route can reach. A player who goes after all four pays for it in noise on the way.
- **Why a full kit does not switch him off (LN54).** The balance read found every run reaching the last boss with the
  whole kit and none of his moves live. Here the kit takes off only what the keepers do. His own call, which brings his
  folk up in rows, and his own blows stay live on every run.

**What each thing does at the last fight.** Each is one of the four jobs the pack's kit already has, under a new
name. The lines are in the bible; the numbers are the mechanic's and A4's.

| Kind (bible) | The thing | The pack's flag now | What it takes off | The line when the kit holds it | In the ending |
|---|---|---|---|---|---|
| `door` | the keystone | (the pin) | nothing; the ending sets it | | "You set it in the door, and it fits." |
| `mend` | the menders' bucket | dew | his mending | "You've got his menders' bucket. Nobody patches him today." | "The menders' bucket sits by the step." |
| `call` | a horn | song | the extra folk his horn-blowers bring | "You've got his horn. Fewer come when he calls." | "His horn hangs over the door." |
| `dark` | the lamp-thief's sack | colour | the dark of his hall: every foe is lit | "You open the thief's sack, and every light it ever stole spills out." | "The thief's sack of lights hangs from the rafters." |
| `blow` | the shield-bearer's shield | warmth | his first great blow | "His shield-bearer's shield is on your arm, and his first blow lands on it." | "His shield leans by the bunk." |

**One change of rule this asks of A4, and it is not a rename.** The pack's song stops his call outright. The owner
wants a last boss who calls ranks up every turn (LN45), so here a horn takes off only the extra folk, and the line
says "fewer". Whether a keeper left standing is a fighter in the room or a part of his moves is A4's too. The story
holds either.

**Why the path is always the right one.** Each thing taken hangs on the house in the ending. Two runs with different
kits end on different houses. A run that took nothing still ends with the keystone set and the roof back on, after the
hardest fight.

### 7.5 No genre turn

Defaults 2 and 7 (a genre turn named on the spine and teased with hints in every act) are dropped. The owner asked for
the sandbox itself and a tale that shrinks to a line (LN48), and a turn with its hints is story text in every act. The
one surprise the story keeps is a picture: at Act 2's close the door opens on a whole country under a sky of stone, and
Marl, who wanted to see it all his life, says "Look at that. That was their sky."

### 7.6 Three runs, as players would tell them

**A careful run, on Regular.** "I came into this empty valley with nothing and dug a house into a hill. That night a
huge king climbed out of the ground and said I was building on his roof, and wolves came at my door. In the morning an
old smith turned up: the big rock from the hill had walked over her cottage. I built a larder first. I dug sideways a
lot: wild sheep, an orchard, a ring of standing rocks that turned out to be monsters. I found an old digger living in a
tunnel, and then I broke the big rock into blocks. Under it were caves with a giant half-built stair. The king's mason
took the old digger, so I went down the stair, beat the mason on a door in the floor and opened it. There's a whole
country under there, with a stone sky. That night they came up and tore my roof off. Down there I got the menders'
bucket, the thief's sack of lights and the shield. He kept calling rows of his guys, but I could see everything they
were going to do. I set the keystone in his door and put the last block on my roof. His shield's by my bed."

**A fast run, on Hard.** "Went straight down and fell into a den of wolves. A bluesilver vein brought every rock on
the hill at me. The big rock nearly had me. In the caves I killed a horn-blower and kept his horn. In the Old Country I
only beat the shield-bearer. Hardest fight of the run: his menders kept patching him and I couldn't see what anyone was
doing, but fewer of his guys turned up. Same ending. His horn's over my door."

**A thin run.** "First night the rocks in the meadow walked at me. The trader's mule ran off down my tunnel and I got
it back. I skipped most of the caves and found none of his keepers before his hall, so all four were standing next to
him. Hardest fight I've had in this game. Keystone in, roof on, and nothing came up that night."

None needs a piece another run had, and the spine gives each the same story: the house, the King, the Tor, the stair,
the door, the roof, the keystone.

## 8. The intro, the seams and the ending

**The intro: three pictures** (LN47, LN48). The spine's first two scenes are the run's introduction. Each picture has
a sentence or two under it and no painted words. The first fight comes straight after the third.

1. Morning. A small figure alone on a green meadow with nothing in her hands: a river, woods, and a hill with a hole
   in its top and a crag standing in the hole. "You're Wren. You came into this valley this morning with nothing."
2. Dusk. A felled tree, a stone pick, and a door in the foot of the hill with a lampstone glowing beside it. "By dark
   you have a pick, a door, and a house dug into the foot of the hill."
3. Night. The crag has climbed out of the hole, and a crowned king is climbing out after it, looking down at the
   little door. "That night the big rock on top of the hill gets up, and a king climbs out of the hole it was standing
   in." The King: "You're building on my roof." "His things come up out of the ground behind him and start down the
   hill toward your door."

The shell's introduction holds lines only today. The ask `T2-intro-pictures` asks the harness for pictured screens.

**Each seam** plays in this order: the boss's close, the rewards, a closing cutscene, a heal (full on Regular and
near-full on Hard; A6 sets the share), an act card, an opening cutscene, then the house. No fight comes before the
house. Each cutscene is one picture with its lines under it, and each is inside the story's budget of 48 words with its
act card.

| Cutscene | The picture | The lines |
|---|---|---|
| Act 1's close, *Rubble* | You among the Tor's blocks, looking down a hole that goes on into the dark | "The Great Tor falls apart into blocks." "Under where it stood, the hole goes on down into the dark." Marl: "Caves first, then his country. Bring plenty of light." |
| Act card | | *Act Two: The King's Stair* |
| Act 2's opening, *The Caves* | A cave too big for the lamp, and a stair winding up through it, unfinished at the top | "Under the meadow is a cave so big your light can't find the far side." "A stair winds up through it, half built." Marl: "That's coming up under the meadow. Under your house." |
| Act 2's close, *The Door* | Looking down through the open door onto a country under a stone sky | "The Mason lies at the foot of his stair, and you cut Marl loose." "Under the door lies a whole country, under a sky of stone." "Ore glints in that sky like stars." Marl: "Look at that. That was their sky." |
| Act card | | *Act Three: The Old Country* |
| Act 3's opening, *No Roof* | The house in the morning with its roof gone, Keld at the cellar door with her hammer | "That night his things came up through the open door." "By morning your house had no roof." Keld: "We held the cellar. Now go and get him." |

**The ending, *The Last Block*.** The picture is the house on the meadow in the morning, built in blocks, with what
the run built on it and what the run took from the keepers. The panels every run sees:

1. "You climb back up to his door with the keystone."
2. "You set it in the door, and it fits."
3. "Under the door, the knocking stops."
4. "Up top, Keld has the mortar mixed."
5. "The last block goes on your roof." The player places it: the game's own verb, once more (draft-codex's socket).

Then one panel for each keeper's thing the kit held, seen on the house (7.4). Then Marl: "Plenty of country left down
there." And the last: "That night, nothing comes up out of the ground."

## 9. The screen list against both parity tables

Every line of both tables is marked ours, changed with how, or absent with why, in
`yard/games/delve/bible/screens.json`: 15 lines of the reference deckbuilder's table and 17 of the founder's.
`parity.screen-list` reads it against both. The marks that changed with the story:

| Table | Screen | Mark | How, or why |
|---|---|---|---|
| reference | Run start | changed | On the first morning Keld has three things saved from her cottage, and the player takes one. After the first fight, not before it |
| reference | Map | changed | Your own shaft and tunnels: three ways on, the rock to either side shut, the harder way marked with what it pays |
| reference | Rest site | changed | The house: the bunk, Keld's forge, one thing built on the house an act. Never a place in the ground |
| reference | Death and victory | ours | Victory is *The Last Block*: the house, built from the run |
| founder | The world, with its bar and meters | changed | No clock. Home by day, every fight a night |
| founder | Sleeping and the night | changed | No bed skips a night: the first night is fought at the house, each day's digging on the meadow ends in that night's fight, and underground it is always night |
| founder | Goals screen | absent | The first night names the goal |
| founder | Furnace, a chest, enchanting | absent | As before: no clock between digs, nothing carried is ever lost, and every raise is shown whole |
| founder | Smithing: the ladder's top step | ours | Roots-metal, found only in the Old Country's sky |

## 10. Every proper name, checked

Each name was checked against research.md's "Belongs to one game" list and its list of the first game's own words.
Draft-3 searched its new names on the web on 2026-12-10; the synthesis searched the title again and found no work of
that name. Names made of plain words that the synthesis added were checked against the list and not searched.

| Name | What it is | Result |
|---|---|---|
| *The King Below* | the title | Clear (section 2) |
| Wren, Keld, Tansy, Marl | the player, the smith, the trader, the old digger | Carried. On neither list |
| the King | the villain | A plain word. Not the Monarch (Kingdom), the Arch-Illager, or "the King under the Mountain" |
| the Great Tor | Act 1's boss | Carried. A crag, not a troll and not "the Sleeper" |
| the Mason | Act 2's boss | A plain word; on no list |
| the Long Meadow, the King's Stair, the Old Country | the three places | Plain phrases; no game place of those names (draft-3's search). Not the Underdark, the Deep Dark or the Nether |
| the house, the hole, the door, the keystone | the home, the sinkhole on the hill, the way into his country, the fixed piece | Plain words |
| Starving Wolf, Risen Stone, Woken Bear, The Thaw | Act 1's kinds, kept | The owner played them. Not the founder's night creatures |
| Digger | Act 1's blind tunneller | A plain word. The list holds a tunnelling sapper to be a generic idea and owns one game's "Digger Zombie"; ours is a beast of our own look |
| Lake Eel, Coiled Shell-Beast, Crawler, Stair Watch, Lake Serpent | Act 2's kinds | Plain words; two kept as built. Not Glyphids, Cavelings or Terrabors |
| King's Folk, Mender, Lamp-eater, the lamp-thief, the shield-bearer, horn-blowers, stone hounds | Act 3's kinds and keepers | Plain words. Not "the Host", "the Greed" or the Warden |
| the menders' bucket, the horn, the thief's sack, the shield | the kit | Plain words. A horn that calls an army is every war story's; not the raid bell |
| lampstone | the world's light | Carried. A pale green-white stone in seams; not a yellow glowing block |
| False Dawn | a lampstone made to break (a card's new name) | A plain phrase; chosen over "Daybreak" (draft-3's search) |
| Drystone Wall, Cairn, Hone, Set a Prop, and the other built cards | section 12 | Carried. "Hone" is kept over "whetstone" |
| wood, stone, bluesilver, lake-iron, roots-metal | the ladder | Bluesilver and roots-metal carried; "lake iron" is no game's ore (draft-3's search). Wood then stone is the genre's own start; the founder's whole order and its colours are not used, and no gem is drawn cyan |
| the lampstone lantern, the larder, the workbench, Tansy's shelves | built on the house | Carried. Plain words |

**Overlap with Four Dollars.** No line uses colliery, scrip, union, flood, coal, company, strike or shift, and none
uses case, lead, symbol, hunch or ritual. **Overlap with the yard's other game.** Nothing here is caged or contained.

## 11. What goes from the last result, and what stays

**Carried**, because the owner's words do not fault it:

- Wren, Keld, Tansy, Marl and the Great Tor, each with a new life. Code, cards and pictures already name them.
- The run layer: your own tunnels down, one layer an act, three ways on, noise billed later as one count an act,
  nothing in the pack ever taken.
- The house's services and the four things built on it, one an act.
- The built things of a fight and their names; what Keld makes from what was dug, with no recipe.
- The three rules of the dark, one a place, each with a new reason and a line at the house.
- The kit's four jobs, so the mechanic renames and its rules stand (LN50).
- The fights the owner played, kind for kind, with their numbers and flags (section 12); Act 1's curve on Hard is
  untouched (LN43).
- The order of a seam, the heal, the cutscene budget, bluesilver and roots-metal, the structure of the screen marks.

**Dropped**, all for LN48: the sun, the splinter, the well, the endless night, the Hanging House on its chain, the
pieces of the morning and the eastern door's pin, the Salt and the Noon Hall, Stowe, Hester, Amos, Pip, Maren, the
household, the genre turn with its fifteen hints, and three of ten people.

**New.** The King, the Mason, the Long Meadow, the King's Stair, the Old Country under a stone sky, the keystone, the
four keepers and their things, the roof taken and given back, every fight on the meadow a night.

## 12. Handed to the later stages, by name

### The built things of a fight

| The card as built | This world's name | What it is here | Made from |
|---|---|---|---|
| Drystone Wall | kept | stone laid without mortar; it stands on its block and takes what is aimed past it | stone |
| Lampstone | kept | set down, it lights what the place's dark hides (5.3) | lampstone |
| Cairn | kept | a stack of stones that lifts every card to its right | stone |
| Hone | kept | it sets an edge on the tool beside it | stone |
| Set a Prop | kept | a timber prop that opens one more block of the course | wood |
| Pail of Daylight | **False Dawn** | a lampstone made to break; night things near it stop as they would at dawn; used up | lampstone, by Keld |
| Raise the Fold, Light the Room, Temper, Struck Lode | kept | the four things that stand and grow; a fold is a sheep pen of drystone | stone, lampstone, ore |

### The other cards and the terms (LN50: the rules stand)

| In the rules now | This world's |
|---|---|
| Pick, Mattock, Sledge, Chisel, Brace, Swing Through, Read the Grain, Topple, Dazzle, Muffle, Burst the Vein | kept: each is a plain tool or a plain act |
| Drive Home | kept until the mechanic stage changes its rule (LN44, LN50). Draft-codex's *Crosscut* is offered if the new rule wants a new name |
| the Fell, the Salt, the Noon Hall | the Long Meadow, the King's Stair (its caves), the Old Country. A card says "the meadow", "the caves", "the Old Country" only after a page has shown the name |
| the splinter's light on the front foe | Wren's lamp |
| night thing | kept: one of the King's stone things, or a beast of the dark (5.3) |
| Ravenous | kept: half starved in the caves' dark |
| the glare | starlight: under the stone sky nothing shows what it will do until it is lit |
| rime | kept: the King's stone things are as cold as the deep, and frost forms where they grind |
| bare, slate, bluesilver, salt-iron, roots-metal | wood, stone, bluesilver, lake-iron, roots-metal. Roots-metal grows along the valley's roots where they hang through the stone sky, and nowhere else |
| the Hanging House; Amos's loaf | the house; a loaf from Tansy as each act opens |
| the kit: the pin, dew, song, colour, warmth | the keystone, the bucket, a horn, the sack, the shield (7.4) |

### The foes, kind for kind

Every built kind has one heir. Its key, numbers, moves and night flag stay, so nothing tuned is reopened. The move
names are A3's to fit.

| Act | Key | As built | This world's | Night thing |
|---|---|---|---|---|
| 1 | `wolf` | Starving Wolf | kept | yes |
| 1 | `stone` | Risen Stone | kept | yes |
| 1 | `noonman` | Noonman | Digger | no: blind |
| 1 | `bear` | Woken Bear | kept | yes |
| 1 | `thaw` | The Thaw (elite) | kept | yes |
| 1 | `tor` | The Great Tor (boss) | kept | yes |
| 2 | `eel` | Salt-Eel | Lake Eel | yes |
| 2 | `shell` | Coiled Shell-Beast | kept | yes |
| 2 | `crawler` | Road-Crawler | Crawler | yes |
| 2 | `watch` | Stair Watch | kept: the Mason's watch | no: its own lamp |
| 2 | `serpent` | Sea Serpent (elite) | Lake Serpent | yes |
| 2 | `maren` | Maren (boss; calls the watch; breaks walls) | the Mason: he calls his watch, and a mason knows where a wall gives | no |
| 3 | `household` | Household | King's Folk; "Close Ranks" is their rows | no |
| 3 | `tender`, `tender2` | Cage-Tender | Mender; the elite pair is where A4 builds the Shield-bearer | no |
| 3 | `hungry` | Heat-Hungry | Lamp-eater: its reach goes for your lamp | no |
| 3 | `stowe` | Aldous Stowe (boss; mended, calls, hidden, one great blow) | the King: his menders patch him, he calls his folk up in rows, his hall is dark, one great blow | no |

Fights keep their names where the name fits and the owner played them: *Three Wolves*, *The Ice Cave*, *The Great
Tor*, *Watch on the Shelf*, *Shell and Eel*, *The Shell-Beast*. The others take the story's: *Wolves at the Fold* is
*Wolves at the Door* (there is no fold on the first night), *The Stones Get Up* is *Walking Rocks*, *The Bread Store*
is *Under the Floor*, *The Woken Bear* is *Bear in the Hill*, *Salt-Eels* is *Out of the Lake*, *Road-Crawlers* is
*Crawlers*, *The Sea Serpent* is *The Thing in the Lake*, *Maren on the Salt Stair* is *The Mason*, *The Household* is
*His Folk*, *A Cage-Tender* is *A Mender at the Wall*, *The Heat-Hungry* is *Lamp-eaters*, *The Kept Rooms* is *The
Menders' Yard*, *Two Cage-Tenders* is *The Shield-bearer*, *Aldous Stowe* is *The King*. The pack has one elite an
act; the story's second elites (*The Stone Ring*, *The Lamp-thief*) and its other pool fights are A3's and A4's to
build from these kinds.

### The look (LN48: voxel-built figures and world)

- **Light and dark by place.** Act 1: green by day at home, blue at night, never near-black; moonlight and lampstone.
  Act 2: teal stone, blue-green moss light, the lake giving it back. Act 3: violet and indigo stone, lit by ore-stars
  in white, gold and a little rose, never black. No orange metal, no flame-lit screen; the forge's glow is small.
- **Figures are built of blocks, each with its own outline.** No square-headed box person. Wren: small, a pack and a
  pick, a rose scarf as the screen's warm accent. The King: the largest figure in the game, a crown of rough ore, roots
  in his beard. Keld: broad, a leather apron, a hammer in her belt. Tansy: a wide hat and a loaded mule. Marl: thin
  and bent, a lamp and a stick of chalk. The Great Tor: a crag with shoulders, which falls into blocks. The Mason: tall,
  long-armed, grey with stone dust.
- **Kinds by outline.** Risen stone: a boulder that keeps its legs under it. Wolf: lean and long-legged. Digger: low
  and wide, spade claws, no eyes. Crawler: pale, many legs. Stair watch: a hod on its back and a lamp at its belt.
  King's folk: tall, narrow, stone-grey, in rows. Mender: a bucket and a trowel. Lamp-eater: a wide mouth and no eyes,
  lit from inside when it has fed. Lamp-thief: a sack that glows through the cloth. Shield-bearer: a shield as tall as
  a door.
- **The house** is drawn in blocks with what was built on it, and in Act 3 with no roof.
- **Pictures to make** (G1, LN47): the intro's three, one for each cutscene of section 8, the ending's house with each
  keeper's thing, the cast, the bosses, each keeper, and the run page's ways down with the shut rock and the harder
  way's mark.

## 13. Decided here

### What came from each draft

| Draft | Taken | Dropped, and why |
|---|---|---|
| draft-3, *The King Below* (the base) | The hook and the friend's line; the title; the King and his three lines; the three places; the roof taken and given back; the keepers as the kit; the door shut for good; "he hears you dig"; the table of the genre's moments; the pool pieces the judges named; lampstone put where a player looks | The floor of one, with Keld and Marl beating a keeper for you (the judge for boldness: it hands the cost back). The lines three judges failed, said again or cut: the Tor's slogan, "Nobody else lives here", both boss openings' second sentences, the Mason's built line, Marl's chalk. Keld's forty years and five of her six lines on one screen. The opening choice inside the intro (the shell's intro holds no choice). The shield as a new job (it is the built job now). Three built kinds left without an heir |
| draft-2, *Walls Before Dark* | The data's shape (its Appendix A: keys, slots, days, seams). The foes kind for kind with every flag kept. The verbs in three columns. *Straight Down*, *Bear in the Hill*. "Every fight in the first act is a night: dig by day." Wren's rose scarf. Its title as the alternative | The genre turn and its fifteen hints with their covers (LN48; two judges). The Mason as villain, and his keystone handed back on terms. The floor of two. Its fragments in narration |
| draft-1, *The Night Flock* | What shows through a face on the run page: eyes, a glint, a chest's corner. The plain wording of a last boss who calls a rank every turn | The flock and the Shepherd (a folk tale further from the game the owner named, and its ending puts a light back below). New foe kinds for every fight. A second maker's bench (the hub is one forge) |
| draft-4, *Dragon Underfoot* | Narration in "you" from the first picture to the last. Each kind told by its outline for the models | The dragon (the founder's own kind of last boss). The turn and its hints. A text that ends every exchange on a turn (WORDS.md rule 4). A clock that runs for the player. Lampstone renamed |
| draft-codex, *Three Seams Down* | A harder face that shows what it pays, by name, before it is cut. A foe's order of moves shown in a dark fight, as a direction (LN53). The player placing the last block. One table of every card | Its hook, and Stowe, Maren, the Hanging House and the Salt, which the round sent back. A night with nothing in it |

### Where the judges disagreed

| Question | The judges | Decided | How to overrule |
|---|---|---|---|
| The base | Rows and boldness: draft-3. What can be built and proved: draft-2, the only draft with data | Draft-3, with draft-2's data shape and its kind-for-kind method. It is proved now: the bible passes every story rule | Draft-2 stands whole at `docs/yard/delve/story/draft-2.md` with its data in Appendix A; pick it at the theme stop |
| A genre turn | Two say drop it; one says keep it and move its statement | No turn | Set `spine.turn`, take defaults 2 and 7, and write the hints |
| The kit's cap and floor | Boldness: cap four, no top-up. Rows: start from draft-2's measured cap of three and floor of two. Build: cap four was never dealt | Cap four, floor none, dealt by the lint: 7.4's numbers | One line: `floor` in the bible's `collectible`, with a line at the fight for the top-up. A4 measures whether a run with no keeper beaten can be won on Hard, and puts a floor back if not |
| A first night that takes something of yours | Boldness: yes, a step further | No. The first night is held, which is the sandbox's own first win, and the roof is the one loss, at the player's biggest win | One line at the first morning and its picture: the door is gone |
| The roof as a rule | Boldness: a roofless house could also cost one service in Act 3 | Story and a picture only | A1 takes one service off the house in Act 3 |
| A bench of Wren's own beside Keld's anvil | Rows: take it. Build: one forge is built | One forge | A1 splits the page |
| The first fight's name | Rows: keep the names the owner played | *Wolves at the Door*; the other played names are kept where they fit | One string in the pack |

### The defaults of method

| # | Default | Taken | How |
|---|---|---|---|
| 2 | A genre turn on the spine | no | 7.5 |
| 3 | Each boss's reason felt before the fight | yes | Keld's cottage (Act 1, the first morning), Marl taken (Act 2's midpoint), your roof (Act 3's opening) |
| 4 | One villain behind every act | yes | The Great Tor and the Mason each serve the King, said on the spine |
| 5 | Recurring people with wants and placed lines | yes | Section 4. Every cast line plays, and nobody speaks after leaving |
| 6 | A collectible that makes the path the right one | yes | The keepers' things (7.4): 1 to 5 pieces with the keystone, 16 finales |
| 7 | The turn teased | no | No turn |
| 8 | Cutscenes at each seam, a near-full heal, no forced fight | yes | Section 8 |
| 10 | An optional step pays | yes | 25 steps, each paying at once: a card, coin, healing, a tip or a piece |
| 11 | One object carries the hook | yes | The house, from the second picture to the last block on its roof |
| 12 | Refrains once a speaker | yes | No speaker repeats a sentence |

## 14. The story as data, checked

`yard/games/delve/bible/story.ts` is the story above in the shape of `yard/packages/lint/src/story/types.ts`: 66
scenes, 7 people, 14 facts, 2 seams, 2 named objects and the collectible.

- **The stage's gate**, `pnpm yard check --stage T2 --game delve`, with its verdicts written outside the run folder:
  the four gates pass. `parity.screen-list`: 32 lines marked. `story.pieces-read-as-intended`: 53 cases with ways in
  and out, 66 scenes over 1,000 sampled runs. `story.spine-must`: 14 facts every run must see, and 3 bosses.
  `story.dates-agree`: 1 dated span.
- **The advisory checks.** Nine pass. `story.seams` finds nothing in the bible and lists eight lines of the built
  pack, whose acts have no cutscenes and open on a fight; the stage that tells the acts builds them.
- **All fifteen story rules** on the bible, the two the harness does not register here included: 0 found.
  `one-face-one-person` reads no pictures yet.
- **The names test** (`test/story.test.ts`): no key of the bible or the pack carries a word of the title.
- **The threads test** (`test/threads.test.ts`), rewritten with its reason: the ending names everyone a boss harmed,
  in a panel every run reads; and a story with no turn holds no hint and drops both defaults with a reason. Each part
  fails on a planted fault.
- **How much story.** One run's spine with one cold open an act: 877 words, against 1,312 in the last round's bible,
  a third fewer. A dealt run reads a median of 1,301 words, against 1,735. The intro is 76 words in three pictures.

## 15. Left for later stages

- **The mechanic stage** (LN50). The renames of section 12, the starter's scaler (LN44, LN51), and the kit's flags
  under their new names. The words of the dark by place.
- **The style stage** (LN48). The voxel look of section 12, the step asked and one beyond; the palette by place (5.2).
- **A1.** The run layer of section 6: the shaft from the house, three ways on, the shut rock, the harder way's mark
  and pay, the opening choice at the first morning, the house drawn with what was built on it.
- **A3, A4.** The foes kind for kind and the second elites; the pool's depths; what each keeper's thing takes off in
  numbers; the horn that takes off fewer, not all; whether a run with no keeper beaten can be won on Hard; the acts'
  cutscenes in the pack.
- **G1.** The pictures of section 12.
- **The slice.** The introduction (`client/intro.ts`) from section 8, and the cold read on a built route.
- **The harness.** Asks `T2-intro-pictures` (an introduction of pictured screens) and `T2-title-plant` (a shell test
  that plants the old title).
