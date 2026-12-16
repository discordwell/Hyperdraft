# The line: only-skating's mechanic, decided

Stage T3 (mechanic), round 2, 2026-12-13: the round 1 synthesis, revised against the stage's verdict
(`run/verdicts/T3.json`), the referee's table (`run/results/T3/r1/p0/referee.md`) and late notes LN316 to LN327.
Round 1 built one mechanic from the five drafts beside this page (`draft-1.md` to `draft-4.md`, `draft-codex.md`),
their simulations and three judges. Round 2 changes only what a finding or a row asks for (the next section but one
lists each change), and runs the simulation again on what changed (section 15). It builds on the story
(`docs/yard/only-skating/story/synthesis.md`), the kept style's packet
(`docs/yard/only-skating/style/packet-hot-rose.md`) and the research, and changes none of them.

Every number of a card, a foe or a rule here is a starting number for T4, set so the simulation's players spread. No
target's number is written here: targets live in `yard/harness/targets.ts`, and a reading is given beside the target's
name. The owner's 720 is built as given (section 2.3) and did not move in round 2.

Stage T4 (mechanic in text), round 1, 2026-12-13, changed only what its build made untrue. Each such section opens
with an **As built (T4)** note. T4 changed no number. Its fixer brought three rules back to this page where the build
had left it (a landing that fells the grabber carries on, 2.2; *Owe It* and *Cracked Deck* count every gift held, 2.5;
the unasked gift is given, 2.5) and added three members to core (11.3).

## On one page

- **What is scarce in a turn:** cover. The same energy and cards that put tricks in the line are the ones that keep it
  standing through the pursuers' turn, and a line she cannot cover has to land now.
- **The turn.** Draw five, three energy. Every trick played goes into one open **line**. Nothing hits until the line
  lands. At the turn's end she **lands** the line on a foe, or **rides on** with it through their turn. While it
  rides, a hit bigger than the Block she has left is a **bail**: the whole line is lost. A grab in the line gives it
  **Hold**, which takes one bail in the line's place.
- **A landing counts the line as it lands.** A card that reads the line (the grinds in it, the flips in it) reads all
  of it, whatever the order of play. So a reader that rides in the line grows with every trick added after it.
- **Spin.** A spin trick winds half turns into the line. A landing deals a quarter more for each half turn, and four
  half turns, a **720**, land at four times. A riding line's spin unwinds one half turn each time it comes through
  their turn.
- **The longer she rides, the harder they come.** Every hit on her is 2 more for each turn the line has ridden. No
  foe's hit grows any other way unless its own intent says so.
- **The dark gods give first.** At Act 1's stash and at every Rest they offer gifts (speed, air, grip, nerve, luck),
  each a standing power about the size of a strong board part, and each a **debt**, a crack in her board. She may
  take any of those shown, or walk on.
- **A debt costs her twice.** Until it is settled, any turn of theirs that takes her health leaves her **Winded**: a
  card fewer next turn. And it lands as a **Bailiff**: at her next turn after a bail, and at the act's boss, where
  every one she owes comes. While he stands his gift does not work and she is Winded. Beaten, he takes the gift.
- **Unless she can do a 720.** A 720 landed while she owes lets her oldest debt go. A Bailiff standing for it walks
  off, the gift is hers for good, and the gods say the owner's line: "yeah, consequences are for other people."
- **Three core mechanics:** the line (riding, landing, bailing, Hold, what reads it), spin, and debts.
- **Four growth systems that multiply (L9):** the deck, fixes at the Rest, board parts, the gods' gifts.
- **Four routes, and a fifth on trial (L25):** the Long Line, the 720, the Quick Line and the Bargain; the Held Line
  is a fork for T5. Each scaler reads a count the starter has none of, and no reader is of the kind it counts.
- **Measured** (section 15, 200 runs an arm, two seed pools): taking the gods' power with judgement wins 26 and 31
  runs where refusing wins 14 and 18 and taking everything shown wins 10 and 12; the weighing player refuses between
  57% and 77% of offers in every act; a run that lets a debt go in Act 1 wins 3 in 5 (2 in 3 in round 1) and its
  later plain fights cost about what its first did (0.5 to 1.1 health less in round 1); she is Winded on a fifth of
  the turns she owes between bosses; four routes clear `routes.line` with their partners and none alone; both
  waiters pay more than `wait.cost` in every plain and hard tier with the foes' unseen growth taken out.

## What round 2 changed

**As built (T4).** T4 builds the unasked arm as a fourth value of `debt.offer`, and the default stays `weighed`
(2.5). The LN318 row below says that arm is not built. That was round 2's state.

Each row is a finding of the verdict or the referee, or a late note. "G" is a gate finding, "T" one of the
referee's tuning findings.

| Finding | What changed | Why, in one line | Where |
|---|---|---|---|
| G1; LN321 to LN324, LN326, LN327 | The offer lists **Walk on** beside its gifts, and lists first what the module's own weighing answers. The weighing is stated. A switch gives T5 the always and never arms | every harness player takes the first act a hub lists, which was every gift | 2.5, 11.2, promise 29, 15.1 |
| LN317 | Any number of the gifts shown may be taken | the owner's row | 2.5, 15.1 |
| LN318 to LN320, LN322 | The arm where gifts are given unasked was measured and is not built | the weighing player refuses more than half its offers in every act, so the offer is a choice | 15.1 |
| LN325, LN327 | Each growth system says how it is reached: through a hard fight, or picked from a couple shown | nothing mostly upside is take-or-leave | 6 |
| G2 | No `forecast` member; `endTurn.cards` returns none; a landing emits two events of one number each; a debt opened at a boss brings its Bailiff at once | each member is used for what it carries | 11.1, 11.2, promises 3, 14, 17 |
| T1 (LN296) | **The five gifts are resized** to about a strong part each. The 720 stays flat. The other arm (round 1's gifts, a bar that rises a half turn each let-off) is fork `gift-size` | Speed and Nerve were the cruise: either alone, free, won 101 and 105 runs of 200 where refusing won 11 | 2.5, 15.1, 15.2 |
| T2 | **Breath:** while she owes, a turn of theirs that takes health leaves her Winded. A Bailiff is two thirds the size. A Bailiff at every hard fight was measured and is the fork's other arm | a calculating player never bails, so a debt landed only at a boss | 2.5, 15.3, fork `breath` |
| T3 | Riding by deck is read; fork `ride-pays` | with the starter a first fight asks the question one time in five | 15.6 |
| T4 | The stash shows one wrapped gift, a Rest two, drawn at random and played so. *Plinth Bearings* is cut (it was Air for nothing); Grip is no longer *Slate Grip Tape* with a debt | which gift was never a choice in round 1's probe | 2.5, 8, 15.2 |
| T5 | The party table, *Owe It* on gifts held, the offer and the spot's switch were played before this page kept them | decided on paper in round 1 | 4.1, 15.4, 15.5 |
| T6 | Cans have a rule and an ask. The stash is the story's. The map is the story's rows. What Act 2's home must keep of her board is said | the story's built things had no place | 2.7, 10 |
| T7 | Every act of a boss takes health or brings someone in; each boss grows by an act its intent shows | the Pay Wagon took no health on three acts of five | 4.1, 15.6 |
| T8 | **The foes' unseen growth is gone.** Hold spent is a declared count, `held` | a count the screen did not show | 4, 13.6, promise 30 |
| T9 | The Bargain's late decision; plain is no kind; *Bell-Metal Bearings* turns the second spin trick; *Indy* is *Tail Grab*; the probe repeats exactly; the L62 note on *Owe It* and on Air | small things | 2.2, 5, 7, 8, 15 |

Three faults of round 1's simulation were mended on the way, and each moved its numbers: the Cook's cleaver had no
effect in it; its pack was not the page's (it held three cards the page had dropped and lacked *Borrowed Air*); and
its player priced a debt at 6 health where a Bailiff took 17. Section 15.0 says what the round's fights are.

## 1. What is scarce, in one sentence

What is scarce in a turn is cover: the same energy and cards that put tricks in her line are the ones that keep it
standing through the pursuers' turn, and a line she cannot cover has to land now.

The reference lands every attack as it is played. Here nothing lands until the turn's end, and every turn asks how
much of the hand goes into the line and how much keeps it alive. The research names this game's line as "tricks
chained into one line, cashed on landing, lost on a bail" (finding 1), and makers of skating games tuned the bail,
never the chain (finding 2). Three drafts reached this turn separately. It is no earlier yard game's turn: draft-3's
section 15 holds the copy checks, line by line, against the reference, the research's list and every yard game, and
the referee read them again for the decided page.

## 2. The rules, as a player reads them

### 2.1 A turn, in order

1. Her Block goes.
2. **What she owes, first** (the risk module's turn start). A Bailiff she has been told about comes in. At a boss,
   one Bailiff comes in for each debt she owes, one a turn from the first turn. Nerve's Block is given. If she owed
   and their last turn took her health, she is Winded.
3. **The line, next** (the defining module's turn start). A line that came through their turn keeps its tricks, and
   its spin unwinds one half turn.
4. She draws 5 and has 3 energy (one card fewer while Winded; Luck adds a card; Speed adds an energy on a turn her
   line came through).
5. She plays cards, in any order. A trick joins the line. A card that is not a trick does what it says.
6. **The end of the turn is one choice:** land the line on a foe, or ride on. With nothing in the line, the turn ends.
7. Her hand is discarded.
8. The foes act, left to right. Each hit meets the line's step first (2.4), then her Block, then her health.

### 2.2 The line

- **A trick** is a card whose words begin "+N to the line". The line shows what it would land for now, with spin.
  What it shows is what the landing deals.
- **Kinds.** A trick has one kind (flip, grind, grab or spin) or none. A trick with no kind is called plain; plain
  is not a kind. The starter's tricks are plain.
- **Readers.** A reader's number grows with a count of the line: "and 6 more for each grind in the line". **It is
  counted as the line lands**, so it reads tricks played before it and after it, this turn and on every turn the line
  has ridden. **A reader is never of the kind it counts** (the grinds' reader is a plain trick), so two copies never
  feed each other and a reader alone reads nothing.
- **Landing.** The line hits the foe she names for its count, times its spin (2.3). If that foe falls, what is left
  goes on to the next foe standing, left to right, each through its own Block. Then the line is empty.
- **Riding.** The line stays open. Its tricks and its spin carry into her next turn, and it has ridden one more turn.
- **Closing in.** While the line rides, every hit on her is 2 more for each turn it has ridden. The intents show the
  bigger number. As built (T4): while a line is open, the intents already count the ride she is about to make, since
  a turn ended with nothing chosen rides (the line's `none`); a landing takes the plain hits.
- **The spot.** Every fight is at a spot the story names, with a kind of its own: rails and ledges for grinds, stairs
  and gaps for flips, bowls and ramps for spin, floors for grabs. A trick of the spot's kind adds 2 more. A foe can
  close the spot (the Attendants rope it off until that Attendant falls; the Teeming eat it for the fight).
- **Lingering earns nothing (L76).** A line still open when the fight is won is gone. A fight pays the same however
  long it ran, and fighting every fight on the way is a whole way through with nothing extra.

### 2.3 Spin and the 720

- A spin trick winds half turns into the line: a 180 is one, a 360 two, a 540 three.
- **The multiplier.** A landing deals a quarter more for each half turn: ×1.25, ×1.5, ×1.75. At four half turns it
  lands at four times, and each half turn past that adds a half more. Nothing caps spin.
- **Unwinding.** A riding line keeps its spin, less one half turn each time it comes through their turn.
- **The 720 (LN263, LN264).** Four half turns are two full turns: a 720. It is the owner's number, built first exactly
  as given, in `line`'s tuning as `seven20: 4` with the comment
  `// 2026-12-13, LN263 and LN264: the owner's 720, four half turns, built first exactly as given`. Its numbers move
  only on evidence, with the cause in `run/changes.tsv`. Round 2 moved none: a bar that rises with each let-off was
  measured and is fork `gift-size`'s other arm.
- **What it does.** A landing of 720 or more while she owes lets her oldest debt go. If its Bailiff stands, or falls
  to that same landing, he walks off and his gift is hers for good. If he has not come yet, he never does. The gods
  say the owner's line, once, to the letter and in his lower case: "yeah, consequences are for other people."
  (`gods/let-off` in the bible.) One 720, one debt. The run keeps the fact the ending reads: whether a 720 ever let
  her off (ask `T2-ending-by-fact`).
- **It is arranged.** No starter card spins, and no card turns four half turns, alone or with a part: *Bell-Metal
  Bearings* turns the second spin trick of a turn, never the first (section 15.7 is why). A 720 is two or three spin
  cards in one hand, or a spinning line ridden through their turn and finished the next.

### 2.4 The bail and Hold

- While the line rides, a hit on her that is bigger than the Block she has left is a **bail**: the line is lost,
  tricks, spin and all. The hit lands as any hit does.
- **Hold.** A grab gives the line Hold (the card says how much). A hit that would bail the line spends one Hold
  instead, and the line stays. Hold stops no health: she still takes the hit. Hold ends with the line. A spent Hold
  stays on the line as a spent pip, and *Hang On* counts them.
- A bail can happen only in their turn, and only to a line she chose to ride. A line she lands is never at risk.
- **A bail while she owes brings a Bailiff.** The screen says he is coming, and he comes in at her next turn.
- **A bail is rare by choice, and that is the rule working.** Their intents are shown, so a player who counts rides
  only under cover or Hold: 29 and 45 bails in 200 runs (section 15.3). The cards and parts that read a bail are for
  a deck that falls on purpose: with *Wire Pads* the same player bails four times as often.

### 2.5 The gods' gifts, debts and the Bailiffs

**As built (T4).** The weighing's table of what each fight is expected to cost, by act and tier, is now below with
the rule that reads it (LN345). `debt.offer` has a fourth value, `unasked`: LN318's example as given, with its dated
comment, built as an arm and not as the default. Played by the run policy on its own drafting (dev seeds 1000 to
1019), the weighing leaves 92%, 98% and 100% of the gifts shown in Acts 1 to 3, not the share this page reads. Its
terms hold for that player: measured on the starter's Act 1 fights a free gift saves Nerve 0.37 of a fight, Luck
0.17, Speed 0.12, Air 0.08 and Grip none, about the table's shares, and owing a bare debt costs under a health a fight.
Its decks hold no spin (no 720, so every gift's Bailiff comes and a gift taken at the last Rest gives nothing), and by
Act 2 most runs owe bare debts from foes, each of which makes the next Bailiff dearer. A deck holding a 540, a 360 and
a Wind Up leaves 77% in Act 1 and 98% and 94% after. T5 reads the share on drafted populations (ask `T4-forks-lift`)
and sizes the gifts and the Bailiff (LN348).

- **The offer, and walking on (LN321, LN324).** The offer is the risk module's act between fights. It can always be
  left, and leaving it is often right.
  - *At Act 1's stash*, as the story has it: two things left by earlier skaters, of which she takes one, and a third
    wrapped in a page with DON'T written on it. The third is one gift of the gods, named for what it is ("Grip (a
    debt)"), taken as well or left.
  - *At every Rest*, from the dark: two gifts she does not hold are shown. **She may take either, both or neither**
    (LN317).
- **The five gifts** (the story's words), each a standing power from the moment it is taken. Round 2 sized each to
  about a strong board part, 4 to 8 health a fight in a deck that fits it (section 15.2):

  | Gift | What it gives |
  |---|---|
  | Speed | 1 more energy on a turn her line came through their turn |
  | Air | a riding line's spin does not unwind, and a line that has ridden lands for a quarter more |
  | Grip | every new line starts with 1 Hold, and a hit that spends a Hold is a third less |
  | Nerve | 2 Block at the start of each turn |
  | Luck | 1 more card each turn |

  Three of them pay a line that rides, so a gift is also a reason to ride (15.2: the riding share doubles with Speed).
- **Given first, collected later (LN262).** Nothing is taken at the gift. Each gift is a debt, shown as a crack of
  dark light in her board, on her plate and on the run bar, until it lands or is let go. In a fight a few cards and
  two parties open a debt with no gift behind it (*Ask Them*, *Borrowed Air*, the Owing, the Oathless).
- **Breath: what a debt costs between bosses.** While she owes, any turn of theirs that takes her health leaves her
  **Winded** next turn: one card fewer. It is one status however many debts she owes and whoever made it, and it
  never stacks. It is paid on the next turn and takes nothing of the line (L62), and she can answer it: cover the
  turn and she keeps her breath.
- **When a debt lands.** At her next turn after a bail, the oldest debt's Bailiff comes in. At the act's boss every
  debt she owes comes in, one Bailiff a turn from the first turn, and every one still to come when the room would
  clear comes in together then. A debt opened in a boss fight brings its Bailiff in as it is opened. Nothing lands
  on a counted turn (L75): a bail is her own fall, and a boss is a place.
- **A Bailiff** has 20, 30 or 40 health and hits for 6, 9 or 12 in Acts 1, 2 and 3, both half again for each other
  debt she owes as he comes in. **While he stands, his gift does not work**, and she is Winded.
- **He leaves two ways.** Beaten, he takes the gift with him and the debt is paid. Sent off by a 720, he leaves
  without it: the gift is hers for good and the debt is gone.
- **No debt outlives the run.** The last boss is not beaten while a Bailiff is owed.
- **What a measuring player answers (the verdict's G1; LN322, LN323, LN327).** The contract's `hub` is an act the
  harness's players take: the run policy takes the first act listed until none is, the lookahead takes one while any
  is listed, and the gate's probe takes each. So `debt`'s menu lists **Walk on** as an act beside the gifts, and
  lists first what the module's own weighing answers. Taking any listed act answers that part of the offer; Walk on
  ends it. The weighing is in health, from the module's `value` terms:
  - *worth* = the gift's share × (the health the fights before the boss are expected to take, plus, at the chance
    *p*, the boss's and the later acts');
  - *cost* = (1 − *p*) × a Bailiff's cost, 1.5 times more for each debt already owed, plus breath's cost for each
    fight left, the boss's included, half of it at the chance *p* (as built at T4, the simulation's form);
  - *p*, the chance a 720 lets this debt go before its boss: 0.6 for each debt ahead of it and itself when the deck
    holds five half turns (its spin cards' half turns, 1 for each *Wind Up*, 1 for *Bell-Metal Bearings*); 0.05
    otherwise.

  A gift whose worth is over its cost is listed before Walk on, the best first; the rest after it. The tuning
  `debt.weigh` holds the numbers as simulated: shares 0.30 for Nerve, 0.20 for Grip, Luck and Speed, 0.10 for Air
  (0.20 with three spin cards); a Bailiff at 1.2 of his hits; breath at half a health a fight. They are sized by
  behaviour, as `value` is: the share of offers refused sits well between none and all in every act (77%, 72% to
  77%, 57% to 59% as simulated). A person's screen does not show the order: it draws the wrapped thing, or the two
  gifts, and a way past, each in its own place (ask `T3-hub-at-stop`). A tuning switch `debt.offer` is `weighed`
  (built), `always`, `never` or `unasked`, so T5 reads every arm through the harness's own players (fork `offer`).
  `unasked` is LN318's example: at Act 1's stash and at each Rest the gods give one of the gifts shown, with no
  offer, and she meets its debt as she meets any other. Ask `T3-hub-refuse` (a hub offer the run policy itself
  weighs, by `value` or a rollout) stays open; when it is answered the menu's order is best first by worth alone and
  the policy does the leaving.

  **What a fight is expected to cost** (`debt.weigh.fightCost`, health, as the T3 simulation set it; LN345):

  | Act | A plain fight | A hard fight | The boss |
  |---|---|---|---|
  | 1 | 6 | 8 | 30 |
  | 2 | 7 | 12 | 40 |
  | 3 | 10 | 25 | 50 |

  *The fights before the boss* are the plain and hard fights left on her way to this act's boss, read from the
  run's map at the stop where the offer stands (`weigh.ts` `fightsLeft`), each at its row of this act. *The boss's*
  is this act's boss column. *The later acts'* are, for each act after this one, its row's plain fight, hard fight
  and boss, and 4 plain fights more (`weigh.laterPlain`). The table is sized again with the rest of the weighing, by
  the refusing share (15.8).

### 2.6 The end of a fight

The fight is won when every foe is down, Bailiffs included. A debt whose Bailiff never came carries to the next
fight. Hold, spin and the line end with the fight.

### 2.7 Cans (the story's "run's potions")

- **What one is.** A can is a thing used once. She carries up to three between fights. On her turn she may open one
  for no energy, and it is gone.
- **The probe pack's three**, each a little of what a turn is short of: *Fizz* (1 energy this turn), *Board Wax* (the
  line gains 1 Hold), *Patch* (heal 8).
- **Where.** Wheels's cart sells them, a fight's reward may hold one, and the top bar counts them, as the story says.
- **What it waits on.** Core has no carried one-use thing: its wiki names a potion and nothing implements one. That
  is ask `T3-cans`, to the harness. Until it is answered the pack holds no can, the Shop sells none, the top bar
  shows no count, and a reward the story pays as a can pays its healing at once. Nothing else on this page depends
  on a can, and none was simulated.

## 3. Every count the fight shows (LN172, LN174)

| Count | Where | What raises it | What lowers it | What it does, and when | What a player says of it | The decision only it asks |
|---|---|---|---|---|---|---|
| **Line** | under her feet, as "lands N" | every trick (a card) | a landing (the turn's end); a bail (their turn) | hits a foe and carries on, at the turn's end | "Everything I've done is in the air until I land it." | land now, or ride on |
| **Spin** | beside the line, in degrees with its × | spin tricks (a card) | a landing; one half turn each ride (the next turn's start) | multiplies the landing; at 720 four times, and a debt is let go | "Every half turn adds a quarter. Land a 720 and it's four times, and the gods let one go." | spend this hand on spin, or keep building |
| **Ridden** | a number on the line, and on each foe's intent | riding (the turn's end) | a landing or a bail | their hits are 2 more for each, in their turn | "The longer I hold it, the harder they hit." | one more turn, or land |
| **Hold** | pips on the line, full | grabs (a card); Grip; *Slate Grip Tape* | a hit that would bail (their turn); the line's end | keeps the line through that hit | "A grab keeps my line when a hit gets through." | ride into a hit Block cannot cover |
| **Held** | the same pips, spent | a hit a Hold took (their turn) | the line's end | *Hang On* adds 20 for each, at the landing | "Every hit my line held through is a spent pip, and Hang On pays for each." | take one more hit before landing |
| **Debts** | cracks on her plate and the run bar | a gift; *Ask Them*, *Borrowed Air* (a card); the Owing, the Oathless (their turn) | a 720 (the turn's end); a Bailiff beaten | each is a Bailiff the next time she falls and at the boss; until then a turn of theirs that takes health leaves her Winded | "Every crack is a Bailiff at the boss. Until then, getting hit while I owe costs me a card." | take the gift; cover or build while owing |
| Health, Block, energy, coin | as the shell draws them | | | as the reference | | |

**Two counts never do one job.** The line is a sum and spin a multiplier: the line asks whether to land, spin asks
whether this hand finishes. Block is an amount that stops health and bails alike; Hold stops one bail of any size and
stops no health. Hold asks whether to ride into a hit; Held asks how many to take before landing. Ridden is the risk
inside a fight; debts are the risk across the run. Closing in is not a second count: it is Ridden, drawn on the foe
where it bites. No count pays only at one far number: spin pays at every half turn.

**No count the screen does not show (the referee's T8).** Round 1 let every foe's hits grow by 1 each time it
acted, with no count shown. It did Ridden's job under no name, a player could not explain the number, and it is
gone. A boss's own growing act is an intent that shows its number (4.1).

**As built (T4).** The lord's sand is a count the screen shows, `sand` (13.6): thrown in their turn, gone with the
landing it takes from. The Huntsman's net is his word's number, read off the foes standing, and no count.

**Statuses** (chassis behaviours): on a foe, *Rattled* (takes half again from the next landing that reaches it) and
*Slowed* (its hits a quarter less this turn); on her, *Grabbed* (cannot ride; lands only on the grabber), *Roped* (no
grinds this turn), *Whistled* (cannot ride this turn) and *Winded* (one card fewer: a Bailiff stands, or their last
turn took her health while she owed).

## 4. No safe place to wait, and no fight she cannot leave (LN180, LN154)

- **What waiting costs.** The state that stops their threat without ending the fight is a line ridden under full
  cover. It costs more each turn it is held: every hit grows by 2 for each turn ridden, spin unwinds, and parties act
  on a riding line (4.1). With the foes' unseen growth taken out, both waiters were read again, each for
  `wait.turns` turns and then the searching player: one that only covers, and one that builds and rides and never
  lands, which is the waiter `fights.safe-wait` plays once `progress` is stated. Both lose more health a waited turn
  than the plain player, by more than `wait.cost`, in the middle fight of every plain and hard tier (2.8 to 9.1 a
  turn) and at the Pay Wagon (5.5 and 3.1). The Cook reads 1.6 and 0.9, and Lord Alabaster 0 where both players
  mostly lose (section 15.6).
- **Every fight ends.** Landing is offered on every turn the line holds a trick, and a landing always takes foe
  health, which `progress` counts and nothing gives back but a bite that mends less than a landing deals. Grabbed
  forbids riding, never landing. Roped stops grinds for one turn. Polish, a heave and the net act on a riding line
  only. The lord's sand takes from the next landing, a little. A Bailiff can be beaten or sent off, and Winded takes
  a card, never the turn. T4 plants each such state and plays it out (promise 22); draft-codex's planted-state search
  is the method.

### 4.1 What each party asks (LN259 to LN261, LN269, LN273)

Each party's want is the story's; its act threatens health, Block or the line. The table is as it was played in
round 2 (section 15.5). The last column is the share of turns on which the searching player ends the turn another
way (land against ride, or a landing on another foe) than against a matched neutral foe, on the two seed pools.

| Party | Want | In a fight | What it asks | Ends the turn another way |
|---|---|---|---|---|
| The Levy | her loot | many weak bodies; a hit past Block takes coin; each hits 1 harder for each other trooper standing | land big, early: a landing carries on through them | 9%, 12% |
| The Provosts | an example | the whistle: she cannot ride next turn, and a bail in front of one costs 8 more | ride only under full cover; land on whistle turns | 9%, 11% |
| The Sisters of the Stair | her back up the stair | penance: hits 1 more for each trick she played last turn | few big tricks over many small | 24%, 20% |
| The Wrights | her wheels | seize a trick from her discard pile until that Wright falls; mend each other | fell the one who holds it | 14%, 19% |
| The Unbending | her standing still | armour one turn, a hammer the next, a turn spent turning | land before the armour, ride over it | 23%, 20% |
| The Attendants | her off the exhibit | polish (a riding line loses its last trick); rope (no grinds, and the spot is closed until he falls) | land before the polish; another kind on a roped turn | 6%, 7% |
| The Greedyguts | to eat her | grab (no riding; land only on him); a bite that mends him | land on the grabber | 38%, 34% |
| The Teeming | the ground under her | many small hits; one more comes in each time, and the spot is eaten | cover many hits; use the spot early | 38%, 42% |
| The Owing | her as one of them | push a debt on her unless she landed on them | land on the Owing | 19%, 20% |
| The Licensed | her loot, licensed | charge coin for every turn her line rides | land each turn, or pay | 4%, 2% |
| The Huntsman | the fastest thing left | his net falls on a riding line of 25 or more | stay under his mark, or land | 12%, 14% |
| The Mummers | her to fall on cue | the cue: a hit that bails a riding line through Block; Hold saves it, and so does *Marble Bearings*' one save a fight (as built at T4) | Hold, or land | 23%, 23% |
| The Oathless | her signed up | hand her *Sign Here* (0: draw 2, you owe one more debt; it leaves with the fight); hit 3 harder for each debt she owes | come owing nothing, or land 720s | 17%, 16% |
| The Forewarned | her turned back | hidden while her line rides (B5.23-hidden); the answer is to land, and the next turn shows them | land to see them | 1%, 2% |
| The Bailiffs | what she owes | their own fight, 2 harder a hit for each debt she owes; and every debt's collector | a 720, or beat them | 0%, 0% |

**What the reading says (LN273, LN85, LN86).** Five parties of fifteen change the end of the turn on a fifth of
turns or more on both pools (the Sisters, the Unbending, the Greedyguts, the Teeming, the Mummers), two on a third
(the Greedyguts, the Teeming). Four change it on under a tenth (the Attendants, the Licensed, the Forewarned, the
Bailiffs). *Theory:* the thin asks all bite a riding line or a purse, the player rides on one turn end in seven, and
the leaf prices coin near nothing. *Test:* the same table with fork `ride-pays`'s other arm, and with coin at the
players' price (`Tuning.runWorth`); a party still under a tenth is given a second act that bites a landed line.
They stay in T4's build as written: the want is the story's and the act is cheap.

**The bosses (LN74; the referee's T7).** Every act of a boss takes health or brings someone in, and each boss grows
by an act whose intent shows the number; a very strong line may still fell one on the first turn, and no rule
forbids it.

- *The Pay Wagon* (120): armour 16 and a warning shot of 4; a cannon of 10 that is 2 more each round and 1 more for
  each 5 coin in its strongbox; loading the box with 10 of her coin and a hit of 5; calling a trooper with a shot
  of 4; the cannon again.
- *The Cook* (200; Act 2; his name is the story's to mend, LN282): a grab for 8; the pot, 22 if she is grabbed and 8
  if not; the cleaver, 10 and 4 more each swing, which is the gods' gift in it and the story's line; a bite of 10
  that mends 12.
- *Lord Alabaster* (240): the floor heaves for 9 (a riding line loses two tricks); sand for 6, which also takes 6
  from her next landing; an Attendant comes in; "Off the floor, please" for 16, and 4 more each time he says it.

## 5. The risk module: `debt` (L62)

**As built (T4).** Core has no `energy` member. Speed's energy is `debt`'s `hooks.afterDraw` (LN344, 11.3).

- **What it keeps.** Run state: the debts owed, each with its gift or none; the gifts let off; how many debts a 720
  has let go; the offers answered. Fight state: the Bailiffs told and not yet in, each Bailiff's debt, the bail
  count it last read, her health at its last turn end and whether she owed then.
- **What it reads.** The line's public bail count and whether the line came through, at its turn start; the line's
  `landed` and `spun` events at the turn's end (`heard`); her health, from the chassis. It reads which of its own
  Bailiffs fell to that landing.
- **What it writes.** Its own state; enemies, through core's verbs (`addEnemy` for a Bailiff, `defeatEnemies` as fled
  for one sent off); its own `draw`; Speed's energy in its `hooks.afterDraw`; Block through `addBlock`; and the run,
  between fights, through its `hub`.
- **What it never writes.** Anything of the line: its tricks, spin, ridden, Hold or bails. Air and Grip change the
  line, and the line reads them from `debt`'s public state; `debt` writes nothing there. *Owe It* is the line's
  card: its number is the line's, counted at the landing from `debt`'s public state, and `debt`'s `cardOp` never
  adds to the line (the engine's guard would throw). A Bailiff's hit reaches the line only through the chassis's
  hit, meeting the line's step before Block as any foe's does.
- **The one place a bill touches a riding line.** A gift is off while its Bailiff stands. So when Air's Bailiff
  comes in on a later turn of a boss fight, a spinning line already riding unwinds that turn as any line does. No
  state of the line is written, and T4's test holds the line's JSON equal across his arrival. It is read here as
  the gift switched off, not progress taken; it is listed for the owner in the report.
- **A 720 and a felled Bailiff, in one landing.** The landing's hits happen in `line`'s turn end. `debt` then hears
  the landing. If it was a 720, the oldest debt is let go first, whether its Bailiff stands or has just fallen; any
  other Bailiff that fell is beaten and takes his gift. `debt` decides both from its own state.
- **Relics that lean into it (B1.4-risk-relics).** *Cracked Deck* (each gift she holds adds 1 to every trick) raises
  the upside; *Bailiff's Receipt* (a Bailiff comes in at half health) softens the cost; *Hook Bearings* (while a
  Bailiff stands, every trick adds 2 more) pays for fighting in front of him.
- **How it differs from the yard's earlier risks.** Drunk is a drink now and its cost next turn; the noise is an
  arrival told by what was dug; the dare is a bet that pays nothing until won. The gods give first, take her breath
  while she owes, collect when she falls or at the boss, take back what they gave, and let a debt go for a trick she
  lands.

## 6. Growth systems that multiply (L9)

| System | Between fights | What it raises | How it is reached (LN325, LN327) |
|---|---|---|---|
| **The deck** | a card after every fight; the Shop | tricks a turn, and the kinds in the line that readers count | picked from three shown, or none; bought for coin |
| **Fixes** | the Rest's other half: fix the board, one card a tier up | the number a trick adds (+3), a reader's step (+1), a cover card's Block (+3) | picked from her own cards, at the price of the rest she did not take |
| **Board parts** | a hard fight, a boss, a Stash, the Shop | cover (turns a line can hold), spin, Hold, a bail softened | behind a hard fight or a boss; at a Stash, one of two shown; at the Shop, for coin |
| **The gods' gifts** | Act 1's stash, every Rest | energy on a ride, a card, Block, spin kept, Hold; each a debt | an offer she may leave, at a debt: not mostly upside (the weighing player leaves 57% to 77%) |

Nothing that is mostly upside is handed over as take-or-leave. The story's Stash stop reads "a board part, taken or
left"; this page shows two and she takes one, as the story's own first stash does, and the report names the line
for the bible.

A landing is about (tricks a turn × number a trick) × turns the line holds × the spin multiplier. The deck raises the
first factor and the kinds the readers count, fixes the second, board parts the third and fourth, and gifts all four
at a price. A 720 on a line of 21 lands 84; the same line at 180 lands 26.

**LN77.** The starter is five plain tricks, four Blocks and one Boneless, cards any deck could hold, so every card
taken outdoes the cards it sits among. *Scout the Spot* lessens what a larger deck costs; a hand that grows with the
deck (draft-codex) is fork `draw-grows`.

## 7. Routes (L25, P1, LN137, LN297)

Each route names its scaler, the count it reads and what the player arranges to feed it. No scaler reads a card the
starter holds. None reaches its height alone or beside any cards (section 15.4 reads each three ways).

| Route | Scaler, and the count it reads | What the player arranges | Its height | Its own steep cost (P1) | Still to decide late (LN137) |
|---|---|---|---|---|---|
| **The Long Line** | *Pop Out* (plain): +3, and 6 more for each grind in the line | grinds, whose Block is the cover that lets the line ride; Hold; *Organ-Pipe Trucks* | two Pop Outs in a line ridden three turns over five grinds: +33 each, a landing over 100 | one bail loses three turns of work; their hits grow each turn it rides | land before the net, under the polish, before a heave |
| **The 720** | the spin multiplier: a quarter a half turn, four times at four | several spin cards, *Wind Up*, *Bell-Metal Bearings*, *Scout the Spot* to find them in one hand, a ride to finish a 540 | a 720 on a carried line: four times everything in it, and a debt let go | spin cards are small alone; a riding line unwinds; a spinning line still bails | spin now, or ride one more turn and lose a half turn; whether the deck can pay for one more gift |
| **The Quick Line** | *Roll Away* (plain): +3, and 6 more for each flip in the line | many cheap flips, draw, Rattle | a hand of flips landed every turn | no cover: it lands every turn and takes every hit; armour eats small landings | which foe to Rattle and land on; when to ride one turn past a Block turn |
| **The Bargain** | *Owe It* (plain): +3, and 4 more for each gift of the gods she holds | saying yes, and keeping what she took: beating the boss with a Bailiff holding the gift loses it, so the count is kept only by 720s | all five gifts held: Block and a card more every turn, an energy more and a quarter more on every ride, and Owe It at +23 | every gift is a Bailiff at the boss, half again for each other debt, and her breath on any turn she is hit | take one more or not; whether a turn is worth a hit while she owes; when *Borrowed Air*'s bare debt is worth the 720 that frees a gift's |
| *The Held Line* (fork `hold-reader`) | *Hang On* (plain): +4, and 20 more for each hit this line has held through | grabs for Hold, and riding into hits Block cannot cover | a line that rode through three hits: +64 | she pays the health of every hit Hold takes | which hits to take |

- **The routes multiply each other with no card saying so (LN238).** A Long Line is the base a 720 multiplies. Grabs
  let either ride through a hit. Luck hands the 720 its cards, Speed its energy on the turn a carried line is
  finished, and Air keeps a 540 whole through a ride. *Late Flip* (5 more if the line is spinning) joins the Quick
  Line to the 720. *Everybody Falls* pays a line that took the risk and lost. Grinds are both cover and what Pop Out
  counts. Grip turns Hold into cover, which is what *Hang On* wants spent.
- **A power is priced by what holding it costs (LN139).** A board part keeps no place and is small. A gift keeps no
  place either, so round 2 made it small too, about a strong part, and it is priced on top by its debt: her breath
  while she owes, and a Bailiff who switches it off and takes it. A gift a 720 let off is free for good, and what
  it cost was the 720 with a debt open. In round 1 one free Speed or Nerve lifted a run from 11 wins of 200 to over
  100, which is the size the row warns of; resized, one lifts it to 15 to 37 (section 15.2).
- **No pick turns the rest of a run into a cruise (LN296).** Read on the decided rules: a run that lets a debt go in
  Act 1 wins 12 of 19 and 15 of 26, where the rest win 14 of 181 and 16 of 174; its plain fights cost 5.4 health in
  Act 1 and 5.3 in Act 2 on one pool, 5.2 and 4.6 on the other, where a run that never let one go pays 5.0 and then
  7.7. Round 1's shape on the same fights reads 4.4 then 3.9 and 3.6 then 2.5. So the fights no longer get cheaper
  by much, and the let-off still marks a strong run: it lets 4.6 to 4.9 debts go. Section 15.1 has both arms of fork
  `gift-size`.
- **Defense that pays twice (LN141).** A grind's Block protects her and lets the line ride, and grinds are what Pop
  Out counts. The Long Line is the tallest reading of the routes that fights can cost (4.14 and 3.92), so it is
  measured at T5 and A3 as a scaler is. Hang On pays only for Hold that was spent, and she takes those hits; with
  Grip she takes two thirds of them, which is the same double pay and is read with it.
- **Snowballing stays (L133).** A ridden line snowballs inside a fight and the four systems multiply across a run.
  The bail, closing in, the unwinding, breath and the Bailiff are the costs, and none is averaged into the payoff.
  Nothing caps spin, cracks, Hold or a reader. The gifts are smaller because one of them free was the whole run, not
  to make stacking them safe: all five held is still the Bargain's height.

### 7.1 Buffs and debuffs, variety, and looking twice (L27, L28, L26)

| State | On | Made by | Read by |
|---|---|---|---|
| Hold | the line | Tail Grab, Melon, Stalefish, Grip, Slate Grip Tape | a hit that would bail; Hang On (spent) |
| Rattled | a foe | Pressure Flip | the next landing that reaches it |
| Slowed | a foe | Carve | its hits this turn |
| Grabbed | her | the Greedyguts, the Cook | the end-turn menu |
| Roped | her | the Attendants | grinds, this turn |
| Whistled | her | the Provosts | the end-turn menu, this turn |
| Winded | her | a Bailiff standing; a hit through while she owes | her draw |
| Debt | her run | gifts, Ask Them, Borrowed Air, Sign Here, the Owing | a bail; the boss; a 720; breath; Owe It; Cracked Deck; the Oathless, the Bailiffs |

- **L28.** Parts push one kind each (*Bearings* spin, *Trucks* grinds, *Grip Tape* grabs). *Mixtape* (+2 for each kind
  of trick in the line) and *Patchwork Deck* (a landing with four kinds in it deals a quarter more) pay for variety.
- **L26.** *Scout the Spot* (0): look at the top three cards of the draw pile and take the best; if she has scouted
  already this turn, take all three. A 720 wants its spin cards in one hand, so two Scouts find it where one rarely
  does. No draft showed the second use paying; it is fork `scout-twice`.
- **L21.** *Marble Bearings* (the first bail each fight does not happen) and *Wire Pads* (a bail keeps a third of the
  line) each lift the bail's limit, so a deck can go all in; the gift Air lifts the unwinding. *Plinth Bearings* did
  what Air does with no debt and is cut. Both parts are used and neither pays yet (section 15.7).

## 8. The sample pack (T4's probe pack; A3 builds the pool)

**As built (T4).** This section named no fix for *Wind Up*, *Ask Them*, *Scout the Spot* and *Bail Out*. Fixed, each
draws one card more. A reader is a trick, so its fix adds both: 3 to the trick and 1 to the step.

31 card kinds: the starter's 3 and 28 found. "Line" is the number a trick adds. A fix adds 3 to it, 3 Block to a cover
card (*Brace*, *Lockdown*), and 1 to a reader's step. A fixed *Wind Up*, *Ask Them*, *Scout the Spot* or *Bail Out*
draws one card more (`cards.ts` `drawOnFix`).

| Card | Rarity | Energy | Kind | Words | Core |
|---|---|---|---|---|---|
| **Ollie** ×5 | starter | 1 | plain | +6 to the line | |
| **Brace** ×4 | starter | 1 | none | 5 Block | |
| **Boneless** ×1 | starter | 1 | plain | +4 to the line. 4 Block | |
| Kickflip | common | 1 | flip | +7 to the line | line (bears) |
| Heelflip | common | 0 | flip | +3 to the line | line (bears) |
| Pressure Flip | common | 1 | flip | +5 to the line. Rattle a foe | line (bears) |
| Late Flip | uncommon | 1 | flip | +4 to the line; 5 more if the line is spinning | spin: pays |
| Roll Away | uncommon | 1 | plain | +3 to the line, and 6 more for each flip in the line | line: pays |
| 50-50 | common | 1 | grind | +4 to the line. 4 Block | line (bears) |
| Boardslide | common | 1 | grind | +3 to the line. 6 Block | line (bears) |
| Nosegrind | common | 2 | grind | +6 to the line. 8 Block | line (bears) |
| Crooked Grind | uncommon | 1 | grind | +4 to the line. If the line has ridden, draw 1 | line: pays |
| Pop Out | uncommon | 1 | plain | +3 to the line, and 6 more for each grind in the line | line: pays |
| Lockdown | uncommon | 1 | none | 11 Block | (cover) |
| Tail Grab | common | 1 | grab | +4 to the line. 1 Hold | line: makes Hold |
| Melon | common | 1 | grab | +3 to the line. 1 Hold. Draw 1 | line: makes Hold |
| Stalefish | uncommon | 1 | grab | +2 to the line. 2 Hold | line: makes Hold |
| Hang On | uncommon | 2 | plain | +4 to the line, and 20 more for each hit this line has held through | line: pays |
| Frontside 180 | common | 0 | spin | +3 to the line. A half turn (T5 r2: it cost 1, Kick Turn's work less its Block) | spin: makes |
| Kick Turn | common | 1 | spin | +3 to the line. A half turn. 3 Block | spin: makes |
| 360 | uncommon | 2 | spin | +4 to the line. Two half turns | spin: makes |
| 540 | rare | 2 | spin | +5 to the line. Three half turns | spin: makes |
| Wind Up | uncommon | 0 | none | If the line holds a spin trick when it lands, it turns a half turn more | spin: multiplies |
| Owe It | uncommon | 1 | plain | +3 to the line, and 4 more for each gift of the gods you hold | debts: pays |
| Ask Them | uncommon | 0 | none | You owe one more debt. Gain 2 energy. Draw 2 | debts: makes |
| Borrowed Air | uncommon | 1 | spin | +3 to the line. Two half turns. You owe one more debt | debts: makes; spin: makes |
| Everybody Falls | rare | 2 | plain | +10 to the line; 10 more if your line has bailed this fight | line: pays |
| Scout the Spot | common | 0 | none | Look at the top 3 of your draw pile, take the best. If you scouted already this turn, take all 3 | (L26) |
| Mixtape | uncommon | 1 | plain | +2 to the line, and 2 more for each kind of trick in the line | line: pays (L28) |
| Bail Out | common | 0 | none | Take half the line out as Block | line: converts |
| Carve | common | 1 | plain | +4 to the line. Slow a foe | line (bears) |

*Tail Grab* was *Indy* in round 1, a name the research ties to a company (row skate-43). *Sign Here* is the
Oathless's card, dealt in their fight only, and is not one of the 31.

Twelve board parts: *Bell-Metal Bearings* (your second spin trick each turn turns a half turn more), *Slate Grip
Tape* (every new line starts with 1 Hold), *Organ-Pipe Trucks* (grinds give 2 more Block), *Shrine Nose* (your first
trick each turn adds 3 more), *Trench Wheels* (your first trick each turn adds 2 more while the line is riding),
*Brass Kicktail* (every half turn you spin gives 1 Block), *Patchwork Deck*, *Wire Pads* (a bail keeps a third of the
line), *Marble Bearings*, *Cracked Deck*, *Bailiff's Receipt*, *Hook Bearings*. Each takes the name and the stuff of
the place it came from (the story's section 12). The three cans of 2.7 join the pack when ask `T3-cans` is answered.

**The core mechanics' shares (LN177).** The line and spin clear the share document's floors in draft-3's count, which
this pack keeps. Debts are named a core mechanic here because they are the game's hook, and this pack is under their
floor: three cards and three parts. A3 brings debts to the floor and counts each share against the reference.

## 9. The example fight, as decided

**As built (T4).** The engine plays this fight in `test/example.test.ts` with two differences, and she ends on 53
health, not 48. A Bailiff who comes in as her turn starts sits out that enemy turn (core rule 54), so turn 1 takes
only the shot of 4. The strongbox raises every hit of the wagon, not its cannon alone, so turn 6's shot meets Hold too.

The simulation's searching player on the decided rules (section 15; `example5.py`, seed 3038). Deck: the starter,
360, Frontside 180, Kick Turn, Wind Up, Pop Out, 50-50, Boardslide, Stalefish. Slate Grip Tape. She owes one debt:
Speed. Act 1's boss, the Pay Wagon (120 health).

1. **The boss brings what she owes.** A Bailiff (20 health, hits 6) comes in with the wagon. While he stands Speed is
   his and she is Winded: four cards. Hand: three Ollies and Pop Out. The wagon will armour and fire a warning shot
   of 4. She plays the three Ollies and lands 18 on the wagon. The shot and the Bailiff take 10. Health 60.
2. **A turn that is all cover.** Hand: two Braces, Boardslide, Stalefish. The wagon, 102 behind 16 armour, will fire
   its cannon for 10, and the Bailiff hits for 6. She plays Boardslide (+3, 6 Block) and both Braces, 16 Block for
   16 coming, and lands the 3 on the Bailiff rather than ride a line of 3. Health 60.
3. **A 720 sends him off.** Hand: 360, Kick Turn, Wind Up, Boneless. She plays Wind Up, Kick Turn (+3, a half turn,
   3 Block) and 360 (+4, two half turns): the line holds 7 and, with Wind Up, four half turns. She lands it on the
   wagon: 7 at four times is 28. **The gods let her debt go: "yeah, consequences are for other people."** The
   Bailiff walks off, and Speed is hers for good. The wagon loads its strongbox with 10 of her coin and a hit of 5:
   health 58. She owes nothing now, so the hit does not wind her.
4. **Riding.** The wagon, 74, will call a trooper with a shot of 4. She plays 50-50 (+4, 4 Block), Brace and Ollie,
   and rides with 10 in the line behind 9 Block. The shot does nothing.
5. **Speed, and a landing that carries on.** The line came through, so Speed gives a fourth energy. The cannon will
   fire for 12 and the trooper hit for 5: more than she can cover, so this line lands. Frontside 180 (+3, a half
   turn, free), two Braces, Ollie: 19 at ×1.25 is 23, with an energy left. She lands on the trooper; he falls with 13 and the 10 left carries
   on to the wagon. The cannon gets 2 past her Block. Health 56.
6. The wagon, 64, will armour again. She plays 50-50, Kick Turn and Stalefish (+2, 2 Hold): 9 in the line behind 7
   Block, and three Hold with the tape's. She rides; the shot, 6 with the turn ridden, is covered.
7. **A reader set down late, and Hold.** Speed again: four energy. The spin has unwound. Boardslide (+3, 6 Block),
   then Pop Out: it counts the 50-50 from last turn and the Boardslide, two grinds, +15, and the line reads 27.
   Boneless and Ollie: 37. She rides behind 10 Block into a cannon of 18 (14, and 4 for two turns ridden). It is
   bigger than her Block, and **Hold keeps the line**. Health 48.
8. Four energy. 360 (+4, two half turns) and Ollie: 47 at ×1.5 lands 70 on the wagon, which had 64. Won, with 48
   health.

It shows the turn's two choices every turn (what goes in the line and what covers it; land or ride), a gift that was
off while its collector stood, a 720 that keeps it, Speed paying a ride, a reader counted as the line lands, a
landing that carries on and Hold. It does not show breath: she owed only while a Bailiff stood. Promise 28's test
shows that.

## 10. Between fights (B5.14-office, `MapRules`)

**As built (T4).** `content/map.ts` builds these rows. The story's six follow-ups stand on a kind of their own,
worded Fight and dealt as she enters, so until she reaches one it shows no party or spot (ask `T4-follow-marks`).
Every other fight shows both before it is chosen. A road meets each fight once in an act (core `MapRules.once`): a
fight bound as the map is made holds no piece a road to it holds, and a follow-up's stop deals no piece the road has
met or holds ahead while one may stand there. Where the act's pieces at that row run out, a road meets one again
(0.8% of roads over 200 seeds, from half before).

**The page is the story's (its 6.3), row by row.** Row 1: the first fight, one of two or three. Row 1.5: home, a
talk; in Act 1 it is the stash, with the run's opening pick of two things and the one wrapped gift (2.5). Rows 2 to
5 and 7 to 9: the pool's stops by road, 2 to 4 a row. **Rows 6 and 10 are scenes every road crosses**, one stop
wide, and no fight. Row 11 is all Rests. Row 12 is the boss. T4 and A1 build `MapRules` from these rows; round 1's
"eleven rows before the boss" was the probe's road and not the story's, and the probe still walks it (section 15.8).

Stops: Fight and Hard fight (named: its party and its spot's shape are on the page before it is chosen, ask
`T2-party-mark`), Stash (two board parts shown, one taken), Rest (rest or fix; the gods' offer), Shop (Wheels's
cart) and the boss. No hard fight, Rest, Shop or Stash twice running on a road. A hard fight pays a part and better
card odds. A Rest, a Shop and a Stash each take a fight's place, the same in every act. The gods' offer stands only
where she rests and at the first stash, so its timing is hers: a gift taken at the last Rest meets its Bailiff in
the very next fight. Each spot's optional trick is a count of the line at a landing (three grinds in one line, a
landing at 360, a line that rode two turns), paid at once as the story lists (ask `T3-line-goal`).

**Her board (the referee's T6; LN283, A4's to mend).** The story's Act 2 home breaks her board on every run, and
nothing gives her another. The debts' cracks and the board parts are drawn on that board and are run state. Whatever
A4 writes, a new board carries every crack she owes and every part she holds: no debt is let go and no part is lost
by a scene.

## 11. The contract with the engine (DESIGN 6.1, `docs/yard/harness/X4-contract.md`)

### 11.1 `line`, the defining module

**As built (T4).** `writes` names every chassis part the line's acts reach, not only foes' health and closing in.
Two members are added: `draw` for fork `draw-grows`, and `hooks.afterDraw` for fork `ride-pays`'s other arm.

| Member | What it is here |
|---|---|
| `role`, `secondWay` | defining; false: a fight is won by clearing the room |
| `writes` | `line`, and through core's verbs: foes' health (`dealHit`); the closing-in, Rattled and Slowed statuses (`applyStatus`, `changeStacks`); Block (*Bail Out*, a part's); the hand and the piles (a Scout, a draw, a seized trick); coin (a fee, the strongbox, loot); energy (fork `ride-pays`'s other arm) |
| `draw` | fork `draw-grows`'s other arm: one more card for each four past ten; the built arm adds none |
| `hooks.afterDraw` | fork `ride-pays`'s other arm: 1 more energy on a turn the line came through; the built arm adds none |
| `init` | fight state: the tricks in the line (card, kind, number, turn played), half turns, ridden, Hold and Hold spent, bails, the spot and whether it is open, Grabbed, Roped, Whistled, sand; reads Grip and Air from `debt`'s run state |
| `hooks.turnStart` | a line that came through their turn: spin unwinds one half turn (none with Air); Roped ends |
| `hooks.turnEnd(payload)` | `land:<foe>`: counts the line, hits and carries on through `dealHit`, clears the line and the closing-in status, and emits two events of one number each: `landed` (`n`: what the landing deals before any foe's Block; `about`: the foe) and, when the line holds spin, `spun` (`n`: its half turns). `ride`: ridden +1, the status raised on every foe, emits `rides` (`n`: turns ridden). Whistled ends |
| `endTurn` | `menu`: `land:<foe>` for each foe that can be landed on (only the grabber while Grabbed) and `ride` (not while Grabbed or Whistled); `none`: the turn's end with an empty line; `problem`, `name`, `read`: "Land on Trooper 2", "Ride on"; **`cards`: an empty list for every payload**, since a landing commits no card of the hand; `search.seeds`: the menu. **No `forecast`:** that member lists card fires (`PayloadFire`: a place, a card, a tier, a count) and a turn end here fires none. No `grow`: the payload holds no card, and no card's worth depends on the order of play |
| What a landing would deal | `observe` gives it for each foe (`lands`), and `endTurnPlan(game, state, payload).mech` carries the `landed` and `spun` events of that payload. The screen's number and promise 3's test read those two |
| `beforeBlock(hit)` | while the line rides and the hit is bigger than her Block left, or carries the cue flag: a Hold is spent (emits `held`, `n`: Hold left), or the line bails (emits `bailed`, `n`: the count lost). Passes the hit on unchanged, or two thirds of it when it spent a Hold and she holds Grip |
| `cardOp` | a trick's `{ op: "mech", id: "line", ev: "trick", n }`; a reader's count is the module's, taken at the landing, *Owe It*'s from `debt`'s public state; Wind Up, Bail Out; `target` for Pressure Flip and Carve |
| `canPlay` | Bail Out needs a line; a grind while Roped |
| `enemyOp` | polish, rope, grab, cue, whistle, the net's mark, the fee (coin through `gainGold`), heave, sand, eat (the spot closes) |
| `hitWords` | cue: "bails a riding line through Block"; mark: "falls on a riding line of 25 or more" |
| `intentHidden` | the Forewarned, on a turn the line rode into |
| `value` | the open line at what it lands next turn, with the spin it keeps and what the next hand likely adds (a quarter more with Air), a reader in it at what the next hand's tricks of its kind add; Hold. Sized by behaviour (11.4) |
| `progress` | the largest share of the fight's starting foe health landings have taken; never falls |
| `counts` | `line`, `spin`, `ridden`, `hold`, `held` (section 13.6) |
| `cardText`, `scales` | each trick's words; Pop Out "grinds in the line", Roll Away "flips in the line", Hang On "Hold spent in the line", Late Flip "spin in the line", Mixtape "kinds of trick in the line", Everybody Falls "bails this fight", Owe It "gifts you hold"; an empty list for a card that reads nothing |
| `observe`, `narrate`, `tell` | "Lands for 84 (line 21 ×4, a 720)"; "Rides on with 13 in the line, spin 540"; "Bail: the line of 40 is lost" |

### 11.2 `debt`, the risk module

**As built (T4).** There is no `energy` member: Speed's energy is `hooks.afterDraw` (LN344, 11.3). `writes` also
names the hand, energy and arrivals. `debt.offer` has a fourth value, `unasked` (2.5): its one gift is listed alone
as an act the game gives (core `HubOffer.forced`), so the board offers no way on until she has it. Each module's
rules follow the game's tuning (`rulesAt`), so a fork's arm says its own rule.

| Member | What it is here |
|---|---|
| `role`, `writes` | risk; `debt` only, never the line's. Enemies through `addEnemy` and `defeatEnemies`; Block through `addBlock`; the hand (Luck, Winded, *Sign Here*); energy (Speed); arrivals (Bailiffs told and not yet in) |
| `run` | `init`: no debts; `close`: a beaten Bailiff's debt paid and his gift gone, a let-off counted; `carried`: "debts: 2" |
| `hub` | listed only while the run stands at Act 1's first stash or a Rest (`run.map.at`) and that stop's offer is not ended. `menu`: each gift shown and not yet taken, `{ name: "Speed", price: "a debt", gives: "1 more energy on a turn your line came through" }`, and **`Walk on`** (`price`: "nothing owed"), in the order the weighing gives (2.5): the gifts worth their debt first, best first, then Walk on, then the rest. `apply`: a gift adds itself and its debt and stays out of the menu; Walk on ends the offer, and the menu lists nothing more there. So the run policy's "first listed until none" plays the weighing, the lookahead's "one while any is listed" ends at Walk on, and the gate's probe, which takes each listed act, ends every offer. `debt.offer` (`weighed`, `always`, `never`) orders the menu for the arms; with `unasked` the run's state gives one gift shown as the run reaches the stash or a Rest, and no offer is listed |
| `init` | at a boss, every owed debt is queued; her health and whether she owes are noted |
| `hooks.turnStart` | a bail read since its last look brings one Bailiff; at a boss one a turn while any is queued; Nerve's Block; Winded is set when she owed at their turn's start and her health is under what it noted at her last turn's end |
| `hooks.turnEnd(heard)` | a `spun` of `seven20` or more heard with its `landed` while she owes lets the oldest debt go; other Bailiffs that fell are beaten; her health and whether she owes are noted |
| `draw` | Luck's card; one fewer while Winded, never more than one |
| `hooks.afterDraw` | Speed's energy when the line's public `ridden` is 1 or more as the turn starts (11.3; LN344) |
| `cleared` | `most` 3: every Bailiff told or queued comes in together as the room would clear |
| `coming` | Bailiffs told and not yet in |
| `enemyOp`, `cardOp` | the Owing's push; *Ask Them*, *Borrowed Air*, *Sign Here* (each opens a debt; at a boss its Bailiff comes in at once, through `addEnemy`, so the room cannot clear before him). The Oathless's offer is the chassis's `addCard` of *Sign Here* into her hand |
| `value` | each debt at what its Bailiff takes, negative (15 health as simulated; a Bailiff took 17 at round 1's size and 8 at this one, and the rest is the risk at the boss); each gift at its share of the health the fights left would take; an energy next turn where the line rides and she holds Speed; Winded next turn at a card |
| `counts` | `debts` |
| `scales` | an empty list: no card `debt` fires grows with a count. *Owe It* is `line`'s to state |

### 11.3 What T4 changes in core, and the asks

**As built (T4).** Item 1 was a new `energy` member. Core already has `hooks.afterDraw`, and Speed uses it (LN344).
The fixer added three members to core, each optional and read by no other game: `MapRules.once` (a road meets each
fight once, 10), `HubOffer.forced` (an act the game gives, 2.5) and `Mechanic.rulesAt` (a module's rules as the
game's tuning plays them).

The first item needs no work; the rest are filed.

1. **Speed's energy needs no new member.** Core's `hooks.afterDraw` runs after a turn's energy is set and the hand is
   drawn, and the fifth game's train adds energy there. Speed is `debt.hooks.afterDraw`, under the L62 comparison as
   any risk hook (LN344).
2. **The offer's screen** at a Rest and the first stash: ask `T3-hub-at-stop` (the shell). `hub.menu` can read the
   stop today.
3. **A hub offer the run policy weighs:** ask `T3-hub-refuse`. Until it is answered the menu's order is the module's
   own weighing (2.5).
4. **An optional trick a module fills:** ask `T3-line-goal`.
5. **Coin taken counted as a threat:** ask `T1-threat-loot`. Until then every loot-taker also hits: each of the Pay
   Wagon's acts does (4.1).
6. **The ending by a fact of the run:** ask `T2-ending-by-fact`; `debt`'s run state holds the fact.
7. **A carried one-use thing:** ask `T3-cans`. Until it is answered no can is built (2.7).
8. **A card dealt for one fight.** T4 checks that a card added in a fight (*Sign Here*) does not join the run's deck.
   If it does, the Oathless's offer becomes a `debt.enemyOp` shaped as the Owing's push: a debt and 2 cards unless
   she landed on him.

Nothing else is needed. No card is kept in the hand, no max health is lowered, no relic is taken away, no foe's
attack is moved into a module, and no landing happens outside a turn's end.

### 11.4 The gate's three parts

1. **The contract fits.** Every piece is a member in 11.1 and 11.2 at the place the engine's order of play calls it:
   the landing in `turnEnd`, inside the search's leaf; the bail in `beforeBlock`, which only loses the line; the 720
   heard at the turn's end, also on a turn end that wins the fight; the bill and breath at a later turn's start.
   The two places round 1 did not fit are mended: the offer is a `hub` menu a measuring player can walk past, with
   the weighing stated (the verdict's G1); and no member is used for what it does not carry (G2): there is no
   `forecast`, `cards` returns none, each event has one number, and a debt opened after the room's last hold brings
   its Bailiff as it is opened, so promise 17 does not rest on `cleared` alone. `value` is sized by behaviour, never
   by win rate: the searching player rides on about one turn end in seven and refuses 57% to 77% of offers by act
   (section 15).
2. **Three or more growth systems (L9).** Four, section 6, each with how it is reached.
3. **The risk module writes none of the defining module's state (L62).** Section 5 and 11.2: `debt`'s `writes` names
   only `debt`; it reads the line's bail count, whether it came through and its landing events; its bill is a
   Bailiff's hit through the chassis and a card off her next draw. Draft-3's simulation ran the same comparison over
   7,108 risk steps and found no write. T4's test plants a write in each `debt` member and sees the engine's guard
   throw.

## 12. What it costs to build

**As built (T4).** No core member for Speed: it is `debt`'s `hooks.afterDraw` (LN344). Core has three optional
members the fixer added for faults the build showed (11.3).

Two modules of about 1,250 lines between them (the line about 600, debts about 450 with the weighing, the enemy ops
about 200). A client of S to M: the line and what it lands for, the spin dial, Ridden, Hold pips full and spent, the
cracks, Winded, the two end-turn names, the offer with its way past. No core member. Fifteen
parties are content and art, the story's count. The spot is one switch. Cans wait on their ask. Draft-1's three
features a spot, draft-4's Rails and draft-codex's three contacts are not built.

## 13. The plan (T4 writes it as data in `yard/games/only-skating/bible/plan.ts`)

### 13.1 Mechanics, growth, routes, hub

- `mechanics`: `{ defining: "line", risk: "debt" }`.
- `growth`: "the deck: a route's tricks and readers, picked from three or bought"; "fixes: a card a tier up at a
  Rest, in place of resting"; "board parts: what covers a line, winds spin or lifts a limit, behind a hard fight or
  one of two"; "the gods' gifts: standing powers, each a debt she may leave".
- `archetypes`: `long-line`, `seven-twenty`, `quick-line`, `bargain`. `held-line` joins when fork `hold-reader` closes
  for it.
- `hub`: "Act 1's stash", "a Rest".
- Core mechanics and their counts: **the line** (`line`, `ridden`, `hold`, `held`), **spin** (`spin`), **debts**
  (`debts`).
- The risk resource: debts. It is spent by a 720 or a beaten Bailiff, and the relics that lean into it are in
  section 5.

### 13.2 Promises (`promises`, in this order; a test names each by its number)

Promises 1 to 27 keep round 1's numbers; 14 and 15 are reworded, and 28 to 30 are new.

1. A trick deals nothing when it is played: it joins the line. Only a landing deals the line's damage.
2. The end of the turn is one choice: land the line on a foe, or ride on. With nothing in the line the turn just ends.
3. What the screen shows the landing would deal, before the end of the turn, is what it deals.
4. A landing counts the line as it lands: a card that reads the line reads all of it, whatever the order of play.
5. A reader is never of the kind it counts, and no card counts a card the starter holds.
6. A landing that fells its foe carries on to the next foe standing, through its Block.
7. A riding line keeps its tricks, and its spin unwinds one half turn each time it comes through their turn.
8. While the line rides, every hit on her is 2 more for each turn it has ridden, and the intent shows that number.
9. While the line rides, a hit bigger than the Block she has left is a bail: the whole line is lost and the hit lands
   as any hit. A line she lands is never at risk.
10. A grab gives the line Hold. A hit that would bail the line spends one Hold instead, and Hold ends with the line.
11. Spin pays at every half turn, a quarter more each. Four half turns, a 720, land at four times, and nothing caps
    spin.
12. A 720 landed while she owes lets her oldest debt go, and the gods say "yeah, consequences are for other people."
    once. If its Bailiff stands, or falls to that landing, he leaves and his gift is hers for good.
13. A gift works from the moment it is taken and is a debt. Nothing is taken at the gift, and it can always be
    refused.
14. A debt lands as a Bailiff: at her next turn after a bail, and at the act's boss, where every one she owes comes
    in, one a turn, and all still to come when the room would clear. A debt opened in a boss fight brings its
    Bailiff in as it is opened.
15. While a Bailiff stands his gift does not work and she is Winded. Beaten, he takes the gift with him and the debt
    is paid.
16. A Bailiff is half again bigger, in health and in his hit, for each other debt she owes as he comes in.
17. No debt outlives the run: the last boss is not beaten while a Bailiff is owed.
18. `debt` writes none of `line`'s state.
19. The starter holds no kind, no spin and no Hold.
20. Lingering earns nothing: a line open when the fight is won is gone, and a fight pays the same however long it ran.
21. Nothing counts down: no status lasts an announced number of turns, and no rule fires on a turn's number.
22. No fight is left that she can neither win nor lose: on every turn the line holds a trick she may land it.
23. `progress` never falls.
24. No rule forbids a first-turn kill, a boss's included.
25. The gods' offer stands only at Act 1's stash and at a Rest, and says what it gives and that it is a debt.
26. A trick of the spot's own kind adds 2 more while the spot is open, and a foe can close it.
27. Scouting a second time in a turn takes all three cards.
28. While she owes, a turn of theirs that takes her health leaves her Winded on her next turn: one card fewer.
    Winded is one status and never takes a second card.
29. The offer always lists Walk on. Any number of the gifts shown may be taken. The menu lists first what the
    module's weighing answers, and nothing once the offer is ended.
30. No foe's hit grows unless its own intent's words say so; the only other thing that raises a hit is Ridden.

### 13.3 Forks (`counts.forks`: 11; T5 runs each on its measure, and at most two stay open)

**As built (T4).** There are eleven forks: the ten below and `offer` (LN318, LN323, LN348). Fork `gift-size` has a
third arm, `round1-flat`: round 1's gifts with the flat bar and a Bailiff at round 1's size (LN349). Each fork's
measure, direction, players, population and arms are in `bible/forks.json`, and T5 runs that file.

| Fork | Built first | The other arm | Measure, and the direction that keeps the built arm |
|---|---|---|---|
| `step-720` | a 720 lands at four times | three times, on a curve | the 720 route's reading with partners over `routes.line`; random hands with a spin card that clear stay under `bold.spike-proved` (9 of 48 on one pool now) |
| `unwind` | a riding line loses one half turn a ride | spin counts one turn's tricks | 720s a run by route: rare across the field, repeatable for a spin deck |
| `letoff-when` | a 720 lets a debt go whenever she owes | only while its Bailiff stands | wins of the weighed, take-everything and never arms: weighed over never, and over take-everything |
| `gift-size` (LN296; round 2) | each gift about a strong part; the 720 flat | round 1's gifts (an energy every turn, 5 Block every turn) with a bar that rises a half turn each let-off; and (T4, LN349) round 1's gifts with the flat bar, the Bailiff at round 1's size in both | plain fights of the act after a run's first let-off cost no less than its Act 1's; weighed over never. Round 2 read the built arm at 0.1 and 0.6 less, and the other arm's gifts at 0.5 to 1.3 less with a flat bar and no better than never with the rising one |
| `breath` (round 2) | a hit through while she owes costs a card next turn | the oldest debt's Bailiff at every hard fight | the share of owed turns between bosses on which she is Winded sits between none and all and under the share she is hit on with breath off; weighed over never. The other arm read 15 and 21 against never's 14 and 18 |
| `ride-pays` (round 2) | a ride earns nothing by itself; three gifts pay one | Speed's rule is the game's: 1 more energy on a turn the line came through | the starter's share of turn ends that ride, and the parties that change the end of the turn on a fifth of turns: more than five of fifteen |
| `hold-reader` | Hang On reads Hold spent, at 20 | it reads grabs in the line | its route with partners over `routes.line`, alone and random hands under; it reads 2.33 and 2.30 now, under; if neither arm clears, the Held Line is cut and grabs stay the line's guard |
| `quick-line` | Roll Away at 6 a flip | 7 a flip (as built at T4: "a free flip that draws" names no card or rule, so it is not an arm) | the route with partners over `routes.line` on confirm seeds (3.02, and 2.50 on confirm) |
| `draw-grows` | the hand is five whatever the deck | one more card for each four past ten | `balance.growth-pays`: a deck grown by a route's cards does not lose to its smaller self |
| `scout-twice` | the second Scout takes all three | the second draws one more | 720s a run with two Scouts against one: more than twice (L26, `stack.second-use`) |
| `offer` (T4; LN318 to LN327, LN345, LN348) | `weighed`: an offer she may leave, the menu ordered by the weighing (2.5) | `always` (every gift shown), `never` (none), `unasked` (LN318: one gift given at the stash and at each Rest, with no offer) | runs won: weighed over never over always, each beyond the noise (LN324); the share refused well between none and all in every act, for the run policy and the lookahead (LN322, LN323, LN345); the unasked arm is the game's if a searching player takes the gift nearly every time (LN319) |

### 13.4 Statuses

`rattled` (on a foe, `takesMore`, gone at the landing that reaches it), `slowed` (on a foe, `dealsLess`, this turn),
`closing` (on a foe, `hitBonus`, 2 stacks a turn ridden, set and cleared by `line`; drawn as Ridden), `grabbed`,
`roped`, `whistled` and `winded` (on her; `line`'s and `debt`'s own marks, shown as chips).

### 13.5 What a check counts (`counts`: the probe pack's sizes, which `test/plan.test.ts` holds equal to the pack)

**As built (T4).** The probe holds all three acts, not Act 1 alone, so T5's forks read whole runs. Its foes are the
T3 simulation's, its fights the story's page and the three bosses. The Greedyguts stay in Act 2, where the story
places them. Forks are eleven (13.3).

`acts` 3; `archetypes` 4; `growth` 4; `promises` 30; `forks` 11; `scalers` 7 (Pop Out, Roll Away, Hang On, Late Flip,
Mixtape, Everybody Falls, Owe It); `cards` 31 (section 8); `relics` 12; `enemies` 27, keyed by role in
`content/keys.ts`:

- Act 1, eleven: a trooper and a sergeant of the Levy; a Provost and the hard `marshal`; a Sister; a Wright and the
  hard `shrine_walker`; an Attendant; a knight of the Unbending and the hard `knight_captain`; the Pay Wagon.
- Act 2, nine: a Greedyguts (`brute`); one of the Teeming and the hard `swarm_mother`; one of the Owing; a Licensed
  privateer; a trooper; an Attendant; the hard Huntsman; the Cook.
- Act 3, six: an Attendant; a Mummer; one of the Forewarned; a trooper; the hard Oathless; Lord Alabaster.
- In every act, the Bailiff, sized by the debt as he comes in.

`encounters` 44: the story's page of 41 fights and the three bosses. Act 1 has three first fights, eleven plain, three
hard and the Pay Wagon. Act 2 has two, nine, two and the Cook. Act 3 has two, eight, one and Lord Alabaster.

`people` and `bosses` are the story's cast, read from `bible/story.ts`. A3 and A4 write the game's pool, relics and
encounters over these; the game's content plan is the target `content.counts`, and none of its numbers is copied
here.

### 13.6 The counts the screen keeps (each module's `counts`, core `CountDef`)

| Module | `id`, `name` | `on` | `says` | `raisedBy` | `loweredBy` | `does` (move, when) | `mechanic` |
|---|---|---|---|---|---|---|---|
| `line` | `line`, "the line" | fight | "Everything I've done is in the air until I land it." | card | turn | hurts, turn-end | the line |
| `line` | `ridden`, "ridden" | fight | "The longer I hold it, the harder they hit." | turn | turn | costs, foes | the line |
| `line` | `hold`, "Hold" | fight | "A grab keeps my line when a hit gets through." | card | turn | count, foes | the line |
| `line` | `held`, "held through" | fight | "Every hit my line held through is a spent pip, and Hang On pays for each." | turn | turn | hurts, turn-end | the line |
| `line` | `spin`, "spin" | fight | "Every half turn adds a quarter. Land a 720 and it's four times, and the gods let one go." | card | turn | hurts, turn-end; count, turn-end | spin |
| `debt` | `debts`, "cracks" | fight | "Every crack is a Bailiff at the boss. Until then, getting hit while I owe costs me a card." | card, turn | turn | costs, turn-start; hand, turn-start | debts |
| `line` | `sand`, "sand" (as built at T4) | fight | "Sand in my wheels takes that much off my next landing." | turn | turn | objective, turn-end | none |

`hold`'s move is on another count (it keeps the line); `held` pays only through *Hang On*; `spin`'s second move is on
`debts` (a 720 lets one go). The claims are what play must show; `content.counts-explained` and `content.count-twice`
read them.

### 13.7 `scalesSaid`

"grinds in the line": "for each grind in the line"; "flips in the line": "for each flip in the line"; "Hold spent in
the line": "for each hit this line has held through"; "spin in the line": "if the line is spinning"; "kinds of trick
in the line": "for each kind of trick in the line"; "bails this fight": "if your line has bailed this fight"; "gifts
you hold": "for each gift of the gods you hold".

## 14. What T4 builds first, and how a test proves each promise

**As built (T4).** Step 6 needs no core member: Speed is `debt`'s `hooks.afterDraw` (LN344). Promise 29's test plays
the lookahead as well as the run policy (LN345).

**In order.** (1) `bible/plan.ts` from section 13. (2) `line` with tricks, the landing, the ride and what a landing
would deal, and the starter: promises 1 to 6, 19. (3) Spin and the 720 with its dated comment: 7, 11. (4) The bail,
Hold and closing in: 8 to 10. (5) `debt` with one gift, the hub offer with Walk on and the weighing, the Bailiff at a
bail and at a boss, the take-back, the let-off and breath: 12 to 18, 25, 28, 29. (6) Speed, in `debt`'s
`hooks.afterDraw`.
(7) The pack of section 8, an example for every promise, and the example fight of section 9 as a scripted fight. (8)
`value`, sized by the riding share and the refusing share.

| Promise | The test |
|---|---|
| 1, 2 | Play three tricks: no foe's health moves. The menu lists a landing on each foe and `ride`; an empty line lists neither. Land: the named foe's health falls |
| 3 | On every state a probe walk reaches, for each `land:<foe>` the menu lists, the number `observe` gives for that foe equals the `landed` event's `n` in `endTurnPlan(...).mech`, and the step then takes that much from the foe's Block and health and from the foes it carries on to. `endTurn.cards` is empty for every payload, and the module states no `forecast` |
| 4 | The same hand played in every order lands the same; Pop Out played before two grinds lands as Pop Out played after |
| 5, 19 | The module's `check`: every card with a `scales` word of a kind is not of that kind; the starter's cards have no kind, half turn or Hold, and no `scales` word names a count a starter card raises. A break (Pop Out made a grind) is caught |
| 6 | A landing bigger than its foe's health and Block puts the rest on the next foe, less that foe's Block |
| 7, 11 | A 540 ridden lands at 360 the next turn; landings at one, two, three, four and five half turns deal ×1.25, ×1.5, ×1.75, ×4, ×4.5; the tuning's `seven20` is 4 and carries its dated comment; a 540 played first in a turn with *Bell-Metal Bearings* is three half turns, and a Kick Turn after it makes five |
| 8, 30 | After two rides each foe's shown hit is 4 more, and the hit taken equals the shown one. With no line riding, every foe of the pack but a boss deals the same on its sixth act as on its first; a boss's growing act shows the number it deals |
| 9, 10 | Riding with 5 Block into a hit of 9 loses the line and 4 health; the same with one Hold keeps the line, loses 4 health and the Hold, and shows one spent pip; with Grip the same hit takes 1 health (6 of the 9 pass); a landed line takes the same hit and loses nothing but health |
| 12 | Owing two, a 720 lets the older go and says the line once; with its Bailiff standing he leaves and the gift works next turn; a 720 that fells him keeps the gift; a 540 lets nothing go; `debt` hears `spun` and `landed` as two events |
| 13, 25, 29 | The hub lists the offer at the stash (one gift and Walk on) and at a Rest (two gifts and Walk on) and nowhere else. At a Rest both gifts can be taken, one after the other. With `debt.offer: weighed` a starter deck at the last Rest lists Walk on first, and a deck holding a 540, a 360 and a Wind Up that owes nothing lists a gift first. Taking Walk on empties the menu. Over 20 seeds the run policy's own run and the lookahead's each take fewer gifts than they are offered and more than none, and the test prints each one's refusing share (LN345). With `always` it takes every gift shown and with `never` none. Taking a gift changes no health, coin or deck, and the gift works in the next fight's first turn |
| 14, 16, 17 | A bail while owing brings one Bailiff at the next turn's start; a boss brings one a turn; felling the boss with two queued brings both in and the fight goes on; owing three, the first Bailiff has twice the health and hit of owing one; *Ask Them* played at the last boss after the room has been held three times brings a Bailiff in before the play ends; the last boss cannot be won while one is owed |
| 15 | With Nerve's Bailiff standing she gets no Block from it and draws 4; beaten, Nerve is gone from the run |
| 18 | A write planted in each `debt` member throws the engine's L62 guard; the line's JSON is equal before and after Air's Bailiff comes in on a later turn of a boss fight |
| 20, 21 | A fight won with a line open pays what the same fight pays won by a landing; no status in the table lasts a number of turns and no module rule reads the turn's number |
| 22 | Each driven state (Grabbed every turn, Roped every turn, Whistled every turn, polish every turn, a mending bite, a Bailiff standing, Winded every turn, an empty energy) planted and played by the searching player ends in a win or a loss inside the turn limit |
| 23, 24 | `progress` is read at every state of the probe walks and never falls; a planted line of a boss's health lands and wins on turn 1 |
| 26, 27 | A grind at a rail adds 2 more, and none once an Attendant ropes it; a second Scout in a turn takes three cards |
| 28 | Owing one, a turn of theirs that takes 1 health leaves her 4 cards next turn; the same turn fully covered leaves 5; owing nothing, 5; owing two and hit, still 4; with a Bailiff standing and a hit through, still 4 |

## 15. The evidence

**As built (T4).** Every whole-run number in this section was played with round 1's *Bell-Metal Bearings*, which
turns the first spin trick. So was each one the page cites from it, the summary's "Measured" line among them. The
simulation's switch for the part was never set (the T3 r2 referee's T1; LN346). T4 builds the part on the second
spin trick, with the switch `line.bellMetal`. On that rule the T3 r2 referee read the weighing player at 10 and 20
runs of 200, not 26 and 31. 15.7's "none" row holds the first-trick part in about half its runs. T5 measures again
on the built rules before any of these numbers is trusted.

### 15.0 The frame

- **The files.** This seat's scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r2 --part p0
  --seat revise`): `sim7.py` is round 1's `sim6.py` with a switch for each rule this round touched, every switch
  defaulting to round 1's rule, and `R2=on` setting the decided rules. `r2.py` reads whole runs, `parties.py` the
  party table, `giftfit.py` each gift by deck, `ridedeck.py` riding by deck, `example5.py` section 9. `run.sh` and
  `lease1.sh` run one reading under one slot of the worker lock; `final.sh` is the batch; `out/` holds every output.
- **The probe repeats exactly now.** Round 1's player walked a set of card names whose order changes from one
  process to the next. Sorted, the same seeds give the same runs. Round 1's rules read 29 and 34 judged, 11 and 11
  never, 19 and 20 take-all where the page said 29 and 32, 11 and 11, 18 and 19.
- **The round's fights.** The page's pack (round 1's probe held Flip Session, Pump and Drop In, which the page had
  dropped, and lacked Borrowed Air); the party table of 4.1 as written there; the spot's switch; Owe It on gifts
  held; the offer of one at the stash and two at a Rest, drawn by the run's seed, the same for every arm; bosses as
  in 4.1 (round 1's simulation had no branch for the Cook's cleaver, so it did nothing); a debt at 15 health in the
  player's leaf; no unseen growth. Foe healths are round 1's. So a row of "round 1's shape on the round's fights"
  is the fair comparison, and round 1's own numbers are given beside it.
- **Seeds and sizes.** Dev seeds from 1000 and confirm seeds from 50000, 200 runs an arm, the same seeds every arm.
  The searching player is draft-3's, first shown to make its plain plays on these rules: it took every killing
  landing open to it (3,231 of 3,231; 3,269 of 3,269) and played Wind Up before its spin 22 times of 24 and 48 of 49.
- **A reading is one number of 200.** Two arms within about eight wins of each other on one pool are not told apart;
  both pools are given for that reason.

### 15.1 The debt's shape, and the offer (LN315 readings 1, 2 and 4; LN296; LN320)

**As built (T4).** The unasked arm is built as `debt.offer: "unasked"`, not as the default, and fork `offer` reads it
again (2.5, 13.3).

Wins of 200, dev / confirm. "Judged" is the measuring player's own answer to the offer; the rule it used is named.

| Rules | Judged | Never | Take all | Act 1 let-off runs: won | The other runs: won | Their plain fights, Act 1 then Act 2 | Let-offs a let-off run |
|---|---|---|---|---|---|---|---|
| Round 1's page, its own fights (take the first gift; then by spin cards) | 29 / 34 | 11 / 11 | 19 / 20 | 16 of 24 / 24 of 25 | 13 of 176 / 10 of 175 | 3.8, 2.7 / 3.9, 3.0 | 3.6 / 4.2 |
| Round 1's shape on the round's fights (the same rule) | 22 / 31 | 11 / 18 | 10 / 20 | 13 of 24 / 21 of 31 | 9 of 176 / 10 of 169 | 4.4, 3.9 / 3.6, 2.5 | 4.4 / 4.7 |
| **Decided** (the weighing; any number shown) | **26 / 31** | **14 / 18** | **10 / 12** | 12 of 19 / 15 of 26 | 14 of 181 / 16 of 174 | 5.4, 5.3 / 5.2, 4.6 | 4.9 / 4.6 |
| Decided, one gift an offer at most (LN320's first arm) | 28 / 32 | | | 12 of 17 / 14 of 25 | 16 of 183 / 18 of 175 | 5.2, 5.4 / 5.3, 4.8 | 4.7 / 4.9 |
| Decided, a gift given unasked at every offer (LN320's third arm) | 13 / 17 | | | 13 of 25 / 16 of 34 | 0 of 175 / 1 of 166 | 5.5, 4.5 / 4.9, 5.1 | 5.1 / 4.9 |
| Decided, judged by the spin rule (one gift, only with five half turns in the deck and nothing owed) | 28 / 29 | 14 / 18 | 13 / 20 | 8 of 16 / 12 of 23 | 20 of 184 / 17 of 177 | 5.9, 6.1 / 5.9, 5.9 | 5.0 / 4.5 |
| Decided, judged by round 1's rule | 24 / 29 | | | 11 of 22 / 20 of 35 | 13 of 178 / 9 of 165 | 5.4, 5.0 / 4.7, 5.3 | 4.2 / 4.7 |
| The rows below are judged by the spin rule | | | | | | | |
| Round 1's gifts, the rest decided (fork `gift-size`, the gifts alone) | 40 / 41 | 14 / 18 | 21 / 20 | 11 of 15 / 16 of 23 | 29 of 185 / 25 of 177 | 5.9, 4.6 / 5.7, 5.2 | 5.5 / 4.7 |
| Round 1's gifts and Bailiff, a bar that rises a half turn each let-off (fork `gift-size`, the other arm) | 11 / 20 | 6 / 12 | 2 / 5 | 3 of 16 / 6 of 25 | 8 of 184 / 14 of 175 | 5.9, 5.4 / 5.7, 4.9 | 1.7 / 1.9 |
| Decided, with the rising bar | 13 / 18 | 7 / 12 | 4 / 6 | 2 of 16 / 6 of 23 | 11 of 184 / 12 of 177 | 6.0, 6.6 / 5.9, 6.3 | 1.8 / 1.9 |
| Decided, a Bailiff at round 1's size | 24 / 22 | 13 / 18 | 10 / 14 | 7 of 17 / 11 of 25 | 17 of 183 / 11 of 175 | 5.9, 6.1 / 6.0, 5.5 | 4.9 / 4.0 |
| Decided, no breath | 28 / 31 | 13 / 18 | 14 / 20 | 6 of 16 / 12 of 23 | 22 of 184 / 19 of 177 | 6.0, 6.8 / 6.0, 5.8 | 4.8 / 4.6 |
| Decided, a Bailiff at every hard fight (fork `breath`, the other arm) | 15 / 21 | 14 / 18 | 13 / 16 | 2 of 16 / 8 of 22 | 13 of 184 / 13 of 178 | 5.9, 6.1 / 5.9, 6.3 | 5.0 / 4.8 |
| Decided, the foes' unseen growth kept | 13 / 15 | 6 / 10 | 10 / 14 | 6 of 15 / 8 of 22 | 7 of 185 / 7 of 178 | 7.1, 5.4 / 6.8, 6.5 | 4.9 / 4.3 |

"Never" moves between rows because the debts a fight opens (Borrowed Air, Ask Them, the Owing, the Oathless) follow
the row's rules. "Take all" in the decided row takes every gift shown, both at a Rest; in the rows judged by the spin
rule and in round 1's it takes one gift at every offer.

- **The power is worth taking, with judgement (LN262, LN321).** The weighing wins 26 and 31 where refusing wins 14
  and 18: 57 against 32 of 400. It takes a gift in 136 and 140 runs, and those win 25 and 30.
- **The debt is feared, and taking everything is the worst way to play (LN324).** It wins 10 and 12 and loses 188
  and 188 runs in Act 1, to the Bailiffs at the Pay Wagon.
- **Refusing is a live choice in every act (LN322).** The weighing player is offered 972 and 979 times and refuses
  77% and 77% of Act 1's offers, 77% and 72% of Act 2's, 59% and 57% of Act 3's. The spin rule refused 95% in Act 1,
  which is why it is not the rule.
- **More than one may be taken (LN317), and it is seldom right.** Both gifts at a Rest are taken 19 and 24 times.
  The arm that may take only one reads 28 and 32, inside the noise of 26 and 31.
- **Given unasked is not the default (LN318 to LN320, LN322).** It reads 13 and 17, with 173 and 169 runs lost in
  Act 1. LN319's test is whether a searching player takes the gift nearly every time. It refuses more than half the
  time in every act, so the choice stays.
- **A let-off: how often, and when (LN263).** 52 and 61 runs of 200 let a debt go; the first is in Act 1 in 19 and
  26 of them, in Act 2 in 28 and 25, in Act 3 in 5 and 10. A run ends holding 0.50 and 0.56 gifts free, and a beaten
  Bailiff took a gift back 116 and 118 times.
- **The cruise (LN296).** It is smaller and not gone. A run that lets a debt go in Act 1 wins 3 in 5 (round 1: 2 in
  3 and nearly all). Its Act 2 plain fights cost 0.1 and 0.6 health less than its Act 1's (round 1's shape on the
  same fights: 0.5 and 1.1 less), where a run with no let-off pays 2.7 more. It still lets 4.6 to 4.9 debts go.
  *Theory:* what is left is the deck, not the gift: a deck that turns a 720 in Act 1 is the strongest deck in the
  probe with or without a debt (15.8). *Test:* fork `gift-size`'s measure at T5.
- **The rising bar is the wrong arm at either gift size.** It leaves 1.7 to 1.9 let-offs a run, and judging then
  wins no more than never does under the flat bar; the debts a fight opens become unpayable, and never falls too.
- **A Bailiff at round 1's size** leaves judging at 24 and 22 against never's 13 and 18: with smaller gifts he costs
  more than they give.

### 15.2 The gifts (the referee's T4; LN139)

Health a fight that a gift saves, held free by an Act 2 deck of each lean, over a plain fight, a hard fight and the
boss (40 decks a cell, dev seeds, no gift 20.9 / 21.8 / 27.2 / 24.2 for spin / grind / grab / flip decks); and runs
won of 200 with the gift as the only one, taken at the stash, with no debts landing (never: 11) and with them
(never: 14).

| Gift | Round 1's rule | Saved a fight | Alone, free | Round 2's rule | Saved a fight | Share of turn ends that ride | Alone, free | Alone, owed |
|---|---|---|---|---|---|---|---|---|
| none | | | 11 | | | 11%, 10%, 12%, 7% | 11 | 14 |
| Speed | 1 more energy each turn | 11.0, 12.5, 13.1, 10.9 | 101 | 1 more energy on a turn her line came through | 4.9, 4.8, 4.8, 3.9 | 31%, 34%, 36%, 25% | 20 | 15 |
| Nerve | 5 Block each turn | 13.6, 14.9, 17.2, 15.3 | 105 | 2 Block each turn | 7.1, 8.0, 7.9, 7.9 | 15%, 13%, 16%, 8% | 37 | 22 |
| Luck | 1 more card each turn | 4.3, 4.6, 4.6, 5.0 | 26 | the same | 4.3, 4.6, 4.6, 5.0 | 11%, 8%, 11%, 6% | 26 | 16 |
| Air | a riding line's spin does not unwind | 2.3, 0.8, 0.8, 1.0 | 13 | and a line that has ridden lands a quarter more | 4.3, 3.4, 2.5, 1.7 | 23%, 19%, 21%, 13% | 15 | 14 |
| Grip | every new line starts with 1 Hold | 0.4, 1.1, 1.2, 0.9 | 6 | and a hit that spends a Hold is a third less | 4.5, 4.8, 5.9, 4.1 | 25%, 22%, 29%, 17% | 25 | 18 |

- **Round 1's Speed and Nerve were the run.** Either alone, free, won half of all runs where refusing won one in
  eighteen. Air and Grip were duds in every deck, and each was also a board part with no debt.
- **Resized, the five sit within a factor of two in a deck that fits,** and none decides a run alone.
- **Taken blind at the stash, a gift is about a wash** (14 to 22 against 14): the Bailiff takes it back in three runs
  of four. That is "it never ends well" for a deck with no way to a 720, and the weighing leaves most of them.
- **Nerve is still the pick.** The weighing took it 142 and 145 times of 257 and 282 gifts. *Theory:* Block every turn
  is cover, the scarce thing, and it also keeps her breath. *Test:* the share of gifts taken, by gift, at T5: none
  over half. It is open item 5.
- **A halved hit was too much for Grip** (10 to 12 saved a fight, 100 runs alone), and so was a Hold back every turn
  with the hit cut (14 to 25). A third is what was kept. Those were read earlier in the round, with the growth
  still in and the foes at 85% health.

### 15.3 Where a debt lands, and breath (the referee's T2; LN315 reading 3)

Dev / confirm, 200 runs, the judged arm.

| | Round 1's page | Round 1's shape, the round's fights | Decided | Decided, no breath | Decided, a Bailiff at every hard fight (spin rule) |
|---|---|---|---|---|---|
| Bailiffs who came in outside a boss | 2 / 7 | 4 / 5 | 4 / 0 | 7 / 1 | 112 / 140 |
| Bailiffs at a boss | 323 / 330 | 413 / 426 | 291 / 315 | 375 / 414 | 146 / 186 |
| Health a Bailiff takes | 17.1 / not read | 17.2 / 16.0 | 8.4 / 8.1 | | 7.8 / 6.5 |
| Turns she owed, outside a boss | not read | 4,376 / 4,344 | 2,818 / 2,518 | 4,268 / 4,195 | 955 / 1,126 |
| Of those, turns that took her health | not read | 26% / 25% | 22% / 20% | 31% / 30% | 21% / 20% |
| Winded after them | none | none | every one | none | every one |
| Bails | 26 / 46 | 14 / 20 | 29 / 45 | 34 / 42 | 44 / 48 |

- **A debt now costs her between bosses.** She owes on about 2,700 turns outside a boss in 200 runs, and is Winded
  after a fifth of them.
- **She answers it.** With breath she is hit on 22% and 20% of the turns she owes; with it off, on 31% and 30%. The
  pair judged by the spin rule, which takes the same gifts either way, reads 31% and 30% against 38% and 36%. So
  owing changes how she covers. The weighing also takes fewer gifts when breath is on.
- **It costs the taker little.** Judged reads 26 and 31 with breath, 29 and 30 without (the weighing), and 28 and 29
  against 28 and 31 (the spin rule).
- **A Bailiff still comes at a boss and almost nowhere else,** because a counting player does not bail. A Bailiff at
  every hard fight puts 112 and 140 of them between bosses, and then judging wins no more than refusing (15 and 21
  against 14 and 18): he collects the gift one stop after the Rest that gave it. It is the fork's other arm.
- **What a debt costs when it lands, against what the power gave.** A Bailiff takes about 8 health, and takes the
  gift back for 116 of the 257 gifts taken and 118 of 282. A gift saves 4 to 8 health a fight while it works.

### 15.4 The routes, three ways (the harness's stress shape; 16 fights an arm, 48 random hands; dev / confirm)

| Reading | Long Line | 720 | Quick Line | Bargain | Held Line |
|---|---|---|---|---|---|
| The starter and three copies of the scaler | 0.98 / 0.87 | 1.83 / 1.32 | 0.98 / 0.87 | 0.80 / 0.79 | 0.89 / 0.82 |
| With its partners, round 1 | 4.31 / 3.52 | 3.22 / 3.41 | 2.79 / 2.35 | 6.34 / 6.36 (on debts owed) | 1.26 / 1.52 (at 8 a Hold) |
| With its partners, round 2 | **4.14 / 3.92** | **3.43 / 3.47** | **3.02** / 2.50 | **4.30 / 3.19** (on three gifts held) | 2.33 / 2.30 (at 20) |
| Random hands with the scaler that clear, of 48 | 0 / 1 | 9 / 1 | 0 / 2 | 0 / 0 | 0 / 1 |

- The Long Line, the 720 and the Bargain clear `routes.line` with their partners on both pools, and none alone.
- The Quick Line clears it on dev seeds and sits on it on confirm seeds. Late Flip is its sixth partner now, in
  Flip Session's place. Fork `quick-line`.
- The Held Line at 20 a Hold spent is closer and still under. Fork `hold-reader`.
- **The Bargain is read as built now:** *Owe It* on three gifts held, with *Cracked Deck*. A stress fight has no
  boss, so its cost cannot land there; its cost is 15.1.
- **The 720's random hands clear 9 times of 48 on dev seeds,** just under `bold.spike-proved`'s share, and once on
  confirm. With no unseen growth a spin card and any two cards reach a 720 more often inside the measure's window.
  It is open item 4 and fork `step-720`'s measure.

### 15.5 The parties (the referee's T5; LN273; LN315 reading 5)

Each party's fights by the searching player on act-sized decks, 16 seeds a case on each pool. At every turn the same
hand is also answered against a matched neutral foe: the same bodies and health, every act a plain hit of that foe's
average, with the party's holds on her, its ground changes and its armour removed. Section 4.1's last column is the
share of turns whose end differs. The bosses, the same way: the Pay Wagon 18% and 23%, the Cook 7% and 10%, Lord
Alabaster 29% and 27%.

Against the neutral foe the health a fight takes rises for every party but the Owing (the Unbending 4.8 against 0.6;
the Greedyguts 8.9 against 4.6; the Mummers 12.5 against 7.4; the Levy 19.7 against 16.0). So every party differs in
numbers, and five differ in what they ask. Round 1 had no reading of its own table; draft-3's, on its own parties,
was 6 and 5 of 15 against the median party.

### 15.6 Riding, the players and the waiters (the referee's T3 and T7; LN180)

**Riding by deck** (Act 1's eleven plain fights, 20 seeds, the searching player):

| Deck | Share of turn ends that ride | Fights with a ride |
|---|---|---|
| The starter | 6% | 21% |
| The starter and Pop Out | 5% | 18% |
| The starter, Pop Out and two grinds | 12% | 40% |
| The starter and a 360 | 15% | 48% |
| The starter, a 360 and a Kick Turn | 12% | 39% |
| The starter and a Tail Grab | 11% | 36% |

With the starter the question is asked in one fight in five. One spin card or one grab doubles it. In whole runs
the player rides on 14% of turn ends (12% in round 1's). A deck holding Speed rides on 25% to 36% (15.2), which is
fork `ride-pays`'s other arm read early.

**The players and the waiters** (30 fights a cell, dev seeds, the decided rules):

| Act, tier | Random wins | Greedy wins | Searching wins | Share of turn ends that ride | Waiter who only covers: health a waited turn, middle fight | Waiter who builds and rides |
|---|---|---|---|---|---|---|
| 1, plain | 17 | 30 | 30 | 11% | 4.5 | 2.8 |
| 1, hard | 10 | 30 | 30 | 14% | 3.4 | 3.4 |
| 1, the Pay Wagon | 0 | 29 | 30 | 10% | 5.5 | 3.1 |
| 2, plain | 11 | 30 | 30 | 11% | 7.5 | 7.0 |
| 2, hard | 3 | 30 | 30 | 12% | 6.0 | 5.1 |
| 2, the Cook | 0 | 20 | 26 | 6% | 1.6 | 0.9 |
| 3, plain | 3 | 27 | 29 | 9% | 8.8 | 9.1 |
| 3, hard | 0 | 27 | 30 | 22% | 4.4 | 3.6 |
| 3, Lord Alabaster | 0 | 9 | 10 | 26% | 0.0 | 0.0 |

Both waiters pay more than `wait.cost` in every plain and hard cell and at the Pay Wagon, with no unseen growth. The
building waiter is under it at the Cook, and both read 0 at the lord, where the waiter wins 2 and 5 fights of 30 and
the plain player 10. In round 1 the three boss cells read 3.3, 1.0 and 0.0 with the growth in. The greedy and the
searching player part by wins at the Cook (20 against 26) and in Act 3's plain and hard fights,
and by health in the rest (the middle fight ends 1 to 5 health higher).

### 15.7 The parts that touch a limit (the referee's T9 and T2)

Each part held from the first fight beside whatever the run finds, so every arm finds the same parts (200 runs, dev
seeds, the spin rule; judged / never).

| Part held | Won | 720s a run | Uncovered rides | Bails |
|---|---|---|---|---|
| none | 28 / 14 | 3.4 / 3.2 | 782 / 599 | 34 / 40 |
| Bell-Metal Bearings on the first spin trick (round 1) | 44 / 25 | 6.1 / 6.0 | 967 / 691 | 29 / 36 |
| Bell-Metal Bearings on the second spin trick (built) | 24 / 11 | 2.9 / 2.8 | 772 / 563 | 38 / 41 |
| Marble Bearings | 25 / 9 | 3.3 / 2.9 | 1,212 / 1,039 | 16 / 20 |
| Wire Pads | 27 / 13 | 3.2 / 3.3 | 857 / 716 | 138 / 148 |

- **Bell-Metal Bearings on the first spin trick made one 540 a 720** and was the strongest thing in the pack: 720s
  nearly double and wins rise by half. On the second spin trick "no card turns four half turns" holds in full. It
  then reads as nothing or less (in that arm every copy a run finds is the weaker part too). *Theory:* a second
  spin trick in a turn is already most of a 720. *Test:* `content.dud-census` at T5; one arm between the two is
  "the first spin trick a riding line is given".
- **Marble Bearings is used and does not pay.** She rides uncovered half again as often and wins no more. *Theory:*
  the save keeps a line, and she still pays the hit's health for it; the player's leaf prices the kept line above
  that health. *Test:* the same arm once `value` is built and sized; it is not trusted until then (LN90).
- **Wire Pads makes the bail a play:** four times the bails, the same wins. So the cards that read a bail have a deck.

### 15.8 What the probes cannot say

- They are draft-3's fights and seeds, not a shared fixture (ask `T3-fixture`), and its road of twelve stops, which
  is two stops longer than the story's rows.
- **One route carries the runs.** Of the spin rule's 28 and 29 wins, 27 and 28 are runs whose deck came to hold five
  half turns; the runs that never did won 1 of 137 and 1 of 123. *Theory:* Acts 2 and 3 are sized for a landing at
  four times (refusing loses 83 runs in Act 2 and 93 in Act 3, of 200), and the probe's drafter builds the other
  routes thin.
  *Test:* `bold.one-route` on read decks at T5, and the routes' own drafters. It is open item 1.
- Cans, *Scout the Spot*'s second use, *Hook Bearings*, the Stash's pick of two and *Everybody Falls* were not read
  apart. The Bargain's reader is read in stress fights only: how often a run drafts *Owe It* was not counted.
- The weighing's numbers were set on these fights. A share of a fight's health is a stand-in for the module's
  `value`, and T4 sizes it again by the refusing share.
- The plain exploit of L76 (holding a won fight open to wait for a 720 hand) was read in round 1 and not again: no
  rule it rests on changed but the gifts' size.

## 16. What was taken from each draft, what was dropped, and why

**As built (T4).** Draft-1's finding that no module can add energy no longer holds: core's `hooks.afterDraw` can, and
Speed uses it (LN344). The table is kept as the record.

Round 1's table, kept. Round 2 changed five things in it, marked "(round 2)".

| Draft | Taken | Dropped, and why |
|---|---|---|
| draft-3 (the base) | The turn and its member map (land or ride in `turnEnd`, the bail in `beforeBlock` with the hit unchanged). The step at the 720. The unwinding. Closing in. The starter with no spin. The Bailiff half again bigger for each other debt, and Winded. The eight states, Scout twice, the unstated pairs, the map, the parties. `value` sized by behaviour, the two waiters, the three-copies reading, the L62 guard run | Long Rail kept in the hand (a core change for one card; counting at the landing removes the need). Stored Hold and Method Air on it (asks nothing; pays twice). Stoked (a count with one card). Gifts as a card, a heal or a part (the story names five; the heal gave 49.9 health for a Bailiff's 14.8; the act-long energy was a gift shrunk where a cost should grow). Drop In (a landing outside the turn's end is not heard). The bosses' health cut for an even fight (A3's). Every foe's hit growing by 1 an act (round 2: a count no screen showed) |
| draft-1 | The take-back: a beaten Bailiff takes the gift. The five gifts as standing powers. The offer of two. The finding that no module can add energy. The four one-turn probes as T4's examples. Marble Bearings. Its populations as T5's bar | The starter's 180 (15% to 21% of a deck's spin). Spin reset each turn (kept as fork `unwind`'s other arm). The hold from a grind laid last (one card buys it). A fall's extra skin (a second loss inside one hit). Readers that count their own kind (two copies are their own partners). Three features a spot (module M and client M for a rule that adds 1 to 3). Revert. One offer an act (the story says every Rest; its own fork read judgement over take-all only there). The Bailiff who cannot be beaten. `grow` (the payload holds no card). The gifts at an energy and 5 Block every turn (round 2: one of them free was the run) |
| draft-2 | A 720 sends off a Bailiff who stands and gives back what he took. `counts` on both modules from the first build. `cleared` for Bailiffs still to come. The spot as one switch. A starter with no kind. A gift that pays a ride (round 2: its Speed grew each ride and was a count of turns; a flat energy on a turn the line came through is not) | The let-off only while a Bailiff stands (probe: refusing then wins more; kept as fork `letoff-when`). Flow's kinds as a route (77% to 80% as high among random cards; kinds stay as Mixtape). The spin ceiling at 720 and the cut multiplier (caps). Grip that keeps Block (the engine clears Block first). The half line from a grab. `value`'s hand-set chance |
| draft-4 | Every reader counts at the landing, so the order of play does not matter. The offer listed only while the run stands at the stash or a Rest. The finding that a one-time price made the power free. Landing always on the control | The full landing at the next turn's start (past the search's leaf; the 720 heard a turn late). The bill on max health after every Rest (no verb; its cruise). Flat spin (the 720 is no spike). The limits of three cracks and six Rails (caps). Rails from the map. Tricks aimed as played (a wider tree) |
| draft-codex | `progress` as the largest share of starting health taken. A let-off counted once a landing. A reader that spends or needs spending (Hang On reads Hold spent). The planted-state search for fights that never end. The matched neutral foe as the party reading (round 2 took it). The hand that grows with the deck, as a fork | Three contacts with a bank at each (the largest module and client of the five). Wear, and every foe's attack moved into a module. One-turn gifts. The bail past 720 (a cap). Twelve readouts. The reserve body. Its simulation could not read the gods at all |

## 17. Where the judges disagreed, and what was decided

**As built (T4).** The gifts row's "one small core member for Speed" is `debt`'s `hooks.afterDraw`; core gets no
member for it (LN344). The offer row's `debt.offer` has a fourth value, `unasked` (2.5). The table is kept as the record.

Round 1's table, kept; the last three rows are round 2's.

| Question | The judges | Decided | To overrule |
|---|---|---|---|
| The base | rows and bold: draft-1; buildable: draft-3 | Draft-3's turn, with draft-1's debt. Draft-3 is measured in the checks' shapes and fits the engine's order as written; the take lists agree either way | Build `unwind`'s other arm and one offer an act |
| The let-off | bold: only while a Bailiff stands; rows: price the let-off gift; buildable: silent | Whenever she owes. The gift is priced by its size (round 2), by her breath, by the Bailiff who switches it off and takes it, and by a 720 that is rare | Fork `letoff-when`; shrink the Bailiff before trying its other arm again |
| Spin through a ride | rows: unwind; bold: reset, carrying sold as Air | Unwind, and Air stops the unwinding | Fork `unwind` |
| The gifts | bold: the five, never shrunk; rows: the story's five; buildable: board parts, cards or heals the hub can give | The five, as `debt`'s run state, with one small core member for Speed. Round 2 shrank them against judge-bold: one free was the run | Fork `gift-size`'s other arm |
| The Hold reader | bold: Hold spent; rows and buildable: grabs in the line | Hold spent, at 20, as a fork: neither arm clears yet | Fork `hold-reader` |
| The Dark route's count | buildable: debts let go, or different gifts; bold: read it in runs | Gifts she holds, read in the stress shape as built | Count debts let go this run instead |
| The offer (round 2; the owner's LN317 to LN325) | the referee: a measuring player cannot refuse | A choice she may leave, any number shown taken, the menu ordered by the module's weighing | `debt.offer`; ask `T3-hub-refuse` |
| What a debt costs between bosses (round 2) | the referee: nothing | Breath | Fork `breath` |
| The foes' growth (round 2) | the referee: a count not shown | Gone | A count named and shown, with the waiters read again |

## 18. The owner's rows and the lines carried

**As built (T4).** The LN317 to LN327 row now says the unasked arm is built as an arm and is not the default.

| Row | How it is met |
|---|---|
| L13-story, L13-style | Built on the story's synthesis and the kept style's packet, unchanged. The five gifts, the wrapped one at the stash, the offer at every Rest, cans and the page's rows are the story's |
| L17 | One defining mechanic, the line; the pool (T4, A3) follows it |
| L5, L80 | The reference and the research's deckbuilders are read for their reasons: a bail tuned and the chain left alone, a big payoff only when rare and hard, a price shown before it lands |
| L21 | Marble Bearings and Wire Pads each lift the bail's limit; Air lifts the unwinding |
| L25, LN137 | Four routes and one on trial, each with something to decide late (section 7); one route carries the probe's runs (open item 1) |
| L26 | Scout twice takes all three; fork `scout-twice` measures it |
| L27, L28 | Eight states, each made and read; Mixtape and Patchwork Deck pay for variety (7.1) |
| L75 | Nothing counts down and no rule fires on a turn's number (promise 21). Ridden counts up on a line she chose to ride; nothing else grows unseen (promise 30) |
| L76 | Promise 20 |
| L133, P1 | Snowballing stays; each payoff keeps its own steep cost and none is capped (section 7). The gifts are smaller, and stacking them is still the Bargain |
| P17 | Section 19 ends on what is done and open |
| B5.14-office | Rest, Shop and Stash are stops in place of a fight, the same every act; the offer stands where she rests |
| B5.25-kind | Skating's verbs (tricks of kinds, a line, a landing, a bail, spin to a 720, sessions at spots) and a roguelike deckbuilder's (a hand, a deck, energy, rewards, relics, a branching page, a Rest and a Shop) |
| B1.4-risk-relics | Cracked Deck, Bailiff's Receipt, Hook Bearings |
| LN74 | Every act of a boss takes health or brings someone in, each grows by an act that shows its number; promise 24 |
| LN75, LN77 | The starter is plain; a card taken outdoes it; Scout lessens a large deck's cost; fork `draw-grows` |
| LN85, LN86, LN88, LN90 | The Held Line, the Quick Line, the thin parties, Nerve, Marble Bearings and Bell-Metal Bearings are kept as data, each with a theory and a test (15.2, 15.4, 15.5, 15.7). The measure's player lands every winning landing and is not trusted on Marble Bearings until its `value` is built |
| LN139, LN141, LN296, LN297 | Section 7 |
| LN154, LN180 | Section 4 |
| LN172, LN174, LN177 | Sections 3, 8 and 13.6; the unseen growth is gone and `held` is declared |
| LN238 | The unstated pairs of section 7 |
| LN258 to LN261, LN269, LN273, LN274 | Skating is what she does; every party's want is the story's, each a trope under the game's own name, each acting on the line (4.1); five of fifteen ask a different end of the turn |
| LN262, LN263, LN264 | Section 2.5 and 2.3: chosen, given first, always collected unless a 720; the 720 and the owner's line built as given, dated, and not moved |
| LN266, LN270 | No name, character or design of the theme's setting is taken; the collector is Lord Alabaster |
| LN315, LN316 | Section 15: the five readings on the decided rules, the same fights and seeds every arm; each of the referee's findings has its row in "What round 2 changed" |
| LN317 to LN327 | Section 2.5 and 15.1: any number of the gifts shown; an offer she may leave, weighed; the three arms measured; given unasked built as an arm of `debt.offer`, not the default (T4); section 6 says how each growth system is reached |

## 19. Done, and open

**Done in round 2.** The offer a measuring player can walk past, with its weighing stated and played; each member
used for what it carries; the gifts resized and the cruise read; breath; the foes' unseen growth out; the party
table, the offer, *Owe It* and the spot's switch played; cans, the stash, the page's rows and her board placed; the
bosses' idle acts gone; the small things of the referee's T9; and every reading of round 1 taken again beside its
old number.

**Open, worst first.**

1. **One route carries the probe's runs:** a run whose deck never holds five half turns wins 1 time in 130 (15.8).
   `bold.one-route` at T5.
2. **A let-off in Act 1 still marks the run** (3 wins in 5) though its fights no longer get cheaper by much. Fork
   `gift-size`.
3. **Five parties of fifteen ask a different end of the turn; four ask almost none** (4.1). Fork `ride-pays`, and a
   second act for a party still under a tenth.
4. **Random hands with a spin card clear the line 9 times of 48 on one pool** (15.4). Fork `step-720`.
5. **Nerve is over half of the gifts taken** (15.2).
6. **The Held Line is under the line** (2.33 and 2.30), and **the Quick Line sits on it on confirm seeds** (2.50).
   Forks `hold-reader` and `quick-line`.
7. **Marble Bearings and the built Bell-Metal Bearings do not pay yet** (15.7).
8. **The Cook and the lord do not make a waiter pay** (15.6). `fights.safe-wait` at T5 on the bosses alone.
9. **Runs die in Acts 2 and 3** (refusing loses 83 runs in Act 2 and 93 in Act 3, of 200, and 10 in Act 1). The foes
   are draft numbers; A3 and
   A6 tune them. The shape is what is decided, not the size.
10. **No second use of deck manipulation is shown to pay** (L26). Fork `scout-twice`.
11. **Debts are under LN177's floor in the sample pack.** A3 adds cards and parts that make, read and pay them.
12. **Cans are a rule and an ask** (`T3-cans`), and were not simulated.
13. **The probes are on draft-3's fights, seeds and road** (ask `T3-fixture`).
