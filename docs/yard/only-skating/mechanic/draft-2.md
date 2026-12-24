# The line and the bargain: only-skating's mechanic, draft-2

Stage T3 (mechanic) of `only-skating`, round r5, seat draft-2, written blind on 2026-12-20. It builds on the two
attempts at the owner's design (`docs/yard/only-skating/mechanic/attempts/`, LN627, LN636), the story as T2 round 5
left it (`docs/yard/only-skating/story/synthesis.md`, `yard/games/only-skating/bible/story.ts`), the look T6 round 5
keeps, and the research (`docs/yard/only-skating/research/research.md`, `engine-costs.md`). The owner's numbers and
worked examples are built first exactly as given, each named by its row with the date he gave it (section 17). Every
other number is a starting number. It moves on evidence, with its cause in `run/changes.tsv`.

The throwaway simulation lives in this seat's scratch folder, outside every checkout (`pnpm yard stage scratch T3
--game only-skating --round r5 --part p0 --seat draft-2` prints it): `sim.py` (the rules, both arms, the players),
`exp.py` (every cell), `lab.py` (each route's scaler three ways), `trace.py` (the example fight), `report.py` (the
readings), `foes.json` (the built pack's foes and fights, dumped from `yard/games/only-skating/content/`) and `out/`.

## On one page

- **What is scarce in a turn: staying power.** The same five cards and three energy either put symbols on the bar or
  buy the Block, Grip and flips that let the line ride one more turn, and every turn it rides costs more than the last.
- **The turn.** Draw five, three energy. Every trick she plays goes into one line. Nothing hits until the line lands.
  At the end of her turn she **lands** the line on a foe, or **rides on** with it through their turn.
- **The four kinds.** Each trick puts symbols of a kind on the bar. Spin is damage. Grind is Block. Hands gives Grip.
  A flip keeps the bar. Four of one kind is an **Ultimate**; spin's is the 720.
- **Riding costs three things,** all shown on the Ride button before she chooses: their hits land on her, they close
  in for one more hit of 2, then 4, 8 and 16 (LN619), and the bar loses one symbol of each kind (LN599). Riding never
  loses the tricks to a hit she could see coming (LN501); what each arm does when Grip runs out is the fork's.
- **The lead kind's god trick.** When the line's biggest kind holds four, that kind's god trick works (LN521): the 720
  multiplies, Last Rail keeps her Block, Four Under stops the decay, Dead Hang stops them closing in. Only the lead
  kind's works, so a mix of everything collects one.
- **The signature line.** A landing with four or more of one kind and at most two of each other kind lands for a fifth
  more for each other kind in it, two at most (LN510). Focus and splash is paid; an even mix is not.
- **The gods.** Four dark gods, one for each kind: the Carver (spin), the Scab (grind), the Kick (flip), the Catch
  (Hands). Twelve blessings, three each. Two an act, eight in a run (LN612). Every blessing is a debt. The feat that
  lets a debt go grows by act: an Ultimate or a Hat Trick, then the 4x4, then the Emperor's Own Groove (LN611). One
  feat lets one go, a double two, a triple three (LN615). In Act 1 the gods have seen a feat once it has let a debt go
  (LN569).
- **The fork `bargain`.** Everything the two attempts do differently sits behind one switch, `session` or `codex`:
  who the Bailiff is, whose feat a god takes, when a blessing works, what it costs, how damage is summed, how a flip
  and a wipe-out work, the foes' scale and the last park (section 1.2). The six questions only the owner can answer
  stay open (section 1.3).
- **Act 4.** A Rest with the last two blessings, then the Last Park: Velvet, who stops at 1 health, and the Receiver,
  who comes out of her when she is hit again. Eight blessings free and clear and the 8x4 in one line open the secret
  ending (LN613, LN614, LN620, LN621).
- **What the simulation says** (section 16; both arms, the same players, seeds and fights): taking every blessing
  loses every run in both arms; refusing them all wins about half; a careless blessing costs a third of the runs; the
  safe player who never rides beats the third boss half the time and wins almost none; the codex arm's best deck is
  one kind and a splash, the session arm's is an even mix of all four.

---

## 1. What this draft builds on (LN627, LN636)

The owner asked for two attempts at the gifts and the tricks (LN559), one by the session and one by Codex, and then
asked that both be built on, since each already improves on the game (LN627). LN636 says how: what both share is
built once, each attempt's own rules sit behind one switch as a fork, both play as variants of the slice and are read
by the same reference player on the same seeds, and the six questions of the side-by-side's section 5 stay open. This
draft does that. It commits to one design of everything else: the run around the bargain, the map, the parties, the
pool's shape, the screen's counts, and three rules both attempts lacked (section 1.4).

### 1.1 Built once: what both attempts share

From the side-by-side's section 1, kept word for word in substance:

| Rule | As built |
|---|---|
| The four identities | Spin is damage, grind is Block, Hands gives Grip, flip keeps the bar (LN604, LN607, LN609, LN610) |
| Hands and Grip | Two things (LN600). Hands is the kind; Grip is a count beside the bar; one Grip for each Hands symbol played |
| Decay | Each turn she rides, the bar loses one symbol of each kind; flips hold it back (LN599, LN610) |
| They close in | One more hit at the end of each turn she rides: 2, 4, 8, 16, on and on (LN619, built as given 2026-12-19) |
| The feats | Act 1 an Ultimate or a Hat Trick; Act 2 the 4x4; Act 3 the Emperor's Own Groove; Act 4 the Groove (LN611) |
| Doubles and triples | One feat lets one debt go, a double two, a triple three; the bar says "Land 3 more to clear both debts" only once it matters (LN615) |
| The gods | Four, one for each kind, the game's own (LN624). Names from the story: the Carver, the Scab, the Kick, the Catch |
| Blessings | Twelve, three a god; two an act, eight a run (LN612); two shown at a time |
| Spots | A spot wears its kind's symbol; half or more wear two; the four bonuses as the owner sketched them (LN616, LN618) |
| The Ultimate bonus | The second trick of a kind printed in a turn puts one more symbol of that kind (LN618) |
| Act 4 | One Rest, then the Last Park with every bonus; Velvet stops at 1; the last two blessings at that Rest; hit again, the true last boss; the 8x4 with eight free and clear opens the secret ending (LN613, LN614, LN620 to LN622) |
| The owner's names | the Emperor's Own Groove, Hat Trick, 4x4, Hands, Grip, Ultimate |
| His earlier asks | a Bailiff never takes a blessing away (LN566); no stalling on a weak foe pays (LN563); the first pick is one of three random parts (LN545); gold varies (LN540); a bigger shop (LN538); a fix changes what a card does (LN529) |

The run around the bargain is also built once (section 12): the zine's page as built (`content/map.ts`), Stash, Rest
and Shop as stops, Slay the Spire's gold, a shop of seven cards and three parts, and the offer of blessings at the
first home's stash and at every Rest (story 6.5).

### 1.2 The fork `bargain`: each attempt's own rules, one switch

`bargain` is a tuning of the risk module that both modules read (`DebtTuning.arm`, and `LineTuning.arm` set from
it by the variant). Every rule below belongs to one arm. Nothing is mixed: an arm is the attempt as its `DESIGN.md`
and `rules.json` write it, set on the shared core. Section 4 has each arm's rules in full.

| Rule | `session` | `codex` |
|---|---|---|
| The Bailiff | A foe in her next fight and every fight after, until paid; 30, 60, 120, 180 health by act | A judge before the next foe: one line of face-up symbol cards, hands of three, up to five hands, nothing to hit |
| Whose feat a god takes | The god's own kind leads it (an Ultimate of that kind, a Hat Trick with it, a 4x4 led by it) | Any kind, for any god |
| When a blessing works | Asleep until its debt is paid; then hers for good | At once; hers for good, paid or not |
| What a blessing costs | Nothing to take. Each fight a Bailiff leaves unpaid, 4 of her most health. She may hand one back at a Rest | 6 health and 6 most health to take, and the Rest's heal or fix in Acts 1 to 3. A missed line: 10, 14, 18, 20 health once |
| The Bailiff's hit | 4, 6, 8, 16 by act, a third more for each blessing already held, doubling each turn he stands | 3, 4, 5, 4 at first, 2, 3, 4, 9 more each ride, only while she rides in his line |
| How a landing is summed | The line's points times spin's multiplier; nothing else multiplies | Points, an eighth a spin (twice that from four), and the longest kind's length: each of its symbols adds 4 times the length, 6 more with a second kind, 28 more for each ride |
| Spin's step | A quarter a spin, ×4 at the 720, a half each spin after (LN605 as given) | An eighth a spin, ×2 at the 720, a quarter each after (halved) |
| Flip and decay | Spin, grind and Hands each lose one a ride; a flip is spent in place of the symbol it saves | Every kind held loses one; each flip held saves one kind, and stays to save again |
| Grip and the wipe-out | Grip lasts all fight. A ride that takes health spends 1 Grip; with none she wipes out and the line is lost (the button says so) | Grip lasts until she lands. With none she wipes out: 4 more health and one less energy next turn, and the line is kept |
| The closing hit and Block | Block stops it | It goes through Block |
| Where the Ultimate bonus stands | The Last Park only | A star on two fights an act and the Last Park |
| Velvet and the 8x4 | 60 health, in front of the Bailiffs; one landing drops her to 1 and must hold the 8x4 | 12 health; once she is at 1 the new Bailiffs' line comes, and the 8x4 is built in it |
| The true last boss | 9,000 health, hits that grow | 3,880 health, 19 to 49 a turn and 9 through Block |
| The foes' scale | Health 100, 220, 440% of the built foes by act; hits 70, 85, 100% | Health 160, 362, 855% (bosses 185, 375, 725%); hits 100, 137, 178% |
| Its own rules | The Bailiff's cut; handing a blessing back | Played tricks stay out until she lands; a kind picked each act; riding with two of a kind gives 5 Block; Call cards |
| Its card and part files | 79 cards and 26 parts in `rules.json` (151 and 48 written) | 85 cards and 16 parts in `rules.json` |

### 1.3 The six questions, left open

Section 5 of the side-by-side, unsettled here (LN636). What this draft's simulation reads beside each is in section
16; it informs the owner and decides nothing.

1. Is the Bailiff a foe in her fights, or a judge between them?
2. Does a god want his own kind?
3. Is a blessing hers when she takes it, or when she has paid?
4. How much should a blessing chosen well be worth, and should the secret road cost the ordinary win?
5. The 8x4: in the landing that drops Velvet to 1, or after she is at 1?
6. Should a long line of grinds, flips or Hands hit hard by itself?

The two smaller ones (a flip spent or kept; a wipe-out that loses the line or costs health) go with their arms.

### 1.4 What this draft adds to the shared core

Three rules neither attempt has, each from an owner's row, each with a switch the simulation reads on and off.

| Rule | Row | What it does | Switch | Read (section 16.6) |
|---|---|---|---|---|
| The lead kind's god trick | LN521, LN522 | At four of the line's biggest kind, that kind's god trick works: the 720 (each arm's own), Last Rail, Four Under, Dead Hang (section 2.5). Only the lead kind's | `godtricks` | +4.5 points for the focused deck in both arms; smaller for the others |
| The signature line | LN510, LN511 | Four or more of one kind and at most two of each other: a fifth more for each other kind present, two at most | `signature` | +12 points for the codex arm's focused deck; no lift to either arm's even mix |
| The gods have seen it | LN569, story `gods/seen` | In Act 1, a feat that has let a debt go does not let another go: the next needs an Ultimate of a kind not yet used, or the Hat Trick if not yet used | `seen` | binds only a deck that lands feats at will; no effect at the simulation's clear rates |

Why each is in the shared core and not in an arm: the attempts dropped the other three god tricks because an even mix
collected all of them (the session's 8.3) or because they cut riding (Codex's attack 5). Tying the god trick to the
lead kind removes the first cause and gives each kind its own manner (LN521) without new damage, so question 6 stays
open. The signature line is the owner's combo bonus (LN510) in a shape that cannot pay an even mix. A first version
paid every kind beside a strict lead and lifted the session arm's even mix by 13 points; it was replaced (section
16.6). The seen rule is his example built as given: "something where you force them to do a clear condition that
they haven't done to clear the next gift" (LN569, 2026-12-19), and it is the story's `gods/seen` line made a rule.

---

## 2. The turn

### 2.1 Words

A **trick** is a card that goes into the line. A **symbol** is what a trick puts on the bar: a Kickflip puts one flip,
a 540 three spins. The **bar** shows the line's symbols by kind. An **Ultimate** is four symbols of one kind on the
bar; spin's is the 720. The **lead kind** is the kind with the most symbols, when one has more than every other. A
**feat** is what the gods ask to let a debt go. A **debt** is what a blessing costs until it is paid.

### 2.2 The line

- She plays tricks in any order her energy allows. A trick adds its points to the line, puts its symbols on the bar
  and gives any Block or Grip printed on it at once.
- **Land:** the line hits one foe; what fells a foe carries on to the next. Then the line is empty.
- **Ride on:** the line stays up through their turn and grows next turn. A ride needs at least one trick in the line.
- Survivors hit back whether she lands or rides. A landing that fells the last foe ends the fight before they act.

### 2.3 What a landing hits for

Each arm sums it its own way (1.2). The session arm: the line's points, plus what its cards add for what the bar
holds, times spin's multiplier. The codex arm: the points, spin's share of them, the longest kind's length, then card
effects. After either sum, two shared rules:

- **The signature line** (LN510): with four or more of one kind and at most two of each other kind, a fifth more for
  each other kind present, two at most.
- **Sand** and like foes' marks subtract last (the lord's Fill It In).

Spin's figures as the owner gave them (LN605, 2026-12-19): a quarter more for each spin, an immediate extra two times
at the 720, and a half more for each spin after. The session arm builds them exactly: ×1.25, ×1.5, ×1.75, ×4, ×4.5,
×5. The codex arm halves them (an eighth a spin, ×2 at four, a quarter after); that move is its own, measured in its
`DESIGN.md`, and rides with the arm.

### 2.4 Riding on

In this order, after she chooses Ride:

1. **Their hits** land on her Block, then her health.
2. **They close in:** one more hit, 2 the first turn the line has ridden, then 4, 8, 16 (LN619, built as given). Block
   stops it in the session arm and not in the codex arm. At a Hands spot each Grip she holds takes 1 off it (LN618).
3. **Grip.** If the turn took any health, she spends 1 Grip. With none she wipes out: the session arm loses the line;
   the codex arm keeps it and costs 4 health and an energy next turn. Either way the Ride button has said so.
4. **Decay** (LN599, LN610): the bar loses one symbol of each kind, held back by flips, each arm's way.

The line's points never decay. Only the bar does.

### 2.5 The four kinds, step by step, and their god tricks (LN521)

Each kind builds up within a line, pays at each step and has its own god trick at four, each in its own manner. The
god trick works only while that kind leads the line.

| Kind | God | Each symbol pays | Its god trick at four (lead kind only) | The kind in one line, on hover (LN606) |
|---|---|---|---|---|
| Spin | the Carver | spin's step on the whole landing | **720**: the landing's jump (×4 session, ×2 codex) | "Spin is the best for dealing large damage. Four is a 720." |
| Grind | the Scab | Block as it is played (3 more at a grind spot); grind cards carry Block | **Last Rail**: a ride with four grinds leading keeps her Block into her next turn | "Grind is Block." |
| Hands | the Catch | one Grip | **Dead Hang**: while four Hands lead the line, they do not close in | "Hands is Grip: it lets you ride on through a hit." |
| Flip | the Kick | one symbol saved from decay | **Four Under**: while four flips lead the line, nothing decays | "A flip keeps the bar from decaying." |

The spin line on hover is the owner's (LN604, "Spin is the one that helps you the most with damage", put as the
session attempt wrote it). The god tricks' names are the codex attempt's (Last Rail, Four Under, Dead Hang), the only
names either attempt gave the three.

### 2.6 Spots (LN616, LN617, LN618)

Every fight is at a spot. A spot wears its kind's symbol, the same symbol as on the cards, the gods and the debts
(LN617). The story's shapes give the first kind (story 6.9): rail and ledges grind, ramp flip, bowl and floor spin,
stairs and gap Hands. Half the spots or more wear a second kind (LN616). The Last Park wears all four and the Ultimate
bonus. The bonuses as the owner sketched them (LN618, 2026-12-19), built as given:

| Spot | Bonus |
|---|---|
| Spin | each spin is worth a third, and two thirds past the 720 (the codex arm: a sixth, then a third) |
| Grind | 3 Block for each grind symbol played |
| Flip | each flip saves one more symbol |
| Hands | each Grip she holds takes 1 off the closing hit |
| Ultimate | two tricks of a kind printed in a turn give one more symbol of that kind |

A spot's Attendant can rope it off (no bonus while he stands).

### 2.7 What the screen says before she chooses (LN502)

- **Land:** the sum, item by item, and the foes it fells.
- **Ride on:** their hits, the closing hit, the Grip spent or the wipe-out, and which symbols decay: "Ride on: you
  take 14, spend 1 Grip, lose a spin." (`endTurn.forecast`).
- **Under the bar, once a feat is close and a debt is owed:** "Land 2 more grinds to clear the debt", and with two
  owed and one feat on the bar, "Land 3 more to clear both debts" (LN615). The rule itself is never printed.

A ride is a priced choice because the price is shown and it buys something: more points, more symbols, a feat, a
720. A strong player still takes it (section 16: the searching player rides on more than half its turn ends in both
arms, and a player who never rides wins almost nothing).

---

## 3. The feats

| Act | Feat | Symbols | Debts one feat lets go |
|---|---|---|---|
| 1 | an **Ultimate** (four of one kind; spin's is the 720), or a **Hat Trick** (one each of three kinds) | 4, or 3 | one |
| 2 | the **4x4**: four of one kind and one each of the other three | 7 | one |
| 3 | the **Emperor's Own Groove**: four of each | 16 | one |
| 4 | the Emperor's Own Groove; twice in one line is the **8x4** | 16, or 32 | one, or two |

- A debt asks the feat of the act she is in when she pays, not the act she took it in.
- Each feat's symbols are counted apart, so a double holds two feats' symbols (LN615).
- **The gods have seen it** (LN569, Act 1): once an Ultimate of a kind, or the Hat Trick, has let a debt go, it does
  not let another go this run; the gods say "we've seen that." (`gods/seen`). A deck that lands 720s at will clears its
  first Act 1 debt with a 720 and its second with another kind's Ultimate or the Hat Trick.
- **Whose feat** is the fork's: the god's own kind leads it (session), or any kind (codex).
- When a debt goes, the gods say the owner's line, built as given (LN264, 2026-12-13): "yeah, consequences are for
  other people."

---

## 4. The bargain: the risk module `debt`

### 4.1 Shared by both arms

- **The gods' screen.** Four gods, each a shape in the dark with its kind's sign (story 3.2). Eight places, two for
  each act. A blessing sits in its act's place; a place left empty goes dark when its act ends.
- **Where the offer is made.** At the first home's stash, beside its three parts, and at every Rest (story 6.4,
  6.5). Two blessings she does not hold are shown, drawn from all four gods: each act's god speaks the offer, but
  every kind is on offer in every act (LN632). She may take any of those shown, up to two an act (LN317, LN612). The
  last two are offered at the pump room before the Last Park (LN614). The offer is the risk module's `hub` at
  those stops (ask `T3-hub-at-stop`, open).
- **Leaving it.** The Walk on control stays as built (LN597). Moving on leaves the offer too.
- **A blessing is never taken away by a Bailiff** (LN566). Each arm prices it its own way.
- **The price in the coin it was given** (story 3.3). The story wants a debt that lands to take from what its
  blessing gave. The risk module may not touch the line (L62), so no debt spills the bar. In the session arm a
  blessing gives nothing until paid, which is the same coin; in the codex arm the price is health, taken first.
- **The words.** Each arm's twelve blessings replace the pack's five stand-ins (LN637). None is called Grip, and the
  energy blessing is not called Speed (in the story Wheels asked the Kick to be fast, and the codex attempt put Speed
  under the Carver): its name moves to Fury.
- **No debt outlives the run** (story 6.5): what is owed in the last fight comes in then.

### 4.2 The session arm

- A blessing is asleep until its debt is paid. Asleep, it does nothing and nothing counts it.
- The Bailiff is in her next fight and every fight after, until the debt is paid. He has 30, 60, 120 or 180 health
  by act. His first hit is 4, 6, 8 or 16 by act, a third more for each blessing she held when she took this one, and
  it doubles every turn he stands. The offer shows both numbers.
- Landing the god's feat while he stands pays the debt. He leaves, the blessing wakes and is hers for good. The line
  still hits for all it is worth.
- Knocked out, he is gone for that fight and the debt stands. Each fight she wins that he leaves unpaid, he takes 4 of
  her most health, never below 30.
- At a Rest she may hand a sleeping blessing back. The debt goes; what he took stays taken.
- **Free and clear:** eight blessings, all awake.

### 4.3 The codex arm

- Taking a blessing costs 6 health and 6 most health at once, and in Acts 1 to 3 the Rest's heal or fix. It works at
  once and stays, paid or not.
- Before her next foe, each new debt brings a Bailiff to watch one line. Only her cards that print symbols are
  shuffled, all face up. She plays hands of three, three energy, up to five hands, and lands once. He has no health and
  hits only when she rides: 3, 4, 5 or 4 by act at first, and 2, 3, 4 or 9 more each ride. She may give up for the
  toll without trying.
- One feat in that landing pays one debt, new ones first, then older unpaid ones. A new debt missed costs 10, 14, 18
  or 20 health, once, and stays unpaid. It costs nothing more and matters only for the secret ending. Wheels can erase
  one at the last Rest in place of a heal or fix.
- **Free and clear:** eight blessings and no debt unpaid.

### 4.4 What each arm prices, in one table

| | session | codex |
|---|---|---|
| Taking it | free | 12 of health and most health, and the Rest |
| Before it is paid | nothing; a Bailiff in every fight, 4 most health a fight | the whole blessing |
| Paying it | the god's feat, landed in a real fight while he stands | any feat, in one line before the next foe |
| Missing it | it stays asleep and keeps costing | 10 to 20 health once |
| Stalling to pay it | his hit doubles each turn he stands | no fight can pay it |

---

## 5. Act 4: the Last Park (shared shell, each arm's numbers)

- **The pump room** (story 7.4): a Rest. Heal or fix (the codex arm: or erase one old debt), and the last two
  blessings, the Catch's act.
- **The Last Park** wears all four spots and the Ultimate bonus. Velvet rides every turn and never lands.
- **Velvet stops at 1 health** (LN620). The session arm: 60 health, every landing reaches her first and what is left
  carries into the Bailiffs behind her, so the landing that drops her must hold whatever is to be cleared. The codex
  arm: 12 health; once she is at 1 the new debts' Bailiffs watch one line, which she rides to build under their rising
  hits and Velvet's 4.
- **Bailiffs on Velvet's account** (LN633). The story stands Bailiffs on the rails every run; the owner's words read
  as Bailiffs who come for Scuff's own debts. This draft reads them as hers: in the session arm the Bailiffs behind
  Velvet are her unpaid debts' (a run that owes nothing lands on Velvet alone, who cannot fall below 1); in the codex
  arm they are the last Rest's new debts'. The story's words follow the reading (ask `T3-park-bailiffs`, open).
- **Skate with her** (LN621, LN622, LN632). While Velvet stands at 1, a run that holds eight blessings free and clear
  after the landing, and whose landing held the 8x4, sees a second control beside the hit. The 8x4 is itself what pays
  the last two debts, so "free and clear" becomes true on that landing.
- **Hit her:** the Receiver comes out at full health, a normal boss fight in the same encounter (LN620). The session
  arm's has 9,000 health; the codex arm's 3,880 and a hit through Block. Beating it is the ordinary ending.
- Act 4 needs four acts in core (`ActNo`) and a second control at the turn's end: ask `T2-fourth-act`, open.

---

## 6. The contract (6.1; docs/yard/harness/X4-contract.md)

Two modules, the game's own: `line` (defining, `secondWay: false`) and `debt` (risk).

**`line`.** Fight state: the line's points, its cards, the bar's four counts, Grip, rides in a row, the Act 1 feats the
gods have seen (read from `debt`'s run state, never written there), the turn's printed kinds (the Ultimate bonus), sand.
Members: `endTurn` (payloads `land:<foe>` and `ride`; `menu` lists each foe and Ride; `forecast` says what each does,
2.7; `search.seeds` and `grow` for the searching player); `value` (an open line priced by what next turn's landing adds,
the second game's rule); `progress` (the health taken off the room so far over the room's health: it never falls, and a mend
does not lower it); `cardText`, `tierWord` and `scales` (a card that reads "for
each spin" scales with the bar); `draw` (the codex arm's hand bonuses); `observe` and `narrate`; `enemyOp` (the
parties' moves on the line, 11.2); `tell`. The spots are case data (`mech.line.spot`), each a list of kinds.

**`debt`.** Run state: blessings (id, god, act, awake or not, paid or not), the Bailiff's cuts, the feats seen. Fight
state: the Bailiffs it brought and their clocks. Members: `run` (`init`, `close`, `carried`: "2 blessings, 1 debt");
`hub` with `leave` and `worth` (each offer weighed against leaving it, ask `T3-hub-refuse` answered, LN323); `hooks.turnStart`
brings the session arm's Bailiffs in by `addEnemy`; `hooks.turnEnd` hears the landing's events (the bar's counts as the
line landed) and pays debts; `cleared` says nothing, since a Bailiff stands in the room as any foe; `value` prices a
debt owed by what it will cost; `observe` and `tell`. The codex arm's line before a fight is an encounter the risk
module asks for between stops: core has no such member, so it is ask `T3-judge-line` (open), size M.

**L62.** The risk module writes none of the line's state. It reads the bar from the line's public events; it never
spends Grip, takes a symbol or empties a line. Every cost it charges lands through chassis paths: an arrival
(`addEnemy`), health and most health (`hub.apply`, the cut at a fight's end), a toll. The one thing the story's "price
in the coin" asks that would break L62, a debt that spills the bar, is not built (4.1). The seen feats are the risk
module's state; the line reads them to word its hint and never writes them.

**Three or more growth systems (L9):** the deck, fixes, board parts and blessings, section 7.

---

## 7. Growth systems and routes

### 7.1 The systems, and how they multiply

| System | What it grows | Reached by |
|---|---|---|
| **The deck** | symbols a turn of each kind, points, Block, Grip | one of three cards after each fight (or skip); seven at the shop |
| **Fixes** | a card's cost, its symbols or its rule (LN529) | a Rest, in place of the heal |
| **Board parts** | a rule of a kind (a spin more, a flip that saves two, Block kept) or of the run | one of three at the start (LN545), one of two at a Stash or a hard fight, one of three at a boss, three at the shop |
| **Blessings** | a large standing power, priced by its debt | two shown at the home stash and each Rest, up to two an act |
| Cans | one fight's help | the shop (consumables, not a growth system) |

They multiply in one landing: the deck sets how many symbols a turn reaches the bar; fixes raise symbols per energy;
parts and blessings raise how long the line can ride (Grip, Block kept, decay held back, energy, cards) and what each
symbol pays (Flywheel, the Dark Gods' Wheels, Echo); and a landing's sum multiplies points by the spin step (session)
or by the longest kind's length and the rides (codex). Doubling the symbols a turn and the turns a line rides quadruples
the bar a landing reaches; each arm then pays that bar faster than linearly.

Every growth system is reached through a hard fight or picked from a couple (LN325, LN327): parts behind hard fights
and bosses, or one of two or three; blessings two shown; cards one of three; a fix in place of a heal.

### 7.2 The routes

Each archetype's route: its scaler (what grows with a count the game keeps) and what the player arranges to feed it.
Each breaks the game a little once arranged; none reaches its height alone. The cards named are each arm's.

| Route | Scaler, the count it grows with | What the player arranges | Once arranged | Alone it is |
|---|---|---|---|---|
| **Spin** (the Carver) | spin's step on the whole landing; McTwist, Whiplash (session), Wind Up (codex) pay per spin | spin makers of every cost (Frontside 180, Caballerial, 540), Grip or flips to ride two turns, Bell-Metal Bearings or Flywheel | a ridden 720 with a big points total: ×4.5 and up (session), a 720 with a long line (codex) | a 540 alone beats Lord in the session arm (16.8) but wins no run |
| **Grind** (the Scab) | grinds on the bar: Pop Out, Dig In (session), Pop Out, Crooked Grind (codex) | grind makers, Block kept (Mossy Ledge, Overgrowth, Rust Never Sleeps), Block turned to points (Lean On It) | a line that rides behind its own Block and lands for its Block; Last Rail keeps the wall | a wall that does not kill; the converter needs Block, the Block needs the converter |
| **Hands** (the Catch) | Grip held: Tweak, The Method (session), Stalefish (codex); Hang On reads Hands (codex) | Hands makers, Chalk Bag, Slate Grip Tape, Grip spent for cards (Clutch, Palm It) | long rides that never wipe out; The Method's tenth a Grip on a long line | Grip with nothing to multiply |
| **Flip** (the Kick) | flips on the bar: Roll Away, The Impossible (session), Roll Away, Pressure Flip (codex) | flip makers that draw, Skate Key or Folded Deck, Four Under | a bar that never decays, so every other kind rides free | a kept bar with little in it |
| **Ride** | turns ridden: Hang On (session), Everybody Falls, Madonna (codex), Trench Wheels | Grip, flips and Block enough to survive 2, 4, 8 | the closing hit is what ends it; each extra ride pays more | a race against the doubling hit it cannot win alone |
| **The gods** | blessings awake or held: Owe It, Cracked Deck, the Dark Gods' Wheels | blessings whose debts the deck can pay: its own god (session) or any (codex) and health | ×1.8 on every landing at eight awake (session's Wheels) | a debt with nothing to pay it |
| **Mix** | kinds in the line: Mixtape, Showboat (session), Bigspin, Half Cab, Manual (codex); the signature line | bridges that print two kinds; one lead kind | a 4x4 and the signature line's two fifths on one landing | a Hat Trick at best |

Section 16.7 reads each scaler three ways: alone, with its partners, and among cards drawn at random.

---

## 8. The counts a fight keeps on the screen (LN172, LN174)

| Count | Raised by | Spent or lost by | What it does when spent or at its mark | What a player says of it | The decision it alone asks |
|---|---|---|---|---|---|
| **Line** (points) | every trick played | landing (it hits and empties) | the landing's base | "That's what it'll hit for, before spin." | land now or keep it up |
| **Bar** (four kinds) | each trick's symbols | decay on a ride; a landing empties it | spin multiplies; at four of one, an Ultimate; feats pay debts | "Four spins is a 720." | which kinds to stack this turn |
| **Grip** | each Hands symbol, parts | a ride that takes health | keeps her on the board (no wipe-out) | "Grip is how many hits I can ride through." | how many turns she can ride |
| **Rides** (they close in) | each turn the line rides | landing resets it | next closing hit: 2, 4, 8, 16 | "The longer I ride, the harder they hit." | when to stop |
| **Block** | grind tricks, Block cards, spots | their hits, then gone at her turn's start (Last Rail keeps it) | soaks hits; the session arm's closing hit too | "Block soaks their hits." | play Block or symbols |
| **Energy** | 3 a turn, parts, blessings | playing cards | what she can play | "Three a turn." | which cards this turn |
| **Debts** (cracks in her board) | taking a blessing | a feat while a Bailiff watches (each arm's way) | brings Bailiffs; asleep blessings (session) | "Each crack is a Bailiff coming." | take a blessing or leave it |
| **Feat hint** | the bar nearing a feat while a debt is owed | the landing | says how many more symbols, of which kinds | "Two more grinds and the debt's gone." | ride one more turn for the feat |
| **Blessings** (eight places) | taking one | never (a Bailiff never takes one) | standing powers; the Wheels and Owe It count them | "Six of eight." | how deep into the gods to go |
| **Bailiff** (session) | a debt owed, each fight | paid by the feat, or knocked out for the fight | his hit doubles each turn; his cut at the fight's end | "He hits twice as hard every turn he's here." | pay him now or knock him out |

Two counts never do one job (LN174): the bar's Hands symbols decay and feed feats; Grip does not decay and keeps her
on the board (LN600). The rides count prices the next closing hit; the line prices the landing. Block soaks hits;
Grip covers the wipe-out the Block did not stop.

## 9. The safest slow line (LN180)

The state that stops the foes' threat without ending the fight is a riding line behind enough Block and Grip: a grind
deck that keeps its Block (Last Rail, Mossy Ledge, Overgrowth) with Grip to spare. What it costs the longer it is
held: the closing hit doubles every turn (2, 4, 8, 16, 32), and in the session arm Block must stop it too; the bar
decays a symbol of each kind a turn; the codex arm's closing hit goes through Block. By the sixth turn of a ride the
closing hit alone is 64. In the session arm every Bailiff standing doubles too. So no ride lasts: the searching
player rides two turns or more 8.3 times a run in the session arm and 1.9 in the codex arm, and rarely longer. Lingering earns nothing else (L76): no count of the fight pays for its
length, and a fight that is won ends at the landing that wins it (LN563).

---

## 10. Core mechanics and the pool's share (LN177, LN542, LN546, LN598, LN601)

The core mechanics are the four kinds on the bar (spin, grind, Hands and Grip, flip and decay), the ride, and the
bargain. Counted from each arm's card file against the floors in `docs/yard/research/reference-mechanic-share.md`
(strict 6.7% and five cards, wide 12%, three parts and one own maker or payer):

| Mechanic | session: cards that make or pay it (of 76) | codex (of 80) | Parts that act on it, session / codex |
|---|---|---|---|
| Spin | 18 (16 make, 4 pay), 24% | 19 (17 make, 2 pay), 24% | Bell-Metal Bearings, Flywheel / Brass Kicktail |
| Grind | 18 (15 make, 6 pay), 24% | 19 (17 make, 5 pay), 24% | Organ-Pipe Trucks, Mossy Ledge, Rusted Coping / Organ Trucks |
| Hands and Grip | 20 (16 make, 6 pay), 26% | 21 (18 make, 4 pay), 26% | Slate Grip Tape, Chalk Bag, Wrist Guards / Slate Tape |
| Flip | 18 (17 make, 3 pay), 24% | 19 (18 make, 2 pay), 24% | Loose Trucks, Skate Key / Folded Deck |
| The ride | 1 (Hang On), 1% | 13, 16% | Candle Wax, Trench Wheels / Trench Wheels, Night Wheels |
| The gods | 1 (Owe It), 1% | 3, 4% | Scorecard, Cracked Deck, the Dark Gods' Wheels, Bailiff's Receipt, Hook Bearings / Cracked Deck, the Dark God's Wheels, Hook Bearings |

Each kind meets every floor in both files. The ride and the gods fall short in the session file, and the gods in the
codex file. A3 adds to both files, each card in each arm's numbers, so every core mechanic has makers of different
shapes and cards that pay, multiply, convert and cash it in. The samples below fill the gaps and join two strategies
(LN546), most with no keyword naming the join (LN238):

| Card or part | Does | Role | Joins |
|---|---|---|---|
| Kick Push (common, 1) | +6. 1 symbol of the kind the line holds least | maker | any kind and the mix |
| Long Way Round (uncommon, 1) | +4. 8 more for each turn the line has ridden | payer | the ride |
| Carry It (uncommon, 1) | Next turn, the closing hit is 0 | converter | the ride and grind |
| Bail Plan (common, 0) | 6 Block for each turn the line has ridden | converter | the ride and grind |
| Nothing Left (rare, 2) | Land: the landing counts each Grip she holds as a spin | multiplier | Hands and spin |
| Keep It Moving (uncommon, 1) | +3. Flip 1. When a flip saves a symbol this turn, draw 1 | payer | flip and draw |
| Pay Them Back (uncommon, 1) | +5. 6 more for each debt let go this run | cash-in | the gods |
| On Account (rare, 1) | While a Bailiff watches, each symbol adds 3 | payer | the gods and any kind |
| Collector's Hook (part, uncommon) | The first feat each act heals 10 | cash-in | the gods |
| Torn Page (part, rare) | Each blessing held: 1 more Grip at the start of a fight | converter | the gods and Hands |
| Wax on the Coping (part, common) | Each grind symbol played on a ride gives 1 Grip | converter | grind and Hands |
| Bent Truck (part, uncommon) | Each flip that saves a spin gives 2 Block | converter | flip, spin and grind |

**Pool size.** The owner asked for many more cards (LN542, LN546, LN601). Both files already pass the 28 cards and 12
parts of the build he played: the session file holds 79 (151 written) and 26 parts (48 written); the codex file 85 and
16. A3 brings each arm's pool to at least 120 cards and 40 parts, 24 or more a kind, by cards that work in like ways
without being one card (LN546), and widens the parts first, since a run shows them most (LN340).

**Grind is the Block kind (LN607).** The codex file's grind cards print the least Block of any kind (3.3 a card
against 5.6 for flips, side-by-side 3.1); A3 raises them in that file, each grind card carrying Block as the session
file's do (3 to 13).

**Upgrades (LN529, LN530).** A fix changes the card's cost, its symbols or its rule, never only a number. Both files
are written that way; section 16 reads how often the searching player fixes at a Rest against healing.

---

## 11. The foes

### 11.1 Hidden intent (B5.23-hidden)

One intent is hidden: the Forewarned's next move shows as a mask until her line holds a flip. The answer is one she
sees and chooses: play a flip first (an order of play), and the move shows before she commits the rest. Every other
intent shows, the closing hit is on the Ride button, the session arm's Bailiffs show their next hit and cut, the codex
arm's line is dealt face up, and Velvet's moves show.

### 11.2 The parties' wants, as they change the turn (LN352, LN273, LN315 reading 5)

With the bail gone (LN507), each party's move reads the ride, the bar or the landing:

| Party | Its want | Its move on the line |
|---|---|---|
| The Levy | her loot | a hit past her Block takes coin; each hits 1 harder for each trooper standing |
| The Provosts | an example | the whistle: she cannot ride next turn; a Provost's hit is doubled against a riding line |
| The Sisters of the Stair | her on her knees | penance: a hit 1 more for each trick she played this turn |
| The Wrights | her wheels | seize a trick from her discard for the fight; mend each other |
| The Unbending | her still | plate one turn, a hammer the next; a ride past an Unbending decays two of the lead kind |
| The Attendants | her off the exhibit | polish: a riding line loses one of its lead kind; the rope: the spot's bonus is off while he stands |
| The Greedyguts | to eat her | grab: her next card costs 1 more; a bite mends them |
| The Teeming | the ground under her | each crawler standing at her turn's start takes 1 Block from her |
| The Bought | to hand her a debt | pass it on: their hit on a riding line is doubled unless the bar already holds a feat |
| The Licensed | her loot, with a licence | the fee: coin, or the hit doubles if she has none |
| The Huntsman | the fastest wheels | marks the lead kind: its symbols decay double while he stands |
| The Mummers | her to fall on cue | your cue: on the turn she lands, each Mummer standing hits 4 more |
| The Oathless | her signature | Sign Here in her hand: a big Block card that opens a debt if played |
| The Forewarned | her turned back | the hidden move (11.1), a hit that grows if she rode last turn |
| The Lantern Men (new, LN552, LN273) | to find the gods on her | their lantern: each hits 2 more for each blessing she holds |
| The Bailiffs | what she owes | each arm's (section 4) |

The Lantern Men are the sixteenth party the story offered: witch-finders of the empire in long brown coats and wide
hats. A run holding blessings routes round them on the page; they need figures (T6) and one rule (above).

### 11.3 Bosses (LN74, LN601)

Each boss carries its god's kind and threatens from his first turn: the Pay Wagon's cannon hits hard and grows (the
Carver); Suet the Cook keeps coming, his pot squeezing a riding line (the Kick); Lord Alabaster holds Block in the pool
and sands the landing (the Scab, his Patience); Velvet offers and the Bailiffs hit (the Catch); the Receiver is the
run's last and largest foe. A very strong deck may fell any of them on the first turn. The foes scale by each arm's own
table (1.2), much harder by the end in both (LN601).

### 11.4 The built things of a fight (story 12)

| Act | Built thing | Its place in the rules |
|---|---|---|
| 1 | Stairs, handrails, ledges | the spot's shape and kinds (Hands, grind) |
| 1 | Bells, organ pipes | the Sisters' hand bell (penance); the Shrine Walker's organ blast, a hit three times |
| 1 | A cathedral on legs | the Shrine Walker, a hard fight |
| 1 | The Pay Wagon | the boss: armour, cannon, the strongbox that takes coin |
| 2 | Trench walls, crater rims | ramp and bowl spots; the Teeming's ground |
| 2 | Wire, a wrecked tank, the flyover's broken end | gap and ledge spots |
| 2 | Pots and spits | the Cook's pot (squeeze); the Greedyguts' bite |
| 3 | Plinths, ropes, brass labels and stoppers | the Attendants' rope (spot closed) and polish |
| 3 | Pool coping, the stair set, the ditch | bowl and stairs spots |
| 3 | The pool's floor that heaves, the sand | the lord's heave (Block lost) and sand (landing less) |
| 4 | The Last Park's stair set, rails, bowl and ramp | every spot at once |
| 4 | A god's sign burning in each corner | each goes out as the bar holds four of its kind |

### 11.5 What is made from what was found

Board parts are made from what a run finds: wheels, bearings, trucks, grip tape, a better deck, from stashes, hard
fights and bosses, and her board shows each. Wheels's cans are bought. A debt is a crack of dark light in her board
until it is paid; a blessing is a change on her body for as long as she holds it (story 3.3).

---

## 12. The map and the run

### 12.1 The zine's page (MapRules in `yard/packages/core/src/content.ts`, as built in `content/map.ts`)

- **Kinds of stop:** Fight (a party at a spot, named on the page with its party and spot), Hard fight (ringed twice),
  Stash (a part of two), Rest (rest or fix, and the gods' offer), Shop (Wheels's cart), and the Boss.
- **Rows and widths:** nine rows of stops, two to four a row, then the boss. Row 0 is the act's first fight (Act 1 one
  stop, Acts 2 and 3 a fork of the act's two, `opens: "fork"`); rows 1 to 7 the pool's stops; row 8 Rests only.
- **Spacing:** no Hard fight, Stash, Rest or Shop twice running on a road; a hard fight from row 4, Stash, Rest and
  Shop from row 1; every road meets a fight once (`once`). Hard fights: two or three an act, each reached by two roads
  (`counts.hard: { least: 2, most: 3, ways: 2 }`, raised from one, with the story's two new ones, LN552).
- **A harder fight pays more:** 25 to 35 coin, rarer cards, and a part of two.
- **Act 4** has no page: the pump room, then the Last Park (ask `T2-fourth-act`).
- **The spacing the story needs:** the scenes of rows 6 and 10 every road crosses; home once an act after row 0.

### 12.2 The run's economy (LN538, LN540, LN541, LN545)

- She starts with 70 health and 99 coin. On Hard a Pebble joins the starter.
- **The first pick** is at the first home: one of three parts drawn at random (LN545), beside the gods' first offer.
- **Coin:** 10 to 20 a fight, 25 to 35 a hard fight, 95 to 105 a boss (Slay the Spire's).
- **After a fight:** one of three cards or none: commons 60%, uncommons 33%, rares 7% (a hard fight 45, 40, 15; a boss
  three rares and a part of three).
- **The shop:** seven cards (five at hard-fight odds, two the fights never show), three parts, a can, and a removal
  that shows the deck only when clicked. Commons 50, uncommons 75, rares 150, parts 150 to 260, removal 75 and 25 more
  each time.
- **A Rest:** 30% of her most health, or one fix. Between acts she heals 90% of what she is missing.
- **Cans** (Wheels's): six kinds, one fight each: 2 energy; draw 3; 12 Block; 2 Grip; a symbol of any kind; nothing
  decays this turn. Core has no carried one-use thing yet (ask `T3-cans`, open).

---

## 13. An example fight, turn by turn

Act 1's boss, the Pay Wagon, at a spot that wears grind and Hands, played by the searching player with a deck from the
middle of Act 1: four Ollies, three Braces, a Boneless, the Pebble, Frontside 180, Caballerial, 540, Kickflip,
Stalefish and 50-50, each arm's own card. The same draws in both arms (dev seed 1021, `trace.py`). Health and hits are
each arm's scale with this simulation's level (16.1): the wagon has 70 health in the session arm and 133 in the codex
arm.

**The session arm.**

| Turn | Her hand | The wagon shows | She plays | The bar, the line | She chooses | What happens |
|---|---|---|---|---|---|---|
| 1 | Caballerial, Ollie, Boneless, Frontside 180, Pebble | Armour Plates, a hit of 3 | Caballerial, Frontside 180, Ollie, Boneless | spin 3; 21 points; 4 Block | Land | 21 × 1.75 = 36. The wagon goes to 34 and plates up (11 Block). Her Block takes its 3 |
| 2 | Brace, Brace, Ollie, 50-50, 540 | Cannon, 7 | 50-50, Ollie, Brace | grind 1; 10 points; 13 Block (8 from 50-50 at a grind spot) | Ride on ("you take 0") | the cannon and the closing hit of 2 both hit Block. Decay takes the grind; the 10 points stay |
| 3 | Brace, Kickflip, Ollie, Ollie, Stalefish | Load the Strongbox, 4 | Kickflip (draws one), Stalefish, Brace | flip 1, Hands 2; 34 points; 2 Grip; 8 Block | Ride on ("you take 0") | Block stops the 4 and the closing 4. A Hands symbol is due; the flip is spent in its place |
| 4 | Frontside 180, Boneless, Ollie, 50-50, Brace | 3 | Frontside 180, 50-50, Ollie, Boneless | spin 1, grind 1, Hands 2; 52 points | Land | 52 × 1.25 = 65, through the wagon's plates and its last 34. Won, at full health |

**The codex arm.**

| Turn | Her hand | The wagon shows | She plays | The bar, the line | She chooses | What happens |
|---|---|---|---|---|---|---|
| 1 | Caballerial, Ollie, Boneless, Frontside 180, Pebble | Armour Plates, 4 | Caballerial, Frontside 180, Ollie | spin 3; 22 points; 6 Block | Ride on ("you take 2 and wipe out: 4 more, one less energy") | Block takes the 4; the closing 2 goes through; no Grip, so she wipes out: 6 health, the line kept. Decay: spin 3 to 2 |
| 2 | Brace, Brace, Ollie, 50-50, 540 | Cannon, 10 | 540, Brace (two energy) | spin 5; 35 points; 11 Block | Land | 35, spin's share 43, the length 5 × (20 + 28 for the ride) = 240: 318. The wagon's 133 goes. Won at 64 |

What the two show: in both, the ride is what made the big landing, and it was priced on the button before she chose.
The session arm builds a line behind Block and pays in symbols; the codex arm pays in health for one huge landing.

---

## 14. Copy checks

The research's table (`research.md` section 7), each in a line: what this design does to stay its own.

| Game | This design |
|---|---|
| Warhammer 40,000 | No names, factions, designs or tagline of it; every party, god and place is the game's own (LN266, LN274) |
| Its Chaos | Four gods of the game's own names and shapes, keyed to skating kinds; no domains-with-numbers, colours, marks, star or road to daemonhood |
| Its Orks | The Greedyguts want to eat her and bite to mend; no fungus, glyphs, Cockney, teeth-money or red-paint speed |
| Its Necrons | The Attendants polish and rope off a collector's exhibit; no tombs, ankhs or green pyramids |
| Trazyn | Lord Alabaster lifts spots out of the world and sands the pool; nothing kept as hard light |
| Hellions, Harlequins, Kult of Speed | Her board, leaps and speed are skating's tricks; no sky-gang, flip-belt or paint rule |
| Blood Bowl | No turnover: a ride never ends her turn on a failure, and the line is never lost to a hit she could see (LN501) |
| Grimdark Future | No party name is one of its 27 |
| Astartes | The finish only (T6's) |
| GW's 1980s look | Roots only (T6's) |
| 2000 AD | The way of drawing only (T6's) |
| 2000 AD's Chopper | The Levy want her loot, not an arrest |
| Tony Hawk's Pro Skater | No session clock, goals list, special meter, trick names of its own or display; the line is played in cards and priced by foes |
| Grab Your Deck | No fused trick names, balance pips or stickers; pursuers with wants price the line, and the bar decays by kind |
| Skate Summer | No balance track or left-right placement; a ride is a priced choice with a doubling closing hit |
| Balatro | Foes act every turn and the multiplier is a kind of trick on the bar; no hands, no joker row, no score target |
| Fights in Tight Spaces | No grid, no pushes, no momentum; the string is a line of kinds, cashed by a landing on one foe that spills |
| Neon White | No card is a gun or a move when discarded |
| The Silent and the Watcher | The count is the bar of four kinds that decays; no shivs, no stances |
| Rollerdrome | Tricks do not reload guns; they are the damage |
| Jet Set Radio | No tagging, turf or radio |
| Bomb Rush Cyberfunk | No REP, crews or boroughs; the pursuers want things from her, and the closing hit grows by turns ridden, not by heat |
| Skate Story | No deal as the run's frame (the gods offer at stops), no glass demon |
| OlliOlli World | Gods who sell power that costs later, not a utopia |
| Hades | The cost comes after the gift (codex) or the gift waits for the cost (session); no gate paid in health |
| The Binding of Isaac | The codex arm's price in most health is paid for a blessing, not a shop; the feat skips a debt and opens no room |
| Dead Cells | The feat is a line of kinds landed, not a kill count |
| Ghost Rider | Power by choice, refusable at every offer; no soul trade or flaming skull |
| Elric | No soul-drinking sword, no Law and Chaos |
| Monster Train | No shards or pact threshold; a debt is paid by a feat, and the world does not grow harder by it |
| Helldivers 2 | No capes, stratagems or democracy joke |
| Starship Troopers | No newsreel line or bug war |
| Warcraft's orcs | The Greedyguts drawn new (T6) |
| The Terminator | The Attendants are a collector's guards, not a hunter |
| Marvel's Collector | "The collector" stays a trope word; Lord Alabaster is his own |
| Alien; the Zerg | The Teeming eat the ground under her; their look is T6's |
| Mad Max | Machines of the far future; no chase rule |
| Darkest Dungeon's Hag; Zelda's Like Like | Eating is the Greedyguts' bite that mends and the Cook's pot; no swallow |
| Pac-Man | No pellet turns the hunt; a landing does |
| Untitled Goose Game | The Attendants' push is their polish and rope |
| Dead Space | No health on a suit's spine |
| MÖRK BORG | T6's |
| Lorelei | T6's |
| Slay the Spire | The fight screen is the shell's; the turn is a line that lands or rides, not cards resolving at once |
| Mothlight | The bar counts kinds of trick she arranges and decays on a ride; no count of cards played pays |
| Everybody Back In | Power given first (codex) or waiting on a feat (session), never a bet; no crowd or video |
| The King Below | The lord's ground is his exhibits; nothing fires in a row |
| Her Mark | The cost is the gods' and lands as Bailiffs or a toll; no Drunk, no rival meter |
| The Last Train | The gods sell and never hunt; nothing fires by itself on a turn |

The turn plays unlike the reference's and unlike every yard game's (B5.16-own-turn): nothing a card does happens until
the line lands, and the turn's real choice, land or ride, is priced by foes who close in harder each turn.

---

## 15. Engine size, from the research's account of what each kind costs (`engine-costs.md` section 3)

| Kind | What this design needs | Size |
|---|---|---|
| K1 the chain within a turn | the line: points, cards, bar, landing at `turnEnd` (built) | module S (exists; rewritten for the bar) |
| K2 a bail | gone (LN507); the wipe-out is each arm's, priced on the button | module S |
| K3 spin | the bar's spin count and each arm's step (built in `tuning`) | module S |
| K4 power now, cost later | blessings, debts, cuts or price (risk run state, `hub`) | module M |
| K5 a cost skipped by a feat | the feats by act, doubles, the seen rule, read from the landing's events | module S |
| K6 many parties | sixteen parties' moves on the line (`enemyOp`), the Lantern Men new | content M |
| K7 loot taken | the Levy, the Licensed, the strongbox (built) | none |
| K8 eating | the Greedyguts' bite and grab, the Teeming (built) | none |
| K9 ground | spots as case data, the rope (built) | none |
| K10 pursuit | the closing hit by turns ridden (no meter) | module S |
| K11 the run as sessions | the zine's page as built; two or three hard fights an act | content S |
| K12 the pilot | an open line priced by `value`; the ride's two-turn look in the turn search | sim S |
| New: the session arm's Bailiff | an arrival each fight while a debt is owed (`addEnemy`), most health cut | module S; core S if no verb lowers most health |
| New: the codex arm's line | an encounter the risk module schedules before the next fight | core M (ask `T3-judge-line`) |
| New: Act 4 | four acts, a second control at the turn's end | core M (ask `T2-fourth-act`) |
| New: god tricks, signature line | rules of the line (`land`, `ride`) | module S |

---

## 16. The simulation and its numbers

### 16.1 What it is

- **The population** (LN315): the story's cases, the 44 fights and three bosses of the built pack with their foes'
  move cycles; the parties' whistle, penance, polish, rope and sand are played, the rest of their moves are plain hits.
  One fixed road of twelve stops an act (two fights, a Stash, two fights, a Rest, a hard fight, a fight, the Shop, a
  fight, a Rest, the boss), its fights drawn from the act's page without repeats; then Act 4 as each arm writes it.
  Dev seeds 1000 to 1199 and confirm seeds 50000 to 50199, 200 runs a cell, the same seeds in every cell.
- **The players.** Random (random cards, lands three turns in four, takes blessings by a coin); greedy (the best
  landing now, rides only when Block covers it, takes the card of the best plain value); searching (every set of cards
  it can pay for, each foe to land on and Ride, each priced two turns deep on two sampled next hands, a leaf that prices
  the rest of the fight; drafts one kind and a splash). The searching player spends 95 to 99% of its energy and plays a
  card on 93 to 100% of its turns in every cell (LN315, LN90).
- **The level.** Each arm's own foe scale was not set for these players (the codex scale killed the searching player in
  Act 3), so each arm gets one health factor, set so the searching player taking nothing wins about half: 0.45 for the
  session arm, 0.6 for the codex arm. Both attempts met that number in their own simulations (side-by-side 6). The
  bargain is read against it.
- **The blessing players.** never; judge (weighs each offer: can the deck land the debt's feat in the act it will be
  asked, and afford the price); one (one an act, whatever is shown); own (session: only the deck's own god; codex: Acts
  1 and 2 with health to spare); all; chase (takes every blessing and drafts all four kinds, for the secret ending).

### 16.2 The main table (dev seeds; confirm seeds in brackets where run)

| Cell | session: whole run | Lord beaten | codex: whole run | Lord beaten |
|---|---|---|---|---|
| random | 0% (0%) | 0% | 0% (0%) | 0% |
| greedy | 2% (0%) | 24% | 0% (0%) | 36% |
| searching, judges each offer | 44% (47%) | 80% | 49% (53%) | 79% |
| searching, never takes | 48% (48%) | 94% | 51% (57%) | 76% |
| searching, one an act | 11% (8%) | 20% | 14% (17%) | 23% |
| searching, own god only | 32% (33%) | 56% | 46% (49%) | 78% |
| searching, takes all | 0% (0%) | 0% | 1% (0%) | 2% |
| searching, chases eight | 1% (0%) | 1% | 0% (0%) | 2% |
| searching, never rides (safe) | 2% | 50% | 0% | 42% |

Ride share of turn ends for the searching player: 79% (session), 60% (codex). Wipe-outs a run: 0.5 and 7.7. Rides of
two turns or more a run: 8.3 and 1.9. Where runs die (never takes): session Act 3 12, Act 4 91 of 200; codex Act 3 45,
Act 4 50.

### 16.3 LN315's five readings, by arm

1. **How often a run lands the feat that lets a debt go, and in which act.** The judging player: session 0.93 a run in
   Act 1, 0.09 in Act 2, none in Act 3; codex 0.32, 0.06, none. Doubles: 5 and 0 in 200 runs.
2. **The share of runs that take the gods' power, and what they win against runs that never do.** Session: 84% of the
   judge's runs take one or more; they win 46% against 51% on the same seeds taking nothing. Codex: 32% take; 54% against
   60%. Paired over all runs: session −4.0 points [−12.1, +4.1], codex −2.0 [−7.6, +3.6]. The power is not worth taking
   for these players in either arm, and the debt is feared.
3. **What a debt costs when it lands, against what the power gave.** Session: the judge's runs lose 13 of most health a
   run to the Bailiff's cut (3.3 cuts), and Lord is beaten 14 points less often [−20.1, −7.9], made back at the
   Receiver by blessings awake. Codex: 8.8 health a run in price, toll and the line's hits for the judge, 74 for one an
   act. In both, what the power gave is about what the debt cost, at best.
4. **Whether a route online turns the run into a cruise (LN296), or counts what a deck starts with (LN297).** No cruise:
   Acts 3 and 4 kill most of the runs that die, in both arms. No scaler counts a starter card: the starter's three cards
   print no symbol, and every scaler counts symbols, Grip, rides or blessings.
5. **How many parties' fights differ in what they ask.** Not read: the simulation plays five parties' moves. Section
   11.2 gives each party a move on the line; T5's players read it on the built pack.

### 16.4 The offer (LN317, LN322, LN323, LN324)

- **Taking everything is the worst way to play** in both arms (LN324): all and chase lose every run but one or two.
- **The judge refuses** 79% of Act 1 offers, 97% of Act 2's and all of Act 3's (session); 94%, 98% and all (codex). So
  the judging player weighs (LN323), but refusing is not a live choice past Act 1 (LN322 fails for both arms with
  these players).
- **The theory, tested.** Session: a blessing gives nothing until its feat, the feat needs the god's own kind, and the
  Bailiff doubles each turn under a player that rides on four turn ends in five. Halving his hit lifted own-god picking
  from 32% to 39% and left judging at 49% against 48% for never: the asleep blessing is the larger part. Codex: the
  price is 12 of a 70-health skater for a small power. At half the price judging wins 56.5% against 51% (+5.5), own 56%,
  and one an act 29% (from 14%). The price is the codex arm's lever; the asleep blessing is the session arm's.
- **Blessings taken** are spread across all twelve in both arms (the judge's most taken: More, Loophole and Afterglow
  in the session arm; Air, Nerve and Echo in the codex arm). No one gift dominates; none is worth its debt (LN573).

### 16.5 One kind and a splash (LN510, LN511)

| Deck plan (never takes) | session: whole run | paired against focus | codex: whole run | paired against focus |
|---|---|---|---|---|
| One kind and a splash | 48% | | 51% | |
| One kind only | 28% | −20.0 [−28.0, −12.0] | 34% | −16.5 [−25.4, −7.6] |
| An even mix | 60% | **+12.0 [+2.3, +21.7]** | 24% | −27.0 [−35.8, −18.2] |
| Best card by plain value | 40% | −8.5 [−17.8, +0.8] | 24% | −26.5 [−35.4, −17.6] |

Confirm seeds agree (session even +15.0, codex even −28.0). **The codex arm meets LN510 and LN511. The session arm does
not:** its even mix is best. The cause is question 6: only spin hits hard, so every deck needs spin, and a deck of all
four kinds has spin, Block, Grip and flips to ride it. Settling question 6 is the owner's; until then the session arm
carries this as its open fault.

By the deck's own kind (never takes, dev): session spin 82%, flip 32%, grind 22%, Hands 58%; codex spin 50%, flip 40%,
grind 48%, Hands 66%. Spin dominates the session arm as it did the build the owner played (LN558); the codex arm's
kinds stand level (LN568). Spin's share of all landing damage: 51% (session), 19% (codex).

### 16.6 The shared additions, on and off

| Addition | session | codex |
|---|---|---|
| God tricks, focus deck | +4.5 [+0.3, +8.7] | +4.5 [+0.7, +8.3] |
| God tricks, one kind only | 0.0 (Lord +4.0) | +3.5 [+0.6, +6.4] |
| God tricks, even mix | +2.5 [−2.2, +7.2] | +2.0 [−1.1, +5.1] |
| Signature line, focus deck | −2.0 [−8.9, +4.9] | **+12.0 [+5.9, +18.1]** |
| Signature line, even mix | −3.0 [−10.1, +4.1] | +4.5 [−1.4, +10.4] |
| The seen rule (one an act; own god) | 0.0, 0.0 | 0.0, 0.0 |

Last Rail kept her Block 3.9 times a run (session) and 1.0 (codex). The first splash bonus (a sixth more for each kind
beside a strict lead, out-v1) lifted the session arm's even mix by 13.5 points; the signature line does not. The seen
rule never bound: these players clear a second Act 1 debt too rarely to meet it. It is for the deck the owner built.

### 16.7 Each route's scaler, three ways (`lab.py`; Act 2 fights at full health, 100 seeds)

What the scaler's own "for each" adds to a landing that holds it.

| Route | session: alone | with partners | among random cards | codex: alone | with partners | among random cards |
|---|---|---|---|---|---|---|
| Spin (McTwist, Whiplash / Wind Up) | 34 | 53 | 34 | 0 | 22 | 5 |
| Flip (Roll Away, The Impossible / Roll Away, Pressure Flip) | 27 | 28 | 25 | 20 | 23 | 14 |
| Grind (Pop Out, Dig In / Pop Out, Crooked Grind) | 5 | 17 | 6 | 7 | 14 | 5 |
| Hands (Tweak, The Method / Hang On, Stalefish) | 35 | 35 | 26 | 12 | 31 | 10 |
| Ride (Hang On / Everybody Falls, Madonna) | 15 | 25 | 18 | 52 | 24 | 29 |
| Mix (Mixtape, Showboat / Bigspin, Half Cab) | 0 | 24 | 13 | 0 | 8 | 5 |

Asks nothing of the player (reads as high alone or among random cards as with partners): the session arm's flip
scalers (The Impossible feeds Roll Away itself) and Hands scalers (Grip lasts all fight, and Tweak and The Method make
their own); the codex arm's ride payers (they pay most in a deck that does nothing else but ride). Every other scaler
asks for its partners. A3 gives the self-feeders a count they cannot make themselves (Roll Away reads flips other
cards put; a Grip reader reads Grip spent, not held).

### 16.8 The rest of the owner's measures

- **The 540 alone (LN512, LN514).** The census arm (the starter, the card, no card after): the 540 wins no whole run in
  either arm. In the session arm it beats Lord in 59% of runs against 0% for the starter alone (Caballerial alone 20%,
  360 alone 23%); at 0 points it still beats Lord 53%. In the codex arm it beats Lord in none. The session arm's cause
  is spin's step on the starter's lines, not the card's number.
- **Stalling (LN562, LN563).** A session player that values a cleared debt three times as much, so it rides to build
  feats in front of the Bailiff: −0.5 [−3.1, +2.1]. No gain; his doubling hit pays it back. The codex arm cannot pay a
  debt in a fight at all.
- **Playing safe loses at the end (LN602).** Never riding: 2% (session) and 0% (codex) whole runs, while beating Lord
  50% and 42%.
- **The secret ending (LN621).** No player here redeemed Velvet in either arm. The chase player dies early (session:
  188 of 200 in Act 1; codex: 197 by Act 3). Both attempts' own planners reached it (7 of 200; 66 of 448); this
  simulation has no planner. Open.
- **Upgrades (LN530).** The searching player fixes at 91% of its Rests (session) and 51% (codex) when it has the health
  to; whether a fix beats a new card is not read here.

### 16.9 What the simulation cannot say

No number here is the built game's. Its foes are the built pack's cycles with five party moves; its road is fixed; its
players are simpler than the reference player; each arm's scale was set again by one factor. It reads both arms on one
ground, the measure the side-by-side found missing, and it reads its own shared additions on and off.

---

## 17. The owner's numbers and examples, as built

| Row | As he gave it | Where | Dated comment | Moved |
|---|---|---|---|---|
| LN264 | "yeah, consequences are for other people." | the gods' line when a debt goes | 2026-12-13 | no |
| LN605 | +0.25 a spin, an immediate extra 2× at the 720, +0.5 after | the session arm's spin step, exactly | 2026-12-19 | the codex arm halves it (its own move, in its `DESIGN.md`) |
| LN612 | eight blessings, two an act over four acts | the gods' screen | 2026-12-19 | no |
| LN619 | 2, then 4, 8, 16 | the closing hit | 2026-12-19 | no |
| LN611 | Ultimate or Hat Trick; the 4x4; the Groove | the feats by act | 2026-12-19 | no |
| LN615 | one feat one debt, a double two, a triple three; "Land X more" | the feats; the bar's hint | 2026-12-19 | no |
| LN621 | eight free and clear, the 8x4 at Velvet's 1 | Act 4 | 2026-12-19 | where the 8x4 is landed is the fork's (question 5) |
| LN618 | Grip off the closing hit; 3 Block a grind; a flip saves one more; spin's third; the Ultimate bonus | spots | 2026-12-19 | the codex arm: spin's sixth then third, the star on two fights an act |
| LN608 | a card that gives Block by grinds held | Dig In (session), Crooked Grind (codex) | 2026-12-19 | no |
| LN569 | a later debt asks a feat not yet used | the seen rule, Act 1 | 2026-12-19 | no |
| LN499 | four of a kind from the start, or after an upgrade | from the start: no upgrade is asked, and the seen rule and the act ladder make clears harder instead | 2026-12-19 | the designer's call (LN499), on the measure in 16.3 |

---

## 18. What stays open, worst first

1. **The bargain is solved toward refusal for these players in both arms** (16.3, 16.4): taking nothing is as good as
   judging, and refusal is not a live choice past Act 1 (LN322, LN560, LN565, LN567). The theory and its probe point
   at the session arm's asleep blessing and the codex arm's price. T5 reads both on the reference player first.
2. **The session arm's best deck is an even mix** (16.5, LN510, LN511), tied to question 6.
3. **No player here reaches the secret ending** (16.8, LN621); a planner for the Last Park is T5's.
4. **Three self-feeding scalers** (16.7): the session arm's flip and Hands readers, the codex arm's ride payers.
5. **The session arm's 540** beats Lord alone in 59% of runs (16.8, LN512).
6. **The parties' moves** are read by design, not by measure (16.3 reading 5, LN352).
7. **Two asks wait on core:** `T3-judge-line` (the codex arm's line between fights) and `T2-fourth-act` (Act 4).
