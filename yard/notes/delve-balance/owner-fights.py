#!/usr/bin/env python3
"""The owner's delve runs, fight by fight, from the turn accounts `pnpm sim:runlog <logs> --bot none` writes.

    python3 notes/delve-balance/owner-fights.py <report dir>

Per fight: the Works it took, the health it cost (snaps, unlit hits past Guard, hits past walls), arrivals, the outcome;
per run: the cards taken and skipped, the forge raises in order. Reads only the `<run id>.turns.md` files.
"""
import re
import sys
from pathlib import Path

ACT = re.compile(r"^(\d+)\. (.*?) \(of \d+\)")
DMG_FULL = re.compile(r": you take (\d+): .*?, (\d+) off your HP")
DMG_PLAIN = re.compile(r"[Yy]ou take (\d+)\.$")


def runs(folder: Path):
    for f in sorted(folder.glob("*.turns.md")):
        lines = f.read_text().splitlines()
        head = lines[0]
        result = head.split(" · ")[2]
        # The cold open begins with the run, with no "A fight begins" line.
        cur = {"name": "Wolves at the Fold", "works": 0, "lost_hp": 0, "arrivals": 0, "outcome": "?", "laid": [], "heal_to": None}
        fights, takes, forges, leads = [cur], [], [], []
        for raw in lines:
            line = raw.strip()
            m = ACT.match(raw)
            if m:
                what = m.group(2)
                if what.startswith("Work"):
                    if cur is not None:
                        cur["works"] += 1
                        cur["laid"].append(what)
                elif what.startswith("Take "):
                    takes.append(what[5:])
                elif what.startswith("Skip"):
                    takes.append("(skip)")
                elif what.startswith("Forge "):
                    forges.append(what[6:].split(",")[0])
                elif not what.startswith(("Lay ", "Lift ")):
                    leads.append(what)
                continue
            if line.startswith("A fight begins: "):
                cur = {"name": line[len("A fight begins: "):].rstrip("."), "works": 0, "lost_hp": 0, "arrivals": 0, "outcome": "?", "laid": [], "heal_to": None}
                fights.append(cur)
                continue
            if cur is None:
                continue
            m = DMG_FULL.search(line)
            if m:
                cur["lost_hp"] += int(m.group(2))
            elif "you take nothing" not in line:
                m = DMG_PLAIN.search(line)
                if m:
                    cur["lost_hp"] += int(m.group(1))
            if "out of the dark" in line and line.startswith("Something comes in"):
                cur["arrivals"] += 1
            if line == "Fight won.":
                cur["outcome"] = "won"
            if line.startswith("You heal "):
                cur["heal_to"] = int(line.split("to ")[1].rstrip("."))
            if line == "You go down.":
                cur["outcome"] = "LOST"
        yield f.name.split(".")[0], result, fights, takes, forges, leads


def main() -> None:
    folder = Path(sys.argv[1])
    for run, result, fights, takes, forges, leads in runs(folder):
        print(f"\n## {run} ({result})\n")
        print("| # | fight | Works | HP lost | arrivals | outcome | HP after heal |")
        print("|---|---|---|---|---|---|---|")
        for i, f in enumerate(fights, 1):
            print(f"| {i} | {f['name']} | {f['works']} | {f['lost_hp']} | {f['arrivals']} | {f['outcome']} | {f['heal_to'] if f['heal_to'] is not None else ''} |")
        print(f"\nTaken: {', '.join(takes)}")
        print(f"\nForged: {', '.join(forges)}")


if __name__ == "__main__":
    main()
