// The fights as they are filmed, without a browser (docs/yard/four-dollars/tests.md, C9): a few turns of many cases, played
// on the real store and looked at in every picture. Whoever strikes is beside the man he strikes, has gone there and not
// leapt, is turned to him and has his arm out; whoever is beaten lies still where he fell, whoever runs faces the way he
// runs; and once a move is over everybody stands in his place again, inside the picture and in nobody who lies there.
// It found two faults as it was written (2026-12-25): of several felled by one card the last slid along the floor to where
// the row closed up, and guests went back into their looking glass backwards.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { rand } from "@yard/sim";
import { legalOf } from "../../src/shared/app/legal.ts";
import { firstTurnState, saveSession } from "../../src/shared/hooks/fixtures.ts";
import type { Rig, Who } from "../../src/stage/director.ts";
import { mannerOf } from "../../src/stage/manner.ts";
import { mount } from "./stage-harness.ts";

const TURNS = 2;
const CARDS = ["jab", "haymaker", "low_blow", "roundhouse", "flurry", "bar_brawl", "duck", "sweet_talk", "the_big_picture"];
const RELICS = [["sap_gloves"], ["switchblade"], []];

/** One fight, and what was wrong in it. */
function film(id: string, n: number) {
  const bad: string[] = [], seen = { his: 0, theirs: 0, moved: 0, rests: 0, lie: 0, leaves: 0 };
  const r = rand(300 + n);
  const state = firstTurnState(noir, id, { seed: n + 1, day: 8, cards: [...CARDS, ...CARDS], relics: RELICS[n % RELICS.length]!, ...(n % 2 === 0 ? {} : { hard: true as const }) });
  if (state.screen.screen !== "encounter") throw new Error(`${id} is no fight`);
  state.run.hp = state.run.maxHp = 900;
  // In every third fight a blow fells a man, in one of six he skips what he is shown, and in one of four motion is off.
  const frail = n % 3 === 0, skips = n % 6 === 1, still = n % 6 === 2 || n % 12 === 0;
  for (const e of state.screen.enc.enemies) if (e.hp > 0) e.hp = frail ? 3 : (e.maxHp += 40);
  const m = mount({ prune: true, painted: () => true, reduced: still });
  m.store.setSettings({ motion: "full" });
  m.store.load(saveSession(noir, state));
  m.run(1500);
  const d = () => m.driver()?.director ?? null;
  const fighters = (): Rig[] => [...(d()?.rigs.values() ?? [])].filter((x) => x.kind === "fighter" && x.leaveAt === null);
  let from = m.cues.length, was = new Map<Who, number>(), what = "", man = 0;
  const gone = new Map<Who, number>();
  const say = (x: string) => bad.push(`${id}, ${what}: ${x}`);

  /** One picture more: what moved since the last, and the blows that landed in it. */
  const picture = (): void => {
    m.run(16);
    const now = new Map<Who, number>();
    man ||= d()?.rigs.get("augie")?.height ?? 0;
    for (const x of fighters()) {
      // Another place of the case is another picture: his spot in it is no way he went.
      const at = m.look(x.who, m.now())!.x - x.slot.at(m.now()), then = was.get(x.who);
      now.set(x.who, at);
      if (then === undefined) continue;
      if (Math.abs(at - then) > 1) seen.moved++;
      if (still && Math.abs(at - then) > 1) say(`${x.who} (${x.id}) moves with motion off`);
      // The blow itself is one picture, half his height at the most. A window dummy never moves while you look at it.
      if (Math.abs(at - then) > 0.5 * man && mannerOf(x.id) === null) say(`${x.who} (${x.id}) goes ${Math.round(at - then)} px in one picture`);
    }
    was = now;
    for (const x of d()?.rigs.values() ?? []) {
      const at = m.look(x.who, m.now())!, then = gone.get(x.who), by = then === undefined ? 0 : at.x - then;
      const lies = x.lain !== null && m.now() > x.lain + 16, runs = x.kind === "fighter" && x.flees !== null && m.now() > x.flees + 300;
      if (!lies && !runs) { gone.delete(x.who); continue; }
      gone.set(x.who, at.x);
      if (lies) seen.lie++;
      if (lies && Math.abs(by) > 0.5) say(`${x.who} (${x.id}) lies beaten and slides ${by.toFixed(1)} px`);
      if (runs && Math.abs(by) > 2) {
        seen.leaves++;
        if (Math.sign(by) !== x.side * (at.mirrored === true ? -1 : 1)) say(`${x.who} (${x.id}, ${x.kind}) runs out backwards`);
      }
    }
    for (; from < m.cues.length; from++) {
      const { cue } = m.cues[from]!.d;
      if (cue.t !== "event" || cue.event.e !== "hit" || cue.blow === undefined || cue.blow.by === null) continue;
      const { target } = cue.event, on: Who = target.unit === "enemy" ? target.uid : "augie", by: Who = cue.blow.by === "you" ? "augie" : (cue.actor as number);
      const [a, v] = [d()?.rigs.get(by), d()?.rigs.get(on)];
      if (still || by === on || v === undefined || v.leaveAt !== null) continue;
      if (a === undefined) { say(`a blow on ${on} by ${by}, who is not there`); continue; }
      const [x, y] = [m.look(by, m.now())!, m.look(on, m.now())!], name = `${by} (${a.id}) on ${on} (${v.id})`;
      if (by === "augie") seen.his++;
      else seen.theirs++;
      if (!/^(boot|other|low|attack2?|contact)$/.test(x.pose)) say(`${name}: he strikes nobody as he is drawn (${x.pose})`);
      // One far back up the stairs is beside nobody.
      if (Math.abs(a.feetY - v.feetY) > 0.5 * man) continue;
      if (Math.abs(y.x - x.x) > 0.3 * man && Math.sign(y.x - x.x) !== a.side * (x.mirrored === true ? -1 : 1)) say(`${name}: with his back to him`);
      // A shot, a bottle or a stick thrown, and he where he lies on his back, strike from where they are.
      if (a.lie.final() !== 1 && a.throws !== "shot" && a.throws !== "throw" && Math.abs(y.x - x.x) > 1.1 * Math.max(a.height, v.height)) say(`${name}: from ${(Math.abs(y.x - x.x) / v.height).toFixed(2)} of his height away`);
    }
  };
  const rests = (): void => {
    for (let i = 0; i < (skips ? 20 : 1500) && m.store.getSnapshot().busy; i++) picture();
    // Twice he presses past it: whoever was on his way stands where he was going.
    if (skips) for (let i = 0; i < 2; i++) m.store.skip();
    if (skips) [was, from] = [new Map(), m.cues.length];
    for (let i = 0; i < (skips ? 2 : frail ? 160 : 90); i++) picture();
    for (const x of fighters()) {
      const at = m.look(x.who, m.now())!;
      seen.rests++;
      if (Math.abs(at.x - x.slot.final()) > 2 || x.walk !== null) say(`${x.who} (${x.id}) rests ${Math.round(at.x - x.slot.final())} px from his place`);
    }
    const lying = [...(d()?.rigs.values() ?? [])].filter((x) => x.lain !== null && x.leaveAt! > m.now());
    for (const x of fighters()) for (const l of lying) if (x.who !== "augie" && Math.abs(x.slot.final() - l.slot.at(m.now())) < 0.3 * man && Math.abs(x.feetY - l.feetY) < 5) say(`${x.who} (${x.id}) stands in ${l.who} (${l.id}), who lies there`);
    for (const x of d()?.rigs.values() ?? []) {
      const at = m.look(x.who, m.now())!.x;
      if (x.leaveAt === null && (at < 0.15 * x.height || at > 1440 - 0.15 * x.height)) say(`${x.who} (${x.id}, ${x.kind}) stands at ${Math.round(at)}, half outside the picture`);
    }
  };
  const press = (kind: Parameters<typeof legalOf>[1]): boolean => {
    const all = legalOf(m.store.getSnapshot().obs, kind);
    if (all.length === 0) return false;
    const l = all[r.below(all.length)]!;
    what = `turn ${m.store.getSnapshot().encounter?.turn}, ${l.key}`;
    was = new Map();
    // Ending the turn may ask twice.
    if (m.store.press(l.key) !== null && m.store.press(l.key) !== null) return false;
    rests();
    return true;
  };
  const fight = () => m.store.getSnapshot().screen === "encounter";
  for (let turn = 0; turn < TURNS && fight(); turn++) {
    for (let k = 0; k < 3 && fight(); k++) {
      press("play");
      for (let c = 0; c < 6 && fight() && m.store.getSnapshot().encounter?.pending != null; c++) {
        const kinds = [...new Set(m.store.getSnapshot().obs!.legal!.map((l) => l.action.t))];
        if (!press(kinds[r.below(kinds.length)]!)) break;
      }
    }
    if (fight()) press("endTurn");
  }
  return { bad, seen };
}

describe("a fight on film", () => {
  it("has a man behind every blow and beside whom he strikes; nobody jumps or slides, and all come to rest in their places", () => {
    // Two of every four cases: some of each kind of fight above.
    const all = Object.keys(noir.content.cases).flatMap((id, n) => (n % 4 < 2 ? [film(id, n)] : []));
    const seen = (["his", "theirs", "moved", "rests", "lie", "leaves"] as const).map((k) => all.reduce((n, x) => n + x.seen[k], 0));
    expect(all.flatMap((x) => x.bad).slice(0, 20)).toEqual([]);
    expect(Math.min(...seen)).toBeGreaterThan(10);
  });
});
