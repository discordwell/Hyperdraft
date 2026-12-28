#!/usr/bin/env python3
"""Lays all pictures of a game on sheets, by who is in them (`pnpm yard art people <game> [<name>]`; harness/cmd/art.ts).

  people.py --out FOLDER [--who NAME] [--orders FOLDER]... PICTURES...     each a folder, searched whole

First comes everybody who is in a picture and named nowhere. Last Train's stoker was painted anew on the sixteen cards that
had his name in their orders; the seventeenth said "two small soot-black fists", and they stayed on their shovel. And six
men without a picture of their own were a boy in blue in one room and a bearded man in yellow in the next (2026-12-27).

Who is in a picture stands in its order: the pictures it was painted from (`refs`), and the names in its words. An order lies
beside its picture as `<picture>.json`, in a list with others, `prompt` and `out` in each, or in a table of the game's under the
picture's own name ("cards", "overtime"). Where there is none, the picture's name has to do.
"""
import argparse
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

PICTURE = {".webp", ".png", ".jpg", ".jpeg"}
# What one is painted from that is nobody: a place, a thing, the look of the whole.
NOBODY = re.compile(r"^(bg|card|relic|panel|scene|place|page|screens?|logo|key|style|tex|sky|icon|whole|cover|ref|look|map|ui)$", re.I)
KIND = re.compile(r"^(char|person|sheet|bust|foe|foes|face|faces|cast|figure|figures|hero|enemy|boss|people|who|walk|stand|big|small|cut)$", re.I)
BODY = re.compile(
    r"\b(?:\w+[- ]){0,3}(?:man|men|woman|women|boy|boys|girl|girls|child|children|kids?|baby|person|people|somebody|someone|figures?|silhouettes?|crowd|passengers?|soldiers?|guards?|workers?|drivers?|"
    r"faces?|heads?|hands?|fists?|fingers?|arms?|hooves|hoof|paws?|claws?|eyes)\b", re.I)
# Said of a picture to keep them out of it, or of something that only has the word.
NOT_SO = re.compile(r"\b(?:no|not|never|without|nobody|empty of)\b[^.;:]*|\b(?:head|face|hand|arm)s? of (?:the )?(?:hammer|clock|axe|pick|stair|lamp|chair|crane)\b|clock (?:face|hands?)|model sheet[^.]*\.", re.I)
COLUMNS, TILE, HIGH, MOST = 5, 316, 178, 1900
# Nobody is to be made out in a smaller one: a small copy, a sign.
SEEN = 100


def said_in(x):
    return [x] if isinstance(x, str) else [t for v in (x.values() if isinstance(x, dict) else x if isinstance(x, list) else []) for t in said_in(v)]


def orders(folders):
    """What each picture was painted from, by its name without folder and ending (the last one written wins), and by its place in a table."""
    found, tables = {}, defaultdict(list)
    for f in sorted((f for folder in folders for f in Path(folder).rglob("*.json")), key=lambda f: f.stat().st_mtime):
        try:
            todo = [("", json.loads(f.read_text()))]
        except (UnicodeDecodeError, json.JSONDecodeError):
            continue
        while todo:
            under, x = todo.pop()
            if isinstance(x, dict) and isinstance(x.get("prompt"), str):
                for name in {Path(str(x[k])).stem for k in ("out", "file") if x.get(k)}:
                    found[name] = x
            elif isinstance(x, dict):
                for key, v in x.items():
                    if isinstance(v, dict) and len(text := ". ".join(t for t in said_in(v) if " " in t)) > 40:
                        tables[key].append((under, {"prompt": text}))
                    todo.append((key, v))
            elif isinstance(x, list):
                todo.extend((under, v) for v in x)
    return found, tables


def order_for(name, found, tables):
    """`card.overtime` is `cards`, `overtime` in a table, and `char.yard_bull.hit` any table's `yard_bull`."""
    stem = Path(name).name
    while stem not in found and stem.count(".") > 1:
        stem = stem.rpartition(".")[0]
    if stem in found:
        return found[stem]
    kind, *rest = Path(name).name.split(".")
    all_ = next((tables[k] for k in rest or [kind] if k in tables), [])
    return next((o for under, o in all_ if under[:4] == kind[:4]), all_[0][1] if all_ else None)


def refs_of(order):
    """The pictures it was painted from, as paths without their endings."""
    all_ = (r if isinstance(r, str) else next((r[k] for k in ("file", "path", "out") if isinstance(r.get(k), str)), "") for r in (order or {}).get("refs") or [])
    return [str(Path(r).with_suffix("")) for r in all_ if r]


def who_of(name):
    """Whom a picture is named for: `char.stoker.idle` and `foes/stoker-rest` are the stoker's, `card.coal` nobody's."""
    *folders, stem = str(name).split("/")
    parts = stem.split(".")
    if any(KIND.match(p) for p in parts):
        kept = [p for p in parts if not KIND.match(p)]
    else:
        kind = next((i for i in range(len(folders) - 1, max(-1, len(folders) - 4), -1) if KIND.match(folders[i]) or NOBODY.match(folders[i])), None)
        if NOBODY.match(parts[0]) or kind is None or NOBODY.match(folders[kind]):
            return None
        kept = [*folders[kind + 1:], parts[0]]
    return re.split(r"[-_](?=rest|idle|blow|hit|attack|dead|cut|walk|stand|new|v?\d)", kept[0].lower())[0] if kept else None


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("pictures", nargs="+")
    p.add_argument("--orders", action="append", default=[])
    p.add_argument("--out", required=True)
    p.add_argument("--who")
    a = p.parse_args()
    found, tables = orders([*a.orders, *a.pictures])
    files, away = [], 0
    for folder in a.pictures:
        for f in sorted(Path(folder).rglob("*")):
            if f.suffix.lower() not in PICTURE or "test" in f.parts:
                continue
            if f.stat().st_size < 200 and f.read_bytes().startswith(b"version https://git-lfs"):
                away += 1
                continue
            try:
                with Image.open(f) as im:
                    seen = max(im.size) >= SEEN
            except OSError:
                continue
            if seen:
                files.append((f, str(f.relative_to(folder).with_suffix(""))))
    called = {name: who_of(name) for _, name in files}
    order_of = {name: order_for(name, found, tables) for _, name in files}
    refs = {n: {w for r in refs_of(o) if (w := who_of(r))} for n, o in order_of.items()}
    cast = {w for w in called.values() if w} | {w for all_ in refs.values() for w in all_}
    # "the second shows Clinker, a small soot-black imp": the name that goes with a picture it is painted from.
    names = defaultdict(Counter)
    for n, o in order_of.items():
        if o and o.get("refs"):
            refs_, nth = refs_of(o), ["first", "second", "third", "fourth", "fifth", "sixth"]
            for i, r in enumerate(refs_[:6]):
                m = re.search(rf"the {nth[i]} shows ([A-Z][\w'-]+(?: [A-Z][\w'-]+)*)" if len(refs_) > 1 else r"shows ([A-Z][\w'-]+(?: [A-Z][\w'-]+)*)", o["prompt"])
                if m and (w := who_of(r)):
                    names[w][m.group(1)] += 1
    # "bright" and "car" may be somebody's name in a game and are a word in every order: one word counts where it is written like a name.
    def at(w):
        long = {w.replace("_", " ").replace("-", " ")} if re.search(r"[_-]", w) else set()
        short = {x for x in ({w.capitalize()} if not long else set()) | set(names[w])}
        return re.compile("|".join([*(rf"(?i:\b{re.escape(x)}\b)" for x in long), *(rf"(?<![.:] )(?<!^)\b{re.escape(x)}\b" for x in short)]))
    word = {w: at(w) for w in cast if len(w) > 2}
    # What many orders say word for word is the look of the whole, and nobody in it.
    sentences = lambda o: [x.strip() for x in re.split(r"[.\n]", o["prompt"]) if x.strip()]
    often = Counter(x for o in {id(o): o for o in order_of.values() if o}.values() for x in set(sentences(o)))
    groups, nameless, unknown, nobody = defaultdict(list), [], [], []
    for f, name in files:
        o = order_of[name]
        said = NOT_SO.sub(" ", ". ".join(x for x in sentences(o) if often[x] < 4)) if o else ""
        who = refs[name] | {w for w, is_ in word.items() if is_.search(said)} | ({called[name]} if called[name] else set())
        for w in sorted(who):
            groups[w].append((f, name))
        if not who:
            bodies = list(dict.fromkeys(m.group(0).strip().lower() for m in BODY.finditer(said)))
            (unknown if o is None else nameless if bodies else nobody).append((f, name if o is None or not bodies else f"{name}: {', '.join(bodies[:3])}"))
    pages = [(f"SOMEBODY IS IN IT, AND NAMED NOWHERE ({len(nameless)})", nameless)]
    called_so = lambda w: f"{w}{''.join(f' ({x})' for x, _ in names[w].most_common(1))}"
    if a.who:
        mine = [w for w in groups if a.who.lower() in {w, *(x.lower() for x in names[w])}] or [w for w in groups if a.who.lower() in w]
        if not mine:
            sys.exit(f"nobody is called {a.who}. In its pictures are: {', '.join(sorted(groups))}")
        pages += [(f"{called_so(w)}: {len(groups[w])}", groups[w]) for w in mine]
    else:
        pages += [(f"{called_so(w)}: {len(g)}", g) for w, g in sorted(groups.items(), key=lambda x: -len(x[1]))]
    pages += [(f"NO ORDER FOUND: LOOK WHO IS IN IT ({len(unknown)})", unknown)] + ([] if a.who else [(f"nobody, by its order ({len(nobody)})", nobody)])

    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("*.jpg"):
        old.unlink()
    font = ImageFont.load_default(12)
    bold = ImageFont.load_default(20)
    sheets, sheet, y = [], None, MOST
    for title, group in pages:
        if not group:
            continue
        start = len(sheets) + (y + 36 + HIGH + 34 > MOST)
        for i in range(0, len(group), COLUMNS):
            if y + (36 if i == 0 else 0) + HIGH + 34 > MOST:
                sheet, y = Image.new("RGB", (COLUMNS * TILE, MOST), "#181818"), 0
                sheets.append(sheet)
            draw = ImageDraw.Draw(sheet)
            if i == 0:
                draw.text((6, y + 8), title, font=bold, fill="#ffd34d")
                y += 36
            for k, (f, name) in enumerate(group[i:i + COLUMNS]):
                im = Image.open(f).convert("RGBA")
                im.thumbnail((TILE - 8, HIGH))
                at = (k * TILE + (TILE - im.width) // 2, y + (HIGH - im.height) // 2)
                sheet.paste(Image.new("RGB", im.size, "#707070"), at)
                sheet.paste(im, at, im)
                for line in range(2):
                    draw.text((k * TILE + 4, y + HIGH + 2 + 14 * line), name[line * 46:(line + 1) * 46], font=font, fill="#ddd")
            y += HIGH + 34
        print(f"{title}   sheet {start}{'' if start == len(sheets) else f' to {len(sheets)}'}")
    for n, s in enumerate(sheets, 1):
        s.save(out / f"{n}.jpg", quality=85)
    if nameless:
        print("Named nowhere:\n" + "\n".join(f"  {name}" for _, name in nameless))
    if away:
        print(f"{away} pictures are not here but only named (Git LFS): `git lfs checkout` brings what this machine has.")
    print(f"{len(files)} pictures on {len(sheets)} sheets in {out}")


if __name__ == "__main__":
    main()
