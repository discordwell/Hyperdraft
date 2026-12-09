#!/usr/bin/env python3
# HG-B's plants: each takes one hold, member or fix out of the code (a text replacement in one file), runs the tests
# that should hold it, and expects them to fail; then puts the file back. Run from yard/:
#   python3 notes/hg-b-tools/plants.py [name ...]
# A copy of the planted file stays beside it as <file>.hgb-plant while it runs; never stop it mid-plant.
import json, os, subprocess, sys

HARNESS = ["node_modules/.bin/vitest", "run", "--config", "harness/test/vitest.config.ts", "--maxWorkers=1"]
ROOT = ["node_modules/.bin/vitest", "run", "--maxWorkers=1"]
SHELL = ["node_modules/.bin/vitest", "run", "--config", "packages/shell/vitest.config.ts", "--maxWorkers=1"]

PLANTS = json.load(open(os.path.join(os.path.dirname(__file__), "plants.json")))

def run(plant):
    path = plant["file"]
    src = open(path).read()
    if src.count(plant["old"]) != 1:
        return "STALE", f"the text to plant occurs {src.count(plant['old'])} times"
    open(path + ".hgb-plant", "w").write(src)
    try:
        open(path, "w").write(src.replace(plant["old"], plant["new"]))
        base = {"harness": HARNESS, "root": ROOT, "shell": SHELL}[plant["suite"]]
        cmd = base + plant["tests"] + (["-t", plant["name_filter"]] if plant.get("name_filter") else [])
        r = subprocess.run(cmd, capture_output=True, text=True)
        out = r.stdout + r.stderr
        failed = r.returncode != 0
        tail = [l for l in out.splitlines() if "Tests " in l or "FAIL" in l][:4]
        return ("CAUGHT" if failed else "GREEN"), " | ".join(tail)
    finally:
        open(path, "w").write(src)
        os.remove(path + ".hgb-plant")

names = sys.argv[1:]
results = []
for p in PLANTS:
    if names and p["name"] not in names:
        continue
    state, why = run(p)
    results.append((p["name"], state))
    print(f"{state}\t{p['name']}\t{why}", flush=True)
print(f"{sum(1 for _, s in results if s == 'CAUGHT')} of {len(results)} caught")
