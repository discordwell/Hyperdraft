#!/usr/bin/env python3
"""The X4b check's engine plants: each takes one part of an X4b member out, more finely than the builder's
(notes/x4b-tools/plants.py: one plant a member), runs the builder's tests of X4b, and puts the file back byte for byte.
A plant is caught when a test fails. Run from yard/ on a clean tree:

    python3 notes/x4b-check-tools/plants.py [name ...]           # the builder's tests
    python3 notes/x4b-check-tools/plants.py --fast [name ...]    # the wider set WIDE, for a miss

It edits the working tree and restores each file from a copy: never kill it mid-plant (the copy stays beside the file)."""
import os, shutil, subprocess, sys

BUILDER = [
    "packages/sim/test/contract/contract.test.ts",
    "packages/sim/test/save-migrate.test.ts",
    "packages/mechanics/test/case-track.test.ts",
    "packages/wiki/test/module-words.test.ts",
]
# The fast suite's tests that need no worker lock (the sim's pools wait on it while other runs hold the machine): the
# engine, the modules, the text game, the wiki, and the sim's contract, save and key tests. 77 files, 868 tests.
WIDE = ["packages/core/test", "packages/mechanics/test", "packages/protocol/test", "packages/wiki/test", "packages/sim/test/contract",
        "packages/sim/test/save-migrate.test.ts", "packages/sim/test/model-keys.test.ts"]
GATE = ["--config", "harness/test/vitest.config.ts", "mechanic-contract"]

P = [
    # value
    ("won leaf drops the module value", "packages/sim/src/eval.ts", "return w.win + w.hp * hp + mech;", "return w.win + w.hp * hp;"),
    ("open leaf drops the module value", "packages/sim/src/eval.ts", "let v = w.hp * hp + caseValue(es, w) + mech;", "let v = w.hp * hp + caseValue(es, w);"),
    ("underTheWin target drops the module value", "packages/sim/src/eval.ts", "return underTheWin(v, w.win + w.hp * hp + mech);", "return underTheWin(v, w.win + w.hp * hp);"),
    ("mechValue drops the risk module's", "packages/core/src/mechanic.ts", "if (risk?.value !== undefined) v += risk.value(es, mechState(es, risk));", ""),
    # hub
    ("hub acts listed before the day's (walkBeat lost)", "packages/core/src/run/days.ts",
     "  if (out.length === 0) out.push({ t: \"walkBeat\" });\n  // The modules' acts between fights (mechanic.ts HubActs, X4b), after the day's: none ends the day.\n  for (const h of hubOffers(game, run)) out.push(h.action);",
     "  for (const h of hubOffers(game, run)) out.push(h.action);\n  if (out.length === 0) out.push({ t: \"walkBeat\" });"),
    ("a hub act ends the day", "packages/core/src/run/days.ts", "      return applyHub(sim, action.id, action.payload);", "      applyHub(sim, action.id, action.payload);\n      return endDay(sim);"),
    ("hub key drops the module id", "packages/core/src/engine/step.ts", "return `mech:${a.id}:${a.payload}`;", "return `mech:${a.payload}`;"),
    ("board view drops the hub", "packages/core/src/observe.ts", "...(hub.length === 0 ? {} : { hub }),", ""),
    ("text game names a hub act by its key", "packages/protocol/src/names.ts", "return offer === undefined ? legal.key : `${offer.name} (${offer.price})`;", "return legal.key;"),
    ("text game's board drops the hub lines", "packages/protocol/src/text.ts", "  if (v.hub !== undefined) lines.push(", "  if (false) lines.push("),
    ("raiseTier emits no event", "packages/core/src/run/off-duty.ts", "  sim.log.emit({ e: \"cardUpgraded\", card: uid });\n}", "}"),
    ("risk hub never listed", "packages/core/src/mechanic.ts", "  for (const m of modulesOf(game)) {\n    const hub = m.hub;", "  for (const m of [game.rules.mechanics.defining]) {\n    const hub = m.hub;"),
    ("hub menu unguarded", "packages/core/src/mechanic.ts", "guardedAt(game, run, null, m, \"hub.menu\", () => hub.menu(game, run, mechRunState(run, m)))", "hub.menu(game, run, mechRunState(run, m))"),
    ("hub run state not stored", "packages/core/src/mechanic.ts", "  run.mech = { ...(run.mech ?? {}), [m.id]: next };\n}", "  void next;\n}"),
    # card words
    ("faces default to the chassis's text", "packages/core/src/observe.ts", "text: string = cardTextAt(tc, def, tier)", "text: string = cardText(tc, def, tier > 0)"),
    ("peek ignores module words", "packages/core/src/observe.ts", "  const words = mechCardText(game, def, tier);\n  if (words === null) return tier > 0 ? null : upgradeOf(game, def);", "  const words = null as string | null;\n  if (words === null) return tier > 0 ? null : upgradeOf(game, def);"),
    ("peek shows a tier past the top", "packages/core/src/observe.ts", "  if (tier >= topTier(game)) return null;\n", ""),
    ("hand ignores module words", "packages/core/src/text/hand.ts", "  if (words !== null) return words;\n", ""),
    ("cards outside the hand ignore module words", "packages/core/src/observe.ts", "cardTextAt(combatTextCtx(s, uid, def, where), def, s.run.deck[uid]!.tier)", "cardText(combatTextCtx(s, uid, def, where), def, s.run.deck[uid]!.tier > 0)"),
    ("wiki page ignores module words", "packages/wiki/src/model.ts", "const text = cardTextAt(tc, def, 0);", "const text = cardTextAt({ ...tc, game: { ...game, rules: { ...game.rules, mechanics: { defining: { ...game.rules.mechanics.defining, cardText: undefined } } } } } as never, def, 0);"),
    ("wiki text check ignores module words", "packages/wiki/src/checks.ts", "const words = mechCardText(model.game, c.def, up ? 1 : 0);", "const words = null as string | null;"),
    # screen parts
    ("Drunk shown when no module writes it", "packages/core/src/chassis.ts", "  if (!modulesOf(game).some((m) => m.writes.includes(\"drunk\"))) out.push(\"drunk\");\n", ""),
    ("spend limit shown at 0", "packages/core/src/chassis.ts", "  if (game.content.tuning.spendLimit <= 0) out.push(\"spendLimit\");\n", ""),
    ("text game prints energy anyway", "packages/protocol/src/text.ts", "...(uses(\"energy\") ? [`Energy", "...(true ? [`Energy"),
    ("text game prints Drunk anyway", "packages/protocol/src/text.ts", "...(uses(\"drunk\") ? [", "...(true ? ["),
    ("text game prints the spend limit anyway", "packages/protocol/src/text.ts", "...(uses(\"spendLimit\") ? [", "...(true ? ["),
    ("a face shows an energy cost with no pool", "packages/core/src/observe.ts", "if (def.type === \"junk\" || !hasEnergyPool(game)) return null;", "if (def.type === \"junk\") return null;"),
    ("a hand card shows an energy cost with no pool", "packages/core/src/observe.ts", "cost: face === null || !hasEnergyPool(game) ? null : playCost(es, h.uid, face),", "cost: face === null ? null : playCost(es, h.uid, face),"),
    ("a stepless case is cracked", "packages/core/src/engine/waves.ts", "return steps.length > 0 && steps.every((s) => s.filled) ? \"cracked\" : \"passed\";", "return steps.every((s) => s.filled) ? \"cracked\" : \"passed\";"),
    ("a stepless fight prints a track header", "packages/protocol/src/text.ts", "const track = v.beats.length > 0 || v.optional !== null || v.meter !== null;", "const track = true;"),
    ("a cleared room is the case's", "packages/core/src/observe.ts", "const fight = wordsOf(game).fight;", "const fight = \"case\";"),
    # the small ones
    ("intent part drops the module's words", "packages/core/src/parts.ts", "return { part: \"mech\", by: op.id, ev: op.ev, n: op.n, text: mechEnemyOpText(es.game, op) };", "return null;"),
    ("risk enemy op unguarded", "packages/core/src/mechanic.ts", "guarded(es, m, \"enemyOp\", () => take.apply(es, mechState(es, m), op.ev, op.n, by));", "take.apply(es, mechState(es, m), op.ev, op.n, by);"),
    ("hesitate emits no intent event", "packages/core/src/ops/changeIntent.ts", "  es.log.emit({ e: \"intent\", actor: uid, action: intent.action, hesitate: true });\n  return true;", "  return true;"),
    ("hesitate says yes twice", "packages/core/src/ops/changeIntent.ts", "if (intent === null || intent === undefined || intent.hesitate) return false;", "if (intent === null || intent === undefined) return false;"),
    ("addCard op ignores its tier", "packages/core/src/ops/addCard.ts", "const tier = op.tier ?? (op.upgraded ? 1 : 0);", "const tier = op.upgraded ? 1 : 0;"),
    ("starter ignores starterTier", "packages/core/src/run/new-run.ts", "tier: content.tuning.starterTier ?? 0 }", "tier: 0 }"),
    ("a module's words for its events never made", "packages/core/src/mechanic.ts", "const told = tell === undefined ? null : tell(event, wordsOf(es.game));", "const told = null;"),
]

def run(tests, timeout):
    args = ["node_modules/.bin/vitest", "run"] + tests
    try:
        r = subprocess.run(args, capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        return -1, "timeout"
    tail = [l for l in r.stdout.splitlines() if "Tests" in l or "FAIL" in l or "×" in l][:4]
    return r.returncode, " | ".join(tail)

def main(argv):
    fast = "--fast" in argv
    names = [a for a in argv if a != "--fast"]
    missed = []
    for name, path, old, new in P:
        if names and not any(n in name for n in names):
            continue
        src = open(path).read()
        if src.count(old) != 1:
            print(f"MISSING  {name}: not once in {path}", flush=True); missed.append(name); continue
        backup = path + ".x4bc-plant"
        shutil.copyfile(path, backup)
        try:
            open(path, "w").write(src.replace(old, new))
            if fast:
                code, why = run(["--project", "game", "--project", "game-isolated", "--maxWorkers", "2", "--tags-filter", "!sweep"] + WIDE, 1800)
            else:
                code, why = run(BUILDER + ["--maxWorkers", "1"], 300)
                if code == 0:
                    code, why = run(GATE + ["--maxWorkers", "1"], 300)
        finally:
            shutil.copyfile(backup, path)
            os.remove(backup)
        caught = code != 0
        print(f"{'caught' if caught else 'MISSED'}  {name}  [{why}]", flush=True)
        if not caught: missed.append(name)
    print(f"{len(missed)} missed: {missed}" if missed else "every plant caught", flush=True)

main(sys.argv[1:])
