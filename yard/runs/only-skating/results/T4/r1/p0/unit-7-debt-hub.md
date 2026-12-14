# T4 r1 p0 unit-7-debt-hub: the offer, the weighing and the debt's worth

The lane is `yard-trunk-lanes/only-skating/gameplay` (`pnpm yard stage where T4 --game only-skating`). Paths below are
under `yard/games/only-skating/`. Nothing is committed.

## What I built

| Path | What it does |
|---|---|
| `mechanics/debt/weigh.ts` | The weighing of 2.5, the T3 simulation's `weigh` to the number. `fightsLeft` reads the run's map: each row ahead counts its fights as their share of the stops a path reaches, the boss apart. `healthAhead` prices them by `weigh.fightCost`. `weighTerms` reads the deck and the map once: p, a gift's share (Air doubled with three spin cards), a Bailiff's cost (`bailiffHits` of `bailiffSize`'s hit, `perOwed` more for each debt owed), breath. `weighGift`, `weighedTakes`. The header states the rule behind `fightCost` (LN345) and the T3 runs' readings beside it. |
| `mechanics/debt/hub.ts` | `offerPlace`: a Rest (a kind that rests), or Act 1's first stop once its fight is closed. `shownAt`: one gift at the stash, two at a Rest, from those she does not hold. `menu` by `debt.offer`: `weighed` (the weighing's gifts best first, Walk on, the rest), `always`, `never`, `unasked` (LN318: the first gift alone, no Walk on). `apply`: a gift adds itself and its debt, and Walk on or the last gift ends the offer. Each answer is kept in `offers` as `{ act, shown, taken }`. Gift words follow the sizes the game plays. |
| `mechanics/debt/run.ts` | `init`: no debts. `close`: writes back the fight's debts through `debtRunOfFight`, and closes the offer under way (an offer left open is kept as it stood). `carried`: "debts: 2", with the fight's own count on a fight's screen, and nothing while she owes none. |
| `mechanics/debt/value.ts` | The debts and gifts, priced by the weighing's terms. A debt still to come costs (1 - p) of its Bailiff, and its gift is worth its share of the health ahead. A Bailiff told or queued costs his whole cost, and his gift is worth nothing. One a bail called before the debt read it is priced the same. A Bailiff standing counts nothing here, because the leaf counts him as a foe. A gift let off is worth its share of all the health ahead. Breath applies while a debt is still to come. Those terms are multiplied by `runWorth`. Two next-turn terms are not: Winded costs a card, and Speed's energy is added. Both are at the chassis's leaf prices, 3 each. `relicWorth` prices Cracked Deck, Hook Bearings and Bailiff's Receipt on the line's own `A_FIGHT` and `FOE_HP`. The line leaves those three at 0, so nothing is counted twice. |
| `test/weigh.test.ts` | 8 tests. The map reading on a branching map. The table. The built weighing against `sim7.py` `weigh` on 13 planted runs (acts 1 to 3, starter and spin decks, owing 0 to 2), within 0.001. The 720 count. Air. The Bailiff's cost. A second gift at one offer. |
| `test/hub.test.ts` | 17 tests. Promises 25, 29 and 13, and a break for each. The order of every arm. The run policy's answer (always takes every gift; never takes none). The seed's draw, the same for every arm. LN318's unasked arm. The `offers` record. `carried`. The gifts' words. The public-sample regression (below). The offer on the pack's own maps (5 seeds, 3 acts). A sample stash answered in a pack run. LN345's 20-seed sweep, tagged `sweep`. |
| `test/debt-value.test.ts` | 11 tests. A debt held is worth exactly what the weighing gave for taking it. A let-off raises the value. Each Bailiff case (told, queued, an unread bail, standing). Winded. Speed. `runWorth` scales only the carried terms. A won fight. It reads and writes nothing. The three parts. Sizing by behaviour: with the debt's value, T2 does not play Ask Them for nothing; with the value planted at 0, it does. |

## A defect found and mended

**The gods' gifts changed under a public sample.** The lookahead's rollout of a listed gift was refused: "lookahead option
mech was rejected". `shownAt` drew from `run.seed`, and a searching player's public sample draws the seed again
(core `engine/public-sample.ts`). So the sample listed other gifts, and `step` refused the listed `take:<gift>`.
`shownAt` now draws from a hash of the act's map. The run's seed laid that map, and every player sees it. Regression
test: "shows a searching player's public samples the gifts the truth shows ...". It fails with the seed's draw: seed
1's sample listed `take:air` where the truth listed `take:speed`. It passes now.

## Verification

- In the lane, 32 of my 35 fast tests pass (`npx vitest run --project game` on the three files). The 3 pack tests
  fail at the pack's import: `content/keys.ts` `fight("a1-knees")` makes an invalid CaseId. That is a contract file,
  and line-turn and line-foes report it too.
- I made a scratch copy of the game with that one id rule patched (`-` to `_`). On it, all 35 fast tests pass, and
  so does the sweep (236 s). `mechanic.contract` passes with its probe clean, hub walks included. The copy also
  silenced line-foes' Pay Wagon load fault, so the probe could run.
- The sweep on dev seeds 1000 to 1019:
  - The run policy takes 12 of 168 gifts shown. It refuses 0.93 of them by gift: in Act 1, 90 of 100 left; Act 2,
    56 of 58; Act 3, 10 of 10.
  - The lookahead (`p4`, hub decisions by rollouts) takes 2 of 176 and refuses 0.99.
  - Both take more than none and fewer than shown, as the test requires.
- The lane's gate (`pnpm yard check --stage T4 --game only-skating`) stops at the same import.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The gifts shown are drawn from a hash of the act's map, which the run's seed laid | Drawn from `run.seed`, as the header said | The seed's draw broke every player that steps a public sample (the regression above). Writing the shown gifts into state needs a write before the menu, and no member writes run state at a Rest. | `hub.ts` `godsSeed`. A seed held in `DebtRun` needs a contract field (`types.ts`). |
| The `unasked` arm gives its gift through the hub: one act, no Walk on | `run.ts` gives it as the run reaches the stash or a Rest (the architect's header) | No member runs as the run reaches a Rest. `run.close` runs only as a fight is won. Every harness player takes a lone act. | Move it to `run.close` (the gift would then come a fight late) |
| The fights left are each row's fights as their share of the stops a path reaches | The longest or the shortest road; the sim's fixed `ACT_PATH` | The map branches, and the player picks the road. An even share is what the map shows before any choice. | `weigh.ts` `fightsLeft` |
| The value is priced by the weighing's own terms, so a debt held is worth what taking it was | The sim's flat 15 for a debt at the leaf | Synthesis 2.5: "The weighing is in health, from the module's `value` terms". One rule for both. | `value.ts` `carriedWorth` |
| A Bailiff told, queued or called by an unread bail costs his whole cost and his gift nothing. One standing costs nothing beyond the foe the leaf counts. | Every debt at (1 - p) of its Bailiff, wherever he is | Pricing the Bailiff on the board as well would count him twice. Without the unread bail, the leaf would not see a bail call a Bailiff while she owes, because the debt reads bails at the next turn's start. | `value.ts` `comingNow` |
| Winded and Speed's energy at 3 health each, the chassis's leaf prices (`effectWorth`'s draw, `drunkEnergy`) | A price of the game's own | No game number prices a card or an energy, and the chassis already uses these. | `value.ts` `CARD_WORTH`, `ENERGY_WORTH` |
| The three debt parts priced on the line's `A_FIGHT`, with Bailiffs at one fight in ten and one gift held | No `relicWorth` | Without a price, no run would take or buy them (ask beast T5-relic-value) | `value.ts` |
| LN345's 20-seed test is a `sweep` in `hub.test.ts`, beside a fast sample | A `hub.soak.test.ts`, which is not one of my paths | The two players' 40 runs take about 4 minutes. The `sweep` tag keeps them out of `pnpm game` and in `pnpm game:soak`. | Move it to a soak file |

Gift and offer names: Speed, Air, Grip, Nerve and Luck are the story synthesis's own words (story 2.5, "They sell
speed, air, grip, nerve and luck"). "Walk on" is the page's label for an act, not a name. `names.py check` finds no
row for any of them. I searched none, because a search writes `research/names/searched.json`, which is not my path.

## For the integrator

- **Contract:** `content/keys.ts` `fight` must make a valid CaseId (no `-`). Then my 3 pack tests and the gate can run.
- The docs unit's open item 1: the weighing is built in the simulation's form. Breath's term is scaled by
  (1 - p/2), and the boss counts among the fights left. `weigh.ts`'s header says so.

## Late notes

As `late-notes.md` stood at my last read, it held 50 rows, LN257 to LN361. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's. |
| LN258 | not mine | The line's: the skating turn is line-turn's and line-ride's. |
| LN259 | not mine | The parties' acts (line-foes, acts). |
| LN260 | not mine | The parties' acts (line-foes, acts). |
| LN261 | not mine | The parties' acts (line-foes, acts). |
| LN262 | taken | The power is chosen at an offer with Walk on (`hub.ts`). It always costs later: a debt in `owed`, priced in `value` and the weighing. |
| LN263 | taken | The weighing's p is the chance a 720 lets the debt go (`weigh.ts`). The value prices a let-off gift as hers for good. |
| LN264 | not mine | The owner's line is said by debt-fight's `tell`. |
| LN265 | not mine | The owner's verdict on Games Workshop. |
| LN266 | taken | No name or text of the setting: the gifts are the story's words, and "Walk on" is plain English. |
| LN267 | not mine | T6's finish. |
| LN268 | taken | No copyright notice anywhere I wrote. |
| LN269 | not mine | The parties (acts, T6). |
| LN270 | not mine | The collector's name (acts, T7). |
| LN271 | not mine | T6's style candidate. |
| LN272 | not mine | T6's style candidate. |
| LN273 | not mine | The parties (acts). |
| LN274 | taken | As LN266. |
| LN281 | not mine | T6's. |
| LN282 | not mine | T7's. |
| LN283 | not mine | A4's. |
| LN314 | not mine | T7's. |
| LN315 | taken | `offers` keeps every answer by act for reading 2 (the forks unit's measures). The value prices a let-off and a debt as reading 3 asks. |
| LN316 | taken | Two gifts at a Rest, drawn at random and the same for every arm (`shownAt`). Owe It reads the gifts held through `state.ts`. |
| LN317 | taken | Any number of the gifts shown may be taken: the menu stays open until Walk on or the last gift (promise 29's test). |
| LN318 | taken | Built as the `unasked` arm: the first gift shown, given with no Walk on (hub test "LN318"). |
| LN319 | taken | Read against the result: neither harness player always takes a gift (the run policy refuses 0.93, the lookahead 0.99), so the offer stays a choice. |
| LN320 | taken | The arms `weighed`, `always`, `never` and `unasked` are the menu's orders, so fork `offer` measures each on the same gifts. |
| LN321 | taken | The default arm is `weighed`, with Walk on always listed. |
| LN322 | taken | The refusing share by act is kept in `offers` and printed by the sweep. It is not yet "well between" (open item 2). |
| LN323 | taken | The sweep fails a player that takes every gift or none, for both the run policy and the lookahead. |
| LN326 | taken | Walk on is an act of the hub, and the run policy walks on where the weighing lists it first (hub test). |
| LN324 | taken | `always` takes every gift (hub test). Fork `offer` reads it against the weighing. |
| LN325 | taken | The gifts are an offer with a debt, not mostly upside. A Rest shows two to pick from. |
| LN327 | taken | As LN324 and LN325. |
| LN329 | not mine | T7's 3D stage. |
| LN331 | not mine | T7's beats. |
| LN343 | not mine | T7's. |
| LN344 | not mine | Speed's energy in `afterDraw` is debt-fight's. My value prices it next turn. |
| LN345 | taken | Promise 29's sweep plays the run policy and the lookahead and prints each refusing share. `weigh.ts` states the rule behind `fightCost` with the T3 readings. |
| LN346 | not mine | T5's. |
| LN347 | not mine | T5's. |
| LN348 | not mine | T5's. The weighing and `offers` give it the arms and the record. |
| LN349 | not mine | T5's. `giftGives` and the weighing follow fork gift-size's sizes and bar. |
| LN350 | not mine | T5's. |
| LN351 | not mine | T5's. `offers` counts gifts taken; the measures unit reads them by gift from `owed`. |
| LN352 | not mine | T5's. |
| LN353 | not mine | T5's. |
| LN358 | taken | Checked with `names.py check` (no row for any). Not searched, as said above. |
| LN361 | not mine | The pack's and acts' marks. |

## Done

- Built `weigh.ts`, `hub.ts`, `run.ts` and `value.ts` to their headers. I changed two headers where the build
  differs: the gods' draw is from the map, and the unasked gift comes through the hub.
- Wrote 36 tests over the three files, with a break for each of promises 13, 25 and 29, and a regression test for
  the defect.

## Open, worst first

1. **The pack does not load in the lane** (`content/keys.ts` `fight` ids), so my 3 pack tests and the gate wait on the
   integrator. All of them pass on a patched copy.
2. **The refusing share is not "well between" none and all.** It is 0.93 for the run policy and 0.99 for the
   lookahead, and 1.0 in Act 3 on 10 gifts. At all 94 offers of the 20 runs, no deck could turn a 720. The decks held
   8 to 12 cards, because the run policy takes few cards. So the weighing read `pBlind` everywhere, and only Nerve at
   the stash cleared it. The weighing equals T3's on the same runs, so this is about the decks and not the rule. T3's
   77% came from route-drafted decks. T5's forks, with drafted populations, should read it again (LN322, LN348).
   Moving `debt.weigh` (a contract file) is the other lever.
3. An offer a person never answers (no act taken at that stop) is not kept in `offers`. Harness players always answer.

## Not done

- The gate and the pack tests in the lane (open item 1).
- No change to `debt.weigh`'s numbers (a contract file).
