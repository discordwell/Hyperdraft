# T7 r10 p0: unit-7-look notes

- Read worker.md, brief, architect.md, late-notes (115 rows, LN6..LN383, same as launch list).
- Lane: yard-trunk-lanes/graphics. Scratch: the game's scratch T7/r10/p0/unit-7-look.
- My paths: client/{art,skin,glyphs}.tsx, client/skin/{world,cast}.ts, client/skin/theatre.tsx, games/beast/art/tables.ts,
  final/gloss/*.png|*.webp|manifest.json, catalog/**, client/test/look.test.tsx.
- Restored from the tag (worktree only, index untouched): 21 added + 8 changed finals, manifest.json, art/tables.ts,
  catalog/gloss/jobs.json. All real files (no LFS pointers); every manifest pose is on disk.
- Restored skin/{world,cast}.ts, skin/theatre.tsx byte for byte. Plan: cast.ts gets an appended makeFallen (a plain
  person rig laid flat, still); theatre.tsx routes fallen/<role> to it. world.ts untouched.
- Cage: card cost is 0 always; the Loud number is an op. table.tsx (fight unit) decides the face's cost slot; my Loud slot
  keeps reading face.cost as the Loud, with the cage's words.
- skin.tsx written (round 1's gloss; Loud tip on the cage's rule; CHALK = PALETTE.chalk). glyphs.tsx written to the
  shape's closed GLYPHS (pen's gone; new: quiet, short, noise, chalk, power, hold, pick, cornered, spooked, starstruck,
  gift, call, cell).
- art.tsx plan: round 1's, heldDoor out, round 1's shut cage becomes `cell`, a new open `cage` (gate ajar), fallen/<role>
  stand-ins lying (poses ["idle"], X eyes, no gore), more trophy stand-ins for the cage's relics, CARD_FINAL
  beast_hundred_days, renderer Theatre. tables.ts: cast fallen_<role> (one lying pose) + places bg/case/<id> with the
  room and LN204's damage, for the 3D redo's handoff.
- art.tsx ported (typechecks clean). skin/cast.ts: appended makeFallen; theatre.tsx routes fallen/<role> to it.
  Rendered the glyph sheet (paper and deep green), the trophies, the fallen and both cages to PNG in scratch (Quick Look):
  each reads; fixed the power glyph's lines (currentColor on paper vanished on the dark ground).
- Next: tables.ts (cast fallen_<role>, places bg/case/<id> with LN204's damage), look.test.tsx, handoff into scratch.
- tables.ts: cast fallen_<role> (one lying pose, no gore) and places bg/case/<id> (room + LN204 damage). Handoff into
  scratch names the fallen with words; the rooms' words do not reach the handoff (it attaches data.places words only to
  keys the tables plan, and beast draws grounds in code). Filed ask T7-handoff-place-words (to harness).
- test/look.test.tsx: 33 pass. Mutation-checked: CARD_FINAL back to beast_day_hundred and theatre's cast = makeCast each
  fail their test. The finals-on-disk test names six restored finals, so it fails on the trunk's art run.
- Added the `calm` glyph beside the closed list (DrawnGlyph), asked the shape to name it (LN153). 33 tests pass; client
  tsc clean. 3D fallen rendered in a browser under the browser slot (closed). Report written:
  run/results/T7/r10/p0/unit-7-look.md. Late notes: 115 rows at the last read.
