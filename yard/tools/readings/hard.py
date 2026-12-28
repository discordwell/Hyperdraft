"""hard.py: the numbers of yard/playtests/readings/hard.md, how hard every game is by whole runs.

They stand in hard.json beside the page. The page is written from them, so a count goes in here and never by hand into the page.

  rows FILE...                     what the rows of play-build say: won, where the lost runs ended, blood a fight. Nothing is written.
  add GAME WHO FILE,FILE... [NOTE] a count out of its rows, dated by the last file. GAME as its folder is named; WHO: strong, habits, genre, beginner, genre-regular.
  add GAME WHO - BUILD WON N L1,L2,L3 [NOTE]
                                   the same by hand: the lost runs by the act they ended in.
  page                             writes hard.md anew; refuses where a game's newest count would be older than the one that stands.
  stale                            for every count, how many lines of the game's rules differ between its build and the live one: what to count next.
"""
import collections, datetime, json, re, subprocess, sys
from pathlib import Path

READINGS = Path(__file__).resolve().parents[2] / "playtests" / "readings"
DATA, PAGE = READINGS / "hard.json", READINGS / "hard.md"
GAMES = {"last-train": "Last Train", "four-dollars": "Harrow", "pelagic": "Pelagic", "mothlight": "Mothlight", "only-skating": "Only Skating", "beast": "Everybody Back In",
         "delve": "Delve!", "viviston": "Hold Fast", "broadside": "PONDEROUS", "put-it-down": "Put It Down", "moult": "Moult", "santa": "Santa Claude"}
PLAYERS = {"strong": "Strongest", "habits": "By habit", "genre": "First run", "beginner": "Beginner"}
KEPT_FROM = "## A careful reader's first run on Hard"  # From here on the page is written by hand and stays as it is.

AIM = ("**The aim:** the strongest wins 20 to 30 of 100 runs, by habit 10 to 20, and a first run by somebody who knows such games about 4 (2 to 8). Act 1 is not made harder for it: "
       "it changes only where more than 40 of 100 first runs end there, and then it becomes kinder. On Regular about 30 of 100 first runs are won (25 to 45 is near enough). "
       "No single foe ends more than a quarter of all runs. **Santa Claude has aims of its own,** being a game for a few days: on Hard the strongest wins about half and a first run 5 to 10 of 100, on Regular a first run 35 to 40.")
HOW_TO_READ = ('"10 of 20 (0 / 2 / 8)": ten runs won, and of the lost ones none ended in Act 1, two in Act 2 and eight in Act 3. A fourth number is the last fight behind Act 3. '
               "Twenty runs can be some twenty in a hundred off either way, forty some fifteen, ninety-six some ten.")


def read_rows(file):
    """The runs of one file of play-build, each start once."""
    rows = {}
    for line in open(file):
        try:
            row = json.loads(line)
        except ValueError:
            continue  # the last line of a count that still runs
        if row.get("result") in ("won", "lost"):
            rows[row["seed"]] = row
    return rows


def lost_by_act(rows):
    ends = collections.Counter(r["act"] for r in rows if r["result"] == "lost")
    return [ends[a] for a in range(1, max([3, *ends]) + 1)]


def show_rows(files):
    for file in files:
        rows = list(read_rows(file).values())
        ends = collections.Counter(r["end"]["name"] for r in rows if r["result"] == "lost" and r.get("end"))
        blood = collections.defaultdict(list)
        for row in rows:
            for f in row.get("fights", []):
                blood[(f["act"], f["tier"])].append(f["hpIn"] - f["hpOut"])
        won = sum(r["result"] == "won" for r in rows)
        print(f"{Path(file).name}: {won} of {len(rows)} won, lost by act {lost_by_act(rows)}, by {rows[0].get('player') if rows else '?'}")
        print("  ended by", ", ".join(f"{n} {name}" for name, n in ends.most_common(6)))
        print("  blood a fight", ", ".join(f"act {a} {t} {sum(v) / len(v):.1f}" for (a, t), v in sorted(blood.items())))


def add(game, who, files, *rest):
    if game not in GAMES or who not in (*PLAYERS, "genre-regular", "overlooks"):
        sys.exit(f"no such game or player: {game} {who}")
    if files == "-":
        build, won, n, lost, *note = rest
        count = {"build": build, "won": int(won), "n": int(n), "lost": [int(x) for x in lost.split(",")]}
        at = datetime.datetime.now(datetime.timezone.utc)
    else:
        names, note = files.split(","), rest
        rows = list({s: r for f in names for s, r in read_rows(f).items()}.values())
        count = {"build": rows[0]["commit"][:10], "won": sum(r["result"] == "won" for r in rows), "n": len(rows), "lost": lost_by_act(rows)}
        at = datetime.datetime.fromtimestamp(Path(names[-1]).stat().st_mtime, datetime.timezone.utc)
    if count["won"] + sum(count["lost"]) != count["n"]:
        sys.exit(f"won and lost do not make {count['n']}: {count}")
    data = json.loads(DATA.read_text())
    data.setdefault(game, {})[who] = {**count, "note": note[0] if note else "", "counted": f"{at:%Y-%m-%d %H:%M}"}
    DATA.write_text(json.dumps(data, indent=1) + "\n")
    print(game, who, data[game][who])


def cell(count):
    if count is None:
        return "not yet"
    where = count.get("floors") or " / ".join(map(str, count["lost"]))
    return f"{count['won']} of {count['n']} ({where})" + (" \\*" if count["note"] else "")


def day(count):
    return datetime.date.fromisoformat(count["counted"][:10])


def builds(counts):
    """The builds a row was counted on, each with its players and its day."""
    by = {}
    for who, name in PLAYERS.items():
        if who in counts:
            by.setdefault((counts[who]["build"], day(counts[who])), []).append(name.lower())
    return "; ".join(f"`{b}`" + ("" if len(by) == 1 else f" ({', '.join(names)})") + f", {d.day} {d:%b}" for (b, d), names in by.items())


def newest_days(page):
    """The day of the newest count in each game's row."""
    found = {}
    for line in page.splitlines():
        days = re.findall(r", (\d{1,2} [A-Z][a-z]{2})\b", line) if line.startswith("| ") else []
        if days:  # A year is not written there: a day more than half a year ahead was last year's.
            now, at = datetime.datetime.now(), [datetime.datetime.strptime(f"{d} {datetime.date.today().year}", "%d %b %Y") for d in days]
            found[line.split("|")[1].strip()] = max(a.replace(year=a.year - 1) if a - now > datetime.timedelta(days=182) else a for a in at)
    return found


def of_100(count):
    return round(100 * count["won"] / count["n"])


def write_page():
    data, stands = json.loads(DATA.read_text()), PAGE.read_text()
    rows = [(name, data[game]) for game, name in GAMES.items() if game in data]
    now = datetime.datetime.now(datetime.timezone.utc)
    where = [(name, of_100(c["strong"]), of_100(c["habits"])) for name, c in rows if name != "Santa Claude"]
    there = [w for w in where if w[1] <= 30 and w[2] <= 20]
    far = sorted((w for w in where if w not in there), key=lambda w: -(max(0, w[1] - 30) + max(0, w[2] - 20)))
    listed = lambda ws: ", ".join(f"{name} {a} and {b}" for name, a, b in ws)
    santa, beginners = data["santa"], [(name, c["beginner"]) for name, c in rows if "beginner" in c]
    out = ["# How hard is Hard", "", f"Whole runs on Hard, {now.day} {now:%B %Y, %H:%M} UTC. Renewed whenever a game is counted again.", "", AIM, "",
           f"**Where each game stands,** strongest and by habit of 100, the farthest first: {listed(far)}. "
           + (f"There already: {listed(there)}." if there else "None is there yet.")
           + f" Santa Claude: strongest {of_100(santa['strong'])}, first run {of_100(santa['genre'])}, on Regular {of_100(santa['genre-regular'])}.", "",
           "**How many of a beginner's runs end in Act 1:** " + ", ".join(f"{name} {c['lost'][0]} of {c['n']}" for name, c in beginners if not c.get("floors"))
           + f". A beginner wins {min(of_100(c) for _, c in beginners)} to {max(of_100(c) for _, c in beginners)} of 100 runs.", "",
           "| Game | Strongest | By habit | First run | Beginner | Build and day |", "|---|---|---|---|---|---|"]
    out += [f"| {name} | " + " | ".join(cell(c.get(who)) for who in PLAYERS) + f" | {builds(c)} |" for name, c in rows]
    out += ["", HOW_TO_READ, ""]
    notes = [f"- **{name}, {PLAYERS[who].lower()}:** {c[who]['note']}" for name, c in rows for who in PLAYERS if who in c and c[who]["note"]]
    out += ["\\*", *notes, ""] if notes else []
    out += ["## A first run on Regular", "", "| Game | Regular | Hard | Build |", "|---|---|---|---|"]
    for name, c in rows:
        easy, hard = c.get("genre-regular"), c.get("genre")
        if easy:
            both = "" if hard is None or hard["build"] == easy["build"] else f" (Regular), `{hard['build']}` (Hard)"
            out.append(f"| {name} | {cell(easy)} | {cell(hard)} | `{easy['build']}`{both} |")
    page = "\n".join(out) + "\n\n" + stands[stands.index(KEPT_FROM):]
    # On 28 December 2026 five games went back to counts two days old: newer ones had been written into the page by hand.
    was, new = newest_days(stands), newest_days(page)
    back = [f"{g} {new[g]:%d %b}, and the page has {d:%d %b}" for g, d in was.items() if g in new and new[g] < d]
    if back:
        sys.exit("older than what stands: " + "; ".join(back))
    PAGE.write_text(page)
    print(out[6])


def stale():
    git = lambda *a: subprocess.run(["git", *a], cwd=READINGS, capture_output=True, text=True).stdout
    for game, counts in json.loads(DATA.read_text()).items():
        release = git("show", f"origin/main:yard/games/{game}/release.json")
        if not release:
            continue
        live, told = json.loads(release)["commit"], []
        rules = [f":/yard/games/{game}/{d}" for d in ("content", "mechanics", "rules")] + [":/yard/packages/core/src/engine", ":/yard/packages/core/src/run", ":!*.test.ts"]
        for who, count in counts.items():
            changed = [line.split("\t") for line in git("diff", "--numstat", count["build"], live, "--", *rules).splitlines()]
            told.append(f"{who} {sum(int(a) + int(b) for a, b, _ in changed if a != '-')}")
        print(f"{GAMES.get(game, game):18} live {live[:10]}, lines of rules since each count: {', '.join(told)}")


if __name__ == "__main__":
    what, *args = sys.argv[1:] or ["?"]
    if what == "rows" and args:
        show_rows(args)
    elif what == "add" and len(args) >= 3:
        add(*args)
    elif what == "page":
        write_page()
    elif what == "stale":
        stale()
    else:
        sys.exit(__doc__)
