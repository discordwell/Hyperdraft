# Client art catalog notes

Run: art catalog and stand-ins, 2026-12-03. Paths owned: yard/tools/art (catalog files, not
codex_image.py), yard/packages/client/src/assets (+ test/assets). Spec: SPEC §10, packet A.

## Plan
- tools/art: `pnpm art:catalog <A|B|C|D>` builds the image list from the client's catalog rows,
  prompts from the packet's blocks (parsed from packet-<X>.md) plus the character's description
  (parsed from 02-story.md), sizes, transparency, status read from disk. Writes a jobs file that
  `codex_image.py batch` runs (extra keys are ignored by batch).
- src/assets: case settings (district + place), figures per enemy kind and Augie's poses,
  plates per district and place. The shared resolver calls these.
- Catalog changes (shared/assets, smallest): district rows, a parent link (case -> district plate,
  debtor -> mugger), hoodlum stand-in only on the Mugger (one stand-in per kind), busts for every
  cast name and recurring character.

## Progress
- Decision: the skeleton's catalog lives in src/shared/assets; I kept it there (other builders import
  resolve.ts) and changed it minimally: `pose` and `parent` on each row, `bg/district/<id>` rows,
  BUSTS = PEOPLE (16), case plates get bg_alley only when the case is on a street, the hoodlum stand-in
  only on the Mugger (it fits: hunched, lead pipe), the cultist only on the Chorister. Resolve order:
  real, then the parent's real art, then stand-in, then drawn. New drawings in src/assets/.
- Removed draw/silhouette.ts, plateSvg from draw/plate.ts and catalog.keys.json (tools/art now lists
  the images to make). Added one token to skin-a.ts: `lightFalloff: "bands"` (packet A: no gradients).
- tools/art: story.ts (reads §2, §3, §7, §10, §11 of 02-story.md), packets.ts (one reader per packet,
  blocks word for word), jobs.ts (rows -> jobs), catalog.ts (CLI). `pnpm art:catalog A` writes
  art-runs/yard-noir/catalog/A/{sheets,jobs}.json: 16 sheets, 268 images. Status read from disk:
  real (final/), generated (raw/), standin (style/<X>/locked), drawn.
- Finding: the stage covers a 1440x424 band with a 16:9 plate, so only the middle 52% of a plate's
  height shows; the plate prompt says so (feet two thirds down). Packet A's "lamp in the top third"
  would be cropped.
- Finding: packet A's detective INKS line (cream coat, no colour) contradicts story §2 (charcoal
  overcoat, tie in the act's spot; and the story's act colours run red, green, gold where packet A's
  run amber, red, green). The catalog prints this as a note; the owner's style pick should settle it.
- Verified in the browser (port 4377, DOM fallback and WebGL): night court plate, drawn Nightbird and
  Pickpocket, Augie on the A stand-in. Fixed after the first look: an ink wainscot hid legs; the
  right edge was dark where enemies stand (now a 56 px sliver, dressing mirrored to Augie's side).
- Tests: test/assets/catalog.test.ts (cast names, settings, figures distinct, plates three inks and
  distinct, jobs for A-D, status from disk, parent resolve). Mutation: dropping "Leon Hatch" from CAST
  fails the cast test.
