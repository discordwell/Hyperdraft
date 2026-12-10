# Walls Before Dark: the story (T2 round 3, draft-2, the eerie frame)

Stage T2 (story, cast and world) for `delve`, round 3, draft-2, written blind on 2026-12-10. The owner sent the
story back (LN48, BRIEF 5.25): the game should be the block-world sandbox itself (gather, mine, craft, build, last
the night, go deeper for better ore), and the tale of a buried sun goes or shrinks to a line. This draft is new from
his words. It takes the eerie frame LN13 gives this seat, plays it straight, and keeps the tale to one line. The
mechanic stands (the course, Work, built things, the seam, the noise, the forge's ladder), and so does Act 1's
curve on Hard: every foe of the slice keeps its kind and rules, and only its name and picture change (section 12).

Appendix A is this story as data in the shape of `yard/packages/lint/src/story/types.ts`. All fifteen story rules
of `packages/lint/src/story` were run on it from a scratch copy: 0 findings (section 14). Appendix B is the screen
marks: 32 of 32 parity lines marked, none stray.

## On one page

- **The hook.** Every night something comes up out of the ground and takes another house from Sallow, and you have
  just built yours there.
- **To a friend, in ten words.** "Something takes a house a night. I just built mine."
- **The title.** *Walls Before Dark*.
- **The villain.** The Mason: a tall, pale, polite man who lives under the valley. His own village fell in long ago.
  He is building it again down there, out of Sallow's houses, and his mommets (things of cut stone) come up after
  dark to fetch them. He climbs out of the ground on Wren's first night, runs his hand along her wall and says,
  "That's good work."
- **The premise in three sentences (L14).** For a year Sallow's houses have gone one a night: things of cut stone
  come up out of the ground after dark and carry them down. Under the valley the Mason, whose own village fell in long
  ago, is building it again out of Sallow's. Wren has just built the newest house in Sallow, and it is the last one he
  needs.
- **The run.** Act 1, *Sallow*: build walls, last the nights, and break the giant that carries the houses down the
  pit. Act 2, *The Meres*: go down through the hole cut in your own floor into the lake caves, and stop what cut it.
  Act 3, *Low Sallow*: at the bottom is Sallow again, every stolen house set out neat, and an empty plot where yours
  goes. Take his tools off his bench, then take him.
- **What it costs.** Every block you cut is heard below, and the louder you dig the more comes up after you. A
  thin handful of his tools makes a harder last fight.

## 1. The hook

**One sentence.** Every night something comes up out of the ground and takes another house from Sallow, and you have
just built yours there.

**Ten words.** "Something takes a house a night. I just built mine."

**The whole tale is that line.** LN48 asks for little story. The hook is the tale: a player who reads nothing else
knows why the nights matter (that is when they come), why to dig (down to where the houses go), why to build (your
house is the thing at stake) and why to go deeper (the better ore, and him). Everything else is said by pictures:
square holes where houses stood, frost where the mommets walked, and at the bottom the stolen village rebuilt.

**Its stakes fit the tone.** The eerie frame wants a threat that is quiet, close and not quite explained. A village
going missing one house a night, cut out clean, is all three. The stake is the player's own home, the thing a
block-world player cares about most (research finding 15: "the base that grew"). It never grows into a world-ending
threat, and it does not need to: the last fight is for your house.

**It carries the whole run.** All of the theme's verbs serve it.

| Verb | Why the hook asks for it |
|---|---|
| Build | Your house is what he wants. You raise it up one thing an act, and you build walls in every fight. |
| Last the night | They come after dark. In Sallow every fight is a night. |
| Dig | The houses go down the pit, so you go down after them, and every block you cut is heard. |
| Craft | Keld makes what you dig into edges, lights and walls. Cold iron holds an edge against his stone. |
| Go deeper | The better ore is deeper, and so is he. The last tier's metal is found only in his village. |

**Played straight** (the eerie frame's test):

1. Nothing winks at the genre. Nobody in Sallow knows the world is made of blocks; they know that houses go.
2. Nothing is explained that does not need to be. The Mason gets one line of why. The mommets get none.
3. Every loss is paid for on screen. Garth's house is taken and he moves in with Wren; Keld's smithy is taken and
   her forge stands in Wren's yard; Wren's floor is cut through and becomes her way down.
4. The last fight is fought in earnest. His ranks come out of the houses on every run, and no handful of his tools
   stops them.

**Hooks weighed and set aside.**

| Hook | Why not |
|---|---|
| "Stone things come up every night, and somebody down there is making them." | A monster maker is lore to explain, and the player's stake is nobody in particular. Kept inside this hook: the Mason makes the mommets. |
| "Every time you dig, something under the hill hears it." | The noise rule as a story. Sharp, but the stake is only the player's skin, and it carries no last fight. Kept as a world fact (5.1). |
| "Everyone in Sallow went down, and you're the only one who stayed." | A people-taken-below story is the buried sun's shape again, which the owner just sent back. |

## 2. The title

Three titles, each searched on 2026-12-10 as a quoted phrase for games, films and books.

| Title | What the search found | Verdict |
|---|---|---|
| ***Walls Before Dark*** | No game, film or book of that title. Nearest: *All Walls Must Fall* (a spy tactics game). | **The pick.** It is the genre's first lesson, the one every block-world player learns on their first night, and Garth says it in the first scene. It reads as a building game and a night game at once, and it gives nothing away. |
| *Low Sallow* | No work of that title. Near it: *Sallow-Séance* (a tabletop horror-comedy on itch.io), *Fallow* (a game). | Second. The best eerie title, but it names Act 3's reveal and says nothing about building. Kept as Act 3's name. |
| *What Comes Up* | No work of that title found. | Third. Eerie but vague, and its word "what" is in a fact key of the bible (`kit.what`), which the names test would refuse. |

**No identifier carries the title or the hook (LN12).** Every key in Appendix A names a role: people are `player`,
`villain`, `elder`, `smith`, `trader`, `boss-1`; facts are `hook.takes`, `villain.harm`, `kit.fixed`, `turn`; scenes
are act and slot. Run against `games/delve/test/story.test.ts`'s rule, no key of this bible and no key of the pack as
it stands carries a word of *Walls Before Dark* (section 14). The title and the hook go in `game.json` beside each
other, as now.

## 3. The villain, and why each boss must fall

### The Mason

- **Who.** A tall, thin, pale man in a long coat white with stone dust, a mason's square in his belt. Unhurried,
  courteous, never angry. Nobody in Sallow knows his name; Garth calls him the Mason.
- **Why, in his own words.** "Mine fell in, a long time ago. I'm putting it back." His village was under the valley,
  and its roof came down. He has been building it again ever since, and the stone he uses is Sallow.
- **What he wants.** To finish. Every house that went is down there; the last one he needs is Wren's.
- **What he fears.** The roof coming in again.
- **His lines.** "That's good work." (Act 1, to Wren's wall.) "Mine fell in, a long time ago. I'm putting it back."
  (Act 3.) "It's very good. I'll need it." (At the fight.) "Don't. It fell in once." (The ending.)
- **When he is met.** Act 1's call, on every run: the first night. Behind the stone things a tall man climbs out of
  the ground, runs his hand along Wren's half-built wall, says "That's good work," and goes back down.
- **How he is in every act.** Act 1: his mommets take houses, and his Hodman carries them down the pit. Act 2: his
  Cutter cuts under Sallow, and his square-cut diggings lead down. Act 3: his village, his workshop, him.
- **How he ends.** Beaten, not killed. Wren holds the keystone of his roof, and he begs her not to pull it. She sets
  it back: "Keep yours. Leave ours alone." He sits down in his empty village and the mommets stand still. The deep
  is given terms, not destroyed (research finding 14: a bargain with the deep is not spent).

### The chain from each boss to him

| Boss | Answers to the Mason by | The line every run hears |
|---|---|---|
| The Hodman (Act 1) | serves | Garth, Act 1's midpoint: "The Mason made it to carry houses down this pit." |
| The Cutter (Act 2) | serves | Garth, Act 2's call: "What cut your floor is the Cutter. The Mason keeps it cutting under Sallow." |
| The Mason (Act 3) | the villain | — |

### Why each boss must fall, in the words read before the fight

- **Act 1, the Hodman.** A giant mommet built to carry, with a mason's hod on its shoulder.
  - Act 1's midpoint, Garth: "Last night the big one took my house. We call it the Hodman." "Seventy years in
    Sallow, and now I've no roof."
  - At the fight: "The Hodman climbs out of the pit with an empty hod. It has come for your house." Wren: "You took
    Garth's house. You're not having mine."
- **Act 2, the Cutter.** A long, low mommet with picks for forearms, that cuts the ground out from under a house.
  - Act 2's opening: "That night, something cuts up through the floor of Wren's house."
  - At the fight: "The Cutter is cutting up toward Sallow again. It's the one that came through your floor."
- **Act 3, the Mason.**
  - Act 1's house scene, Keld: "They took my smithy the night before you came. Anvil and all."
  - Act 3's opening: the empty plot with four corner stones laid. Wren: "That's where mine goes."
  - Act 3's call: "Yours is the last one I need."
  - At the fight: "The Mason is laying the first stones of your house on the empty plot."

## 4. The cast

Seven people and one passer-by. LN13 asked for about eight; LN48 asks for little story, so the cast is the
smallest that still has a villain, a reason for each boss and somebody at home.

| Person | Key | Role | Wants | Fears | A line of theirs | Introduced by, where | Acts |
|---|---|---|---|---|---|---|---|
| **Wren** | `player` | the player, 22; came to Sallow because the land was cheap, and built a house | a house of her own that stays where she built it | having nowhere to go back to | "This one's mine. I'm staying." | the narrator, the first scene | 1, 2, 3 |
| **The Mason** | `villain` | the villain; lives under the valley | to finish the village he is building below | the roof coming in again | "That's good work." | Garth, the first night | 1, 2, 3 |
| **Garth** | `elder` | the last one left in Sallow, 70; a builder all his life | Sallow with people in it again | being the last one left | "You'll want walls up before dark." | the narrator, the first scene | 1, 2, 3 |
| **Keld** | `smith` | Sallow's smith, 50; her smithy was taken, so her forge stands in Wren's yard | a forge of her own again, and an edge that cuts his stone | her hands going idle | "Bring me what you dig, and I'll make it into something." | Garth, the house scene | 1, 2, 3 |
| **Tansy** | `trader` | a pedlar, 30, with a donkey and a cart; trades by day | somewhere on her road to stop for the night | being caught on the road after dark | "I'm gone before dark, mind." | the narrator, her cart | 1, 3 |
| **The Hodman** | `boss-1` | Act 1's boss; a giant mommet that carries houses | a full hod | a new light | — (mommets never speak) | Garth, Act 1's midpoint | 1 |
| **The Cutter** | `boss-2` | Act 2's boss; the mommet that cuts under houses | to cut | nothing | — | Garth, Act 2's call | 2 |
| *the old miner* | `hermit` | a passer-by in one Act 2 piece | to be let alone | going back up | "Up top is where they take things." | the narrator, *The Old Miner* | 2 |

**Who introduces whom** (as the lint prints it): the narrator introduces Wren and Garth; Garth introduces the Mason,
Keld, the Hodman and the Cutter; the narrator introduces Tansy and the old miner.

**Carried from the last round.** Wren, Keld and Tansy keep their names, with new lives: none of the three was faulted,
and the slice, the pack and the forge's words already use them. Everyone else of the last round goes with the sun.

**Who leaves.** The Hodman at Act 1's close, in pieces. The Cutter at Act 2's close, still, with its picks in the
roof. Nobody dies on screen, and no child is on screen.

**Named, not cast.** The mommets (the Mason's things of cut stone), the people of Sallow who left, and the knockers
of one pool piece, heard and never seen (folk and public: research.md's list, preamble).

## 5. The world

### 5.1 How it works

- **Sallow.** A green valley with a village, a mill, a sheepfold, a birch wood, a spring and a hill. For a year its
  houses have gone one a night. In the morning there is a square hole where a house stood, cut clean, with frost
  round the edge. People left. The land went cheap.
- **Mommets.** Things of cut stone, pinned together with metal, with a pale glint in the chest. They are made: the
  Mason makes them, and they look made because they are (this is where the voxel look has its reason, section 12).
  They come up after dark. They come to the sound of a pick on stone, loudest on ore. A new light stops them for a
  moment. Where they walk they leave frost.
- **Fetchers.** Mommets with a lamp in the chest, sent up for metal: hinges, nails, a mill's iron, a smith's tools.
  They carry their own light, so a new light does not stop them.
- **Below.** Under the hill are the Meres, caves of still lakes. Under the Meres, cut square, are his diggings. At
  the bottom is Low Sallow.
- **Quickmetal.** The pale glint in a mommet's chest. It is what makes them walk, and it is found only in Low Sallow.
- **Every block cut is heard.** The Mason's things come to the sound (the noise rule, 6.1).
- **Lights.** Moonlight; lampstone, the pale green-white stone of the hill's quartz seams, which Sallow uses for its
  lamps; the lichen on the Meres' lake beds, cyan; the Mason's white lamps, set in every wall of Low Sallow. The one
  flame in the game is Keld's forge in Wren's yard, a small warm glow at home, never the lead of a scene.

### 5.2 Three places

The ground colours go round the wheel: night blue and moss green, then teal and cyan, then violet. None is led by
wood, earth or flame (research finding 7, LN9's colour rule, which LN48 keeps).

| Act | Place | Ground | Light | What lives there | Why it fights |
|---|---|---|---|---|---|
| 1, *Sallow* | **Sallow**: the valley's surface (the fold, the mill, the birch wood, the empty houses, the spring) and the hill under it, down to the pit | Moss-green turf over blue-grey slate; frost white where mommets walked; a night-blue sky | Moonlight; lampstone; every fight is after dark | Starving wolves (the flocks are gone, so they come to the houses); a bear the mommets cut through to; mommets; fetchers; something thawing in an ice cave in the hill; the Hodman | Hunger. The Mason sends his mommets up for houses and his fetchers for metal, and they come to the sound of digging. |
| 2, *The Meres* | **The Meres**: caves of still lakes under the hill, and the Mason's square-cut diggings below them | Teal and sea-green stone; still water lit cyan from below | Lichen glowing on the lake beds; past it, the caves' dark | Blind white eels; shellbacks; crawlers; the Great Eel in the deepest mere; watch mommets with lamps in their chests; the Cutter and its crew | Cave things are hungry and bold in the dark. His mommets work his diggings and keep strangers off. |
| 3, *Low Sallow* | **Low Sallow**: the bottom, where every stolen house of Sallow stands again, set out neat and empty, around his workshop | Dressed stone in violet and lilac, every block cut square | White lamps in every wall, so nothing casts a shadow | House mommets that keep the empty streets; menders, big mommets that mend his walls and him; the Blind, pale eyeless things of the deep that feel the ground shake | His mommets keep his village whole and keep him whole. The Blind come to the noise. |

**The deeper, the neater.** Sallow is mossy and uneven. The Meres are wild caves with his square cuts in them. Low
Sallow is all straight lines. The look's arc is the story's: what is made by hand above, what he makes below.

### 5.3 The dark and the light of each place

The mechanic's rules by place (its section 2.11) stand. This is the story under them, with the line every run hears.

| Act | The dark here | What it does in a fight | Your light | What a light set down does | The line |
|---|---|---|---|---|---|
| 1, Sallow | the night | What stands behind the first thing cannot be seen, and its blows get past your guard | lampstone | Shows it; a night thing caught by a new light stops for a moment | Garth: "Keep a light by you after dark. They don't like a new light." |
| 2, the Meres | the caves' dark | Cave things are bold in it and bite harder | lampstone | A cave thing in the light backs off | Garth: "Things down there are bold in the dark. Light them and they back off." |
| 3, Low Sallow | no dark: his lamps light everything from every side, so nothing casts a shadow | Nothing shows what it will do | lampstone, from one side | Throws its shadow, and the shadow shows the move | Garth: "Nothing down there throws a shadow. Set your own light and watch theirs." |

**Night things** are what comes out after dark: Sallow's wolves, bears, mommets and the ice-cave thing, and the
Meres' eels, shellbacks and crawlers. Fetchers and watch mommets carry their own lamps and are not. Low Sallow is
never dark, so nothing there is a night thing.

### 5.4 Materials

| Material | Where | What it is |
|---|---|---|
| slate | Sallow | the hill's stone; the starter's tier |
| bluesilver | Sallow | the hill's ore, blue-white |
| cold iron | the Meres | grey-green ore, cold to the touch; holds an edge against his stone |
| quickmetal | Low Sallow only | pale, and faintly moving; what makes the mommets walk. The ladder's last step and its jump (the reason it is twice the step before: it is alive, near enough) |
| lampstone | Sallow's quartz seams | pale green-white stone that keeps a little light |
| greenstone | the Meres | the caves' stone, for walls and props |

The ladder is bare, slate, bluesilver, cold iron, quickmetal. It avoids the founder's ladder and its colours
(research D8): no wood, no gold, no cyan gem.

### 5.5 What is left out, and why

- **The sun, the well, the night that stayed, and every person of the last round but three.** LN48.
- **No colliery** (LN8, finding 14): no coal, company, scrip, union, strike or flood. The still lakes of the Meres
  never rise.
- **No living devotion, and no myth named.** The knockers are folk and public. "A precious metal dug too deep wakes
  a demon" is not this story: nobody woke the Mason, and he is no demon.
- **No ghost of the player** (research list: Herobrine). The Mason copies houses, never Wren.
- **No world being ended.** The stake stays a village and a house.

## 6. The run between fights

### 6.1 Moving through this world: down, by your own tunnels

The run goes **down through layers**, one an act, as the run layer A1 built (LN28, LN46).

- **The layer.** Each act is one slice of ground, drawn as a cross-section. In Sallow the top row is the valley's
  surface, reached on foot from the house: the fold, the mill, the birch wood, an empty house, the spring. Under it
  is the hill, and the pit runs down its middle. In the Meres and Low Sallow the slice is all below.
- **A dig.** From where her tunnel ends, Wren has three ways on: left, down or right. The rock to either side of the
  three stays shut. Going back up her own tunnels costs nothing, and her tunnel always leads home.
- **What the light shows.** Each of the three ways shows what is in it: a fight, a vein, a cave, a find, a person, or
  plain ground. A way that rings with ore, or shows the track of something big, is the harder way, and shows what it
  pays before it is chosen: the vein's ore, a keepsake (LN46, LN45 (3)).
- **Day and night in Sallow.** In Act 1 each dig is a day's work and its fight is that night: dig by day, fight
  after dark. No count of days is kept or shown (L75). Below, in the Meres it is always dark past the lichen, and in
  Low Sallow it is never dark.
- **The spine is set by depth.** The first time Wren reaches the middle band of an act, its midpoint plays; the late
  band plays the late case; the boss waits at the bottom. The bible's days order depth bands, not a count of digs.
- **The pool is set by place.** Pool pieces sit in cells at or below the depth the bible gives them.
- **The noise is billed later.** Every block Wren cuts is heard below, a pick on ore loudest. The more she has cut
  in an act, the more comes up after her in each fight after. One count an act, no number shown, nothing ever taken
  back (the mechanic's 2.10, unchanged). The story's reason: the Mason's things come to the sound.

### 6.2 The home: Wren's house

Her house on the hill above Sallow, at the head of her shaft. It starts as four walls and a roof. In Act 2 the hole
the Cutter cut through its floor becomes her way down, under a trapdoor.

| Service | Who | What it costs | Every act |
|---|---|---|---|
| Rest | the bed | a loaf of bread from the pack | yes |
| Make and raise a tier | Keld, at her forge in the yard | what was dug; shown before it is paid (L118) | yes |
| Raise one thing on the house | Garth, from what was dug | what was dug | once an act |
| Trade, and a card taken out | Tansy's cart | coin; looking and leaving are free | yes |
| The deck and the pack | the chest by the bed | — | yes |

**The house is built up over the run** (LN14 (3), research finding 15's "base that grew"). One thing is raised each
act, from four; it stands from then on, seen on the house at the top of the cross-section. Three acts, four things:
one is never raised. What each does is the mechanic's 4.3, unchanged; only the names are new.

| Raised thing | What it is | What it serves |
|---|---|---|
| The lamp tower | a lampstone light on a tower over the house | light: the layer below shows more |
| The garden | a walled plot Garth works | rest: bread keeps, and a rest restores more |
| The workshop | a lean-to beside Keld's forge | the forge: Keld works two pieces a visit |
| Tansy's porch | a porch where her cart can stand overnight | trade: a wider stock, and one card taken out free an act |

**People come to it.** Keld's forge is in the yard from the first morning. Garth moves in at Act 1's midpoint, when
the Hodman takes his house. Tansy stops overnight in the ending. The base that grows is the village coming back.

**What Keld makes from what was dug.** Edges from ore (picks, mattocks, chisels at the ore's tier), lights from
lampstone, walls, props and hones from slate and greenstone, or one tier on any card. No recipe grid and no list of
parts (LN3). A Flashstone is never made: it is the lamp out of a fetcher's chest.

### 6.3 What the player carries, and what can be lost

- **Carried.** Health; the deck; the pack (ore by kind, lampstone, slate, greenstone, bread); coin; keepsakes; the
  little stone house (from Act 1's close); in Act 3, the tools taken off his bench; and the act's tunnels.
- **Lost.** Health, and the run when it reaches nothing (L42). The pack is never taken (L62; finding 8's death
  spiral). What digging costs is billed in later fights, so in health.

### 6.4 How this differs from the first game's lead board and from Spire's map

| | Four Dollars' lead board | Spire's map | This run layer |
|---|---|---|---|
| What appears | One new lead a day, at random | The whole act's graph at once | Nothing appears: the ground is set; your light shows the three ways on |
| What decays | Leads go cold | Nothing | Nothing |
| What a choice costs | Days | Nothing beyond the room | Noise: every block cut makes later fights heavier |
| How you read a choice | A hint symbol | A room icon | What is in the way, and the harder way's mark and pay |
| How you move | Pick a lead | Up one node along fixed edges | Dig left, down or right; go back up your own tunnels for nothing |
| Rest, upgrade, shop | The office and the city | Nodes on the map | Always at your house, never in the ground |
| What you build | Nothing | Nothing | Your house, one thing an act, and a village that gathers round it |
| Who draws the map | The game | The game | You do. Its shape is your run. |

## 7. The spine, the pool, and three runs

The spine is what every run sees (L15); the pool sits around it, Act 1's largest: 15, 10, 8. Every case opens with
a line that says why Wren is there and closes with one that leads out (L111). Every line is written to
`docs/yard/harness/WORDS.md`: what the speaker would say aloud, understood by someone who has seen only the game, in
plain sentences. A picture carries what it can.

### 7.1 Act 1, *Sallow*

**Spine.**

| Slot | Day | Scene | What it says |
|---|---|---|---|
| intro | 0 | *Sallow* | Three pictured screens (section 8). "Nobody would tell Wren why the land in Sallow was so cheap." "After dark, things come up out of the ground. Every night, another house goes." Garth: "You'll want walls up before dark." |
| call | 0.5 | *The First Night* | "Behind the stone things, a tall man climbs out of the ground." "He runs his hand along her wall." The Mason: "That's good work." "He goes back down, and they go with him." Garth: "That's the Mason, and those are his mommets. Every house he looks at, they take." Wren: "This one's mine. I'm staying." Then the run's opening choice: Garth opens his shed, and Wren takes one of a pick, bread or a lampstone. |
| office | 0.7 | *Walls Up* | Garth: "This is Keld. She was our smith." Keld: "They took my smithy the night before you came. Anvil and all." "Bring me what you dig, and I'll make it into something." Garth: "Keep a light by you after dark. They don't like a new light." |
| office | 0.8 | *Tansy's Cart* | "A pedlar's cart comes up the valley road behind a donkey." Tansy: "I'll trade with anyone. I'm gone before dark, mind." |
| cold open (one of three) | 1 | *Wolves at the Fold* / *Stone at the Door* / *Fetchers at the Mill* | Opens: "Wolves at the fold, after the last of Garth's sheep." / "Mommets at your door, feeling along the stones." / "Lamps moving at the old mill: fetchers, mommets with lamps in their chests, after the mill's iron." Closes: "The fold holds. The wolves go back up the hill." / "They come apart where they stand. There's frost on your door." / "They go back down with nothing. The millwheel keeps its pins." |
| midpoint | 6 | *The Pit* | Opens: "Where Sallow's inn stood there's a pit, cut square, going straight down." Garth: "Last night the big one took my house. We call it the Hodman." "Seventy years in Sallow, and now I've no roof." "It stood and looked at my house a long while first." (cover: "Thieves look before they take.") "The Mason made it to carry houses down this pit." "I'll stop at yours, if you'll have me." A fight. Closes: "Far down the pit, something big is climbing." |
| late | 10 | *The Pit's Edge* | Opens: "Your tunnel breaks into the side of the pit. Frost all round it, and mommets climbing." A fight. Closes, Wren: "It's coming. I can hear the stones knocking in its hod." |
| boss | 12 | *The Hodman* | Opens: "The Hodman climbs out of the pit with an empty hod. It has come for your house." Wren: "You took Garth's house. You're not having mine." Closes: "It comes apart into the stones it carried." |
| cutscene | 13 | *What It Carried* | Section 8. Holds the first thing nothing explains. |

**Pool** (15). Every optional step pays at once (B 5.14). An elite pays a keepsake.

| Piece | Day | Kind | Opens | Closes | Optional step, and what it pays |
|---|---|---|---|---|---|
| *The Trapper's Camp* | 2 | fight | "A trapper's camp in the birch wood, still warm, with nobody in it." | "You take his snares. Wolves come to the smell of them." | Reset his snares: healing |
| *The Birch Wood* | 2 | fight | "Wolves in the birch wood, between you and home." | "They slink off. You carry an armful of wood home." | Cut a second armful: coin |
| *The Trapper's Cache* | 3 | follow-up of the camp, no fight | "His snares all point one way: to a cairn, and a cache under it." | "Coin and a good knife, wrapped in oilcloth." | Open the cache: coin |
| *Bluesilver* | 3 | fight (mommets, come to the ringing) | "A vein of bluesilver in the hill. Your pick rings on it." | "The ringing brought them. The vein is yours." | Dig the whole vein: coin |
| *Bear in the Hill* | 3 | fight | "The mommets cut through a bear's den, and it woke angry." | "It was only hungry. It goes back to sleep for good." | — |
| *The Ice Cave* | 4 | fight | "Your pick opens a cave of blue ice. Something in it is thawing." | "It stops moving. The ice keeps the rest." | Chip out what the ice kept: a card |
| *Knocking* | 4 | no fight | "Something knocks in the rock ahead, three and three." | "In the morning the crust is gone, and there's ore where it was." | Leave it a crust: coin |
| *The Measurer* | 4 | elite | "A tall mommet going from house to house, holding a notched stick against the walls." "It holds the stick to every wall and window, the way a builder would." (cover: "Garth says it's feeling for the weak ones.") | "It breaks across the lane. Its stick is notched all over." | — |
| *The Empty House* | 5 | fight | "A house still standing, door open, table laid for four. Mommets at the windows." | "Nobody comes back for supper. You take the lamp off the table." | Take the lamp: a card (a Lampstone) |
| *The Dropped Lamp* | 5 | fight | "A fetcher's lamp lies in a tunnel, still lit. Mommets stand off from its light." | "You take the lamp. They don't follow you." | Carry the lamp home: a card (a Flashstone) |
| *A Note Under the Door* | 5 | no fight | "In the morning there's a note under your door, in very neat writing: Good work. Change nothing." | "Garth reads it twice and tears it up." | — |
| *The Old Level* | 6 | fight | "A miners' level in the hill, cut by hand long ago. Something gnaws in it." | "Their marks on the wall point deeper." | Read the old marks: a tip |
| *The Frozen Spring* | 7 | fight | "Sallow's spring, frozen hard where the mommets walked past it." | "The water runs again, a little." | Cut the spring free: healing |
| *The Lamp-Bearer* | 7 | elite | "A big fetcher with six lamps in its chest, come for Keld's tools." | "It goes back down the pit with nothing." | — |
| *Straight Down* | 8 | fight | "You dug straight down, and the floor dropped you into a den of wolves." | "Next time, you'll dig down in steps." | — |

**Links (L14).** The camp leads to its cache. *Bluesilver* shows what the noise is before any rule names it. *The
Measurer* and *A Note Under the Door* each read alone, and together they say he is studying houses.

### 7.2 Act 2, *The Meres*

**Spine.**

| Slot | Day | Scene | What it says |
|---|---|---|---|
| cutscene | 0 | *The Hole in the Floor* | Section 8. *(The Cutter cut through Wren's floor.)* |
| call | 0.5 | *Down the Hole* | "The hole opens into a cave so big your light doesn't reach the far side." Garth: "The Meres. Lakes all the way down, and still as glass." "What cut your floor is the Cutter. The Mason keeps it cutting under Sallow." |
| cold open (one of three) | 1 | *Eels in the Mere* / *Crawlers on the Shore* / *Watch on the Shelf* | Opens: "White eels come up out of the still water toward your light." / "Crawlers on the lake shore, feeling for you in the dark." / "Mommets with lamps in their chests, keeping watch on a shelf of rock." Closes: "The water goes still again." / "They scatter back into the cracks." / "Their lamps go out one by one." |
| office | 1.5 | *A Lid on the Hole* | Keld: "Bring me the iron from down there. It holds an edge against his stone." Garth: "Things down there are bold in the dark. Light them and they back off." Wren: "Every stone on the cart tracks down there is cut the same size." (cover: "Masons square their stone to stack it.") |
| midpoint | 6 | *Square Cuts* | Opens: "The caves end at a wall cut dead square. Past it, steps go down." Garth: "Nobody cuts that neat but him." A fight. Closes: "Far down the steps, a hammer knocks, slow and steady." (cover: "Water dripping, Garth says.") |
| late | 10 | *Under Sallow* | Opens: "A gallery cut up into the roof, right under where Sallow should be." Wren: "There are chalk marks on the roof, like the plan of a street." (cover: "Miners mark where they've been.") A fight. Closes: "The Cutter's picks are going, close by." |
| boss | 12 | *The Cutter* | Opens: "The Cutter is cutting up toward Sallow again. It's the one that came through your floor." Closes: "Its picks stop in the roof." |
| cutscene | 13 | *The White Stair* | Section 8. |

**Pool** (10).

| Piece | Day | Kind | Opens | Closes | Optional step, and what it pays |
|---|---|---|---|---|---|
| *A Lamp on the Water* | 2 | fight (eels) | "A lampstone floating on the lake, tied to a raft. Eels around it." | "Wet footprints go up the shore." | — |
| *The Old Miner* | 3 | follow-up of the raft, no fight | "An old miner living on a dry ledge. He came down years ago and stayed." He says: "Up top is where they take things. Down here they leave you be." | "He gives you a cold iron pick he doesn't need." | Share your bread: a card |
| *The Worn Track* | 3 | fight (crawlers) | "A track worn smooth in the cave floor, by things carrying stone." "Every stone that went down it was cut to the same size." (cover: "That's how a mason stacks them.") | "Crawlers were following it. So are you." | — |
| *A Little Mill* | 4 | no fight | "On a ledge sits a stone mill the size of your hand, just like Sallow's." "Its wheel turns when you blow on it." (cover: "Some miner carved it to pass the time.") | "You take it home for Garth." | Take it to Garth: a tip |
| *The Shell* | 4 | fight | "A shell as big as a cart, coiled on the shore, and something living in it." | "Empty now. Its pearl glows like the lakes." | Take its pearl: coin |
| *His Chisel* | 5 | fight (mommets) | "A mommet cutting steps with a fine steel chisel." | "It drops the chisel. The handle is worn to a man's hand." | Keep the chisel: a tool for Act 3's kit |
| *The Great Eel* | 5 | elite | "Something long sleeps in the deepest mere. It isn't sleeping now." | "It sinks back down, in pieces." | — |
| *The Clear Lake* | 6 | no fight | "A lake lit from below by its own lichen, clear to the bottom." | "You come up cold, with the pick." | Dive for the pick on the bottom: a card |
| *The Watch Stair* | 7 | fight (watch mommets) | "Watch mommets on a stair, lamps lit in their chests." | "They run down the stair to tell him." | — |
| *The Cutter's Crew* | 8 | elite | "Six mommets cutting a gallery up toward Sallow, and a big one driving them." | "The gallery stops. Their picks lie where they fell." | — |

**Links.** The raft leads to the old miner. *His Chisel* carries a tool into Act 3. *A Little Mill* and *The Worn
Track* each read alone as a cave oddity, and together they say someone is building.

### 7.3 Act 3, *Low Sallow*

**Spine.**

| Slot | Day | Scene | What it says |
|---|---|---|---|
| cutscene | 0 | *Low Sallow* | Section 8. *(The turn, stated in a picture; his stakes.)* |
| call | 0.5 | *The Mason at Home* | "The Mason comes out of Garth's house, dusting off his hands." The Mason: "Mine fell in, a long time ago. I'm putting it back." "Yours is the last one I need." Garth: "He's even put my chair back where it was." |
| cold open (one of three) | 1 | *House Mommets* / *Two Menders* / *The Blind* | Opens: "Mommets sweeping a street nobody walks on." / "Two menders, setting stones back into a wall you cracked." / "Pale things with no eyes, come up from below to feel the ground shake." Closes: "The street is swept and empty again." / "The wall stays cracked." / "They go back down into the cracks." |
| office | 1.5 | *His Tools* | Keld: "Every tool you take off his bench is one he can't use on you." "That pale metal down there is quickmetal. It's what makes them walk." Garth: "Nothing down there throws a shadow. Set your own light and watch theirs." Tansy: "I've never stopped anywhere a whole night. I might, here." |
| midpoint | 6 | *The Keystone* | Opens: "In Low Sallow's square stands the pillar that holds his roof up." "Even the pump in the square is Sallow's, handle and all." Garth: "Pull that keystone, and his whole Sallow comes down." "Wren works the keystone loose. The roof creaks and holds." A fight. Closes: "Menders come running to set it back." *(The kit's fixed piece.)* |
| late | 10 | *His Workshop* | Opens: "His workshop, with a plan of every house in Sallow pinned to the walls." Wren: "Mine's on the wall too, with every stone counted." A fight. Closes, Garth: "He's in there. He's started on yours." |
| boss | 12 | *The Mason* | Opens: "The Mason is laying the first stones of your house on the empty plot." The Mason: "It's very good. I'll need it." Wren: "You can't copy it. It isn't finished." Then one line for each tool the kit holds (7.4). Closes: "He puts his tools down." |
| ending | 13 | *Morning* | Section 8. |

**Pool** (8). Two rooms and both elites give a tool; the rest pay through their optional steps.

| Piece | Day | Kind | Opens | Closes | Optional step, or what it gives |
|---|---|---|---|---|---|
| *Garth's House* | 2 | fight (house mommets) | "Garth's house, down to the crack in the step. Mommets inside, keeping it tidy." "Even the crack in the step is there." | "Garth sits in his own chair a moment, then gets up." | Let Garth sit a while: healing |
| *Keld's Smithy* | 4 | fight (menders) | "Keld's smithy, anvil and all, cold and swept." | "You can't carry the anvil. You take her best tongs back for her." | Take her tongs: a card |
| *The Lamp Room* | 5 | fight | "A room full of lamps, all lit, all the same." | "One lamp has his marks on it. You take it." | gives his **lamp** |
| *The Big Mender* | 5 | elite | "The biggest mender, with a mallet that isn't stone." | "It falls. The mallet in its hand is his." | gives his **mallet**, always |
| *The Inn* | 5 | fight (house mommets) | "Sallow's inn, tables laid and every chair empty. Mommets wipe the tables." "Every cup is the right way up, the way Sallow's innkeeper kept them." | "Nobody has ever eaten here." | Search the cellar: coin |
| *The Measuring Room* | 7 | fight | "Rods and strings across a room, measuring a house that isn't there." Wren: "It's my house they're measuring. The door's where my door is." | "His measure hangs on a nail, notched to the last inch." | gives his **measure** |
| *The Crack in the Street* | 7 | fight (the Blind) | "A crack in the street, and pale things climbing out of it toward the noise." | "They go back down. The street stays cracked." | — |
| *His Foreman* | 8 | elite | "The oldest mommet he has, working with his second chisel." | "It stops. The chisel in its hand is his." | gives his **chisel**, always |

### 7.4 The collectible: his tools

- **What they are.** The tools the Mason makes and mends with. Keld says it in Act 3's house scene, on every run:
  "Every tool you take off his bench is one he can't use on you." Four kinds, each one small object a voxel model
  can show: his **chisel**, his **mallet**, his **lamp**, his **measure**.
- **The fixed piece.** The keystone of his roof, worked loose at Act 3's midpoint on every run. It is why the fight
  can end: with it in her hand, Wren can bring his whole village down, and he knows it.
- **The dealing rule** (the last round's, which passed, with new things in it). The kit holds the keystone outside
  the cap and at most three tools, one of each kind. *His Chisel* in Act 2 can carry the chisel in. In Act 3 the Lamp
  Room and the Measuring Room give theirs when the kit lacks that kind and has room; the Big Mender and his Foreman
  always give theirs, replacing the oldest ordinary tool if they must. If the kit holds fewer than two tools when Wren
  reaches him, his workshop gives the rest. So every run ends with three or four pieces, the keystone counted.
- **Measured.** Over 1,000 routes (seed 7, each optional step taken half the time): **366 end with three pieces and
  634 with four, over 10 finales.** Setting the Lamp Room at day 5 and the Measuring Room at day 7 made a thin kit a
  real outcome (843 routes had four when both sat at days 3 and 4).
- **What each takes off his side at the fight.** Each tool weakens one of his things; none stops one outright, and
  his ranks come out of the houses on every run (LN45 (1): the last boss acts every turn; LN54: the last round's kit
  made every one of his moves dead). Which number each changes is the mechanic's and A4's; the kinds and lines are
  the story's.

| Tool | The line at the fight | What it takes off his side |
|---|---|---|
| keystone (every run) | in Wren's hand: why the fight can end | — |
| chisel | "He reaches for his chisel. The ones he calls come out half cut." | the ranks he calls out of the houses come weaker |
| mallet | "Without his mallet, nothing of his mends." | his mending, and his menders' |
| lamp | "You hold up his own lamp, and his shadow shows what he'll do." | his hidden moves in the glare |
| measure | "He reaches for his measure. It isn't there, and his first blow goes wide." | one great blow, once |

- **Why the path is always the right one.** At the end each tool Wren took is put to work rebuilding Sallow up top,
  and the last picture shows exactly those (section 8). A run with the chisel and the lamp gets Keld's forge with his
  chisel over it and his lamp over Wren's door.
- **LN54's second option fits the story.** If A4 takes the balance read's change 4 (one piece given up, chosen by
  the player), the story's form is: at the fight the Mason asks for one tool back, and the player chooses which. No
  line is written for it until A4 decides.

### 7.5 The turn, and how it is teased

- **The turn.** He is not taking Sallow to have it. He is building it again, down below, house for house, and yours
  is the last. Stated at Act 3's opening in one picture and two lines, on every run.
- **The first thing nothing explains** comes at Act 1's close, on every run: in the bottom of the Hodman's hod sits a
  little stone house, carved down to the last window. It is Wren's. Nobody explains it.
- **The hints, each with its plain cover before the turn, rising by act: 3, 5, 7** (Act 3's come after the turn and
  need none). On the spine alone they run 2, 3, 4, so the rise holds on a run that sees no pool piece. Counted run by
  run over 1,000 sampled runs, the hints a player hears rise act by act on 904 runs; Act 3 hears as many as Act 2 on
  64 and fewer on none.

| Act | Where | The hint | Its cover |
|---|---|---|---|
| 1 | *The Pit* (spine) | Garth: "It stood and looked at my house a long while first." | "Thieves look before they take." |
| 1 | *The Measurer* (pool) | "It holds the stick to every wall and window, the way a builder would." | "Garth says it's feeling for the weak ones." |
| 1 | *What It Carried* (closing) | "In the bottom of its hod sits a little stone house, carved down to the last window." | none: the first thing nothing explains |
| 2 | *A Lid on the Hole* (spine) | Wren: "Every stone on the cart tracks down there is cut the same size." | "Masons square their stone to stack it." |
| 2 | *Square Cuts* (spine) | "Far down the steps, a hammer knocks, slow and steady." | "Water dripping, Garth says." |
| 2 | *Under Sallow* (spine) | Wren: "There are chalk marks on the roof, like the plan of a street." | "Miners mark where they've been." |
| 2 | *The Worn Track* (pool) | "Every stone that went down it was cut to the same size." | "That's how a mason stacks them." |
| 2 | *A Little Mill* (pool) | "Its wheel turns when you blow on it." | "Some miner carved it to pass the time." |
| 3 | *Low Sallow* (opening) | the turn, stated | — |
| 3 | *The Mason at Home* (spine) | Garth: "He's even put my chair back where it was." | after the turn |
| 3 | *The Keystone* (spine) | "Even the pump in the square is Sallow's, handle and all." | after the turn |
| 3 | *His Workshop* (spine) | Wren: "Mine's on the wall too, with every stone counted." | after the turn |
| 3 | *Garth's House*, *The Inn*, *The Measuring Room* (pool) | the crack in the step; the cups; "The door's where my door is." | after the turn |

### 7.6 Three runs, as players would tell them

**A careful run, on Regular.** "The old man said get walls up before dark. First night, this tall guy climbs out of
the ground behind a bunch of stone things, pats my wall and says it's good work. Creepy. Wolves at the fold first. I
dug sideways a lot: a trapper's camp with nobody in it, then his cache, then a bluesilver vein that brought the
mommets running. A tall mommet was going round measuring houses with a stick. Then the big one with the hod took
Garth's house, and Garth moved in with me. I built a garden. When I broke the Hodman there was a little stone model
of my house in its hod. That night something cut up through my floor. Down the hole there's a cave so big my light
didn't reach the other side, all lakes. I took the Mason's chisel off a mommet down there. After the Cutter there's a
white stair, and at the bottom of it is Sallow. All of it, rebuilt, and an empty plot where mine goes. I got his lamp
and his mallet. He couldn't mend anything and I could see what he was going to do. In the morning Keld hung his
chisel over her forge and his lamp went over my door."

**A fast run, on Hard.** "I dug straight down and fell into a den of wolves. Didn't dig much after that, so the
fights stayed light. Fetchers at the mill the first night. Found a note under my door: good work, change nothing.
The Hodman nearly had me. In the caves I fought the Great Eel and the Cutter's crew. In Low Sallow I only got the big
mender's mallet, and his workshop had his measure. His mommets kept coming out of the houses and I couldn't see a
thing he was going to do. Same ending: Garth fixing doors with his mallet, and the new houses going up straight."

**A thin run.** "Mommets at my door the first night. The ice cave, then something knocking in the rock; I left it a
crust and got ore. Never found anything of his in the caves. In Low Sallow I fought through Garth's house, and he sat
in his own chair for a minute, which got me. I got Keld her tongs back. I didn't find his tools before the end, so
his workshop gave me two. Hard fight. Morning anyway, and Tansy finally stopped the night."

Each telling holds together without a piece another run had, and the spine gives each the same story: the houses
going, the Mason, the pit, the hole in the floor, Low Sallow, the morning.

## 8. The intro, the seams and the ending

**The intro: three pictured screens (LN47).** Few words, no painted words. Then the first night is a fourth picture.

1. *Picture:* a green valley at evening, a village with square gaps where houses stood, Wren on the road with a pack
   and a pick. "Nobody would tell Wren why the land in Sallow was so cheap."
2. *Picture:* night; stone figures climbing out of a square hole; a house going down in pieces; frost on the grass.
   "After dark, things come up out of the ground. Every night, another house goes."
3. *Picture:* morning; Wren laying her first wall on a bare hilltop; an old man at the last door in Sallow. Garth:
   "You'll want walls up before dark."

**Each seam** plays the boss's close, the rewards, a closing cutscene, a heal (full on Regular, near-full on Hard;
A6 sets the share), the act card, an opening cutscene, then Wren's house. No fight comes before the house. Each
cutscene with its act card is inside 48 words (the seams check counts them).

**Between Acts 1 and 2: closing, *What It Carried*** (34 words)

1. Its stones are Sallow's: a door, a chimney, Garth's front step.
2. In the bottom of its hod sits a little stone house, carved down to the last window.
3. Wren: "That's mine."
4. Garth: "Then he wants yours next."

**Act card:** *Act Two: The Meres*

**Opening, *The Hole in the Floor*** (42 words with the card)

1. That night, something cuts up through the floor of Wren's house.
2. In the morning there's a square hole, and cold air coming up it.
3. Keld: "Cut as clean as cheese. No mommet did that."
4. Garth: "It went back down. It'll come again."

**Between Acts 2 and 3: closing, *The White Stair*** (33 words)

1. The Cutter goes still. Behind it a stair goes down, every step the same, lit white from below.
2. Garth: "Nobody lights a stair unless he wants it used."
3. Wren turns the little stone house over in her hands.

**Act card:** *Act Three: Low Sallow*

**Opening, *Low Sallow*** (44 words with the card)

1. At the bottom of the stair is Sallow: every house that went, set out neat and empty.
2. Garth: "That's my house. And Keld's smithy, anvil and all."
3. In the middle there's an empty plot, with four corner stones laid.
4. Wren: "That's where mine goes."

**The ending, *Morning*.** The fixed panels:

1. Wren holds up the keystone.
2. The Mason: "Don't. It fell in once."
3. Wren: "Keep yours. Leave ours alone."
4. She sets it back. He sits down in his empty village, and the mommets stand still.
5. Up top it's morning, and nothing came in the night.

Then one panel for each tool the run took:

- chisel: "Keld hangs his chisel over her forge."
- mallet: "Garth sets new door frames with his mallet."
- lamp: "His lamp hangs over Wren's door."
- measure: "The new houses go up straight, by his measure."

Then: "People come back up the valley road, and Tansy's cart stops for the night." And the last: "On Wren's shelf sits
the little stone house. Hers has grown since." The picture behind them is Sallow in the morning with new houses going
up around Wren's, drawn from what she raised on her house and the tools she took. Two runs with different kits get
different last pictures.

## 9. The screen list against both parity tables

Marked by hand, as before, and checked with the harness's own parity reader (`harness/reference/parity.ts`): 32 of
32 lines marked, none stray. Appendix B is the marks in `bible/screens.json`'s shape.

**Slay the Spire's fifteen** (`yard/harness/reference/parity.json`).

| # | Screen | Mark |
|---|---|---|
| 1 | Title and character select | **changed.** One player, Wren, so no character select. New run, continue, Regular or Hard, and the seed. |
| 2 | Neow (run start) | **changed.** After the first night Garth opens his shed: take one of a pick, bread or a lampstone. No blessing-giver. |
| 3 | Map | **changed.** Your own tunnels down through the act's slice: three ways on, the rock either side shut, the harder way marked with its pay. Drawn as you dig. |
| 4 | Top bar | **ours.** Health, coin, the pack (ore by kind, bread), keepsakes, the act and the depth. |
| 5 | Combat | **ours.** The course and Work; intents shown unless the place's dark hides them; no timer. |
| 6 | Card reward | **ours.** Pick one or skip; the next tier on a peek; rarity on the frame; a harder way's fight offers better. |
| 7 | Combat rewards | **ours.** Coin, ore, bread, a keepsake, a card reward, each taken or left. |
| 8 | Rest site | **changed.** Wren's house: the bed (eats bread), Keld's forge, one thing raised an act. Never in the ground. |
| 9 | Merchant | **changed.** Tansy's cart at the house: look and leave free, buy, have a card taken out. |
| 10 | Event (? room) | **changed.** Caves, finds and people in the ground, each with a way in, a way out and an optional step that pays. |
| 11 | Treasure | **changed.** Veins and caches in the ground, taken or left; a vein is loud. |
| 12 | Boss relic choice | **ours.** After each boss, one of three keepsakes, or none. |
| 13 | Deck view | **ours.** |
| 14 | Death and victory | **ours.** Death says what got Wren and how deep. Victory is *Morning*, drawn from the tools the run took. |
| 15 | Run history and compendium | **ours.** Every run recorded and replayable; the wiki is the compendium. |

**The founder's seventeen** (`docs/yard/delve/research/parity.json`).

| # | Screen | Mark |
|---|---|---|
| 1 | Starting a world | **changed.** Regular or Hard and a seed. Death always ends the run, so no one-life switch. No world type. |
| 2 | First-time hints | **ours.** Garth's three lines on the first day and night, then hints inside the first dig and the first fight. |
| 3 | The world, with its bar and meters | **changed.** Health, bread, ore, coin and the light on screen. Sallow's night sky is never a clock. The noise shows as what stirs past the light, never a number. |
| 4 | Inventory and its small grid | **changed.** The deck and the pack at a glance from the house. No crafting grid (LN3). |
| 5 | Crafting table and recipe book | **changed.** Keld's forge lists what she can make now, greys out what is short, says what is missing, shows the result first. No grid. |
| 6 | Furnace | **absent.** Smelting time and fuel need a clock between digs (L75). Its job in a fight is the hone. |
| 7 | A chest | **changed.** The chest by the bed shows the pack and the deck; nothing is ever lost, so it is a view. |
| 8 | Sleeping and the night | **changed.** The bed heals and eats bread; it never skips a night. In Sallow every fight is a night. |
| 9 | Death and respawn | **changed.** Death ends the run (L42) and names its cause. No respawn. |
| 10 | Goals screen | **absent.** The goal is said on the first night and the way is down. |
| 11 | The map | **ours.** Filled by digging, as the founder's is by walking. |
| 12 | Enchanting | **absent.** A half-seen gamble on power breaks look-before-you-spend (L118). |
| 13 | The anvil | **changed.** Keld raises one card one tier, result and price shown first. |
| 14 | Trading | **changed.** Tansy's cart, coin only, stock by act, no ranks. |
| 15 | Smithing: the ladder's top step | **ours.** In Low Sallow Keld raises a card the last tier with quickmetal, found only there. This is the spike. |
| 16 | Winning: the closing text and credits | **ours.** *Morning*, built from the tools the run took, then credits, then the title. |
| 17 | Pause and statistics | **ours.** Pause, and the run's counts: blocks dug, fights, tools taken, the deepest row. |

## 10. Every proper name, checked

Against research.md's "Belongs to one game" list, the first game's list, and a web search on 2026-12-10.

| Name | What it is | Result |
|---|---|---|
| *Walls Before Dark* | the title | Clear (section 2). |
| Sallow, Low Sallow | the village; its copy below, Act 3 | Clear as places. *Sallow-Séance* is a tabletop game title, not a place. |
| the Meres | Act 2's caves | A plain word (a mere is a lake). |
| Wren, Keld, Tansy | the player, the smith, the pedlar | Carried; checked in round 1. |
| Garth | the last one left | A common name. Not on either list. |
| the Mason | the villain | A trade word. No game villain of that bare title on the lists. |
| mommet | the Mason's things of cut stone | An old dialect word for a doll or scarecrow; folk and public. No game creature of that name found. Not a golem, an Iron Golem or any of the list's creatures: a mommet is a made figure of cut stone pinned with metal, man-shaped, with no pixel face, no flower, no green, and it never carries a block in its arms. |
| fetcher, watch mommet, house mommet, mender, the Blind | kinds of his things | Plain words. "The Blind" is no game's creature on the lists. |
| the Hodman | Act 1's boss | A hodman is a labourer who carries a mason's hod. Chosen over "the Hod": *Blue Archive* has a raid boss named Hod. |
| the Cutter | Act 2's boss | A plain word. |
| the Great Eel, Mere Eel, shellback, crawler | the Meres' animals | Plain words. No "Guardian", "Drowned" or "Sea Serpent" of the founder. |
| quickmetal | the last tier's metal | No game or work of that name found. Not Netherite; not drawn cyan. |
| cold iron, greenstone, slate, bluesilver, lampstone | materials | Folk or plain words, or carried (lampstone kept apart from the founder's glowstone, as before). |
| Flashstone | a lamp from a fetcher's chest, used up for one flash | A plain compound; quartz struck in the dark does flash. No game item of that name on the lists. |
| the keystone; chisel, mallet, lamp, measure | the kit | Plain words. |
| the lamp tower, the garden, the workshop, Tansy's porch | raised things | Plain words. |
| the Measurer, the Lamp-Bearer, the Big Mender, his Foreman | elites | Plain words. |

**Overlap with Four Dollars' Act 2.** No line uses colliery, scrip, union, flood, coal, company, strike, sluice, black
water, special police, mayor or shift.

**What echoes the founder, and how it differs.** Night things come out in the dark and a light keeps them off: the
genre's, never numbered light levels. The mommets take houses: they cut whole houses away from below and carry them
down a pit; they never pick up a single block, never teleport and are never angered by a look (the list's
Enderman). A new light stops a mommet for one moment; it does not freeze while watched (the list's Creaking).

## 11. The theme's verbs and the genre's moments

**The verbs, in this world's words (LN4).**

| Verb | In the story | In the mechanic (unchanged) | On the screen |
|---|---|---|---|
| Dig | Your own tunnels down after the houses; every block cut is heard | The seam's face; ore to the forge; the noise | A block taken out of the slice; frost and rings at the seam's face |
| Craft | Keld makes edges, lights and walls from what you dig | The ladder's tiers, a piece's rival uses, the hone | A card's face shows its metal |
| Build | Your house, raised one thing an act; walls in every fight | Built things keep their block | Stacked blocks on the course; the house at the top of the slice |
| Last the night | In Sallow every fight is after dark; below, each place's own dark | Each place's dark and its light | Moonlight and lampstone; the glare in Low Sallow |

**The genre's moments (research finding 15), and where each is.** LN48 asks for more of the kind of game the owner
named, without anything that is the founder's own.

| The moment players name | Where it is |
|---|---|
| Arriving with nothing in an empty or ruined place | The intro: Sallow with its houses gone |
| Walls up before the first night | Garth's first line, and the title |
| The first night, in a hut you made | The call: the first night at Wren's half-built house |
| Gathering wood by hand | *The Birch Wood*: an armful of wood home |
| The first ore | *Bluesilver*: a vein that rings, and what the ringing brings |
| Digging straight down | *Straight Down*: the floor gives way into a den; "Next time, you'll dig down in steps." |
| The cave that opens into a vast room | Act 2's call: "a cave so big your light doesn't reach the far side" |
| Better ore deeper | bluesilver, cold iron, quickmetal, by depth |
| The base that grew | Wren's house, raised an act at a time, with Garth, Keld and Tansy coming to it |
| A garden and bread | The garden; a loaf to rest |
| A last boss far below | The Mason, at the bottom |

## 12. What this world names for the mechanic, the pack and the look

**Renames for the mechanic stage (LN50: it keeps its rules and takes the new world's names).** Old name, then new.
Every rule stays.

| Kind | Last round's | This world's |
|---|---|---|
| places | the Fell; the Salt; the Noon Hall (the Roots) | Sallow; the Meres; Low Sallow |
| ladder | bare, slate, bluesilver, salt-iron, roots-metal | bare, slate, bluesilver, cold iron, quickmetal |
| stones | slate, salt-block, lampstone | slate, greenstone, lampstone |
| home | the Hanging House; Amos's loaf down the chain | Wren's house; Garth's loaf as each act opens |
| raised things | the lampstone lantern, the larder, the workbench, Tansy's shelves | the lamp tower, the garden, the workshop, Tansy's porch |
| built things | Drystone Wall, Lampstone, Cairn, Hone, Set a Prop | the same names |
| the strong light | Pail of Daylight (taken from Noonmen) | Flashstone (the lamp out of a fetcher's chest), never made |
| the dark's words | the splinter's light; night things; Ravenous; the glare; rime | Wren's light; night things; Ravenous; the glare; rime (frost where mommets walk) |
| the kit | dew, song, colour, warmth; the eastern door's pin | mallet, chisel, lamp, measure; the keystone (each takes the same job as the one above it) |
| spikes | Temper, Raise the Fold, Light the Room, Struck Lode | the same names: each is a plain word here, and the fold is Sallow's |

**The foes, kind for kind** (A3 and A4 rename them; every number and flag stays, so Act 1's curve on Hard stands as
the owner approved it, LN43).

| Act | Last round's | This world's | Night thing |
|---|---|---|---|
| 1 | Starving Wolf (snaps) | Starving Wolf | yes |
| 1 | Risen Stone | Mommet | yes |
| 1 | Noonman | Fetcher | no: it carries its own lamp |
| 1 | Woken Bear | Woken Bear | yes |
| 1 | The Thaw (elite) | The Thaw: something the mommets cut out of an ice cave | yes |
| 1 | The Great Tor (boss, snaps) | The Hodman | yes |
| 2 | Salt-Eel; Coiled Shell-Beast; Road-Crawler | Mere Eel; Shellback; Crawler | yes |
| 2 | Stair Watch | Watch Mommet | no: it carries its own lamp |
| 2 | Sea Serpent (elite) | The Great Eel | yes |
| 2 | Maren (boss, calls the watch) | The Cutter (calls watch mommets) | no |
| 3 | Household; Cage-Tender; Heat-Hungry | House Mommet; Mender; the Blind | no: Low Sallow is never dark |
| 3 | Aldous Stowe (boss) | The Mason: calls ranks out of the houses, mends through his menders, hides his moves in the glare, strikes | no |

Fights keep their names where the name fits (*Wolves at the Fold*, *Three Wolves*, *The Ice Cave*, *Watch on the
Shelf*, *Shell and Eel*) and take new ones where it named the old world (*The Stones Get Up* is *Stone at the Door*,
*The Bread Store* is *Fetchers at the Mill*, *Two Cage-Tenders* is *Two Menders*, *The Heat-Hungry* is *The Blind*,
*The Household* is *House Mommets*, *The Kept Rooms* is *The Inn*).

**For the look (LN48: voxel-built figures and world; LN9's colour rule stands).**

- The mommets are where the voxel look is truest: they are made of cut stone, so they are built of visible blocks,
  with bluesilver pins at the joints and a pale quickmetal glint in the chest. Man-shaped, faceless or with a cut
  slot for a face, never a pixel face, never green.
- People and animals are voxel-built too, with rounded, organic silhouettes: no square-headed box figure (the list's
  Steve). Wren: a work coat and a rose-coloured scarf, the screen's warm accent. The Mason: very tall and thin, a long
  coat white with dust. Garth: bent, with a stick. Keld: broad, leather apron. Tansy: a wide hat, her donkey.
- The Hodman: a giant built of house stones you can recognise (a door, a window, a chimney), a trough on its
  shoulder. The Cutter: long and low, picks for forearms.
- Sallow is uneven and mossy; the Meres wild, with his square cuts in them; Low Sallow all straight lines and right
  angles, lit flat. Colour leads: night blue with moss green; teal and cyan; violet and lilac. Frost white throughout.
  Red and orange only in Keld's forge and Wren's scarf.
- The founder's grass block (a green top on brown sides) is not drawn: Sallow's turf is moss on slate.

## 13. Decided here

**The defaults of method (DESIGN 6.2). All ten are taken.**

| # | Default | How |
|---|---|---|
| 2 | A genre turn on the spine | He is building Sallow again below, and yours is the last: stated at Act 3's opening, in `spine.must`. |
| 3 | Each boss's reason felt before the fight | Garth's house (Act 1, day 6), Wren's floor (Act 2, day 0), Keld's smithy (Act 1, day 0.7) and the empty plot (Act 3, day 0). |
| 4 | One villain behind every act | The Hodman and the Cutter each serve the Mason, said on the spine. |
| 5 | Recurring people with wants and placed lines | Section 4. Every voice line plays. |
| 6 | A collectible that makes the path the right one | His tools (7.4): 3 or 4 pieces, 10 finales. |
| 7 | The turn teased, never sprung | The little stone house at Act 1's close; hints 3, 5, 7 by act, and 2, 3, 4 on the spine alone. |
| 8 | Cutscenes at each seam, a near-full heal, no forced fight | Section 8. |
| 10 | An optional step pays | Every optional step pays at once: 18 steps. |
| 11 | One object carries the hook | The little stone house: Wren holds it at both seams and keeps it on her shelf at the end. |
| 12 | Refrains once a speaker | No speaker repeats a sentence. |

**Choices the owner might have been asked about.** Each can be undone; the last column says how.

| Choice | Alternative | Why this one | How to overrule it |
|---|---|---|---|
| The hook: a house a night, and yours is new | A monster maker below; the noise as a story (section 1) | Its stake is the player's own home, the genre's dearest thing, and the tale fits in the hook | Pick another hook; the run layer, the kit's shape and the renames carry over |
| The title *Walls Before Dark* | *Low Sallow*, *What Comes Up* | The genre's first lesson, said in the first scene; spoils nothing | One string in `game.json` |
| The Mason, with one line of why | A named villain with a history told | LN48: little story. The eerie frame works by what is not said | Add a pool piece in Low Sallow that tells his village's fall |
| The eerie frame, played straight | The warm, grand or comic frames | LN13 gives this seat the eerie one; the block world's own feeling is lonely and a little uncanny | The other drafts |
| Seven people, not eight | A larger cast | LN48 | Add a person in a pool piece |
| Wren, Keld and Tansy carried, with new lives | All new names | Unfaulted, and already in the slice, the pack and the forge's words | Rename them in the bible; nothing else leans on the names |
| In Sallow every fight is a night: dig by day, fight after dark | Night only at the act's end | "Last the night" is in every fight of the first act, and Act 1's dark rule already plays as night | Say so; the Fell's dark rule is unchanged either way |
| His tools weaken him and never stop a move; his ranks always come | Each piece cancels one move (last round) | LN54: the last kit made him harmless; LN45: he acts every turn | A4 sets the numbers; the lines stay |
| The ending on terms: the keystone set back | Bringing Low Sallow down on him | Finding 14: the deep given terms; he is pitiable; and he begs | Rewrite *Morning*'s panels 2 to 4 |
| The house stays on the surface, reached free up your tunnels | A house that comes down with you | The genre's base is on top, with the mine under it | A1 draws a camp below instead; the lines read the same |
| *Straight Down* as a nod to the genre's advice | No nod | LN48 asks for more of the kind of game it is; played as a plain lesson, no wink | Cut the piece |
| One flame: Keld's forge, small | No flame anywhere (last round) | A forge without heat reads wrong; a small warm accent at home does not lead a screen | Make the forge's glow white-blue at T6 |
| The genre turn kept, though the story shrinks | No turn (drop defaults 2 and 7) | It costs about a dozen lines and gives Act 3 its place and its look | Drop defaults 2 and 7 with LN48 as the reason; cut the hints |

## 14. Checked

Appendix A, saved as a scratch file and run with the lane's own lint (`packages/lint/src/story`, all fifteen rules,
through `fromBible`), at lane head d509858ee:

- **The gates.** `pieces-read-as-intended`: 51 cases with ways in and out; 64 scenes over 1,000 sampled runs; 0
  found. `spine-must`: 16 facts every run must see and 3 bosses; 0 found. `dates-agree`: 1 dated mention (Garth,
  seventy years), 0 found. `parity.screen-list`'s reader: 32 of 32 lines marked, 0 stray (Appendix B).
- **The defaults.** `turn-on-spine`, `boss-reason-felt`, `villain-graph`, `cast-wants` (5 recurring people),
  `collectible` (3 pieces in 366 routes, 4 in 634, 10 finales), `turn-teased` (3, 5, 7), `seams` (both seams in
  order, each cutscene inside 48 words), `optional-step-pays` (18 steps: heal 3, coin 6, card 6, tip 2, piece 1),
  `hook-object`, `refrains`: 0 found each.
- **The names test's rule** (`games/delve/test/story.test.ts`), run with this title: no key of this bible and no key
  of the pack as it stands carries a word of *Walls Before Dark*.
- **How much story.** One run's spine, one cold open an act and no conditional lines: 913 words, against 1,312 in
  the last round's bible (30% fewer). The intro is 32 words. The tale is the hook.

## 15. Left for later stages

- **T3** (LN50). The renames of section 12; the starter's scaler (LN44, LN51) is its own. The kit's four jobs are the
  same four as before under new names, and none may cancel a move outright (7.4).
- **T6** (LN48). The voxel look of section 12, the step asked and one beyond; the three places' colours (5.2).
- **A1.** The run layer as 6.1 tells it: the surface row in Sallow, three ways on, the harder way's mark and pay,
  the house at the top of the slice.
- **A3, A4.** The foes kind for kind (section 12), the pool's depths, what each tool takes in numbers, and whether
  the Mason asks for one tool back (LN54's second option).
- **G1.** The intro's three pictures and the first night; each act's end picture (LN47).
- **The synthesis.** The bible as data, the voice page `docs/yard/delve/words/VOICE.md` (LN41; its period and trade
  words would be mommet, hodman, fetcher, mere, keystone, level, and Tansy's "mind"; none is on a control), the screen marks, and `game.json`'s title and hook.

## Appendix A. The story as data

This draft in the shape of `yard/packages/lint/src/story/types.ts`, as it was checked (section 14), with its import
written as it would stand at `games/delve/bible/story.ts`. A `when` tells a reader where a line plays.

```ts
// T2 r3 draft-2 (the eerie frame), encoded as a scratch bible only to run the story lint on it. Not the game's bible:
// the synthesis writes that. Keys name roles, never a word of the title or the hook (LN12).

import type { Bible, Line, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

const n = (text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by: "narrator", text, ...more });
const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });
const tease = (by: Speaker, text: string, cover: string | null): Line => ({ by, text, hint: { cover } });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));
const fight = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: true, ...more,
});
const quiet = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, day, title, opening, close, more), fight: false,
});
const elite = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, day, title, opening, close, more), slot: "elite",
});

const NOW = 400;

const cast: Bible["cast"] = [
  { id: "player", name: "Wren", role: "detective", born: NOW - 22, want: "a house of her own that stays where she built it", fear: "having nowhere to go back to", voice: ["This one's mine. I'm staying."] },
  { id: "villain", name: "the Mason", role: "villain", want: "to finish the village he is building below", fear: "the roof coming in again", voice: ["That's good work.", "Mine fell in, a long time ago. I'm putting it back."] },
  { id: "elder", name: "Garth", role: "recurring", born: NOW - 70, want: "Sallow with people in it again", fear: "being the last one left", voice: ["You'll want walls up before dark."] },
  { id: "smith", name: "Keld", role: "recurring", born: NOW - 50, want: "a forge of her own again, and an edge that cuts his stone", fear: "her hands going idle", voice: ["Bring me what you dig, and I'll make it into something."] },
  { id: "trader", name: "Tansy", role: "recurring", born: NOW - 30, want: "somewhere on her road to stop for the night", fear: "being caught on the road after dark", voice: ["I'm gone before dark, mind."] },
  { id: "boss-1", name: "the Hodman", role: "boss", gone: "a1.close", want: "a full hod", fear: "a new light" },
  { id: "boss-2", name: "the Cutter", role: "boss", gone: "a2.close", want: "to cut", fear: "nothing" },
  { id: "hermit", name: "the old miner", role: "minor", want: "to be let alone", fear: "going back up" },
];

const facts: Bible["facts"] = [
  { id: "hook.takes", says: "After dark, things come up out of the ground and take Sallow's houses, one a night." },
  { id: "world.empty", says: "Sallow's people have gone; Garth is the last one left." },
  { id: "villain.takes", says: "The Mason takes Sallow's houses, and his mommets carry them down." },
  { id: "villain.looked", says: "The Mason came up to look at Wren's house." },
  { id: "villain.harm", says: "The Mason's mommets took Keld's smithy, anvil and all.", harm: { by: "villain", to: "smith" } },
  { id: "world.light", says: "A new light stops the mommets for a moment." },
  { id: "boss-1.harm", says: "The Hodman took Garth's house.", harm: { by: "boss-1", to: "elder" } },
  { id: "boss-1.tie", says: "The Mason made the Hodman to carry houses down.", tie: { from: "boss-1", to: "villain", how: "serves" } },
  { id: "boss-1.way", says: "The pit in the middle of Sallow goes down where the houses go." },
  { id: "obj.found", says: "In the Hodman's hod was a little carving of Wren's house." },
  { id: "boss-2.harm", says: "The Cutter cut up through the floor of Wren's house.", harm: { by: "boss-2", to: "player" } },
  { id: "boss-2.tie", says: "The Mason keeps the Cutter working under Sallow.", tie: { from: "boss-2", to: "villain", how: "serves" } },
  { id: "turn", says: "The Mason is building Sallow again down below, out of the houses he took." },
  { id: "villain.why", says: "The Mason's own village fell in long ago, and he is putting it back." },
  { id: "villain.stakes", says: "Wren's house is the last one he needs." },
  { id: "kit.what", says: "Every tool taken off the Mason's bench is one he can't use in the fight." },
  { id: "kit.fixed", says: "The keystone holds up Low Sallow's roof." },
];

// ---- Act 1: Sallow, the first nights ----------------------------------------------------------------------------

const act1: Scene[] = [
  {
    key: "a1.intro", act: 1, day: 0, slot: "intro", title: "Sallow",
    meets: meet(["player", "narrator"], ["elder", "narrator"]),
    states: ["hook.takes", "world.empty"],
    lines: [
      n("Nobody would tell Wren why the land in Sallow was so cheap.", { when: "screen 1: the valley, square holes where houses stood" }),
      n("After dark, things come up out of the ground. Every night, another house goes.", { when: "screen 2: night, stone figures climbing out of a hole" }),
      say("elder", "You'll want walls up before dark.", { when: "screen 3: morning, Wren laying stone; an old man at the last door" }),
    ],
  },
  {
    key: "a1.call", act: 1, day: 0.5, slot: "call", title: "The First Night",
    meets: meet(["villain", "elder"]),
    states: ["villain.takes", "villain.looked"],
    lines: [
      n("Behind the stone things, a tall man climbs out of the ground."),
      n("He runs his hand along her wall.", { when: "a picture: the man at her half-built house" }),
      say("villain", "That's good work."),
      n("He goes back down, and they go with him."),
      say("elder", "That's the Mason, and those are his mommets. Every house he looks at, they take."),
      say("player", "This one's mine. I'm staying."),
    ],
  },
  {
    key: "a1.house", act: 1, day: 0.7, slot: "office", title: "Walls Up",
    meets: meet(["smith", "elder"]),
    objects: ["obj.home"], states: ["villain.harm", "world.light"],
    lines: [
      say("elder", "This is Keld. She was our smith."),
      say("smith", "They took my smithy the night before you came. Anvil and all."),
      say("smith", "Bring me what you dig, and I'll make it into something."),
      say("elder", "Keep a light by you after dark. They don't like a new light."),
    ],
  },
  {
    key: "a1.trader", act: 1, day: 0.8, slot: "office", title: "Tansy's Cart",
    meets: meet(["trader", "narrator"]),
    lines: [
      n("A pedlar's cart comes up the valley road behind a donkey."),
      say("trader", "I'll trade with anyone. I'm gone before dark, mind."),
    ],
  },
  { key: "a1.open.fold", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "Wolves at the Fold", fight: true, names: { people: ["elder"] },
    opening: n("Wolves at the fold, after the last of Garth's sheep."), close: n("The fold holds. The wolves go back up the hill.") },
  { key: "a1.open.door", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "Stone at the Door", fight: true, names: { objects: ["obj.home"] },
    opening: n("Mommets at your door, feeling along the stones."), close: n("They come apart where they stand. There's frost on your door.") },
  { key: "a1.open.mill", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "Fetchers at the Mill", fight: true,
    opening: n("Lamps moving at the old mill: fetchers, mommets with lamps in their chests, after the mill's iron."), close: n("They go back down with nothing. The millwheel keeps its pins.") },
  {
    key: "a1.mid", act: 1, day: 6, slot: "midpoint", title: "The Pit", fight: true,
    meets: meet(["boss-1", "elder"]), states: ["boss-1.harm", "boss-1.tie", "boss-1.way"],
    opening: n("Where Sallow's inn stood there's a pit, cut square, going straight down."),
    lines: [
      say("elder", "Last night the big one took my house. We call it the Hodman."),
      say("elder", "Seventy years in Sallow, and now I've no roof.", { dates: [{ person: "elder", age: 70 }] }),
      tease("elder", "It stood and looked at my house a long while first.", "Thieves look before they take."),
      say("elder", "The Mason made it to carry houses down this pit."),
      say("elder", "I'll stop at yours, if you'll have me."),
    ],
    close: n("Far down the pit, something big is climbing."),
  },
  {
    key: "a1.late", act: 1, day: 10, slot: "late", title: "The Pit's Edge", fight: true,
    opening: n("Your tunnel breaks into the side of the pit. Frost all round it, and mommets climbing."),
    close: say("player", "It's coming. I can hear the stones knocking in its hod."),
    names: { people: ["boss-1"] },
  },
  {
    key: "a1.boss", act: 1, day: 12, slot: "boss", title: "The Hodman", fight: true,
    names: { people: ["boss-1", "elder"] },
    opening: n("The Hodman climbs out of the pit with an empty hod. It has come for your house."),
    lines: [say("player", "You took Garth's house. You're not having mine.")],
    close: n("It comes apart into the stones it carried."),
  },
  {
    key: "a1.close", act: 1, day: 13, slot: "cutscene", title: "What It Carried",
    names: { people: ["boss-1", "elder"] }, objects: ["obj.hook"], states: ["obj.found"],
    lines: [
      n("Its stones are Sallow's: a door, a chimney, Garth's front step."),
      tease("narrator", "In the bottom of its hod sits a little stone house, carved down to the last window.", null),
      say("player", "That's mine."),
      say("elder", "Then he wants yours next."),
    ],
  },
];

const pool1: Scene[] = [
  fight("a1.trapper", 1, 2, "The Trapper's Camp", n("A trapper's camp in the birch wood, still warm, with nobody in it."), n("You take his snares. Wolves come to the smell of them."),
    { optional: { name: "Reset his snares", pays: [{ kind: "heal" }] } }),
  fight("a1.birches", 1, 2, "The Birch Wood", n("Wolves in the birch wood, between you and home."), n("They slink off. You carry an armful of wood home."),
    { optional: { name: "Cut a second armful", pays: [{ kind: "gold" }] } }),
  quiet("a1.cache", 1, 3, "The Trapper's Cache", n("His snares all point one way: to a cairn, and a cache under it."), n("Coin and a good knife, wrapped in oilcloth."),
    { follows: "a1.trapper", optional: { name: "Open the cache", pays: [{ kind: "gold" }] } }),
  fight("a1.vein", 1, 3, "Bluesilver", n("A vein of bluesilver in the hill. Your pick rings on it."), n("The ringing brought them. The vein is yours."),
    { optional: { name: "Dig the whole vein", pays: [{ kind: "gold" }] } }),
  fight("a1.bear", 1, 3, "Bear in the Hill", n("The mommets cut through a bear's den, and it woke angry."), n("It was only hungry. It goes back to sleep for good.")),
  fight("a1.ice", 1, 4, "The Ice Cave", n("Your pick opens a cave of blue ice. Something in it is thawing."), n("It stops moving. The ice keeps the rest."),
    { optional: { name: "Chip out what the ice kept", pays: [{ kind: "card" }] } }),
  quiet("a1.knock", 1, 4, "Knocking", n("Something knocks in the rock ahead, three and three."), n("In the morning the crust is gone, and there's ore where it was."),
    { optional: { name: "Leave it a crust", pays: [{ kind: "gold" }] } }),
  elite("a1.measurer", 1, 4, "The Measurer", n("A tall mommet going from house to house, holding a notched stick against the walls."), n("It breaks across the lane. Its stick is notched all over."),
    { lines: [tease("narrator", "It holds the stick to every wall and window, the way a builder would.", "Garth says it's feeling for the weak ones.")], names: { people: ["elder"] } }),
  fight("a1.empty", 1, 5, "The Empty House", n("A house still standing, door open, table laid for four. Mommets at the windows."), n("Nobody comes back for supper. You take the lamp off the table."),
    { optional: { name: "Take the lamp", pays: [{ kind: "card" }] } }),
  fight("a1.lamp", 1, 5, "The Dropped Lamp", n("A fetcher's lamp lies in a tunnel, still lit. Mommets stand off from its light."), n("You take the lamp. They don't follow you."),
    { optional: { name: "Carry the lamp home", pays: [{ kind: "card" }] } }),
  quiet("a1.note", 1, 5, "A Note Under the Door", n("In the morning there's a note under your door, in very neat writing: Good work. Change nothing."), n("Garth reads it twice and tears it up."),
    { names: { people: ["elder", "villain"], objects: ["obj.home"] } }),
  fight("a1.level", 1, 6, "The Old Level", n("A miners' level in the hill, cut by hand long ago. Something gnaws in it."), n("Their marks on the wall point deeper."),
    { optional: { name: "Read the old marks", pays: [{ kind: "tip" }] } }),
  fight("a1.spring", 1, 7, "The Frozen Spring", n("Sallow's spring, frozen hard where the mommets walked past it."), n("The water runs again, a little."),
    { optional: { name: "Cut the spring free", pays: [{ kind: "heal" }] } }),
  elite("a1.bearer", 1, 7, "The Lamp-Bearer", n("A big fetcher with six lamps in its chest, come for Keld's tools."), n("It goes back down the pit with nothing."),
    { names: { people: ["smith"] } }),
  fight("a1.straight", 1, 8, "Straight Down", n("You dug straight down, and the floor dropped you into a den of wolves."), n("Next time, you'll dig down in steps.")),
];

// ---- Act 2: the Meres, the caves under the hill ------------------------------------------------------------------

const act2: Scene[] = [
  {
    key: "a2.open", act: 2, day: 0, slot: "cutscene", title: "The Hole in the Floor",
    names: { people: ["smith", "elder"], objects: ["obj.home"] }, states: ["boss-2.harm"],
    lines: [
      n("That night, something cuts up through the floor of Wren's house."),
      n("In the morning there's a square hole, and cold air coming up it."),
      say("smith", "Cut as clean as cheese. No mommet did that."),
      say("elder", "It went back down. It'll come again."),
    ],
  },
  {
    key: "a2.call", act: 2, day: 0.5, slot: "call", title: "Down the Hole",
    meets: meet(["boss-2", "elder"]), states: ["boss-2.tie"],
    lines: [
      n("The hole opens into a cave so big your light doesn't reach the far side."),
      say("elder", "The Meres. Lakes all the way down, and still as glass."),
      say("elder", "What cut your floor is the Cutter. The Mason keeps it cutting under Sallow."),
    ],
  },
  { key: "a2.open.eels", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "Eels in the Mere", fight: true,
    opening: n("White eels come up out of the still water toward your light."), close: n("The water goes still again.") },
  { key: "a2.open.crawlers", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "Crawlers on the Shore", fight: true,
    opening: n("Crawlers on the lake shore, feeling for you in the dark."), close: n("They scatter back into the cracks.") },
  { key: "a2.open.shelf", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "Watch on the Shelf", fight: true,
    opening: n("Mommets with lamps in their chests, keeping watch on a shelf of rock."), close: n("Their lamps go out one by one.") },
  {
    key: "a2.house", act: 2, day: 1.5, slot: "office", title: "A Lid on the Hole",
    names: { objects: ["obj.home"] },
    lines: [
      say("smith", "Bring me the iron from down there. It holds an edge against his stone."),
      say("elder", "Things down there are bold in the dark. Light them and they back off."),
      tease("player", "Every stone on the cart tracks down there is cut the same size.", "Masons square their stone to stack it."),
    ],
  },
  {
    key: "a2.mid", act: 2, day: 6, slot: "midpoint", title: "Square Cuts", fight: true,
    names: { people: ["villain"] },
    opening: n("The caves end at a wall cut dead square. Past it, steps go down."),
    lines: [say("elder", "Nobody cuts that neat but him.")],
    close: tease("narrator", "Far down the steps, a hammer knocks, slow and steady.", "Water dripping, Garth says."),
  },
  {
    key: "a2.late", act: 2, day: 10, slot: "late", title: "Under Sallow", fight: true,
    names: { people: ["boss-2"] },
    opening: n("A gallery cut up into the roof, right under where Sallow should be."),
    lines: [tease("player", "There are chalk marks on the roof, like the plan of a street.", "Miners mark where they've been.")],
    close: n("The Cutter's picks are going, close by."),
  },
  {
    key: "a2.boss", act: 2, day: 12, slot: "boss", title: "The Cutter", fight: true,
    names: { people: ["boss-2"], objects: ["obj.home"] },
    opening: n("The Cutter is cutting up toward Sallow again. It's the one that came through your floor."),
    close: n("Its picks stop in the roof."),
  },
  {
    key: "a2.close", act: 2, day: 13, slot: "cutscene", title: "The White Stair",
    names: { people: ["boss-2", "elder"], objects: ["obj.hook"] },
    lines: [
      n("The Cutter goes still. Behind it a stair goes down, every step the same, lit white from below."),
      say("elder", "Nobody lights a stair unless he wants it used."),
      n("Wren turns the little stone house over in her hands."),
    ],
  },
];

const pool2: Scene[] = [
  fight("a2.raft", 2, 2, "A Lamp on the Water", n("A lampstone floating on the lake, tied to a raft. Eels around it."), n("Wet footprints go up the shore.")),
  quiet("a2.miner", 2, 3, "The Old Miner", n("An old miner living on a dry ledge. He came down years ago and stayed."), n("He gives you a cold iron pick he doesn't need."),
    { follows: "a2.raft", meets: meet(["hermit", "narrator"]), lines: [say("hermit", "Up top is where they take things. Down here they leave you be.")],
      optional: { name: "Share your bread", pays: [{ kind: "card" }] } }),
  fight("a2.track", 2, 3, "The Worn Track", n("A track worn smooth in the cave floor, by things carrying stone."), n("Crawlers were following it. So are you."),
    { lines: [tease("narrator", "Every stone that went down it was cut to the same size.", "That's how a mason stacks them.")] }),
  quiet("a2.model", 2, 4, "A Little Mill", n("On a ledge sits a stone mill the size of your hand, just like Sallow's."), n("You take it home for Garth."),
    { names: { people: ["elder"] }, lines: [tease("narrator", "Its wheel turns when you blow on it.", "Some miner carved it to pass the time.")],
      optional: { name: "Take it to Garth", pays: [{ kind: "tip" }] } }),
  fight("a2.shell", 2, 4, "The Shell", n("A shell as big as a cart, coiled on the shore, and something living in it."), n("Empty now. Its pearl glows like the lakes."),
    { optional: { name: "Take its pearl", pays: [{ kind: "gold" }] } }),
  fight("a2.chisel", 2, 5, "His Chisel", n("A mommet cutting steps with a fine steel chisel."), n("It drops the chisel. The handle is worn to a man's hand."),
    { names: { people: ["villain"] }, optional: { name: "Keep the chisel", pays: [{ kind: "piece" }] } }),
  elite("a2.eel", 2, 5, "The Great Eel", n("Something long sleeps in the deepest mere. It isn't sleeping now."), n("It sinks back down, in pieces.")),
  quiet("a2.lake", 2, 6, "The Clear Lake", n("A lake lit from below by its own lichen, clear to the bottom."), n("You come up cold, with the pick."),
    { optional: { name: "Dive for the pick on the bottom", pays: [{ kind: "card" }] } }),
  fight("a2.watch", 2, 7, "The Watch Stair", n("Watch mommets on a stair, lamps lit in their chests."), n("They run down the stair to tell him."),
    { names: { people: ["villain"] } }),
  elite("a2.crew", 2, 8, "The Cutter's Crew", n("Six mommets cutting a gallery up toward Sallow, and a big one driving them."), n("The gallery stops. Their picks lie where they fell."),
    { names: { people: ["boss-2"] } }),
];

// ---- Act 3: Low Sallow, his village at the bottom ----------------------------------------------------------------

const act3: Scene[] = [
  {
    key: "a3.open", act: 3, day: 0, slot: "cutscene", title: "Low Sallow",
    names: { people: ["villain", "smith"], objects: ["obj.home"] }, states: ["turn", "villain.stakes"],
    lines: [
      tease("narrator", "At the bottom of the stair is Sallow: every house that went, set out neat and empty.", null),
      say("elder", "That's my house. And Keld's smithy, anvil and all."),
      n("In the middle there's an empty plot, with four corner stones laid."),
      say("player", "That's where mine goes."),
    ],
  },
  {
    key: "a3.call", act: 3, day: 0.5, slot: "call", title: "The Mason at Home",
    states: ["villain.why"],
    lines: [
      n("The Mason comes out of Garth's house, dusting off his hands."),
      say("villain", "Mine fell in, a long time ago. I'm putting it back."),
      say("villain", "Yours is the last one I need."),
      tease("elder", "He's even put my chair back where it was.", null),
    ],
  },
  { key: "a3.open.sweep", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "House Mommets", fight: true,
    opening: n("Mommets sweeping a street nobody walks on."), close: n("The street is swept and empty again.") },
  { key: "a3.open.menders", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "Two Menders", fight: true,
    opening: n("Two menders, setting stones back into a wall you cracked."), close: n("The wall stays cracked.") },
  { key: "a3.open.blind", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "The Blind", fight: true,
    opening: n("Pale things with no eyes, come up from below to feel the ground shake."), close: n("They go back down into the cracks.") },
  {
    key: "a3.house", act: 3, day: 1.5, slot: "office", title: "His Tools",
    names: { people: ["villain"], objects: ["obj.home"] }, states: ["kit.what"],
    lines: [
      say("smith", "Every tool you take off his bench is one he can't use on you."),
      say("smith", "That pale metal down there is quickmetal. It's what makes them walk."),
      say("elder", "Nothing down there throws a shadow. Set your own light and watch theirs."),
      say("trader", "I've never stopped anywhere a whole night. I might, here."),
    ],
  },
  {
    key: "a3.mid", act: 3, day: 6, slot: "midpoint", title: "The Keystone", fight: true,
    states: ["kit.fixed"],
    opening: n("In Low Sallow's square stands the pillar that holds his roof up."),
    lines: [
      tease("narrator", "Even the pump in the square is Sallow's, handle and all.", null),
      say("elder", "Pull that keystone, and his whole Sallow comes down."),
      n("Wren works the keystone loose. The roof creaks and holds."),
    ],
    close: n("Menders come running to set it back."),
  },
  {
    key: "a3.late", act: 3, day: 10, slot: "late", title: "His Workshop", fight: true,
    names: { people: ["villain"] },
    opening: n("His workshop, with a plan of every house in Sallow pinned to the walls."),
    lines: [tease("player", "Mine's on the wall too, with every stone counted.", null)],
    close: say("elder", "He's in there. He's started on yours."),
  },
  {
    key: "a3.boss", act: 3, day: 12, slot: "boss", title: "The Mason", fight: true,
    names: { objects: ["obj.hook", "obj.home"] },
    opening: n("The Mason is laying the first stones of your house on the empty plot."),
    lines: [
      say("villain", "It's very good. I'll need it."),
      say("player", "You can't copy it. It isn't finished."),
      n("He reaches for his chisel. The ones he calls come out half cut.", { when: "if the kit holds the chisel" }),
      n("Without his mallet, nothing of his mends.", { when: "if the kit holds the mallet" }),
      n("You hold up his own lamp, and his shadow shows what he'll do.", { when: "if the kit holds the lamp" }),
      n("He reaches for his measure. It isn't there, and his first blow goes wide.", { when: "if the kit holds the measure" }),
    ],
    close: n("He puts his tools down."),
  },
  {
    key: "a3.end", act: 3, day: 13, slot: "ending", title: "Morning",
    names: { people: ["villain", "elder", "smith", "trader"], objects: ["obj.hook", "obj.home"] },
    lines: [
      n("Wren holds up the keystone."),
      say("villain", "Don't. It fell in once."),
      say("player", "Keep yours. Leave ours alone."),
      n("She sets it back. He sits down in his empty village, and the mommets stand still."),
      n("Up top it's morning, and nothing came in the night."),
      n("Keld hangs his chisel over her forge.", { when: "chisel" }),
      n("Garth sets new door frames with his mallet.", { when: "mallet" }),
      n("His lamp hangs over Wren's door.", { when: "lamp" }),
      n("The new houses go up straight, by his measure.", { when: "measure" }),
      n("People come back up the valley road, and Tansy's cart stops for the night."),
      n("On Wren's shelf sits the little stone house. Hers has grown since."),
    ],
  },
];

const pool3: Scene[] = [
  fight("a3.garth", 3, 2, "Garth's House", n("Garth's house, down to the crack in the step. Mommets inside, keeping it tidy."), n("Garth sits in his own chair a moment, then gets up."),
    { names: { people: ["elder"] }, lines: [tease("narrator", "Even the crack in the step is there.", null)], optional: { name: "Let Garth sit a while", pays: [{ kind: "heal" }] } }),
  fight("a3.lamps", 3, 5, "The Lamp Room", n("A room full of lamps, all lit, all the same."), n("One lamp has his marks on it. You take it.")),
  fight("a3.smithy", 3, 4, "Keld's Smithy", n("Keld's smithy, anvil and all, cold and swept."), n("You can't carry the anvil. You take her best tongs back for her."),
    { names: { people: ["smith"] }, optional: { name: "Take her tongs", pays: [{ kind: "card" }] } }),
  fight("a3.rods", 3, 7, "The Measuring Room", n("Rods and strings across a room, measuring a house that isn't there."), n("His measure hangs on a nail, notched to the last inch."),
    { lines: [tease("player", "It's my house they're measuring. The door's where my door is.", null)] }),
  elite("a3.mender", 3, 5, "The Big Mender", n("The biggest mender, with a mallet that isn't stone."), n("It falls. The mallet in its hand is his.")),
  fight("a3.inn", 3, 5, "The Inn", n("Sallow's inn, tables laid and every chair empty. Mommets wipe the tables."), n("Nobody has ever eaten here."),
    { lines: [tease("narrator", "Every cup is the right way up, the way Sallow's innkeeper kept them.", null)], optional: { name: "Search the cellar", pays: [{ kind: "gold" }] } }),
  fight("a3.crack", 3, 7, "The Crack in the Street", n("A crack in the street, and pale things climbing out of it toward the noise."), n("They go back down. The street stays cracked.")),
  elite("a3.foreman", 3, 8, "His Foreman", n("The oldest mommet he has, working with his second chisel."), n("It stops. The chisel in its hand is his.")),
];

export const story: Bible = {
  game: "delve",
  spine: {
    villain: "villain",
    bosses: [
      { act: 1, boss: "boss-1", scene: "a1.boss", why: ["boss-1.harm", "boss-1.tie", "boss-1.way"] },
      { act: 2, boss: "boss-2", scene: "a2.boss", why: ["boss-2.harm", "boss-2.tie"] },
      { act: 3, boss: "villain", scene: "a3.boss", why: ["villain.harm", "villain.stakes"] },
    ],
    must: ["hook.takes", "world.empty", "villain.takes", "villain.looked", "obj.found", "turn", "villain.why", "kit.what", "kit.fixed"],
    turn: { fact: "turn", scene: "a1.close" },
  },
  cast,
  facts,
  scenes: [...act1, ...pool1, ...act2, ...pool2, ...act3, ...pool3],
  pictures: [],
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1.boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1.close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: The Meres" }, { kind: "opening", scene: "a2.open" }, { kind: "safe", place: "Wren's house" }, { kind: "case", scene: "a2.open.eels" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2.boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2.close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Three: Low Sallow" }, { kind: "opening", scene: "a3.open" }, { kind: "safe", place: "Wren's house" }, { kind: "case", scene: "a3.open.sweep" }] },
  ],
  objects: [
    { id: "obj.hook", name: "the little stone house", hook: ["little stone house"], held: { "1-2": "Wren", "2-3": "Wren", end: "Wren's shelf" } },
    { id: "obj.home", name: "Wren's house", held: { "1-2": "Wren, on the hill", "2-3": "Wren, on the hill", end: "Wren, on the hill" } },
  ],
  collectible: {
    act: 3,
    kinds: ["keystone", "chisel", "mallet", "lamp", "measure"],
    fixed: { kind: "keystone", scene: "a3.mid", name: "the keystone of his roof" },
    cap: 3,
    floor: 2,
    promised: [3, 4],
    carried: [{ scene: "a2.chisel", kind: "chisel", name: "his chisel, from the Meres" }],
    finds: [
      { scene: "a3.lamps", kind: "lamp", name: "his own lamp", elite: false },
      { scene: "a3.rods", kind: "measure", name: "his measure", elite: false },
      { scene: "a3.mender", kind: "mallet", name: "his mallet", elite: true },
      { scene: "a3.foreman", kind: "chisel", name: "his second chisel", elite: true },
    ],
  },
  chronology: { now: NOW, events: {} },
  limits: { cutsceneWords: 48 },
  method: { "2": { taken: true }, "3": { taken: true }, "4": { taken: true }, "5": { taken: true }, "6": { taken: true }, "7": { taken: true }, "8": { taken: true }, "10": { taken: true }, "11": { taken: true }, "12": { taken: true } },
};
```

## Appendix B. The screen marks

In `bible/screens.json`'s shape, checked with `harness/reference/parity.ts` against both tables: 32 of 32 lines
marked, none stray.

```json
{
  "marks": [
    { "table": "yard/harness/reference/parity.json", "screen": "Title and character select", "mark": "changed", "why": "One player, Wren, so no character select. New run, continue, Regular or Hard, and the run's seed." },
    { "table": "yard/harness/reference/parity.json", "screen": "Neow (run start)", "mark": "changed", "why": "After the first night Garth opens his shed: take one of three (a pick, bread, a lampstone). No blessing-giver." },
    { "table": "yard/harness/reference/parity.json", "screen": "Map", "mark": "changed", "why": "Your own tunnels down through the act's slice of ground: three ways on from where you stand, the rock either side shut, the harder way marked with what it pays. Not shown whole; drawn as you dig." },
    { "table": "yard/harness/reference/parity.json", "screen": "Top bar (every screen)", "mark": "ours", "why": "Health, coin, the pack (ore by kind, bread), keepsakes, the act and the depth." },
    { "table": "yard/harness/reference/parity.json", "screen": "Combat", "mark": "ours", "why": "The course and Work are the mechanic's; intents shown unless the place's dark hides them; no timer." },
    { "table": "yard/harness/reference/parity.json", "screen": "Card reward", "mark": "ours", "why": "Pick one or skip; the next tier shows on a peek; rarity on the frame; a harder way's fight offers better." },
    { "table": "yard/harness/reference/parity.json", "screen": "Combat rewards", "mark": "ours", "why": "Coin, ore, bread, a keepsake and a card reward, each taken or left." },
    { "table": "yard/harness/reference/parity.json", "screen": "Rest site", "mark": "changed", "why": "Wren's house: the bed (eats bread), Keld's forge (make or raise a tier, shown before it is paid), one thing raised on the house an act. Never a place in the ground." },
    { "table": "yard/harness/reference/parity.json", "screen": "Merchant", "mark": "changed", "why": "Tansy's cart at the house: look and leave for free, buy, and have a card taken out." },
    { "table": "yard/harness/reference/parity.json", "screen": "Event (? room)", "mark": "changed", "why": "Caves, finds and people in the ground, each with a way in, a way out and an optional step that pays." },
    { "table": "yard/harness/reference/parity.json", "screen": "Treasure", "mark": "changed", "why": "Veins and caches in the ground, taken or left; a vein is loud." },
    { "table": "yard/harness/reference/parity.json", "screen": "Boss relic choice", "mark": "ours", "why": "After each boss, one of three keepsakes, or none." },
    { "table": "yard/harness/reference/parity.json", "screen": "Deck view", "mark": "ours", "why": "Every card, each with its next tier on a peek." },
    { "table": "yard/harness/reference/parity.json", "screen": "Death and victory", "mark": "ours", "why": "Death says what got Wren and how deep she was. Victory is Morning, drawn from what the run took off his bench." },
    { "table": "yard/harness/reference/parity.json", "screen": "Run history and compendium", "mark": "ours", "why": "Every run recorded and replayable by act and depth; the wiki is the compendium." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Starting a world", "mark": "changed", "why": "Regular or Hard and a seed to share. Death always ends the run, so no one-life switch. No world type." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "First-time hints", "mark": "ours", "why": "Garth's three lines on the first day and night, then hints inside the first dig and the first fight, each gone once done." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "The world, with its bar and meters", "mark": "changed", "why": "Health, bread, ore, coin and the light stay on screen. Sallow's sky shows night in Act 1 and is never read as a clock. The act's noise shows as what stirs past the light, never as a number." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Inventory and its small grid", "mark": "changed", "why": "The deck and the pack, read at a glance from the house. No crafting grid: a typed recipe is the first game's symbols again (LN3)." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Crafting table and recipe book", "mark": "changed", "why": "Keld's forge lists what she can make now from what was dug (edges, lights, walls, props, hones) and every tier, greys out what is short and says what is missing, and shows the result first. No grid, no recipe shape." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Furnace", "mark": "absent", "why": "Smelting time and fuel need a clock between digs, and there is none (L75). Ore goes straight to Keld. Its job in a fight, making the thing beside it better, is the hone." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "A chest", "mark": "changed", "why": "The chest in Wren's house holds the pack and the deck. Nothing carried is ever lost, so it is a view, not a safe store." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Sleeping and the night", "mark": "changed", "why": "The bed heals and eats bread; it never skips a night. In Sallow every fight is a night: you dig by day and fight after dark." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Death and respawn", "mark": "changed", "why": "Death ends the run (L42) and names its cause. No respawn and no run back to dropped things." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Goals screen", "mark": "absent", "why": "The goal is said on the first night (the Mason takes the houses) and the way is down. The spine answers what now." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "The map", "mark": "ours", "why": "Filled by digging, as the founder's is by walking; it shows what your light reached and is the run layer itself." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Enchanting", "mark": "absent", "why": "A half-seen gamble on power breaks look-before-you-spend (L118). Every raise is shown whole." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "The anvil", "mark": "changed", "why": "Keld raises one card one tier at a time, showing the result and the price first." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Trading", "mark": "changed", "why": "Tansy's cart, one currency, coin; her goods change by act; no ranks." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Smithing: the ladder's top step", "mark": "ours", "why": "In Low Sallow Keld raises a card the last tier with quickmetal, found only there. The card keeps what it had. This is the spike." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Winning: the closing text and credits", "mark": "ours", "why": "Morning, built from the tools the run took, then the credits, then the title." },
    { "table": "docs/yard/delve/research/parity.json", "screen": "Pause and statistics", "mark": "ours", "why": "Pause, and the run's counts: blocks dug, fights, tools taken, the deepest row." }
  ]
}
```
