# T4 r1 p0 verifier: the pen and the dare, checked

The lane is `yard-trunk-lanes/harness`, branch `yard/beast/T4`, head `bb63807ae`. Paths below are from its root.
I changed nothing in the lane. Every break was made on a copy-on-write clone of the lane's `yard/` and `docs/yard/` in
my scratch folder (`yard-trunk-lanes/beast/scratch/T4/r1/p0/verifier/root`), then restored. The tree is clean.

## Verdict

The build meets the rule text on all 25 promises, and the gate passes. I made 135 deliberate breaks of the real code,
from the synthesis's rules and the owner's rows:

- The beast tests catch 109 of them. These include all 19 breaks of synthesis 19.3, each made in the real code, not
  as the builders' planted copies.
- The gate catches 1 more (`content.map-made`).
- 3 change nothing under the decided rules on this pack.
- **22 still pass every test and the gate.** They are findings 2 to 7 and 10 to 11 below.

A read of the text game found one wrong screen (finding 1). The gate's L62 probe never reaches a dare. It is filed as
an ask (finding 8).

## Checked

- `pnpm yard check --stage T4 --game beast` at `bb63807ae`: all five gates pass (`content.map-made` 500,
  `engine.promise-examples` 25, `mechanic.contract` 6, `mechanic.scales` 32, `mechanic.scales-said` 32). Both
  advisories pass. The verdicts are in my scratch folder (`runs-lane/beast/verdicts/T4.json`).
- `vitest --project game games/beast/test`: 15 files, 244 passed, 2 expected fail (`T3-map-rules`, `T4-probe-held`).
  The soak, `game.soak.test.ts`: 4 passed (96 s). `tsc -p games/beast --noEmit`: clean.
- One forks chunk (`hidden`, as decided, one dev seed) runs on the joined pack. It reads 36% of intents hidden, as the
  integrator says.
- The 32 cards' words at both tiers, against section 3 and `plan.scalesSaid`: each says what its operations do. Each
  scaler names its count, and no adder names one.
- The eight things' nerve, strain, class and hits, against 14.1 and `sim.py` `FOES`: all equal.
- The seven forks, against section 15: the same ids and arms. Each has a measure and a direction, and none of them is
  a win rate alone.
- `synthesis.md`: unit 8 only added "As built (T4)" notes. No number or rule moved.
- Where the gate's probe reaches. I planted a throw in each place. The probe's walks never take a dare, lose one or land
  a forfeit. Every held press they reach (23 of them) is inside a search leaf or a forecast, as `T4-probe-held` says.

The breaks, their results and the failing tests are in my scratch folder (`muts1.tsv`, `muts2.tsv`, `muts3.tsv`,
`muts5.tsv`, with logs `muts*.log`). The runner is `bin/mutate.py`.

## Findings for the fixer, worst first

1. **The screen hides a shut the Hall Monitor forced** (LN24; 2.8 "what the press will do"; the purpose of promise 11).
   The fixture's Hall Monitor fight has a moth held behind 39 bars. After the monitor's "Shut the Door", turn 4 shows
   `End turn: hold the door` and `At the press: nothing more runs in; the push will be 6 against 39 bars: it holds.`
   Pressing hold shuts the door: the moth is caught, and the 39 bars go with the cell.
   - `pen/words.ts` `penView` runs the press on a copy, but reports only a lock, a burst or a hold.
   - `penObserve` carries no `forcedShut`.
   - The control's own name cannot know (ask `T4-door-heads`). The pen's line can, and it is in this lane's paths.
2. **Promise 9's example does not cover the doubler.** Remove the `someoneIn` guard from `daysDouble` (`pen/index.ts`
   `applyCard`). Jump Cut then doubles days carried on an empty pen after a shut door, and every test and the gate pass
   (break `c-daysdouble-empty`). Promise 9 says "never on an empty pen", and 4.1 names Jump Cut among the day cards. The
   example plays A Week Goes By only.
3. **Ten card words from the pool are never played through a card.** The tests set the pen's state by hand. Each of
   these twelve breaks passes every test and the gate:
   - Everybody Back In lays no chain (`chain`).
   - Hold the Door sets no `still`.
   - You Haven't Heard the Prize! spends the pot, which its words say it does not, or drops its 2 (`frightByPot`).
   - Head Count ignores its cap of 3 (`drawByHeld`).
   - Mixed Company counts heads, not kinds (`barsByKinds`).
   - Squeeze In ignores the count (`barsByHeld`).
   - Day One Hundred frightens held things, or drops its raised face's 4 (`frightByDays`).
   - The Unboxing adds Hype once instead of 3 for each (`frightByHype`).
   - Never Seen Anything Like It ignores the statuses (`frightByStatuses`).
   - Raise the Stakes adds 2 where it should double (`potDouble`).
   - Under fork `megaphone`'s arm `nearest`, Megaphone fires on every pen word of a card, not once a card. T5
     measures that arm.
4. **Indoor Voice's price is not built** (7.3: "his first card each turn is quiet; his last is one louder"; L21: each
   trophy that lifts a limit keeps a price). With it, the first card is quiet and nothing costs more. Its words in
   `content/relics.ts` leave the price out, so the screen is honest, but the rule is half built. The integrator lists
   this as open item 7.
5. **A lured thing's last nerve can be dropped with no test failing.** Remove `port.loseNerve(g.uid, g.short)` from
   `press.ts` `runIn` (break `y-lured-no-nerve`). A thing the pot brings in then keeps its nerve left, and every test
   and the gate pass. 11.1 ("a thing's last nerve as the pot takes it in") and X4-contract HR-A ("a lure's last nerve
   ... `loseHp`") need it, so the routes lab reads the pot's work as health lost.
6. **Three trophies are never tested.** These breaks pass every test and the gate:
   - The Biscuit Tin never doubles, or doubles every prize.
   - The Bullhorn never doubles.
   - Indoor Voice is off, or makes every card quiet.
7. **No test bursts a thing whose panic is half its nerve or more.** Drop the panic term from `port.ts` `viewOf`'s
   Fright, and every test and the gate pass (break `p-fright-ignores-panic`). Under that break, a moth of nerve 8
   frightened to 14 (panic 6) bursts and stays at its nerve, so it runs straight back in. That is 19.3's "a burst that
   leaves things at their nerve". The code is right today. Promise 4's and promise 24's examples burst only things with
   less panic.
8. **The gate's L62 probe never reaches a dare** (the harness's; ask `T4-probe-dares`, filed). `mechanic.contract`'s
   walks start on the starter, which holds no dare card. A dare that takes a bar off the pen as its forfeit lands
   (break `b18-dare-takes-bar`) passes the gate. Only promise 18's tests (`dare.test.ts`, `pair.test.ts`) catch it.
9. **"It will not live to act"** (the harness's; ask `T4-cage-words`, filed). The text game says this of a held moth
   the coming press will cage, here the Hall Monitor's forced shut. Nothing in this game dies (LN12 (3)). The forecast
   reads a cage as a fall (`protocol/src/text.ts` `nothing("falls")`).
10. **The order of the turn's start is untested.** The scarecrow can run before the rattle and nothing fails (break
    `y-scarecrow-before-rattle`). By 2.5 and 2.6 the rattle comes first. The order shows under the High Ceiling: things
    that walked out are not counted as held.
11. **`value`'s price of a burst can be removed with no test failing** (break `v-no-burst-price`). `value.test.ts`
    reads two behaviours: the last door shut (LN38), and a moth held for a deck of day cards.
12. **The dare states no `scales`.** LN38 names "scales and value on both modules". This does no harm today: the pen
    states every dare card, and the measure merges both modules' statements (`moduleScalesOf`).
13. **`plan.counts.encounters` is 8, "5 plain, 2 hard, 1 boss".** The pack holds 25 cases: 21 normal, 3 elite and
    1 boss. The comment in `bible/plan.ts` is stale.

The three breaks that change nothing: a scare on a held thing (`frighten` refuses it too); Megaphone's once-a-card
check under the decided arm (it fires on `aimed` alone); and `progress` without waves (the pack's cases have none).
`m-hard-from-3` passes `map.test.ts`, and `content.map-made` fails it: 2 maps of 500 break the floor's own rules.

## The owner's rows and the lines carried

| Row | Met | How I checked |
|---|---|---|
| L9 | yes | Four growth systems in `plan.growth`. Cut to two, `mechanic.contract` fails (break `pl-growth-two`). |
| L17 | yes | The plan, the forks and the contract were committed first (`74bfa7fa3`), before the pack and the map. |
| L62 | yes | The dare writes none of the pen's state. Promise 18 on the stand-in and on the real pair catches a bar taken when a forfeit lands. The pair test clears a room with a dare open. The gate's probe does not reach a dare (finding 8). |
| B5.24-routes | yes, for T4 | Three routes in `plan.archetypes`. Each scaler states its count, and the routes are measured at T5 and A3. |
| B5.27-map-made | yes | `content.map-made` passes on 500 maps. `map.test.ts` catches removing the counts, the Rest row, `passed` or the Shop. The gate catches hard rooms from row 3 (LN33). |
| B5.24-scales-said | yes | Five breaks, four of `scales` and one of the plan's words, are each caught by `mechanic.scales-said` and `scales.test.ts`. |
| L52-examples | yes, but see 2 and 3 | All 25 promises have a running example whose title names them (`promises.test.ts`). Dropping a promise from the plan fails the gate. Promise 9's example leaves the doubler out. |
| L2 | yes | Core is used as it stands (HR-A). Nothing of the old engine is read. |
| L26 | yes | Promise 22's example: two cards that draw hold 10 cards against one card's 8, and the next hands stay half the deck. |
| P17 | yes | This report ends with done and open, and offers no follow-up. |
| LN12-cage | yes | `atZero: "stays"` and `secondWay: false`. Removing `atZero` fails promise 1. Every defeat of a won fight is a cage. |
| LN21 | yes | The text game travels the map (`pack.test.ts`, the soak), and `content.map-made` passes. |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN40. No row came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. |
| LN7 | taken | Checked: `PEN_TUNING.hundred` is 100 with the dated comment. A lock at 99 and a lock under count-up are each caught by promise 8. |
| LN8 | not mine | T2's. |
| LN9 | not mine | T1's. |
| LN10 | taken | Checked: the research checks (`research.names-list`, `research.entries-list`) pass on the lane. |
| LN11 | not mine | T2's. |
| LN12 | taken | Checked (3): a thing leaves only by a cage (promise 1, `atZero`). The text game's "will not live to act" is ask `T4-cage-words`. |
| LN13 | taken | Checked: three routes in the plan, and each scaler states its count. |
| LN14 | taken | Checked: `pen/scales.ts` against 11.1, the gate and four breaks. The dare states no `scales` (finding 12). |
| LN15 | not mine | T2's. |
| LN16 | not mine | T6's. My scratch files stayed in my seat's folder. |
| LN17 | not mine | T6's. |
| LN18 | not mine | T2's. |
| LN19 | not mine | T2's. |
| LN20 | not mine | The harness's. |
| LN21 | taken | Checked: the map in the text game, and `content.map-made`. |
| LN22 | not mine | T6's drawing. |
| LN23 | not mine | T6's. |
| LN24 | taken | Checked: the control's words. A shut the Hall Monitor forced is not shown (finding 1). |
| LN25 | not mine | T6's. |
| LN26 | not mine | T7's. |
| LN27 | not mine | T7's. |
| LN28 | not mine | T7's. |
| LN29 | not mine | T7's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T3's round 2. |
| LN32 | not mine | T3's round 3. |
| LN33 | taken | Checked: `from: { hard: 6 }` with its dated comment. Hard rooms from row 3 fail `content.map-made`. |
| LN34 | not mine | T7's. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | taken | Checked: scares and Loud numbers are pen events through `loseHp`, and panic is kept. A break of panic fails promise 24. Bursts with large panic are untested (finding 7). |
| LN37 | not mine | T5's. |
| LN38 | taken | Checked each member. A cheap cage fails `value.test.ts`. The dare states no `scales` (finding 12). |
| LN39 | taken | Checked: the counts with their dated comment. Removing them fails `map.test.ts`. |
| LN40 | not mine | T7's. |

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Made the breaks on a copy-on-write clone in my scratch folder | Edit the lane in place and revert each time | The brief: write only the report and the notes. The clone runs the same tests and the gate (both read no git). | none needed |
| Filed `T4-probe-dares` and `T4-cage-words` to the harness | Only name them in this report | The brief: a gap in a check, or in the shell's words, is an ask. Each is out of the gameplay lane's paths. | Mark either declined in `asks.jsonl` |
| Three breaks count as no finding | Report them as survivors | Each changes nothing under the decided rules on this pack: `frighten` refuses held things, Megaphone fires on `aimed` alone, and no case has waves | Add a test for each |
| Did not run `pnpm game --game beast` | Run the whole-game loop | The brief: only an integrator runs it. I ran beast's fast tests, the soak, `tsc` and the gate. | Run it at the next join |

## Done

- Read the brief, `worker.md`, the late notes, the synthesis's rules (sections 2 to 11, 15, 19 and 20), the X4 contract's
  HJ and HR-A, and the architect's, units' and integrator's reports.
- Read the pen, the press, the dare, the cards, the plan, the map and the things against the rule text.
- Ran the gate, the beast tests, the soak, `tsc` and one forks chunk.
- Made 135 breaks of the real code and found where the gate's probe reaches. Read the text game on a forced shut.
- Filed asks `T4-probe-dares` and `T4-cage-words`.

## Open, worst first

1. The forced shut is not shown (finding 1).
2. Promise 9's example has no doubler (finding 2).
3. Ten pool card words are untested through their cards (finding 3).
4. Indoor Voice's price is not built (finding 4).
5. A lured thing's last nerve is untested (finding 5).
6. The Biscuit Tin, the Bullhorn and Indoor Voice are untested (finding 6).
7. No test bursts a thing whose panic is half its nerve or more (finding 7).
8. `T4-probe-dares`: the gate's L62 probe never reaches a dare (finding 8).
9. `T4-cage-words`: "it will not live to act" of a thing about to be caged (finding 9).
10. The order of the turn's start is untested (finding 10).
11. `value`'s burst price is untested (finding 11).
12. The dare states no `scales` (finding 12).
13. `plan.counts.encounters` is stale (finding 13).
