"""Render the procedural interface on its own: both card faces, the five case icons in their
three states, the intent markers, energy, health and the end-turn button."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_mock as B

W, H = 1560, 820
svg = f'''<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">
<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<rect width="{W}" height="{H}" fill="#121318"/>
<g transform="translate(30,30) scale(1.25)">{B.card("a", B.ARTS["haymaker"], "Haymaker", 2, "ATTACK", ["Deal <tspan fill='%s'>12</tspan> damage." % B.SODIUM, "Stagger."], B.SODIUM)}</g>
<g transform="translate(330,30) scale(1.25)">{B.card("b", B.ARTS["rye"], "Rye", 0, "SKILL", ["Gain <tspan fill='%s'>5</tspan> Grit." % B.SODIUM, "Draw 1 card."], B.SODIUM)}</g>
'''
names = ["boot", "glass", "lips", "key", "brain"]
for row, (state_label, fill, col) in enumerate((("done", B.GILT, B.BLACK), ("current", B.BLACK, B.GILT_HI), ("locked", B.BLACK, B.GILT))):
    for i, n in enumerate(names):
        x, y = 660 + i * 150, 40 + row * 140
        poly = B.chamfer(x, y, 100, 100, 24)
        op = .42 if state_label == "locked" else 1
        stroke = B.SODIUM if state_label == "current" else B.GILT
        svg += f'<g opacity="{op}"><polygon points="{poly}" fill="{fill}" stroke="{stroke}" stroke-width="3" {"filter=\"url(#glow)\"" if state_label == "current" else ""}/>'
        svg += f'<polygon points="{B.chamfer(x + 7, y + 7, 86, 86, 20)}" fill="none" stroke="{col if state_label != "done" else B.BLACK}" stroke-width="1.5"/>'
        svg += B.icon(n, x + 20, y + 20, 60, col, 3.2) + '</g>'
    svg += f'<text x="1420" y="{98 + row * 140}" class="lab" font-size="14" fill="{B.GILT}">{state_label.upper()}</text>'
svg += B.intent(720, 520, "pipe", "9", B.OXBLOOD) + B.intent(920, 520, "pipe", "5×2", B.OXBLOOD) + B.intent(1150, 520, "eye", "RITE 3", B.ABSINTHE)
svg += B.energy(760, 690, 3, 3, B.SODIUM) + B.energy(940, 690, 2, 3, B.ABSINTHE)
svg += B.health_bar(1200, 640, 52, 60, grit=5) + B.health_bar(1200, 690, 17, 24) + B.end_turn(1230, 770, B.SODIUM)
svg += '</svg>'
html = f'''<!doctype html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:#121318}}
.num{{font-family:Futura;font-weight:700}} .lab{{font-family:Futura;font-weight:500;letter-spacing:3px}}
.title{{font-family:"Bodoni 72";font-variant:small-caps;letter-spacing:1.5px}} .rules{{font-family:"Gill Sans"}}</style></head><body>{svg}</body></html>'''
f = B.MOCK / "ui_plate.html"; f.write_text(html)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": W, "height": H})
    pg.goto(f.as_uri()); pg.wait_for_timeout(300); pg.screenshot(path=str(B.MOCK / "ui_plate.png")); b.close()
print(B.MOCK / "ui_plate.png")
