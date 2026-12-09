#!/usr/bin/env python3
"""The X4b check's fixes, each undone in turn: the regression tests written for it must fail. Run from yard/ on a clean
tree (it edits a file, runs the tests, and puts the file back from a copy; never kill it mid-revert):

    python3 notes/x4b-check-tools/revert.py [name ...]"""
import os, shutil, subprocess, sys

CHECK = "harness/checks/mechanic/contract.check.ts"
GATE = ["--config", "harness/test/vitest.config.ts", "mechanic-contract"]
CONTRACT = ["packages/sim/test/contract/contract.test.ts"]

R = [
    ("the probe values no leaf", CHECK, "          const leaf = leafFault(s, action.payload);\n          if (leaf !== null) return [leaf];", "", GATE),
    ("no greedy walk", CHECK, "    { runSeed: 1, steps: 300, choose: greedily() },\n", "", GATE),
    ("acts between fights only on the fresh run's board", CHECK, "        if (s.screen.screen === \"board\") {\n          const h = hubFault(s);", "        if (false) {\n          const h = hubFault(s);", GATE),
    ("only the first listed act is taken", CHECK, "    for (const first of listed) {", "    for (const first of listed.slice(0, 1)) {", GATE),
    ("the opening reads uids only", "packages/core/src/mechanic.ts", "    .map((u) => `${u}:${es.run.deck[u]?.card ?? \"-\"}:${es.run.deck[u]?.tier ?? \"-\"}`)", "    .map((u) => `${u}`)", CONTRACT),
]

def main(names):
    bad = []
    for name, path, old, new, tests in R:
        if names and not any(n in name for n in names):
            continue
        src = open(path).read()
        if src.count(old) != 1:
            print(f"MISSING  {name}"); bad.append(name); continue
        backup = path + ".x4bc-revert"
        shutil.copyfile(path, backup)
        try:
            open(path, "w").write(src.replace(old, new))
            r = subprocess.run(["node_modules/.bin/vitest", "run", *tests, "--maxWorkers", "1"], capture_output=True, text=True, timeout=600)
        finally:
            shutil.copyfile(backup, path)
            os.remove(backup)
        failed = [l.strip() for l in r.stdout.splitlines() if "×" in l]
        print(f"{'fails' if r.returncode != 0 else 'PASSES'}  {name}: {failed[:3]}", flush=True)
        if r.returncode == 0: bad.append(name)
    print(f"{len(bad)} fixes with no failing test: {bad}" if bad else "every fix has a test that fails without it")
    sys.exit(1 if bad else 0)

main(sys.argv[1:])
