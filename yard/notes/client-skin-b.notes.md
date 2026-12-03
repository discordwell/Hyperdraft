# Client skin B on every screen

Run: 2026-12-03. Paths: yard/packages/client/**. Notes: this file.

## Plan
1. Theme: Skin type + binding in theme/skin.ts; skin-a.ts and skin-b.ts hold values only; B from the URL
   (?skin=A|B), else the saved setting, else B (default). Settings switch reloads. Semantic tokens added where A's
   ink/paper did two jobs (text on paper, ground, plates, buttons, card frame, name bars, burst, pennant). A test fails
   on any var(--x) a component reads that no skin defines; contrast tests run over both skins.
2. B's END TURN pennant and 3/3 burst in SVG with a painted texture (filters), every state; owner's words dated.
3. Case band: no "THE CASE"; steps as B3's row of discs joined by a line in a slate band; test.
4. Card frame B: cream paper, name bar by type, picture window on the strip's middle, spend band, keywords; faces.spec.
5. Run screens through tokens; look at each at 1440 and 1024; title shows the act's district plate whole.
6. typecheck, unit, build, full e2e; shots/skin-b/ for every screen in both skins.

## Log
- Read worker.md, READMEs, stage-b notes, B2 cleared mocks, B battle_act1, B3 mocks + compose.py (B3/mock exists:
  colours from B3's NEW palette: red D2312B, yellow F2D03C, cream F3ECDA, paper F6F1E3, charcoal 26272B, ink 1D1A19,
  slate 3E5268, slate_dark 253140, deep_red 7E2420, grey 8A8D90). B paint.py: burst = 16-point star r78 inner .78
  jitter .18, dark offset (5,5), red ring then yellow star inset 8; numerals red, paper outline 2, charcoal offset 3.
  ribbon = swallow-tail both ends (notch 18), dark offset (5,5), dry-brush red, yellow letters, charcoal offset 3.
- Built (cf77b494): theme/skin.ts holds the type, `chooseSkin` and the binding (?skin= > settings.skin > B; Node gets
  the default without touching localStorage); skin-a.ts and skin-b.ts hold values only. New tokens where A's ink/paper
  did two jobs: --on-paper, --ground, --line, --shadow, --hot, plate (--plate, --hp, --hp-trough), button, card (frame,
  cost, band, back, a bar per type), step (done/now/ring/halo/wait/band/link), burst, pennant. A's values reproduce A.
  Settings has LOOK (B / A), which saves and reloads without ?skin. theme.test: binding, literal + colour-keyword lint,
  every var(--x) a component reads is a token of both skins, contrast for both (B's cream on pulp red is 4.2, so the
  hot fill counts as display text at 3.0 and Act 2's spot in B is the deep red).
- Card B frame: rounded slate frame, cream paper, name bar by type (attack red, skill slate, habit green, junk grey),
  yellow cost disc in a slate ring, 2:1 picture window (middle of the 3:1 strip), type tag on the window's foot,
  centred text, slate spend band. Pennant (encounter/pulp.tsx): swallow-tail, tilted 3 deg, dark offset, rough edge
  (feDisplacementMap), lit/shade planes, two streak layers at -32 deg (feTurbulence); states ready/armed/off, pressed
  drops onto the shadow, keyboard focus rings its own outline. Burst: 16-point jittered star, red ring, yellow star,
  red figures outlined in paper on a dark offset; it shows the observation's energy alone (no "/3": the observation
  has no per-turn energy, so "3/3" would be a number the core does not say).
- Step row (skin.parts.steps "row"): one slate band behind the steps, links through the gaps (yellow into reached).
  The case name, turn and fuse stay in the title panel at the left: SPEC §15 S1 reads the case's name there; the band
  itself holds no "THE CASE".
- Built (202500d7): run screens on --ground (charcoal) with flat slate panels (cal days, Study pairs, duty tiles,
  dialogs), --on-paper for text on paper, rounded paper/ink/plate boxes; compact CardFace in B's frame; title and NEW
  RUN in B show bg/district/flats whole (run/parts.tsx WholePicture: picture the box's width, figures by the
  manifest's canvas/spritePxPerUnit/anchor/baseline in percentages, feet on 0.82), Augie at 0.68, foot fading to
  ground, rain only if the manifest says (flats: dry). Only the title and NEW RUN carry a background picture.
- Armed pennant: the long label broke into a smeared double line at 14 px with a 3 px offset; now two lines at 18 px
  with a 1.5 px offset (data-long). Pile buttons in B carry a stack of card backs; intent attack mark is --mark (red).
- e2e: faces (both skins), stage, acceptance, screens, verify-fixes, run-screens, seams: 48 of 49 on port 4588; the
  one failure was S11's line "open slots equal spendLimit": it counted [data-region=clip] [data-slot], which is never
  above 0 because the slots are the panel's siblings, and passed only while drunk-cap ended at limit 0; the yard-drunk
  merge (the bill) left the limit at 2. Selector fixed; acceptance 233 pass, 0 fail on port 4589.
- e2e/skins.spec.ts: 29 screens x 2 skins x 2 sizes into shots/skin-b/ (116 png), plus the LOOK switch test. Looked
  at every B 1440 shot, the B 1024 board/fence/reward/over/boss/rain/new-run/settings and A's title/board/fence/
  study (A unchanged).
- Final: pnpm typecheck clean; client unit 32 files / 147 tests pass; full client e2e on e56eae02's build (port 4591):
  69 passed in 34.1 min; skins.spec rerun with the intro card (port 4592): 5 passed, 120 shots in shots/skin-b/.
