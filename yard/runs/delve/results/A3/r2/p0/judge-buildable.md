# A3 r2 p0: judge-buildable

Seat `judge-buildable`, stage A3 (the pool) of `delve`, round 2, part 0. Lens: what the engine can express and the
checks can prove. I read the pool as built in the gameplay lane at `deec99cd6`. Its delve tree is the one the gate read
at `fec324f68`: no delve file changed between them. Beside it I read the gate's verdicts (`run/verdicts/A3.json`), the
lab's readings (`run/lab/`), the open asks and the late notes (192 rows, LN1 to LN376). I changed no code and ran no
sim, lab or gate. I filed two asks to the harness (section 2). Notes: `run/notes/A3-r2p0-judge-buildable.md`.

Paths are from the lane's root. A line number after a file is that file's line at `deec99cd6`.

## 0. Ranking

This round has one draft: the pool as built. I rank its six roads by how much of each the engine expresses today and
the checks can prove, and I give the neutral cards and the keepsakes after them. "Never fired" is the fire census under
the gate (section 3, P1 says why that reading is stale).

| Rank | Road (file) | Cards | Never fired | What holds its proof back |
|---|---|---|---|---|
| 1 | edge (`yard/games/delve/content/pool/edge.ts`) | 11 | 0 | Temper is read at the starter's tier, where its count is empty (ask A3-scaler-as-run-plays). Sledge and Edge on Edge fired once each. |
| 2 | lamplight (`lamplight.ts`) | 11 | 1: Mirror Stone | No route deck, so the census never reads Light the Room where it pays (B7). Mirror Stone's `countDouble` is worth nothing at the leaf (B8). |
| 3 | mason (`mason.ts`) | 12 | 3: Gatepost, Rebuild, Staggered Stones | The fit prices each alone (A3-fit-partner). Gatepost's `unbatter` is worth nothing at the leaf (B8). |
| 4 | cairn (`cairn.ts`) | 12 | 4: Heaped Cairn, Set the Foot, Stand Behind the Stones, Read the Stones | The fit prices each alone. The census adds each to a starter with no Cairn, so four of them play the same as a dead card. |
| 5 | lode (`lode.ts`) | 15 | 3 and its scaler: Burst the Vein, Follow the Vein, Hammer and Gad, Deep Echo | As cairn. `faceAt`, `digAll`, `seamAdd` and `oreTwice` are worth nothing at the leaf unless a Burst is in the deck. Ore Cart fails the dud census. |
| 6 | quarry (`quarry.ts`) | 10 | 3 and its scaler: Feather and Plug, Split the Stone, Run the Crack, Hold the Split | As cairn, and its ticks are credited to no card (B3), so no measure can show the road's damage as its own (L122). |
| - | neutral (`neutral.ts`) | 25, and 4 held out | 6: Get Behind the Wall, Sap, Brace the Door, Cave-In, Lucky Find, Crust of Bread | Four decided cards are held out although core now has their verbs (B1). |
| - | keepsakes (`content/keepsakes/`) | 47, and 7 held out | Lucky Coin | All 47 carry words the pack writes by hand, and no check holds them to their numbers (B5). |

The edge road ranks first because every card of it fires. The quarry ranks last because its scaler never fires, and
its damage, when it lands, is credited to nobody.

## 1. Buildable today: what the pool holds back or leaves unproven, though core has the member now

Each item is one edit or a short list of them. LN359 announced the core members, and their asks are closed.

**B1. Hook, Break Guard, Counterweight and Dig In.** Core has `loseBlock` (`yard/packages/core/src/engine/damage.ts`
149), `moveEnemy` (166) and `Mechanic.keepsBlock` (`mechanic.ts` 303). The course still refuses them.
`ops/status.ts` 336-337 throws on Guard. `ops/row.ts` 431-433 throws in `pull`. `guardKept` (`ops/row.ts` 66) has no
caller outside a test, and the course states no `keepsBlock`. The edits:

1. `yard/games/delve/mechanics/course/ops/status.ts` 337:
   `if (what === "guard") return loseBlock(es, unitRef(unit), Number.MAX_SAFE_INTEGER);`
2. `ops/row.ts` 431-433: `pull: (foe) => moveEnemy(es, foe as EnemyUid, 0),`
3. The course module (`mechanics/course/index.ts`, beside `hooks` at 592):
   `keepsBlock: (es, s) => (guardKept(st(s)) ? es.enc.player.block : 0),`. Core reads it before the modules' turn
   start (`engine/turn.ts` 43-51), and the course's turn start is what clears the mark (`index.ts` 598), so the order
   holds.
4. `content/pool/neutral.ts`, from the skeleton's decided shapes (`content/pool/skeleton.ts` 164, 165, 170, 171):
   ```ts
   digin: { name: "Dig In", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "guard", size: s(1) }, { op: "guardStays" }] } },
   counterweight: { name: "Counterweight", width: 1, type: "attack", rarity: "uncommon", course: { kind: "move", ops: [{ op: "hitGuard", who: "front" }] } },
   breakguard: { name: "Break Guard", width: 1, type: "attack", rarity: "common", course: { kind: "move", ops: [{ op: "strip", who: "front", what: "guard" }, { op: "hit", who: "front", size: s(1) }] } },
   hook: { name: "Hook", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "pull", who: "farthest" }] } },
   ```
5. `bible/plan.ts` 145-148: delete the four `unfired` rows. Their reasons are no longer true. The comments that say
   the same go with them: `neutral.ts` 8-13, `ops/row.ts` 263-264 and 291-292, `ops/status.ts` 260, 271 and 336.
6. Run `pnpm sim:fit` again (LN166 (1)). Until then no player takes a new card, and the fire census fails it.
7. One test a card through the real port. Each op's test today runs on the fake port (`test/helpers/fake-port.ts`
   94-132), so the new port lines would have no test. Break Guard leaves the front foe at 0 Guard and then hits.
   Counterweight takes Wren's Guard and hits for it. Hook puts the farthest foe at place 0. Dig In's Guard is still
   there after the next turn starts, and gone the turn after.

Risk: what Dig In keeps shows only on the next turn, so the leaf may price it at nothing and the search may never lay
it (P6). If the fire census reads it never played, price it as the leaf prices Hone's kept tier (`value.ts` 441-447).
The `stripped` event has no sound (`audio/cues.ts` 139), one of LN376's fourteen.

**B2. The opening draws three of six.** Core's `FirstChoice.draw` (`content.ts` 1042-1045) answers A3-seeds.
`content/index.ts` 154 still lists three fixed cards, so `balance.pool-seen` faults the opening: Drive Home, Raise the
Fold and Temper in 100% of runs. The edit: `firstChoice: { at: "start", cards: <six>.map(kindId), draw: 3 }`.

Which six is a question of proof. The synthesis's B10 adds Light the Room, Burst the Vein and Feather and Plug. None of
the three can be shown to open its road alone: the starter sets one light, digs no ore beyond the seam's own and puts
on no Cracks. The census, with each added to the bare starter, reads Light the Room at -1.55 [-2.68, -0.41], Burst the
Vein at -0.15 and Feather and Plug at +0.20, neither settled (`run/lab/census.md` 28, 42, 63). A first choice offers
single cards, so a seed of a scaler with its partner cannot be built. The road cards the census reads as paying alone
are Struck Lode +5.70, Brittle Ground +6.25 and Quarryman's Bar +6.69 (117, 118, 121), and for lamplight only Glowworm
Jar, +0.99 [+0.09, +1.90] (75). Six seeds a check can prove: Drive Home, Raise the Fold, Temper, Struck Lode,
Quarryman's Bar and Glowworm Jar.

Whichever six are chosen, keep `SEEDS` (`content/seeds.ts`) as the three measured roads, since `Road` is three roads
(`mechanics/types.ts` 62) and the players' plans read it. The edit also changes `test/pack.test.ts` 354-374,
`test/map.test.ts` 231, `test/pool/contract.test.ts` 254-256 ("until ask A3-seeds lands"), promise 31, and
`plan.ts` 105-107.

**B3. Ticks credited to their cards.** Core's `Tuning.tickCredit: "stacks"` (`content.ts` 711, `engine/statuses.ts`
97-100) answers A3-tick-credit. Delve's tuning (`content/index.ts` 103) does not state it, so every Cracks tick names
no source. The routes and strength measures then read the quarry's main damage as no card's, and L122 ("a
damage-over-time status is strong enough to carry a build") cannot be shown. The edit: `tickCredit: "stacks",` in
`tuning`. The status port already passes the card as the source (`ops/status.ts` 329). Test: the health lost to a
Wedge's Cracks tick is credited to the Wedge.

**B4. Counts declared.** `content.counts-explained`, `content.count-twice` and `content.core-share` fail with 0
examined, because neither module declares `counts` (core `mechanic.ts` 467, `CountDef`; LN226). The worked example is
`yard/games/beast/mechanics/cage/counts.ts`. The counts the cards read are listed in `mechanics/course/ops/counts.ts`
155-179. The course declares the Cairns standing, the walls standing, the lights set this fight, the ore dug this fight,
the ore beyond the seam's own, the Cracks on each foe (`on: "foe"`) and the rime. The noise declares the noise toward
the next mark and the act's marks. Each `mechanic` names its road, LN190's six. Two readings the counts must meet:

- `packages/sim/src/counts.ts` 426 reads a count raised in an `endTurn` step as raised by the turn, and every delve
  card fires at its turn's end. So each claim's `raisedBy` is `["turn"]` and its `when` is `"turn-end"`. A claim of
  `"card"` reads as contradicted.
- The ore dug and the ore beyond are two counts of ore. `content.count-twice` fails them if taking one away moves what
  the other moves. They differ: the ore dug pays at the fight's close and sizes Tailings Heap, and the ore beyond sizes
  Burst the Vein. Each `says` should state that difference.

Temper's worked edges are shown on the screen (client `Scale.count`) but counted inside a Work, with no function of
their own (ask T7-temper-counts). Declare that count once the course names it. Leave out a spike's own number: it sits
on the card's face, as beast leaves out a card's Loud (`cage/counts.ts` 6-8). Even with every count declared,
`content.core-share` reads 0 until A3-share-laid is answered (section 2).

**B5. Keepsake words from data.** All 47 keepsakes carry `says` that the pack writes (`content/keepsakes/index.ts`
22). `engine.text-from-data` passes but lists all 47 as words "no check holds to their numbers". Core has
`RelicDef.mech` (`content.ts` 115) and `Mechanic.relicText` (`mechanic.ts` 365), which answer A3-relic-words. The edits:
(a) the eleven keepsakes core carries whole (`content/keepsakes/core.ts` 41-53, all but Heavy Pack and Sun-Stone, which
the course also reads) drop `says`, and core words them from their passives; (b) every other keepsake gets
`mech: KEEP[key]`, and the course's `relicText` (the noise's, for its eight) returns the words that
`keepsakeWords` builds from `relic.mech`. If core's passive words for a keepsake read worse than the course's, keep that
keepsake under (b).

**B6. Struck Lode named as kept.** LN226 asks the plan to name Struck Lode in `kept` with LN80, and ask
A3-kept-verdict is answered (`harness/checks/types.ts` 91). `plan.ts` has no `kept`, so `bold.far-stronger` lists
Struck Lode as a card that carries the starter, and `bold.spike-proved` would fault it as self-starting. The edit:
`kept: { delve_lode: "LN80" },` in `plan`.

**B7. Route decks for the census.** The dud census reads Light the Room as `content.census-route-unread`, and 49 cards
are not settled, most read only in the bare starter. The census reads `censusRoutes` from `players/census.ts`
(`packages/discover/src/census-read.ts` 116; `harness/checks/content/dud-census.check.ts` 75), and delve has no such
file. `players/decks.ts` 143-174 already names each road's cards (`BEST_DECKS`). The edit, a new
`yard/games/delve/players/census.ts`:
```ts
export const censusRoutes: readonly CensusRoute[] = (Object.keys(BEST_DECKS) as DelveArchetype[]).map((a) => ({
  id: a,
  cards: BEST_DECKS[a].cards.filter((k) => k in KINDS && !(k in STARTER_KINDS)).map(kindId),
}));
```
The edge deck reads Temper at the starter's tier, so Temper stays dead there until A3-scaler-as-run-plays is answered.

**B8. What stands is worth nothing past its Work.** A thing that stands is worth its ops' worth, less its block, at
every Work (`value.ts` 350-357). Four ops are worth nothing there: `countDouble` (Mirror Stone), `unbatter`
(Gatepost), `oreTwice` (Mother Lode, priced only by the lode's term with a Burst in the deck, `ops/dig.ts` 161-166) and
`carryStatus` with one foe (Fault Line). The search lays each only when its gain shows in the same Work, and then pays
its block at every Work after. Mirror Stone and Gatepost never fired, and Mother Lode plays the same as Mirror Stone in
every census run, score for score. The theory (LN86): the leaf is the cause, not the card. Test it by pricing
`countDouble` as the lode's term prices Mother Lode (the Light the Room lift it adds, times the share of turns the deck
draws Light the Room), and `unbatter` as the batter hits a wall to its right meets each turn. Then read the fire census
again.

## 2. Not expressible yet: what still needs core or the harness

| Need | Why the lane cannot build it | What waits | Ask |
|---|---|---|---|
| A prize stop's stated cards drawn by the run's key | `PrizeCard` (`content.ts` 845) lists cards with no draw. A second bench kind with another list would stand on fewer runs' maps than `content.map-made` asks. | `balance.pool-seen`'s named slot `stop:bench`: Cairn, Drystone Wall and Lampstone in 69% of runs | A3-bench-draw (filed now) |
| A share probe that lays a card | `share.ts` 85-87 looks for a card's `play` action. Delve lays every card in its `endTurn` payload, so all 102 kinds read "never playable on a probe". | `content.core-share`, whatever counts B4 declares | A3-share-laid (filed now) |
| A take weight that sees the partner | The fit weighs each card alone (LN166 (2)). | 17 of the 22 never-fired cards (P2) | A3-fit-partner |
| A scaler read in decks grown as a run grows them | The lab adds Temper to decks with no forged edge. | Temper in routes, strength and census | A3-scaler-as-run-plays |
| Relic hooks on offers, the trader and rests | `EconomyField` (`ops.ts` 426) is unchanged. | Lucky Stone, Tansy's Ledger, Iron Ration, Pedlar's Scale | A3-run-keepsakes |
| Relic hooks on a prize stop's cards | as above | Keld's Tongs, Keld's Good Stone | A3-bench-keepsakes |
| Bread as a count | Nothing in the run counts bread. | Notched Stick | A1-bread (gameplay, A4) |
| An offer that leans to the first choice's road | No economy field. | B10's lean; no card | A3-offer-lean |
| A census inside the smith's range | Two worked edges win 4% to 7.5%; every edge worked wins 97.5%. | Hone, Sledge and Temper in the dud census | T5-census-smith |

One reading gap is left unfiled, because the lane's own loop avoids it: `run/lab/coverage.json` holds no content
hash, so `content.fire-census` cannot tell a reading of other content. It read one made before the join (P1).

## 3. Cards and claims no test or check can prove as built

**P1. The fire census under the gate is stale.** `run/lab/coverage.json` was written 2026-12-12, before the Codex
join (LN365). The gate read it at `fec324f68` without calling it stale (section 2). Remake it in the lane before any
fire finding is acted on: `pnpm sim:coverage --game delve --out <run>/lab/coverage.json`.

**P2. The 22 never-fired cards and Lucky Coin, by cause.** The census says that some cards "play the same in every
run, score for score", and that "the stage finds which" cause holds. In each of its groups (Set the Foot, Landslide,
Counting Stones, Read the Stones, Shatter, Hold the Split; Keld's Mark, Hammer and Gad; Mirror Stone, Mother Lode),
the card reads a count that nothing in the starter makes. None is an effect that does nothing: every op has a test
that fires it (`test/pool/*.test.ts`).

- **Partner cards, priced alone by the fit (17; A3-fit-partner):** Heaped Cairn, Set the Foot, Stand Behind the
  Stones, Read the Stones; Gatepost, Rebuild, Staggered Stones, Get Behind the Wall; Mirror Stone; Burst the Vein,
  Follow the Vein, Hammer and Gad; Deep Echo; Feather and Plug, Split the Stone, Run the Crack, Hold the Split. B7
  proves their pay, in the decks they are meant for. It does not prove their fire: the fire census's searching player
  drafts by the fitted policy. The plan's `unfired` is for a card that never fires by design, and none of these is one.
- **Lucky Find (1):** it feeds the run (+0.40 on the fight, +0.85 raises by act 1's end), and the fit weighs it at or
  below a skip, as it weighs the four below.
- **Plain cards the fitted drafter skips, though the census reads them as paying (4):** with each added to the
  starter, Sap pays +1.70 [+0.09, +3.31] as a feed of the run, Crust of Bread +1.72 [+0.43, +3.00], Cave-In +1.72
  [+0.51, +2.93], and Brace the Door +1.39 [-0.05, +2.83], not settled (`run/lab/census.md` 81-86). The r1 fixer's
  theory, that each is too weak for its deck place, is false on the census's own reading. The cause is the fit: no
  label offered Cave-In, a rare, and the others are weighed at or below a skip. Test it by fitting again with label
  runs that reach the elites and bosses, where rares are offered (LN166 (1)), then reading the fire census again.
- **Lucky Coin:** sold only at the fence, and the fitted drafter weighs a bought keepsake at 0.

**P3. Cards with no test of their own data.** Each of their ops is tested on a stand-in card, and the contract test
holds each card's shape and words, but no test plays the card as the pack deals it: Adze, Hatchet, Hammer, Shim, Sap,
Find the Grain, Every Weak Spot, Cave-In, Pay Dirt, Shake Loose and Pen Them In. Two combine ops in an order no
stand-in tests. Cave-In hits every foe, then stops each one. Whether that first hit draws the meadow's snap depends on
that order (`work.ts` 502-509). Pay Dirt spends the run's ore inside a fight. Give each of the two a test through the
pack's card.

**P4. A scaler read where its count is empty.** Temper (ask A3-scaler-as-run-plays). Use `pnpm discover:routes --tier
reached` (T3-routes-tier is answered) for the routes, and `pnpm discover:tiers` for strength at tier.

**P5. Seeds that read nothing alone** (B2): Light the Room, Burst the Vein and Feather and Plug, if they are chosen.

## 4. Road by road: what to take and what to drop

- **edge.** Take all of it as built. Drop nothing on this lens. Temper (`edge.ts` 28) waits on the lab (P4), not on
  the engine.
- **lamplight.** Take it. Fix Mirror Stone's leaf worth (B8; `lamplight.ts` 50). Add the route deck (B7). Do not seed
  Light the Room (`lamplight.ts` 34) on its own (B2, P5).
- **mason.** Take it. Fix Gatepost's leaf worth (B8; `mason.ts` 42). Rebuild (45) and Staggered Stones (53) wait on
  A3-fit-partner.
- **cairn.** Take it. Heaped Cairn (32), Set the Foot (36), Stand Behind the Stones (43) and Read the Stones (47) wait
  on A3-fit-partner. Their pay is read once B7 lands.
- **lode.** Take it. Burst the Vein (18) waits on A3-fit-partner. If Burst becomes a seed, it reads nothing alone
  (P5). Mother Lode (29) is priced only with a Burst in the deck, which is right for it.
- **quarry.** Take it, with B3 first: without it no measure can show what the road does. Feather and Plug (22) waits
  on A3-fit-partner.
- **neutral.** Add the four cards of B1. Pin Cave-In (56) and Pay Dirt (`lode.ts` 38) with their own tests (P3).
- **keepsakes.** Move the words to data (B5). Keep the seven held out (`content/keepsakes/index.ts` 29-37): each still
  waits on an open ask.
- **plan.** Add `kept` (B6), and delete the four stale `unfired` rows (B1).

## 5. Gate items outside the pool

These block A3's end. Each is one line, because it is not the pool's on this lens.

- `page.says-true` (gate): 67 "Lift <card> off block N" controls change the forecast with no claim on the page. The
  join's drag play brought these controls, and the check passed at the r1 fixer's head. The fix is the client's: each
  lift control states what it changes with `page.ts`'s says attributes.
- `fights.every-fight-ends` (gate): two first-time player runs on the bare starter (the Great Tor, seed 1000003; the
  Ice Cave, seed 1000087) are lost positions while a Starving Wolf's health climbs. The noise's rule, not a card,
  is what LN154 asks to answer.
- LN376's remainder: `packages/sim/src/coverage.ts` 8 still imports `node:fs`, which LN376 says turns the shell bench's
  and stub-frame's typecheck red. Fourteen course events still have no sound (`audio/cues.ts` 137-150).

## 6. Done and open

Done: the pool as built is read whole on this lens. Every card that core can now express is given its exact edit.
The two harness gaps that block bands are filed as A3-share-laid and A3-bench-draw.

Open: the fire census stays red on partner cards until A3-fit-partner is answered (P2). `content.core-share` stays at
0 until A3-share-laid is answered. The bench's named slot waits on A3-bench-draw. Temper's readings wait on
A3-scaler-as-run-plays.
