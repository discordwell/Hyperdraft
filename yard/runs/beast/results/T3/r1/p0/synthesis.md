# T3 r1 p0 synthesis: the pen

Stage T3 (mechanic) of `beast` (*Everybody Back In*), round 1, the synthesis, 2026-12-10. The work is in the gameplay
lane's checkout (branch `yard/beast/T3`), uncommitted:

- `docs/yard/beast/mechanic/synthesis.md`: the mechanic, decided. Section numbers below are its sections.
- `docs/yard/beast/mechanic/synthesis/`: the simulation (`sim.py`, `show.py`), its two result files (dev and confirm
  seeds), one printed reading for each rule tried the other way (`cmp-*.txt`), and the example fight.
- Five asks in `run/asks.jsonl` (below). Nothing else was written.

## The mechanic in six lines

- No energy. Every card is **Loud** by a number, and that number is Fright on every loose thing. Quiet is what is
  scarce (draft-3's price).
- Whatever is frightened to its nerve runs into the one open **pen** at the press. The pen holds while its bars cover
  the strain of everything in it, or it **bursts** (draft-1's pen).
- The end-turn payload is the door: **shut** (everything in a pen that holds is caught as one cell) or **held** (they
  lose their move, frighten the loose ones, and rattle the bars by their class).
- Nothing is killed. A thing has nerve, a bar that Fright fills. Under the engine the nerve left is the chassis's
  health, so the bar, the leaf and the scaling measure read it as built.
- **The hundred days** (LN7, as given, dated; the hundred has not moved): a day for each bar rattled away and from day
  cards; at a hundred the door locks on whatever is behind it. The no-clock variant is beside it.
- **Dares** are the risk module: a strong card with a bet on it, paid in prize money when won, billed in health a turn
  later when lost, owed in the next fight if the room clears first.

## The gate, part by part

The gate's words are T3's in `yard/harness/graph.ts`. No check is registered; this is where each part is.

1. **The module's contract fits (6.1; `X4-contract.md`).** Section 11 maps `pen` (defining) and `dare` (risk) member
   by member onto the contract: the payload of two settings with its menu, names, read and forecast; `init` ordering
   the first hand; `run.close` filing cells and paying them; `turnStart` and `turnEnd`; `enemyOp` for the Porter, a
   guard and the Hall Monitor; `intentHidden`; `progress`; `value`; `scales`. It needs three things core lacks, each
   small and each filed as an ask (11.4): a "caged" defeat, a say at zero health, and the `mech` operation in the card
   slot. Section 12 sizes the whole: core S, the modules M and S, the client M.
2. **Three or more growth systems (L9).** Section 6 has four, all of the run: the deck, Ruth's pages, trophies, the
   block. Counts inside a fight are not listed as growth systems.
3. **The risk module writes none of the defining module's state (L62).** Sections 5 and 11.3. `dare` keeps its own
   list, reads only the turn and the pen's public `shut` events, bills a hit on the Beast and pays prize money. A dare
   card carries two modules' data and each fires its own part. The test: `pen`'s JSON byte-equal across every `dare`
   member, and a planted write stopped by the engine's comparison (promise 18).

## What the brief asked for, and where it is

| Asked | Where |
|---|---|
| The contract, the two modules apart | Section 11 |
| The growth systems | Section 6 |
| The routes: each scaler, what the player arranges, more than one, none that reaches its height beside any cards | Section 7.1 (three routes: the pot, the hundred days, Hype) and 7.2 (each read alone, with partners, among random cards, and its partners without it) |
| The example fight, as decided | Section 9 |
| What the next stage builds first, and a test for each promise | Section 19: the order of the build, 21 promises each with its proof, 13 deliberate breaks |
| The plan, in a section of its own | Section 20: the modules, the promises, the forks (section 15 holds the eight), the growth systems, the routes, the risk resource, the statuses, and what a check counts |
| What was taken from each draft and dropped | Section 17 |
| Where the judges disagree, the decision, how to overrule | Section 18 (eleven rows) |

## What the simulation says

`synthesis/sim.py`, one process. Dev seeds, with the confirm seeds in brackets. 320 fights a player (8 Act 1 fights,
40 seeds), and the act played in order with health carried on 20 seeds. The starter deck.

| | Random | Plays everything | Greedy (one ply) | Search |
|---|---|---|---|---|
| Fights won | 28.1% (24.4%) | 69.4% (65.6%) | 96.9% (95.6%) | 100% (99.7%) |
| Health lost in a won fight | 33.0 (30.6) | 18.4 (17.3) | 18.2 (17.9) | 11.5 (12.0) |
| Acts cleared, of 20 | 0 (0) | 0 (0) | 2 (4) | 20 (19) |

- **A turn holds a choice.** The searching player keeps a card in hand on 64% of its turns with every card free, and
  holds the door on 36% of the turns something is in the pen.
- **Three routes go off, each only with its partners.** In the measure's shape (`routes.stress`, `routes.windows`
  and `routes.line`, read from `targets.ts`): the pot 9.12 [8.05, 10.01] with partners and 1.02 alone; the hundred
  days 2.89 [2.64, 3.15] and 0.97; Hype 3.17 [3.06, 3.27] and 1.05. Among random cards 0.91, 1.20 and 1.24. All
  three clear the line with partners and none clears it any other way. Confirm seeds: 10.1, 3.40, 3.36.
- **The full-house cards are not a route** (0.92): a count the room bounds cannot grow from turn to turn.
- **Each rule decided against a draft or a judge was read both ways** (section 14.4): the burst, the Safe thing's
  rattle, Megaphone, the variant, the full-house count, the strain.

## What I took and dropped, in short

- **draft-1 is the base**: the pen, the burst, held or shut, the scarecrow, the class as strain and rattle, the
  hundred-day lock, the pot, dares, a cell that pays the square of its head count. Dropped: its energy, the free hold
  of a Safe thing, days given for waiting, trophies that hand over a count, lockdown as a route, a dare's pay in cards.
- **draft-3 gives the price**: every card is loud. Also Hype and Megaphone, Shaken, its method of reading. Dropped: the
  room's doors and cage room, a thing that leaves uncaged, the lock that grows by itself, Megaphone at the nearest thing.
- **draft-2 gives the way of naming and costing**: a format beside every card, names against the wiki's titles, a
  route's cost in its own kind, a card carrying two modules' data. Dropped: Fight worn down on a bar drawn as health,
  the fresh catch (its job goes to the crowded cell and the dare's prize), ten days a fight at home, promises.
- **draft-4**: days only play adds; a forfeit nothing forgives. Dropped: its turn, "never past its line", the
  reputation, Grand Prize.
- **draft-codex**: the caged-defeat ask's wording, the first hand's quiet card, the L62 test, what the measure needs.
  Dropped: cards through the payload, the variant as the default, the run layer.

## Where the judges disagreed, in short

Rows and buildable ranked draft-2 first; bold ranked draft-3 first; all three had draft-1 second or third, and each
named the pen as the thing to lay under its first pick. I took the pen under draft-3's price. Rows wanted nothing to
have health and buildable wanted a thing's resistance to be the chassis's health: both hold, since the player sees
nerve fill and the engine keeps the nerve left in `hp`. All three judges gave the pile-in the count "gone in on this
press"; I kept "things in the pen" and stopped calling it a route, because it reads flat on both. Section 18 has each
with its evidence and how to overrule.

## Asks filed

| Ask | To | For |
|---|---|---|
| `T3-caged` | harness | a third `how`, "caged", on a defeat; a batch before one `settle` |
| `T3-zero-say` | harness | a game whose enemies are not defeated at zero health |
| `T3-card-mech` | harness | the `mech` operation in the card slot |
| `T3-routes-shape` | harness | what `pnpm discover:routes` needs to read a game whose things leave only by a module's press |
| `T3-pen-screen` | graphics | the pen on the fight's screen; the style's tin of energy has no reader |

## Late notes, as the file stood at my last read (LN6 to LN30)

| Row | Status | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. The mechanic rests on it: he lives to cage |
| LN7 | taken | Section 4: the hundred days as given, with the dated comment; the hundred unmoved; the variant beside it |
| LN8 | not mine | T2's. The Site's people are things in a fight like any other, with nets and bar cutters |
| LN9 | not mine | T1's |
| LN10 | taken | Section 3: a format beside every card, none a real video's |
| LN11 | not mine | T2's |
| LN12 | taken | (3): nothing is killed (promise 1). (1), (2): both names tools exit 0 on the document, and its names were held against the wiki's entry titles (section 16) |
| LN13 | taken | Sections 7.1, 7.2, 14.3: each route, what it asks, its reading four ways |
| LN14 | not mine | T4's. Section 11.1 gives the `scales` words for it |
| LN15 | not mine | T2's round 3 |
| LN16 | not mine | T6's. My scratch files are in my seat's own folder |
| LN17 | not mine | T6's. The mechanic keeps the play triangle as the end-turn control, saying End turn |
| LN18 | not mine | T2's |
| LN19 | taken | Section 1: the things' fear of him is how every fight is won; 2.1's old things; the scarecrow |
| LN20 | not mine | The harness's |
| LN21 | not mine | T2's |
| LN22 | not mine | T6's |
| LN23 | not mine | T6's |
| LN24 | taken | Section 2.4: the control still says what it does, and names what the press will do |
| LN25 | not mine | T6's |
| LN26 | not mine | T7's |
| LN27 | not mine | T7's |
| LN28 | not mine | T7's |
| LN29 | not mine | T7's |
| LN30 | not mine | A3's. My names were checked by hand against a T2 seat's extract; section 16 points A3 at this row |

## Decided in my seat

Each is in the document with its evidence and how to overrule it (sections 18 and 22). The ones the owner would have
been asked:

1. **No energy; a card's price is its noise.** The other choice keeps draft-1's three chalk. Section 14.4's last row.
2. **Nerve is the chassis's health under the game's word.** The other choice keeps it in the module and asks the
   harness for a larger member.
3. **Three routes, not four.** The full-house cards read flat and are plain finds.
4. **A burst leaves things at half their nerve.** Draft-1's rule can lock a fight; it is fork 2's second arm.
5. **A dare pays prize money and names its own bet.** Draft-1's pay in cards is worth 0.1 health a fight here.
6. **Megaphone works only through a card he aims.** Draft-3's rule reads higher in the lab and loses real fights.
7. **Five asks filed now**, where every draft left them to T4.

## Done and open

Done: one mechanic from the five drafts and three judges, with its contract, four growth systems, three arranged
routes, the example fight, the hundred days both ways, 21 promises with proofs, 13 breaks, 8 forks, the plan, five
asks, and a simulation on dev and confirm seeds with each changed rule read both ways.

Open, worst first:

1. The harness's measure has not read this game; the route readings are a stand-in's (`T3-routes-shape`).
2. Three core asks stand between T4 and the engine (`T3-caged`, `T3-zero-say`, `T3-card-mech`).
3. The pen is not on the fight's screen, and the style's tin of energy has nothing to show (`T3-pen-screen`).
4. The pot reads three times the next route and its deck loses more bosses than the starter. A3 sets its height.
5. Search beats greedy by little in single fights (100% against 96.9%); the gap is in health and in acts with health
   carried. T5 reads it on whole runs (forks 2 and 3).
6. A dare's prize money is counted and not priced: no shop is simulated (fork 5).
7. The hundred days as given or the variant is the owner's pick at stop 1 (fork 1).
8. Hidden intents, the Director and the Porter are directions for A4, not simulated.
9. The game's titles list is not in the lane; LN30 has A3 fill it.
