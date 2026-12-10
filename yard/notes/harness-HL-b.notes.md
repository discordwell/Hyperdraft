# Harness HL-B, running notes

Branch `yard-hl-b`, cut from the trunk at `add76bcef`. Owns `packages/shell` (src, gfx, test), `harness/readers`,
`tools/play-server`, `harness/scaffold`.

## Items

1. T7-tip-on-open
2. T7-rest-walk
3. T7-wide-card-words
4. T7-names-card-size
5. the cold read's quoted-line plant
6. the play server's banner

## Log

- 2026-12-09: read the four delve asks, HI and HI-check (finding 6), the r6 looker reports.
- Item 6 done (`fix(yard): the play server names ...`): reproduced on a copy of the stub's build in the scratchpad,
  "opens Her Mark"; after, "opens Stub". `gameOfDir` reads the build's `save-format.json` `game`. Test red on the old
  lookup, green after. tsc clean for tools/play-server.
- Item 1 done: reproduced on the stub in headless Chromium (tip-open.spec, pointer left on the hero's plate, fight
  opened by the hook: "You" opened by itself at 1024 and 1440). Chromium sends pointerover/enter on a DOM swap under a
  still mouse and no pointermove; a real move sends boundary events first, then pointermove (pw/order.mjs). Tips now
  arm on a window pointermove that changes the mouse's spot. Spec red before, green after; tip.spec still green.
- Item 2 done. The stub's fights end at the first defeat (the goal is any one dummy), so the close-up was reproduced
  with a scratch edit to the scaffold's content (the pair fight's second foe a "Brute", the goal it; restored, never
  committed), and the probe `pw/rest.ts` (every animation frame of each step until 2 s after `idle()`), 1024x768:
  - before: a Strike rested at 718-734 ms (light, lively) with the hero walking home 205-211 px after rest; the Strike
    that fells the Dummy rested at 1121 ms with the Brute still walking 121 px, its plate and intent shown 482 ms after
    rest; off 251-267 ms, nothing after.
  - after: a Strike rests at 1067-1100 ms, the fell at 1619-1636 ms, off 252-258 ms (the fell 256); nothing moves after
    rest and no plate or intent is missing at rest at any level. 1440: light 1194 / 1653 ms, off 251 / 256 ms.
  - The replayer holds `busy` past its last cue until `director.placed(t)` (every figure at its place, no walk home,
    no fade, a moved figure's parts faded in 160 ms of stage time), at most 2500 ms; at off a fall is not waited for.
  - A foe coming home from a blow when the row closes up now walks straight to its new place (`homeTo`).
  - test/stage/rest-walk.test.ts: red without the hold and without homeTo, green after; shell suite 292 green.
- Items 3 and 4 done (bench and stub, headless Chromium):
  - wide card: the bench's fight-bench frame never stood a wide card (no cost-2 card in the starter deck); now it makes
    a hand card the content's first cost-2 card. Before: a laid Heavy (266x178) at 11 px, its window 95 px (cut from
    126), its text box 252x31; a laid Strike/Guard (128x178) at 16 px. After: the window is capped at a 3:4 face's
    of its height (57 px), text box 252x69, 16 px, at 1024 and 1440. `wide-card.spec` red on the old Card, green after.
  - names: scratch glyph text on the scaffold's faces (restored). Before: names 7.91 px at 1024 and 1440 (floor 8),
    7.41 at 1280x720 (7.5), 9.49 at 1920 (9.5), 12.65 at 2560 (13). After: at least 11 design px (10.31 at 1280x720,
    13.2 at 1920, 17.6 at 2560); a face whose names under the glyphs fit at no size writes each name after its glyph,
    at the text's size (`data-names="after"`), shown with ten glyphs on a Strike. `names.spec` red on 0.62 em at all
    five sizes, green after; it passes on the stub's own pages (chips' names).
