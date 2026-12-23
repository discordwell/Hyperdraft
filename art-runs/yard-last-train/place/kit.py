#!/usr/bin/env python3
"""The painter's lists for the pictures that are painted once more: the thing at work in its place (README.md).

  python3 kit.py             reads every row, rows/*.json, and writes the lists want.json cuts out of them
  python3 kit.py cards-fair  reads these row files only and says what is wrong; it writes nothing

want-01.jobs-1.json holds cards, carriages at rest, figures standing and icons; want-01.jobs-2.json the carriages at work,
attacks and hits, painted from the first list's results. A list that is painted stands as it is and is named in
want.json's "painted": a picture that is in it, word for word, is asked for nowhere else, and one whose words have changed
since is asked for again, in another list: a painted one is never written over. One refused row, and nothing is written.

The shared text (style, ground, deck, paints, what is forbidden), a carriage's prompts and an icon's are ../grown/kit.py's,
word for word. What is another here: what a card's picture is, which pictures the painter is handed as the measure, and
that a row may hold only the parts that are wanted now.
"""
import importlib.util
import json
import os
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location("grown_kit", HERE.parent / "grown" / "kit.py")
grown = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(grown)
end, RAW, NEW = grown.end, grown.RAW, grown.NEW

# ---------------------------------------------------------------------------------------------------------------------
# A card's picture

# The cards every new one is measured by. Two go with each, the first of the same night.
MEASURE = ("coal_shovel", "steam_hammer", "runaway_boiler", "coupling_rod", "double_shift", "dining_car")
LIKE_THESE = (
    "The first two reference images are finished cards of this same game, and this picture is the next card of the set, by the same painter. Match how they are painted: the clean "
    "plum contour round every shape, the round solid forms, the soft shade and the glossy light on iron, the deep coloured night, and how large the thing at work stands in its place. "
    "Repeat nothing they show, and take the colour of the night from the words below."
)
NIGHTS = {
    1: {"measure": ("runaway_boiler", "steam_hammer"), "sky": "a deep violet night that glows rose low over the ground"},
    2: {"measure": ("double_shift", "runaway_boiler"), "sky": "an iron-blue night full of pale steam"},
    3: {"measure": ("coupling_rod", "runaway_boiler"), "sky": "a deep bottle-green night that pales to lime along the ridge"},
}
BEHIND = "Behind it, quiet and softer than the subject, in a few large shapes in the night's own colours: {place}, under {sky}."

# Who and what may be in a card's picture, by a kept picture: a row's `also`. A row may bring one of its own instead,
# {"file": "char.ox.idle.png", "words": "..."}, the words ending the sentence "In the third reference image, ...".
ALSO = {
    **grown.ALSO,
    "daisy": {"file": "sheet.player.png", "words": "the brown-and-white cow, shown three times, is Daisy: match her head, her markings, her build and her lemon-yellow ear tag, and paint her once"},
    "engine": {"file": "char.engine.idle.png", "words": "the locomotive with its tender is the one that pulls this train: match its stack, its domes, its open cab, its big raspberry-pink wheels and its dark slate iron"},
    "flatcar": {"file": "char.car_empty.idle.png", "words": "the bare flatcar is what every carriage of this train is built on: match its deck, its low sides, its iron frame and its wheels"},
    "caboose": {"file": "char.car_caboose.idle.png", "words": "the car is this train's last carriage: match its shape, its roof, its lit windows and its little railed platforms"},
    "clinker": {"file": "char.stoker.idle.png", "words": "the small soot-black imp is Clinker, her stoker: match his shape, face, colours, neckerchief and shovel"},
}
ORDINAL = ("first", "second", "third", "fourth", "fifth", "sixth")

# ---------------------------------------------------------------------------------------------------------------------
# A foe's or a rider's picture. The references show the hand and nothing else; `beside` in a row names others.

LIKE_FIGURES = (
    "The reference images are other figures of this same game. Paint a new one to stand beside them, by the same painter: match the clean plum contour round every shape, the round solid "
    "forms with two soft steps of shade, the glossy iron and the clear pale light, and copy none of their bodies, faces, clothes or things; this one is quite different, as described below"
)
HANDS = {
    "machine": ("model_one", "brand_hand"),
    "train": ("engine", "model_one"),
    "imp": ("brand_hand", "hound"),
    "horseman": ("devil_rider", "brand_hand"),
    "animal": ("hound", "devil_rider"),
}
# Those whose kept picture shows the very same people (the herd, the Devil) keep ../grown's words and its one reference.

# A foe the scenes show in the round hand already: a row's `known`, {"file", "words"}, the words ending the first sentence.
KNOWN = (
    "The first reference image shows {words}. The others are other figures of this same game. Paint this one to stand beside them, by the same painter: match the clean plum contour "
    "round every shape, the round solid forms with two soft steps of shade, the glossy iron and the clear pale light, and copy none of their bodies, faces, clothes or things"
)

# ---------------------------------------------------------------------------------------------------------------------
# A scene of the story, the whole page wide, in the words of ../grown/calls.jobs-1.json.

PANEL_LIKE = (
    "The reference images show who and what is in this picture: {people}. Draw those same people and places, each person matching that person's face, hair, build, clothes and colours "
    "and each place its layout, things and colours, exactly unless the scene below says otherwise. This is a new image, not an edit of the references."
)
PANEL_FORMAT = "A full-frame story illustration for a game, wide 16:9 landscape, wider than tall."

# Foes and fittings that are flat and cut in facets: never a reference of how to paint. What should stay of them is said in words.
FLAT = ("yard_bull", "rustler", "repo_man", "rail_gang", "committee_man", "tie_burner", "drover", "outrider", "coyote", "hangman", "hook_car", "company_town")

# ---------------------------------------------------------------------------------------------------------------------
# What a row holds. `!` marks a part it must have; the number is how many characters it may be (../grown/kit.py says why;
# a card with its place may be longer here, since the stops' scenes came out right at 1400).

CAR = ("car", "foot", "high", "long", "painted")
PICTURE = ("night", "place", "card")
FIELDS = {
    "card": {"!paint": 0, "kept": 0, "night": 0, "place": 200, "card": 1100, "measure": 0, "also": 0, **{f: grown.FIELDS["card"]["!" + f] for f in CAR}, "work": grown.FIELDS["card"]["!work"]},
    "foe": {**{f.replace("!attack", "attack").replace("!hit", "hit"): n for f, n in grown.FIELDS["foe"].items() if f != "again"}, "beside": 0, "known": 0, "group": 0},
    "rider": {**{f: n for f, n in grown.FIELDS["rider"].items() if f != "again"}, "beside": 0},
    "icon": {"!object": grown.FIELDS["icon"]["!object"]},
    "panel": {"!refs": 0, "!people": 600, "!scene": 2200},
}
grown.WORDS = (*grown.WORDS, "place", "people", "scene")
# Things out of a house, a kitchen, a fair or the sea. A cow's joke may use one; a railway word's second meaning may not.
AWAY = "piano toaster armchair sofa bed bathtub teapot coffee mug vase cake candle carpet curtain slide balloon carousel trampoline boat ship anchor harbour kitchen parlour circus toy gift ribbon"


def faults(row, tracked):
    kind = row.get("kind")
    if kind not in FIELDS:
        return [f'kind is "{kind}", not one of {", ".join(FIELDS)}']
    fields = {"!kind": 0, "!id": 0, "!name": 0, **FIELDS[kind]}
    known = {f.lstrip("!"): n for f, n in fields.items()}
    out = [f"no {f[1:]}" for f in fields if f[0] == "!" and row.get(f[1:]) in (None, "", [])]
    out += [f'"{f}" is no part of the kind {kind}' for f in row if f not in known]
    if kind == "card":
        car, picture = any(f in row for f in (CAR if "kept" in row else (*CAR, "work"))), any(f in row for f in PICTURE)
        out += ["kept is a carriage's picture at rest that stays: it needs work, and none of " + ", ".join(CAR)] if "kept" in row and (car or "work" not in row) else []
        out += [f"no {f}: a carriage needs {', '.join(CAR)}" for f in CAR if car and f not in row]
        out += [f"no {f}: a card's picture needs {', '.join(PICTURE)}" for f in PICTURE if picture and f not in row]
        out += [] if car or picture or "kept" in row else ["neither a card's picture nor a carriage"]
    for f, choice in (("paint", grown.PAINTS), ("night", NIGHTS), ("high", grown.HIGH), ("long", grown.LONG), ("like", grown.KINDS)):
        if f in row and row[f] not in choice:
            out.append(f'{f} is "{row[f]}", not one of {", ".join(map(str, choice))}')
    if len(row.get("measure", MEASURE[:2])) != 2 or set(row.get("measure", ())) - set(MEASURE):
        out.append(f"measure is two of {', '.join(MEASURE)}")
    out += [f'also has "{a}", not one of {", ".join(ALSO)}' for a in row.get("also", []) if isinstance(a, str) and a not in ALSO]
    out += [f"beside has {b}, which is one of the flat pictures" for b in row.get("beside", []) if b in FLAT]
    out += [f"{row.get('like')} is painted from its own kept picture: it takes no {f}" for f in ("beside", "known") if f in row and row.get("like") not in HANDS]
    if out:
        return out
    if not re.fullmatch(r"[a-z][a-z0-9_]*", row["id"]):
        out.append(f'id "{row["id"]}" is not in small_letters')
    fills = {"card": {"{colour}", "{paint}"}, "foe": {"{raspberry}"}, "rider": {"{raspberry}"}}.get(kind, set())
    for f, s in grown.words_of(row):
        for why, listed in grown.FORBIDDEN.items():
            hit = sorted({m.lower() for m in re.findall(rf"\b(?:{listed.replace(' ', '|')})\b", s, re.I)})
            if hit:
                out.append(f"{f} says {', '.join(hit)} ({why})")
        out += [f"{f} has {x}, which the kit does not fill in" for x in sorted(set(re.findall(r"\{[^}]*\}", s)) - fills)]
    lengths = {f: len(grown.filled(row, row[f])) for f, n in known.items() if n and f in row}
    if kind == "card":
        lengths.pop("card", None)
        if "card" in row:
            lengths["card"] = len(card_subject(row))
        for name, a in (("Daisy", "daisy"), ("locomotive", "engine")):
            if name in row.get("card", "") and a not in row.get("also", []):
                out.append(f'card names {name}: give the row "also": ["{a}"], or the painter makes up another')
        if "car" in row:
            lengths["car"] = len(grown.carriage(row))
            if row["painted"].count("{paint}") != 1:
                out.append("painted must say {paint} once: which parts wear the card's paint")
            if "a flatcar carrying" not in row["car"]:
                out.append('car must read "A ... car: a flatcar carrying ..."')
            out += [f"{f} says raspberry, which is the Devil's" for f in ("car", "painted", "work") if "raspberry" in row.get(f, "")]
    if kind == "foe" and "{raspberry}" not in row["look"]:
        out.append("look has no {raspberry}: every foe wears the Devil's colour somewhere")
    out += [f"{f} is {n} characters long, over {known[f]}" for f, n in lengths.items() if known[f] and n > known[f]]
    for j in [j for part in jobs(row) for j in part]:
        out += [f"{r} is not in git" for r in j["refs"] if r.startswith("../") and os.path.normpath(str(HERE.relative_to(grown.ROOT) / r)) not in tracked]
    return out


def doubts(row):
    said = lambda listed: [(f, m.lower()) for f, s in grown.words_of(row) for m in sorted(set(re.findall(rf"\b(?:{listed.replace(' ', '|')})\b", s, re.I)))]
    out = [f"{f} says {m}, which the painter finds hard" for f, m in said(grown.HARD)]
    out += [f"{f} says {m}: is this on her train or beside its line?" for f, m in said(AWAY)]
    if row["kind"] == "card" and "{colour}" in row.get("card", "") and row["paint"] in grown.NIGHTS[row["night"]]["clash"]:
        out.append(f"{row['paint']} may sink into night {row['night']}")
    return out


# ---------------------------------------------------------------------------------------------------------------------
# The prompts


def card_subject(row):
    return f"{end(grown.filled(row, row['card']))} {BEHIND.format(place=row['place'].strip().rstrip('.'), **NIGHTS[row['night']])}"


def card_picture(row):
    refs, says = [f"card.{m}.png" for m in row.get("measure") or NIGHTS[row["night"]]["measure"]], [LIKE_THESE]
    for a in row.get("also", []):
        a = ALSO[a] if isinstance(a, str) else a
        refs.append(a["file"])
        says.append(f"In the {ORDINAL[len(refs) - 1]} reference image, {end(a['words'])}")
    says.append("This is a new picture, not an edit of any of them.")
    paint = grown.PAINTS[row["paint"]]
    body = " ".join([card_subject(row), *([paint["also"]] if "also" in paint and "{colour}" in row["card"] else [])])
    return grown.job(f"card.{row['id']}", [" ".join(says), grown.CARD_FORMAT, body, grown.CARD_STYLE, grown.CARD_END], [RAW + r for r in refs], transparent=False)


def kept_at_work(row):
    """A carriage whose picture at rest stays, at work: painted from that picture, which says all there is to say of it."""
    lines = [grown.CAR_AT_WORK, grown.VEHICLE_FRAME, f"From {grown.WORLD}. At work: {end(grown.filled(row, row['work']))} {grown.STAYS}", grown.FIGURE_STYLE, grown.AT_WORK_END.format(what="car")]
    return grown.job(f"char.car_{row['id']}.attack", lines, [RAW + row["kept"]])


def figure_pictures(row):
    kind = grown.KINDS[row["like"]]
    whole = {"attack": "-", "hit": "-", "parts": "-", **row}
    idle, struck = grown.figure_pictures(whole)
    if row["like"] in HANDS:
        unlike = f", {row['unlike']}" if row.get("unlike") else ""
        was = kind["beside"] + unlike
        assert idle["prompt"].startswith(was)
        known = [row["known"]["file"]] if "known" in row else []
        idle["prompt"] = (KNOWN.format(words=row["known"]["words"]) if known else LIKE_FIGURES) + unlike + idle["prompt"][len(was):].replace(NEW, "This is a new image, not an edit of any of them.", 1)
        idle["refs"] = [RAW + f for f in known] + [f"{RAW}char.{b}.idle.png" for b in row.get("beside") or HANDS[row["like"]]]
    if row.get("group"):
        one, many = (grown.sprite_frame(row.get("wide", False), g) for g in (False, True))
        for j in (idle, *struck):
            assert one in j["prompt"]
            j["prompt"] = j["prompt"].replace(one, many)
    return idle, [j for j in struck if j["out"].split(".")[-2] in row]


def jobs(row):
    if row["kind"] == "card":
        first, second = [card_picture(row)] if "card" in row else [], []
        if "car" in row:
            rest, work = grown.carriage_pictures({"work": "-", **row})
            first.append(rest)
            second = [work] if "work" in row else []
        if "kept" in row:
            second = [kept_at_work(row)]
        return first, second
    if row["kind"] == "icon":
        return grown_jobs(row)
    if row["kind"] == "panel":
        lines = [PANEL_LIKE.format(people=row["people"]), PANEL_FORMAT, end(row["scene"]), grown.CARD_STYLE, grown.CARD_END]
        return [grown.job(f"panel.{row['id']}", lines, [RAW + r for r in row["refs"]], transparent=False)], []
    idle, struck = figure_pictures(row)
    return [idle], struck


# ../grown's `lists` goes on from this kit's rows.
grown_jobs, grown.jobs, grown.HERE = grown.jobs, jobs, HERE


def write(rows, want):
    """The lists of want.json, in its order, all read by the painter's tool in that order: a picture is painted from one asked for before it."""
    stand = [HERE / p for p in want.pop("painted")]
    painted = [j for p in stand for j in json.loads(p.read_text())]
    named = [i for ids in want.values() for i in ids]
    bad = [f"{i} is {'there twice' if named.count(i) > 1 else 'in no list' if i in rows else 'no row'}" for i in sorted({i for i in named if named.count(i) > 1 or i not in rows} | set(rows) - set(named))]
    for w in bad:
        print(f"want.json: {w}")
    if bad:
        return False
    made = {}
    for n, ids in want.items():
        for part, js in enumerate(grown.lists([rows[i] for i in ids]), 1):
            made[HERE / f"{n}.jobs-{part}.json"] = [j for j in js if j not in painted]
    over = [(p, js) for p, js in made.items() if js and p in stand]
    for p, js in over:
        print(f"{p.name} is painted and stands as it is: {', '.join(j['out'] for j in js)} must be asked for in another list")
    if over:
        return False
    for p in HERE.glob("*.jobs-*.json"):
        if p not in stand:
            p.unlink()
    paths, whole = [p for p, js in made.items() if js], 0
    for p in paths:
        p.write_text(grown.dump(made[p]))
        whole += len(made[p])
        print(f"{p.name}: {len(made[p])}")
    bad = grown.painter_reads([*stand, *paths])
    for b in bad:
        print(f"REFUSED by the painter's tool: {b}")
    print(f"{whole} pictures in {len(paths)} lists" + ("" if bad else "; the painter's tool reads them all"))
    return not bad


def main(asked):
    tracked = set(subprocess.run(["git", "-C", str(grown.ROOT), "ls-files", "-z", "--", str(HERE.parent)], capture_output=True, text=True, check=True).stdout.split("\0"))
    files = {p.stem: json.loads(p.read_text()) for p in sorted((HERE / "rows").glob("*.json"))}
    whose = {}
    for n, rows in files.items():
        for r in rows:
            whose.setdefault(r.get("id"), []).append(n)
    ok = True
    for n in asked or list(files):
        if n not in files:
            print(f"rows/{n}.json: not there")
            return False
        refused = False
        for r in files[n]:
            why = faults(r, tracked)
            if len(whose[r.get("id")]) > 1:
                why.append(f"is there twice: {', '.join(whose[r['id']])}")
            refused = refused or bool(why)
            for w in why:
                print(f"{n}: REFUSED {r.get('id')}: {w}")
            for d in [] if why else doubts(r):
                print(f"{n}: look again at {r['id']}: {d}")
        ok = ok and not refused
        nights = {a: [r["id"] for r in files[n] if r.get("kind") == "card" and r.get("night") == a] for a in NIGHTS}
        if any(nights.values()):
            print(f"{n}: nights " + ", ".join(f"{a}: {' '.join(ids) or 'none'}" for a, ids in nights.items()))
    if ok and not asked:
        return write({r["id"]: r for rows in files.values() for r in rows}, json.loads((HERE / "want.json").read_text()))
    return ok


if __name__ == "__main__":
    sys.exit(0 if main(sys.argv[1:]) else 1)
