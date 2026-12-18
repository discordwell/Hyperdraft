# A3 r1 p1: P-dread, the Dread's cards and Creeped Out

Seat `author-6-p-dread`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`, part P-dread of the contract
(`run/results/A3/r1/p1/contract.md`). Lane: the gameplay lane of beast (branch `yard/beast/A3`, head `be1a998f6`),
uncommitted for the stage's end. Notes: `run/notes/A3-r1p1-author-6-p-dread.md`. Scratch: `pnpm yard stage scratch A3
--game beast --round r1 --part p1 --seat author-6-p-dread` (the probes `fire.ts` and `probe.ts`, the fire census and
each check's verdict).

Paths written, all the part's: `yard/games/beast/mechanics/cage/pool/dread.ts`,
`yard/games/beast/mechanics/cage/ops/dread.ts`, `yard/games/beast/test/pool/dread.test.ts`.

## 1. What was done

- **The cards** (`pool/dread.ts`): the fourteen of synthesis 5.6 at the skeleton's shape, with the synthesis's numbers
  and the fixer's F2 floors (Ghost Story, Contagious, Double Feature). All fourteen are new.
- **Creeped Out** (`ops/dread.ts`), the cage's mark on a thing:
  - Stacks are kept by thing and by the card that gave each one.
  - **The landing.** With his first card each turn, at that card's `beforeLoud` point, every loose thing takes its
    Creeped Out as Fright. This is before the card's noise and its run-in, so promise 3 stands.
  - Each stack is credited to the card that gave it, through `loseNerveFrom` (LN115). The engine test reads the
    chassis's `hp` event and finds Under the Bed's uid on it.
  - Fright past the nerve is panic, as the cage's own Fright is. Night Light drops it. Found Footage moves it to the
    loose thing with the least nerve left.
  - The cage's `frightened` point hears each landing.
  - **Duration.** Stacks stay until the thing is shut in. A door drops the stacks of what it shut in. A burst halves the
    whole stack, rounded down, and the cards' parts add up to that half (LN152, LN154).
  - **When it is due.** The landing is due at a turn's start only where a loose thing holds a stack or Overnight
    Challenge is down. So a turn with nothing to land writes nothing. A used-up card the cage dry-plays
    (`spentForNothing`) is refused as before.
  - **Reading the state.** A point that only reads the family's state never makes it (`peek`).
- **The fourteen words**, each with its act, its words and its worth: `creep`, `creepLoose`, `creepOthers`,
  `doubleCreep`, `haunt`, `tickNow`, `scareByCreep`, `creepByFright`, `blockByCreep`, `copyCreep`, `contagion`,
  `creepOnDoor`, `doubleTick` and `creepLooseByNoise` (Ringing Ears, P-volume's card).
  - Every power keeps one entry for each copy, with the card that laid it. So copies add (F4), and Double Feature's
    landing is credited to it.
  - A share is the one the words say: Ringing Ears' third is a third, rounded down.
  - A reader that reads nothing says so (`dread:none`, `dread:quiet`).
  - Each event has its line ("Creeped Out lands on Hall Moth 1: 4 Fright.").
  - A trophy names itself where it changes a number (Bedtime Story, Creepy Doll, Glow Stick, Blackout Curtains, Found
    Footage, Night Light).
- **The six trophies:** Creepy Doll (init), Bedtime Story (each give), Glow Stick (a burst), Night Light, Blackout
  Curtains and Found Footage (the landing; Found Footage's price at `push`). Their words come from their numbers
  (`DREAD_TROPHY`), and each has a worth a fight.
- **The count** `creeped`, on each thing, with mechanic "the cage":
  - Its sentence: "My creepy cards put it on, some as a door shuts, and it stays until the thing is shut in. With my
    first card each turn it frightens the thing that much again. A burst halves it."
  - The chip's words are exported as `CREEPED_TIP`, beside `creepOf` (ask `A3-creeped-count`).
- **Grows with:**
  - "its Creeped Out": Night Terrors, Boo!, Across the Hall, Contagious.
  - "Creeped Out on what is loose": Lights Flicker, Under the Covers, Double Feature.
  - "Fright on what is loose": Ghost Story.
  - "the big noise this turn": Ringing Ears.
- **Worth:**
  - Every Dread card is worth more than 0 at both faces.
  - At a search's leaf, a stack is worth its next two landings, as far as the nerve left. Fright the next landing puts
    past a nerve costs half a bar a point (`SHORT`), as panic before his hand is played. Night Light, and Found Footage
    with another thing loose, take that cost away (section 2).
- **Tests** (`test/pool/dread.test.ts`, 50 `it`s, 70 tests with the loops; all pass):
  - the contract's checks;
  - each word played on a fake room;
  - the landing credited by card, and promise 3 with the landing;
  - the burst's half, exact across cards;
  - a turn with nothing to land writing nothing;
  - each trophy;
  - a real fight of the fixture (the landing through the engine's hooks, its credit, the count's reading);
  - the leaf's prices, each card's words at both faces, every event's line, and each card's and trophy's worth;
  - the route's spike as synthesis 8.3 works it: 8 on turn 1, 22 on turn 2, 23 landed with turn 3's first card, then
    Lights Flicker for (23 + 1) × 3 + 1 (L124);
  - three positions where the measuring player aims Boo!, Night Terrors and Across the Hall at the Creeped Out thing
    (P6).
- **Fired in play** (scratch `fire.ts`, the measuring player, Hard, the starter less a Surprise! plus the Dread's
  fourteen, seven rooms, three seeds each):
  - Every one of the fourteen was played: Under the Bed 8, Cold Spot 5, Look Behind You 4, Overnight Challenge 8,
    Night Terrors 7, Lights Flicker 4, Boo! 3, Ghost Story 6, Monster in the Vents 7, Under the Covers 12, Across the
    Hall 9, Contagious 8, Nightmare Fuel 9, Double Feature 7.
  - With the six trophies held, each told its event: Bedtime Story, Found Footage, Night Light, Glow Stick, the landing
    and the halving. Blackout Curtains told none there, for the player did not play Monster in the Vents in that run;
    the scratch fire census below fired it.
  - The fire census in scratch (400 encounters and 40 runs a policy, 40 T2 runs) played Under the Bed, Cold Spot and
    Under the Covers in whole runs, and fired Creepy Doll, Night Light and Blackout Curtains. The pool is 122 cards,
    and P-giveaway's Empty the Warehouse threw in many encounters (section 4). The whole census is the integrator's.
- **Checks run in the lane:**
  - Pass: `mechanic.contract`, `engine.text-from-data`, `engine.player-text-words`, `content.card-words` (the longest
    Dread face, Overnight Challenge's better, is 34 words), `mechanic.scales`, `research.names-list`,
    `research.entries-list`, `content.owner-numbers`, `engine.promise-examples`.
  - Fault: `mechanic.scales-said` faults Contagious and Ringing Ears (section 4, item 1).
  - Did not run: `page.look-alike` and `content.core-share` threw on Empty the Warehouse.
- **The whole beast suite** with this part's files swapped for the contract's stubs, and with them in place: no
  failure names a Dread card, and this part adds none. It clears the Dread's rows of other suites, for example
  "Winner Takes All puts Creeped Out on the room" and promise 17's.
- **Art handoff** written again (`yard/runs/beast/art-handoff.md` in the lane).
  - This part's change list: added `card.beast_under_bed`, `card.beast_cold_spot`, `card.beast_look_behind`,
    `card.beast_overnight`, `card.beast_night_terrors`, `card.beast_flicker`, `card.beast_boo`,
    `card.beast_ghost_story`, `card.beast_monster_vents`, `card.beast_under_covers`, `card.beast_across_hall`,
    `card.beast_contagious`, `card.beast_nightmare_fuel`, `card.beast_double_feature`.
  - An earlier part's run of the handoff took them in: this run lists 0 added since that run, and all fourteen keys
    are in it.
- **Asks filed** to graphics:
  - one a card, each for its picture and its animation: `A3-card-under-bed`, `A3-card-cold-spot`,
    `A3-card-look-behind`, `A3-card-overnight`, `A3-card-night-terrors`, `A3-card-flicker`, `A3-card-boo`,
    `A3-card-ghost-story`, `A3-card-monster-vents`, `A3-card-under-covers`, `A3-card-across-hall`,
    `A3-card-contagious`, `A3-card-nightmare-fuel`, `A3-card-double-feature`;
  - `A3-creeped-count`: the mark's glyph and chip with its number (TT-0.6).

## 2. Readings, each with its theory

All are scratch readings: the measuring player, Hard, 56 fights (7 rooms × 8 seeds) unless named. Health lost is a
fight's mean.

| Deck | Trophy | Health lost | Turns | Theory, and its test |
|---|---|---|---|---|
| starter + all 14 Dread | none | 27.6, then 26.1 | | The leaf did not price the panic a stack past a nerve makes, so the search stacked things past their nerve for nothing. With the panic priced, 26.1. Kept, with its test. |
| same | Found Footage | 33.6 | | Its price is the cause: price 0 gives 27.5, price 1 gives 30.7, price 2 gives 33.6. Spilling to the most nerve left changes nothing (33.8). The spill is about neutral, and the price costs about 6 health a fight. |
| same | Bedtime Story | 28.9 | | More stacks put more Fright past the nerve, which is panic. Under Night Light it is level (25.5 against 24.7). In the route deck of six it pays: 20.0 against 20.9. The fourteen-card deck saturates. |
| same | Night Light | 24.7 | | No panic from the landing. |
| route deck of six (F8) on the boss, the Eyes and the pair | none | 30.8 | 2.72 | Ends hard fights fastest. Its health price is the landing running things in before the hand is played (synthesis 8.3's price: "the Dread holds bars and Duck"). |
| six Surprise! in its place | none | 30.2 | 3.11 | The Dread's deck is level in health with plain scares and ends fights sooner. |
| six plain finds (Jump Scare, Lights Out, Steel Bars, Take Cover, Bump in the Night, Encore) | none | 14.9 | 3.17 | Take Cover and Steel Bars carry the defence (LN253). The census reads each card's worth paired by seed. |

## 3. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The landing is due only where there is something to land (a loose thing with a stack, or Overnight down) | due every turn | Due every turn, the first card's dry play flips the flag. `spentForNothing` then reads a used-up card that does nothing as doing something, so the cage stops refusing it. The planted `due = true` fails two regression tests. | set `due` true in `at.turnStart` and change `spentForNothing` to ignore it |
| Bedtime Story adds 1 to every give, the trophies' own (Creepy Doll, Glow Stick) and Overnight's among them | only cards' gives | Its words: "Each time you give a thing Creeped Out, it gets 1 more." One rule for every give. | test `by` in `give` |
| Night Light and Found Footage act on every landing, Lights Flicker's too. Blackout Curtains and Double Feature act on the turn's landing only. | apply all four to both | Lights Flicker's words say its own share ("three times over") with no multiplier. The two trophies' words name what lands past the nerve, whichever card it lands with. | move the multipliers into `land` |
| Found Footage's spill goes on past each thing it brings to its nerve, and panics on the first thing only when no other loose thing has nerve left | stop at one | "goes on to the loose thing with the least nerve left": the rest goes on the same way | cap `spill` at one step |
| Night Terrors' added stacks, Overnight's gives and Contagious' copies are credited to the card that made them | credit the original makers | LN115: the strength measure credits the card that did the work | change the source in `apply` and `ran` |
| The trophies' numbers stay in `ops/dread.ts` (`DREAD_TROPHY`), read by rule, words and worth | `CageTuning` keys or the relic's `mech` | `tuning.ts` and `types.ts` are not this part's; the contract added no keys | move them to `CageTuning` and read them through `cageTuning` |
| The count claims raised by card and by the turn (Nightmare Fuel's door, Glow Stick's burst), lowered by card (Lights Flicker) and by the turn (a burst) | raised by card only | Both are rules of the pack. The sentence names the door. | drop "turn" from `raisedBy` and the door from the sentence |
| The leaf prices the next landing's Fright past a nerve as panic at half a bar a point | price no panic | 27.6 → 26.1 health a fight (section 2) | drop the `SHORT` term |
| The worth's fight (turns 3, loose 1.5, doors 2, bursts 0.3, hit 5) copies value.ts `A_FIGHT`'s numbers | import them | `A_FIGHT` is not exported, and value.ts is P-rules' (P-volume chose the same) | export `A_FIGHT` and read it |
| Found Footage keeps its price of 2 | retune it now | It is a boss trophy, not offered until A4 writes the acts (the contract's open item 4). The cause is found and tested, and the retune is that stage's measure. | set `footagePush` lower, or give the spill more |
| `T5-second-route` left open | answer or decline it | It closes on the joined pool's reading; the contract left it to this stage's integrator | answer it once the joined pool is measured |

## 4. Open, worst first

1. **`mechanic.scales-said` faults Contagious and Ringing Ears** (a gate check, though not in A3's list).
   - Contagious says "copies all its Creeped Out". The plan's words for "its Creeped Out" have no "all".
   - Ringing Ears says "a third of the big noise this turn". The plan's words for "the big noise this turn" accept only
     "for each point of big noise". Going Live (P-show) has the same fault.
   - The better faces' "three quarters of its Creeped Out" (Across the Hall) and "three quarters of its Fright" (Ghost
     Story) miss the plan's "three quarters its". The check passes on the base faces.
   - For the integrator, in `bible/plan.ts` `SCALES_SAID`:
     - "its Creeped Out": `/\b(?:double|twice|half|all|three quarters of|a third of|a quarter of|three times) its Creeped Out\b/i`
     - "Fright on what is loose": `three quarters of` in place of `three quarters`
     - "the big noise this turn": also accept `/\b(?:half|a third of|a quarter of|three quarters of) the big noise this turn\b/i`
2. **Found Footage loses health as built** (section 2): its price of 2 push on every Creeped Out thing in the cage
   costs about 6 health a fight, and the spill is about neutral. It is not offered until A4. The stage that offers it
   gives it a cheaper price or a larger spill, and the census reads it (LN85, P1).
3. **The Dread's price in health** (section 2). The route deck ends hard fights fastest, and it loses as much health
   as six Surprise!. The census and growth measures read it on the joined pool, with the six census decks (P-rules,
   F8). The deck there holds no Take Cover, which synthesis 8.3's Act 2 deck does.
4. **Words and views in other parts' paths:**
   - **Fright's sentence** (`mechanics/cage/counts.ts`, P-rules') should gain the landing, as synthesis 9.1 asks: "My
     scares, my noise and Creeped Out fill it."
   - **A rule entry** for Creeped Out in `words.ts` `CAGE_RULES`.
   - **The view's chip** (P-rules', from `creepOf` and `CREEPED_TIP`), and its glyph (ask `A3-creeped-count`).
   - **Never Seen This Before's list** (TT-0.4) reads `creepOf`.
5. **The whole-pack fire census, `page.look-alike` and `content.core-share` throw** when Empty the Warehouse is played
   (P-giveaway's `giveAll`: "removeFromHand: card N is still resolving"). That is P-giveaway's and the
   integrator's. Until it is mended, the bands that read play (fire census, counts, core share) read nothing for the
   Dread either.

## 5. Left

- The Dread's census deck and every measure on the joined pool: routes, census, growth, pool-seen, fights end, spike
  proved, counts explained. They are the integrator's, and so is `T5-second-route`.
- `plan.unfired` for Found Footage (a boss trophy, not offered until A4): the integrator.
- The fourteen cards' pictures and animations, and the mark's chip: the asks to graphics.

## 6. Late notes

131 rows (LN6 to LN416, S1-Q1, S1-Q2), read at the start, at each append to the notes and before this report. None
came while this seat worked. The result lists every row.
