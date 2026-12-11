# T4 r1 p0 unit-3-words: the pen's words and its statement of growth

Lane `yard-trunk-lanes/harness` at `a6e4a37e2`. Nothing committed. Paths written, from the lane's root:

- `yard/games/beast/mechanics/pen/words.ts`
- `yard/games/beast/mechanics/pen/scales.ts`
- `yard/games/beast/test/words.test.ts`
- `yard/games/beast/test/scales.test.ts`

## What is built

- **`penCardOpText`**: one clause for each of `PEN_CARD_EVS`. Core makes each clause a sentence, so a card reads whole:
  "Pick a thing. Frighten it 5. Loud 1.", "Put up 6 bars. Loud 1.", "Frighten it by the pot plus 2; the pot is not
  spent.", "Put up 6 bars for each different kind in the pen.". `loud` 0 says nothing. An unknown event is said as its
  name, which `penCheck` reports.
- **Scalers and adders.** Each scaler's clause says its count in `plan.scalesSaid`'s words ("double the pot", "by the
  days on the door", "by your Hype", "for each Hype", "for each thing in the pen", "for each different kind in the
  pen"). The adders say what they add and no count ("put 5 in the pot", "chalk 7 days on the door while someone is
  behind it", "gain 3 Hype"). No card names Indoor Voice, the Biscuit Tin or the Bullhorn.
- **`penScales`**: reads the card's own pen operations at both faces through `READS` (operation to count). The eleven
  scalers of 11.1 state their counts. Every other card, junk and a bet alone state nothing.
- **`penSay(ev, n, names)` and `penTell`**: a line for every `PenEvent`, with `n` as `press.ts` emits it ("A thing runs
  into the pen, pushing 9.", "The door shuts on two.", "The pen bursts, and the two in it get out.", "Day forty.").
  `penSayIn(es, pen, ev, n, foe)` and `thingName(es, uid)` name the things for the port's `say` ("The door shuts on
  two: Chair 1 and Night Guard 3.").
- **`doorName`**: "End turn: hold the door", "End turn: shut the door on two", and "End turn: shut the door" with no
  count.
- **`penObserve` / `penView`**: shows the bars, what they hold (count-up's days included, through `holdsOf`), the push
  inside now and at the press, a burst or a lock, the days, the hundred, the pot, Hype, the powers down and the cells.
  For each thing it shows its Fright, panic, strain, what it took, its push, where it is and whether it runs in
  (frightened or for the prize). Who runs, what each pushes with and whether the pen bursts come from running `press`
  itself on a copy through a dry port. So the view follows the chain's cascade, and what the pen shows is what the
  press does. `pressRules` is unit 2's (`index.ts`).
- **`penNarrate`**: the text game's lines from the view. Its word for nerve is `words.health`.

The whole set reads in `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T4/r1/p0/unit-3-words/texts.txt`
(every card at both tiers) and `.../lines.txt` (every event line, the door's names, a narration).

## Verification

- `npx vitest run games/beast/test/words.test.ts games/beast/test/scales.test.ts`: 32 tests pass (words 20, scales
  12).
- `tsc -p games/beast`: my four files are clean. The errors left are in `test/dare.test.ts` (unit 4, in progress).
- Gates on the pack as it stands, run in the lane with `--runs` in my scratch: `mechanic.scales-said` passes with 32
  examined, and `mechanic.scales` passes with 32 examined.
- Research lists: `belongs.py check` and `entries.py check` (dir `docs/yard/beast/research`) pass on every card's words
  and every line above. `entries.py` was shown to catch a planted entry name.
- The text game on the pack (seed 7) prints the pen's lines and the press's events in a real fight.

## Tests and the breaks

- `words.test`: every kind has words at both tiers, with no empty sentence. The starter reads as section 3 says at
  both tiers. Each kind's words are its operations' clauses in order, a pick first on an aimed card. Loud appears only
  when loud, once, last. No trophy is named. An amount per a core count is worded. There is a line for every press
  event, with names. The door's names. Numbers in words. `penView` against hand-written rooms covers runners, prize,
  panic, burst, the hundred and count-up, and the chain's cascade. The view agrees with `press` on unit 1's fake room
  at three bar counts. The narration's lines. A real fight of the pack carries the view and prints it.
- `scales.test`: the 32 kinds against 11.1's table, with `plan.counts.scalers` of them scaling. Each scaler's words say
  its count at both tiers, and no adder's say one. Read as the gate reads it (`moduleData`, the words at each tier),
  `penScales` agrees. The gate's check passes on the 32 kinds and on the pack.
- Breaks, each caught by the agreement example and by `mechanic.scales-said`:
  - `break: a scaler's statement dropped` (Raise the Stakes): `mechanic.scales-missed`, on the kinds and on the pack.
  - `break: an adder worded "by the pot"` (A Prize Nobody Asked For): `mechanic.scales-missed`.
  - `break: a scaler worded as an adder` (Squeeze In): `mechanic.scales-stray`.

## For the integrator

- **Names in the narration.** `port.ts` `emit` passes no `say`, so the log says "A thing runs into the pen, pushing
  13." where it could name the thing. This one-line change in `port.ts` (unit 2's path) names it:
  `emit: (ev, n, foe) => emitMech(es, PEN, ev, n, () => penSayIn(es, pen, ev, n, foe), foe === undefined ? undefined : { foe: asUid(foe) })`.
  `pen.inside` is still full when the press emits `shut` and `locked`, so the cell is named.
- **"Shut the door on two" cannot reach the play control.** Core's `endTurn.name(payload, card)` gets no state, so
  `index.ts` calls `doorName(door, 0)` and the control says "End turn: shut the door". The head count is in the
  narration's "At the press" line. To show it on the control, either the payload carries it (`shut:2`, a contract
  change) or the harness gives `name` the state (an ask).
- `words.ts` imports `pressRules` from `index.ts`, which imports `words.ts`. The cycle uses functions only, so it loads
  in either order.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| `aimed` says "pick a thing", and the target's operations say "it" | `aimed` says nothing (the architect's brief) | Core's `effectSentences` makes an empty clause a sentence ".". The herd fixture words its `aimed` too ("single it out") | Ask the harness to drop an empty clause from a card's sentences, then return "" for `aimed` and say "frighten one thing 5" |
| A card's words follow the decided rules (`days: "held"`, `megaphone: "aimed"`) under every arm | Words that read the tuning | `cardOp.text(ev, n, said)` is given no game. Fork arms are measured by players, never read | Give `cardOp.text` the game (a harness ask) |
| "Frighten it by the pot plus 2; the pot is not spent" and "by the days on the door plus 4" | Section 3's "by 2 and by the pot" | One shape for both readers that add a number | Change the clause in `penCardOpText` |
| The view runs `press` on a copy to show who runs and whether the pen bursts | Its own copy of the run's arithmetic | One code path: the view cannot disagree with the press, the chain's cascade included | None needed |
| Things are named "Night Guard 2", numbered every time | Numbered only where two share a name | Typed actions keep the number, and the pen's lines name them the same way | `thingName` |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN40. No row came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. |
| LN7 | taken | The lock's number is shown as the tuning's hundred ("at 100 it locks by itself"), and "Day one hundred." is said in words. |
| LN8 | not mine | T2's. |
| LN9 | not mine | T1's. |
| LN10 | taken | The card names are cards.ts's. My words passed `belongs.py` and `entries.py`. |
| LN11 | not mine | T2's. |
| LN12 | taken | My words name no real person, brand or entry (research lists pass). I added no key. |
| LN13 | taken | Each route's scalers state their counts through `penScales`, so the routes measure reads them. |
| LN14 | taken | `penScales` is written with the module, and its words are held to it by `scales.test` and `mechanic.scales-said`. |
| LN15 | not mine | T2's. |
| LN16 | not mine | T6's. My scratch is my seat's own folder, and the gate runs used `--runs` there. |
| LN17 | not mine | T6's drawing. The control's words are `doorName`'s. |
| LN18 | not mine | T2's. |
| LN19 | not mine | T2's. |
| LN20 | not mine | The harness's. |
| LN21 | not mine | Unit 6's map. |
| LN22 | not mine | T6's. |
| LN23 | not mine | T6's. |
| LN24 | taken | The play control says what it does: "End turn: hold the door", "End turn: shut the door on two". |
| LN25 | not mine | T6's. |
| LN26 | not mine | T7's. |
| LN27 | not mine | T7's. |
| LN28 | not mine | T7's. |
| LN29 | not mine | T7's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T3's round 2. |
| LN32 | not mine | T3's round 3. |
| LN33 | not mine | Unit 6's map. |
| LN34 | not mine | T7's. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | taken | The words of a scare and a Loud number are the pen's own (`scare`, `loud`). The view shows panic as Fright past the nerve and the push it adds. |
| LN37 | not mine | T5's. |
| LN38 | taken | `scales` is written for every card, and the plan's `scalesSaid` is held against every card's words at every tier. |
| LN39 | not mine | Unit 6's map. |
| LN40 | not mine | T7's. |

## Done

- Built the pen's words, its narration, the door's names, its view and lines, and its statement of growth.
- 32 tests pass. The two scales gates pass on the pack. My words pass the research lists.
- Made the brief's two breaks and a third, each shown caught.

## Open, worst first

1. The play control cannot say the head count ("shut the door on two"): `endTurn.name` gets no state. This needs a
   contract or harness decision (above).
2. The narration says "a thing" until `port.ts` passes `penSayIn` as its `say` (a one-line change in unit 2's path).
3. Both power cards end "Exhaust." (core's keyword), where the rules say "used up". The pack's words or the harness
   would need to rename it.
