"""list.py GAME [--new | --told]: the points of a game's players as ONE list for its builder, the worst first, written to HANDS/GAME.md (HANDS: ~/hands, or the environment's).
HANDS/GAME.seats names the players, a line each: "D santa-desk | knows deckbuilders, on Regular". A point keeps its player's letter and its number for good: D7.
HANDS/GAME.checked is yours, a line for what you looked up: "D7 | words", "D7 = P2 | words" (the same thing twice), "D7 x | words" (mended or meant so: struck out and put last).
--new prints the points that were in no letter yet; --told marks all there are as told (HANDS/GAME.told)."""
import os, re, sys

if len(sys.argv) < 2: sys.exit(__doc__)
game, flags = sys.argv[1], sys.argv[2:]
HANDS = os.environ.get("HANDS") or os.path.expanduser("~/hands")
KIND = ["WRONG", "CANNOT TELL", "UNFINISHED"]


def read(path):
    try: return open(f"{HANDS}/{path}", encoding="utf-8").read()
    except FileNotFoundError: return ""


seats = [m.groups() for m in (re.match(r"(\w+)\s+(\S+)\s*\|\s*(.*)", line) for line in read(f"{game}.seats").splitlines()) if m]
if not seats: sys.exit(f"{HANDS}/{game}.seats names no player")
notes, out, same = {}, set(), {}
for line in read(f"{game}.checked").splitlines():
    m = re.match(r"(\w+?\d+)(?:\s*=\s*(\w+?\d+)|\s+(x))?\s*\|\s*(.*)", line)
    if not m: continue
    who, twin, struck, words = m.groups()
    notes.setdefault(who, []).append(words)
    if struck: out.add(who)
    if twin: same[who] = twin

points = []  # (id, kind, sentence, the rest)
for letter, folder, _ in seats:
    for part in re.split(r"(?m)^(?=##\s*\d+)", read(f"{folder}/points.md")):
        m = re.match(r"##\s*(\d+)[.:]?\s*(.*)", part)
        if not m: continue
        kind = re.match(r"\**(WRONG|CANNOT TELL|UNFINISHED)\**\s*[:.\-]?\s*(.*)", m[2])
        points.append((f"{letter}{m[1]}", KIND.index(kind[1]) if kind else 1, (kind[2] if kind else m[2]).strip(), part.partition("\n")[2].strip()))

told = set(read(f"{game}.told").split())
new = [p for p in points if p[0] not in told]
if "--told" in flags:
    open(f"{HANDS}/{game}.told", "w").write(" ".join(p[0] for p in points) + "\n")
    sys.exit()
if "--new" in flags:
    for who, kind, sentence, rest in sorted(new, key=lambda p: p[1]): print(f"\n{who} {KIND[kind]}: {sentence}\n{rest}")
    print(f"\n{game}: {len(points)} points, {len(new)} not told yet")
    sys.exit()


def say(p, struck=""):
    who, kind, sentence, rest = p
    twins = [a for a, b in same.items() if b == who]
    lines = [f"### {struck}{who} {KIND[kind]}: {sentence}{struck}" + (f"  (also {', '.join(twins)})" if twins else ""), rest]
    lines += [f"**looked up:** {n}" for n in notes.get(who, []) + [f"{a}: {w}" for a in twins for w in notes.get(a, []) if w]]
    return "\n".join(lines) + "\n"


live = [p for p in points if p[0] not in out and p[0] not in same]
page = [f"# {game}: what new players ran into, the worst first", "", "Every press was made and looked at by whoever plays. Pictures: `PLAYER/pictures/NNN.jpg`. To stand where the player stood: `KEPT=PLAYER.lead/kept/NNN.json` (the last one at or before the picture) with `seat.sh`.", ""]
page += [f"- {letter} = {folder}: {who}" for letter, folder, who in seats]
for k, name in enumerate(KIND): page += ["", f"## {name}", ""] + [say(p) for p in live if p[1] == k]
if out: page += ["", "## Mended, or meant so", ""] + [say(p, "~~") for p in points if p[0] in out]
page += ["", "## After each fight", ""]
for letter, folder, _ in seats: page += [f"### {letter}", "", read(f"{folder}/fights.md").strip(), ""]
open(f"{HANDS}/{game}.md", "w", encoding="utf-8").write("\n".join(page) + "\n")
print(f"{game}: {len(points)} points ({', '.join(f'{sum(p[1] == k for p in live)} {n}' for k, n in enumerate(KIND))}; {len(same)} the same as another, {len(out)} out), {len(new)} not told yet: {HANDS}/{game}.md")
