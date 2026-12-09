#!/usr/bin/env python3
# X4 check: plant one fault at a time in the temp copy's engine, run the contract's tests, restore. A plant whose
# tests all stay green is a defect of the tests.
import json, os, subprocess, sys

ROOT = sys.argv[1]  # the temp copy's yard/
ONLY = sys.argv[2:] if len(sys.argv) > 2 else None
TESTS = ["packages/sim/test/contract/contract.test.ts", "packages/sim/test/save-migrate.test.ts", "games/delve/test/x4-cut.test.ts"]

PLANTS = [
  ("1 beforeBlock: the engine never asks the modules", "packages/core/src/engine/damage.ts",
   "const answer = e === null && amount > 0 ? runBeforeBlock(es, { amount, attack, flags, source }) : { pass: amount, block: true };",
   "const answer = { pass: amount, block: true }; void runBeforeBlock;"),
  ("1 beforeBlock: block:false ignored", "packages/core/src/engine/damage.ts",
   "const absorbed = answer.block ? Math.min(block, passed) : 0;", "const absorbed = Math.min(block, passed);"),
  ("1 beforeBlock: the forecast ignores taken", "packages/core/src/engine/forecast.ts",
   "const past = e.amount - (e.taken ?? 0) - e.absorbed;", "const past = e.amount - e.absorbed;"),
  ("2 payload: step refuses what problem passes", "packages/core/src/engine/step.ts",
   "return payloadsOf(game).problem(encSim({ game, state, log: createLog(false) }), action.payload) === null;", "return false;"),
  ("2 payload: the leaf never grows", "packages/sim/src/turn-search.ts",
   "if (grow !== undefined) {", "if (grow !== undefined && false) {"),
  ("3 draw: the modules do not size the draw", "packages/core/src/engine/turn.ts",
   "drawCards(es, mechDraw(es, Math.max(0, tuning.draw + staticTotal(es, \"drawPerTurn\"))), chances);",
   "drawCards(es, Math.max(0, tuning.draw + staticTotal(es, \"drawPerTurn\")), chances); void mechDraw;"),
  ("3 opening: init runs before the first shuffle", "packages/core/src/engine/encounter.ts",
   "  formDrawPile(es);\n  initEncMech(es);", "  initEncMech(es);\n  formDrawPile(es);"),
  ("4 run: no close as a fight is won", "packages/core/src/engine/encounter.ts",
   "    runFightClose(es);", "    void runFightClose;"),
  ("4 run: no run state at the run's start", "packages/core/src/run/new-run.ts",
   "const mech = initRunMech(game, run);", "const mech = undefined; void initRunMech;"),
  ("5 arrival: the modules start the turn before it is the player's", "packages/core/src/engine/turn.ts",
   "  enc.turn += 1;\n  enc.phase = \"player\";", "  enc.turn += 1;\n  runTurnStart(es);\n  enc.phase = \"player\";"),
  ("6 intentHidden: only the static hides", "packages/core/src/engine/intents.ts",
   "return hasStatic(es, \"hideIntents\") || mechHidesIntent(es, uid);", "return hasStatic(es, \"hideIntents\");"),
  ("7 tier: Study sets tier 1", "packages/core/src/run/off-duty.ts",
   "state.run.deck[card.uid] = { ...card, tier: card.tier + 1 };", "state.run.deck[card.uid] = { ...card, tier: 1 };"),
  ("7 tier: an old save's upgraded card reads tier 0", "packages/core/src/run/save.ts",
   "if (k === \"upgraded\") out[\"tier\"] = v === true ? 1 : 0;", "if (k === \"upgraded\") out[\"tier\"] = 0;"),
  ("7 tier: an old save's reward offers keep upgraded", "packages/core/src/run/save.ts",
   "options: (q[\"options\"] as Raw[]).map(tiered)", "options: q[\"options\"]"),
  ("7 tier: an old save's Fence keeps upgraded", "packages/core/src/run/save.ts",
   "offer: tiered(c[\"offer\"] as Raw)", "offer: c[\"offer\"]"),
  ("7 tier: an old save keeps schema 12", "packages/core/src/run/save.ts",
   "schema: 13, run:", "schema: 12, run:"),
  ("8 order: at the start the defining module first", "packages/core/src/mechanic.ts",
   "for (const m of risk === undefined ? [defining] : [risk, defining]) {", "for (const m of risk === undefined ? [defining] : [defining, risk]) {"),
  ("8 order: the risk module hears nothing", "packages/core/src/mechanic.ts",
   "if (hearing !== null && hearing.by === by) hearing.heard.push(event);", "if (hearing !== null && hearing.by === by && false) hearing.heard.push(event);"),
  ("L62: the engine's comparison is gone", "packages/core/src/mechanic.ts",
   "if (after !== before) throw new Error(", "if (after !== before && false) throw new Error("),
]

results = []
for name, rel, old, new in PLANTS:
    if ONLY and not any(o in name for o in ONLY):
        continue
    path = os.path.join(ROOT, rel)
    src = open(path).read()
    if src.count(old) != 1:
        results.append({"plant": name, "error": f"site found {src.count(old)} times"})
        continue
    open(path, "w").write(src.replace(old, new))
    try:
        jf = os.path.join(os.environ.get("TMPDIR", "/tmp"), "x4-plant-out.json")
        if os.path.exists(jf): os.remove(jf)
        r = subprocess.run(["npx", "vitest", "run", *TESTS, "--reporter=json", "--outputFile", jf], cwd=ROOT, capture_output=True, text=True, timeout=900)
        out = open(jf).read() if os.path.exists(jf) else r.stdout
        start = out.find("{")
        failed = []
        try:
            data = json.loads(out[start:])
            for f in data["testResults"]:
                for a in f["assertionResults"]:
                    if a["status"] == "failed":
                        failed.append(f"{os.path.basename(f['name'])}: {a['title']}")
            if data.get("numFailedTestSuites", 0) and not failed:
                failed.append("a suite failed to load")
        except Exception as e:  # noqa
            failed.append(f"unreadable output (exit {r.returncode}): {out[:200]} {r.stderr[-400:]}")
        results.append({"plant": name, "caught": len(failed) > 0, "failed": failed})
    finally:
        open(path, "w").write(src)
    print(json.dumps(results[-1]), flush=True)

print("SUMMARY")
for x in results:
    print(("CAUGHT " if x.get("caught") else "GREEN  " if "caught" in x else "ERROR  ") + x["plant"] + (f" ({len(x.get('failed', []))} tests)" if x.get("caught") else ""))
