# G1 r1 p0 pilot: notes

- Started 2026-12-20. Lane: the graphics lane of last-train. Late notes read at start: 64 rows, LN209 to LN414.
- LN374/LN375: the art is Codex's. This stage paints nothing; it runs `pnpm art:handoff` and checks what is delivered. LN411 (art.screens carried from T7) is this stage's.
- Gate at the lane's head before any change: gates pass (art.built, art.consistency, art.public-paths, story.one-face-one-person); bands fail: art.outline (25 figures on Act 2 and Act 3 screens), art.screens (composed by older code, nothing examined), art.vibrancy-and-busyness (the cast's mean chroma 20.0 over the references' 19.1).
- The cast's chroma by picture: the cars carry it (62 of 130 at 21.3 mean; car_runaway_boiler 42.8, car_coal_shovel 32.9, car_bellows 31.9); the hounds and heelers are 9 to 10.
- Late notes re-read: 64 rows, unchanged.
- art.screens composed again at this build (--record): 33 faults, as T7 carried. Cause: the page round the window, the hand's band and the run bar are deep plum (#3F2955, C* 31, strong violet), 19% to 28% of a fight screen, one hue with Act 1's violet sky; and each act's first frame (one foe, no car coupled).
- Changed: skin ground and band to the cab's slate iron (INK.slateDeep, C* 19, not strong); run bar, plates, chips, cards stay plum. Keyline steel (outline faults on the chosen fights: none 41, plum 142, steel 22). screens.ts FRAMES: low-country fight-three-places, steerworks encounter-a2_gang, over-the-moon encounter-a3_ties. Tests in client/test/art.test.tsx (FRAMES regression fails without the fix).
- Packet copied to yard/games/last-train/style/packet-night-line.md and amended; the art test reads that copy.
- Paint nothing (LN374). art:catalog --plan: 216 pictures, 137 with words. art:handoff written to this seat's scratch (the trunk's run folder is not this seat's): 219 keys, 189 with a final, 30 with nothing (22 checked); 6 keys added since 2026-12-16 (bust.ox, bust.stoker, scene.a1-close, scene.a2-close, scene.a2-open, scene.a3-open).
- art:finals tried into scratch first: the 50 finals it makes from raws are byte-identical; Codex's are kept; only manifest.json changes (case plates named from the content, not the scaffold). Run in place.
- Gate after the changes (--record): gates pass; art.screens 33 -> 7 faults (2 at 1280 wide busyness, 5 intro-2 scenes on the devil_desk stand-in); art.outline 24 -> 6 (Act 3 empty flatcars, the hound at 1024); art.vibrancy unchanged (cast chroma 20.0, Codex's figures).
- Asks filed: G1-cast-repaint, G1-handoff-scene-alias, G1-google-route (all to harness).
- Client vitest 256 passed; pnpm gfx failed once on my test's index access (TS4111), fixed; rerunning.
- Late notes re-read: 64 rows, unchanged.
- Late notes re-read before finishing: 64 rows, unchanged. pnpm gfx green after the test fix. Report written: run/results/G1/r1/p0/pilot.md.
