// The Orchard: its fruit, played.

import { expect, test } from "vitest";
import { KINDS } from "../content/foes.ts";
import type { State, Thing } from "../fight/types.ts";
import { allowed, board, end, press } from "./board.ts";

const n = KINDS["orchard"]?.n as Readonly<Record<string, number>>;
const HANDS = ["palm", "palm", "palm", "palm"], DECK = Array.from({ length: 12 }, () => "palm");
const fruit = (s: State): readonly Thing[] => s.things.filter((x) => x.kind === "fruit");
/** What the ship takes as this turn ends. */
const taken = (s: State): readonly string[] => fruit(s).map((x) => x.id).filter((id) => ship(s).acts.some((a) => a.id === id));
const ripe = (s: State): Thing => fruit(s).find((x) => taken(s).includes(x.id)) as Thing;
const ship = (s: State) => s.foes[0] as State["foes"][number];
const strikes = (s: State): number => ship(s).acts.filter((a) => a.t === "shot").length;
const at = (turn: number, o: Partial<Parameters<typeof board>[0]> = {}): State => { let s = board({ hand: HANDS, deck: DECK, foes: ["orchard"], blood: 40, ...o }); for (let i = 1; i < turn; i++) s = end({ ...s, blood: 40 }); return s; };

test("each turn another fruit is ripe: a container, grip, blood; and whoever picks it has what is in it", () => {
  const box = at(1), first = ripe(box), boxed = press(box, `grab:a0:${first.id}`);
  expect([first.of, first.n]).toEqual(["box", n["box2"]]);
  expect(boxed.things.find((x) => x.id === first.id)).toMatchObject({ kind: "crate", n: n["box2"] });
  expect(boxed.arms.find((a) => a.id === "a0")?.on).toBe(first.id);

  const fist = at(2), second = ripe(fist), who = fist.arms.find((a) => a.on === null && allowed(fist, `grab:${a.id}:${second.id}`))?.id as string, grip = (s: State) => s.arms.find((a) => a.id === who)?.grip ?? 0;
  expect(second.of).toBe("fist");
  expect(grip(press(fist, `grab:${who}:${second.id}`)) - grip(fist)).toBe(n["fist2"]);

  const drop = at(3), third = ripe(drop), hand = drop.arms.find((a) => a.on === null)?.id;
  expect(third.of).toBe("drop");
  expect(press(drop, `grab:${hand}:${third.id}`).blood - drop.blood).toBe(n["drop2"]);
});

test("one that is left feeds the ship, caught or not; one that is picked does not", () => {
  const box = at(1), fist = at(2);
  expect(strikes(end(at(1))) - strikes(end(press(box, `grab:a0:${ripe(box).id}`)))).toBe(1);
  expect(ship(end(fist)).pull - ship(fist).pull).toBe(n["tougher"]);
  const drop = at(3), hurt = { ...drop, blood: drop.max, foes: drop.foes.map((f) => ({ ...f, hull: f.max - 5, kept: 99 })) };
  expect(ship(end(hurt)).hull).toBe(ship(hurt).max);
});

test("it burns you though it is caught, and more for each fruit that hangs there; one that is picked burns no more", () => {
  const s = at(1, { hand: ["palm", "palm:60"], foes: [{ kind: "orchard", hull: 900 }], on: { a1: "f1" } }), one = press(s, `grab:a0:${ripe(s).id}`), burnt = (x: State): number => x.blood - end(x).blood;
  expect(fruit(s)).toHaveLength(3);
  expect([burnt(s), burnt(one)]).toEqual([4 * (n["burns"] as number), 3 * (n["burns"] as number)]);
});

test("half gone, all of it is ripe the turn after; broken, what still hangs there is ours", () => {
  const s = at(1, { hand: ["palm:60"], foes: [{ kind: "orchard", hull: 100 }], on: { a0: "f1" } }), half = end(s);
  expect(ship(half).hull).toBeLessThanOrEqual(ship(half).max / (n["half"] as number));
  expect(fruit(half).length).toBeGreaterThan(2);
  expect(taken(half)).toEqual(fruit(half).map((x) => x.id));

  const t = at(1, { hand: ["palm:200"], on: { a0: "f1" } }), was = fruit(t).map((x) => x.id), won = end(t);
  expect(won.over).toBe("won");
  expect(was.map((id) => won.things.find((x) => x.id === id)).map((x) => [x?.kind, x?.home !== null])).toEqual(was.map(() => ["crate", true]));
});
