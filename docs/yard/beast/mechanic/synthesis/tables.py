"""Markdown tables for the document, from out-dev/ and out-confirm/ (so no number is copied by hand)."""
import json, sys, re
def L(pool, name): return json.load(open(f"out-{pool}/{name}.json"))["out"]
NAMES = {"starter": "The starter (10)", "plain mix": "Plain: mix", "plain draw": "Plain: draw", "plain fright": "Plain: fright", "plain bars": "Plain: bars",
         "plain cover": "Plain: cover", "plain scares": "Plain: scares", "plain aimed": "Plain: aimed",
         "hype": "**The Show**, readers and makers", "hype alone": "The Show: readers alone", "hype swapped": "The Show: makers alone",
         "volume": "**The Volume**, readers and makers", "volume alone": "The Volume: readers alone", "volume swapped": "The Volume: makers alone",
         "crowd": "**The crowd's cards**, scalers and partners", "crowd alone": "The crowd's cards: scalers alone", "crowd swapped": "The crowd's cards: partners alone",
         "build": "**The bank of bars**, scalers and partners", "build alone": "The bank of bars: scalers alone", "build swapped": "The bank of bars: partners alone"}
ORDER = ["starter", "plain mix", "plain draw", "plain fright", "plain bars", "plain cover", "plain scares", "plain aimed", "hype", "hype alone", "hype swapped",
         "volume", "volume alone", "volume swapped", "crowd", "crowd alone", "crowd swapped", "build", "build alone", "build swapped"]
def key(k, size): return k if k == "starter" else (k.replace(" alone", f" {size} alone").replace(" swapped", f" {size} swapped") if (" alone" in k or " swapped" in k) else f"{k} {size}")
def bw(b): return round(b["won"] * b["n"] / 100)
def decks(pool, act, size):
    d = L(pool, f"decks-a{act}-{size}")
    print(f"| Deck | Search: fights won | health lost in a won fight | turns | bosses of 20 | Plays every card: fights won | bosses of 20 |\n|---|---|---|---|---|---|---|")
    for k in ORDER:
        s, e = d[key(k, size) + " / search"], d[key(k, size) + " / everything"]
        print(f"| {NAMES[k]} | {s['fights']['won']}% | {s['fights']['lost_in_won']} | {s['fights']['turns_won']} | {bw(s['boss'])} | {e['fights']['won']}% | {bw(e['boss'])} |")
    for r, n in (("hype", "The Show"), ("volume", "The Volume")):
        x = d[f"{r} {size} among random cards / search"]
        print(f"| {n}: readers among random cards, 30 decks | | | | {x['boss']['won']}% of 120; {x['decks_that_win_half']} decks of 30 win half or more | | |")
def acts(act, size):
    d, c = L("dev", f"acts-a{act}-{size}"), L("confirm", f"acts-a{act}-{size}")
    print("| Deck | Acts cleared, of 40 | The six rooms' cost, from full health | Bosses beaten from full health, of 40 | Health lost beating him |\n|---|---|---|---|---|")
    for k in ORDER:
        a, b = d[key(k, size)], c[key(k, size)]
        print(f"| {NAMES[k]} | {a['acts']} ({b['acts']}) | {a['rooms']} ({b['rooms']}) | {a['boss']} ({b['boss']}) | {a['boss_lost'] if a['boss_lost'] is not None else '-'} ({b['boss_lost'] if b['boss_lost'] is not None else '-'}) |")
def players(pool):
    d = L(pool, "players")
    P = ["random", "everything", "greedy", "search"]
    print("| | Random | Plays every card | Greedy | Search |\n|---|---|---|---|---|")
    print("| Fights won, of 160 | " + " | ".join(f"{d[p]['fights']['won']}%" for p in P) + " |")
    print("| Bosses won, of 20 | " + " | ".join(str(bw(d[p]['boss'])) for p in P) + " |")
    print("| Health lost in a won fight | " + " | ".join(str(d[p]['fights']['lost_in_won']) for p in P) + " |")
    print("| Acts cleared with health carried, of 20 | " + " | ".join(d[p]['acts'].split()[0] for p in P) + " |")
    print("| Bursts over the 160 fights | " + " | ".join(str(d[p]['fights']['bursts']) for p in P) + " |")
    print("| Doors held, and the health paid at them | " + " | ".join(f"{d[p]['fights']['holds']}, {d[p]['fights']['heldhp']}" for p in P) + " |")
def finds():
    d, c = L("dev", "finds"), L("confirm", "finds")
    rows = sorted(d, key=lambda k: (-int(d[k]["acts"].split()[0]), d[k]["fights"]["lost_in_won"]))
    print("| Card | Acts cleared, of 20 (confirm) | Health lost in a won fight (confirm) |\n|---|---|---|")
    for k in rows:
        nm = "**A card that does nothing**" if k == "Blank" else k
        print(f"| {nm} | {d[k]['acts'].split()[0]} ({c[k]['acts'].split()[0]}) | {d[k]['fights']['lost_in_won']} ({c[k]['fights']['lost_in_won']}) |")
def slow():
    d, c = L("dev", "slow"), L("confirm", "slow")
    print("| Deck, size of things | Line | Fights won | Health lost in a won fight | Turns | Bosses of 20 | Acts of 20 |\n|---|---|---|---|---|---|---|")
    for k in d:
        a, b = d[k], c[k]
        deck, line = k.split(" / ")
        print(f"| {deck} | {line} | {a['fights']['won']}% ({b['fights']['won']}%) | {a['fights']['lost_in_won']} ({b['fights']['lost_in_won']}) | {a['fights']['turns_won']} ({b['fights']['turns_won']}) | {bw(a['boss'])} ({bw(b['boss'])}) | {a['acts'].split()[0]} ({b['acts'].split()[0]}) |")
    print("capped:", sum(x["fights"]["capped"] for x in d.values()), sum(x["fights"]["capped"] for x in c.values()))
def arms():
    import glob, os
    print("| Arm | Act 1 acts, the starter: careless / greedy / search | Act 2 bosses of 20: plain mix / Show / Volume | Act 2 acts of 20: plain cover / plain scares / Show / Volume |\n|---|---|---|---|")
    for f in sorted(glob.glob("out-dev/arm-*.json")):
        d = json.load(open(f))["out"]; c = json.load(open(f.replace("out-dev", "out-confirm")))["out"]
        def b(x): return re.search(r"bosses (\d+)/", x).group(1)
        def a(x): return x.split()[0]
        nm = os.path.basename(f)[4:-5]
        print(f"| {nm} | {a(d['acts everything'])} / {a(d['acts greedy'])} / {a(d['acts search'])} ({a(c['acts everything'])} / {a(c['acts greedy'])} / {a(c['acts search'])}) | "
              f"{b(d['plain mix 17, Act 2'])} / {b(d['hype 17, Act 2'])} / {b(d['volume 17, Act 2'])} ({b(c['plain mix 17, Act 2'])} / {b(c['hype 17, Act 2'])} / {b(c['volume 17, Act 2'])}) | "
              + " / ".join(a(d[f'acts Act 2, {k}']) for k in ('plain cover 17', 'plain scares 17', 'hype 17', 'volume 17')) + " ("
              + " / ".join(a(c[f'acts Act 2, {k}']) for k in ('plain cover 17', 'plain scares 17', 'hype 17', 'volume 17')) + ") |")
def capped():
    import glob
    tot = 0; n = 0
    for f in glob.glob("out-*/*.json"):
        def walk(x):
            global_tot = 0
            if isinstance(x, dict):
                return sum((v if k == "capped" else walk(v)) for k, v in x.items() if (k == "capped" or isinstance(v, (dict, list))))
            if isinstance(x, list): return sum(walk(v) for v in x)
            return 0
        tot += walk(json.load(open(f))); n += 1
    txt = sum(len(re.findall(r"cap ([1-9]\d*)", open(f).read())) for f in glob.glob("out-*/arm-*.txt"))
    print("files", n, "fights run to the cap in json:", tot, "; arms with a capped count in text:", txt)
if __name__ == "__main__":
    cmd = sys.argv[1]
    {"decks": lambda: decks(sys.argv[2], int(sys.argv[3]), int(sys.argv[4])), "acts": lambda: acts(int(sys.argv[2]), int(sys.argv[3])),
     "players": lambda: players(sys.argv[2]), "finds": finds, "slow": slow, "arms": arms, "capped": capped}[cmd]()
