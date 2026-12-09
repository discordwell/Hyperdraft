# T7 r1 p0 unit-4-look: notes

- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/graphics (yard/ inside). On 1158de378.
- My paths: games/delve/client/{art.tsx,skin.tsx,glyphs.tsx,test/look.test.tsx}.
- Late notes read at start: LN1..LN35. Mine: LN5 (poses), LN7 (names), LN9 (no box creatures, no orange/near-black lead), LN16 (blocks, hues), LN34 (strings: glyph titles).
- Read: shape.tsx, architect.md, packet.md (1,2,3,6,8,12), kit.py, print_kit.py.
- Findings so far: colour lint (packages/shell/test/theme.test.ts) bans literals outside skin*; art.tsx and glyphs.tsx take inks from skin.tsx (interpolated). contrast.test.ts says a T7 copies contrastFaults for its own skin.
- Ground inks computed from kit.py _grounds('picked') (hex table in skin.tsx).
- Card art map: delve_pick->bluesilver_pick, delve_lamp->lampstone, delve_chisel->roots_edge (a chisel of roots-metal), delve_wall->salt_wall.
- Backdrop: drawn in code per place (room/<place>), not the kept bg.*.ground (fixed 1440x900 with a lampstone light already in it). Scales by height, anchored bottom-centre so a resize never jumps.
- Health owners: hero seaglass, enemy rose, boss rose, villain gem (packet: Stowe's gem). Trough must keep each >=1.5:1.
- Plan: skin.tsx -> art.tsx -> glyphs.tsx -> test/look.test.tsx.
- Wrote skin.tsx (print skin, INK, GROUND incl. glow, GROUND_MORE, DRAW kept), art.tsx (FINALS x31, FIGURE_FINAL/CARD_FINAL aliases, silhouettes by family, rooms drawn in code, look), glyphs.tsx (all 49 GlyphName). tsc: no errors in my files (neighbours' tests pull node types: not mine).
- Test can't import node:fs (client tsconfig has no node types): use process.getBuiltinModule.
- Packet unit kept char.delve_wolf.{idle,attack,hit} (art check pass, its notes): added to FINALS (my file); test asserts every kept final is named.
- Floor line: FLOOR_PX = 8 (table.tsx stands feet 8 above the stage's foot). Fell dark reach 0.13 -> 0.10.
- Looked at every drawing in headless Chromium (scratchpad look/dump/out/*.png) and a mock of rooms + finals. Vite app build of art.tsx emits all 34 finals as name-<hash>.png (loadsFinal matches).
- Measures (mock: room 1440x520 + finals, no course/plates): fell edges 10.3%, band 7.7%, near-black 0.3%, red+orange 0.03%, violet 15.0% > blue 12.2% (two lilac wolves); salt cyan 9.9% leads; hall violet 12.3% leads.
- Tests: look.test.tsx 15/15; shell colour lint 5/5; tsc clean on my files. Late notes LN1..LN35, none new.
- Report written: results/T7/r1/p0/unit-4-look.md. Late notes LN1..LN35, none new.
