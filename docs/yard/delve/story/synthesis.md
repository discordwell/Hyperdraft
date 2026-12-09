# The Buried Sun

Story, cast and world for the second YARD game (working id `delve`), as stage T2 decided it in round 1 and revised it
in round 2. This is the synthesis: draft-3 (the grand frame) is the base, with grafts from drafts 1, 2 and 4 that the
three judges asked for. The story as data is `yard/games/delve/bible/story.ts`; section 12 says how it was checked.
What was taken from each draft and what was dropped is in the stage's report,
`yard/runs/delve/results/T2/r1/p0/synthesis.md`. What round 2 changed, and why, is in
`yard/runs/delve/results/T2/r2/p0/revise.md`.

## On one page

- **The hook.** Somebody buried the sun, and the night will not end until you dig it back up.
- **Said to a friend, in ten words.** "Somebody buried the sun, and you dig it back up."
- **The title.** *The Buried Sun*.
- **The villain.** Aldous Stowe, the old master digger of the Fell. Thirty winters ago a night of killing frost took
  his wife and son while he worked below. He has dug ever since, down to the road the sun walks under the world each
  night. On the night the game begins he shut the sun in a hall across that road, so that no night would take anyone
  again. Above him, the night does not end. He climbs up the village well in the first act's second scene, carrying a
  pail of daylight, and asks everyone to come down into the day.
- **The premise in three sentences (L14).** Every night the sun goes down under the world, walks a road through the
  buried ages, and ripens the stone it passes; every morning it comes up again. Tonight Aldous Stowe caught it in a
  hall he built across that road, and the night above has not ended. A splinter broke off the sun and came up the
  village well to Wren, and it pulls back down toward the rest.
- **The run.** Act 1, *The Night That Stayed*: hold the Fell through a night with no morning, dig down to the hill's
  root, and turn its giant back to stone. Act 2, *The Salt*: go down through a dried sea's floor to the only stair,
  which Stowe's heir holds. Act 3, *The Noon Hall*: go into a noon that never ends, gather the morning's pieces, open
  the eastern door, and set the sun walking again.
- **What it costs.** Digging greedily is billed later, in what comes to the light. A thin kit of the morning makes a
  harder last fight. And the morning costs Wren one of her own: Marl, who taught her the floors, stays below.

## 1. The hook

**One sentence.** Somebody buried the sun, and the night will not end until you dig it back up.

**Ten words.** "Somebody buried the sun, and you dig it back up."

**Its stakes fit the tone.** The frame is grand, so the stakes are every morning there will ever be. The hook stays
personal in two ways. The man who buried the sun did it out of grief, so he is a villain the player can pity. And
Wren's mother went down to his hall in the first act, so the night is also a family's. Nothing in the hook is small or
wry. It is played straight from the first scene to the last, as a myth this world believes: everyone on the Fell knows
the sun walks under the ground at night.

**It carries the whole run.** All of the theme's verbs serve it: dig, craft, build, survive the night, go deeper. You
survive the night because the night will not end. You dig because the sun is under the ground. You craft because
Keld's forge, heated by the splinter, makes what you dig into edges, lights and props (6.2). You build because the
house you hang in the well starts as bare boards, and you raise one thing on it each act and see it stand (6.2). You go
deeper because each act is one more layer down after the sun, and each boss stands between you and it. The hook's object, the splinter, is in the first scene and the last. The ending pays the hook: the
sun is dug up and goes on its way, and the morning comes.

**Against the first game's mistake.** Four Dollars' hook was a fee too small for a story about a thing in a mirror, and
the owner found the two did not fit (BRIEF 5.14). Here the first scene already holds the whole stake: the light in the
well is a piece of the missing sun. The story never has to grow into its hook.

**How the grand frame is played straight** (draft-4's test for its comic frame, held here for this one):

1. The stakes are never undercut. No line winks at the myth, and the sun's walk is a plain fact of this world.
2. Nobody in the story knows it is a myth. Wren, Marl and Keld say what they see.
3. Every loss is paid for on screen. Pip is taken and comes home on every run, Hester goes down and stops sleeping,
   Marl is taken and, at the end, stays below.
4. The last fight is fought in earnest. Stowe can win it: the night above lasts as long as he does.

**Three hooks weighed in draft-3, one picked.**

| Hook | Why not |
|---|---|
| Frame D as written: "This world has been weighed. The Warden opens the gates downward so the old worlds rise and this one is cleared." | The villain is a judge's voice through the bedrock, hard to hate or pity. "Warden" is taken: the founder's deep creature, and the last boss of *Into the Restless Ruins*. |
| "Each night the sun comes back smaller. Something below is eating it." | A sun that shrinks day by day is a countdown on the run, against L75. "Something" is a force, not a person (fork K4). |
| **"Somebody buried the sun, and you dig it back up."** | Picked. A person did it, for a reason, and the player's verb is the theme's verb. |

The round's other hooks, and why this one was chosen over them, are in the stage report.

## 2. The title

Three titles, each searched on 2026-12-08 as a quoted phrase for games (Steam, itch.io), films and books.

| Title | What the search found | Verdict |
|---|---|---|
| ***The Buried Sun*** | No game, film or book of that title. Near it: *Dark Earth* (1997, a game where meteors cut off the sun), *The Falling Sun* (a horror game), *Dying Sun* (a surfing game), *The End of the Sun* (a Slavic folklore adventure). | **The pick.** It says the hook, reads as grand and plain, and sits on a shelf next to none of those. |
| *Undersun* | No work of that title. It sits among the "Under-" games: *Undertale*, *Going Under*, and *UnderMine*, an action roguelike about a miner going down a mine. | Second. A good coinage, but a player could take it for a cousin of *UnderMine*. |
| *Sunlode* | No work of that title. | Third. A mining pun, less grand than the story. |

**The motif and its neighbours.** A stolen sun is a folk motif: the *Kalevala* (runes 47 to 49) hides the sun and moon
in a mountain, and in Chukovsky's *The Stolen Sun* a crocodile swallows it. Games use it too: *Child of Light*, *Imp of
the Sun*, and the small games *Stolen Sun*, *Dia Stole the Sun* and *One Day: The Sun Disappeared*. None buries the sun
under a hill and has the player dig it up. Delve takes none of their names.

**Neither the title nor the hook is in any identifier (LN12).** The manifest's `title` field is the one place the title
is written for code; the title screen and the wiki's front page read it. The hook sentence has one home beside it, the
manifest's `hook` field, which the one manifest reader (`packages/core/src/manifest.ts`) keeps, so the theme stop's
page can show the title, the hook and the villain first (ask `T2-stop-page` to the harness). Every key in the bible names a role: people
are `player`, `villain`, `mother`, `boss-1`; facts are `hook.loss`, `villain.harm`, `kit.fixed`, `turn`; scenes are act
and slot; the hook's object is `obj.hook`. `yard/games/delve/test/story.test.ts` reads the title from the manifest and
fails on any key of the bible or the pack that carries one of its words. Changing the title is one string; changing the
hook is prose.

## 3. The villain, and why each boss must fall

### Aldous Stowe

- **Who.** He was the Fell's best digger, called the Old Master. He is seventy. His voice is gentle, he is certain, he
  is generous to anyone who follows him, and nobody who doesn't can move him.
- **Why.** Thirty winters ago came the long frost: one night of killing cold. He was working below. When he came up in
  the morning, his wife Elin and their son were dead. The next spring he went down and never came up. For thirty years
  he dug toward the road the sun walks under the world. Tonight he finished the hall he built across that road, and
  when the sun came through at midnight, he shut it in. In his hall it is always noon. He means no night to take anyone
  again, and he truly believes the people who follow him down are saved.
- **What he wants.** The splinter, because the sun will not sit whole in his cage without it. And everyone on the Fell,
  below, in the day.
- **What he fears.** The dark.
- **His lines.** "Come down into the day." "The night took mine. It will take yours."
- **When he is met.** In Act 1's second scene, on every run. He climbs up the well with a pail of daylight. Half the
  village follows him down, Wren's mother first. He reaches for the splinter, and it burns him. He goes back down,
  leaving a promise: "Come down when you're cold enough."
- **How he is in every act.** Act 1: his men come up for the Fell's bread and people, and his giant holds the hill's
  throat. Act 2: his heir holds the stair, and his word comes up it. Act 3: his hall, his household, his cage, and him.
- **What he knows.** The sun he caged is alive, and he has stopped listening to it: "It cries at noon. You stop hearing
  it." He says it at the last fight, after Marl has said what the sun is.
- **How he ends.** He is beaten, not killed. When the sun walks on, real night comes into the hall for the first time.
  Hester says "It's only a night, Aldous," and he sits down in the dark and sleeps. The deep is not destroyed. It is
  given its old terms back: one night at a time, then a morning (fork K40, the *Popol Vuh*'s shape, research.md
  finding 14).

### The chain from each boss to Stowe

Every run hears each link on the spine (DESIGN 6.2, default 4).

| Boss | Answers to Stowe by | The line every run hears |
|---|---|---|
| The Great Tor (Act 1) | serves | Marl, Act 1's midpoint: "No dawn now. Stowe woke him and set him on the throat." |
| Maren (Act 2) | serves | Keld, Act 2's opening cutscene: "She holds the only stair to the bottom. For Stowe." |
| Aldous Stowe (Act 3) | the villain | — |

### Why each boss must fall, in the words the player reads before the fight

- **Act 1, the Great Tor.** The Fell's old crown rock, a night giant of the first age whom every dawn turned to stone.
  With no dawn he got up, and Stowe set him in the hill's throat.
  - *The Hanging House* (every run): "A hand of stone comes up out of the throat and tears the house away, with Pip
    inside." Amos: "That's the Great Tor's hand." Keld: "Nothing goes down the well past him now."
  - *What the Wall Says* (the midpoint): "No dawn now. Stowe woke him and set him on the throat."
  - At the fight: "The Great Tor fills the throat. Nothing goes down past him." Wren: "You took Pip."
- **Act 2, Maren.** Stowe's apprentice, who went down with him at fourteen. She holds the Salt Stair, the only way to
  the Roots, and hunts the splinter for him.
  - The opening cutscene: "She holds the only stair to the bottom. For Stowe."
  - *Maren's Word*: Marl: "Only the Salt Stair goes down to the Roots. She holds it."
  - *Marl Goes Ahead* (the midpoint): Marl's hammer, and Maren's note under it: "Your surveyor reads well. Stowe needs
    him to find where the cage cracks."
  - At the fight: "Maren stands on the stair with her pail of daylight. Marl is behind her."
- **Act 3, Aldous Stowe.**
  - The opening cutscene: "The night up top lasts as long as he does."
  - *The Household*: Hester, grey and wide awake: "Nobody's slept since we came down. Nobody needs to."
  - At the fight: "Stowe stands before the cage. The night above lasts as long as he does."

## 4. The cast

Ten people. Eight carry the story across acts. Pip is lost in Act 1 and can be found in Act 2's pool; on a run that
does not find him, he climbs up out of the Salt in the ending. The Great Tor belongs to Act 1.

| Person | Key | Role | Wants | Fears | A line of theirs | Introduced by, where | Acts |
|---|---|---|---|---|---|---|---|
| **Wren** | `player` | the player, 17, a digger's daughter on watch at the well | the morning back, and her mother home | that the dark is all there is now | "It's pulling. Down, back where it came from." | the narrator, the first scene | 1, 2, 3 |
| **Aldous Stowe** | `villain` | the villain, 70 | a day that never ends, for everyone who follows him | the dark | "Come down into the day." | Amos, Act 1's call | 1, 2, 3 |
| **Hester** | `mother` | Wren's mother, 40 | warmth and safety for Wren | another long frost | "He has real daylight, Wren." | the narrator, Act 1's call | 1, 2 (named), 3 |
| **Amos Brack** | `winder` | the winder, 60; keeps the well and its chain, and speaks in bells from the top | to bring the house, and his son, back up | the chain's end | "One bell, I pull you home. Three bells, I let you down." | the narrator, the first scene | 1, 2, 3 |
| **Agnes Keld** | `smith` | the smith, 50; rides down in the house; her forge runs on the splinter's heat | to forge an edge that cuts Stowe's walls | her hands going cold for good | "Bring me what the stone grew." | Amos, *The Hanging House* | 1, 2, 3 |
| **Gideon Marl** | `surveyor` | the surveyor, 80; reads the strata as the ages of the world | to read the bottom floor before he dies | that this age will be laid down and covered, like the rest | "Every floor was somebody's sky." | Keld, Act 1's midpoint | 1, 2, 3 |
| **Tansy** | `trader` | the trader, 28; traded in Stowe's hall and ran when the noon took her shadow | her shadow back | being sent back into the noon | "Down there, nobody casts a shadow." | the narrator, *Tansy's Counter* | 1, 3 |
| **Maren** | `boss-2` | Act 2's boss, 44; Stowe's apprentice and heir | to keep the day, and to be Stowe's heir | the dark: the long frost took her brothers and sister | "What did the Fell ever give you?" | Stowe, Act 1's call | 1, 2 |
| **Pip Brack** | `friend` | Amos's son, 17, Wren's friend | to see the deep | being forgotten below | "I kept my lamp lit. I knew you'd come." | Amos, *The Hanging House* | 1, 2 (pool), 3 (the ending, on a run that did not find him) |
| **The Great Tor** | `boss-1` | Act 1's boss; a night giant of the first age | to let the dark lie | daylight | "Let the dark lie, little light." | the narrator, Act 1's call | 1 |

**Who introduces whom** (as the lint prints it from the bible): the narrator introduces Wren and Amos; Amos introduces
Stowe; the narrator introduces Hester; Stowe introduces Maren; the narrator introduces the Great Tor; Amos introduces
Keld and Pip; the narrator introduces Tansy; Keld introduces Marl.

**Named, not cast.** Elin, Stowe's wife, and their son, who died in the long frost and are never seen. The knockers:
small folk of the deep, two feet tall, who knock to show a vein and want a crust for it (folk and public: research.md,
"Belongs to one game", preamble). The household: the people who followed Stowe down.

**Who leaves.** The Great Tor at the end of Act 1, stone again. Maren at the end of Act 2: she covers her pail and
sleeps, and does not speak again. **Marl at the end:** he has read the first floor of the world, which is all he
wanted, and he stays below with it when the household climbs into the morning. He is the one loss the morning does not
give back. Everyone else Wren loses comes up on every run: Hester with the household, and Pip either up the chain in
Act 2 or out of the Salt in the ending. Nobody dies on screen. No child is on screen: Wren and Pip are seventeen.

## 5. The world

### 5.1 How the world works

- **The sun's road.** Every evening the sun goes down at the world's edge and walks all night along a road under the
  world, through every buried age, and every morning it climbs out on the far side. Everyone on the Fell knows this the
  way they know rain.
- **Floors.** The ground is laid in floors, and each floor was once a whole world with its own sky: "Every floor was
  somebody's sky." The deeper the floor, the older it is (story-sources F19).
- **Ripening.** Stone ripens where the sun passes. That is why the deep is rich: ore and gems are stone the sun has
  walked by for long enough. The oldest floor, where the road runs deepest, is ripened through. Quartz ripened long
  enough keeps a little of the light that ripened it: **lampstone**, pale green-white and cold to the touch, in the
  Fell's quartz seams and brighter the deeper it is found.
- **The morning walks ahead of the sun.** Dew first, then birdsong, then colour, then warmth. The sun follows its
  morning up the road. Stowe caught the morning's pieces and keeps them in his rooms, so the sun has nothing to follow.
- **The splinter.** When Stowe shut the sun in, a splinter broke off it and burned straight up through the hill, along
  the village well, into Wren's bucket. It is white, it hums, and it pulls back down toward the rest. It is the only
  daylight left on the Fell. It burns Stowe, and it has never burned Wren.
- **The well.** The splinter's path made the village well a straight burnt bore from the Fell down to the Roots. The
  home hangs in it. Its wall shows every floor in section, so look direction E of research.md 4.2 (the cross-section)
  has a reason in the story.

### 5.2 Three places, three depths

None of the three is led by wood, earth or flame (research.md finding 7, LN9). The ground colours go round the wheel:
blue, then cyan, then violet.

| Act | Place | Ground | Light | What lives there | Why it fights |
|---|---|---|---|---|---|
| 1, *The Night That Stayed* | **The Fell** and the village of Wintergill, from the frozen turf down to the hill's root, the throat of the well | Frost-white turf over blue-grey slate; seams of white quartz | Moonlight that never gives way, and green curtains of light at the sky's edge. The Fell's own lamps are moss-lamps, jars of glowing moss, green. One small white point: the splinter. | Risen stones (the ridge's standing stones, night things every dawn turned to stone; with no dawn, they walk). Starving wolves. Bears woken for a spring that never came. Things thawing in ice caves. Stowe's Noonmen, who come up the well with pails of daylight. | No dawn sends the night's things back under. The risen stones hate the splinter, the last daylight on the Fell, which can stone them again. Hunger. Stowe's men come up for the Fell's bread, its people and the splinter. |
| 2, *The Salt* | **The Salt**: the floor of a sea that dried before the first hill rose. The Salt Stair at its bottom is the only way on. | White salt, sea-glass green brine crusts, lilac shadow | The brine pools glow cold cyan, the old sea's light kept in the salt. Maren's watch carries pails of daylight. | The old sea's things, kept in salt: salt-eels, coiled shell-beasts, road-crawlers, a sea serpent. Knockers, who mend the sun's road and are not enemies. Maren's stair watch. | The sun used to walk through here every night like a watchman with a lamp, and what it lit stayed asleep. The road is dark now, and they wake hungry. Maren's watch hunts the splinter and holds the stair. |
| 3, *The Noon Hall* | **The Roots**: the first floor of the world, where the road runs deepest, and Stowe's **Noon Hall** across it | Violet and indigo gem-rock, veined with every ripened metal | White noon from the caged sun, falling from everywhere at once, so nothing casts a shadow. Crystal breaks it into violet and green. | The household: the people who followed Stowe down, who no longer sleep or cast shadows. Cage-tenders: made things of ripened metal that wall the sun in. The heat-hungry: blind things of the first floor that crawl toward warmth. | The household defends the day they were promised. The tenders keep the cage. The heat-hungry want the sun's warmth and eat whatever stands between them and it. |

### 5.3 Night, light and materials

- **The night above is one night for the whole run (fork K36).** It falls when the well fills with light and ends in
  the last scene, when the morning comes up on the Fell. In Act 1 it is the sky over the Fell. In Acts 2 and 3 it goes
  on above, out of sight: Amos rings down through it, and the opening of Act 3 says it lasts as long as Stowe does. The
  sky never changes, so it can never read as a timer (fork K14). The ending brings night back to the hall and morning
  back to the Fell.
- **Below, each place has its own dark and its own light.** The story names what the dark does in each act, so that T3
  can make light a thing the player spends in every fight. The line in the last column is one every run hears, in the
  act's house scene.

| Act | The dark here | What the dark does in a fight | The place's own light | What a light set down does | The line |
|---|---|---|---|---|---|
| 1, the Fell | The night that stayed, past the edge of any light | Night things walk in it, and what comes at the edge of the light cannot be read until it is lit | Moonlight, moss-lamps, the sky's green curtains | Lampstone shows what is coming. Daylight from a pail turns what the dark woke back to stone (*The Dropped Pail*, the Great Tor) | Amos: "Keep a light by you. Past it, you can't see what's coming." |
| 2, the Salt | The road's dark, where the sun no longer walks | The old sea's things slept while the sun lit them each night; in the dark they wake hungry | The brine pools' cold cyan glow | A thing a light falls on goes back to sleep | Marl: "The sun lit this road every night. What it lit, slept." |
| 3, the Noon Hall | No dark at all: the glare of the caged sun, from everywhere at once | Nothing casts a shadow, so nothing shows what it will do; and nobody sleeps | The caged sun's white | A coloured light (lampstone's green) gives shadows back, so moves show; the kit's colour does this for Stowe himself (7.4) | Tansy: "In there nothing casts a shadow, so nothing shows what it'll do." |

- **Where arrivals come from** (section 6.1), in every act: on the Fell, out of the dark at the edge of the light; in
  the Salt, something waking in the crust; in the hall, the household coming to the glare.
- **Lights.** Moss-lamps (green), lampstone (pale green-white), moonlight (blue-white), the sky's green curtains, the
  brine-glow (cyan), daylight in pails (white), the caged sun (white). There is no torch, no candle, no hearth fire and
  no lamp flame anywhere. The splinter and the sun are white with a little gold. T6 keeps them small and white, because
  a sun story pulls toward orange on black, the fault the owner named (finding 7).
- **Materials, proposed for A3's ladder.** Slate and quartz (the Fell's stone), lampstone (ripened quartz, 5.1),
  bluesilver (the Fell's ore, furred with rime), salt-iron (the Salt's metal, older and harder), salt-block (the Salt's
  stone), roots-metal (ripened by the sun every night since the first floor). Roots-metal is found only in the Roots,
  so the last tier's jump has its reason in the story (finding 11, LN10). These names avoid the founder's ladder and
  its colours (research.md D8). A3 decides the ladder.

### 5.4 What is left out, and why

- **No colliery** (LN8, finding 14). No coal, company, scrip, union, strike, flood, shift that comes up wrong or black
  water. The mine's material is slate, salt and gem-rock (fork K3).
- **No living devotion as a villain or monster** (finding 14). El Tío, Saint Barbara, the mountain gods and Xibalba's
  lords are not used by name or likeness.
- **Shapes from public myth, no names.** The sun hidden in a mountain (*Kalevala*), the sleeper in the mountain
  (Kyffhäuser), the ages under the earth (Hesiod), a deep given new terms at the end (*Popol Vuh*). No name is taken
  from any of them, and none of Noita's Finnish names.
- **No core at the centre** (research.md D10). The sun is the bottom of the descent, not a hub at the start, and what
  the player brings to it is the morning's pieces, not bosses' relics.
- **Not "dug too deep and woke a demon"** (finding 14). Stowe dug deep on purpose, to a road everyone knew was there.
  What he woke, he woke by ending the dawns.

## 6. The run between fights

### 6.1 Moving through this world: down, by your own tunnels

The run goes **down through layers**: one layer an act, from the Fell to the Salt to the Roots (finding 4, fork K1,
descent per fork K6).

- **The layer.** Each act is one layer of ground beside the well, shown as a cross-section, the house hanging in the
  well at its top. Its size is A4's and T5's. The story asks only that a player who digs straight down reaches the
  boss in about half the cells a careful player digs, so diving and sweeping are both real choices.
- **A dig.** Each outing, Wren digs one cell next to any tunnel she has already dug: left, right or down. Going back up
  her own tunnels costs nothing. After the cell resolves, she can go home to the house. Her tunnel leads home.
- **What the light shows.** The splinter lights the cells next to her tunnels and shows what is in each: a fight, a
  vein, a cave, a find, a person, or plain ground. Every other cell shows only its stone. More cells are lit than she
  will dig (L22).
- **The spine is set by depth.** The story's day is depth. The top of the layer is day 0. The first time Wren reaches
  the middle band of an act, its midpoint plays; the late band plays the late case; the boss waits in the bottom row's
  middle cell: the throat, the stair's foot, the hall's cage. The bible's days (0 to 13) order depth bands, not a count
  of digs, so they hold for any layer size.
- **The pool is set by place.** Pool pieces sit in cells, at or below the depth the bible gives them. Which ones a run
  shows depends on where the player digs. A follow-up only appears next to the cell of the piece it follows.
- **What digging costs: the noise is billed later** (draft-1's rule, in this world). Every cell Wren opens is heard
  below. The more she has opened in an act, the more come to the edge of the light in each fight after: the risen
  stones and the Noonmen on the Fell, the old sea's things in the Salt, the household in the hall. It is one count an
  act, it starts again at nothing after each seam, it shows no number, and it never takes back what was dug (L75, L62;
  finding 10's later bill). A vein's ring is louder than plain ground. So a diver reaches the boss with a light pack and
  quiet fights, and a sweeper finds more and fights heavier. How heavy, and whether arrivals are the form, are T3's;
  the story needs only that greed costs something later.
- **If lingering still pays.** T5 measures it (fork K18). The story has a second pressure ready, not written in: the
  cold, coming down the well behind you, arriving around a dig, after rime shows on the tunnel walls (finding 9).

### 6.2 The home: the Hanging House

A plank house hung on the well chain. Amos winds it from the top and speaks in bells: one bell, up; three bells, down.
Each act's closing cutscene lowers it one layer. In Act 3 the chain is paid out to its last link above the Noon Hall.

| Service | Who | What it costs | Every act |
|---|---|---|---|
| Rest | the bunk; Amos sends bread down the chain | food from the pack | yes (B 5.14) |
| Forge (make and upgrade) | Keld, on the splinter's heat | what was dug, from the pack; the result is shown before taking (L118) | yes (B 5.14) |
| Raise one thing on the house | Keld, from what was dug | what was dug, from the pack | once an act |
| Trade, and card removal | Tansy's counter | coin; looking and leaving are free | yes |
| The deck and the pack | Wren's bunk | — | yes |

The home is also the safe place at every seam (DESIGN 6.3). How often a service can be used, and what makes rests
scarce (food and ore, or a count of rests an act), is T3's to derive before A4.

**The house is built up over the run.** It starts as bare boards on a chain: Keld, at *The Hanging House*: "Bare
boards. Bring me what you dig, and we'll build her up." Each act, in the act's house scene, the player chooses one
thing to raise on it, from what was dug. What is raised stands from then on: the house is drawn in code in the
cross-section, so each raised thing is seen hanging in the well, and it goes down with the house at every seam. There
are four, and three acts, so one is never raised. The story names them and what each serves; what each does in numbers
is T3's and A4's.

| Raised thing | What it is | What it serves |
|---|---|---|
| The lampstone lantern | lampstone in a cage under the floor, hung down the well | light: the house lights more of the layer below |
| The larder | a slate-lined cold store | rest: food keeps, and a rest restores more |
| The workbench | a long bench beside Keld's forge | the forge: Keld makes more at a visit |
| Tansy's shelves | a wall of shelves for the goods she brings up | trade: a wider stock |

**What Keld makes from what was dug.** Crafting is making, not only a smith's upgrade at a price. Keld, at *The
Hanging House*: "I'll make you edges from ore, lights from lampstone, props from slate." What she makes goes into the
deck as a new card: a tool, or a thing built in a fight. Her upgrades still improve a card one step at a time.

| What was dug | What Keld makes | Kinds |
|---|---|---|
| Ore: bluesilver, salt-iron, roots-metal | edges | picks, blades, chisels: tools that cut and dig; the material ladder (5.3) |
| Lampstone | lights | lampstone set down in a fight (5.3) |
| Slate, salt-block | props and walls | a prop that holds a roof up; a drystone wall that stands in a fight |

A pail of daylight is never made: it is taken from Stowe's people (*The Dropped Pail*, the Noonmen). What a making costs,
how many of what, and when, is T3's rule. There is no recipe grid and no typed list of parts filled by matching cards
(LN3; founder screen 4).

### 6.3 What the player carries, and what can be lost

- **Carried between fights.** Health; the deck (tools, moves, and what Keld made); the pack, which holds what was dug
  for the forge and food for the bunk; coin for Tansy; keepsakes (the game's relics); the splinter; the things raised
  on the house; and the act's tunnels, which are the player's own map. In Act 3, also the pieces of the morning.
- **What can be lost.** Health, and the run when it reaches zero (L42). The pack is never taken: a haul is progress,
  and taking it breaks L62; a base lost piece by piece brings a death spiral (finding 8). What digging costs is billed
  in later fights (6.1), and so in health.

### 6.4 How this differs from the first game's lead board and from Spire's map

| | Four Dollars' lead board | Spire's map | This run layer |
|---|---|---|---|
| What appears | One new lead a day, drawn at random, in a district | The whole act's graph, shown at once | Nothing appears. The ground is fixed for the act; the light shows the cells next to your tunnels. |
| What decays | Leads go cold and sour | Nothing | Nothing |
| What a choice costs | Days | Nothing beyond the room | Noise: each cell you open makes later fights heavier |
| How you read a choice | A hint symbol on the lead | A room icon on the node | What is in the lit cell, and where it sits: next to a vein, under a den, toward the boss |
| How you move | Pick a lead; time passes by days | Up one node a floor along fixed edges; never back | Dig any cell next to your tunnels, sideways or down; go back up your own tunnels for nothing |
| Rest, upgrade, shop | The office and the city | Nodes on the map | Always at the house, never in the ground |
| What you build | Nothing | Nothing | The house, one thing an act, seen hanging in the well |
| Who draws the map | The game | The game | You do. Its shape is the record of your run. |

The risk is that players read it as "a branching map with fog". Whether the choice of cell changes a deck's route
(L23), and how often depth changes the next pick, are T5's measures (fork K1). A run layer behind an interface is L
(finding 4; engine-costs §6), and it lands before A4. The cross-section is cheap to draw in code.

## 7. The spine, the pool, and three runs

The spine is what every run sees, act by act (L15). The pool sits around it; Act 1's is the largest (15, 10, 8). Every
piece opens with a line that says why Wren is there and closes with a line that leads out (L111). Every pool piece
names only people the spine has introduced by its depth, or people it introduces itself. The tables below are printed
from the bible, so the words are the data's.

### 7.1 Act 1, *The Night That Stayed* (the Fell)

**Spine.**

| Slot | Day | Scene | What it says (facts every run sees) |
|---|---|---|---|
| intro | 0 | *The Light in the Well* | At midnight the village well fills with light. Amos: "Wren! Wind it up. Gently." In the bucket: a splinter of the sun, white and humming. Wren: "It's pulling. Down, back where it came from." Morning does not come. *(The sun went under; the splinter pulls down.)* |
| call | 0.5 | *The Old Master Comes Up* | Amos: "Aldous Stowe. He went down thirty winters back, after the long frost." Stowe: "I have the sun in my hall below. Come down into the day." "The long frost took my Elin and my boy. No night takes anyone again." Half the village follows his pail of daylight down; Hester goes first: "He has real daylight, Wren." Stowe: "That splinter is mine. The sun won't sit whole without it." It burns his hand. "Come down when you're cold enough. Maren, the pails." On the hilltop, the Great Tor is gone. *(Stowe holds the sun; why; he wants the splinter; Hester went down.)* Then the run's opening choice: Amos, Keld and Tansy each offer one thing to take down (section 9, Spire row 2). |
| office | 0.7 | *The Hanging House* | Amos and Keld hang a house on the chain. Pip rides it first. A hand of stone comes up out of the throat and tears it away, with Pip inside. Amos: "That's the Great Tor's hand." Keld: "Nothing goes down the well past him now. We dig round." A second house is hung higher: home. Keld: "Bare boards. Bring me what you dig, and we'll build her up." "I'll make you edges from ore, lights from lampstone, props from slate." Wren: "It's warmer when I talk to it." Keld: "Metal holds heat, girl." Amos: "Keep a light by you. Past it, you can't see what's coming." *(The Great Tor took Pip; nothing goes past him.)* |
| office | 0.8 | *Tansy's Counter* | A woman climbs out of an old working with a pack and no shadow. "Down there, nobody casts a shadow. Mine stayed behind when I ran." |
| cold open (one of three) | 1 | *The Stones Get Up* / *The Bread Store* / *Wolves at the Fold* | Opens: "The standing stones on the ridge have turned to face the splinter." / "Noonmen are carrying the hill's bread store to the well." / "Wolves at the sheepfold, thin as rakes. No dawn sent them home." Closes: "They fall in pieces. Others on the ridge are turning." / "The bread stays. Stowe's men go down empty-handed." / "The fold holds. Their howls go down the hill." |
| midpoint | 6 | *What the Wall Says* | Opens: "Halfway down, the well's wall is cut clean, like a loaf." Keld brings in Marl. Marl: "Every floor was somebody's sky." "Each night the sun walks under all of them. Stone ripens where it passes." "The Great Tor is a night giant of the first floor. Every dawn made him stone." "No dawn now. Stowe woke him and set him on the throat." "Eighty years I've read this hill. I want to read the bottom." A fight at the wall. Closes: "Below the wall, the dark goes on. You dig." *(The ages; the Great Tor serves Stowe.)* |
| late | 10 | *The Throat* | Opens: "The hill's root. Stones stand guard where the well narrows." Marl: "Daylight made him stone. It's the only thing he fears." A fight. Closes, Wren: "I can hear him breathing under the floor." |
| boss | 12 | *The Great Tor* | Opens: "The Great Tor fills the throat. Nothing goes down past him." Wren: "You took Pip." The Tor: "Let the dark lie, little light." Closes: "He reaches for the splinter." |
| cutscene | 13 | *Stone Again* | Section 8. Holds the first thing nothing explains. |

**Pool** (15 pieces). Every optional step pays something at once (B 5.14). An elite pays a keepsake as its reward.

| Piece | Day | Kind | Opens | Closes | Optional step, and what it pays |
|---|---|---|---|---|---|
| *The Frozen Trapper* | 2 | fight | "A trapper stands frozen in the hollow, still holding his snare." | "You take his snares. Wolves come to the smell of them." | Reset his snares: healing |
| *The Shepherds' Hut* | 2 | fight | "A family who stayed, wrapped in every blanket they own. Wolves at the door." | "They give you bread for the road down." | Walk them to the well: healing |
| *Noonmen at the Mill* | 2 | fight | "Stowe's men are carrying the mill's flour to the well." | "The flour stays. The hill eats tonight." | Carry the last sack home: healing |
| *The Trapper's Cache* | 3 | follow-up of *The Frozen Trapper*, no fight | "His snares all point one way: a cairn, and a cache under it." | "Coin and a good knife, wrapped in oilcloth." | Open the cache: coin |
| *Rime in the Vein* | 3 | fight (risen stones, woken by the noise) | "A vein of bluesilver, furred with rime. Your pick rings on it." | "The ringing brought the stones. The vein is yours." | Dig the whole vein: coin |
| *Bears Awake* | 3 | fight | "The bears woke for a spring that never came." | "They were only hungry. So is the hill." | — |
| *The Ice Cave* | 4 | fight | "Your pick opens a cave of blue ice. Something in it is thawing." | "It stops moving. The ice keeps the rest." | Chip out what the ice kept: a card |
| *Knocking* | 4 | no fight | "Something knocks in the rock ahead, three and three." Wren: "The splinter turns toward the knocking." "Rock settles in the cold, they say." | "A small hand, a crust taken, and the knocking moves on." | Leave it a crust: coin |
| *The Ridge Stone* | 4 | elite | "The tallest stone on the ridge has followed your light down." | "It breaks across the tunnel. It will not get up." | — |
| *The Dropped Pail* | 5 | fight | "A Noonman's pail of daylight lies in a tunnel. Stones stand round it, half asleep." | "Where its light reached, they had gone back to stone." | Carry the pail: a card |
| *Stowe's Letter* | 5 | fight | "A Noonman runs for the well with a letter." | Stowe: "Come down. The night took mine. It will take yours." | — |
| *The Old Level* | 6 | fight | "Your great-grandparents' level, cut by hand. Something gnaws in it." | "Their marks on the wall point deeper." | Read the old marks: a tip |
| *The Frozen Spring* | 7 | fight | "The Fell's spring, frozen to the bottom, and things moving in it." | "Water runs again, a little." | Cut the spring free: healing |
| *The Noon Captain* | 7 | elite | "A captain of Maren's, six men, and a pail of daylight." "He wants the splinter, for Stowe." | "He goes down the well with nothing." | — |
| *The Wreck on the Ledge* | 9 | no fight | "The first house hangs wrecked on a ledge in the well." | "Pip's lamp is gone. Someone carried it on, down." | Salvage the planks: coin |

**Links (L14).** The Trapper leads to his Cache. The Wreck on the Ledge says Pip's lamp went on down, which Act 2's
*Pip's Lamp* finds; either reads alone. The Dropped Pail shows, before the boss, that daylight stones what the dark
woke.

### 7.2 Act 2, *The Salt*

**Spine.**

| Slot | Day | Scene | What it says |
|---|---|---|---|
| cutscene | 0 | *Down Through the Throat* | Section 8. *(Maren serves Stowe.)* |
| call | 0.5 | *Maren's Word* | A Noonman waits at the stair's top with a pail and a message. Maren: "Bring the splinter down the stair, and Stowe sends Hester home." Marl: "Only the Salt Stair goes down to the Roots. She holds it." Keld: "Then we dig to the stair." *(Only the stair goes down.)* |
| cold open (one of three) | 1 | *Salt-Eels* / *The Brine Crust* / *Watch on the Shelf* | Opens: "Eels of the old sea, white as the salt, wake in the brine crust." / "The crust cracks under your pick, and the old sea's things climb out." / "Maren's watch on a salt shelf, pails uncovered." Closes: "The crust goes still. The pools glow on." / "They were asleep for a long time. Now they're not." / "The shelf is yours. Their pails go down the stair." |
| office | 1.5 | *The House in the Salt* | The house hangs in white; the pools glow like a cold sky. Keld: "Bring me what the stone grew." "Salt-age metal. Older and harder." Wren: "The salt's warm where the road runs, like a path just walked." Keld: "Salt keeps old heat." Marl: "The sun lit this road every night. What it lit, slept." Keld: "Room on her for one more thing. You choose." Far above, in the night, one bell: Amos, saying he's there. |
| midpoint | 6 | *Marl Goes Ahead* | Opens: "Marl went ahead to read the stair. He has not come back." His hammer lies at a side stair, a note under it. Maren: "Your surveyor reads well. Stowe needs him to find where the cage cracks." Keld: "She took him down. We follow." Closes: "The side stair's watch comes up to meet you." A fight. *(Maren took Marl.)* |
| late | 10 | *The Stair's Head* | Opens: "The top of the Salt Stair. Maren's watch holds it with pails of daylight." Wren: "Something breathes up the stair. Slow. Huge." Keld: "Wind in the stair. Deep stairs draw." A fight. Closes: "Below, one pail of daylight moves down the stair: Maren, waiting." |
| boss | 12 | *Maren on the Salt Stair* | Opens: "Maren stands on the stair with her pail of daylight. Marl is behind her." Maren: "What did the Fell ever give you?" Wren: "Nights. You get through them." Maren: "Down there the light sings at noon." Keld: "Hot metal sings. Any smith can tell you." Closes: "Her pail tips over." |
| cutscene | 13 | *Maren Sleeps* | Section 8. |

**Pool** (10 pieces).

| Piece | Day | Kind | Opens | Closes | Optional step, and what it pays |
|---|---|---|---|---|---|
| *Pip's Lamp* | 2 | fight (salt-eels) | "A lamp glows in a salt cleft. It's Pip's." | "Fresh tracks lead off, and small ones beside them." | — |
| *The Knockers' Toll* | 3 | no fight | "Knockers block a cut, two feet high and unafraid. They want their due." | "They knock you round to a richer vein." | Pay them a crust: coin |
| *The Worn Road* | 3 | fight (road-crawlers) | "The sun's road runs through here, worn smooth in long steps." Marl: "Steps a stride apart. Something walks this." "Water wears stone in steps, mind." | "Things that crawl the road have come for the light." | — |
| *Pip* | 4 | follow-up of *Pip's Lamp*, no fight | "Pip, salt to the eyebrows, living with the knockers." Pip: "I kept my lamp lit. I knew you'd come." | "Three bells, then one: Amos winds his boy home." | Send him up the chain: healing |
| *A Lark in the Salt* | 4 | fight (salt-eels) | "A lark, lost in the dark, singing for a morning. Eels are hunting it." | "It sits on your hand and will not leave." | Carry the lark down: a piece of the morning (song), carried into Act 3 |
| *The Shell* | 5 | fight | "A shell as big as the house, coiled, and something living in it." | "Empty now. Its pearl glows like the pools." | Take its pearl: coin |
| *The Salt Serpent* | 5 | elite | "Something long has slept in the brine crust. It isn't sleeping now." | "It goes back into the salt, in pieces." | — |
| *The Names in the Salt* | 6 | no fight | "Three children's names, cut small in a salt wall. Maren's is under them." | "They died in the long frost. She was fourteen." | Leave a light by them: a tip |
| *The Stair Watch* | 7 | fight (Maren's watch) | "Maren's watch on a side stair, pails of daylight uncovered." | "They run for the Salt Stair." | — |
| *Maren's Second* | 8 | elite | "Maren's second, with a pail of daylight and orders." | "Her pail goes dark. She runs for the stair." | — |

**Links.** *Pip's Lamp* leads to *Pip*. *A Lark in the Salt* can carry a piece into Act 3. *The Names in the Salt* gives
Maren's fear its reason on the runs that find it; the spine already gives it in a line: "What did the Fell ever give
you?"

### 7.3 Act 3, *The Noon Hall* (the Roots)

**Spine.**

| Slot | Day | Scene | What it says |
|---|---|---|---|
| cutscene | 0 | *The Noon Hall* | Section 8. *(The night lasts as long as Stowe does.)* |
| call | 0.5 | *The Household* | In the hall's porch, the household stands in white light without shadows. Hester is among them, grey and wide awake. Hester: "Nobody's slept since we came down. Nobody needs to." "Some noons the light dims all at once, like an eye shutting." "Stowe says that's the cage turning." Wren: "Come home." Hester: "Home is dark, Wren." *(Stowe keeps Hester sleepless: the harm before his fight.)* |
| cold open (one of three) | 1 | *The Cage-Tenders* / *The Heat-Hungry* / *Noonfolk at the Gate* | Opens: "Made things of ripened metal, walling the sun in for Stowe." / "Blind things of the first floor, crawling toward the heat." / "The household bars the gate. They have not slept, and they will not." Closes: "They stop. Others keep walling." / "They curl up, cold. More are coming up the road." / "They step aside, blinking. Nobody chases you." |
| office | 1.5 | *The End of the Chain* | The chain is paid out to its last link. Keld: "Roots metal. The sun has ripened it every night since the first floor." Tansy: "He keeps the morning in his rooms: the dew, the larks, the colour, the warmth." "The morning walks ahead of the sun. Caught, the sun can't follow it." Wren: "The walls hum, like something asleep." Tansy: "Heat does that to stone." "In there nothing casts a shadow, so nothing shows what it'll do." Keld: "Last link of the chain. One more thing to raise on her." *(The morning's pieces.)* |
| midpoint | 6 | *The Eastern Door* | Opens: "Marl finds where the road goes on east: a door, shut, its pin pulled." The pin lies in the dust; Wren takes it. Marl: "Open that, and the sun can walk on." "That's no lamp he's caught. It's a traveller, and this road is its path." Closes: "Tenders come down the road to wall the door again." A fight. *(The pin; the turn: the sun is alive.)* |
| late | 10 | *The Cage* | Opens: "The cage. Through its bars, white light turns to look at you." A fight. Closes, Hester: "I'm so tired, Wren." |
| boss | 12 | *Aldous Stowe* | Opens: "Stowe stands before the cage. The night above lasts as long as he does." Stowe: "I won't let it have anyone else." Wren: "It's only ever been one night at a time." Stowe: "It cries at noon. You stop hearing it." Then one line for each piece of the morning the kit holds (7.4). Closes: "He lets the splinter go by." |
| ending | 13 | *The Morning* | Section 8. |

**Pool** (8 pieces). Two rooms and both elites give a piece of the morning; the other rooms hold the noon's copies of
it, which pay through their optional steps.

| Piece | Day | Kind | Opens | Closes | Optional step, or what it gives |
|---|---|---|---|---|---|
| *The Dew Room* | 2 | fight (household) | "A room of cold stone where every surface beads with dew." Wren: "The dew all runs one way, toward the cage, like tears." "The floor slopes to the cage. Water finds the low ground." | "Noon dew. It dries as you touch it." | Drink from the walls: healing |
| *The Colour Vault* | 4 | fight (heat-hungry) | "A vault of crystal holding the first colour of a sky." | "A band of it stays in one crystal." | gives colour |
| *The First Thing* | 4 | elite | "The eldest of the heat-hungry, big as the hall's porch." | "In its gut, a warm stone in old wool." | gives warmth, always |
| *The Aviary* | 5 | fight (cage-tenders) | "Larks in cages, hundreds, silent in the noon." Wren: "They're all facing the cage." "Birds face any light." | "One lark sings when you open its door." | gives song |
| *The Warm Room* | 5 | fight (household) | "A room where the stones are warm as a hand." Wren: "The stones beat, slow, like a pulse." "Heat comes through stone in waves." | "Noon-warm. It fades from your hands as you leave." | Rest against the stones: healing |
| *Stowe's Workshop* | 6 | fight (tenders) | "Stowe's bench, his plans for the cage, his tools." | "His plans show where the cage is weakest." | Read his plans: a card |
| *The Kept Room* | 7 | no fight | "A cottage room, kept exactly, with two chairs nobody sits in." | "A woman's shawl. A boy's boots. Thirty winters old." | Set the chairs straight: a tip |
| *Stowe's Steward* | 8 | elite | "Stowe's steward, who keeps the rooms, and the keys." | "On his belt, a cup of dew that never dries." | gives dew, always |

### 7.4 The collectible: the pieces of the morning

- **What they are.** The morning walks ahead of the sun, and Stowe caught it (spine, *The End of the Chain*). Its four
  pieces are four kinds: **dew** (a bead that won't dry, in a stone cup), **song** (a lark), **colour** (the first
  colour of a sky, in a crystal) and **warmth** (a warm stone in wool). Each is one small object, so each can be drawn
  in code.
- **The fixed piece.** The eastern door's pin, found at Act 3's midpoint on every run. Without it, the sun has no door
  to walk out of.
- **The dealing rule** (BRIEF 5.14's ritual rule, in the morning's words). The kit holds the pin outside the cap and at
  most three other pieces, one of each kind. *A Lark in the Salt* (Act 2) can carry a song in. In Act 3 the Colour
  Vault and the Aviary give their piece when the kit lacks that kind and has room; the First Thing and the Steward
  always give theirs, replacing the oldest ordinary piece if they must. If the kit holds fewer than two pieces when
  Wren reaches the cage, the hall gives the rest, "found in Stowe's own rooms". So every run ends with three or four
  pieces, the pin counted.
- **Measured.** The lint's collectible rule over 1,000 routes (seed 7, each optional step taken half the time): **272
  routes end with three pieces and 728 with four, over 10 different finales.** Draft-3 gave every room a piece and
  "fewer" almost never happened (25 of 1,000); taking the pieces off the Dew Room and the Warm Room, and setting the
  Aviary a band deeper, makes it a real outcome, as draft-2 did for its own kit.
- **What each piece does at the last fight** (drafts 1, 2 and 4). Each kind takes one thing off Stowe's side. A thin
  kit is a harder fight to the same ending. The story's lines are fixed; what each takes, in numbers, is T3's and A4's,
  and T3 may change which of Stowe's things each takes off, not the kinds.

| Kind | The line at the fight (12 words or fewer) | What it takes off Stowe's side |
|---|---|---|
| door (every run) | the pin in Wren's hand: why the fight can end | — |
| dew | "Dew beads on the tenders' metal. They stop mending him." | his mending |
| song | "A lark sings. The household remembers sleep, and lies down." | the household coming to his side |
| colour | "Colour breaks the white. Shadows come back, and his moves show." | his hidden moves in the glare |
| warmth | "A warm stone in wool. He remembers a hearth, and his hand stops." | one blow, once |

- **Why the path is always the right one.** At the end, Wren lays whatever pieces she carries on the road ahead of the
  sun, and the morning that comes up on the Fell is made of exactly those (section 8). The finale names kinds, never
  where they came from. A run with dew and song gets a morning of dew and larks; a run with colour and warmth gets a
  sky that turns blue and frost that lets go.

### 7.5 The turn, and how it is teased

- **The turn (defaults 2 and 7).** The sun is alive. Stowe has caged a traveller, not a lamp. Marl says so at Act 3's
  midpoint, on every run. The story moves from survival to myth without a wink: the sun's walk was always the world's
  belief, and the turn shows that it is true.
- **The first thing nothing explains** comes at Act 1's close, on every run: when the Great Tor goes still, "far below,
  past the stone, something white blinks." No one in the scene explains it. From there the turn is teased for two acts
  and stated in the third (draft-2's shape).
- **The hints, each with its plain cover in the same scene, rising by act before the statement: 3, 4, 5.** Act 3's
  three new ones (Hester's, the Dew Room's and the Warm Room's) make the count rise without the statement and the two
  lines after it; with them, the advisory counts 3, 4, 8. `yard/games/delve/test/threads.test.ts` holds the rise before
  the statement. On the spine alone, before the statement, the hints run 2, 3, 2: a run that sees few of Act 3's rooms
  hears two hints there, then the statement and two more.

| Act | Where | The hint | Its cover |
|---|---|---|---|
| 1 | *The Hanging House* (spine) | Wren: "It's warmer when I talk to it." | Keld: "Metal holds heat, girl." |
| 1 | *Knocking* (pool) | The splinter turns toward the knocking. | "Rock settles in the cold." |
| 1 | *Stone Again* (closing) | "Far below, past the stone, something white blinks." | none: the first thing nothing explains |
| 2 | *The House in the Salt* (spine) | Wren: "The salt's warm where the road runs, like a path just walked." | Keld: "Salt keeps old heat." |
| 2 | *The Worn Road* (pool) | Marl: "Steps a stride apart. Something walks this." | Marl: "Water wears stone in steps, mind." |
| 2 | *The Stair's Head* (spine) | Wren: "Something breathes up the stair. Slow. Huge." | Keld: "Wind in the stair. Deep stairs draw." |
| 2 | *Maren on the Salt Stair* (spine) | Maren: "Down there the light sings at noon." | Keld: "Hot metal sings. Any smith can tell you." |
| 3 | *The Household* (spine) | Hester: "Some noons the light dims all at once, like an eye shutting." | Hester: "Stowe says that's the cage turning." |
| 3 | *The End of the Chain* (spine) | Wren: "The walls hum, like something asleep." | Tansy: "Heat does that to stone." |
| 3 | *The Dew Room* (pool) | Wren: "The dew all runs one way, toward the cage, like tears." | "The floor slopes to the cage. Water finds the low ground." |
| 3 | *The Aviary* (pool) | Wren: "They're all facing the cage." | "Birds face any light." |
| 3 | *The Warm Room* (pool) | Wren: "The stones beat, slow, like a pulse." | "Heat comes through stone in waves." |
| 3 | *The Eastern Door* (spine) | the turn, stated | — |
| 3 | *The Cage* (spine) | "White light turns to look at you." | after the turn |
| 3 | *Aldous Stowe* (spine) | Stowe: "It cries at noon. You stop hearing it." | after the turn |

### 7.6 Three runs, as players would tell them

**A careful run, on Regular.** "The well lit up at midnight and I pulled a piece of the sun out of the bucket. Then
this old man, Stowe, climbs up the well with a pail of daylight and takes half the village down, my mum too. Keld
built a larder onto our house first thing. First night the wolves were at the fold. I dug sideways a lot: a frozen trapper, his cache, a family in a hut I walked to
the well. A standing stone off the ridge followed me down and I broke it. After all that digging, the fights near the
bottom were swarming. Marl read the wall and said the giant in the throat was Stowe's. I turned him back to stone with the
splinter, and something down the throat blinked at me. In the Salt I found Pip's lamp, then Pip, and sent him up the
chain. Maren said the light down there sings. She covered her pail and went to sleep. In the hall I got the colour
vault, the aviary and the steward's cup. At the end the household lay down when my lark sang, and I could see every
move he made. My morning had dew on the grass, larks, and a blue sky. Marl stayed down there with his notebook."

**A fast run, on Hard.** "Went straight down; the fights stayed light. Noonmen tried to take the bread on the first
night. I dug a rime vein for coin and the stones came for the noise. One of Maren's captains came for the splinter.
Hard Great Tor. In the Salt I saved a lark from eels and carried it down, and found three kids' names in the salt with
Maren's under them. That made the stair fight sad. In the hall I only cleared the First Thing, which had a warm stone
in its gut. Marl found the door and said the sun was alive, then the cage looked at me, and Stowe said it cries at
noon. Hardest fight of the run: his tenders kept mending him and I couldn't see his moves. Same ending. My morning: a
lark, and the frost letting go."

**A thin run.** "I got the stones on the ridge for my first fight, and the cave of blue ice, and the knocker who wanted
a crust. I never found Pip. The wreck on the ledge said someone carried his lamp down, so I assumed he was alive
somewhere. In the Salt I paid the knockers and fought the serpent. In the hall I took a beating in the dew room and the
warm room and found nothing to keep before the cage. Stowe's rooms gave me two pieces anyway. Short morning, hard
fight. Mum told the old man it's only a night, and he sat down and slept. Marl didn't come up. Pip did, out of the
Salt, with his lamp still lit."

Each telling holds together. None needs a piece another run had, and the spine gives each the same story: the sun,
Stowe, the throat, the stair, the hall, the morning.

## 8. The seams and the ending

Each seam plays in this order: the boss's close, the rewards, a closing cutscene, a heal (full on Regular, near-full on
Hard; A6 sets the share), an act card, an opening cutscene, then the house. No fight comes before the house (B 5.14,
DESIGN 6.3). Every panel is 12 words or fewer, and every cutscene is 48 words or fewer with its act card (Four Dollars'
limits, story-sources §9; the seams check counts them).

**Between Acts 1 and 2: closing, *Stone Again*** (42 words)

1. The splinter's light falls on the Great Tor. He goes still.
2. Stone again, as every dawn once made him.
3. Far below, past the stone, something white blinks.
4. Far above, Amos rings three bells: down.
5. Wren: "Pip went this way. So did the sun."

**Act card:** *Act Two: The Salt*

**Opening, *Down Through the Throat*** (46 words with the card)

1. The house goes down past the stone giant, into white.
2. Marl: "Salt. This was a sea's floor once, with its own sky."
3. Far down, one pail of daylight: Maren, on the Salt Stair.
4. Keld: "She holds the only stair to the bottom. For Stowe."

**Between Acts 2 and 3: closing, *Maren Sleeps*** (37 words)

1. Maren sets her pail down on the stair and covers it.
2. Maren: "It's dark. I'd forgotten how tired I was."
3. She sleeps. Marl comes up the stair, notebook first.
4. Marl: "Below us is the first floor of the world."

**Act card:** *Act Three: The Noon Hall*

**Opening, *The Noon Hall*** (44 words with the card)

1. The chain runs out above a hall of white light.
2. Stowe: "You came. I knew you would. Bring it in."
3. Tansy: "He's in there with the sun, and everyone he took."
4. The night up top lasts as long as he does.

**The ending, *The Morning*.** The fixed panels:

1. Wren sets the splinter back into the sun. It is whole.
2. Wren sets the pin. The eastern door swings open. (She took the pin at Act 3's midpoint.)
3. Wren lays the morning on the road ahead.
4. The sun follows it, and the hall goes dark.
5. Hester: "It's only a night, Aldous."
6. Stowe sits down in the dark and sleeps.
7. Marl: "Go up. I've the first floor of the world to read."

Then one panel for each kind the run carried, in the order a morning comes:

- dew: "Dew on the turf of the Fell."
- song: "A lark goes up off the Fell, singing."
- colour: "The sky goes from violet to blue."
- warmth: "The frost lets go of the slates."

Then "The household climbs into the morning. Marl does not come up." On a run that did not find Pip in Act 2, one
more: "Pip climbs up out of the Salt, his lamp still lit." It leans on nothing a run might have missed: the spine has
already said he was taken, and that he went down. And the last: "Far up the well, one bell: home." Amos's want, the
house and his son back up, is answered on every run.

In the picture behind the panels, the morning is drawn in layers from the kit: dew catching the light on the turf,
larks in the sky, a band of colour, frost melting off the slates. Each layer is drawn in code. Two runs with different
kits get different last pictures. What the morning costs stays on screen: the splinter goes back into the sun, and Marl
stays below.

## 9. The screen list against both parity tables

Every line is marked **ours**, **changed** (with how), or **absent** (with the reason), as DESIGN 6.6 asks. The
founder's lines are from `docs/yard/delve/research/parity.json`, marked by hand until a check reads a game's own table
(ask `T1-parity`).

**Slay the Spire's fifteen** (`yard/harness/reference/parity.json`).

| # | Screen | Mark |
|---|---|---|
| 1 | Title and character select | **changed.** One protagonist, Wren, so no character select. Regular or Hard (L50), continue, and the run's seed. |
| 2 | Neow (run start) | **changed.** After the call scene, Amos, Keld and Tansy each offer one thing to take down: bread, an edge, coin. The player takes one. Some offers carry a cost. No blessing-giver. |
| 3 | Map | **changed.** The layer Wren digs (section 6). Not shown whole; the boss is known from the story, not a portrait; no legend of room icons: a lit cell shows what is in it. Opens from any screen. |
| 4 | Top bar | **ours.** Health, coin, the pack (ore, food), keepsakes, the act and the depth. Spire's potion belt becomes food in the pack; whether food can be eaten in a fight is T3's (fork K8). |
| 5 | Combat | **ours.** The turn is T3's. Intents are shown (L8), there is no timer (L75), and the staging is T6's (fork K29). |
| 6 | Card reward | **ours.** Pick one or skip; the upgraded face can be seen; a rarity mark; a boss offers only rares, and the chance of a rare rises until one is seen (B 5.14). |
| 7 | Combat rewards | **ours.** Coin, ore, food, a keepsake and a card reward, each taken or left. |
| 8 | Rest site | **changed.** Rest is the house's bunk and costs food. Making and upgrading are Keld's forge and cost what was dug; each shows the result before taking and can be cancelled (L118). Once an act, one thing is raised on the house (6.2). None is a node in the ground. |
| 9 | Merchant | **changed.** Tansy's counter in the house. Looking and leaving are free, and she removes cards. Her goods come from below. |
| 10 | Event (? room) | **changed.** Caves, finds and people in the ground: the pool pieces of section 7, each with an optional step that pays. |
| 11 | Treasure | **changed.** Caches and veins in the ground, taken or left. A vein is louder than plain ground (6.1). |
| 12 | Boss relic choice | **ours.** After each boss, one of three keepsakes, or none. |
| 13 | Deck view | **ours.** |
| 14 | Death and victory | **ours, in our words.** Death names what killed Wren and the depth she reached. Victory is *The Morning*, built from the kit, then the run's summary. |
| 15 | Run history and compendium | **ours.** Every run is recorded (B 5.13) and can be replayed by act and depth. The wiki is the compendium. |

**The founder's seventeen** (`docs/yard/delve/research/parity.md`).

| # | Screen | Mark |
|---|---|---|
| 1 | Starting a world | **changed.** Difficulty and a seed to share. Death always ends the run, so there is no one-life switch. No world type. |
| 2 | First-time hints | **ours.** Hints inside the first dig and the first fight. Each goes when done and never shows again on that device. |
| 3 | The world, with its bar and meters | **changed.** Health, food, ore, coin and the splinter's light stay on screen. No clock: the sky never changes, so time is not read from it. The noise of the act shows as the tell of what comes, never as a number. |
| 4 | Inventory and its small grid | **changed.** The deck and the pack, read at a glance from the house. No crafting grid: a typed recipe is Four Dollars' symbols again (finding 1, LN3). |
| 5 | Crafting table and recipe book | **changed.** Keld's forge lists everything she can make now (edges, lights, props: 6.2) and every upgrade, greys out the ones short of material, says what is missing, and shows the result before taking. No grid and no recipe shape. |
| 6 | Furnace | **absent as a screen; its job is kept.** Smelting time and batching fuel need a clock between digs, and there is none (L75). Ore goes straight to the forge. The furnace's job in a fight, improving the thing beside it, is offered to T3 as the hone (section 13). |
| 7 | A chest | **absent.** Nothing carried is ever lost (section 6.3), so no safe store is needed. The house holds everything. |
| 8 | Sleeping and the night | **changed.** No bed skips the night: the night is the story until its last scene. The need (stop, be safe, a place a run comes back to) is the house's bunk. |
| 9 | Death and respawn | **changed.** Death ends the run (L42), and the screen names the cause. No respawn, and no run back to dropped things. |
| 10 | Goals screen | **absent.** The story names the goal in the first scene (the sun is below), and depth shows the way. The spine answers "what now?" |
| 11 | The map | **ours.** As the founder's map is filled by walking, this one is filled by digging. It shows only what the light reached, records where things are, and is the run layer itself. |
| 12 | Enchanting | **absent.** A half-seen gamble on power breaks look-before-spending (L118, B 5.9). Every upgrade is shown whole. |
| 13 | The anvil | **changed.** The forge improves one card at a time and shows the result and its price before taking. Whether the price rises with each use is A3's. |
| 14 | Trading | **changed.** Tansy's counter, in one currency, coin. Her stock changes by act. No ranks. |
| 15 | Smithing: the ladder's top step | **ours, in our words.** In Act 3 Keld raises a forged card one last tier with roots-metal, found only in the Roots. The card keeps its upgrades. This is the spike (finding 11, LN10). |
| 16 | Winning: the closing text and credits | **ours.** *The Morning*, built from the kit, then the credits, then the title. |
| 17 | Pause and statistics | **ours.** Pause, and the run's counts: cells dug, fights, pieces of the morning carried, the deepest row. |

## 10. Every proper name, checked

Each name was checked in draft-3 against research.md's "Belongs to one game" list, the first game's own list, the
shipped Four Dollars content and bible, and a web search on 2026-12-08. Round 1's synthesis added no proper name.
Round 2 added the names of things made and built (the last rows), each checked the same way on 2026-12-08.

| Name | What it is | Result |
|---|---|---|
| *The Buried Sun* | the title | Clear (section 2). |
| Wren | the player | Not on either list. Not in shipped Four Dollars (a minor engraver in a rejected Four Dollars draft). A common bird name. |
| Aldous Stowe | the villain | Clear. A single "Stowe" surname appears in *Assassin's Creed Valhalla*; the full name is not taken. "Hale" (Four Dollars' mayor) avoided. |
| Elin | Stowe's late wife | A common name; clear. |
| Hester | Wren's mother | Clear. |
| Amos Brack, Pip Brack | the winder and his son | Clear. |
| Agnes Keld | the smith | Clear. "Keld" is a dialect word for a spring. |
| Gideon Marl | the surveyor | Clear. Marl is a kind of clay, a strata word. |
| Tansy | the trader | Clear. A herb. |
| Maren | Act 2's boss | Clear. A common name; it means "of the sea". |
| the Great Tor | Act 1's boss | Clear. "The Sleeper" (a *Darkest Dungeon* boss) avoided. |
| Wintergill, the Fell | the village and its hill | Clear. "The Hill" (Four Dollars' district) avoided. |
| the throat | the narrowing at the hill's root | a common word |
| the Hanging House | the home | Clear (no work found). |
| the Salt, the Salt Stair | Act 2's place | Clear. Not Core Keeper's Sunken Sea: a dried sea, not a sunken one. |
| the Roots, the Noon Hall | Act 3's place | Clear (no work found). |
| the sun's road | the road under the world | a common phrase |
| Noonmen, the household | Stowe's people | Clear. "The Awoken" (*Destiny*) avoided. |
| risen stones, cage-tenders, the heat-hungry, the First Thing | enemies | Clear. No "warden", no iron "golem", no "wight", no sneaking burster. |
| knockers | the small folk of the deep | Folk and public (the list's own preamble). Not Pratchett's "Knockermen". |
| the long frost | the night that killed Stowe's family | Clear. "The Long Night" (Four Dollars' Act 3) avoided. |
| pail of daylight | what Stowe's people carry | Clear. Chosen over lamps: Four Dollars has lamplighters. |
| moss-lamp | the Fell's own light | a plain description |
| bluesilver, salt-iron, roots-metal | proposed materials | Clear of the founder's ladder and Netherite. |
| the eastern door, the pin; dew, song, colour, warmth | the kit | plain words |
| lampstone | ripened quartz that keeps a little light; the maintainer's name (LN14) | Clear: no game item of that name found. Not the founder's glowstone (owned: research.md's list): lampstone is pale green-white quartz in veins, never a glowing block in a ceiling, never yellow or orange. |
| drystone wall | a wall built in a fight | A plain English term for a wall of stone laid without mortar, as the Fell's fold walls are. *Vintage Story* has a "drystone" block; its owned row in the list names none of its blocks. |
| hone | the forge's job in a fight | a plain word. Not "whetstone": that is a Backpack Hero item that does this job there ("Belongs to one game") |
| edges, lights, props | what Keld makes | plain words. "Prop" as a roof prop is the generic mining word, not a colliery's alone (LN8). |
| the lampstone lantern, the larder, the workbench, Tansy's shelves | what can be raised on the house | plain words. "A workbench" is the list's own generic for the founder's crafting grid. |

**Overlap with Four Dollars' Act 2** (fork K3, finding 14). No line of story uses colliery, scrip, union, flood, coal,
company, strike, sit-down, sluice, black water, diver, special police, mayor, rally or shift (draft-3's count, 0
shared nouns; the synthesis's new lines add none).

## 11. Decided here

**The defaults of method (DESIGN 6.2). All ten are taken.**

| # | Default | Taken | How |
|---|---|---|---|
| 2 | A genre turn named on the spine | yes | "The sun is alive", stated at Act 3's midpoint, in `spine.must`. |
| 3 | Each boss's reason felt before the fight | yes | Pip (Act 1, day 0.7), Marl (Act 2, day 6), Hester (Act 3, day 0.5), each on the spine before the fight. |
| 4 | One villain behind every act | yes, bound by BRIEF 5.14 | The Great Tor and Maren each serve Stowe, said on the spine. |
| 5 | Recurring people with wants and placed lines | yes, bound by BRIEF 5.14 | Section 4. Every cast line plays somewhere, and nobody speaks after leaving. |
| 6 | A collectible that makes the path the right one | yes | The pieces of the morning (7.4): 3 or 4, 10 finales. |
| 7 | The turn teased, never sprung | yes | The first unexplained thing at Act 1's close; hints 3, 4, 5 by act before the statement, each with its cover. |
| 8 | Cutscenes at each seam, a near-full heal, no forced fight | yes, bound by BRIEF 5.14 | Section 8. |
| 10 | An optional step pays | yes, in BRIEF 5.14's stronger form | Every optional step pays at once: coin, healing, a card, a tip or a piece. |
| 11 | One object carries the hook | yes | The splinter: Wren holds it at both seams, and at the end it goes back into the sun. "Splinter" names nothing else. |
| 12 | Refrains once a speaker | yes | Each person's refrain plays in one scene only. |

**Choices the owner might have been asked about.** Each can be undone; the last column says how.

| Choice | Alternative | Why this one | How to overrule it |
|---|---|---|---|
| The hook, title and villain of draft-3 | Draft-2's "Something's digging up to the town. You dig down first." (*Holing Through*, Orrin Fell) | Two of three judges ranked it first; the easiest hook to repeat; its stakes are the largest; it was the only draft already proven as data (stage report) | Say so at the theme stop. The run layer, the kit's shape and the method carry over; the bible's people, facts and scenes are rewritten from draft-2 §15 |
| A person buried the sun out of grief | Frame D's judge of worlds; a sun eaten night by night | Section 1 | Pick another hook |
| The title *The Buried Sun* | *Undersun*, *Sunlode* | Section 2 | One string in `game.json` (LN12) |
| A run layer of tunnels the player digs | Four Dollars' lead board renamed; a branching map | Finding 4: the board reads as a reskin, and the map carries the Spire comparison | T5's K1 measures; the owner at stop 1 |
| Noise billed later, as one count an act | Draft-2's dark road (arrivals come along the tunnel you dug); no cost but health | It gives the dig a cost of its own (the bold judge) in the cheapest form (the buildable judge: one count, no geometry) | T3 couples arrivals to the dug geometry if its sim shows the trade plays |
| Each piece of the morning takes one thing off Stowe | Pieces shape only the ending (draft-3) | A thin kit becomes a harder fight to the same ending (drafts 1, 2, 4; the bold judge) | T3 drops the fight jobs; the lines with `when` in `a3.boss` go |
| Marl stays below | Everyone comes home (draft-3) | The bold judge: every loss was taken back. His want is met, and the morning costs Wren someone | Cut panel 7 and "Marl does not come up"; drop `gone` on `surveyor` |
| The first unexplained thing at Act 1's close | Only at Act 3's midpoint (draft-3) | The rows judge: the turn carried little of Acts 1 and 2; draft-2's shape | Move `spine.turn.scene` back to `a3.mid` and cut panel 3 of *Stone Again* |
| Nothing carried is lost but health | Losing the pack on a fall, or part of it | L62, findings 8 and 10 | Fork K19 at T3 |
| The ending gives the deep its old terms; Stowe sleeps | The deep cleared; Stowe dead | Fork K40, finding 14; the theme is that a night can be survived | Rewrite *The Morning*'s panels 4 to 6 |
| No flame anywhere in the world's light | Torches and lamp flames | Finding 7 and the owner's "primarily orange/black" | T6's hue check decides |
| An in-world count of years, spans only in lines | Calendar years | Rule 12 checks spans; the player never needs a year | — |
| Pip comes home on every run: up the chain in Act 2, or out of the Salt in the ending | Pip lost for good on runs that miss him (round 1) | LN14 (1): his thread closes on every run, so Marl is the one loss | Drop the ending's Pip panel; then "the one loss" in section 4 and "What it costs" on the first page must go too |
| Four things can be raised on the house, one an act, chosen by the player | A fixed thing an act; more choices | LN14 (3): the base that grew, chosen and seen; four for three acts makes one never raised | T3 or A4 changes the list in 6.2; the three house lines read the same for any list |
| Keld makes edges, lights and props as new cards | Upgrades only (round 1) | LN14 (4); the referee's reading 2 | T3 sets the rule; the story names only what is made from what |
| Light is spent in every act, and the dark does one thing an act | Night in Act 1 only (round 1) | LN14 (5); the referee's reading 3 | T3 drops light as a spend; the three house lines stay true as world lines |
| The new Act 3 hints on the Household and two rooms | Three hints in Act 3's cold opens | The Household is on the spine; the cold opens would count three hints where a run sees one | Move them in the bible; `threads.test.ts` holds the rise |

## 12. The story as data, checked

`yard/games/delve/bible/story.ts` is the story above in the shape of `yard/packages/lint/src/story/types.ts`: 64
scenes, 10 people, 24 facts, 2 seams, 2 named objects and the collectible. Its keys name roles (section 2).

- **The stage's gate**, `pnpm yard check --stage T2 --game delve`, run with its verdicts written outside the run
  folder: all 13 checks pass, the three gates among them.
  - `pieces-read-as-intended` (gate): 51 cases with ways in and out; 64 scenes over 1,000 sampled runs.
  - `spine-must` (gate): 18 facts every run must see, and 3 bosses.
  - `dates-agree` (gate): 4 dated mentions against one chronology.
  - `turn-teased`: hints by act 3, 4, 8 (3, 4, 5 before the statement). `collectible`: 3 pieces in 272 routes, 4 in
    728, 10 finales.
  - `seams`: both seams play closing, heal, act card, opening, then the house, and every panel and cutscene is inside
    12 and 48 words. `optional-step-pays`: 20 optional steps. `refrains`: no speaker repeats a sentence.
- **All fifteen story rules** of `packages/lint/src/story`, the two the harness does not register at T2 included: 0
  findings. `one-face-one-person` reads no pictures yet: it runs again at G1.
- **The names test**, `yard/games/delve/test/story.test.ts`: passes on this bible, and fails on draft-3's first
  encoding, whose fact keys carried the hook's words. Its second part reads the hook from the manifest, beside the
  title, through the one manifest reader.
- **The threads test**, `yard/games/delve/test/threads.test.ts`: the ending accounts for everyone a boss harmed, and
  the hints rise act by act before the statement. Both fail on round 1's bible (Pip unaccounted; hints 3, 4, 2).

## 13. Left for later stages

- **T3.** The fight's turn. The story offers: arrivals from the dark at the light's edge, heavier with the act's noise
  (6.1); daylight that turns what the dark woke back to stone (*The Dropped Pail*, the Great Tor); light as a thing
  spent in every act, against what that act's dark does (5.3); the forge as the material ladder; the morning's pieces
  each taking one thing off Stowe's side (7.4). It forces none of them. T3 also derives what makes rests scarce (6.2),
  what a making costs (6.2), and what each thing raised on the house does.
- **T3: the things built in a fight, by this world's names.** LN10's bench names a wall, a torch and a furnace. They
  are renamed into this world, not dropped, and none burns:

  | The bench's thing | This world's | What it is | Made from |
  |---|---|---|---|
  | a wall with health | **a drystone wall** | slate laid without mortar, as the Fell's fold walls are; it stands in its place and takes what is aimed past it | slate, salt-block |
  | a torch that lights hidden intents at night | **lampstone** | set down, it lights what the act's dark hides (5.3) | lampstone |
  | — (a stronger light) | **a pail of daylight** | uncovered, it turns what the dark woke back to stone, and is spent | taken from Stowe's people, never made |
  | a furnace that improves the card beside it | **a hone** | it sets an edge on the tool beside it | slate or quartz |

  The story asks only that a built thing reads as made from what was dug. How long it stands, and what it does in
  numbers, are T3's. A prop (6.2) is offered beside them.
- **T5.** Whether the dug layer changes routes (L23), whether lingering pays (fork K18), and whether the noise count
  reads as a clock (fork K14).
- **T6.** Ground colours by act: blue, cyan, violet. The lights of 5.3, lampstone's pale green-white among them. The
  sun and the splinter stay small and white. The house drawn in code with what was raised on it (6.2).
- **A3.** The material ladder (5.3) and what Keld makes from each material (6.2).
- **A4.** Enemy kinds by act (5.2), each with its own picture (rule 9); the layer's size; the pool's depths; what each
  thing raised on the house does.
- **The harness.** The theme stop's page shows the title, the hook and the villain first (LN12). The hook is the
  manifest's `hook`; ask `T2-stop-page`.
- **G1.** The cast's and kinds' paintings, and rule 9 on them.
