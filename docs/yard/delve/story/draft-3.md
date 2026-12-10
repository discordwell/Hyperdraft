# The King Below

Story, cast and world for the second YARD game (working id `delve`). Stage T2, round 3 (a round again), seat
`draft-3`, written 2026-12-10, blind to the other drafts. The seat's frame is the grand one (research.md 4.1, LN13),
played straight and played small, as the owner's send-back asks (LN48).

This draft replaces *The Buried Sun* whole. The owner played the slice and said the mechanic stands, and that he
expected more of the block-world game he named and less of "you're underground and chasing down the sun" (LN48). So
the game here is the sandbox itself: gather, dig, make, build, hold the night, go deeper for better ore. The story is
one line, three pictures at the start, a picture at each act's end, and a handful of people. What it keeps from round 2,
and why, is in the stage report (`run/results/T2/r3/p0/draft-3.md`).

## On one page

- **The hook.** Every night the king under the ground sends his things up to pull your house down, so you dig down
  to him.
- **Said to a friend.** "Build a house, last the nights, dig down to the king."
- **The title.** *The King Below*.
- **The villain.** The King. He is old and huge, with a crown of rough ore and roots in his beard. Under the valley lies
  an older country, roofed over long ago, and the valley's grass is that roof. He wants his sky back with nothing built
  on it. He climbs out of the ground on the first night of every run, looks at Wren's new house and says one thing:
  "You're building on my roof."
- **The premise in three sentences (L14).** Under a green valley in a world of blocks lies an older country, roofed
  over long ago, and its king still lives down there. Every night his things climb up out of the ground to pull down
  whatever has been built on his roof. Wren comes into the valley with nothing, builds a house in a hill, holds the first
  night, and digs down through his caves to his door.
- **The run.** Act 1, *The Long Meadow*: build the house, hold the nights, dig into the hill and break the Great Tor,
  the rock that walks. Act 2, *The King's Stair*: follow the stair his Mason is building up through the caves, and take
  the door at its foot. Act 3, *The Old Country*: walk under a sky of stone, beat what keepers you can, beat the King,
  and shut his door with the keystone.
- **What it costs.** Every block you dig, the King hears, and more of his things come to the next fight. The night you
  open his door, his things come up through it and take your roof. A run that leaves his keepers standing meets them
  beside him at the end.

## 1. The hook

**One sentence.** Every night the king under the ground sends his things up to pull your house down, so you dig down
to him.

**Said to a friend.** "Build a house, last the nights, dig down to the king."

**What the owner asked for, and where it is in the hook.** He listed the verbs (LN48). The house is building. The
nights are lasting the night. Digging down is digging and going deeper, and the ore gets better the deeper you go
(5.3). Making is Keld's forge, which turns what you dig into what you fight with (6.2). The story adds one thing to the
sandbox: a reason the nights come, and someone at the bottom to beat.

**Its stakes fit the tone.** The tone is a block-world adventure played straight: a lone builder, a wild valley,
something under it. The stakes start as small as a sandbox's (your house, tonight) and grow to the size of the frame
(the whole top of the world is his roof). Nobody has to explain them. On the first night the player sees a king climb
out of the ground and hears why he came.

**It carries the whole run.**

- Act 1: the house is new and the nights come to it. Its first fight is at Wren's own door.
- Act 2: his Mason is building a stair up through the caves to come at the house all at once. You go down it.
- Act 3: the night you open his door, his things come up and take the house's roof. You go down and shut the door.
- The end: the last block goes back on the roof.

The hook's object, the house, is in the first picture and the last.

**How the grand frame is played straight and small.**

1. The size is in the pictures, not in the words: a crown of ore, a stair you cannot see the top of, a stone sky with
   ore glinting in it like stars. The King says one line a scene.
2. Nobody explains the world. The King says it is his roof. Marl says what is under the caves. That is all the lore
   there is.
3. Nothing in the story is a joke. The King is never wry, and the nights hurt.
4. The last fight is fought in earnest. He calls his folk up in rows in front of him, and every keeper you left
   standing is beside him (7.4).

**Three hooks weighed, one picked.**

| Hook | Why not |
|---|---|
| "You wake in a world of blocks with nothing; build, survive, and dig to the bottom." | The founder's own shape, with no villain and no reason to go down but ore. BRIEF 5.14 asks for one villain met early, and the genre's reviewers found that shape's goal thin (genre.md section 7). |
| "Something under the world sends the night up; dig down and put it out." | The villain is a force, not a person, and a force fails rule 4's graph (research.md 4.1). "Put the night out" is the buried-sun story again. |
| **"Every night the king under the ground sends his things up to pull your house down, so you dig down to him."** | Picked. The house, the night and the dig are the sandbox's own verbs, a person stands behind the danger, and his reason is one line. |

## 2. The title

Three titles, each searched on 2026-12-10 as a quoted phrase for games, films and books.

| Title | What the search found | Verdict |
|---|---|---|
| ***The King Below*** | No game, film or book of that title. Near it: *The King Under The Mountain* (a small itch.io folklore game) and *King under the Mountain* (a 2021 Steam settlement game), *The World Below* (a tabletop game), *For the King* (a roguelike). | **The pick.** It names the villain and the direction of the run in three plain words. It is not "under the mountain", the folklore phrase Tolkien made his. |
| *Roofbreaker* | No work of that title. An iOS roof-runner is called *Roof Breaker Game*. | Second. It says both sides of the run: his things break your roof, and you break through his. The iOS game is close enough to confuse a search. |
| *Kingsroof* | No work of that title. *KingsRoad*, a dungeon crawler, is near it. | Third. Clear, but a coinage a player would stumble on. |

**Neither the title nor the hook is in any identifier (LN12).** The title is one string in the manifest's `title`, and
the hook sentence is the manifest's `hook`, beside it. Every key in the story's data names a role: `player`,
`villain`, `smith`, `boss-1`; facts are `night`, `villain.want`, `boss1.harm`; scenes are act and slot. The King's
display name is "the King", which shares a word with the title. That is text, not a key, and changing the title
changes no key.

## 3. The villain, and why each boss must fall

### The King

- **Who.** The last king of the Old Country, a land that was roofed over long ago. The valley's grass, its hill and
  its river lie on that roof. He is huge and very old. His crown is rough ore, and roots have grown into his beard.
- **What he wants.** His sky back, with nothing built on it. Every night he sends his things up to pull down what has
  been built on his roof.
- **What he fears.** Being shut under for good.
- **His lines.** "You're building on my roof." "That up there was my sky, and you've built all over it." "Every night
  I'll come up, until there's nothing left on my roof."
- **When he is met.** On the first night of every run, in the run's third picture: the Great Tor climbs out of the
  hole on the hill, he climbs up behind it, looks at Wren's house and says his line. His things come down the hill
  after him, and the run's first fight is at her door.
- **How he is in every act.** Act 1: his things come up each night, and the Great Tor, his, stands in the hole on the
  hill. Act 2: his Mason builds his stair up toward the valley. Act 3: his country, his keepers, his hall, and him.
- **How he fights (LN45, LN54).** He does not sit still. He calls his folk up in rows in front of him, and the row has
  to cut through them to reach him. His keepers help him: his menders patch him, his horn-blowers bring more of his folk,
  his lamp-thief keeps the hall dark, and his shield-bearer stands in front of him. Each keeper Wren beat on the way is
  not there (7.4). His own calls and blows stay live on every run, whatever the kit.
- **How he ends.** He goes down on one knee. Wren climbs back up his stair and sets the keystone in his door. He is
  shut under for good, which is the thing he feared. That night nothing comes up out of the ground.

### The chain from each boss to the King

Every run hears each link on the spine (DESIGN 6.2, default 4).

| Boss | Answers to the King by | The line every run hears |
|---|---|---|
| The Great Tor (Act 1) | serves | Keld, the first morning: "We call it the Great Tor. It's the King's, like all of them." |
| The Mason (Act 2) | serves | Marl, Act 2's call: "That's the King's mason. He's building it up to us." |
| The King (Act 3) | the villain | — |

### Why each boss must fall, in the words the player reads before the fight

- **Act 1, the Great Tor.** By day it stands in the hole on the hill like a crag. At night it walks. On the first night
  it flattened Keld's cottage.
  - The first morning (every run), Keld: "That big rock in the hole on the hill climbed out last night and flattened my
    cottage. Forty years it stood."
  - At the fight: "The Great Tor fills the hole. This is what flattened Keld's cottage." Wren: "You're not doing that
    to mine."
- **Act 2, the Mason.** He builds the King's stair up through the caves, toward the valley and the house. He took
  Marl to read him a way up through the rock.
  - Act 2's call: "That's the King's mason. He's building it up to us."
  - The midpoint, chalked on a step in Marl's hand: "The Mason's taking me down. He wants me to read him a way up."
  - At the fight: "The Mason stands on the door. Marl is tied up on the stair behind him."
- **Act 3, the King.**
  - Act 3's opening: "That night his things came up through the open door. By morning the house had no roof."
  - At the fight: "The King stands in his hall and calls his folk up in rows in front of him. His things took the roof
    off your house." Wren: "You took my roof. I'm shutting your door."

## 4. The cast

Seven people. LN13 asked round 1 for about eight; LN48 asks for little story, so the cast is the fewest that carries
a villain, two bosses, a home and a guide down.

| Person | Key | Role | Wants | Fears | A line of theirs | Introduced by, where | Acts |
|---|---|---|---|---|---|---|---|
| **Wren** | `player` | the player; came into the valley with nothing | a house of her own that stands | having no roof again | "You're not doing that to mine." | the narrator, the first picture | 1, 2, 3 |
| **The King** | `villain` | the villain; last king of the Old Country | his sky back, with nothing built on it | being shut under for good | "You're building on my roof." | the narrator, the first night | 1, 3 |
| **Keld** | `smith` | an old smith; the Great Tor flattened her cottage, so she moves into Wren's house and works the forge | to make one edge from the deepest metal | her hands going cold for good | "Bring me what you dig." | the narrator, the first morning | 1, 2, 3 |
| **Tansy** | `trader` | a trader who walks the valley road with a mule; sells from Wren's door | a road that's safe after dark | being caught out after dark | "Never build next to a rock you don't remember." | Keld, the first morning | 1, 2, 3 |
| **Marl** | `surveyor` | an old digger who has lived in his own tunnels for fifty years | to see the King's country before he dies | dying in the dark where nobody finds him | "Down here it's always night." | the narrator, Act 1's midpoint | 1, 2, 3 |
| **The Great Tor** | `boss-1` | Act 1's boss; a rock by day, a walker by night | to flatten everything on the King's roof | daylight, which stops it where it stands | "Nothing stands on the King's roof." | Keld, the first morning | 1 |
| **The Mason** | `boss-2` | Act 2's boss; the King's builder | to finish the King's stair to the top | a stair that falls | "Every stair I build goes up." | Marl, Act 2's call | 2 |

**Who introduces whom.** The narrator introduces Wren, the King, Keld and Marl. Keld introduces the Great Tor and
Tansy. Marl introduces the Mason.

**Named, not cast.** The King's folk, his keepers (the menders, the horn-blowers, the lamp-thief, the shield-bearer),
and a tinker caught up a tree (*Caught Out*). Each is a kind of fighter or a one-scene voice, with a picture of its
own (rule 9).

**Who leaves.** The Great Tor at the end of Act 1, in blocks. The Mason at the end of Act 2, down his own stair. The
King at the end, shut under. Nobody the player cares about is lost: Keld's cottage goes, Marl is taken and cut loose,
the roof is torn off and put back. Every want is met or refused on screen: Wren's house stands with a roof; Keld gets
roots-metal to work (the ladder's top step, 9); Tansy's road is safe ("That night, nothing comes up out of the
ground"); Marl sees the Old Country at Act 2's close; the Tor and the Mason fail; the King is shut under.

## 5. The world

### 5.1 How the world works

- **It is a world of blocks.** Grass, stone, ore, water and trees are all blocks; a dug cell is a block taken out; a
  house is blocks stacked. The figures are built of blocks too (LN48 withdraws LN9's rule against that). When the Great
  Tor falls, it falls apart into blocks.
- **Under the valley is the Old Country.** Long ago a roof of stone was laid over it, and the valley grew on top. Its
  king is still down there. Marl, once: "Under this meadow are caves, and under the caves is his country."
- **Every night his things come up.** They climb out of the hole on the hill and out of any crack in the ground. By day
  they go back down. One caught above ground at dawn stands still as a rock until dark. That is why the meadow has
  rocks in it that weren't there yesterday (Tansy: "Never build next to a rock you don't remember").
- **Underground, it is always night.** So every fight below ground is a night fight, and the things down there never
  sleep through a day. Marl: "Down here it's always night."
- **He hears you dig.** Every block Wren takes out is a knock on his roof. The more she digs, the more come. This is the
  noise the mechanic already bills (6.1); the story gives it a reason and never states it as a rule. A tinker in the pool
  says it the way people say such things: "Light a lamp before you dig. They come to the sound."
- **Lampstone.** A pale stone that soaks up daylight and gives it back in the dark. The King's things flinch from it,
  as they do from a dawn. Broken open, it lets out all its light at once, and night things near it freeze as if the
  morning had come (False Dawn, 13).
- **Home is in daylight.** Between fights Wren climbs her own shaft to the house on the meadow, and the house is always
  shown by day. A lit house with stone walls is left alone after the first night. The night waits for her below.

### 5.2 Three places, three depths

The ground colours go round the wheel: green, teal, violet. Each act has more than one hue on screen (LN16): the cast
takes colours its ground does not. None of the three is led by red, orange or near-black (LN9's colour rule stands).

| Act | Place | Ground | Light | What lives there | Why it fights |
|---|---|---|---|---|---|
| 1, *The Long Meadow* | A green valley: meadow, a wild orchard, woods, a river, and a hill with a hole in it. Wren's house is dug into the hill's foot; her shaft goes down from its floor. | Green grass on brown-grey soil; grey-blue stone in the hill. At night the green goes blue. | By day, the sky (at home). At night, moonlight, blue-white, and Wren's lampstone, pale green-white. | Risen stones: the King's things that the dawn caught above ground, which walk again at dark. Night wolves that come up the hole. Diggers, which tunnel up under houses. The Great Tor. | The King sends them to pull down what's built on his roof. The wolves are hungry. |
| 2, *The King's Stair* | The caves under the meadow: a cave too big for a lamp to cross, an underground lake, a ravine, an old camp, crystal pockets. The King's Stair winds up through them, half built. | Teal and grey-green stone; still water. | Glow moss, blue-green, on the walls and roof. The lake gives it back. Lampstone. | Blind crawlers that graze the moss. Things in the lake. The Mason's crew, hauling stone up the stair. A horn-blower come up to call. | The crew is building the stair to the top for the King. The cave things are starving in the dark. |
| 3, *The Old Country* | The King's country under the roof: stone fields, a wood of stone trees, old squares and doors, his hall. Overhead, a sky of stone. | Violet and indigo stone. | The ore in the stone sky glints like stars: white, gold, a little rose. It is too faint to read a move by. Lampstone. The lamp-thief's sack. | The King's folk. His menders, horn-blowers, lamp-thief and shield-bearer. Stone hounds. Things that eat light. | They defend their king and the hall, and they want the top back too. |

### 5.3 Night, light and materials

**Each place's dark does one thing, and a light answers it.** The rules are T3's as they stand; the story gives each
its reason and one line that every run hears in the act's house scene. No line says "sleep": a light ends the cave
things' hunger and nothing more (ask T7-sleep-words).

| Act | The dark here | What it does in a fight (T3's rule as it stands) | What a light set down does | The line |
|---|---|---|---|---|
| 1 | Night on the meadow, and in the hill | What stands behind the front can't be read, and its hits pass Guard | Shows it; night things flinch from it and lose a move | Keld: "Keep a light by you. Past it, you can't see what's coming." |
| 2 | The caves' dark | The cave things are starving in it, and hit harder | Calms them: they stop hitting harder | Marl: "Down there, things are starving in the dark. Put a light on them and they calm down." |
| 3 | The Old Country, under a stone sky | Nothing shows what it will do until it's lit | Shows it | Marl: "Down there you can't tell what anything will do till it's lit." |

The dark needs an answer a player can see and would use (LN53). The story puts lampstone everywhere a player looks:
by Wren's door in the first picture, in Keld's forge, in a seam in the hill, on Tansy's counter ("I've never sold so
much lampstone in my life"), and spilling out of the lamp-thief's sack. How the rule makes laying it worth a block is
T3's and A1's.

**Lights.** Moonlight (blue-white), lampstone (pale green-white), glow moss (blue-green), the ore-stars (white and
gold), the lamp-thief's sack (every colour it stole). There is no torch, candle or open flame in the world's light. Keld's
forge has heat; T6 keeps its glow small.

**What you dig, and the ladder (a proposal for A3; LN48: "go deeper for better ore").** Better ore lies deeper, and
each act's ore is its own.

| Tier (as the rules name it now) | This world's | Where it is | Its colour |
|---|---|---|---|
| bare | wood | the valley's trees | pale wood |
| slate | stone | everywhere; Wren's first tools are stone | grey-blue |
| bluesilver | bluesilver | veins in the hill, Act 1 | blue-white |
| salt-iron | lake-iron | beds along the underground lake, Act 2 | blue-black with a green sheen |
| roots-metal | roots-metal | the ore in the Old Country's sky, Act 3; found nowhere else | white-gold |

Roots-metal is only in the Old Country, so the ladder's jump waits behind the deepest digging (research genre.md
section 4: rarity, depth and the size of the jump meet in one block). No metal is orange. The gem tier is not drawn
cyan. Stone, lampstone and wood are the building materials: walls, props, hones, cairns and the house.

### 5.4 The genre the owner named, and how each piece is this game's own

He expected "more Minecraft reference" (LN48). LN7 still holds: nothing that is that game's own. So the story takes
the genre's beats, which are every block game's (genre.md sections 2, 3, 7 and 8), and names and draws each one its own
way.

| The genre's beat | Here | Not the founder's |
|---|---|---|
| Start with nothing, gather wood, make a bench and a first pick | The first picture: Wren comes with nothing. The second: by dark, a pick, a door and a hole in the hill. | No "punch a tree", no crafting grid |
| The first night in a hole you dug, things coming in the dark | The run's first fight is the first night, at her own door | Risen stones, night wolves and diggers, not its night creatures |
| Light keeps them off | Lampstone; night things flinch from it | No torch flame, no light levels as numbers |
| Better tools from better ore, rarer the deeper you go | Wood, stone, bluesilver, lake-iron, roots-metal; the last a jump | Our names and colours; no cyan gem |
| A cave too big to see across, an underground lake, a ravine, an old abandoned working | Act 2's spine and pool | None of its structures |
| The base that grew | The house: a hole in a hill, built up one thing an act, its roof torn off and put back | — |
| A gate to a worse place | The door at the foot of the King's Stair | No dark-stone frame lit by fire |
| A last boss whose helpers you break first | The King and his four keepers | No dragon, pillars or crystals |
| The credits, and the world goes on | Marl, at the end: "Plenty of country left down there." | No end poem |

### 5.5 What is left out, and why

- **The buried sun, and everything that served it** (LN48): the splinter, the well, the night that never ends, the
  morning's pieces, the Noon Hall, Stowe and his household.
- **No colliery** (LN8, finding 14). No coal, company, scrip, union, strike, flood or shift. The mine is a lone digger's.
- **Not "dug too deep and woke something"** (finding 14). The King was always there. He comes up because of what was
  built on his roof, not because someone dug.
- **Not a cult that hates building.** Dragon Quest Builders 2's villains hate building as such (genre.md section 10).
  The King has nothing against building. He wants his sky back.
- **Not Kingdom's raids.** Its masked raiders come out of portals for the player's crown. The King's things come out
  of the ground for what stands on his roof, and they look like nothing of Kingdom's.
- **No living devotion as a villain** (finding 14), and no name from any myth.

## 6. The run between fights

### 6.1 Moving through this world: down, by your own shaft and tunnels

The run goes **down through layers**, one layer an act, from the meadow's ground to the caves to the Old Country
(finding 4, fork K1).

- **The layer.** Each act is one layer of ground, shown as a cross-section of blocks. In Act 1 the house sits on the
  meadow at the top. Wren's shaft goes down from its floor. In Acts 2 and 3 the cross-section shows the shaft running
  up to the house, so the way home is always on screen.
- **A dig.** Each outing, Wren digs one cell next to a tunnel she has already dug: left, right or down. Those are her
  three ways on, and the rock everywhere else stays shut (LN46). Going back up her own tunnels costs nothing, and after
  a cell resolves she can climb home.
- **What the light shows.** Her lamp lights the cells next to her tunnels and shows what is in each: a fight, a vein, a
  cave, a find, a person, or plain ground. Every other cell shows only its block. More cells are lit than she will dig
  (L22).
- **The harder way, and what it pays** (LN45, LN46). A cell beside a vein is louder and richer: it shows its ore before
  it is dug, and more eyes in the dark around it. The fight in it is harder, its seam is longer, and its reward is
  better. It is marked as harder, with what it pays, before it is chosen. The rule is A1's; the story asks only that the
  richer way reads as the louder one.
- **The spine is set by depth.** The top of the layer is day 0. The first time Wren reaches the middle band, its
  midpoint plays; the late band plays the late scene; the boss waits in the bottom row's middle cell: the hole's floor,
  the stair's foot, the King's hall. The days in section 7 order depth bands, not a count of digs.
- **The pool is set by place.** Pool pieces sit in cells, at or below the depth section 7 gives them. A follow-up only
  appears next to the cell of the piece it follows.
- **What digging costs: he hears it.** Every cell Wren opens and every block of ore she digs is heard below. The more
  she has dug in an act, the more come out of the dark in each fight after. It is one count an act, it starts again at
  each seam, it shows no number, and it never takes back what was dug (L75, L62). A diver reaches the boss light and
  quiet. A sweeper finds more and fights heavier.

### 6.2 The home: Wren's house

A hole dug into the foot of the hill, with a door and a lampstone by it. That is the house on the first night. It is
the hook's object (default 11), and it is never called anything but the house.

| Service | Who | What it costs | Every act |
|---|---|---|---|
| Rest | the bunk | bread from the pack | yes (B 5.14) |
| Forge (make and raise) | Keld | what was dug; the result is shown before it is taken (L118) | yes (B 5.14) |
| Build one thing on the house | Keld and Wren, from what was dug | stone, lampstone or ore from the pack | once an act |
| Trade, and card removal | Tansy, at the door | coin; looking and leaving are free | yes |
| The deck and the pack | Wren's bunk | — | yes |

**The house is built up over the run.** Each act, in the act's house scene, the player picks one thing to build on
it from what was dug. What is built stands from then on: the house is drawn in blocks on the meadow, and each thing
built is seen on it. Four things for three acts, so one is never built (round 2's four, carried; what each does is
already T3's, section 4.3 of the mechanic).

| Built thing | What it is | What it serves |
|---|---|---|
| The lampstone lantern | a lantern of lampstone on a post by the door | light: the lamp lights more of the layer below |
| The larder | a stone-lined cold store dug into the hill | rest: food keeps, and a rest restores more |
| The workbench | a long bench beside Keld's forge | the forge: Keld makes more at a visit |
| Tansy's shelves | a wall of shelves by the door | trade: a wider stock |

**The roof.** Act 3's opening takes the roof off. The house scene of Act 3 shows it open to the sky, with everything
built on it still standing. The ending puts the last block back on the roof.

**What Keld makes from what was dug.** Keld, the first morning: "Bring me what you dig, and I'll make you better than
that pick." What she makes goes into the deck as a card. Her raises improve a card a tier at a time.

| What was dug | What Keld makes |
|---|---|
| Ore: bluesilver, lake-iron, roots-metal | edges (picks, mattocks, chisels: tools that cut and dig); a tier on a card, up to that ore's tier |
| Lampstone | lights (a Lampstone set down in a fight); False Dawn, a lampstone made to break |
| Stone | walls, props, hones and cairns, the things that stand in a fight; stock toward what is built on the house |

There is no recipe grid and no typed list of parts (LN3).

### 6.3 What the player carries, and what can be lost

- **Carried between fights.** Health; the deck; the pack (ore, stone, lampstone and bread); coin; keepsakes; what is
  built on the house; the act's tunnels, which are the player's own map; in Act 3, the keystone and the keepers' things.
- **What can be lost.** Health, and the run when it reaches nothing (L42). The pack is never taken: a haul is progress,
  and taking it breaks L62. The roof is taken in a cutscene and given back in the ending; it is story, not a rule.

### 6.4 How this differs from the first game's lead board and from Spire's map

| | Four Dollars' lead board | Spire's map | This run layer |
|---|---|---|---|
| What appears | One new lead a day, at random | The whole act's graph at once | Nothing appears: the ground is fixed for the act, and the lamp shows the cells beside your tunnels |
| What decays | Leads go cold | Nothing | Nothing |
| What a choice costs | Days | Nothing beyond the room | What you dig is heard, and later fights are heavier |
| How you move | Pick a lead | Up one node a floor; never back | Dig left, right or down from your tunnels; climb back up for nothing |
| Rest, upgrade, shop | The office and the city | Nodes on the map | Always at the house, up the shaft, never in the ground |
| What you build | Nothing | Nothing | The house, one thing an act, standing on the meadow |
| Who draws the map | The game | The game | You do. Its shape is the record of your run. |

## 7. The spine, the pool, and three runs

The spine is what every run sees, act by act (L15). The pool sits around it; Act 1's is the largest (16, 11, 8). Each
piece opens with a line that says what Wren finds and closes with a line that leads out (L111). A pool piece names only
people and things the spine has shown by its depth, or that it shows itself.

### 7.1 Act 1, *The Long Meadow*

**Spine.**

| Slot | Day | Scene | What it says |
|---|---|---|---|
| intro | 0 | *Nothing But a Pick* | Picture 1: "Wren comes into the valley with nothing. Nobody else lives here." Picture 2: "By dark she has a pick, a door, and a hole in the hill to sleep in." Then the run's opening choice: "There's time to make one more thing before dark": a stone wall, a lampstone, or a better pick (9, Spire row 2). *(the house)* |
| call | 0.5 | *You're Building on My Roof* | Picture 3: "That night the big rock in the hole on the hill climbs out, and a king climbs up behind it." The King: "You're building on my roof." "His things come up out of the ground behind him and start down the hill." *(night; the King's want)* |
| cold open (one of three) | 1 | *Wolves at the Door* / *Walking Rocks* / *Under the Floor* | Opens: "Wolves come down off the hill after him, straight for your door." / "The rocks in the meadow get up and walk toward your light." / "Something is digging up through the floor of your house." Closes: "The last of them runs back up to the hole." / "They fall apart in front of your door." / "You fill the hole with stone and sit on it till morning." |
| office | 1.5 | *The First Morning* | "In the morning an old woman comes down off the hill with a hammer on her belt." Keld: "You held the night. Nobody's done that here since I was a girl." "That big rock in the hole on the hill climbed out last night and flattened my cottage. Forty years it stood." "We call it the Great Tor. It's the King's, like all of them." "Bring me what you dig, and I'll make you better than that pick." "Keep a light by you. Past it, you can't see what's coming." "If you've stone to spare, we can build onto this place." *(the Tor serves the King; it flattened Keld's cottage)* |
| office | 1.8 | *A Mule at the Door* | "A woman leads a loaded mule down the road and stops at your door." Keld: "That's Tansy. She'll sell to anyone still standing." Tansy: "Never build next to a rock you don't remember." |
| midpoint | 6 | *An Old Tunnel* | Opens: "Your pick breaks into an old tunnel with a lamp still lit in it." Marl: "Fifty years I've dug under this meadow, and you're the first company I've had." "Under this meadow are caves, and under the caves is his country." "The Great Tor stands in the hole all day, like a plug." "Down here it's always night." A fight. Closes: "Marl points down the tunnel, toward the hole." *(the Old Country)* |
| late | 10 | *The Bottom of the Hole* | Opens: "The bottom of the hole. Rocks stand guard round something much bigger." A fight. Closes, Wren: "I can hear it breathing." |
| boss | 12 | *The Great Tor* | Opens: "The Great Tor fills the hole. This is what flattened Keld's cottage." Wren: "You're not doing that to mine." The Tor: "Nothing stands on the King's roof." Closes: "It cracks down the middle." |
| cutscene | 13 | *Rubble* | Section 8. |

**Pool** (16 pieces). Every optional step pays at once (B 5.14). An elite pays a keepsake.

| Piece | Day | Kind | Opens | Closes | Optional step, and what it pays |
|---|---|---|---|---|---|
| *The Lone Rock* | 2 | fight (a risen stone) | "There's a rock in the field that wasn't there yesterday." | "It falls apart into good square stone." | Haul the stone home: a card |
| *More Rocks* | 3 | follow-up of *The Lone Rock*, fight | "This morning there are three more rocks in the field, all facing your house." | "Three heaps of stone. Tansy will buy some of that." | Sell her the stone: coin |
| *The Wild Flock* | 2 | fight (night wolves) | "Wild sheep on the meadow, and wolves have come up out of the hole after them." | "The sheep follow you home." | Pen them by the house: healing |
| *The Orchard* | 2 | fight (diggers) | "An old orchard gone wild. Something is digging under the trees." | "The digging stops. The apples are ripe." | Fill your pack: healing |
| *A Cave in the Hill* | 3 | fight | "Your pick breaks into a cave, and something in there stops moving." | "The cave goes back further than your light." | Light the back of it: a card |
| *Bluesilver* | 3 | fight (risen stones, come to the ringing) | "Your pick rings on bluesilver, loud enough for the whole hill to hear." | "The rocks that came for the noise lie in pieces. The vein is yours." | Dig out the whole vein: coin |
| *Keld's Cottage* | 4 | no fight | "Keld's cottage, flat to the ground, with one footprint across it as long as a cart." | "Under the stones is her old anvil, still in one piece." | Carry the anvil home: a card |
| *Caught Out* | 4 | fight | "A tinker sits up a tree with his pack, and the night's things are waiting underneath." | The tinker: "Light a lamp before you dig. They come to the sound." | Walk him to your door: coin |
| *The Stone Ring* | 4 | elite | "Seven rocks stand in a ring on the hill, and tonight they're all facing in." | "The ring is broken. The hill sounds quieter." | — |
| *The Burrow* | 5 | fight (diggers) | "The ground under your tunnel is hollow. Something has been digging toward your house." | "Their tunnel runs back down, toward the hole." | Follow it a way: a tip |
| *The Old Well* | 5 | no fight | "An old well in the meadow, its rope long gone." | "At the bottom, somebody's savings in a tin." | Climb down for it: coin |
| *Night Wolves* | 6 | fight | "A pack of wolves has come up out of the hole. They're thin, and they've smelled your bread." | "The rest run back down the hole." | — |
| *Marl's Old Diggings* | 7 | fight | "Marl's old tunnels, propped with timber. Something is chewing the props." | "His marks on the wall point deeper." | Read his marks: a tip |
| *A Lampstone Seam* | 8 | no fight | "A seam of lampstone in the rock, glowing faintly, and two rocks frozen half out of the wall beside it." | "You chip the lampstone out. The rocks don't move." | Take the whole seam: a card |
| *The King's Diggers* | 8 | elite | "Diggers as big as a cart, coming up the hole in a line." | "They pile up in the hole. The rest turn back." | — |
| *Tansy's Mule* | 9 | fight | "Tansy's mule has run off down your tunnel, and something has it cornered." | Tansy: "That mule owes you. So do I." | Lead it home: coin |

**Links (L14).** *The Lone Rock* leads to *More Rocks*. *Keld's Cottage* is the harm the spine names, seen. *The
Burrow* and *The King's Diggers* both point at the hole, where the boss is. *Caught Out* says why digging brings them,
in a stranger's words. Each reads alone.

### 7.2 Act 2, *The King's Stair*

**Spine.**

| Slot | Day | Scene | What it says |
|---|---|---|---|
| cutscene | 0 | *The Caves* | Section 8. |
| call | 0.5 | *The Mason* | Opens: "Far down the stair, something huge sets one stone on another." Marl: "That's the King's mason. He's building it up to us." "It starts at a door in the floor, right at the bottom. That door's the only way into his country." Wren: "Then I'm going down his stair." *(the Mason serves the King; the door)* |
| cold open (one of three) | 1 | *Crawlers* / *The Stair Crew* / *Out of the Lake* | Opens: "Blind crawlers come down the cave wall toward your light." / "The Mason's crew is hauling stone up the stair, and they've seen you." / "Things with no eyes climb out of the lake." Closes: "They drop off the wall one by one." / "The stone they were hauling rolls back down the stair." / "They slide back under the water." |
| office | 1.5 | *Home, Built Up* | The house on the meadow in daylight. Keld: "Lake-iron. Better than anything we've got up here." Marl, up for bread: "Down there, things are starving in the dark. Put a light on them and they calm down." Tansy: "Shelves would let me bring more down." Keld: "There's room on the house for one more thing. You choose." |
| midpoint | 6 | *Marl's Lamp* | Opens: "Marl's lamp sits on the stair, still lit. Marl is gone." A fight with the Mason's crew. Closes, chalked on a step in Marl's hand: "The Mason's taking me down. He wants me to read him a way up." *(the Mason took Marl)* |
| late | 10 | *The Foot of the Stair* | Opens: "The stair ends at a door set flat in the floor." A fight. Closes: "Under the door, something knocks, slow and patient." |
| boss | 12 | *The Mason* | Opens: "The Mason stands on the door. Marl is tied up on the stair behind him." The Mason: "Every stair I build goes up. This one goes up to your house." Wren: "Let Marl go." Closes: "He falls down his own stair." |
| cutscene | 13 | *The Door* | Section 8. |

**Pool** (11 pieces).

| Piece | Day | Kind | Opens | Closes | Optional step, and what it pays |
|---|---|---|---|---|---|
| *The Still Lake* | 2 | fight (lake things) | "An underground lake, flat as glass. Something big moves under it." | "The water goes still again." | Fill your flasks: healing |
| *Glow Moss* | 2 | fight (crawlers) | "A cave furred with moss that glows blue-green. Blind crawlers are grazing on it." | "The moss glows on without them." | Scrape some off for the house: a card |
| *The Horn-blower* | 3 | fight | "One of the King's horn-blowers has come up the stair to call his folk up." | "He drops his horn." | Take his horn: a piece of the kit (the horn), carried into Act 3 |
| *The Ravine* | 3 | fight | "A crack in the cave floor, deeper than your light. Things are climbing its walls toward you." | "They fall back into the dark." | Prop a bridge across: a card |
| *Lake-iron* | 4 | fight (things come to the ringing) | "Lake-iron along the shore, and your pick rings on it." | "Whatever heard you is in pieces. The iron is yours." | Dig the whole bed: coin |
| *The Scaffold* | 4 | fight (the Mason's crew) | "Scaffolding up the cave wall, and the Mason's crew hauling stone up it." | "The scaffold comes down. The stair won't grow tonight." | Take their good tools: a card |
| *Marl's Chalk* | 5 | no fight | "Marl's chalk on the wall: an arrow pointing down, and under it, 'Older than anything up top.'" | "The stone under the chalk is as cold as ice." | Read the rest of his marks: a tip |
| *A Pocket of Crystals* | 5 | no fight | "Your pick opens a pocket of crystals no bigger than your fist." | "They ring like glass when you touch them." | Pry them out: coin |
| *The Thing in the Lake* | 6 | elite | "The thing under the lake comes up onto the shore." | "It slides back in and doesn't come up again." | — |
| *An Old Camp* | 7 | no fight | "Somebody camped here once: a bedroll, a cold pan, a lamp gone out." | "Wrapped in the bedroll is a loaf in a tin, still good." | Eat it: healing |
| *The Mason's Foreman* | 8 | elite | "The Mason's foreman, with a hammer as big as you are." | "He drops the hammer and runs for the stair." | — |

**Links.** *The Horn-blower* can carry a piece into Act 3. *Marl's Chalk* is what he wrote on his way down, so it
reads the same before or after the Mason takes him; no pool piece of Act 2 has Marl in it. *The Scaffold* and *The Mason's Foreman* are the stair's builders, met on
the way down to their master.

### 7.3 Act 3, *The Old Country*

**Spine.**

| Slot | Day | Scene | What it says |
|---|---|---|---|
| cutscene | 0 | *No Roof* | Section 8. *(the King's things took the roof)* |
| call | 0.5 | *The King's Hall* | Opens: "Far off under the stone sky, the King sits in his hall with his keepers round him." The King, his voice carrying: "That up there was my sky, and you've built all over it." Marl: "He won't fight you on his own." |
| cold open (one of three) | 1 | *The Stone Wood* / *His Folk* / *Lamp-eaters* | Opens: "A wood of stone trees, and things standing very still between them." / "The King's folk come out of their doors to meet you." / "Things that eat light come for your lamp." Closes: "They break the way the trees would." / "The rest go back in and shut their doors." / "Your lamp is still lit. Just." |
| office | 1.5 | *No Roof Yet* | The house in daylight, open to the sky. Keld: "No roof till he's done. There's still room for one more thing." Tansy: "I've never sold so much lampstone in my life." Marl: "Down there you can't tell what anything will do till it's lit." |
| midpoint | 6 | *The Keystone* | Opens: "Marl finds a stone cut to fit a door, lying in the road." Marl: "That door's been open longer than the meadow's been green. This shuts it." Wren takes it. "His folk come for the stone." A fight. Closes: "You carry it on with you." *(the keystone)* |
| late | 10 | *The King's Gate* | Opens: "His folk stand in rows in front of his hall." A fight. Closes: "Behind the rows, the King gets up." |
| boss | 12 | *The King* | Opens: "The King stands in his hall and calls his folk up in rows in front of him. His things took the roof off your house." The King: "Every night I'll come up, until there's nothing left on my roof." Wren: "You took my roof. I'm shutting your door." Then one line for each keeper's thing the kit holds, and one if Keld and Marl topped it up (7.4). Closes: "He goes down on one knee." |
| ending | 13 | *The Last Block* | Section 8. |

**Pool** (8 pieces). Four keepers can be beaten here: two in rooms, two as elites (7.4).

| Piece | Day | Kind | Opens | Closes | Optional step, or what it gives |
|---|---|---|---|---|---|
| *The Menders' Yard* | 2 | fight (menders) | "The King's menders, mixing mortar in a yard of cut stone." | "They drop their bucket and run." | gives the menders' bucket |
| *A Laid Table* | 3 | no fight | "An open door in the Old Country, and inside, a table laid for people long gone." | "On the wall hangs a painting of a blue sky." | Set the chairs straight: a tip |
| *The Horn Hall* | 4 | fight (horn-blowers) | "A hall of horn-blowers, practising the King's call." | "One horn is left lying on the floor." | gives a horn |
| *The Lamp-thief* | 4 | elite | "A thief with a sack on its back, glowing through the cloth." | "The sack is full of every light it ever stole." | gives the lamp-thief's sack, always |
| *A Dry Fountain* | 5 | fight (the King's folk) | "A fountain in an old square, dry for longer than anyone remembers." | "You dig under it, and water comes up." | Drink: healing |
| *The Low Sky* | 5 | no fight | "Here the stone sky comes down low enough to touch." | "The stars in it are ore, and your pick can reach one." | Dig it out: coin |
| *The Shield-bearer* | 7 | elite | "The King's shield-bearer, behind a shield as tall as a door." | "The shield falls flat, and it's yours." | gives the shield, always |
| *Stone Hounds* | 8 | fight | "Hounds of stone, let out of the King's kennels." | "They lie down and are only stone again." | Look in the kennels: a card |

### 7.4 The collectible: the King's keepers

- **What they are.** The King does not fight alone (Marl, *The King's Hall*). Four keepers help him: his **menders**
  patch him as he is hit; his **horn-blowers** bring more of his folk when he calls; his **lamp-thief** keeps his hall
  dark; his **shield-bearer** stands in front of him. Beat a keeper on the way and you take its thing: the menders'
  bucket, a horn, the thief's sack of lights, the shield. Each is one object, drawn in code. This is the genre's
  "break the last boss's helpers first" (research section 9), in this world's shape.
- **The fixed piece.** The keystone, found at Act 3's midpoint on every run. It is what the ending sets in the King's
  door.
- **The dealing rule.** The kit holds the keystone and at most four others, one of each kind (cap 4). *The Horn-blower*
  (Act 2) can carry a horn in. In Act 3, *The Menders' Yard* and *The Horn Hall* give their thing when the kit lacks that
  kind; *The Lamp-thief* and *The Shield-bearer* always give theirs. If the kit holds none when Wren reaches the King,
  Keld and Marl have come down behind her and dealt with one keeper (floor 1). So every run ends with two to five
  pieces, the keystone counted.
- **Why a keeper left standing fights (LN54).** The balance read found every run reaching the last boss with the whole
  kit, so none of his moves was ever live. Here the kit takes off only what the keepers do. The King's own moves (his
  call that brings his folk up in rows, his blows) stay live on every run. A keeper Wren never beat is beside him at the
  end. Cap 4 lets a thorough run beat all four keepers; the floor is 1, not round 2's 2, so a thin run is a real and
  harder fight. Whether keepers are fighters in the room or parts of his moves is A4's; the story holds either.
- **Not yet measured.** The dealing rule above is the lint's (`packages/lint/src/story/collectible.ts`). It has not
  been played on this draft's pool; the synthesis runs it on the bible (section 13).

**What each keeper's thing does at the last fight.** The story's lines are fixed; what each takes off, in numbers, is
T3's and A4's. These are the same four jobs the content already gives the kit, renamed (13).

| Kind | The line at the fight, when the kit holds it | What it takes off his side | The content's kit now |
|---|---|---|---|
| keystone (every run) | — (the ending sets it) | — | the pin |
| bucket | "You've got his menders' bucket. Nobody patches him today." | his mending | dew |
| horn | "You've got his horn. Fewer come when he calls." | the extra folk the horn-blowers bring; never his own call | song |
| sack | "You open the thief's sack, and every light it ever stole spills out. Now you can see what they'll do." | the dark of his hall: every foe is lit | colour |
| shield | "His shield-bearer's shield is on your arm. Nobody stands in front of him now." | the guard in front of him | warmth |
| topped up | "Keld and Marl came down behind you. They dealt with one of his keepers." | the first kind the kit lacks | the floor |

**Why the path is always the right one.** At the end each thing Wren took hangs on the house (section 8). Two runs
with different kits end on different houses. A run that took nothing still ends with the keystone set and the roof
back on.

### 7.5 No genre turn

Defaults 2 and 7 (a genre turn named on the spine, teased with hints in every act) are dropped. The owner asked for
the sandbox itself and a story that shrinks to a line (LN48). A turn and its hints need story text in every act, which
is what he asked to cut. The one surprise the story keeps is a picture, not a reveal: at Act 2's close the door opens
on a whole country under a sky of stone, and Marl, who wanted to see it all his life, says "Look at that. That was their
sky."

### 7.6 Three runs, as players would tell them

**A careful run, on Regular.** "I came into this empty valley with nothing and dug a hole in a hill to sleep in. That
night a huge king climbed out of a hole on the hill and said I was building on his roof, and wolves came at my door. In
the morning an old smith, Keld, turned up: the big rock from that hole had flattened her cottage. I built a larder
first. I dug sideways a lot: wild sheep, an orchard, a ring of standing rocks that turned out to be monsters. I found an
old digger, Marl, living in a tunnel, and then I broke the Great Tor into blocks. Under it were caves with a giant
half-built stair. The King's mason took Marl, so I went down the stair, beat the Mason on a door in the floor, and
opened it. There's a whole country under there, with a stone sky. That night they came up and tore my roof off. Down
there I got the menders' bucket, the thief's sack of lights and the shield. He kept calling rows of his guys, but I
could see everything they were going to do. I set the keystone in his door and put the last block on my roof. His
shield's by my bed."

**A fast run, on Hard.** "Went straight down. Something dug up through my floor the first night. A bluesilver vein
brought every rock on the hill at me. The Great Tor nearly had me. In the caves I killed a horn-blower and kept his
horn. In the Old Country I only beat the shield-bearer. Hardest fight of the run: his menders kept patching him and I
couldn't see what anyone was doing, but fewer of his guys turned up. Same ending. His horn's over my door."

**A thin run.** "First night the rocks in the meadow walked at me. Tansy's mule ran off down my tunnel and I got it
back. I skipped most of the caves and found nothing in the Old Country before his hall, so Keld and Marl came down and
took care of one of his keepers for me. Still a brutal fight. Keystone in, roof on, and nothing came up that night."

Each telling holds together. None needs a piece another run had, and the spine gives each the same story: the house,
the King, the Tor, the stair, the door, the roof, the keystone.

## 8. The intro, the seams and the ending

**The intro: three pictures (LN47, LN48).** The spine's first two scenes are the run's introduction, drawn by the
shell over a new run (L109, LN33). Each is a picture with a sentence or two under it, in the words of section 7.1:

1. Wren alone on a green meadow in the morning, with nothing in her hands: a river, woods, and a hill with a hole in
   it and a crag standing in the hole. "Wren comes into the valley with nothing. Nobody else lives here."
2. Dusk: a felled tree, a stone pick, and a door in the foot of the hill with a lampstone glowing beside it. "By dark she
   has a pick, a door, and a hole in the hill to sleep in."
3. Night: the crag has climbed out of the hole, and a crowned king is climbing up behind it, looking down at the little
   door. Things are coming up out of the ground behind him. "That night the big rock in the hole on the hill climbs
   out, and a king climbs up behind it." The King: "You're building on my roof."

The opening choice comes between pictures 2 and 3, and the first fight straight after picture 3. Nothing else is said
before the first card is laid.

**Each seam** plays in this order: the boss's close, the rewards, a closing cutscene, a heal (full on Regular, near-full
on Hard; A6 sets the share), an act card, an opening cutscene, then the house. No fight comes before the house (B 5.14,
DESIGN 6.3). Each cutscene is one picture with its lines under it (LN47: each act's end gets a picture), and each is 48
words or fewer with its act card.

**Between Acts 1 and 2: closing, *Rubble*** (28 words). The picture: Wren among the Tor's blocks, looking down a hole
that goes on into the dark.

1. The Great Tor falls apart into blocks.
2. Under where it stood, the hole goes on down into the dark.
3. Marl: "Caves first, then his country. Bring plenty of light."

**Act card:** *Act Two: The King's Stair*

**Opening, *The Caves*** (37 words with the card). The picture: a cave too big for the lamp, and a stair winding up
through it, unfinished at the top.

1. Under the meadow is a cave so big your light can't find the far side.
2. A stair winds up through it, half built.
3. Marl: "That's coming up under the meadow. Under your house."

**Between Acts 2 and 3: closing, *The Door*** (30 words). The picture: looking down through the open door onto a
country under a stone sky, its ore glinting like stars.

1. Wren cuts Marl loose.
2. Under the door lies a whole country, under a sky of stone.
3. Ore glints in that sky like stars.
4. Marl: "Look at that. That was their sky."

**Act card:** *Act Three: The Old Country*

**Opening, *No Roof*** (31 words with the card). The picture: the house in the morning, its roof gone, Keld at the
cellar door with her hammer.

1. That night his things came up through the open door.
2. By morning the house had no roof.
3. Keld: "We held the cellar. Now go and get him."

**The ending, *The Last Block*.** The picture is the house on the meadow in the morning, built in blocks, with what
the run built on it and what the run took from the keepers. The fixed panels:

1. Wren climbs back up the King's stair with the keystone.
2. She sets it in his door, and it fits.
3. Under the door, the knocking stops.
4. Up top, Keld has the mortar mixed.
5. The last block goes on the roof.

Then one panel for each keeper's thing the kit held, each seen on the house:

- bucket: "The menders' bucket sits by the step."
- horn: "His horn hangs over the door."
- sack: "The thief's sack of lights hangs from the rafters."
- shield: "His shield leans by the bunk."

Then Marl: "Plenty of country left down there." And the last: "That night, nothing comes up out of the ground."

Marl's line is the genre's credits that leave the world going on (parity row 16). The last line pays the hook: the
nights were the King's, and they stop.

## 9. The screen list against both parity tables

Every line is marked **ours**, **changed** (with how), or **absent** (with the reason), as DESIGN 6.6 asks. The marks
replace round 2's in `yard/games/delve/bible/screens.json`; the synthesis writes them.

**Slay the Spire's fifteen** (`yard/harness/reference/parity.json`).

| # | Screen | Mark |
|---|---|---|
| 1 | Title and character select | **changed.** One protagonist, Wren, so no character select. Regular or Hard (L50), continue, and the run's seed. |
| 2 | Neow (run start) | **changed.** Before the first night, "there's time to make one more thing": a stone wall, a lampstone, or a better pick. Some carry a cost. No blessing-giver. |
| 3 | Map | **changed.** Wren's own shaft and tunnels (section 6): a cross-section of blocks from the house down to the act's layer. Three ways on from her tunnels, the rock elsewhere shut; a lit cell shows what is in it; the harder way is marked with what it pays. No legend of room icons. |
| 4 | Top bar (every screen) | **ours.** Health, coin, the pack (ore, stone, lampstone, bread), keepsakes, the act and the depth. Spire's potion belt becomes bread and lampstone in the pack; whether either is used in a fight is T3's. |
| 5 | Combat | **ours.** The turn is T3's course. Intents are shown unless the place's dark hides them (5.3), there is no timer (L75), and the fight is a night: on the meadow or underground. |
| 6 | Card reward | **ours.** Pick one or skip; the raised face can be seen; a rarity mark; a boss offers only rares, and the chance of a rare rises until one is seen (B 5.14). |
| 7 | Combat rewards | **ours.** Coin, ore, bread, a keepsake and a card reward, each taken or left. |
| 8 | Rest site | **changed.** Rest is the house's bunk and eats bread. Making and raising are Keld's forge and cost what was dug; each shows the result before it is taken and can be cancelled (L118). Once an act, one thing is built on the house (6.2). None is a place in the ground. |
| 9 | Merchant | **changed.** Tansy, at the house's door. Looking and leaving are free, and she removes cards. Her stock changes by act. |
| 10 | Event (? room) | **changed.** Caves, finds and people in the ground: the pool pieces of section 7, each with an optional step that pays. |
| 11 | Treasure | **changed.** Veins, seams and caches in the ground, taken or left. A vein is louder than plain ground (6.1). |
| 12 | Boss relic choice | **ours.** After each boss, one of three keepsakes, or none. |
| 13 | Deck view | **ours.** |
| 14 | Death and victory | **ours, in our words.** Death names what took Wren and the depth she reached. Victory is *The Last Block*, the house built from the run, then the run's summary. |
| 15 | Run history and compendium | **ours.** Every run is recorded (B 5.13) and can be replayed by act and depth. The wiki is the compendium. |

**The founder's seventeen** (`docs/yard/delve/research/parity.json`).

| # | Screen | Mark |
|---|---|---|
| 1 | Starting a world | **changed.** Difficulty and a seed to share. Death always ends the run, so there is no one-life switch. No world type. |
| 2 | First-time hints | **ours.** Hints inside the first dig and the first fight. Each goes when done and never shows again on that device. |
| 3 | The world, with its bar and meters | **changed.** Health, bread, ore and coin stay on screen. No clock: the time is the place. Home is shown by day, and every fight is a night, on the meadow or underground. The noise of the act shows as what comes out of the dark, never as a number. |
| 4 | Inventory and its small grid | **changed.** The deck and the pack, read at a glance from the house. No crafting grid: a typed recipe is Four Dollars' symbols again (LN3). |
| 5 | Crafting table and recipe book | **changed.** Keld's forge lists everything she can make now (edges, lights, walls, props: 6.2) and every raise, greys out what is short of material, says what is missing, and shows the result before it is taken. No grid and no recipe shape. |
| 6 | Furnace | **absent as a screen; its job is kept.** Smelting time and fuel need a clock between digs, and there is none (L75). Ore goes straight to the forge. A furnace's job in a fight, improving the thing beside it, is the hone. |
| 7 | A chest | **absent.** Nothing carried is ever lost (6.3), so no safe store is needed. The house holds everything. |
| 8 | Sleeping and the night | **changed.** No bed skips a night: underground it is always night, and the first night comes to the house and is fought. The need behind the bed (stop, be safe, a place a run comes back to) is the house's bunk. |
| 9 | Death and respawn | **changed.** Death ends the run (L42), and the screen names what took Wren. No respawn, and no run back to dropped things. |
| 10 | Goals screen | **absent.** The first night names the goal: the King is below. Depth shows the way, and the spine answers "what now?" |
| 11 | The map | **ours.** As the founder's map is filled by walking, this one is filled by digging. It shows only what the lamp reached, records where things are, and is the run layer itself. |
| 12 | Enchanting | **absent.** A half-seen gamble on power breaks look-before-spending (L118, B 5.9). Every raise is shown whole. |
| 13 | The anvil | **changed.** The forge raises one card at a time and shows the result and its price before it is taken. Whether the price rises with each use is A3's. |
| 14 | Trading | **changed.** Tansy's counter at the door, in one currency, coin. Her stock changes by act. No ranks. |
| 15 | Smithing: the ladder's top step | **ours, in our words.** In Act 3 Keld raises a forged card to roots-metal, found only in the Old Country's stone sky. The card keeps its raises. This is the spike's jump (LN10). |
| 16 | Winning: the closing text and credits | **ours.** *The Last Block*, then the credits, then the title. Marl's "Plenty of country left down there" keeps the world going on. |
| 17 | Pause and statistics | **ours.** Pause, and the run's counts: blocks dug, fights, nights held, keepers beaten, the deepest row. |

## 10. Every proper name, checked

Each name was checked against research.md's "Belongs to one game" list and the first game's own list. New names were
searched on the web on 2026-12-10. Names carried from round 2 were checked there on 2026-12-08.

| Name | What it is | Result |
|---|---|---|
| *The King Below* | the title | Clear (section 2). |
| *Roofbreaker*, *Kingsroof* | the titles not picked | Section 2. |
| Wren | the player | Carried. Not on either list. |
| the King | the villain | A plain word. Not the Arch-Illager, Malroth, Hargon, the Dragonlord, the Monarch (Kingdom) or "the King under the Mountain" (Tolkien's phrase; the itch.io and Steam games of that name). |
| Keld, Tansy, Marl | the smith, the trader, the old digger | Carried. Clear. |
| the Great Tor | Act 1's boss | Carried. Clear; not "the Sleeper". |
| the Mason | Act 2's boss | A plain word. Minecraft Legends' Firsts include one "of Brick"; no Mason on any list. |
| the Long Meadow | Act 1's place | No work of that name (searched). A plain phrase. |
| the King's Stair | Act 2's way down | A plain phrase. |
| the Old Country | Act 3's place | A common phrase for a homeland. No game of that name (searched). Not Core Keeper's centre, not the Underdark, not "the Underland". |
| the hole | the sinkhole on the hill | a plain word |
| the house | the home and the hook's object | a plain word; no other building is called a house (Keld's is a cottage, the King's a hall) |
| risen stones, night wolves, diggers | Act 1's night things | Carried and plain. Not the founder's zombie, skeleton, spider or bursting stalker; not Don't Starve's hounds. "Wolf" is the founder's tamed animal's kind and generic; these are the King's, and drawn our own way. |
| crawlers, lake things, the Mason's crew, the horn-blower, the foreman | Act 2's | plain words; not Glyphids, Cavelings or Terrabors |
| the King's folk, menders, horn-blowers, the lamp-thief, the shield-bearer, stone hounds, lamp-eaters | Act 3's | plain words. Not "the Host" (Minecraft Legends), "the Household" (round 2), "the Greed" (Kingdom). |
| keystone | the fixed piece | a plain word |
| the menders' bucket, the horn, the thief's sack, the shield | the kit | plain words. A horn calling an army is every war story's; not the raid bell. |
| lampstone | the world's light | Carried (LN14). Not glowstone: a pale green-white stone in seams, never a yellow glowing block. |
| False Dawn | a lampstone made to break (a card, proposed) | A plain phrase. Chosen over "Daybreak", a Destiny 2 super. |
| drystone wall, cairn, hone, prop | built things in a fight | Carried. "Hone" is kept over "whetstone" (Backpack Hero). |
| wood, stone, bluesilver, lake-iron, roots-metal | the ladder (proposed) | Bluesilver and roots-metal carried. "Lake iron" is no game's ore (searched); "starmetal" was dropped as New World's tier-4 ore. Wood and stone are the genre's generic kinds; the order wood, stone, iron, gold, diamond, netherite and its colours are not used. |
| the lampstone lantern, the larder, the workbench, Tansy's shelves | built on the house | Carried. Plain words. |

**Overlap with Four Dollars** (finding 14). No line of story uses colliery, scrip, union, flood, coal, company,
strike, sluice, black water, mayor, rally or shift. No case, lead, symbol, hunch or ritual. No mirror and no occult
turn.

**Overlap with the yard's other game** (the brief: "write no story another game of this yard has spent"). *beast* is a
comedy-horror of containment and cages. Nothing here is caged or contained.

## 11. Decided here

**The defaults of method (DESIGN 6.2).**

| # | Default | Taken | How |
|---|---|---|---|
| 2 | A genre turn named on the spine | **no** | LN48: the story shrinks to a line. A turn needs story text in every act (7.5). |
| 3 | Each boss's reason felt before the fight | yes | Keld's cottage (Act 1, day 1.5), Marl taken (Act 2, day 6), Wren's roof (Act 3, day 0), each on the spine before the fight. |
| 4 | One villain behind every act | yes | The Great Tor and the Mason each serve the King, said on the spine. |
| 5 | Recurring people with wants and placed lines | yes | Section 4. Every cast line plays once, and nobody speaks after leaving. |
| 6 | A collectible that makes the path the right one | yes | The keepers' things (7.4): 2 to 5 with the keystone; not yet simulated. |
| 7 | The turn teased, never sprung | **no** | No turn (default 2). |
| 8 | Cutscenes at each seam, a near-full heal, no forced fight | yes | Section 8. |
| 10 | An optional step pays | yes, in BRIEF 5.14's form | Every optional step pays at once: coin, healing, a card, a tip or a piece. |
| 11 | One object carries the hook | yes | The house: built in the second picture, standing at each seam, its roof taken at Act 3's opening and put back in the last panel. |
| 12 | Refrains once a speaker | yes | Each person's line plays in one scene only. |

**Choices the owner might have been asked about.** Each can be undone; the last column says how.

| Choice | Alternative | Why this one | How to overrule it |
|---|---|---|---|
| A king under the ground, met on the first night, as the villain | No villain: the founder's own shape, a sandbox with a last boss | BRIEF 5.14 asks for one villain met early; the genre's reviewers found the founder's goal thin; LN48 lets the story shrink to a line, and here it is one | Drop `spine.villain` and the ties; the bosses stand alone, and the King is the last boss with no call scene |
| The story is a line and pictures; seven people | Round 2's ten people and a scene before every fight | LN48 ("the tale goes or shrinks to a line"), LN47 (two or three pictured screens) | Add people in the pool; the spine holds |
| Act 1 is a green meadow and its hill | Round 2's frost-white fell | The genre's first day is grass, trees and a first night (genre.md section 2); the owner asked for vibrancy and for the block-world game he named | One row of 5.2; T6's palette |
| Home by day, fights by night | One night for the whole run (round 2); a day count on the run layer (fork F4) | "Last the night" is the owner's verb (LN48). A day count is a clock (L75). Underground is always night (genre.md section 6), so every fight is a night without a counter | A1 adds a night between outings if T5 shows it pays |
| Drop the genre turn (defaults 2 and 7) | Keep one: the King's folk were the Old Country's people | LN48: little story; a turn costs hints in every act | Add a turn fact and hints, and set `spine.turn` |
| The kit is the King's keepers' things: cap 4, floor 1 | Round 2's pieces of the morning, cap 3, floor 2 | The sun is gone (LN48); LN54 found every run reaching him with the whole kit and none of his moves live; the genre's "break the helpers first" | A4 sets numbers; LN54's option (one piece given up, chosen by the player) can sit at *The King's Gate* |
| His things take the house's roof at Act 3's opening | The King harms Tansy or Keld | It is the hook paid in full, and the last panel gives it back with the roof's last block | Cut panel 2 of *No Roof* and the roof lines; the King's harm becomes Keld's cottage, said again |
| The ending shuts the King under with the keystone | He is killed; or he is given a door to the sky | His fear is his end; the last block placed is the game's own verb; nothing is killed on screen | Rewrite *The Last Block*'s panels 1 to 3 |
| Cast names carried (Wren, Keld, Tansy, Marl, the Great Tor) | All new names | The owner faulted the sun tale, not the people; the code and pictures already name them | New names are strings in the bible |
| The ladder: wood, stone, bluesilver, lake-iron, roots-metal | Round 2's slate and salt-iron | The genre's first two tiers are wood and stone (genre.md section 4); the Salt is gone | A3 renames tiers |

## 12. The voice page, proposed

The synthesis writes `docs/yard/delve/words/VOICE.md` (WORDS.md, LN41). This draft proposes its section:

```
## Period and trade

A wild valley in a world of blocks, with no period of our own: a lone builder, an old smith, a trader with a mule,
and a digger who has lived in his own tunnels for fifty years. They talk like people who dig and build by hand.

- lode, vein
- prop
- mortar, keystone
- tinker
```

How the people talk. Plain and short, the way people who work with their hands talk. Keld is blunt and kind. Tansy
sells. Marl has been alone a long time and talks to the stone. The King speaks slowly and never says more than one
thing. Nobody makes speeches. Right: "Bring me what you dig, and I'll make you better than that pick." Wrong: "Ore is
promise; the forge is its keeping."

Before the page is written, each listed word is checked against the game's controls: a word on a button or label is
left off the list (WORDS.md, "A game's voice").

## 13. Left for later stages

- **T3, names only (LN48, LN50).** The rules stand. Cards and terms take this world's names:

  | In the rules now | This world's name |
  |---|---|
  | the Fell, the Salt, the Noon Hall (the Roots) | the Long Meadow (and its hill), the King's Stair (the caves), the Old Country |
  | the splinter's light on the front foe | Wren's lamp |
  | night thing | night thing: everything that comes up out of the ground |
  | Pail of Daylight (taken from Stowe's people) | **False Dawn**: a lampstone made to break, made by Keld; night things freeze as they would at dawn; used up |
  | Lampstone, Drystone Wall, Cairn, Hone, Set a Prop | kept |
  | bare, slate, bluesilver, salt-iron, roots-metal | wood, stone, bluesilver, lake-iron, roots-metal |
  | the Hanging House; Amos's loaf each act | the house; Tansy brings a loaf down each act |
  | the Fell's foes (risen stones, wolves, bears, the Thaw, Noonmen) | risen stones, night wolves, diggers; elites the Stone Ring and the King's Diggers |
  | the Salt's (salt-eels, road-crawlers, the shell, the serpent, Maren's watch) | crawlers, lake things, the Mason's crew, the horn-blower; elites the Thing in the Lake and the Mason's Foreman |
  | the Hall's (the household, cage-tenders, the heat-hungry) | the King's folk, menders, horn-blowers, stone hounds, lamp-eaters; elites the Lamp-thief and the Shield-bearer |
  | the Great Tor, Maren, Aldous Stowe | the Great Tor, the Mason, the King |
  | the kit: the pin, dew, song, colour, warmth | the keystone, the bucket, the horn, the sack, the shield (7.4) |
  | Wolves at the Fold | Wolves at the Door |

  No card text names a place before a page has shown it (ask T7-lamp-place). The Long Meadow is on the first act card
  and the intro's first picture.
- **T3 and A4: the King acts (LN45, LN54).** He calls his folk up in rows every turn or two, and the row cuts through
  them; his keepers add mending, more folk, dark and a guard, each gone when beaten. The story fixes the kinds and the
  lines, not the numbers.
- **T6: the look (LN48).** The world and the figures are built of blocks, rendered from models. Ground colours by act:
  green, teal, violet; night on the meadow is blue, never near-black; the Old Country is lit by its ore-stars, never
  black. The King is the largest figure in the game, crowned with rough ore. The house is drawn in blocks with what was
  built on it and, in Act 3, with no roof. No orange metal and no flame-lit screen.
- **A1: the run layer (LN46).** The shaft from the house down, three ways on, the rock shut, the harder way marked with
  what it pays. The intro's three pictures replace the text intro (`client/intro.ts`).
- **G1: the pictures (LN47).** The intro's three, one for each seam's closing and opening, the ending's house with each
  keeper's thing, the cast, the bosses, each keeper, and the run page's ways down.
- **The synthesis.** The bible (`yard/games/delve/bible/story.ts`), `game.json`'s `title` and `hook`, `screens.json`,
  the voice page, and the lint run on the kit's dealing (7.4).
