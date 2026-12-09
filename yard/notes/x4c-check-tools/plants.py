#!/usr/bin/env python3
"""The X4c check's plants: each takes one part of an X4c member, verb, fix or gate hold out (or breaks it the way the
check's brief names), runs the tests that should catch it, and puts the file back from a copy. A plant is caught when
any of its tests fails. Run from yard/ on a clean tree, with nothing else writing these files:

    python3 notes/x4c-check-tools/plants.py [--workers N] [name-substring ...]

Never kill it mid-plant: the file's copy stays beside it (<file>.x4c-plant) until it is put back. It prints CAUGHT or
GREEN for each plant; a GREEN plant is a member no test holds."""
import os, shutil, subprocess, sys

FAST = ["--project", "game*"]
CONTRACT = "packages/sim/test/contract/contract.test.ts"
OFFDUTY = "packages/core/test/run/off-duty.test.ts"
WIKI = "packages/wiki/test/module-words.test.ts"
PROTOCOL = "packages/protocol/test"
DELVE = "games/delve/test"
GATE = ("--config", "harness/test/vitest.config.ts", "mechanic-contract")
SHELL = ("--config", "packages/shell/vitest.config.ts", "fold-statuses")
CLIENT = ("--project", "client", "packages/client/test/shared/fold-statuses.test.ts")
FOLD = ("--config", "notes/x4c-check-tools/fold/vitest.config.ts")

def fast(*files):
    return tuple(FAST + list(files))

# (name, file, old, new, [test runs]); a test run is a tuple of vitest arguments.
PLANTS = [
    # 1. the tier's word and mark (T4-tier-word)
    ("tier word unread", "packages/core/src/mechanic.ts", "return (defining.tierWord ?? risk?.tierWord)?.(tier) ?? null;", "return null;", [fast(CONTRACT, WIKI, DELVE)]),
    ("+ counts from tier 0 again", "packages/core/src/observe.ts", "plus: Math.max(0, tier - starterTier(game))", "plus: Math.max(0, tier)", [fast(CONTRACT, WIKI, PROTOCOL)]),
    ("junk read by its tier", "packages/core/src/observe.ts", '  if (def.type === "junk") return { word: null, plus: 0 };\n  const word = mechTierWord', "  const word = mechTierWord", [fast(CONTRACT, WIKI, PROTOCOL)]),
    ("label ignores the word", "packages/core/src/observe.ts", 'return c.tierMark.word !== null ? `${c.name} (${c.tierMark.word})` : `${c.name}${"+".repeat(c.tierMark.plus)}`;', 'return `${c.name}${"+".repeat(c.tierMark.plus)}`;', [fast(CONTRACT, WIKI, PROTOCOL)]),
    ("deck lookup by upgraded", "packages/protocol/src/names.ts", "for (const c of obs.run.deck) cards.set(c.uid, `${cardLabel(c)} #${c.uid}`);", 'for (const c of obs.run.deck) cards.set(c.uid, `${c.name}${c.upgraded ? "+" : ""} #${c.uid}`);', [fast(CONTRACT, PROTOCOL, DELVE)]),
    ("take name by upgraded", "packages/protocol/src/names.ts", "return `take ${offer === undefined ? a.card : cardLabel(offer)}`;", 'return `take ${offer === undefined ? a.card : `${offer.name}${offer.upgraded ? "+" : ""}`}`;', [fast(CONTRACT, PROTOCOL, DELVE)]),
    ("buy name by upgraded", "packages/protocol/src/names.ts", "`buy ${cardLabel(item.card)} for ${item.price}`", '`buy ${item.card.name}${item.card.upgraded ? "+" : ""} for ${item.price}`', [fast(CONTRACT, PROTOCOL, DELVE)]),
    ("hand name (whyNot) by upgraded", "packages/protocol/src/names.ts", "const handName = (c: Parameters<typeof cardLabel>[0] & { readonly uid: number }) => `${cardLabel(c)} #${c.uid}`;", 'const handName = (c: { name: string; upgraded: boolean; uid: number }) => `${c.name}${c.upgraded ? "+" : ""} #${c.uid}`;', [fast(CONTRACT, PROTOCOL, DELVE)]),
    ("narration names by upgraded", "packages/protocol/src/narrate.ts", "for (const c of obs.run.deck) cards.set(c.uid, cardLabel(c));", 'for (const c of obs.run.deck) cards.set(c.uid, `${c.name}${c.upgraded ? "+" : ""}`);', [fast(CONTRACT, PROTOCOL, DELVE)]),
    ("card head by upgraded", "packages/protocol/src/text.ts", 'const name = `${cardLabel(c)}${"uid" in c ? ` #${c.uid}` : ""}`;', 'const name = `${c.name}${c.upgraded ? "+" : ""}${"uid" in c ? ` #${c.uid}` : ""}`;', [fast(CONTRACT, PROTOCOL, DELVE)]),
    ("brief key by upgraded", "packages/protocol/src/text.ts", "return `${cardLabel(c)}: ${c.text}`;", 'return `${c.name}${c.upgraded ? "+" : ""}: ${c.text}`;', [fast(CONTRACT, PROTOCOL, DELVE)]),
    ("scry window line by upgraded", "packages/protocol/src/text.ts", "lines.push(`  ${i + 1}. window: ${cardLabel(c)} #${c.uid}`)", 'lines.push(`  ${i + 1}. window: ${c.name}${c.upgraded ? "+" : ""} #${c.uid}`)', [fast(CONTRACT, PROTOCOL, DELVE)]),
    ("row names count + from 0", "packages/core/src/observe.ts", "return `${cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) })} #${uid}`;", 'return `${def.name}${"+".repeat(Math.max(0, tier))} #${uid}`;', [fast(CONTRACT, PROTOCOL, DELVE)]),
    ("players' hand line by upgraded", "packages/players/src/turns.ts", "${cardLabel(h)}(${h.cost", '${h.name}${h.upgraded ? "+" : ""}(${h.cost', [fast("packages/players/test", CONTRACT)]),
    ("players' screen card by upgraded", "packages/players/src/screen.ts", "`  ${cardLabel(c)} #${c.uid}", '`  ${c.name}${c.upgraded ? "+" : ""} #${c.uid}', [fast("packages/players/test", CONTRACT)]),
    ("template card title by name", "harness/scaffold/client/table.tsx", 'title: word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`,', "title: c.name,", [("--config", "packages/shell/vitest.config.ts", "parts", "template", "drag", "tier-face")]),
    # 2. an enemy's mend (T4-mend-enemy)
    ("mend heals the player", "packages/core/src/ops/mend.ts", "for (const uid of selectEnemies(es, op.target, ctx)) healEnemy(es, uid, n);", "void healEnemy; void selectEnemies; es.run.hp = Math.min(es.run.maxHp, es.run.hp + n);", [fast(CONTRACT, DELVE)]),
    ("mend past max HP", "packages/core/src/engine/damage.ts", "const mended = Math.min(n, Math.max(0, e.maxHp - e.hp));", "const mended = n;", [fast(CONTRACT, DELVE)]),
    ("mend emits no event", "packages/core/src/engine/damage.ts", '    es.log.emit({ e: "hp", unit: { unit: "enemy", uid }, delta: mended, after: e.hp, cause: "heal" });\n', "", [fast(CONTRACT, DELVE)]),
    ("mend part uncapped", "packages/core/src/parts.ts", "return sum + (e == null ? 0 : Math.min(n, Math.max(0, e.maxHp - e.hp)));", "return sum + (e == null ? 0 : n);", [fast(CONTRACT, DELVE)]),
    ("mend part gone", "packages/core/src/parts.ts", "    case \"mend\": {\n      // What lands", "    case \"mend-gone\" as never: {\n      // What lands", [fast(CONTRACT, DELVE)]),
    ("mend narrated as the player's heal", "packages/protocol/src/narrate.ts", 'lines.push(e.unit.unit === "player" ? `You heal ${e.delta}, to ${e.after}.` : `${n.unit(e.unit)} mends ${e.delta}, to ${e.after}.`);', "lines.push(`You heal ${e.delta}, to ${e.after}.`);", [fast(CONTRACT, PROTOCOL, DELVE)]),
    ("mend not allowed in intents", "packages/core/src/ops.ts", 'intent: ["attack", "damage", "gainBlock", "mend",', 'intent: ["attack", "damage", "gainBlock",', [fast(CONTRACT, DELVE)]),
    # 3. the cleared room's say (T4-won-fight)
    ("say never called", "packages/core/src/engine/waves.ts", "    if (runCleared(es)) return;\n", "", [fast(CONTRACT)]),
    ("say's bound gone", "packages/core/src/mechanic.ts", "    if (held >= c.most) continue;\n", "", [fast(CONTRACT), GATE]),
    ("say's hold not counted", "packages/core/src/mechanic.ts", "    if (es.enc.enemies.length > 0) es.enc.held = { ...(es.enc.held ?? {}), [m.id]: held + 1 };\n", "", [fast(CONTRACT), GATE]),
    ("risk say unguarded (L62)", "packages/core/src/mechanic.ts", 'guarded(es, m, "cleared", () => c.say(es, mechState(es, m), heard));', "c.say(es, mechState(es, m), heard);", [fast(CONTRACT), GATE]),
    ("say hears nothing", "packages/core/src/mechanic.ts", "const heard = hearing === null ? [] : [...hearing.heard];", "const heard: MechEvent[] = [];", [fast(CONTRACT)]),
    ("say runs after the fight is won", "packages/core/src/mechanic.ts", "if (c === undefined || es.enc.outcome !== null || es.enc.enemies.length > 0) continue;", "if (c === undefined) continue;", [fast(CONTRACT)]),
    # 4. the folds (T4-fold-scaffold, T4-fold-client)
    ("template fold without the table", "harness/scaffold/client/engine.tsx", 'children: [event] }], statusTableOf(game)),', 'children: [event] }]),', [SHELL, FOLD]),
    ("bench fold without the table", "packages/shell/test/bench/engine.tsx", "children: [e as GameEvent] }], statusTableOf(game)) }),", "children: [e as GameEvent] }]) }),", [SHELL]),
    ("store gives the timeline no table", "packages/client/src/shared/app/store.ts", "{ strict: deps.strict, statuses: statusTableOf(deps.game) }", "{ strict: deps.strict }", [CLIENT]),
    ("timeline ignores its table", "packages/client/src/shared/timeline/timeline.ts", "this.statuses = opts.statuses ?? CLASSIC_STATUSES;", "this.statuses = CLASSIC_STATUSES;", [CLIENT]),
    ("layout folds without the table", "packages/client/src/shared/timeline/timeline.ts", "s.view = foldOne(s.view, e, s.statuses);", "s.view = foldOne(s.view, e);", [CLIENT]),
    # 5. the wiki
    ("wiki lists no tiers", "packages/wiki/src/model.ts", "const tiers = worded ? Array.from(", "const tiers = false ? Array.from(", [fast(WIKI)]),
    ("wiki shows a cost with no pool", "packages/wiki/src/model.ts", "const pool = hasEnergyPool(game) && def.type !== \"junk\";", "const pool = def.type !== \"junk\";", [fast(WIKI, "packages/wiki/test")]),
    ("wiki text check reads one tier", "packages/wiki/src/checks.ts", "    c.tiers !== null\n", "    false\n", [fast(WIKI)]),
    ("manual keeps the cost column", "packages/wiki/src/manual.ts", 'head: ["Card", "Type", ...(hasEnergyPool(model.game) ? ["Cost"] : []), "Symbols", "Text", "Upgraded"]', 'head: ["Card", "Type", "Cost", "Symbols", "Text", "Upgraded"]', [fast("packages/wiki/test")]),
    # 6. the Study
    ("Study of 0 opens", "packages/core/src/run/off-duty.ts", "  if (left <= 0) return endDay(sim);\n", "", [fast(OFFDUTY)]),
    ("Study lists upgrades once spent", "packages/core/src/run/off-duty.ts", "const out: Action[] = state.screen.left > 0 ? upgradable(game, state.run).map((c) => ({ t: \"upgrade\", card: c.uid })) : [];", "const out: Action[] = upgradable(game, state.run).map((c) => ({ t: \"upgrade\", card: c.uid }));", [fast(OFFDUTY)]),
    # 7. the nits
    ("text lines cite rules on every game", "packages/core/src/text/words.ts", "return w.ruleNumbers ? ` (${rules})` : \"\";", "return ` (${rules})`;", [fast(CONTRACT, PROTOCOL)]),
    ("the fight-through line beside a say that brings someone (the check's fix)", "packages/core/src/observe.ts", "fightThrough: cleared !== null && cleared.comes.length > 0 ? null : fightThroughView(es),", "fightThrough: fightThroughView(es),", [fast(CONTRACT)]),
    ("window shown with no scry", "packages/protocol/src/text.ts", 'if (uses("window")) lines.push(...cardList("Window", v.window, card));', 'lines.push(...cardList("Window", v.window, card));', [fast(CONTRACT, PROTOCOL)]),
    ("window never unused", "packages/core/src/chassis.ts", '  if (!hasWindow(game.content)) out.push("window");\n', "", [fast(CONTRACT, DELVE)]),
    ("cleared room in the first game's verb", "packages/core/src/observe.ts", "text: `the ${w.fight} is ${w.passed}` }", "text: `the ${w.fight} is passed` }", [fast(CONTRACT)]),
    # 8. the gate
    ("gate: new members unread", "harness/checks/mechanic/contract.check.ts", "faults.push(...(await wordlessCards(game)), ...(await newMemberFaults(game)));", "faults.push(...(await wordlessCards(game)));", [GATE]),
    ("gate: room never felled", "harness/checks/mechanic/contract.check.ts", "const valued = valueFault(s) ?? clearedFault(s);", "const valued = valueFault(s);", [GATE]),
    ("gate: cleared.say not a function unread", "harness/checks/mechanic/contract.check.ts", '  if (m.cleared !== undefined) fn(m.cleared.say, "cleared.say");\n', "", [GATE]),
    ("gate: tierWord not a function unread", "harness/checks/mechanic/contract.check.ts", '"value", "cardText", "tierWord", "observe"', '"value", "cardText", "observe"', [GATE]),
]

WORKERS = "1"

def run(args):
    cmd = ["node_modules/.bin/vitest", "run", "--maxWorkers", WORKERS] + list(args)
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=900)
    except subprocess.TimeoutExpired:
        return -1, "timeout"
    tail = [l for l in (r.stdout + r.stderr).splitlines() if "Tests " in l or "FAIL" in l][:3]
    return r.returncode, " | ".join(t.strip() for t in tail)

def main(argv):
    global WORKERS
    if "--workers" in argv:
        i = argv.index("--workers"); WORKERS = argv[i + 1]; argv = argv[:i] + argv[i + 2:]
    names = argv
    green = []
    for name, path, old, new, runs in PLANTS:
        if names and not any(n in name for n in names):
            continue
        src = open(path).read()
        if src.count(old) != 1:
            print(f"MISSING  {name}: the text to plant is in {path} {src.count(old)} times", flush=True); green.append(name); continue
        backup = path + ".x4c-plant"
        shutil.copyfile(path, backup)
        caught = None
        try:
            open(path, "w").write(src.replace(old, new))
            for args in runs:
                code, tail = run(args)
                if code != 0:
                    caught = f"{' '.join(args)[:60]}: {tail[:200]}"
                    break
        finally:
            shutil.copyfile(backup, path)
            os.remove(backup)
        if caught is None:
            green.append(name)
        print(f"{'CAUGHT' if caught else 'GREEN '}  {name}{'' if caught is None else ' <- ' + caught}", flush=True)
    print(f"{len(green)} green: {green}")
    return 1 if green else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
