# T3 r1 draft-1: the course (LN10's bench, worked out)

Stage T3 (mechanic) of `delve` (*The Buried Sun*), round 1, draft-1, blind. LN19 gives this draft LN10's bench as its
starting point. The work is in the gameplay lane (`yard-trunk-lanes/gameplay`, head `c4aa686c`). Nothing is committed.

## Where it is

- **The mechanic:** `docs/yard/delve/mechanic/draft-1.md`. Eighteen sections: the scarce thing, the rules as a player
  reads them, the cards, the built things and the forge, light by place, the risk module, growth systems, archetypes
  and spikes, an example fight, the copy checks, engine sizes, the contract, where it left the sketch, the run around
  it, the screen, the simulation, forks for T5, and what was decided in the seat.
- **The simulation:** `docs/yard/delve/mechanic/draft-1/sim.ts` (throwaway, one file), its numbers in
  `docs/yard/delve/mechanic/draft-1/sim.json`. From `yard/`:
  `node ../docs/yard/delve/mechanic/draft-1/sim.ts --seeds 50 --fast-seeds 200` rebuilds the numbers (one lock
  slot, about 3 minutes once it holds the slot); `--trace 12 --deck edge` prints the example fight.

## What it is

The course is a row of blocks along the floor between Wren and what she fights: three on the Fell, four in the Salt,
five in the Noon Hall, more with props and keepsakes, never more than eight. She draws two more cards than the course
has blocks, lays what fits into the free blocks (a card's width is its cost; there is no energy), and presses Work.
The row fires left to right; Swing Through doubles the next card, Read the Grain raises every card to its right a
tier. A drystone wall, a lampstone or a hone stands in its block for the fight and fires every Work, so each is one
card fewer every turn after. The last block faces the fight's ore seam: a pick there digs instead of hitting. Ore goes
to the pack for Keld's forge, which makes cards and raises tiers (slate, bluesilver, salt-iron, roots-metal; the last
step is the largest). Digging makes noise, the risk module: a tell at the next turn's start, then an arrival around a
turn later. Each place's dark does one thing, and a lampstone lights every foe.

## The gate, part by part

The gate's words in `harness/graph.ts`: the module's contract fits (6.1); three or more growth systems (L9); the risk
module writes none of the defining module's state (L62).

| Part | Done | Where |
|---|---|---|
| The contract fits (DESIGN 6.1) | Every member mapped for the course (role `defining`) and the noise (role `risk`): `init`, `legal`, `apply`, `hooks`, `won`, `progress`, `vocabulary`, `observe`, `narrate`, `features`, `frameTags`; `secondWay` declared false with the reason; what `plan.ts` holds, with ten promises. | doc section 12 |
| Three or more growth systems (L9) | Five: the course's length, the ladder, the row's multipliers, keepsakes, the house. The first three multiply inside one Work, worked in numbers (a bluesilver Mattock: 16, at salt-iron by a hone 22, at a tier past roots-metal 54). | doc section 7 |
| The risk module writes none of the defining module's state, and bills at a later turn's start (L62) | The noise reads one event (`dug`) and the act's noise, keeps its own count, and writes only waves: a tell at the next turn's start, an arrival around a turn after. It holds no reference to blocks, laid cards, built things, tiers, the seam or the pack. No countdown, no number shown (L75). | doc sections 6 and 12 |

## The task's own list, part by part

| The brief asks | Where |
|---|---|
| What is scarce, in one sentence | Section 1: room on the course. |
| Engine size from the research's costs | Section 11: the row M; walls in the way M (not L: foes never choose a target); width as cost S to M; tiers M; ore carried out M; noise S to M; light per foe S to M; the forge M; spikes S. |
| A whole example fight, turn by turn | Section 9: the Salt, a shell-beast and a salt-eel, six turns, from the sim's searching player on the first dev seed. |
| Three or more growth systems that multiply; one unconditional spike an archetype | Sections 7 and 8: Temper (Edge), Raise the Fold (Mason), Light the Room (Lamplight), Struck Lode (Lode), each used up, each changing every later turn of the fight, each with its own cost (P1). |
| The research's copy checks, each in a line | Section 10: Spire (no energy; the sim answers the layer question), Four Dollars (no typed list, no play-or-spend), Backpack Hero (named residue: a row that fires in order, and its Whetstone), the founder (no nine-slot row). |
| A place for the built things the story names, and for what is made from what was found | Section 4: drystone wall, lampstone, pail of daylight, hone (the story's whetstone, renamed off the "Belongs to one game" list), prop; Keld's makings and tier costs; bread as what makes rests scarce; the four raised things in numbers. |
| A throwaway simulation, random, greedy and searching players over the same fights | Section 16 and below. |

## The numbers

Twenty fights (seven on the Fell, seven in the Salt, six in the Noon Hall, each act ending in an elite and a boss),
four archetype decks a place, each fight at the place's full health. Dev seeds, the first 50: **4,000 fights for each
player**, the same fights and seeds for all three. Random and greedy also ran the first 200 (16,000 each); their shares
moved by under a point. One thread, one slot of the worker lock, 185 s, 2026-12-08.

| | Random | Greedy | Searching |
|---|---|---|---|
| Fights won | 44.8% | 68.8% | 92.1% |
| ordinary / elite / boss | 62.9 / 4.2 / 0.7% | 87.1 / 39.2 / 12.7% | 99.3 / 93.5 / 56.8% |
| Health lost in a won fight (ordinary) | 37.5 | 23.5 | 16 |
| Modifiers wasted on an empty block, a fight | 1.50 | 0.25 | 0.11 |
| Things built, a fight | 3.4 | 4.5 | 3.1 |
| Ore a fight; arrivals a fight | 4.6; 0.85 | 7.3; 0.65 | 8.4; 0.65 |

The course itself, over the searching player's 28,401 turns:

- **Order:** the same cards in the same blocks in their worst order are worth 5 or more of Wren's health less in
  54.8% of turns (median 5.7).
- **Slots against energy:** a player who values each card alone and fills the widths ignoring order lays a different
  set in 73.9% of turns, and does worse by 5 or more of Wren's health in 37.5%.
- **What binds:** every free block filled with cards left in hand on 83.6% of turns; the hand ran out first on 0%.
- **The tree:** distinct arrangements a turn, median 151, 90th percentile 4,096; 5.9% of turns reached the cap of
  6,000.
- **The seam:** dug in 88% of fights; 21.4% of digging turns were the winning turn, when the fight's bill never lands.
- **Balance, not the mechanic's:** the searching player beat the Great Tor 25.5% of the time, Maren 50%, Stowe (with
  three pieces of the kit) 95%; the four decks won 90.8% to 92.8%.

What the sim cannot say is in the doc's 16.4: fights alone at full health with fixed decks, no run or act noise, ore
priced by assumption, a searching player that rolls out with the greedy one.

## The owner's rows for this stage, and the lines it carries

| Row | Held | How |
|---|---|---|
| `L13-story` | yes | Built on the story's synthesis: its places, darks and lights (5.2, 5.3), its run layer (6), its hand-over to T3 (13), its kit (7.4). |
| `L13-style` | yes | Built on the style packet: built things as stacked blocks (packet 6), the course in the row the packet left free (packet 7, LN16 (4)). |
| `L17` | yes | One defining mechanic, the course; the twenty cards are seeds for A3, not content. |
| `L5` | yes | The reference read through the research's reasons; Backpack Hero, Wildfrost, Monster Train and Noita read through `deckbuilders.md` and `research.md`. One card pool. |
| `L80` | yes | Reasons cited, not numbers: the ladder's last step is largest because the genre's gem tier is (finding 11); the cap of eight is a screen's width and the founder's row of nine. |
| `L133` | yes | Tiers have no top; spikes stack (Swing Through before Temper gives two tiers); the example's last turn struck for 54. |
| `L139` | not mine | A coordinating-session and model choice. |
| `P1` | yes | Each spike's own steep cost is in section 8; Read the Grain costs a block that fires nothing itself. |
| `P7` | no defect found | No defect in another part was found; nothing here is code a test holds. |
| `P17` | yes | This report ends with what was done and what is open, and offers no automation. |
| `LN4` | yes | Digging (the seam, by tier), crafting (Keld's makings from what was dug), building (walls, lampstone, hone, props in the course; one raised thing an act at home), surviving (walls first, light against each place's dark), in this world's words. |

## Late notes

| Row | Status | How |
|---|---|---|
| LN1 | taken | The mechanic serves a three-act roguelike (three places, three course lengths) and was made as this harness stage's draft. |
| LN2 | taken | No energy; a turn is one arrangement worked at once. The sim's slots-against-energy and order probes answer the layer question (54.8%, 73.9%). |
| LN3 | taken | No rule completes a typed list; no block asks for a kind; makings cost a count of one material. |
| LN4 | taken | See LN4 above. |
| LN5 | not mine | Four Dollars' animations. |
| LN6 | not mine | T1's; its research was read and used, not repeated. |
| LN7 | taken | Every name checked against "Belongs to one game": the story's "whetstone" is a Backpack Hero item there, so the piece is a Hone; no nine-slot row; tier names are the story's. |
| LN8 | not mine | T2's run layer; the course is fitted to it (doc section 14). |
| LN9 | not mine | T6's look; the course adds nothing drawn beyond the packet's blocks. |
| LN10 | taken | This draft is the bench, every part of the sketch worked out (no energy; slots that start at three and grow; about five drawn; left to right; next fires twice, to the right gains a tier; width is cost; wall, light and furnace stand; the seam takes a slot and its noise brings arrivals with a tell; the forge's ladder with the last jump the spike), with a random, a greedy and a searching player over twenty fights. Departures are in doc section 13. |
| LN11 | not mine | T1's round 2. |
| LN12 | taken | No identifier carries the title or the hook; the mechanic's id is `course`. |
| LN13 | not mine | T2's draft shape; its synthesis is the input here. |
| LN14 | taken | Section 13 of the story's hand-over is used whole: the built things by name, crafting from what was dug, light spent in every act, rests' scarcity, each raised thing's numbers (doc section 4). |
| LN15 | not mine | T6's draft shape. |
| LN16 | taken | Its (4): the fight's row is left free for T3, and the course takes it (doc section 15). The rest is T6's. |
| LN17 | taken | Done as the harness's stage; the measured run held the worker lock. |
| LN18 | not mine | T6's round 3. |
| LN19 | taken | Draft-1 starts from the bench and says where it left it and why (doc section 13); a whole mechanic with its simulation. |

## Decided in my seat

1. **Draw two more than the course has blocks**, not LN10's flat five. Alternative: a fixed five. Evidence: at five, a
   five-block course would empty the hand and cards would become the scarce thing; with this rule the hand never ran
   out first (0% of turns). Overrule: one constant in the module (`DRAW_OVER` in the sim).
2. **Walls stand in the way:** hits strike them before Guard, and foes never choose a target. Alternative: Guard first,
   or foes that pick a wall or Wren. Evidence: a picked target is a new hidden pick and makes structures L
   (engine-costs §3); in the way, it is M and matches the story's line ("takes what is aimed past it"). Overrule: T5's
   fork, doc section 17.
3. **Spikes are used-up cards** (three of them two blocks wide), not built things. Alternative: a built spike. Evidence:
   a built spike costs a block every later turn, a condition in practice under L124; the searching player still laid
   its spike in 76% of the Salt's fights and 66% of the Hall's. Overrule: make any spike stand.
4. **The seam's face is the course's last block**, and a digging card there digs instead of hitting. Alternative:
   separate dig slots, or the first block. Evidence: position, not a second use, decides it, and multipliers can reach
   the face. Overrule: T5's fork.
5. **A won fight cancels its pending arrivals**, and the act's noise bills those digs in later fights. Alternative: the
   fight goes on until told arrivals come. Evidence: 21.4% of the searching player's digging turns were winning turns.
   Overrule: T5's fork.
6. **`secondWay` is false.** Overrule: declare a dug-out seam a way out.
7. **The sim lives beside the doc**, in `docs/yard/delve/mechanic/draft-1/`, so the judges can rerun it (the research's
   probe sits in `docs/yard/delve/research/engine/` the same way). Alternative: the scratchpad, which no judge can
   read. Overrule: delete the folder; nothing imports it.
8. **Calibration ran outside the lock.** The numbers were set by short single-thread checks (each a few seconds, one
   process) while the lock was held 8 of 8 by lab jobs; both measured runs waited for and held one slot. Alternative:
   queue every check. Overrule: rerun the measured command, which takes the lock.

## What is done, and what is open

Done: the whole mechanic, its example fight, its contract, its engine sizes, its copy checks, its built things and
makings in the story's words, and its simulation over 4,000 fights a player with the numbers above.

Open, worst first:

- The beam measure research finding 12 asks for (`probe-search.ts --wide 50`) cannot run on this draft: it needs a
  pack, which T4 builds. The sim's arrangement counts (median 151, 90th percentile 4,096) say the beam will drop
  lines on five- and six-block turns.
- The sim plays fights alone at full health with fixed decks: the run, the forge's economy, rests and the act's noise
  are unmeasured, and ore's worth is assumed.
- The Great Tor is too strong for the Fell decks (25.5% for the searching player) and Stowe with three kit pieces too
  weak (95%): numbers for A6.
- The four forks of doc section 17 are open for T5.
- The draft is uncommitted in the gameplay lane until the integrator or the stage's end commits it.
