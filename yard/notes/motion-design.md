# Motion: idle, hit and attack on the fight stage

The owner, 2026-12-07 (BRIEF 5.16): "I'd like better animations for the detective game that I have: some light idle
animations and reaction animations for when they're being hit. Make it feel a little bit more alive, and the same for
attacking."

This note measures what the stage moves today, counts the pose paintings, says what I read, and designs the motion
that replaces it, with its test plan. It changes no client code. The tools that made every number here are in
`notes/motion-tools/` (run from `yard/`), the running notes in `notes/motion.notes.md`, and strips of today's moves in
`notes/motion-strips/`.

## Summary

- **Idle today is a 4 px vertical stretch.** Every fighter's head moves 3.6 to 4.7 px up and down at no more than
  4.6 px a second, on one 3200 ms rate for every figure. Its feet and its sides do not move. The whole painting scales,
  so no part moves against another. A player cannot see it.
- **A hit today is mostly the hit painting.** The victim cuts to its hit painting for 200 ms, takes a 24 px knock
  (the same for a rat, a man and a boss), flashes for 2 frames and cuts back to idle. The reaction lands one frame
  after the damage number. A hit stopped by Block moves Augie 7 px for 133 ms. A status tick or a debuff lasts 67 to
  133 ms.
- **An attack today is one move for everyone.** The attacker pulls back for 100 ms, cuts to its attack painting with
  a 90 px lunge in 30 ms, and goes home. The Goon and the Peacoat (1.5 times his height) lunge the same 90 px. A
  gunman runs at Augie to shoot. Half the attack paintings show the weapon raised, so the damage shows on a raised
  club. Augie's Attack card glides him 343 px in 160 ms in his idle painting, then he stands still at the enemy twice.
- **Defects found.** (1) An arriving enemy that walks through another shrinks the whole row to 5% of its size and
  back over 200 ms (Big Sal's entrance). (2) The stage draws a cue's first frame one tick after the timeline delivers it.
  (3) Knock and shake are raw pixels and do not scale with the canvas. Each defect needs a regression test.
- **The design.** Four weight classes (small, medium, heavy, boss), each with its own idle rate and depth, wind-up,
  reach, knock taken and hit pause, so no two classes move alike. Breathing becomes a mesh over the painting: the
  feet stay planted, the chest rises and the head follows a quarter-breath late. The prototype costs under 0.1 ms a
  frame for six figures. Leans are skews about the feet, so props stay straight. The contact frame of every blow lands
  on the frame its damage number shows. Impact marks, dust, and on heavy blows only a longer hit pause and a stage punch.
  Three levels: off (what reduced motion shows), light (the default) and lively (one step beyond).
- **Beats that get longer, named:** a heavy or boss enemy's wind-up (+80 / +120 ms per act), the hit pause of a
  blow of 15 or more (+40 ms at most), a boss's death (+400 ms). No other beat gets longer.

## 1. What moves today

### How it was measured

`capture.ts` builds nothing. It serves the client built with the frozen art (`YARD_ART_OUT=…/final/B`) and opens a
real engine state at 1440 by 900 in the graphics loop's GPU browser. It holds the client's clock and steps it 1000/30
ms a frame. Each frame it photographs the page and reads the stage's probe: each figure's feet, its painted box, its
turn, its pose, its flash and ink, the marks, and the damage pops on the page. `measure.py` turns the probe into each
figure's head (the top middle of the painted box), chest (60% of the way up) and feet, with the turn applied about the
feet. It reports how far each point moves from its rest and for how long. Moves count above 6 px, which is over the
breath. The scenes are the client's own reference states and scenarios, so every number is the engine's:

| Scene | State | What it shows |
|---|---|---|
| rest-crowd | v2-crowd | 6 s at rest: Augie, two Pickpockets, Old Tuesday (bystander), the Peacoat and two Goons waiting |
| rest-crowd5 | v2-crowd5 | 6 s at rest: three Goons, Big Sal and a Mugger, Tuesday |
| sal-hit | v2-sal, end turn | the Goon's punch on Augie, unblocked; Big Sal walks in from behind his desk |
| sal-blocked | v2-sal: Duck, Gumshoe, end turn | a skill card; an attack that also blocks; the punch blocked whole |
| sal-jab | v2-sal: Jab | Augie's attack card on an enemy |
| aim-kill | v2-aim: Haymaker+ | a heavy blow that kills |
| elite-turn | v2-elite, end turn | a Grab (Exposed on Augie), a Punch, the Peacoat's two swings (a multi-hit), enemy Block |
| marked | client-marked-goon | Shaken, Exposed, Bleeding on the Goon; end turn: the Bleed tick, the Goon's act |
| boss | v2-boss: Knuckle Up, end turn | Grit on Augie (a buff); the Debtor's attack; the Ragman's act |
| cellar | v2-cellar: Jab, end turn | a rat killed (the small class); three rats bite; a bystander flinches |

Two traps in the capture are fixed in the tool and recorded here. A pose painting that is still decoding when the
clock is held draws as the idle. The stage ticks before the timeline delivers a cue in the same step, so the photo
lagged the probe by a frame on cue frames until the tool ran the loops twice. The second is also a defect in play
(see below).

### Idle

| Figure (rest-crowd, rest-crowd5) | Height | Head up-down | Chest | Feet | Head sideways | Fastest |
|---|---|---|---|---|---|---|
| Augie | 303-329 px | 3.6-3.9 px | 2.2-2.3 | 0 | 0 | 3.5-3.8 px/s |
| Goon, Pickpocket, Mugger | 300-327 | 3.6-3.9 | 2.1-2.3 | 0 | 0 | 3.5-3.8 |
| Big Sal | 388 | 4.7 | 2.8 | 0 | 0 | 4.6 |
| Old Tuesday (bystander) | 237-271 | 2.8-3.2 | 1.7-1.9 | 0 | 3.0 (its sway) | 3.3-3.7 |
| The Peacoat, Goons (waiting) | 169-220 | 1.0-1.3 | 0.6-0.8 | 0 | 1.5 | 1.4-1.6 |

Every figure breathes on the same 3200 ms rate. Phases differ (an enemy's is its uid times 977 ms).

**Why it reads as still.** It is too small: 4 px on a 330 px figure, at under 5 px a second. It is the wrong shape: a
uniform vertical scale of the whole painting moves nothing against anything else, with no chest against planted legs
and no head. It is missing for a class: fighters never move sideways; only bystanders sway. It is the same for every
figure: a rat and Big Sal breathe on one rate.

### Hit

| Move | What the player sees | Length |
|---|---|---|
| Goon hit by Jab (6) | one frame after the -6: 24 px knock (20 + a 4 px shake), the hit painting (head 80 px back, 30 down), 2 frames of paper flash, a cut back to idle | painting 200 ms; knock gone by about 270 |
| Augie hit by the Goon (7) | 24 px knock, his hurt painting (head 30 back, 30 down), 1-2 flash frames | 167-233 ms |
| Ragpicker killed by Haymaker+ (20) | the same 24 px knock; hit painting; ink at +100; drained into its shadow by +400 | 700 ms |
| Rat killed by Jab (6) | the same 24 px knock as a man | 667 ms |
| Augie, the punch blocked whole | 7-8 px, no painting, no flash | 133 ms |
| Bleed tick on the Goon | the hit painting, a 3% squash and the drip, 100 ms after the -3 shows | 133 ms |
| Exposed / Shaken applied | 21 px stagger / a 2.5 px shake | 100 / 67 ms |
| Bystander near a hit | 6 px flinch | 67-100 ms |

Strips: `today-attack-card-jab.jpg`, `today-enemy-punch.jpg`, `today-blocked.jpg`, `today-kill.jpg`,
`today-bleed-tick.jpg`.

**Why it reads as still.** It is too short: the painting cuts back to idle at 200 ms (Augie 167) while the knock still
decays, so the return is a pop, not a recovery. It is the same for every figure: 24 px for a rat, a man or a boss, and
a hit pause set by damage alone, 76 to 100 ms (2 to 3 frames), against the 150 to 220 ms fighting games hold. It has
no secondary motion: no mark at the contact point, no dust, no shadow response. Blocked hits, ticks and debuffs are
too small or too short to see. The reaction lands a frame after the number (a 30 ms strike plus the tick order), and
a Bleed tick's 100 ms after it.

### Attack

| Move | What the player sees | Length |
|---|---|---|
| The Goon's punch | wind-up 100 ms (feet back 21 px, a 4° lean back); at the cue the attack painting and a 90 px lunge in 30 ms; hold; recoil to 63 px; home in 150 ms | 467 ms |
| The Peacoat's two swings | the Goon's move exactly (90 px, same times), then a copy of it 233 ms later | 800 ms |
| A rat's bite | the same move at 0.6 reach (54-59 px) | 433 ms |
| Augie's Jab | 343 px in 160 ms in his idle painting (eased in and out, a 2 px bob); 167 ms standing in idle at the Goon; the punch painting with the -6; hold 270 ms; 200 ms standing in his rest painting at the Goon; walk back 200 ms | 933 ms |

Strips: `today-enemy-punch.jpg`, `today-multi-hit.jpg`, `today-rat-bite.jpg`, `today-attack-card-jab.jpg`.

**Why it reads as still.** It is the same for every attacker and weapon: the Goon and the Peacoat lunge the same 90
px, and a gunman (the Torpedo, Coyle) runs 90 px at Augie to shoot, which breaks BRIEF 5.4's "staging must make
sense". It is hidden by a pose swap: half the attack paintings are wind-ups with the weapon raised (section 2), so
the damage shows on a raised club, and the swap moves the head 40 to 110 px in one frame while the lunge rides
under it. Augie's approach glides an idle painting, eased so it floats. It has dead holds: 167 ms in idle at the
target, then 200 ms in his rest painting at the target. A multi-hit repeats one copy.

### Defects

1. **The row collapses when an arrival walks through it.** In sal-hit, frames 38 to 44 (`defect-arrival-row-collapse.jpg`),
   Big Sal walks from behind his desk (x 720) to his slot (x 1109), through the Goon (x 893). The row fit
   (`layout/encounter.ts rowFit`, fed `slot.at(t)` by `actors.ts rowFigure`) shrinks the row until no two neighbours
   overlap by more than a fifth. With two figures at one x, no scale is small enough. Over 200 ms both shrink to 5%
   (the Goon 342 px tall, then 309, 243, 148, 18: they vanish and their intent chips fall to the floor line) and grow
   back (126, 239, 321, 341). The same happens when Sal comes in at the end of the marked scene.
   This is the "awkwardly pops in" of BRIEF 5.13.
2. **A cue's first frame is drawn one tick late.** `clock.advance` and each animation frame run the stage's tick
   before the timeline delivers that frame's cues, so the canvas shows a cue one frame after the page's number.
3. **Knock and shake ignore the canvas size.** `skin.motion.knockback` (20) and `shake` (4), and the status knocks
   (5, 8), are applied in raw pixels. The lunge is scaled by width / 1440, so at 1024 wide a knock is 1.4 times larger
   for the figure's size.

## 2. The pose paintings

From `catalog.gen.ts` against the frozen art (`final/B`), with the scratchpad's census script.

| Who | Poses painted | Missing |
|---|---|---|
| Augie | idle, boot, force, lens, look, lips, key, book, drink, hurt (six with a left-facing copy) | a guard (Block), a heavy-hit stagger |
| 39 enemy kinds (all acts) | idle, attack, hit | a wind-up or a contact frame (see below); a fall (every non-boss drains in its hit painting) |
| The bosses: Ragman, Dunne, Hale (Hale's Shadow wears Hale) | idle, attack1, attack2, hit, defeat | Hale: a contact frame |
| The Debtor's 7 faces (debtor_june … debtor_yard_man_3) | idle, attack, hit | none |
| Derived: the Debtor (or the Mugger's art), the Runner (the Pickpocket's), Benny Lusk (Benny's) | as their parent | none |
| 24 bystanders (person/…), plus Benny at the Bell's door | one painting each | none needed |

**Who is what.** Fighters: Augie and every enemy on the row. Bystanders: the 24 people of rule 184, never in the fight.
Waiting figures: the next wave's enemies, drawn dark with a rim. Summons: the sewer rat (the cellar's drain, the pier,
the Gray Homburg), the Debtor (the Ragman's ledger), and whoever a caller brings (the Nightbird, the Picket Captain).

**The attack paintings come in two kinds** (contact sheets of every enemy's paintings, made from the art):

- **Contact frames**, where the blow has landed: the Goon, the Peacoat, the Bouncer, Big Sal, the Pickpocket, Mack,
  the Mugger, the Ragpicker, the Ragman (both), Coyle and the Torpedo (guns aimed or firing), the Butler, the
  Professor, the Usher, Ashworth, the Hollow Man, the Guest from Below, the rats and the crawler (jaws open).
- **Raises**, where the weapon is still up: the Yard Bull, the Flatfoot, Benny, the Picket Captain, the Sandhog, the
  Bootlegger (the bottle back), and both of Hale's. Dunne's two make a pair, attack1 raised and attack2 brought down.

**The swap is the biggest thing that happens to a figure.** Measured from the paintings (`poses.py`, at 1440 by
900), idle to hit moves the head 20 to 110 px back and 10 to 55 px down (the Goon 108 back, Mack 113, Dunne 98).
Idle to attack moves it 1 to 87 px, often backward (Mack 75, the Mugger 84, Benny 86). The hit paintings all read
plainly as a figure struck. The attack raises do not read as a landed blow.

## 3. What I read

- critpoints.net, "Hitstop/Hitfreeze/Hitlag/Hitpause/Hitshit": both fighters freeze at contact. Street Fighter 2 held
  about 10 frames (about 165 ms). Smash shakes the victim during the freeze. Without hitstop, hits read weaker and are
  harder to read.
- Fighting-game frame data, from fan wikis (a search summary of Street Fighter, Guilty Gear and Smash tables): light
  about 9 frames, medium 11, heavy 13 at 60 fps (150, 183, 217 ms). Smash scales the freeze with damage. Projectiles
  freeze only the defender.
- Cattenburg's devlog, "Adding juice to combat", modelled on Darkest Dungeon's few-frame combat: the attacker pans
  forward, the victim pans back, three frames per action, the pair enlarges toward the centre, the background darkens,
  and the screen shakes.
- Game Developer, "The role of animations in hit effects": a hit reaction starts very fast and ends slowly, cuts in
  with no crossfade, and takes stronger camera shake on heavy attacks. A field-of-view punch is only for one-on-one
  fights.
- Game Developer, "The 12 principles of animation in video games": enemies get longer, exaggerated anticipation so
  they read. Squash and stretch is brief and keeps volume. Overlapping action: the head and torso lead, the limbs and
  cloth lag.
- PixiJS 8 guide, "Mesh": MeshPlane is a subdivided textured quad for warping. MeshSimple takes raw vertices.
  `autoUpdate` re-processes geometry each frame. Pixi's own source (8.23.0 in the client) batches a mesh with
  sprites when it has 100 vertices or fewer.
- BaseMod wiki, "Custom Character Animations": Slay the Spire animates in Spine at 30 fps. A static image must be cut
  into parts or textured quads to move. The reference deckbuilder's creatures breathe with a deforming skeleton
  (planted feet, rising chest), which is what a mesh over one painting can imitate.

## 4. The design

### 4.1 Rules

These come from the owner's words (BRIEF 5.4, 5.6, 5.10, 5.11, 5.13) and the task. A test holds each one (section 5).

1. No beat of the fight gets longer than today, except those named in 4.10.
2. An animation never holds input. The store's busy flag covers the replay alone. Idles, follow-throughs and
   settles that outlast a cue run on with input open.
3. A skip still clears the queue. `snap()` resets every new channel, mark and stage effect. The idle is a function
   of the client's clock, so it continues without a jump.
4. The contact frame of an attack is the frame its damage number first shows.
5. Every figure's idle has its own phase and its own rate, so a room never breathes in step.
6. Intents and chips stay readable. Chips, plates and labels are placed by layout and never read a body's motion. A
   head moves at most 3% of its height upward at the lively level.
7. Nothing pops. Every move starts from where the figure is (`Channel.to` already does). A painting cut back to idle
   lands with a one-frame settle, and the row never resizes for a figure passing through it.
8. The frozen page stays still. With `?frozen=1` every idle, mesh and sway is at rest, so `pnpm gfx` photographs
   what it photographs today, apart from the defect fixes.
9. All sizes below are at 1440 wide and scale by the canvas width / 1440 (defect 3).

### 4.2 Weight classes

| Class | Who (by art id) | How it is chosen |
|---|---|---|
| small | sewer_rat, pale_crawler | role `swarm`, or a height share under 0.5 of Augie's |
| medium | Augie, every regular, most elites, the Debtor's faces, every bystander | the default |
| heavy | big_sal, bouncer, picket_captain, peacoat, gus, penhallow, sandhog | height share 1.15 or more, plus a short list for build (Gus with his hod, Penhallow under his wardrobe, the Sandhog) |
| boss | ragman, dunne, hale, hales_shadow | role `boss` |

The class lives on the rig (`Rig.weight`), from a table in the stage keyed by art id with the rule above as its
default. A new enemy gets a class without code.

**How the classes differ.** Each pair of classes differs in at least three of: idle rate, idle depth, wind-up length,
reach, knock taken and hit pause.

| | small | medium | heavy | boss |
|---|---|---|---|---|
| Breath period (±10% per figure) | 1050 ms (a pant) | 3800 ms | 5000 ms | 5800 ms |
| Breath depth (chest rise, of height) | 4% | 2.0% | 1.6% + waist 1.2% wider | 1.8% |
| Sway (skew at the feet) | none; a hop fidget | ±0.5° on 2.6 breaths | ±0.3° | ±0.4°; a slow loom at lively |
| Wind-up | 60 ms crouch | 100 ms | 180 ms (named) | 220 ms (named) |
| Reach of a blow | 0.7 × 90 px, with a 12 px hop | 90 px | 60 px, slam down | 60 px, slam down |
| Knock taken (light) | 34 px + 14 px hop | 22 px | 10 px | 8 px |
| Lean taken (skew away) | 7° turn in the air | 4° | 2.5° | 2° |
| Hit pause given (× today's `hitStop`) | 0.8 | 1.0 | 1.2 (named) | 1.25 (named) |
| Stage punch on its blows | never | never | 3 px | 4 px |

### 4.3 The body: transforms and the mesh

**Transforms of the whole figure** (the root container, as today): the slot, lunge, knock, lift, the turn, and a new
**skew** channel (radians, about the feet). A lean is a skew: the feet stay planted, the head moves sideways, and
every straight line in the painting stays straight. The prototype showed why this matters: a lean made by bending the
mesh curved the Lamplighter's pole. Squash and stretch stay as today (scale about the feet), with area kept.

**The mesh** deforms the painting itself. It replaces the body Sprite with a MeshPlane of 4 by 16 vertices (64, under
Pixi's 100-vertex batching limit) for fighters and bystanders. Its parameters are channels on the rig, and the
deformation is a pure function of them, so tests sample numbers, not pixels:

- **rise**, vertical only: zero at the feet, growing through the hips (from 100% down to 45% of the height), whole
  at the chest and above. The chest and shoulders rise while the legs stay planted. Vertical lines stay straight, so
  props stay straight.
- **nod**, vertical only: the top 25% (the head) moves again, a quarter-breath after the chest. The head lags the
  chest.
- **hem**, horizontal, lively only: the band from 55% to 92% of the height (a coat's skirt) moves by the difference
  between the body's lean now and its lean 70 ms ago, which is the lag of cloth. The feet's band (92% to 100%) is
  pinned. Figures with a long rigid prop (the Lamplighter, the Ragpicker, the Ragman, Dunne, the Sandhog, the Yard
  Bull, Benny, the Flatfoot, the Professor) get no hem. A flag in the class table keeps them to rise and nod.
- **waist** (heavy only): the band from 40% to 70% widens on the inhale.

**What the prototype measured** (`mesh-proto.html` and `mesh-proto.ts`, on the Goon and the Lamplighter, the client's
Pixi 8.23.0, the graphics loop's GPU browser):

- Cost: six meshes, each under its own colour filter as the stage draws them, deformed and drawn every frame for 600
  frames. Deforming took a median of 0.0 ms (p95 0.1 ms). The whole tick took a median of 0.2 ms, against 0.1 ms for
  six sprites. The GPU work is the same, one filter pass per figure, as today.
- Visibility: between two breath phases the mesh changed 7185 px of the figure, from the chest to the knees. The
  sprite's uniform scale changed 959 px, mostly near the head. That is seven times the visible change at a similar
  head height.
- Quality: at a 9% lean the 4 by 16 grid drew cleanly, with no seams, on the Goon. On the Lamplighter it bent his
  pole, which is why leans are skews.

So the mesh gives what an idle needs at this client's cost. It is used for rise, nod, waist and hem, and nothing else.
Waiting figures keep a Sprite (their rim is eight copies of the silhouette) and breathe by scale at half depth, as
today. A figure seen through an opening (a clip) gets no skew. Its clip is drawn in the figure's frame.

### 4.4 Levels

| Level | What it shows |
|---|---|
| off | What reduced motion shows today: paintings cut, ink, the lamp; no move, no idle, no mark motion (a mark is drawn at rest for its length, as stamps are). |
| light (default) | Every idle, attack and reaction below at its light size; impact marks; dust on landings and falls; the stage punch on heavy blows at 3 to 4 px. |
| lively | Idle depth 1.4 times and sway 1.8 times light, plus weight-shift fidgets; knocks and leans 1.3 times light; the hem lag; the room's idles hold during a hit pause; a 64 ms flash; the stage punch at 6 to 8 px, and on every kill. |

The setting is `motion: "system" | "off" | "light" | "lively"` in `shared/session/save.ts`. `system` follows
prefers-reduced-motion (off, else light). A saved `reduced` reads as off and a saved `full` as light, so no save
breaks. The settings dialog gets one more choice. `?motion=off|light|lively` on the page overrides both, like
`?skin=`, so the owner can play both levels from one link each.

### 4.5 Idle

Every figure's period is its class's period times (0.9 + 0.2 × hash(who)), and its phase is a second hash times that
period. The sway's period is its breath's times (2.3 + 0.6 × a third hash). Five Goons in a row therefore breathe at
five rates between 3420 and 4180 ms.

| Class | Light | Lively adds |
|---|---|---|
| small | rise 4% (rat: 3.4 px) at 1050 ms | rise 6%; a fidget every 3 to 7 s: a 6 px hop with 2 px forward and dust on landing |
| medium | rise 2.0% (340 px figure: head 6.8 px), nod 0.5% (1.7 px) a quarter-breath late, sway ±0.5° (±3 px at the head) | rise 2.8% (9.5 px), nod 0.8%, sway ±0.9° (±5.3 px), a 2 px hip shift with the sway; a weight shift every 6 to 10 s (skew to ±1.2° over 600 ms and back) |
| heavy | rise 1.6% (Big Sal 6.2 px, the Peacoat 8.2 px), waist 1.2% wider on the inhale, sway ±0.3° | rise 2.2%, waist 2%; a settle every 7 to 11 s (squash 1.5% over 400 ms) |
| boss | rise 1.8%, nod 0.6% half a breath late (a slow nod), sway ±0.4° | rise 2.4%; a loom (scale 1.000 to 1.015 over two breaths and back) |
| bystander | the medium idle at 0.7 depth; the 1.5 px sway kept as a skew of the same size | as medium at 0.7 |
| waiting | scale breath at half the medium depth, as today | none |

Augie's drunk sway (2° at Drunk 3+) stays and adds to his sway. The fastest head in the light idle moves about 6 px
a second, which is alive and not a wobble.

### 4.6 Attacks

Every blow has five phases on the attacker. The **anticipation** runs in the act's lead, before the first hit's cue.
At **contact**, on the hit cue's start t, the attack painting and the full reach show on the same frame as the
number. The **hit pause** follows: the attacker holds the contact while the victim holds its knock and shakes. Then
**follow-through**: an overshoot and a recoil. Then **recovery**: home, in the act's tail. The travel from the
wind-up to the reach runs in the last 40 ms of the lead and stops at 85% of the reach. At t the reach completes from
wherever the figure is. If the enemy turn's cap compresses a lead, the contact still lands on t.

Contact on the cue needs two changes. The strike's 30 ms (`beat.strike`) goes. And the stage's tick runs after the
timeline delivers a frame's cues (defect 2): the stage asks the clock to run its loop last, or ticks again when a
cue lands on a frame.

**By how the intent says the hit is done** (the intent's `how`, read through `DirectorEnv.attackOf(uid)`, which
returns `how`, `hits` and `perHit`):

| Kind (`how`) | Anticipation | Contact | Follow-through |
|---|---|---|---|
| A blow (fist, knife, club, hook, reach) | medium: pull back 24 px, crouch 5%, lean back 3° over 60 ms; travel 40 ms | the painting; reach 90 px; lean forward 4°; stretch 4% along the blow; impact mark | overshoot 6 px over 40 ms, recoil to 60% over 120 ms (ease out), home over 150 ms |
| A raise painting (Yard Bull, Flatfoot, Benny, Picket Captain, Sandhog, Bootlegger, Hale) | the attack painting shows from the start of the anticipation, which then reads as the raise | the reach, plus a downward chop: lean forward 7°, drop 6 px, squash 6%; until its contact painting comes (section 4.12) | as a blow |
| Dunne (attack1 raise, attack2 down) | attack1 | attack2 | as a heavy blow |
| A shot (gun) | stays at its slot; raise: lean back 1°, squash 2% | no lunge; kick back 10 px and lean back 3°; muzzle flash at its front, 62% up (a paper star, 18 px, 2 frames); lively: a one-frame ink tracer to the victim's chest | ease back over 200 ms |
| A throw (bottle) | pull back 20 px, lean back 4°; the throw step (24 px forward) at t − 80 ms; the bottle flies an 80 ms arc as a mark | lands on the victim at t | step back over 200 ms |
| A bite (small) | crouch 8% for 60 ms; hop travel 40 ms with a 12 px arc | reach 63 px (0.7 × 90), jaws painting; dust where it lands | hop back with the recoil |
| Water, flame, earth (the room, no attacker) | none | the victim reacts | none |

**By weight class**, applied to a blow:

- **small**: as the bite. The wind-up fits the 100 ms lead.
- **medium**: as the table. Fits the 100 ms lead.
- **heavy**: lead 180 ms (named). Rise up (stretch 5%, lift 6 px) and pull back 30 px over 140 ms, then travel 40 ms.
  Contact is a slam: squash 8% down, reach 60 px, lean forward 5°, the hit pause at 1.2 times, a 3 px stage punch
  (6 px lively) toward the victim, dust at its front foot.
- **boss**: lead 220 ms (named). As heavy, the hit pause at 1.25 times, a 4 px punch (8 px lively). A boss with two
  contact paintings alternates them (the Ragman), as today.

**Several hits** (`hits` ≥ 2: the Torpedo's Spray, the Peacoat's two swings). The first hit plays as its kind. Between
hits the attacker does not go home: it pulls back 30% of its reach in the hit's window and strikes again. Contacts
alternate between high and low: the impact mark at 70% then 55% of the victim's height, and a ±1.5° alternation of
the attacker's lean. The victim's knock builds: 1.0, 1.5, 2.0 times, capped at 2.5. Its recovery runs once, after
the last hit. Each hit before the last uses 60% of its hit pause, which keeps every window as long as today. Each
shot of a burst kicks 6 px with its own muzzle flash. The victim's paper flash keeps its cap of 3 a second.

**A heavy blow**: 15 damage or more, or any blow by a heavy or boss attacker. Its hit pause runs up to 140 ms
(named). It gets the stage punch, the larger impact mark and dust under the victim.

### 4.7 Reactions

**Taking a hit.** The victim's channels: its hit painting (Augie's hurt) from t to t + hit pause + hold; knock away;
lean away (skew); a 5% squash at t, released over the hold; a shake during the hit pause only; the paper flash (48
ms light, 64 lively); recovery (the knock and lean ease out, fast then slow); and a settle. When the painting cuts
back to idle it lands with a 2% squash easing out over 120 ms, which removes the pop.

| Victim class | Knock | Lean | Shake (in the pause) | Hold after the pause | Recovery |
|---|---|---|---|---|---|
| small | 34 px + a 14 px hop arc over 160 ms + a 0.12 rad turn | (the turn) | 3 px | 140 ms | 220 ms |
| medium (Augie too) | 22 px | 4° (24 px at the head) | 4 px, every 30 ms | 180 ms (today 120) | 320 ms |
| heavy | 10 px | 2.5° | 3 px, every 40 ms | 200 ms | 380 ms |
| boss | 8 px | 2° | 3 px, every 40 ms | 220 ms | 400 ms |

Knock and lean scale with the damage: × (0.6 + 0.4 × min(1, amount / 12)). A killing hit takes 1.5 times. Lively is
1.3 times the knock, lean and shake. The **hit pause** is today's `hitStop` (40 + 6 ms a point, at most 100 ms),
because the hit's window is 220 ms plus it and a longer pause would lengthen every hit. A small attacker's is 0.8
times it. A heavy blow's (a heavy attacker 1.2 times, a boss 1.25 times, or 15 damage or more) may reach 140 ms: the
named 40 ms. The painting's hold ends inside the hit's window (220 ms plus the pause; the longest hold is 220). A
recovery, a wince or a stagger that runs past its cue's window carries on while the next cue plays and while input
is open. It lengthens no beat. At lively the room's idles hold during the pause.

**A blocked hit.**

- Blocked whole: no hit painting and no flash. The victim braces into it with a 4% squash and a 1.5° lean toward the
  blow. The knock is 8 px for medium (small 12, heavy 4, boss 3), and recovery takes 200 ms. A guard mark shows at
  the contact point: a paper arc for 3 frames. The attacker is repelled: its recoil runs 40% further and starts 60 ms
  sooner. The hit pause is 70% of normal.
- Partly blocked: the hit as above, with the knock times (damage through / damage), at least 0.4, and the guard mark
  beside the impact mark.

**A status tick** (Bleeding at its turn). It starts on the frame its number shows (today 100 ms after). Light: a
wince, leaning 2.5° forward (doubling over) with a 3% squash over 90 ms and back over 240 ms, plus the drip as today.
No painting swap, no knock, no shake, so it never reads as a hit. Lively adds the hit painting for 160 ms and one
flash.

**A death** (killed). The killing hit takes 1.5 times the knock, and its pause is set by its damage (at most the
named 140). Then, in the `defeated` beat (400 ms, as today):

- The hit painting holds.
- From +60 ms it crumples: squash to 12% (sinking) and a 6° lean away over 220 ms.
- Ink at +100 and the drain from +140 to +400, as today.
- Dust at the feet at +160, the fall. The shadow shrinks with the drain and fades.

A boss shows its defeat painting at the kill and holds it, then ink at +500 and the drain from +540 to +800 (named:
the boss's `defeated` beat, 400 to 800 ms). A fled enemy stumbles (a 3° lean back) as it starts, then walks off as
today.

**A buff** (Grit, a Knuckle Up, an enemy's buff). It grows: stretch 4% up (sx −2%) and lift 4 px over 120 ms (ease
out), hold 120 ms, settle over 240 ms. Block gained is a brace instead (squash 4%, 4 px down, 90 ms in, 200 out), so
the two never look alike. An enemy's step into the light (12 px) stays.

**A debuff.**

- Exposed: a stagger, knock 10 px with a 3° lean back, over 280 ms (today 100).
- Shaken: a tremble, a 2 px shake every 25 ms for 420 ms and a 2% squash (today 67 ms).
- Bleeding applied: a 6 px flinch and the drip, as today.
- Lively: 1.4 times each.

**An arrival.** The walk's bob by class:

- small: a scurry, 3 px every 70 ms.
- medium: 5 px steps every 260 ms, with a 2° lean into the walk.
- heavy: 4 px every 360 ms, a 1.5% squash at each footfall, dust at each footfall at lively.
- boss: 3 px every 420 ms, dust at each footfall.

It lands with a 4% squash settling over 220 ms. It brightens out of the dark as today. Defect 1 is fixed: the row
fit reads an arriving figure (one with a walk under way) at its slot's final x, so the row's scale never changes for a
figure passing through it.

### 4.8 Augie's cards, by kind

| Card (its pose) | Motion |
|---|---|
| An Attack at one enemy (boot) | Approach in 140 ms, leaning 4° forward with two 4 px steps (not a glide), and plant (a 3% squash for 60 ms) a figure's width short. From the plant to the hit cue, wind up (pull back 14 px, lean back 3°) where today he stands 167 ms in idle. Contact on the cue (the punch painting, a 0.3-reach step in); hit pause; overshoot 6 px; hold the punch through the recovery. Then walk back at once in his rest painting, leaning back 2°, over 200 ms, with no standing at the target (today 200 ms). |
| An Attack at every enemy | Wind up where he stands (pull back 22 px, crouch 6%). On the first hit's cue, sweep 40 px forward with a 5° lean. Each enemy reacts on its own hit cue. |
| Block (Duck and the like) | Brace: squash 5%, 4 px down, 90 ms in, 200 out (today 3%). |
| A buff (Knuckle Up) | The buff above, in the card's painting. |
| Talk (lips) | Lean in 18 px as today; lively adds two nods (mesh nod 1.5%, 150 ms each). |
| Look (lens, look, key) | Crouch as today, plus the head dipping 1% (mesh nod). |
| Read (book) | Lift 8 px as today, plus a chest rise of 2%. |
| Drink | The tilt as today; lively adds a sway settling over 600 ms. |
| Force | A 30 px shove with an 8% squash at the cue, recovering over 200 ms. |

### 4.9 Secondary motion

- **Shadow.** It stays on the floor, as today. It widens 15% toward a lunge during the strike. It shrinks 30% for
  every 20 px a figure is off the floor (a hop). It shrinks and fades with a death's drain.
- **Impact mark.** At the contact point: the victim's front edge, at 50% of its height for small, 62% for medium,
  70% for heavy and 75% for a boss (the alternation of a multi-hit moves it). A paper starburst outlined in ink, in
  the skin's inks only, of radius 14 px light or 20 px lively, times (0.8 + 0.4 × min(1, amount / 12)). It shows full
  for 2 frames from t and shrinks to nothing by t + 120. A kill's is 1.5 times larger, with 6 ink flecks flying 30 px
  over 200 ms. A block draws the guard arc instead. A shot draws the muzzle star at the gun and a small star at the
  victim.
- **Dust.** Three ellipses in the stage's shadow ink, at half alpha, at the feet. They grow from 0.3 to 1.0 of half
  the figure's width and fade over 300 ms. They show on a small figure's landing, a heavy footfall, a fall at death,
  an arrival's settle, and under the victim of a heavy blow.
- **Flash.** 48 ms (light) or 64 ms (lively). The cap of 3 a second stays.
- **Hit pause.** As 4.7. Both hold. At lively the rest of the room's idles hold too.
- **Stage punch.** The canvas's picture and figures move together 3 or 4 px (6 or 8 at lively) toward the blow's
  direction at t, and come back over 140 ms with an ease out. It fires on heavy blows only, and at lively also on
  every kill. It never moves the page: chips, plates and labels stay where layout put them.

### 4.10 Beats that get longer

| Beat | Today | New | Where |
|---|---|---|---|
| A heavy enemy's act lead (its wind-up) | 100 ms | 180 ms | `durations.ts` reads the acting enemy's class (the block cue carries its actor) |
| A boss's act lead | 100 ms | 220 ms | same |
| The hit pause of a heavy blow (15+, or a heavy or boss attacker) | at most 100 ms | at most 140 ms (the hit's window, 220 + pause, grows by up to 40 ms) | `hitStop` in `skin.ts`, read by `durations.ts` |
| A boss's death (`defeated`, killed) | 400 ms | 800 ms | `durations.ts` |
| An enemy act that strikes Augie from where its blow cannot reach him (added 2026-12-08: a blow reaches the man it hits) | its lead | its lead and its step out of the row: a rat 50 ms and 1 ms for every 4 px, a man 60 and 1 for every 3.6, a heavy 80 and 1 for every 3, a boss 90 and 1 for every 2.8 (px at 1440 wide; a man's median 368 px in 162 ms) | `weight.ts` `STEP_OUT`; the stage measures each step (`director.ts` `stepOut`, `stage/reach.ts`), the store hands it to `timeline.ts` with the classes, never at off |

The enemy turn's cap (3000 ms) still compresses a long turn; it holds the steps out of its acts on top. Every other
move fits today's windows.

### 4.11 Where the work lands

Inside the stage, which is where most of it lives:

- `rig.ts`: the class idles, the skew and the mesh parameters in `sample()`, all pure.
- `director.ts`: the classes, every move above, and `snap()` resetting the new channels.
- `actors.ts`: the MeshPlane body for fighters and bystanders, the deformation, and the row fit reading an arrival
  at its final slot.
- `effects.ts`: the impact, guard, muzzle, dust and fleck marks.
- `app.ts`: the stage punch on the stage's containers, and the tick after cue delivery.
- `motion.ts`: two more eases at most.

Outside the stage, named and kept small:

- `shared/session/save.ts` and the settings dialog: the level.
- `shared/theme/skin.ts`: the class tokens and `hitStop`.
- `shared/timeline/durations.ts`: the named beats in 4.10.
- `DirectorEnv` and where it is built: `attackOf`.
- `shared/timeline/clock.ts`, only if the tick order cannot be settled in `app.ts`.

None of this touches the run bar, the new-run screen, card faces, reward screens or the chips.

### 4.12 Paintings to ask for, worst gap first

Items 1 to 8 were painted by art top-up 4 (yard/notes/art-topup-4.notes.md) and the stage shows each where the finals'
manifest lists it (the paintings stage, notes/motion.notes.md). Art top-up 5 (main checkout
yard/notes/art-topup-5.notes.md) painted item 9's recovers for the Mugger, the Goon and the Pickpocket (the frame between
the hit painting and rest), contact frames for the Chorister, the Bookkeeper, the Professor, Penhallow and Dunne, and falls
for the Bouncer, the Picket Captain, Gus, Penhallow and the Sandhog; the stage shows each (paintings stage 2,
notes/motion.notes.md). Still asks: Augie's recovery (three tries rejected), and the blow pulled back for the three
regulars (attack back to rest; the Mugger's needs a 19 degree lean to blend).

1. **Hale, a contact frame** (the gavel brought down). Both of his attack paintings raise the gavel, so every blow of
   the last fight lands on a raised gavel.
2. **The Yard Bull, a contact frame** (the club down). An Act 1 regular whose damage shows on a raised club.
3. **The Flatfoot, a contact frame** (the baton down). Act 2's most common enemy.
4. **Augie, a guard** (forearms up, braced). It is shown on every blocked hit and every Block card. Today a blocked hit
   shows his rest painting nudged 7 px.
5. **Benny Lusk, a contact frame** (the baton down). An Act 2 elite.
6. **The Picket Captain, the Sandhog and the Bootlegger, contact or release frames** (the sign down, the pick in, the
   bottle away).
7. **Big Sal and the Peacoat, a fall each.** The two biggest figures of Act 1 drain in their hit paintings like
   anyone.
8. **Augie, a heavy-hit stagger** (a knee down). For hits of 15 or more, and the loss's last frame.

9. **Augie, a recovery** (half straightened from the hurt painting), and **the Mugger, the Goon and the Pickpocket, a
   recovery each** (the blow pulled back): the motion look (2026-12-07) measured a cut back to rest moving Augie's head
   30 px and the Mugger's height 80 px in one frame. The fix stage brings the rest painting back from where the left
   painting had its head (rig.ts `from`, actors.ts `returning`), which softens it; only an in-between painting removes it.

10. **A step for each enemy kind that steps out of the row** (the Goon, the Mugger, the Pickpocket, the rats, Big Sal,
    the Peacoat first, by how often they strike from the back), or **a walk home turned toward the row** in a facing
    twin. The join's look (2026-12-08, `notes/motion-join-look.md` defect 1): a striker went out and home in its standing
    painting. The stage now walks it in strides (still at each landing, lifted between), but its legs do not move.
11. **Augie, running** (a stride, coat out). His dash to a far enemy is now paced and in strides, in his idle painting.
12. **A guard or brace frame for the regulars** (the Goon, the Mugger, the Pickpocket, the Peacoat). A blow their Block
    takes whole now braces them twice as hard as before, in their idle painting (the join's look, defect 8).
13. **A sewer rat facing right.** In the wine cellar with Augie up the stairs, a rat left of him has its back to him and
    bites the air 149 px short (the join's look, defect 7); nothing is mirrored (the maintainer's ruling, 2026-12-03), so
    only a facing twin lets it turn and go to him.

No bystander needs a second painting. Their flinch and idle are transforms and the mesh.

## 5. The test plan

### Rig samples (pure; vitest in `pnpm gfx`'s unit step)

The director is fed cues as `director.test.ts` does. `sample()` is read at chosen times, or a deformation function
of the mesh parameters, never pixels. Sizes are at width 1440 and a 340 px medium figure unless named.

| What | Samples | Holds |
|---|---|---|
| Idle by class, light | the rise band's top (the chest), the head and the feet every 16 ms over 2 periods | chest peak to peak: small 3.4 ± 0.3 px (85 px rat), medium 6.8 ± 0.5, heavy 6.2 ± 0.5 (388 px), boss 6.1 ± 0.5; the head within the nod's size of the chest, late by the nod's phase; feet 0 ± 0.01; period from zero crossings within ±12% of the class's |
| Idle by level | the same | lively ≥ 1.35 × light; off = rest exactly; `idles: false` (frozen) = rest exactly at any `now` |
| A room never in step | 5 enemies + Augie + a bystander over 30 s | every pair's head-height series correlates under 0.8; no two periods equal |
| Chips readable | head top at lively, every class | upward travel ≤ 3% of height |
| Contact on the cue | a blow, a shot, a bite, each class | at t: the attack painting and reach = 90/90/63/60 px ± 1; at t − 1 ms: not at reach |
| Anticipation | a blow, per class | at lead − 41 ms: pulled back 24/30 px ± 1 (medium/heavy); heavy and boss leads 180 and 220 |
| Hit taken | per victim class | at t: knock 22/34/10/8 px ± 1 (× the damage factor); held to t + pause − 1; under 1 px by t + pause + recovery + 20; the painting from t to t + pause + hold; a flash at t, gone at t + 48 (64 lively) |
| Settle | the painting cut back | squash 2% ± 0.2% on the cut frame, 0 by +130 |
| Blocked whole | absorbed = amount | no hit painting; squash 4% at t; knock 8 ± 1; a guard mark in `fx` |
| Several hits | 3 hits | knock 1.0/1.5/2.0 times; the mark's height alternates; one recovery |
| Status tick | Bleeding `hp` at t | the wince starts at t; lean 2.5° ± 0.2 at t + 90; no knock; no painting at light |
| Death | killed, a boss killed | crumple squash 12% at +280; ink at +100; drain 1 at +400 (boss +800); dust in `fx` at +160 |
| Buff, Block, debuffs | each | stretch vs squash vs stagger vs tremble: distinct channel signatures, each at its size ± 10% |
| Arrival | a walk-in per class | bob amplitude and period ± 10%; the settle |
| Defect 1, the row | Big Sal walking through the Goon, the row fit read every 16 ms | the row's scale never under its value at the start or the end of the walk |
| Defect 3, the scale | a hit at width 1024 | knock = 22 × 1024 / 1440 ± 0.5 |
| Skip | `snap()` mid-hit, mid-arrival, mid-death | every channel at rest; no impact, dust or punch in `fx`; the next idle sample within 0.5 px of the one before |
| Off | every move | every sample equals rest except the painting and ink |
| Input | an end-turn replay with a long tail | the store is idle when the timeline ends, while the director still moves |
| Beat lengths | `eventTiming` and `blockTimings` for every event and block, by class | equal to today's except the four named in 4.10; the hit pause equals `hitStop` for small and medium attackers |

### Defect 2 and the contact frame, in a browser (`pnpm gfx:input`)

A new spec, `gfx/input/motion.spec.ts`, works like stage-v2's held-clock tests. It loads v2-sal, v2-elite, v2-aim and
v2-cellar, holds the clock, presses, and steps 1000/60 ms a frame. It asserts:

- The first frame with the damage pop is the first frame the probe and the photograph show the attack painting and
  the victim's knock. That is defect 2's regression.
- The knock and lean read from the probe match the class table.

At each level (`?motion=off`, `light`, `lively`) it photographs four held moments of each move: the contact, the end
of the hit pause, mid-recovery and rest. The shots go to `gfx/out/shots/motion/`. The clock is held, so each picture
is the same whenever it is taken.

### The frozen pictures (`pnpm gfx`)

The frozen page draws every idle, mesh and sway at rest, so the existing frames photograph unchanged. A diff with
`pnpm gfx:pictures` before and after the work should show no change except where defect 1 or 3 moved a figure. A
rest test in `motion.spec.ts` photographs v2-crowd5 frozen twice, 500 ms apart, and requires the two pictures to be
identical.

### Strips for a reviewer

`capture.ts` records any scene at 30 frames a second on a held clock, with each frame's probe. `strip.py` crops the
frames to the fighters, lays them out 8 to a row and labels each tile with its frame, its ms and what was pressed.
For each move, the reviewer gets a pair at the same frames, today's against the new (`today-*.jpg` here), at light
and at lively. `measure.py` prints the same moves as numbers beside them. The owner sees the strips before he plays.

### Frame time with five enemies

Measured today (`budget.ts`, v2-crowd5 with three Goons, Big Sal and a Mugger plus Tuesday, on the live clock in the
graphics loop's GPU browser):

- At rest: 44.6 renders a second (the idles), tick median 0.2 ms, p95 0.3 ms.
- In the enemy turn: 56.9 renders a second, median 0.3 ms, max 0.5 ms. The timer's resolution is 0.1 ms.

The budget for the new motion in the same fight at lively: tick p95 at most 2 ms of CPU, at most 60 renders a second
(the cap stays), and no new filter pass per figure. Marks are drawn in the existing FxLayer's Graphics, the punch is
a transform, and the mesh draws under the filter the sprite had. The prototype puts the seven meshes at about 0.1 ms.
`budget.ts` becomes an assertion in `motion.spec.ts`. A timeout or a miss under load is run again alone before it is
called a failure.

## 6. Open points

- The mesh changes how `box()` and `solidAt()` (the test hooks' cover reads) see a figure. They read the rest shape
  plus the breath's height, as they read the scale today. The deformation stays under 3% of the height, inside their
  tolerances.
- Whether the owner plays at Fast is unknown. Fast halves every window and every move with it, since the stage runs on
  stage ms at Normal. The classes keep their ratios.
- The tick-order fix may belong in the clock (`loop` with a late flag) rather than in `app.ts`. The test above holds
  either.
