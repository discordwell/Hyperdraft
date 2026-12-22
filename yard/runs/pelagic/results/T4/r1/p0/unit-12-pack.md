# T4 r1 p0, unit 12: pack

The pack is in: `yard/games/pelagic/content/index.ts` replaces the scaffold's copy and plays the slice's cards, keepsakes,
foes, fights and kit on the slope's map, with the tuning written in full. Every check of the stage passes on it except
`mechanic.contract`, which fails on two faults that belong to other units. My tests found two new defects, both in other
units' paths. Each now has a regression test that fails until its fix lands.

## What was done

Paths written, all in the gameplay lane:

| Path | What |
|---|---|
| `yard/games/pelagic/content/index.ts` | The pack (replaces the scaffold copy, no scaffold marks). |
| `yard/games/pelagic/content/map.ts` | The map rules: six kinds, Unknowns hidden, at most two a page (LN2043), hard fights at least two a page on two ways. |
| `yard/games/pelagic/content/statuses.ts` | The status table (6 chassis entries) and the nine shown statuses (`SHOWN`). |
| `yard/games/pelagic/test/pack.test.ts` | Replaces the scaffold's test. |
| `yard/games/pelagic/test/game.test.ts` | Tier 0, the players, the map and contract checks, the forks' paths. |
| `yard/games/pelagic/test/example.test.ts` | Section 9's Blue Shark fight. |
| `yard/games/pelagic/test/plan.test.ts` | The plan's counts against the pack. |
| `yard/games/pelagic/test/promises.test.ts` | The promise census. |
| `yard/games/pelagic/test/map.test.ts` | The map, page by page. |
| `yard/games/pelagic/test/mechanic-contract.test.ts`, `test/mechanic.test.ts` | `scaffoldGame` now imported from `yard/harness/scaffold/content/index.ts`. `test/mechanic-words.test.ts` has no such import. |

**The pack** (`content/index.ts`):

- **Cards:** the slice through `sliceCards(NAMED_CARDS)` (content/pool.ts). The three basic sources are marked `basic` (LN2005, LN2030). The kit is `KIT_DEFS` (content/kit.ts). Hard's junk is "Silt". That is 72 cards.
- **Keepsakes:** `SLICE_KEEPSAKES` as relics, each with its rule as `mech`.
- **Foes and fights:** `FOE_DEFS` and `FIGHT_DEFS` (content/foes.ts, content/fights.ts).
- **Acts:** three. Each act's cold opens are its plain fights and its boss is the fallback. Each act has the board leads core requires (a map run reads none).
- **Intro:** the story's `a1-intro` in three picture screens.
- **Run:** the map is `MAP`, with `oneWay: "on"`.
- **Economy:** Maren has 80 health and the run starts with 60 catch. A fight heals nothing, and each act's seam heals nine tenths of what she has lost. A Rest heals three tenths or practises one card. Catch is flat by `FALL_TUNING.catch` and prices are at the middles (LN2068a). The shop is one shelf.
- **Tuning:** the chassis values are off, and `mech.fall` and `mech.ink` carry the full `FALL_TUNING` and `INK_TUNING`, so every fork arm's path resolves.
- **Words:** catch, keepsake, the Rest's "Practise", "The cleaners", "On the floor", and Hard's junk line.

**Tests** (all mine, run with vitest from the lane's `yard/`). 103 of 106 pass. The three that fail are the two regressions below (Tier 0's two policies, and the kit's find), which fail on purpose until their fixes land.

- **`example.test.ts`:** section 9's fight, turn by turn: the shark's move, each draw, what reached Maren, the bill and the Bite, both health totals, the fall, and Bold. Her health ends each turn at 58, 53 (55, then the second ink's bill as turn 3 starts), 51, 51, 46, 44, 44, and she wins on turn 8 at 44. The bodies are 3/3, 3/6 under Curl Up, 4/4, and Brittle Star at 1/3 striking. She eats 5 bites and the shark 3.
  - Break: a first ink that is not given, caught on turn 1 (5 lands, not 2).
- **`pack.test.ts`:** no scaffold is left. The tables point at one another. Eight text-game runs end (4 dev seeds on both difficulties) in about 2.5 s.
- **`game.test.ts`:**
  - Tier 0 runs deep with the random and greedy policies on all 20 fights. This fails: see open item 1.
  - The greedy and t2 players finish all 20 fights (about 3 s and 6 s).
  - `content.map-made` passes. Break: the `content.map-kind-never-met` plant, caught as `content.map-kind-rare`.
  - `content.board-ways` passes. Break: a map with no hard kind, caught as `content.harder-unoffered`.
  - `mechanic.contract` raises no fault outside the two neighbours' faults. Break: the `risk-writes-defining` plant, caught as `mechanic.risk-writes`.
  - Every arm of every fork in forks.json applies to the pack, and `fallTuning`/`inkTuning` read back the value it sets.
- **`map.test.ts`:** 200 dev seeds on each act, with no faults and no stranded stops. It checks the kinds met, rows 0, 10 and 11, the spacing, and the counts of Unknowns and hard fights. It also checks the page words against the story's `page/key/*` strings, that Unknowns show as core's hidden stop and say nothing, and that an Unknown on the run's board offers 2 or 3 ways.
  - Break: the Unknown count removed, caught by the census.
- **`plan.test.ts`:** cards, keepsakes, foes, fights, bosses, acts, colours, statuses, modules, routes, counts, growth, promises and forks all equal the plan.
  - Break: an extra card.
- **`promises.test.ts`:** all 31 promises are named by a running test, none are stale, and this file names none.

**Checks:**

- `npx tsc -p games/pelagic --noEmit`: 0 errors.
- `pnpm yard check --stage T4 --game pelagic`: 9 of 10 pass. Passing: `content.board-ways`, `content.card-words`, `content.map-made`, `engine.promise-examples`, `mechanic.scales`, `mechanic.scales-said`, `page.look-alike`, `research.entries-list`, `research.names-list`. Failing: `mechanic.contract`, on open items 2 and 3.

**Catch and prices, checked on the reference game's wiki** (its Merchant and Gold pages, LN2063e). The flat figures the pack plays are the middles of these ranges. When the trunk's ranges and second shelf land (LN2068a), set:

| | Range (the reference's) | The pack now |
|---|---|---|
| A fight | 10 to 20 | 15 |
| A hard fight | 25 to 35 | 30 |
| A boss | 95 to 105 | 100 |
| A card: common, uncommon, rare | 45 to 55, 68 to 83, 135 to 165 | 50, 75, 150 |
| A keepsake: common, uncommon, rare | 143 to 158, 238 to 263, 285 to 315 | 150, 250, 300 |
| The clean-out | 75, then 25 more each time | 75, step 25 |

Synthesis 11.5's upper ends are one low on three of these: 82, 157 and 262 where the wiki has 83, 158 and 263.

The shop, as 11.5 writes it, holds seven cards, three keepsakes and the clean-out. The pack's one shelf holds five cards (the shop's lean) and three keepsakes. The second shelf's list is the two cards still missing: one of a colour the deck lacks, and one of Maren's own.

## What is open

1. **Kin bites leave the events unfolded** (worst 3). This is the Tier 0 gate, in fall-hunt's `yard/games/pelagic/mechanics/fall/foes.ts`.
   - `huntEats` raises a kin's `hp` and `maxHp` without an `hp` event. A turn in which a kin eats therefore does not fold to the state it leaves: the stragglers' squid folds to 2 while the state has 4. A screen drawn from the events then shows the kin smaller than it is. Tier 0 deep fails on every fight whose kin eat.
   - Fix: after `e.hp += took`, emit `{ e: "hp", unit: { unit: "enemy", uid: by }, delta: took, after: e.hp, cause: "heal" }`.
   - Probed: with that event emitted, Tier 0 deep holds on all 20 fights with both policies.
   - The text game would then say "Squid mends 2, to 4". The pack's `words.foeRecovers` can word it better, but F4's heals arm shares that line.
   - Regression test: `test/game.test.ts`, "Tier 0 on the pack" (fails until fixed).
2. **`mechanic.contract`: the pool's ten keepsakes name rules the fall's keepsake reader does not know** (worst 3). Code `mechanic.fall.fall.keepsake`: `PoolKeepsakeRule` in content/keepsakes.ts is not in the contract's `KeepsakeRule`. This is the integrator's join, as the pool unit says.
3. **`mechanic.contract`: `mechanic.read`** (worst 3). The fall's `endTurn.read` (mechanics/fall/payload.ts) reads "End turn: follower 1 guards the hunter's strike; ink; bite" as nothing. It sits behind item 2 and shows once the keepsakes are joined. The fall-value and ink units already reported it.
4. **The late squid can never be found** (worst 2). `KIT_FINDS` in mechanics/fall/run.ts finds `kit-deserter-late` in `a3-flashes`. That is the story's "The Pack, Freezing", which content/keys.ts `FIGHTS` (the contract's twenty) does not hold.
   - Fix: either key the find on a fight of the pack (`a3-first-frozen`, the frozen pack), or add the fight and raise the plan's count.
   - Regression test: `test/pack.test.ts`, "every fight the kit is found in is a fight of the pack" (fails until settled).
5. **The fight screen's strike number counts the Bold that the proposed orders would raise** (worst 1). Core's intent `byThen` makes the screen show "Strike 8" on a turn the page's table calls Strike 7, whenever her followers could strike. This is core's and the fall's rule as built and may be intended. The example test reads the shark's move, not the number. It is for whoever draws the intent chip to word "8 if you wait".
6. **Boss keepsakes** (worst 1). Both boss keepsakes have rarity `boss`, and core's boss-relic roll draws from all of them. Act 1's boss can therefore offer the Scrap of Glim's Light, Auntie Glim's own. This is for the hunts unit or the integrator if each boss should give its own.

## Left

- The map has no scenes yet. The den, the midpoint and the late scene each need their pictures and the core rows that place them.
- Unknown tips and fights at once wait on core's T3-ways and T3-page asks. The two tipped hard fights (a1-biggest, a2-red) stand as plain hard stops.
- I did not search the pack's new player-visible words (Silt, The cleaners, Practise, On the floor) with `names.py search`: they are common words, and the search writes `docs/yard/pelagic/research/names/searched.json`, which is not one of my paths. `names.py check` lists them as unsearched.
- `plan.counts.scalers` is 11 ("the eleven cards that state a count, beside every Shoal follower"), while `mechanic.scales` finds 41 cards that grow with a count. No check reads the plan's number, so I wrote no test for it.

## Decisions

| Kind | What | Instead of | Evidence | To overrule |
|---|---|---|---|---|
| number | The seam heal is `bossHealMissing` 9000 on both difficulties: nine tenths of what she has lost, so she starts each act at nine tenths or more. | Healing to exactly nine tenths (12) | Core heals only a share of missing health (core run/difficulty.ts) | Set `economy.bossHealMissing` |
| number | Catch is flat at 15/30/100. Prices are at the middles: cards 50/75/150, keepsakes 150/250/300, clean-out 75 then +25. | Ranges (LN2063e) | LN2068a; the ranges are verified above | `FALL_TUNING.catch`, `economy.*Price` |
| shape | One shop shelf: 5 cards, 3 keepsakes, no half price. | 11.5's seven cards | LN2068a | `economy.fence` |
| number | Offer odds: a plain fight 6000/3700/300; a hard fight 0/8000/2000 plus one keepsake; three cards each. | Core's defaults | draft-2 11.1 | `economy.offerOdds`, `eliteRelicOffer` |
| shape | The Unknown's kind id is core's `UNKNOWN_STOP` and is hidden; at most 2 a page; hard fights at least 2 a page on 2 ways. No `once` and no row scenes. | One Unknown a page; scenes on rows | LN2043, 12; core map rules | content/map.ts |
| name | Hard's junk is "Silt", the story's word for the floor. It has no fall data, is never played, and goes out at the turn's end. | The scaffold's stand-in | LN2053 (the "Falling snow" stand-in is gone) | content/index.ts `JUNK` |
| shape | The intro is the story's `a1-intro`, one screen per picture, pictures named `panel/intro_<n>`. | No intro | story 8.1 | content/index.ts `introScreens` |
| test | The contract test admits only the two neighbours' fault classes. It still passes once they are joined. | A pass-only test that fails now | Items 2 and 3 | Tighten to pass-only after the join |
| test | The regressions for items 1 and 4 fail until their fixes land, as fall-hunt's floor regression does. | Leaving them unwritten | The brief's regression rule | Apply the fixes |

## Late notes

All 85 rows read at the start, at each notes append, and before finishing. None arrived during the work.

| Row | Status | How or why |
|---|---|---|
| LN2001 | taken | The pack is named `pelagic` (content/index.ts `PELAGIC`). |
| LN2002 | not mine | The theme is the story's. The pack carries the story's names. |
| LN2003 | not mine | The fight's rules are the modules'. The pack only holds them. |
| LN2004 | taken | `starterDeck` is content/keys.ts `STARTER`, tested in pack.test.ts. |
| LN2005 | taken | Basic sources are marked `basic`, so they are added and removed freely. |
| LN2006 | not mine | The button is the fall's (gang/button units). |
| LN2007 | not mine | T1's research. |
| LN2008 | not mine | The lean is the fall's. The pack carries its tuning in full. |
| LN2009 | not mine | The client (T6, T7). |
| LN2010 | not mine | The wiki (words lane, yard-kit). |
| LN2011 | not mine | Keywords and terms (words unit). |
| LN2012 | not mine | The wiki tutorial. |
| LN2013 | not mine | The pool's makers (pool unit). |
| LN2019 | not mine | The King Below's (LN2022). |
| LN2014 | not mine | Bridges are the pool's. |
| LN2015 | taken | An Unknown is core's event stop with 2 or 3 ways, tested in map.test.ts. What each way pays is the story's. |
| LN2016 | not mine | How the kit is shown (T7). |
| LN2017 | not mine | Fall-play's "marks everything". |
| LN2020 | not mine | The King Below's (LN2022). |
| LN2018 | not mine | The look (T6). |
| LN2021 | not mine | The King Below's (LN2022). |
| LN2022 | taken | LN2019 to LN2021 are listed as not mine. |
| LN2023 | not mine | T1. |
| LN2024 | not mine | T1. |
| LN2025 | not mine | T1. |
| LN2026 | not mine | T1. |
| LN2027 | taken | The pack's own words (Silt, The cleaners, Practise, On the floor) use nothing of Magic's. Card names are cards.ts's. |
| LN2028 | not mine | The modules' rules. |
| LN2029 | not mine | The foe fork (rival unit, forks). Its arm's path resolves on the pack (game.test.ts). |
| LN2030 | taken | The `basic` flag lets the Gang page add and remove basics freely. The button is not mine. |
| LN2031 | not mine | The lean's weight is the fall's tuning. Its fork paths resolve on the pack. |
| LN2032 | not mine | Terms (words unit). |
| LN2033 | not mine | The pack makes no picture. It names picture keys only. |
| LN2034 | not mine | The look (T6). |
| LN2035 | not mine | The slice's look (T6). |
| LN2036 | not mine | A Codex seat's setup. |
| LN2037 | not mine | T6. |
| LN2038 | not mine | T6. |
| LN2039 | not mine | The terms path (words). |
| LN2040 | not mine | T6's folders. |
| LN2041 | not mine | Colour by depth (pool, lean). |
| LN2042 | not mine | Deeds are on hunts' fights and read by fall-run. |
| LN2043 | taken | At most two Unknowns a page (content/map.ts `UNKNOWNS_A_PAGE`), census and break in map.test.ts. |
| LN2044 | not mine | The story's pictures. |
| LN2045 | not mine | Screen words (words, graphics). |
| LN2046 | not mine | The terms path. |
| LN2047 | not mine | T6 directions. |
| LN2048 | not mine | T6 frame time. |
| LN2049 | not mine | T6 flat stage. |
| LN2050 | not mine | T6 hues. |
| LN2051 | not mine | T6 models. |
| LN2052 | not mine | The card face's cost (shell, graphics). |
| LN2053 | taken | The scaffold's stand-in cards are gone: no pack name holds "snow", and pack.test.ts checks that no scaffold key is left. |
| LN2054 | not mine | T6 marks. |
| LN2055 | not mine | A browser seat's setup. |
| LN2056 | not mine | T6 readings. |
| LN2057 | not mine | The modules' turn. |
| LN2058 | not mine | T5 probes. |
| LN2059 | not mine | The modules' rows. |
| LN2060 | not mine | Card words (fall-words). `content.card-words` passes on the pack. |
| LN2061 | not mine | T7. |
| LN2062 | taken | (b, c): catch and prices at the middles, the ranges verified and written above, one shelf. (a, d, e) are the pool's and the fall's. |
| LN2063 | taken | (d, e): the shop's wider list and the ranges, written above for when the trunk's ranges land. (a, b, c) are the pool's. |
| LN2064 | not mine | T7. |
| LN2065 | not mine | T5 probes. |
| LN2066 | not mine | Core asks (core-asks unit). |
| LN2067 | not mine | Measures on the trunk. |
| LN2068 | taken | (a): flat catch, one shelf, ranges and the second shelf written in this report. (b, c) are the pool's and the template's. |
| LN2069 | not mine | The ink's first (ink unit). The example test's break uses it. |
| LN2070 | not mine | T5. |
| LN2071 | not mine | T5 (Carmine's numbers are hunts'). |
| LN2072 | not mine | T5. |
| LN2073 | not mine | T5. |
| LN2074 | not mine | T5. |
| LN2075 | not mine | Vent's number (fall tuning). |
| LN2076 | not mine | T5. |
| LN2077 | not mine | T5. |
| LN2078 | not mine | The pool's cards. |
| LN2079 | not mine | The pool's size. |
| LN2080 | not mine | The pool's looks. |
| LN2081 | not mine | The rival's ramp. |
| LN2082 | not mine | A3. |
| LN2083 | not mine | The floor's limit is fall tuning (`floor`). |
| LN2084 | taken | Maren's health is 80 (`economy.maxHp`). The row's other items are the modules'. |
| LN2085 | not mine | The deed's design (fall-run, hunts). |
