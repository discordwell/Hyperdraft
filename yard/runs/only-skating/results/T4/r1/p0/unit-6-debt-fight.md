# T4 r1 p0 unit-6-debt-fight: the debt in a fight

Unit `debt-fight` of the T4 architect's plan, in the lane `yard-trunk-lanes/only-skating/gameplay`. Paths written:
`yard/games/only-skating/mechanics/debt/{index,fight,observe}.ts` and `yard/games/only-skating/test/{debt,breath}.test.ts`.
Nothing is committed.

## What I built

`fight.ts` holds every fight member to its header.

- **`debtInit`** copies the run's debts, gifts let off, let-offs and next id into the fight. At a boss it queues every
  debt. Under fork breath's other arm (`hardFight`) it queues the oldest debt at a hard fight.
- **`debtTurnStart`** runs these steps in order:
  1. A Bailiff no longer on the board is beaten and his debt is paid.
  2. Each bail since the last look tells the oldest debt not yet collected.
  3. The oldest told debt's Bailiff comes in. At a boss, one queued Bailiff a turn comes in too.
  4. Nerve gives its Block while it works.
  5. She is Winded if she owed as their turn started and lost health, or while a Bailiff stands.
- **`debtAfterDraw`**: Speed's energy on a turn the line came through (LN344). Core gets no new member.
- **`debtTurnEnd`**: a `spun` at the bar or more, heard with its `landed` while she owes, lets a debt go. The bar is
  `seven20`, plus the let-offs under fork gift-size's `rise`. Fork letoff-when picks the debt: the oldest, or the
  oldest whose Bailiff stands. Its gift is hers for good. A standing Bailiff for it leaves through `defeatEnemies`, fled.
  Then any other Bailiff that fell is beaten, his debt is paid and the gift goes. Last, her health and whether she owes
  are noted.
- **`debtDraw`**: Luck's card, and one card fewer while Winded, never two.
- **`debtCleared`** (most 3): every Bailiff told or queued comes in as the room would clear. The one a 720 of that same
  turn end would let go is left out, so he never comes.
- **`debtCardOp` `owe`** and the Owing's **`push`** open a debt. A push opens none when she landed on that Owing this
  turn. In a boss fight the debt's Bailiff comes in at once.
- **`sign`** puts Sign Here into her hand for the fight.
- **`bringBailiff` and `bailiffSize`**: a Bailiff comes in through `addEnemy` at the act's health, half again for each
  other debt she owes, and at half health with Bailiff's Receipt. His hit past his face is the status `dues`. debt-hub's
  `weigh.ts` reads `bailiffSize`.
- **`debtCheck`** finds:
  - tuning out of range;
  - no Bailiff (`mech.line.role` "bailiff");
  - a Bailiff face that hits above his least size;
  - no `dues` status that adds to hits;
  - a `debt` operation other than push, sign or owe;
  - an enemy that signs while the cards hold no `sign_here`.
- **`debtRunOfFight`**: the fight's debts for `run.close`. A won fight pays every Bailiff still listed, because all of
  them fell. A lost fight keeps its debts as they stood.

`observe.ts` holds what a player sees and reads:

- **The view**: each crack, with its gift and whether its Bailiff stands, is told or is queued. Also the gifts let off,
  the gifts that work now, Winded, how many Bailiffs are coming and the next one's size.
- **The text game's lines**, for example: "You owe the gods 3 debts: Nerve, Speed and a debt with no gift." / "Nerve's
  Bailiff stands: Nerve does not work while he does, and you are Winded." / "Every debt comes in at this boss: 2 Bailiffs
  still to come, one a turn, and all at once if the room is cleared."
- **`tell`** words each event. Only the let-off says the owner's line, which is read from the story's
  `gods/let-off`. `OWNER_LINE` carries a dated comment (LN263, LN264).
- **The count `debts`** ("cracks"), with 13.6's sentence and claims and `mechanic: "debts"`.
- **Seven rules**, worded from the tuning.

`index.ts`: `writes` now names `statuses` for Dues.

Two things the pack needed now come from `fight.ts`, and the pack, the fixture and act3 already use them:

- **`DUES_STATUS`**: `hitBonus`, lasts the fight.
- **`SIGN_HERE_DEF`**: rarity special. Cost 0: draw 2, you owe one more debt. It exhausts, and its lifetime is the fight.

`DUES_PER_DEBT` also gives Dues by party, as each debt count stands: Bailiffs a fight places get 2 a debt, the Oathless
3 (4.1). This builds the "2 harder" and "3 harder for each debt she owes" that act3 had left waiting for a word.

## Tests (50, all pass in 0.7 s)

`test/debt.test.ts`:

- **Promise 12**:
  - Owing two, a 720 lets the older go and the owner's line is said once.
  - With his Bailiff standing, he walks off (fled) and Nerve's Block comes the next turn.
  - A 720 that fells him keeps the gift, and nothing is paid.
  - A 540 lets nothing go.
  - The debt hears `landed` then `spun` (n 4) as two events.
  - Break: a 720 that lets two debts go.
- **Promise 14**:
  - A bail while owing brings one Bailiff at the next turn's start.
  - A boss brings one a turn.
  - Felling the boss with two Bailiffs queued brings both in, and the fight goes on.
- **Promise 16**:
  - Owing three, his health and hit are twice those of owing one.
  - His size is the act's he comes in.
- **Promise 17**:
  - Ask Them at the last boss, with the room held 3 times, brings a Bailiff in before the play ends.
  - The last boss takes two landings that fell every foe, and the fight is won only once nothing is owed.
- **Promise 15**:
  - With Nerve's Bailiff standing: no Block and 4 cards. Beaten, Nerve is gone from the run.
  - A gift works while its Bailiff is only queued, and Luck adds a card.
- **Promise 18**:
  - Each of 12 members, the fight's and the hub's, runs clean on the engine's own path.
  - The same 12 members with a planted write of the line's Hold each throw the engine's L62 guard (12 breaks).
  - The line's JSON is equal before and after Air's Bailiff comes in on turn 2 of a boss fight. Then Air is off and the
    riding line unwinds.
- **LN344**: Speed gives one more energy after a covered ride, and none after a landing.
- **The foes' words**:
  - The Owing's push, and nothing after she landed on it.
  - Sign Here played opens a debt and draws 2, and it is gone from the deck after the fight (11.3 item 8).
  - The parties' Dues.
- **The check**: the fixture is clean. A pack missing Dues, the Bailiff or Sign Here is found. The owner's line is in the
  let-off's words only.

`test/breath.test.ts`:

- **Promise 28**, every case: owing one and hit gives 4 cards, covered gives 5, owing nothing gives 5, owing two gives 4,
  and a Bailiff standing with a hit through gives 4. Winded ends with its turn.
- Fork breath's `hardFight` arm.
- Break: Winded taking a second card.

**The gate's catch of the break** "the debt writing the line's hold" is shown outside the lane.
`scratch/T4/r1/p0/unit-6-debt-fight/contract-plant.ts` runs `mechanic.contract` on the fixture with that plant, and the
check fails with `mechanic.risk-wrote` (L62). The same check on the unplanted fixture, with Sign Here added
(`contract-on-fixture.ts`), passes and its probe runs clean.

**The gate on the pack.** In the lane, `pnpm yard check --stage T4 --game only-skating` cannot load the pack yet:
`content/map.ts` throws `invalid CaseId: "a1-knees"` through `keys.ts` `fight()`. That is the pack unit's to fix. Before
that, the whole `test/` folder failed in the pack's, hub's and acts' tests, and in none of mine.

## For the integrator

1. Promise 14: a Bailiff who comes in at a turn's start is "just in" under core rule 54, so he sits out that foes'
   turn. Section 9's turn 1 has him hit, because the simulation has no rule 54. The pack's `example.test` should expect
   that.
2. Contract files, optional. `keys.ts` `STATUS` could name `dues`. `DebtTuning` could hold the parties' Dues (now
   `DUES_PER_DEBT` in `fight.ts`).
3. Act3's header now names the Dues as built. Only its claim that the hits "wait on a word" is out of date.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A Bailiff's size past his face is a fight-long `hitBonus` status, `dues`, set as he comes in | A hit that grows live with debts (the simulation's), or a module-dealt hit | Core sizes an arrival's health only (`Arrival.hp`), and the intent's number is `computeHit` with statuses. Delve's noise does the same with `rise`. The page says "as he comes in" | Change `bringBailiff` |
| The Bailiffs' and the Oathless's "2 and 3 harder for each debt" are Dues by party, refreshed as the count changes | Leave them unbuilt (act3's note) | 4.1's table and the simulation's party table. Only the debt knows the count | Empty `DUES_PER_DEBT` |
| The count `debts` claims "costs, foes" beside 13.6's two moves | 13.6's two only | With the parties' Dues, taking the count away lowers their hits in the foes' turn | Drop that claim and the party Dues |
| Sign Here exhausts when played | It stays in the discard pile and can be drawn again in the fight | The simulation drops it at the turn's end. "it leaves with the fight" | `SIGN_HERE_DEF` keywords |
| Each bail tells one debt, and one told Bailiff comes in a turn. The room's clear brings every told and queued one | Every told Bailiff at once | The `fight.ts` header ("brings the oldest told debt's Bailiff"); 2.5 | `debtTurnStart` |
| A Bailiff standing makes her Winded under both arms of fork breath | Only the `winded` arm | 2.5: "While he stands ... she is Winded" is the Bailiff's rule, not breath's | `debtTurnStart` |
| `debtRunOfFight` pays a listed Bailiff only in a won fight (`run.hp > 0`) | Always | `run.close` runs on a lost fight too (core `finishEncounter`) | `debtRunOfFight` |

## Names (LN358, LN266)

I searched "Dues" and "Sign Here" with `yard/tools/research/names.py search`, on a copy of the research folder in my
scratch (`scratch/research/names/searched.json`). `docs/yard/only-skating/research/` is not my path, so its rows are not
written there.

- **"Dues"**: a common word. Hits are songs, union dues, and a Steam game "Bionic Dues". Judged as proposed.
- **"Sign Here"**: a common phrase, from the page (T3). Hits include a 2018 game "Sign Here: _________" and a 2022 novel
  *Sign Here* about deals made in Hell. Judged as proposed, as a phrase anyone says at a pen held out. The closeness of
  the novel's subject is listed here for the story's referee.

## Late notes

`late-notes.md` held 50 rows at my last read, LN257 to LN361, all there at the start. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's. |
| LN258 | not mine | The line's: skating is the turn. |
| LN259 | not mine | The Levy and the loot hit word: line-foes and the pack. |
| LN260 | not mine | The brutes' grab and bite: line-foes and the acts. |
| LN261 | not mine | The collector's acts: line-foes and the acts. |
| LN262 | taken | The cost comes later: a debt is a Bailiff at a bail and at the boss, and breath costs a card on the next turn (`debtTurnStart`, promises 14 and 28). |
| LN263 | taken | A 720 lets the oldest debt go (`debtTurnEnd`, promise 12). It reads the line's `seven20` and adds no number of its own. |
| LN264 | taken | The let-off's `tell` says `gods/let-off` to the letter, once, and no other event says it. `OWNER_LINE` has a dated comment. Tested. |
| LN265 | not mine | The owner's verdict. |
| LN266 | taken | The new names ("Dues", "Sign Here") are the game's own and searched. |
| LN267 | not mine | T6's style. |
| LN268 | taken | No copyright notice is written. |
| LN269 | not mine | The parties' tropes: the acts. |
| LN270 | taken | No key or word names the setting's collector. |
| LN271 | not mine | T6's style. |
| LN272 | not mine | T6's style. |
| LN273 | taken | The Owing's push, the Oathless's Sign Here and their 3 harder a debt, and the Bailiffs' 2 harder, built in the debt. |
| LN274 | taken | Roles and wants only; the Bailiffs are the dark gods' collectors. |
| LN281 | not mine | T6's picture. |
| LN282 | not mine | T7's story mends. |
| LN283 | not mine | A4's. |
| LN314 | not mine | T7's style faults. |
| LN315 | not mine | The forks unit's measures. The debt keeps `letOff` and `paid`, which those readings use. |
| LN316 | taken | A Bailiff after a bail and at the boss, and breath between bosses. No foe's hit grows unseen: Dues show as a chip and in the intent's number. |
| LN317 | not mine | The offer: debt-hub. |
| LN318 | not mine | The unasked arm: debt-hub. |
| LN319 | not mine | The offer: debt-hub. |
| LN320 | not mine | The offer's arms: debt-hub and forks. |
| LN321 | not mine | The offer: debt-hub. |
| LN322 | not mine | The offer: debt-hub. |
| LN323 | not mine | The players and the offer: debt-hub. |
| LN326 | not mine | The hub's Walk on: debt-hub. |
| LN324 | not mine | The offer: debt-hub. |
| LN325 | not mine | The growth systems' access: the plan and debt-hub. |
| LN327 | not mine | As LN325. |
| LN329 | not mine | T7's 3D stage. |
| LN331 | not mine | T7's beats. |
| LN343 | not mine | T7's 2D stage. |
| LN344 | taken | Speed's energy is `debt.hooks.afterDraw`, and core gets no member. Tested. |
| LN345 | not mine | The weighing and promise 29: debt-hub. |
| LN346 | not mine | T5's measure. |
| LN347 | not mine | T5's measure. |
| LN348 | not mine | T5's measure. Bailiff sizes are read from `DebtTuning.bailiff`, so the fork can size them. |
| LN349 | not mine | T5's. Fork gift-size's `round1-flat` arm reaches the Bailiff through `bailiff.scale`, which `bailiffSize` reads. |
| LN350 | not mine | T5's measure. |
| LN351 | not mine | T5's measure. |
| LN352 | not mine | T5's measure. |
| LN353 | not mine | T5's measure of breath. Winded is one status with the `winded` event, which a record can count. |
| LN358 | taken | "Dues" and "Sign Here" searched with `names.py` (above). |
| LN361 | not mine | The pack's and the acts' case marks. |

## Done

- Every member of the debt in a fight, its view, words, count and rules, at the places the engine calls them.
- 50 tests: the examples for promises 12, 14 to 18 and 28, and LN344. There are 14 deliberate breaks, and each fails its
  example. `mechanic.contract` passes on the fixture and catches the planted write of Hold.

## Open, worst first

1. The gate on the pack is not read here. The pack cannot be loaded yet (`content/map.ts`: `invalid CaseId: "a1-knees"`,
   the pack unit's). After the join, the integrator runs `pnpm yard check --stage T4 --game only-skating`.
2. Section 9's example has the boss's first Bailiff hit on turn 1, but under core rule 54 he sits out his first foes'
   turn.
3. The names rows for "Dues" and "Sign Here" are in my scratch, not in the research's `searched.json`.
