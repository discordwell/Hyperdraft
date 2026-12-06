"""Compose the style C battle-screen mocks as HTML + inline SVG and screenshot them at 1920x1080.

Generated art: background, sprites, card illustrations. Everything else (card frame,
case-track icons, health, energy, intent markers, buttons) is drawn here procedurally."""
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageChops

C = Path(__file__).resolve().parent.parent
MOCK = C / "mock"
ASSETS = MOCK / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

GILT, GILT_HI, CREAM, BLACK = "#C9A54A", "#F0D99A", "#EFE4C9", "#0A0A0D"
OXBLOOD, SODIUM, ABSINTHE, NIGHT3 = "#8E2B2B", "#E3A14A", "#9BBF4E", "#4B6380"

W, H = 1920, 1080
BG_SHIFT = 140          # background drawn 140 px up so the floor meets the feet line
APRON = 940             # black stage apron from here down
FEET = 730              # feet baseline for every combatant

# one scale constant per character, from its idle pose's figure height (PROBE.md recipe 7)
SCREEN_H = {"detective": 420, "hoodlum": 400, "cultist": 470}


def normalise(name, char, tint, flip=False):
    """Crop to alpha bbox, scale by the character constant, optional scene tint, optional mirror."""
    idle = Image.open(C / "sprites" / f"{char}_idle.png")
    k = SCREEN_H[char] / (idle.getchannel("A").getbbox()[3] - idle.getchannel("A").getbbox()[1])
    im = Image.open(C / "sprites" / f"{name}.png").convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    if tint:
        rgb, a = im.convert("RGB"), im.getchannel("A")
        im = ImageChops.multiply(rgb, Image.new("RGB", im.size, tint))
        im.putalpha(a)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    out = ASSETS / f"{name}{'_flip' if flip else ''}{'_' + tint.strip('#') if tint else ''}.png"
    im.save(out)
    return out, im.size


def card_art(name, cx=0.5, cy=0.5, aspect=1.70):
    im = Image.open(C / "raw" / f"{name}.png").convert("RGB")
    w, h = im.size
    cw, ch = (w, round(w / aspect)) if w / h < aspect else (round(h * aspect), h)
    x0 = min(max(0, round(cx * w - cw / 2)), w - cw)
    y0 = min(max(0, round(cy * h - ch / 2)), h - ch)
    out = C / "cards" / f"{name}_window.png"
    out.parent.mkdir(exist_ok=True)
    im.crop((x0, y0, x0 + cw, y0 + ch)).resize((408, 240), Image.LANCZOS).save(out)
    return out


# ---------------------------------------------------------------- procedural shapes

def stepped_rect(x, y, w, h, s):
    """Rectangle with two-step Art Deco corners, step size s."""
    p = [(x + 2 * s, y), (x + w - 2 * s, y), (x + w - 2 * s, y + s), (x + w - s, y + s), (x + w - s, y + 2 * s),
         (x + w, y + 2 * s), (x + w, y + h - 2 * s), (x + w - s, y + h - 2 * s), (x + w - s, y + h - s),
         (x + w - 2 * s, y + h - s), (x + w - 2 * s, y + h), (x + 2 * s, y + h), (x + 2 * s, y + h - s),
         (x + s, y + h - s), (x + s, y + h - 2 * s), (x, y + h - 2 * s), (x, y + 2 * s), (x + s, y + 2 * s),
         (x + s, y + s), (x + 2 * s, y + s)]
    return " ".join(f"{a:.1f},{b:.1f}" for a, b in p)


def chamfer(x, y, w, h, c):
    p = [(x + c, y), (x + w - c, y), (x + w, y + c), (x + w, y + h - c), (x + w - c, y + h), (x + c, y + h),
         (x, y + h - c), (x, y + c)]
    return " ".join(f"{a:.1f},{b:.1f}" for a, b in p)


def sunburst(cx, cy, r0, r1, n, color, sw=2, start=0, end=360, alt=None):
    out = []
    for i in range(n):
        a = math.radians(start + (end - start) * (i + 0.5) / n)
        r = r1 if (alt is None or i % 2 == 0) else alt
        out.append(f'<line x1="{cx + r0 * math.cos(a):.1f}" y1="{cy + r0 * math.sin(a):.1f}" '
                   f'x2="{cx + r * math.cos(a):.1f}" y2="{cy + r * math.sin(a):.1f}" stroke="{color}" stroke-width="{sw}"/>')
    return "".join(out)


# 64x64 icons, monoline gilt, drawn in the deco manner: straight runs, stepped joints, few curves
ICONS = {
    "boot": '<path d="M20 8 H36 V12 H34 V34 L48 39 C55 41 57 44 57 49 V52 H13 V45 L18 42 V12 H20 Z" />'
            '<path d="M13 52 H57 V56 H13 Z" fill="currentColor"/>'
            '<path d="M22 18 H30 M22 24 H30 M22 30 H30" />'
            '<path d="M36 40 L40 44 M42 42 L45 46" />',
    "glass": '<circle cx="26" cy="26" r="15"/><circle cx="26" cy="26" r="10" stroke-width="1.5"/>'
             '<path d="M37 37 L41 33 L45 37 L41 41 Z" fill="currentColor"/>'
             '<path d="M42 42 L55 55" stroke-width="7" stroke-linecap="square"/>'
             '<path d="M19 19 L23 23 M17 25 L20 28" stroke-width="2"/>',
    "lips": '<path d="M7 33 C14 25 22 21 27 24 L32 27 L37 24 C42 21 50 25 57 33 C46 36 18 36 7 33 Z" fill="currentColor"/>'
            '<path d="M7 33 C17 47 47 47 57 33" />'
            '<path d="M16 38 C24 44 40 44 48 38" stroke-width="1.5"/>',
    "key": '<path d="M7 32 L15 24 L23 32 L15 40 Z"/><path d="M11 32 L15 28 L19 32 L15 36 Z" fill="currentColor"/>'
           '<path d="M23 32 H57" stroke-width="4"/>'
           '<path d="M49 32 V43 H54 V38 H57 V32 M40 32 V39 H44 V32" />'
           '<path d="M27 28 V36 M31 28 V36" stroke-width="2"/>',
    "brain": '<path d="M13 37 C7 29 11 17 21 15 C25 9 37 9 41 13 C49 11 56 19 54 27 C58 33 54 41 47 41 H43 L41 50 H35 V41 H21 C17 41 15 39 13 37 Z"/>'
             '<path d="M23 17 C21 23 27 25 25 31 M33 13 C33 19 39 21 37 27 M46 21 C42 25 46 31 42 35 M17 29 C21 29 23 35 29 35 M31 31 V41" stroke-width="2"/>',
    "pipe": '<path d="M14 50 L46 18" stroke-width="8" stroke-linecap="butt"/>'
            '<path d="M42 14 L50 22 M10 46 L18 54" stroke-width="3"/>'
            '<path d="M50 34 L58 30 M44 44 L50 48 M54 40 L60 42" stroke-width="2.5"/>',
    "eye": '<path d="M6 32 C16 18 48 18 58 32 C48 46 16 46 6 32 Z"/><circle cx="32" cy="32" r="8" fill="currentColor"/>'
           '<path d="M32 6 V14 M32 50 V58 M14 12 L19 18 M50 12 L45 18 M14 52 L19 46 M50 52 L45 46" stroke-width="2.5"/>',
}


def icon(name, x, y, size, color, sw=3):
    return (f'<svg x="{x}" y="{y}" width="{size}" height="{size}" viewBox="0 0 64 64" style="color:{color}">'
            f'<g fill="none" stroke="{color}" stroke-width="{sw}" stroke-linejoin="miter">{ICONS[name]}</g></svg>')


# ---------------------------------------------------------------- interface pieces

def case_track(accent, state):
    """Five medallions across the top: done, current, locked."""
    names = ["boot", "glass", "lips", "key", "brain"]
    gap, size, y = 132, 66, 14
    x0 = W / 2 - gap * 2 - size / 2
    parts = [f'<line x1="{x0 + size / 2}" y1="{y + size / 2}" x2="{x0 + gap * 4 + size / 2}" y2="{y + size / 2}" stroke="{GILT}" stroke-width="1.5" opacity=".7"/>',
             f'<line x1="{x0 + size / 2}" y1="{y + size / 2 + 5}" x2="{x0 + gap * 4 + size / 2}" y2="{y + size / 2 + 5}" stroke="{GILT}" stroke-width="1" opacity=".45"/>']
    for i, n in enumerate(names):
        x = x0 + i * gap
        if i < 4:  # chevrons between medallions
            cx = x + size / 2 + gap / 2
            for d in (-7, 0, 7):
                parts.append(f'<path d="M{cx + d - 3} {y + size / 2 - 5} L{cx + d + 3} {y + size / 2 + 2.5} L{cx + d - 3} {y + size / 2 + 10}" fill="none" stroke="{GILT}" stroke-width="1.6" opacity="{.9 if i < state else .4}"/>')
        poly_o, poly_i = chamfer(x, y, size, size, 16), chamfer(x + 5, y + 5, size - 10, size - 10, 13)
        if i < state:
            parts.append(f'<polygon points="{poly_o}" fill="{GILT}"/><polygon points="{poly_i}" fill="none" stroke="{BLACK}" stroke-width="1.5"/>')
            parts.append(icon(n, x + 13, y + 13, size - 26, BLACK, 3.2))
        elif i == state:
            parts.append(f'<polygon points="{poly_o}" fill="{BLACK}" stroke="{accent}" stroke-width="3" filter="url(#glow)"/>'
                         f'<polygon points="{poly_i}" fill="none" stroke="{GILT_HI}" stroke-width="1.2"/>')
            parts.append(icon(n, x + 13, y + 13, size - 26, GILT_HI, 3.2))
        else:
            parts.append(f'<g opacity=".42"><polygon points="{poly_o}" fill="{BLACK}" stroke="{GILT}" stroke-width="2"/>'
                         f'<polygon points="{poly_i}" fill="none" stroke="{GILT}" stroke-width="1"/>{icon(n, x + 13, y + 13, size - 26, GILT, 3.2)}</g>')
    return "".join(parts)


def health_bar(cx, y, hp, mx, w=190, grit=None):
    fill = (w - 8) * hp / mx
    s = [f'<polygon points="{chamfer(cx - w / 2, y, w, 22, 6)}" fill="{BLACK}" stroke="{GILT}" stroke-width="2"/>',
         f'<rect x="{cx - w / 2 + 4}" y="{y + 4}" width="{fill:.1f}" height="14" fill="{OXBLOOD}"/>',
         f'<rect x="{cx - w / 2 + 4}" y="{y + 4}" width="{fill:.1f}" height="4" fill="#B0443A"/>']
    for t in range(1, 6):  # deco tick marks
        tx = cx - w / 2 + 4 + (w - 8) * t / 6
        s.append(f'<line x1="{tx:.1f}" y1="{y + 4}" x2="{tx:.1f}" y2="{y + 18}" stroke="{BLACK}" stroke-width="1.5" opacity=".6"/>')
    s.append(f'<text x="{cx}" y="{y + 17}" text-anchor="middle" class="num" font-size="15" fill="{CREAM}" stroke="{BLACK}" stroke-width="3" paint-order="stroke">{hp} / {mx}</text>')
    if grit:
        gx = cx - w / 2 - 22
        s.append(f'<polygon points="{gx - 18},{y - 8} {gx + 18},{y - 8} {gx + 18},{y + 14} {gx},{y + 30} {gx - 18},{y + 14}" fill="{BLACK}" stroke="{GILT}" stroke-width="2"/>'
                 f'<polygon points="{gx - 12},{y - 3} {gx + 12},{y - 3} {gx + 12},{y + 12} {gx},{y + 23} {gx - 12},{y + 12}" fill="none" stroke="{NIGHT3}" stroke-width="1.5"/>'
                 f'<text x="{gx}" y="{y + 15}" text-anchor="middle" class="num" font-size="17" fill="{CREAM}">{grit}</text>')
    return "".join(s)


def intent(cx, y, kind, label, color):
    return (f'<g><polygon points="{cx - 30},{y} {cx},{y - 30} {cx + 30},{y} {cx},{y + 30}" fill="{BLACK}" stroke="{GILT}" stroke-width="2"/>'
            f'<polygon points="{cx - 23},{y} {cx},{y - 23} {cx + 23},{y} {cx},{y + 23}" fill="none" stroke="{color}" stroke-width="1.5"/>'
            f'{icon(kind, cx - 17, y - 17, 34, CREAM, 4 if kind == "pipe" else 3.5)}'
            f'<text x="{cx + 38}" y="{y + 11}" class="num" font-size="32" fill="{CREAM}" stroke="{BLACK}" stroke-width="5" paint-order="stroke">{label}</text></g>')


def energy(cx, cy, cur, mx, color):
    return (f'<circle cx="{cx}" cy="{cy}" r="74" fill="{BLACK}" opacity=".85"/>'
            f'{sunburst(cx, cy, 52, 72, 32, color, 3, alt=63)}'
            f'<circle cx="{cx}" cy="{cy}" r="50" fill="{BLACK}" stroke="{GILT}" stroke-width="2.5"/>'
            f'<circle cx="{cx}" cy="{cy}" r="44" fill="none" stroke="{GILT}" stroke-width="1"/>'
            f'<text x="{cx}" y="{cy + 13}" text-anchor="middle" class="num" font-size="38" fill="{color}">{cur}<tspan font-size="22" fill="{GILT}">/{mx}</tspan></text>')


def pile(cx, cy, count, label):
    s = []
    for i in range(3):
        x, y = cx - 30 + i * 4, cy - 40 - i * 4
        s.append(f'<polygon points="{stepped_rect(x, y, 60, 84, 4)}" fill="{BLACK}" stroke="{GILT}" stroke-width="1.5"/>')
    x, y = cx - 22, cy - 48
    s.append(f'<g clip-path="none">{sunburst(x + 30, y + 64, 6, 40, 11, GILT, 1.4, start=-180, end=0)}</g>')
    s.append(f'<circle cx="{cx + 34}" cy="{cy + 34}" r="17" fill="{OXBLOOD}" stroke="{GILT}" stroke-width="2"/>'
             f'<text x="{cx + 34}" y="{cy + 40}" text-anchor="middle" class="num" font-size="17" fill="{CREAM}">{count}</text>'
             f'<text x="{cx - 4}" y="{cy + 64}" text-anchor="middle" class="lab" font-size="12" fill="{GILT}">{label}</text>')
    return "".join(s)


def end_turn(cx, cy, accent):
    w, h = 236, 66
    return (f'<polygon points="{stepped_rect(cx - w / 2, cy - h / 2, w, h, 7)}" fill="{BLACK}" stroke="{GILT}" stroke-width="2.5"/>'
            f'<polygon points="{stepped_rect(cx - w / 2 + 7, cy - h / 2 + 7, w - 14, h - 14, 5)}" fill="none" stroke="{accent}" stroke-width="1"/>'
            f'<text x="{cx}" y="{cy + 8}" text-anchor="middle" class="lab" font-size="22" fill="{GILT_HI}">END TURN</text>')


def card(cid, art, name, cost, kind, lines, accent):
    """One 226x316 card in local coordinates; frame drawn procedurally."""
    w, h = 226, 316
    ring = OXBLOOD if kind == "ATTACK" else NIGHT3
    text = "".join(f'<text x="{w / 2}" y="{214 + 26 * i}" text-anchor="middle" class="rules" font-size="18" fill="{CREAM}">{ln}</text>'
                   for i, ln in enumerate(lines))
    return f'''
    <defs><clipPath id="win{cid}"><polygon points="{stepped_rect(16, 48, w - 32, 118, 4)}"/></clipPath></defs>
    <polygon points="{stepped_rect(0, 0, w, h, 7)}" fill="{BLACK}"/>
    <polygon points="{stepped_rect(5, 5, w - 10, h - 10, 6)}" fill="none" stroke="{GILT}" stroke-width="2.5"/>
    <polygon points="{stepped_rect(10, 10, w - 20, h - 20, 5)}" fill="none" stroke="{GILT}" stroke-width=".9" opacity=".8"/>
    <text x="{w / 2 + 12}" y="36" text-anchor="middle" class="title" font-size="21" fill="{CREAM}">{name}</text>
    <image href="{art}" x="16" y="48" width="{w - 32}" height="118" preserveAspectRatio="xMidYMid slice" clip-path="url(#win{cid})"/>
    <polygon points="{stepped_rect(16, 48, w - 32, 118, 4)}" fill="none" stroke="{GILT}" stroke-width="2"/>
    <line x1="22" y1="183" x2="72" y2="183" stroke="{GILT}" stroke-width="1"/><line x1="{w - 72}" y1="183" x2="{w - 22}" y2="183" stroke="{GILT}" stroke-width="1"/>
    <polygon points="{w / 2 - 40},183 {w / 2 - 32},174 {w / 2 + 32},174 {w / 2 + 40},183 {w / 2 + 32},192 {w / 2 - 32},192" fill="{BLACK}" stroke="{GILT}" stroke-width="1.5"/>
    <text x="{w / 2}" y="188" text-anchor="middle" class="lab" font-size="11" fill="{GILT}">{kind}</text>
    {text}
    {sunburst(w / 2, h - 14, 5, 22, 9, GILT, 1.3, start=-180, end=0)}
    <line x1="40" y1="{h - 14}" x2="{w - 40}" y2="{h - 14}" stroke="{GILT}" stroke-width="1"/>
    <circle cx="25" cy="27" r="23" fill="{BLACK}" stroke="{GILT}" stroke-width="2"/>
    {sunburst(25, 27, 13, 21, 16, ring, 2)}
    <circle cx="25" cy="27" r="13" fill="{ring}" stroke="{GILT}" stroke-width="1.5"/>
    <text x="25" y="35" text-anchor="middle" class="num" font-size="21" fill="{CREAM}">{cost}</text>'''


def hand(arts, accent):
    spec = [("haymaker", "Haymaker", 2, "ATTACK", ["Deal <tspan fill='%s'>12</tspan> damage." % SODIUM, "Stagger."]),
            ("rye", "Rye", 0, "SKILL", ["Gain <tspan fill='%s'>5</tspan> Grit." % SODIUM, "Draw 1 card."]),
            ("haymaker", "Haymaker", 2, "ATTACK", ["Deal <tspan fill='%s'>12</tspan> damage." % SODIUM, "Stagger."]),
            ("haymaker", "Haymaker", 2, "ATTACK", ["Deal <tspan fill='%s'>12</tspan> damage." % SODIUM, "Stagger."]),
            ("rye", "Rye", 0, "SKILL", ["Gain <tspan fill='%s'>5</tspan> Grit." % SODIUM, "Draw 1 card."])]
    out = []
    for i, (a, n, c, k, ln) in enumerate(spec):
        d = i - 2
        cx, top, rot = W / 2 + d * 178, 778 + d * d * 9, d * 4.5
        out.append(f'<g transform="translate({cx - 113},{top}) rotate({rot} 113 316)" filter="url(#cardshadow)">{card(i, arts[a], n, c, k, ln, accent)}</g>')
    return "".join(out)


def page(act, bg, actors, accent, tint_note, track_state, title):
    sprites, overlays = [], []
    for a in actors:
        w, h = a["size"]
        x, y = a["x"] - w / 2, a["feet"] - h
        sprites.append(f'<div class="shadow" style="left:{a["x"] - w * .42}px;top:{a["feet"] - 16}px;width:{w * .84}px;height:30px"></div>'
                       f'<img class="sprite" src="{a["src"]}" style="left:{x:.0f}px;top:{y:.0f}px;width:{w}px;height:{h}px">')
        overlays.append(health_bar(a["x"], a["feet"] + 18, a["hp"], a["max"], grit=a.get("grit")))
        if a.get("intent"):
            overlays.append(intent(a["x"] - 18, y - 46, *a["intent"]))
    svg_ui = f'''
    <svg class="ui" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="cardshadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000" flood-opacity=".8"/></filter>
        <linearGradient id="topfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06070A" stop-opacity=".96"/><stop offset="1" stop-color="#06070A" stop-opacity=".55"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="{W}" height="94" fill="url(#topfade)"/>
      <line x1="0" y1="94" x2="{W}" y2="94" stroke="{GILT}" stroke-width="2"/>
      <line x1="0" y1="99" x2="{W}" y2="99" stroke="{GILT}" stroke-width=".8" opacity=".6"/>
      <text x="34" y="44" class="title" font-size="26" fill="{CREAM}">{title}</text>
      <text x="34" y="72" class="lab" font-size="13" fill="{GILT}">{act}</text>
      <text x="{W - 34}" y="44" text-anchor="end" class="num" font-size="26" fill="{GILT_HI}">$ 47</text>
      <text x="{W - 34}" y="72" text-anchor="end" class="lab" font-size="13" fill="{GILT}">TURN 3</text>
      {case_track(accent, track_state)}
      <rect x="0" y="{APRON}" width="{W}" height="{H - APRON}" fill="#050506"/>
      <line x1="0" y1="{APRON}" x2="{W}" y2="{APRON}" stroke="{GILT}" stroke-width="2"/>
      <line x1="0" y1="{APRON + 6}" x2="{W}" y2="{APRON + 6}" stroke="{GILT}" stroke-width=".8" opacity=".6"/>
      {"".join(f'<path d="M{x} {APRON + 6} L{x + 20} {APRON + 26} L{x + 40} {APRON + 6}" fill="none" stroke="{GILT}" stroke-width="1" opacity=".35"/>' for x in range(0, W, 40))}
      {"".join(overlays)}
      {energy(132, 846, 3, 3, accent)}
      {pile(96, 1006, 12, "DRAW")}
      {pile(1830, 1006, 3, "DISCARD")}
      {end_turn(1756, 858, accent)}
      {hand(ARTS, accent)}
    </svg>'''
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{{margin:0;width:{W}px;height:{H}px;overflow:hidden;background:#06070A}}
    .bg{{position:absolute;left:0;top:{-BG_SHIFT}px;width:{W}px;height:{round(W * bg[1] / bg[0])}px}}
    .grain{{position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay;opacity:.18}}
    .vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(0,0,0,.55) 100%)}}
    .sprite{{position:absolute}}
    .shadow{{position:absolute;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.78) 0%,rgba(0,0,0,.45) 45%,transparent 72%)}}
    .ui{{position:absolute;left:0;top:0}}
    .num{{font-family:Futura;font-weight:700}}
    .lab{{font-family:Futura;font-weight:500;letter-spacing:3px}}
    .title{{font-family:"Bodoni 72";font-variant:small-caps;letter-spacing:1.5px}}
    .rules{{font-family:"Gill Sans";}}
    </style></head><body>
    <img class="bg" src="{bg[2]}">
    <svg class="grain" width="{W}" height="{H}"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
    <div class="vig"></div>
    {"".join(sprites)}
    {svg_ui}
    </body></html>'''


def bg_asset(name):
    im = Image.open(C / "raw" / f"{name}.png")
    return im.width, im.height, str(C / "raw" / f"{name}.png")


ARTS = {"haymaker": str(card_art("card_haymaker", cx=0.42, cy=0.45)), "rye": str(card_art("card_rye", cx=0.62, cy=0.62))}

if __name__ == "__main__":
    from playwright.sync_api import sync_playwright
    report = {}
    alley_tint, lodge_tint = "#D3D8E4", "#D6DEC4"
    det1, det1s = normalise("detective_idle", "detective", alley_tint)
    hd1, hd1s = normalise("hoodlum_idle", "hoodlum", alley_tint)
    det3, det3s = normalise("detective_idle", "detective", lodge_tint)
    cu3, cu3s = normalise("cultist_idle", "cultist", lodge_tint, flip=True)
    act1 = page("ACT I  ·  THE WATERFRONT", bg_asset("bg_alley"), [
        {"src": det1, "size": det1s, "x": 420, "feet": FEET, "hp": 52, "max": 60, "grit": 5},
        {"src": hd1, "size": hd1s, "x": 1225, "feet": FEET, "hp": 17, "max": 24, "intent": ("pipe", "9", OXBLOOD)},
        {"src": hd1, "size": hd1s, "x": 1650, "feet": FEET, "hp": 24, "max": 24, "intent": ("pipe", "5×2", OXBLOOD)},
    ], SODIUM, alley_tint, 2, "Dock Nine Alley")
    act3 = page("ACT III  ·  THE LODGE", bg_asset("bg_lodge"), [
        {"src": det3, "size": det3s, "x": 420, "feet": FEET, "hp": 31, "max": 60},
        {"src": cu3, "size": cu3s, "x": 1420, "feet": FEET, "hp": 88, "max": 88, "intent": ("eye", "RITE 3", ABSINTHE)},
    ], ABSINTHE, lodge_tint, 4, "The Sunburst Lodge")
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": W, "height": H})
        for name, html in (("battle_act1", act1), ("battle_act3", act3)):
            f = MOCK / f"{name}.html"
            f.write_text(html)
            pg.goto(f.as_uri())
            pg.wait_for_timeout(400)
            pg.screenshot(path=str(MOCK / f"{name}.png"))
            report[name] = str(MOCK / f"{name}.png")
        b.close()
    print(json.dumps(report, indent=1))
