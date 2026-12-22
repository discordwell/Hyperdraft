# A4 r3 p0 author-act-one: notes

- Lane: the gameplay lane of beast (`pnpm yard stage where A4 --game beast`), head be843e2073, clean at start. Scratch:
  the seat's scratch folder (`pnpm yard stage scratch A4 --game beast --round r3 --part p0 --seat author-act-one`).
- Late notes read at start: LN6..LN741 (208 rows). Mine by LN741: the Grey Man (LN701, LN716) and act one's three elite
  places (LN703, LN729, LN730, LN738). Also LN709 (credits), LN713 (rename and replace only), LN739 (no upgrade change).
- The relayed owner request named the coordinator's ADDENDUM-34: it is the source of LN731 to LN740, already in the
  ledger. Its acts-stage part is the integrator's check of LN731 (LN739, LN741); its upgrade census is A5's (LN740).
- Act one's elites (LN703, LN716: SCP-173 early), for the siblings so no two acts take one SCP: before the midpoint,
  SCP-173; after it, SCP-096 and SCP-1048. (Act two's author took SCP-914, SCP-049 and SCP-106 first, so not 049 here.)
  Not taken here: 682, 939, 035, 079, 457, 610, 2521 and the rest.
- The map rule of LN729 is one plan for all three acts (content/map.ts `PLAN`), so act one takes it, once: core
  `KindCount.before` (how many of a counted kind stand before a row) and `PLAN.counts.hard` = three, one before the
  middle row; `spacing.from.hard` 3 (LN730: one or two rows before the middle row 5). Each act then needs its own
  near elite's case at an own row of 3 or 4 (bible day 4 or 5) and its two others at an own row of 5 or more (day 6+),
  so the deal puts the near one before the middle and the two after.
- The Grey Man: a new kind of act one (`beast_grey`, content/act1/things.ts) in the boss room `beast_boss`, at the
  Counting Man's size (LN716, LN432) and his count kept (Lose Count still has a thing to answer). The field is the
  integrator's one rule with two strengths (LN741); act one marks its strength (every second card) beside the kind.
- Done, shared, for LN729: core `KindCount.before` (packages/core/src/content.ts; run/map.ts `countZones`, `mapFaults`)
  with packages/core/test/run/map-count-before.test.ts (passes; its third case shows the spread without the split), and
  content/map.ts `PLAN`: `from.hard` 3, `counts.hard.before` { row 5, one }. Siblings: set your near elite's own row to
  3 or 4 and the other two to 5 or more, or the plan finds no case for the near stop.
- Written (lane), 04:55: mechanics `still`/`shy` (types.ts ThingData, ThingView, CageEvent "watched"/"faced"; data.ts
  readThing; port.ts viewOf; rules.ts the "aimed" case; words.ts lines and rules cage.still/cage.shy). The Grey Man is
  the shared eight's boss, key `grey` (keys.ts THING_KEYS, things.ts), `beast_grey`, in the Counting Man's place at his
  numbers (moves Don't Mind Me 6, Slip Past 8, Grey Hands 4x2, Wipe It Clean 14; counts 1). The Counting Man is gone
  from content. act1/things.ts: scp_173 (still), scp_096 (shy 2), scp_1048 (builds two bears by call), bear; twin is a
  plain fight's thing. act1/index.ts: room_173 (day 4, hard, before the middle), room_096 and room_1048 (day 7, hard);
  eyes and monitor are kind `probe` (cases kept for the forks unit and the fixtures, never dealt); pair is a plain
  fight. fights.ts PieceKind gains `probe`. act3/index.ts boss-1 speaks as thingId("grey") (one line). Bible: boss-1
  the Grey Man (cast, facts, a1-call, a1-locker, a1-late, a1-ninety retitled "On Her Hand", a1-boss, a1-close note),
  three elite scenes a1-statue, a1-sobbing, a1-bears, a1-pair a plain fight; credits for TINAD and the three SCPs.
  Examples still-watched and shy-faced (rules.json cage.still, cage.shy); count-prize and worked-example renamed.
  Tests: pack, map, forks, story (WORD table, the first boss "he", credit form), probes-r8.
- The lane does not load right now: act three's edit is mid-way (content/act3 names a scene the bible lacks). Waiting
  for it before the run of the beast tests.
- Late notes re-read 04:59: no row after LN741.
- 05:50: the lane loads again. Hard rooms' titles retitled off the SCP titles (research.names): Keep Looking (room_173),
  Don't Look (room_096), Bear Hugs (room_1048). Measured from full health on dev seeds with a scratch bench (reference
  and careless players, starter and plain-cover decks, Regular and Hard): SCP-173 and SCP-1048 at their first numbers
  were easier than the rooms they replace for the reference player with the starter (4.0 and 3.5 lost against the
  eyes' 6.0). Set SCP-173 to 26 nerve, 10 push, Scrape Closer 6, Snap 14 (7.0 lost; a player who never aims 11.3, the
  eyes 9.2) and SCP-1048 to 30 nerve, 11 push (11.1 lost with the starter, 13.3 with plain-cover). still-watched
  updated (S left 20, Scrape Closer 6, Snap 14). Game suite 49 files, 1323 pass; tsc clean (game and client).
  Client 500 of 503 pass: the 3D cast's two (every act's new foes have no figure yet, LN710: the stand-in until the
  Mac builds them; the integrator's) and words' belongs (licence-1 "scp 173" against the SCP-173 credit; LN709, LN716).
- Late notes re-read 05:50: no row after LN741.
- 06:05: set numbers measured again (30 dev seeds, Regular and Hard; table in the report). Greedy whole runs (40 dev
  seeds, Regular): act reached 6/31/3. FIELDS { grey: 2 } marked in content/things.ts for the integrator's field. Ask
  A4-act1-wiki filed to words. Report written: run/results/A4/r3/p0/author-act-one.md.
- Late notes re-read 06:05: no row after LN741. Done.
