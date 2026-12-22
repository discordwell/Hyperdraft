// A hand and what it holds are one to whoever plays, and no word on the board is cut.

import { expect, test } from "vitest";
import { effect, taken } from "../client/fight/drag.ts";
import { UNDER, pitch, whole } from "../client/fight/ink.ts";
import { rules } from "../client/fight/rules.ts";
import { learnt, line } from "../client/fight/teach.ts";
import { Seats } from "../client/fight/seats.ts";
import type { Fight, Hand, Move } from "../client/fight/seam.ts";
import { moveOf } from "../client/fight/seam.ts";
import { PARTS } from "../content/cards.ts";
import { door as makeDoor } from "../fight/door.ts";
import { keys, step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { BOOK, K, board } from "./board.ts";

const door = makeDoor(BOOK);

const moves = (s: State): Move[] => keys(K, s).flatMap((k) => moveOf(k) ?? []);
const pull = (s: State, id: string, to: string | null): string | undefined => taken(s as unknown as Fight, moves(s), id).moves.find((m) => m.to === to)?.key;
const does = (s: State, key: string): string => { const f = s as unknown as Fight, it = rules.tries(f, key); return effect(moveOf(key) as Move, f, it, rules.ends(it.state), rules); };

test("a hand that holds a container, brought to a ship, throws it, as the container does", () => {
  const s = board({ hand: ["sling", "palm"], foes: ["picket"], crates: 1, on: { a0: "c0" } });
  expect(pull(s, "a0", "f1")).toMatch(/^throw:c0:f1/);
  expect(pull(s, "c0", "f1")).toBe(pull(s, "a0", "f1"));
  expect(does(s, pull(s, "a0", "f1") as string)).toMatch(/^Throw: 36 to \d+$/);
  // Its own place is where it lets go, and the only one.
  expect(taken(s as unknown as Fight, moves(s), "a0").moves.filter((m) => m.verb === "drop").map((m) => m.to)).toEqual([null]);
  expect(does(s, "drop:a0")).toBe("Lets go");
});

test("an empty hand does what it does itself", () => {
  const s = board({ hand: ["palm"], foes: ["picket"] }), it = taken(s as unknown as Fight, moves(s), "a0");
  expect(it.id).toBe("a0");
  expect(it.moves.every((m) => m.who === "a0")).toBe(true);
  expect(does(s, "grab:a0:f1")).toMatch(/^Holds: 3 of \d+$/);
});

test("the words under a hand are whole sentences, for every part grown every way, with seven hands", () => {
  const wide = pitch(1728, 1, 7, false).words, lines = (text: string, px: number): string[] => {
    const out: string[] = [];
    let line = "";
    for (const w of text.split(" ")) { const more = line === "" ? w : `${line} ${w}`; if (more.length * px * 0.52 > wide && line !== "") { out.push(line); line = w; } else line = more; }
    return [...out, line];
  };
  for (const id of Object.keys(PARTS)) for (const way of [null, "own", "metal", "both"] as const) {
    const text = rules.words({} as Fight, { card: id, way } as unknown as Hand), it = whole(text, UNDER, lines), shown = it.lines.join(" ");
    if (shown === text) continue;
    const some = shown.slice(0, -2);
    expect(shown.endsWith(" …"), `${id} ${way}: ${shown}`).toBe(true);
    expect(text.startsWith(some) && /[.!?]$/.test(some), `${id} ${way}: ${shown}`).toBe(true);
  }
});

test("a hand whose act is put off to the next turn says so when it is pulled at", () => {
  const s = step(K, board({ hand: ["dogLead", "palm"], foes: ["usualChannels"] }), "grab:a0:f1").state;
  expect(taken(s as unknown as Fight, moves(s), "a0").moves).toEqual([]);
  expect(rules.refuses(s as unknown as Fight, "a0", "a0")).toEqual({ text: "It does that next turn. Use another hand.", light: ["a1"] });
  expect(rules.refuses(s as unknown as Fight, "a1", "a1")).toBeNull();
});

test("a hand that is full says what to do instead, and what it says can be done", () => {
  const no = (hand: readonly string[]) => { const s = board({ hand, foes: ["picket"], crates: 2, wounds: { 2: 5 }, on: { a0: "c1" } }); return { s, it: rules.refuses(s as unknown as Fight, "a0", "w2") }; };
  // Another hand is free: that one, and it can take hold of the wound.
  const two = no(["palm", "palm"]);
  expect(two.it).toEqual({ text: "This hand is full. Use an empty one.", light: ["a1"] });
  expect(keys(K, two.s)).toContain("grab:a1:w2");
  // None is: this one may let go, but it can take hold of nothing more this turn.
  const one = no(["palm"]);
  expect(one.it).toEqual({ text: "This hand is full. Let go, and a new hand comes next turn.", light: ["slota0"] });
  expect(keys(K, step(K, one.s, "drop:a0").state)).not.toContain("grab:a0:w2");
});

test("a hand that springs up in a turn comes at the end, and no other moves; without room they draw together", () => {
  const seats = new Seats(), five = ["a0", "a1", "a2", "a3", "a4"], where = (ids: readonly string[], room: number, turn = 1): number[] => { const it = seats.lay(ids, turn, (seat) => seat < room); return ids.map((id) => it.seat(id) - (it.among - 1) / 2); };
  const before = where(five, 6);
  expect(where([...five, "a5"], 6)).toEqual([...before, 3]);
  expect(where(["a0", "a2", "a3", "a4", "a5"], 6)).toEqual([-2, 0, 1, 2, 3]);
  expect(where([...five, "a5", "a6"], 6)).toEqual([-3, -2, -1, 0, 1, 2, 3]);
  expect(where(["a0", "a4"], 6, 2)).toEqual([-0.5, 0.5]);
});

test("a ship that calls somebody says so on its sign, in the turn before", () => {
  const signs: (string | null)[] = [];
  let s = board({ hand: ["palm"], foes: ["usualChannels"] });
  for (let turn = 0; turn < 3; turn++) { signs.push(rules.notice(s as unknown as Fight, (s as unknown as Fight).foes[0]!)); s = step(K, s, "end").state; if (s.foes.some((f) => f.kind === "clerk")) break; }
  expect(s.foes.map((f) => f.kind)).toContain("clerk");
  expect(signs.at(-1)).not.toBeNull();
});

test("a ship brought before the rib it fires at itself says so when its own shot passes it, and only then", () => {
  // The Dog Lead puts a ship before a rib that is not caught: that one goes on firing.
  const on = (hand: string, foe: object): State => board({ hand: [hand], foes: [{ kind: "picket", acts: [{ t: "shot", n: 6, rib: 2 }], ...foe }], on: { a0: "f1" }, turn: 3 });
  const led = on("dogLead", {}), key = keys(K, led).find((k) => k.startsWith("put:f1:2")) as string;
  expect(does(led, key)).toBe("Stands here. Its own shot passes it.");
  const to = step(K, led, key).state;
  expect(rules.ends(to as unknown as Fight).events.some((e) => e.t === "wound" && e.by === "f1" && e.rib === 2)).toBe(true);
  expect(rules.tell(to as unknown as Fight, "f1")?.now).toContain("Its own shot passes it.");
  // Before another rib, or caught and silent, there is nothing to say.
  expect(does(led, key.replace(":2", ":3"))).toBe("Stands here");
  expect(does(on("palm:9", { caught: true }), "put:f1:2")).toBe("Stands here");
});

test("a ship that is caught, by whatever means, is no longer said to want its ring filled", () => {
  const on = (more: object): Fight => board({ hand: ["palm:2"], foes: [{ kind: "boom", acts: [], ...more }], on: { a0: "f1" }, turn: 3 }) as unknown as Fight;
  for (const what of ["caught", "slips"]) learnt(what);
  expect(line(on({}), rules, null)?.text).toBe("Fill the ring to catch it.");
  expect(rules.caught(on({ caught: true }), on({ caught: true }).foes[0]!)).toBe(true);
  expect(line(on({ caught: true }), rules, null)?.text).not.toBe("Fill the ring to catch it.");
});

test("what is hers is counted as it is paid: a wreck in The Shy One twice", () => {
  const s = board({ hand: ["palm", "palm:9"], foes: [{ kind: "picket", hull: 3 }], things: [{ kind: "wreck", of: "boom", in: "a0" }], on: { a1: "f1" }, crates: 2, places: ["shyOne", "plain", "plain", "plain", "plain"], turn: 3 });
  const end = rules.ends(s as unknown as Fight).state, paid = door.result(end as unknown as State), keeps = rules.keeps(end);
  expect(end.over).toBe("won");
  const counted = keeps.reduce((n, id) => n + rules.pays(end, id), 0);
  expect(counted).toBe(paid.containers + paid.wrecks.length);
  expect(paid.wrecks.filter((w) => w.foe === "boom")).toHaveLength(2);
});
