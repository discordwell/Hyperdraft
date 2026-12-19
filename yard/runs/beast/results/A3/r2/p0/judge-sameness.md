# A3 r2 p0, judge-sameness: the pool as built

Seat `judge-sameness`, stage A3 (the pool) of `beast`, round 2 (critics and a revision). Lens: cards, trophies and
statuses that do one thing under two names. Nothing else is judged here. No file in the lane changed. Notes:
`run/notes/A3-r2p0-judge-sameness.md`.

Read: the pool as built in the lane (`yard/games/beast/mechanics/cage/pool/*.ts`, `content/relics.ts`,
`content/statuses.ts`, `mechanics/cage/trophies.ts`, the family files in `mechanics/cage/ops/`), each card's and
trophy's words as the engine renders them (a dump in this seat's scratch folder), the gate's verdicts
(`run/verdicts/A3.json`), the dud census (`run/lab/census.md` and `census.json`), and round 1's results
(`run/results/A3/r1/`).

## Ranking

This round has no drafts. The one subject is the pool as built, so there is nothing to rank.

## The pool in one paragraph

122 card kinds (4 starter, 118 offered), 56 trophies, 3 statuses, 7 marks. No two cards share an operation list
with the numbers removed, so round 1's merges hold. Four things still do one thing under two names. Each of the four
came from round 1's synthesis or fixer: a fill or a re-face that landed on a living card's act. The census's five
groups of cards that "play the same in every run" are not effect twins. Each card collapses to a starter card when
its count is 0.

## The rule

Numbers are removed, the Loud number among them. Items 3 to 5 refine round 1's rule. They are marked *new*.

1. One act is its timing (once, this turn, for the fight, every fight, on an event), its reach (aimed, the room,
   himself, the cage), the coin it pays, the count it reads (or none), and whether it keeps or spends that count. Two
   cards that match on all five are one thing.
2. A rider that rarely fires does not make a second thing. A rider that always fires does.
3. *New.* A trophy that is one play of a plain card as a fight starts has the reference's relic shape (Anchor, Bag
   of Marbles), and it passes. A trophy that is a power's or a mark's lasting act whole is that power or mark under a
   new name. A trophy that is a fraction of a card's act is that card's one trophy. A second trophy on the same act is
   one too many.
4. *New.* A reader that keeps a count and a converter that spends it, in one coin and one reach, pass when the
   spender pays more for each point: the choice is when to cash in. Round 1's synthesis kept Cool Down and The Front
   Row as two shapes on the same grounds.
5. *New.* Two counts that move together in every deck are one count. Every thing a won fight cages ran in once
   (promise 11). A count of doors is a separate count, because a Crowd deck makes fewer doors than it has heads.
6. A count or a mark passes when it asks a decision that no other count asks (LN174).
7. A template row is one reader shape in several routes with only the count renamed. It is not a twin, because the
   count is part of the act. It is listed (section 4) because it is what a run of one route shares with a run of
   another (LN235).

## 1. Twins: one lives, the other changes (worst first)

Each edit is written in the kind helpers of `mechanics/cage/kind.ts`. Every number in an edit is a draft number for
the revise and the tuning.

### 1.1 The door now: Final Round contains Slam the Door

- **Members.** Slam the Door (`yard/games/beast/mechanics/cage/pool/marks.ts:21`, `shutNow`) and Final Round
  (`marks.ts:46`, `holdNow`).
- **Why they are one.** When no bar is short, `holdNow` makes the same door as `shutNow`. Compare
  `mechanics/cage/ops/build.ts:157` (`kit.door(who, { held: false, mid: true })`) with `mechanics/cage/rules.ts:701`.
  So Final Round does everything Slam does, holds a short door at its price as well, and is quieter (Loud 1 against
  3). Slam adds only a big Loud. It is Final Round's door with a loud twin's price and without the hold.
- **Measured.** In the census, Slam the Door plays the same as Hype Man and Air Horn in every run: its door changes
  nothing the runs see. Final Round pays +0.37 [+0.19, +0.55] and raises act 1.
- **Lives.** Final Round.
- **Edit.** Slam the Door keeps its key, its Loud and its door, and then frightens whatever is still loose. All its
  words are built ones:
  `slam: { name: "Slam the Door", group: "cage", aimed: false, rarity: "uncommon", base: face(3, c("shutNow"), c("scareLoose", 4)), upgraded: face(2, c("shutNow"), c("scareLoose", up(4))) }`.
  The card would read "If the bars hold, shut the door now: a new cage stands. Frighten every loose thing 4. Loud 3."
  The new cage can then fill again in the same turn, which gives a second door for Turnstile and for an open dare.
  Neither Final Round nor Packed House does this.

### 1.2 The cage's pressure onto the room: Peer Pressure and Mosh Pit

- **Members.** Peer Pressure (`pool/crowd.ts:32`) and Mosh Pit (`pool/volume.ts:27`).
- **Why they are one.** Both cards open with "Frighten every loose thing 2". Each then puts the cage's pressure on
  every loose thing as Fright. Push includes panic (promise 4), so Peer Pressure reads what Mosh Pit reads, and more,
  at half, and keeps it. The two have one reach, one coin and one source. Round 1's synthesis moved Peer Pressure from
  aimed to the room ("Peer Pressure (now spread)", section 4 of `run/results/A3/r1/p0/synthesis.md`). That move put it
  on Mosh Pit's act.
- **Lives.** Mosh Pit. It spends: its calm is both its cost and its choice.
- **Edit.** Peer Pressure goes back to its probe form, aimed, with the built word `scareByPush`
  (`mechanics/types.ts:132`), and keeps a floor:
  `peer_pressure: { name: "Peer Pressure", ...crowd, role: "reader", aimed: true, rarity: "uncommon", base: face(0, c("scare", 2), c("scareByPush", 50)), upgraded: face(0, c("scare", 2), c("scareByPush", 75)) }`.
  The card would read "Frighten a thing 2. Frighten it by half the push in the cage." The Crowd then has an aimed
  cash-in for a big lone thing. Round 1's fixer measured the lack of one as why the Crowd clears no act ("its Fright
  on a big lone thing is small", `run/results/A3/r1/p1/fixer.md` 2.2; LN432). After the edit no card uses
  `scareLooseByPush`.

### 1.3 Aimed cards land harder on a thing: Jittery and The Seeker's Lamp

- **Members.** Jittery, a mark made by Peekaboo (`pool/marks.ts:27`) and Musical Chairs (`marks.ts:29`), which lands
  at `mechanics/cage/ops/marks.ts:453`. The Seeker's Lamp, a boss trophy, at `mechanics/cage/trophies.ts:353`.
- **Why they are one.** Both act at the cage's `aim` point: each card aimed at a thing frightens it by a set amount
  more. The Lamp is Jittery 4 on every thing from the first turn, with no card to place it. It is a boss trophy that
  is a mark's act whole. It also pays for the starter's four Surprise! (LN297).
- **Lives.** Jittery. Its makers hold places in the deck.
- **Edit.** Make the Lamp Jittery's multiplier, the same way Collector's Shelf multiplies Special Guest
  (`ops/crowd.ts:91` `perGuest`). It would read "Each Jittery on a thing counts three times. Price: a thing you aimed
  a card at this fight pushes 2 more in the cage." To build it:
  - the Jittery hit in `ops/marks.ts` reads `ctx.r.seekers_lamp`, as `ops/crowd.ts` reads `collector_shelf`;
  - the Lamp's flat Fright leaves the `aim` hook in `trophies.ts`;
  - `TROPHY_NUMBERS.seekers_lamp` becomes `{ times: 3, push: 2 }`;
  - its words move to the marks family.
  The Lamp then pays only for Jittery the player put on.

### 1.4 Hype for each thing caged: The Crowd Goes Wild and Foam Finger

- **Members.** The Crowd Goes Wild (`pool/show.ts:43`), which pays Hype for each thing in the cell
  (`mechanics/cage/rules.ts:342`). Foam Finger (`content/relics.ts:58`), which pays Hype for each run-in
  (`trophies.ts:368`).
- **Why they are one.** Every thing a won fight cages ran in once, so both count the things in the room (rule 5). They
  differ only on a thing that ran in twice. That is one count and one coin. Round 1's synthesis cut Fan Mail as the
  card's act whole and filled the gap with Foam Finger (section 4, "d1 Hype a door"). Foam Finger is the same act,
  moved to the run-in.
- **Lives.** The Crowd Goes Wild. Ring Light stays too, because it counts doors (rule 5).
- **Edit.** Foam Finger pays for the run-in chain that the Crowd arranges. It would read "Each thing that runs into
  the cage after another this turn gives 2 Hype." All of it is built in `trophies.ts`: keep a count of this turn's
  run-ins in the family's own state, set it to 0 at `turnStart`, and read it at `ran`. The alternative is to cut Foam
  Finger. The trophy pool is wide: a given trophy shows in 9% of runs, against the reference's 15%
  (`balance.pool-seen`).

## 2. What the census measured as the same

Source: `run/lab/census.md`, "Cards that play the same in every run". Each group comes from 10-run starter arms with
the same score seed by seed (`census.json`, the `strongest:card:*` rows). None of them is an effect twin. In each
group, the cards differ by a count that the starter does not feed. Without that count, each card is a starter card.

| Group | What each is in the starter | What tells them apart |
|---|---|---|
| Got You Again, Shout-Out | "Frighten a thing 5. Loud 1.", which is Surprise! | the times it got out (rare with no burst); Hype (nothing reads it) |
| The Crowd Goes Wild, Live Stream | "Gain 2 Hype. Used up. Loud 1." | Hype by things caged, Hype by On Camera things: nothing reads Hype |
| Crowd Barrier, Carry the Set | "Put up 6 or 7 bars. Loud 1.", which is Put Up Bars | Hype; Duck's Block turned into bars |
| Go Viral, The Big Reveal, Lights Flicker | about 4 Fright on every loose thing, which is Hello, Everybody! | Hype; Creeped Out |
| Slam the Door, Hype Man, Air Horn | about 3 on every loose thing | the door now (item 1.1); Hype; the big noise (no starter card is Loud 3 or more) |

The census says "the stage finds which". The answer, in every group, is a count that nothing in the starter feeds.
No effect does nothing, except Slam the Door's door, which is item 1.1. Seven of the twelve cards are in no route
deck the census reads (`players/census.ts`): Got You Again, Shout-Out, The Crowd Goes Wild, Live Stream, Carry the
Set, Go Viral and Slam the Door. The census reads them in the starter alone, so it cannot tell them apart anywhere.
Adding each to its route's deck there is the game's own edit.

## 3. Near pairs that pass

These are listed so that the revise does not merge them. The owner may read a card and its one trophy as one thing.
If he does, the trophies in the first row are cut.

| Kind | Pairs |
|---|---|
| A card and its one trophy (rule 3) | Speaker Stack and Whistle; Scaffolding and The Old Padlock; Brace Yourself and Spare Key; Found You! and Night-Vision Camera; Reaction Shot and Laugh Track; Turn It Up and Teleprompter; Never Seen This Before and Prop Box; Make Some Noise! and The Bullhorn; Steel Bars and Gaffer Tape; Tally Marks and The Tally Wall; The Crowd Goes Wild and Ring Light |
| Of those, a trophy that is the card's rider for good | Spare Key (with it, Brace Yourself is Take Cover at 6); Night-Vision Camera (with it, Found You! is a Surprise! at 9) |
| Glued pairs: two acts that always fire, which no other card glues together | Packed House (bars by head, then the door now); Mic Drop (Lights Out, then a calm); Bury the Tape (Give It Away with a Hype reader); Cut to Black (Selfie with a one-move answer; in a fight with no Cornered and no count it is Selfie); Bump in the Night (Hello, then a calm); Cardboard Box; Gift Card |
| Keep and spend, where the spender pays more for each point (rule 4) | The Unboxing (3 a Hype, kept) and Premiere Night (6 a Hype, spent) |
| Once and lasting | Cool Down and The Front Row; Squeeze In and Help Me Out; Measure Twice and Scaffolding; Across the Hall and Contagious; Wall of Sound and Speaker Stack |
| One maker for each mark | aimed: Creepy Mask (Spooked), Selfie (Starstruck), Peekaboo (Jittery), Thumbnail Face (On Camera), Plus One (Special Guest), Under the Bed (Creeped Out); the room: Trick or Treat, Free Samples, Musical Chairs, Like and Subscribe, Cold Spot, You Won a House!. Creepy Mask and Monster in the Vents both put Spooked on one thing; they differ in Fright now against Creeped Out |
| Two of Block, bars and a calm | Duck (Block and a calm), Lean on It (Block and bars), Hold Still (bars and a calm) |
| Fight-start plays (rule 3) | Toolbox (Put Up Bars), Creepy Doll (Cold Spot), Clipboard (a draw), The Biscuit Tin (Hype) |

The dares each put one bet in front of a plain card's act, made bigger:

| Dare | The plain card under it |
|---|---|
| Last to Leave | Put Up Bars |
| Don't Flinch | Take Cover |
| Bet You Can't | Surprise! |
| I Bet I Can | Hello, Everybody! |
| Double Dare | Hype Man |
| Winner Takes All | Cold Spot |
| Triple Dog Dare | Read Me the Rules |

The dare judges one kind of bet, a door of N heads (promise 19, `mechanics/dare/judge.ts`), and five of the seven
dares bet on two heads. No two dares share a payload coin and reach, so they pass. A bet of another shape is a change
to the module, a step back to T3, and is not the pool's to make.

The trophy grid of trigger by payout has no cell where two trophies read one count. The same-cell pairs are The
Biscuit Tin and Studio Audience, Toolbox and The Tally Wall, and The Old Padlock and Folding Chairs, and each pair
reads a different count. The Seeker's Lamp and Prop Box share a cell too; the Lamp is item 1.3.

## 4. Template rows (LN235)

Each row is one reader shape across routes, one card for each count. None of them is a twin.

- **"Put up N bars, and M more for each X"** has six members: Crowd Barrier (Hype), Wall of Sound (the big noise),
  Bars on the House (cards used up), Mixed Company (classes), Tally Marks (cells A Hundred Days shut) and Packed House
  (heads). Without its count, each is Put Up Bars; the census measured Crowd Barrier as equal to Carry the Set. Wall
  of Sound (it stays in hand) and Packed House (it shuts the door) each carry a second act. The other four carry none.
  This is the most repeated row.
- **Aimed: "Frighten a thing N, and M more for each X"**: The Unboxing, Stage Dive, Boo!, Got You Again, Short
  Circuit, Never Seen This Before, Bargain Bin. Peer Pressure joins this row after the edit in item 1.2.
- **Cash-ins on the room that spend their count**: The Big Reveal, Lights Flicker, Rattle the Bars, Empty the
  Warehouse.
- **Doublers**: Go Viral, Night Terrors, Double Up, Double Take.
- **Boss trophies under which a route's readers read twice, with a price**: Second Camera, Clearance Sale.

Each route also holds a verb that no other route holds:

| Route | Its own verb |
|---|---|
| The Show | Hype never falls, and On Camera |
| The Volume | the big line and the cards that stay in hand |
| The Dread | the tick each turn |
| The Crowd | the run-in chain and Special Guest |
| The Build | the keepers past a door |
| The Giveaway | giving a card away from the hand |

So no route is this table renamed. A card added for LN176 or LN183 should go to its route's own verb, not to a slot
in this table. Round 1's four twins (section 1) are what a slot fill turns into.

## 5. Counts and marks (LN174)

| Pair | Reading |
|---|---|
| Cornered and Counted | Both make hits land harder (core `hitBonus`). One is a burst's price, the other a boss's clock. There, There answers Cornered and Lose Count answers Counted; Cut to Black skips both for one move. Pass. |
| Spooked and Jittery | Loud numbers against aimed cards. Pass. |
| Jittery and The Seeker's Lamp | Item 1.3. |
| On Camera and Hype | On Camera's one move is Hype. It passes, because its decision is which things it goes on and what then reaches them. It shows nothing in `content.counts-explained` only because the reading's deck holds no Hype reader (ask `A3-count-feeds`). |
| Starstruck and a prize | Softer hits until caged, against one lost move. Pass. |
| The days | Tally Marks and The Tally Wall both pay bars, so the tally reads as a store of bars: the owner cannot say what it does (LN171). This is not a twin by rule 3. |

If the revise gives the tally a job of its own, The Tally Wall should pay Block, which no trophy gives as a fight
starts. It would read "Each fight starts with 4 Block for each cell A Hundred Days shut." To build it, `trophies.ts`
`init` keeps the Block, and `turnStart` at turn 1 gives it with `port.block`. `TROPHY_NUMBERS.tally_wall` becomes
`{ block: 4 }`.

## 6. The opening (LN364, LN340)

No two of Nan's ten (`content/relics.ts:167`) do one thing:

- Five start a fight, each with a different coin: Hype, the big noise, Creeped Out, bars, cards.
- Five pay on five different events: a run-in, a dare taken, a card used up, a fight won, a thing that hides.

A draw of three from the ten makes no twin offer. The opening now shows the same three trophies (The Biscuit Tin,
Old Boombox, Toolbox) in every run. That is sameness between runs and the one fault of `balance.pool-seen`
(`balance.pool-named-slot`, opening). It waits on the harness's ask `A3-nan-draw`.

## Done and open

**Done.** I read the whole pool as built for things that do one thing under two names. I found four twins, each with
the one that lives and an exact edit (section 1). I answered the census's five groups that play the same (section
2). I listed the near pairs that pass, so the revise does not merge them twice (section 3), the template rows
(section 4), and the counts and marks (section 5). I read Nan's ten (section 6).

**Open.**

1. Slam the Door is contained by Final Round (item 1.1).
2. Peer Pressure is on Mosh Pit's act (item 1.2).
3. The Seeker's Lamp is Jittery's act whole (item 1.3).
4. Foam Finger is The Crowd Goes Wild's count (item 1.4).
5. The opening shows the same three trophies in every run, waiting on `A3-nan-draw` (section 6).
6. The days pay bars alone (section 5).
7. No check reads sameness. This lens is a judge's reading each round. The census's "plays the same" reads only the
   starter and its route decks.
