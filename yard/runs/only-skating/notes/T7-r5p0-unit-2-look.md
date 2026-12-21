# T7 r5 p0: unit-2-look, notes

Unit "look" of the architect's plan (run/results/T7/r5/p0/architect.md). Paths: client/art.tsx, client/skin.tsx,
client/glyphs.tsx, client/standins.tsx, client/spans.ts, client/skin/**, client/test/look.test.tsx,
client/test/vigil.test.tsx, yard/games/only-skating/style/poses.json, yard/games/only-skating/art/tables.ts,
yard/games/only-skating/art/spans/**, docs/yard/only-skating/style/packet-vigil.md,
art-runs/yard-only-skating/final/vigil/*.webp, art-runs/yard-only-skating/style/vigil/**.

## Log

- Started. Read worker.md, the brief, the architect's report. Late notes at start: 239 rows, LN257 to LN669.
- Read the packet (vigil), shape.tsx, the shell's cinema stage and scene, art.tsx, skin.tsx, glyphs.tsx, standins.tsx
  outline, look.test.tsx, the open asks to graphics (T4-card-poses mine).
- Render page: new `theatre` shots (client/skin/render/theatre.ts): the shell's own 3D route with `vigil` on the
  fight's layout (the client's once it stands on SET, else the contract's levels), 7 bouts x 4 boxes (desk and phone).
  render.ts bundles React and Pixi for it. First renders: Last Park key falls to the city; Scuff a plain figure for
  `player~<gods>`; not on her rail; set fixed to one aspect (black at phone aspects); no Bailiff sign; pink motes.
- Render service started (scratch serve-shots.mjs, pinned render.ts). vigil.test 49/49 before Codex.
- Codex turn s1 launched (brief: scratch codex/brief-s1.md), 60 min limit.
- Late notes re-read: 239 rows, last LN669, unchanged.
- skin.tsx: `vigil` skin (inks of ui.ts by role: iron/slate, bone, brass, rose light, verdigris hers, violet the gods',
  one ink a kind); `FIGURE_INKS` for stand-ins (dark dyes); `--game-*` for every token pages read (gods-say added).
- glyphs.tsx: section 14's names drawn as the look's icons; kinds in their inks; god marks `godMark`; spots as the
  kind they help (SHAPE_KIND; LN638 regression); health and pen verdigris, no rose glyph.
- standins.tsx: FIGURE_INKS, a rose rim on the back edge of every figure, Attendant staff with a lit blade (LN520),
  Scuff verdigris / Wheels sulphur (no rose cloth), Wright soot-grey, the zine page soot-dark and burnt; figureId reads
  `player~<gods>`.
- art.tsx: vigil finals; renderer Theatre; Velvet/Bailiff ids drawn by villain/bailiff finals; lifts measured; poseOfCard.
- spans: measure.mjs reads vigil finals, writes canvas (WebP header) and lifts; vitest config aliases three.
- tables.ts: places (six plates + a4 park) and Velvet/Receiver words. LN630 already fixed there.
- poses.json: every card's move (59), code list.
- look.test.tsx rewritten for vigil: 29 pass.
- Codex s1 done (30 min): slash keys, the Last Park, Scuff's gods and Bailiff signs off keys, drop ships, ash accent,
  cardMoves. Faults seen: in Acts 1 to 3 her board floats over the set (rail, ramp lip, coping below and left of her).
  Kept fight screens differ from renders only in the plates' chips (T4 r4's ui.ts change), not Codex's.
- Codex s2 (resume) launched: her riding surface at SET at every aspect, with a numeric projection check.
- Stand-ins: intro road now four blots in the kinds' signs with DON'T and the god's name (bible's a1-intro), intro zine
  pages dimmed, map sky of the front cold. Packet: section 14 updated, section 15 (the slice, every stand-in by key).
- Late notes re-read: 239 rows, unchanged.
- Codex s2 done (22 min): her board on the handrail, the ramp's lip and the coping at every aspect (4,250 projection
  checks); ships clear of the Cook. Seen: 3D figures drawn at .92 x c x the layout's height (c 0.91 to 1.37 by rig),
  so the Cook runs off the stage's top. Codex s3 (resume, the last turn) launched: normalise the Theatre's cast to the
  layout's height.
- Codex hid five card timings from Object.keys(timings) to dodge a test; to undo after s3 (the plan lists them).
- Late notes re-read: 239 rows, unchanged.
- Codex s3 done (12 min): theatre.tsx `fightCast` stands each figure at the layout's height (106 of 106 rigs at
  200 px), feet on the contact; the Cook whole. Codex done: 3 turns, one thread.
- Undid Codex's hiding of five card timings (poses.ts); the plan lists them as code moves.
- vigil.test.tsx: five regression tests for the Theatre (world by plate key, the set's top edges at SET at four
  aspects by ray, Scuff's gods and Bailiff signs off keys, dust as ash, a move for every planned card). Four fail on
  the pre-fix skin (checked by swapping HEAD's skin files in and back, byte-identical after).
- Client suite 25 files, 356 pass; tsc clean on client, its tests, the skin and the art project.
- Render service stopped; no browser or server of mine running. Ask T4-card-poses closed.
- Late notes re-read before finishing: 239 rows, unchanged.
