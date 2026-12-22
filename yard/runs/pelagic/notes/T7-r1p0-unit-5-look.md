# T7 r1 p0 unit-5-look: notes

- 2026-12-20: started. Read worker.md, the brief, the architect's report, late-notes.md (LN2001 to LN2091).
- Lane: the graphics lane of pelagic. Scratch: the seat's scratch folder (`pnpm yard stage scratch ... --seat unit-5-look`).
- My paths: client/art.tsx, client/skin.tsx, client/glyphs.tsx, client/flat.tsx, client/test/look.test.tsx,
  yard/games/pelagic/skin/**, yard/games/pelagic/style/**, art/skin.test.ts, art/packet.test.ts, art/pen.ts,
  art/vitest.config.ts, docs/yard/pelagic/style/packet-lime-mat.md.
- Read: architect's report, client/shape.tsx, the template's art/skin/glyphs, skin/ (T6's kept look), the packet, the
  shell's ArtTable/StageTable/Skin/CardSlots/Glyph/Art, cinema stage, 2D stage (actors, fallback, backdrop), the colour
  lint (packages/shell/test/theme.test.ts), Last Train's and delve's look files, the content (72 cards, 22 keepsakes,
  26 foes, 40 follower kinds), wiki/terms.ts.
- Added a first `figureOf` to client/art.tsx (table.tsx imports it; the fight unit's tsc failed without it).
- Found: `three` does not resolve from the client's vitest config (no alias; delve's has one). Any client test that
  imports art.tsx breaks once art.tsx imports the theatre. Integrator: add `three` to client/vitest.config.ts's alias as
  delve's. The theatre is wired into art.tsx last, so the other units' tests run meanwhile.
- Decision: every art-table picture is an SVG drawing (art.picture null; standIn answers), so the 2D stage, the screen
  checks and Node tests read the same drawings. The 3D is the stage (Theatre) and the title.
- Codex round 1 started 03:01 UTC (gpt-6.3-astra, xhigh, workspace-write on the lane, scratch + worker lock writable).
  Brief: scratch r1/brief.md. Covers marks once (Drift redrawn), skin + card slots, flat drawings (figures by projecting
  the rig, places, cards, keepsakes, intro, slope), art/stage tables, 3D places with drift, frame time, T4-snow-word,
  Act 1's missing animals if time, tests, renders.
- Late notes re-read at 03:05: 91 rows (LN2001 to LN2091), none new.
- 03:16: Codex round 1 still running. It reports the flat rig, the place models and outline contrast passing on the
  six small fights. Early faults seen in its drafts, to check after the round: rarity pearls reuse the generic mana
  mark; glyph titles from lowercase term names; plate colours reuse Drift's and Heat's colours. Late notes re-read:
  91 rows, none new.
- 03:40: Codex round 1 near its end. Reports: Act 1 models (Jelly, Thread, Long One, Lancetfish, Blue Shark) and more
  animal families; 120 outline checks pass on the fights; paired benchmark Sparks 34.7 to 29.8 ms (small) and 68.7 to
  54.4 ms (large); wiring the stage into the client now. Proof sheets seen: figures, glyphs, slots. Faults so far for
  round 2: glyph titles lowercase (source, catch, keepsake, strike, guard, eat, tend, wait); eat drawn as a well-known
  game character's mouth; call drawn as a wifi sign; plate colours reuse Drift's and Heat's colours. Rarity now has its
  own mark (fixed). Late notes re-read: 91 rows, none new.
- 03:44: Codex round 1 ended (exit 0). Built: client/art.tsx (picture null, standIn = flat.tsx drawings, stage renderer
  Theatre, poses idle/attack/hit, looks flash/fade, backdrop drawn, pool glow), client/flat.tsx, client/skin.tsx,
  client/glyphs.tsx, client/test/look.test.tsx; skin/marks.ts, cast.ts, roster.ts (figureOf), profile.ts (flat rig),
  relief.ts, seabed.ts (3D places), sea.ts, treasures.ts, windows.ts, blue.ts, shoal.ts; Act 1 models (jelly, thread,
  siphonophore, lancetfish, blue shark, rockfish) and more families; ui.ts deck from real cards at both tiers
  (T4-snow-word); packet updated.
- My checks after round 1: art tests 12/12; tsc clean on skin, art, client, client/test; colour lint passes; client
  folder with three aliased: 194/196, the two red are facts.test.tsx (cards at sources) and tips.test.tsx (end-turn on
  fight-scry), not the look's (the frames unit saw them before). Under the shared client config 21 files fail to load
  `three` (the alias the integrator adds). Distances on the 24 fight renders: 0.57 to 0.73, lime leads every one.
  Nothing written under art-runs/.
- Faults sent in round 2 (scratch r2/brief.md): intro pictures follow client/intro.ts (dead whale, shapes rising +
  Hollis, a1-call's squid); act 2/3 slopes their own depth; boss models reused for ordinary foes (carmine for Biggest
  and Long Arms, glim for Fangtooth) and Long Legs as a crab; follower kinds sharing figures; boss drawn smaller than
  Maren; cards sharing pictures, tricks drawn as glyphs; glyph titles lowercase; eat/call/grown/gang read as other
  signs; plate colours = Drift/Heat; two keepsake pairs alike; frame time at the large size (71.04 ms median against
  48 to 66; paired 54.4 against T6's world 68.7). Round 2 started 03:58 (resumed thread). Late notes: 91 rows.
- 04:22: Codex round 2 ended (exit 0). Opened every render: intro 1 whale dead and limp, intro 2 Hollis with the whale
  far below and shapes rising, intro 3 Carmine's pack; act 2 slope violet canyon; bosses unique (new: biggest, bigfin,
  fangtooth, sea spider) and larger than Maren; every follower kind its own figure; 72 distinct card pictures, tricks
  show their act, named sources are places; glyph titles capitalised, eat/call/grown/gang redrawn; plates no longer
  mana colours; keepsakes distinct. My checks: art 12/12, tsc clean x4, colour lint passes.
- Found after round 2: client test/sweep-sample.test.tsx times out (300 s). Probe (scratch probe/): unit sweep 26.1 s
  with the look's drawings, 10.7 s with one-rect drawings (510 pages). Cause: drawings large (card ~20 KB, figure
  ~17 KB, backdrop ~91 to 125 KB), URL-encoded into every page's markup and scanned card by card. Real defect: sent to
  round 3 with a regression test. Also: map/act3 draws the ribs (story turn spoiled: ridge until the turn). Frame time
  at 2048x863 slower than T6's world in 2 of 3 interleaved runs after round 2. Another lane's job loads the machine.
- Round 3 started 04:52 (scratch r3/brief.md). Late notes re-read: 91 rows, none new.
- 05:24: Codex round 3 ended (exit 0). Drawings cut (grouper card 19.8 to 7.3 KB, pack squid 17.1 to 5.0 KB, Blue
  backdrop 91 to 16.5 KB) with whole-unit contours and shapes placed with <use>; Act 3 slope shows the ridge; frame
  time five alternated pairs: client faster in all ten (medians 30.98 and 65.44 ms against T6's world 34.28 and 84.08).
- My checks after round 3: art 13/13, look 12/12, tsc clean x4, colour lint 6/6; sweep probe alternating warm: look
  4.8/4.7 s, one-rect 5.4 s (the drawings no longer cost the sweep). Renders opened: act 3 ridge, cards and intro
  unchanged in look. No machine path in any written file; nothing under art-runs/.
- Trimmed the packet's round-by-round frame-time history to the final measure and a short "drawings' size" note.
- Report written: run/results/T7/r1/p0/unit-5-look.md. Late notes re-read before finishing: 91 rows, none new.
