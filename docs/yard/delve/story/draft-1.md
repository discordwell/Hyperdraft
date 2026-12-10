# The Night Flock: story draft 1 (the warm frame)

Stage T2 (story, cast and world) of the working id `delve`, round 3, draft 1, written blind on 2026-12-10. This round
runs because the owner sent the story back (LN48, BRIEF 5.25): the game is the block-world sandbox itself (gather,
dig, make, raise, last the night, go deeper for better ore), the folk tale of a buried sun goes or shrinks to a line,
and the figures and world are voxel-built. It replaces *The Buried Sun* (`synthesis.md` beside this file). It is not a
revision of it: section 11 says what was carried over and why.

The frame is research.md 4.1's warm one (LN13 gives it to this seat): a small place gets through its first hard
nights and, at the end, makes things right with the deep. The research's warm villain (an innkeeper who keeps the
miners' offerings) is not used: it echoes the Ragman's book, and LN8 bars a colliery story.

## On one page

- **The hook.** Every night an old shepherd whistles his hungry flock up out of the ground, and they eat whatever
  you've built.
- **Said to a friend, in ten words.** "Monsters come up every night and eat everything you build."
- **The title.** *The Night Flock*.
- **The villain.** The Shepherd: an old man of the deep, gentle-voiced and sorry, who will not stop. His flock grazed
  the deep bare, even the stones that lit it, so now he brings them up every night to graze the valley. He is met on
  the first night, standing at the edge of Wren's light.
- **The premise in three sentences (L14).** Wren comes down into an empty valley with a pick and a sack of seed to
  make a home. Every night an old shepherd whistles his flock up out of the ground, and they eat whatever stands:
  barley, fences, houses. To keep her house, Wren digs down after them, through the hill, the caves and the deep, for
  better ore and better tools, to the fold at the bottom where he keeps them.
- **The run.** Act 1, *The First Nights*: hold the valley through its first nights, dig down through the Fell, and
  bring Pip back from the Shepherd's dog. Act 2, *The Hollows*: go down into the caves the flock ate out, and silence
  the bell they follow. Act 3, *The Fold*: go to the bottom, stop the Shepherd's whistle, and light his dead lamp so
  the flock can graze below.
- **What it costs.** Every block dug is heard below, and a greedy dig brings heavier nights later in the act. A thin
  pack of seed makes the last fight harder. Amos loses his house and his field.

## 1. The hook

**One sentence.** Every night an old shepherd whistles his hungry flock up out of the ground, and they eat whatever
you've built.

**To a friend, in ten words.** "Monsters come up every night and eat everything you build." At more length: "Monsters
come up out of the ground every night and eat your house, so you dig down after them."

**Why this hook, after the owner's words.** He expected the sandbox: start with nothing, put a roof up before dark,
get through the night, dig for better ore, make better tools, go deeper. This hook is that loop with a reason under it,
and nothing else. The tale is one line, said once by the man who lives it: "They ate everything down there, even the
stones that gave us light." Every other line of the story is about a house, a field, a neighbour's boy and the next
night.

**Its stakes fit the tone.** The frame is warm, so the stakes are a home and the few people near it, not the world.
They are small and real: half your house gone on the first morning, a farmer's boy dragged down a hole, a neighbour's
house eaten in the night. The villain is not cruel. He is sorry about your house and he will not stop, because his
flock is hungry. That is a fight the player can feel and a man the player can pity.

**It carries the whole run.** Every verb of the theme has a reason in it, in this world's words (LN4):

| Verb | Why the player does it |
|---|---|
| Dig | The flock comes up from below; the only way to stop it is to go down. The ore is in the rock the flock could not eat. |
| Make | Better ore makes better tools, and better tools cut deeper and hit harder. Wren makes at her own bench; Keld forges metal at her anvil (6.2). |
| Raise | The flock eats what stands, so you raise walls in a fight and raise your house between fights, one thing an act. |
| Last the night | Every fight is a night. Up top the flock comes after dark; down in the ground it is always dark. Climbing home is always morning. |
| Go deeper | Each act is one layer down: the Fell, the Hollows, the Fold. Each boss stands between Wren and the layer below. |

**The hook's object** is Wren's sack of seed. She carries it into the valley in the first picture; the flock eats her
first row of it that night; at the end she shakes the last of it out over the deep's bare stone (default 11).

**How the warm frame is played straight.** A flock that eats houses could turn into a joke. It does not:

1. The flock is never cute. They are grey beasts with flat grinding teeth that chew stone, and they bite.
2. The Shepherd never winks. He is sorry and he is immovable.
3. Every loss is shown: half a house on the first morning, Pip taken, Amos's house and field gone in Act 2.
4. The last fight is fought in earnest. The Shepherd can win it.

**Three hooks weighed, one picked.**

| Hook | Why not |
|---|---|
| "Put a roof up before dark, then dig for better ore before the nights get worse." | The pure sandbox, with nobody behind the nights. No act ends on someone who must fall, and BRIEF 5.14 asks why we care about each boss. |
| "Something under the valley is eating it from below." | A force, not a person (DESIGN 6.2 rule 4's graph wants a villain with a want), and an eerie frame, not this seat's warm one. |
| **"Every night an old shepherd whistles his hungry flock up out of the ground, and they eat whatever you've built."** | Picked. The sandbox loop is the whole run, a person is behind it for a reason the player can pity, and the friend's version is ten words anyone would repeat. |

## 2. The title

Three titles, each searched on 2026-12-10 as a quoted phrase for games, films and books.

| Title | What the search found | Verdict |
|---|---|---|
| ***The Night Flock*** | No game, film or book of that title. Near it: *The Flock* (2015), a multiplayer horror game that has shut down, and *Night Book* (2021), an interactive film. | **The pick.** It says the hook in three words: a flock, and it comes at night. A friend can say it back. |
| *Nightfold* | No work of that title. Near it: *Nightfell*, a tabletop horror setting (2023). | Second. It sounds like a block game, but "fold" as a sheep pen is not a word every player knows. |
| *Stonefold* | No work of that title. Near it: *Stonetop* and *Stonesaga*, both tabletop games. | Third. Blocks and a pen in one word, but it says nothing about the night. |

**Neither the title nor the hook is in any identifier (LN12).** The manifest's `title` and `hook` fields are the only
places either is written for code. Every key in the bible names a role: `player`, `villain`, `boss-1`, `friend`,
`farmer`, `smith`, `trader`; facts are `villain.why`, `boss-1.harm`, `kit.fixed`; scenes are act and slot. The words
"night", "flock" and "shepherd" go in no key, so changing the title or the hook is one string and one sentence.

## 3. The villain, and why each boss must fall

### The Shepherd

- **Who.** An old man of the deep, tall and thin, with a crook and a long coat of grey fleece. Nobody in the valley
  knows his name. He used to come up once a year, quietly, and nobody minded. Now he comes up every night.
- **Why.** Down in the deep there was a pasture once, under a lamp of lampstone as big as a house. His flock grazed it
  bare, and then, because they eat any stone, they grazed the lamp too. With no light nothing grows, so there is
  nothing left below. He brings them up to graze the valley, and the valley is where Wren lives.
- **What he wants.** Grass for his flock: the whole valley, if that is what it takes.
- **What he fears.** His flock going hungry.
- **His lines.** "Don't be frightened of them. They're only hungry." "Every flock has to eat."
- **When he is met.** On the first night, on every run: in the intro's third picture, whistling on the ridge, and then
  in Act 1's call, at the edge of Wren's light. He tells her why in one breath, apologises for her house, and lets his
  dog keep the boy it took.
- **How he is in every act.** Act 1: his dog drives the flock up through the Fell. Act 2: his bellwether leads them up
  through the caves, and below it all he whistles. Act 3: his fold, his dogs, his dead lamp, and him.
- **How he fights.** He does not raise a hand. Every turn he whistles, and another rank of his flock comes up in front
  of him, which Wren's row has to cut through to reach him (the owner's direction for the last boss, LN45, here in this
  world's own form).
- **How he ends.** He is beaten, not killed. Wren sets a lampstone in his dead lamp, the light runs out over the Fold,
  and the seed she carried comes up under it. The flock grazes below and stops coming up. The deep is not destroyed:
  it is fed.

### The chain from each boss to the Shepherd

Every run hears each link on the spine (DESIGN 6.2, default 4).

| Boss | Answers to the Shepherd by | The line every run hears |
|---|---|---|
| The Drover (Act 1) | serves | The Shepherd, Act 1's call: "That's my Drover. He brings in anything that's out after dark." |
| The Bellwether (Act 2) | serves | Keld, Act 2's call: "That's his bellwether. Where the bell goes, the whole flock goes." |
| The Shepherd (Act 3) | the villain | — |

### Why each boss must fall, in the words the player reads before the fight

- **Act 1, the Drover.** The Shepherd's dog, a hound of the deep as big as a cart, that drives the flock up through the
  hill every night.
  - Act 1's call (every run): Amos: "That great dog took Pip! It dragged him down a hole by his coat." The Shepherd:
    "Let him keep the boy. A flock wants a boy to mind it."
  - *The Drover's Hole* (the midpoint): the hole is worn smooth by paws, and the flock's tracks go up it. Wren: "Pip
    came down here."
  - At the fight: "The Drover stands over Pip at the bottom of the hole."
- **Act 2, the Bellwether.** The biggest beast of the flock, with a bell round its neck. The flock follows its bell.
  - Act 2's call: Amos: "They came up right under us. Barley, house and all." Amos: "Stop that bell and they'll
    scatter."
  - At the fight: "The Bellwether lowers its horns, and its bell rings."
- **Act 3, the Shepherd.**
  - Act 3's call: The Shepherd: "Go home if you like. I'll keep whistling."
  - At the fight: "The Shepherd stands by his dead lamp and whistles, and his flock comes up in rows."
  - His harm to someone the player cares about is said on the first night: he lets his dog keep Pip, to mind his flock.

## 4. The cast

Eight people. Six carry the story across acts; the Drover belongs to Act 1 and the Bellwether to Act 2.

| Person | Key | Role | Wants | Fears | A line of theirs | Introduced by, where | Acts |
|---|---|---|---|---|---|---|---|
| **Wren** | `player` | the player, 17; came to the valley to make a home of her own | a house the night can't eat | having nowhere to go back to | "I'm going down after Pip." | the narrator, the intro | 1, 2, 3 |
| **The Shepherd** | `villain` | the villain; old, of the deep | grass for his flock | his flock going hungry | "Don't be frightened of them. They're only hungry." | the narrator, the intro (a picture) and Act 1's call | 1, 2, 3 |
| **Amos Brack** | `farmer` | the valley's last farmer, 60; his barley is the bread Wren rests on | his boy safe and his field standing | being the last one left in the valley | "Take a loaf. Nights are long." | the narrator, Act 1's call | 1, 2, 3 |
| **Pip Brack** | `friend` | Amos's son, 17 | to see what's under the valley | the dark | "I knew you'd dig through." | Amos, Act 1's call | 1, 2, 3 |
| **Keld** | `smith` | the smith, 50; lives and works in the old quarry at the foot of the Fell | to forge something the flock could never chew | the quarry caving in on her forge | "Bring me what you dig and I'll put an edge on it." | Amos, *Morning* (Act 1's home scene) | 1, 2, 3 |
| **Tansy** | `trader` | the trader, 28; poles a flat boat of goods up and down the river | to trade at every landing on the river | being caught on the water after dark | "Look all you like. Looking's free." | the narrator, *The Boat at the Landing* | 1, 3 |
| **The Drover** | `boss-1` | Act 1's boss; the Shepherd's dog | to bring in whatever is out after dark | — | — | the Shepherd, Act 1's call | 1 |
| **The Bellwether** | `boss-2` | Act 2's boss; the flock's leader, with a bell | — | — | — | Pip and Keld, Act 2's call | 2 |

The two bosses are beasts and do not speak: the people around them say what they are. Each has its own picture (rule
9); the Drover is a hound, the Bellwether a horned beast with a bell, and neither is built to look like the founder's
wolf or sheep (section 10).

**Who introduces whom.** The narrator introduces Wren (the intro), the Shepherd (the intro's picture, then the call),
Amos (the call) and Tansy (her landing). Amos introduces Pip (the call) and Keld (*Morning*). The Shepherd introduces
the Drover (the call). Pip and Keld introduce the Bellwether (Act 2's call).

**Named, not cast.** The flock and its kinds (section 5.2). The Shepherd's dogs. The lake snappers, which are the
caves' own and nobody's.

**Who leaves.** The Drover goes down at Act 1's boss and stays down. The Bellwether goes down at Act 2's boss; its bell
cracks. The Shepherd stays below at the end, with his flock and his lamp lit. Pip comes home at the end of Act 1 on
every run, so his thread is closed on every run. Nobody dies on screen, and no child is on screen: Wren and Pip are
seventeen.

## 5. The world

### 5.1 How the world works

Each of these is shown in a picture or comes out in talk once. None is a lecture.

- **The flock eats stone.** That is why the hill is full of caves: the caves are where the flock has grazed. Keld, the
  first morning: "They eat stone, not metal. That's why there's ore all through the hill."
- **Ore is what they leave.** The deeper the flock has grazed, the harder the metal it could not chew, so the best ore
  is at the bottom. "Go deeper for better ore" has a reason the player can say back.
- **They ate the light.** Lampstone is a pale stone that glows. The deep was lit by it once, and the flock ate it with
  everything else. With no light nothing grows below, so they come up.
- **Home is morning; the ground is night.** Up in the valley the flock comes after dark. In the ground it is always
  dark. Every fight is a night, and every time Wren climbs home it is morning. This is a picture, not a clock: nothing
  counts down, and the sky does not show time passing (L75).
- **Lampstone is this world's torch.** Wren sets lumps of it on her shaft walls to see by, the way a block-world player
  lights a tunnel. It is the first thing she reaches for in the dark, so a light is an answer every player already
  expects to use (LN53).

### 5.2 Three places, three depths

None of the three is led by wood, earth or flame (research.md finding 7, LN9, LN13). Their ground colours go round the
wheel as research.md 4.2's direction E has them: green and sky blue, then teal and cyan, then violet and magenta (LN16:
the places differ in dominant hue).

| Act | Place | Ground | Light | What lives there | Why it fights |
|---|---|---|---|---|---|
| 1, *The First Nights* | **The Fell** and the valley at its foot: Wren's house, Amos's farm, the river, the old quarry, and the hill under them | Green turf over grey-blue stone; the river's blue; seams of white quartz and lampstone | By day, a clear sky over green (the house). In the ground, moonlight down the shaft and the pale green-white of lampstone. | The flock's young: gnawers, small and many. Ridge rams. The Drover and his curs. | Hunger: the deep is bare and the valley is green. The curs drive the flock up and bring in anything out after dark. |
| 2, *The Hollows* | **The Hollows**: the caves under the Fell, eaten out over a long time, with lakes, crystal and old workings | Teal and cyan wet stone, lilac shadow; sea-green veins of lake-iron | The lakes glow cyan from weed in the water. Lampcaps, mushrooms that shine, grow where the flock has not grazed. | The grown flock: rams, swellers. Lake snappers, the caves' own, with claws. The Bellwether. | The flock follows the bell up. The snappers keep their lakes. |
| 3, *The Fold* | **The Fold**: the bottom, a pen of stacked stone around a floor grazed flat, with the Shepherd's dead lamp in the middle | Violet and magenta stone; veins of toothbreak; indigo and plum in the shadows, never near-black | No light of its own. Only what Wren brings, and the faint violet of toothbreak in the walls. | The oldest flock: wethers as big as carts. The Shepherd's dogs. The Shepherd. | He sets them on Wren. They are starving, and the Fold has nothing left. |

### 5.3 Night, light and materials

**Each place's dark does one thing, and a light answers it.** The story names what the dark does so that T3 can make a
light something the player spends in every act. The last column is a line every run hears in the act's home scene.

| Act | What the dark does in a fight | What a light set down does | The line |
|---|---|---|---|
| 1, the Fell | Past the edge of the light you can't see what's coming, and what comes out of the dark gets past your guard. | The flock flinches from it and loses a move. | Amos: "They don't like a light. Keep one by you down there." |
| 2, the Hollows | In the dark the grown flock bites harder. | In the light it settles and bites as usual. | Keld: "Down in that dark they bite harder. Take a light." |
| 3, the Fold | It is so dark that nothing shows what it means to do. | What is lit shows its move. | Tansy: "Down there it's so dark you can't tell what anything means to do." |

- **What minds the light.** Everything that came up from below minds it: the flock and the Shepherd's dogs. The lake
  snappers live in a lit lake and do not care. The Shepherd does not care either. T3 may draw this line elsewhere.
- **Where arrivals come from** (6.1): in every act, up out of the dark at the edge of the light, toward the sound of
  the pick.
- **Lights.** Lampstone (pale green-white), moonlight (blue-white), the Hollows' lake glow (cyan), lampcaps (white with
  a little blue), and the house in daylight. There is no torch, no candle, no hearth fire and no lamp flame below
  ground. Keld's forge is the one fire in the game, and it is at home, by day. A block world drifts to orange on black,
  the fault the owner named (research.md finding 7); the lights are kept cool so the voxel look does not.
- **Materials, proposed for A3's ladder.** Wood, then stone, then the three places' own metals:

| Tier | Where it is found | What it is |
|---|---|---|
| wood | the valley's trees | the first tools, made at Wren's bench |
| stone | the Fell's grey-blue stone | the first real edge |
| bluesilver | the Fell's veins | a blue-grey ore the flock left in the hill |
| lake-iron | the Hollows' lakes | sea-green iron that forms under the cave water |
| toothbreak | the Fold's walls | violet metal so hard the flock's teeth break on it. It is all that is left at the bottom, so the ladder's last jump has its reason in the story (LN10). |

These avoid the founder's ladder and its colours (research.md D8): no gold, no diamond, no gem drawn cyan.

### 5.4 What is left out, and why

- **No buried sun** (LN48). No splinter, no well, no myth of a road under the world. The only tale is one line: the
  flock ate the deep's light.
- **No colliery** (LN8). No coal, company, scrip, union, strike, flood or black water. The workings in the Hollows are
  somebody's old diggings, nothing more.
- **None of the founder's night creatures** (LN7). No walking dead, no bone archer, no giant spider, no green stalker
  that hisses. The flock eats stone, which none of the founder's creatures does. The swellers burst, but they swell up
  slowly in plain sight, make a noise, and look nothing like the founder's creature (D11).
- **No villager trade, no housing rule.** Tansy trades from her boat for coin. Amos and Pip move into Wren's house in
  Act 2 because their own was eaten, not because a room was built for them (Terraria's housing rule is on the "Belongs
  to one game" list).
- **Not "dug too deep and woke something"** (finding 14). Nobody woke the flock. It came up because it was hungry.

## 6. The run between fights

### 6.1 Moving through this world: down your own shaft

The run goes **down through layers**, one an act (finding 4, LN8). It is Wren's own shaft from her house down.

- **Three ways down.** At each depth, three ways open in the stone below Wren: down and to the left, straight down, and
  down and to the right. The rock to either side is hard and will not dig: the side walls are shut. She digs one way,
  and that is the next thing she meets. This is the run page the owner asked for (LN46): Wren digging down, three ways
  on, the rock to either side shut.
- **What shows through the stone.** Before she digs, each way shows what is behind it: eyes in a hollow (a fight), a
  glint of ore (a vein), the corner of a chest, water, or a figure (a person). More shows than she will dig (L22).
- **The harder way.** One way is marked as harder: the stone in front of it is scored with claw marks, and something
  heavy moves behind it. Its pay shows through the stone too, before it is chosen (LN45 (3), LN46).
- **Home.** After any fight, Wren can climb her shaft home. It costs nothing, it is always morning there, and she climbs
  back down to where she was.
- **The spine is set by depth.** The top of the act's layer is day 0. The first time Wren reaches the middle band, its
  midpoint plays; the late band plays the late scene; the boss waits at the bottom. The bible's days order depth bands,
  not a count of digs, so they hold for any layer size.
- **The pool is set by place.** Pool pieces sit at or below the depth the bible gives them. A follow-up opens only next
  to the piece it follows.
- **What digging costs: the noise, billed later.** Every block Wren digs is heard below, and the flock comes to the
  sound of a pick. The more she digs in an act, the heavier the nights that come after it in that act. A vein rings
  louder than plain stone. It is one count an act, it starts again at each seam, it shows no number, and it never
  takes back what was dug. So a diver reaches the boss with a light pack and quiet nights, and a sweeper finds more and
  fights heavier.

### 6.2 The home: Wren's house

A house of logs and turf in the valley, at the top of her shaft. On the first morning the flock has eaten half of it.
It is built up from there, and it is the safe place at every seam (DESIGN 6.3).

| Service | Who | What it costs | Every act |
|---|---|---|---|
| Rest | Wren's bed; Amos's bread | a loaf from the pack | yes (B 5.14) |
| Make | Wren's bench: walls, props, lights and hones from stone and lampstone | what was dug | yes |
| Forge | Keld's anvil: edges from ore, and a tool raised a tier | ore from the pack; the result is shown before taking (L118) | yes (B 5.14) |
| Raise one thing on the house | Wren and Keld, from what was dug | what was dug | once an act |
| Trade, and card removal | Tansy's boat at the landing | coin; looking and leaving are free | yes |
| The deck and the pack | the table by Wren's bed | — | yes |

Making and forging are one page at home, the bench beside the anvil. What a making costs is T3's rule. There is no
recipe grid and no list of parts filled by matching cards (LN3).

**The house is raised over the run.** Keld, the first morning: "Logs and turf. We'll build her up a bit at a time."
Each act, in its home scene, the player chooses one thing to raise on the house from what was dug. It stands from then
on, drawn in voxels on the house in every home scene after. There are four things and three acts, so one is never
raised. What each does in numbers is T3's and A4's.

| Raised thing | What it is | What it serves |
|---|---|---|
| The lamp post | a post of stacked stone with lampstone on top, at the shaft's mouth | light: the house lights further down the shaft, and more of the next ways show |
| The root cellar | a cold cellar dug under the floor | rest: bread keeps, and a rest restores more |
| The workshop | a stone room beside the bench and the anvil | making: Keld and Wren make more at a visit |
| The landing | a proper jetty for Tansy's boat | trade: a wider stock |

**What is made from what was dug.**

| What was dug | What is made | Kinds |
|---|---|---|
| Ore: bluesilver, lake-iron, toothbreak | edges, at Keld's anvil | picks, mattocks, blades, chisels: tools that cut and dig; the ladder (5.3) |
| Lampstone | lights, at Wren's bench | a lampstone set down in a fight (5.3); lamp dust, a pinch of it thrown for a flash |
| Stone | walls, props and hones, at Wren's bench | a drystone wall that stands in a fight; a prop that holds a roof up; a hone that sets an edge on the tool beside it |

### 6.3 What the player carries, and what can be lost

- **Carried between fights.** Health; the deck (tools, moves, and what was made); the pack (ore, stone, lampstone,
  bread); coin for Tansy; keepsakes (the game's relics); the sack of seed; the things raised on the house; and the
  shaft itself, which is the player's own map. In Act 3, also the seeds of the pasture (7.4).
- **What can be lost.** Health, and the run when it reaches nothing (L42). The pack is never taken: a haul is progress,
  and a base lost piece by piece brings a death spiral (finding 8). What digging costs is billed in later fights
  (6.1), and so in health.

### 6.4 How this differs from the first game's lead board and from Spire's map

| | Four Dollars' lead board | Spire's map | Wren's shaft |
|---|---|---|---|
| What you see | One new lead a day, drawn at random | The whole act's graph at once | Only the three ways below you, and what shows through their stone |
| What decays | Leads go cold and sour | Nothing | Nothing |
| What a choice costs | Days | Nothing beyond the room | Noise: every block dug makes the act's later nights heavier |
| How a choice reads | A hint symbol on the lead | A room icon on a node | What shows through the stone: eyes, a glint, a chest's corner; claw marks on the harder way, with its pay |
| How you move | Pick a lead; time passes by days | Up one node along fixed lines; never back | Down one block of three; the sides are shut; home up your own shaft for nothing |
| Rest, make, shop | The office and the city | Nodes on the map | Always at home, at the top of the shaft |
| What you build | Nothing | Nothing | Your house, one thing an act, standing in every home scene after |
| Who draws the map | The game | The game | You do. The shaft's shape is the record of your run. |

The risk is that "three ways down" reads as Spire's map turned on its side. What keeps it the game's own is that the
player digs it, it is drawn as stone and not as a graph, the cost of a choice is noise and not nothing, and home is
always one climb away. Whether the choice of way changes a deck's route (L23) is T5's and A1's to measure.

## 7. The spine, the pool, and three runs

The spine is what every run sees, act by act (L15). A "home" row is the slot the bible calls `office`. The pool sits
around it; Act 1's is the largest (12, 9, 7). Every
pool piece opens with a line that says what Wren has dug into and closes with a line that leads out (L111). Every pool
piece names only people the spine has introduced by its depth, or introduces them itself. Each line is said the way the
narrator would say it across a table, or the way its speaker would say it to the person in front of them (WORDS.md).

### 7.1 Act 1, *The First Nights* (the Fell)

**Spine.**

| Slot | Day | Scene | What it says (facts every run sees) |
|---|---|---|---|
| intro | 0 | *The Valley* | Three pictures (section 8): Wren comes down into the valley with a pick and a sack of seed; she has a roof up by dark, and an old man with a crook watches from the ridge; that night the field splits open and the flock comes up to eat, and on the ridge he whistles. *(The Shepherd brings his flock up at night to graze.)* |
| call | 0.5 | *The First Night* | Opens: "The old man from the ridge is standing at the edge of your light." The Shepherd: "Don't be frightened of them. They're only hungry." Wren: "They're eating my house." The Shepherd: "They ate everything down there, even the stones that gave us light. There's nothing left below." "I'm sorry about your house." A farmer runs up from the river. Amos: "That great dog took Pip! It dragged him down a hole by his coat." The Shepherd: "That's my Drover. He brings in anything that's out after dark." "Let him keep the boy. A flock wants a boy to mind it." He whistles, and the flock goes back down with him. *(Why he comes up; the Drover serves him; the Drover took Pip; he means to keep Pip.)* |
| home | 0.7 | *Morning* | Opens: "Morning. The flock has gone, and so has half your house." Amos brings the smith up from the old quarry. Keld: "Bring me what you dig and I'll put an edge on it." "They eat stone, not metal. That's why there's ore all through the hill." "Logs and turf. We'll build her up a bit at a time." Amos: "Take a loaf. Nights are long." "They don't like a light. Keep one by you down there." Wren: "I'm going down after Pip." |
| home | 0.8 | *The Boat at the Landing* | Opens: "A flat boat piled with goods ties up at the bottom of your field." Tansy: "Look all you like. Looking's free." "I don't stop anywhere after dark, as a rule." Then the run's opening choice: Amos, Keld and Tansy each offer one thing to take down (a loaf, a stone pick, coin), and Wren takes one (section 9, Spire row 2). |
| cold open (one of three) | 1 | *Curs in the Barley* / *Gnawers at the Door* / *Rams on the Hill* | Opens: "The Drover's curs are loose in Amos's barley." / "Gnawers are at your door, and one of them is chewing the step." / "Rams of the flock are butting at your new wall." Closes: "The curs run back up the hill." / "The step's half gone, but the door held." / "The wall held, and the rams went back down." |
| midpoint | 6 | *The Drover's Hole* | Opens: "Halfway down the Fell, your shaft breaks into a hole worn smooth by paws." The picture: claw marks and the flock's tracks going up it. Wren: "Pip came down here." A fight. Closes: "Paw prints and hoof prints go on down together." |
| late | 10 | *The Drover's Den* | Opens: "The bottom of the hill. Curs lie round a den of chewed stone." A fight. Closes, Wren: "Pip! I can hear him." |
| boss | 12 | *The Drover* | Opens: "The Drover stands over Pip at the bottom of the hole." Wren: "Let him go." Closes: "The Drover goes down, and stays down." |
| cutscene | 13 | *Pip Comes Up* | Section 8. Pip comes home on every run. |

**Pool** (12 pieces). Every optional step pays something at once (B 5.14). An elite pays a keepsake as its reward.

| Piece | Day | Kind | Opens | Closes | Optional step, and what it pays |
|---|---|---|---|---|---|
| *The Buried Chest* | 2 | no fight | "Your pick hits a lid. Somebody buried a chest in the hill." | "Old coins, wrapped in a sock." | Prise it open: coin |
| *Gnawers in the Barley* | 2 | fight | "Gnawers are eating Amos's barley down to the stalks." | "The last of the barley is still standing." | Save the last sheaf: healing |
| *The Spring* | 2 | fight | "Something is drinking the hill's spring dry." | "The water's running again." | Drink: healing |
| *The Ravine* | 3 | fight | "Your shaft breaks into a ravine, and things are climbing its walls." | "The ravine goes quiet. Ore glints all the way down." | Climb down for the ore: coin |
| *Under the Chest* | 3 | follow-up of *The Buried Chest*, no fight | "Where the chest sat, someone scratched an arrow in the stone, pointing down." | "Down where it pointed, a good stone pick." | Dig where it points: a card |
| *The Lampstone Vein* | 3 | fight (the flock, woken by the noise) | "A vein of lampstone shines through the rock, and your pick rings on it." | "The ringing brought them up. The vein is yours." | Dig out the whole vein: coin |
| *The Old Hut* | 4 | no fight | "A hut, gnawed down to its doorframe. Nobody's lived here for years." | "Whoever built it built a good wall." | Take the wall's stones: a card |
| *Gnawers in the Walls* | 4 | fight | "The rock all round you is full of chewing." | "The chewing stops." | — |
| *The Old Ram* | 5 | elite | "The oldest ram on the Fell has followed your noise down." | "It goes down, and it doesn't get up." | — |
| *A Cur in a Crack* | 5 | no fight | "One of the Drover's curs is stuck in a crack, whining." | "It runs off down the hole, and you see which way it went." | Free it: a tip |
| *Pip's Coat* | 6 | no fight | "A scrap of Pip's coat is caught on a root, and paw prints go on down." | "He's still ahead of you." | Shout down after him: a tip |
| *The Cur Pack* | 7 | elite | "The Drover's whole pack is waiting in a hollow." | "The pack scatters back up the hill." | — |

**Links (L14).** *The Buried Chest* leads to *Under the Chest*. *A Cur in a Crack* and *Pip's Coat* each point down the
Drover's hole before the midpoint finds it; either reads alone. *The Lampstone Vein* shows, early, that a pick is heard.

### 7.2 Act 2, *The Hollows*

**Spine.**

| Slot | Day | Scene | What it says |
|---|---|---|---|
| cutscene | 0 | *Under the Hill* | Section 8. |
| call | 0.5 | *The Bell in the Night* | At home. Opens: "All night a bell rang under the valley. By morning, Amos's house is gone." Amos: "They came up right under us. Barley, house and all." Pip: "They were following a bell. A big horned thing had it round its neck." Keld: "That's his bellwether. Where the bell goes, the whole flock goes." Amos: "Stop that bell and they'll scatter." *(The Bellwether serves the Shepherd; it ate Amos's house and field; why it must fall.)* |
| cold open (one of three) | 1 | *Swellers in the Dark* / *Lake Snappers* / *Rams on the Ledge* | Opens: "Something on the cave floor is swelling up like a bellows." / "The lake glows, and things with claws come up out of it." / "Rams of the flock are crossing a ledge over the lake." Closes: "It burst against the rock and not against you." / "The snappers slide back into the water." / "The ledge is yours." |
| home | 1.5 | *A Full House* | Opens: "Amos and Pip have moved in with you." Keld: "Lake-iron. It's harder than anything in the hill." "Down in that dark they bite harder. Take a light." "Room on her for one more thing. You choose." Amos: "Thank you for taking us in." |
| midpoint | 6 | *The Bell Road* | Opens: "The flock has worn a road through the caves, and it climbs." The picture: hoof prints, and the stone polished where the herd brushes it. Wren: "This is the way they come up." A fight. Closes: "Somewhere ahead, the bell." |
| late | 10 | *The Bell Cave* | Opens: "The flock is gathered in a cave so big your light can't find the roof." A fight. Closes: "The bell stops, then starts again, closer." |
| boss | 12 | *The Bellwether* | Opens: "The Bellwether lowers its horns, and its bell rings." Closes: "The bell cracks and goes quiet." |
| cutscene | 13 | *The Bell Goes Quiet* | Section 8. |

**Pool** (9 pieces).

| Piece | Day | Kind | Opens | Closes | Optional step, and what it pays |
|---|---|---|---|---|---|
| *The Glowing Lake* | 2 | fight (lake snappers) | "A lake glows under the rock, and the shallows are full of claws." | "The lake goes still." | Wade in after what glints: coin |
| *The Crystal Hollow* | 3 | no fight | "A hollow full of crystal. The flock wouldn't touch it." | "It rings when you tap it." | Chip some loose: coin |
| *The Rope Bridge* | 3 | fight | "Somebody strung a rope bridge over a drop, and something's chewing the ropes." | "The bridge holds, just." | — |
| *The Last of the Barley* | 4 | fight (gnawers) | "Ears of Amos's barley lie all along the flock's tracks, and gnawers are picking them over." | "A handful of good ears are left." | Gather them up: a piece of the pasture (barley), carried into Act 3 |
| *Old Workings* | 5 | fight | "Somebody dug here long before you, with good tools." | "Their marks point deeper." | Read the marks: a tip |
| *The Swell Nest* | 5 | elite | "A cave full of swellers, every one of them filling up." | "The last one bursts, and the cave goes quiet." | — |
| *The Waterfall* | 6 | no fight | "Water pours down through the roof from somewhere far above." | "It's cold and clean." | Drink: healing |
| *Lampcaps* | 7 | fight (swellers) | "Mushrooms that shine like little lamps, and swellers feeding on them." | "A few lampcaps are still standing." | Eat one: healing |
| *The Lead Ram* | 8 | elite | "The ram that walks behind the Bellwether, with horns like a gate." | "It goes down across the bell road." | — |

**Links.** *The Last of the Barley* can carry Amos's barley into Act 3, and it is the field the call said was eaten.
*Lampcaps* shows, on the runs that find it, the mushroom Act 3 can give.

### 7.3 Act 3, *The Fold*

**Spine.**

| Slot | Day | Scene | What it says |
|---|---|---|---|
| cutscene | 0 | *The Wall at the Bottom* | Section 8. |
| call | 0.5 | *The Shepherd's Gate* | Opens: "The Shepherd is sitting on the wall of his fold, his crook across his knees." The Shepherd: "There was grass down here once, under a lamp as big as your house." "They grazed the grass, and then they grazed the lamp." Wren: "Then stop bringing them up into my valley." The Shepherd: "And let them starve? Every flock has to eat." "Go home if you like. I'll keep whistling." *(Why he must fall: he will not stop.)* |
| cold open (one of three) | 1 | *The Shepherd's Dogs* / *Wethers at the Gate* / *The Bare Floor* | Opens: "His dogs come over the wall, low and quiet." / "Old wethers, big as carts, are leaning on the gate." / "Stone grazed flat as a floor, and the flock still grazing it." Closes: "The dogs slink back over the wall." / "They lie down in the dust." / "There's nothing left here to eat." |
| home | 1.5 | *The Last Thing on the House* | Keld: "Toothbreak. Even they can't chew it. It's all that's left down there." Tansy: "Down there it's so dark you can't tell what anything means to do." Keld: "Last thing we'll raise on her. Make it a good one." Amos: "Mind you come back up for your supper." |
| midpoint | 6 | *The Dead Lamp* | Opens: "In the middle of the Fold stands a lamp of black stone, taller than your house, and dark." Wren: "That's his lamp." "In a crack the flock missed, there's one lampstone as big as your head." Wren digs it out. Wren: "It only wants lighting." Closes: "His dogs have smelled the lampstone." A fight. *(The fixed piece.)* |
| late | 10 | *The Last Grass* | Opens: "One tuft of grass is left in the Fold, and the flock is pressing round it." A fight. Closes: "Past it, a whistle." |
| boss | 12 | *The Shepherd* | Opens: "The Shepherd stands by his dead lamp and whistles, and his flock comes up in rows." The Shepherd: "I'm sorry, girl. They have to eat." Wren: "They can eat down here." Then one line for each piece of the pasture the run carries (7.4). Closes: "His whistle stops." |
| ending | 13 | *Morning* | Section 8. |

**Pool** (7 pieces). Two rooms and both elites give a piece of the pasture.

| Piece | Day | Kind | Opens | Closes | Optional step, or what it gives |
|---|---|---|---|---|---|
| *The Shepherd's Hut* | 2 | fight (his dogs) | "A hut of stacked stone, with a cold bed and tally marks on every wall." | "He's counted his flock every night for years." | Count the marks: a tip |
| *The Lambing Pen* | 4 | fight (the flock's young) | "Pens full of the flock's young, chewing at the bars." | "In a corner they missed, a clump of moss on the stone." | gives rockmoss |
| *The Briar Wall* | 4 | elite (his best dogs) | "His best dogs are guarding a wall of dead briar." | "One cane of the briar still has a green bud on it." | gives briar, always |
| *The Lampcap Cellar* | 5 | fight (wethers) | "A cellar where mushrooms that shine like lamps once grew, grazed down to stubs." | "One stub is still shining." | gives lampcap |
| *The Dry Well* | 5 | no fight | "A well in the Fold, dry for years." | "Far down, there's water." | Lower a bucket: healing |
| *Old Wethers* | 7 | fight | "Three old wethers, too old to climb, standing over the last puddle." | "They lie down in the dust." | — |
| *The Great Wether* | 8 | elite | "The biggest of the flock, with horns like cartwheels." | "Caught in its fleece, a fistful of barley seed." | gives barley, always |

### 7.4 The collectible: the pasture

- **What it is.** The seed and slips Wren will plant under the Shepherd's lamp. Four kinds, each one small thing that
  can be drawn in voxels: **barley** (a sheaf), **rockmoss** (a clump of moss on a stone), **briar** (a cane with a
  green bud) and **lampcap** (a mushroom that shines).
- **The fixed piece.** The big lampstone from a crack in the Fold, dug at Act 3's midpoint on every run. Without it the
  lamp stays dark and nothing grows.
- **The dealing rule** (BRIEF 5.14's ritual rule, in this world's words). The pack holds the big lampstone outside the
  cap, and at most three other pieces, one of each kind. *The Last of the Barley* (Act 2) can carry barley in. In Act 3
  the Lambing Pen and the Lampcap Cellar give their piece when the pack lacks that kind and has room; the Briar Wall and
  the Great Wether always give theirs, replacing the oldest ordinary piece if they must. If the pack holds fewer than
  two pieces when Wren reaches the Shepherd, the Fold gives the rest: "By his lamp, a sack of seed he's kept all these
  years." So every run ends with three or four pieces, the lampstone counted.
- **Not measured here.** The rule has the last round's shape, cap and floor, and its giving pieces sit at the same
  depths (the carried piece at 4 in Act 2; in Act 3 two rooms at 4 and 5, two elites at 4 and 8). The lint's
  collectible rule measured that kit at 272 routes of three pieces and 728 of four over 10 finales (seed 7). The
  Fold's pool is one piece smaller than the last Act 3's, so the split may move; the synthesis measures it on the
  bible.
- **What each piece does at the last fight.** Each kind takes one thing off the Shepherd's side. With the cap at three
  of four kinds, at least one of his things is always live, and his whistle is never taken off: every turn a rank still
  comes up (LN54's finding that the last boss did nothing because every run held the whole kit). The lines are the
  story's; what each takes, in numbers, is T3's and A4's.

| Kind | The line at the fight | What it takes off the Shepherd's side |
|---|---|---|
| the big lampstone (every run) | none: it is why the fight can end well | — |
| barley | "Wren throws down barley, and the front rank stops to eat." | the rank he whistles up comes one short |
| rockmoss | "Moss creeps up your wall, and the rams graze it instead." | his rams' blows on walls |
| briar | "A briar hedge springs up, and his dogs won't come through it." | his dogs |
| lampcap | "Lampcaps light the dark, and you can see what's coming." | the Fold's dark: his flock's moves show |

- **Why the path is always the right one.** At the end the pasture that comes up under the lamp is made of exactly the
  kinds Wren carried (section 8). A run with barley and briar gets a hedged barley field in the deep; a run with moss
  and lampcaps gets a soft green floor lit at its corners. The ending names kinds, never where they came from.

### 7.5 The turn

There is none. Section 11 says why.

### 7.6 Three runs, as players would tell them

**A careful run, on Regular.** "You come into this valley with a pick and a bag of seed, and the first night these grey
things come up out of the field and eat half your house. There's an old shepherd up on the ridge whistling them. His
dog dragged the farmer's kid down a hole. I put a root cellar under the house first. I dug sideways a lot: a buried
chest, then a stone pick under it, a lampstone vein that brought half the flock up. By the bottom of the hill the
fights were heavy. I got Pip back off the dog. In the caves the farmer's house got eaten, so he moved in with me. I
found some of his barley on the flock's tracks and took it down. At the bottom the Shepherd's lamp was dead, and I dug
out a big lampstone for it. In the Fold I got the moss from the lambing pens and the briar off his dogs. In the last
fight the barley stopped his front rank and the briar kept his dogs off me. Then I lit his lamp and planted it all.
Barley under a hedge, at the bottom of the world."

**A fast run, on Hard.** "Dug straight down and the nights stayed light. The dog's curs were in the barley the first
night. I freed a cur stuck in a crack and it showed me a way down. Got Pip. In the caves I went for the bell and not
much else. In the Fold I only did the big wether, which had barley in its fleece, and then the cellar gave me a
lampcap. His dogs and his rams both hit me in the last fight, and he just kept whistling. Hardest fight of the run.
I won, lit the lamp, and the deep came up barley and glowing mushrooms."

**A thin run.** "First night it was gnawers at my door. I found the hill's spring and an old hut with a good wall. Got
Pip. In the caves I fought snappers and a nest of those swelling things and found nothing to keep. In the Fold I took
a beating from his dogs and found no seed before he was in front of me. He had a sack of seed by his lamp, kept for
years, so I had two kinds anyway. Short pasture, hard fight. Same ending: he sat down by his lamp and his flock started
grazing."

Each telling holds together, and none needs a piece another run had. The spine gives each the same story: the first
night, the Shepherd, Pip and the dog, the bell, the Fold, the lamp.

## 8. The intro, the seams and the ending

**The intro (LN47).** Three pictures with a line each and no painted words. They replace the text intro.

1. Morning. Wren comes down a green hillside into an empty valley with a pick on her shoulder and a sack of seed on
   her back. "Wren came down into the valley with a pick and a sack of seed."
2. Sunset. A small house of logs and turf, a row of seedlings by the door. On the ridge above, a tall old man with a
   crook is watching. "She had a roof up by dark."
3. Night. The field splits open and grey beasts climb out and graze the seedlings. On the ridge the old man whistles.
   "That night, something came up out of the ground to eat."

**Each seam** plays in this order: the boss's close, the rewards, a closing cutscene, a heal (full on Regular,
near-full on Hard; A6 sets the share), an act card, an opening cutscene, then home. No fight comes before home (B 5.14,
DESIGN 6.3). Each cutscene is under 48 words with its act card. Each act's close has its own picture (LN47).

**Between Acts 1 and 2: closing, *Pip Comes Up*** (32 words, speakers counted). The picture: Wren climbing out of her shaft at dawn
with Pip, the valley green below.

1. The Drover lies still at the bottom of the hole.
2. Pip: "I knew you'd dig through."
3. Wren carries Pip up the shaft into the morning.
4. Far below, a bell starts to ring.

**Act card:** *Act Two: The Hollows*

**Opening, *Under the Hill*** (41 words with the card)

1. Under the Fell, the shaft opens into a cave as big as the valley.
2. Pip: "They've eaten the whole hill hollow from underneath."
3. Out in the dark the bell rings again, and something big walks with it.

**Between Acts 2 and 3: closing, *The Bell Goes Quiet*** (26 words). The picture: the cracked bell on the cave floor,
the flock running off into the dark.

1. The Bellwether's bell lies cracked on the cave floor.
2. Without it, the flock scatters into the dark.
3. Far below, an old man whistles, long and low.

**Act card:** *Act Three: The Fold*

**Opening, *The Wall at the Bottom*** (39 words with the card)

1. At the bottom of the Hollows, a wall of stacked stone runs off into the dark.
2. The Shepherd: "You've come a long way down to see me."
3. Behind the wall, the whole flock is waiting.

**The ending, *Morning*.** The fixed panels:

1. Wren sets the lampstone in the great lamp, and it starts to glow.
2. Light runs out over the bare stone of the Fold.

Then one panel for each kind the run carried:

- barley: "Barley comes up green under the lamp."
- rockmoss: "Moss creeps over the stone, soft as a lawn."
- briar: "Briar runs along the wall of the fold."
- lampcap: "Lampcaps light up the far corners."

Then:

3. Wren shakes her sack of seed out over the stone, all but a handful.
4. The flock comes in under the lamp and starts to graze.
5. The Shepherd: "They'll stay down here now. They only ever wanted feeding."
6. Up in the valley it's morning, and nothing came up in the night.
7. She plants the last handful in Amos's field, with Pip.

In the picture behind the panels, the pasture is drawn in voxels from the kit: a barley field, moss on the stone, a
briar hedge on the fold wall, lampcaps in the corners. Two runs with different kits get different last pictures. The
last picture of all is the first one again, Wren's house in the morning, with everything raised on it.

## 9. The screen list against both parity tables

Every line is marked **ours**, **changed** (with how) or **absent** (with the reason), as DESIGN 6.6 asks. The marks
replace the last round's in `bible/screens.json` (the synthesis writes them).

**Slay the Spire's fifteen** (`yard/harness/reference/parity.json`).

| # | Screen | Mark |
|---|---|---|
| 1 | Title and character select | **changed.** One protagonist, Wren, so no character select. Regular or Hard (L50), continue, and the run's seed. |
| 2 | Neow (run start) | **changed.** After the first night, Amos, Keld and Tansy each offer one thing to take down (a loaf, a stone pick, coin). The player takes one. Some offers carry a cost. No blessing-giver. |
| 3 | Map | **changed.** Wren's own shaft (6.1): three ways below, the side walls shut, what is behind each showing through its stone, the harder way marked with its pay. Not a graph, no room icons, never shown whole. |
| 4 | Top bar (every screen) | **ours.** Health, coin, the pack (ore, stone, lampstone, bread), keepsakes, the act and the depth. Spire's potion belt is bread in the pack; whether bread is eaten in a fight is T3's. |
| 5 | Combat | **ours.** The turn is T3's. Intents are shown unless the place's dark hides them, and a light answers the dark (5.3). No timer (L75). Voxel figures; staging is T6's. |
| 6 | Card reward | **ours.** Pick one or skip; the upgraded face can be seen; a rarity mark; a boss offers only rares, and the chance of a rare rises until one is seen (B 5.14). |
| 7 | Combat rewards | **ours.** Coin, ore, bread, a keepsake and a card reward, each taken or left. |
| 8 | Rest site | **changed.** Rest is Wren's bed at home and costs a loaf. Making and forging are the bench and Keld's anvil, at home, each showing the result before taking (L118). Once an act, one thing is raised on the house (6.2). None is a place in the ground. |
| 9 | Merchant | **changed.** Tansy's boat at the landing below the house. Looking and leaving are free, and she removes cards. |
| 10 | Event (? room) | **changed.** What a dig opens into: chests, ravines, springs, old huts, caves, people. Each is a pool piece with an optional step that pays. |
| 11 | Treasure | **changed.** Buried chests and veins in the rock, taken or left. A vein rings louder than plain stone (6.1). |
| 12 | Boss relic choice | **ours.** After each boss, one of three keepsakes, or none. |
| 13 | Deck view | **ours.** |
| 14 | Death and victory | **ours, in our words.** Death names what got Wren and how deep she was. Victory is *Morning*, built from the kit, then the run's summary. |
| 15 | Run history and compendium | **ours.** Every run is recorded (B 5.13) and can be replayed by act and depth. The wiki is the compendium. |

**The founder's seventeen** (`docs/yard/delve/research/parity.md`).

| # | Screen | Mark |
|---|---|---|
| 1 | Starting a world | **changed.** Difficulty and a seed to share. Death always ends the run, so there is no one-life switch. No world type. |
| 2 | First-time hints | **ours.** Hints inside the first dig and the first fight. Each goes when done and never shows again on that device. |
| 3 | The world, with its bar and meters | **changed.** Health, bread, ore, coin and the act's depth stay on screen. Day and night are pictures (home is morning, the ground is night), never a clock. The noise shows as the tell of what comes, never a number. |
| 4 | Inventory and its small grid | **changed.** The deck and the pack, read at a glance from home. No grid: a typed recipe is Four Dollars' symbols again (LN3). |
| 5 | Crafting table and recipe book | **changed.** Wren's bench and Keld's anvil, one page: everything that can be made now (edges, walls, props, hones, lights), greyed when short, saying what is missing, showing the result before taking. No grid and no recipe shape. |
| 6 | Furnace | **absent as a screen; its job is kept.** Smelting time needs a clock between digs, and there is none (L75). Ore goes straight to Keld's anvil. The furnace's job in a fight, improving the thing beside it, is the hone. |
| 7 | A chest | **absent.** Nothing carried is ever lost (6.3), so there is no safe store. The house holds everything. Buried chests in the ground are finds (Spire row 11). |
| 8 | Sleeping and the night | **changed.** The bed is the rest at home. No bed skips the night (that bed is the founder's own): every fight is a night, and climbing home is morning. |
| 9 | Death and respawn | **changed.** Death ends the run (L42), and the screen names the cause. No respawn, and no run back to dropped things. |
| 10 | Goals screen | **absent.** The first night names the goal: the flock comes from below, so go down. Depth shows the way. The spine answers "what now?" |
| 11 | The map | **ours.** As the founder's map fills as you walk, Wren's shaft is drawn as she digs. It is the run layer itself. |
| 12 | Enchanting | **absent.** A half-seen gamble on power breaks look-before-spending (L118). Every raise is shown whole. |
| 13 | The anvil | **changed.** Keld's anvil raises one tool a tier and shows the result and its price before taking. Whether the price rises with each use is A3's. |
| 14 | Trading | **changed.** Tansy's boat, one currency, coin. Her stock changes by act. No ranks. |
| 15 | Smithing: the ladder's top step | **ours, in our words.** In Act 3 Keld raises a tool its last tier with toothbreak, found only in the Fold. The tool keeps its upgrades. This is the spike (LN10). |
| 16 | Winning: the closing text and credits | **ours.** *Morning*, built from the kit, then the credits, then the title. |
| 17 | Pause and statistics | **ours.** Pause, and the run's counts: blocks dug, nights held, pieces of the pasture carried, the deepest depth. |

## 10. Every proper name, checked

Each name was checked against research.md's "Belongs to one game" list, the first game's own list, and a web search
on 2026-12-10. Names carried from the last round were checked then (synthesis.md section 10) and are marked so.

| Name | What it is | Result |
|---|---|---|
| *The Night Flock* | the title | Clear (section 2). |
| Wren | the player | Carried. Not on either list; a common bird name. |
| the Shepherd | the villain | A plain word. The founder has a villager profession of that name, which trades wool at a loom; ours is a villain of the deep with no trade, no loom and none of that look. Not on the list. |
| Amos Brack, Pip Brack | the farmer and his son | Carried; clear. |
| Keld | the smith | Carried; clear. A dialect word for a spring. |
| Tansy | the trader | Carried; clear. A herb. |
| the Drover | Act 1's boss, the Shepherd's dog | Clear: no game boss or character of that name found. A drover is a plain trade word for a man who drives stock. |
| the Bellwether | Act 2's boss | Clear: no game boss or enemy of that name found. A plain English word. Its bell is a beast's, not the founder's village bell that warns of a raid ("the raid bell", on the list). |
| the Fell | Act 1's hill | Carried; clear. |
| the Hollows | Act 2's caves | A plain word used as an area name in several games (*The End Is Nigh*, *City of Heroes*); no game owns it. |
| the Fold | Act 3's place | A plain word. |
| the flock; gnawers, ridge rams, swellers, wethers; curs | the enemies | Clear. Plain words for beasts that eat stone, none a founder creature. Swellers swell up slowly in plain sight and make a noise before they burst, so they are not the founder's silent green stalker (D11); "sweller" names no game's enemy that the search found. |
| lake snappers | the caves' own creatures | plain words |
| lampstone | the world's light | Carried (the maintainer's name, LN14). Clear of the founder's glowstone: pale green-white stone in veins, never a yellow glowing block. |
| lampcap | a mushroom that shines | Clear: no game item of that name. Near it: Glowcap (*Don't Starve Together*, *World of Warcraft*), which is why that name was not used. |
| rockmoss, briar, barley | pieces of the pasture | Clear: no game of that name; plain words. |
| bluesilver | Act 1's metal | Carried; clear of the founder's ladder. |
| lake-iron | Act 2's metal | Clear: no game material of that name. "Lake ore" is a real kind of iron ore, so the word is plain. |
| toothbreak | Act 3's metal, the ladder's top | Clear: nothing of that name found. "Nightiron" was dropped as too close to Nightsteel (*Final Fantasy XIV*, *Necesse*). |
| the great lamp, the big lampstone | the kit's fixed piece and the place it goes | plain words |
| the lamp post, the root cellar, the workshop, the landing | what can be raised on the house | plain words |
| drystone wall, hone, prop, lamp dust | things made at Wren's bench | Carried or plain. Not "whetstone" (Backpack Hero's, on the list). |

**Overlap with Four Dollars' Act 2** (LN8). No line of this story uses colliery, scrip, union, flood, coal, company,
strike, black water, diver, mayor, rally or shift.

## 11. Decided here

**The defaults of method (DESIGN 6.2).**

| # | Default | Taken | How, or why not |
|---|---|---|---|
| 2 | A genre turn named on the spine | **no** | The owner asked for little story (LN48): "less like, oh you're underground and chasing down the sun." A sandbox has no secret to spring, and a turn needs hints and covers in every act, which is the kind of text he asked to lose. DESIGN 6.2 says a second theme may have no turn. |
| 3 | Each boss's reason felt before the fight | yes | Pip (Act 1, the call), Amos's house and field (Act 2, the call), and the Shepherd's letting his dog keep Pip (Act 1, the call), each on the spine before the fight. |
| 4 | One villain behind every act | yes, bound by BRIEF 5.14 | The Drover and the Bellwether each serve the Shepherd, said on the spine. |
| 5 | Recurring people with wants and placed lines | yes, bound by BRIEF 5.14 | Section 4. Every cast line plays somewhere; the beasts do not speak. |
| 6 | A collectible that makes the path the right one | yes | The pasture (7.4): three or four pieces, the pasture made of what was carried. |
| 7 | The turn teased, never sprung | **no** | It goes with default 2. |
| 8 | Cutscenes at each seam, a near-full heal, no forced fight | yes, bound by BRIEF 5.14 | Section 8. |
| 10 | An optional step pays | yes, in BRIEF 5.14's stronger form | Every optional step pays at once: coin, healing, a card, a tip or a piece. |
| 11 | One object carries the hook | yes | Wren's sack of seed: in the first picture, held at both seams, shaken out at the end. "Sack of seed" names nothing else. |
| 12 | Refrains once a speaker | yes | Each person's refrain plays in one scene only. |

**Choices the owner might have been asked about.** Each can be undone; the last column says how.

| Choice | Alternative | Why this one | How to overrule it |
|---|---|---|---|
| A shepherd and a flock that eats stone | No villain, the sandbox alone; a force under the valley | The sandbox loop is the whole run and a person stands behind it (section 1) | Pick another hook at the theme stop; the run layer, the house and the kit's shape carry over |
| The title *The Night Flock* | *Nightfold*, *Stonefold* | Section 2 | One string in `game.json` (LN12) |
| No genre turn | A turn teased over three acts | LN48: little story | Take defaults 2 and 7 back; a turn and its hints would need writing |
| Pip comes home at the end of Act 1 | Pip carried to the bottom and found in Act 3 | A rescue that runs all three acts is a chase down a hole, the shape the owner turned from; Act 1 ends on a win | Move Pip's return to the ending and give the Shepherd's call a line about him |
| Every fight is a night; home is always morning | One night for the whole run (the last round) | The founder's day and night is the genre's best-known rhythm, and as pictures it is no clock | T6 draws one sky for every screen |
| The Shepherd fights by whistling up ranks | He fights with his own blows | The owner's direction for the last boss (LN45): ranks the row must cut through | A4 designs his moves; the story needs only that he whistles |
| Wren makes at her own bench; Keld forges metal | Keld makes everything (the last round) | In a block-world game the player makes things herself; Keld keeps the metal | A1 or A4 puts both on Keld's page; the lines still read |
| Amos and Pip move into Wren's house in Act 2 | They stay at their own farm | Their house is eaten, and the house filling up is the warm frame's home | Cut the Act 2 home scene's opening line and Amos's line after it |
| No flame below ground; Keld's forge is the only fire | Torches on every wall, as in the founder | A block world drifts to orange on black (finding 7); lampstone does the torch's job in a cool colour | T6's hue check decides |
| The kit's cap is three of four kinds | Every kind every run | LN54: a boss whose every move is taken off does nothing | A4 sets the cap |
| Nothing carried is lost but health | Losing part of the pack on a fall | L62, finding 8 | T3 |
| The Shepherd is fed, not killed | The flock destroyed; the Shepherd dead | The warm frame ends by making things right with the deep | Rewrite *Morning*'s panels 3 to 5 |

## 12. The voice, for the voice page

The synthesis writes `docs/yard/delve/words/VOICE.md` (WORDS.md, "A game's voice"; LN41). This draft's part of it:

**How its people talk.** Plain country talk: a farmer, a smith, a river trader, an old shepherd and two young people.
Short, ordinary sentences, said to the person in front of them. Nobody explains the world. Nobody quips.

- Right: Amos, "Take a loaf. Nights are long." Keld, "Bring me what you dig and I'll put an edge on it."
- Wrong: "The flock grazes the valley because the deep is barren of light." (a line carrying a fact for the plan)
- Wrong: "Stone. Teeth. Night." (fragments ending on a sting)

**Period and trade.**

A hill valley with one farm, a smith in an old quarry and a trader on the river, in no year in particular: farm,
smithing and shepherding talk.

- fold, drover, bellwether, wether, cur, crook
- sheaf, ears (of barley), loaf
- anvil, quarry, vein, shaft, workings
- lampstone, lampcap, rockmoss, lake-iron, toothbreak, bluesilver

Off the list, because the game's own controls say them: dig, make, raise, rest, trade, and the fight's own words, which
are T3's.

## 13. Left for later stages

- **T3: names for the course in this world (LN50).** The rules stand; the names that belong to the last world change.
  Suggested, for T3 to decide:

  | The last world's word | This world's | Why |
  |---|---|---|
  | the Fell, the Salt, the Noon Hall (the Roots) | the Fell, the Hollows, the Fold | the three places (5.2) |
  | bare, slate, bluesilver, salt-iron, roots-metal | wood, stone, bluesilver, lake-iron, toothbreak | the ladder (5.3) |
  | Pail of Daylight | Lamp Dust: a pinch of lampstone thrown for a flash | there is no daylight in a pail and no Stowe to take it from |
  | Raise the Fold | a new name: "the Fold" is now Act 3's place | two things, one word |
  | the night that stayed; the road's dark; the glare | the Fell's night; the Hollows' dark; the Fold's dark | 5.3 |
  | night things | everything that came up from below (5.3) | — |
  | rime | a new word: there is no frost on a green hill | T3 picks |
  | the pieces of the morning (door, dew, song, colour, warmth) | the pasture (the big lampstone; barley, rockmoss, briar, lampcap) | 7.4 |
  | Keld's forge | Wren's bench and Keld's anvil | 6.2 |
  | the lampstone lantern, the larder, the workbench, Tansy's shelves | the lamp post, the root cellar, the workshop, the landing | 6.2 |

- **T3 and A4: the enemies by act.** Act 1: gnawers (many, small), ridge rams (heavy), the Drover's curs (quick; the
  first fight's snapping foe), the Old Ram and the Cur Pack (elites), the Drover. Act 2: rams, swellers (they swell in
  plain sight, then burst), lake snappers (not night things), the Swell Nest and the Lead Ram (elites), the
  Bellwether. Act 3: the flock's young, the Shepherd's dogs, wethers, the Briar Wall's dogs and the Great Wether
  (elites), the Shepherd. Each with its own picture (rule 9).
- **T3, A4: the Shepherd's fight.** He whistles up a rank every turn; the kit takes one thing each off his side, and
  never the whistle (7.4).
- **T6.** Ground colours by act: green and sky blue, teal and cyan, violet and magenta, with indigo and plum in place
  of black. The lights of 5.3, all cool. Voxel figures and a voxel world (LN48), built from models, none like the
  founder's box figures with pixel faces. The house drawn with what was raised on it. The intro's three pictures, a
  picture at each act's close, and the ending's pasture built from the kit.
- **A1.** The shaft as the run page (6.1): three ways down, the sides shut, the harder way marked with its pay. Home
  after any fight. The making page holds the bench and the anvil.
- **A3.** The ladder (5.3) and what is made from each material (6.2).
- **A4.** The pool's depths and fights; what each raised thing does; the Shepherd's moves.
- **The harness.** The theme stop's page shows the title, the hook and the villain first (LN12; ask `T2-stop-page`,
  closed). The synthesis writes the new title and hook into `game.json`.
- **G1 and the style stage.** The cast's and the beasts' models and renders, and rule 9 on them.
