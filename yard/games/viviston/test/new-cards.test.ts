// Breastbone, Cargo Vise and In Tow, and what a ship or a container is told of each bay before it is let go of: the traps that
// were found in them before they were made (asked for so, 2026-12-24).

import { describe, expect, it } from "vitest";
import { CARRIES, RESTS } from "../content/parts/found.ts";
import { seats, step } from "../fight/engine.ts";
import { NEVER, type State } from "../fight/types.ts";
import { fill } from "../rules/fill.ts";
import { ask, type Board, board, end, K, night, press } from "./board.ts";

const on = (b: Board): State => board({ turn: 2, crates: 3, deck: ["palm", "palm", "palm", "palm", "palm", "palm", "palm"], ...b });
const pull = (s: State, id = "f1"): number => { const f = ask(s), g = f.foe(id)!; return f.pullOf(g); };
const caught = (s: State, id = "f1"): boolean => { const f = ask(s), g = f.foe(id); return g !== undefined && f.caught(g); };
const arms = (s: State): readonly number[] => s.arms.filter((a) => a.on === "f1" || s.foes.every((f) => f.id !== "f1")).map((a) => a.grip);
const lost = (s: State, id = "f1"): number => s.foes.find((f) => f.id === id)!.hull - (night(s).foes.find((f) => f.id === id)?.hull ?? 0);
/** Each bay for this one, as the page has it: what is to be had there, and "loose" where a caught ship comes loose by it. */
const says = (s: State, id: string): readonly string[] => { const all = ["", "", "", "", ""]; for (const q of seats(K, s, id)) all[q.rib] = q.loose.length > 0 ? `loose ${q.loose.join(" ")}` : q.gains.map((g) => fill(g.text, g.n)).join(", ") || "stands"; return all; };

describe("Breastbone", () => {
  const middle = (hand: readonly string[], more: Partial<Board> = {}): State => press(on({ hand, foes: [{ pull: 8 }], on: Object.fromEntries(hand.map((_, i) => [`a${i}`, "f1"])), ...more }), "put:f1:2");

  it("leaves a pull that no grip reaches as it is: a Slick isn't caught, and Shears tear no half of it off", () => {
    const slick = (hand: string): State => press(on({ hand: ["dogLead", hand, "tinOpener+own"], foes: [{ kind: "greaser", hull: 80 }], on: { a0: "f1", a1: "c0" } }), "put:f1:2");
    expect(pull(slick("breastbone"))).toBeGreaterThanOrEqual(NEVER);
    expect(says(slick("breastbone"), "f1")).toEqual(["stands", "stands", "stands", "stands", "stands"]);
    const torn = (hand: string): number => press(slick(hand), "grab:a2:f1").foes[0]!.hull;
    expect(torn("breastbone")).toBe(torn("palm"));
  });
  it("halves once, however many hold, and Deep Keel has what is lost by the bare pull", () => {
    expect(pull(middle(["breastbone", "breastbone", "palm:8"]))).toBe(4);
    const s = middle(["breastbone+metal", "breastbone", "palm:8"]);
    expect([pull(s), ask(s).gripOn("f1")]).toEqual([4, 4 + 4 + 3 + 8]);
  });
  it("comes before what the ship itself says of its pull", () => {
    const s = press(on({ hand: ["dogLead", "breastbone"], foes: [{ kind: "usualChannels" }], on: { a0: "f1", a1: "c0" }, turn: 1 }), "put:f1:2");
    expect([s.foes[0]!.pull < NEVER, pull(s)]).toEqual([true, 99]);
  });
  it("is told before one lets go: half the pull in the middle, loose anywhere else, and loose by a container that comes there", () => {
    const s = end(middle(["breastbone", "palm:5"]));
    expect(says(s, "f1")).toEqual(["loose f1", "loose f1", "Pull 8 to 4", "loose f1", "loose f1"]);
    const two = press(on({ hand: ["breastbone", "palm:5", "palm"], foes: [{ pull: 8 }], on: { a0: "f1", a1: "f1", a2: "c0" } }), "put:f1:2", "end"), at = two.things.find((x) => x.id === "c0")!.rib;
    expect(says(two, "c0")[2]).toBe("loose f1");
    expect([caught(two), caught(press(two, "put:c0:2")), at]).toEqual([true, false, 0]);
  });
  // The bay asked for the whole pull before it gave half: the ship had to be caught first (2026-12-24).
  it("brings the ship it holds to the middle before that is caught, where half the pull does it; till then the ship strikes, and past itself", () => {
    const s = on({ hand: ["breastbone:3", "palm:1"], foes: [{ hull: 60, pull: 8, acts: [{ t: "shot", rib: 2, n: 7 }] }], on: { a0: "f1" } });
    expect(says(s, "f1")).toEqual(["", "", "Pull 8 to 4", "", ""]);
    const there = press(s, "put:f1:2"), both = press(there, "grab:a1:f1");
    expect([caught(there), night(there).wounds[2]!.n, lost(there)]).toEqual([false, 7, 3]);
    expect([caught(both), night(both).wounds[2]!.n, lost(both)]).toEqual([true, 0, 4]);
    expect(press(there, "drop:a0").foes[0]!.rib).toBeNull();
    const wide = on({ hand: ["breastbone+own:3"], foes: [{ pull: 8 }], on: { a0: "f1" } });
    expect(says(wide, "f1")).toEqual(["", "Pull 8 to 4", "Pull 8 to 4", "Pull 8 to 4", ""]);
  });
  it("has no middle bay with Fourth Gate aboard, and nothing says that it has", () => {
    const s = on({ hand: ["breastbone", "palm:8"], foes: [{ pull: 8 }], on: { a0: "f1", a1: "f1" }, people: ["warden"] });
    expect(says(s, "f1")).toEqual(["stands", "stands", "", "stands", "stands"]);
  });
});

describe("Cargo Vise", () => {
  /** The ship in front of the middle bay, and what else is there. */
  const jaws = (more: Partial<Board> = {}, card = "cargoVise:8", ...keys: string[]): State => press(on({ hand: [card, "palm", "palm"], foes: [{ pull: 4 }], on: { a0: "f1", a1: "c0", a2: "c1" }, ...more }), "put:f1:2", ...keys);

  it("has a container, a wreck and a missile as the turn ends, and at no squeeze besides: with Full Burn a prison ship was gone in a turn", () => {
    const s = jaws({}, "cargoVise:8", "put:c0:1", "put:c1:3");
    expect(lost(s)).toBe(8 + 7 + 7);
    const wreck = jaws({ things: [{ kind: "wreck", n: 9, in: "a1" }, { kind: "shell", n: 5, in: "a2" }], on: { a0: "f1" } });
    const [k, m] = [wreck.things.find((x) => x.kind === "wreck")!.id, wreck.things.find((x) => x.kind === "shell")!.id];
    expect(lost(press(wreck, `put:${k}:1`, `put:${m}:3`))).toBe(8 + 9 + 5);
    const now = press(jaws({ hand: ["cargoVise:8", "palm", "oneWithButtons"], on: { a0: "f1", a1: "c0" } }, "cargoVise:8", "put:c0:1"), "grab:a2:f1");
    expect(100 - now.foes[0]!.hull).toBe(8);
    const burn = press(jaws({ hand: ["cargoVise", "palm", "palm", "goodBoots+own"], foes: [{ pull: 3 }] }, "cargoVise", "put:c0:1", "put:c1:3"), "grab:a3:a0");
    expect(lost(burn)).toBe(3 + 7 + 7 + 2 + 1);
  });
  it("says so both ways round before one lets go", () => {
    const s = jaws({}, "cargoVise:8", "put:c0:1", "put:c1:3");
    expect(says(s, "f1")[2]).toBe("14 harder");
    expect(says(jaws(), "c0").map((q) => q.includes("7 harder"))).toEqual([false, true, false, true, false]);
  });
  it("Hull on Hull goes by the pull of a caught ship, and never by one that no grip reaches", () => {
    const two = (kind: "post" | "greaser"): State => press(on({ hand: ["cargoVise+metal:8", "dogLead"], foes: [{ pull: 4 }, { kind, acts: [], caught: true, ...(kind === "post" ? { pull: 6 } : {}) }], on: { a0: "f1", a1: "f2" } }), "put:f1:2", "put:f2:1");
    expect([lost(two("post")), lost(two("greaser"))]).toEqual([8 + 6, 8]);
  });
});

describe("In Tow", () => {
  const tow = (hand: readonly string[], more: Partial<Board> = {}): State => press(on({ hand, foes: [{ pull: 8 }], on: Object.fromEntries(hand.map((_, i) => [`a${i}`, "f1"])), ...more }), "put:f1:4");

  it("frees the hands on a ship that nothing catches while a container stands by her tail, and not the hand on that", () => {
    const at = (bay: number): State => press(on({ hand: ["inTow:5", "palm:8", "palm"], foes: ["sentence"], on: { a0: "f1", a1: "f1", a2: "c0" } }), `put:c0:${bay}`), s = at(4), then = end(s);
    expect([ask(at(3)).taken(), ask(s).taken(), caught(s)]).toEqual([3, 1, false]);
    expect([then.arms.length, ask(then).taken()]).toEqual([3 + 4, 5]);
  });
  it("frees none on another ship, wherever that stands", () => {
    expect(ask(tow(["palm:8", "palm", "inTow"], { on: { a0: "f1", a1: "f1", a2: "c0" } })).taken()).toBe(3);
  });
  it("says of the ship and of a container how many hands take no place, and that it is over with the turn", () => {
    const ship = (grip: number): string => says(on({ hand: ["palm:9", `inTow:${grip}`], foes: [{ pull: 8 }], on: { a0: "f1", a1: "f1" } }), "f1")[4]!;
    expect([ship(1), ship(2)]).toEqual(["Over before new hands come", "2 hands take no place: 5 free"]);
    const crate = (n: number): readonly string[] => says(on({ hand: ["palm", "inTow:5"], foes: [{ pull: 20, acts: [{ t: "shot", n, rib: 4 }] }], on: { a0: "c0", a1: "f1" } }), "c0");
    expect([crate(0)[3], crate(0)[4], crate(99)[4]]).toEqual(["stands", "1 hand takes no place: 4 free", "Over before new hands come"]);
  });
  it("comes to no ship any more beside Perch, which rests", () => {
    expect(RESTS).toContain("hatStand");
    expect(Object.entries(CARRIES).filter(([, row]) => row.includes("inTow")).map(([foe]) => foe).sort()).toEqual(["boom", "properDistance", "tagalong"]);
  });
});

describe("Keelhaul", () => {
  /** On a ship set down at the head, everything else already in place. */
  const at = (hand: readonly string[], more: Partial<Board> = {}, ...keys: string[]): State => press(on({ hand, foes: [{ pull: 4 }], on: Object.fromEntries(hand.map((_, i) => [`a${i}`, "f1"])), ...more }), "put:f1:0", ...keys);
  const hull = (s: State): number => s.foes[0]!.hull;

  it("drags once a turn, two of them once each: a further way that turn only sets the ship down", () => {
    const s = at(["keelhaul:12", "palm:12"], { foes: [{ pull: 4, hull: 400 }] }, "put:f1:4"), back = press(s, "put:f1:0");
    expect([hull(s), hull(back), arms(back)]).toEqual([400 - 24 - 22 - 20 - 18, hull(s), arms(s)]);
    // Two of them each do it once.
    const two = at(["keelhaul:12", "keelhaul:12"], { foes: [{ pull: 4, hull: 400 }] }, "put:f1:4", "put:f1:0");
    expect([hull(two), hull(press(two, "put:f1:4"))]).toEqual([400 - 24 - 22 - 20 - 18 - 16 - 14 - 12 - 10, hull(two)]);
    // Next turn it does it again.
    expect(hull(press(end(s), "put:f1:0"))).toBeLessThan(hull(end(s)));
    const own = at(["keelhaul+own:12", "palm:12"], { foes: [{ pull: 4, hull: 400 }] }, "put:f1:4", "put:f1:0");
    expect(hull(own)).toBe(400 - 24 - 22 - 20 - 18 - 16 - 14 - 12 - 10);
    expect(hull(press(own, "put:f1:4"))).toBe(hull(own));
  });
  it("squeezes at each bay by what stands beside that, and rams at the head", () => {
    const s = press(on({ hand: ["keelhaul:9", "cargoVise:9", "palm", "palm"], foes: [{ pull: 4 }], crates: 2, on: { a0: "f1", a1: "f1", a2: "c0", a3: "c1" } }), "put:f1:0", "put:c0:2", "put:c1:3"), then = press(s, "put:f1:4");
    // Beside the second bay stands one container, beside the third, fourth and fifth one each.
    expect(hull(s) - hull(then)).toBe(18 + 16 + 14 + 12 + 4 * 7);
    expect(then.things.map((x) => [x.rib, x.n])).toEqual([[2, 7], [3, 7]]);
    const ram = press(on({ hand: ["keelhaul:9", "deadAhead:9"], foes: [{ pull: 4 }], crates: 3, on: { a0: "f1", a1: "f1" } }), "put:f1:1"), hit = step(K, ram, "put:f1:0"), hurts = (hit.events as readonly { readonly t: string; readonly n?: number; readonly by?: string }[]).filter((e) => e.t === "hurt");
    expect(hurts.map((e) => [e.n, e.by === "ram"])).toEqual([[18, false], [3, true]]);
  });
  it("goes the whole way whatever the grip, comes loose only at its end, and what stood there stays", () => {
    const s = press(on({ hand: ["keelhaul:3", "palm:2", "palm"], foes: [{ pull: 4 }], crates: 1, on: { a0: "f1", a1: "f1", a2: "c0" } }), "put:f1:0", "put:c0:4"), hit = step(K, s, "put:f1:4"), then = hit.state;
    // 5, 3, 1 and nothing: a hand with no grip left lies on it to the end.
    expect([hull(then), caught(then), then.foes[0]!.rib, then.things[0]!.rib]).toEqual([100 - 5 - 3 - 1, false, null, 4]);
    const said = (hit.events as readonly { readonly t: string }[]).map((e) => e.t).filter((t) => t === "haul" || t === "slip" || t === "hurt");
    expect(said).toEqual(["haul", "hurt", "haul", "hurt", "haul", "hurt", "haul", "slip", "slip"]);
    expect(says(s, "f1")).toEqual(["stands", "loose f1", "loose f1", "loose f1", "loose f1"]);
  });
  it("ends when the ship breaks, and nobody squeezes what is no longer there", () => {
    const s = at(["keelhaul:12", "palm:12"], { foes: [{ pull: 4, hull: 30 }, { hull: 50 }] }, "put:f1:4");
    expect([s.foes.map((f) => [f.id, f.hull]), arms(s)]).toEqual([[["f2", 50]], [11, 11]]);
  });
  it("drags all the way what no grip can catch, where a hand lets it stand all the same", () => {
    const s = press(on({ hand: ["dogLead:3", "keelhaul:3"], foes: [{ pull: NEVER }], on: { a0: "f1", a1: "f1" } }), "put:f1:0", "put:f1:4");
    expect([s.foes[0]!.rib, hull(s), arms(s)]).toEqual([null, 100 - 6 - 4 - 2, []]);
    const far = press(on({ hand: ["dogLead:5", "keelhaul:3"], foes: [{ pull: NEVER }], on: { a0: "f1", a1: "f1" } }), "put:f1:0", "put:f1:4");
    expect([far.foes[0]!.rib, hull(far), arms(far)]).toEqual([4, 100 - 8 - 6 - 4 - 2, [1]]);
  });
  it("Scraped: what stands on the way hits it and stays, also at the last bay, where it then makes room", () => {
    const s = press(on({ hand: ["keelhaul+metal:9", "palm:9", "palm", "palm"], foes: [{ pull: 4 }], crates: 2, on: { a0: "f1", a1: "f1", a2: "c0", a3: "c1" } }), "put:f1:0", "put:c0:1", "put:c1:2"), then = press(s, "put:f1:2");
    expect([hull(s) - hull(then), then.things.map((x) => [x.rib, x.n])]).toEqual([18 + 16 + 14, [[1, 7], [0, 7]]]);
  });
});
