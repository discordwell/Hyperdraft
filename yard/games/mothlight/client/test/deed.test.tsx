// An answer to the dark water is told before the chart comes: every answer of every choice, by its rules and by its
// times. Health lost and light won were silent, and the chart cut over them (2026-12-23).

import { describe, expect, it } from "vitest";
import type { ActNo, GameState } from "../../../../packages/core/src/index.ts";
import { makeMap, newRun, seed } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Beat, MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { cards } from "../../content/cards.ts";
import { game } from "../../content/index.ts";
import { choices } from "../../content/road.ts";
import { choiceAt } from "../../mechanics/road.ts";
import type { MothObs, Shape } from "../engine.tsx";
import client from "../index.tsx";
import type { Deed, PartKind } from "../road/deed.ts";
import { deedOf } from "../road/deed.ts";
import { picture } from "../road/skin/pictures/index.ts";
import { livesOf } from "../road/skin/pictures/lives.ts";
import { SPOTS } from "../road/spots.ts";

const { engine, audio } = client;

/** A run lying at a choice, hurt, with gold, a lantern of three lights, and a rare card to lose. */
function lying(id: string, act: ActNo): GameState {
  for (let n = 1; n < 400; n++) {
    let state = newRun(game, { seed: seed(n), difficulty: "hard" });
    const left = engine.step(state, "leaveRelic" as ActionKey);
    if (left.ok) state = left.state;
    state.run.act = act;
    state.run.map = makeMap(game, state.run, act);
    const map = state.run.map, stop = map.stops.find(s => (id === "wreck" ? s.kind === "wreck" : choiceAt(state.run, s)?.id === id) && s.to.length < map.stops.filter(x => x.row === s.row + 1).length);
    if (stop === undefined) continue;
    const way = [stop.id];
    for (let at = stop.id; ;) { const from = map.stops.find(s => s.to.includes(at)); if (from === undefined) break; way.unshift(from.id); at = from.id; }
    state.run.map = { ...map, at: stop.id, taken: way };
    state.run.hp = 40;
    state.run.gold = 200;
    state.run.mech = { ...state.run.mech, wick: { ...(state.run.mech!["wick"] as object), lit: 3, last: "lit" } };
    const [uid, first] = Object.entries(state.run.deck)[0]!;
    Object.assign(state.run.deck, { [uid]: { ...first, card: cards.find(c => c.rarity === "rare")!.id } });
    return state;
  }
  throw new Error(`no chart has ${id}`);
}

type Told = { readonly key: string; readonly before: MothObs; readonly after: MothObs; readonly deed: Deed | null; readonly lay: (level: MotionLevel) => { readonly cues: readonly Laid<Shape>[]; readonly total: number } };
/** Every answer that may be given there, each given: one card of those it may burn. */
function given(state: GameState): Told[] {
  const before = engine.observe(state), seen = new Set<string>();
  return engine.legal(before).flatMap(({ key }) => {
    const answer = (key as string).split(":").slice(0, 3).join(":");
    if (!answer.startsWith("mech:wick:") || seen.has(answer)) return [];
    seen.add(answer);
    const r = engine.step(state, key);
    if (!r.ok) throw new Error(r.reason);
    const after = engine.observe(r.state);
    return [{ key: answer.slice(10), before, after, deed: deedOf(before, after), lay: (level: MotionLevel) => layoutReplay(engine.present(state), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues: client.cues, obs: after, before, timing: { level, reach: () => 0 } }, "normal") }];
  });
}
const heard = (laid: ReturnType<Told["lay"]>) => laid.cues.flatMap(c => c.beats.filter((b): b is Extract<Beat, { beat: "sound" }> => b.beat === "sound"));
const sum = (deed: Deed, kind: PartKind) => deed.parts.filter(p => p.kind === kind).reduce((n, p) => n + p.n, 0);

const places = [...choices.map(c => [c.id, c.act] as const), ["wreck", 1] as const];

describe.each(places)("%s", (id, act) => {
  const answers = given(lying(id, act));

  it("tells all that each answer does, what is given before what is got", () => {
    expect(answers.length).toBeGreaterThanOrEqual(3);
    for (const { key, before, after, deed } of answers) {
      if (key === "on") { expect(deed).toBeNull(); continue; }
      const parts = deed!.parts, cards = (kind: PartKind) => parts.filter(p => p.kind === kind).flatMap(p => p.cards).length;
      expect(parts.length, key).toBeGreaterThan(0);
      expect(parts.map(p => p.gives), key).toEqual([...parts.map(p => p.gives)].sort((a, b) => Number(b) - Number(a)));
      if (sum(deed!, "most") === 0) expect(sum(deed!, "health"), key).toBe(after.run.hp - before.run.hp);
      expect(sum(deed!, "most"), key).toBe(after.run.maxHp - before.run.maxHp);
      expect(sum(deed!, "gold"), key).toBe(after.run.gold - before.run.gold);
      expect(cards("card") + cards("soot") - cards("burn"), key).toBe(after.run.deck.length - before.run.deck.length);
      expect(parts.filter(p => p.relic !== null).length, key).toBe(after.run.relics.length - before.run.relics.length);
      expect(parts.some(p => p.kind === "light" && p.n < 0), key).toBe(before.lantern.lit > 0 && after.lantern.lit === 0);
    }
  });

  it("keeps the page standing until all of it is there, about a second, and a press ends it", () => {
    for (const { key, deed, lay } of answers) {
      const { cues, total } = lay("lively");
      if (deed === null) { expect(total, key).toBeLessThan(50); continue; }
      expect(total, key).toBe(deed.ends);
      expect(total, key).toBeGreaterThanOrEqual(600);
      expect(total, key).toBeLessThanOrEqual(1500);
      expect(cues.flatMap(c => c.beats).filter(b => b.beat === "pace"), key).toEqual([{ beat: "pace", rate: 1, press: "ends" }]);
      // A number in the boat changes as its thing gets there.
      for (const c of cues) if (c.cue.t === "event" && c.cue.event.e === "hp") expect(deed.parts.some(p => (p.kind === "health" || p.kind === "most") && p.at === c.at), key).toBe(true);
      // Still, only a heal has its moment, as everywhere.
      expect(lay("off").total, `${key}, motion off`).toBeLessThanOrEqual(300);
    }
  });

  it("sounds every part of it, with motion off as well", () => {
    for (const { key, deed, lay } of answers) {
      if (deed === null) continue;
      for (const level of ["lively", "off"] as const) {
        const all = heard(lay(level));
        for (const s of all) expect(audio, `${key}: ${s.sound}`).toHaveProperty(["sounds", s.sound]);
        expect(all.length, key).toBeGreaterThanOrEqual(deed.parts.length);
      }
      const names = heard(lay("lively")).map(s => s.sound);
      if (sum(deed, "health") < 0) expect(names, key).toContain("deed.heart");
      if (deed.parts.some(p => p.kind === "light" && p.n > 0)) expect(names, key).toContain("deed.light");
    }
  });

  it("has a place of its own for each deed, and something in its picture that lives", () => {
    const spots = SPOTS[id]!, lives = livesOf(picture(id, act as 1 | 2 | 3))!;
    for (const at of [spots.gives, spots.from, spots.flame ?? spots.from, spots.burns ?? spots.gives]) expect(at.x > 0 && at.x < 1000 && at.y > 50 && at.y < 848, JSON.stringify(at)).toBe(true);
    expect(lives.pip).not.toBeNull();
    expect(lives.stars.length + lives.glints.length + lives.fires.length + lives.lamps.length + lives.motes.length).toBeGreaterThan(8);
    // What an answer takes is gone from the picture, and the rest of it stands where it stood: a light it takes is out, and by a thing it takes nothing goes out.
    const light = spots.within === undefined;
    for (const answer of spots.out ?? []) {
      expect(answers.map(a => a.key)).toContain(answer);
      const out = livesOf(picture(id, act as 1 | 2 | 3, true))!;
      expect(out.fires).toEqual(light ? [] : lives.fires);
      // Pip's own burns on, and is with him (road/figure.ts).
      expect(out.lamps).toEqual(light ? [] : lives.lamps);
      if (!light) expect(picture(id, act as 1 | 2 | 3, true)).not.toBe(picture(id, act as 1 | 2 | 3));
      expect(out.pip).toEqual(lives.pip);
      expect(out.stars).toEqual(lives.stars);
    }
  });
});

it("lights nothing where the light went out", () => {
  expect(livesOf(picture("lost", 1))!.lamps).toEqual([]);
  // On a run won it is her lamp that burns, on the ferry's own layer: its place is told as the part of the picture she takes has it.
  const { lamps, part } = livesOf(picture("ferryLamp", 3))!, [x, y, w, h] = part!;
  expect(lamps).toHaveLength(1);
  expect([lamps[0]!.x > x && lamps[0]!.x < x + w, lamps[0]!.y > y && lamps[0]!.y < y + h]).toEqual([true, true]);
  expect(livesOf(picture("won", 3))!.part).toBeUndefined();
});
