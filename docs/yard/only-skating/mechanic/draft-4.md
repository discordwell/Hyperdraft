# The Line: draft-4

Stage T3 (mechanic) of `only-skating`, round 1, the draft `draft-4`, written blind on 2026-12-13. It builds on the
story (`docs/yard/only-skating/story/synthesis.md`, `yard/games/only-skating/bible/story.ts`), the kept style (T6:
`hot-rose`), the research (`docs/yard/only-skating/research/`), the contract (`docs/yard/harness/X4-contract.md`) and
the owner's rows (`yard/runs/only-skating/late-notes.md`, LN257 to LN315). It commits to one design.

The throwaway simulation that tests it is in this seat's scratch folder (`pnpm yard stage scratch T3 --game
only-skating --round r1 --part p0 --seat draft-4`): `sim.mjs` (the copy every number below was run on is
`sim-at-run.mjs`), `run.mjs` (shards it over the worker lock), `experiments.sh` (every run of section 17),
`analyze.py`, and its printout `analysis.txt`. A first pass that this draft mended is under `first-pass/`; the probes
between runs are recorded in this seat's notes, `run/notes/T3-r1p0-draft-4.md`.

## On one page

- **The turn, in one sentence.** Scuff puts tricks into a line that lands after the foes have swung; a hit bigger
  than her Cover knocks her off and the line is lost, so each turn she either covers the biggest hit and rides, or
  lands short now at half.
- **What is scarce.** Cover for the line (section 1).
- **The counts on the fight screen.** The line (what lands on each foe), spin (in half-turns, 180 to 720), Rails
  (the spot's things to grind), Cover, Push. Between fights: cracks (what she owes the dark gods) and coin.
- **Three routes,** each with a scaler the player arranges: **Spin** (half-turns in a line), **Grind** (Rails on
  the spot), **Dark** (cracks owed). Each breaks the game a little once arranged and none reaches its height alone
  (section 10; the simulation's reading in 17.3).
- **Four growth systems that multiply:** the tricks of the deck, tricks fixed at a Rest, board parts, and the dark
  gods' gifts (section 9).
- **The dark gods** (the risk module, `gods`): a gift now, a crack in her board, and after every Rest each crack takes
  10 of her max health as the next fight starts, again and again, until a landed 720 lets it go. A fall while she owes brings a Bailiff into
  the fight. Taking the power with no way to land a 720 ruins a run; taking it with one is the strongest way through
  (17.4).
- **The engine.** Core none, but one small ask (a Rest stop's bill); two modules, `line` (S to M) and `gods` (M);
  the parties' verbs are enemy operations; the client draws a line strip, a spin dial, a Rails chip and cracks
  (section 15).
- **The simulation, in a line.** Over 200 runs a policy on dev seeds, a searching player that spends its Push wins
  27.5% never taking the power, 2.5% taking it while drafting away from spin, 42.5% taking it once its spin route
  is up, and 54.0% with the power and no debt at all (17.4).

## 1. What is scarce, in one sentence

What is scarce in a turn is Cover for the line: every Push spent on a trick raises what lands, every Push spent on
Cover keeps the line from being knocked away, and the biggest hit coming says how much Cover a full landing needs.

The reference's turn splits energy between attack and block too, but there the two never touch: damage dealt is
dealt. Here the attack is only banked. Under-cover the biggest hit and the turn's offence is lost with the health.

## 2. The rules, as a player reads them

### 2.1 Tricks and the line

- Most cards are **tricks**. A trick has a kind: **Air** (a spin), **Flip**, **Grab**, **Grind** or **Manual**.
  The starter's two cards have no kind: *Ollie* (a plain trick) and *Tuck* (Cover).
- Playing a trick puts it in Scuff's **line** and **banks** its number against a foe (or every foe). Banked
  damage is not dealt yet. The line shows over each foe what will land on it.
- A trick banks its number as it is played. A number that counts spin counts the spin the line holds when it
  lands, so the order of play matters only where a card says it reads something already there (Rails, the kinds in
  the line).

### 2.2 Ending the turn: ride, or land short

Ending the turn is one choice, the defining module's payload:

- **Ride** (the default). The line hangs through the foes' turn. If it is not knocked away, it **lands in full** at
  the start of Scuff's next turn, before she draws: each foe takes what is banked against it, plus **2 for each
  half-turn of spin** on every foe.
- **Land short.** The line lands now, before the foes act, at **half** (rounded down), spin included. A foe it
  fells does not act. A short landing is never a 720.

A turn with nothing in the line simply ends.

### 2.3 Knocked off: the bail

- A foe's hit that is **bigger than the Cover Scuff ended her turn with** knocks her off her board: she **bails**.
  A line that was riding is lost, all of it. The hit itself lands as any hit does: Cover takes what it can and the
  rest comes off her health.
- Many small hits never knock her off; one big one does. A foe's intent says "knocks you off" on any hit bigger than
  her Cover as it stands.
- A bail while she owes the dark gods brings a Bailiff into the fight at her next turn's start (4.3).

### 2.4 Spin and the 720

- Air tricks turn **half-turns**: a 180 one, a 360 two, a 540 three. The line counts its spin, and the screen shows
  it in degrees.
- At a full landing every half-turn adds 2 to what lands on every foe, so spin pays at every step: 180 is 2 on each
  foe, 540 is 6.
- **A 720** is a full landing of four or more half-turns. Its four half-turns are spent by it: the next line starts
  from nothing. If Scuff owes the dark gods when a 720 lands, they let her oldest debt go (4.4).
- The 720 is the owner's number. It lives in `line`'s tuning as `trick: 720`, in degrees, with the comment
  `// 2026-12-13, LN263 and LN264: the owner's 720, built first as given`; the half-turns are that over 180.
- A 720 is arranged. The sample cards give no single trick four half-turns: it takes two or three Air tricks in one
  hand, or one of them with something that adds a half-turn (a bowl, Bell-bronze Bearings, the gods' More Air, Wind
  Up, or spin a Manual kept from the line before).

### 2.5 Rails: the spot's things to grind

- Every fight is a session at a spot, and its shape (the story's: stairs, rail, ledges, bowl, ramp, gap, floor) sets
  how many **Rails** it starts with: a rail 3, ledges 2, stairs 1 (the handrail), a bowl 1 (the coping), a ramp, a
  gap and a floor none.
- Grind tricks bank by Rails. A card can make a Rail (*Wax the Ledge*, *Drag a Kicker*), and some foes take one
  away: the Attendants rope it off, the Teeming eat it, the lord lifts it. Rails last the fight, at most six.
- Each shape also leans one way: a **bowl** turns the first Air trick of each turn one half-turn more; a **ramp**
  banks 3 more on the first Air trick of each turn; a **gap** banks 3 more on the first Flip of each turn; a **floor**
  banks 3 more on the first Manual of each turn; **stairs** bank 3 more on the first Grind of each turn. A deck built
  for Rails goes looking for rails and ledges, one built for air for bowls (L23). Only Rails and the bowl are in the
  simulation.

### 2.6 Manuals: rolling on

A Manual in a line keeps it rolling: when the line lands, what is banked lands, but its spin stays for the next line.
So a 720 can be built over two turns (a 360 and a Manual, then a 360). A 720 spends its spin, so a Manual cannot keep
a 720 going; and a line of kept spin with no new trick in it does not land. Manuals are also the pool's deck
manipulation: they look at the draw pile and keep what the next line needs.

### 2.7 Cover and Push

- **Cover** is the chassis's Block, in this game's word: it goes at the start of Scuff's turn, and it takes hits. It
  also says how big a hit she can ride through (2.3), so one number does both jobs a skater's footing does.
- **Push** is the chassis's energy: 3 a turn. A trick or a Cover card costs Push.

### 2.8 The end of a fight; no lingering (L76)

A fight ends when the last foe falls, by a landing. Nothing pays for a longer fight, an extra turn or a foe left
standing, and the spot's optional trick pays at once when its count is met (14.4). Fighting every fight of a page is
a full way through with no bonus.

### 2.9 What the player reads at a glance

Over each foe: its intent, with "knocks you off" on a hit bigger than her Cover, and "lands N" for what the line will
put on it. Over her: Cover, Push, the spin dial (0, 180, 360, 540, 720), and the spot's Rails. On her board: one crack
of dark light for each debt. The end-turn control reads **Ride** or **Land short**, and shows what each would land
now (the forecast).

## 3. Every count on the fight screen (LN172, LN174)

| Count | What raises it | What spends it | What it does when spent or at its mark | The one sentence a player would say | The decision only it asks |
|---|---|---|---|---|---|
| **The line** (lands N, over each foe) | each trick played | a landing; a bail loses it | lands as damage, in full after the foes' turn or at half now | "That's what lands if I don't get knocked off." | How much to put at risk this turn |
| **Spin** (degrees) | Air tricks; a bowl, Bearings, More Air, Wind Up; spin a Manual kept | a landing (a 720 spends it; a Manual keeps the rest) | 2 on every foe a half-turn at a full landing; at 720 a debt is let go | "Every half-turn hits all of them, and four lets a debt go." | Whether to spin (every foe, a 720) or flip (one foe, more now) |
| **Rails** | the spot's shape; Wax the Ledge, Drag a Kicker, Coping Wax | foes take them (rope, chew, lift) | each Grind banks per Rail | "Grinds need something to grind, and they keep roping it off." | Whether to make Rails now for the grinds later, and which spots to take |
| **Cover** | Cover cards and Grabs | hits take it; it goes at her turn's start | takes hits; a hit bigger than it knocks her off | "Cover the biggest hit or lose the line." | How much of the turn keeps the line |
| **Push** | 3 a turn (Speed: 4) | cards | | "What I can do this turn." | (the chassis's) |
| **Cracks** (on her board, between fights) | a gift taken; Dark Air, Name Your Price | a 720 lets one go | after every Rest each takes 10 max health as the next fight starts; a fall brings a Bailiff | "Every crack costs me after every Rest until I land a 720." | Whether to take power now and pay later, and how hard to chase a 720 |

**Two counts never do one job.** Spin and the line both end in damage, but they ask different things: the line is
"how much do I risk", spin is "do I hit one foe hard or every foe, and do I go for a 720". Cover and the line ask
the turn's one split from both sides, which is the point of the turn: one is never the other's job under a new name.
No count pays only at one far number: spin pays from its first half-turn, and the 720 is its mark.

## 4. The dark gods (the risk module, `gods`)

### 4.1 The offer

At the stash under the oldest rail in the city (Act 1's home, the run's opening choice) and at every Rest, from the
dark: two gifts shown, take one or neither. The story's lines are `gods/offer`, `gods/taken` and `gods/refused` by act.
Her board holds at most three cracks; while it holds three, the gods offer nothing. The offer is the module's act
between fights (`hub`), listed only while the run stands at the stash or a Rest (`run.map.at`).

### 4.2 The gifts

Each is a dark board part, fitted with a crack of dark light, and kept for the run:

| Gift | What it does | Story's word |
|---|---|---|
| **More Air** | Scuff's first Air trick each turn turns one half-turn more | air ("We can give you a little more air.") |
| **Speed** | 1 more Push each turn | speed |
| **Grip** | the first hit each fight that would knock her off does not | grip |
| **Nerve** | every landing lands 3 more on every foe | nerve |
| **Luck** | 1 more card each turn | luck |

Each puts one crack in her board.

### 4.3 What is owed, and when it lands (LN262)

- **After every Rest,** at the start of the first turn of the next fight, each crack takes **10 of her max health**
  ("We'll take it out of you later."): the gods wait where she sleeps and collect as she wakes. The crack stays. It
  goes only when a 720 lets it go. Row 11 of every page is all Rest stops, so a debt not let off is paid at least
  once an act (at the boss's first turn), and again after every Rest after. The bill is the risk module's, at a later
  turn's start, as DESIGN 6.1 asks of every risk module.
- **When she bails while she owes,** a **Bailiff** comes into the fight at her next turn's start, for the oldest
  debt: a foe with a hook (health 34, and 10 more for every bill she has paid this run; hits 9, then 6 twice, before
  the act's scaling). Beating him does not clear the crack; he is the gods catching her fall.
- **No debt outlives the run.** When the last boss falls and she still owes, a Bailiff comes in for each crack, up to
  three (`cleared.most` 3), and the run is won only when they are beaten.
- **Nothing counts down.** No debt has a turn it falls due on; it lands after a place (a Rest) or at a fall (L75).

### 4.4 The 720 lets a debt go (LN263, LN264)

When a 720 lands while she owes, the oldest crack goes, the gift stays, and a Bailiff standing for a debt leaves (fled).
The dark gods say the owner's line, once, at speaking volume: "yeah, consequences are for other people." It is the
story's `gods/let-off`, built first exactly as given, to the letter, with the bible's dated comment (2026-12-13). Each
debt let off puts a crack in Velvet's board, and the run keeps the fact the ending reads (`T2-ending-by-fact`). One
720, one debt.

### 4.5 What the price is, and why it recurs

A one-time price made the power free. In probes of 80 runs a policy (kept in this seat's notes,
`run/notes/T3-r1p0-draft-4.md`), a debt that landed once as a Bailiff left "always" at 71% against never's 10%, and
one that took max health once at the next Rest left "always" at 44% against never's 1%.
With the crack taking its price after every Rest until a 720, power without a 720 ends badly and power with one is the
best way through (17.4). That is the owner's sentence: "never ends well, unless you can do a 720."

### 4.6 How it differs from the yard's other risks

- **Beast's dare** is a bet named first, judged at the next door, paying a forfeit if lost. The gods give first; no
  bet is named; the waiver is a trick landed, not a condition met.
- **Her Mark's Drunk** is a drink now and a cost next turn, inside a fight. The gods' gift is kept for the run and
  its price recurs after every Rest.
- **The King Below's noise** is an arrival told now and coming later. The gods never arrive on a clock; a Bailiff
  comes only on a fall or at the last boss.

## 5. The parties: what each asks (LN259 to LN261, LN269, LN273, LN315)

Fifteen parties, each with its own want (the story's, 5.3) and its own verb on the line. The verbs are enemy
operations of `line` (`enemyOp`), worded by `enemyOp.text` and `hitWords`. Numbers are T4's.

| Party | Want (story) | Its verb in a fight | What it asks of the line |
|---|---|---|---|
| **The Levy** | her loot (booty) | many weak bodies; **Shake down**: a hit that gets past her Cover also takes 6 coin | Cover all of them, or pay in coin |
| **The Provosts** | to make an example of her | **Whistle**: a bail this fight costs 8 health more | Never bail in front of them |
| **The Sisters of the Stair** | her back up the holy stair on her knees | **Bell**: next turn each Air trick costs her 2 health | Keep the Airs for a turn without the bell |
| **The Wrights** | her wheels | **Unbless**: next turn her Air tricks turn one half-turn less | Spin on the other turn, or flip |
| **The Unbending** | her standing still | **Brace** (much Block) and a hammer that is one big hit; Grinds bank double against them ("they cannot turn"; not simulated) | Cover big or land short; grind round them |
| **The Attendants** | her off their lord's ground | **Rope off**: one fewer Rail | Grind now, or make Rails again |
| **The Greedyguts** | to eat her | **Bite** (mends itself); **Into the pot**: next turn she must land short | Kill the biter, and plan a short turn after the grab |
| **The Teeming** | the ground, her with it | **Chew**: takes a Rail, and with none left they grow | Kill them fast, every one: spin and grinds |
| **The Owing** | her to take the offer | **Offer**: a *Dark Air* (a crack when played) into her draw pile; they hit harder for each crack she owes | Play the power, or leave it in the pile |
| **The Licensed** | her loot, with a licence | **Seize**: a hit that gets past her Cover takes 10 coin; papers (Block) | Cover them first |
| **The Huntsman** | the fastest thing left | **Net**: hits 2 more for each trick in her line | A smaller line, or more Cover |
| **The Mummers** | her to fall on cue | **On cue**: this turn any hit past her Cover knocks her off | Cover all of it, or land short |
| **The Oathless** | her signed to the gods | a dark-light hammer: 3 more for each crack she owes | Owe less, or cover big |
| **The Forewarned** | her turned back | intent hidden until her first trick of the turn (12) | Commit a trick, then read them |
| **The Bailiffs** | what she owes | hit hard, 2 more a crack (the per-crack part not simulated); one standing for a debt leaves at a 720 | Pay, or land the 720 |

## 6. The bosses (LN74)

Each threatens from his first turn and never idles; a very strong deck may still fell him on the first landing.

- **The Pay Wagon** (Act 1, Colonel Grimshaw in the hatch). Turn 1: the cannon, one big hit. Then the strongbox
  (Block, and it takes 10 coin), grapeshot (two hits), and a trooper called down from the gate, one at a time
  (B5.13). The cannon hits 2 harder each round. Asks: Cover the cannon or land short on its turn; the troopers chip.
  It never takes only coin (`T1-threat-loot`).
- **Gristle the Cook** (Act 2). The cleaver from turn 1 (one big hit, 3 more for each crack she owes: the gods' gift
  in it; the per-crack part is not simulated), **Into the pot** (she must land short next turn; he mends), two quick
  chops, and the pot banged (he grows). Nibs hangs over the pot as a picture, not a foe.
- **Lord Alabaster** (Act 3, on the pool floor that wakes). **Fill it in**: two Rails gone and his Block; **The floor
  wakes**: one big hit, 1 harder each round; **Off the floor, please**: she must land short next turn; an Attendant
  called in. Nothing about the sand is timed: it is his intent, in his order.

## 7. The sample cards

A sample, so the routes and the counts can be read: A3 builds the pool. "Fixed" is the tier a Rest raises it to.
Cost is Push. Every name is skating's common word or the game's own; none is a trick named for a person.

| Card | Kind | Cost | Text | Fixed | Route, role |
|---|---|---|---|---|---|
| Ollie | none | 1 | Bank 7 on a foe. | Bank 10. | starter |
| Tuck | none | 1 | Cover 6. | Cover 9. | starter |
| Frontside 180 | Air | 1 | Turn 180. Bank 4 on a foe. | Bank 7. | spin, makes |
| Backside 360 | Air | 2 | Turn 360. Bank 8 on a foe. | Bank 12. | spin, makes |
| Five-Forty | Air | 3 | Turn 540. Bank 6 on a foe. | Costs 2. | spin, makes (rare) |
| Corkscrew | Air | 2 | Turn 360. At its landing every half-turn lands 1 more on every foe. | Costs 1. | spin, makes and multiplies (rare) |
| Three-Sixty Flip | Air and Flip | 2 | Turn 360. Bank 10 on a foe. | Bank 14. | spin, makes (rare) |
| Wind Up | Manual | 0 | Cover 2. Your next Air trick turns one half-turn more. | Cover 5. | spin, makes (a modifier) |
| Stalefish | Grab | 1 | Cover 4. Lands 3 on a foe for each half-turn the line holds when it lands. | 4 a half-turn. | spin, pays |
| Manual | Manual | 1 | Keeps the line's spin when it lands. Look at the top 2 of your draw pile; keep one on top. | Also Cover 3. | spin, converts; deck manipulation |
| Nose Manual | Manual | 1 | Keeps the line's spin when it lands. Bank 4 on a foe. | Bank 7. | spin, converts |
| Plan the Line | Manual | 0 | Look at the top 3; keep one on top. If you already looked this turn, draw 1. | Draw 2. | deck manipulation, pays a second look (L26) |
| Stick It | none | 1 | Cover 3. At the end of this turn your line lands in full, before the foes. | Cover 6. | spin, cashes (lifts the ride for one turn) |
| Fifty-Fifty | Grind | 1 | Bank 2 on every foe for each Rail. | 3 a Rail. | grind, pays |
| Boardslide | Grind | 1 | Bank 4, and 2 for each Rail, on a foe. | Bank 6, and 2 a Rail. | grind, pays |
| Smith Grind | Grind | 2 | Bank 3 on every foe for each Rail. | 4 a Rail. | grind, pays and multiplies |
| Feeble | Grind | 1 | Bank 3 on a foe. Cover 2 for each Rail. | Bank 5. | grind, converts (Rails into Cover: LN141) |
| Wax the Ledge | none | 1 | Make a Rail. Cover 4. | Make 2 Rails. | grind, makes |
| Drag a Kicker | none | 0 | Make a Rail. | Also draw 1. | grind, makes |
| Rail Ride (not simulated) | Grind | 2 | Take every Rail away; bank 6 on every foe for each. | Bank 8 each. | grind, cashes |
| Kickflip | Flip | 1 | Bank 10 on a foe. | Bank 13. | plain |
| Heelflip | Flip | 1 | Bank 7 on a foe. It is Dazed: its hits are a quarter smaller for 2 turns. | Bank 9. | plain; applies Dazed |
| Slam (not simulated) | Flip | 1 | Bank 6 on a foe, and 6 more if it is Dazed. | 9 more. | plain; reads Dazed |
| Bomb Drop (not simulated) | none | 2 | Bank 10 on a foe. It is Rattled: your next landing on it lands half again. | Bank 14. | plain; applies Rattled |
| Varial | Flip | 1 | Bank 4 on a foe, and 3 for each other kind in your line. | 4 a kind. | pays for variety (L28) |
| Hardflip | Flip | 2 | Bank 16 on a foe. | Bank 21. | plain |
| Indy | Grab | 1 | Bank 4 on a foe. Cover 5. | 6 and 6. | plain |
| Melon | Grab | 1 | Cover 7. Bank 2 on every foe. | 9 and 3. | plain |
| Method | Grab | 1 | Cover 4. The first hit this turn that would knock you off does not. | Cover 7. | keeps the line |
| Rocket Air | Grab | 2 | Cover 12. Bank 4 on a foe. | Cover 15. | plain |
| Fakie (not simulated) | Manual | 1 | You are Stoked: your next landing lands 3 more on every foe. Draw 1. | Stoked 5. | applies Stoked |
| Black Kickflip | Flip | 1 | Bank 5 on a foe, and 4 for each crack in your board. | 5 a crack. | dark, pays |
| Dark Air | Air | 1 | Turn 360. Owe the gods one. | Also Cover 4. | dark and spin, makes both |
| Cracked Rail | Grind | 1 | Bank 1 on every foe for each Rail, and 2 for each crack. | 3 a crack. | dark and grind, pays both (rare) |
| Name Your Price | none | 0 | 2 more Push now. Owe the gods one. | 3 more. | dark, makes (rare) |
| Into the Dark | Grab | 1 | Cover 4, and 3 for each crack in your board. | 4 a crack. | dark, converts (cracks into Cover) |

**Board parts**, named for the places they were found (14.2):

| Part | What it does | Role |
|---|---|---|
| Bell-bronze Bearings | Your first Air trick each turn turns one half-turn more. | spin, makes (own) |
| Spinner Wheels | Your spin stays after every landing that is not a 720. | spin, lifts the reset (L21) |
| Old Bearing | When a 720 lets a debt go, heal 8. | the gods' upside (B1.4) |
| Coping Wax (from the crater rims) | Each fight starts with one more Rail. | grind, makes (own) |
| Long Wax (not simulated) | The spot never has fewer than 2 Rails. | grind, lifts the ground (L21) |
| Trench-lip Trucks (not simulated) | Your first Grind each turn makes a Rail. | grind, makes |
| Black Griptape | Every landing lands 1 more on every foe for each crack. | dark, pays; the gods' upside (B1.4) |
| Hip Pads | A bail brings no Bailiff. | softens the gods' cost (B1.4) |
| Signed Waiver | Bailiffs come in at half health. | softens the gods' cost (B1.4) |
| Soft Bushings (not simulated) | A hit that would knock you off takes its size off the line's bank instead, while the bank covers it. | lifts the bail (L21) |
| Revert Plate (not simulated) | Once a fight, landing short lands in full. | lifts the ride (L21) |
| Pocket Tool | The second time each turn you look at your draw pile, draw 1. | deck manipulation twice (L26) |
| Mixed Bag (not simulated) | Every landing lands 2 more on every foe for each kind in the line past the second. | pays for variety (L28) |
| Trench Trucks | Every landing lands 2 more on every foe. | plain |

**Statuses** (L27), each with a card that applies it and one that reads it: **Dazed** (a foe's hits a quarter
smaller; Heelflip applies, Slam reads), **Rattled** (a foe takes half again from the next landing; Bomb Drop applies, the
landing reads), **Stoked** (her next landing lands more; Fakie applies, the landing reads), **Held** (she must land
short next turn; the Greedyguts, the Cook and the lord apply; the end-turn control reads), **Unblessed** (her Airs turn
one less; the Wrights apply, every Air reads), **Bell-rung** (each Air costs 2 health; the Sisters apply, every Air
reads). A pool stage adds appliers and readers on the player's side for the foes' three.

## 8. The core mechanics, by their parts (LN177)

The turn itself (bank, ride, land, bail) is every trick's; the three core mechanics on it are **spin**, **Rails** and
**cracks**. Counted on the sample (34 cards past the starter; a card counted once in "all three"):

| Core mechanic | Makers, by shape | Pay | Multiply | Convert | Cash in | Strict (makes or pays) | Wide (and keeps it) | Parts acting on it (own that make or pay) |
|---|---|---|---|---|---|---|---|---|
| Spin | a card (180, 360, 540), a modifier (Wind Up), kept (Manual), a spot (bowl), a part (Bearings), a gift (More Air), a foe's offer (Dark Air) | the landing itself; Stalefish | Corkscrew | Manual and Nose Manual (spin into the next line); Old Bearing (a let-off into health) | the 720 (a debt let go); Stick It | 8 (24%) | 12 (35%) | 4: Bearings, Spinner Wheels, Old Bearing, More Air (Bearings and Spinner Wheels) |
| Rails | the spot, a card (Wax the Ledge), a free card (Drag a Kicker), a part (Coping Wax), a grind (Trench-lip Trucks) | Fifty-Fifty, Boardslide, Feeble, Cracked Rail | Smith Grind | Feeble (Rails into Cover) | Rail Ride | 8 (24%) | 8 (24%) | 3: Coping Wax, Long Wax, Trench-lip Trucks (Coping Wax) |
| Cracks | a gift, a card (Dark Air), an instant (Name Your Price), a foe (the Owing's offer) | Black Kickflip, Cracked Rail | Black Griptape | Into the Dark (cracks into Cover) | the 720 (let off) | 5 (15%) | 5 (15%) | 4: Black Griptape, Hip Pads, Signed Waiver, Old Bearing (Black Griptape) |
| All three | | | | | | 19 of 34 (56%) | 23 (68%) | |

Each meets the floors of `docs/yard/research/reference-mechanic-share.md` section 8 on the sample: strict at least
6.7% and five cards, wide at least 12%, at least three parts with one of its own that makes or pays, and together
at least 14.7% strict and 24% wide. Cracks meet the five-card floor exactly; the pool stage should add to them first.

## 9. Growth systems that multiply (L9)

1. **The deck.** Tricks taken from rewards, the Shop and the stash. The starter's ten cards are kindless, so every
   kind a deck has it went out of its way to take (LN297).
2. **Tricks fixed at a Rest** (the chassis's study: one tier). A fix adds bank or Cover, or makes a card cheaper,
   never spin, so a 720 stays arranged.
3. **Board parts** (relics), from the stash, Stash stops, hard fights and bosses.
4. **The dark gods' gifts**, kept for the run, priced by the cracks.

**They multiply.** Spin: the Air tricks a deck holds × the half-turns each turns (Bearings, More Air, a bowl, Wind Up)
× what each half-turn lands on (every foe, and Stalefish's per half-turn) × what a 720 is worth (a debt let go, Old
Bearing's heal). Grind: grinds × Rails (the spot, Wax, Coping Wax) × each Rail's bank (fixed Fifty-Fifty 3, Smith 4).
Dark: cracks (gifts, Dark Air) × dark payoffs (Black Kickflip, Cracked Rail, Black Griptape) × the gifts' own power
(Speed's Push and Luck's card play more of them). The simulation reads the product: a route's payoffs alone read
1.05 to 1.64 times the starter's damage, with their partners 2.84 to 4.82 (17.3).

## 10. Archetypes and their routes (L25, P1, B5.24, LN137)

### 10.1 Spin

- **Scaler:** the half-turns a line holds when it lands (every foe takes 2 each; Stalefish 3 each; Corkscrew 1 more
  each).
- **What the player arranges:** Air tricks in one hand; a half-turn more from a bowl, Bearings, More Air or Wind Up;
  Manuals to keep spin into the next line; Cover enough to ride, since spin pays in full only after the foes' turn.
- **Where it breaks the game a little:** a line that lands a 720 most turns lets every debt go, so every gift is
  free. Taking the gods' power with this route up is the run's strongest policy (17.4).
- **Its own cost (P1):** a spin line must ride, so it must be covered; a bail loses the spin and, owing, brings a
  Bailiff. The Wrights unbless, the Sisters ring, the Mummers cue: every party that punishes a ride presses on it.
- **Decisions late in a run (LN137):** chase the 720 or land the damage now; ride into a big hit or land short; take
  another gift with two cracks open; which Rest to stop at while owing.

### 10.2 Grind

- **Scaler:** Rails on the spot (each Grind banks per Rail, on every foe for most).
- **What the player arranges:** spots with Rails on the page (L23), Wax and Kickers, Coping Wax, and killing the foes
  that take Rails first.
- **Where it breaks the game a little:** four or five Rails turn every Grind into a sweep of every foe; Feeble turns
  them into Cover too.
- **Its own cost:** Rails are taken (the Attendants, the Teeming, the lord), and a grind deck at a floor or a gap has
  nothing to grind. It is the route most hurt by the third act, where the lord fills the pool.
- **Decisions late:** make Rails or bank now; take the rail spot or the safer fight; cash with Rail Ride before the
  lord takes them.

### 10.3 Dark

- **Scaler:** the cracks in her board (Black Kickflip, Cracked Rail, Into the Dark, Black Griptape).
- **What the player arranges:** gifts and crack-making cards; Cover (Into the Dark, Method, Rocket Air), since a fall
  while owing brings a Bailiff; and Rests timed, since every Rest is followed by a bill for every crack.
- **Where it breaks the game a little:** three cracks make Black Kickflip bank 17 for one Push and Into the Dark
  cover 13, on top of the gifts' power.
- **Its own cost (P1):** 10 max health a crack after every Rest. The route's scaler is its bill, so its height is a race:
  win before the bills take the run, or land 720s and lose the scaler as the bills go. Its tension with Spin (a 720
  takes away its scaler) is the run's richest choice.
- **Decisions late:** keep a crack for the damage or land the 720; skip a Rest while owing; take the third gift.

### 10.4 What lifts a constraint, softens a risk, pays for variety, or stacks a look

- **L21:** Spinner Wheels (no reset of spin), Long Wax (no ground taken), Soft Bushings (no bail), Revert Plate (no
  ride), Stick It as a card: each lifts one constraint of the turn, so a deck goes all in. Spinner Wheels with
  Bearings and More Air read 4.55 times the starter (17.3).
- **B1.4:** Old Bearing and Black Griptape raise the gods' upside; Hip Pads and Signed Waiver soften their cost.
- **L28:** Varial and Mixed Bag pay for variety, against the parts that push one count.
- **L26:** Plan the Line draws when it is the second look of a turn, and the Pocket Tool draws on the second look.
  The simulation found the second look rare and its pay small (17.6); the pool stage makes it pay more (section 19).

### 10.5 Snowball, holding cost, defence into offence, unstated synergy, the starter

- **L133:** every route snowballs; nothing is averaged down.
- **LN139:** a gift keeps no place and lifts every card, so its price is the steepest in the game, and recurring.
  Board parts keep no place either and are priced as relics; Trench Trucks and Black Griptape lift every landing and
  are the ones to watch.
- **LN141:** Feeble (Rails into Cover while it banks) and Into the Dark (cracks into Cover) turn a scaler into defence
  while the defence protects the line that pays; they are measured like scalers. The turn itself pays Cover twice
  (it takes hits and keeps the line): that is the design, and its share is read as full against short landings.
- **LN238, synergies left unsaid:** Dazed shrinks a big hit under her Cover and so keeps a line; Stalefish reads spin
  a Manual kept; Grinds bank double on the Unbending; Wax makes Feeble cover more; a bowl makes Wind Up a free 720 piece;
  the Teeming are the grinders' enemy and Long Wax's best day. No card names these.
- **LN297, LN77:** no scaler counts a starter card: spin comes only from Air tricks, Rails from spots and cards, cracks
  from the gods. The starter is two weak kindless cards any deck could hold; every card taken beats them; Manuals and
  Plan the Line lessen what a bigger deck costs.

## 11. Waiting (LN180), and no fight a player cannot leave (LN154)

- **The safest slow line** is to cover the biggest hit first every turn, bank what is left and always ride. It stops
  nothing: the foes swing every turn. In the simulation it loses less health in a plain Act 1 fight than the plain
  searching player (1.9 against 2.9) but takes 5.4 turns against 3.2, and over runs it wins 0 of 100 (83 die in Act 1,
  most at the Pay Wagon, whose cannon grows each round) where the plain player wins 27.5% (17.5). Holding still costs
  more the longer it is held, through the bosses' ramps and the next fight's health.
- **No state undoes her work every turn.** Landing short is always on the end-turn control and always lands at half,
  so no foe can keep every line from landing; Held (must land short) still lands at half. No foe's hit is unblockable.

## 12. Hidden intent, and its answer (B5.23)

Only the Forewarned hide their intent: "We have seen how this ends." It shows as soon as she puts a trick in her line
that turn: the answer is an order of play she can see and choose (commit one trick, then read them, then decide the
rest). In the simulation, of 60 fights with the Forewarned, 3 turns ended with their intent unread (17.4). Their
measure belongs to `fights.hidden-answered` when it is written.

## 13. The example fight, turn by turn

Act 1, *The Wrights' Shrine*: a rail spot (3 Rails), two Wrights, health 17 each, intents in turn: **Unbless, hit 3**,
then **hit 5**. Scuff: 75 health; deck the starter plus Frontside 180 and Fifty-Fifty. Numbers are the simulation's
Act 1 scale, not T4's.

- **Turn 1.** Hand: Ollie, Ollie, Tuck, Fifty-Fifty, Tuck. The biggest hit coming is 3. She plays Fifty-Fifty (2 a
  Rail, 6 on each Wright), Ollie on Wright A (7) and Tuck (Cover 6). The line: A 13, B 6. Cover 6 covers a 3: she
  **rides**. Both Wrights unbless her and hit 3; Cover takes both; no hit was bigger than 6, so the line holds.
- **Turn 2.** The line lands in full: A to 4, B to 11. Intents: both hit 5. Hand: Frontside 180, Ollie, Tuck, Ollie,
  Tuck. She is unblessed, so the 180 would turn nothing; she leaves it. Two choices: both Ollies on A and land short
  (14, half 7: A falls before he swings, and her Tuck takes B's 5), or one Ollie on each, a Tuck, and ride (A falls at
  the next landing, B takes 7 more, and the second 5 costs her 4 health). She **rides**, trading 4 health for 7 on B. A
  hits 5 (Cover to 1), B hits 5 (1 Cover, 4 health). Neither hit was bigger than 6: the line holds.
- **Turn 3.** The line lands: A falls, B to 4. B: unbless, hit 3. Hand: Tuck, Ollie, Fifty-Fifty, Tuck, Ollie. She
  banks Fifty-Fifty (6) and Ollie (7) on B: 13. Riding needs a Tuck; **landing short** puts 6 on B now, before he acts,
  and he has 4. She lands short; the fight is passed. The spot's trick, "Grind the shrine's rail from end to end" (a
  landed line holding two Grinds), was not done.

**A second, shorter one: the 720.** Act 2, *The Field Kitchen*, a bowl (1 Rail). Scuff owes one crack: she took More
Air at the last Rest. Two Greedyguts, health 24 each, each in turn: **bite 5, mends 6**; **Into the pot, hit 3**;
**hit 7**. Gut A starts on the bite, gut B on the pot.

- **Turn 1.** Hand: Backside 360, Frontside 180, Tuck, Indy, Ollie. Backside 360 is her first Air: 2 half-turns, 1
  for the bowl, 1 for More Air, so 4. She adds Tuck (Cover 6), since a 360 and a 180 would leave her no Cover. Line: A
  8, spin 720. She **rides**. A bites 5, B grabs her and hits 3: no hit beat 6.
- **Turn 2.** The line lands: 8 and 8 for spin on A (24 to 8), 8 on B (to 16). It is a **720, and she owes**: the
  crack goes, More Air stays, and the gods say "yeah, consequences are for other people." She is Held, so this turn
  she must land short. A: Into the pot, hit 3; B: hit 7. Ollie (7), Indy (4, Cover 5) and Frontside 180 (bank 4, and
  3 half-turns: the first Air, the bowl, More Air) on A: 15 and 6 for spin, 21, short 10. A falls before he can put
  her in the pot; B's 7 meets Cover 5 and takes 2 health.
- She finishes B on turn 4. Had she not landed the 720, the crack would have taken 10 of her max health at the next
  Rest, as the next fight started, and after every Rest after.

## 14. The world around the line

### 14.1 The built things of a fight (story section 12)

Every built thing the story names has a place, as Rails, as a spot's lean, or as a foe's verb:

| Act | Built thing | Its place in the rules |
|---|---|---|
| 1 | handrails, ledges, the shrine's rail | Rails |
| 1 | stairs, the holy stair | the stairs' lean (first Grind banks 3 more); the Sisters' bell |
| 1 | bells, organ pipes, a marble floor | spot tricks (ring every bell, hit every pipe, cross the nave on one push) |
| 1 | the Pay Wagon | the boss: cannon, strongbox, gate |
| 2 | trench walls, crater rims, the flyover's broken end, wire | Rails (trench lips, rims); the gap's lean (the flyover) |
| 2 | pots and spits, the pot as big as a house | the Cook's Into the pot; the Field Kitchen's trick |
| 2 | a wrecked tank | a ramp spot (its lean) |
| 3 | plinths, coping, a stair set, a ditch | Rails (plinth edges, coping); a stair spot; the ditch's trick |
| 3 | velvet ropes, brass stoppers | the Attendants' Rope off (a Rail gone) |
| 3 | the pool floor that wakes, the sand carts | the lord's Fill it in and The floor wakes |

### 14.2 What is made from what was found

Board parts take the names of the places they came from and the stuff of those places: Bell-bronze Bearings (the bell
tower, bronze), Coping Wax (crater rims, wax), Trench-lip Trucks and Trench Trucks (scrap and wire from the front),
Black Griptape (the gods' cracks), Spinner Wheels and Old Bearing (Wheels's cart), Hip Pads (patched coat cloth),
Signed Waiver (the Licensed's paper), Pocket Tool (brass, the Wrights'). The board in her pictures shows every part
fitted, and a crack of dark light for every debt (story 6.6).

### 14.3 Between fights: the zine's page (`MapRules`)

The run is travelled on the zine's page, branching roads with every stop's kind shown ahead (story 6.1). As
`MapRules`:

| Field | Value |
|---|---|
| `kinds` | `fight` (Fight: `does: fight`, tier normal, `named`, `dealt: "entered"` so follow-ups stand after their first piece); `hard` (Hard fight: elite, `named`); `stash` (Stash: `prize`, a board part of three that may be left, and a little coin); `rest` (Rest: `either` rest or study, "fix a trick"; the gods' bill and offer here); `shop` (Shop: `fence`, Wheels's cart) |
| `last` | `{ word: "Boss" }` |
| `rows` | 9: the story's rows 1 to 5, 7 to 9 and 11, counted 0 to 8; the boss stands after |
| `width` | `[2, 4]`; the first row 3 fights in Act 1 and 2 in Acts 2 and 3 (the story's first fights) |
| `spacing.first` | `["fight"]` |
| `spacing.beforeLast` | `["rest"]`: row 8 is all Rest stops (the story's row 11) |
| `spacing.notTwice` | `hard`, `rest`, `shop`, `stash` |
| `spacing.from` | `hard` 3 (story row 4), `rest` 2, `shop` 1, `stash` 1 |
| `scenes` | home at row 1 (story 1.5), the midpoint at row 5 (story 6), the late scene at row 8 (story 10), so every road sees them |
| `counts` | `hard` 2 to 3, each reached two ways; `rest` at least 1 besides row 8; `shop` 1 to 2; `stash` 1 to 2 |
| `follows` | the story's six pairs (`follows` in the bible) |
| `caseRows` | each pool piece's own row, from the bible's `page` |

Services are stops of the page, the same in every act, each taken in place of a fight (B5.14-office). A **hard fight
pays more**: a board part, the elite card odds, and half again the coin. Each fight stop shows its party's face and its
spot's shape before it is chosen (`T2-party-mark`), so a grind deck reads the Rails ahead and a coin-keeping deck can
skip the Levy (L23).

### 14.4 The spot's optional trick

Each pool piece's trick (the story's, `optional` in the bible) is a count in a landed line, which the module keeps
and the engine's optional step reads; it pays at once (B5.14-optional-pays). Readings, T4 to word: "Grind the shrine's
rail from end to end", a full landing holding two Grinds; "Clear the whole stair in one", a landing of five tricks;
"Ring every bell on the way down", three half-turns; "Hit every pipe", four kinds in one line; "Cross the whole nave on
one push", two Manuals; "Carve the whole rim", a full landing with spin at a bowl; "Jump the gap", a Flip landed in
full at a gap; "Knock every pot over", one landing that hits every foe. The module's `progress` is the best landed
share of the spot's trick, which never falls.

## 15. The contract with the engine (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

### 15.1 `line`, the defining module

| Member | What it does here |
|---|---|
| `role`, `secondWay` | `"defining"`, `false`: a fight is won by felling every foe |
| `writes` | `["line"]` |
| `tuning` | `shortShare` (a half), `spinPer` (2), `trick: 720` (degrees, the owner's, dated LN264), `railsMax` (6), the spot shapes' Rails and leans |
| `init` | the fight's line, spin 0, Rails from the case's spot (`mech.line.spot` on the case); orders nothing |
| `cardOp` | a trick's `{ op: "mech", id: "line", ev, n, target }`: bank on a foe or every foe, turn half-turns, make a Rail, keep spin (Manual), stick, guard (Method), look (Manuals); `cardOp.text` words each clause |
| `canPlay` | refuses nothing but cost; the Bell charges 2 health on an Air through `loseHp` |
| `endTurn` | menu `ride`, `short` (only `short` while Held; only `ride` with an empty line); `forecast` lists what each would land; `search.seeds` both; no `grow` (cards are the chassis's plays) |
| `hooks.turnEnd` | records the Cover she ends with; on `short` lands at half now; on `ride` keeps the line; emits `landed720` for a 720 landed at this turn's start, and the spot trick's count |
| `hooks.turnStart` | a line that rode and was not knocked off lands in full, through `dealHit` on each foe; a 720 spends its spin; a Manual's line keeps the rest |
| `beforeBlock` | sees each hit: one bigger than the Cover she ended with (any past Cover while the Mummers cue) knocks her off: the line is lost, `bail` emitted; Method and Grip guard the first; returns the hit unchanged |
| `enemyOp` | the parties' verbs: rope, chew, grab (Held), unbless, bell, whistle, net, cue, shake down and seize (`gainGold` negative, when the hit got past her Cover), offer (a card into the draw pile), per-crack hits (through `dealHit`) |
| `intentHidden` | the Forewarned's, until the line holds a trick this turn |
| `hitWords` | "knocks you off" for a hit bigger than her Cover |
| `value` | what the open line lands next turn (banked plus spin, less the foe's Block, at the leaf's price of a foe's health, and a foe felled at its threat), the spin a Manual keeps, the Rails a grind deck holds |
| `progress` | the best landed share of the spot's trick (never falls) |
| `scales` | "half-turns when it lands", "Rails", "cracks", "kinds in the line", as each card reads |
| `cardText`, `tierWord` | the cards' words; tiers read "fixed" |
| `tell`, `observe`, `narrate` | the line, the spin and the Rails in words; a bail and a 720 told |

### 15.2 `gods`, the risk module

| Member | What it does here |
|---|---|
| `role`, `writes` | `"risk"`, `["gods"]`: nothing of `line` |
| `run` | `init`: no cracks; `close`: reads `line`'s state for a 720 landed in the winning turn and lets a debt go; `carried`: "owes the gods: 2" |
| `hub` | at the stash and at a Rest (`run.map.at`'s kind): two gifts, each `{ payload, name, price: "a crack", gives }`; `apply` fits the gift and adds a crack |
| `hooks.turnStart` | reads `line`'s state: a bail since its last turn start while owing brings a Bailiff (`addEnemy`) for the oldest debt |
| `hooks.turnEnd` | hears `landed720` in `heard`: lets the oldest debt go, sends its Bailiff off (`defeatEnemies(..., "fled")`), says the owner's line (`gods/let-off`) |
| `hooks.turnStart` (the bill) | at the first turn of the first fight after a Rest: each crack lowers her max health by 10 (`run.mech.gods` marks the Rest; the ask below) |
| `cleared` | `most: 3`, only at the last boss: a Bailiff for each crack still owed |
| `value` | a debt let off by the line at the leaf, at what the next Rests would take; a Bailiff to come |
| `coming` | a Bailiff told by a bail and not yet in |

It reads `line`'s state and hears its events; it writes none of it (L62). Every member the engine calls runs under
the comparison of `line`'s JSON before and after. The bill lands through chassis paths at a turn's start: an arrival,
or her max health. No price touches the line, the spin or the Rails.

### 15.3 What core needs, and the engine's size

From the research's account of what each kind costs (`docs/yard/only-skating/research/engine-costs.md`, K1 to K12):

| Kind (research) | Here | Size |
|---|---|---|
| K1 a trick chain within a turn | the line, banked by `cardOp`, landed at `turnStart` or `turnEnd` | module S; client S (the line strip, "lands N" over each foe) |
| K2 a bail | `beforeBlock` against the Cover recorded at turn end | module S |
| K3 spin | a count read at 720 in `tuning` | module S; client S (the dial) |
| K4 power now, cost later | the gods' run state, `hub` offer, the bill at the next fight's first turn | module M; core S (below) |
| K5 a cost skipped by a feat | `heard` `landed720` | module S |
| K6 many parties | fifteen parties, a verb each, by content and `enemyOp` | content L |
| K7 loot taken | coin, `gainGold` negative | module S |
| K8 eaten | bite is `mend`; the pot is Held | none; module S |
| K9 ground | Rails as one count, not places | module S; client S (a chip) |
| K10 pursuit | not used: the parties chase by their verbs | none |
| K11 sessions | no clock (L75) | none |
| K12 the pilot | two payloads; `value` prices the open line | read at A2 |

**Core:** one small ask, for T4 to file if this draft is taken (`T3-max-health-bill`, core S): a verb a module calls in
a fight to lower the player's max health, health capped to it, carried into the run. The research found core has none
(K7's "a card or relic for the run: core S each" is the same kind). Without it, the bill can be taken as health with
`loseHp`, which the simulation did not test. `defeatEnemies` from a risk module, `addEnemy` and `gainGold` are core's
already.

**In all:** core S, modules S to M (`line`) and M (`gods`), client S to M (strip, dial, chip, the board's cracks, a
Bailiff's arrival), content L for the parties. No pursuit gap, no places: both kinds the research sized M are not
needed.

### 15.4 The gate's three parts

- **The module's contract fits:** 15.1 and 15.2, member by member; the one core need is named in 15.3.
- **Three or more growth systems:** four, in section 9, and their product read in 17.3.
- **The risk module writes none of the defining module's state:** 15.2. `gods` reads `line`'s state and hears its
  public `landed720`; its bills are an arrival and the run's max health; `writes` is `["gods"]`.

## 16. The copy checks (research section 7), each in a line

| Game | The line that keeps this game its own |
|---|---|
| Warhammer 40,000, its Chaos, Orks, Necrons, Trazyn | Nothing of its names, factions, designs, art, text or look; every party is the story's, with its own verb |
| Blood Bowl | A bail loses the line, never the turn: she keeps playing after it, and no single failed action ends anything |
| Grimdark Future | No party name is one of its 27; the names are the story's |
| Astartes; Games Workshop's 1980s look; 2000 AD | The style is T6's; the mechanic draws none of them |
| 2000 AD's Chopper | No Judges, no arrest: the Levy want loot, and no one in the game sentences her |
| Tony Hawk's Pro Skater | No base times multiplier, no two-minute session, no special meter, no goal list: the line is banked damage that lands after the foes swing |
| Grab Your Deck | No fused tricks, no balance pips, no manuals or grinds that raise a multiplier, no quarter kept on a bail: foes knock the line off with a hit bigger than her Cover |
| Skate Summer | No balance track: a line is lost to a foe's hit, never to a draw from a track |
| Balatro | No chips times mult and no target to beat: banked damage adds, spin adds per half-turn, and foes act every turn |
| Fights in Tight Spaces | No grid, no momentum, no End Combo: nothing moves, and the combo is not lost by moving |
| Neon White | No discard for movement; every card is a trick or Cover |
| The Silent's and the Watcher's chains | The count is half-turns and Rails, not cards played; no stance |
| Rollerdrome | Tricks reload nothing: they are the damage |
| Jet Set Radio; Bomb Rush Cyberfunk | No tagging, no turf, no heat that grows: each party wants a thing of her |
| Skate Story | No deal as the run's frame: the gods' gift is a stop's choice |
| OlliOlli World | The gods sell, and a trick lets a debt go |
| Hades | The gift comes first and the bill after |
| The Binding of Isaac | No price in heart containers at a shop: max health is taken at Rests while a crack stays |
| Dead Cells | The feat is a 720 landed, not a count of kills |
| Ghost Rider; Elric | No soul, no sword: a crack in a board, a price in max health |
| Monster Train | No shards and no last god at a threshold |
| Helldivers 2; Starship Troopers | No stratagems, no newsreels; the empire's army wants her coin |
| Warcraft's orcs; the Terminator; Marvel's Collector; Alien; the Zerg; Mad Max | Each party's verb is the story's want made a rule (eat: bite and pot; ground: Rails taken; loot: coin), drawn by T6 |
| Darkest Dungeon's Hag; Zelda's Like Like | The pot is Held (land short), not a swallow or a capture |
| Pac-Man | The 720 lets a debt go; it never turns the hunters into prey |
| Untitled Goose Game | The Attendants rope Rails off; they shoo no one |
| Dead Space; MÖRK BORG; Lorelei | Not the mechanic's |
| Slay the Spire | The turn banks and lands after the foes, a hit bigger than Cover loses it, and spin counts half-turns: the reference's attacks are dealt at once |
| Mothlight | The count is half-turns and Rails a deck went out of its way to have, never cards played |
| Everybody Back In | The gods give first; no bet is named; the waiver is a trick landed; no video frame |
| The King Below | Nothing fires in a row: each trick banks as it is played and the line lands as one sum; the lord takes Rails, not a roof |
| Her Mark | No symbols spent at the turn's end; the cost is the gods' and recurs between fights |
| The Last Train Out of Hell | Nothing fires by itself; the gods sell and never hunt |

## 17. The simulation

### 17.1 What it plays, and the players

`sim.mjs` plays the rules of section 2 and 4 with the sample cards of section 7 (the "not simulated" ones apart), the
fifteen parties' verbs (Teeming, Mummers and Provosts as in section 5), the three bosses, and a run of three acts, each
the story's shape: a first fight, two more, a hard fight, a Rest, a Shop, a fight, a hard fight, the Rest row, the boss.
A card reward after every fight, a board part after hard fights and bosses (from 9 parts padded to 30 with plain ones,
so a run meets each as often as in a pool the reference's size), a Rest heals 30% below 60% health and else fixes a
trick, the Shop removes an Ollie and sells a card. Foes' health and hits are scaled by act (the sim's `ACT_HP`,
`ACT_DMG`) until a player that never takes the power wins about a quarter of runs; those numbers are the sim's, not
T4's.

The players:

- **random**: plays random playable cards to a random stop, rides or lands short at random.
- **greedy**: covers the biggest hit, then plays the biggest bank on the weakest foe; rides if covered, else short.
- **search**: every order of the hand under the Push, each target, both ends of the turn, scored at the leaf after
  the foes' turn (health lost, foes' health removed now or landing next turn at 0.6 a point, a felled foe at its
  threat, a 720 owed, a Bailiff coming, coin, Rails); then it **spends**: any card whose play does not lower the leaf
  is played (LN315). It sees the actual next card of a draw (a small cheat, the same for every policy).
- **waiter**: the safest slow line (11).

**The searching player plays its plain plays.** Over 70 Act 1 fights it ends its turns with 0.00 Push and 0.00
playable cards left; over the runs, at most 0.22 Push (the "dark" policy, whose spare Push is often a crack-making
card it will not play) and 0.01 playable cards a turn (`analysis.txt`). The random player leaves 0.62 Push and 1.20
playable cards a turn.

### 17.2 Every player over the same fights

70 Act 1 fights (each normal encounter ten times), one deck: the starter, Frontside 180, Kickflip, Indy, Fifty-Fifty,
Wax the Ledge.

| Player | Won | Turns | Health lost | Bails a fight | Full / short landings | Damage a turn |
|---|---|---|---|---|---|---|
| random | 96% | 7.9 | 20.0 | 0.67 | 2.1 / 3.0 | 4.2 |
| greedy | 100% | 4.3 | 5.7 | 0.00 | 2.6 / 1.0 | 7.8 |
| search | 100% | 3.2 | 2.9 | 0.00 | 2.1 / 0.7 | 10.5 |
| waiter | 100% | 5.4 | 1.9 | 0.00 | 4.0 / 0.2 | 6.3 |

Riding is the main path (three full landings to one short for the searching player); landing short is the tool for
felling a foe before it swings. The random player, riding blind, bails 0.67 times a fight.

### 17.3 Each route's scaler three ways

A long fight against three dummies (each hits 4, then 2 twice), 40 seeds, the searching player: each deck's damage a
turn over turns 7 to 9 against the starter's over turns 1 to 3 (damage put on the turn that banked it). The line a
route must clear is `routes.line` in `yard/harness/targets.ts`.

| Route | Alone: its payoffs and the starter | With its partners | Among random cards (its payoffs and five drawn from the pool) |
|---|---|---|---|
| Spin (payoffs: 2 Stalefish, Corkscrew; partners: two 180s, a 360, a 540, a Manual, Bearings) | 1.64 [1.56, 1.71] | 2.84 [2.66, 3.02], 0.17 720s a fight | 1.94 [1.81, 2.07] |
| Spin, all in (the partners, Spinner Wheels and More Air) | | 4.55 [4.15, 4.94], 4.8 720s a fight | |
| Grind (payoffs: 2 Fifty-Fifty, Smith; partners: 2 Wax, a Kicker, Feeble, Boardslide, Coping Wax) | 1.05 [0.99, 1.11] at a floor | 4.82 [4.50, 5.14] at ledges | 2.80 [2.50, 3.11] at ledges |
| Dark (payoffs: 2 Black Kickflip, Cracked Rail; partners: 3 cracks, Nerve, 2 Into the Dark, Rocket Air, Method, Melon) | 1.11 [1.06, 1.15] with no crack | 4.01 [3.86, 4.15] | 2.15 [1.93, 2.37] with no crack |
| The starter | 0.97 [0.92, 1.02] | | |

Every route clears the line only with its partners; none clears it alone. Among random cards Spin and Dark stay under
it. Grind among random cards sits on it at a 2-Rail spot, because the spot is itself a partner: the same payoffs at a
floor read 1.05. The pool stage reads Grind's random hands at spots of every shape before it calls the route arranged.

### 17.4 LN315's five readings (the searching player, focused drafting, 200 runs a policy, the same seeds)

Policies: **never** takes the power (and drafts no card that makes a crack); **dark** takes every gift and drafts away
from spin; **spin** takes a gift only once its deck holds four spin pieces; **always** takes every gift and drafts by
its lead route; **free** takes every gift and never owes (a probe of what the power alone is worth). Win rates with
95% intervals.

| Policy | Won | Gifts a run | Runs with a 720 that let a debt go | Let-offs a run, by act (1, 2, 3) | Max health the bills took a run | 720s a fight |
|---|---|---|---|---|---|---|
| never | 27.5% [22, 34] | 0 | 28% (its cracks came from Dark Airs the Owing put in its pile) | 0, 0.30, 0.05 | 3.8 | 0.42 |
| dark | 2.5% [1, 6] | 2.19 | 41% | 0.13, 0.79, 0.48 | 98.5 | 0.09 |
| spin | 42.5% [36, 49] | 2.30 | 89% | 0.66, 3.03, 3.44 | 50.0 | 0.64 |
| always | 38.0% [32, 45] | 3.72 | 93% | 1.69, 4.18, 2.52 | 67.0 | 0.74 |
| free | 54.0% [47, 61] | 4.03 | 84% | (no debts from gifts) | 49.1 (from Dark Air and Name Your Price, which it drafts) | 0.80 |

1. **How often a run lands the trick that lets a debt go, and in which act.** Runs that take the power and build for
   spin let a debt go in 89% to 93% of runs, the first one most often in Act 1 or 2 (spin: Act 1 76 runs, Act 2 96,
   Act 3 6). Runs that take it and draft away from spin let one go in 41%, mostly in Act 2. Across the field (random
   drafting, 200 runs), a 720 lands in 0.19 of fights.
2. **The share that takes the power, and what it wins.** Taking it with no way to land 720s wins 2.5% against
   never's 27.5%; taking it once spin is up wins 42.5%; taking it always, drafting toward spin, 38.0%. The power is
   worth taking only with a 720 to answer it, and the debt is worth fearing: the same power with no debt (free, which
   drafts as "always" does) wins 54.0%, so the debt costs the "always" player 16 points.
3. **What a debt costs when it lands, against what it gave.** Per gift taken, the bills took 18.0 (always), 21.8
   (spin) and 45.1 (dark) max health. What the gifts gave in damage the sim can read (More Air's half-turns and Nerve's
   3) was 44, 40 and 34 a gift; Speed and Luck it reads only through the win rate (point 2). A Bailiff (a bail while
   owing) came 0.10 to 0.28 times a run and took under 0.3 health: the searching player almost never bails.
4. **No cruise, and no scaler counting the starter.** Not met for the gods with spin (section 19, the worst open
   item): once a run that takes every gift has six spin cards, 77% of its plain fights in Act 2 and 87% in Act 3 end
   in two turns or fewer, at 0.6 to 0.8 health. Without the gods the same route's plain fights end that fast 12% to
   24% of the time, at 2.2 to 5.1 health. Bosses still cost: 76 of the 124 runs "always" loses end at a boss, and 34
   at a hard fight.
   No scaler counts a starter card: the starter reads 0.97 against its own early turns, and the kindless starter feeds
   none of spin, Rails or cracks.
5. **How many parties' fights differ in what they ask.** 15 parties, 30 encounters, 20 fights each, one deck an act
   (`out-parties.jsonl`). Against the plainest (a Wright and a trooper: short landings 14% of landings, no bail, no
   Rail or coin lost):

   | Party | What the player did differently |
   |---|---|
   | Unbending | short landings 41% to 43%, 0.40 to 0.70 bails a fight |
   | Forewarned | 0.30 bails a fight with two of them; 3 turns of 60 fights ended unread |
   | Oathless | short 46%, 0.25 bails |
   | Huntsman | short 40% (a bigger line, a bigger net) |
   | Greedyguts | short 39% to 40% (the pot) |
   | Licensed | short 45%, 11 coin lost a fight |
   | Mummers | short 41% to 49% (the cue) |
   | Bailiffs | short 40% |
   | Attendants | 1.1 to 2.2 Rails lost a fight wherever the spot has Rails |
   | Owing | Airs 21% of plays (their offered Dark Airs) against 14% |
   | Levy, Provosts, Sisters, Wrights, Teeming | only health and turns differ in this sim |

   **10 of 15 parties' fights ask something different; 5 differ only in numbers here.** Each of the five has a verb
   that bites only on a play the searching player avoided (a bail before the Provosts, a hit past Cover from a
   trooper, Airs on a bell turn, spin on an unblessed turn, Rails where the Teeming stood on a ramp with none). Section
   19 carries them.

### 17.5 The safest slow line (LN180)

The waiter (cover the biggest hit first, then bank, always ride) over 100 runs with the never policy: 0 won [0, 4%],
83 dead in Act 1, against the searching player's 27.5% over the same seeds. In plain Act 1 fights it loses less
health (1.9 against 2.9) and takes 5.4 turns against 3.2: the time it buys is paid at the bosses, whose hits grow each
round. The greedy player wins 0 of 100 (43 dead in Act 1) and the random player 0 of 100 (all in Act 1).

### 17.6 Deck manipulation once and twice (L26)

140 Act 1 fights each: no look, one Plan the Line, two, and two with the Pocket Tool.

| Deck | Health lost | Damage a turn | Second looks a fight |
|---|---|---|---|
| none | 2.54 | 10.73 | 0 |
| once | 2.55 | 10.73 | 0 |
| twice | 2.25 | 10.37 | 0.24 |
| twice, Pocket Tool | 2.21 | 10.41 | 0.23 |

Twice saves a little health, and a second look comes in a quarter of fights. The look only puts the best card on
top and the leaf does not value it, so this reads the card weakly: the open item is in section 19.

### 17.7 What it cannot say

- Its numbers are the sim's scale, tuned so the never player wins about a quarter of runs; they are not T4's.
- One deck an act for the parties; the parties' reading is what the searching player did, not what a person feels.
- The search sees the next card of a draw; it never hides the Forewarned's intent from itself, so the hidden turns
  count only turns with no trick.
- The sample pool is 34 cards and a third of them are spin or Rails: a real pool spreads wider, which will lower
  the field's 720s.
- The bowl is the only spot lean simulated; the not-simulated cards and parts are designed, not measured.
- The sim takes the bill at the Rest, before the Rest's heal; the design takes it at the next fight's first turn, after
  the heal, so a Rest's heal near full health is capped a little more in the design.
- No person played it.

## 18. The owner's rows and the lines this stage carries

| Row | How this draft meets it |
|---|---|
| L13-story, L13-style | Built on the story's synthesis and bible and the kept style; the built things and places are the story's (14.1) |
| L17 | One defining mechanic, the line, before any content: T4 builds from it |
| L5, L80 | The reference's turn read for why attack and block are split (section 1); delve's fifteen deckbuilders and the research's twelve skating games read through the research; reasons cited, numbers not taken |
| L21 | Spinner Wheels, Long Wax, Soft Bushings, Revert Plate, Stick It (10.4) |
| L25 | Three archetypes, Spin, Grind, Dark (10) |
| L26 | Plan the Line and the Pocket Tool pay a second look; measured weak (17.6), open |
| L27 | Six statuses, each applied and read (7) |
| L28 | Varial and Mixed Bag pay for variety (10.4) |
| L75 | Nothing counts down: a ride lasts one foe turn, a debt lands after a Rest or at a fall, the bosses ramp by round, the sand is the lord's intent |
| L76 | A fight ends when the last foe falls; no bonus for lingering or for fighting everything (2.8) |
| L133, P1 | Every route snowballs; each payoff keeps its own steep cost (10) |
| P17 | The report ends with what was done and what is open |
| B5.14-office | Rest and Shop are stops of every page, each in place of a fight, the same in every act; row 8 all Rest (14.3) |
| B5.25-kind | Skating's verbs (tricks, lines, landings, bails, spins, grinds, manuals, Rails); the run is the kind's map of spots |
| B1.4-risk-relics | Old Bearing, Black Griptape, Hip Pads, Signed Waiver (10.4) |
| B5.16-own-turn | The turn banks and lands after the foes; the copy checks (16) |
| B5.23-hidden | The Forewarned only, answered by an order of play (12) |
| B5.24-routes | Three arranged scalers, none at its height alone or among random cards save Grind at a Rail spot (17.3) |
| LN74 | Each boss threatens from his first turn and ramps; a first-turn kill is allowed (6) |
| LN75, LN77 | The starter is weak and kindless; growing pays; Manuals lessen a big deck's cost |
| LN85, LN86 | Weak findings come with a theory to test (section 19) |
| LN88 | Every sample card does something in its slot; Wind Up and Plan the Line cost 0 |
| LN90 | The searching player spends its Push and plays its plain plays (17.1) |
| LN137 | Each route's late decisions (10) |
| LN139 | Gifts keep no place and pay the steepest, recurring price (10.5) |
| LN141 | Feeble and Into the Dark named and measured as scalers (10.5) |
| LN154 | Landing short is always there (11) |
| LN172, LN174 | Section 3 |
| LN177 | Section 8: spin, Rails, cracks over the floors |
| LN180 | Section 11 and 17.5 |
| LN238 | Synergies left unsaid (10.5) |
| LN258 | She skates: every verb is a trick, every place a spot |
| LN259 | The Levy and the Licensed take coin; the Pay Wagon's strongbox |
| LN260 | The Greedyguts bite and put her in the pot; the Cook |
| LN261 | The Attendants rope Rails off; the lord fills the pool and the floor wakes |
| LN262 | Chosen at the stash and every Rest; every crack is billed after every Rest until a 720 |
| LN263 | A landed 720 lets a debt go |
| LN264 | The owner's line, built first exactly as given (the bible's `gods/let-off`), and `trick: 720` with a dated comment |
| LN266, LN274 | No name or design of the theme's setting; every name is the story's |
| LN273 | Fifteen parties, each with its own verb (5); 10 of 15 ask differently in the sim (17.4) |
| LN296 | Not met for the gods with spin: open item 1 |
| LN297 | No scaler counts a starter card |
| LN315 | The five readings (17.4), on a player first shown to spend its Push |

## 19. Left open, worst first

1. **The gods with spin make plain fights a cruise (LN296, worst 3).** Once a run that takes every gift holds six
   spin cards, 77% to 87% of its plain fights end in two turns or fewer. Theory: a let-off gift is free for ever, and
   Speed, Luck and Nerve stack on every later fight with no place held (LN139). Test: offer once an act, not at every
   Rest; or bill a let-off gift's crack again when she bails (a fall still costs) and read the share again.
2. **Five parties differ only in numbers (LN273, LN315, worst 2).** The Levy, the Provosts, the Sisters, the Wrights
   and the Teeming have verbs a careful player never meets. Theory: each punishes a play the player can skip at no
   cost. Test: give each a verb that acts every time (the Levy's shake-down on any hit, the bell on any trick going
   down, the Teeming chewing Cover where there are no Rails) and read the party table again.
3. **The field lands too many 720s (LN263, worst 2).** 0.19 of fights across random drafting, against "if you can do
   a 720". Theory: the sample pool is a third spin, and the bowl adds a free half-turn. Test: a pool at A3's spread and
   the bowl's half-turn only on a line already spinning.
4. **The second look pays too little (L26, worst 2).** Theory: the sim's look only orders the top card and the leaf
   does not value it. Test: a second look that draws 2, and a leaf that prices the next hand.
5. **Grind among random cards at a Rail spot sits on the growth line (B5.24, worst 1).** The spot is a partner;
   read random hands at every shape.
6. **Core has no verb to lower max health in a fight (worst 1).** `T3-max-health-bill` (15.3), for T4 to file if this
   draft is taken.
7. **Debts land almost only at Rests.** A searching player bails 0.02 to 0.11 times a fight, so the Bailiff is a
   rare cost; a person will fall more. Read on recorded human runs at A2.

## 20. Decisions this draft made where the owner could have been asked

| Decision | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A riding line lands after the foes' turn | Land at the turn's end, ride as a bonus | The first form makes the bail every turn's question and the turn the game's own; the second is the reference's turn with an optional gamble | `line`'s `endTurn`: make `short` land in full and drop the half |
| A bail is a hit bigger than the Cover she ended with | Any damage past Cover | With any damage, the searching player landed short 7 of 8 times and multi-foe fights could not be ridden (the notes' probe) | `beforeBlock`: compare damage past Cover with 0 |
| Landing short lands half | A tax in Push, or losing only the spin | Half makes riding the default and short a real tool (riding 3 to 1 in 17.2) | `tuning.shortShare` |
| The gods' price is 10 max health a crack after every Rest, until a 720 | A one-time price | A one-time price made the power free: "always" 71% against never 10% as a Bailiff, 44% against 1% as max health once (the notes' probes); recurring, "dark" 2.5% against never 27.5% (17.4) | `gods`' tuning: bill once and clear the crack |
| A bail while owing brings a Bailiff who does not clear the crack | Beating him pays the debt | A debt paid by a beatable foe was cheap (the notes' first probe) | `gods`: clear the crack when its Bailiff falls |
| A 720 spends its spin; kept spin alone does not land | Spin carried up to a 720 every line | Kept spin landed a 720 every turn with no new trick: in a 40-run probe 748 of the 720s held no Air at all, and Spinner Wheels read 29.16 times the starter (`first-pass/analysis.txt`; the notes) | `line`: let a 720 keep its spin |
| Fixes add bank, never spin | Fixed Airs turn more | A fixed Air that turns more makes a 720 from one fixed card and one modifier, so the 720 would stop asking for a hand of Airs (a design reason; the probe moved 0.58 to 0.53 720s a fight) | the cards' fixed faces |
| Fifteen parties' verbs as listed | Fewer parties, or verbs in numbers only | LN273; the story's wants | T4's enemy table |
| No pursuit gap and no places for ground | The research's K9 and K10 at M | Rails as one count carry the collector's want; parties chase by verbs | Add a module gap or places |

