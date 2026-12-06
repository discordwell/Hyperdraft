"""Generates the hub design's sketches (SVG, 1440 x 900) and hotspots.json from one set of coordinates.

Run: python3 -I gen.py <out_dir>. Every coordinate is normalized to the picture (0..1), as the art manifest writes ways.
"""
import json
import sys
from html import escape

OUT = sys.argv[1]
W, H = 1440, 900
INK = "#1b1d24"
PAPER = "#efe6d2"
SPOT = "#b3322b"
DIM = "#8a8578"
LINE = "#3c3f4a"

# ---------------------------------------------------------------------------------------------------------------
# The city map: map/harrow, painted 3200 x 2000 (16:10), shown at 1440 x 900. The run bar covers y < 0.054; the day
# strip covers x > 0.70, y > 0.90 (on the lake). No hotspot sits in either band.

DISTRICTS = {
    "flats": {"name": "The Flats", "tag": "Wet coal and other people's laundry.",
              "poly": [[0.02, 0.12], [0.22, 0.10], [0.40, 0.14], [0.44, 0.40], [0.40, 0.56], [0.34, 0.64], [0.18, 0.62], [0.02, 0.66]]},
    "narrows": {"name": "The Narrows", "tag": "Fog, cranes and the county morgue.",
                "poly": [[0.02, 0.66], [0.18, 0.62], [0.34, 0.64], [0.50, 0.70], [0.56, 0.78], [0.54, 0.88], [0.02, 0.88]]},
    "lantern_row": {"name": "Lantern Row", "tag": "Wet neon. Every barbershop pours.",
                    "poly": [[0.40, 0.14], [0.56, 0.16], [0.56, 0.28], [0.62, 0.40], [0.60, 0.62], [0.50, 0.70], [0.34, 0.64], [0.40, 0.56], [0.44, 0.40]]},
    "cut": {"name": "The Cut", "tag": "Mud, timber and lamps on wires.",
            "poly": [[0.56, 0.28], [0.70, 0.30], [0.80, 0.40], [0.78, 0.56], [0.72, 0.74], [0.64, 0.88], [0.54, 0.88], [0.56, 0.78], [0.50, 0.70], [0.60, 0.62], [0.62, 0.40]]},
    "crown_hill": {"name": "Crown Hill", "tag": "Iron fences, gas lamps, the clock.",
                   "poly": [[0.56, 0.07], [0.98, 0.07], [0.98, 0.88], [0.64, 0.88], [0.72, 0.74], [0.78, 0.56], [0.80, 0.40], [0.70, 0.30], [0.56, 0.28], [0.56, 0.16]]},
}
# Act 1 opens only this corner of Crown Hill: the Ashworths' tradesmen's gate.
HILL_GATE_ACT1 = [[0.62, 0.17], [0.74, 0.17], [0.75, 0.31], [0.63, 0.32]]

LANDMARKS = {
    "kessler_viaduct": {"at": [0.22, 0.37], "line": [[0.04, 0.40], [0.13, 0.36], [0.26, 0.34], [0.40, 0.33]], "label": "Kessler Viaduct"},
    "water_tower": {"at": [0.08, 0.22], "label": "water tower, Kessler yards"},
    "jungle": {"at": [0.22, 0.43], "label": "the jungle (oil-drum fire)"},
    "gasholder": {"at": [0.33, 0.19], "label": "gasholder"},
    "ragman_loft": {"at": [0.18, 0.35], "label": "the Ragman's loft"},
    "pier_nine": {"at": [0.31, 0.82], "line": [[0.30, 0.76], [0.31, 0.88]], "label": "Pier Nine + cranes"},
    "anchor": {"at": [0.24, 0.72], "label": "the Anchor"},
    "fish_market": {"at": [0.40, 0.74], "label": "fish market"},
    "bell_sign": {"at": [0.50, 0.47], "label": "the Gilded Bell's bell"},
    "ledger_building": {"at": [0.47, 0.24], "label": "Harrow Ledger"},
    "bank": {"at": [0.53, 0.31], "label": "Lantern Row Savings"},
    "crown_line": {"at": [0.68, 0.58], "line": [[0.58, 0.84], [0.66, 0.66], [0.74, 0.48], [0.79, 0.37]], "label": "Crown Line trench"},
    "union_hall": {"at": [0.71, 0.67], "label": "Local 12 hall"},
    "sluice_gate": {"at": [0.60, 0.82], "label": "Sluice Gate Nine"},
    "tunnel_mouth": {"at": [0.79, 0.37], "label": "tunnel mouth"},
    "clock_tower": {"at": [0.80, 0.11], "label": "City Hall clock tower"},
    "athenaeum": {"at": [0.91, 0.21], "label": "the Athenaeum"},
    "ashworth_house": {"at": [0.68, 0.22], "label": "Ashworth house"},
    "hill_trolley": {"at": [0.87, 0.60], "label": "Hill trolley stop"},
}


def box(cx, cy, w=0.045, h=0.05):
    return [[round(cx - w / 2, 3), round(cy - h / 2, 3)], [round(cx + w / 2, 3), round(cy - h / 2, 3)],
            [round(cx + w / 2, 3), round(cy + h / 2, 3)], [round(cx - w / 2, 3), round(cy + h / 2, 3)]]


BUILDINGS = {
    "office": {"at": [0.30, 0.55], "acts": [1, 2, 3], "label": "Augie's office (boot sign)", "does": "home; Act 1 Rest + Study inside"},
    "pawnshop": {"at": [0.21, 0.50], "acts": [1], "label": "Sorkin's (three balls)", "does": "the Fence, Act 1"},
    "morgue": {"at": [0.10, 0.70], "acts": [2, 3], "label": "county morgue", "does": "Rest, Acts 2-3"},
    "gilded_bell": {"at": [0.505, 0.505], "acts": [2, 3], "label": "the Gilded Bell", "does": "the Fence, Acts 2-3"},
    "library": {"at": [0.55, 0.60], "acts": [2], "label": "Public Library", "does": "Study, Act 2"},
    "athenaeum": {"at": [0.91, 0.25], "acts": [3], "label": "Athenaeum reading room", "does": "Study, Act 3"},
}
for b in BUILDINGS.values():
    b["poly"] = box(*b["at"])

# Where each Act 1 case's pin stands (content-noir city table, `where`).
WHERE_ACT1 = {
    "somebodys_been_in_her_room": ("flats", [0.13, 0.55]),
    "night_court": ("flats", [0.26, 0.60]),
    "fulton_street_at_dawn": ("flats", [0.16, 0.59]),
    "the_jungle_under_the_viaduct": ("flats", [0.22, 0.43]),
    "wine_cellar": ("crown_hill", [0.67, 0.26]),
    "ashworth_study": ("crown_hill", [0.70, 0.21]),
    "closing_time_at_the_anchor": ("narrows", [0.24, 0.72]),
    "chalk_on_the_water_tower": ("flats", [0.08, 0.22]),
    "the_gray_homburg": ("narrows", [0.42, 0.79]),
    "a_clean_pair_of_hands": ("narrows", [0.10, 0.70]),
    "ninth_street_shakedown": ("flats", [0.36, 0.47]),
    "smoke_over_tar_street": ("flats", [0.07, 0.49]),
    "sorkin_writes_everything_down": ("flats", [0.21, 0.44]),
    "big_sals_back_office": ("flats", [0.11, 0.45]),
    "twelve_dollars_and_a_watch": ("flats", [0.30, 0.40]),
    "the_school_on_cable_street": ("flats", [0.34, 0.57]),
    "the_roofs": ("flats", [0.18, 0.35]),
    "sorkins_vault": ("flats", [0.18, 0.35]),
    "the_ledger_cage": ("flats", [0.18, 0.35]),
    "shell_game_act1": ("flats", [0.37, 0.52]),
    "rats_in_the_coal_cellar_act1": ("flats", [0.05, 0.54]),
    "a_truck_off_pier_nine_act1": ("narrows", [0.32, 0.86]),
    "two_drunks_swinging_act1": ("narrows", [0.26, 0.75]),
    "the_paddy_wagon_act1": ("flats", [0.14, 0.25]),
    "the_ragmans_cart_act1": ("narrows", [0.35, 0.78]),
    "coffee_in_the_jungle_act1": ("flats", [0.25, 0.45]),
    "dips_on_the_trolley_act1": ("flats", [0.31, 0.61]),
}

# ---------------------------------------------------------------------------------------------------------------
# The office: office/base, painted 2880 x 1800 (16:10). Hotspots are the things a player clicks.

OFFICE = {
    "door": {"poly": [[0.02, 0.10], [0.16, 0.10], [0.16, 0.84], [0.02, 0.84]], "does": "the way out (same as the map); notes and people arrive behind its glass"},
    "letter_slot": {"poly": [[0.04, 0.84], [0.15, 0.84], [0.15, 0.90], [0.04, 0.90]], "does": "notes, toe tags, the paper land here"},
    "wall_map": {"poly": [[0.20, 0.08], [0.58, 0.08], [0.58, 0.50], [0.20, 0.50]], "does": "the city map: click to go out"},
    "calendar": {"poly": [[0.61, 0.10], [0.70, 0.10], [0.70, 0.38], [0.61, 0.38]], "does": "the act's twelve days, enlarged on click"},
    "window": {"poly": [[0.74, 0.06], [0.97, 0.06], [0.97, 0.56], [0.74, 0.56]], "does": "the act's weather and Cable Street; the fire bell is heard here"},
    "cot": {"poly": [[0.72, 0.60], [0.99, 0.60], [0.99, 0.86], [0.72, 0.86]], "does": "Rest, Act 1"},
    "lamp_books": {"poly": [[0.18, 0.50], [0.27, 0.50], [0.27, 0.70], [0.18, 0.70]], "does": "Study, Act 1"},
    "deck": {"poly": [[0.28, 0.72], [0.34, 0.72], [0.34, 0.82], [0.28, 0.82]], "does": "the deck (index cards, rubber-banded)"},
    "four_dollars": {"poly": [[0.36, 0.65], [0.44, 0.65], [0.44, 0.71], [0.36, 0.71]], "does": "Act 1 only; the run's start, a tooltip"},
    "notebook": {"poly": [[0.45, 0.70], [0.56, 0.70], [0.56, 0.84], [0.45, 0.84]], "does": "today's passage; click for every passage this run (the Log)"},
    "case_file": {"poly": [[0.57, 0.66], [0.66, 0.66], [0.66, 0.80], [0.57, 0.80]], "does": "the open leads as cards (today's board), FOLLOW from here"},
    "telephone": {"poly": [[0.66, 0.60], [0.72, 0.60], [0.72, 0.74], [0.66, 0.74]], "does": "rings when a lead arrives by telephone"},
}

# District views: the existing district plates (1672 x 941, 16:9). Stations stand on the floor band (feet at 0.82).
STATION_X = [0.09, 0.254, 0.418, 0.582, 0.746, 0.91]


def write(name, body):
    with open(f"{OUT}/sketches/{name}", "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Menlo, monospace">\n')
        f.write(f'<rect width="{W}" height="{H}" fill="{INK}"/>\n')
        f.write(body)
        f.write("</svg>\n")


def t(x, y, s, size=14, fill=PAPER, anchor="start", weight="normal", italic=False):
    st = ' font-style="italic"' if italic else ""
    return f'<text x="{x:.0f}" y="{y:.0f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" font-weight="{weight}"{st}>{escape(s)}</text>\n'


def r(x, y, w, h, fill="none", stroke=LINE, dash=False, sw=2, rx=0):
    d = ' stroke-dasharray="8 6"' if dash else ""
    return f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" rx="{rx}"{d}/>\n'


def poly(pts, sx=W, sy=H, ox=0, oy=0, fill="none", stroke=PAPER, dash=True, sw=2, op=1.0):
    p = " ".join(f"{ox + x * sx:.0f},{oy + y * sy:.0f}" for x, y in pts)
    d = ' stroke-dasharray="8 6"' if dash else ""
    return f'<polygon points="{p}" fill="{fill}" fill-opacity="{op}" stroke="{stroke}" stroke-width="{sw}"{d}/>\n'


def runbar(act=1):
    name = {1: "THE PRUITT GIRL", 2: "DRY WORK", 3: "THE LONG NIGHT"}[act]
    return r(0, 0, W, 48, fill="#2a2d36", stroke="#2a2d36") + t(16, 31, f"ACT {act}  {name}   [day boxes]   heart 58/70   coin 132   deck 14   casebook  log", 15, DIM)


def pin(x, y, sym, days, last, pay, elite=False, hook=None):
    s = f'<circle cx="{x}" cy="{y}" r="22" fill="#4a4033" stroke="#c9a24a" stroke-width="4"/>\n'
    s += t(x, y + 5, "bust", 10, PAPER, "middle")
    if elite:
        s += f'<ellipse cx="{x}" cy="{y}" rx="31" ry="29" fill="none" stroke="{SPOT}" stroke-width="4" transform="rotate(-8 {x} {y})"/>\n'
    s += r(x - 46, y + 30, 92, 26, fill=PAPER, stroke=PAPER)
    s += t(x - 42, y + 48, f"{sym} " + "o" * (days - 1) + "*" + f" {pay}", 12, INK)
    if hook:
        s += t(x + 52, y + 4, hook, 12, PAPER, italic=True)
    return s


def map_svg(act):
    b = r(0, 0, W, H, fill="#20304a", stroke="none") + runbar(act)
    b += f'<rect x="0" y="{0.88 * H:.0f}" width="{W}" height="{0.12 * H:.0f}" fill="#2c4a63"/>\n' + t(24, 0.95 * H, "THE LAKE (painted water; no hotspots below y 0.88)", 13, DIM)
    lit = {1: ["flats", "narrows"], 2: ["flats", "narrows", "lantern_row", "cut"], 3: list(DISTRICTS)}[act]
    for k, d in DISTRICTS.items():
        on = k in lit
        b += poly(d["poly"], fill=("#3b4a5e" if on else "#15171c"), op=(0.55 if on else 0.85), stroke=(PAPER if on else DIM))
        cx = sum(p[0] for p in d["poly"]) / len(d["poly"]) * W
        cy = sum(p[1] for p in d["poly"]) / len(d["poly"]) * H
        b += t(cx, cy - 34, d["name"].upper(), 18, PAPER if on else DIM, "middle", "bold")
        if not on:
            b += t(cx, cy - 14, "(haze: not yet)", 12, DIM, "middle")
    if act == 1:
        b += poly(HILL_GATE_ACT1, fill="#3b4a5e", op=0.7, stroke=PAPER, dash=False)
        b += t(0.685 * W, 0.34 * H, "tradesmen's gate only", 12, PAPER, "middle", italic=True)
    for k, l in LANDMARKS.items():
        x, y = l["at"]
        if "line" in l:
            pts = " ".join(f"{px * W:.0f},{py * H:.0f}" for px, py in l["line"])
            b += f'<polyline points="{pts}" fill="none" stroke="#9aa3b5" stroke-width="5"/>\n'
        b += f'<circle cx="{x * W:.0f}" cy="{y * H:.0f}" r="4" fill="#9aa3b5"/>\n' + t(x * W + 7, y * H - 6, l["label"], 11, "#9aa3b5")
    for k, bl in BUILDINGS.items():
        if act in bl["acts"]:
            b += poly(bl["poly"], fill="#c9a24a", op=0.35, stroke="#c9a24a", dash=False, sw=3)
    # Sample Act 1 day 6 board: four leads and a follow-up.
    if act == 1:
        b += pin(int(0.08 * W), int(0.22 * H), "LENS", 3, 1, "c15 +card", hook=None)
        b += pin(int(0.36 * W), int(0.47 * H), "BOOT", 2, 1, "c15 +card")
        b += pin(int(0.11 * W), int(0.45 * H) + 14, "BOOT", 4, 1, "c30 +relic", elite=True)
        b += pin(int(0.42 * W), int(0.79 * H), "BOOK", 4, 1, "c15 +card")
        b += pin(int(0.67 * W), int(0.26 * H), "LIPS", 1, 1, "c15 +card", hook="hover: the hook, 12 words")
        b += r(0.70 * W, 0.905 * H, 0.28 * W, 0.06 * H, fill="#2a2d36", stroke=PAPER) + t(0.71 * W, 0.94 * H, "1 2 3 4 5 [6] 7 8 9 10 11 12*  (day strip)", 13)
        b += r(16, 60, 360, 30, fill=PAPER, stroke=PAPER) + t(26, 80, "day line: what went cold, struck (<= 8 words)", 12, INK)
    write(f"04-map-act{act}.svg", b)


def office_svg():
    b = r(0, 0, W, H, fill="#2b2a2a", stroke="none") + runbar()
    for k, o in OFFICE.items():
        b += poly(o["poly"], fill="#c9a24a", op=0.12, stroke="#c9a24a")
        x0 = min(p[0] for p in o["poly"]) * W
        y0 = min(p[1] for p in o["poly"]) * H
        b += t(x0 + 6, y0 + 18, k, 13, "#e9c46a", weight="bold")
    # Passage page, risen from the notebook.
    b += r(430, 470, 580, 300, fill=PAPER, stroke=PAPER, rx=4)
    b += t(450, 500, "PASSAGE (notebook page, risen; one click folds it back)", 12, SPOT)
    lines = ["[scene how already read at the case; the office shows", "the arrivals the scene did not tell]", "",
             "A note under the door, in pencil:  (channel joint)", "Two hoods leaned on the newsstand on Ninth", "every Friday for money the vendor never owed.",
             "It was Friday.  (the what)", "", "[pin drops into the wall map; the slot flutters]"]
    for i, s in enumerate(lines):
        b += t(450, 528 + i * 24, s, 15, INK, italic=(i in (4, 5, 6)))
    b += t(W / 2, 880, "M map   F case file   D deck   L log   Space: next", 13, DIM, "middle")
    write("03-office.svg", b)


def district_svg():
    b = r(0, 0, W, H, fill="#20304a", stroke="none") + runbar()
    ph = W * 941 / 1672
    oy = 48
    b += r(0, oy, W, ph, fill="#1e3a55", stroke=LINE)
    b += t(24, oy + 40, "bg/district/flats full bleed (viaduct, laundry, the left door)", 13, DIM)
    b += t(24, oy + 80, "THE FLATS", 30, PAPER, weight="bold") + t(24, oy + 108, "Wet coal and other people's laundry.", 16, PAPER, italic=True)
    feet = oy + 0.82 * ph
    labels = [("pawnshop", "plaque: THE FENCE  coin 132", "building"), ("chalk_on_the_water_tower", "Strange chalk on the water tower, and two men gone.", "lens"),
              ("ninth_street_shakedown", "Two hoods squeeze the Ninth Street newsstand. Today is Friday.", "boot"),
              ("big_sals_back_office", "Big Sal keeps the Ragman's books behind two of his boys.", "boot+red"), ("office", "plaque: HOME", "building")]
    for i, (k, hook, sym) in enumerate(labels):
        x = STATION_X[i] * W
        fw, fh = 150, 190
        b += r(x - fw / 2 - 20, feet - fh - 10, fw, fh, fill="#3d3a33", stroke=(SPOT if "red" in sym else PAPER), rx=60 if sym != "building" else 0)
        b += t(x - 20, feet - fh / 2, "vignette:" if sym != "building" else "door", 11, PAPER, "middle")
        b += t(x - 20, feet - fh / 2 + 16, k[:18], 10, DIM, "middle")
        if sym != "building":
            b += r(x + 40, feet - 230, 40, 230, fill="#5a5144", stroke=PAPER)
            b += t(x + 60, feet - 110, "fig", 10, PAPER, "middle")
        b += r(x - 105, feet + 14, 210, 76, fill=PAPER if sym != "building" else "#c9a24a", stroke=PAPER)
        words = hook.split()
        mid = len(words) // 2 + 1
        b += t(x - 98, feet + 34, " ".join(words[:mid]), 11, INK, italic=True)
        b += t(x - 98, feet + 50, " ".join(words[mid:]), 11, INK, italic=True)
        b += t(x - 98, feet + 78, "day off: heal/upgrade/coin, pips left" if sym == "building" else f"{sym.split('+')[0].upper()}  o o *  c15", 11, INK)
    b += r(0, H - 42, W, 42, fill="#2a2d36", stroke="#2a2d36") + t(16, H - 15, "<- THE MAP (Esc)      click a station: its card turns up with FOLLOW; click again: full text", 13, DIM)
    write("05-district.svg", b)


def case_card_svg():
    b = r(0, 0, W, H, fill=INK, stroke="none")
    b += r(40, 120, 860, 484, fill="#3a3530", stroke=PAPER) + t(470, 360, "the case's place: bg/case/<id> (its opening place)", 15, DIM, "middle")
    b += t(940, 160, "DAY 6  .  THE NARROWS", 16, DIM, weight="bold")
    b += t(940, 220, "THE GRAY HOMBURG", 40, PAPER, weight="bold")
    b += t(940, 280, "The Packard slept behind a Pier Nine", 19, PAPER, italic=True)
    b += t(940, 306, "warehouse. New padlock, old door.", 19, PAPER, italic=True)
    b += t(940, 332, "I brought a hatpin.", 19, PAPER, italic=True)
    b += t(940, 400, "THE STEPS (symbols only)", 12, DIM)
    for i, (lab, x) in enumerate([("key x2", 940), ("lens/book x3", 1080), ("book x2", 1250)]):
        b += r(x, 414, 120 if i != 1 else 140, 56, stroke=PAPER) + t(x + (60 if i != 1 else 70), 448, lab, 14, PAPER, "middle")
    b += t(1062, 448, ">", 18, PAPER) + t(1229, 448, ">", 18, PAPER)
    b += t(940, 510, "PAYS  coin 15  card", 15, PAPER)
    b += t(940, 560, "[elite: the red pencil ring around the name]", 12, DIM)
    b += r(40, 640, 1360, 4, fill=PAPER, stroke=PAPER)
    b += t(40, 690, "Holds 3.5 s or until a click; hover holds it. Then the picture grows to the stage (0.5 s), the actors fade in, turn 1.", 14, DIM)
    b += t(40, 716, "Cold open: the same card is the intro's last frame, kicker HARROW, 1931 . DAY 1.", 14, DIM)
    b += t(40, 760, "Words: kicker 3-4 + name <= 6 + lines <= 30. Steps, pay and the elite mark are pictures.", 14, DIM)
    write("02-case-card.svg", b)


def close_svg():
    b = r(0, 0, W, H, fill="#2f2b28", stroke="none") + runbar()
    b += t(W / 2, 90, "the case's place, full bleed, dimmed 60%; the CASE CLOSED stamp shrinks to the corner", 13, DIM, "middle")
    b += r(100, 260, 230, 230, fill="#4a4033", stroke=PAPER) + t(215, 380, "bust/brakeman", 14, PAPER, "middle")
    b += t(215, 520, "THE BRAKEMAN", 16, PAPER, "middle", "bold")
    b += r(370, 250, 920, 330, fill=PAPER, stroke=PAPER, rx=3)
    how = ["The mark was a door with a man in it. The brakeman", "sobered up enough to say the rest: a Packard at two", "in the morning, a gray homburg chalking the tower.",
           "City plate. It slept behind a Pier Nine warehouse."]
    for i, s in enumerate(how):
        b += t(394, 296 + i * 30, s, 20, INK, italic=True)
    b += t(394, 440, "(follow-up: the pin for The Gray Homburg drops here)", 13, SPOT)
    b += f'<circle cx="1230" cy="520" r="26" fill="#4a4033" stroke="#c9a24a" stroke-width="4"/>\n'
    b += t(394, 540, "If the how hands a what: a rule, then the what in the same voice.", 13, DIM)
    b += t(W - 40, H - 30, "click: finish typing; click: walk home ->", 14, DIM, "end")
    write("06-close.svg", b)


def shop_svg():
    b = r(0, 0, W, H, fill="#2e2a24", stroke="none") + runbar()
    b += t(24, 80, "shop/pawnshop: shelves of pawned clocks, a cornet, wedding bands on a tray; the window's three brass balls", 13, DIM)
    b += r(1000, 110, 260, 380, fill="#4a4033", stroke=PAPER) + t(1130, 300, "Sorkin (person/sorkin), loupe up", 13, PAPER, "middle")
    b += r(40, 110, 520, 64, fill=PAPER, stroke=PAPER) + t(56, 150, "\"Front counter's for buying. I never heard of anybody.\"", 15, INK, italic=True)
    b += r(0, 520, W, 380, fill="#3b3a3a", stroke="#9aa3b5") + t(16, 546, "THE GLASS COUNTER (painted empty; wares laid on it by code)", 12, DIM)
    for i in range(6):
        x = 60 + (i % 3) * 190
        y = 570 + (i // 3) * 160 - 10 * (i // 3)
        b += r(x, y, 150, 140, fill="#d8ccb0", stroke=PAPER) + t(x + 75, y + 70, "card", 14, INK, "middle")
        b += r(x + 100, y + 110, 70, 26, fill=PAPER, stroke=INK) + t(x + 106, y + 128, "tag 50" if i != 4 else "tag 2̵ 5", 12, INK)
    for i in range(3):
        x = 700 + i * 150
        b += r(x, 640, 120, 120, fill="#5a2a2a", stroke=PAPER) + t(x + 60, 705, "relic", 13, PAPER, "middle") + t(x + 60, 790, "tag 150", 12, PAPER, "middle")
        b += t(x + 60, 625, "(under the glass, on velvet)", 9, DIM, "middle")
    b += r(1180, 620, 220, 160, fill="#c9a24a", stroke=PAPER) + t(1290, 680, "PAWN IT", 20, INK, "middle", "bold") + t(1290, 710, "ticket pad + spike", 12, INK, "middle") + t(1290, 740, "coin 75", 15, INK, "middle")
    b += r(W - 200, H - 70, 170, 46, fill=PAPER, stroke=PAPER) + t(W - 115, H - 40, "LEAVE (the bell)", 15, INK, "middle")
    write("07-shop-pawnshop.svg", b)


def intro_svg():
    b = r(0, 0, W, H, fill="#000", stroke="none")
    b += r(0, 0, W / 2 - 5, H / 2 - 5, fill="#2a2a2a", stroke=PAPER)
    b += t(20, 30, "0. FREEZE (1.6 s): the cold open's first frame, actors posed, gray", 12, PAPER)
    b += t(20, 380, "opening line typed: \"Two of them went up an hour ago...\"", 13, PAPER, italic=True)
    b += r(W / 2 + 5, 0, W / 2 - 5, H / 2 - 5, fill="#111", stroke=PAPER)
    b += t(W / 2 + 25, 30, "BLACK (1.4 s)", 12, PAPER) + t(W * 0.75, H / 4, "Start with the four dollars.", 22, PAPER, "middle", italic=True)
    b += r(0, H / 2 + 5, W / 2 - 5, H / 2 - 5, fill="#3b3530", stroke=PAPER)
    b += t(20, H / 2 + 35, "1-4. PANELS (3 s each; click: next; Esc: to the card)", 12, PAPER)
    b += t(20, H / 2 + 60, "panel/intro/four_dollars, 16:9, letterboxed on ink", 12, DIM)
    b += r(0, H - 70, W / 2 - 5, 65, fill="#000", stroke="#000") + t(W / 4, H - 30, "Ida Pruitt paid me four dollars. It was what there was.", 16, PAPER, "middle", italic=True)
    b += r(W / 2 + 5, H / 2 + 5, W / 2 - 5, H / 2 - 5, fill=INK, stroke=PAPER)
    b += t(W / 2 + 25, H / 2 + 35, "5. THE CASE CARD (02-case-card), then the freeze thaws: turn 1", 12, PAPER)
    write("01-intro.svg", b)


def dayoff_svg():
    b = r(0, 0, W, H, fill="#24262c", stroke="none") + runbar()
    b += r(0, 48, W, 810, fill="#2f3a2f", stroke=LINE) + t(24, 90, "REST, Act 1: office/base zoomed to the cot (1.2x, 0.6 s), lamp dimmed", 13, DIM)
    b += r(80, 620, 640, 70, fill=PAPER, stroke=PAPER) + t(100, 662, "I slept on the cot under the map, with my shoes on.", 17, INK, italic=True)
    b += t(900, 660, "heart +21 (rises into the run bar, 1.2 s)", 18, SPOT)
    b += t(24, 840, "STUDY uses the same frame: the scene picture behind, today's Study panel (cards, upgrades left as pips, DONE) on a paper sheet over it.", 13, DIM)
    write("08-dayoff.svg", b)


for a in (1, 2, 3):
    map_svg(a)
office_svg()
district_svg()
case_card_svg()
close_svg()
shop_svg()
intro_svg()
dayoff_svg()

hot = {
    "map/harrow": {"size": [3200, 2000], "raining": False, "districts": {k: {"name": v["name"], "tag": v["tag"], "poly": v["poly"]} for k, v in DISTRICTS.items()},
                   "partial": {"act1_crown_hill_gate": HILL_GATE_ACT1},
                   "buildings": {k: {"acts": v["acts"], "does": v["does"], "poly": v["poly"]} for k, v in BUILDINGS.items()},
                   "landmarks": {k: {kk: vv for kk, vv in v.items() if kk != "label"} | {"name": v["label"]} for k, v in LANDMARKS.items()},
                   "safe": {"runBar": [[0, 0], [1, 0.054]], "dayStrip": [[0.70, 0.90], [1, 1]]}},
    "office/base": {"size": [2880, 1800], "raining": False, "hotspots": {k: v["poly"] for k, v in OFFICE.items()}},
    "where/act1": {k: {"district": d, "spot": s} for k, (d, s) in WHERE_ACT1.items()},
    "district/stations": {"x": STATION_X, "feet": 0.82, "figureHeight": 0.38, "vignette": [0.09, 0.2]},
}


def inside(pt, pg):
    x, y = pt
    c = False
    for i in range(len(pg)):
        (x1, y1), (x2, y2) = pg[i], pg[(i + 1) % len(pg)]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c


# Every pin stands in its own district and no other (Act 1's Hill pins inside the tradesmen's gate), and every building
# in the district its day off belongs to.
for k, (d, spot) in WHERE_ACT1.items():
    assert inside(spot, DISTRICTS[d]["poly"]), k
    assert d != "crown_hill" or inside(spot, HILL_GATE_ACT1), k
    assert not [o for o in DISTRICTS if o != d and inside(spot, DISTRICTS[o]["poly"])], k
for k, (want) in {"office": "flats", "pawnshop": "flats", "morgue": "narrows", "gilded_bell": "lantern_row", "library": "lantern_row", "athenaeum": "crown_hill"}.items():
    assert inside(BUILDINGS[k]["at"], DISTRICTS[want]["poly"]), k

with open(f"{OUT}/hotspots.json", "w") as f:
    json.dump(hot, f, indent=1)
print("ok")
