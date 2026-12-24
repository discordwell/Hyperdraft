# Only Skating: the mechanic, draft 4

Stage T3, round 5, part p0, seat `draft-4`, 2026-12-20. Written blind to the other drafts of this round.

**What this draft is.** One design: the line that both of the owner's attempts share, built once, with each attempt's
own rules behind one switch, `arm: "session" | "codex"` (LN636, LN627, LN559). The six questions of the side by side's
section 5 (`attempts/SIDE-BY-SIDE.md`) stay open. Each is a row of the switch, and the build plays both rows. Neither
attempt is picked, and neither is blended into the other.

Two things that neither attempt has go onto the shared line. Each has a switch of its own, so the build can read it
on both arms:

- a god trick for every kind, which does that kind's own job (LN521, LN522, LN533); none of them adds damage, so
  question 6 stays open;
- a small bonus for a line that holds two kinds (LN510).

A number tagged with a row and 2026-12-19 is the owner's, built exactly as he gave it. Every other number is a
proposal. Section 12 says which numbers the simulation played and what it read.

## 0. On one page

- **What is scarce in a turn.** The line's life. Each turn she keeps a line rolling, it grows by what three energy
  buys, and it costs her the foes' hits, a closing-in hit that doubles, and one symbol of each kind on the bar.
- **The turn in one sentence.** She plays tricks into one line that stays on the board from turn to turn, then lands
  all of it on one foe, or rides on and pays in health and symbols to make it bigger.
- **Four kinds, four gods, four jobs.** Spin is the Carver's and does damage. Grind is the Scab's and gives Block.
  Hands is the Catch's and gives Grip, which keeps her on the board. Flip is the Kick's and keeps the line from
  decaying (LN598, LN604, LN607, LN609, LN610, LN624).
- **Four of a kind is an Ultimate,** and each kind's Ultimate does its kind's job harder: the 720, Last Rail, Dead
  Hang, Four Under (LN509, LN521, LN522).
- **The gods' gifts are blessings,** two an act and eight a run (LN612). Each is a debt that a Bailiff collects. A
  feat lets a debt go, and the feat grows by act: an Ultimate or a Hat Trick, then the 4x4, then the Emperor's Own
  Groove, and at the Last Park the 8x4 (LN611, LN615, LN621).
- **The switch holds:** how a debt is collected and what it costs, whether a god wants its own kind, whether a
  blessing works before it is paid for, how the 8x4 is landed, and whether long lines of the other kinds hit hard.

## 1. The line (shared, built once)

### 1.1 A turn

1. Her Block from last turn is gone (Last Rail keeps it, 1.5). She has 3 energy and draws 5.
2. She plays cards. A **trick** is a card with a number or a symbol. Its number goes into the line's **total**, its
   symbols go onto the **bar**, and the card stays in the line, out of her deck, until the line lands. A card that is
   not a trick (Brace) does what it says and is discarded.
3. At the end of her turn she presses one of two buttons.
   - **Land.** The line hits the foe she picks for the number on the button. What fells a foe carries on to the next
     foe to its right. The line is then empty and its cards go to the discard pile. The foes still standing act.
   - **Ride on** (LN501). She keeps the line. The foes act. Then **they close in**: one more hit, of 2 the first turn in
     a row she rides, then 4, 8 and 16 (LN619, 2026-12-19: the owner's 2, 4, 8, 16, doubling on past 16). Then the bar
     **decays** (1.4).
4. She discards her hand. The foes show their next move.

Both buttons say what will happen before she presses (LN502): "Land: 248 on the Greedygut, 61 carries to the
trooper." "Ride on: you take 14 and spend 1 Grip. They close in for 4. You lose 1 spin and 1 grind." A ride is a
choice she pays for in health and symbols, and she can see the price. A hit never takes the line by surprise (LN500,
LN507). Whether a ride with no Grip left can lose the line is a row of the switch (S6); on either arm the button says
so first.

### 1.2 The four kinds

| Kind | God (LN624) | Sign (LN617) | Its job | Its step: each symbol on the bar | Its god trick at four (1.5) | Spots of its kind (story 6.9) |
|---|---|---|---|---|---|---|
| Spin | the Carver, slaughter | a circled arrow | damage (LN604) | the line lands for more (S1) | the 720 | bowl, floor |
| Grind | the Scab, rot that outlasts | a rail | Block (LN607) | grind tricks carry Block, and readers pay Block for each grind held | Last Rail | rail, ledges |
| Hands | the Catch, schemes | an open hand | keeps her on the board (LN609) | one Grip (LN600) | Dead Hang | stairs, gap |
| Flip | the Kick, excess | a half-pipe | keeps the line (LN610) | saves a symbol from decay | Four Under | ramp |

What a player sees when she points at a kind (LN606). Spin's line is the owner's own words, kept as he gave them:

- Spin: "Spin is the best for dealing large damage." (LN604, 2026-12-19)
- Grind: "Grind is Block. The more grinds you hold, the more some grind tricks give."
- Hands: "Each Hands trick gives one Grip. Grip lets you take a hit while you ride without wiping out."
- Flip: "Each flip saves a symbol from decay, so the line holds."

A click opens the kind's wiki page, which lists its tricks, parts and blessings (LN496).

### 1.3 Grip, the wipe-out and decay

- **Grip** (LN600, LN609) is a count beside the bar. It is not the Hands symbols on the bar: decay takes symbols and
  never Grip. Each Hands symbol played gives one Grip.
- **While she rides,** if the foes' turn takes any of her health, she spends 1 Grip. One Grip covers the whole of
  their turn. With no Grip she **wipes out** (S6).
- **Decay** (LN599): each turn the line rides, one symbol of each kind on the bar is due. **Flips save** (LN610): each
  flip saves one symbol that is due (S7, S8).

### 1.4 Spin

Each spin on the bar makes the landing bigger. Four spins are the 720 (LN263, LN264, LN509). The numbers are a row
of the switch (S1). The session arm has the owner's figures as he gave them (LN605, 2026-12-19): a quarter
more for each spin, an extra two times at the 720, and a half more for each spin past it.

### 1.5 The god tricks (draft 4's own; switch `godTricks`, on)

Each works while the bar holds four or more symbols of its kind.

| Ultimate | Kind | What it does | Why it is that kind's |
|---|---|---|---|
| **720** | spin | the arm's jump in spin's multiplier (S1) | damage |
| **Last Rail** | grind | the Block she holds is kept into her next turn | the Scab outlasts |
| **Dead Hang** | Hands | a ride's hits cannot wipe her out, and she spends no Grip | the Catch keeps her chasing |
| **Four Under** | flip | the ride decays nothing | the Kick never has enough |

- **None of them adds damage.** Spin stays the damage kind (LN604), and question 6 stays open.
- **Each needs feeding.** Decay takes one symbol of each kind every ride, so Last Rail and Dead Hang lapse unless she
  keeps playing that kind or holds flips to save it. Four Under holds only while four flips stay on the bar.
- **None is a safe place to wait** (LN180). The closing-in hit doubles every turn she rides (2, 4, 8, 16, 32), and Last
  Rail's Block, Dead Hang and Four Under do nothing about the foes' own hits. So a ride ends in a few turns.
- The three names are the Codex attempt's (Four Under, Dead Hang, Last Rail). There they named an Ultimate and did
  nothing more.
- The session attempt's warning, kept and measured: it tried five effects for the other kinds' Ultimates and dropped
  them, since each paid a deck of every kind more than a deck of one kind (`attempts/session/DESIGN.md` 8.3). These
  four are measured on both arms in section 12.

### 1.6 Splash (draft 4's own; switch `splash`, on)

A line that holds two kinds or more lands for a tenth more. A third or a fourth kind adds nothing more (LN510,
LN511). The bonus pays the splash a deck of one kind lacks and gives an even mix nothing extra. Decay already costs a
riding line one symbol of every kind it holds (LN599). Section 12 reads it on both arms.

### 1.7 Spots (LN616, LN617, LN618)

Every fight is at a spot. A spot wears the sign of each kind it pays, the same sign as the kind's tricks and god. The
spot bonuses are the owner's sketch, built as he gave it (LN618, 2026-12-19):

| Spot pays | Bonus |
|---|---|
| spin | each spin's step is a third, and two thirds past the 720 |
| grind | 3 Block for each grind symbol played |
| flip | each flip saves one more symbol |
| Hands | each Grip held takes 1 off the closing-in hit |
| the Ultimate park | the second trick of a kind she plays in a turn puts one more symbol of that kind |

- More spots carry two kinds than one (LN616). The Last Park carries all four and the Ultimate bonus.
- A spot's kind comes from its shape, as the story proposes (story 6.9): bowl and floor are spin, rail and ledges are
  grind, ramp is flip, stairs and gap are Hands. Those shapes are the built things of each place (story 12): the
  city's stairs, handrails, ledges and organ pipes; the front's trench walls, crater rims and the flyover's broken
  end; the dome's plinths, stair set and pool coping; the Last Park's stair set, rails, bowl and ramp. A fight's
  built thing is the spot, and the spot is what it pays.
- The map shows each fight's signs before it is chosen, so a run can plan a road of its own kinds.

## 2. The dark gods (shared part)

- **Four gods, three blessings each.** Each blessing belongs to one god and works for its kind (LN624). The story's
  names, `gods` in the bible: the Carver, the Scab, the Kick, the Catch.
- **Where they offer.** At Act 1's home, beside the run's opening choice, and at every Rest (LN317, LN614). Two
  blessings are shown, drawn from all twelve in every act. The act's god speaks the offer (LN632), so each act's
  answers stay open to all four kinds.
- **What she may take.** Either, both or neither (LN317, LN321, LN324), and at most two in an act, eight in a run
  (LN612, 2026-12-19). Act 4's two are offered at the pump room, just before the last fight (LN614). The offer has a
  Walk on control (LN597, which withdraws LN594). An offer she leaves is gone once she moves on.
- **What a blessing does to her.** It changes her body, and its debt is a crack in her board, in its god's sign
  (story 3.3; LN577). The gods' screen shows eight sockets, two an act. A socket left empty goes dark when its act
  ends.
- **The feats** (LN611, the owner's names, 2026-12-19):

| Act | The feat that lets one debt go |
|---|---|
| 1 | an **Ultimate** (four of a kind) or a **Hat Trick** (three different kinds) |
| 2 | the **4x4**: four of one kind and one each of the other three |
| 3 | the **Emperor's Own Groove**: four of each kind |
| 4 | the Emperor's Own Groove; two in one line are the **8x4** |

- **One feat lets one debt go.** A line that holds two feats lets two go, and three let three go (LN615). Each feat's
  symbols count only once. The game does not state the rule. Once she owes two and her bar holds one feat, the bar
  says "Land 3 more to clear both debts" (LN615).
- **A debt carried into a new act asks for that act's feat.** The offer says so as the act turns: "Next act he will
  ask the 4x4."
- **What lets a debt go is a feat, and only a feat** (LN263, LN498, LN509). Damage never pays a debt, and nothing is
  earned by keeping a beaten foe alive (LN562, LN563). Each arm shuts the stall in its own way (S12).
- **When a debt goes,** the gods say the owner's line, at speaking volume and in his lower case: "yeah, consequences
  are for other people." (LN264, 2026-12-13.)
- **No debt outlives the run.** Whatever is still owed comes due at the Last Park.
- **The Bailiffs** are the gods' collectors, each with his god's sign cut into his blade. At the Last Park one stands
  on Velvet's account on every run, as the story draws it, so a landing always has a foe that is not Velvet. He
  collects nothing from Scuff and counts for no feat. Beside him stands one Bailiff for each debt of hers (LN633,
  settled here: the owner's words read as her own debts, and the story's picture stays).
- **The run's opening** (LN545, LN551). At Act 1's home, after the first fight, three parts are drawn at random and she
  takes one. Beside them lies the gods' first offer, two blessings wrapped in DON'T pages. The pack, story 6.4, the
  screen list's mark and `test/story.test.ts` change together.
- **Names** (LN637). No blessing is named after a count (Grip, Block, Hold). The story says Wheels asked the Kick to
  be fast, so an energy blessing of the Carver's is not named Speed.

## 3. The switch: each attempt's own rules (LN636)

`tuning.mech.line.arm` and `tuning.mech.debt.arm`, always set together: `"session"` or `"codex"`. The columns are the
two attempts as their own `rules.json` states them. The left column names the side by side's question (SBS 5).

| Row | Question | `session` | `codex` | Held by |
|---|---|---|---|---|
| S1 spin's numbers | 6 | the owner's: ×1.25, ×1.5, ×1.75, then ×4 at the 720 and +0.5 a spin past it; a spin spot steps a third | an eighth a spin, ×2 at the 720, a quarter a spin past it; a spin spot sixths, then thirds | line |
| S2 damage from the other kinds | 6 | none: only spin multiplies | the length rule: the longest kind adds, for each of its symbols, 4 times its length, 6 more with a second kind, 28 more for each ride | line |
| S3 a card's reader (+4 a flip) | | added to the total, so spin multiplies it | added after spin | line |
| S4 the closing-in hit | | Block stops it | it goes through Block | line |
| S5 how long Grip lasts | | the whole fight, through landings | until she lands | line |
| S6 a wipe-out (with no Grip) | small one | the line is lost | the line is kept; 4 health, and 1 less energy next turn | line |
| S7 a flip that saves | small one | is spent | stays, and saves again next ride | line |
| S8 what decays | | spin, grind and Hands; flips go only in their place | one of every kind held | line |
| S9 riding with two of a kind | | nothing | 5 Block once | line |
| S10 the price of a blessing | 3 | nothing | 6 health and 6 most health; in Acts 1 to 3 the Rest's heal or fix too | debt |
| S11 when a blessing works | 3 | once its debt is let go ("asleep" until then) | at once | debt |
| S12 the Bailiff | 1 | a foe in her next fight and every fight after until the feat is landed in front of him; health 30, 60, 120, 180 by act; first hit 4, 6, 8, 16, 35% harder for each blessing she holds, doubling every turn he stands; knocked out, he is gone for that fight; each fight he leaves unpaid he takes 4 of her most health | a judge: before her next fight, her trick cards dealt face up, hands of three, up to five hands, one landing; he hits only when she rides, 3, 4, 5, 4 by act, plus 2, 3, 4, 9 a ride; a missed debt costs 10, 14, 18, 20 health once and stays unpaid | debt |
| S13 which feat | 2 | the god's own kind leads (an Ultimate of it, a Hat Trick with it in, a 4x4 led by it) | any kind, for any god | debt |
| S14 a way back | | hand an asleep blessing back at a Rest | at the last Rest, Wheels erases one old debt | debt |
| S15 the 8x4 | 5 | Velvet has 60 health and skates in front; one landing puts her at 1 and must clear both last debts | Velvet has 12 health; at 1 the last two Bailiffs come, and the 8x4 is built in their line | debt, line |
| S16 the Receiver's moves | | the Arrears: hits that grow, three a turn, a wall of Block | the Passenger: 19, 29, 39, 49, and 9 more through Block | content |
| S17 the pool | | 151 cards and 48 parts, the twelve blessings of its section 3.5 | 80 cards and 16 parts, the twelve of its table | content |
| S18 its own extras | | none | a kind picked each act (the first reward slot after a plain fight is of it); Call cards | debt, content |

- Question 4 (what a blessing chosen well is worth, and whether the secret road costs the ordinary win) is not one row.
  It is what rows S10 to S15 come to, and section 12 reads it.
- **Calibration, one rule for both arms.** Each arm's foes are scaled once, by the same rule: a greedy player who
  drafts a kind and a splash and takes no blessing beats Lord Alabaster in about three runs of four and wins about
  half its whole runs on Hard. The session attempt stated that rule, and this draft holds both arms to it. A level is
  never tuned by an arm's win rate after that.

## 4. Growth: five systems that multiply each other (L9)

| System | What it grows | How it is reached (LN325, LN327) |
|---|---|---|
| **The deck** | the tricks: numbers and symbols of each kind | one of three after a fight; a shop's wider shelf (6.2) |
| **Fixes** | a card's symbols, cost or clause (5.3) | at a Rest, in place of its heal |
| **Parts** (the board) | a kind's job, or the line's shape | one of three at the opening; one of two at a Stash, a hard fight or a boss; the shop |
| **Blessings** | energy, cards, Block, Grip, the landing | the gods' offer; each is a debt (section 2, S10 to S13) |
| **The road** | which spots she fights at | the map: every fight's signs show before she picks a path |

They multiply. The landing is the total, times spin's multiplier, plus whatever the arm adds. The total comes from
the deck and its fixes. The spin count comes from the deck, parts and the spot. Flips keep that count through a ride,
and Grip and Block pay for the ride that grows it. A blessing adds energy or cards, and both make all of it bigger.

### 4.1 The routes

Each route has a **scaler**: something that grows with a count the game keeps. The player arranges what feeds it.
Each breaks the game a little once it is arranged. None reaches its height by itself or beside any cards. A lasting
effect that grows by itself, or a card that pays only for being played last, does not count as a route.

| Route | Scaler: the count it grows with | What she arranges to feed it | Where it breaks the game a little | What it cannot do alone |
|---|---|---|---|---|
| **Spin** (the Carver) | spin's multiplier, by spins on the bar at landing; readers that pay per spin (Wind Up) | two-spin and three-spin tricks, the 540 at most once (LN512), spin spots, a part that adds a spin, flips to carry the spins through a ride, a big-number trick to multiply | a 720 on a 60-point line, turn after turn | spins with no total multiply little; a total with no spins is not multiplied; four spins rarely come in one hand without a ride, so the ride needs Grip or Block |
| **Grind** (the Scab) | Block for each grind held (Crooked Grind, Five-O, Triple Kink, Dig In), Last Rail's kept Block | grinds, grind spots, riding, so Block piles up across turns while the line grows | a line that rides three or four turns behind Block that is never spent, then lands | Block wins no fight; the closing-in hit doubles; Block into points (Lean On It) is the one bridge, and it is measured as a card that pays twice (LN141) |
| **Hands** (the Catch) | Grip held (Stalefish, Tweak, The Method); Dead Hang | Hands tricks, Chalk Up, Slate Grip Tape | rides that every hit pays Grip for, readers growing each turn | Grip does no damage; with no line it guards nothing |
| **Flip** (the Kick) | symbols kept through decay; readers per flip (Roll Away, Pressure Flip; the session pool's The Impossible, a fifth more a flip) | flips, flip spots, Folded Deck or Skate Key, draw | a long bar that never decays, landed under its readers | flips keep a line and do not make one; a flip deck still needs a damage kind |
| **The gods** | blessings held (Cracked Deck, the Dark God's Wheels, Owe It) | blessings and the feats that clear them | eight blessings: the session arm's Wheels lands every line for ×1.8 | each blessing is a debt; taking everything is the worst way to play (LN324) |

- **What a scaler counts.** No scaler counts what the starter holds (LN297). The starter has no kind: 5 Ollie, 4
  Brace, 1 Boneless, 1 Pebble. Every count above is of symbols the deck must go out of its way to take.
- **Focus and a splash** (LN510, LN511). Each Ultimate needs four of one kind. The splash bonus pays for a second kind.
  Decay costs a riding line one symbol of every kind it holds. Section 12 measures whether a kind and a splash beat
  both a deck of one kind and an even mix on each arm.
- **A power-up is priced by what holding it costs** (LN139). A part keeps no place in the deck, so a part that lifts
  every card a lot is a boss part with a cost (an energy that makes them close in from 4, Rocket Trucks). A card that
  lifts the line keeps a place in the hand.

## 5. The pool's shape (shared skeleton; each arm fills it from its own file)

### 5.1 Every kind has the same skeleton, so no kind is the one with the good card (LN568, LN513)

- **Commons:** one symbol and one thing beside it (Block, a card, a bigger number).
- **Uncommons:** two symbols, or one symbol and a clause.
- **Rares:** one that puts three symbols (spin's is the 540), and one that pays the kind's depth off.
- **Readers:** cards with no symbol that only that kind wants (Wind Up, Roll Away, Hang On, Pop Out).
- **Bridges** (LN546): one card with two kinds. No card below rare puts three kinds.
- **Most synergies are not printed** (LN238). A Hands reader never says "after Chalk Up". The cards read each other
  through the bar, Grip and Block.

### 5.2 The core mechanics, and the cards that make, pay, multiply, convert and cash them in (LN177)

The core mechanics are the four kinds on the bar (with Grip) and the line's ride. The floors are those of
`docs/yard/research/reference-mechanic-share.md` 8: at least 6.7% of the pool strictly and 12% widely for each, at
least 3 parts that act on each with 1 of the kind's own, and together at least 14.7% strictly and 24% widely. Both
arms' pools hold that, since every trick card makes a kind (session: 97 of 151 cards; codex: 64 of 80).

| Core mechanic | Makes (different shapes) | Pays | Multiplies | Converts | Cashes in |
|---|---|---|---|---|---|
| Spin | Frontside 180 (free, one), 360 (two), 540 (three), Wind Up (a spin if one is there) | Whiplash, McTwist (more per spin held) | the 720 | Late Flip (+4 per spin, on a flip) | the landing |
| Grind | 50-50 (one, with Block), Darkslide (two), Triple Kink (three) | Dig In, Crooked Grind (Block per grind) | Last Rail; Darkslide's fix (Block doubled) | Lean On It (Block into total) | a ride survived |
| Hands and Grip | Tail Hold (one), Rocket Air (two), Triple Clutch (three), Chalk Up (Grip, no symbol) | Stalefish, Tweak (per Grip) | Dead Hang | Clutch, Palm It (Grip into cards and energy) | a ride that does not wipe out |
| Flip | Heelflip (free, one), Double Kickflip (two), Triple Flip (three) | Roll Away, Pressure Flip (per flip) | The Impossible (a fifth a flip) | Showboat (a long bar into total) | Four Under; a line kept |
| The ride | any trick | Wallie, Madonna, Everybody Falls (per ride) | Trench Wheels | Hang On (per ride) | the landing after a ride |

The cards named come from the two arms' pools (`attempts/session/cards.md` and DESIGN 3.4 and 3.8,
`attempts/codex/DESIGN.md`). Each arm fills the skeleton from its own file (S17).

### 5.3 Fixes (LN529, LN530, LN531, LN532)

A fix changes how a card plays. It never only bumps a number. A fix does one of these:

- one more symbol of its kind (Kickflip becomes Flip 2): it now counts toward an Ultimate it did not reach;
- costs 1 less (the 540 at 1): it fits beside another trick;
- a clause (a Block card keeps its Block into next turn; a reader reads for more and draws 1);
- a free trick puts a second kind (a bridge).

Right-clicking a card wherever it is offered shows its fix as the card it becomes (LN528). Section 12 reads how often
the greedy player fixes in place of a heal, and whether a fix is taken over a new card where both are offered.

## 6. The run (shared)

### 6.1 The map (MapRules)

| Kind of stop | What it does |
|---|---|
| **Fight** | a party at a spot, with the spot's signs and the party's face shown before it is chosen |
| **Hard fight** | a party's worst or a thing of the place; pays more (6.2) and one part of two |
| **Stash** | one part of two, left by an earlier skater |
| **Rest** | heal 30% of her most health, or fix one card; the gods offer here (section 2) |
| **Shop** | Wheels: cards, parts, removal (6.2) |
| **Boss** | the act's last fight |

- **Acts 1 to 3,** as the pack builds them now: 9 rows of stops before the boss, 2 to 4 stops a row (`width: [2, 4]`).
  Row 0 is every road's first fight (Act 1) or a fork of the act's two first fights (Acts 2 and 3, `opens: "fork"`).
  The last row before the boss is all Rests (`beforeLast: ["rest"]`). Hard fights are not on two rows in a row and
  come from row 4 (`from.hard: 4`).
- **Hard fights: three an act** (LN552, L23). The story offers two more (*The Kitchen Hands*, Act 2; *The Unbending,
  Kept*, Act 3), each with its room, foe and `page` line (`counts.hard: { least: 3, most: 3, ways: 2 }`).
- **Act 4** (LN613): two rows, the pump room's Rest and the Last Park. No other stop. Building it needs ask
  `T2-fourth-act` (open), which names what core lacks.
- **Spacing the story needs:** home at row 1.5, the midpoint at row 6, the late scene at row 10, each crossed by every
  road (story 6.3).

### 6.2 Coin, rewards and the shop (LN538, LN540, LN541, LN545)

In proportion to Slay the Spire's economy, as the owner asks for now (LN541):

| Source | Gold | Cards | Other |
|---|---|---|---|
| A fight | 10 to 20 | one of three: common 60%, uncommon 32%, rare 8% | |
| A hard fight | 25 to 35 | one of three: 40%, 40%, 20% | one part of two |
| A boss | 95 to 105 | one of three rares | one part of three |
| The start | 99 | | one of three random parts (LN545) |

- **The shop** sells 7 cards: five from the reward shelves at hard-fight odds and two from a shelf only shops have
  (LN538). It also sells 3 parts and one removal. Commons cost 50, uncommons 75, rares 150 and shop-only cards 70;
  parts cost 150 to 260. Removal costs 75, then 25 more each time. The deck opens only on a click, and she can back
  out (LN539).
- **Between acts** she heals 90% of what she is missing.

## 7. Foes and parties

### 7.1 Each party's want changes the turn it is met in (LN273, LN352)

Each party asks a different thing of the land-or-ride choice. Its intent shows the move before she ends her turn.

| Party | Its want (story 5.3) | Its move against the line |
|---|---|---|
| the Levy | her loot | a hit that takes coin when it lands (`fee`, the Licensed too) |
| the Provosts | an example of her | a whistle: more damage if she rides on in front of them |
| the Sisters of the Stair | her on her knees | penance: 1 more for each trick she played this turn |
| the Wrights | her wheels | seize: one symbol off the bar |
| the Unbending | her standing still | heavy Block and a slow big hit: they want a big landing |
| the Attendants | her marks polished out | polish: symbols off the bar; rope: the spot's bonus is shut next turn |
| the Greedyguts | to eat her | grab: she draws one fewer next turn; bite: it heals |
| the Teeming | the ground under her | many small hits; it calls more of itself |
| the Bought | to hand her a debt | its hit; on the session arm a Bought's fight also seats a Bailiff for no debt (proposal, not simulated) |
| the Huntsman | the fastest wheels | a mark: a big shot if her line's total is past his mark |
| the Mummers | her falling on cue | a cue: double damage if she rides |
| the Oathless | her signed up | a paper: a turn with no hit, and a blessing offered in the fight (proposal, not simulated) |
| the Forewarned | her turned back | they show two moves ahead |
| the Bailiffs | what she owes | S12 |

- **No foe hides its move** (B5.23-hidden). The Forewarned show more, not less.
- **Harder at the end** (LN601, LN602). Health rises by act (in the simulation, 160%, 362% and 855% of the table's
  base, and the bosses 185%, 375% and 725%; each arm's level is set by section 3's one rule). After Lord Alabaster
  comes the Receiver, about twice his health, with hits of 19, 29, 39 and 49 and 9 more through Block. A run that
  played safe all the way loses there (section 12).
- **A boss threatens on his own turns** (LN74). The Pay Wagon's cannon fires from turn one. The Cook grabs and then
  bites. Lord Alabaster's pool heaves, symbols off the bar, while sand dulls her landing. The Receiver's hits grow every
  turn. A deck strong enough may still fell any of them on the first turn.

### 7.2 Act 4 (LN613, LN614, LN620 to LN622; shared part)

- **The pump room:** a Rest with no fight given up for it, and the gods' last two blessings (LN614).
- **The Last Park:** every spot's bonus and the Ultimate bonus. Velvet has very little health and falls in a turn
  (LN614). A landing never takes her below 1 (LN620). At 1 she hangs a finger's width above the floor.
- **At 1 health,** one control: *Hit her*. The Receiver climbs out of her shadow at full health: a normal boss fight
  (LN620). Beating it is the ordinary ending.
- **The secret** (LN621, LN622). If she holds eight blessings, owes for none, and the line she lands while Velvet
  stands at 1 holds the 8x4, a second control stands beside the landing: *Skate with her*. It replaces the hit. No
  line says how it is reached. The eight sockets and the four signs going out in the park's corners show it coming,
  and the wiki says it exists.
- How the 8x4 is landed is S15.

## 8. The counts on the screen (LN172, LN174, LN180)

| Count | Raised by | Spent or lowered by | What it does | What a player would say | The decision only it asks |
|---|---|---|---|---|---|
| **The bar** (symbols, by kind) | tricks played | landing (all), decay (one of each kind a ride), Wrights and Attendants | sets spin's multiplier, makes Ultimates and feats | "Four spins is a 720." | which kinds to stack this ride |
| **The total** | each trick's number | landing | what spin multiplies | "That's what I'm hitting for before spin." | which tricks to put in |
| **Grip** | each Hands symbol | a ride whose hits take health | keeps her from wiping out | "Grip lets me take a hit while I ride." | whether to ride into a hit |
| **Riding** (turns in a row) | each ride | landing | the closing-in hit: 2, 4, 8, 16 | "They hit harder every turn I stay up." | how long to ride |
| **The landing** (on the Land button) | all of the above | | what the line does now | "That's what it hits for." | land now, or ride |
| **Debts** (cracks in the board) | a blessing taken | a feat landed (and S12's ways) | brings a Bailiff | "I owe the Carver one." | whether to take a blessing |
| **The feat's count** ("Land 3 more to clear both debts") | shows once she owes two and holds one feat | the next feat | what the next debt still needs | "Three more and both go." | which symbols to add to this line |
| **Sockets** (eight, on the gods' screen) | a blessing taken | none | how far toward eight | "Six. Two more at the pump room." | whether to keep going toward eight |

- **No two counts do one job** (LN174). Grip and the Hands symbols are two counts by the owner's own words (LN600).
  The symbols count toward Ultimates and feats and decay. Grip pays for rides and never decays.
- **No safe place to wait** (LN180). Block that is kept (Last Rail), no wipe-out (Dead Hang) and no decay (Four Under)
  each make a ride cheaper. None stops the foes' hits, and the closing-in hit doubles every turn. Its cost is that
  doubling: 2, 4, 8, 16 and 32 by the fifth turn, 62 health in all. On the session arm her Block stops it; on the
  codex arm it goes through.

## 9. The contract (the gate: 6.1, L9, L62)

### 9.1 The defining module, `line`

| Member | What it does here |
|---|---|
| `init` | the fight's line state: total, riders, bar, Grip, rides, the spot's kinds, the arm |
| `endTurn` | the payload is the end of the turn: `land:<foe>` or `ride`; `menu` lists them; `problem` refuses a ride with no line; `forecast` and `endTurnPlan(...).mech` carry what the button says (1.1) |
| `cardOp` | a trick's `{ op: "mech", id: "line", ev: "trick", n }` puts its number and symbols; readers are `n: { base, per, of }` where a count is core's, else stated by `scales` |
| `hooks.turnEnd` | the landing (damage through core's `dealHit` on the foes, spill right, Velvet's floor at 1) or the ride (closing-in hit, Grip, wipe-out, decay) |
| `beforeBlock` | the codex arm's closing-in hit passes Block (`block: false`); the session arm's does not |
| `keepsBlock` | Last Rail |
| `draw` | the Greedyguts' grab; parts that draw after a ride |
| `value` | the open line's worth at a search's leaf: what it would land for, less what a ride costs, in health |
| `scales` | each reader's count: spins, flips, Hands, grinds, Grip, rides |
| `observe`, `narrate`, `tell` | the bar, Grip, the landing, the feat's count; "Four spins. The 720 lands for 252." |
| `secondWay` | false |

### 9.2 The risk module, `debt` (the dark gods)

| Member | Session arm | Codex arm |
|---|---|---|
| `run` | blessings held, asleep or awake; debts; the Bailiffs' cut | blessings held; debts paid and unpaid; the price taken |
| `hub` (`leave`, `worth`) | the offer at the opening and each Rest; giving one back | the offer; Wheels's erasing at the last Rest |
| `hooks.turnStart` | seats each owed Bailiff on turn 1 (`addEnemy`) and doubles his next hit | none |
| `hooks.turnEnd` (`heard`) | hears `landed` and reads the line's last landing (its bar) to count feats; lets debts go | none |
| `run.close` | his cut, by core's `loseForRun` | none |
| `draw`, `hooks.afterDraw` | blessings' cards and energy, awake only | the same, at once |
| `cleared` | none | none |
| the Bailiff's line | | a short encounter before her next fight; core does not have one (see 9.4) |

### 9.3 What L62 needs here

The risk module writes none of the defining module's state.

- **The line keeps its own last landing.** `line` keeps `last: { bar, total, act }` in its state after a landing, and
  it emits `landed`. `debt` reads that in `turnEnd` and changes only its own debts. Feats are counted by `debt`, from
  what it reads.
- **Blessings that change the line are applied by `line`.** Examples are "your spins do not decay" and "add 40 on
  every landing". `line` reads which blessings `debt` holds awake, from public state, and applies them in its own
  step. `debt` applies only what goes through core's chassis: energy, draw, Block and health.
- **A Bailiff's hit is an enemy's.** It meets `line`'s `beforeBlock` as any hit does.
- **The codex arm's toll and price are core's `loseHp` and `loseForRun`.** They never touch the bar.

### 9.4 What the build needs that core lacks

- **Act 4:** ask `T2-fourth-act` (open). It covers a fourth act, an act of one Rest and one boss, a foe held at 1, and
  a control beside the landing. Velvet's floor at 1 is also `line`'s own landing rule (9.1), so the third item may
  need nothing.
- **The offer at a Rest and a Stash:** ask `T3-hub-at-stop` (open).
- **The codex arm's Bailiff's line,** a short encounter that a module deals before a stop's fight. It has her trick
  cards face up, no target, and no reward. Core has no member for it. If this draft is taken, the synthesis files it
  as an ask to the harness. Until then the codex arm can be built inside the next fight's first turns: the Bailiff
  stands alone first, and the room's foes come in when he leaves. That is a proposal and not the attempt's own
  screen.

### 9.5 Engine size

From `docs/yard/only-skating/research/engine-costs.md` (6.3's table) and this draft's members:

- `line`, with the bar, the ride, Grip, decay, spots, the god tricks and the arm's rows: **M** (300 to 1,500 lines).
- `debt`, with both arms: **M**.
- Act 4: core **S to M** (`T2-fourth-act`).
- The codex arm's Bailiff's line: core **S to M** (one member).
- Two pools of 151 and 80 cards: content, **L**.

No piece is a large core change.

## 10. Copy checks (research section 7), one line each

- **Warhammer 40,000:** nothing of it, under its names or others; the parties are tropes with the game's own names.
- **Its Chaos:** four gods of the game's own, with no numbers, colours, marks or star; no road of marks and gifts. A
  blessing is a debt let go by a trick.
- **Its Orks:** the Greedyguts want to eat her. No fungus, no Cockney, no teeth.
- **Its Necrons:** the Attendants are the tomb's older cues. No ankh, glyphs or green light.
- **Trazyn:** Lord Alabaster keeps ground and nothing alive; his want is his own.
- **The Hellions:** the board is skating's, with no trophies on it.
- **The Harlequins:** the leaps are skating's tricks, with no flip-belts.
- **The Kult of Speed:** her speed is skating's, and nothing goes faster for its paint.
- **Blood Bowl:** a ride is never a turnover. Nothing she can see ends a line, and she alone plays.
- **Grimdark Future:** no party name is one of its 27.
- **Astartes:** the finish only.
- **Games Workshop's 1980s look:** roots at first hand only.
- **2000 AD:** the way of drawing only.
- **Its Chopper:** the conscripts want loot, not an arrest.
- **Tony Hawk's Pro Skater:** the verbs only. No clock (L75), no goal list, no display, no bail line. The line is played
  in cards across turns.
- **Grab Your Deck:** no fused tricks, no pips, no stickers. Pursuers with wants act on the line.
- **Skate Summer:** no balance track.
- **Balatro:** foes act every turn, and the line lives across turns under their hits. No poker hands, no joker row.
  Spin multiplies a total once, and nothing else multiplies on the session arm.
- **Fights in Tight Spaces:** no grid, no momentum, no End Combo. Riding is a turn's end, not a move.
- **Neon White:** no discard for movement.
- **The Silent's and the Watcher's chains:** the count is the line's symbols by kind, not cards played; no stances.
- **Rollerdrome:** tricks do not reload guns.
- **Jet Set Radio:** no tagging, no rival turf, no radio.
- **Bomb Rush Cyberfunk:** no REP, no crews, no boroughs; the pursuers want things from her.
- **Skate Story:** no deal as the run's frame. A blessing is offered and refused at stops.
- **OlliOlli World:** dark gods who sell, not a utopia.
- **Hades:** on the session arm the cost comes after the gift, as the research's line asks. On the codex arm the
  price is paid in health as the blessing is taken (S10). That is near a gate paid in health, and it is a copy risk
  of that arm (section 15).
- **The Binding of Isaac:** on the session arm there is no heart price, and the feat lets a debt go without opening a
  shop. The codex arm's price of 6 most health is a heart-container price. That is the same copy risk (section 15).
- **Dead Cells:** the feat is a trick landed, not a kill count.
- **Ghost Rider:** power by choice, and skippable; no soul, no flaming skull.
- **Elric:** no Law, no Balance, no sword.
- **Monster Train:** no shards, and no count that opens a last god. The eight sockets open a choice at the last fight,
  not a harder world.
- **Helldivers 2:** the empire chases her; no capes, stratagems or democracy joke.
- **Starship Troopers:** no newsreels with its line, no bug war, no citizenship by service.
- **Warcraft's orcs:** the Greedyguts are drawn new from the brute's cues.
- **The Terminator:** the Attendants are a tomb's sleepers, not a hunter from the future.
- **Marvel's Collector:** "the collector" stays a trope word; Lord Alabaster's title and look are his own.
- **Alien; StarCraft's Zerg:** the Teeming's look and want are drawn new.
- **Mad Max 2 and Fury Road:** no chase by war rigs; the brutes want to eat her, on foot.
- **Darkest Dungeon's Hag; Zelda's Like Like:** eating is the game's own rule: the Greedyguts' grab costs her a card
  next turn, and nothing swallows her.
- **Pac-Man:** the turn comes from a trick, never a pellet.
- **Untitled Goose Game:** the collector's push is his own.
- **Dead Space:** no health on a suit's spine.
- **MÖRK BORG Heresy Supreme:** no yellow-and-black page.
- **Lorelei and the Laser Eyes:** no one spot colour on black.
- **Slay the Spire:** the shell's own plates. The turn is a line kept across turns, which its turn has nothing like.
- **Mothlight:** the count is symbols by kind that the player orders and lands. It is not cards played in a turn.
- **Everybody Back In:** power is given first and paid later. The debt is let go by a trick, with no bet and no video.
- **The King Below:** nothing fires in a row, and the collector's ground is his own.
- **Her Mark:** the cost is the gods', and the pursuers chase the skater.
- **The Last Train:** the gods sell and do not hunt, and nothing fires by itself.

## 11. An example fight, turn by turn

Act 2, *Long Trench*: a Greedygut and a Levy trooper, at a crater rim (a ramp, so flip) with a bowl's lip (spin).
This is the session arm with both of draft 4's switches on. Act 2's health is about twice the foe table's base.
Scuff has 52 of 70 health and 0 Grip. Her deck is the starter plus Frontside 180, 360, Caballerial, Kickflip, Tail
Hold and Five-O.

- **The foes.** The Greedygut has 92 health; its move is *Grab* (8, and she draws one fewer next turn). The trooper
  has 44 health; his move is *Hit* (8, and 8 Block).

**Turn 1.** She has 3 energy and draws Frontside 180, 360, Kickflip, Tail Hold and Brace.

- She plays Frontside 180 (free: +4, 1 spin, 3 Block), 360 (+7, 2 spin, 3 Block), Kickflip (+10, 1 flip, 4 Block) and
  Tail Hold (+8, 1 Hands, 5 Block).
- The line totals 29, and the bar holds 3 spin, 1 flip and 1 Hands. She has 1 Grip and 15 Block.
- **Land** says: "Land: 63 on the Greedygut." That is 29 × 2.0 (three spins at a spin spot, a third each) × 1.1 (two
  kinds). The Greedygut would be left on 29.
- **Ride on** says: "Ride on: you take 3 and spend 1 Grip. They close in for 2. You lose your flip, which saves a spin
  and a Hands." The two hits are 16 against 15 Block. The closing-in hit is 2, so she loses 3 health in all. Decay is
  due on a spin and a Hands. The flip is spent in their place, and at a flip spot one flip saves two symbols.
- She rides. One more spin next turn is a 720. She has 49 health and 0 Grip. The bar holds 3 spin and 1 Hands, and
  the total is still 29.

**Turn 2.** The Greedygut grabbed, so she draws 4: Caballerial, Ollie, Brace and Ollie. The Greedygut shows *Bite*
(14, and it heals 6). The trooper shows *Hit* (11).

- She plays Caballerial (2 energy: +12, 2 spin, 3 Block) and Ollie (+6).
- The total is 47, and the bar holds 5 spin and 1 Hands: a 720 and one spin past it. At a spin spot that is
  4.67 + 0.67 = 5.33.
- **Land** says: "Land: 275 on the Greedygut, 183 carries to the trooper." That is 47 × 5.33 × 1.1. It fells both,
  and the fight is won before either acts again.

**Had she landed on turn 1,** the Greedygut would stand on 29 and bite, and the trooper would hit for 11. Turn 2's
Caballerial and Ollie on an empty line land for 30, enough to fell the Greedygut, and the trooper takes a third turn.
That road costs her about 1 + 8 + 11 health and a third turn. The ride cost her 3 health and her one Grip.

**On the codex arm** the same turn 1 lands for 106: 29, plus 14 from spin (a sixth a spin at a spin spot), plus 54
from the length rule (three spins: 3 × (12 + 6)), times 1.1. That fells the Greedygut, and 14 carries to the trooper.
So on that arm the same hand already lands well without a ride. That is question 6.

**A debt in the same fight.**

- **Session arm.** Say she took the Carver's blessing at the last Rest. His Bailiff (60 health in Act 2, first hit 6)
  sits on the left of the row. Her turn 2 bar (5 spin and 1 Hands) is not a 4x4: the 4x4 needs four spins and one
  each of flip, Hands and grind. If she lands, the Bailiff takes his share of the 275 like anyone else, and if he falls
  he is gone for this fight. The debt still stands, and he takes 4 of her most health when the fight ends. If she
  rides once more and adds a flip and a grind, the line is a 4x4 led by spin. The Carver's debt goes, the Bailiff
  leaves for good, and the blessing wakes.
- **Codex arm.** The debt was settled before this fight, in the Bailiff's line: her trick cards face up, hands of
  three, and a 4x4 of any kind to land. If she missed, she paid 14 health once, and the debt stays unpaid until a
  later Bailiff's line, or the end.

## 12. The simulation and what it read

Throwaway, in the seat's scratch folder (`sim.py`, `driver.py`, `scalers.py`, `bykind.py`), Python, one process.

**The population (LN315), one for every reading.**

- **Fights:** the story's cases as the mechanic stage's last simulation built them (`attempts/codex/rules.json`,
  `hard.rooms`): 37 rooms over three acts, with their parties, and Lord Alabaster, the Cook and the Pay Wagon as
  bosses. Each spot's kind comes from its shape (1.7), and half carry a second kind.
- **Road:** one fixed road an act (fight, fight, Stash, fight, fight, Rest, hard fight, fight, Shop, fight, Rest, boss),
  then Act 4's Rest and the Last Park.
- **Seeds and runs:** the harness's dev and confirm pools, from the start (`packages/sim/src/seeds.ts`: dev from
  1,000,003, confirm from 2,000,003). A cell is 200 dev and 200 confirm runs. For the searching player it is the
  first 100 of each. Hard.
- **One pool for both arms:** the Codex attempt's card table, without its Call cards, and the same parts. The arms
  differ in their own rules (section 3), their own twelve blessings, Velvet and the Bailiffs. So this simulation
  compares rules and not pools. The session's 151 cards were not played.
- **Each arm's level** (section 3's rule, set on dev seeds 1 to 120): the session arm's foes at 0.18 of the table's
  health with the Receiver at 1.0 × Lord's, and the codex arm's at 0.45 with the Receiver at 1.2 × Lord's. On one
  pool the session arm's rules deal much less damage, because nothing but spin multiplies.
- **Players:**
  - random: plays each card it can at a coin's odds, and lands or rides at random;
  - greedy: plays the best set of cards it can pay for, scored by what a landing would do and the Block it needs,
    and rides by a one-step rule;
  - searching: the greedy player, plus four rollouts of the fight for land against ride every turn.
  Every player that offers a choice of blessings answers by a rule (`judge`, `never`, `every`, a coin), so each
  reading names the rule.

### 12.1 The players play their plain plays (LN315's first check)

| Player | Energy left a turn | Cards it could have played left a turn | Whole runs won (session, codex; taking nothing) |
|---|---|---|---|
| random | | | 0 and 0 (it dies in Act 1, 96 to 99%) |
| greedy | 0.27 and 0.55 | 0.00 | 55.0 / 61.5 and 47.0 / 50.5 |
| searching | 0.27 to 0.29 and 0.55 to 0.62 | 0.00 | 94 / 87 and 95 / 94 |

Each pair is dev / confirm. The energy left is what no card in hand could use. The searching player is far stronger
than the greedy one that set the level. So for the reference player, taking nothing is an easy game on both arms.
See 12.8.

### 12.2 LN315's five readings (both switches on; focused deck; whole runs, dev / confirm)

**Runs won, by the rule for the gods' offers:**

| Arm, player | Never | Judge | A coin | Every |
|---|---|---|---|---|
| session, greedy | 55.0 / 61.5 | 46.5 / 50.0 | 2.0 / 2.5 | 1.0 / 0.0 |
| session, searching | 94 / 87 | 75 / 72 | 6 / 4 | 1 / 2 |
| codex, greedy | 47.0 / 50.5 | 44.0 / 41.5 | 0.5 / 0.0 | 0 / 0 |
| codex, searching | 95 / 94 | 80 / 80 | 2 / 0 | 0 / 0 |

1. **How often a run lands the feat that lets a debt go, and in which act.** Greedy judge, dev seeds:
   - session: 71, 27, 2 and 10 debts owed in Acts 1 to 4; 48, 4, 0 and 0 let go. Runs with a debt let go: 47 of 200
     in Act 1, 4 in Act 2, none later.
   - codex: 174, 56, 0 and 2 owed; 164, 34, 0 and 0 let go. Runs: 152 of 200 in Act 1, 32 in Act 2, none later.
   - The Emperor's Own Groove was never landed for a debt on either arm.
2. **The share of runs that take the gods' power, and what they win.**
   - The judge takes 4 to 5 offers of 100 on the session arm, in about half its runs, and 8 to 9 of 100 on the codex
     arm, in about 85% of its runs.
   - On both arms, with both players, judging loses to never taking: by 8 to 12 points for the greedy player on the
     session arm, 3 to 9 on the codex arm, and 14 to 19 for the searching player on both.
   - Taking everything is the worst, and a coin toss nearly as bad (LN324 holds).
   - The power is worth taking only on the codex arm, and only for some blessings (3).
3. **What a debt costs when it lands, against what the power gave.**
   - The judge's debts cost 6.0 to 7.0 of her most health a run on the session arm (the Bailiff's cut), and 16.0 to
     17.5 health a run on the codex arm (price and tolls).
   - Each blessing was forced at the run's first offer (400 runs each, greedy) and set against taking nothing:
     - session: every one loses, from −3 (More) to −31 (Regrowth). An asleep blessing taken before her deck can land
       its god's feat brings a Bailiff to every fight.
     - codex: from −16 (Bone) to +26 (Luck). Luck, Thorns, Echo, Spite and Silk each add 16 to 26 points. Air, Wings
       and Bone each lose 14 to 16.
   - The gifts are not level on either arm (LN573).
4. **Does a route, once online, make the rest a cruise, or count what the deck starts with?**
   - No cruise. The damage she takes a fight rises after her first Act 1 Ultimate: from 2.05 to 4.27 on the session
     arm and from 2.75 to 4.46 on the codex arm (greedy, never).
   - Runs whose first debt went in Act 1 win 62 / 73% on the session arm and 47 / 44% on the codex arm. Runs that took
     a blessing and never let one go win 42 / 41% and 33 / 35%. That is the deck that can pay, not a cruise.
   - No scaler counts the starter, which has no kind.
5. **How many parties' fights differ in what they ask.** Measured as the share of turn ends she rides (greedy, never;
   the overall share is 0.14 on the session arm and 0.16 on the codex arm):
   - Greedyguts, Attendants, Mummers, Oathless and the Forewarned are ridden through 0.15 to 0.27 of turn ends.
   - The Levy and the Teeming are ridden 0.05 to 0.10.
   - 12 of 16 parties (session) and 13 of 16 (codex) differ from the mean by 5 points and two standard errors.
   - But at both arms' level the Act 1 fights end in about one turn: Sisters 1.1, Provosts 1.1, Unbending 1.1, Wrights
     1.1 on the session arm. So the Act 1 parties' wants (penance, the whistle, the seize) never come into play.
     Counted honestly, about six parties ask something different, all of them met in Acts 2 and 3. The act's shape
     needs Act 1 harder (section 15).

### 12.3 Draft 4's two switches

- **`godTricks` alone changes nothing that can be measured.** The greedy player wins 48.0 / 54.0 with it and
  47.5 / 54.0 without on the session arm, and 39.0 / 39.5 both ways on the codex arm. The tricks fire 0.2 to 1.2 times
  a run for each kind. On the codex arm Four Under is no more than four flips already do, since there a flip stays and
  saves every ride.
- **`splash` lifts every deck:** +7 points on the session arm and +8 to +11 on the codex arm (greedy, never).
- So LN521 is met in form: each kind has a build-up and a god trick in its own manner. It is not met in force: the
  other kinds' Ultimates do not lift their decks. They do not make the even mix best either, which was the session
  attempt's fear.

### 12.4 A kind and a splash, one kind, an even mix (LN510, LN511, LN513, LN568, LN576)

Greedy, taking nothing, both switches on; 400 runs a cell (dev and confirm together):

| Deck | Session: spin / flip / grind / Hands | Codex: spin / flip / grind / Hands |
|---|---|---|
| one kind | 97.8 / 11.2 / 1.2 / 1.8 | 47.8 / 22.0 / 36.0 / 12.0 |
| a kind and a splash | 98.2 / 56.5 / 53.8 / 40.0 | 62.0 / 38.0 / 56.0 / 32.2 |
| an even mix (all four) | 91.8 | 57.0 |
| an open draft | 76.2 | 47.2 |

- **A kind and a splash beats one kind, in every kind, on both arms** (LN511, the half against one kind). The splash
  is worth 14 to 53 points, except for spin on the session arm, where it adds nothing.
- **The best deck is spin with a splash, on both arms.**
- **For grind, flip and Hands an even mix beats the focused deck,** on both arms (LN510 fails for three kinds of four).
- **Spin dominates the session arm** (98 against 40 to 57), as it dominated the build the owner played (LN558, LN581).
  On one pool, the session arm's rule that only spin multiplies leaves the other kinds no damage of their own. The
  codex arm is nearer level (62, 56, 38, 32), with Hands and flip last.
- That is question 6, read on the same pool. It is still open.
- Deck size does not explain the mix: at Act 3 a focused deck holds 35.4 cards and an even mix 35.9. The focused deck
  holds 23, 7, 4 and 1 symbols by kind, and the mix 13, 11, 10 and 9.

### 12.5 Playing safe (LN602)

A safe player never rides, heals at every Rest and takes nothing. It wins 46.5% against the greedy player's 58.2%
on the session arm, and 37.8% against 48.8% on the codex arm. More of its runs end in Act 3 (69 against 47 on the
session arm, dev). Safe play loses more at the end, but it still wins a third to a half of its runs at this level.

### 12.6 Each route's scaler three ways (the brief)

The starter, three of the route's scaler cards, and six more cards: none ("alone"), six of its kind's feeders
("partners"), or six drawn at random from the pool ("random"). 300 Act 2 fights a cell. Below is the route's count
at landing, alone / partners / random, with what the readers paid in brackets:

| Route | Session | Codex |
|---|---|---|
| spin (spins) | 0.0 / 1.90 / 0.45 (0 / 8.0 / 2.7) | 0.0 / 2.19 / 0.43 (0 / 10.8 / 3.4) |
| grind (grinds) | 1.88 / 3.07 / 1.72 | 2.33 / 3.32 / 2.04 |
| Hands (Hands; Grip) | 0.69 / 2.41 / 0.87 (Grip 1.2 / 3.4 / 1.2) | 0.67 / 2.81 / 0.96 |
| flip (flips) | 0.37 / 2.18 / 0.62 (3.0 / 9.6 / 4.1) | 0.37 / 2.62 / 0.78 (3.3 / 13.9 / 6.3) |

Every scaler reads two to five times higher with its partners than among random cards, so each asks something of the
player. Grind asks least: its scaler cards carry grinds themselves.

### 12.7 The secret road

No run of any cell redeemed Velvet, the chase included (an even mix that takes every blessing). Every such run died
by Act 3. Neither attempt's secret road was reached by these players. The attempts' own placed players remain the
only reading of it (SBS 4, last two rows).

### 12.8 What this simulation cannot say

- It is one shared pool, the Codex attempt's, and the session attempt's own pool was not played.
- Foes scale by health alone, with the codex table's hits.
- It has one road, no map, and no shop-only shelf.
- The offer rule is the same `judge` for greedy and searching players, so no player weighs a blessing by rollouts. On
  the codex arm, forcing Luck first is worth 26 points while the judge loses 3 to 15. A better judge exists, and
  this one under-reads what a blessing chosen well is worth (question 4).
- The codex Bailiff's line is played by a simple greedy hand.
- Act 4's Velvet is simplified.
- The level was set on the greedy player, and the searching player wins 87 to 95% at it.

## 13. The owner's rows, and where each is met

Each row placed at T3, with what this draft does for it. Rows placed elsewhere are listed in the report.

| Row | Met by |
|---|---|
| LN263, LN498, LN509, LN522, LN533 | each kind's Ultimate counts for a feat (2); four of a kind is an Ultimate, named on screen; the 720 is one of four |
| LN315 | section 12: one population, five readings, three players |
| LN316, LN320, LN322, LN327 | the offer stays refusable (2); each growth system says how it is reached (4) |
| LN317, LN321, LN324, LN325 | take either, both or neither of two shown; taking everything measured worst (12.2) |
| LN319, LN323, LN326 | no player takes every offer by default; judge, coin, every and never are measured apart (12.2) |
| LN497 | the tricks stand: their cards are both arms' pools |
| LN499 | settled: an Ultimate lets a debt go from the start in Act 1; a later act's feat asks more (LN611) |
| LN500, LN501, LN502, LN507 | the ride keeps the line, its price is on the button (1.1); S6 holds the wipe-out |
| LN510, LN511 | the splash switch (1.6); measured in 12.4: met against one kind, not against the mix for three kinds |
| LN512, LN514 | the 540 is a rare taken at most once in the routes (4.1); not read alone here (15) |
| LN513, LN515, LN568, LN576, LN598 | every kind has a job, a step, an Ultimate and readers (1.2, 5); measured level only on the codex arm (12.4) |
| LN521 | each kind's god trick (1.5); met in form, not in force (12.3) |
| LN529, LN530, LN531, LN532 | a fix changes how a card plays (5.3) |
| LN538, LN540, LN545, LN551 | the shop's 7 cards with a shop-only shelf, gold in ranges, three random parts first (6.2, 2) |
| LN542, LN544, LN546 | both arms' pools: 151 and 80 cards; bridges join two kinds (5.1) |
| LN558, LN581 | spin's dominance read on one pool (12.4): kept on the session arm, eased on the codex arm |
| LN559, LN627, LN636 | both attempts built on, behind one switch, unblended (3) |
| LN560, LN582, LN565, LN585, LN586, LN573, LN589 | per arm (S10 to S13); the gifts' worth read one by one (12.2, 3): not level |
| LN561, LN583 | a debt comes due at the next fight on both arms (S12) |
| LN562, LN584, LN563 | a feat lets a debt go, never damage or a stalled fight (2, S12) |
| LN566, LN587 | a Bailiff never takes the blessing on either arm (S12) |
| LN572, LN588, LN574, LN590 | runs without a clear still win (12.2, 4); the feat from Act 2 on is a mixed line, not the best damage |
| LN594, LN597 | the offer keeps Walk on (LN597 withdraws LN594) |
| LN599, LN600, LN601, LN602, LN604, LN607, LN609, LN610 | 1.1 to 1.4, 7.1; safe play measured (12.5) |
| LN603, LN623 | each arm's parts and blessings; the Wheels and the per-blessing part kept as the owner named them (4.1) |
| LN605, LN618, LN619 | the owner's figures built as given on the session arm (S1), the spots (1.7), the closing-in hit (1.1) |
| LN611, LN612, LN615 | the feats and the count (2) |
| LN616 | spots of two kinds; the Last Park all four (1.7) |
| LN625 | measured: on both arms taking a blessing is usually a trap (12.2) |
| LN628 | harder clears that scale (2), play about the tricks (1), more cards and parts (5) |
| LN632 | offers from all twelve every act; the counts' sentence is rewritten (1.4 says it plainly) |
| LN633 | one Bailiff on Velvet's account on every run, counting for nothing, and hers beside him (2) |
| LN636 | section 3 |
| LN637 | no blessing named for a count; the Carver's energy is not Speed (2) |

## 14. Carried from the last result, changed, and dropped

The last result is round 2's page (`docs/yard/only-skating/mechanic/synthesis.md`) and what it merged.

- **Carried:**
  - the line, landed or ridden, with the landing's number on the button;
  - the 720 as four spin symbols, the owner's number, with its dated comment (LN263, LN264);
  - the offer through `hub` with `leave` and a worth, so a measuring player can leave it (ask `T3-hub-refuse`,
    closed);
  - the spot as a fight's built thing;
  - two modules, `line` and `debt`, with the L62 discipline of round 2's 11.1 and 11.2.
- **Changed:**
  - grab is renamed Hands, and Grip is a count of its own (LN600);
  - the closing-in hit doubles (LN619);
  - decay is new (LN599);
  - a debt is let go by the act's feat, not only by a 720 (LN611);
  - two blessings an act and eight a run, where there were five gifts (LN612);
  - Act 4 is new (LN613).
- **Dropped:**
  - the bail that lost the line (LN500, LN507);
  - breath and Winded (round 2's cost between bosses, which LN353 called a nudge);
  - the gift given unasked at the stash (LN322);
  - Hold (LN637);
  - spin counted in half turns. Both arms count symbols, and a 720 is four spin symbols.

## 15. What is open

- **Spin dominates the session arm on one pool, and the other kinds trail on both** (12.4). This is question 6 read
  with numbers, and it stays the owner's.
- **The god tricks do not lift the other kinds** (12.3). They meet LN521 in form only. The next size up for each is
  open: Last Rail keeps all Block at the turn's start; Dead Hang gives a Grip back for each hit taken; Four Under adds
  a symbol to the bar each ride.
- **For grind, flip and Hands, an even mix beats a kind and a splash** (12.4, LN510).
- **The gifts are not level on either arm** (12.2, 3; LN573). The codex arm's Luck and Thorns are worth 22 to 26
  points; its Air, Wings and Bone lose 15. Every session blessing taken blind in Act 1 loses.
- **Judging an offer lost to never taking on both arms,** for this judge (12.2). A judge that weighs a blessing by
  rollouts is the next measure. That is question 4.
- **Act 1 is over in about a turn at both arms' level,** so its parties ask nothing (12.2, 5). The act shape (health
  ×1, ×2.3, ×5.3) needs Act 1 raised, or its foes given more than health.
- **The Receiver and the secret road were not reached** by a run that chased eight (12.7).
- **The 540 was not read alone** (LN512, LN514).
- **A copy risk of the codex arm:** its price in health and most health, paid as a blessing is taken, sits near
  Hades's gate and Isaac's heart price, which the research's copy checks bar (10). If that arm is kept, its price
  moves after the gift (the toll alone), or the owner moves the check.
- **Proposals not simulated:** the Bought seating a Bailiff, the Oathless offering a blessing in a fight, and a debt
  that takes back in the coin it was given (story 3.3's want).
- **Asks the build needs:** `T2-fourth-act` and `T3-hub-at-stop` (both open), and, if the codex arm is built as its
  own screen, a module-dealt encounter before a stop's fight (9.4). That one is not filed by this blind draft.
