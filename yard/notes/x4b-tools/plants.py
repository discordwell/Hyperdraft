#!/usr/bin/env python3
"""X4b's plants: each takes one new member of the contract (or one new hold of the gate) out, runs the tests that
should catch it, and puts the file back from a copy. A plant is caught when its tests fail. Run from yard/:

    python3 notes/x4b-tools/plants.py [name ...]

It edits the working tree and restores each file byte for byte; run it on a clean tree. Run at X4b's head: all 19
caught (the migration plant by hanging its test, as the defect does)."""
import shutil, subprocess, sys

CONTRACT = "packages/sim/test/contract/contract.test.ts"
GATE = ["--config", "harness/test/vitest.config.ts", "mechanic-contract"]

PLANTS = [
    ("value not in the leaf", "packages/sim/src/eval.ts", "const mech = mechValue(es);", "const mech = 0;", [CONTRACT]),
    ("hub not on the board", "packages/core/src/run/days.ts", "for (const h of hubOffers(game, run)) out.push(h.action);", "", [CONTRACT]),
    ("hub unguarded", "packages/core/src/mechanic.ts", 'const next = guardedAt(sim.game, run, null, m, "hub.apply", () => hub.apply(sim, mechRunState(run, m), payload));', "const next = hub.apply(sim, mechRunState(run, m), payload);", [CONTRACT]),
    ("run policy ignores the hub", "packages/sim/src/run-policy.ts", "score: legal === obs.legal[hubFirst] ? HUB_FIRST : 0", "score: 0", [CONTRACT]),
    ("module words unread", "packages/core/src/mechanic.ts", "return defining.cardText?.(game, card, tier) ?? risk?.cardText?.(game, card, tier) ?? null;", "return null;", [CONTRACT, "packages/wiki/test/module-words.test.ts"]),
    ("energy shown with no pool", "packages/core/src/chassis.ts", "if (!hasEnergyPool(game)) out.push(\"energy\");", "", [CONTRACT]),
    ("no-pool plays cost energy", "packages/core/src/engine/drunk.ts", "if (!hasEnergyPool(es.game)) return 0;", "", [CONTRACT]),
    ("a stepless case is cracked at once", "packages/mechanics/src/case/steps.ts", "if (es.enc.outcome !== null || es.enc.progress.beats.length === 0) return;", "if (es.enc.outcome !== null) return;", [CONTRACT]),
    ("enemy op unrouted", "packages/core/src/mechanic.ts", 'guarded(es, m, "enemyOp", () => take.apply(es, mechState(es, m), op.ev, op.n, by));', "", [CONTRACT]),
    ("arrival hp ignored", "packages/core/src/engine/encounter.ts", "const hp = arrival.hp ?? enemyMaxHp(", "const hp = enemyMaxHp(", [CONTRACT]),
    ("starting tier ignored", "packages/core/src/run/new-run.ts", "c.tier ?? (c.upgraded ? 1 : 0)", "(c.upgraded ? 1 : 0)", [CONTRACT]),
    ("module words for events unread", "packages/protocol/src/narrate.ts", "lines.push(e.told ?? `", "lines.push(`", [CONTRACT]),
    ("opening unchecked", "packages/core/src/mechanic.ts", "if ([...es.enc.piles.unseen].sort((a, b) => a - b).join(\",\") !== pile) throw", "if (false) throw", [CONTRACT]),
    ("migration loops", "packages/core/src/run/save.ts", "if (typeof to !== \"number\" || to <= from) throw", "if (false) throw", [CONTRACT]),
    ("spend in any order", "packages/mechanics/src/case/module.ts", "if (key !== payload) return `write the spend's cards in ascending order: ${key}`;", "", ["packages/mechanics/test/case-track.test.ts"]),
    ("gate: value unread", "harness/checks/mechanic/contract.check.ts", "if (valued !== null) return [valued];", "", GATE),
    ("gate: hub untaken", "harness/checks/mechanic/contract.check.ts", "if (hubbed !== null) return [hubbed];", "", GATE),
    ("gate: card words unread", "harness/checks/mechanic/contract.check.ts", "if (faults.length === 0) faults.push(...(await wordlessCards(game)));", "", GATE),
    ("gate: enemy ops unread", "harness/checks/mechanic/contract.check.ts", "if (op.op === \"mech\" && !takes.has(op.id ?? \"\")) out.push(", "if (false) out.push(", GATE),
]

def run(tests):
    args = ["node_modules/.bin/vitest", "run"] + (tests if tests and tests[0] == "--config" else tests)
    # A plant can hang its test (the migration step that never raises the schema loops): a hang is caught too.
    try:
        r = subprocess.run(args, capture_output=True, text=True, timeout=300)
    except subprocess.TimeoutExpired:
        return -1
    return r.returncode

def main(names):
    bad = []
    for name, path, old, new, tests in PLANTS:
        if names and name not in names:
            continue
        src = open(path).read()
        if src.count(old) != 1:
            print(f"MISSING  {name}: the text to plant is not in {path} once"); bad.append(name); continue
        backup = path + ".x4b-plant"
        shutil.copyfile(path, backup)
        try:
            open(path, "w").write(src.replace(old, new))
            code = run(tests)
        finally:
            shutil.copyfile(backup, path)
            import os; os.remove(backup)
        caught = code != 0
        print(f"{'caught' if caught else 'MISSED'}   {name}")
        if not caught: bad.append(name)
    print(f"{len(bad)} not caught" if bad else "every plant caught")
    sys.exit(1 if bad else 0)

main(sys.argv[1:])
