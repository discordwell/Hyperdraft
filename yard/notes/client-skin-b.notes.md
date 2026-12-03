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
