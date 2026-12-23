# Pelagic mechanic, draft-1: Eat

Stage T3, round r1, seat draft-1. Written blind. One design, committed.

Inputs: the story (`docs/yard/pelagic/story/synthesis.md`, `yard/games/pelagic/bible/story.ts`), the look
(`run/results/T6/r1/p0/synthesis.md`), the research (`docs/yard/pelagic/research/research.md`, `engine-costs.md`,
`mana.md`, `what-binds.md`), the contract (`docs/yard/harness/X4-contract.md`), the share floors
(`docs/yard/research/reference-mechanic-share.md`), the late notes LN2001 to LN2057. Numbers marked "sim" come from
this draft's throwaway simulation (section 20); they compare readings and are no target. Card names are working
names: T4 runs them through the story's names check.

## 0. On one page

- **The fight is Magic's.** Sources and spells in one deck, one source laid a turn, mana in three colours that empties
  at the turn's end, followers that stay, strikers and guards, damage that wears off at the turn's end.
- **The defining mechanic is Eat.** Down here whatever kills, eats: a creature that kills another in a fight takes a
  fed mark (+1 bite, +1 body) for the rest of the fight, on either side. So every strike and every guard decides who
  gets fed. What dies uneaten falls to the Floor, and grazers eat from the Floor.
- **The hunter.** Each fight is against one hunter and the followers it calls. The hunter grows by eating, bites
  through a guard's body, and feeds on its own when no follower of the gang struck it that turn (hunger). The fight is
  won when the hunter falls.
- **Scarce in a turn:** a ready follower. Each can strike the hunter or stand guard against one shown attack, never
  both, and whatever kills, eats.
- **Risk module: Murk.** Ink tricks pay now (strikers unseen, a strike stopped, two cards drawn); each one leaves Murk,
  and next turn one shown intent is hidden for each Murk. Lamps clear it.
- **Routes.** Glow, a lone champion fed by lures (Cookiecutter). Heat, shells that eat what attacks them and share it
  (Yeti Crab). Drift, the Floor eaten by grazers (Bone Eater). Joiners bind each pair.
- **Engine.** Fits the contract with module work and two small core asks (rewards weighted by colour, a hand kept
  between turns). The foe with shown intents is the one to build; the foe with a deck is designed for T5's probe.
- **Sim verdict.** The three players separate (random 0 to 24% won, greedy 61 to 100%, search 50 to 100%). Hunger
  makes waiting lose (the never-strike line wins 3% of Act 1 hard fights, 94% with hunger off). The Heat route breaks
  a little once arranged; Glow and Drift do not yet (section 10 and section 22).

## 1. What is scarce, in one sentence

**A ready follower: each can strike the hunter or stand guard against one shown attack, never both, and whatever
kills, eats, so where each one stands decides who grows.**

Mana is the second limit, as in Magic: one source a turn, so the curve decides what joins when.

## 2. The defining mechanic in one sentence (L17, LN2057a)

**Down here whatever kills, eats: a creature that kills another in a fight grows on it for the rest of the fight, so
every strike and every guard decides who gets fed.**

That is what a descent alone against the deep adds to Magic's turn. Magic's combat asks "does this trade?". Pelagic's
asks "who eats?". A guard that kills and lives comes out bigger. A chump guard feeds the hunter. A trade feeds no one
and drops two bodies on the Floor. The deep's law in the story ("being eaten is the deep's whole law") is the rule.

Why it is no other game's turn (B5.16-own-turn):

| Game | Its turn | What Pelagic does not take |
|---|---|---|
| Slay the Spire | Energy that refills, a hand of five thrown away each turn, block that fades, one-shot cards | Pelagic's mana comes from sources laid one a turn; followers stay; the hand is kept; nothing grows by playing cards |
| The King Below | A row laid again every turn that fires in order by itself | Nothing fires by itself; every strike and guard is named by the player |
| Last Train | Cars coupled in order, each acting on the next | No order of play pays; a follower's worth is what it has eaten |
| Only Skating | A line drawn through the turn, decided at its end | The fight is decided over turns by strikes and guards |
| Beast and Everybody Back In | Foes caged on a board | Foes are fought and eaten, never caged |
| Mothlight | A turn that grows from the board itself | Growth comes only from kills, grazing and the cards that feed them |
| Her Mark | A diver who shields | Guards stand against one shown attack and are eaten if they lose |
| Magic | Combat trades; +1/+1 counters exist on some cards | Growth by killing is the rule for every creature on both sides, for the fight, with the Floor beneath |

## 3. The turn

### 3.1 The player's turn

1. **Ready.** Followers and sources ready. Damage from last turn is gone. Grazers eat from the Floor (Graze).
2. **Draw one.** None on the first turn. The opening hand is 7, dealt fair: of two shuffles, the one whose source count
   is nearest the deck's share (`init` orders the draw pile, never changes it). There is no mulligan.
3. **Lay one source.** Sources stand at the left as marks (the T6 look). Each gives one mana of its colour a turn.
4. **Play.** Followers and tricks, paid from the pool. A follower that joined this turn is **fresh**: it cannot
   strike, and it can guard. Maren's **Arm**: pay 2, once a turn, 1 damage to any foe.
5. **End the turn.** The whole combat is the end-turn payload: the strikers, and each guard named against one shown
   attack. Strikers go **dim** (Magic's tapped) and cannot guard. Mana left empties.

### 3.2 Combat

- **Strikers against the hunter.** Each foe follower that shows **Guard** blocks by a shown rule: it takes the striker
  it can kill and outlive, else one it can outlive, else one it trades with, and it throws itself in front only when
  the hunter would fall. A striker no one guards hits the hunter.
- **Damage.** Quick creatures deal theirs first; then all the rest at once. Sting kills with any damage. A Shell that
  guards deals damage equal to its body.
- **Eat.** A creature that kills another and lives eats it: one fed mark. A creature killed by several is eaten by
  the one that dealt it most, if that one lives. What dies uneaten (a trade, a trick, the Arm) falls to the Floor.
- **The hunter eats messily.** What the hunter eats also drops a scrap to the Floor: what falls from every meal
  above, which is what the Drift colour is.

### 3.3 The foe's turn

- **Shown intents.** Each foe follower shows **Strike** or **Guard** for the coming turn (Magic's attack-or-block, made
  plain). The hunter shows one act: **Bite N**, **Call** (a new follower), **Rally** (every follower takes a fed mark),
  **Circle** (a fed mark, and it parries the biggest open striker), **Beckon N** (it fights your biggest follower),
  **Slash N** (a blow at your biggest follower past every guard), **Swallow** (eats your smallest follower), **Sting N**.
  A shown bite counts the hunter's fed marks.
- **The hunter bites through.** What its guards' bodies do not stop reaches the gang's health. Without this, a
  fresh chump guard each turn makes the hunter's growth meaningless (the sim's first Broadbill fights cost 4 health in
  17 turns).
- **Hunger (LN180).** A hunter that no follower struck this turn takes a fed mark before it acts. The screen says it
  beside the hunter: "+1 if no one strikes it."
- **The gang opens on guard.** On the fight's first turn every foe follower shows Guard: the deep wakes as the gang
  arrives with no source laid.
- **The fight ends** when the hunter falls (`fellToWin`). Its followers need not fall (L76): staying to kill them
  earns nothing, and hunger makes it cost.

### 3.4 Words

| Magic's rule | Pelagic's word | Note |
|---|---|---|
| land | source | Glow, Drift, Heat; duals Seep, Vent Mouth, Lit Vent |
| creature | follower | power and toughness are **bite** and **body** |
| instant or sorcery | trick | played in your turn only (no window in the foe's turn: core L, section 17) |
| attack, block | **strike**, **guard** | a guard is a line from guard to attacker in the T6 look |
| tapped | **dim** | "rest" is the map's stop, so not that |
| summoning sickness | **fresh** | |
| +1/+1 counter | **fed mark** | from eating, grazing and a few cards; gone at the fight's end (but see Grows) |
| graveyard | discard pile; the **Floor** is a count, not a zone | |
| first strike | **Quick** | |
| deathtouch | **Sting** | |
| unblockable but by some | **Unseen**; only a **Lamp** guards against it | |
| scry and mill | **Sound N**: look at the top N, put any on the Floor, the rest back in any order | Each Sound after the first in a turn sees one more (L26) |
| fight | **Beckon**: a foe follower and yours fight; Quick counts; the killer eats | |
| trample | the hunter **bites through** | hunters only |
| (none) | **Graze N**, **Shell**, **Jet**, **Mouthful**, **Grows**, **Ink** | Pelagic's own |

Every one of these is a keyword with a popout and a wiki page (LN2011, LN2032, LN2039, LN2046).

### 3.5 The hand

The hand is kept between turns. It holds one card per arm of Maren's: 8, and 7 after Glim takes one (the story's
loss, felt in play). A draw past the cap is refused (`economy.handCap`). Core today discards the hand at the turn's
end; keeping it is a small core change or a static (section 17).

## 4. Every count on the screen (LN172, LN174)

| Count | What raises it | What spends it | What it does | The player's sentence | The decision only it asks |
|---|---|---|---|---|---|
| Health (the gang's) | Squat Lobster's eat, a little healing between fights | Unguarded strikes, bites through, Sting | At 0 the run ends | "That's me; don't let things through." | How much to let through to keep a guard alive |
| The hunter's life | nothing | Strikes, guards that wound it, the Arm, Beak, Gorge, Bone Garden, Eruption, Jet | At 0 the fight is won | "Kill the big one and it's over." | Whether to race it or hold |
| Mana, by colour | Sources, one laid a turn; Change Colour | Paying costs; empties at the turn's end | Casts | "Glow, Glow, Heat: I can cast the crab." | What joins now and what waits |
| Fed marks (on each creature, both sides) | Eating a kill; grazing; Warm Up; Rally (foes); hunger (the hunter) | Nothing; gone at the fight's end | +1 bite, +1 body each | "It ate, so it's bigger." | Who stands where, so the right side eats |
| The Floor | What dies uneaten; the hunter's scraps; Sound; Let Go; Sea Pig | Graze, Settle, Gulper Eel, Bone Garden | Food for grazers; a number Bone Garden turns to damage; Brittle Star's bite | "Everything that dies ends up down there, and my grazers eat it." | Whether to trade now to feed the Floor later |
| Murk | Each ink trick (+1) | Lamps (Lanternfish, Dazzle, Lit Grazer, Warm Lantern); clears itself at the turn's start | Hides one shown intent each, next turn | "Ink now, can't see them next turn." | How much sight to sell for a trick |
| Kept marks (Grows, on a card between fights) | A Grows follower that ate and stands at the fight's end: +1, to a cap | Nothing | The card starts each fight with them | "My Bone Eater keeps getting bigger." | Whether to keep the scaler alive to the end |
| Cards in hand, of arms | Draws | Plays | Draws past it are refused | "I've only got so many arms." | What to hold for later |

No two counts do one job. Fed marks are a creature's size this fight; kept marks are a card's size across fights; the
Floor is shared food; Murk is the price of a trick in sight. Hunger is not a count: it is fed marks on the hunter, and
the screen shows it as one.

No count pays only at one far number. Every fed mark is +1/+1 at once; every point of Floor is a bite for a grazer
next turn; every Murk hides one intent.

## 5. Waiting costs more the longer it lasts (LN180)

The safest slow line is to never strike: guard every shown attack, chip with the Arm and tricks. Its cost is hunger:
the hunter takes a fed mark every turn no follower strikes it, so it bites harder and through more each turn.

| Line (sim, dev / confirm) | Won | Health lost when won | Hunger marks a fight |
|---|---|---|---|
| Never strike, starter, Act 1 hard fights | 3 / 3% | 48 / 48 | 10.5 |
| Never strike, same, hunger off | 94 / 96% | 33 / 33 | 0 |
| Search, same | 100 / 99% | 20 / 20 | 2.9 |
| Never strike, starter, Broadbill | 0 / 0% | - | 11.7 |
| Never strike, Heat deck, Act 2 fights | 66 / 56% | 28 / 31 | 10.4 |
| Search, Heat deck, Act 2 fights | 89 / 83% | 16 / 17 | 5.3 |

The Heat deck's never-strike line still wins most fights: shells deal their body when they guard (LN141's defence
into offence). It pays for it in health and time. T5 measures it as carefully as a scaler.

## 6. Every fight ends (LN154)

- **The Arm.** Maren always holds it: pay 2, 1 damage to any foe, once a turn. No state of a foe stops it.
- **Hunger and bite-through push every fight to an end.** A fight cannot sit still: the hunter grows each turn it is
  not struck, and its bite reaches health through any guard.
- **No foe heals or undoes damage**; damage wearing off at the turn's end is the same for both sides.
- **No player state stops the foes' threat for free.** Hold stops one follower one turn; Blot stops one strike and
  costs Murk.
- Sim: 0 fights of 24,240 stalled at the 30-turn cap.

## 7. Hidden intent, and the answer the player sees (B5.23-hidden)

Intent is hidden in two places only, each with an answer the player can see and choose:

1. **Murk**, the player's own choice. Each ink trick hides one shown intent next turn (the hunter's first, then the
   biggest follower's). Answers: don't ink; play a Lamp that clears Murk (Lanternfish, Dazzle, Lit Grazer, Warm
   Lantern); hold the keepsake Lantern Lure (one intent is never hidden).
2. **Auntie Glim's light.** Every other turn her own light hides her act, unless a follower with **Lamp** stands on
   the gang's side. The fight's first picture shows her light, and the popout on her says it.

A searching player plans a hidden intent as its worst case (sim `pessimise`).

## 8. The risk module: Murk

- **What it is.** Ink tricks give their upside now: Ink Cloud (your strikers are Unseen this turn), Blot (one shown
  strike does not come), Ink Jet (draw 2), Inkling (a follower that inks as it joins). Each adds Murk 1. At the next
  turn's start Murk hides one intent each, then clears.
- **Its upside and its cost are the player's.** The trick is worth it when the hidden intent would not change the
  plan, and costly when it would.
- **B1.4-risk-relics.** Squid Beak (the first ink each fight makes no Murk), Ink Sac (Unseen strikers +1 bite), Lantern
  Lure (one intent is never hidden), Glim's light (a boss keepsake: Murk never hides the hunter).
- **Payer.** Shadow Eel (a follower Unseen while Murk is 1 or more).
- **L62.** Murk writes only its own state (the Murk count and what it hides). An ink card carries two card operations:
  `{op: "mech", id: "murk", ev: "ink", n: 1}` to Murk, and its upside (`unseen`, `blot`, a draw) to Eat or the chassis.
  Lamps carry `{op: "mech", id: "murk", ev: "clear"}`. Murk's `intentHidden` reads its own state, and reads Eat's
  public board only to see a Lamp for Glim. It never writes Eat's state, so the comparison L62 runs holds.
- **Sim.** The searching player makes 0 to 0.2 Murk a fight; the random player 0.4 to 1.1. The search
  treats every hidden intent as its worst, so it rarely buys a trick with sight. Open (section 22).

## 9. Growth systems (L9), and how they multiply

| System | What grows | What it multiplies |
|---|---|---|
| **G1 Fed marks** (in a fight) | Each creature's bite and body, per kill | A fed follower kills more, so it eats more; a fed hunter bites through more |
| **G2 The Floor** (in a fight) | Food that every uneaten death and every scrap adds | Grazers turn it into fed marks (G1); Bone Garden turns it into damage |
| **G3 Shells that share** (in a fight) | Every shell's marks when one shell eats (Yeti Crab) | Multiplies G1 by the count of shells |
| **G4 Grows** (across fights) | A scaler's kept marks, +1 a fight it eats and lives, to a cap | Starts G1 higher each fight, so the scaler eats sooner |
| **G5 The deck** (across the run) | Makers and payers taken; sources set by the button | Raises how often G1 to G3 fire |
| **G6 Keepsakes** (across the run) | Shark Tooth, Cutter's Tooth, Warm Stone, Glass Bottle and more | Each starts a count or doubles an eat |
| **G7 Practise** (Rest) | A card a tier up | Raises a maker or payer |

They multiply: a Glass Bottle (G6) puts 3 on the Floor (G2) at the fight's start; Bone Eater grazes it into fed marks
(G1), keeps one of them (G4), and the next fight starts bigger. A Warm Stone (G6) warms the biggest shell each turn,
which a Yeti Crab shares to every shell (G3), and each shell then deals its body as it guards.

## 10. Routes (L25, P1, LN137, LN297)

Each route's scaler counts something the deck must go out of its way to have (LN297): eats by one champion, shells,
the Floor. The starter holds none of them.

### 10.1 Glow: the lone champion (lure)

- **Scaler.** Cookiecutter (2 + Glow, 2/2, Quick, Mouthful, Grows): +1 bite for each fed mark, so each eat is +2 bite.
  **Mouthful**: when it hits the hunter, it takes a bite and eats. So a lone hunter can be eaten from.
- **What the player arranges.** Clear its way to the hunter and feed it fights it wins: Beckon (it fights the foe
  follower you choose), Lightshow (Beckon, again if it ate), Dazzle (no foe guards this turn), Comb Jelly (+1 bite to
  Quick followers), Ink Cloud (strikers Unseen), Sailfish and Dragonfish (Quick, readied or drawing when they eat).
- **Cash-in.** Gorge: a follower goes dim and deals its bite to the hunter.
- **The break.** Unguarded every turn, Cookiecutter's bite climbs 2, 4, 6, 8: damage that grows each turn.
- **Its cost (P1).** One body holds the route. Beckon into a bigger foe feeds the foe; the hunter beckons and slashes
  the biggest follower.
- **Decisions late (LN137).** Which fight to beckon, when to cash in, when to ink and lose sight.
- **Keepsake.** Cutter's Tooth: every Quick follower has Mouthful.

### 10.2 Heat: shells that hold (shell)

- **Scaler.** Yeti Crab (3 + Heat Heat, 3/6, Shell, Grows): when a shell of yours eats, every other shell takes a fed
  mark.
- **What the player arranges.** Shells, and attacks for them to eat: Bait (foe guards turn to Strike this turn),
  Scaly Snail, Squat Lobster (heals 2 when it eats), Tube Worm, Vent Shrimp, Warm Up (a fed mark with no kill).
- **Cash-in.** Hot Jet (a follower deals damage equal to its body and goes dim); Eruption (the biggest body as damage
  to the hunter).
- **The break.** Every attack into the wall feeds every shell; the wall's body becomes damage.
- **Its cost.** It wins slowly, and the hunter's hunger and bite-through grow while it waits (section 5). Bait makes
  every foe strike at once.
- **Keepsake.** Warm Stone: at your turn's start the biggest shell is warmed, as if it ate.

### 10.3 Drift: what settles grows (floor)

- **Scaler.** Bone Eater (3 + Drift, 3/4, Graze 2, Grows): eats 2 from the Floor each turn.
- **What the player arranges.** Fill the Floor and eat it: Flake Fall (Sound 3), Deep Sound (Sound 2, draw 1), Let Go
  (put a follower of yours on the Floor, one more beside it, draw 2), Sea Pig (falls as two), Settle (each follower
  eats one from the Floor), Gulper Eel (eats 3 as it joins), Rattail and Sea Cucumber (Graze).
- **Cash-in.** Bone Garden: damage to the hunter equal to the Floor; the Floor empties.
- **The break.** A full Floor makes every grazer bigger each turn and Bone Garden a finisher.
- **Its cost.** The Floor is shared: foe grazers (scavengers) eat it too, and Bone Garden empties it.
- **Keepsakes.** Glass Bottle (the Floor starts at 3), Smooth Stone (grazers graze 1 more), Bone Bell (when the Floor
  reaches 6, draw 1).

### 10.4 Joiners (LN2014), variety (L28), constraints lifted (L21)

- Lit Grazer (Glow + Drift, 2/2, Lamp, Graze), Bone Worm (Drift + Heat, 1/3, Shell, Graze), Warm Lantern (Glow + Heat,
  2/3, Quick, Shell, Lamp). Dual sources Seep, Vent Mouth, Lit Vent.
- Rainbow Wrasse (2, 1/1): +1/+1 for each colour among your followers (L28's pay for variety).
- L21: Big Mouth (a guard eats even when the attacker lives), Frenzy (every eat is two marks, for both sides: P1's
  steep cost), Change Colour (2 mana of any colours).

### 10.5 Buffs and debuffs (L27)

| Status | Applied by | Read by |
|---|---|---|
| Fed mark | eating, Graze, Settle, Warm Up, Rally | Cookiecutter, Yeti Crab, Gorge, Eruption, Hot Jet |
| Quick | Firefly Squid, Sailfish, Dragonfish, Cookiecutter, Warm Lantern; foes' long teeth | Comb Jelly, Cutter's Tooth, Sharp Shell |
| Unseen | Hatchetfish, Ink Cloud, Shadow Eel; foes' dragonfish | Lamps; Ink Sac |
| Shell | Heat's followers | Yeti Crab, Warm Stone, Eruption |
| Dim | striking, Jet, Gorge | Sailfish (readies) |
| Held | Hold, Flashlight Fish | (the held foe neither strikes nor guards) |
| Murk | ink | Lamps, Shadow Eel, Squid Beak, Lantern Lure |

## 11. Core mechanics (LN177)

Three core mechanics: **Eat** (fed marks), **the Floor**, **Murk**. Counted on the sample pool of 53 spells and 15
keepsakes (section 12), against the floors of `docs/yard/research/reference-mechanic-share.md`.

| Mechanic | Strict (makes or pays) | Wide (with bears and leans) | Keepsakes (makes or pays) |
|---|---|---|---|
| Eat | 14 of 53 (26.4%) | 26 (49.1%) | 6 (5) |
| The Floor | 14 (26.4%) | 14 (26.4%) | 3 (3) |
| Murk | 9 (17.0%) | 9 (17.0%) | 4 (4) |
| All three, a card once | 34 (64.2%) | 43 (81.1%) | |

Each clears its floor (strict at least 6.7% and 5 cards, wide at least 12%, 3 keepsakes with one own that makes or
pays; all core together strict 14.7%, wide 24%). Makers of different shapes, and the cards that pay, multiply,
convert and cash in:

| Mechanic | Makers | Payers | Multipliers | Converters | Cash-ins |
|---|---|---|---|---|---|
| Eat | Beckon (a fight), Bait (attacks come to you), Hot Jet (a kill from range), Warm Up (no kill), Mouthful (a hit) | Dragonfish (draw), Sailfish (ready), Squat Lobster (heal), Cookiecutter (bite) | Yeti Crab (share), Frenzy, Shark Tooth | Settle and Gulper Eel (Floor into marks) | Gorge, Eruption, Hot Jet |
| Floor | Flake Fall, Deep Sound, Let Go, Sea Pig, Whisk, every trade, the hunter's scraps | grazers, Brittle Star | Glass Bottle, Smooth Stone | Settle, Gulper Eel | Bone Garden |
| Murk | Ink Cloud, Blot, Ink Jet, Inkling | Shadow Eel, Ink Sac | Squid Beak (one free) | Lanternfish, Dazzle (clear it for an effect) | (none: Murk is a price) |

LN2013: each read mechanic has common makers. Eat: Beckon, Hot Jet. Floor: Flake Fall, Let Go, Sea Pig, Whisk. Murk:
Ink Cloud (starter), Blot, Inkling.

## 12. Cards and keepsakes (sample pool)

Costs are written "generic + colours". The sim holds every card but Inkling and Shadow Eel. Rarity: c, u, r.

| Card | Colour | Cost | Kind | Bite/body | Text |
|---|---|---|---|---|---|
| Whisk | Glow | Glow | follower, starter | 1/1 | Joins: Sound 1 |
| Bosun | Glow | 2 + Glow | follower, starter | 2/3 | |
| Snapper (x2) | Glow | 1 + Glow | follower, starter | 2/1 | |
| Moray (x2) | Glow | 1 + Glow | follower, starter | 1/3 | |
| Beak (x2) | Maren's | 2 | trick, starter | | 2 damage to a foe |
| Ink Cloud | Maren's | 1 | trick, starter | | Ink. Your strikers are Unseen this turn |
| Ink Jet (u) | Maren's | 2 | trick | | Ink. Draw 2 |
| Blot (c) | Maren's | 1 | trick | | Ink. One shown strike does not come |
| Inkling (c) | Maren's | 1 | follower | 1/1 | Joins: ink |
| Shadow Eel (u) | Maren's | 2 | follower | 2/2 | Unseen while Murk is 1 or more |
| Hold (c) | Maren's | 2 | trick | | A foe follower neither strikes nor guards this turn |
| Squeeze (c) | Maren's | 1 | trick | | A follower of yours cannot be guarded against this turn |
| Change Colour (u) | Maren's | 0 | trick | | 2 mana of any colours |
| Lanternfish (c) | Glow | Glow | follower | 1/1 | Lamp. Joins: Murk -1 |
| Hatchetfish (c) | Glow | 1 + Glow | follower | 1/2 | Unseen |
| Firefly Squid (c) | Glow | 1 + Glow | follower | 2/1 | Quick |
| Flashlight Fish (c) | Glow | 2 + Glow | follower | 2/2 | Lamp. Joins: hold the biggest foe guard |
| Beckon (c) | Glow | Glow | trick | | A foe follower and yours fight |
| Dazzle (c) | Glow | 1 + Glow | trick | | No foe guards this turn. Murk -1 |
| Dragonfish (u) | Glow | 2 + Glow | follower | 2/3 | Quick, Lamp. When it eats, draw 1 |
| Sailfish (u) | Glow | 3 + Glow | follower | 3/2 | Quick. When it eats, it readies |
| Comb Jelly (u) | Glow | 1 + Glow | follower | 0/3 | Lamp. Your Quick followers +1 bite |
| Lightshow (u) | Glow | 2 + Glow | trick | | Beckon; if yours ate, Beckon again with the smallest foe |
| Cookiecutter (r) | Glow | 2 + Glow | follower | 2/2 | Quick, Mouthful, Grows. +1 bite per fed mark |
| Gorge (r) | Glow | 2 + Glow | trick | | A ready follower goes dim and deals its bite to the hunter |
| Sea Cucumber (c) | Drift | Drift | follower | 0/3 | Graze |
| Rattail (c) | Drift | 1 + Drift | follower | 2/2 | Graze |
| Flake Fall (c) | Drift | Drift | trick | | Sound 3 |
| Let Go (c) | Drift | Drift | trick | | Put a follower of yours on the Floor and one more; draw 2 |
| Sea Pig (c) | Drift | 1 + Drift | follower | 1/2 | When it falls, the Floor takes one more |
| Gulper Eel (u) | Drift | 2 + Drift | follower | 2/3 | Joins: eats 3 from the Floor |
| Settle (u) | Drift | 1 + Drift | trick | | Each follower of yours eats 1 from the Floor |
| Deep Sound (u) | Drift | 1 + Drift | trick | | Sound 2, draw 1 |
| Brittle Star (u) | Drift | 1 + Drift | follower | 1/3 | +1 bite per 2 on the Floor, at most +4 |
| Bone Eater (r) | Drift | 3 + Drift | follower | 3/4 | Graze 2, Grows |
| Bone Garden (r) | Drift | 2 + Drift | trick | | Damage to the hunter equal to the Floor; the Floor empties |
| Hairy Crab (c) | Heat | 1 + Heat | follower | 1/4 | |
| Vent Shrimp (c) | Heat | Heat | follower | 1/2 | Shell |
| Tube Worm (c) | Heat | 2 + Heat | follower | 0/5 | Shell |
| Hot Jet (c) | Heat | 1 + Heat | trick | | Jet: a ready follower deals damage equal to its body to a foe and goes dim |
| Scaly Snail (c) | Heat | 2 + Heat | follower | 2/4 | Shell |
| Bait (u) | Heat | Heat | trick | | Every foe guard strikes this turn instead |
| Squat Lobster (u) | Heat | 2 + Heat | follower | 2/5 | Shell. When it eats, heal 2 |
| Warm Up (u) | Heat | 1 + Heat | trick | | A follower takes a fed mark |
| Yeti Crab (r) | Heat | 3 + Heat Heat | follower | 3/6 | Shell, Grows. When a shell eats, every other shell takes a fed mark |
| Eruption (r) | Heat | 3 + Heat | trick | | Your biggest body, as damage to the hunter |
| Lit Grazer (u) | Glow Drift | Glow + Drift | follower | 2/2 | Lamp, Graze |
| Bone Worm (u) | Drift Heat | Drift + Heat | follower | 1/3 | Shell, Graze |
| Warm Lantern (u) | Glow Heat | 1 + Glow + Heat | follower | 2/3 | Quick, Shell, Lamp |
| Rainbow Wrasse (u) | Maren's | 2 | follower | 1/1 | +1/+1 per colour among your followers |
| Seep, Vent Mouth, Lit Vent (u) | two colours | | source | | Either colour |

| Keepsake | Does | Mechanic |
|---|---|---|
| Shark Tooth | A follower's first eat each fight is two marks | Eat, pays |
| Cutter's Tooth | Every Quick follower has Mouthful | Eat, makes |
| Warm Stone | Your biggest shell is warmed each turn, as if it ate | Eat, makes |
| Big Mouth | A guard eats even when the attacker lives (L21) | Eat, makes |
| Frenzy | Every eat is two marks, for both sides (P1) | Eat |
| Broadbill's bill chip (boss) | Your first striker each fight has Quick | Eat, leans |
| Glass Bottle | The Floor starts each fight at 3 | Floor, makes |
| Smooth Stone | Grazers graze 1 more | Floor, pays |
| Bone Bell | When the Floor reaches 6, draw 1 | Floor |
| Squid Beak | The first ink each fight makes no Murk | Murk |
| Ink Sac | Unseen strikers +1 bite | Murk, pays |
| Lantern Lure | One intent is never hidden | Murk |
| Glim's light (boss) | Murk never hides the hunter | Murk |
| Comb of light | Once a fight, a source gives any colour | mana |
| Sharp Shell | Quick followers +1 bite | Quick |

No keepsake from Carmine: the run ends at him (LN2042).

## 13. Starter, the mana button, rewards

- **Starter (LN2004, LN77).** 6 Glow sources and 9 spells: Whisk, Bosun, 2 Snapper, 2 Moray, 2 Beak, Ink Cloud. Weak
  basic strikers and guards any deck could hold, so a card taken is better than what it sits among.
- **Basic mana (LN2005, LN2030).** Between fights, on the gang screen and on every reward screen, the player adds or
  takes out basic sources of any colour, freely.
- **The button (LN2006, LN2007, LN2030).** It sets the sources to the research's answer (`docs/yard/pelagic/research/mana/table.py answer`):
  the count from Karsten's 2022 fit at the deck's mean cost, each colour's sources from its hardest spell. Its line
  on screen, from the tool, for the sim's decks:
  - Starter: "6 sources, all Glow, for a curve of 1.9."
  - Heat deck, Act 2: "11 sources: 6 Glow, 5 Heat, for a curve of 2.3." Its second fact, when an aim is missed
    (research Q-mana-5): "Heat's one-cost spells come on time in 86 of 100 games; the aim is 90."
  - Drift deck, Act 2: "10 sources: 5 Glow, 5 Drift, for a curve of 2.0."
  The player may overrule it. The tool assumes a mulligan; Pelagic has a fair deal instead (3.1). T4 checks the
  fair deal against the tool's consistency.
- **Rewards lean to the deck's colours (LN2008, LN2031).** Each card's weight in an offer is 1 + W x (its colour's
  share of the deck's sources). W is a tuning number. No weight is ever 0. A two-colour card takes its better share.
  Core S (K10, ask `T3-reward-weight`).
- **Heat from Act 1 (LN2041).** The depth sets the foes, not the rewards: Heat cards and Heat sources are offered from
  the first fight at weight 1 or more, every Shop lists one card of each colour, and Lit Vent and Vent Mouth reach
  Heat from Glow and Drift. A player who wants Heat adds Heat sources with the button the same day.

## 14. An example fight, turn by turn

Act 2, a plain fight of the lure family (the sim's case `a2-dragon`): the hunter, a lure hunter of life 22, shows
Beckon 4, Bite 3, Call, Rally in turn. It starts with a lanternshark (3/3) and calls lanternsharks and an Unseen
dragonfish. The gang holds the Drift deck of Act 2 (26 cards; the button's 5 Glow and 5 Drift sources). Health 50.
Played by the sim's searching player, seed 1,000,004; the text is its trace in the game's words.

| Turn | The foe shows | Maren | Result |
|---|---|---|---|
| 1 | Hunter: Beckon 4. Lanternshark: Guard (the gang opens on guard) | Hand of 7: Bone Eater, Bosun, Drift, Drift, Flake Fall, Glow, Moray. Lays Drift. Nothing worth casting yet | No strike, so hunger: hunter fed 1. Beckon finds no follower |
| 2 | Bite 3 (+1 fed = 4). Lanternshark: Guard | Draws Sea Pig. Lays Drift. Casts Sea Pig (1/2). Fresh, it guards the hunter | Hunger (fed 2): the hunter bites 5, Sea Pig's body stops 2, 3 bite through: health 47. Sea Pig wounds it (21). The hunter eats Sea Pig (fed 3); its scrap falls: Floor 1 |
| 3 | Call | Draws Whisk. Lays Glow. Casts Bosun (2/3) | No strike (Bosun is fresh): fed 4. A second lanternshark comes |
| 4 | Rally. Lanternsharks: one Guard, one Strike | Lays Drift. Casts Bone Eater (3/4, Graze 2). Bosun stays back from the 3/3 guard. Bone Eater, fresh, guards the striking lanternshark | Bone Eater kills it and lives: it eats (4/5). Hunger: fed 5. Rally: the other lanternshark takes a mark (4/4) |
| 5 | Beckon 4 (9 with its marks). Lanternshark: Strike | Bone Eater grazes the Floor's 1 (5/6). Lays Glow. Casts Moray and Whisk (Sound 1). Arm: 1 to the hunter (20). Bosun strikes the hunter; Bone Eater guards the lanternshark | Bosun hits: 18. Bone Eater kills the lanternshark and eats (6/7). The hunter beckons Bone Eater: bites 9 into body 7, takes 6 back (12). It eats Bone Eater (fed 6); scrap: Floor 1 |
| 6 | Bite 3 (9 with its marks). No followers left | Casts Flake Fall (Sound 3: two cards to the Floor), then Settle: Bosun, Moray and Whisk each eat one. Arm: 11. Bosun (3/4) and Whisk (2/2) strike; Moray (2/4) guards the hunter | Strikes and Moray's wound: 4. The hunter bites 9, Moray stops 4, 5 through: health 42. It eats Moray (fed 7); scrap: Floor 1 |
| 7 | Call | Draws Moray, casts it. Arm: 3. Bosun strikes | The hunter falls. Won, health 42 |

What it shows: guards that eat and guards that feed; the hunter's growth from hunger and eating; bite-through; the
Floor filled by scraps and Sound and eaten by grazing and Settle; the Arm every turn; the fight ending on the hunter's
fall with no follower to clear.

Murk in one line: had Maren cast Ink Cloud on turn 6, Bosun and Whisk would have struck Unseen; on turn 7 the hunter's
Call would have shown as a hidden act, planned as its worst bite.

## 15. The world

### 15.1 Built things, and what is made from what was found

- **Maren's den** (Maren's own trick, 2): she builds a den of what she has found. It stands with the followers, body 2
  plus 1 for each keepsake she holds, Shell, never strikes. A built thing is not food: it never eats, is never eaten,
  and when it breaks it falls to nothing. So the keepsakes she picks up (a shell, a glass bottle, a stone, a tooth)
  become a wall in the fight: made from what was found.
- **The Ghost Net.** The net fish cut free in Act 1 come to the whale (the kit). In the fight they are followers on
  her side from the first turn.
- **The Sunken Boat.** Its hold is the eel's hard fight (story 7.5): fought at once, paying a keepsake.
- **The boss keepsakes.** Broadbill's bill chip and Glim's light are made from the bosses beaten.

### 15.2 Map rules (MapRules)

| Field | Value | Why |
|---|---|---|
| kinds | `fight` (normal), `hard` (elite), `unknown`, `treasure` (prize: one of three keepsakes, one better at a little health), `shop` (the cleaners: followers, tricks, keepsakes, one card cleaned out), `rest` (either rest or practise), `last` (the boss) | The story's seven stops (6.2) |
| rows | 11 (the story's rows 1 to 11; row 0 of the spacing is the cold open) | Story 6.3 |
| width | [3, 4] | The cold open's three fights; three or four stops a row |
| spacing.first | `fight` | Every route starts with a fight |
| spacing.beforeLast | `rest` | The row of Rests before the boss |
| spacing.from | hard 2, rest 3, shop 2, treasure 3, unknown 1 | |
| spacing.notTwice | hard, rest, shop, treasure | |
| scenes | the den (after row 0), the midpoint (row 5), the late scene (row 10) | Story 6.3 and 6.4 |
| counts | hard: least 2, most 3, ways 2; unknown: least 2, most 2; shop: 1 to 2; treasure: 1 to 2 | LN2043: two Unknown stops a page, drawn from pools of 5, 4 and 3, so even Act 3's draw is random |
| once | true | A road meets each fight once |

**A harder fight pays more.** A plain fight pays catch and one card pick of three. A hard fight pays more catch, a
pick weighted toward uncommon and rare, and a choice of two keepsakes (LN325: mostly upside, behind a hard fight). The
sim shows the cost it pays for, with the Heat deck: Act 1, 9.7 health lost plain against 18.4 hard; Act 2, 15.7
against 25.9 (won 89 against 39%); Act 3, 30.4 against 41.3 (won 46 against 5%).

### 15.3 The deeds as rules (story 7.5, LN2042)

| Deed | Rule in play | Note |
|---|---|---|
| Bring everyone through | Win with no follower of yours eaten | Changed from "every follower still on her side": a trade falls to the Floor and is not eaten. In a game of strikers and guards, a fight with no death at all is rare |
| Don't get touched | Win without losing health | Bite-through and hunger make it a real deed |
| Win in a crowd | Win with three or more followers standing | It can invite waiting to build a crowd; hunger prices that wait (L76) |

### 15.4 The kit at the whale

Each kit piece the run brings stands on Maren's side from the first turn, not fresh: the crab and the bottom's crowd
(a 3/4 Shell, fixed), the net fish (2/2), the firefly squid (2/1, Quick, Lamp), the squid left behind (3/2), the unfed
one, the sea pigs (1/3, Graze). Sim: with all five, Carmine is won 98 to 100% for 9 to 11 health; without, 2 to 27%.
That is too large a swing: T4 sizes the kit (open).

### 15.5 Bosses (LN74)

| Boss | Act | What he does from turn 1 | Sim, the act's run decks |
|---|---|---|---|
| Broadbill, a swordfish | 1 | Alone and Quick. Bite 4, Slash 4 at the biggest follower past every guard, Circle (+1 fed, and he parries the biggest open striker), Bite 5, Slash 5, Circle | Won 76 to 90%, 34 to 38 health lost, 11 to 12 turns |
| Auntie Glim, an anglerfish | 2 | Beckons the biggest follower into her jaws; calls lured fish; Rally; her light hides her act every other turn unless a Lamp stands. Whisk is in her mouth (no Whisk in this fight) | Glow 82 to 85%; Drift 48 to 54%; Heat 33 to 48%; 13 to 20 turns |
| Carmine, a squid | 3 | On the whale with his ring squid; calls, bites 7, rallies, slashes 6 | See the kit above |

## 16. The foe fork (LN2029, LN2024)

- **Shown intents (build this).** The hunter shows its next act; each follower shows Strike or Guard; its followers
  stay (K7). Core none, module M. It is the fight the sim reads above.
- **A foe with a deck (probe arm).** The hunter plays from a deck of sources and creatures; its next play is shown (the
  copy check's "next play shown" is free). Its creatures choose Strike when they outsize every ready follower of the
  gang, else half the time. Core S to M (K6: a foe's library and its draw), module L, and the search's cost doubles
  (K12).
- **Sim (dev / confirm).** The deck foe is easier and asks less: random play wins 51 / 44% against it and 24 / 20%
  against the intent foe; the starter loses 5.9 against 10.6 health on Act 1. The gap between random and search is
  49 to 56 points against the deck foe and 76 to 80 against the intent foe.
- **Why the intent foe.** It asks more of the player, shows every block's stakes before the turn ends (the T6 screen
  draws them), and fits today's engine with no core change. T5 probes the deck foe as the other arm.

## 17. The contract and the engine (6.1, X4, LN2057b)

### 17.1 The defining module, `eat`

| Member | What it does |
|---|---|
| `writes` | `eat` and the chassis's hero health (bites through) |
| `init` | The fight state: sources laid, the pool by colour, both boards (followers with bite, body, fed marks, damage, dim, fresh), the Floor, the hunter's fed marks. Orders the draw pile for the fair deal; never changes it |
| `run` | Kept marks (Grows) by card id, and the hand's cap (8, then 7 after Glim) |
| `hub` | Add or take out a basic source; the button, its line in `gives` |
| `hooks.turnStart` | Ready, damage off, grazing, the gang opens on guard on turn 1 |
| `canPlay` | One source a turn; can the pool pay |
| `cardOp` | Pays, then the card's operation: join, Beckon, Jet, Settle, Sound, the Arm |
| `draw` | 1 a turn, none on the first, refused past the cap |
| `endTurn` | The payload: strikers and guards (`menu`, `problem`, `name`, `read`, `forecast`, `search.seeds/grow`) |
| `enemyOp` | The hunter's acts: bite, call, rally, circle, beckon, slash, swallow, sting |
| `beforeBlock` | Each foe hit met by its named guard; what the guard's body does not stop passes |
| `fellToWin` | The hunter |
| `value`, `scales`, `cardWorth` | The leaf's worth of fed marks and the Floor; what a card grows with |
| `cardText`, `tell` | Words |
| `standing` | Sources and followers stand on the module's board |
| counts (`CountDef`) | The pool by colour (`empties: "turn-end"`), the Floor, fed marks |

### 17.2 The risk module, `murk`

`writes: ["murk"]`. State: the Murk count and what it hides. `enemyOp`/`cardOp`: ink (+1), clear (-1).
`intentHidden`: hides by its own state, and Glim's light when no Lamp stands. `hooks.turnStart`: Murk becomes hidden
intents, then clears. It writes none of Eat's state (L62, section 8).

### 17.3 Engine size, from `docs/yard/pelagic/research/engine-costs.md`

| Kind | Size | What the fight loses without it |
|---|---|---|
| K1 sources in the deck, one a turn | module S (`canPlay`) | The Magic curve |
| K2 colours, a pool that empties | module M; client M | Colours, and with them the button and the routes |
| K3 followers that stay | module M (`standing`) | Everything |
| K4a strikes and guards in the payload | module M | Combat a Magic player knows |
| K7 shown intents beside followers | module M | The foe |
| K8, K9 basic mana and the button | module S each; client S | LN2005, LN2006 |
| K10 rewards weighted by colour | **core S** (ask `T3-reward-weight`) | LN2008: rewards at even odds |
| The hand kept between turns | **core S**, or none with an `endOfTurnKeep` static (ask `T3-hand-kept`) | The hand as a resource; Maren's arms as its cap |
| K11 rule words as wiki terms | content S | LN2011 |
| K13 the look in code | client M (T6's) | |
| Not asked: K5 answers in the foe's turn | (core L) | Instant-speed tricks. Kept out: every trick is played in your own turn, and Blot and Hold answer a shown attack ahead of it |
| Probe only: K6 a foe with a deck | core S to M, module L | The deck-foe arm of LN2029 |

Smallest first: the build needs two core S changes. The defining module is about L in all (K1 to K4a and K7
together); the risk module is S.

## 18. The gate, part by part

| Part | Done | Where |
|---|---|---|
| The module's contract fits (6.1; X4) | Every member named against the contract; no member it lacks; two core S asks filed | Section 17 |
| Three or more growth systems (L9) | Seven named, with how they multiply; three routes each with scaler, feed, cash-in and cost | Sections 9 and 10 |
| The risk module writes none of the defining module's state (L62) | Murk writes only `murk`; ink cards carry one operation to each module; Murk reads Eat's public board only | Sections 8 and 17.2 |

## 19. Copy checks (research section 8), a line each

| Row | The line that keeps Pelagic its own here |
|---|---|
| Shandalar (kin-2, kin-5) | No ante, no towns held by colour, no five wizards; the run goes down, and eating is the rule |
| Dungeon Run (kin-11, kin-12) | Sources in the deck, rewards weighted by colour, strikers and guards; no bundles |
| Path of Champions (kin-13 to 15) | No levelling champion and no attack token; Cookiecutter grows by eating, for one fight, and keeps a mark by Grows |
| Eternal's Forge (kin-16, kin-17) | A starter grown by rewards and a button for mana; no draft to a ladder |
| Inscryption (kin-28, kin-29) | No lanes, no sacrifice as a cost, no scale; mana from sources |
| Slay the Spire (foe-11) | A shown next act in words and numbers; none of its glyphs or sizes; nothing trades sight for energy (Murk trades sight for a trick, by the player's choice) |
| Dungeon Run (foe-12) | The deck foe is a probe arm only; no hero powers, no run of eight |
| Inscryption (foe-13) | The deck foe's next play is shown on its own figure; no back row |
| Into the Breach (foe-3) | Shown blows met by named guards; no grid, no shoving |
| Arena's play screen (magic-1 to magic-15) | Our own end-turn shell, figures on lit ground, a guard as a line; no phase ladder, no pass button of Arena's |
| Magic's turn and combat as rules | Said in our words (section 3.4); no step names of Magic's |
| Magic, the standing check (owned-1) | No mana or tap symbol, no colour-pie words, no keyword of Magic's: Quick, Sting, Unseen, Shell, Graze, Sound, Beckon, Jet, Mouthful, Grows, Ink are ours; three colours, not five renamed |
| Arena's look (owned-4) | Nothing of Arena's interface |
| Nauctis (owned-26 to 36, 38) | No tiers of Nauctis's, no whale gods, no Dive; the whale gives no mana or power; the Floor is the real sea's whale fall and falling scraps |
| Dominion (growth-2) | Basic sources added free, no coin ladder; no better basic source |
| Dungeon Run (growth-8) | Rewards weighted by stated weight, never bundles |
| Eternal's Forge (growth-9) | Offers never lock to the deck's colours (weight never 0); the button sets sources |
| Inscryption (growth-10) | Basic mana sits in the one deck with its spells |
| Subnautica (deep-2) | No craft, no base, no crafting loop; Maren's den is built in the fight from what she found, not a base |
| DREDGE (deep-13) | Down through the water; no fishing, no day and night |
| SUNLESS SEA (deep-15) | No terror bar; Murk is a price in sight the player chooses, not fear that rises |
| Barotrauma (deep-9) | A card fight, not a crew |
| BioShock (deep-23) | No fallen city |
| Fathom Reach (deep-34) | Mana in the deck, colours, followers that stay, guards; eating is the rule |
| Lagan Salvage Run (deep-36) | Solo, going down; no rising water (no clock, L75) |
| Bathyscraft (deep-38) | Cards are followers and tricks, not rooms of a craft |
| Menace from the Deep (deep-40) | No Mythos, no occult society |
| Subnautica (look-1) | A look row: the mechanic draws on the T6 look, not alien flora |
| Barotrauma (look-6) | No hull cutaway, no sonar screen |
| Iron Lung (look-5) | The deep is shown; Murk hides intents, never the screen |
| In Other Waters (look-8) | Foes are seen and fought, never read off an instrument |
| Diluvion (look-13) | No submarine |
| DREDGE (look-4) | No hold grid; the deck is what she carries |
| Slay the Spire (look-14) | The shell's plates, Pelagic's figures |
| Mothlight (house-37, 38, 43) | The turn grows from kills, not from the board by itself |
| Last Train (house-50, 52) | A follower strikes and guards only when named; the deck's mana is set between fights |
| The King Below (house-13, 18) | Nothing fires in a row by itself |
| Only Skating (house-55, 58) | Decided over turns by strikes and guards |
| Everybody Back In (house-31) | Foes are fought and eaten, not caged |
| Her Mark (house-12, 61) | No diver who shields; "deep" names no shift |

Magic words kept out of the rules (LN2026, LN2027): no flash, first strike, deathtouch, reach, scavenge, devour,
food, snow, tap symbol, trample, scry, mill, counter, token, sacrifice; no card titled Lure or Sift.

## 20. The simulation

A throwaway simulation in Python, in this seat's scratch folder (not in the repository): the whole fight of sections
3 and 8, the story's cases (the bible's chart by family, Act 1 to 3, plain and hard, the three bosses), the button
from the research's own tool, three players and a fourth for LN180.

- **Players.** Random (any legal play, random strikes and guards). Greedy (plays what raises a static value most, then
  strikes and guards by a fixed rule). Search (a beam of 6 over the turn's plays, depth 5, each kept state scored by
  every striker set and three guard plans, with the foe's turn played out; hidden intents planned as their worst).
  Turtle (the search, never striking).
- **One population (LN315).** 120 fights a cell; dev seeds 1,000,000 + i, confirm seeds 2,000,000 + i; health 50 in
  every fight; the same cases in the same order for every cell; 24,240 fights in all, under the worker lock.
- **Decks.** The starter; run decks of each route by act (5, 9 and 14 cards added); the scaler arms below, every arm
  the same size (plain followers fill "alone").

### 20.1 The readings (dev / confirm)

**R1, three players.**

| Deck, fights | Random | Greedy | Search |
|---|---|---|---|
| Starter, Act 1 | 24 / 20% | 100 / 99% (13.5 lost) | 100 / 100% (10.6) |
| Starter, Act 1 hard | 6 / 5% | 100 / 100% (22.6) | 100 / 99% (20.2) |
| Glow deck, Act 2 | 0 / 2% | 67 / 75% (26.2) | 54 / 61% (18.0) |
| Heat deck, Act 2 | 2 / 2% | 83 / 82% (23.9) | 89 / 83% (15.7) |
| Drift deck, Act 2 | 1 / 0% | 61 / 62% (34.0) | 50 / 55% (25.3) |

**R2, Eat on and off (the control).**

| Deck | Eat on | Eat off | Eats a fight, yours / theirs |
|---|---|---|---|
| Glow, Act 2 | 54 / 61% | 34 / 39% | 1.3 / 3.5 |
| Heat, Act 2 | 89 / 83% | 88 / 85% | 1.7 / 2.6 |
| Drift, Act 2 | 50 / 55% | 58 / 66% | 0.7 / 3.3 |
| Starter, Act 1 hard | 100 / 99% | 100 / 99% | 0 / 1.1 |

**R3, each scaler alone, with its partners, among random cards (Act 2; every arm the same size).**

| Route | Alone | Partners | Arranged (+ its keepsake) | Random | Partners, no scaler | The scaler's count: alone / partners / random |
|---|---|---|---|---|---|---|
| Heat | 42 / 46% | 82 / 88% | 84 / 90% (11.3 lost, 7 turns) | 53 / 59% | 82 / 81% | biggest shell body 3.9 / 6.0 / 3.8 |
| Glow | 37 / 38% | 50 / 52% | 56 / 59% | 53 / 59% | 43 / 48% | Cookiecutter's marks 0.6 / 0.6 / 0.7 |
| Drift | 45 / 52% | 36 / 42% | 47 / 53% | 66 / 69% | 23 / 31% | Floor eaten 0.8 / 1.5 / 1.1 |

**R9, eight Act 2 fights in a row, Grows carried.**

| Route | Fights 1 and 2 | 4 and 5 | 7 and 8 |
|---|---|---|---|
| Heat arranged | 90 / 83% | 92 / 88% | 90 / 90% |
| Heat alone | 42 / 35% | 47 / 52% | 47 / 58% |
| Glow arranged | 62 / 63% | 72 / 65% | 80 / 72% |
| Glow random | 50 / 70% | 63 / 65% | 65 / 75% |
| Drift arranged | 52 / 57% | 48 / 48% | 60 / 62% |
| Drift random | 53 / 65% | 62 / 62% | 68 / 68% |

**R4, waiting:** section 5. **R5, a second Sound in a turn sees one more (L26):** no difference (50 / 55 to 56% both ways);
the floor deck Sounds twice in a turn in 0.1 fights of 10. **R6, the foe fork:** section 16. **R7, bosses:** section
15.5. **R8, plain against hard:** section 15.2. **Murk:** section 8. **Stalls:** none.

### 20.2 What the readings say, each with a theory (LN86)

1. **The players separate.** Random wins almost nothing past Act 1; greedy and search win most. The game asks for
   skill.
2. **The search loses less health but does not always win more.** On the Glow and Drift decks greedy wins more (67
   against 54%; 61 against 50%) while losing 8 to 9 more health a win. Theory: the search looks one foe turn ahead,
   guards more (3.5 guards a fight against 1.3) and strikes less, and pays hunger for it; greedy races. LN90: the
   search's measures on those decks are not trusted until it values a race.
3. **Eat changes the fight on every deck, and pays the player on Glow only.** Eats are 4 to 5 a fight in Act 2. The
   foe eats 1.5 to 5 times as often as the gang: its guards take kills by the shown rule, and the hunter eats every
   chump. Off, the Glow deck loses 20 points (nothing feeds its champion); the Drift deck gains 8 (its small followers
   feed the foe). Theory: the gang's followers are smaller than the foe's in Act 2, so eating favours the bigger side.
   T4's lever: more makers of player eats among commons.
4. **Heat breaks a little once arranged; Glow and Drift do not yet.** Heat: 84 / 90% arranged against 42 / 46% alone
   and 53 / 59% among random cards, in 7 turns; its count (shell body) doubles with partners. Glow: Cookiecutter
   eats as rarely with partners as without (0.6 marks): its way to the hunter is guarded, and the search does not
   plan two turns of Beckon and Dazzle. Drift: its partners lose to random cards; the Floor reaches only 2 to 3 in a
   fight. Theory for both: one rare scaler in a deck of 26 drawn one card a turn shows in about half of 9-turn fights,
   and the search undervalues set-up plays. T4's levers: a common second scaler per route; Sound that also draws;
   Floor makers that fill 3 or more a turn.
5. **Hunger is the right cost for waiting.** Without it the never-strike line wins 94%; with it, 3%.
6. **L26 is not exercised.** Two Sounds in a turn are too rare in these decks to read. Open.
7. **The kit decides Carmine.** 2 to 27% without, 98 to 100% with all five.

## 21. The owner's rows and lines (where each is answered)

| Row | Where |
|---|---|
| L13-story, L13-style | Built on the story (sections 15, 14) and the T6 look (3.4, the guard as a line, sources at the left) |
| L17 | Section 2: one defining mechanic, Eat |
| L5, L80 | Section 2's table reads Slay the Spire and Magic for their reasons |
| L21 | 10.4: Big Mouth, Frenzy, Change Colour |
| L25 | Section 10: three routes and joiners |
| L26 | Sound grows by one each time in a turn (3.4); unread by the sim (20.2, item 6) |
| L27 | 10.5 |
| L28 | Rainbow Wrasse |
| L75 | No clock: nothing counts down, no rule fires on a named turn. Hunger is per turn, not a countdown |
| L76 | The fight ends on the hunter's fall; nothing pays for killing its followers |
| L133, P1 | Snowballing by eating, both sides; Frenzy and Let Go carry steep costs |
| P17 | The report ends with done and open |
| B5.14-office | Rest and Shop are stops on every page, each in place of a fight (15.2) |
| B5.25-kind | A fight a Magic player knows: sources, colours, followers, strikes, guards |
| B1.4-risk-relics | Squid Beak, Ink Sac, Lantern Lure, Glim's light |
| LN74 | 15.5: each boss acts from turn 1 |
| LN75, LN77 | The starter is weak basic cards; Rainbow Wrasse and the button lessen a large deck's cost |
| LN85, LN86, LN88, LN90 | 20.2 gives a theory for each weak reading and names the search's fault |
| LN137 | Each route's late decisions (10.1 to 10.3) |
| LN139 | No keepsake lifts every card a deck holds for no place; Frenzy feeds the foe too |
| LN141 | Shell is defence into offence: measured in section 5 and R3 |
| LN154 | Section 6 |
| LN172, LN174 | Section 4 |
| LN177 | Section 11 |
| LN180 | Section 5 |
| LN238 | Unstated: the hunter's scraps feed a Drift deck; Beckon onto a guard opens the way for Cookiecutter; Bait feeds a Yeti wall |
| LN297 | Each scaler counts what the deck must go out of its way for (10) |
| LN319 | The fair deal is given, not offered; hunger is forced, not chosen |
| LN323, LN324 | Offers may be left; the button can be overruled |
| LN325 | A hard fight stands before a choice of two keepsakes |
| LN332, LN334, LN340 | The sample pool is 53 spells and 15 keepsakes; A3 widens it |
| LN2002 to LN2008, LN2011, LN2013 to LN2015 | Sections 2, 3, 13, 11 and 15 |

## 22. Open

1. **Glow and Drift do not break once arranged** (R3, R9). Levers for T4, each to test: a common second scaler per
   route; Sound that draws; Floor makers of 3 or more a turn; a search that plans Beckon and Dazzle two turns ahead.
2. **The foe eats more than the gang** (R2). Eat pays the player only on Glow. T4 tunes the foe's guard rule and the
   commons that make player eats.
3. **The search under-races** (R1): its readings on the Glow and Drift decks wait on a mended search (LN90).
4. **Murk is rarely taken** by the search (0 to 0.2 a fight). The worst-case plan of a hidden intent may over-price it.
5. **L26 is unread**: too few Sounds a turn.
6. **The kit swings Carmine** from 2 to 100%.
7. **Act 2 hard and Act 3 fights are too hard** for the sim's run decks (5 to 58%); the run decks hold no keepsakes
   or practise. Absolute numbers are T4's and A3's.
8. **The deed Bring everyone through** is restated (15.3); the owner may keep the story's words.

## 23. Decisions

| What | Instead of | Evidence | To overrule |
|---|---|---|---|
| Eat as the defining mechanic | Mana alone, or a hunt counter | The deep's law in the story; R2 shows it changes every fight | Pick another draft |
| The intent foe is built; the deck foe is a probe arm | The deck foe | R6: the intent foe asks more (76 to 80 points between random and search, against 49 to 56) and needs no core change | Build K6 at T4 |
| Hunger | A clock (L75 bars it), or nothing | R4: waiting wins 94% without it, 3% with it | Set the hunger mark to 0 |
| The hunter bites through | Chump guards stop all | The first sim's Broadbill took 4 health in 17 turns | Drop the rule; give hunters another threat |
| The gang opens on guard | Foes strike on turn 1 | A turn-1 4/4 against one source decided Act 2 fights | Drop it |
| The hand kept, capped by Maren's arms | Discard each turn as the chassis does | Magic's hand; the story's lost arm | Keep the chassis's discard |
| No answers in the foe's turn | Instant-speed tricks (K5, core L) | LN2028 keeps them only if the screen makes them plain; Blot and Hold answer ahead | Ask K5 |
| A fair opening deal, no mulligan | A mulligan | `init` may order the draw pile; one less choice that is always taken (LN319) | Add a mulligan |
| Two Unknown stops a page | Three | LN2043: Act 3's pool of 3 makes three no draw | Set `counts.unknown` |
| "Bring everyone through": no follower eaten | No follower dies | LN2042 | Keep the story's words |
