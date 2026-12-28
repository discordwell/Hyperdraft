// UNDO gives back exactly what was, wherever what she did showed her nothing new. It was grey after Something to Chew, for the foe that
// stops to eat was taken for one that showed a new move, and after what she chose at a stop (players, 2026-12-23).

import { expect, it } from "vitest";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import type { ActionKey, StageScene } from "../../../../packages/shell/src/game.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import { engine } from "../engine.tsx";
import { Company } from "../stage/company.ts";
import { numbered } from "../stage/told.ts";
import { ROOMS, fight } from "./page.tsx";

const session = (state: unknown): Session<Shape> => Session.fixture<Shape>({ id: "moult", engine, ns: "moult" as never }, state as never, engine.profiles.fresh);
/** Takes the first way that begins so, and says whether UNDO is offered then; taken back, all she saw is as it was, and she takes it again. */
function does(s: Session<Shape>, starts: string): boolean {
  const key = s.legal().find((l) => l.key.startsWith(starts))?.key as ActionKey | undefined, was = JSON.stringify(s.obs());
  if (key === undefined) throw new Error(`no ${starts} among ${s.legal().map((l) => l.key).join(", ")}`);
  s.act(key);
  const can = s.undoDepth() > 0;
  if (can) {
    expect(s.undo()).toBe(true);
    expect(JSON.stringify(s.obs()) === was, starts).toBe(true);
    s.act(key);
  }
  return can;
}

it("in every room: a card, a foe that is fed and a moult can be taken back, and not once a card was drawn", () => {
  for (const room of ROOMS) {
    const s = session(fight(room, { cards: "plate chew plate chew plate" })), chew = s.legal().filter((l) => l.action.t === "play").at(-1)!.key;
    expect([room, does(s, "play"), does(s, chew)]).toEqual([room, true, true]);
    if (s.legal().some((l) => l.key.startsWith("mech:moult:moult"))) expect([room, does(s, "mech:moult:moult")]).toEqual([room, true]);
  }
  expect(does(session(fight("a1_watchman", { cards: "comeon comeon comeon comeon comeon comeon comeon comeon" })), "play")).toBe(false);
});

/** A run at the door of the first stop of this kind on its map, hurt, and rich enough for anything. */
function before(kind: string): Session<Shape> {
  const state = structuredClone(newRun(game, { seed: seed(11), difficulty: "hard" })), map = state.run.map!, stop = map.stops.find((s) => s.kind === kind)!, from = map.stops.find((s) => s.to.includes(stop.id))!;
  Object.assign(state.run, { day: stop.row + 1, hp: 20, gold: 500 });
  Object.assign(map, { at: from.id, taken: [from.id] });
  const s = session(state);
  s.act(`travel:${stop.id}` as ActionKey);
  return s;
}
it.each([
  ["shop", ["buyCard", "buyRelic", "mech:", "removeCard", "leaveFence"]], ["rest", ["offDuty:rest"]], ["rest", ["offDuty:study", "upgrade"]], ["chest", ["takeRelic"]], ["chest", ["leaveRelic"]], ["event", [""]],
] as const)("at a stop, till she sets out: %s, %j", (kind, all) => {
  const s = before(kind);
  for (const starts of all) expect([starts, does(s, starts)]).toEqual([starts, true]);
  if (s.legal().some((l) => l.key.startsWith("travel"))) expect(does(s, "travel")).toBe(false);
});

/** The fight's picture, with these foes in a row. */
const scene = (fight: string, her: Readonly<Record<string, number>>, foes: readonly (readonly [id: string, foe: string, mood: Readonly<Record<string, number>>])[]): StageScene => {
  const one = { height: 400, weight: "medium", kind: "fighter", dark: false } as const;
  return { rect: { x: 0, y: 0, w: 1728, h: 600 }, backdrop: "king-door", acting: null, bandTop: 0, figures: [
    { ...one, id: "player", art: "hero", faces: "right", feet: { x: 400, y: 560 }, mood: { fight: numbered(fight), full: 0.5, ...her } },
    ...foes.map(([id, foe, mood], i) => ({ ...one, id, art: `enemy/${foe}`, faces: "left", feet: { x: 1100 + 300 * i, y: 560 }, mood })),
  ] } as unknown as StageScene;
};
// The shells he had left went on standing about him, for each was made in his likeness (2026-12-23).
it("Loy, by UNDO in his shell again, has no empty one beside him", () => {
  const at = (foe: string, mood: Readonly<Record<string, number>>): StageScene => scene("3:1:a3_loy", {}, [["enemy:1", foe, mood]]);
  const c = new Company(), shells = (): number => c.at(1000).looks.filter((l) => (l.who as string).startsWith("husk:")).length;
  c.place(at("loy_open", { stands: numbered("loy_robber"), runsFor: numbered("loy_wallfish"), left: 1 }), 0, false);
  expect(shells()).toBe(2);
  c.place(at("loy_robber", {}), 500, false);
  expect(shells()).toBe(0);
});
// A foe she had killed stayed gone after UNDO, with its signs over nobody; the dead beast's shell that had stood in front of her came back as one
// of her own, and its pieces lay there still (a player, 2026-12-27).
it("UNDO puts the picture back: who fell, the shell in front of her, and nothing left lying of the step", () => {
  const two = [["enemy:1", "courser", {}], ["enemy:2", "courser", {}]] as const, was = scene("3:1:a3_coursers", { moults: 1, stand: 12, dead: 1 }, two);
  const c = new Company(), seen = (t: number) => (({ looks, bursts }) => ({ looks: looks.map((l) => [l.who, l.pic, l.dark, l.s.sy.toFixed(1), l.s.rot.toFixed(1)]), lying: bursts.filter((b) => b.lies === true).length }))(c.at(t));
  c.place(was, 0, false);
  const before = seen(5000);
  c.beat({ beat: "own", who: "player", move: "castBroken" } as never, 5000, 100);
  c.beat({ beat: "defeat", who: "enemy:1" } as never, 5000, 100);
  for (const t of [5100, 12000]) c.moving(t);
  c.place(scene("3:1:a3_coursers", { moults: 1 }, two.slice(1)), 12000, false);
  expect(seen(12000)).not.toEqual(before);
  c.place(was, 13000, false, true);
  expect(seen(13000)).toEqual(before);
});
