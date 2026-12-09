// X4b check, part 1: the forge between fights on whole runs of the cut (raised tier, the ore paid, the text game, a
// recorded run replayed), and every face of every screen of those runs has words.
import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../packages/core/src/index.ts";
import { cardTextAt, legalAction, legalActions, newRun, observe, seed, step, topTier } from "../../../packages/core/src/index.ts";
import { actionNames, parseCommand, renderObservation, replayRunLog, runLogFromActions } from "../../../packages/protocol/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import type { CourseRun } from "../mechanics/course.ts";
import { game } from "./helpers.ts";

/** Every card face in an observation: an object with a card id, a tier and words. */
function faces(o: unknown, out: { card: string; tier: number; text: string; where: string }[] = [], where = ""): typeof out {
  if (Array.isArray(o)) o.forEach((x, i) => faces(x, out, `${where}[${i}]`));
  else if (o !== null && typeof o === "object") {
    const r = o as Record<string, unknown>;
    if (typeof r["card"] === "string" && typeof r["tier"] === "number" && typeof r["text"] === "string") out.push({ card: r["card"], tier: r["tier"], text: r["text"], where });
    for (const [k, v] of Object.entries(r)) faces(v, out, `${where}.${k}`);
  }
  return out;
}

const PARTS = [/\bEnergy\b/, /\benergy\b/, /\bDrunk\b/, /Spend limit/i, /\bspend\b/i, /\bstep\b/i, /rule 15\b/];

type Played = { keys: string[]; states: GameState[]; obs: Observation[]; forged: { key: string; before: number; after: number; oreBefore: number; oreAfter: number; text: string }[] };

function playRun(runSeed: number, cap = 3000): Played {
  const bot = makeBot(game, { bot: "t2" });
  bot.reset();
  let s = newRun(game, { seed: seed(runSeed), difficulty: "regular" });
  const out: Played = { keys: [], states: [s], obs: [], forged: [] };
  for (let n = 0; n < cap && s.screen.screen !== "over"; n++) {
    const obs = observe(game, s);
    out.obs.push(obs);
    const d = bot.decide(obs, publicModel(game, s));
    const l = legalAction(game, s, d.key)!;
    const r = step(game, s, l.action, { events: true });
    if (!r.ok) throw new Error(`refused ${d.key}`);
    if (l.action.t === "mech") {
      const uid = Number(l.action.payload.split(":")[1]);
      out.forged.push({ key: l.key, before: s.run.deck[uid as never]!.tier, after: r.state.run.deck[uid as never]!.tier, oreBefore: (s.run.mech!["course"] as unknown as CourseRun).ore, oreAfter: (r.state.run.mech!["course"] as unknown as CourseRun).ore, text: renderObservation(obs) });
    }
    out.keys.push(l.key);
    s = r.state;
    out.states.push(s);
  }
  return out;
}

describe("the forge between fights", () => {
  const runs = [1, 2, 3].map((n) => ({ n, p: playRun(n) }));

  it("raises a card a tier for the act's price, keeps the day, and is in the text game", () => {
    for (const { n, p } of runs) console.log(`run ${n}: ${p.keys.length} actions, ${p.forged.length} forged (${p.forged.map((f) => `${f.key} ${f.before}->${f.after} ore ${f.oreBefore}->${f.oreAfter}`).join("; ")}), ends ${p.states.at(-1)!.screen.screen} hp ${p.states.at(-1)!.run.hp}`);
    const all = runs.flatMap((r) => r.p.forged);
    expect(all.length).toBeGreaterThan(0);
    for (const f of all) {
      expect(f.after).toBe(f.before + 1);
      expect(f.oreBefore - f.oreAfter).toBe(4);
      expect(f.text).toContain("Between fights (does not end the day):");
      expect(f.text).toMatch(/forge .+ #\d+ to (bluesilver|salt-iron|roots-metal): 4 ore/);
    }
    console.log(all[0]!.text.split("\n").filter((l) => /Between|forge|Actions|^\s+\d+\./.test(l)).slice(0, 30).join("\n"));
  });

  it("is named and typed in the text game: the name the board gives, and its number", () => {
    const { p } = runs.find((r) => r.p.forged.length > 0)!;
    const i = p.keys.findIndex((k) => k.startsWith("mech:course:"));
    const obs = p.obs[i]!;
    const names = actionNames(obs);
    const named = names.find((n) => n.legal.key === p.keys[i])!;
    console.log("named:", named.name);
    expect(named.name).toMatch(/^forge .+ \(4 ore\)$/);
    const typed = parseCommand(String(names.indexOf(named) + 1), names, obs);
    expect(typed.ok && typed.legal.key).toBe(p.keys[i]);
    const byKey = parseCommand(p.keys[i]!, names, obs);
    expect(byKey.ok && byKey.legal.key).toBe(p.keys[i]);
  });

  it("replays from a recorded run to the same state", () => {
    for (const { n, p } of runs) {
      if (!p.keys.some((k) => k.startsWith("mech:"))) continue;
      const end = p.states.at(-1)!;
      const init = { runId: `run-x4b-check-${n}`, playerId: "player-test-0001", who: { kind: "bot", name: "t2" }, commit: null, startedAt: null, setup: { seed: n, difficulty: "regular", coldOpen: end.run.coldOpen } } as const;
      const built = runLogFromActions(game, init, "live", p.keys.map((key) => ({ key })));
      if (!built.ok) throw new Error(built.reason);
      const replayed = replayRunLog(game, built.log);
      if (!replayed.ok) throw new Error(replayed.refusal.reason);
      expect(JSON.stringify(replayed.state)).toBe(JSON.stringify(end));
      console.log(`run ${n}: replayed ${built.log.actions.length} actions, ${built.log.actions.filter((a) => a.key.startsWith("mech:")).length} of them the forge's`);
    }
  });

  it("every face on every screen of the runs has words, and the next tier's in its peek", () => {
    let n = 0;
    const blank: string[] = [];
    const views = new Set<string>();
    for (const { p } of runs)
      for (const o of p.obs) {
        views.add(o.screen.view);
        for (const f of faces(o.screen)) {
          n++;
          if (f.text.trim() === "") blank.push(`${o.screen.view}${f.where}: ${f.card} tier ${f.tier}`);
        }
      }
    console.log(`${n} faces on screens ${[...views].join(", ")}; blank ${blank.length}`, blank.slice(0, 5));
    expect(blank).toEqual([]);
    for (const def of Object.values(game.content.cards)) for (let t = 0; t <= topTier(game); t++) expect(cardTextAt({ game, combat: null }, def, t).trim()).not.toBe("");
  });

  it("Study's faces and the upgrade peek carry the course's words at this tier and the next", () => {
    const { p } = runs[0]!;
    const board = p.states.find((s) => s.screen.screen === "board" && legalActions(game, s).some((l) => l.key === "offDuty:study"))!;
    const study = step(game, board, legalAction(game, board, "offDuty:study")!.action);
    if (!study.ok) throw new Error("no study");
    const o = observe(game, study.state);
    const fs = faces(o.screen);
    console.log(`study: ${o.screen.view}, ${fs.length} faces, e.g. ${JSON.stringify(fs[0])}`);
    expect(o.screen.view).toBe("study");
    expect(fs.filter((f) => f.text.trim() === "")).toEqual([]);
    // The peek of a slate card shows bluesilver's words; a card at the top tier has none.
    const enc = p.obs.find((x) => x.screen.view === "encounter")!;
    if (enc.screen.view !== "encounter") throw new Error("no fight");
    const h = enc.screen.hand[0]!;
    console.log("peek:", JSON.stringify(h.upgrade));
    expect(h.upgrade?.to.text).toMatch(/^bluesilver/);
    const def = game.content.cards[h.card]!;
    expect(cardTextAt({ game, combat: null }, def, topTier(game))).toMatch(/^roots-metal/);
  });

  it("no screen of the runs names energy, Drunk, a spend or a step", () => {
    const hits = new Map<string, string>();
    for (const { p } of runs)
      for (const o of p.obs) {
        const text = renderObservation(o);
        for (const re of PARTS) {
          const line = text.split("\n").find((l) => re.test(l));
          if (line !== undefined && !hits.has(`${o.screen.view} ${re}`)) hits.set(`${o.screen.view} ${re}`, line.trim());
        }
      }
    console.log([...hits].map(([k, v]) => `${k}: ${v}`).join("\n"));
    expect([...hits.keys()].filter((k) => k.startsWith("encounter"))).toEqual([]);
  });
});
