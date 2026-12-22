# T4 r1 p0 unit-11-hunts: foes, fights and the kit

Unit `hunts` of the architect's plan. Paths, all under `yard/games/pelagic/` in the gameplay lane:
`content/foes.ts`, `content/fights.ts`, `content/kit.ts`, `test/hunts.test.ts`. Notes: `run/notes/T4-r1p0-unit-11-hunts.md`.

## What was built

- **`content/foes.ts`**: `FOE_DEFS`, the 26 foes of `keys.ts` in its order. There is one hunter for each fight and six
  kinds of kin, with `mech.fall` as `FallFoe`. A strike is core's `attack` with its hit words. Eat, Grow and Guard are
  the fall's `mech` op, and a Call is `summon` with `upTo` at the floor (`FALL_TUNING.floor`, 6). Every foe's moves come
  round in a cycle.
  - Section 9's shark is as written: 24 health, Strike 5 Through, Eat 3, Strike 7 Through, no kin.
  - Section 10's ring shows Eat 2 first.
  - Every other number comes from the T3 simulation's case table (`foeCase`). A hunter's health is its case's at the
    simulation's 0.8. A kin's health is its toughness, and its strike is its power. A Twice is `times: 2`. The
    simulation's swallow is Gape, its lure Beckon and its "at light" At glow.
  - A hunter's `power` is the mean of its strikes, rounded. `value.ts` reads it as the hunter's strike per turn.
  - The dark hunters are the lamp, the red light and the long arms.
  - Plain hunters and every kin have the role `regular`. Elite hunters are `elite` and bosses `boss`, so Hard raises
    only the hard fights' health (core `difficulty.ts`).
- **`content/fights.ts`**: `FIGHT_DEFS`, the 20 fights in `keys.ts`'s order.
  - Each fight has the story's title and its act, tier, hunter and kin as they stand at the start.
  - The scene is the act's place: The Blue, The Sparks, The Bottom.
  - Each fight except a boss shows its family's mark on its map stop, from the story synthesis 6.2's list.
  - `mech.fall`:
    - Carmine's fight: `{ fall: 20, kit: true }`.
    - The Blue Shark's fight: Bring everyone through, Don't get touched and Win in a crowd.
    - Glim's fight: Don't get touched alone.
    - Every other fight: Bring everyone through and Don't get touched.
  - Exports `fightId`, `WHALE` and `FAMILY_MARK`. A hunt has no steps.
- **`content/kit.ts`**: `KIT_CARDS`, the seven pieces of draft-2 11.4 as named cards. `KIT_DEFS` is their chassis
  cards, keyed by piece as `floor.ts` reads them.
  - Each piece is a follower that costs nothing, has the same face at both tiers and rarity `special`, so no offer
    deals it.
  - Names come from the bible's `collectible`: The First Ones There, The Fish from the Net, The Firefly Squid, The Squid
    Left Behind (both deserters), The One That Hasn't Eaten, The Sea Pigs.
  - Bodies: the deserter fed in Act 2 is 3/3 and the late one 1/1 (LN2042). The firefly squid's `joins` trigger
    Dazzles the biggest kin.
  - `KIT_BODIES` says how many bodies each piece stands as: the first ones there three, the sea pigs two, the rest one.
    A full kit is nine.
- **`test/hunts.test.ts`**: 14 tests on the fixture's game with these joined. All pass in under a second. They check:
  - The ids match `keys.ts`. Each fight is led by its own hunter, with its family and its mark.
  - `fall.check` finds nothing.
  - Each hunter's power and the dark ones are as stated above.
  - Every kin kind stands in a fight or is called.
  - The deeds are as stated above.
  - Each fight opens with its hunter's health, its kin and its fall. Each foe shows its first move, or the next one
    where an Eat meets an empty fall.
  - Three turns of every fight play through the engine. A Call adds one kin.
  - The shark plays as section 9 does: Strike 5 Through, then its Eat is skipped, then Strike 7 Through.
  - Carmine's fight opens on 20. He shows Call, his four squid show Eat 2, and the kit stands on her side, not new.
  - No other fight stands a kit.
  - Each piece is a follower named as the story names it, and its words render.
  - No piece is offered.
  - A full kit is nine bodies.
- **Probe** (scratch only): the first four turns of every fight.
  - Calls add kin, and Broadbill Grows.
  - The long arms' At glow strikes miss on a dark floor.
  - Carmine's ring eats the whale from 20 to 12 on turn 1 and grows to 4/4.

## Checks run

- `tsc -p games/pelagic`: clean for these files. When last run, other units' in-flight `test/pack.test.ts` failed
  against the pack's new `content/index.ts`.
- `vitest run games/pelagic/test/hunts.test.ts games/pelagic/test/map.test.ts`: 24 pass. The pack's map test imports
  `fightId`.
- `pnpm yard check --stage T4 --game pelagic`: the pack's `content/index.ts` now imports `FOE_DEFS`, `FIGHT_DEFS`,
  `fightId` and `KIT_DEFS`. 9 of 10 pass. `content.card-words` reads 144 faces, the kit's included, and passes.
  `mechanic.contract` fails on ten faults, all `relics.<keepsake>.mech.fall`. They are the pool unit's new keepsakes,
  which the fall's keepsake list does not name yet, and none is a foe's, a fight's or a piece's.
- At my last full run, `vitest run games/pelagic` failed 6 tests in `hand`, `block`, `floor` and `pack`. Those are
  other units' tests on the fixture or the pack, and none imports these files.

## Names

I searched twelve new player-visible names with `yard/tools/research/names.py search` in a scratch copy of the
research folder. The lane's `docs/yard/pelagic/research/names/searched.json` is not my path. Judged:

| Name | Found | Taken |
|---|---|---|
| Pack Squid | nothing | as proposed |
| Jelly | foods, a band, games of other things | as proposed: the animal |
| Lancetfish | the fish, a submarine | as proposed: the animal's own name |
| Daggertooth | a fish | as proposed: the animal's own name |
| Loosejaw | the fish; a children's sea-monster book, "Loosejaw the Nightmare Fish" | renamed Stoplight Loosejaw |
| Stoplight Loosejaw | the fish | as proposed: the animal's own name |
| Hagfish Knot | nothing | as proposed |
| Giant Isopod | the animal, a children's book of facts | as proposed: the animal's own name |
| Squid | the animal, Squid Game, software | as proposed: the animal |
| Thread | plain-word uses | as proposed: a plain word |
| Little Light | songs, a hymn, an album, a play | as proposed: a plain phrase, none a creature |
| Bristlemouth | a book series and a recording titled after the fish | as proposed: the animal's own name |
| Isopod | the animal, two games about keeping isopods | as proposed: the animal |

MusicBrainz answered HTTP 503 for several names. Each row has at least one source that answered.
`names.py check` on the scratch copy passes for all twelve names in use. The other names were searched already.

## The contract: changes it needs

The contract files belong to no unit, so I built to them as they stand. These are the changes they need.

1. **A kit of nine.** `initFall` (`mechanics/fall/state.ts`) joins one body per kit piece. Draft-2 11.4 has the
   first ones there as three bodies and the sea pigs as two (promise 30's example: "a kit of nine"). The change: join
   `KIT_BODIES[piece]` bodies of each piece, from `content/kit.ts`. Each extra body waits in `kitWaiting` as the
   others do. Until then a full kit stands as seven bodies.
2. **The firefly squid's flash.** A kit piece's `joins` trigger fires neither at the fight's start (`initFall`) nor
   when a waiting piece joins (`turn.ts`). `join` in `floor.ts` emits the event but runs no card triggers, so the
   piece Dazzles nothing. The change: fire the joining piece's `joins` clauses when the floor joins it.
3. **The late deserter is never found.** `KIT_FINDS` in `mechanics/fall/run.ts` keys the late squid on `a3-flashes`,
   the story's "The Pack, Freezing". That scene is not among the 20 fights of `keys.ts`, so no fight closes as it.
   The change: key it on `a3-first-frozen` (Frozen Squid, the act's frozen pack), or add `a3-flashes` to `FIGHTS`.
4. **The ring's strike.** `keys.ts` has one kind of squid for five fights. The simulation sized them 2/1, 3/2, 2/2,
   2/2 and 3/3, and section 10's ring strikes 3. I built the squid at 2/2, so the ring strikes 2. The change, if the
   ring should strike 3: a seventh kin `kin-ring` (3/3, Eat 2, Strike 3, Guard) for Carmine's fight and his Call.
   The plan's counts of 14.5 would then read 27 foes.
5. **A line for the kit.** `Line` in `content/cards.ts` has no value for a kit piece, so the pieces read `own`.
   Nothing reads a piece's line. The change, if one should: add `"kit"` to `Line`.

## Decisions

- **One squid, 2/2, showing Eat 2, Strike 2, Guard.** 2/2 is the middle of the simulation's sizes and exact for the
  cold and frozen packs. With the Eat in the cycle the ring eats first, as section 10 asks. In a fight that opens on
  an empty fall the Eat is skipped, so the squid strike first. Alternative: 3/3 everywhere, which is section 10's
  ring but a hard first fight for the stragglers. To overrule, change `KIN_SPECS["kin-squid"]` in `content/foes.ts`.
- **Hunter health at the simulation's 0.8, and hunter power as the mean of its strikes, rounded.** The page gives
  only the shark's. To overrule, change `HUNTER_SPECS` in `content/foes.ts`.
- **Deeds.** Draft-2 11.3, as synthesis 12 kept it: two deeds are read in every fight, and Win in a crowd only in the
  Blue Shark's. Glim's fight drops Bring everyone through because Whisk is gone there and `run.ts` reads Bosun and
  Whisk both. Carmine's fight reads none, because a deed pays catch and his fight ends the run. Alternative: only the
  story's `optional` placements (crowd at the shark's, everyone at the biggest's, the long arms' and the unfed's,
  untouched at the fangtooth's). To overrule, change `FIGHT_SPECS` in `content/fights.ts`.
- **Names.** The hunters and kin are the animals the story's scenes show, with each hard fight's hunter named by its
  scene's title. Lancetfish is the story's "long silver fish with a tall sail". Daggertooth stands for teeth that do
  not fit. Stoplight Loosejaw is the red light. Bristlemouth is the fish Glim draws in. To overrule, change `name`
  in `content/foes.ts`.
- **Plain hunters have the role `regular`.** Hard then raises only hard fights. Alternative: `elite` for every
  hunter, as the fixture does. To overrule, change `ROLE` in `content/foes.ts`.
- **Openings and people are left empty.** Every story line found for a fight has a speaker or a long `when`, which
  the case's `Line` would carry. The story stage should place them.

## Late notes

All 85 rows, LN2001 to LN2085, as the file stood at my last read.

| Row | | How |
|---|---|---|
| LN2001 | not mine | T2's title. |
| LN2002 | not mine | T1's theme. |
| LN2003 | not mine | The card shapes are the contract's; the kit pieces use them. |
| LN2004 | not mine | The starter is `keys.ts`'s; my tests deal it. |
| LN2005 | not mine | Core-asks and `gang.ts`. |
| LN2006 | not mine | The button's unit. |
| LN2007 | not mine | T1's research. |
| LN2008 | not mine | The lean's unit. |
| LN2009 | not mine | T7's phone build. |
| LN2010 | not mine | T7's wiki. |
| LN2011 | not mine | The terms' unit. |
| LN2012 | not mine | W1's tutorial. |
| LN2013 | not mine | The pool's. |
| LN2014 | not mine | The pool's bridges. |
| LN2015 | not mine | The Unknowns are the run unit's and the pack's. |
| LN2016 | taken | Each kit piece is a card named as the story names it, so `kitName` shows the things held, never a count. The screen is T7's. |
| LN2017 | not mine | Statics read at use, in `floor.ts`. |
| LN2018 | not mine | T6's look. |
| LN2019 | not mine | The King Below's, per LN2022. |
| LN2020 | not mine | The King Below's, per LN2022. |
| LN2021 | not mine | The King Below's, per LN2022. |
| LN2022 | not mine | The architect lists LN2019 to LN2021. |
| LN2023 | not mine | T1's brief. |
| LN2024 | not mine | T1's research; F1 is the rival unit's. |
| LN2025 | not mine | T1's references. |
| LN2026 | not mine | T1's list. |
| LN2027 | not mine | The cards' own names and colours (`cards.ts`). |
| LN2028 | not mine | The card shapes (`types.ts`). |
| LN2029 | taken | The shown-intent hunt as content: 20 hunters and their kin in the fall's shapes (`content/foes.ts`). F1's deck foe is the rival unit's. |
| LN2030 | not mine | Core-asks and `gang.ts`. |
| LN2031 | not mine | The lean's weights. |
| LN2032 | not mine | The terms' unit. |
| LN2033 | not mine | T6's pictures. |
| LN2034 | not mine | T6's comparison. |
| LN2035 | not mine | T7's look in code. |
| LN2036 | not mine | Codex seats'. |
| LN2037 | not mine | T6's way of running. |
| LN2038 | not mine | T7's stage. |
| LN2039 | not mine | The terms' unit. |
| LN2040 | not mine | T6's folders. |
| LN2041 | not mine | T3's; the lean and F12 measure it at T5. |
| LN2042 | taken | Deeds placed as decided above (`content/fights.ts`). The squid fed in Act 2 comes 3/3 and the late one 1/1 (`content/kit.ts`). Carmine's fight has no deed, as a keepsake from the last boss cannot be used. |
| LN2043 | not mine | The pack's map. |
| LN2044 | not mine | T6's pictures. |
| LN2045 | not mine | T7's screens. |
| LN2046 | not mine | The terms' unit. |
| LN2047 | not mine | T6's seats. |
| LN2048 | not mine | T7's frame time. |
| LN2049 | not mine | T7's flat stage. |
| LN2050 | not mine | G1's hues. |
| LN2051 | not mine | G1's models. |
| LN2052 | not mine | T7's cost marks. |
| LN2053 | not mine | The ask to graphics. |
| LN2054 | not mine | T7's mark. |
| LN2055 | not mine | T7's browser. |
| LN2056 | not mine | T7's readings. |
| LN2057 | not mine | T3's reading. |
| LN2058 | not mine | T5's probes. |
| LN2059 | not mine | T3's. |
| LN2060 | not mine | The words' and value units'. |
| LN2061 | not mine | T7's screen text. |
| LN2062 | not mine | Practised forms and the shop lean. |
| LN2063 | taken | (b) for my names: each foe, fight and piece is one plain animal or the story's title, searched as above. The rest is the pool's and the pack's. |
| LN2064 | not mine | T7's slice. |
| LN2065 | not mine | T5's probe. |
| LN2066 | not mine | The core-asks unit. |
| LN2067 | not mine | The fall's measures. |
| LN2068 | not mine | Catch and the shelf are the pack's tuning. |
| LN2069 | not mine | T5's reading. |
| LN2070 | not mine | T5's reading. |
| LN2071 | not mine | T5 measures it. The fix it rests on is built: the ring shows Eat 2 first (`content/foes.ts`). |
| LN2072 | not mine | T5's. |
| LN2073 | not mine | The forks file. |
| LN2074 | not mine | T5's. |
| LN2075 | not mine | Vent 4 is the tuning's. |
| LN2076 | not mine | T5's. |
| LN2077 | not mine | T5's; F5 carries the Eel. |
| LN2078 | not mine | The counts. |
| LN2079 | not mine | The pool's 56. |
| LN2080 | not mine | The pool's looks. |
| LN2081 | not mine | `rival.ts`. |
| LN2082 | not mine | A3's keepsake sizes. |
| LN2083 | taken | A Call brings a kin only while fewer than the floor's six stand (`upTo: FALL_TUNING.floor`). |
| LN2084 | not mine | The rules as round 2 settled them are the modules'. The docs unit records what I settled (deeds, squid, names). |
| LN2085 | not mine | T5's. |

## Done and open

Done:
- The 26 foes, the 20 fights with their `mech.fall`, and the seven kit pieces are built as data in the contract's
  shapes.
- They pass the fall's check and play through the engine. They are tested, and the pack imports them.

Open, worst first:
1. A full kit stands as seven bodies, not nine. The integrator must change `initFall` (contract change 1).
2. The firefly squid piece Dazzles nothing. The integrator must fire a joining kit piece's `joins` clauses (contract
   change 2).
3. The late deserter is never found, because `KIT_FINDS` keys a fight that is not one of the twenty (contract
   change 3).
4. Carmine's ring strikes 2, not section 10's 3 (contract change 4).
5. Thirteen searched name rows wait to be joined to `docs/yard/pelagic/research/names/searched.json`, by rerunning
   the search and `taken` as in the table above.
6. The fights' openings and people are empty, for the story to place.
