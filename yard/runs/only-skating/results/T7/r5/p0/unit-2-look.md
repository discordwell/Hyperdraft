# T7 r5 p0: unit-2-look

Stage T7 (the slice) of `only-skating`, round 5, unit "look" of the architect's plan (`run/results/T7/r5/p0/architect.md`),
2026-12-20. Lane: graphics. My changes are uncommitted, in my unit's paths only. Paths are from the lane's root
(`yard/...`, `docs/...`, `art-runs/...`) or the run folder (`run/...`); `client/`, `art/` and `style/` below are
`yard/games/only-skating/client/`, `yard/games/only-skating/art/` and `yard/games/only-skating/style/`.

**In one line.** The played client now draws the kept `vigil` look and nothing of the retired zine ink: the stage's
renderer is the Theatre, which Codex fitted to the client's real layout in three turns (each place on its plate key,
Scuff's board on what she rides at every aspect, her gods and a Bailiff's god read off their keys, every figure at the
layout's height); the 2D fallback draws vigil's finals; the page's inks, glyphs and stand-ins are vigil's; every card
has a planned move.

## What I did

- **`client/art.tsx`.** Finals from `final/vigil` by vite glob (78). `stage.renderer = Theatre`. A figure key is drawn by
  the finals of the figure it is (`finalIdOf`): Scuff's `hero`, `player` and `player~<gods>` by `player`; Velvet by
  `villain`; every Bailiff (`bailiff_<kind>`, `rails_bailiff`) by `bailiff`; no final lent to another figure
  (`look.figureArt` is `ART.foe(id)` for every foe). Poses are each figure's rendered poses; the 720 is her spin.
  `LIFTS` are measured off the finals (her pop 0.092, attack 0.127, spin 0.197, grab 0.211; Velvet's attack 0.104 and
  hit 0.083), since the look renders all poses on one feet line and the 2D stage stands each on its own foot.
  `poseOfCard` gives the 2D stage's final for a card (its kind's move). The veil is gone (`darkKey` is the key itself,
  kept for its callers); `canvasOf` reads the measured canvases.
- **`client/skin.tsx`.** One skin, `vigil`: the composed overlay's inks (`client/skin/ui.ts`) by role, value for value:
  iron and slate panels, bone letters, dull brass, rose for the light alone, verdigris Scuff's (focus, her health),
  violet the gods' alone, one ink a kind. Every `--game-*` token a page reads is written (`gods-say` added for
  offer.tsx). `FIGURE_INKS` for the stand-ins.
- **`client/glyphs.tsx`.** The packet's section 14 done: the look's own symbols under the client's names; each kind its
  symbol in its one ink; each god's mark the look's `godMark`; Dues the gods' crack; health and the map's pen in her
  verdigris; no glyph in the war's rose. A skate spot's shape is drawn as the symbol of the kind the pack says it helps
  (`SHAPE_KIND`): LN617, LN638.
- **`client/standins.tsx`.** The twelve plain parties and every key with no final in the stand-in inks: dark
  silhouettes with a thin rose rim along the back edge. The Attendants' stand-in holds a staff with a lit blade
  (LN520); Scuff's parka verdigris and Wheels's shawl sulphur (no rose cloth, L58); the Wrights soot-grey. The zine's
  page (the run page's backdrop and the intro's road) is soot-dark and burnt at its edges; the intro's road carries the
  bible's four blots, each in its kind's sign with DON'T and its god's name (`a1-intro`'s third picture). `figureId`
  reads `player~<gods>`.
- **Spans** (`client/spans.ts`, `art/spans/**`): measured again off the vigil finals, with each final's canvas from its
  WebP header and each pose's lift.
- **`art/tables.ts`.** Words for the six place plates the client draws and the Last Park's case, Velvet as the last
  fight's foe (with `hang`) and the Receiver. LN630's lines were already mended there. A style drawn in code asks the
  handoff for no words, so the handoff's "no words" is unchanged for `vigil`.
- **`style/poses.json`.** A move for each of the 59 cards she can play (`cards`), every move made in code (`code`).
- **The packet** (`docs/yard/only-skating/style/packet-vigil.md`): section 14 brought to the client; section 15, what the
  played game draws, with every stand-in by key; the slice's Codex rounds in section 11.
- **The render page** (`client/skin/render/`): `theatre` shots, the shell's own 3D route (`cinema/scene.tsx` `world`)
  with `vigil` on the client's layout, 7 bouts at 1024 x 768, 1440 x 900 and the phone's 712 x 300 and 932 x 430, with
  each contact marked; render.ts bundles React and Pixi for it. Working renders only.

## Codex (LN493, LN517, LN527)

`codex exec --skip-git-repo-check -m gpt-6.3-astra -c model_reasoning_effort=xhigh`, one fresh thread, three turns (64
minutes in all), writing only in `client/skin/`; I ran the render script for it from a request folder (ask
`T6-sandbox-render`) and opened every render. Briefs and transcripts are in my scratch.

| Turn | What I saw in the renders | What it did |
|---|---|---|
| 1 | `bg/park/last` drew the Holy Stair; Scuff a plain figure for `player~spin`; no Bailiff sign; the set fixed to one aspect (black at a phone's); pink motes | Slash keys choose the place; the set fitted to the canvas's aspect on its first draw (`world.ts` `fitView`, `terraces.ts` `fightTerraces`); her gods and a Bailiff's god off the keys (`cast.ts`); the front's ships in the played sky; a charcoal accent; `cardSpecs`, `cardMoves` and timings (`poses.ts`) |
| 2 | Her board floated over the rail, the ramp's lip and the coping in Acts 1 to 3 | Fixed the set's width at its depth, proved at five aspects by projection (4,250 checks) before the pictures |
| 3 | 3D figures at `.92 x c x` the layout's height, `c` from 0.91 to 1.37 by rig; the Cook off the stage's top | `theatre.tsx` `fightCast`: each rig measured at rest and stood at the layout's height, feet on its contact |

Every final and every composed screen came out unchanged. The kept fight screens differ from a render now only where
T4 r4's `ui.ts` already changed them (no Rattled, Slowed or closing chip on a foe; Lord Alabaster's intent): not
re-kept, so `style/vigil/screens/` stays T6's record. I removed one thing Codex wrote: it hid five card timings from
`Object.keys(timings)` to pass a test; the plan now lists them as code moves.

## Tests

- `client/test/look.test.tsx`, rewritten for vigil: 29 pass. Regression tests among them: Scuff drawn alike with any
  gods on her key; Velvet and the Bailiffs drawn by their figures' finals; a skate spot drawn as its kind's symbol
  (LN638); her air poses lifted off the floor; a move planned and a final drawn for every card (ask `T4-card-poses`).
- `client/test/vigil.test.tsx`: the 49 kept, and five new for the Theatre: the world chosen by the plate key; each top
  edge (her ride, the floor, the perches) at its `SET` level at four aspects, read by ray through the shell's camera;
  Scuff's gods and a Bailiff's god off their keys; the dust as ash; a move in the look for every planned card. The first
  four fail on the skin as it stood before Codex (checked by swapping the old files in and back).
- The client's suite: 25 files, 356 pass. `tsc` clean on the client, its tests, the skin and render page, and the art
  project. The shell's colour lint passes.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| On the Theatre a figure stands at the layout's height, as on the 2D stage, so the rigs' own scale between parties is the layout's | Keep the rigs' scale and let the layout guess it | The Cook ran off the stage's top; 3D and 2D drew one fight at different sizes | `client/skin/theatre.tsx` `fightCast` |
| The kept fight screens in `style/vigil/screens/` are not re-kept | Re-keep them from today's code | They differ only by T4 r4's chip and intent change; they are T6's accepted record | `python3 art-runs/yard-only-skating/style/vigil/keep.py` |
| A flip on the 2D stage draws her pop | Render a flip portrait | A new pose widens her portrait window and re-renders every final of hers | `client/art.tsx` `KIND_POSE` |
| The page keeps a condensed sans, a serif and a typewriter's face | Ship League Gothic, Courier Prime, Source Serif 4 | The shell's build has none of the yard's faces | `client/skin.tsx` `fonts` |

## Open

1. On the 3D stage every trick is one blend into `attack` and Velvet does not hang (ask `T6-cinema-pose`, harness).
2. The shell puts a cyan glow behind every foe (ask `T6-cinema-colours`, harness).
3. `look.backdrop` reads `ART.plate`, which reads the Last Park's case as the Deep End until `placeOfFight` normalises
   the case's id (ask `T7-park-place`, the integrator's; the stage itself reads `table.tsx placeIn`, which is right).

## Left

- The integrator's steps: `pnpm gfx` and `pnpm gfx:input` on one build, the composed screens into `final/vigil/screens/`,
  the stage sample, the second art handoff, the gate and the cold read.
- The twelve plain parties have no rig of their own (decision 2 of the architect).
- The phone's Theatre shots stand on the phone unit's layout as it stood at my last render.
