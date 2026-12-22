# Figures: skin/pool/whales.ts (beaked_whale leatherback elephant_seal giant_squid sperm_whale mimic_octopus grouper goatfish)

- Read: worker.md, make, index, sculpt, poses, palette, figures, cephalopods, fish, blue, profile, cast, client/board/size, pool/arms, pool/fish, the notes of arms and fish.
- Tools (a sibling's, outside the repo): `node /tmp/fig-fish/tools/sheet.ts /tmp/fig-whales <key>...` from the yard folder = the fight's look, every posture; `... shapes [keys]` = black shapes; `... sound <keys>` = every posture whole, rest the same.
- The fight sizes a figure by its own box (body 97, at most 156 x 100): a whale is great only if it FILLS its box. No thin part far out.

## Done
- render.ts does not bundle on this branch (mechanics/fall/say.ts is missing), so a tool of my own draws the same portraits: `bash /tmp/fig-whales/tools/go.sh <key>...` = 1024 px idle/attack/hit in r/, look.png (with 100 px copies), fight sheets in s/, fight.png, and the check that each posture is whole and rest is the same.
- 2026-12-22: all eight made and committed (first commit). Now a mending round: grouper's lips apart, whales' rear without a collar, then the strikes at true size.
- Done 2026-12-22: mending round committed. Typecheck clean; every posture whole and rest the same; the art test's rule "no stroke over an eye" passes (run from a copy, /tmp/fig-whales/tools/lids.config.mjs, as the whole file does not import on this branch without say.ts).
- For shared files: size.ts gives every follower one weight of body, so the sperm whale is no bigger than a goatfish on the floor unless it gets a body of its own.
Nothing open.

## Second mending round (a stranger's look at them; worst: elephant_seal goatfish grouper beaked_whale)
- Before-pictures in /tmp/fig-whales/before. Plan: whales' and seal's bodies in ONE skin bent each frame (own `supple` + `bend`), a `maw` helper (dark flat wedge stretched as the jaws part), grouper's lips turn about the mouth's corner, goatfish's feelers rooted in the lip, squid's clubs parted, mimic's bands drawn over one whole dark arm.
- Done, commit a94c30f50: elephant_seal goatfish grouper beaked_whale (worst), and sperm_whale giant_squid mimic_octopus. Leatherback untouched. Typecheck clean, every posture whole, rest the same, eye check passes. Tools: `bash /tmp/fig-whales/tools2/see.sh <key>...` (sheets in now/), `node /tmp/fig-whales/tools2/flat.ts <out.png> <key>...` (the cards' flat drawing).
Nothing open.
