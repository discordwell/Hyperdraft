# The line: only-skating's mechanic, draft-1

Stage T3 (mechanic) of *Only Skating*, round r1, draft-1, 2026-12-13. One design, written blind. It is built on the
story (`docs/yard/only-skating/story/synthesis.md`, `yard/games/only-skating/bible/story.ts`), the picked style
(`docs/yard/only-skating/style/packet-hot-rose.md`) and the research (`docs/yard/only-skating/research/`).

The simulation that measured it is a throwaway model of this page, not the game. It lives in this seat's scratch
folder (`pnpm yard stage scratch T3 --game only-skating --round r1 --part p0 --seat draft-1`): `sim.mjs` (the rules,
the three players, the run), `jobs.mjs` (every reading), `probe.mjs` (one planned turn with a stated hand),
`example.mjs` and `example-page.mjs` (fights printed turn by turn), `runall.sh` (every job, each under one slot of the worker lock), and the
results in `out-dev/` (dev seeds 0 to 199), `out-confirm/` (confirm seeds 100000 to 100299) and `out-forks/`. Section 18
gives its numbers with their populations.

The owner's 720 is built as given (LN264, section 6). Every other number here is a starting number for T4. No target's
number is written here: targets live in `yard/harness/targets.ts`.

## 1. On one page

- **The turn.** Draw five, three Push. Every trick she plays goes into one open **line**: its points add up, and so
  does its **spin**, in half turns. Nothing hits until the line lands. At the end of the turn she either **lands it** on
  a foe, or **keeps rolling** with it through the foes' turn. While she is rolling, a hit that gets past her Lead knocks
  her off: a **fall**. The line is lost and the fall costs skin.
- **What is scarce in a turn:** Push. Each one buys a trick for the line or the Lead that keeps the line alive through
  their turn.
- **Spin multiplies the line when it lands:** half again for each half turn. Spin counts only this turn's tricks: a
  line she keeps rolling keeps its points and starts its spin again. So a long line is built low and landed big.
- **The 720.** A line that lands with four half turns is a 720: three times its points. If she owes the dark gods, they
  let one debt go and say the owner's line: "yeah, consequences are for other people."
- **The dark gods** offer one gift an act. It works at once and opens a **crack** in her board. A crack comes due at her
  next fall or at the act's boss, whichever comes first: a **Bailiff** comes in, takes the gift back for good and hooks
  her every turn of that fight. He cannot be outskated. A 720 sends him off, and she keeps the gift.
- **Four growth systems that multiply:** the deck (its tricks), fixing the board (tiers), board parts (relics), and the
  gods' gifts. A line's damage is its points times its spin; each system raises the tricks a turn, the points a trick
  or the spin, and the three multiply.
- **Four routes:** Big Spin (spin), the Long Line (grinds carried across turns), Tech (flips that dig), the Bargain
  (gifts kept by 720s). A grind line landed with a big spin is the hybrid every route can reach for.
- **Engine size:** core none (one S verb at T4, section 15); two modules, `line` (defining, S plus a spot part of M) and
  `debt` (risk, M); a client of M (the line, the spin dial, the cracks, the Bailiff, two end-turn buttons).
- **Measured** on 300 confirm seeds (section 18): the searching player wins 27.0% of whole runs refusing the gods and
  50.3% taking what fits its route, the greedy player 2.7% and 11.3%, the random player none. Taking every gift wins
  53.3% and loses 106 runs of 300 in Act 1 (refusing: 18): the power is worth taking and the debt is feared. The
  smart player lets a debt go with a 720 in 77.3% of runs, most first in Act 2.

## 2. The turn, rule by rule

1. **Turn start.** Lead goes. A line she kept rolling is still open: its points stay, its spin goes back to 0. A crack
   that came due brings its Bailiff in (section 5). She draws five and has three Push.
2. **A trick** is a card with a kind (air, flip, grind, grab or carve), points, and sometimes spin in half turns. Played,
   it costs its Push and adds its points and its spin to the line. A card with no kind (Weave, Bail Roll) adds nothing
   to the line.
3. **Lead** is the game's Block: cards give it, the foes' hits spend it, and it goes at the start of her turn.
4. **The end of the turn is one choice** (the module's payload): **Land it** on a foe that stands (`land:<foe>`), or
   **Keep rolling** (`roll`). The menu lists Land on every foe the line can reach and Keep rolling while the line holds
   a trick.
5. **Landing.** The line deals its points times (1 + half turns ÷ 2), rounded down, to the foe she names. What is left
   over runs on to the next foe in the row. The line empties.
6. **The 720.** A line that lands with four half turns or more is a 720 (section 6).
7. **Keep rolling.** The line stays open through the foes' turn.
8. **The fall.** While she is rolling, the first hit that gets past her Lead knocks her off unless something holds the
   line: its last trick is a grind (she is locked on the rail), or a card played this turn holds it (Stalefish), or the
   gift Grip. A held line takes that hit to her skin and stays. A fall loses the line and costs 1 skin for every 4
   points in it, rounded up. A fall while she owes the gods brings a Bailiff (section 5).
9. **Knocked off whatever her Lead.** A few foes' acts knock a rolling skater off with no hit needed: the Huntsman's net,
   the lord's heaving floor. The intent says so.
10. **The spot.** Every fight is at a spot with a shape and three **features** (section 9). While a feature is left,
    the shape's rule holds. Some foes take features.
11. **The fight is won** when every foe but the Bailiffs is down; the Bailiffs leave with the fight.

**How it differs from the reference turn.** In Slay the Spire each card does its work as it is played and the turn's
end does nothing. Here no trick hits on its own, the turn's end is the decision, and a turn's work can be carried into
the next at a risk the foes' intents show (section 17 compares it with each earlier yard turn).

## 3. What is scarce in a turn

**Push is scarce: each one buys a trick for the line or the Lead that keeps the line alive through their turn.**

Behind Push, in a fight, the line itself is scarce across turns: every turn she keeps rolling adds to what she can land
and to what a fall would take. Behind that, in a run, the spin that multiplies it: spin tricks are few, cost more Push
for fewer points, and are worth little in a line with nothing in it.

## 4. The counts on the screen (LN172, LN174)

Every count below is on the fight's screen. The last column is the decision only that count asks.

| Count | What raises it | What spends it | What it does | What a player would say | The decision only it asks |
|---|---|---|---|---|---|
| **Push** (3 a turn) | the turn's start; Speed; Owe It | every card's cost | buys plays | "Push is what I spend to play tricks." | which cards this turn |
| **Line** (points) | every trick | landing; lost in a fall | becomes the damage when she lands | "The line is what I hit them with when I land." | land now, or keep rolling |
| **Spin** (shown 180, 360, 540, 720) | spin tricks, this turn only | landing (it resets each turn) | multiplies the line: half again a half turn; at 720 the gods let a debt go | "Spin multiplies my line. A 720 gets the gods off my back." | spend Push on spin, which is worth little alone |
| **Lead** | Lead cards | foes' hits | blocks; and while rolling, a hit that gets past it knocks her off | "Lead is how far ahead I am. If they reach me while I'm rolling, I fall." | how much to hold back from the line |
| **Skin** | rests, a few tricks | hits, falls | her health | "Skin is how much I can take." | (the chassis's) |
| **Cracks** (one a debt) | taking a gift; Owe It; Borrowed Air | a Bailiff comes due (fall or boss); a 720 lets one go | each is a Bailiff coming | "Every crack is a Bailiff. Fall, or reach the boss, and he comes." | take the power, and plan the 720 that keeps it |

**Two counts never do one job.** Line is how much; spin is how many times, and the 720. A deck can build a big line
with no spin (the Long Line) or land small lines with big spin (Big Spin); each asks a different card. Lead and skin are
the chassis's two. Cracks are the only debt count: the Bailiff on the board is a crack come due, not a second count.

**No count pays only at one far number.** Spin pays at every half turn (×1.5, ×2, ×2.5); the 720 is its fourth step,
not its only one. The line pays at every landing.

## 5. The dark gods: gifts, cracks and Bailiffs (`debt`, the risk module)

**What they sell** (the story's five: "speed, air, grip, nerve and luck"):

| Gift | What it gives, from the moment it is taken |
|---|---|
| Speed | 1 more Push each turn |
| Air | a line she keeps rolling keeps its spin |
| Grip | a rolling line holds on the first hit that gets through, each turn |
| Nerve | 5 Lead at the start of each turn |
| Luck | draw 1 more each turn |

- **Where.** Once an act: at the act-1 stash beside its opening choice (story 6.4), then at the first Rest she takes in
  each act, from the dark. Two gifts are offered; she may take one or none. It is the risk module's act between
  fights (`hub`), named with what it gives and its price: "Speed (a crack)".
- **Given first, paid later (LN262).** The gift works at once. It opens a crack in her board, which every picture
  shows.
- **When a crack comes due.** At her next fall, or at the act's boss, whichever is first. At a fall, one crack comes
  due (the oldest) at the start of her next turn. At the boss, every crack comes due, one a turn from the first turn.
  No crack waits on a count of turns or fights (L75): it waits on her falling or on her reaching the boss, both of which
  she sees coming.
- **What it costs.** The crack's Bailiff comes in, takes its gift back for good, and hooks her every turn of that
  fight: 4 + 2 for each act + 2 for each crack still open, and a hook that gets through takes coin as well. He cannot be
  outskated: the line goes past him. He leaves with the fight, or when a 720 sends him off. A crack from a card (Owe It,
  Borrowed Air, the Owing's Dark Gift) has no gift to take; its Bailiff only hooks.
- **The 720 (LN263).** A 720 landed while she owes lets a debt go: a Bailiff on the board leaves and gives the gift
  back, or else the oldest crack closes. The gift is then hers, debt-free.
- **No debt outlives the run.** Every crack still open comes due at the last boss.
- **L62.** `debt` writes only its own state: its run state (gifts, cracks), the Bailiffs it told, and the foes it adds
  and sends off through core's verbs (`addEnemy`, `defeatEnemies` as fled, `dealHit` through the Bailiff's own intent).
  It reads the line's public state (its falls this fight) at its turn start, and hears the line's `seven20` event at the
  turn's end. It never writes the line, its spin or its points. Air and Grip are read by `line` from the run's gifts.
- **What the debt is not.** It is not beast's dare (a bet that pays nothing until won): the gods give first. It is not
  Drunk (a cost paid the next turn whatever happens): a crack waits for a fall or a boss, and a trick can cancel it.

**Relics that lean into it (B1.4-risk-relics).** Stopper Grip: a Bailiff hooks for half. Wrapped Griptape: cards that
count gifts count each twice. Deep End Coping: a 540 lets a debt go as a 720 does.

**Why this shape.** Four shapes were measured (section 18.3). A debt paid once to a Bailiff she can outskate cost 2.4
skin a landing, and taking every offer was plainly best (74.0% against 53.0% for the selective player): nothing to
fear. With the take-back, taking every offer still pays on average (53.3% against 27.0% refusing), but it loses 35% of
runs at the first boss against 6%, and paired by seed it helps 127 runs and hurts 115: a gamble, which is the owner's
sentence as a rule, "never ends well, unless you can do a 720."

## 6. The 720 (LN263, LN264)

- **Built first exactly as given.** The 720 is two full turns in the air: four half turns. In `line`'s tuning:
  `seven20: 4` with the dated comment `// 2026-12-13, LN264: the owner's example, a 720, built as given`. The gods' line
  is the story's `gods/let-off`, "yeah, consequences are for other people.", said once each time a debt is let go.
- **It is a trick in one turn.** Spin counts only the turn's tricks (rule 1), so a 720 is four half turns played in one
  turn: two 360s, a 360 and two 180s, a 540 and a 180, or a 360 in a bowl with a 180. A carried line lands with the
  landing turn's spin, so a long grind line finished with a 720 is three times everything in it.
- **It is visible before it lands.** The spin dial shows 180, 360, 540, 720 as the turn's tricks go in; the end-turn
  button's forecast shows the landing's damage and, while she owes, "the gods let a debt go".
- **How rare.** Section 18.2: a run built for spin lands one in most fights once its spin cards are in; a run that is
  not built for it lands few.

## 7. Growth systems and routes (L9)

**The four systems.** A landed line deals (points of its tricks) × (1 + spin ÷ 2).

| System | How it grows | What it multiplies |
|---|---|---|
| The deck | tricks taken after fights and at Wheels's cart | the tricks a turn holds, their points, their spin |
| Fixing the board (tiers) | at a Rest, one trick a tier up | a trick's Push (a 360 for 1), its points, its spin |
| Board parts (relics) | stash, hard fights, bosses, the cart | points on every trick of a kind, spin on the first spin, Push, holds |
| The gods' gifts | once an act, at a price | Push, draw, Lead, holds, spin kept |

Points times spin is a product, so each system multiplies the others: a part that adds 2 to every grind is worth more
in a turn of four grinds (Push from Speed, a grind fixed to cost 0) and more again when that line lands at 360.

**The routes.** Each scaler counts something the starter does not hold (LN297); each needs partners (section 18.6).

| Route | Scaler (the count) | What the player arranges to feed it | Its height ("breaks the game a little") | What it is not |
|---|---|---|---|---|
| **Big Spin** | spin in the landed line; Lien Air pays 2 a half turn | spin tricks (the starter has one 180), Wind Up before a spin, Crater Wheels, bowls on the map, fixing 360s to 1 Push | a 720 most turns: three times a line with Lien Air in it, and every crack let go, so every gift is kept | a deck of spin alone: a 720 with nothing in the line is three times little |
| **The Long Line** | grinds already in the line (50-50, Crooked, Smith pay for each), across turns | grinds (none in the starter), Lead to keep rolling, a line ending on a grind to hold it, Shrine Trucks, rails and ledges on the map | a line carried three turns: each grind pays for every grind before it, and one big spin lands it all | a grind played alone: each pays for the grinds before it |
| **Tech** | flips in the line (Varial 4 each, Hardflip 1 each); Kickflip digs one more for each flip before it | flips (0-Push Kickflips and Nollies), the floor and ledges, Organ-Pipe Tail | six or seven flips a turn, each digging deeper, Varial landing for 20 or more | digging once: the second flip digs further than the first (L26) |
| **The Bargain** | gifts held (Dark Ollie 3 each; Wrapped Griptape doubles) | taking the gods' offers, and the 720s that keep them (Borrowed Air spins on credit), Stopper Grip | all five gifts kept: four Push, six cards, Lead and holds every turn | gifts alone: each goes back at the act's boss |

- **None reaches its height alone or beside any cards.** No scaler grows by itself with turns, and none pays for being
  played last: Lien Air counts spin, Crooked counts grinds, Varial counts flips, Dark Ollie counts gifts. The one card
  that counts kinds (Switch-Up, rare) is the variety payer of L28 and no route's scaler.
- **More than one dimension (LN137).** Each route still decides late in a run: Big Spin when to spend Push on spin and
  when on Lead, and whether a gift is worth the 720 it needs; the Long Line how far to carry and when a foe's act (a net,
  polish) forces a landing; Tech what to dig for; the Bargain which gift, and the boss it must reach a 720 before.
- **A power is priced by what holding it costs (LN139).** Board parts and tiers keep no place and are small (1 or 2
  points a trick). The gifts keep no place and are large; each is priced by its crack, which takes it back at the
  act's boss unless she lands a 720. Section 18.3 measures a gift held free against the same gift with its crack.
- **Defense that pays twice (LN141).** Lead keeps her skin and keeps the line rolling: one play, two jobs. It is
  measured as a scaler is: the share of turns she keeps rolling, and what a deck with no roll wins (section 18.4). The
  one card that gives Lead and points (Boardslide, 3 and 4) is priced under a plain card of each.
- **Snowballing stays (L133, P1).** The 720 multiplies by three and the long line grows with the square of its grinds;
  each keeps its own steep cost: spin tricks are poor alone and dear in Push, and the long line risks a fall that grows
  with it (1 skin a 4 points) and brings a Bailiff while she owes.

## 8. The core mechanics and the sample pool (LN177)

Three core mechanics: **spin**, **the roll** (keeping a line through the foes' turn) and **cracks**. The line itself is
the chassis's: every trick feeds it, so it is counted by none of the three.

The sample pool is the simulation's 27 cards (26 found, 1 the Owing's offer) plus two marked "page only", which no
simulation played. A3 builds the pool; these show each mechanic's shapes. Shares are of the 26 found cards; the floors
are `docs/yard/research/reference-mechanic-share.md` section 8.

**Starter (10):** Ollie ×5 (1 Push, air, 5), Weave ×4 (1 Push, 6 Lead), Frontside 180 (1 Push, air, 3, a half turn).
Plain hits and blocks any deck could hold (LN77); the one 180 shows spin and is the only spin the starter has.

| Card | Push | Kind | Does | Spin | Roll | Cracks |
|---|---|---|---|---|---|---|
| Backside 360 | 2 (1 fixed) | air | 4, two half turns | makes (at once) | | |
| Pop Shove-It | 1 (0 fixed) | flip | 3, a half turn | makes (cheap) | | |
| Tre Flip | 2 | flip | 6, two half turns | makes (with points) | | |
| Frontside 540 | 2 (1 fixed) | air | 3, three half turns | makes (big, rare) | | |
| Wind Up | 0 | carve | the next spin trick this turn turns one more half | converts (readies) | | |
| Lien Air | 1 | grab | 2, and 2 for each half turn in the line | pays | | |
| Revert | 1 (0 fixed) | carve | land the line now on a foe; a new line starts | cashes in | cashes in | |
| Stalefish | 1 | grab | 3; a rolling line holds on the first hit this turn | | makes (a hold) | |
| 50-50 | 1 | grind | 3, and 3 for each grind already in the line | | pays | |
| Crooked Grind | 1 | grind | 2, and 4 for each grind already in the line | | pays | |
| Feeble Grind | 0 | grind | 1, and 2 for each grind already in the line | | pays (cheap length) | |
| Smith Grind | 2 (1 fixed) | grind | 6, and 5 for each grind already in the line | | multiplies | |
| Boardslide | 1 | grind | 3 and 4 Lead | | makes (Lead to roll) | |
| Bail Roll | 0 | none | 3 Lead; a fall this turn costs no skin | | softens | |
| Kickflip | 0 | flip | 2; look at the top card and keep or bin it, one more look for each flip before it | | | |
| Heelflip | 1 | flip | 5; draw 1 if a flip is already in the line | | | |
| Varial | 1 | flip | 2, and 4 for each flip already in the line | | | |
| Hardflip | 1 | flip | 5, and 1 for each flip already in the line | | | |
| Nollie Flip | 0 | flip | 1; put your best binned card back on top, twice with a flip before it | | | |
| Switch-Up | 1 | carve | 1, and 2 for each kind in the line (rare; L28) | | | |
| Dark Ollie | 1 | air | 3, and 3 for each gift held | | | pays |
| Owe It | 0 | none | 2 Push; a crack | | | makes (Push now) |
| Borrowed Air | 1 | grab | 2, two half turns; a crack | makes | | makes (spin now) |
| Cut a Deal (page only) | 0 | none | draw 2; a crack | | | makes (cards now) |
| Bad Credit (page only) | 1 | grab | 2, and 2 for each crack open and each gift held | | | pays |
| Powerslide | 1 | carve | 8 Lead | | leans | |
| Tic-Tac | 1 | carve | 2 and 5 Lead | | leans | |
| Manual | 1 | carve | 3; draw 1 | | | |
| Dark Gift (the Owing's) | 0 | none | 2 Push, a half turn; a crack; gone after | makes | | makes |

Shares, strict (makes, pays, converts, multiplies, cashes in) and wide (with leans), of the 26 found cards:

| Mechanic | Strict | Wide | Board parts that act on it (own: makes or pays) |
|---|---|---|---|
| Spin | 8 of 26 (30.8%) | 8 (30.8%) | Crater Wheels (makes), Deep End Coping (pays), Gap Bearings (pays, page only): 3, 2 own |
| The roll | 8 of 26 (30.8%) | 10 (38.5%) | Shrine Trucks (pays), Trench Deck (makes), Marble Bearings, Sandbag Pads: 4, 2 own |
| Cracks | 3 of 26 (11.5%); 5 of 28 (17.9%) with the two page-only cards | the same | Stopper Grip, Wrapped Griptape, Deep End Coping, Owing's Bearings (pays, page only): 4, 1 own |
| All three, a card once | 17 of 26 (65.4%) | 19 (73.1%) | |

Spin and the roll clear the floors (5 cards, 6.7% strict, 12% wide, 3 parts, 1 own). **Cracks do not** in the
simulated pool: 3 cards, and no simulated board part that makes or pays a crack. The two page-only cards and the
page-only Owing's Bearings bring it to the floors; no simulation played them. It is open (section 19).

**Board parts** (relics), each named for the place it came from (story section 12, "what is made from what"):

| Part | From | Does |
|---|---|---|
| Crater Wheels | *The Crater* | the first spin trick each turn turns one more half |
| Shrine Trucks | *The Wrights' Shrine* | every grind adds 2 more |
| Trench Deck | *The Long Trench* | keeping rolling gives 4 Lead |
| Organ-Pipe Tail | *The Walking Cathedral* | the first flip each turn looks at 2 more cards |
| Plaza Wax | *The Plaza* | landing a line of three kinds or more draws 1 next turn (L28) |
| Bell-Metal Bearings | *The Bell Tower* | every trick adds 1 more |
| Marble Bearings | *The Nave* | the first fall each fight does not happen (L21: lifts the roll's limit) |
| Sandbag Pads | *The Flyover* | a fall costs no skin (L21) |
| Pay Wagon Axle | the Pay Wagon | 1 more Push on the first turn of a fight |
| Stopper Grip | *Spoken For* | a Bailiff hooks for half (B1.4) |
| Wrapped Griptape | the act-1 stash | cards that count gifts count each twice (B1.4) |
| Deep End Coping | *The Deep End* | a 540 lets a debt go as a 720 does (B1.4, L21) |
| Gap Bearings (page only) | *The Closed Bridge* | landing a 360 or more draws 1 next turn |
| Owing's Bearings (page only) | *The Owing* | 2 Lead at the start of each turn for each crack open |

## 9. Spots: the built things of a fight (story section 12)

Every fight is at a spot the story names (the bible's `page`: stairs, rail, ledges, bowl, ramp, gap, floor), and the
spot is in the fight: three features (a stair set's flights, a rail's lengths, a crater's rim) and a rule that holds
while one is left.

| Shape | Its features (the story's built things) | Its rule |
|---|---|---|
| Stairs | the flights of the Holy Stair, the Stairs of Old | every air trick adds 2 more |
| Rail | handrails, the shrine's rail, stoppered rails | every grind adds 2 more |
| Ledges | ledges, plinths, the plaza's hundred ledges | every grind and flip adds 1 more |
| Bowl | crater rims, the Deep End's coping | the first spin trick each turn turns one more half |
| Ramp | the bell ramp, the organ-pipe quarter pipe, trench walls | the first trick each turn adds 3 more |
| Gap | the closed bridge, the flyover's broken end | a landed line of four tricks or more deals 6 more |
| Floor | black marble, a chewed road, the dome's floor | every flip adds 2 more |

- **Foes take the ground.** The Teeming chew a feature each turn; the lord's floor fills with sand (a feature each
  time); the Attendants rope off a kind for a turn (stoppers on a rail: no grinds; velvet rope round the exhibit: no
  airs). With no feature left, the spot's rule stops.
- **The spot's trick** (the case's optional step) is a count the line keeps: grind every ledge or rail (land a line
  with three grinds there), jump the gap or carve the rim (land a 360 there), ring every bell or cross the nave on one
  push (land a line of four tricks). It pays at once, as the story lists.
- **The map shows each fight's spot** before it is chosen (ask `T2-party-mark`), so a spin deck goes looking for bowls
  and a grind deck for rails: a route is planned on the page.
- **What is made from what was found.** A hard fight's or a boss's board part is made from its spot's stuff and named
  for it (section 8), and shows on her board in every picture. A crack shows on the same board.

## 10. The parties and what each asks (LN259 to LN261, LN269, LN273)

Each party's want is a threat to the line, so its fight asks a different play, not only bigger numbers. Section 18.5
measures which of them move the searching player's play against a fight of the same numbers with no want.

| Party | Want (story) | In the fight | What it asks |
|---|---|---|---|
| The Levy | her loot | three or more weak bodies; Shake Down: a hit that gets through takes coin as well | Lead against the bag; a big line that runs through them all |
| The Provosts | an example | a fall in front of a Provost costs 8 more skin | do not gamble a roll here |
| The Sisters of the Stair | her back up the stair on her knees | Penance: next turn, every air trick costs 3 skin | play grinds and flips the turn after |
| The Wrights | her wheels | Unbless: a board part stops working for the fight | race them, or lose the parts |
| The Unbending | her standing still | turn round (nothing), then a 22 hammer; they cannot turn: a line with a 360 or more deals double, a straight line half | spin, and keep Lead for the hammer |
| The Attendants | her off the exhibit | Polish: a line she is rolling loses half; Rope off: a kind barred next turn | land, don't carry; switch kinds |
| The Greedyguts | to eat her | Bite: mends what gets through; Grab: a hit that gets through means no airs next turn | Lead up, or lose her air |
| The Teeming | the ground under her | many small bodies; Chew: the spot loses a feature | use the spot early; land through them |
| The Owing | her to take the offer | Offer: a Dark Gift in her hand next turn (2 Push and a half turn, a crack) | take power in the fight, or not |
| The Licensed | her loot, licensed | Tax: her next landed line deals half; Seize: takes coin | keep rolling past a tax turn |
| The Huntsman | the fastest thing left | Net: knocks a rolling skater off; a heavy spear between nets | land on net turns, carry on the others |
| The Mummers | her to fall on cue | masks hide their intents (section 12); Cue: the last trick of her next landed line does not count | play a grab to see; end the line on a cheap trick |
| The Oathless | her signed up to the gods | each hit grows 4 for every crack she owes; Offer | come to them owing nothing, or land 720s |
| The Forewarned | her turned back | they have seen it: a line with no flip in it deals them half | put a flip in every line |
| The Bailiffs | what she owes | collectors in their own fight; the debt's Bailiffs (section 5) | (a Bailiff fight is harder while she owes) |

**The bosses threaten on their own turns (LN74).** None idles; a very strong line may still fell one on the first turn.

- **The Pay Wagon** (Colonel Grimshaw). Strongbox: 8 and takes coin; then calls one trooper (one at a time,
  B5.13-summons); then the cannon, 18. Each round adds to every hit. The cannon makes it a threat whatever the strongbox
  takes (ask `T1-threat-loot`).
- **Gristle the Cook.** Grab, 12 (no airs next turn if it gets through); the pot mends him 15; the cleaver, 20, which
  grows 4 each swing: the gods' gift in it ramps him.
- **Lord Alabaster.** The floor heaves (12, and knocks a rolling skater off); Polish (10, halves a rolled line); Fill it
  in (8, the pool loses a feature); the glove, 30. He bought the gods' power: his floor's crack is the fight's.

## 11. The safe wait (LN180, L76)

**No state stops the foes and keeps her safe.** Lead lasts one turn. Keeping a line rolling stops nothing: the foes hit
every turn, and every turn she rolls the line is bigger and a fall takes more (1 skin a 4 points), brings a Bailiff
while she owes, and gives the Attendants and the lord more to polish. Every foe's hits grow each time its pattern
comes round. The slow line (Lead every turn, carrying a growing line) costs more the longer it is held. Lingering earns
nothing: a fight pays the same however long it lasts, and a fight is won by landing.

## 12. Hidden intent (B5.23-hidden)

Only the Mummers hide their intents, behind masks. The answer is in her hand and on the screen: a grab trick played
this turn shows every Mummer's intent until the turn ends (from the air she sees the stage). The masks are drawn and
the rule is on their plate. The searching player plans a masked Mummer at his worst until it plays a grab. The
Forewarned do the opposite: they show their next two intents.

## 13. The map (`MapRules`)

The run is travelled on the zine's double page (story 6.1 to 6.3).

| | |
|---|---|
| **Kinds** | Fight (`fight`, normal, named: the spot and the party shown), Hard fight (`fight`, elite, named), Stash (`prize`: a board part from two, a little coin), Rest (`either`: rest or fix the board; the gods' offer at the first one an act), Shop (`fence`: Wheels's cart), Boss (`last`) |
| **Rows** | 9 rows of stops before the boss (story rows 1 to 5, 7 to 9 and 11) |
| **Width** | 2 to 4 (a row of 3 on the first and last rows) |
| **Scenes** | Home as the run comes to row 1 (story 1.5); the midpoint as it comes to row 5 (story 6); the late scene as it comes to row 8 (story 10) |
| **Spacing** | `first`: plain fights; `beforeLast`: Rest; `notTwice`: Hard fight, Rest, Shop, Stash; `from`: Hard fight and Rest 2, Shop 1, Stash 2; `counts`: Hard fight least 2, most 3, ways 2 |
| **Cases** | `caseRows` from the bible's pool rows; `follows`: the bible's six pairs, dealt as entered |

**A harder fight pays more:** a hard fight pays a board part, a card from better odds and 30 coin; a plain fight a
card and 15. Fighting every fight on the way is a whole way through with nothing extra (L76). Rest, Shop and Stash
each take a fight's place (B5.14-office), the same in every act.

## 14. An example fight, turn by turn

Act 2, *The Huntsman*, a hard fight on the floor (every flip adds 2 more). Scuff has 50 skin of 80 and Speed from the
gods (4 Push a turn; one crack). The Huntsman: 128. His acts in order: Net (8; knocks a rolling skater off), Spear
(16), Mark (11); then again, each 2 harder. Her deck: Ollie ×4, Weave ×3, Frontside 180, Backside 360 (fixed: 1 Push),
Pop Shove-It, Lien Air, 50-50, Crooked Grind, Feeble Grind, Kickflip, Powerslide, Stalefish.

**Turn 1.** He intends Net. Hand: Ollie, Kickflip, Weave, 50-50, Crooked Grind.
- A net knocks a rolling skater off whatever her Lead, so this line must land.
- Kickflip (0 Push): 2 + 2 for the floor = 4; she looks at the top card, a Weave, and bins it.
- 50-50 (1): 3. Crooked Grind (1): 2 + 4 for the grind before it = 6. Ollie (1): 5. Weave (1): 6 Lead.
- Line 18, no spin. She lands it: the Huntsman 128 → 110. The net, 8, takes her 6 Lead and 2 skin: 48.
- Had she kept rolling, the net would have knocked her off: a fall of 5 skin, and, owing, a Bailiff in at her next
  turn to take Speed back and hook her for the rest of the fight.

**Turn 2.** He intends Spear, 16. Hand: Weave, Powerslide, Feeble Grind, Ollie, Stalefish.
- Feeble Grind (0): 1. Ollie (1): 5. Stalefish (1): 3, and the line holds on the first hit that gets through.
- Weave (1) and Powerslide (1): 14 Lead.
- Line 9. She keeps rolling. The spear, 16, takes the 14 Lead and 2 skin: 46. Stalefish holds the line.

**Turn 3.** He intends Mark, 11. The line is still open: 9 points, its spin back to 0. Hand: Backside 360, Pop
Shove-It, Frontside 180, Lien Air, Ollie.
- Backside 360 (1): 4, two half turns. Pop Shove-It (1): 3 + 2 for the floor = 5, a half turn. Frontside 180 (1): 3, a
  half turn. Four half turns: a 720.
- Lien Air (1): 2 + 2 for each of the four half turns = 10.
- Line 9 + 4 + 5 + 3 + 10 = 31, times 3 = 93. She lands it: the Huntsman 110 → 17.
- A 720 while she owes: the gods let the crack go. "yeah, consequences are for other people." Speed is hers to keep.
- Mark, 11, with no Lead: 35.

**Turn 4.** He intends Net, 10. Hand: Ollie, Ollie, Weave, Crooked Grind, 50-50.
- Ollie 5, Ollie 5, 50-50 3, Crooked Grind 2 + 4 = 6: line 19. She lands it: the Huntsman falls. She ends on 35.

What it shows: a turn that had to land (the net), a turn that carried (Lead and a hold), the carried points multiplied
by the next turn's spin, the 720 that lets a debt go, and the order that matters (Lien Air after the spin, Crooked
after the grind). Every number follows the rules above: `example-page.mjs` plays this fight with these hands, and the
searching player makes these plays and ends on 35 (`example-page.txt`).

## 15. Engine size, from the research's account (`engine-costs.md`)

| Kind | Here | Size |
|---|---|---|
| K1 a trick chain within a turn | the line: a module count grown by each card's `mech` operation, cashed at `turnEnd` (land) or by Revert's `mech` | core none; module S; client S |
| K2 a bail | the fall: `beforeBlock` sees every hit while she rolls; holds (last trick a grind, Stalefish, Grip) | core none; module S |
| K3 spin | a module count, reset at the turn's start, read at `seven20: 4` with its dated comment | core none; module S |
| K4 power now, cost later | `debt`: gifts and cracks in its run state, offered through `hub`, billed at `turnStart` | core none; module M |
| K5 a cost skipped by a feat | `debt` hears `line`'s `seven20` event at the turn's end | core none; module S |
| K6 many parties | 15 parties and the gods (story 5.3); a party is content's naming | content and art: L |
| K7 loot taken | Levy, Licensed, Bailiffs, the Pay Wagon: `gainGold` with a negative delta from a module's enemy op | module S |
| K8 eaten | the Greedyguts' bite (`mend` of what got through) and grab (a module mark read by `canPlay`) | bite: module S; grab: module S |
| K9 ground | the spot's shape and three features in `line`'s fight state; rope-off by `canPlay`; chew and fill by an enemy op | module M; client M |
| K10 pursuit | not used: fights are won by landing lines, not by escape | none |
| K11 sessions | no clock (L75); the spot's trick is the case's optional step, filled by the module | core S if the step must read a module count (ask held by T4) |
| K12 the pilot | the payload is `land:<foe>` or `roll`; the search grows a turn's cards in every order (`endTurn.search.grow`) | read at A2 |

**One core verb at T4.** Speed adds a Push at each turn's start. The contract has a `draw` member for Luck and core's
`addBlock` for Nerve, but no member or exported verb a module calls to add energy. T4 either builds a `push` member
beside `draw` (S) or files the ask. Until then Speed waits; the other four gifts need nothing new.

## 16. The contract (6.1, `docs/yard/harness/X4-contract.md`): the gate's parts

**`line`, the defining module** (`role: "defining"`, `secondWay: false`).

- `writes: ["line"]`. Fight state: the line's points, spin, kinds, grinds, flips and last kind; rolling; the spot's
  shape and features; falls and 720s this fight. Run state: none (the gods' gifts are `debt`'s).
- `endTurn`: `menu` lists `land:<uid>` for each foe that stands and is not a Bailiff, and `roll` while the line holds a
  trick; `problem` refuses a Bailiff and an empty roll; `name` words each ("Land it on the Huntsman", "Keep rolling");
  `forecast` lists the landing's damage and its 720; `search.seeds` is every payload and `grow` lays each card in every
  place, so a set-up (Wind Up) and a pay-off (Lien Air, Crooked Grind) are both reached (HS-a).
- `hooks.turnStart`: spin to 0; `hooks.turnEnd(payload)`: land (each foe's hit through `dealHit`) or set rolling;
  emits `land`, `seven20`, `roll`.
- `beforeBlock`: while rolling, a hit that will get past Lead knocks her off unless held: emits `fall`, empties the line,
  costs skin through `loseHp`.
- `canPlay`: a kind roped off, an air while grabbed. `cardOp`: a trick's `{ op: "mech", id: "line", ev: "trick" }` with
  its points and spin; Revert's `land`.
- `enemyOp`: polish, rope, chew, tax, cue, net, heave, grab, penance. `hitWords` for `net` ("knocks you off if you are
  rolling").
- `intentHidden`: a masked Mummer while no grab has been played this turn (section 12).
- `progress`: the most of the room's starting health taken so far (it never falls, though the Cook mends).
- `value`: the open line at its landing's worth (points times next turn's expected spin) times the leaf's price of a foe's
  health, less the fall's skin where the coming intents would knock her off.
- `scales`: Lien Air "half turns in the line", 50-50/Crooked/Feeble/Smith "grinds in the line", Varial/Hardflip "flips
  in the line", Kickflip "flips in the line" (its digging), Dark Ollie "gifts held" (read from `debt`'s run state).
- `cardText` for every trick at every tier; `tierWord` none (the chassis's "+").
- `observe`/`narrate`/`tell`: the line, its spin (180 to 720), the spot and its features.

**`debt`, the risk module** (`role: "risk"`).

- `writes: ["debt"]`: never `line`. Run state: gifts held, cracks open (each with its gift and act), the act's offer
  taken. Fight state: cracks due (from a fall or the boss), the Bailiffs it brought.
- `run.init`, `run.close` (a fight's falls and 720s already billed); `run.carried`: "2 cracks" beside the coin.
- `hub.menu`: two gifts, at the act-1 stash and the first Rest of an act, each `{ name: "Speed", price: "a crack",
  gives: "1 more Push each turn" }`; `hub.apply` adds the gift and its crack.
- `hooks.turnStart`: reads `line`'s public falls; brings one Bailiff for a crack due (`addEnemy`), takes his gift; adds
  Nerve's Lead (`addBlock`) and Speed's Push (the T4 member).
- `hooks.turnEnd(heard)`: a `seven20` heard lets a debt go (a Bailiff sent off with `defeatEnemies` as fled, his gift
  back; else the oldest crack closed); with only Bailiffs standing, sends them off so the room clears.
- `draw`: Luck. `cardOp`: Owe It, Borrowed Air, Cut a Deal open a crack. `enemyOp`: the Owing's offer (a Dark Gift
  made for the fight through core's `createCard`).
- `value`: gifts held at what they add over the act left, less each open crack at its Bailiff's expected hooks.
- `coming`: cracks due that have not come in.

**L62 is held by structure.** Every member of `debt` touches only `debt`'s state and the chassis (foes, coin, skin,
Lead, Push, the hand). Its bill lands through a Bailiff's hits, which meet `line`'s `beforeBlock` as any hit does.
`mechanic.contract`'s comparison would throw on any write to `line`.

**Three growth systems or more (L9):** the deck, tiers, board parts, the gods' gifts (section 7); the plan names four.

## 17. Copy checks (the research's section 7, a line each) and the yard's own turns

- **Warhammer 40,000:** nothing of it: the line, the spots and every party are this game's, named its own way.
- **Its Chaos:** the gods are unnamed and uncounted, no colours or marks; their price is a Bailiff, not marks and gifts
  on a road to daemonhood.
- **Its Orks:** the Greedyguts want to eat her and bite and grab; no fungus, teeth-money or red paint.
- **Its Necrons:** the Attendants polish and rope off; no tombs, ankhs or green light in any rule.
- **Trazyn:** Lord Alabaster wants her off his ground: he polishes her line and fills the pool; nothing is kept as hard
  light.
- **The Hellions, Harlequins, Kult of Speed:** the board, its tricks and its spin are skating's own.
- **Blood Bowl:** a fall loses the line she carried; it never ends her turn, and she is alone.
- **Grimdark Future:** no party's name is one of its 27 (A3 checks).
- **Astartes:** the finish only; nothing of the mechanic.
- **Games Workshop's 1980s look:** nothing of the mechanic.
- **2000 AD:** nothing of the mechanic.
- **Chopper:** the conscripts want loot and take coin; no arrest, no Judges.
- **Tony Hawk's Pro Skater:** no trick count as the multiplier, no special meter, no two-minute clock, no goal kinds of
  its own; spin is the multiplier and a line is carried through a foe's turn.
- **Grab Your Deck:** no fused tricks, no balance pips, no manuals or grinds raising a multiplier, no stickers; a grind
  pays for the grinds before it and holds a rolling line.
- **Skate Summer:** no balance track, no left or right.
- **Balatro:** foes act every turn and a line can be carried into theirs; no hands, no jokers.
- **Fights in Tight Spaces:** no combo per hit, no movement, no End Combo; a landing is the end-turn choice.
- **Neon White:** no card is discarded to move.
- **The Silent and the Watcher:** the counts are spin, grinds and flips in one line; no Calm, Wrath, Divinity or
  Mantra.
- **Rollerdrome:** tricks reload nothing.
- **Jet Set Radio:** no tags, no turf.
- **Bomb Rush Cyberfunk:** no REP, no boost; the parties want things of her.
- **Skate Story:** the gods' deal is one offer an act, not the run's frame.
- **OlliOlli World:** the gods sell power and collect; no skate utopia.
- **Hades:** the gift comes first and the cost after; no gate paid in health.
- **The Binding of Isaac:** no heart price; the 720 lets a debt go and opens no shop.
- **Dead Cells:** the feat is a trick landed, not a count of kills.
- **Ghost Rider:** power by choice, skippable; nothing of the rider.
- **Elric:** no sword, no Law and Balance.
- **Monster Train:** no shards, no threshold that opens a last fight.
- **Helldivers 2, Starship Troopers:** nothing of the mechanic.
- **Warcraft's orcs, the Terminator, Marvel's Collector, Alien and the Zerg, Mad Max:** nothing of the mechanic; the
  parties' rules are their wants (section 10).
- **Darkest Dungeon's Hag, Zelda's Like Like:** the brutes' grab bars her airs; no one is swallowed.
- **Pac-Man:** the 720 turns a debt, not a chase.
- **Untitled Goose Game:** the lord's push is polish and sand.
- **Dead Space, MÖRK BORG, Lorelei, Slay the Spire's screen:** looks; nothing of the mechanic.
- **Mothlight** (a chain counted on cards played): nothing counts cards played; the counts are spin, grinds, flips and
  gifts, each of tricks of a kind the player arranges.
- **Everybody Back In** (the dare): the gods give first; a trick cancels a debt that is already working, not a bet.
- **The King Below** (a row fired in order): nothing fires by itself; the line is one count landed once, by her choice.
- **Her Mark** (Drunk; the runner's meter): the cost waits for a fall or a boss and takes back what was given.
- **The Last Train** (cards laid on cars run every turn): nothing repeats by itself; a carried line does nothing until
  it lands.

**The turn against each earlier yard turn (B5.16-own-turn).** Her Mark spends cards at the turn's end to crack a
case's steps. The King Below lays cards in a row of blocks that fires in order. Everybody Back In frightens foes to
their nerve and shuts a door on them. Mothlight's cards grow with the cards played before them. The Last Train plays a
card or couples it to a car that runs every turn. Here every trick goes into one line that hits nothing until she lands
it, and the turn's one choice is to land it now or carry it through their turn, where a hit that reaches her takes it
all.

## 18. The simulation

**What it is.** `sim.mjs` plays this page: the turn, the line, spin, the roll and the fall, the spot, the gods (gifts,
cracks, Bailiffs, take-back, the 720), 15 parties' foes and three bosses with their wants, a run of three acts of nine
rows with fights, hard fights, rests (rest or fix), shops (a removal, a card, a part), stashes, the gods' offer once an
act, card rewards from 26 cards, 12 board parts. It is not the game: its numbers are draft numbers.

**The players, over the same seeds, fights and maps.**

- **Random:** plays random cards it can pay for, stops at random, lands or rolls at random; drafts at random.
- **Greedy:** Lead first while a hit would get through, then the trick that adds most for its Push; lands on the
  weakest foe; rolls only with spin under 720 and every hit covered; drafts by a fixed worth.
- **Searching:** tries every order of its hand's distinct cards it can pay for and, at every prefix, every payload,
  scoring the leaf after the foes' told turn (a masked foe at its worst; the open line at its landing's worth; a fall
  at its cost); plans again after a card that draws or digs. It drafts for a route, fixes route cards at rests, and
  takes the gods' gifts by a policy (never, always, at random, or "smart": the routes that can land 720s or count
  gifts take what fits; the Long Line takes none).

**It spends its Push and makes the plain plays (LN315, LN90).** Four one-turn probes with a stated hand (`probe.mjs`,
`out-dev/plain.json`), all passed: Wind Up, then Backside 360, then Lien Air (the set-up first); Feeble and 50-50
before Crooked Grind; a landing that kills is taken; into a net it lands rather than rolls. Over 100 dev runs (5,205
turns), 0.2% of its turns end with a trick it could pay for, or Lead it needed, left in hand (the random player: 32%).
`example-page.mjs` plays section 14's fight with its hands stated and the searching player makes the page's plays.

### 18.1 The three players over the same runs

Whole runs, Hard-shaped, 300 confirm seeds each (`out-confirm/players.json`); a 95% interval in brackets.

| Player | Refusing the gods | Taking what fits | Normal fight: turns, skin | Turns rolled; falls a roll |
|---|---|---|---|---|
| Random | 0.0% [0, 1.3] | 0.0% | 6.1, 33.5 | 30.5%; 78.4% |
| Greedy | 2.7% [1.4, 5.2] | 11.3% [8.2, 15.4] | 2.9, 8.7 | 7.1%; 0% |
| Searching | 27.0% [22.3, 32.3] | 50.3% [44.7, 56.0] | 2.6, 6.8 | 27.7%; 4.4% |

The searching player rolls about one turn in four, almost never falls, and the greedy player, which rolls only on a
covered turn with spin under 720, wins a tenth as often: the end-turn choice is where the skill is.

### 18.2 Reading 1: the 720 that lets a debt go (LN263, LN264)

Confirm seeds, the searching player (`out-confirm/gods.json`, `out-confirm/routes.json`).

| Gods policy | Runs with a 720 | 720s a run, Act 1 / 2 / 3 | Runs that let a debt go | First let go in Act 1 / 2 / 3 |
|---|---|---|---|---|
| Never (cracks from cards only) | 77.7% | 0.8 / 4.3 / 4.2 | 45.7% | 0 / 82 / 55 |
| Smart | 78.7% | 0.9 / 4.4 / 4.6 | 77.3% | 28 / 186 / 18 |
| Random | 64.3% | 1.0 / 3.8 / 4.6 | 60.7% | 88 / 72 / 22 |
| Always | 63.0% | 1.2 / 3.8 / 5.3 | 64.3% | 182 / 10 / 1 |

By route (smart): Big Spin 13.3 720s a run (82.3% of runs land one), the Bargain 9.5 (65.0%), Tech 3.5 (56.0%), the
Long Line 0.02 (2.0%). Rare across the field and repeatable for whoever has it: a spin deck lands one most fights, a
grind deck almost never. In Act 1 a 720 is rare for every route (about one a run).

### 18.3 Readings 2 and 3: the power, and what its debt costs (LN262)

Confirm seeds, the searching player, the same seeds for every policy.

| Policy | Runs that took power | Wins (took / took none) | Lost in Act 1 / 2 / 3 | Gifts a run | Debts landed a run | Skin a Bailiff took |
|---|---|---|---|---|---|---|
| Never | 0% | 27.0% | 18 / 72 / 129 | 0 | 0.13 | 16.4 |
| Smart | 63.0% | 50.3% (65.6% / 24.3%) | 37 / 54 / 58 | 0.99 | 0.95 | 4.7 |
| Random | 79.3% | 39.3% (45.8% / 14.5%) | 81 / 35 / 66 | 1.14 | 1.01 | 12.6 |
| Always | 100% | 53.3% | 106 / 19 / 15 | 2.19 | 1.66 | 10.4 |

- **Paired by seed against never:** always went further in 127 runs and less far in 115 (58 the same); smart 124 and 85
  (91). Taking power wins more runs and loses more runs early.
- **What the power gives:** one gift held from the start with no crack wins Speed 80.3%, Nerve 89.3%, Air 63.0%, Luck
  58.3%, Grip 46.0%, against 27.0% with none.
- **What a debt costs when it lands:** the gift for the rest of the act (for good unless a 720 sends the Bailiff off),
  and his hooks: 4.7 skin a landing for the smart player, 10.4 to 12.6 for the policies that take without a plan to
  land a 720. Its sharpest cost is the first boss: taking every offer loses 35% of runs in Act 1, refusing loses 6%.
- **The debt's shape, measured (dev seeds 0 to 199, `out-forks/`).** Chosen (take-back): never 24.0%, smart 53.5%,
  random 50.0%, always 58.5%. A crack that stays and bills every boss while the gift is kept: 24.0 / 52.0 / 48.0 /
  56.5. A debt paid once by a Bailiff she can outskate: 25.0 / 53.0 / 63.0 / 74.0, with 2.4 skin a landing: taking
  everything is best and the debt is not feared, so that shape was dropped. Offered at every Rest instead of once an
  act: 24.0 / 60.0 / 51.5 / 56.0, and always-takers lose 83 runs of 200 in Act 1.

### 18.4 Reading 4: a cruise once online, and what each scaler counts (LN296, LN297)

Confirm seeds, the searching player with its drafter held to a route (`out-confirm/routes.json`). "Online": the deck
holds the route's payoff and three of its makers (the Bargain: Dark Ollie and two gifts). Every column after the wins
reads the smart runs.

| Route | Wins, never / smart | Runs online | Skin a normal fight, before / after online | Normal fights after online costing 2 skin or less | Skin a boss after online | Spin read from the starter's 180 |
|---|---|---|---|---|---|---|
| Big Spin | 25.0% / 64.0% | 69.7% | 6.6 / 7.6 | 33.6% | 21.3 | 14.7% |
| The Long Line | 41.7% / 42.0% | 72.0% | 9.1 / 10.3 | 19.5% | 28.0 | (counts grinds: none in the starter) |
| Tech | 17.7% / 27.7% | 59.3% | 8.6 / 8.0 | 31.0% | 37.2 | (counts flips: none in the starter) |
| The Bargain | 27.0% / 46.7% | 37.3% | 6.1 / 6.6 | 38.9% | 15.3 | (counts gifts) |
| Drafted freely | 27.0% / 50.3% | 70.0% | 7.6 / 8.6 | 26.8% | 29.0 | 17.8% |

- **No route cruises.** After a route comes online its normal fights cost as much as before (later acts are harder),
  at most 38.9% of them cost 2 skin or less, and bosses still cost 15 to 37 skin.
- **No scaler counts what the deck starts with,** but for spin: the starter's one 180 gives 15% (Big Spin) to 21%
  (drafted freely) of the spin a deck lands, 29% in Tech decks, which hold little spin. It is the starter's only spin,
  kept to show what spin is.
- **What the roll and spin are worth** (dev forks): with no roll the freely drafted player wins 4.5% (the Long Line
  0.5%) against 24.0%; with spin multiplying nothing, 5.0%. With spin carried with a rolled line, 60.5%, at the same
  720s a run (9.9 against 9.5). Lead's second job (keeping the line rolling, LN141) is worth about 20 points of wins.

### 18.5 Reading 5: what each party asks (LN273)

Dev seeds 0 to 99, one mid-run deck (Ollie ×4, Weave ×3, Frontside 180, Backside 360, Pop Shove-It, Lien Air, 50-50,
Crooked Grind, Kickflip, Powerslide, Stalefish, Hardflip; three board parts), every fight on the floor, against the
same fight with every want stripped and the numbers kept (`out-dev/parties.json`). A fight asks differently when a
play measure moves by at least: turns rolled 8 points, Push on Lead 6 points, air tricks 8 points, spin a landing 0.35,
lines holding a flip 10 points.

- **9 of 20 fights, 8 of 15 parties, 2 of 3 bosses ask a different play.** The Sisters (airs 33% against 42%), the
  Attendants (Act 1: rolls 0.5% against 13%; Act 3: Lead 27% against 15%, airs 21% against 41%), the Greedyguts (rolls
  26% against 14%, Lead 22% against 15%, airs 27% against 40%), the Licensed (rolls 34% against 18%), the Huntsman
  (rolls 14% against 27%), the Forewarned (lines with a flip 87% against 73%), the Bailiffs (Lead 24% against 17%), the
  Oathless (spin 2.5 against 2.1), the Cook (rolls, Lead, airs), the lord (rolls 14% against 29%).
- **Seven parties move only numbers here:** the Levy (coin taken; the play is the same), the Wrights (this deck's parts
  matter little), the Provosts (a fall's price, and this player never falls), the Teeming (a chewed spot is small), the
  Owing (rolls 4% against 8%, under the margin), the Mummers (airs 31% against 37%), the Unbending (spin 2.26 against
  1.92, under the margin: the deck already spins; they cost 1.7 skin against 13.7). Section 19 names the mends.

### 18.6 Each route's scaler read three ways

Dev seeds 0 to 99, four fights each (Act 1 Levy and Unbending, Act 2 Greedyguts and Licensed), the starter and two
copies of the payoff: alone, with four partners (the Bargain: three gifts), or with four cards drawn at random from
the rest of the pool (`out-dev/scalers.json`). Points the payoff added a play, and damage a turn.

| Route (payoff) | Alone | With partners | Among random cards |
|---|---|---|---|
| Big Spin (Lien Air) | 0.2; 6.6 | 2.4; 20.8 | 0.5; 9.8 |
| The Long Line (Crooked Grind) | 4.9; 8.4 | 9.7; 13.7 | 2.5; 13.3 |
| Tech (Varial) | 3.2; 7.7 | 8.4; 12.8 | 3.2; 11.4 |
| The Bargain (Dark Ollie) | 0; 6.2 | 9.0; 18.0 | 1.2; 12.0 |

Every payoff reads 2.6 to 7.5 times as high with its partners as among random cards, so each asks something of the
player. The Long Line's damage a turn among random cards matches its partners' because random cards bring points of
their own; its count does not (2.5 against 9.7). An earlier Varial that counted kinds read 26.5 points a fight among
random cards against 19.5 with flips, so it was changed to count flips (section 19).

## 19. Decisions and what is open

**Choices made where the owner might have been asked.** Each is a switch in `sim.mjs` and a line of `line`'s or
`debt`'s tuning.

1. **Spin counts one turn's tricks** (`spinResets`). The 720 is two turns in one air, and a long line is built low
   and landed big. Carried spin wins far more (60.5% against 24.0%) at the same 720s a run. Overrule: carry spin with
   the line; the Air gift then needs a new job.
2. **A crack's Bailiff takes the gift back and cannot be outskated** (`takeBack`, `bailiffStays`). A debt paid once to
   an outskatable Bailiff made taking everything best (74.0%) and cost 2.4 skin a landing.
3. **One offer an act** (`offersPerAct`), at the act-1 stash and then the first Rest, as the story writes one offer an
   act. At every Rest, always-takers hold 3.6 gifts and the smart player wins 60.0%.
4. **The fifth gift is Air: a rolled line keeps its spin.** An Air that added a half turn to every spin trick nearly
   doubled every deck's 720s (11.1 a run against 6.3, an earlier build of the simulation).
5. **A rolled line ending on a grind holds on the first hit.** The Long Line was the weakest route without it.
6. **Tech counts flips, not kinds** (L28's kinds are paid by Switch-Up and Plaza Wax, which no route needs).
7. **Gifts are `debt`'s run state, read by `line`.** Speed needs a module member that adds Push (section 15).

**Open, worst first.**

1. **Cracks are under LN177's floor in the simulated pool** (3 cards, no board part that pays them). The page-only
   cards and part reach it; no simulation played them.
2. **Seven parties' wants move only numbers in the measure** (18.5). Mends to try at T4: the Levy pile on (each
   trooper's hit grows with the troopers standing, so landing early through them is the play); the Provosts' whistle
   bars rolling while one stands; the Wrights unbless the part that fired last; the Teeming chew a feature every hit;
   the Owing's offer comes with a hit that only its 2 Push can cover; the Mummers' cue costs a fall; the Unbending's
   hammer cannot be blocked by Lead from a line with no spin.
3. **The routes are uneven:** Big Spin with the gods 64.0%, Tech 27.7% (confirm, smart). Tech needs a deeper payoff.
4. **Fights are short:** a normal fight takes 2.5 to 2.6 turns for the searching player, under the reference figure
   `pace.median-turns` reads.
5. **Nerve is the strongest gift** (89.3% held free): Lead is scarce in this base. Nerve at 3 Lead is the first try.
6. **720s are common in spin decks** (13.3 a run). If the owner wants the 720 rarer even there, spin tricks cost more
   or the starter loses its 180.
7. **The starter's 180 gives 15% to 21% of a deck's spin** (LN297): small, kept to teach spin; A3's census may ask
   to drop it.
8. **Speed's Push** needs a contract member (T4, section 15).
