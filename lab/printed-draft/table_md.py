"""table_md.py TREE COUNT.json: a table row for every printed line of every card, with what the counted matches made of it."""
import json, os, re, sys
tree, cj = sys.argv[1:3]; sys.path.insert(0, tree); os.chdir(tree)
from src.cards.cube import CUBE, BENCH, TOKENS
from src.engine import draft_core as D
J = json.load(open(cj)); C = {k: {tuple(a[:-1]): a[-1] for a in v} for k, v in J.items() if isinstance(v, list)}
text = {c["name"]: c for c in json.load(open("src/cards/cube/cards.json"))}
M = {
 "Hero of Bladehold": ("Battle cry", "MENDED: resolved before her Soldiers were there, 5 instead of 7 damage"),
 "Journey to Nowhere": ("When this enchantment enters", "MENDED: destroyed before its first ability happened, the creature stayed; now it is gone for good"),
 "Verdurous Gearhulk": ("When", "MENDED: counters one by one gave one more each with Conclave Mentor"),
 "Mulldrifter": ("Evoke", "MENDED: its caster could not answer the sacrifice"), "Briarhorn": ("Evoke", "MENDED: as Mulldrifter"),
 "Kari Zev, Skyship Raider": ("Whenever", "MENDED: Ragavan could not be given up before he is exiled; when he was, he counted as leaving"),
 "Brago, King Eternal": ("Whenever", "MENDED: aims now (Phantasmal Dragon); Auras come back onto a creature"),
 "Charming Prince": ("• Exile", "MENDED: can take back his own creature that they control"),
 "Jarad, Golgari Lich Lord": ("Sacrifice a Swamp", "MENDED: a Changeling paid for both"),
 "Burning Sun's Avatar": ("When", "MENDED: lost the 3 to the face when the creature was gone; the bot hit itself with an empty board"),
 "Boros Charm": ("• Perm", "MENDED: indestructible for creatures only, now for all permanents"),
 "Glorybringer": ("You may exert", "MENDED: untapped when its target was gone"),
 "Unbreakable Formation": ("Addendum", "MENDED: Addendum was lost with something on the stack"),
 "Flickerwisp": ("When", "MENDED: an Aura came back onto nothing"), "Ephemerate": ("Rebound", "MENDED: see Shardless Agent (free casts)"),
 "Shardless Agent": ("Cascade", "MENDED: what is cast free could not be kicked"), "Bloodbraid Elf": ("Cascade", "MENDED: as Shardless Agent"),
 "Fallen Shinobi": ("Whenever", "MENDED: as Shardless Agent"), "Conclave Mentor": ("When", "MENDED: died together with Angel of Invention it gained 2 instead of 3"),
 "Unearth": ("Cycling", "MENDED: asked for at the end of their turn"), "Scavenging Ooze": ("{G}", "MENDED: asked for in answers, after blocks and at the end of their turn"),
 "Cloudgoat Ranger": ("Tap three", "MENDED: asked for after blocks"),
 "Myr Battlesphere": ("Whenever", "bot was blind: sent the Myr along instead of tapping them, mended"),
 "Briarpack Alpha": ("When", "bot gave it to THEIR creature 5 of 16 times, mended"),
 "Faerie Seer": ("When", "bot never looked at the card, mended"), "Merfolk Branchwalker": ("When", "bot answered with a land or blind, mended"),
}
TRIG = re.compile(r"^(When|Whenever|At the|Battalion|Evolve|Prowess|Mentor|Fabricate|Undying|Cascade|Battle cry|Raid|Landfall|Riot|Rebound|Morbid|You may exert)", re.I)
ACT = re.compile(r"(^|[^“\"]): |^(Equip|Ninjutsu|Scavenge|Outlast|Crew|Cycling|Bloodrush|Adapt|Monstrosity)", re.I)
def row(*a): print("| " + " | ".join(str(x).replace("|", "/").replace("\n", " ") for x in a) + " |")
print("| card | printed line | in 370 matches | read, played |\n|---|---|---|---|"); rows = cards = 0
for name in [*CUBE, *BENCH, *TOKENS, "Plains", "Island", "Swamp", "Mountain", "Forest"]:
    c = D.card_named(name); cards += 1
    casts = [(k[1], v, C["used"].get(k, 0)) for k, v in C["reach"].items() if k[0] == name and k[1].startswith("cast")]
    first = "; ".join(f"{w.replace('cast hand', 'hand').replace('cast ', '')} {u}/{r}" for w, r, u in casts) or ("on the table " + str(J["played"].get(name, 0)) if name in TOKENS or c.land else "-")
    trig = [f"{C['fired'].get(k, 0)} times" for ev, ts in c.on.items() for j, t in enumerate(ts) for k in [(name, f"on {ev} {j} {t.label}".strip())]]
    trig += [f"{v} times" for k, v in C["fired"].items() if k[0] == name and k[1].startswith("other")]
    acts = [f"used {C['used'].get((name, f'act {j} {a.label}'), 0)}/{C['reach'].get((name, f'act {j} {a.label}'), 0)}" for j, a in enumerate(c.acts)]
    stats = [f"{C['stat'].get((name, f'stat {k}'), 0)} turns" for k in range(len(c.stat))]
    t = (text.get(name) or {}).get("text", "") or ""
    lines = [x for x in t.split("\n") if x.strip()]
    row(name, f"{(text.get(name) or {}).get('cost', '') or '-'} {(text.get(name) or {}).get('type', '')}", first, "ok"); rows += 1
    said = False
    for x in lines:
        got = trig.pop(0) if TRIG.match(x) and trig else acts.pop(0) if ACT.search(x) and acts else stats.pop(0) if stats and not TRIG.match(x) and not ACT.search(x) and "," not in x[:12] else "-"
        v = "ok"
        if name in M and not said and x.lower().startswith(M[name][0].lower()): v, said = M[name][1], True
        row("", x[:150], got, v); rows += 1
    if name in M and not said: row("", "(the card)", "", M[name][1])
print(f"\n{cards} cards, {rows} rows", file=sys.stderr)
