# Where The Buried Sun is already solved

The balance read's part on solved lines: what decides a run, what is never worth taking, where a fight is decided
before it starts, and which of the lookers' claims hold. I changed no game file. Every number names its player, its
difficulty and its seeds; the tables and the commands that remake them are in [tables.md](tables.md).

**The build.** Branch `yard-delve-balance` at 3842eef27 (content hash bcb6d3d98d2a7de2, the hash of all five of the
owner's runs).

## The players

- **The owner.** His five Hard runs (`yard/playtests/runlogs`, 2026-12-10 00:00 to 02:49Z), replayed through the
  engine with `pnpm sim:runlog --bot none`. He lost to the Great Tor, then at Watch on the Shelf, then at Two
  Cage-Tenders. **He won the fourth run and the fifth.** The brief's 5.23 lists only the first three results.
- **The strong player.** My driver, `drive.ts`, uses T2's turn search at beam 60 in fights. Its leaf prices ore at 3
  times the course's own price, so it digs out every seam (4.9 ore a fight). Its draft and forge policies are stated
  per run. Unless a line says otherwise: Hard, the dev seed pool from index 0, and each policy paired seed by seed
  against the same player taking no card.
- **What the sim already played on delve was not a player.** `pnpm sim:runs --game delve` never takes a card. Its run
  policy scores a card by its face's operations, and delve's cards carry none. Its leaf also prices ore at 1, so it
  hardly digs. On Hard it won 0 of 400 runs (beam 10, dev[0..400)). Pricing ore at 1, 2, 3 and 5 times the course's
  price takes the same no-card player from 8.5% to 38% to 64% to 68% (beam 60, 200 seeds each). The search width
  matters too: no card at beam 120 wins 74 of 100, against 65 of the same 100 at beam 60 (12 seeds lost and 3 gained
  going to 60, p=0.035).

## Findings, worst first

### 1. The starter deck wins Hard without a single card, and no card the draft offers beats it

- **How to play it.** Skip every card reward, dig out every seam, and have Keld raise Drive Home first.
- **How often it wins.** Hard, 128 of 200 runs (64%, 95% interval 57 to 70; dev[0..200)), and 74 of 100 at beam 120.
  It clears Act 1 in 96% of runs and Act 2 in 91%. Its 72 losses fall mostly in the Noon Hall: the Kept Rooms 24, Two
  Cage-Tenders 16, Maren 8.
- **Against what.** One extra copy of each card in turn, nothing else taken (200 seeds, paired):
  - No card raised the win rate by more than seed noise. The best was Brace: 67.5%, 26 runs gained, 19 lost, p=0.37.
    A second Drive Home scored 63% and a second Swing Through 61%.
  - Sixteen lowered it with p<0.005: Mattock 29%, Chisel 34.5%, Pick 35%, Hone 41%, Lamp 41.5%, Fold 43.5%, Topple
    44%, Dazzle 44%, Burst 44.5%, Muffle 45%, Pail 49.5%, Sledge 51.5%, Grain 53%, Temper 11%, Light the Room 7.5%,
    Struck Lode 3.5%. Prop was lower too: 45% of dev[0..100), p=0.001.
  - Every whole draft I gave it lost to taking nothing (dev[0..100), where taking nothing wins 65):
    - one more each of Drive, Swing, Cairn and Grain: 50
    - the plan's mason deck: 18
    - lamplight, lode and edge: 0 to 1 each
    - the picks of the owner's two wins: 1
  - The width check holds: at beam 120, a second Pick still costs 34 points (40% against 74%, 0 gained and 34 lost).
- **The owner's side.** He won twice with about ten cards taken. Even so, he skipped 24 of his 62 card rewards (39%)
  and never took 11 of the 22 kinds. The never-taken: Topple (offered 13 times), Sledge 12, Muffle 11, Lamp 9,
  Mattock 9, Dazzle 8, Pick 8, Hone 6, Chisel 5, Burst 4, Brace 3. So a strong human can carry a draft, but the run
  never needed one.
- **What in the rules makes it so.**
  - There is no energy, and the draw is always the course's length plus two. Nothing stays in the hand.
  - The row takes as many cards as it has blocks. So a card added to the deck never adds a play. It only lowers the
    chance that the starter's five-card row (Cairn, Grain, Chisel, Swing Through, Drive Home) is drawn together.
  - A raisable card also shares the ore. With a second Pick, the Wall stood at tier 1.7 at Maren, against 2.3 with no
    card taken.
  - It is not that found cards arrive at slate. I probed giving a card found in Act 2 or 3 bluesilver or salt-iron. It
    moved nothing past noise: 53 against 50 for the combo draft, 38 against 38 for a second Pick.
  - Gold buys nothing, and no card can be removed, so the only way to keep the deck thin is to skip.
- **Strong option or the only thing?** For the engine's best player, it is the only thing. The draft's 20 kinds are
  noise around a deck that is already the best. That makes the game smaller than it looks.
- **The smallest change, keeping it strong.** Give the draft something the starter's row cannot do. The no-card runs
  die where Drive Home is weakest: fights of several foes (the Kept Rooms, Two Cage-Tenders, Three Wolves). Drive Home
  strikes only the front foe. A drafted card that reads the fires to its left as Drive Home does, but strikes every
  foe, would be that rival: Sledge with Drive Home's "for each fire before it". The starter stays as strong as it is,
  and a deck that drafts gets a line it cannot get by skipping. I did not measure this.

### 2. Drive Home is the game's damage, and the forge order is "Drive Home early"

- **How to play it.** Lay the raisers left (Cairn standing, then Grain and Chisel), then Swing Through, then Drive Home
  on the last free block, and raise Drive Home with the first ore.
- **How often it wins, by play.** In the owner's runs, Drive Home dealt this share of all damage (overkill counted):
  - run 1: 68%
  - run 3: 66%
  - run 4, won: 69%, with 30 kills
  - run 5, won: 72%, with 31 kills
  - run 2: 32%
  - Aldous Stowe (825 health on Hard) fell on Work 3 of run 4 to one Drive Home firing twice, for 512 and 576.
- **How often it wins, by the engine** (`claims.ts`, Hard, deterministic):
  - The starter's own row Cairn, Grain, Swing, Drive kills in one Work, with Drive Home at slate: the Stones Get Up
    (47), the Bread Store (30 and 30) and the Woken Bear (61).
  - After one raise (Drive Home to bluesilver, 3 ore, less than the first fight's seam of 4), it also kills the Ice
    Cave (112) and the Great Tor (143) in one Work.
  - In the Salt, with Drive Home at salt-iron, the five-block starter row kills these in one Work: the Shell-Beast,
    Watch on the Shelf, Shell and Eel, and the Sea Serpent (248). It leaves Maren at 27 of 413.
- **By simulation** (strong player, no card, dev[0..200)):

  | forge order | win % | stalled | paired against Drive first |
  |---|---|---|---|
  | Drive Home first (the baseline) | 64 | | |
  | Chisel first | 65.5 | | 8 gained, 5 lost |
  | Mattock and Picks first, Drive Home fourth | 64 | | |
  | the module's own order (Mattock first, Drive Home after every ranked card) | 52 | | p=0.006 |
  | Wall first | 16.5 | 124 | |
  | Drive Home last | 2 | 138 | |

  With Drive Home last, the player can no longer finish the Kept Rooms (finding 9 says why it stalls, not loses).
- **What in the rules makes it so.** Drive Home hits for M at its tier, times one plus every fire before it this
  Work. The tiers gained to its left stack, with no top, and also raise M. Swing Through fires it twice, and the
  second fire counts the first. So its damage grows with the square of the row's length. Every other edge grows with
  its length.
- **Strong option or the only thing?** The only one. Next to Drive Home, the spikes did 6% or less of the owner's
  damage, and they sink the engine's player (finding 1).
- **The smallest change.** Keep Drive Home. Rank it first in the forge's offers (`forge.ts` FORGE_ORDER, where it is
  unranked today). Then give one card per archetype the same "fires before it" reading (finding 1's Sledge; a spike
  whose number grows by the fires before it, not by one a Work).

### 3. Hard's Rubble is most of Hard for this strategy

- **The numbers** (strong player, no card, dev[0..200)):
  - Hard: 64%.
  - Hard without its Rubble: 84.5%, with 54 runs gained and 13 lost (p<0.001). The only change is the card itself: I
    checked the deck.
  - Regular: 91%.
  - So Rubble costs 20.5 points, and the rest of Hard costs 6.5 together: elites and bosses at 110%, a heal of 12 for
    18, three quarters of the missing health after a boss.
- **What in the rules makes it so.** The winning deck is 10 cards that need five of themselves in one hand. One dead
  card in 11 is a large share of every hand. A first hand with Rubble in it lost 16 of 110 Two Cage-Tenders fights; a
  first hand without it lost 0 of 41.
- **Strong option or the only thing?** Hard does change the result. I did not test whether it changes the strategy:
  every Hard and Regular number here is the same no-card, Drive-first player.
- **The smallest change.** None is needed for the owner's "a strong player beats Hard": the engine's player wins 64%,
  and the owner won 2 of his 5 runs. If Hard should bite a drafting deck as hard as a thin one, Rubble's cost could be
  per card in the deck, not one card.

### 4. Act 1 is a walkover after one raise, except where wolves come in packs

- **The lookers' claim**, "after one forge raise every Act 1 fight on Hard ends in one to three Works":
  - **By the engine:** true for every single-foe fight (finding 2's rows).
  - **By simulation** (strong player, no card, Hard, dev[0..200)): Act 1 was cleared in 96% of runs. The share of each
    fight won in three Works or fewer:

    | fight | won in 1 to 3 Works | mean Works |
    |---|---|---|
    | the Stones Get Up | 97% | 1.7 |
    | the Woken Bear | 96% | 1.9 |
    | the Bread Store | 78% | 2.8 |
    | the Ice Cave | 76% | 2.9 |
    | the Great Tor | 63% | 3.8 |
    | Three Wolves | 32% | 5.0 |
    | Wolves at the Fold | 17% | 6.1 |

  - **By the owner's play:** his two won runs took 2 to 4 Works in every Act 1 fight but one Ice Cave (7).
- **Swing Through then Pail of Daylight** (the lookers' Three Wolves): confirmed by the engine. The Pail fires twice for
  10 to every night thing, at any tier, and each wolf has 20 health. That row clears Three Wolves on Work 1 and no other
  fight. In Wolves at the Fold the third wolf still comes in. A Pail in the deck costs the no-card player 14.5 points
  over the run (49.5%, p<0.001).
- **What in the rules makes it so.** The Fell's foes are sized for a slate row (finding 2's arithmetic). A single foe
  cannot survive a raised Drive Home. The wolves survive longer because Drive Home strikes only the front, a wolf struck
  in the open snaps back, and the first fight's wave brings a third wolf.
- **Verdict.** This is what the owner asked for (5.23: Act 1 is easy for one who knows the game). The multi-wolf fights
  are the only Act 1 fights where order still matters.

### 5. The last boss is decided before it starts

- **The numbers.** Every run that reached Aldous Stowe held all four pieces of the kit: 281 Stowe fights across the
  no-card and Drive-draft runs, dev[0..200). He cost 4.6 health on average and killed 18 of them (no-card player:
  2.7). The fights before him are far harder (no-card player):
  - the Kept Rooms: 21.6 health, 24 deaths in 174
  - Two Cage-Tenders: 21.1 health, 16 deaths in 150
  - the owner: 0 health at Stowe in both his wins
- **What in the rules makes it so.** The Noon Hall's four lead days are exactly its four kit fights (`acts.ts`; the
  stand-in for the unbuilt run layer). So every Stowe fight is the weakest Stowe: no first blow, no call, no mend, and
  no Guard while lit.
- **The smallest change.** Give the Hall more leads than lead days, so that a piece of the kit is a choice. That
  belongs to the run layer that is still to be built.

### 6. Noise is a real price, and the act's count carried between fights is nearly free

- **The numbers** (strong player, no card, dev[0..200), paired against the noise as built, 64%):

  | the noise | win % | gained | lost | p |
  |---|---|---|---|---|
  | silent digging | 80 | 38 | 6 | <0.001 |
  | every noise a mark | 17.5 | 3 | 96 | <0.001 |
  | no carry between fights (`actStep` off) | 67 | 18 | 12 | 0.36 |
  | no marks at all | 56 | | | |

  No marks at all is the outlier: 40 of its runs stall at the Kept Rooms (finding 9).
- **"Digs on a winning turn are free."** In the fight, they are. A dig's arrival comes in at least two turns after its
  Work, and a cleared room cancels it. The owner dug 38% of his ore in the last two Works of fights he won, and 5% in the
  winning Work (316 ore in 64 won fights, all five runs). What still bills them is the act's count, and switching the count off
  gained 3 points, within seed noise.
- **What in the rules makes it so.** A dig's noise is billed in the same fight, 1 to 2 turns later, as an arrival of
  that fight's level. The act's count adds a level only per 12 noise, and its told arrival needs two more turns.
- **Verdict.** Noise neither never matters nor always kills: it takes 16 points off the best plan, which is a price
  paid on purpose. The carry between fights is the part that does nothing for a strong player. If it is meant to
  bite, the smallest change is a lower `actStep` (12 today). I did not measure one.

### 7. The forge raising two cards in one visit changes nothing

- **The numbers.** In 23% (Act 1), 36% (Act 2) and 23% (Act 3) of visits with a raise, the no-card player raised two
  cards (dev[0..200)). One raise per visit gives 63.5% against 64%: 4 runs gained and 5 lost.
- **Verdict.** Ore buys the same raises either way, one fight later. Ask `T7-forge-one-piece` would change the forge's
  screen, not the balance.

### 8. The first hand decides how much the Tor costs, not whether it falls

- **The strong player** (no card, dev[0..200)):
  - The Great Tor with a Wall in the first hand: 13.0 health lost (137 fights). Without one: 30.8 (56).
  - Wolves at the Fold with a Wall in the first hand: 6.2 health and 5.3 Works (136 fights). Without one: 22.7 and
    8.0 (64).
- **The first player** (beam 60, ore price 1, the module's forge, no card, dev[0..400)):
  - The Great Tor: 2 deaths of 276 with a Wall in the first hand, 7 of 119 without.
  - Wolves at the Fold with Drive Home in the first hand: 2.3 health and 3.4 Works. Without it: 10.8 and 6.3.
  - Maren's deaths do not move with any first-hand card: about 75% of the fights either way. The deck decides her.
- **What in the rules makes it so.** The first hand draws two built things first. A Wall laid left of the hits turns
  every snap, and the Tor snaps.

### 9. The engine's best player is paid not to win behind a strong wall (a self-evaluation fault)

- **What I saw.** In some runs where the Drystone Wall was raised early, or a second Wall or Cairn taken, the strong
  player stalled. It sat at full health behind a roots-metal wall and laid nothing for 60 Works or more:

  | policy | stalled runs of 200 |
  |---|---|
  | Wall raised first | 124 |
  | Drive Home raised last | 138 |
  | second Cairn | 81 |
  | second Wall | 24 |

- **Why, traced** (`trace-stall.ts`, seed 1000024, Wall first, the Kept Rooms, Work 21). The hand held Drive Home at
  salt-iron, Grain, Chisel and Swing Through, with 4 blocks free, and the player laid nothing. The course's leaf value
  (`value.ts` `courseValue`) counts what stands for the turns the fight has left, from the foes' health:
  - an empty row was worth 561
  - a row dealing 24 was worth 539, because damage shortens the fight that the wall is paid for
  - a won fight keeps only the ore, so the 561 is lost
- **What it means.** A human just attacks. Read any wall-heavy number in these tables as somewhere between "won" and
  "won or stalled". This is a harness gate: by 5.11 the self-evaluation has to find what a strong human finds, and this
  leaf steers away from the line the owner wins with.
- **Walls alone make no fight unlosable** (`walls.ts`, Hard, seed 1). With two walls laid on Work 1 and nothing after,
  Wren dies in every Act 2 and Act 3 fight within 2 to 15 Works, even at roots-metal. Only the Tor and the Ice Cave
  hold for 30 Works, and only behind roots-metal walls, which an Act 1 deck cannot have.

### 10. The spikes are not sunk by their act bill alone

- **The numbers** (dev[0..200)). One spike taken, against 64% for no card:
  - Temper: 11%, and 16% with the act's count switched off.
  - Light the Room: 7.5%, then 12.5% with the count off, and 28% with no noise at all.
  - Struck Lode: 3.5%. Most of these runs die at Maren (59) and the Sea Serpent (35).
- **Why.** The leaf prices the arrivals of this fight only, so the player rings freely, but removing the bill
  recovers only part. A spike takes a block for the fight and grows by one a Work, while a raised Drive Home grows
  with the square of the row.
- **Verdict.** For this player, every archetype's spike is a trap. The owner used them, and they did 6% or less of
  his damage. Finding 2 names the change.

## What I did not measure

- **A human-strength drafting player.** The strong player cannot play the owner's own picks: 1% (finding 1). The leaf
  undervalues digging (ore price), stalls behind walls (finding 9) and does not price the act's noise. So "no card"
  being best is measured on the engine's player and backed by the owner's skips, not proven for a human who uses
  Prop and walls well. He won 2 of 2 after learning the game, with about ten cards.
- **The rival changes I suggest:** a Sledge that reads fires, spikes that grow by fires, Drive Home ranked first in
  the forge, a lower `actStep`, more Hall leads than lead days.
- **Whether Hard changes what a strong player does.** I measured Regular only for the no-card player.
- **A random-draft population** for card-by-card pick and win rates. The paired single-card table (finding 1) and the
  owner's pick table stand in for it.
- **How the light lifts hidden intents.** That is another part of the read.

## How long each took

Hard runs on two worker threads, under a load average of 10 to 30 on the shared machine:

| batch | policies | wall time |
|---|---|---|
| base beams | 3 at 400 runs | 11 to 38 s each |
| beam 120 | 200 runs | 282 s |
| E1 (`e1-single-cards.sh`) | 23 at 300 runs | 16.6 min |
| E0 (`e0-player.sh`) | 7 at 200 runs | 11.4 min |
| e-strong (`e-strong.sh`) | 34 | 68.7 min |
| e-follow (`e-follow.sh`) | 21 | 8.3 min |

In e-strong I stopped two processes I had started, by their own ids: the Prop and Cairn policies, stuck in stalls
before the stall cap existed. Both were re-run in e-follow.

The owner's runs replay in 6 s. `claims.ts` and `walls.ts` take under a second each.
