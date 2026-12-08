# Dig Quietly: story draft 4

Stage T2 (story, cast and world) of `delve`, round 1, draft 4, written blind on 2026-12-07. It follows LN13's ten
items in order, with the hook, the title and the villain first (LN12). Frame: the comic one from research §4.1,
kept because it can carry a last boss when it is played straight (section 1.4 says how). Sources:
`docs/yard/delve/research/` (research.md, story-sources.md, parity.md), Spire's fifteen screens in
`yard/harness/reference/parity.json`, DESIGN 6.2 to 6.6, BRIEF 5.14, 5.16 and 5.17, and the story checks in
`yard/packages/lint/src/story/`. Player-facing lines keep the first game's limits: a case opening 30 words, a
closing 45, a cutscene panel 12, a cutscene 48 with its act card.

## 1. The hook

### 1.1 In one sentence

Himself had the made pressed out of clay to do his work so he would never have to; their work keeps him awake; and
his cure is to press them all flat and start again.

### 1.2 In the ten words a player would say to a friend

"You're clay, and your lazy maker wants you quiet. Permanently."

### 1.3 The story on one page

**Before the game.** Himself made a world and lay down under it. He does not like work. He made Wenna first, so he
would never have to make anything else, and Wenna made the rest. The first world was mud, and it crumbled. The
second was fired and glazed green. Its folk worked day and night, and the noise reached him, so forty years ago he
pressed it flat, folk and all, and had Wenna lay a third world on top: the Top. The Top's folk are greenware,
unfired and soft. They do not sleep, so the work goes on all night. Himself sleeps under all three worlds, at the
Bottom, with the light on.

**Act 1, Quieter.** Wenna presses Cob from the last lump of clay. Himself says, up through the floor, "Made you so I
don't have to." The Usher brings his first notice: he has sent up the Noble Rot, for the noise. The Rot comes up at
night, when the snore stops, and gets into anything wet. Cob and Hob dig down after it. It gets into Hob's feet.
Cob finds the Rot at the bottom of the Top and scrapes it off the world.

**Act 2, The Dry.** Himself turns the water off. The springs sink, and the made follow them through the bottom of
the Top onto a flat green floor. Crock says it is an old quarry. Himself sends the Salt Cellar down to salt the
springs. Fife hears humming under a kiln: Tessa, the last of the Old Floor's folk, alive because she was in the kiln
when her world was pressed. The floor was a world. Wenna, through a wall below, tells the wall he will do it again.
The salt cracks Fife silent. Cob breaks the Cellar, and the springs run.

**Act 3, Starting Over.** The snore stops and does not start again. Hob goes down to ask Himself nicely, and the
Usher brings back his pick. The Damp's ceiling comes down: Himself is pressing the Top flat to start over. Cob goes
down through the first world's mud, gathering what the made things of three worlds have against him. The Usher
takes the made's complaint in. Himself gets out of bed for the first time in forty years and has to do it himself.

**The end.** One fight wears him out. New terms: days are the made's, nights are his, and no more starting over.
Two thumbs go on the back of his tablet, and Wenna fires it. That night Fife sings, and Himself sleeps through it.

### 1.4 Why the stakes fit the tone and carry the run

- **Comic cause, lethal effect.** A maker loses sleep, and his answer is to end a people. The joke is the cause.
  The stakes are extinction, and nothing in the story undercuts them. This is Atrahasis' own shape: gods make
  workers of clay so they need not dig, the workers' noise keeps the gods awake, and the gods send plague, then
  drought, then the end [read: story-sources F27]. Chicken Run and Portal show a comic villain carrying a final
  confrontation when the threat is real [judged].
- **It carries the whole run.** Each act is one of his remedies, each worse than the last: a rot, a drought, then
  the press. The run goes down toward him, so every act is nearer the danger. The last boss is the one person the
  hook names, and the fight pays the hook off: he made the made so he would not have to, and now he has to.
- **The test for "straight enough to carry a last boss".** Four rules, held in every line of this draft.
  1. The stakes are lethal and never undercut. Every remedy kills made folk. Hob dies on the spine.
  2. The comedy lives only in voices: Himself's idleness, the Usher's notices, made things' complaints. It is never
     in a fight's outcome, a death or a loss.
  3. Nobody in the story knows it is funny. Cob narrates in earnest. Lines are said straight.
  4. The last fight is fought in earnest. Himself can unmake. He loses because he has never worked, which is the
     hook, not a gag.
- **Why the owner's rule on hooks is met.** The owner said of the first game's four dollars: "It would make sense if
  it were a little bit of a parody but this seems to be played completely straight otherwise" [read: BRIEF 5.14].
  Here the wry note is the story's voice from the first panel to the last, so the hook and the telling agree.

## 2. Titles

Each title was searched on 2026-12-07: a general web search, then one limited to Goodreads, Amazon, IMDb, Steam,
itch.io and MobyGames. A search is not a trademark check.

| Title | What it says | Found | Verdict |
|---|---|---|---|
| **Dig Quietly** | The two words on Himself's tablet: the impossible order the whole story turns on. A digging game where noise matters, said in two words. | No game, film or book by that title. The phrase appears as a tip in a prison-escape app's store listing and as the tagline of an itch.io tunnel game. | **The pick.** |
| Keep It Down | The demand, and the direction. | Two itch.io jam games. One is about doing chores without waking a sleeping baby: the same premise. | Rejected: taken on the same premise. |
| Greenware | The potter's word for unfired clay, which is what the made are. | No work found. | Rejected as the title: most players do not know the word, so it does not carry the hook. Kept as the made's word for themselves. |
| Deadwork (research's working name) | A mine's word for work that pays nothing. | No work found. | Rejected: it reads grim and the word is opaque. |

**The pick: Dig Quietly.** No identifier in code or content carries it or the hook (LN12): section 11 gives role ids.

## 3. The villain, and why each boss must fall

### 3.1 Himself

- **Who.** The maker of three worlds. The made never say his name. They call him Himself, as a house calls its
  master. He signs his notices with a thumbprint.
- **What he wants.** To sleep, and never to have to do anything himself again.
- **What he fears.** Having to do it himself.
- **His line.** "Made you so I don't have to." He says it once, in the first scene. He did not make Cob: Wenna did.
- **Met in Act 1.** In the intro, as a voice up through the floor, before the player does anything.
- **How he runs every act.** He never comes up. He sends remedies, and the Usher carries his notices. Each boss is a
  remedy he sent, and every run hears him send it (the ties in section 11).
- **Silhouette.** A vast soft sleeper in a nightshirt, sitting up. A quilt of pressed worlds over his knees. Hands
  like spades he has never used, thumbs the size of doorsteps. Grey-violet. No box in him anywhere.

### 3.2 Each boss, and the words the player reads before the fight

Every line below is on the spine, so every run sees it before the boss.

| Act | Boss | Its tie to Himself (read early) | What it did to someone the player cares about (read before the fight) |
|---|---|---|---|
| 1 | **The Noble Rot.** A grey bloom sitting in state at the bottom of the Top, furred like a dowager's stole, puffballs round her like a court. | The Usher, at the call: "Himself requests quiet. He has sent up the Noble Rot, for the noise." | Act 1's late scene: "The Rot got into Hob's feet on the way down. He sat down in the tunnel and couldn't get up." Hob: "Go on. She's at the bottom. I'll keep the tunnel wet." |
| 2 | **The Salt Cellar.** A salt cellar the size of a house, celadon glaze, on three bowed legs, shaking salt from a pierced crown. It rattles when it walks. | The Usher, in Act 2's opening cutscene: "Himself has sent the Salt Cellar down. Patience, please." | Act 2's late scene: "The salt got into Fife on the way down. He cracked along the back, and nothing came out when he breathed." |
| 3 | **Himself.** | He is the villain. | Act 3's opening cutscene: the Usher comes up at dawn with Hob's pick: "Returned. Himself says the Top is going flat." Act 3's call, Tessa: "He's put Hob back in the heap. He'll do the Top next." |

At each boss's door, Cob says the reason once more: "Himself sent you up for the noise. You've had Hob's feet."
"Himself sent you down to dry us. You cracked Fife." And to Himself: "You made us so you wouldn't have to. Tonight
you have to."

## 4. The cast

Eight recurring people, one villain among them. Each has a want, a fear and a line that plays on the spine. Each is
drawn once, in one look (rule 9).

| Person | Role | Want | Fear | Line | Introduced by, where | Silhouette |
|---|---|---|---|---|---|---|
| **Cob** | the player; the narrator | To do the job well, then to keep their shape. | Being put back in the heap. | "Wenna pressed me last night, from the last lump of clay." | the intro, by their own narration | Small and round-shouldered, pale blue-grey clay, a thumbprint where a heart would be, a pick over one shoulder. |
| **Himself** | villain; Act 3's boss | To sleep, and never do anything himself. | Having to do it himself. | "Made you so I don't have to." | the intro, by his own voice | Section 3.1. |
| **Wenna** | ally; the potter | For one thing she made to last. | Being made to press her own work flat again. | "I don't tell you things. I tell the wall." | the intro, by Cob | Tall and thin, wet to the elbows, a slip-grey apron; always looking down at her hands. |
| **Hob** | ally; the first of the Top's made | To dig one hole all the way to the bottom. | Drying out before he does. | "Wet your hands. Then dig." | Act 1's call, by Wenna | Twice Cob's size, lumpy with forty years of patches in different clays, slow. |
| **Fife** | recurring; a whistle-bird | To sing out loud, once, at night. | The stopper. | "I can't help it. I'm hollow." | the Damp, Act 1, by Hob, who made him from a scrap: the first thing a made thing ever made | A small round clay bird with finger-holes along its back and a beak like a mouthpiece. |
| **Crock** | recurring; the trader | To be emptied and set down. | A crack. | "Everything in me's for sale. Mind the lip." | the Damp, Act 1, by Hob | A big round-bellied jar on short legs, a lid for a hat, a narrow neck. Fired; he came up from the Old Floor forty years ago. |
| **The Usher** | recurring; Himself's servant | One afternoon off. | Himself's temper. | "Himself requests quiet." | Act 1's call, by the narration | Tall, thin and bottle-necked, a stopper for a head, long arms, a tray for notices. Pale glaze. |
| **Tessa** | recurring; the last of the Old Floor's folk | For someone to say her people's names. | That it happens to yours. | "He said ours were too loud as well." | Act 2's midpoint, by Fife, who hears her humming | An old woman glazed celadon green, crazed all over with fine cracks, hard and shiny. |

**Who introduces whom.** Cob introduces Wenna and Himself in the intro. Wenna introduces Hob. Hob introduces Fife and
Crock. The Usher comes with his first notice. Fife introduces Tessa. The two bosses are named by the Usher's notices.

**Who leaves.** Hob goes down at the close of Act 2 and does not come back. He speaks in no scene after it.

**Voice.** Cob speaks short and literal. Himself speaks like a lord in bed. Wenna speaks to walls. Hob speaks in
orders of three or four words. Fife speaks loud and sorry. Crock speaks like a shop. The Usher speaks in notices.
Tessa speaks plainly about the worst thing.

## 5. The world

### 5.1 Why the world is made of blocks

Wenna pressed it from moulds, a block at a time, as she pressed the made. The world's blocks and the made come out
of the same moulds. That is why anything can be dug out and anything can be built back. Each layer of the world is
an older world, pressed flat. Digging down is reading back through Himself's attempts.

### 5.2 Three places

No place takes its colour from wood, earth or flame. Colour comes from glaze, sky, water and glow. No place is led
by red, orange or near-black (finding 7; LN9 is T6's to measure).

| Act | Place | Ground | Light | Night | Lead hue | What lives there | Why it fights |
|---|---|---|---|---|---|---|---|
| 1 | **The Top**, the newest world | Pale kaolin white and blue-grey clay, with marks painted on in cobalt, like blue-and-white ware. | Open daylight under a pale painted sky. | The sky goes deep cobalt. The made carry glow-sherds: shards of an old glaze that drink the day and give back a pale cyan. | Cobalt blue on white | The made; Wenna's made beasts (an ox, sheep, a dog, a mule); and the Rot's things: puffballs, spore-kites, grey fuzz, beasts gone grey. | Himself sent the Rot up for the noise. It rides anything wet and goes where the noise is. |
| 2 | **The Old Floor**, the second world, pressed flat | Celadon green glaze, flat for miles, crazed with fine cracks. Doors an inch thick lie in it. | Pale aqua light off the springs, then salt-white glitter when the springs go dry. | The glaze holds a dim green. | Celadon and teal, with salt white | Tessa; the brittle (crazed glazed made things); a heron, a tortoise and a watchman of the old world; and salters, crab-like crystals of salt. | The salters were sent to dry every wet thing. The Old Floor's fired things guard their flattened homes from noise: they were pressed for it once. |
| 3 | **The Bottom**, the first world and his room under it | Grey slip underfoot; walls glazed aubergine violet and turquoise, the colours of Himself's own first pots. | Himself's night-lights, pale violet; turquoise glaze-glow. | No night: he is up. His lamps turn toward a noise before anything comes for it. Darks are plum and indigo, never black. | Violet and turquoise | The first made, of mud, half shaped; reclaimers, made to grind things back to clay; Himself's household (his lamps, his jug, his pillow, his press); the Usher. | The press has started. Reclaimers take made things back to the heap. The household keeps his sleep. The first made want a shape and reach for yours. |

**Materials, a ladder with no metal in it** (A3 orders and prices it): blue clay and cobalt from the Top's seams;
sherd and celadon glaze-stone from the Old Floor; first clay, the stuff Wenna was made from, from the Bottom's seams.
First clay is the last step and the spike's material. The gem tier is not cyan (it is not a gem at all).

**Night.** Night falls when Himself lies down. Over the Top the light goes down first. Underground the made know
night by the snore that comes through the stone: a slow, steady rumble, dust shivering off the walls in time. When
the noise is too much, the snore stops. That silence is the tell: what he sent is coming up. Morning is when he
turns over and the snore fades. By day he lies awake and minds nothing: he wants the work done. In Act 3 the snore
stops for good. He is up, and he minds every sound; there the tell is his lamps turning toward the noise.

**Words for the chassis's things** (X3's table decides; these are this world's):

| Generic | In this world |
|---|---|
| health | wet (a made thing cracks when hit and is mended by wetting) |
| the engine's `block` (shield) | shore, as in shoring up a face; "block" names the wrong thing in a block world |
| gold, coin | sherds |
| torch | a glow-sherd lamp |
| furnace | a kiln (a fitting; never a light source) |
| crafting table | the bench |
| upgrade | the wheel |
| a store at home, the shop | Crock |
| bed, a safe night | the Damp |
| ore | a seam |

## 6. The run between fights

### 6.1 What moving through this world is

One descent through three layers, each an older world than the one above. An act is one layer.

- **The face.** The screen between fights is the layer cut through like a slice of cake. The Damp is at the top,
  and the boss's hollow is at the bottom; both are always shown. Between them is solid and dark.
- **You move by digging.** You pick any block that touches an opening you have made. Your lamp lights the blocks
  touching your openings, so you see one block ahead: a glint (a seam), scratching (a nest), an echo (a hollow), a
  sealed edge (a sealed room), damp (a spring). Further in you see nothing.
- **Each dug block is a step.** Plain: a little material. A seam: a loud dig that always pays. A nest: a fight. A
  hollow: a scene with choices. A sealed room: an elite. A spring: water. A sealed pot: a cache.
- **Din.** Every dig and every fight makes din. By day din does no harm: Himself lies awake and wants the work done. At night it can
  wake him. Then the snore stops, and what he sent comes up through your openings, at the opening nearest your
  noise, around the next step. Nothing is counted down: the tell is the silence (L75; finding 6's hound form).
- **Night comes after some digs.** The light goes down first. How many digs, and how much din wakes him, are T3's.
- **Home is the Damp,** a low room at the top of the layer, hung with wet cloths. Sound dies in it, so a night there
  is safe. Rest, the wheel, the bench and Crock are there, in every act (B 5.14). You can walk back up your own
  tunnel at any time; the deeper you are, the longer the walk. What a return costs is T3's, and whether it stays
  scarce (L24) is T5's to measure.
- **At each seam** the made pack the Damp's cloths into Crock and dig it again at the top of the next layer down.
  The din starts again at nothing.

### 6.2 What the player carries, and what can be lost

- **Carried between fights:** wet (health; cracks stay until the Damp mends them), the kit, sherds, materials,
  Himself's tablet, the din of this act, the tunnel back up, and the fittings built at the Damp for this act. In
  Act 3 also Hob's pick and the grievances (section 7.4).
- **Lost:** wet, to cracks. The run, to a lost fight: "Back to the clay." A new run starts at the pressing (L42).
- **Never taken:** nothing in the pack is taken from the player. Din bills later, as what comes up at night, and
  never takes a haul (L62; finding 10's partial bill).

### 6.3 How it differs from the first game's lead board and from Spire's map

| | Four Dollars' lead board | Spire's map | Dig Quietly's face |
|---|---|---|---|
| What is offered | A board of leads, a few at a time, that go cold | The whole act's branching rooms, typed with icons, at once | A solid layer you open yourself, seen one block ahead of each opening |
| What a choice is | Which lead today | Which branch next | Which block next, and whether to dig the loud seam beside it |
| What pushes | Days pass and leads go cold | Nothing; floors climb | The din you choose to make, and what it brings up at night |
| The goal | The act's last day | The boss at the top | The boss at the bottom, always shown; how directly you dig is yours |
| Home | The office, between cases | None; a rest room on a path | The Damp, at the top, reached back up your own tunnel |

It is not Dome Keeper's loop either: there the home is defended between digs. Here the home is safe because it is
quiet, and a night is held wherever the player is caught out.

**What it costs.** A run layer behind an interface is L (research finding 4): about 1,600 lines of run code, board
features and client screens. The cheap option, the lead board under new words, is the one LN8 refuses.

### 6.4 The genre's named moments, staged

| Moment (finding 15) | Where |
|---|---|
| The first night | Act 1's cold open: the snore stops for the first time. |
| The first rare find | A blue seam in the Top. |
| The cave that opens into a vast room | Act 2's opening: digging through the bottom of the Top onto the Old Floor. |
| Greed at depth | Digging on into the night instead of walking home. |
| The full pack carried home | Walking a heavy pack back up the tunnel to the bench. |
| The base that grew | The Damp's fittings, built and kept for the act. |
| Losing everything to lava | Absent: nothing in the pack is ever taken. |

## 7. The spine and the pool

Depth is the story's day: 0 is the act's opening cutscene, 0.5 its call, 12 the boss and 13 the closing. A spine
scene sits in a band that spans the layer's whole width, so every route breaks through it. Pool pieces sit off the
straight line; a run sees the ones it digs into. Every pool piece names only people and things the spine has
introduced by then, or introduces them itself. Each gives its own reason for the fight. Each optional step pays.

### 7.1 Act 1, Quieter (the Top)

**The spine.**

| Depth | Scene | Lines (speaker: words) | Introduces | States |
|---|---|---|---|---|
| 0 | The Pressing (the intro; section 8) | | Cob, Wenna, Himself, his tablet | Himself had the made made so he would never work. |
| 0.5 | The First Notice (call) | Narration: "The Usher came up the stair at noon with a notice on a tray." Usher: "Himself requests quiet. He has sent up the Noble Rot, for the noise." Wenna: "Go down with Hob. He knows the face." Hob: "Wet your hands. Then dig." | the Usher (narration), Hob (Wenna) | The made's work keeps Himself awake. The Rot serves Himself. |
| 1 | The First Night (cold open; one of three) | See below. | | At night Himself sleeps; when noise wakes him, what he sent comes up. |
| 1.5 | The Damp (home) | Narration: "The Damp: a low room under the Top, hung with wet cloths. Sound dies in it." Hob: "That's Fife. I made him from a scrap. Don't tell Himself." Fife: "I can't help it. I'm hollow." Hob: "And that's Crock. He swaps." Crock: "Everything in me's for sale. Mind the lip." | Fife (Hob), Crock (Hob) | Sound dies in the Damp. |
| 6 | The Hard Band (midpoint) | Opening: "Halfway down, the clay turned to glaze: a hard green band right across the Top. It rang hollow when I hit it." *(hint)* Hob: "Old kiln floor. Wenna fired here once." *(its cover)* Close: "We broke through. Below it the Rot was thick as felt. I could hear him snoring better from here." | | |
| 10 | Hob's Feet (late) | Opening: "The Rot got into Hob's feet on the way down. He sat down in the tunnel and couldn't get up." Hob: "Go on. She's at the bottom. I'll keep the tunnel wet." Close: "I left him the last wet cloth and went down." | | The Rot got into Hob's feet. |
| 12 | The Noble Rot (boss) | Opening: "At the bottom of the Top she sat in state, furred grey, puffballs round her like a court. Everything wet went to her." Cob: "Himself sent you up for the noise. You've had Hob's feet." Close: "She came apart like old bread. I carried Hob up on my back. He was heavier than he looked, and he looked heavy." | | |
| 13 | Stiff as Boards (closing; section 8) | | | Himself turned the water off. |

Optional steps on the spine: the Hard Band, *dig the blue seam in the band* (sherds); Hob's Feet, *scrape Hob's
feet* (a heal: he gives you his water skin).

**The three cold opens** (a run sees one). Each states the night rule and carries one hint with its cover.

| Cold open | Opening | Close |
|---|---|---|
| The Ox at the Edge | First night. The snore came up through the floor, steady. Then it stopped, and Wenna's hauling ox came out of the dark, grey to the horns. | Hob scraped the grey off his hands. "Rot. It comes up when he wakes." Under the ox lay a flat sherd with a face pressed in it. *(hint)* "Wenna's seconds," he said. *(cover)* |
| Puffballs in the Well | First night. The snore stopped mid-breath. Grey balls swelled up out of the Damp's well, fat and quiet, every one of them swelling. | They burst, but we'd seen them swell. Hob: "That's the Rot. He sent it." In the well's mud, a flat sherd with a face. *(hint)* "Wenna's seconds." *(cover)* |
| Fuzz on the Face | First night. When the snore stopped, a grey fuzz came over the face we'd dug, eating the picks we'd left in it. | We scraped the face clean. Hob: "Rot. Up from under, when he stirs." Behind the fuzz, a flat sherd with a face. *(hint)* "Wenna's seconds. She dumps them under the Top." *(cover)* |

**The pool** (12 pieces and 2 elites; the largest, L15).

| Piece | From | Opening | Close | Optional step (pays) |
|---|---|---|---|---|
| The Loud Ones | 2 | Six of the made were singing at the face. Nobody had told them. The snore stopped before I got there. | We got the grey off them. They went home quiet. One asked me what the tablet said, and I showed him. | Hush them before the snore stops (a tip: a sealed room lit on the face) |
| A Blue Seam | 2 | A seam of blue ran through the wall, the good blue Wenna paints with. Digging it rang like a bell. | I got most of it. The rest I left in the wall. It was waking him. | Dig the seam out (sherds) |
| Spore-Kites | 3 | Flat grey things drifted up the tunnel on the night air and settled on anything wet. | We netted the last of them in a cloth and wrung it out over the edge. | Net one whole (a card) |
| A Door in the Clay | 3 | There was a door in the clay, hinges and all, two lengths down. *(hint)* Hob: "Somebody's cellar. Wenna built a lot." *(cover)* | Behind it was a room as flat as a page, and the Rot all over it. | Read the lintel (a tip) |
| Behind the Door (follows A Door in the Clay) | 4 | Back through the door. On the wall of the flat room, a map scratched in the glaze. | It showed the bottom of the Top, and a hollow where something sat. Hob said the map was old. It was right. | Copy the map (a tip: the boss's hollow and one sealed room lit) |
| Rot in the Rack | 4 | The Rot got into the tool rack at the Damp's door. The picks were furred to the handle and swinging. | We scraped them. Two were too far gone. Crock took them for scrap. | Save the good picks (a card) |
| Hob's Old Pick | 5 | In a rotten pocket I found a pick worn to a nub, HOB scratched in the handle. Grubs had nested in it. | Hob turned it over a long time. "Forty years I swung that," he said. "Never once put it down." He lost it in a fall last spring. | Hear the pick out (a piece: the tools' grievance, carried into Act 3; and sherds) |
| Fife Sings | 3 | Fife got out at night and sang on the roof of the Damp. The snore stopped in the middle of a breath. | We got him in. He said sorry. It came out as a whistle. | Wrap Fife in a wet cloth (a heal) |
| The Grey Flock | 5 | Wenna's clay sheep had gone grey and loud, bleating up and down the Top at midnight. He'd hear that. | We walked the quiet ones home. Wenna counted them twice. | Bring the flock home (sherds) |
| The Warm Spring | 6 | A warm spring came up through the floor, and the Rot loved it. | We scraped the spring clean, and I sat in it until I was soft again. | Clear the spring (a heal) |
| The Second Notice | 7 | The Usher came up the stair with another notice. The snore had stopped behind him, and things came up after him. The notice said: "Keep it up. Keep it down." | He thanked me for walking him back to the stair. He said nobody had ever walked him anywhere. | Walk the Usher to the stair (a tip) |
| The Top Sinks | 8 | A stretch of the Top sank in the night with three of the made under it. The noise of it stopped the snore. | They came out grey with dust. "It's always sinking," one said. "That's the job." | Dig them out (a card) |
| The Grey Dog (elite) | 4 | Wenna's dog had gone grey and huge in a sealed room, and it howled. Every howl, the snore caught. | It lay down at the end the way a dog does. Wenna came and sat with it. | Keep the howl down (a rare card; the elite's own reward is separate) |
| The Mule with Baskets (elite) | 7 | A made mule, grey to the hooves, was carrying two baskets of puffballs toward the Damp. | We took the baskets off it first. Then it was just a mule. | Take the baskets whole (sherds) |

### 7.2 Act 2, The Dry (the Old Floor)

**The spine.**

| Depth | Scene | Lines | Introduces | States |
|---|---|---|---|---|
| 0 | A Floor Under the Floor (opening; section 8) | | | The Salt Cellar serves Himself. |
| 0.5 | Follow the Dry (call) | Narration: "We dug the Damp into a flat house on the Old Floor. Its door was an inch thick and wide as a field." *(hint)* Crock: "Big tiles, these." *(cover)* Hob: "Wenna's been called down. I'll keep the Damp." Hob: "The springs sink toward the salt. Follow the dry." | | Himself called Wenna down. |
| 1 | The First Dry Night (cold open; one of two) | See below. | | |
| 1.5 | The Damp, Dry (home) | Narration: "The cloths were dry. Hob wet them from his skin, a little each." Crock: "I've a barrel in me. It's not for sale." Fife: "It's too quiet down here. I don't like it." | | |
| 6 | Through the Wall (midpoint; the turn) | Opening: "Fife heard humming under an old kiln. Inside sat an old woman glazed green, crazed all over with fine cracks." Tessa: "I was in the kiln when he pressed us. Every one but me." *(the turn: nothing explains it)* Tessa: "He said ours were too loud as well." Wenna, up through the wall: "Wall, I'm only telling you. He'll do it again." Close: "So the floor we'd been walking on was people. I didn't say anything for a while. Then I dug." | Tessa (Fife) | The Old Floor was a world, and Himself pressed it flat with its folk and had the Top made on it. He will do it again. |
| 10 | Fife's Crack (late) | Opening: "The salt got into Fife on the way down. He cracked along the back, and nothing came out when he breathed." Hob: "Bring him back wet." Close: "I put him in my pocket, where it was damp, and went down." | | The salt cracked Fife silent. |
| 12 | The Salt Cellar (boss) | Opening: "It stood in the last spring on three bowed legs, shaking salt from its crown. It rattled when it walked." Cob: "Himself sent you down to dry us. You cracked Fife." Close: "It went over and broke. Salt everywhere. Under it the spring ran clear, and I put Fife in it." | | |
| 13 | Starting Over (closing; section 8) | | | Hob is gone from here on. |

Optional step on the spine: Through the Wall, *help Tessa out of the kiln* (a card: she gives Cob a fired cup).

**The two cold opens.**

| Cold open | Opening | Close |
|---|---|---|
| Salt in the Springs | First night on the Old Floor. The snore stopped, and salters came up the springs, white and clicking, crusting every wet thing. | We scraped the crust off the spring. In the glaze under it were thumbprints the size of doors. *(hint)* Crock: "Wenna's. She pressed the tiles by hand." *(cover)* |
| The Brittle | Our first night down there. When the snore stopped, glazed things came out of the flat houses, crazed all over, all edges. | They broke into green edges, and Crock kept the best. Under them, thumbprints the size of doors. *(hint)* Crock: "Wenna's. She did the tiles by hand, that lot." *(cover)* |

**The pool** (9 pieces and 2 elites).

| Piece | From | Opening | Close | Optional step (pays) |
|---|---|---|---|---|
| The Flat Houses | 2 | Glazed things came out of the flat houses at the sound of my pick, crazed all over, guarding doors that opened on nothing. | They broke into edges. I shut the doors behind them. | Put one back together (a card) |
| A Crusted Spring | 2 | Salters were crusting over a spring, white and clicking, drinking it as they went. | We knocked the crust off. Under it the water was still there. Just. | Save the spring (a heal) |
| The Heron | 3 | In a dry pool stood a heron of green glaze, spearing anything wet. It looked at my hands. | When it was down it talked. "Forty years in a dry pool," it said. "Made to stand and be looked at. Never once fed." | Let it talk (a piece: the beasts' grievance, carried into Act 3) |
| A Green Seam | 3 | A seam of green glaze-stone, hard and loud. Every stroke went down the stone like a dropped plate. | I took what I could carry. The rest is still there, ringing. | Dig the seam out (sherds) |
| A Flat Street | 4 | A street pressed an inch thick, its doors still on, and a hum under it. *(hint)* Crock: "Wind in the cracks." *(cover)* | I lifted a door. Under it was more flat. | Lift a door (a tip) |
| Under the Street (follows A Flat Street) | 7 | Back to the flat street. Now I knew what the hum was. Salters had found it first. | Tessa came and stood on the street a while and said names. | Write the names down (a card) |
| The Cold Kiln | 5 | An old kiln, cold for forty years, with salters nesting in its mouth and something still inside. | Inside, a row of cups, fired and whole. Crock said they were worth a lot. | Take the cups (sherds) |
| The Salt Sled | 8 | The Usher was walking a sled of salt toward the last spring, with salters for an escort. He looked tired. | He left the sled where it stood. "I'm only carrying it," he said. "Nobody saw me." | Tip the sled into the dry (a heal) |
| Dry Hands | 9 | My hands had started to crack. There was a puddle in a pressed house, and things guarding it. | I put both hands in it and stayed until they were soft. | Fill the skin (a heal) |
| The Watchman (elite) | 4 | A glazed watchman was still walking his round, forty years after it was pressed flat. He took me for a thief. | He fell in pieces and kept calling the hour. There is no hour down here. | Hear his round out (a tip) |
| The Salt Tortoise (elite) | 8 | A glazed tortoise the size of a house was hauling salt to the springs, and it did not stop for anything. | When it stopped, it slept. It hadn't, it said, in forty years. | Unhitch it whole (sherds) |

### 7.3 Act 3, Starting Over (the Bottom)

**The spine.**

| Depth | Scene | Lines | Introduces | States |
|---|---|---|---|---|
| 0 | Returned (opening; section 8) | | the cloth, Hob's pick | Himself is pressing the Top flat to start over. |
| 0.5 | The Heap (call) | Tessa: "He's put Hob back in the heap. He'll do the Top next." Tessa: "His room's under the first world. Mind the mud." Fife: "I'll be quiet. For Hob." | | Himself put Hob back in the heap. |
| 1 | No Snore (cold open; one of two) | See below. | | |
| 1.5 | The Damp at the Bottom (home) | Narration: "We dug the Damp into a pocket of slip. It was the first room wet enough." Crock: "Last of the water's in me. Take it. I've been full long enough." | | |
| 6 | Wenna at the Press (midpoint) | Opening: "Wenna stood at his press with slip to her elbows, turning it because she was made to." Wenna: "I don't tell you things. I tell the wall." Wenna: "Wall, his door's behind the press. He sleeps with the light on." Close: "She didn't look at me. She turned the press a little slower." | | |
| 10 | Everybody Down (late) | Opening: "The Top's made came down our tunnel ahead of the press, all of them, as quiet as they could be." Tessa: "Say their names to him. Ours as well." Close: "Behind the press was a door, and the Usher in front of it, holding his tray." | | |
| 12 | Himself (boss) | Opening: "The Usher took our cloth in on his tray. Himself sat up in bed for the first time in forty years." Cob: "You made us so you wouldn't have to. Tonight you have to." Himself: "I'm not getting up for this." Close: "He got up. He fought like somebody who had never done it. Then he sat on the bed. 'Usher,' he said, 'take the afternoon off.'" | | |
| 13 | Terms (the ending; section 8) | | | New terms: days are the made's, nights are his, no more starting over. |

Optional step on the spine: Wenna at the Press, *hold the press while she rests* (a heal).

**The two cold opens.**

| Cold open | Opening | Close |
|---|---|---|
| Reclaimers at a House | No snore at all now. Reclaimers were taking a pressed house back to clay, a mouthful at a time. They heard my pick. | They went down grumbling. The heap they had been feeding was as tall as the Top. |
| The First Made | Still no snore. The first world's made came up out of the slip, half shaped, reaching for mine. | They slid back into the slip. One left a thumbprint on my arm, like a question. |

**The pool** (7 pieces and 2 elites). A find goes into the kit as section 7.4 says; it is not an optional step.

| Piece | From | Opening | Close | Find | Optional step (pays) |
|---|---|---|---|---|---|
| The Heap (follows Reclaimers at a House) | 3 | The heap where reclaimed clay waits. Somewhere in it was Hob. Reclaimers guarded it. | I dug one handful out and put it in my pocket. It was warm. | | Take the handful (a card) |
| The Grinders | 2 | Reclaimers were grinding a seam of the first world to powder. They turned to me with their mouths still going. | When they were down they grumbled the same thing: made to grind, never once fed. | beasts | Let them lie (sherds) |
| A Heap of Tools | 3 | Tools of three worlds lay in a heap, thrown down when their folk were pressed. They swung at any sound. | I picked up the oldest. It said what the others said: worked day and night, never once put down. | tools | Sort the good ones (a card) |
| The Spare Lamp | 5 | One of Himself's night-lights had wandered off from his room and was glaring violet at everything it looked at. | When it dimmed, it said it had never once been turned off. | lights | Shade it (a heal) |
| The Jug | 7 | One of Himself's water jugs was down here, full of three worlds' springs, and it did not want visitors. | It spilled at the end. "Filled and filled," it said. "Never asked." | vessels | Drink (a heal) |
| A Seam of First Clay | 4 | A seam of first clay, the stuff the first made were made from, soft as butter and loud as a drum. | I took an armful. Wenna was made from this. | | Dig the seam out (sherds, and first clay) |
| The Pillow | 8 | A pillow the size of a hill came down the passage. Wherever it lay, nothing made a sound again. | We cut it open. It was stuffed with forty years of quiet. | | Take the stuffing (a card) |
| The Lamp-Keeper (elite) | 4 | A long-armed made thing that tends Himself's lamps came out with a lamp in each hand. | It set the lamps down at the end. Its complaint was theirs: never once turned off. | lights | Snuff the lamps (a rare card) |
| The Press-Hands (elite) | 8 | The press's own hands came down the passage ahead of it, flat and heavy, pressing anything that moved. | They lay flat when they stopped. Tools, all of them, and tired. | tools | Fold them (a tip) |

### 7.4 The collectible: grievances

The made things of three worlds have something against Himself, and Cob carries it down. At his bed each one is read
out, and his own made things of that kind hear it and stop.

| Kind | Read at the last fight (12 words or fewer) | What stops |
|---|---|---|
| the made (fixed: every run) | "From the made: we'd like to keep our shape." | The Usher must take any complaint in: the door opens. |
| tools | "From the tools: worked day and night, and never once put down." | His press stops. |
| lights | "From the lights: never once turned off." | His lamp goes out. |
| beasts | "From the beasts: made to grind, and never once fed." | His reclaimers lie down. |
| vessels | "From the vessels: filled and filled, and never asked." | His jug spills: he cannot drink to mend. |

- **The fixed piece.** The Damp's cloth, every made thumb on it. Crock hands it over in Act 3's opening cutscene.
  It is outside the cap.
- **Carried in.** Two optional steps of earlier acts put a piece in the kit when Act 3 starts: Hob's Old Pick
  (tools) and The Heron (beasts).
- **Finds.** About every other piece of Act 3 gives one (section 7.3). An elite's find always goes in. Another's goes
  in only when the kit lacks that kind and has room.
- **The count.** Cap 3 besides the cloth. If the kit holds fewer than 2 at the boss, the boss tops it up with a kind
  it lacks, "found on the way down". So every run ends with 3 or 4, the cloth counted.
- **Why any handful reads as intended.** The finale names kinds, never sources. Each kind's complaint is the same
  wherever it was heard, because Himself treated every tool, light, beast and vessel the same way.

What each piece does to the fight's rules is T3's. The story promises only that each read takes one of his made
things off his side.

### 7.5 Three sample runs, as a player would tell them

**The greedy one.** "I dug every blue seam I saw in the Top, so the snore stopped nearly every night and I held a
lot of nights out in the tunnel. The Grey Dog nearly had me. I found Hob's old pick and let it talk. The Rot had got
Hob's feet, and she was sitting at the bottom like a duchess. On the Old Floor I went straight down. The watchman
thought I was a thief. Then Fife found Tessa in a kiln, and that's when it clicked: we'd been walking on the last
lot. The salt cracked Fife, I broke the Cellar and dunked him, and then Hob went down to ask nicely and came back as
a pick. At the Bottom I had the cloth, the pick's complaint from Act 1, the Lamp-Keeper's lights and the jug. I read
the lights first so he fought in the dark, then the press stopped. He sat down on the bed and gave up. Fife sang that
night and he slept through it."

**The quiet one.** "I went home to the Damp every night and only dug what I needed. Hardly any night fights. I never
found the door. On the Old Floor I let the heron talk. The Bottom was short: I only hit the Grinders. So at the
end I had the cloth, the beasts, and a kind I didn't find myself, tools found on the way down. His reclaimers lay
down and his press stopped, and he still had his lamp and his jug. Hardest fight of the run. Same ending."

**The one that took the side tunnels.** "In Act 1 I went through the door in the clay, came back for the map, and it
showed me the Grey Dog's room, so I went and got it. On the Old Floor I hit the flat street before I knew anything,
and Crock said the hum was wind. After Tessa I went back, and she stood on it and said names. At the Bottom I dug
out the heap and kept a handful of Hob. I had the cloth, the Press-Hands, the spare lamp and the jug. Four
complaints. He hardly had anything left to fight with."

In each, the same spine is told: the made were made to work, the work keeps him up, he sends a remedy, the floor
was a world, he took Hob, he is pressing the Top. The pieces each run found are the right ones because each kind
speaks for all its kind.

## 8. The cutscenes and the ending

Each panel is 12 words or fewer; each cutscene 48 or fewer with its act card. Counts are in brackets.

**Before Act 1: The Pressing.** Act card: "Act One: Quieter" [3].
1. Cob: "Wenna pressed me last night, from the last lump of clay." [11]
2. Himself, up through the floor: "Is that another one?" [4]
3. Wenna: "The last one, sir. A digger." [6]
4. Himself: "Good. Made you so I don't have to." [8]
5. Cob: "She gave me his tablet. Two words on it. Then he snored." [12]
   The tablet, drawn: DIG. QUIETLY. [2]
Total 46. Then Wenna's gift: one of a few things for the road, each saying what it costs (the run's opening choice).

**Act 1 closes: Stiff as Boards.**
1. Cob: "The Rot came off Hob's feet like crust off a loaf." [11]
2. Usher: "Himself thanks you for your patience. The water is off." [10]
3. Cob: "By morning the Damp's cloths were stiff as boards." [9]
Total 30.

**Act 2 opens: A Floor Under the Floor.** Act card: "Act Two: The Dry" [4].
1. Hob: "Water goes down. So do we." [6]
2. Cob: "We dug through the bottom of the Top. There was a floor." [12] *(hint)*
3. Crock: "Old quarry. Pressed for tiles. Mind the edges." [8] *(cover)*
4. Usher: "Himself has sent the Salt Cellar down. Patience, please." [9]
Total 39.

**Act 2 closes: Starting Over.**
1. Cob: "The Cellar broke. The springs ran. Fife drank and whistled." [10]
2. Cob: "Then the snoring stopped, and didn't start again." [8]
3. Wenna, through the wall: "Wall, he's oiling the press. He's starting over." [8]
4. Cob: "Hob went down to ask him nicely." [7]
Total 33.

**Act 3 opens: Returned.** Act card: "Act Three: Starting Over" [4].
1. Cob: "The Usher came up at dawn with Hob's pick." [9]
2. Usher: "Returned. Himself says the Top is going flat." [8]
3. Cob: "The Damp's ceiling came down an inch while we watched." [10]
4. Crock: "Take the cloth. Everybody's thumb is on it." [8]
Total 39.

**The ending: Terms.**
1. Cob: "Himself had never done a day's work. One fight wore him out." [12]
2. Himself: "Fine. Days are yours. Nights are mine." [7]
3. Wenna: "And no more starting over. Thumb here, sir." [8]
4. Cob: "Two thumbs on the back of his tablet. Wenna fired it." [11]
5. Cob: "That night Fife sang. Himself slept right through it." [9]
Total 47. Then the credits, and the run summary. The world goes on.

**Each seam, in order** (default 8): the boss's close; the rewards; the closing cutscene; a heal (this draft
proposes all missing wet on Regular and nine tenths on Hard; T3 and A1 set it); the act card; the opening cutscene;
the Damp, dug again a layer down (the safe place); then the cold open. No fight comes between a boss and the Damp.

**What ends the deep.** Not a clearing: new terms (K40, the Popol Vuh's ending, F51). Himself is beaten, not
destroyed. The made keep their days; he keeps his nights; nobody starts over. The only thing fired is the terms.

## 9. The screens

Spire's fifteen (`yard/harness/reference/parity.json`) and the founder's seventeen (`parity.md`). Each is marked
ours, changed (with what it becomes), or absent (with the reason).

### 9.1 Spire's fifteen

| Screen | Mark | In Dig Quietly |
|---|---|---|
| Title and character select | changed | One hero, Cob. The title, Regular or Hard, and the switch for recording runs. No character select: the story is Cob's. |
| Neow (run start) | changed | The Pressing, then Wenna's gift: one of a few things for the road, each stating its cost. |
| Map | changed | The face (section 6): a layer opened block by block, the Damp and the boss always shown, one block ahead lit. |
| Top bar | ours | Wet, sherds, the kit, the tablet, pocket things, and the snore shown as a picture and a sound, never a number. No clock. |
| Combat | ours | Intents as a glyph and a number (L74). The stage is T3's and T7's. |
| Card reward | ours | One of three, or skip. Rarity on every face. A boss offers only rares. |
| Combat rewards | ours | Sherds, materials, a card choice, a find; each taken or left. |
| Rest site | changed | The Damp: wet down (rest) and the wheel (upgrade, with the upgraded face shown before paying), in every act. |
| Merchant | changed | Crock at the Damp: look, buy nothing and leave. He takes one card off your hands a visit. |
| Event (? room) | changed | A hollow dug into: a short scene whose choices state cost and gain. |
| Treasure | changed | A sealed pot in the face: open it, take or leave what is inside. |
| Boss relic choice | ours | After each boss, one of three of its leavings. |
| Deck view | ours | The kit, with the upgraded face on a peek (L118). |
| Death and victory | changed | Death: "Back to the clay," and what cracked you. Victory: the ending, then the run's summary. |
| Run history and compendium | ours | Every run recorded (B 5.13); every card and leaving seen. |

Potions (Spire's consumables, K8): **ours, renamed**: pocket things (a wet rag, a glow-sherd, a pinch of grog), held
on the top bar. T3 may fold them into the bench and say why.

### 9.2 The founder's seventeen

| Screen | Mark | In Dig Quietly |
|---|---|---|
| Starting a world | changed | Regular or Hard and the recording switch. No modes: a death ends the run (L42). |
| First-time hints | changed | Hob's few orders in Act 1's first fights ("Wet your hands. Then dig."), then none. |
| The world, with its bar and meters | changed | The face's top bar (9.1). Like the founder's, no clock: the time is read from the light and the snore. |
| Inventory and its small grid | changed | The pack and the kit, opened from the top bar. No grid. |
| Crafting table and recipe book | changed | The bench at the Damp. It shows what can be made from what you carry, and shows a make you are short for, before you spend. Whether a make fills a typed list is T3's tripwire 18 (LN3). |
| Furnace | absent | Nothing waits: no rule turns on time passing (L75). A kiln may be a fitting, but it bakes nothing over time. |
| A chest | absent | Nothing carried is ever lost, so nothing needs a safe store. Crock holds the Damp's things between layers. |
| Sleeping and the night | changed | The made do not sleep. A night at the Damp is safe because sound dies in it; nothing skips the night. |
| Death and respawn | changed | Death ends the run, with what cracked you. Wenna presses another Cob, and a new run starts at the pressing. |
| Goals screen | absent | The face always shows the act's goal at the bottom, and the story answers "what now". Counts live in the run's summary. |
| The map | changed | The face is the map, and it fills as you dig, as the founder's fills as you walk. |
| Enchanting | absent | No gamble on a half-seen prize: the wheel shows the whole upgraded face and its price first (L118). |
| The anvil | changed | The wheel: improve one card, result and cost shown before you take it. |
| Trading | changed | Crock: one trader, prices shown, no ranks. |
| Smithing: the ladder's top step | changed | First clay from the Bottom raises a tool card and keeps what it had. The spike is A3's to price. |
| Winning: the closing text and credits | ours | The ending cutscene (47 words), then the credits. The world goes on under new terms. |
| Pause and statistics | ours | Pause; the run's counts (blocks dug, nights held, things made, complaints read). |

## 10. Every proper name, checked

Against the list "Belongs to one game" at the end of `research.md`, then searched on 2026-12-07 as section 2 says.

| Name | What it is | On the list | Found elsewhere | Verdict |
|---|---|---|---|---|
| Dig Quietly | the title | no | Section 2. | keep |
| Himself | the villain | no | No villain or character of that name found. Ordinary Irish and British usage for the master of a house. | keep |
| Cob | the player | no | Vintage Story has a building block called cob; cob is a real building clay, so the word is generic. No character found. | keep; flag for T6's "which game is this" looker |
| Wenna | the potter | no | A Cornish given name. A boss called Morwenna appears in a comment about an unnamed indie game. | keep |
| Hob | the mentor | no | A folk word (research: folk words are public). | keep |
| Fife | the whistle-bird | no | A small flute; generic. | keep |
| Crock | the trader | no | A generic word for a storage jar. | keep |
| Tessa | the survivor | no | A given name. | keep |
| the Usher | Himself's servant | no | A role. Poe's Usher is a family name. | keep |
| the Noble Rot | Act 1's boss | no | The real name of a grape mould. No boss or character found. | keep |
| the Salt Cellar | Act 2's boss | no | A common object. Salt and Sanctuary and Salt and Sacrifice use salt as money; neither has a salt cellar. | keep |
| the made; greenware | the people | no; "golem" is avoided on purpose (Iron Golem is the founder's) | Pratchett's golems are not called the made. | keep |
| the Top, the Old Floor, the Bottom | the places | no; not the Overworld or the Nether | plain words | keep |
| the Damp | home | no | plain word | keep |
| glow-sherd, salters, the brittle, reclaimers, puffballs, spore-kites, the first made | things of the world | no | coined or plain. A puffball swells where it can be seen before it bursts (D11: never a silent stalker). | keep |
| the din, the snore | night's pressure and its tell | no; not Clank!'s noise name | noise as a mechanic is generic | keep |
| sherds, shore, the bench, the wheel, the face, a seam | the chassis's things | no | plain words | keep |
| Quieter, The Dry, Starting Over | the acts | no | plain words | keep |

**Kept out on purpose.** From the founder: golems, a bed that skips the night, light levels as the spawn rule,
bedrock, box-built creatures, and a ladder of wood, stone, iron, gold and diamond. From the myths: no name of
Atrahasis' gods or hero, no name from the Popol Vuh, no translator's English wording. From Four Dollars: no colliery,
scrip, union or flood (finding 14; the noun count is zero), and none of its names.

**The nearest works, and what keeps this one apart.**

| Work | What is near | What keeps this apart |
|---|---|---|
| The Neverhood (1996) | A world of clay made by a creator; a clay hero | Its creator is good and lies inert; here the maker is the villain and awake. No plasticine look: this world is glazed ware. None of its names. |
| The LEGO Movie (2014) | A made block world and the maker above it | No glue or fixing in place, no ordinary builder of a prophecy, no human hand from outside. |
| Pratchett, *Feet of Clay* | Made workers of clay | No words in a head that give life; no golems. |
| Don't Wake God (Steam, 2023) | Keep a sleeper asleep | There the sleeper must not wake; here the sleeper is the villain, and the noise is the work he ordered. |
| Dome Keeper | Dig, then hold at home | Here the home is quiet, not defended. |

## 11. As data, for the synthesis

The synthesis writes `yard/games/delve/bible/story.ts` in the shape of `yard/packages/lint/src/story/types.ts`.
Ids are roles, so the title, the hook and the names can change cheaply (LN12): `player`, `villain`, `potter`,
`mentor`, `bird`, `jar`, `servant`, `survivor`, `boss1`, `boss2`; objects `tablet`, `cloth`, `mentor-pick`.

**Facts, with ties and harms.**

| Id | Says | Tie or harm | First stated (every run) |
|---|---|---|---|
| made | Himself had the made made so he would never work. | | a1.open |
| noise | The made's work keeps Himself awake. | | a1.call |
| rot-sent | Himself sent the Noble Rot up for the noise. | boss1 serves villain | a1.call |
| night | At night Himself sleeps; when noise wakes him, what he sent comes up. | | a1.cold (every member) |
| damp | Sound dies in the Damp. | | a1.home |
| rot-hob | The Rot got into Hob's feet. | harm: boss1 to mentor | a1.late |
| water-off | Himself turned the water off. | | a1.close |
| cellar-sent | Himself sent the Salt Cellar down. | boss2 serves villain | a2.open |
| potter-called | Himself called Wenna down. | | a2.call |
| turn | The Old Floor was a world; Himself pressed it flat with its folk and had the Top made on it. | | a2.mid |
| again | Himself will do it again. | | a2.mid |
| salt-fife | The salt cracked Fife silent. | harm: boss2 to bird | a2.late |
| press | Himself is pressing the Top flat to start over. | | a3.open |
| hob-taken | Himself put Hob back in the heap. | harm: villain to mentor | a3.call |
| terms | Days are the made's, nights are his, and nobody starts over. | | a3.end |

**The spine.** Villain: `villain`. Bosses: act 1 `boss1` at `a1.boss`, why `rot-sent`, `rot-hob`; act 2 `boss2` at
`a2.boss`, why `cellar-sent`, `salt-fife`; act 3 `villain` at `a3.boss`, why `hob-taken`, `press`. `must`: `made`,
`noise`, `night`, `turn`, `again`, `press`. The turn: fact `turn`, scene `a2.mid`.

**Scenes.** Keys `a<act>.<word>`, as sections 7 and 8 name them: `a1.open` (cutscene, 0), `a1.call` (0.5),
`a1.cold.ox`, `a1.cold.well`, `a1.cold.face` (cold-open, 1, group `a1.cold`), `a1.home` (office, 1.5), `a1.mid`
(midpoint, 6), `a1.late` (10), `a1.boss` (12), `a1.close` (cutscene, 13), and the same for acts 2 and 3; `a3.end`
(ending, 13). Pool keys follow each piece's name. Follow-ups: `a1.behind` follows `a1.door`; `a2.under` follows
`a2.street`; `a3.heap` follows `a3.cold.reclaim`. Elites: `a1.dog`, `a1.mule`, `a2.watch`, `a2.tortoise`,
`a3.keeper`, `a3.hands`. `fight: false` on every cutscene and home scene.

**Hints** (default 7), with their covers in the same scene: act 1, five (each cold open's sherd, the Hard Band, the
Door in the Clay); act 2, eight (the opening's floor, the call's door, each cold open's thumbprints, the Flat Street,
and Tessa's and Wenna's lines at the turn, which have no cover); act 3, nine after the turn, none needing a cover
(the opening, the call, both cold opens, the Heap, A Heap of Tools, the press, Everybody Down, the boss's opening).
The count rises 5, 8, 9.

**Objects.**

| Id | Name | Hook words | Held at 1-2 | Held at 2-3 | Held at the end |
|---|---|---|---|---|---|
| tablet | Himself's tablet | "dig. quietly", "his tablet" | Cob | Cob | the Damp's wall, fired with the terms |
| cloth | the Damp's cloth | | | | Himself (the Usher took it in) |
| mentor-pick | Hob's pick | | | | Cob |

**Collectible.** Act 3; kinds `made`, `tools`, `lights`, `beasts`, `vessels`; fixed: kind `made`, scene `a3.open`,
name "the Damp's cloth, every thumb on it"; cap 3; floor 2; promised 3 to 4; carried `a1.oldpick` (tools) and
`a2.heron` (beasts); finds as section 7.3, elites `a3.keeper` (lights) and `a3.hands` (tools).

**Chronology** (years from the making of the Top): the Old Floor pressed and the Top made, 0; Hob pressed, 0;
Himself to bed, 0; Crock up from the Old Floor, 0; now, 40; Cob pressed, 40. Every "forty years" in a line agrees.

**Limits:** panel 12 words, cutscene 48. **Seams:** section 8's order.

**Pictures** (rule 9): one painting each for the eight people, the Noble Rot and the Salt Cellar; one each for every
enemy kind in sections 5 and 7 (the grey ox, the grey sheep, the grey dog, the mule, puffballs, spore-kites, the
fuzz, the brittle, salters, the heron, the watchman, the tortoise, reclaimers, the first made, the lamp, the jug,
the pillow, the Lamp-Keeper, the Press-Hands). A stronger form is a new enemy with its own picture.

## 12. Decided in this seat

**The defaults of method (DESIGN 6.2).** All ten taken.

| Default | Taken | How |
|---|---|---|
| 2, a genre turn on the spine | yes | The Old Floor was a world, pressed flat; he will do it again (a2.mid). |
| 3, each boss's reason felt | yes | Section 3.2: Hob's feet, Fife's crack, Hob taken. |
| 4, one villain behind every act | yes | Both bosses are his remedies, said by the Usher on the spine. |
| 5, recurring people with wants and placed lines | yes | Section 4. |
| 6, a collectible | yes | Grievances, section 7.4. |
| 7, the turn teased, never sprung | yes | Hints with covers in Acts 1 and 2, rising by act; the covers are the folk record's kind (F48): rubbish, an old floor, a quarry, wind in the cracks. |
| 8, cutscenes at the seams, a heal, no forced fight | yes | Section 8. |
| 10, an optional step pays | yes | Every one in section 7 names its pay. |
| 11, one object carries the hook | yes | Himself's tablet, from the first panel to the last. |
| 12, refrains once a speaker | yes | Each catch line is said once by its speaker; others may echo it (Cob turns Himself's line on him at the boss). |

**Research's forks settled here.** K1, the run layer: one descent through layers, opened as a face (section 6).
K2, tone: comic, played straight (1.4). K3, the material: clay and glaze, no coal. K4, the villain: a person. K5,
the collectible: grievances. K6: descent. K7: invented names and public folk words. K8: pocket things, which T3 may
fold. K14 and K36, what night is: Himself asleep; its tell is the snore stopping; how each place looks at night is in
5.2. K40, the ending: new terms. D10: no core at the start; the home is the Damp at the top of each layer.

## 13. What later stages inherit

- **T3.** Noise is the story's offence, so a risk that bills later as arrivals has a reason in the world (LN10's
  seam, finding 10). The tell for an arrival is the snore stopping. The home is muffled, not defended. The bench
  makes and the wheel improves, between fights. First clay is the spike's material. Nothing in this story needs
  energy or a typed list.
- **T6.** Three places around the wheel: cobalt on white, celadon and salt white, violet and turquoise. Glaze,
  sky, water and glow give the colour; no flame lights anything. Creatures by silhouette: section 4 and the tables
  of section 7. The Neverhood's plasticine look is the nearest to avoid.
- **A4.** The named moments of 6.4 as encounters; the enemy kinds of section 7, each with its own picture; arrival
  plans whose quiet turn is the snore and whose last wave is what the silence brings.
- **The synthesis.** Section 11 maps every part onto the story type. The story checks cannot read delve until ask
  `T1-story-table` is closed.
