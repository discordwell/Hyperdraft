from pathlib import Path
from html import escape
import json
import math
import os
import random
from PIL import Image

repo = Path.cwd().resolve()
scratch = repo / "yard/notes/design-v2/codex/scratch"
finals = repo / "art-runs/yard-noir/review/ui-v2/codex"
art = repo / "art-runs/yard-noir/final/B"
queue = scratch.parent / "shoot"
fonts = repo / "yard/node_modules/.pnpm"

def font(package, weight):
    return (next(fonts.glob(f"@fontsource+{package}@*/node_modules/@fontsource/{package}/files/{package}-latin-{weight}-normal.woff2"))).as_uri()

css = (scratch / "mock.css").read_text().replace("{{GOTHIC}}", font("league-gothic", 400)).replace("{{COURIER}}", font("courier-prime", 700)).replace("{{SERIF}}", font("source-serif-4", 400))
symbols = {
    "boot": '<path fill="currentColor" d="M4 2h9v9l4 4h5v6H3v-5l2-4zM3 22h19v2H3z"/>',
    "lens": '<circle cx="10" cy="9" r="6.5" fill="none" stroke="currentColor" stroke-width="3"/><path fill="currentColor" d="m13 14 3-3 8 8-4 4z"/>',
    "lips": '<path fill="currentColor" d="M1 11 6 7l4-1 2 2 3-2 3 1 5 4-3 2-8-1-7 1zm1 2 10 1 10-1-6 5H8z"/>',
    "key": '<path fill="currentColor" fill-rule="evenodd" d="M2 9a6 6 0 1 1 11 3h10v4h-3v3h-4v-3h-5a6 6 0 0 1-9-7zm4 1a2 2 0 1 0 4 0 2 2 0 0 0-4 0z"/>',
    "book": '<path fill="currentColor" d="M1 3c4-1 7 0 10 3v15c-4-3-7-4-10-3zm22 0c-4-1-7 0-10 3v15c4-3 7-4 10-3z"/>',
    "wild": '<path fill="none" stroke="currentColor" stroke-width="2.4" d="m12 2 9 10-9 10-9-10z"/><path fill="currentColor" d="m12 7 1.5 3.5L17 12l-3.5 1.5L12 17l-1.5-3.5L7 12l3.5-1.5z"/>',
    "fist": '<path fill="currentColor" d="m3 10 3-3 2 1V4h3v1h1V3h3v2h1V4h3v2h1V5h3v9l-4 5v3H8v-4l-5-5z"/><path fill="var(--cream)" d="M9 8h12v1.4H9z"/>',
    "knife": '<path fill="currentColor" d="M21 2v7l-7 8-2-2-7 7-3-3 7-7-2-2 2-2 2 2z"/>',
    "bullet": '<path fill="currentColor" d="M7 10c0-5 5-8 5-8s5 3 5 8v7H7zm-1 9h12v3H6z"/>',
    "bite": '<path fill="currentColor" d="M1 4h22v4l-4 8-3-8H8l-3 8-4-8zm2 16h18v2H3z"/>',
    "hook": '<path fill="none" stroke="currentColor" stroke-width="3" d="M8 23V8a5.5 5.5 0 0 1 11 0v2"/><path fill="currentColor" d="M15 7h7v4l-4 4-1-5z"/>',
    "block": '<path fill="currentColor" d="M12 2 22 6v6c0 4-3 7-10 11-7-4-10-7-10-11V6z"/><path d="M12 6v12" stroke="var(--navy)" stroke-width="2"/>',
    "exposed": '<path fill="currentColor" d="m4 3 7 4-1 5-3 2 1 4-4 3-2-4V6zm16 0 2 3v11l-2 4-7-4 1-4 4-3-1-4z"/>',
    "shaken": '<path d="m2 6 5-3 5 3 5-3 5 3M2 12l5-3 5 3 5-3 5 3M2 18l5-3 5 3 5-3 5 3" fill="none" stroke="currentColor" stroke-width="2.5"/>',
    "bleed": '<path fill="currentColor" d="M12 2c3 5 8 10 8 14a8 8 0 0 1-16 0c0-4 5-9 8-14z"/>',
    "grit": '<path fill="currentColor" d="m7 3 8 0 3 5 5 1v5l-5 1-3 6H7l-1-7-5-2V9l5-1z"/><path d="M10 6v12m4-12v12" stroke="var(--navy)" stroke-width="1.4"/>',
    "water": '<path fill="none" stroke="currentColor" stroke-width="2.6" d="M1 13q3-6 6-2t6 0 6 0 4 0M1 20q3-6 6-2t6 0 6 0 4 0"/><path fill="currentColor" d="m11 1 4 3-4 4-4-4z"/>',
    "hazard": '<path fill="currentColor" d="M12 2 23 22H1z"/><path d="M12 9v6m0 2v2" stroke="var(--cream)" stroke-width="2.5"/>',
    "arrival": '<path fill="none" stroke="currentColor" stroke-width="2.3" d="M4 11V2h13v20H4v-5M2 14h19m-5-4 5 4-5 4"/>',
    "quiet": '<path fill="none" stroke="currentColor" stroke-width="2.5" d="M3 12h18"/>',
    "cancel": '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="m5 19 14-14" stroke="currentColor" stroke-width="2.6"/>',
    "unknown": '<path fill="currentColor" d="M4 4h16v12H4zM4 15l5 1-5 5z"/><path d="M9 8h6v3h-3v2m0 1v1" fill="none" stroke="var(--navy)" stroke-width="1.7"/>',
    "goal": '<path fill="currentColor" d="m4 3 5 5-2 2 9 9-2 2-9-9-2 2-2-2zm16 0 3 9-2 2-2-2-9 9-2-2 9-9-2-2z"/>',
    "heart": '<path fill="currentColor" d="M12 21 2 11C-2 4 6 .5 12 6c6-5.5 14-2 10 5z"/>',
    "check": '<path fill="none" stroke="currentColor" stroke-width="3" d="m3 12 6 6L21 5"/>',
    "lock": '<path fill="currentColor" d="M4 10h16v12H4z"/><path fill="none" stroke="currentColor" stroke-width="2" d="M7 11V6a5 5 0 0 1 10 0v5"/>',
    "chevron": '<path fill="none" stroke="currentColor" stroke-width="3" d="m6 4 10 8-10 8"/>',
    "ordered": '<path fill="currentColor" d="M1 10h6v5H1zm8 0h6v5H9zm8-3 6 5-6 5z"/>',
    "open": '<path fill="none" stroke="currentColor" stroke-width="2" d="M2 12h5m0 0 5-7h10M7 12l5 7h10m-4-17 4 3-4 3m0 8 4 3-4 3"/>',
    "or": '<path d="m6 21 12-18" fill="none" stroke="currentColor" stroke-width="2"/>',
    "and": '<path d="M12 4v16M4 12h16" fill="none" stroke="currentColor" stroke-width="2"/>',
    "rewrite": '<path fill="none" stroke="currentColor" stroke-width="2" d="M2 6h19l-5-4m5 4-5 4M22 17H3l5-4m-5 4 5 4"/>',
    "tally": '<path fill="none" stroke="currentColor" stroke-width="2" d="M5 4v16m5-16v16m5-16v16m5-16v16M2 17 22 7"/>',
    "coin": '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="m12 6 4 6-4 6-4-6z"/>',
    "opt": '<path fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2" d="M2 3h20v18H2z"/><path fill="currentColor" d="m12 6 1 4 4 2-4 2-1 4-1-4-4-2 4-2z"/>',
    "case": '<path fill="currentColor" d="M2 5h9l2 3h9v13H2z"/><path d="M6 12h12m-12 4h9" stroke="var(--navy)" stroke-width="1.6"/>',
    "deck": '<path fill="none" stroke="currentColor" stroke-width="2" d="M6 4h14v17H6zM4 19H2V2h14"/><path fill="currentColor" d="m13 8 3 4-3 4-3-4z"/>',
    "log": '<path fill="none" stroke="currentColor" stroke-width="2" d="M4 2h16v20H4zM7 7h10M7 12h10M7 17h10"/>',
    "menu": '<path fill="none" stroke="currentColor" stroke-width="2.4" d="M3 5h18M3 12h18M3 19h18"/>',
    "draw": '<path fill="none" stroke="currentColor" stroke-width="2" d="M3 12v10h18V12M12 2v15m-5-5 5 5 5-5"/>',
    "discard": '<path fill="none" stroke="currentColor" stroke-width="2" d="M5 4h14M7 4v-2h10v2M6 8l1 13h10l1-13m-6 1v9"/>',
    "window": '<path fill="none" stroke="currentColor" stroke-width="2" d="M2 3h20v18H2zM12 3v18M2 12h20"/>',
    "drink": '<path fill="none" stroke="currentColor" stroke-width="2" d="M4 3h16l-2 18H6zM6 12h12"/><path d="M8 16h8" stroke="currentColor" stroke-width="2"/>',
    "slot": '<path fill="none" stroke="currentColor" stroke-width="1.7" d="m6 2 12 1-1 19-12-1zM8 13h7m-3-3v6"/>',
    "undo": '<path fill="none" stroke="currentColor" stroke-width="2.4" d="M6 7h9a6 6 0 0 1 0 12h-4m0-16L6 7l5 5"/>',
    "skill": '<path fill="currentColor" d="m12 1 2 8 8 3-8 2-2 9-2-9-8-2 8-3z"/>',
    "habit": '<path fill="currentColor" d="M7 2h10v5l3 4v3h-7v8l-2 2v-10H4v-3l3-4z"/>',
    "junk": '<path fill="currentColor" d="M5 2h14l-2 7-5 3 2 4-5 6H5zm12 10 2 2v8h-7l5-5-2-4z"/>',
    "paired": '<path d="M10 6H7a5 5 0 0 0 0 10h3m4-10h3a5 5 0 0 1 0 10h-3M8 11h8" fill="none" stroke="currentColor" stroke-width="2.5"/>',
    "miss": '<path fill="none" stroke="currentColor" stroke-width="2.6" d="M4 5l16 15M20 5 4 20"/>',
    "dead": '<path d="m12 2 9 10-9 10-9-10zM3 21 21 3" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    "rival": '<path fill="none" stroke="currentColor" stroke-width="2" d="M4 22V2m0 1h15l-4 4 4 4H4"/>',
    "forward": '<path fill="none" stroke="currentColor" stroke-width="2.6" d="m2 5 7 7-7 7m9-14 7 7-7 7"/>',
    "pierce": '<path fill="none" stroke="currentColor" stroke-width="2" d="M9 3v6m6 7v5M2 20 21 3m-7 0h7v7"/><path fill="currentColor" d="m6 2 5 3-5 6zm12 11v7l-5 3z"/>',
}

def g(name, cls=""):
    return f'<svg class="g {cls}" viewBox="0 0 24 24" aria-hidden="true">{symbols[name]}</svg>'

def e(s): return escape(str(s), quote=True)

def tip(s): return f'aria-label="{e(s)}" title="{e(s)}"'

def path(name, folder):
    return e(os.path.relpath(art / (name + ".webp"), start=folder))

def step(name, req=(), state="waiting", detail="", effect=False):
    return dict(name=name, req=req, state=state, detail=detail, effect=effect)

def step_html(s, kind=""):
    status = s["state"]
    tokens = []
    for tok in s["req"]:
        if isinstance(tok, tuple):
            name, desc = tok
            tokens.append(g(name, "choose" if name=="forward" else ""))
        elif tok in symbols: tokens.append(g(tok,"slash" if tok=="or" else ""))
        else: tokens.append(f'<span>{e(tok)}</span>')
    cue = f'<span class="locked">{g("lock")}</span>' if status=="waiting" else ""
    if status=="done": cue = f'<span class="locked">{g("check")}</span>'
    if s["effect"]: tokens.append(g("rewrite","swap"))
    desc = s["name"] + ". " + s["detail"] + " " + {"current":"Open.","waiting":"Locked until the preceding step fills.","done":"Complete.","open":"Open."}[status]
    style = "current" if status=="open" else status
    ghost = ""
    if s.get("preview"):
        progress, fills = s["preview"]
        desc += f" Ending the turn with this plan places {progress}." + (" The step fills." if fills else "")
        ghost = f'<span class="ghost-goal">{g("check" if fills else "chevron")}<span>{e(progress)}</span></span>'
    return f'<button class="step {style} {kind}" {tip(desc)}><b>{e(s["name"])}</b>{cue}<span class="req">{"".join(tokens)}</span>{ghost}</button>' 

def actor(art_id, name, x, hp, total, h=299, intent=None, sts=(), plate=153, short=None, dense=False):
    return dict(id=art_id,name=name,x=x,hp=hp,total=total,h=h,intent=intent,sts=sts,plate=plate,short=short,dense=dense)

def intent(kind,n=None,desc="",extra=None, art_name=None):
    return dict(kind=kind,n=n,desc=desc,extra=extra,art_name=art_name)

def intent_html(d, scene=False, art_dir=None):
    if not d: return ""
    kind = d["kind"]
    cls = 'arrive' if kind=="arrival" else 'cancel' if kind in ("quiet","cancel","unknown") else ""
    val = "" if d["n"] is None else f'<span>{e(d["n"])}</span>'
    sub = "" if d["extra"] is None else f'<span class="extra">{g(d["extra"][0])}<span>{e(d["extra"][1])}</span></span>'
    art_bit = "" if not d["art_name"] else f'<span class="arrival-face"><img src="{path(d["art_name"],art_dir)}" alt=""></span>'
    body=f'<button class="intent {cls} paper" {tip(d["desc"])}>{g(kind, "danger" if kind in ("fist","knife","bite","hook","bullet","water") else "")}{val}{sub}{art_bit}</button>'
    if scene:
        position = d.get("position")
        styles = f"--entry-x:{position[0]}%;--entry-y:{position[1]}%;--entry-sm:{position[2]}%;" if position else ""
        return f'<div class="scene-action {"entry" if position else ""} {"hazard" if kind in ("water","hazard") else ""}" style="{styles}" data-region="scene">{body}</div>' 
    return body

status_info = {
    "grit":"Grit. Each stack adds 1 damage to each hit of your attacks. Lasts until the encounter ends.",
    "shaken":"Shaken. Attacks deal 25% less damage. Lose 1 stack at the end of this side’s turn.",
    "exposed":"Exposed. Take 50% more attack damage. Lose 1 stack at the end of this side’s turn.",
    "bleed":"Bleeding. Lose this much HP at the start of this character’s turn, then lose 1 stack. Block does not absorb it.",
    "block":"Block. Absorbs damage, then clears when this character’s next turn starts."
}

def actor_html(a,folder):
    art_id = f'char.{a["id"]}.idle'
    if not (art/(art_id+".webp")).is_file() and a["id"]=="debtor":
        art_id="char.mugger.idle"
    with Image.open(art/(art_id+".webp")) as im:
        left,top,right,bottom=im.getbbox()
        scale=a["h"]/(bottom-top)
        draw = dict(w=(right-left)*scale,h=a["h"],iw=im.width*scale,ih=im.height*scale,offx=-left*scale,offy=-top*scale)
    styles = ";".join(f"--{k}:{v:.3f}" for k,v in draw.items())
    styles += f';--x:{a["x"]};--plate:{a["plate"]}px;--hp:{100*a["hp"]/a["total"]}%;--smallplate:{min(a["plate"],a["plate"]*.84):.0f}px;--loss:{100*a.get("loss",0)/a["total"]:.3f}%'
    who=a["name"]
    hp=f'{a["hp"]}/{a["total"]}'
    chips=''.join(f'<button class="status {n}" {tip(f"{who}, {v} {status_info[n]}")}>{g(n)}<span>{e(v)}</span></button>' for n,v in a["sts"])
    enemy=a["id"]!="augie"
    hit=f'<button class="hitbox" {tip("Inspect "+who)}></button>' if enemy else ''
    return f'''<div class="figure {"player" if not enemy else ""} {"dense" if a["dense"] else ""} {"elite-big" if a["id"]=="peacoat" else ""}" data-region="{"enemy" if enemy else "augie"}" style="{styles}">
<div class="shadow"></div><div class="sprite-box"><img src="{path(art_id,folder)}" alt="">{hit}</div>
{intent_html(a["intent"],art_dir=folder)}
<div class="plate" aria-label="{e(f'{who}. {hp} health.')}"><div class="plate-name"><b>{e(a["short"] if a["short"] is not None else who)}</b><span>{hp}</span></div><div class="health"></div></div>
<div class="statuses">{chips}</div></div>'''

catalog = {
 "jab":("Jab",1,"fist","Deal 6 damage.","boot"),
 "shot_of_rye":("Shot of Rye",0,"skill","Gain 1 energy. Drink.","lips"),
 "case_file":("Case File",1,"skill","Draw 2 cards.","lens book"),
 "duck":("Duck",1,"skill","Gain 5 Block.","key"),
 "snoop":("Snoop",1,"skill","Scry 3. Draw 1 card.","lens"),
 "sweet_talk":("Sweet Talk",1,"skill","Apply 2 Shaken.","lips"),
 "get_under_his_skin":("Get Under His Skin",1,"skill","Apply 2 Exposed and 1 Shaken.","lips"),
 "cheap_shot":("Cheap Shot",1,"fist","Deal 5 damage. Apply 2 Bleeding.","boot wild"),
 "mutual_friend":("Mutual Friend",1,"skill","Apply 1 Exposed, 1 Shaken and 1 Bleeding.","book"),
 "knuckle_up":("Knuckle Up+",1,"skill","Gain 3 Grit. Exhaust.","boot"),
 "double_cross":("Double Cross+",1,"fist","Deal 10 damage. Paired: deal 10 damage again.","boot key"),
 "index_cards":("Index Cards",1,"skill","Gain 6 Block. Spent: gain 2 Block.","boot lips book"),
 "cross_reference":("Cross-Reference",1,"skill","Draw 2 cards.","lens key book"),
 "rough_up":("Rough Up",2,"fist","Deal 9 damage. Apply 1 Exposed.","boot"),

 "gumshoe":("Gumshoe",1,"fist","Deal 4 damage. Gain 4 Block.","lens key"),
}

def card_html(c,folder):
    if isinstance(c,str): c=(c,)
    card_id=c[0]
    flags=c[1:]
    name,cost,category,body,spend=catalog[card_id]
    if "grit" in flags:
        body = {"cheap_shot":"Deal 7 damage before target effects. Apply 2 Bleeding.", "jab":"Deal 8 damage before target effects."}[card_id]
    foot=g("paired","trait") if "paired" in flags else ""
    mark = g("miss" if "miss" in flags else category)
    desc = f"{name}. {category.replace('fist','Attack')}. Costs {cost}. {body} Spend symbols: {spend.replace(' ', ', ')}."
    if "paired" in flags: desc += " Paired."
    if "unavailable" in flags: desc += " No valid target."
    if "staged" in flags: desc += " Staged to spend. Unstage to play."
    return f'''<article class="hand-card {"staged" if "staged" in flags else ""}" data-region="hand">
<div class="card-top {"attack" if category=="fist" else category}"><span class="cost {"unavailable" if "unavailable" in flags else ""}">{cost}</span><b>{e(name)}</b>{mark}</div>
<img class="card-art" src="{path(f'card.{card_id}',folder)}" alt="">
<div class="card-text" data-rules>{e(body)}</div>
<div class="card-footer {"match" if "match" in flags else ""}">{"".join(g(x) for x in spend.split())}{foot}</div>
<button class="face" {tip(desc)}></button></article>'''

def tool(name,desc,n=None, cls=""):
    return f'<button class="tool {cls}" {tip(desc)}>{g(name)}{f"<span>{n}</span>" if n is not None else ""}</button>'

def short_button(name,desc,n=None,cls=""):
    return f'<button class="simple {cls}" {tip(desc)}>{g(name)}{f"<span>{n}</span>" if n is not None else ""}</button>'

def rain_html():
    rng=random.Random(1931)
    lines=[]
    for _ in range(188):
        x,y=rng.randrange(1460),rng.randrange(520)
        h=rng.randrange(9,54)
        lines.append(f'<path d="M{x},{y}l{-h//4},{h}" opacity="{rng.uniform(.22,.8):.2f}"/>')
    return '<svg class="rain" viewBox="0 0 1440 506" preserveAspectRatio="none" aria-hidden="true" stroke="#ECE8DC" stroke-width="1.4">' + ''.join(lines) + '</svg>'

def render(s,folder,mask=False):
    actors=[actor("augie","Augie",s.get("player_x",17),s["hp"],70,s.get("player_h",306),sts=s.get("statuses",()),plate=158)] + s["enemies"]
    actors[0]["loss"] = s.get("loss",0) if isinstance(s.get("loss",0),int) else 0
    by=s.get("bystander")
    if by:
        nx,ny,nw=by
        by=f'<div class="bystander behind-shelf" style="--bx:{nx}%;--by:{ny}%;--bw:{nw}px" role="img" aria-label="Bridget, a frightened bystander by the stairs."><img src="{path("bust.bridget",folder)}" alt=""></div>'
    else: by=""
    parallel=s.get("parallel",False)
    title=s["title"]
    spacer=f'<span class="step-spacer" aria-hidden="true">{g("chevron")}</span>' if not parallel else ""
    count = s.get("discards",len(s["hand"]))
    hp=s.get("loss","?")
    forecast = f'<button class="hp" {tip(s.get("loss_desc",f"Ending the turn with this plan costs {hp} HP."))}>{g("heart")}<span>{"−"+str(hp) if isinstance(hp,int) and hp>0 else hp}</span></button>'
    if s.get("close"):
        forecast = f'<button class="gain" {tip("Ending the turn with this plan closes the case before anyone attacks.")}>{g("check")}</button>'
    forecast += f'<button {tip(f"{count} unspent cards go to the discard pile.")}>{g("discard")}<span>{count}</span></button>'
    if s.get("forecast_extra"):
        n,t,v=s["forecast_extra"]
        forecast += f'<button {tip(t)}>{g(n)}<span>{v}</span></button>'
    relic_img = s.get("relic_art")
    relic = f'<button class="tool" {tip(s["relic_label"])}><img class="relic" src="{path(relic_img,folder)}" alt=""></button>' if relic_img and (art/(relic_img+".webp")).is_file() else ""
    optional=step_html(s["optional"],"optional") if s.get("optional") else ""
    goal=f'<span class="goal-link" aria-label="And">{g("and")}</span>'+step_html(s["goal"],"goal") if s.get("goal") else ""
    extra_css = """
      html,body,main,.stage{background:#000!important}
      header,.case-band,.table{background:#FFF!important;box-shadow:none!important;border-color:#FFF!important}
      header>*,.case-band>*,.table>*,.table::before{visibility:hidden!important}
      .table img.card-art,.tools img.relic{visibility:visible!important;filter:brightness(0)!important}
      .backdrop,.veil,.rain,.bystander,.sprite-box,.shadow{visibility:hidden!important}
      .stage:before,.stage:after{display:none}
      .stage .intent,.stage .plate,.stage .statuses button{background:#FFF!important;box-shadow:none!important;border-color:#FFF!important;color:#FFF!important}
      .stage .g,.stage span,.stage b,.stage .health,.stage .intent::after{visibility:hidden!important}
      .stage .arrival-face{visibility:visible!important;background:#000!important}
      .stage .arrival-face img{visibility:hidden!important}
    """ if mask else ""
    staged = s.get("staged")
    slots=[]
    for i in range(2):
        if i == 0 and staged:
            slots.append(f'<button class="slot filled" {tip(f"{staged[0]} staged. Select to unstage.")}><span class="slot-symbols">{"".join(g(x) for x in staged[1:])}</span></button>')
        else:
            slots.append(f'<button class="slot" {tip(f"Spend slot {i+1}. Put a card here to use its symbols at the end of your turn.")}>{g("slot")}</button>')
    scene_skin=s.get("focus",54)
    energy=s.get("energy","3/3")
    return f'''<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{e(title)} · Encounter study</title>
<style>{css}{extra_css}</style></head>
<body><main>
<header data-region="header">
{g("case","case-icon")}<h1>{e(title)}</h1>
<nav class="tools" aria-label="Encounter tools">{relic}
{tool("deck",f'Deck. {s["deck"]} cards.',s["deck"])}{tool("case","Casebook. Case details, run day, gold, rules and people.",cls="book")}{tool("log","Log. Read what has happened in this case.")}{tool("menu","Menu. Settings and shortcuts.")}</nav>
</header>
<div class="case-band" data-region="case"><button class="mode" {tip("These steps are open together. Fill them in either order." if parallel else "These steps open in order, from left to right.")}>{g("open" if parallel else "ordered")}</button>
<div class="sequence">{spacer.join(step_html(x) for x in s["steps"])}</div>{goal}{optional}</div>
<section class="stage" data-region="stage" aria-label="The scene" style="--focus:{scene_skin}%">
<img class="backdrop" src="{path('bg.'+(s['bg'] if s['bg'].startswith('district.') else 'case.'+s['bg']),folder)}" alt=""><div class="veil"></div>
{rain_html() if s.get("rain") else ""}{by}{intent_html(s.get("scene"),scene=True,art_dir=folder)}
{"".join(actor_html(x,folder) for x in actors)}
</section>
<div class="table">
<div class="gear" data-region="gear">
<button class="burst" {tip("Energy: "+energy)}><span>{energy}</span></button>
<div class="pile-stack">
{tool("draw",f'Draw pile. {s.get("draw",5)} cards unseen.',s.get("draw",5))}{tool("discard",f'Discard pile. {s.get("discard",0)} cards.',s.get("discard",0))}
{tool("window","Window. Seen top cards in draw order. Empty.",0,"window")}
</div></div>
<div class="hand" aria-label="Hand">{''.join(card_html(c,folder) for c in s["hand"])}</div>
<div class="action-dock" data-region="turn-controls">
<div class="spend-hd">Spend <span>{s.get("spend","0/2")}</span></div>
<div class="slot-row">{"".join(slots)}</div>
<div class="utils">
{short_button("drink","Drinks consumed: 0. No bill this turn or next.",0,"drink")}
{short_button("undo","Undo. Return Case File to the playable hand." if staged else "Undo. No reversible action.",cls="undo ready" if staged else "undo")}
</div>
<button class="end" {tip("End Turn. Spend the staged cards and end your turn.")}>End Turn</button>
<div class="forecast" data-region="forecast">{forecast}</div></div>
</div></main></body></html>
'''

where = "somebodys_been_in_her_room"
dots_scene=intent("arrival",1,"Dot’s Room. Up the stairs. 1 Ragpicker arrives after the enemies act. It first acts next enemy turn.","",None)
dots_scene["extra"]=None
dots_scene["position"]=(94,47,48)
dots_scene["art_name"]="char.ragpicker.idle"
first_hand=["jab","shot_of_rye","case_file","duck","jab"]
first_enemy=actor("ragpicker","Ragpicker",72,14,14,302,intent("hook",5,"Hook. One hit for 5 attack damage before Block."))
first_common=dict(title="Somebody’s Been in Her Room",bg=where,hp=70,deck=10,loss=5,
    scene=dots_scene,enemies=[first_enemy],focus=65)
comparison=dict(**first_common,hand=["jab",("shot_of_rye","match"),"case_file","duck","jab"],
    steps=[step("The landlady",("0/1","lips"),"current","Place 1 lips symbol."),
           step("The loose floorboard",("0/2","lens","or","book"),detail="Place 2 lens or book symbols in any mix."),
           step("Down the stairs",("goal","or","0/3","boot","or","key"),detail="Defeat all enemies, or place 3 boot or key symbols.")])
opening=dict(**first_common,hand=["jab","shot_of_rye",("case_file","match","staged"),"duck","jab"],
    staged=("Case File","lens","book"),spend="1/2",discards=4,
    steps=[step("The landlady",("check",),"done","You spoke to the landlady before the fight. Read her line in the log."),
           step("The loose floorboard",("0/2","lens","or","book"),"current","Place 2 lens or book symbols in any mix."),
           step("Down the stairs",("0/3","boot","or","key"),detail="Place 3 boot or key symbols in any mix.")])

opening["steps"][1]["preview"]=("2/2", True)

wine_steps=[
    step("Calm her",("0/1","lips"),"current","Place 1 lips symbol. Bridget is sheltering by the steps."),
    step("Find the bottle",("0/2","lens","or","book"),detail="Place 2 lens or book symbols in any mix."),
    step("The locked door",("0/2","key"),detail="Place 2 key symbols."),
    step("Get her out",("0/1","boot","or","lips"),detail="Place 1 boot or lips symbol.")
]
wine_hand=["jab",("sweet_talk","match"),"snoop",("shot_of_rye","match"),"duck"]
def rat(i,x,dense=False):
    return actor("sewer_rat",f"Sewer Rat {i}",x,5,5,83 if dense else 104,intent("bite",2,"Bite. One hit for 2 attack damage before Block."),plate=115,short=f"#{i}" if dense else f"Rat {i}",dense=dense)
arrival=dict(title="Down in the Wine Cellar", bg="wine_cellar",focus=49, hp=70, deck=10, loss=6,
    steps=wine_steps, hand=["jab","duck","rough_up","snoop",("shot_of_rye","match")], bystander=(37.5,38.5,120),
    enemies=[rat(i,x) for i,x in enumerate((64.5,77,89.5),1)],
    scene=intent("arrival",1,"The Cellar. 1 Sewer Rat arrives after the enemies act. It first acts next enemy turn. Up to 6 rats can be on the board.",art_name="char.sewer_rat.idle"))
arrival["scene"]["position"]=(54.5,46,48)
crowded=dict(title="Down in the Wine Cellar",bg="wine_cellar",focus=49,hp=56,deck=10,loss=12,
    hand=wine_hand, steps=wine_steps,bystander=(37.5,38.5,108),
    enemies=[rat(i,x,True) for i,x in enumerate((47,56.6,66.2,75.8,85.4,95),1)])

elite=dict(title="Twelve Dollars and a Watch", bg="district.flats", hp=63, deck=6, draw=0,discard=1,
    hand=["mutual_friend",("get_under_his_skin","paired","match"),("cheap_shot","paired","match","grit"),("jab","match","grit")], loss=9, energy="2/3",
    loss_desc="Two Swings deals 7 and 7. Augie’s 5 Block absorbs 5 of the first hit. 9 HP is lost.",
    statuses=(("grit",2),("block",5)), focus=61, player_h=261, 
    steps=[step("The payday crowd",("check",),"done","The Peacoat has arrived."),step("Through the payday crowd",("0/3","lens","or","key"),"open","Place 3 lens or key symbols in any mix."),
    step("Who paid him",("0/3","boot","or","lips"),"open","Place 3 boot or lips symbols in any mix.")],
    parallel=True, goal=step("The Peacoat",("goal",),"open","Defeat the Peacoat and complete both case steps."),
    enemies=[actor("pickpocket","Pickpocket 1",57,5,14,244,intent("block",6,"Duck Away. Gains 6 Block. Bleeding costs it 1 HP before it acts."),(("exposed",1),("bleed",1))),
             actor("pickpocket","Pickpocket 2",72,14,14,253,intent("block",6,"Duck Away. Gains 6 Block.")),
             actor("peacoat","The Peacoat",88,42,42,378,intent("fist","2×7","Two Swings. 2 hits for 7 each before Block. Augie’s 5 Block absorbs 5 of the first hit; 9 HP is lost."),plate=168)])

sal=dict(title="Big Sal’s Back Office",bg="big_sals_back_office",focus=60,hp=61,deck=5,draw=0,loss=8,
    statuses=(("exposed",2),),
    steps=[step("Past the door",("0/3","lips","or","key"),"current","Place 3 lips or key symbols in any mix."),
           step("Defeat Big Sal",("goal",),detail="Defeat Big Sal."),
           step("The ledger",("0/3","lens","or","book"),detail="Place 3 lens or book symbols in any mix.")],
    hand=[("get_under_his_skin","match"),"jab",("duck","paired","match"),("cheap_shot","paired"),("mutual_friend","paired")],
    forecast_extra=("exposed","Goon 3 applies 2 Exposed after its Grab.","+2"),
    enemies=[actor("big_sal","Big Sal",59,56,56,358,intent("cancel",None,"Call the Boys. No Goon arrives. There are already 2 Goons."),plate=170),
             actor("goon","Goon 2",74,4,14,281,intent("fist",5,"Punch. 5 attack damage before Block. Augie has 1 Exposed after decay; this Goon is Shaken."),(("exposed",2),("shaken",1),("bleed",2))),
             actor("goon","Goon 3",89,14,14,287,intent("fist",3,"Grab. 3 attack damage before Block, then applies 2 Exposed to Augie.",("exposed","+2")))])

boss=dict(title="The Ledger Cage",bg="the_ledger_cage",focus=60,hp=30,deck=10,loss=3,statuses=(("grit",1),),
    steps=[step("The wire cage",("0/3","boot","or","key"),"current","Place 3 boot or key symbols in any mix."),
           step("Read the debts",("0/3","lips","or","book"),detail="When filled, every Debtor flees and the Ragman’s Call in a Debt becomes Count It Twice.",effect=True),
           step("Defeat the Ragman",("goal",),detail="Defeat the Ragman."),
           step("Dot’s page",("0/3","lens","or","book"),detail="Place 3 lens or book symbols in any mix."),
           step("Out the rag chute",("0/3","boot","or","key"),detail="Place 3 boot or key symbols in any mix.")],
    hand=[("knuckle_up","paired","match"),("double_cross","paired","match"),("double_cross","paired","match"),("index_cards","paired","match"),("cross_reference","paired","match")],
    relic_art="relic.brass_knuckles",relic_label="Brass Knuckles. Start each encounter with 1 Grit.",
    enemies=[actor("debtor","A yard man",65,8,8,291,intent("fist",3,"Shove. One hit for 3 attack damage before Block.")),
             actor("ragman","The Ragman",84,110,110,307,intent("arrival",1,"Open the Ledger. 1 Debtor arrives and first acts next enemy turn. The face is revealed at arrival."),plate=170)])

pier=dict(title="A Truck Off Pier Nine",bg="a_truck_off_pier_nine_act1",focus=62,rain=True,hp=70,deck=5,draw=0,loss=4,
    steps=[step("The cab door",("0/2","boot","or","key"),"current","Place 2 boot or key symbols in any mix."),
           step("The driver’s belt",("0/2","lens","or","lips"),detail="Place 2 lens or lips symbols in any mix."),
           step("Up the ladder",("0/2","boot","or","book"),detail="Place 2 boot or book symbols in any mix.")],
    optional=step("The glovebox",("0/1","book","coin","+10","forward"),"open","Optional. Send symbols here first. 1 book gains 10 gold."),
    hand=[("jab","unavailable","match"),("duck","match"),"snoop",("jab","unavailable","match"),"case_file"],
    scene=intent("water",4,"The Cold Water. 4 damage before Block."),enemies=[])
pier["scene"]["position"]=(72,80,76)

primary={"turn1":opening,"elite-three":elite,"bystander-arrival":arrival,"encounter-comparison":comparison}
more={"restyle-big-sal":sal,"restyle-boss":boss,"restyle-rain":pier,"restyle-crowded":crowded}
if __name__ == "__main__":
    for name, state in (primary | more).items():
        parent=finals if name in primary else scratch
        target=parent/f"{name}.html"
        target.write_text(render(state,parent))
        for w,h in [(1440,900),(1024,768)]:
            png=(parent if w==1440 else scratch)/f"{name}-{w}x{h}.png"
            q=dict(html=str(target.relative_to(repo)),out=str(png.relative_to(repo)),width=w,height=h,waitMs=450,text=True)
            (queue/f"{name}-{w}-final.json").write_text(json.dumps(q))
        if name in primary:
            masker=scratch/f"{name}-mask.html"
            masker.write_text(render(state,scratch,mask=True))
            q=dict(html=str(masker.relative_to(repo)),out=str((scratch/f"{name}-mask.png").relative_to(repo)),width=1440,height=900,waitMs=200)
            (queue/f"{name}-mask-final.json").write_text(json.dumps(q))
