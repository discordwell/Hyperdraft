# T4 r1 p0, unit-10-pool: the slice's other cards, the practised forms and the keepsakes

The unit "pool" of the architect's plan (`run/results/T4/r1/p0/architect.md`). Written in the gameplay lane
(`pnpm yard stage where T4 --game pelagic`). My scratch folder is
`pnpm yard stage scratch T4 --game pelagic --round r1 --part p0 --seat unit-10-pool`. Its files are named below
relative to it.

## What I wrote

| Path | What |
|---|---|
| `yard/games/pelagic/content/pool.ts` | `POOL_CARDS`: the 18 new cards. `POOL`: their keys by line. The practised forms of the 31 cards in `UNPRACTISED` (`PRACTISED_KEYS`, `practisedForms`, `withPractised`). `sliceCards(named)`: the slice whole. |
| `yard/games/pelagic/content/keepsakes.ts` | `NAMED_KEEPSAKES`: the twelve named keepsakes, with the fixture's rules. `POOL_KEEPSAKES`: the ten new ones. `SLICE_KEEPSAKES`: all 22. `PoolKeepsakeRule` and `POOL_KEEPSAKE_KINDS`: the ten new rules, which the contract does not hold yet. |
| `yard/games/pelagic/test/pool.test.ts` | 33 tests. 22 pass in the lane now. The other 11 need the fall to read the ten new rules, so they are skipped until the integrator wires them in. |

The pack unit already builds its game from `sliceCards` and `SLICE_KEEPSAKES` (`yard/games/pelagic/content/index.ts`).

### The eighteen (11.4)

With them, each colour holds 14 cards: 8 followers, 4 tricks and 2 sources beyond the basic. Each colour has 8
common, 4 uncommon and 2 rare. The slice holds 56 cards beside the starter and the basics. Each seam is counted in
one of its colours.

| Card | Colour, rarity | Plain | Practised |
|---|---|---|---|
| Krill | Glow c, {G} 1/1 | Shoal. Rich 1. | It may strike or eat the turn it joins. |
| Flashlight Fish | Glow u, {3}{G} 2/3 | When it joins, two fry join. | When it dies, a fry joins. |
| Barreleye | Glow r, {2}{G}{G} 2/4 | When three or more Shoal followers strike, draw a card. | When it joins, the biggest kin is Dazzled. |
| Light Up | Glow c, {1}{G} trick | Your followers get +1/+0 this round. | Draw a card. |
| Little Fry | Glow c, {G} trick | A fry joins. Draw a card. | The biggest kin is Dazzled. |
| Reef Edge | Glow c, source | Gives Glow mana. When it is laid, the floor glows next round. | (the same) |
| Dim Water | Glow u, seam | Gives Glow or Drift mana. It gives nothing the turn it is laid. | (the same) |
| Tripod Fish | Drift u, {2}{D} 2/4 | When it lives through the hunt's turn, it eats up to 1. | Gulp 1. |
| Basket Star | Drift u, {3}{D} 2/5 | Gulp 2. Rich 2. | Through. |
| Drop-off | Drift c, source | Gives Drift mana. When it is laid, put 1 into the fall. | (the same) |
| Warm Silt | Drift u, seam | Gives Drift or Heat mana. It gives nothing the turn it is laid. | (the same) |
| Limpet | Heat c, {H} 0/3 | Shell 1. | Rich 1. |
| Squat Lobster | Heat u, {1}{H} 1/2 | When it strikes, Vent 1. | Shell 1. |
| Eelpout | Heat c, {2}{H} 2/2 | When it dies, Vent 1. | It may strike or eat the turn it joins. |
| Vent Octopus | Heat r, {2}{H}{H} 2/5 | Shell 1. When it lives through the hunt's turn, Vent 1. | Tend 1. |
| Boil Up | Heat c, {1}{H} trick | Put 2 into the fall. Vent 1. | Draw a card. |
| Hot Seep | Heat c, source | Gives Heat mana. When it is laid, Vent 1. | (the same) |
| Warm Shallows | Heat u, seam | Gives Glow or Heat mana. It gives nothing the turn it is laid. | (the same) |

### The 31 practised forms (11.6, LN2062d, LN2063c)

Each form adds a clause, a keyword or a trigger from the closed list. None raises one number. None makes a guard
into a second striker while it still guards. The words below are what the fall prints for the practised face.

| Card | Practised adds |
|---|---|
| Bosun (grouper) | Shell 1. |
| Hatchetfish | Shell 1. |
| Moray | Through. |
| Firefly Squid | When it joins or dies, the biggest kin is Dazzled. |
| Spawning Run | The biggest kin is Dazzled. |
| Dazzle | Draw a card. |
| Grenadier | Gulp 1. |
| Brittle Star | It may strike or eat the turn it joins. |
| Sea Lily | Rich 2. |
| Feather Star | Tend 1. |
| Sinking | Put 2 into the fall (before the draw). |
| Gobble | Your smallest follower eats up to 1 now and does not rest. |
| What Falls | Draw a card. |
| Scaly Snail | Tend 1. |
| Vent Shrimp | When it dies, Vent 1. |
| Tube Worms | Shell 1. |
| Jet | Vent 1. |
| Spout | Draw a card. |
| Hot Plume | Put 1 into the fall, then vent the whole fall (LN2075: it stays the strongest card on the whale, and it never vents nothing). |
| Slime Eel | Gulp 1. |
| Glass Shrimp | Rich 1. |
| Hairy Crab | When it lives through the hunt's turn, it eats up to 1. |
| Scale Worm | Rich 1. |
| Pyrosome | When it joins, a fry joins. |
| Hot Light | A fry joins (after the glow, before the Vent). |
| Feel Around | Add one mana of any colour. |
| Grab | Draw a card. |
| Change Colour | Draw a card. |
| Out of the Cloud | Stop the next hit on Maren this round. |
| Long Jet | A foe it kills leaves 1 more in the fall. |
| Pick Through | Add one mana of any colour. |

### The keepsakes (8.3)

There are twenty in the pool and two boss keepsakes. By rarity the pool's twenty are 6 common, 8 uncommon and 6 rare.
The twelve named ones hold the fixture's rules, and a test checks that the two agree. The ten new ones each name one
rule. Each is read at one place the fall already has.

| Keepsake | Rarity | Words | Read where |
|---|---|---|---|
| Cracked Jar | c | Each tend puts 1 more into the fall. | round.ts, the tend in 6d |
| Picked Bones | c | Each follower of yours that dies leaves 1 more in the fall. | floor.ts `followerDies` |
| Bright Pebble | c | Each fight starts with a fry on your floor. | turn.ts `fallTurnStart`, turn 1 |
| Pearl Shell | c | At the start of your turn, if your sources give two or more colours, put 1 into the fall. | turn.ts `fallTurnStart` |
| Jawbone | u | Gulp eats up to 1 more. | round.ts `strike` |
| Sea Glass | u | When three or more Shoal followers strike, Vent 1. | round.ts 6d, beside the `shoalStrike` triggers |
| Crab Claw | u | What the hunt's dead put into the fall counts as put down by you. | floor.ts `foeSinks` |
| Cuttlebone | u | When you ink, Vent 1. | round.ts `fallTurnEnd`, after Bold |
| Sunken Log | r | An eater takes up to 3 from the fall, not 2. | round.ts 6a; payload.ts's two forecasts |
| Pumice | r | When you Vent, each kin takes 1 too. | cardop.ts `vent` |

What each one serves: the fall (Cracked Jar, Picked Bones, Jawbone, Crab Claw, Sunken Log), Shoal (Bright Pebble, Sea
Glass), Vent (Sea Glass, Pumice), ink (Cuttlebone) and a second colour (Pearl Shell).

## For the integrator: the wiring, checked

`wiring.patch` in my scratch folder is 330 lines. It applies cleanly to the lane as it stands now (`git apply
--check`). It holds:

- `mechanics/types.ts`: `KeepsakeRule` gains `| PoolKeepsakeRule`, imported from `content/keepsakes.ts` as a type.
- `mechanics/fall/data.ts`: `KEEPSAKES_FALL` gains `...POOL_KEEPSAKE_KINDS`. `keepsakes.ts` imports only the two
  module ids from `types.ts`, so this adds no import cycle.
- The ten reading sites listed above. `round.ts` gains `keepsakeN(es, k)`.
- The words in `words.ts` `keepsakeText`, the roles in `terms.ts` `keepsakeRoles` and the worth in `value.ts`
  `ruleWorth`. All three are exhaustive switches. The worth uses value.ts's own constants.
- `content/cards.ts`: `NAMED_CARDS` becomes `sliceCards(NAMED_38)`. `sliceCards` gives the same result when it runs
  twice, so the pack's call still holds.

I ran the patch on a copy of the game in scratch:

- With the patch, all 33 tests in `test/pool.test.ts` pass. That includes the ten fights that show each new rule at
  work against the same fight without the keepsake.
- `fallCheck` on the pack's game is clean.
- No other test fails, except the six that already fail in the lane (see below) and the four that the join itself
  changes:
  - `test/scales.test.ts` `GROWS` gains these statements. Grenadier, Vent Shrimp, Jet and Hairy Crab: food. Slime
    Eel: food and Shoal strikers. Krill and Barreleye: Shoal strikers. Tripod Fish, Basket Star, Squat Lobster,
    Eelpout, Vent Octopus, Boil Up and Hot Seep: food. The full list is `scales-after-join.txt`. Its break plants Jet,
    which now states food, so the break needs a card whose numbers are all fixed, such as Nip.
  - `test/words.test.ts` `SAID` needs the practised words. They are in `words-after-join.txt`. The forms changed one
    thing after I took that list: Feather Star's form is Tend 1.
  - `test/terms.test.ts`: Dazzled is now made by Barreleye, Little Fry and Spawning Run too.
- `content/keys.ts` should add `POOL`'s keys to `NAMED` and `POOL_KEEPSAKES`' keys to `KEEPSAKES` (keys.ts's header
  asks for this).

## Checks run

- `npx tsc -p games/pelagic`: clean for my files. Errors remain only in `test/pack.test.ts`, which the pack unit is
  still writing.
- `npx vitest run games/pelagic/test/pool.test.ts`: 22 pass and 11 are skipped in the lane. All 33 pass with the
  patch.
- The game's whole fast suite in the lane: 436 pass, 11 are skipped (mine) and 6 fail. The six are in other units'
  files: block, floor, hand and pack. None of them imports my files.
- `pnpm yard check --stage T4 --game pelagic` in the lane fails on one gate. Every other check passes:
  content.board-ways, content.card-words (band), content.map-made, engine.promise-examples, mechanic.scales,
  mechanic.scales-said, page.look-alike, research.names-list.
  - The failing gate is mechanic.contract. It fails only on the ten new keepsakes (`relics.<key>.mech.fall`: "a
    keepsake of the fall's names one of its rules"). The pack uses them, and the fall does not parse them until the
    patch is in.
- Names:
  - `titles.py check`: none of the 28 names that ship, and none of the names I weighed, is among 34,375 Magic titles.
  - `names.py search`: I searched all 28, and the 4 names I weighed and left, on a copy of the research folder in my
    scratch folder (`research/names/searched.json`). `names.py lint` and `check` pass there.

| Name | Found | Taken as |
|---|---|---|
| Small Fry | a video game, a film, an album | renamed Little Fry: a video game has the title |
| Fish Bone | a video game | renamed Picked Bones: a video game has the title |
| Abalone | a board game and a video game | renamed Pearl Shell |
| Driftwood | video games | renamed Sunken Log |
| Krill, Flashlight Fish, Barreleye, Tripod Fish, Basket Star, Limpet, Squat Lobster, Eelpout | works hold the animals' names | as proposed: the animal's common name, for a piece that shows it |
| Jawbone, Sea Glass, Crab Claw, Light Up, Boil Up, Drop-off | films, novels, albums, a dish | as proposed: plain words for the thing, and no game has the title |
| Vent Octopus, Reef Edge, Dim Water, Warm Silt, Hot Seep, Warm Shallows, Cracked Jar, Bright Pebble, Cuttlebone, Pumice, Little Fry, Picked Bones, Pearl Shell, Sunken Log | none, or only the thing itself | as proposed |

## Decisions

| Kind | What | Instead of | Evidence | To overrule |
|---|---|---|---|---|
| data | Each seam has `rested: true`. | An unrested seam. | mana.ts `openSeams` spends an unrested seam on the turn it is laid, which its words deny. | Set `rested` false and make mana.ts skip a seam laid this turn. |
| contract | Sources beyond the basic are not practised: both faces are the same. | A practised face for each source. | `SourceData` belongs to the card, not to a face (types.ts). | Make `SourceData` per face, or let a face's `does` run as it is laid, then write the six forms. |
| data | Each seam is counted in one colour: Dim Water Glow, Warm Silt Drift, Warm Shallows Heat. | Counting the seams as bridges. | 11.4 gives each colour two sources beyond the basic, and the six make two each. | Change `line` in pool.ts. |
| design | Reef Edge glows next round. The seams never glow. | Any Glow source glowing the floor when it is laid (the rule line `fall.glow`). | 11.4: "the floor glows the round after it is laid". | Give a seam `onLay: [{ do: "glow" }]`. |
| design | Feather Star's form is Tend 1, not a second look when it eats. | Look again on eating. | LN2080 and F9 hold the pool's looks at three, and that form was Whisk's own. | Change pool.ts `FORMS["feather-star"]`. |
| design | Pick Through's form adds mana and keeps "if you looked already". | Always draw. | F9 measures the second look. Its words are 34, within `cards.words`. | Change `FORMS["pick-through"]`. |
| design | Each new keepsake is a new rule kind, read at one place the fall already has. | Keepsakes as core passives. | 8.3 and the contract: a keepsake is `mech.fall`. | Remove a kind from `POOL_KEEPSAKE_KINDS` and its case. |
| design | Cuttlebone is read at the fall's turn end, from her ink flag or the given first ink: "When you ink, Vent 1." | Acting in the hunt's turn, or feeding the fall. | The fall has no hook at the start of the hunt's turn, and food added then feeds the hunt. L62: the fall may read the ink, and the ink never writes the fall. | Move the reading site. |
| design | Pearl Shell (a second colour) instead of a keepsake that adds one to the inks a card counts. | Squid Pen. | Only Black Water reads inks in the fall, and 8.3 asks for one keepsake that serves a colour. | Swap it in `POOL_KEEPSAKES`. |
| code | The ten new keepsakes' words, roles and worth live in the fall's files (the patch), not in keepsakes.ts. | Helpers in keepsakes.ts. | The named twelve's words live in words.ts, and keepsakes.ts stays a data leaf with no cycle. | Move the cases. |
| name | Four renames: Small Fry, Fish Bone, Abalone and Driftwood. | Keeping the names. | Each is a game's exact title. Precedent: Red and White and The Garden were renamed the same way. | Rename in pool.ts or keepsakes.ts, and in the test's `KEEPSAKE_SAID`. |
| data | Drift's followers cost 1, 2, 2, 2, 2, 3, 4, 4. | Two at each cost. | The named six put four at cost 2. With two new followers, one cost stays short. | Change a named card's cost (8.1). |

None of the eighteen is far stronger than the rest. The strongest of them is the Vent Octopus. Hot Plume stays the
strongest card in the pool (LN2075, LN2060c).

## Late notes

`run/late-notes.md` held 85 rows at every read, the last one just before this report.

| Row | | How, or why not |
|---|---|---|
| LN2001 | not mine | T2's: the title. |
| LN2002 | not mine | T1's: the theme. |
| LN2003 | taken | The eighteen use only the fall's rules. No name is Magic's (titles.py, 0 of 34,375). |
| LN2004 | not mine | The starter (keys.ts). |
| LN2005 | not mine | Basics between fights (core-asks, gang.ts). |
| LN2006 | not mine | The button. |
| LN2007 | not mine | T1's research. |
| LN2008 | not mine | The lean (lean.ts). |
| LN2009 | not mine | T7's phone build. |
| LN2010 | not mine | T7's wiki in the game. |
| LN2011 | not mine | Keywords as terms (fall-words, words lane). My words use only terms that exist. |
| LN2012 | not mine | W1's tutorial. |
| LN2013 | taken | A test: every count a coloured card reads has a common maker in that colour. |
| LN2019 | not mine | The King Below's, per LN2022. |
| LN2014 | taken | Warm Shallows (Glow and Heat), Dim Water and Warm Silt join colours. Sea Glass joins Shoal and Vent, Cuttlebone ink and Vent, Pearl Shell a second colour. |
| LN2015 | not mine | Events (fall-run). |
| LN2016 | not mine | T7's screen. |
| LN2017 | taken | Each new keepsake is read where it is used, and none is stamped on a body as it joins. |
| LN2020 | not mine | The King Below's, per LN2022. |
| LN2018 | not mine | T6's look. |
| LN2021 | not mine | The King Below's, per LN2022. |
| LN2022 | taken | LN2019, LN2020 and LN2021 are listed as not mine. |
| LN2023 | not mine | T1's brief. |
| LN2024 | not mine | T1's research. |
| LN2025 | not mine | T1's references. |
| LN2026 | not mine | T1's list. |
| LN2027 | taken | Own names for the 28, each checked against Magic's titles and searched. |
| LN2028 | not mine | The rules' reading (types.ts). |
| LN2029 | not mine | The foe fork (rival). |
| LN2030 | not mine | Basics and the button. |
| LN2031 | not mine | The lean's weight. |
| LN2032 | taken | No new rule word. The ten new keepsakes' roles use the existing terms (in the patch to terms.ts). |
| LN2033 | not mine | T6's pictures. |
| LN2034 | not mine | T6's comparison. |
| LN2035 | not mine | T7's look in code. |
| LN2036 | not mine | Codex seats'. |
| LN2037 | not mine | T6's way of running. |
| LN2038 | not mine | T7's stage. |
| LN2039 | not mine | Terms in content/terms.ts (fall-words). |
| LN2040 | not mine | T6's folders. |
| LN2041 | not mine | T3's; T5 measures it. |
| LN2042 | not mine | Deeds (fall-run). |
| LN2043 | not mine | Unknowns (pack). |
| LN2044 | not mine | T6's pictures. |
| LN2045 | not mine | T7's screens. |
| LN2046 | not mine | Terms by path (words). |
| LN2047 | not mine | T6's seats. |
| LN2048 | not mine | T7's frame time. |
| LN2049 | not mine | T7's flat stage. |
| LN2050 | not mine | G1's hues. |
| LN2051 | not mine | G1's models. |
| LN2052 | not mine | T7's cost marks. |
| LN2053 | not mine | Ask T4-snow-word (architect). |
| LN2054 | not mine | T7's mark. |
| LN2055 | not mine | T7's browser. |
| LN2056 | not mine | T7's readings. |
| LN2057 | not mine | T3's reading. |
| LN2058 | not mine | T5's probes. |
| LN2059 | not mine | T3's; the synthesis took it. |
| LN2060 | taken | (a) Each card says what it does in the rule's words. (b) The words are plain and short: I cut one long form (Feather Star). (c) The strongest card is named above. |
| LN2061 | not mine | T7's screen text. |
| LN2062 | taken | (a) 14 a colour at each kind, with makers and readers and bridges. (d) Every form changes what the card does, and promise 27 is tested on all of them, with its break. |
| LN2063 | taken | (a) The slice is built whole. (b) The names say one plain thing. (c) Both tiers are data. |
| LN2064 | not mine | T7's slice. |
| LN2065 | not mine | T5's probe. |
| LN2066 | not mine | Core asks (core-asks). |
| LN2067 | not mine | Measures (core-asks, fall). |
| LN2068 | taken | (b) The eighteen use only clauses that exist, and the keepsakes join lines. (a) and (c) are not mine. |
| LN2069 | not mine | T5's reading. |
| LN2070 | not mine | T5's reading. |
| LN2071 | not mine | T5's. |
| LN2072 | not mine | T5's. |
| LN2073 | not mine | F13 (fall-round). |
| LN2074 | not mine | T5's. |
| LN2075 | taken | Hot Plume's form keeps it the strongest, and the new Vent cards pay the tuning's vent. |
| LN2076 | not mine | T5's. |
| LN2077 | not mine | T5's; F5. |
| LN2078 | taken | Cuttlebone pays the ink. Bold still has no keepsake, as the architect read this row. |
| LN2079 | taken | The 56 are built, six sources are played in tests, and Glow and Heat are joined. |
| LN2080 | taken | No new look: the looks stay Whisk, Feather Star and Pick Through, and no form adds one. |
| LN2081 | not mine | The rival's ramp. |
| LN2082 | not mine | A3's measure. The pool of twenty it reads is built. |
| LN2083 | not mine | The floor's size (fall-play). |
| LN2084 | not mine | The rules as round 2 set them (fall, pack). |
| LN2085 | not mine | T5's. |

## Done and open

Done: the eighteen cards, the 31 practised forms and the 22 keepsakes, all as data in the contract's shapes, with
tests. The wiring for the ten new keepsake rules is written and checked as a patch for the integrator.

Open, worst first:

1. **The T4 gate fails on mechanic.contract until `wiring.patch` is applied.** The pack holds the ten new keepsakes,
   and the fall does not parse them yet. With the patch in, the pack's game parses clean.
2. **A source beyond the basic can be practised in core and nothing changes.** Core's `practisable`
   (`yard/packages/core/src/run/off-duty.ts`) skips only `basic`, and `cardDefOf` sets no flag for any source. This
   needs a contract change: a per-face `SourceData`, or a module member that says a card has no practised form. The
   basic sources need the flag too.
3. **Mussel Shell's `mostHealth` is read by no code.** Only its words and its worth name it, so "+6 most health" never
   happens. It is not my code. The pack or the fall should apply it.
4. **The join changes three other units' tests:** scales GROWS and its break, words SAID, and terms' Dazzled makers.
   The lists are above and in my scratch folder.
5. **The searched names' rows are in my scratch copy of the research folder.** The research folder is not in my paths.
   They belong in `docs/yard/pelagic/research/names/searched.json` and research.md's table.
6. **Drift's followers stay one short at costs 1 and 3** (the named cards' curve).
