"""Renders one encounter-screen state as a static HTML page (the stage design).

A state is plain data (screens.py). The page uses the finished art by relative
path, the client's fonts, and the symbol sprite (symbols.py). Two layouts:
1440 by 900 and 1024 by 768. `#ui` on the URL hides every painting (plates,
figures, busts, card art) so the interface alone can be measured.
"""

import json
from html import escape
from pathlib import Path

from symbols import (CHARCOAL, CREAM, DEEP_RED, GREY, INK, PAPER, RED, SLATE, SLATE_DARK, SYMBOLS, YELLOW, sprite)

ROOT = Path(__file__).resolve().parents[6]
ART = "../../../final/B/"
FONTS = "../../../../../yard/packages/client/node_modules/@fontsource/"
MANIFEST = json.loads((ROOT / "art-runs/yard-noir/final/B/manifest.json").read_text())
PLATE_W, PLATE_H = 1672, 941
PX_PER_UNIT = MANIFEST["stage"]["spritePxPerUnit"]

LAYOUTS = {
    (1440, 900): dict(k=1.0, feet=598, card=(146, 204), gap=8, handY=688, handL=262, handR=1060,
                      energy=(148, 742, 118), draw=(30, 808), slots=(1086, 690, 96, 134, 8), undo=(1302, 694),
                      endturn=(1078, 834, 262, 58), discard=(1362, 808), exhaust=(1368, 724),
                      rail=(14, 42), chip=(112, 62), plateY=8, hpW=210, ehpW=132),
    (1024, 768): dict(k=0.74, feet=478, card=(118, 166), gap=5, handY=596, handL=176, handR=790,
                      energy=(96, 622, 92), draw=(14, 690), slots=(800, 594, 74, 104, 6), undo=(962, 598),
                      endturn=(796, 712, 170, 44), discard=(974, 694), exhaust=(978, 640),
                      rail=(10, 36), chip=(86, 50), plateY=6, hpW=160, ehpW=100),
}

POSES = {"idle", "boot", "lens", "lips", "key", "book", "drink", "hurt"}

CARDS = {
    "Jab": dict(cost=1, type="attack", sym=["boot"], text="Deal 6 damage.", art="jab"),
    "Shot of Rye": dict(cost=0, type="skill", sym=["lips"], text="Gain 1 energy. <span class=kw>Drink</span>.", art="shot_of_rye"),
    "Case File": dict(cost=1, type="skill", sym=["lens", "book"], text="Draw 2 cards.", art="case_file"),
    "Duck": dict(cost=1, type="skill", sym=["key"], text="Gain 5 <span class=kw>Block</span>.", art="duck"),
    "Snoop": dict(cost=1, type="skill", sym=["lens"], text="<span class=kw>Scry</span> 3. Draw 1 card.", art="snoop"),
    "Sweet Talk": dict(cost=1, type="skill", sym=["lips"], text="Apply 2 <span class=kw>Shaken</span>.", art="sweet_talk"),
    "Get Under His Skin": dict(cost=1, type="skill", sym=["lips"], text="Apply 2 <span class=kw>Exposed</span> and 1 <span class=kw>Shaken</span>.", art="get_under_his_skin"),
    "Cheap Shot": dict(cost=1, type="attack", sym=["boot", "wild"], text="Deal 5 damage. Apply 2 <span class=kw>Bleeding</span>.", art="cheap_shot"),
    "Mutual Friend": dict(cost=1, type="skill", sym=["book"], text="Apply 1 <span class=kw>Exposed</span>, 1 <span class=kw>Shaken</span> and 1 <span class=kw>Bleeding</span>.", art="mutual_friend"),
    "Knuckle Up+": dict(cost=1, type="skill", sym=["boot"], text="Gain 3 <span class=kw>Grit</span>. <span class=kw>Exhaust</span>.", art="knuckle_up", up=True),
    "Double Cross+": dict(cost=1, type="attack", sym=["boot", "key"], text="Deal 10 damage. <span class=kw>Paired</span>: deal 10 damage again.", art="double_cross", up=True),
    "Index Cards": dict(cost=1, type="skill", sym=["boot", "lips", "book"], text="Gain 6 <span class=kw>Block</span>. <span class=kw>Spent</span>: gain 2 <span class=kw>Block</span>.", art="index_cards"),
    "Cross-Reference": dict(cost=1, type="skill", sym=["lens", "key", "book"], text="Draw 2 cards.", art="cross_reference"),
}


def icon(name: str, cls: str = "") -> str:
    assert name in SYMBOLS, name
    return f'<svg class="ic {cls}"><use href="#s-{name}"/></svg>'


def tip_attr(name: str) -> str:
    return f' data-tip="{escape(SYMBOLS[name][1])}"'


class Page:
    def __init__(self, state: dict, size: tuple[int, int]):
        self.s = state
        self.W, self.H = size
        self.L = LAYOUTS[size]
        self.k = self.L["k"]
        self.plate_h = self.W * PLATE_H / PLATE_W
        self.top = self.L["feet"] - 0.82 * self.plate_h
        self.scale = self.plate_h / PX_PER_UNIT
        self.out: list[str] = []

    # ---- geometry -------------------------------------------------------
    def px(self, v: float) -> float:
        return round(v * self.k, 1)

    def plate_xy(self, fx: float, fy: float) -> tuple[float, float]:
        return fx * self.W, self.top + fy * self.plate_h

    def figure_box(self, who: str, fx: float, feet_dy: float = 0.0, scale: float = 1.0):
        c = MANIFEST["characters"][who]
        s = self.scale * scale
        w, h = c["canvas"][0] * s, c["canvas"][1] * s
        x = fx * self.W
        feet = self.L["feet"] + feet_dy * self.k
        facing = c["facing"]
        anchor = c["anchor"] * s
        top = feet - c["baseline"] * s
        return dict(left=x - anchor, top=top, w=w, h=h, x=x, feet=feet, head=feet - c["height"] * self.plate_h * scale, facing=facing, anchor=anchor)

    # ---- pieces ---------------------------------------------------------
    def crop_style(self, img: str, fx: float, fy: float, span: float, src_w: int, src_h: int, d: float) -> str:
        """A roundel of diameter d showing `span` of the image's width around (fx, fy)."""
        z = d / (span * src_w)
        bw, bh = src_w * z, src_h * z
        return f"background-image:url({ART}{img}.webp);background-size:{bw:.1f}px {bh:.1f}px;background-position:{-(fx * bw - d / 2):.1f}px {-(fy * bh - d / 2):.1f}px"

    def roundel(self, r: dict | None, d: float) -> str:
        if r is None:
            return ""
        kind = r["kind"]
        if kind == "crop":
            w, h = (1024, 1024) if r["img"].startswith("bust.") else (PLATE_W, PLATE_H)
            if r["img"].startswith("char."):
                who = r["img"].split(".")[1]
                w, h = MANIFEST["characters"][who]["canvas"]
            style = self.crop_style(r["img"], r["x"], r["y"], r["span"], w, h, d)
            place = r["img"].startswith("bg.")
            inner = f'<i class="rd-img{" place" if place else ""}" style="{style}"></i>'
        else:
            inner = f'<i class="rd-ic">{icon(r["icon"])}</i>'
        if r.get("strike"):
            inner += f'<i class="rd-strike">{icon("strike")}</i>'
        return f'<span class="rd" style="width:{d}px;height:{d}px">{inner}</span>'

    def pips(self, size: int, placed: int, ghost: int) -> str:
        out = []
        for i in range(size):
            cls = "full" if i < placed else "ghost" if i < placed + ghost else ""
            out.append(f'<i class="pip {cls}"></i>')
        return f'<span class="pips">{"".join(out)}</span>'

    def need(self, syms: list[str]) -> str:
        parts = []
        for i, sy in enumerate(syms):
            if i:
                parts.append('<i class="or"></i>')
            parts.append(f'<span class="need-s"{tip_attr(sy)}>{icon(sy)}</span>')
        return f'<span class="need">{"".join(parts)}</span>'

    def step(self, st: dict) -> str:
        d = self.px(40)
        state = st.get("state", "wait")
        body = []
        for gi, goal in enumerate(st["goals"]):
            if gi:
                body.append('<i class="orbar"></i>')
            if goal["kind"] == "symbols":
                body.append(f'<span class="goal">{self.need(goal["syms"])}{self.pips(goal["size"], goal.get("placed", 0), goal.get("ghost", 0))}</span>')
            elif goal["kind"] == "defeat":
                body.append(f'<span class="goal defeat">{icon(goal.get("icon", "crowd"))}{icon("strike", "strk")}</span>')
            elif goal["kind"] == "survive":
                body.append(f'<span class="goal">{icon("survive")}{self.pips(goal["size"], goal.get("placed", 0), 0)}</span>')
        flash = f'<i class="onfill"{tip_attr("flash")}>{icon("flash")}</i>' if st.get("onfill") else ""
        done = f'<i class="donemark">{icon("check")}</i>' if state == "done" else ""
        title = escape(st["name"])
        return f'<div class="step {state}" data-name="{title}">{self.roundel(st.get("roundel"), d)}<span class="goals">{"".join(body)}</span>{flash}{done}</div>'

    def rail(self) -> str:
        items = []
        prev_done = False
        for i, item in enumerate(self.s["rail"]):
            if i:
                items.append(f'<i class="chev {"lit" if prev_done else ""}">{icon("chevron")}</i>')
            if item.get("group"):
                inner = f'<i class="and">{icon("plus")}</i>'.join(self.step(x) for x in item["group"])
                items.append(f'<div class="group {item.get("state", "wait")}">{inner}</div>')
                prev_done = False
            else:
                items.append(self.step(item))
                prev_done = item.get("state") == "done"
        opt = ""
        if self.s.get("optional"):
            o = self.s["optional"]
            opt = (f'<div class="optional"><i class="optlink"></i><div class="step opt">{self.roundel(o.get("roundel"), self.px(34))}'
                   f'<span class="goals"><span class="goal">{self.need(o["syms"])}{self.pips(o["size"], 0, 0)}</span></span>'
                   f'<i class="reward">{icon("coin")}<b>{o["reward"]}</b></i><i class="pinbtn{" on" if o.get("first") else ""}"{tip_attr("pin")}>{icon("pin")}</i></div></div>')
        x, y = self.L["rail"]
        return f'<div class="rail" style="left:{x}px;top:{y}px">{"".join(items)}</div>{opt and f"<div class=optwrap style=left:{x + self.px(40)}px;top:{y + self.L["chip"][1] + self.px(10)}px>{opt}</div>"}'

    def chip(self, st: dict) -> str:
        good = st.get("good", st["id"] in ("grit",))
        cls = "good" if good else "bad"
        if st["id"] == "drunkdebuff":
            return (f'<span class="chip bad wide" data-tip="Drunk: this turn each Attack card had a {st["miss"]}% chance to miss and each card a {st["dead"]}% chance of dead symbols; the cards show what came up.">'
                    f'{icon("miss")}<b>{st["miss"]}%</b>{icon("dead")}<b>{st["dead"]}%</b></span>')
        n = st["n"]
        if st["id"] == "glass":
            cls = "neutral" if n <= 2 else "bad"
        return f'<span class="chip {cls}"{tip_attr(st["id"])}>{icon(st["id"])}<b>{n}</b></span>'

    def hp(self, hp: int, mx: int, width: float, block: int = 0, after_block: int = 0, big: bool = False) -> str:
        fill = 100 * hp / mx
        hatch = 100 * min(after_block, hp) / mx
        blk = f'<span class="blk"{tip_attr("shield")}>{icon("shield")}<b>{block}</b></span>' if block else ""
        inc = f'<span class="inc">−{after_block}</span>' if after_block else ""
        return (f'<div class="hp{" big" if big else ""}" style="width:{width}px">{blk}<span class="trough"><span class="fill" style="width:{fill:.1f}%"></span>'
                f'<span class="hatch" style="left:{fill - hatch:.1f}%;width:{hatch:.1f}%"></span><span class="hpn">{hp}/{mx}</span></span>{inc}</div>')

    def intent(self, parts: list[dict], x: float, y: float, cls: str = "") -> str:
        out = []
        for p in parts:
            k = p["k"]
            if k == "hit":
                n = f'{p["hits"]}×{p["n"]}' if p.get("hits", 1) > 1 else f'{p["n"]}'
                out.append(f'<span class="hit"{tip_attr(p["weapon"])}><span class="burst">{icon(p["weapon"])}</span><b>{n}</b></span>')
            elif k == "block":
                out.append(f'<span class="part blkp"{tip_attr("shield")}>{icon("shield")}<b>{p["n"]}</b></span>')
            elif k == "onyou":
                out.append(f'<span class="part onyou"{tip_attr(p["id"])}>{icon(p["id"])}<b>{p["n"]}</b></span>')
            elif k == "self":
                out.append(f'<span class="part self"{tip_attr(p["id"])}>{icon(p["id"])}<b>{p["n"]}</b></span>')
            elif k == "summon":
                out.append(f'<span class="part summon{" off" if p.get("off") else ""}"{tip_attr("summon")}>{icon("summon")}<b>{p["n"]}</b></span>')
            elif k == "flash":
                out.append(f'<span class="part flashp"{tip_attr("flash")}>{icon("flash")}</span>')
            elif k in ("fire", "wave", "junk", "pour", "advance", "hesitate", "hidden", "flee", "rewrite"):
                num = f'<b>{p["n"]}</b>' if "n" in p else ""
                out.append(f'<span class="part {k}"{tip_attr(k)}>{icon(k)}{num}</span>')
        return f'<div class="intent {cls}" style="left:{x:.0f}px;top:{y:.0f}px">{"".join(out)}</div>'

    def figure(self, who: str, pose: str, fx: float, flip: bool = False, cls: str = "", feet_dy: float = 0, scale: float = 1.0) -> tuple[str, dict]:
        b = self.figure_box(who, fx, feet_dy, scale)
        if flip:
            b["left"] = b["x"] - (b["w"] - b["anchor"])
        img = f"char.{who if who != 'debtor' else 'mugger'}.{pose}"
        tf = "transform:scaleX(-1);" if flip else ""
        pool_w = min(b["w"] * 0.8, self.px(240) * scale)
        pool = f'<i class="pool" style="left:{b["x"] - pool_w / 2:.0f}px;top:{b["feet"] - self.px(10):.0f}px;width:{pool_w:.0f}px;height:{self.px(20):.0f}px"></i>' if "sil" not in cls else ""
        html = pool + f'<img class="fig art {cls}" src="{ART}{img}.webp" style="left:{b["left"]:.0f}px;top:{b["top"]:.0f}px;width:{b["w"]:.0f}px;height:{b["h"]:.0f}px;{tf}">'
        return html, b

    # ---- the stage ------------------------------------------------------
    def stage(self) -> str:
        s = self.s
        o = []
        o.append(f'<img class="plate art" src="{ART}{s["bg"]}.webp" style="top:{self.top:.0f}px;width:{self.W}px;height:{self.plate_h:.0f}px">')
        if s.get("rain"):
            o.append(f'<i class="rain" style="top:{self.top:.0f}px;height:{self.plate_h:.0f}px"></i>')
        # The current step's subject (a person or a place in the picture) stands in a soft pool of light.
        for lx, ly, lr in s.get("light", []):
            x, y = self.plate_xy(lx, ly)
            rad = lr * self.W
            o.append(f'<i class="light" style="left:{x - rad:.0f}px;top:{y - rad:.0f}px;width:{2 * rad:.0f}px;height:{2 * rad:.0f}px"></i>')
        # Bystanders: upstage, behind the plate's own foreground pieces, no plate, no ring.
        for by in s.get("bystanders", []):
            h = by["h"] * self.plate_h / 810
            x, yb = self.plate_xy(by["x"], by["bottom"])
            tf = "transform:scaleX(-1);" if by.get("mirror") else ""
            o.append(f'<img class="bust art" data-tip="{escape(by["tip"])}" src="{ART}{by["img"]}.webp" style="left:{x - h / 2:.0f}px;top:{yb - h:.0f}px;width:{h:.0f}px;height:{h:.0f}px;{tf}">')
            if by.get("occluder"):
                poly = ",".join(f"{px * 100:.1f}% {py * 100:.1f}%" for px, py in by["occluder"])
                o.append(f'<i class="occ art" style="top:{self.top:.0f}px;width:{self.W}px;height:{self.plate_h:.0f}px;background-image:url({ART}{s["bg"]}.webp);clip-path:polygon({poly})"></i>')
        # Arrivals: the real shape as a flat ink silhouette at the way in, one enemy turn ahead.
        for a in s.get("arrivals", []):
            for i in range(a.get("count", 1)):
                h, b = self.figure(a["who"], "idle", a["x"] + i * a.get("dx", 0.05), cls="sil", feet_dy=a.get("dy", -14), scale=a.get("scale", 0.92))
                o.append(h)
            if a.get("badge", True):
                parts = ([{"k": "flash"}] if a.get("onfill") else []) + [{"k": "summon", "n": a["count"]}]
                bx = b["x"] - self.px(30) - (a["count"] - 1) * a.get("dx", 0.05) * self.W / 2
                o.append(self.intent(parts, bx, b["head"] - self.px(44), "arrival"))
            if a.get("ghost_intent"):
                o.append(self.intent(a["ghost_intent"], bx + self.px(4), b["head"] - self.px(88), "ghosted"))
        # Augie.
        au = s["augie"]
        h, b = self.figure("augie", au.get("pose", "idle"), au["x"], flip=au.get("flip", False))
        o.append(h)
        plate_y = b["feet"] + self.L["plateY"]
        hp_w = self.L["hpW"]
        o.append(f'<div class="plate-ui" style="left:{b["x"] - hp_w / 2 - self.px(14):.0f}px;top:{plate_y:.0f}px">{self.hp(au["hp"], au["max"], hp_w, au.get("block", 0), au.get("incoming", 0), True)}'
                 f'<div class="chips">{"".join(self.chip(c) for c in au.get("statuses", []))}</div></div>')
        # Enemies.
        for e in s.get("enemies", []):
            h, b = self.figure(e["who"], e.get("pose", "idle"), e["x"], cls="aim" if e.get("aim") else "", feet_dy=e.get("dy", 0))
            o.append(h)
            if e.get("aim"):
                o.append(f'<i class="ring" style="left:{b["x"] - b["w"] * 0.32:.0f}px;top:{b["feet"] - self.px(14):.0f}px;width:{b["w"] * 0.64:.0f}px;height:{self.px(28):.0f}px"></i>')
            w = self.L["ehpW"] * e.get("plate", 1.0)
            o.append(f'<div class="plate-ui enemy" style="left:{b["x"] - w / 2:.0f}px;top:{b["feet"] + self.L["plateY"] + e.get("pdy", 0):.0f}px">{self.hp(e["hp"], e["max"], w, e.get("block", 0))}'
                     f'<div class="chips">{"".join(self.chip(c) for c in e.get("statuses", []))}</div></div>')
            if e.get("intent"):
                iy = max(b["head"] - self.px(50), self.L["rail"][1] + self.L["chip"][1] + self.px(8)) if e.get("clear_rail") else b["head"] - self.px(50)
                o.append(self.intent(e["intent"], b["x"] - self.px(28) + e.get("idx", 0), iy + e.get("idy", 0), e.get("intent_cls", "")))
        # The Scene's own intent, at its place in the picture.
        if s.get("scene_intent"):
            si = s["scene_intent"]
            x, y = self.plate_xy(si["x"], si["y"])
            o.append(self.intent(si["parts"], x, y, "scene"))
        return "".join(o)

    # ---- the bottom -----------------------------------------------------
    def card(self, name: str, x: float, y: float, w: float, h: float, extra: dict | None = None) -> str:
        c = CARDS[name]
        e = extra or {}
        cls = ["card", c["type"]]
        if e.get("picked"):
            cls.append("picked")
        stamp = ""
        if e.get("miss"):
            stamp = f'<i class="stamp"{tip_attr("miss")}>{icon("miss")}</i>'
        syms = "".join(icon(sy) for sy in c["sym"])
        dead = f'<i class="deadmark"{tip_attr("dead")}>{icon("dead")}</i>' if e.get("dead") else ""
        foot = f'<span class="foot{" deadsyms" if e.get("dead") else ""}">{syms}</span>{dead}'
        nm = escape(name).replace("+", "<sup>+</sup>")
        return (f'<div class="{" ".join(cls)}" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px">'
                f'<span class="bar"><i class="cost">{c["cost"]}</i><span class="nm">{nm}</span></span>'
                f'<span class="cart art" style="background-image:url({ART}card.{c["art"]}.webp)"></span>'
                f'<span class="rules">{c["text"]}</span>{foot}{stamp}</div>')

    def mini(self, name: str, x: float, y: float, w: float, h: float) -> str:
        c = CARDS[name]
        syms = "".join(icon(sy) for sy in c["sym"])
        return (f'<div class="card mini {c["type"]}" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px">'
                f'<span class="cart art" style="background-image:url({ART}card.{c["art"]}.webp)"></span><span class="foot">{syms}</span></div>')

    def hud(self) -> str:
        s, L = self.s, self.L
        o = [f'<i class="hudband" style="top:{L["handY"] - self.px(70):.0f}px"></i>']
        # Draw pile, window, energy.
        dx, dy = L["draw"]
        o.append(f'<div class="pile draw" style="left:{dx}px;top:{dy}px"{tip_attr("drawpile")}>{icon("drawpile")}<b>{s["draw"]}</b></div>')
        for i, wname in enumerate(s.get("window", [])):
            o.append(self.mini(wname, dx + self.px(66) + i * self.px(22), dy + self.px(2), self.px(44), self.px(62)))
        ex, ey, ed = L["energy"]
        o.append(f'<div class="energy" style="left:{ex - ed / 2:.0f}px;top:{ey - ed / 2:.0f}px;width:{ed}px;height:{ed}px">'
                 f'<svg viewBox="0 0 100 100" class="burst-e"><polygon class="sh" points="{star(53, 54, 47, 30, 14)}"/><polygon class="rg" points="{star(50, 50, 47, 30, 14)}"/><polygon class="fl" points="{star(50, 50, 40, 25, 14)}"/></svg>'
                 f'<b class="en">{s["energy"][0]}</b><i class="enmax">/{s["energy"][1]}</i></div>')
        # The hand.
        cw, ch = L["card"]
        hand = s["hand"]
        n = len(hand)
        total = n * cw + (n - 1) * L["gap"]
        x0 = (L["handL"] + L["handR"]) / 2 - total / 2
        for i, hc in enumerate(hand):
            nm, ex_ = (hc, {}) if isinstance(hc, str) else (hc[0], hc[1])
            y = L["handY"] - (self.px(26) if ex_.get("picked") else 0)
            o.append(self.card(nm, x0 + i * (cw + L["gap"]), y, cw, ch, ex_))
            if ex_.get("paired_left"):
                o.append(f'<i class="clip" style="left:{x0 + i * (cw + L["gap"]) - L["gap"] / 2 - self.px(15):.0f}px;top:{L["handY"] - self.px(16):.0f}px"{tip_attr("clip")}>{icon("clip")}</i>')
        # Spend slots, undo, END TURN, discard.
        sx, sy, sw, sh, sg = L["slots"]
        staged = s.get("staged", [])
        for i in range(s.get("spend_limit", 2)):
            x = sx + i * (sw + sg)
            if i < len(staged):
                o.append(self.mini(staged[i], x, sy, sw, sh).replace('class="card mini', 'class="card mini staged'))
            else:
                o.append(f'<div class="slotbox" style="left:{x}px;top:{sy}px;width:{sw}px;height:{sh}px"{tip_attr("slot")}>{icon("slot")}</div>')
        ux, uy = L["undo"]
        o.append(f'<div class="btn undo" style="left:{ux}px;top:{uy}px"{tip_attr("undo")}>{icon("undo")}</div>')
        tx, ty, tw, th = L["endturn"]
        # owner 2026-12-03: "I like the more stylised End Turn banner and 3/3": B's pennant and starburst kept, words and all.
        o.append(f'<div class="endturn" style="left:{tx}px;top:{ty}px;width:{tw}px;height:{th}px"><svg viewBox="0 0 260 58" preserveAspectRatio="none">'
                 f'<polygon class="sh" points="10,9 258,3 244,30 258,57 6,54"/><polygon class="fl" points="4,5 252,0 238,27 252,53 0,50"/></svg><b>END TURN</b></div>')
        qx, qy = L["discard"]
        o.append(f'<div class="pile disc" style="left:{qx}px;top:{qy}px"{tip_attr("discard")}>{icon("discard")}<b>{s["discard"]}</b></div>')
        if s.get("exhaust"):
            ex2, ey2 = L["exhaust"]
            o.append(f'<div class="pile exh" style="left:{ex2}px;top:{ey2}px"{tip_attr("exhaust")}>{icon("exhaust")}<b>{s["exhaust"]}</b></div>')
        return "".join(o)

    def runbar(self) -> str:
        r = self.s["run"]
        days = "".join(f'<i class="day {"past" if d < r["day"] else "now" if d == r["day"] else ""}"></i>' for d in range(1, 13))
        right = (f'<span class="rb"{tip_attr("coin")}>{icon("coin")}<b>{r["gold"]}</b></span>'
                 f'<span class="rb"{tip_attr("deck")}>{icon("deck")}<b>{r["deck"]}</b></span>'
                 f'<span class="rb btnr"{tip_attr("casebook")}>{icon("casebook")}</span><span class="rb btnr"{tip_attr("log")}>{icon("log")}</span><span class="rb btnr"{tip_attr("menu")}>{icon("menu")}</span>')
        return f'<div class="runbar"><span class="act" data-tip="Act 1, The Pruitt Girl. Day {r["day"]} of 12.">I</span><span class="days">{days}</span><span class="rbr">{right}</span></div>'

    def tooltip(self) -> str:
        t = self.s.get("tooltip")
        if not t:
            return ""
        return f'<div class="tip" style="left:{t["x"] * self.k:.0f}px;top:{t["y"] * self.k:.0f}px"><b>{t["title"]}</b>{t["body"]}</div>'

    def html(self) -> str:
        body = self.stage() + self.hud() + self.rail() + self.runbar() + self.tooltip()
        return PAGE.format(css=css(self.k), sprite=sprite(), body=body, title=escape(self.s["title"]), W=self.W, H=self.H)


def star(cx: float, cy: float, ro: float, ri: float, n: int) -> str:
    import math
    pts = []
    for i in range(2 * n):
        r = ro if i % 2 == 0 else ri
        a = math.pi * i / n - math.pi / 2
        pts.append(f"{cx + r * math.cos(a):.1f},{cy + r * math.sin(a):.1f}")
    return " ".join(pts)


PAGE = """<!doctype html><html><head><meta charset="utf-8"><title>{title}</title><style>{css}</style></head>
<body><script>if(location.hash.startsWith('#ui'))document.documentElement.classList.add('ui-only',location.hash.slice(1))</script>{sprite}<main class="screen" style="width:{W}px;height:{H}px">{body}</main></body></html>"""


def css(k: float) -> str:
    def p(v: float) -> str:
        return f"{v * k:.1f}px"
    return f"""
@font-face{{font-family:LG;src:url({FONTS}league-gothic/files/league-gothic-latin-400-normal.woff2)}}
@font-face{{font-family:SS;src:url({FONTS}source-serif-4/files/source-serif-4-latin-400-normal.woff2)}}
@font-face{{font-family:SS;font-weight:700;src:url({FONTS}source-serif-4/files/source-serif-4-latin-700-normal.woff2)}}
*{{box-sizing:border-box}} html,body{{margin:0;background:{CHARCOAL};overflow:hidden}}
.screen{{position:relative;overflow:hidden;background:{CHARCOAL};font-family:SS,Georgia,serif;color:{CREAM}}}
.screen>*{{position:absolute}}
.ic{{width:1em;height:1em;fill:currentColor;filter:drop-shadow({p(1.3)} {p(1.3)} 0 {CHARCOAL});flex:none}}
b{{font-family:LG,'Arial Narrow',sans-serif;font-weight:400;letter-spacing:.02em}}
.plate{{left:0}} .rain{{left:0;width:100%;background:repeating-linear-gradient(103deg,transparent 0 {p(22)},rgba(236,232,220,.28) {p(22)} {p(23.2)});opacity:.7}}
.bust{{filter:brightness(.9) saturate(.92) drop-shadow(0 {p(6)} {p(8)} rgba(29,26,25,.45))}}
.occ{{left:0;background-size:100% 100%}}
.light{{border-radius:50%;background:radial-gradient(circle,rgba(246,241,227,.26),rgba(246,241,227,.1) 45%,rgba(246,241,227,0) 70%);mix-blend-mode:screen}}
.pip{{}}
.pool{{position:absolute;border-radius:50%;background:radial-gradient(ellipse,rgba(246,241,227,.16),rgba(246,241,227,0) 70%)}}
.fig{{position:absolute}}
.fig.sil{{filter:brightness(0) drop-shadow(0 0 {p(1.6)} rgba(242,208,60,.95)) drop-shadow(0 0 {p(1)} rgba(242,208,60,.8));opacity:.84}}
.ring{{position:absolute;border-radius:50%;border:{p(3)} solid {RED};box-shadow:0 0 0 {p(2)} {CHARCOAL},0 0 {p(14)} rgba(210,49,43,.7)}}
/* plates under the feet: HP, Block, incoming, statuses */
.plate-ui{{position:absolute;display:flex;flex-direction:column;gap:{p(5)};align-items:flex-start}}
.plate-ui.enemy{{align-items:center}}
.hp{{position:relative;display:flex;align-items:center;gap:{p(4)};height:{p(18)}}}
.hp .trough{{position:relative;flex:1;height:{p(14)};background:{CHARCOAL};border:{p(1.5)} solid rgba(243,236,218,.59);border-radius:{p(3)};overflow:hidden}}
.hp.big .trough{{height:{p(18)}}}
.hp .fill{{position:absolute;left:0;top:0;bottom:0;background:{RED}}}
.hp .hatch{{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(135deg,{CREAM} 0 {p(3)},{DEEP_RED} {p(3)} {p(6)})}}
.hp .hpn{{position:absolute;inset:0;display:flex;align-items:center;justify-content:flex-start;padding-left:{p(5)};font-family:LG;font-size:{p(14)};color:{CREAM};-webkit-text-stroke:{p(3)} {CHARCOAL};paint-order:stroke;letter-spacing:.04em}}
.hp.big .hpn{{font-size:{p(17)}}}
.hp .blk{{position:relative;width:{p(30)};height:{p(30)};margin-right:{p(-10)};z-index:2;display:flex;align-items:center;justify-content:center;color:{SLATE}}}
.hp .blk .ic{{position:absolute;inset:0;width:100%;height:100%;stroke:{CREAM};stroke-width:1.6}}
.hp .blk b{{position:relative;font-size:{p(16)};color:{CREAM}}}
.hp .inc{{font-family:LG;font-size:{p(22)};color:{CREAM};background:{RED};padding:0 {p(5)};border-radius:{p(3)};box-shadow:{p(2)} {p(2)} 0 {CHARCOAL};margin-left:{p(4)}}}
.chips{{display:flex;gap:{p(4)};flex-wrap:wrap}}
.chip{{display:inline-flex;align-items:center;gap:{p(3)};height:{p(26)};padding:0 {p(6)} 0 {p(4)};background:{SLATE_DARK};border:{p(2)} solid;border-radius:{p(13)};font-size:{p(18)};box-shadow:{p(2)} {p(2)} 0 rgba(38,39,43,.8)}}
.chip .ic{{width:{p(18)};height:{p(18)}}} .chip b{{font-size:{p(18)};line-height:1}}
.chip.good{{border-color:{YELLOW}}} .chip.good .ic{{color:{YELLOW}}}
.chip.bad{{border-color:{RED}}} .chip.bad .ic{{color:{CREAM}}}
.chip.neutral{{border-color:rgba(243,236,218,.59)}}
.chip.wide .ic+b{{margin-right:{p(4)}}}
/* intents: a symbol and a number */
.intent{{position:absolute;display:flex;gap:{p(4)};align-items:center;padding:{p(3)} {p(6)} {p(3)} {p(3)};background:rgba(37,49,64,.92);border:{p(1.5)} solid rgba(243,236,218,.59);border-radius:{p(6)};box-shadow:{p(3)} {p(3)} 0 rgba(38,39,43,.85)}}
.intent::after{{content:'';position:absolute;left:{p(20)};bottom:{p(-8)};border:{p(7)} solid transparent;border-top-color:rgba(243,236,218,.59);border-bottom:0}}
.intent.scene::after{{display:none}} .intent.scene{{border-style:dashed}}
.intent b{{font-size:{p(26)};line-height:1;color:{CREAM};text-shadow:{p(1.5)} {p(1.5)} 0 {CHARCOAL}}}
.intent .hit{{display:flex;align-items:center;gap:{p(3)}}}
.intent .burst{{width:{p(34)};height:{p(34)};display:flex;align-items:center;justify-content:center;color:{CREAM};background:{RED};clip-path:polygon(50% 0,61% 16%,80% 6%,79% 26%,99% 30%,85% 46%,99% 63%,79% 67%,82% 89%,61% 80%,50% 100%,39% 80%,18% 89%,21% 67%,1% 63%,15% 46%,1% 30%,21% 26%,20% 6%,39% 16%)}}
.intent .burst .ic{{width:{p(20)};height:{p(20)}}}
.intent .part{{display:flex;align-items:center;gap:{p(2)}}} .intent .part .ic{{width:{p(24)};height:{p(24)}}}
.intent .part b{{font-size:{p(22)}}}
.intent .blkp .ic{{color:{SLATE};stroke:{CREAM};stroke-width:1.5}}
.intent .onyou{{background:{SLATE_DARK};border:{p(2)} solid {RED};border-radius:{p(12)};padding:0 {p(5)} 0 {p(3)};height:{p(28)}}} .intent .onyou .ic{{width:{p(18)};height:{p(18)}}}
.intent .self{{background:{SLATE_DARK};border:{p(2)} solid {YELLOW};border-radius:{p(12)};padding:0 {p(5)} 0 {p(3)};height:{p(28)}}} .intent .self .ic{{width:{p(18)};height:{p(18)};color:{YELLOW}}}
.intent .summon .ic{{color:{YELLOW}}} .intent .summon.off{{opacity:.45}} .intent .summon.off b{{text-decoration:line-through}}
.intent .flashp .ic{{color:{YELLOW};width:{p(20)};height:{p(20)}}}
.intent .fire .ic,.intent .wave .ic{{color:{CREAM}}}
.intent.arrival{{border-color:{YELLOW}}} .intent.arrival::after{{border-top-color:{YELLOW}}}
.intent.ghosted{{opacity:.6;border-style:dashed;background:rgba(37,49,64,.6)}}
/* the case rail */
.rail{{display:flex;align-items:center;gap:{p(4)};z-index:5}}
.step{{position:relative;display:flex;align-items:center;gap:{p(6)};height:{p(62)};padding:0 {p(10)} 0 {p(6)};border-radius:{p(6)};box-shadow:{p(3)} {p(4)} 0 rgba(38,39,43,.85)}}
.step.wait{{background:{SLATE};color:{CREAM}}} .step.done{{background:{YELLOW};color:{SLATE_DARK}}} .step.done .ic{{filter:none}}
.step.now{{background:{CREAM};color:{INK};outline:{p(3)} solid {RED};box-shadow:0 0 0 {p(6)} rgba(242,208,60,.55),{p(3)} {p(4)} 0 {p(6)} rgba(38,39,43,.85)}}
.step.now .ic{{filter:none}}
.step.opt{{background:rgba(37,49,64,.92);border:{p(2)} dashed rgba(243,236,218,.7);height:{p(50)}}}
.goals{{display:flex;align-items:center;gap:{p(6)}}}
.goal{{display:flex;flex-direction:column;align-items:center;gap:{p(5)}}}
.goal.defeat{{position:relative;flex-direction:row}} .goal.defeat .ic{{width:{p(26)};height:{p(26)}}} .goal.defeat .strk{{position:absolute;left:0;top:0;color:{RED};filter:none}}
.need{{display:flex;align-items:center;gap:{p(3)}}} .need .ic{{width:{p(22)};height:{p(22)}}}
.need .or{{width:{p(2)};height:{p(18)};background:currentColor;opacity:.55;transform:skewX(-18deg)}}
.orbar{{width:{p(2)};height:{p(40)};background:currentColor;opacity:.35;transform:skewX(-14deg)}}
.pips{{display:flex;gap:{p(4)}}}
.pip{{width:{p(13)};height:{p(13)};border-radius:50%;border:{p(2)} solid currentColor;opacity:.85}}
.pip.full{{background:{YELLOW};border-color:{SLATE_DARK};opacity:1}}
.step.done .pip.full{{background:{SLATE_DARK}}}
.pip.ghost{{border-color:{YELLOW};background:rgba(242,208,60,.45);box-shadow:0 0 0 {p(2)} rgba(242,208,60,.35);opacity:1}}
.step.now .pip.ghost{{border:{p(2)} dashed {SLATE_DARK};background:{YELLOW}}}
.rd{{position:relative;display:block;border-radius:50%;overflow:hidden;border:{p(2)} solid {SLATE_DARK};flex:none;background:{SLATE_DARK}}}
.rd-img{{position:absolute;inset:0}} .rd-img.place{{filter:brightness(1.75) saturate(1.05) contrast(1.05)}} .rd-ic{{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:{CREAM}}} .rd-ic .ic{{width:60%;height:60%}}
.rd-strike{{position:absolute;inset:0;color:{RED};display:flex;align-items:center;justify-content:center}} .rd-strike .ic{{width:100%;height:100%}}
.onfill{{position:absolute;right:{p(-9)};top:{p(-9)};color:{YELLOW};width:{p(22)};height:{p(22)}}} .onfill .ic{{width:100%;height:100%;filter:drop-shadow({p(1.3)} {p(1.3)} 0 {CHARCOAL})}}
.donemark{{position:absolute;right:{p(-8)};top:{p(-8)};width:{p(22)};height:{p(22)};border-radius:50%;background:{SLATE_DARK};color:{YELLOW};display:flex;align-items:center;justify-content:center}} .donemark .ic{{width:70%;height:70%}}
.chev{{color:{CREAM};display:flex;margin:0 {p(-2)}}} .chev .ic{{width:{p(26)};height:{p(26)};filter:drop-shadow({p(2)} {p(2)} 0 {CHARCOAL})}} .chev.lit{{color:{YELLOW}}}
.group{{display:flex;align-items:center;gap:{p(4)};padding:{p(5)};border-radius:{p(9)};background:rgba(37,49,64,.85);border:{p(1.5)} solid rgba(243,236,218,.45)}}
.group .step{{box-shadow:none}}
.and{{color:{CREAM};display:flex}} .and .ic{{width:{p(16)};height:{p(16)}}}
.optwrap{{z-index:5}} .optional{{display:flex;align-items:flex-start}}
.optlink{{width:{p(2)};height:{p(14)};border-left:{p(2)} dotted rgba(243,236,218,.7);margin-right:{p(-2)}}}
.reward{{display:flex;align-items:center;gap:{p(3)};color:{YELLOW}}} .reward b{{font-size:{p(20)};color:{CREAM}}} .reward .ic{{width:{p(20)};height:{p(20)}}}
.pinbtn{{width:{p(26)};height:{p(26)};border-radius:50%;border:{p(1.5)} solid rgba(243,236,218,.6);display:flex;align-items:center;justify-content:center;color:{CREAM};opacity:.7}} .pinbtn .ic{{width:{p(16)};height:{p(16)}}}
.pinbtn.on{{background:{YELLOW};color:{SLATE_DARK};opacity:1}}
/* the run bar */
.runbar{{left:0;top:0;width:100%;height:{p(32)};display:flex;align-items:center;gap:{p(10)};padding:0 {p(12)};background:linear-gradient(rgba(38,39,43,.92),rgba(38,39,43,.55));z-index:6}}
.act{{font-family:LG;font-size:{p(18)};width:{p(24)};height:{p(24)};border-radius:50%;background:{YELLOW};color:{SLATE_DARK};display:flex;align-items:center;justify-content:center}}
.days{{display:flex;gap:{p(3)}}} .day{{width:{p(12)};height:{p(12)};border:{p(1.5)} solid rgba(243,236,218,.7)}} .day.past{{background:{CREAM}}} .day.now{{background:{YELLOW};border-color:{YELLOW}}}
.rbr{{margin-left:auto;display:flex;gap:{p(14)};align-items:center}}
.rb{{display:flex;align-items:center;gap:{p(4)};color:{CREAM}}} .rb .ic{{width:{p(20)};height:{p(20)}}} .rb b{{font-size:{p(20)}}}
.rb:first-child .ic{{color:{YELLOW}}}
.btnr{{width:{p(30)};height:{p(26)};justify-content:center;border:{p(1.5)} solid rgba(243,236,218,.59);border-radius:{p(5)};background:{SLATE_DARK}}}
/* the bottom */
.hudband{{left:0;width:100%;bottom:0;background:linear-gradient(rgba(37,49,64,0),rgba(37,49,64,.92) {p(70)},{SLATE_DARK} {p(110)})}}
.pile{{display:flex;flex-direction:column;align-items:center;color:{CREAM}}}
.pile .ic{{width:{p(56)};height:{p(56)}}} .pile b{{font-size:{p(22)};margin-top:{p(-6)};background:{SLATE_DARK};border:{p(1.5)} solid rgba(243,236,218,.59);border-radius:{p(10)};padding:0 {p(7)};line-height:1.15}}
.pile.draw .ic{{color:{DEEP_RED};stroke:{YELLOW};stroke-width:.7}}
.pile.disc .ic{{color:{SLATE};stroke:{CREAM};stroke-width:.6}}
.pile.exh .ic{{width:{p(36)};height:{p(36)};color:{GREY}}} .pile.exh b{{font-size:{p(16)}}}
.energy{{display:flex;align-items:center;justify-content:center}}
.burst-e{{position:absolute;inset:0;width:100%;height:100%}} .burst-e .sh{{fill:{CHARCOAL}}} .burst-e .rg{{fill:{RED}}} .burst-e .fl{{fill:{YELLOW}}}
.energy .en{{position:relative;font-size:{p(64)};color:{RED};-webkit-text-stroke:{p(2.5)} {PAPER};paint-order:stroke;text-shadow:{p(3)} {p(3)} 0 {CHARCOAL};margin-top:{p(-6)}}}
.energy .enmax{{position:relative;font-family:LG;font-style:normal;font-size:{p(26)};color:{RED};-webkit-text-stroke:{p(1.5)} {PAPER};paint-order:stroke;margin:{p(22)} 0 0 {p(1)}}}
.card{{position:absolute;display:flex;flex-direction:column;background:{CREAM};color:{INK};border:{p(3.5)} solid {SLATE_DARK};border-radius:{p(9)};box-shadow:{p(4)} {p(5)} 0 rgba(29,26,25,.75);overflow:visible}}
.card .bar{{display:flex;align-items:center;gap:{p(5)};height:{p(26)};padding:0 {p(4)};background:{SLATE};color:{CREAM};border-radius:{p(5)} {p(5)} 0 0}}
.card.attack .bar{{background:{RED}}}
.card .cost{{font-family:LG;font-style:normal;font-size:{p(17)};width:{p(21)};height:{p(21)};border-radius:50%;background:{YELLOW};color:{SLATE_DARK};border:{p(2)} solid {SLATE_DARK};display:flex;align-items:center;justify-content:center;flex:none}}
.card .nm{{font-family:LG;font-size:{p(19)};letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-shadow:{p(1)} {p(1)} 0 {CHARCOAL}}}
.card .nm sup{{color:{YELLOW};font-size:.8em}}
.card .cart{{display:block;height:{p(70)};margin:{p(3)} {p(4)} 0;background-size:cover;background-position:center;border:{p(1.5)} solid {SLATE_DARK}}}
.card .rules{{flex:1;padding:{p(5)} {p(6)} 0;font-size:{p(13.5)};line-height:1.2;text-align:center}}
.card .rules .kw{{font-variant:small-caps;border-bottom:{p(1)} dotted {SLATE}}}
.card .foot{{display:flex;gap:{p(4)};align-items:center;height:{p(28)};padding:0 {p(8)};background:{SLATE_DARK};color:{CREAM};border-radius:0 0 {p(5)} {p(5)}}}
.card .foot .ic{{width:{p(18)};height:{p(18)}}}
.card .foot.deadsyms .ic{{opacity:.3}}
.card .deadmark{{position:absolute;right:{p(6)};bottom:{p(2)};width:{p(24)};height:{p(24)};color:{RED}}} .card .deadmark .ic{{width:100%;height:100%;filter:drop-shadow({p(1)} {p(1)} 0 {CREAM})}}
.card .stamp{{position:absolute;left:50%;top:{p(46)};width:{p(54)};height:{p(54)};margin-left:{p(-27)};border-radius:50%;border:{p(3.5)} solid {RED};color:{RED};background:rgba(243,236,218,.82);display:flex;align-items:center;justify-content:center;transform:rotate(-12deg)}}
.card .stamp .ic{{width:{p(34)};height:{p(34)};filter:none}}
.card.picked{{box-shadow:0 0 0 {p(3)} {YELLOW},{p(4)} {p(5)} 0 {p(3)} rgba(29,26,25,.75)}}
.card.mini{{border-width:{p(2.5)}}} .card.mini .cart{{flex:1;height:auto;margin:{p(2)}}} .card.mini .foot{{height:{p(20)};padding:0 {p(4)};gap:{p(2)}}} .card.mini .foot .ic{{width:{p(14)};height:{p(14)}}}
.card.staged{{box-shadow:0 0 0 {p(2.5)} {YELLOW},{p(3)} {p(4)} 0 {p(2.5)} rgba(29,26,25,.75)}}
.clip{{position:absolute;width:{p(30)};height:{p(46)};color:{YELLOW};z-index:3}} .clip .ic{{width:100%;height:100%;filter:drop-shadow({p(2)} {p(2)} 0 {CHARCOAL})}}
.slotbox{{border:{p(2.5)} dashed rgba(243,236,218,.6);border-radius:{p(8)};display:flex;align-items:center;justify-content:center;color:rgba(243,236,218,.38);background:rgba(37,49,64,.5)}}
.slotbox .ic{{width:46%;height:46%;filter:none}}
.btn{{width:{p(40)};height:{p(40)};border-radius:50%;background:{SLATE_DARK};border:{p(1.5)} solid rgba(243,236,218,.59);display:flex;align-items:center;justify-content:center;color:{CREAM};box-shadow:{p(2)} {p(2)} 0 {CHARCOAL}}}
.btn .ic{{width:{p(22)};height:{p(22)}}}
.endturn{{display:flex;align-items:center;justify-content:center}}
.endturn svg{{position:absolute;inset:0;width:100%;height:100%}} .endturn .sh{{fill:{CHARCOAL}}} .endturn .fl{{fill:{RED}}}
.endturn b{{position:relative;font-size:{p(36)};color:{YELLOW};text-shadow:{p(2.5)} {p(2.5)} 0 {CHARCOAL};transform:rotate(-2deg);margin-right:{p(18)}}}
.tip{{z-index:9;max-width:{p(260)};padding:{p(7)} {p(10)};background:{SLATE_DARK};border:{p(1.5)} solid rgba(243,236,218,.75);border-radius:{p(6)};box-shadow:{p(3)} {p(3)} 0 {CHARCOAL};font-size:{p(14)};line-height:1.3;color:{CREAM}}}
.tip b{{display:block;font-size:{p(19)};color:{YELLOW};margin-bottom:{p(2)}}}
/* #ui: the interface alone, for the palette measurement */
.ui-only .art{{visibility:hidden}} .ui-black body,.ui-black .screen{{background:#000 !important}} .ui-white body,.ui-white .screen{{background:#fff !important}}
"""
