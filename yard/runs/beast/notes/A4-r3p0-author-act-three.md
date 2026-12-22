# A4 r3 p0 author-act-three: notes

- Lane: the gameplay lane of beast (`pnpm yard stage where A4 --game beast`). Scratch: the seat's scratch folder.
- My part (LN741): the Doorman in his two forms (LN696, LN714), Act 3's three elite places (LN729, LN730, LN738, LN703),
  the optional SCP-3125 fight with its script and close (LN697-LN699, LN705, LN711, LN715, LN723-LN725, LN727, LN728).
  Shared rules (antimemetic field, breakout of LN704/LN717, LN731 check, LN710 ids, doc amendments) are the integrator's.
- Late notes read at start: LN6..LN741 (208 rows).

## Design so far (read of code, before writing)

- The relayed user request (the Mac's ADDENDUM-34: loudness and upgrades) is intaken as LN731 to LN740. LN739: the
  acts round checks Loud/Quiet and changes no upgrade; LN741 gives the LN731 check to the integrator. Act 3's own
  content adds no card and no upgrade.
- The villain the Porter becomes the Doorman (LN696 "in the Porter's place"; the Mac: "in the Porter's place as the
  villain at the gate"). One villain, now fought as Act 3's boss.
- Core closes the run on the last act's boss case at once (run/rewards.ts closeCase), and has no screen for a choice
  after it. The choice to enter SCP-3125's room is made on the end-turn control of the Doorman's fight: a third end,
  "enter", offered when the door at the turn's end will shut on his second form. The shell already draws a module's
  ends; the client lists them by PAYLOADS. The SCP-3125 fight goes on in the same case (cage `cleared` holds the room
  open: CLEARED_MOST 3 = his second form, 3125's part, the terminal).
- His second form comes in through `cleared` when the first is shut in (core rule 54: an arrival on his turn sits out
  the enemy turn, so he is out the turn after).

## Progress (2026-12-21, after the compaction)

- Built: mechanics/cage/gate.ts (the chain: one, two, door, part, script, left, done), the gate's data and check
  (types.ts `GateData`, data.ts), the asides (types.ts `ThingData.aside`; port.ts `things` skips them; cage `aimable` now
  core's default less an aside, so no card aims at the door, the terminal or the portal), the end payload `enter` at
  the open door, and words for unlocked, entered, script, derealized and fade.
- Content: content/act3/script.ts (every quote, dated comment and row), things.ts (079, 035, 682, the Doorman in two
  forms, 3125's part, the spider, the asides; van, tall and fog dropped), act3/index.ts (pieces, chain, flags WON and
  KEPT, the ending's choices).
- Bible: the Porter is the Doorman everywhere a player reads him; a3-boss rewritten (LN696 quote, dated); the elite
  scenes a3-machine-room (day 4), a3-mask (day 7, dread-5 is SCP-035) and a3-reptile (day 8); a3-end lines 13 (walked
  away) and 14 (a spider kept); credits for SCP-079, SCP-035 and SCP-682, read off the wiki's licence boxes and the
  research's entries.json.
- Tests: test/act3.test.ts rewritten for the gate: 23 pass (gate chain, door choice, script turns, T8, flags, whole runs).
- Next: story, map, probes-r8 tests; client (enter payload, captions, fade chip, cast test); a balance probe of the room.
- 05:30: client done: the `enter` end (shape `EndPayload`, turn.tsx, cage.tsx `GoIn` "GO IN" beside END TURN, gestures
  `CONTROL.goIn`), the gate's captions by its chain's stage and the script's turn (dress.tsx), the `fade` chip and glyph,
  beats for the four gate events, the Doorman standing as the Porter's figure (art.tsx `ROLE_ART.villain`), the gate's
  boss page naming the Doorman (grid.tsx; `gateNumber` removed). Tests updated (acts, ahead, cast, dress, facts, fight,
  look). SCP-682 resized to the fog's (58/22; 6, 10, 16; mends 5; with two crawlers): at 64 and mend 10 the frames'
  player lost its room in 6 turns and never saw a3-late. Plan count: Act 3's 19 kinds, Act 2's 16.
- Game suite: 1323 pass. Client: 500 pass, 3 fail: the 3D cast's two (every act's new foes wait for the art tables, the
  integrator's LN710) and words' belongs list (the act-one author's SCP-173 credit line).
- 06:10: correction to the 05:30 line above: a3-reptile is on day 7 (row 6), not 8; at day 8 the map test's seed
  1000850 dealt the machine room twice. The greedy stall at the gate (Regular dev seed 1000017, the Doorman held at 2
  nerve behind 80 bars for 100 turns): the leaf read his second form (150) and the bars the door spends as the price of
  shutting him. Fixed in the cage's value: `CageState.brought` records what each clear brought and the push of the door
  that cleared it; value.ts `roomsBrought` credits both (leaf 40.8 held against 50.5 shut, was 29.5). Regression test
  in test/act3.test.ts (red with the bars credit taken out). Greedy, Regular, 20 dev seeds: 20 lost, none stalled
  (3 in act 1, 15 in act 2, 2 in act 3). Probes: the Doorman's first form took a run's deck 22 turns at no health lost;
  SCP-3125's part beats a starter or a losing run's deck before the script; with health to spare the greedy player plays
  the script to T8 and wins with the flag (spiders took 280 health from T3 to T8). Bots always walk away at the door.
- Also: the Antimemetics Division credit names SCP-3125 too (LN709), stale "Porter" comments in mechanics and client
  updated, art handoff run (Act 3's change list in the report). Game suite 1324 pass, client 500 pass and the same 3 fail.
