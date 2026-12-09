// The one-tuning check (2026-12-08): the owner's line on another tuning. Replays his run log on the tuning it was
// played on (the parent commit's extra loose: `--old`) and, in lockstep, plays a second run on a target tree and
// tuning (`--new`, `--tuning`) that takes his decisions between fights wherever they are legal there (his card picks,
// leads, Study upgrades, relics, the Fence) and his plays in a fight while every one of them is still legal; where one
// is not, the expert (T2 with the fitted run policy) decides instead. An elite's two card screens on the old tuning
// are one choice of five on the one tuning: there it takes the card he took from the take if it is offered, else his
// pick from the elite's own three, else the expert's pick of the five. `--pilot-all` lets the expert play every fight (his fight keys unused),
// so two targets can be compared with the same fight play.
//
//   node owner-line.ts RUNLOG.jsonl --old <parent yard dir> --new <target yard dir> [--tuning NAME] [--pilot-all] [--json OUT]
//
// The cards a run gets are matched between the two runs by the order he got them, so his later keys (which name card
// uids) read on the second run's uids.
// Kept here as the check's record; it runs from anywhere with two yard folders to import from.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const argv = process.argv.slice(2);
const opt = (name: string): string | null => {
  const i = argv.indexOf(name);
  return i < 0 ? null : argv[i + 1]!;
};
const file = argv[0]!;
const oldDir = opt("--old")!;
const newDir = opt("--new")!;
const tuning = opt("--tuning");
const pilotAll = argv.includes("--pilot-all");

type M = Record<string, any>;
const load = async (dir: string) => ({
  core: (await import(join(dir, "packages/core/src/index.ts"))) as M,
  noir: ((await import(join(dir, "packages/content-noir/src/index.ts"))) as M).noir,
  protocol: (await import(join(dir, "packages/protocol/src/index.ts"))) as M,
  sim: (await import(join(dir, "packages/sim/src/index.ts"))) as M,
});
const O = await load(oldDir);
const N = newDir === oldDir ? O : await load(newDir);

const log = O.protocol.readRunLog(readFileSync(file, "utf8")).log;
const oldGame = O.core.withNamedTuning(O.noir, log.header.setup.tuning);
const newGame = tuning === null ? N.noir : N.core.withNamedTuning(N.noir, tuning);
const { tuning: _t, ...setup0 } = log.header.setup;
let os: M = O.core.newRun(oldGame, O.protocol.setupOf(log.header.setup));
let ns: M = N.core.newRun(newGame, N.protocol.setupOf(tuning === null ? setup0 : { ...setup0, tuning }));
const spec = N.sim.parseFlags(["--skill", "expert"]).spec;
const bot = N.sim.makeBot(newGame, spec);
bot.reset();

const uidMap = new Map<string, string>();
for (const u of Object.keys(os.run.deck)) uidMap.set(u, u);
const mapKey = (key: string): string | null => {
  const [kind, ...rest] = key.split(":");
  if (!["play", "upgrade", "removeCard", "scryPlace", "chooseCard", "endTurn"].includes(kind!)) return key;
  const parts = rest.map((p) =>
    p
      .split(",")
      .map((u) => (/^\d+$/.test(u) ? (uidMap.get(u) ?? `?${u}`) : u))
      .join(","),
  );
  const out = [kind, ...parts].join(":");
  return out.includes("?") ? null : out;
};
const legal = (s: M, key: string | null) => (key === null ? null : N.core.legalAction(newGame, s, key));
const stepNew = (action: M) => {
  const r = N.core.step(newGame, ns, action, { events: false });
  if (!r.ok) throw new Error(`new run rejected ${JSON.stringify(action)}: ${r.rejected.reason}`);
  ns = r.state;
};
const stepOld = (key: string) => {
  const l = O.core.legalAction(oldGame, os, key);
  if (l === null) throw new Error(`old run: ${key} not legal (the log does not replay on --old)`);
  const r = O.core.step(oldGame, os, l.action, { events: false });
  if (!r.ok) throw new Error(`old run rejected ${key}`);
  os = r.state;
};
const pilot = () => {
  const key = bot.decide(N.core.observe(newGame, ns), N.sim.publicModel(newGame, ns)).key;
  stepNew(legal(ns, key)!.action);
  return key;
};
const newCards = (before: M, after: M) => Object.keys(after.run.deck).filter((u) => !(u in before.run.deck));

type Fight = { case: string; tier: string; act: number; day: number; hpIn: number; hpOut: number; turns: number; his: number; piloted: number; result: string };
const fights: Fight[] = [];
const differs: string[] = [];
const enemyHp = (s: M) => (s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e: M) => `${e.enemy} ${e.hp}`).join(", ") : "");

let i = 0;
const acts = log.actions;
const fightOf = (s: M): Fight => ({ case: s.screen.enc.caseId, tier: s.screen.enc.tier, act: s.run.act, day: s.run.day, hpIn: s.run.hp, hpOut: 0, turns: 0, his: 0, piloted: 0, result: "" });
let cap = 0;
while (i < acts.length && ns.screen.screen !== "over" && cap++ < 100000) {
  if (os.screen.screen === "encounter" || ns.screen.screen === "encounter") {
    // A fight: his keys while every one is legal in the new run, then the expert to the fight's end.
    const f = ns.screen.screen === "encounter" ? fightOf(ns) : null;
    let sync = !pilotAll && f !== null;
    while (os.screen.screen === "encounter" && i < acts.length) {
      const key = acts[i]!.key;
      const before = os;
      stepOld(key);
      if (sync && ns.screen.screen === "encounter") {
        const l = legal(ns, mapKey(key));
        if (l !== null) {
          const nb = ns;
          if (ns.screen.screen === "encounter") f!.turns = ns.screen.enc.turn;
          stepNew(l.action);
          // A card got in a fight (a choice's card) maps by order.
          const got = newCards(nb, ns);
          newCards(before, os).forEach((u, k) => got[k] !== undefined && uidMap.set(u, got[k]!));
          f!.his++;
        } else {
          sync = false;
          if (f!.his > 0) differs.push(`${ns.run.act}.${ns.run.day} ${f!.case} turn ${ns.screen.enc.turn}: his ${key} not legal (enemies ${enemyHp(ns)}); the expert finishes the fight`);
        }
      }
      i++;
    }
    while (ns.screen.screen === "encounter") {
      if (f !== null) f.turns = ns.screen.enc.turn;
      pilot();
      f!.piloted++;
    }
    if (f !== null) {
      f.hpOut = ns.run.hp;
      f.result = ns.screen.screen === "over" ? ns.screen.result : "won";
      fights.push(f);
    }
    continue;
  }
  // Between fights.
  const key = acts[i]!.key;
  const oScreen = os.screen as M;
  const nScreen = ns.screen as M;
  if (oScreen.screen === "reward" && nScreen.screen === "reward" && (key.startsWith("takeCard") || key === "skipCard")) {
    const oNow = oScreen.queue?.[0];
    const nNow = nScreen.queue?.[0];
    const nJoined = nNow?.choice === "card" && nNow.take === true && nNow.options.length >= 5;
    const oOwn = oNow?.choice === "card" && oNow.take !== true;
    if (nJoined && oOwn) {
      // Old: the elite's own three, then its take; new: one choice of five.
      const ownKey = key;
      const before = os;
      stepOld(ownKey);
      i++;
      const ownGot = newCards(before, os);
      const takeKey = acts[i]!.key;
      const before2 = os;
      stepOld(takeKey);
      i++;
      const takeGot = newCards(before2, os);
      const nb = ns;
      let pickKey = legal(ns, takeKey) !== null ? takeKey : legal(ns, ownKey) !== null ? ownKey : null;
      if (pickKey === null) pickKey = pilot();
      else stepNew(legal(ns, pickKey)!.action);
      const got = newCards(nb, ns);
      if (pickKey === takeKey) takeGot.forEach((u, k) => got[k] !== undefined && uidMap.set(u, got[k]!));
      else if (pickKey === ownKey) ownGot.forEach((u, k) => got[k] !== undefined && uidMap.set(u, got[k]!));
      differs.push(`${ns.run.act}.${ns.run.day} elite reward: he took ${ownKey} and ${takeKey}; the five are ${nNow.options.map((o: M) => o.card + (o.upgraded ? "+" : "")).join(", ")}: took ${pickKey}`);
      continue;
    }
  }
  const before = os;
  stepOld(key);
  i++;
  const mapped = mapKey(key);
  const l = legal(ns, mapped);
  if (l !== null && nScreen.screen === oScreen.screen) {
    const nb = ns;
    stepNew(l.action);
    const got = newCards(nb, ns);
    newCards(before, os).forEach((u, k) => got[k] !== undefined && uidMap.set(u, got[k]!));
  } else if (nScreen.screen === oScreen.screen) {
    const nb = ns;
    const k = pilot();
    differs.push(`${nb.run.act}.${nb.run.day} ${oScreen.screen}: his ${key} not legal; the expert chose ${k}`);
    const got = newCards(nb, ns);
    newCards(before, os).forEach((u, j) => got[j] !== undefined && uidMap.set(u, got[j]!));
  } else {
    differs.push(`${ns.run.act}.${ns.run.day}: screens differ (his ${oScreen.screen}, here ${nScreen.screen}); his ${key} skipped here`);
  }
  // A screen the new run has and his old one did not (it moved on while the new one waits): the expert takes it.
  let guard = 0;
  while (ns.screen.screen !== os.screen.screen && ns.screen.screen !== "encounter" && os.screen.screen !== "over" && ns.screen.screen !== "over" && guard++ < 20) {
    const nb = ns;
    const k = pilot();
    differs.push(`${nb.run.act}.${nb.run.day} ${nb.screen.screen}: a screen his run did not have here; the expert chose ${k}`);
  }
}
const out = { file, old: oldDir, new: newDir, tuning, pilotAll, result: ns.screen.screen === "over" ? ns.screen.result : "log ended", act: ns.run.act, day: ns.run.day, hp: ns.run.hp, logActionsUsed: i, fights, differs };
for (const f of fights) console.log(`${f.act}.${f.day} ${f.case} (${f.tier}) HP ${f.hpIn}->${f.hpOut} his ${f.his} expert ${f.piloted} ${f.result}`);
for (const d of differs) console.log(`  differs: ${d}`);
console.log(`result ${out.result} at ${out.act}.${out.day} with ${out.hp} HP; his log used to action ${i} of ${acts.length}`);
const json = opt("--json");
if (json !== null) writeFileSync(json, JSON.stringify(out, null, 1));
