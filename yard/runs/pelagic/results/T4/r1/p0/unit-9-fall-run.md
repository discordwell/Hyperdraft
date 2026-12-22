# T4 r1 p0 unit-9-fall-run: the kit, the Gang page, the button and the lean

The work is in the gameplay lane. Every path below is from the lane's root, and a bare path is under
`yard/games/pelagic/`. Nothing is committed: the integrator commits.

## What I built

| Path | What it does |
|---|---|
| `mechanics/fall/run.ts` | The fall's `run` member. The run state is the kit alone (promise 18). `fallRunClose` pays each deed done (`deedPays` catch, by `gainGold`) on a win. It adds the first ones there (`kit-first`) at a won fight of the kit's act (the collectible's `act`, 3), and a won fight's find (`KIT_FINDS`): an elite's always, another's only while the kit lacks its kind. `fallCarried` is the run line ("Coming to the whale: A, B and C"): each piece by name, never a count (LN2016), and null in the fight the kit stands in. Also `deedDone`, `deedsDone`, `kitName`, `withPiece`, `KIT_KIND`, `CROWD_AT_WIN`, `TOGETHER`. |
| `mechanics/fall/lean.ts` | `leanWeight` (the reward roll's `offerWeight`: `lean.reward` by rank, all of a card's colours held, some held or colourless, none held), `shopWeight` (`lean.shop`), `shopMissing` (the first colour the deck's sources lack, or null), `deckColours`, `coloursOf`, `leanRank`. A basic source is kept out of offers by its rarity, never by a weight of 0. |
| `mechanics/fall/button.ts` | The button: `research/mana/table.py answer` ported with exact whole-number sums (BigInt). `sourceCount` is S, never below 4. `needed` and `consistency` are the needs. `buttonAnswer` gives basics, sources, short colour, curve and needs. `buttonLine` is the one line, or what is held against the answer ("You hold 6 sources; the button says 5.", or at the same count "You hold 4 Glow, 1 Drift; the button says 3 Glow, 2 Drift."). The draws are Pelagic's own (`drawsOf`). |
| `mechanics/fall/gang.ts` | `fallHub`: the button on the board, a reward screen and the cleaners (`atFence`), listed while the basics differ from its answer, worth 1 (`leave.worth`). At an event stop it lists the act's next Unknown's ways (story `choices`), each forced, then any choice a way asks (give up, take one of three, practise, leave out). `fallSettings` is core's setting: `add:<colour>`, and `remove:<colour>` while one is held, which takes the newest. `UNKNOWN_WAYS` holds all twelve Unknowns' ways as rules. Also `unknownPool`, `unknownAt`, `wayOpen`, `pressButton`, `unknownAmounts`. |
| `test/run.test.ts` | 8 tests: promise 18's example and its break, deeds paid and unpaid, Don't get touched, the kit's fixed piece and finds, a loss, the run line. |
| `test/lean.test.ts` | 8 tests: promise 21's reward shares (3, 2, 1 through core's `rollCardOffer`), the shop's (2, 2, 1), a weight-1 card appearing, the never-to-nothing check and its break, the missing colour, F8's and F12's arms read through the tuning, basics. |
| `test/button.test.ts` | 9 tests: promise 20's starter and example lines, the needs against `table.py answer` sum for sum (7 deck sizes x 8 spell shapes), the needs under Pelagic's own draws, S against table.py's formula, pressing, a hand edit that stands, its place on the board, reward screen and Fence and never in a fight, its worth. |
| `test/gang.test.ts` | 13 tests: the basics setting, the act pools, the ways as forced offers, a way's effect and its day's end, a kit piece and the health floor, a way not dealt without its price, promise 21's third part (statically over every way, and through the engine at the cleaners' price and for a follower given up), practise, leave out, the ways' worth. |

The button's numbers are held to the research's tool. The starter answers "5 sources: 3 Glow, 2 Drift, for a curve of
1.5. Drift is 1 short of casting Bosun on turn 2 nine times in ten." Synthesis 9's deck answers "7 sources: 4 Glow, 3
Drift, for a curve of 1.5. Drift is 1 short of casting Bosun on turn 2 nine times in ten." Both lines match
`table.py answer`. The short fact fires on both (LN2084's "never fires in the simulation" no longer holds for them).

## What I ran

- `npx vitest run games/pelagic/test/{run,lean,button,gang}.test.ts`: 38 pass, under 2 s.
- The two breaks fail their examples' own `expect` (`failsItsCheck`). Food carried between fights: the planted `run.close` keeps
  the fall and the planted `init` opens on it. A lean weight of 0: `lean.reward` or `lean.shop` planted as `[3, 2, 0]`
  / `[2, 2, 0]`.
- `npx tsc -p games/pelagic --noEmit`: clean for my files. Two errors remain, both in `test/ink.test.ts` (the ink unit's).
- The whole `games/pelagic` suite: 317 pass, 9 fail, all in other units' files (hand, floor, block, ink). None
  traces to my files.
- `pnpm yard check --stage T4 --game pelagic`: nine checks pass, `engine.promise-examples` among them (31 examined).
  `mechanic.contract` fails only on `mechanic.load`: the pack still loads the scaffold's `case` and `drink`.
- The engine paths run on the fixture with the fall's `settings` and `offerWeight` wired by `withFallModule`, on the
  stub map's rows (`MAP`) with an `unknown` prize kind added. The map is real (core `newRun`). The gang tests copy the
  fixture's one act as Acts 2 and 3 so a later act's stop can end its day.

## For the integrator

These are contract changes. My code works to the contract as written until they land, and each one says how.

1. **`FallState` gains `touched: boolean`** (`mechanics/types.ts`). `initFall` sets it false. `fallAfterHit` in `block.ts`
   sets it true when a hit takes her health. Not a hit: an inked strike halved to 0, or the ink's bill. Until then
   `deedDone(s, "untouched")` reads an absent field and is never paid. After it, `touchedOf` in `run.ts` becomes
   `s.touched`.
2. **`FallRun` gains `met?: readonly Met[]` and `pending?: Pending`**. Move `Met` and `Pending` from `gang.ts` to
   `types.ts`. `GangRun` in `gang.ts` then goes. They ride on the run state now through a cast.
3. **`FallTuning` gains `unknown: UnknownAmounts`** (move the type from `gang.ts`). `FALL_TUNING` sets
   `{ littleHealth: 4, someHealth: 8, littleCatch: 15, someCatch: 30, littleHeal: 8 }`. `unknownAmounts` then reads
   `fallTuning(game).unknown`. Until then it reads `tuning.mech.fall.unknown` over `UNKNOWN_AMOUNTS`.
4. **`mechanics/fall/index.ts`** (fall-play's) adds `offerWeight: leanWeight` and `settings: fallSettings`. Its header
   already names the first. The fixture does not wire them. My tests do, with `withFallModule`.
5. **`cardDefOf` in `data.ts`** (fall-play's) sets `basic: true` on the three basic sources. Core's `removableAt` and
   `practisable` then keep them out of the shop's paid removal and the Study (ask `T4-basic-study` is the sim's side).
   `gang.ts` `isBasic` reads the source data's `basic` as well, so the Unknowns never offer a basic either way.
6. **The pack:**
   - The case ids of the two finding fights must be `idOf("a3-unfed")` and `idOf("a3-flashes")` (`KIT_FINDS`).
   - Each case's `mech.fall` holds its `deeds` and, for the whale, `kit: true`.
   - Each kit piece needs a content card with follower fall data. `floor.ts` `join` throws for a kit piece without one.
     The fixture holds none, so no test stands the kit.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The button reads Pelagic's own draws: six, a draw on turn one, the free redeal as the mulligan | table.py's hand of seven and the London mulligan | mana.md Q-mana-2. table.py refuses the London mulligan for any hand but seven. A hand of seven on the play draws as six and a draw do, and the needs match table.py sum for sum (tested). | `drawsOf` |
| The Unknowns' amounts: a little health 4, some 8, a little catch 15, some 30, a little healing 8. A card at the cleaners' price is `economy.cardPrice.common`. | Other draft numbers | Story 7.5: "amounts are the tuning's". The catch figures sit inside 11.5's fight pay. | `UNKNOWN_AMOUNTS`, then `FallTuning.unknown` |
| A way that gives catch gives "some" | "A little" for some ways | The story's words do not size every catch gain | `UNKNOWN_WAYS` |
| a2-trick's "give up a trick" takes any trick in the deck | Only Maren's own starter tricks | The story names no list. Every trick is hers once in the deck. | `givable` |
| The first ones there join the kit at the first won fight of Act 3 | At the Act 3 call scene | No member of mine runs at a scene. The call comes before Act 3's first fight closes, so the piece is there for every later fight. | `fallRunClose` |
| A deed pays catch only, `deedPays` (10) each | Another reward | Synthesis 12: "each paying a little more" | `fallRunClose` |
| The button is worth 1 health a fight. A way's worth is its gain less its price, at draft rates. | Other rates | 15.6: the research's rule won more runs. Nothing reads these but the cheap run policy. | `fallHub.leave.worth`, `wayWorth` |
| The one-of-three picks lean by `leanWeight` | Even odds | 11.3 and promise 21: every offer of cards leans | `pickThree` |
| a1-boat is out of the pool. Tips are not dealt (a1-swarm's second way, a2-snow's second). | Deal them as unbuilt | Core has no fight at once or tip (asks T3-ways, T3-page open). Story 7.5: never one way, and a way is dealt only when it can be taken. | `built`, once core builds them |
| Don't get touched is never paid until `FallState` keeps `touched` | Read it from health lost | A heal or the ink's bill would make health a false reading | Contract change 1 |
| A basic source is weighted like any card of its colour, and kept out by its starter rarity | A weight of 0 | Core refuses 0, and LN2031 says never to nothing | `leanWeight` |
| The Unknown at a stop: the act's pool in the map's keyed order (`rngKeys.mapCases(act, "unknown")`), the next not met | A roll per stop | Rule 129: one stream per decision. Re-entering a stop deals the same Unknown. | `unknownAt` |
| A health price never takes her below 1 | Allow a run to end on a way | Synthesis 12 | `loseHealth` |
| Taking out a basic takes the newest of its colour | The oldest | A setting undone puts the deck back as it was | `fallSettings.apply` |

## Late notes

`late-notes.md` held 85 rows at every read, the last before this report included. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN2001 | not mine | T2's: the title. |
| LN2002 | not mine | T1's: the theme. |
| LN2003 | not mine | Sources, colours, followers and tricks: the contract types and the pool. |
| LN2004 | not mine | The starter: `content/keys.ts`. |
| LN2005 | taken | Basics added and removed between fights: `fallSettings` (`gang.ts`), core's setting. |
| LN2006 | taken | The button: `button.ts` and `fallHub`, promise 20. |
| LN2007 | not mine | T1's research. `button.ts` ports its `table.py answer` and is held to it. |
| LN2008 | taken | The lean: `leanWeight` for the reward roll. |
| LN2009 | not mine | T7's phone build. |
| LN2010 | not mine | T7's wiki in the game. |
| LN2011 | not mine | Terms: fall-words. |
| LN2012 | not mine | W1's tutorial. |
| LN2013 | not mine | The pool's makers: the pool unit. |
| LN2019 | not mine | The King Below's, per LN2022. |
| LN2014 | not mine | Bridges: the pool unit. |
| LN2015 | taken | Unknowns dealt from a pool in a keyed order, two or three ways each as forced offers. A card is given only for a card given up or at the cleaners' price (promise 21, tested). |
| LN2016 | not mine | T7's screen. `fallCarried` names each piece held, never a count, as it asks. |
| LN2017 | not mine | Statics read at use: fall-play. |
| LN2020 | not mine | The King Below's, per LN2022. |
| LN2018 | not mine | T6's look. |
| LN2021 | not mine | The King Below's, per LN2022. |
| LN2022 | taken | LN2019, LN2020 and LN2021 are listed as not mine. |
| LN2023 | not mine | T1's brief. |
| LN2024 | not mine | T1's research on the foes. |
| LN2025 | not mine | T1's references. |
| LN2026 | not mine | T1's list. |
| LN2027 | not mine | Colours, names and cards: the pool unit. |
| LN2028 | not mine | T3's reading of LN2003. |
| LN2029 | not mine | F1: the rival unit. |
| LN2030 | taken | Basics free (`fallSettings`). The button's one line in the research's form, with Pelagic's colour names ("5 sources: 3 Glow, 2 Drift, for a curve of 1.5"). A hand edit stands, and the line reads what is held against the answer. |
| LN2031 | taken | Stated weights from the tuning (`lean.reward`, `lean.shop`), never 0. The never-to-nothing check and its break. |
| LN2032 | not mine | Terms: fall-words. |
| LN2033 | not mine | T6's pictures. |
| LN2034 | not mine | T6's comparison. |
| LN2035 | not mine | T7's look in code. |
| LN2036 | not mine | Codex seats'. |
| LN2037 | not mine | T6's way of running. |
| LN2038 | not mine | T7's stage. |
| LN2039 | not mine | The terms' shape: fall-words. |
| LN2040 | not mine | T6's folders. |
| LN2041 | not mine | T3's. The lean and F12 measure it at T5. `shopMissing` names the colour the shop would show. |
| LN2042 | taken | The deeds as synthesis 12 settled them: `deedDone` and `deedsDone`, paid `deedPays` in `fallRunClose`. The squid fed in Act 2 keeps the Act 3 find out (`KIT_FINDS`, tested). |
| LN2043 | not mine | Unknown stops placed by the story's counts: the pack. |
| LN2044 | not mine | T6's pictures. |
| LN2045 | not mine | T7's screens. |
| LN2046 | not mine | Rule sentences: fall-words. |
| LN2047 | not mine | T6's seats. |
| LN2048 | not mine | T7's frame time. |
| LN2049 | not mine | T7's flat stage. |
| LN2050 | not mine | G1's hues. |
| LN2051 | not mine | G1's models. |
| LN2052 | not mine | T7's cost marks. |
| LN2053 | not mine | Ask `T4-snow-word`. |
| LN2054 | not mine | T7's mark. |
| LN2055 | not mine | T7's browser. |
| LN2056 | not mine | T7's readings. |
| LN2057 | not mine | T3's reading. |
| LN2058 | not mine | T5's probes. |
| LN2059 | not mine | T3's. The synthesis took it. |
| LN2060 | not mine | Rule words: fall-words and fall-value. |
| LN2061 | not mine | T7's screen text. |
| LN2062 | taken | The shop's lean as F12's built arm (`lean.shop` 2, 2, 1 and `lean.missing`, read through the tuning and tested under both arms). The button wherever the deck changes: board, reward screen, Fence. The shelf itself waits on the trunk (LN2068a). |
| LN2063 | not mine | The slice: the pool unit. |
| LN2064 | not mine | T7's slice. |
| LN2065 | not mine | T5's probe. |
| LN2066 | taken | Items 1 to 4 as they reach my unit: the weight (`leanWeight`, an Unknown's pick too), the setting (`fallSettings`), the button screens (`atFence`), and the ways on core's event stop. The core side is core-asks'. |
| LN2067 | not mine | `measures`: fall-play. |
| LN2068 | taken | The reward weight is `leanWeight`. The shop's weight and missing colour wait for the trunk's shelves, as LN2068a says. |
| LN2069 | not mine | T5's reading. |
| LN2070 | not mine | T5's reading. |
| LN2071 | not mine | T5's. |
| LN2072 | not mine | T5's. |
| LN2073 | not mine | F13 and F3: fall-round. |
| LN2074 | not mine | T5's. |
| LN2075 | not mine | Vent: fall-value. |
| LN2076 | not mine | T5's. |
| LN2077 | not mine | T5's. |
| LN2078 | not mine | Counts: fall-play. |
| LN2079 | not mine | The pool unit. |
| LN2080 | not mine | The pool unit. |
| LN2081 | not mine | The rival unit. |
| LN2082 | not mine | A3's keepsake sizes. |
| LN2083 | not mine | The floor's tuning: fall-play. |
| LN2084 | taken | My parts of it. Pick-of-three beside "none hands over a card" is settled by promise 21 (a card only for a card given up or at the cleaners' price). The button's short fact fires on the starter and the example deck (tested). The rest is other units'. |
| LN2085 | not mine | T5's. |

## Open

1. Don't get touched is never paid until `FallState` keeps `touched` (integrator, contract change 1).
2. A way that starts a fight at once (a1-boat's first) and a way that gives a tip (a1-swarm's second, a2-snow's
   second) are not dealt. a1-boat is out of Act 1's pool, which holds four Unknowns. Waits on asks T3-ways and T3-page.
3. The shop's lean (`shopWeight`) and its card of the missing colour (`shopMissing`) are ready, but no shelf reads them
   until the trunk's shop shelves land (LN2068a). Core's Fence draws its cards unweighted.
4. The Unknowns' run state (`met`, `pending`) and amounts ride outside the contract types (contract changes 2 and 3).
5. Basic sources are not marked `basic` on their content cards (contract change 5). The shop's paid removal and the
   Study can still take one.
6. a1-den's keepsake choice (story `choices`) is a scene, not an Unknown on the chart. Neither `UNKNOWN_WAYS` nor the
   pool holds it.

## Left

- `index.ts` does not wire `offerWeight` and `settings` yet (fall-play's file; contract change 4).
- No test stands the kit on the floor: the fixture holds no kit piece's content card.
- The Unknowns' amounts and the ways' worth are draft numbers for T5 to measure.
