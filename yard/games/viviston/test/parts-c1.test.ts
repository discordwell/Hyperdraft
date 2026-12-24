// The taken commons and uncommons: what a player sees each of them do, and each of its two ways.

import { describe, expect, it } from "vitest";
import { allowed, ask, type Board, board as lay, events, K, night, press as does, stowKey } from "./board.ts";
import * as TAKEN from "../content/parts/taken.ts";
import { resultOf } from "../fight/door.ts";
import { keys, step } from "../fight/engine.ts";
import type { State, ThingKind } from "../fight/types.ts";

type Shot = { readonly t?: string; readonly rib: number; readonly n: number };
type Post = { readonly hull?: number; readonly pull?: number; readonly shots?: readonly Shot[]; readonly kind?: string };
/** Foes that stand there and shoot so every turn, one of them if nothing is said; and what drifts. */
const board = ({ foes = [{}], drift = [], ...o }: Omit<Board, "foes" | "things"> & { readonly foes?: readonly Post[]; readonly drift?: readonly (readonly [ThingKind, number])[] }): State =>
  lay({ ...o, foes: foes.map(({ shots = [], ...f }) => ({ ...f, acts: shots.map((x) => ({ t: "shot", ...x })) })), things: drift.map(([kind, n]) => ({ kind, n })) });
/** Does these one after another; each must be allowed. The end of a turn is what the page foretold. */
const press = (s: State, ...keys: readonly string[]): State => keys.reduce((at, key) => {
  if (key !== "end") return does(at, key);
  const [said, is] = [night(at), step(K, at, key).state];
  expect([said.blood, said.over, said.foes.map((f) => [f.id, f.hull])]).toEqual([is.blood, is.over, is.foes.map((f) => [f.id, f.hull])]);
  return is;
}, s);
const end = (s: State): State => press(s, "end");
const hullOf = (s: State): number | undefined => hulls(s)[0];
const hulls = (s: State): number[] => s.foes.map((f) => f.hull);
const arm = (s: State, id: string): State["arms"][number] => { const a = s.arms.find((x) => x.id === id); if (!a) throw new Error(`${id} is not in play`); return a; };
const inPlay = (s: State, id: string): boolean => s.arms.some((a) => a.id === id);
/** What this hand holds, as a thing. */
const inHand = (s: State, id: string): State["things"][number] | undefined => s.things.find((x) => x.id === arm(s, id).on);
const drifts = (s: State): State["things"] => s.things.filter((x) => x.left !== null);
const wound = (s: State, rib: number): number => s.wounds[rib]?.n ?? 0;
const shot = (rib: number, n: number): Shot => ({ rib, n });

describe("taken commons", () => {
  it("Reading Lamp: every shot comes to the rib where what it holds stands", () => {
    const s = press(board({ hand: ["readingLamp"], crates: 1, foes: [{ shots: [shot(3, 3), shot(4, 2)] }] }), "grab:a0:c0", "end");
    expect(inHand(s, "a0")?.n).toBe(2);
    expect(s.wounds.map((w) => w.n)).toEqual([0, 0, 0, 0, 0]);
  });
  it("Reading Lamp: on a hand, it lights what that hand holds; on nothing that stands, nothing", () => {
    const s = board({ hand: ["readingLamp", "palm"], wounds: { 1: 9 }, foes: [{ shots: [shot(3, 4)] }] });
    expect(wound(press(s, "grab:a1:w1", "grab:a0:a1", "end"), 1)).toBe(9 - 3 + 4);
    expect(wound(press(s, "grab:a0:f1", "end"), 3)).toBe(4);
  });
  it("Reading Lamp: of two, the one that grabbed first has the light", () => {
    const s = board({ hand: ["readingLamp:2", "readingLamp:2"], wounds: { 1: 20, 2: 20 }, foes: [{ shots: [shot(4, 5)] }] });
    expect(press(s, "grab:a1:w2", "grab:a0:w1", "end").wounds.map((w) => w.n)).toEqual([0, 18, 23, 0, 0]);
  });
  it("Reading Lamp, Left On: the light stays there until a Lamp holds something else", () => {
    let s = press(board({ hand: ["readingLamp+own", "readingLamp"], wounds: { 1: 4, 2: 9 }, foes: [{ shots: [shot(4, 5)] }] }), "grab:a0:w1", "drop:a0", "end");
    expect(s.wounds.map((w) => w.n)).toEqual([0, 9, 9, 0, 0]);
    s = press(s, "end");
    expect(wound(s, 1)).toBe(14);
    s = press(s, "grab:a1:w2", "drop:a1", "end");
    expect(wound(s, 4)).toBe(5);
  });
  it("Reading Lamp, Glare: whoever shoots there is hurt first, for each shot; broken by it, it does not fire", () => {
    const s = press(board({ hand: ["readingLamp+metal:2"], crates: 1, foes: [{ shots: [shot(3, 1), shot(4, 1)] }, { hull: 4, shots: [shot(2, 5)] }] }), "grab:a0:c0", "end");
    expect(hulls(s)).toEqual([100 - 2 * Number(TAKEN.readingLamp.n.glare)]);
    expect(inHand(s, "a0")?.n).toBe(5);
  });

  it("Hostage Line: the ship it holds stands in front of a rib uncaught, and acts; its own blows pass it, the others' hurt it twice as much", () => {
    const s = press(board({ hand: ["dogLead"], foes: [{ shots: [shot(2, 10), shot(0, 1)] }, { shots: [shot(2, 5)] }] }), "grab:a0:f1", "put:f1:2", "end");
    expect(hulls(s)).toEqual([100 - TAKEN.dogLead.grip - 2 * 5, 100]);
    expect(s.wounds.map((w) => w.n)).toEqual([1, 0, 10, 0, 0]);
  });
  it("Hostage Line: the last ship is hurt once, not twice, by a shutter of its own; another ship there is hurt twice", () => {
    const lost = (kind: string): number => {
      const b = board({ hand: ["dogLead"], foes: [{ kind }, { kind: "station" }] });
      // The shutter is open, and strikes the third rib.
      const open = { ...b, foes: b.foes.map((f) => (f.id === "f2" ? { ...f, acts: [{ t: "shot", rib: 2, n: 5 }] } : { ...f, memo: { ...f.memo, lit: "f2" } })) };
      const s = press(open, "grab:a0:f1", "put:f1:2");
      return hulls(s)[0]! - hulls(end(s))[0]!;
    };
    expect(lost("post") - lost("everythingInItsPlace")).toBe(5);
  });
  it("Dog Lead and Reading Lamp: alone, a foe does not sink itself; a Front Door and a Gong on it are not hit by its own shot", () => {
    const on = { a0: "f1", a1: "f1", a2: "f1", a3: "f1" };
    const s = press(board({ hand: ["dogLead:3", "readingLamp:2", "frontDoor:3", "dinnerGong:3"], on, foes: [{ shots: [shot(0, 7), shot(1, 7)] }] }), "put:f1:2", "end");
    expect(hulls(s)).toEqual([100 - 3 - 2 - 3 - 3]);
    expect(s.wounds.map((w) => w.n)).toEqual([0, 0, 14, 0, 0]);
    expect(arm(s, "a2").grip).toBe(2);
  });
  it("Hostage Line, Wide Line: it stands before the ribs on both sides, where nothing else does", () => {
    const s = press(board({ hand: ["dogLead+own:3", "palm"], crates: 1, foes: [{}, { shots: [shot(0, 2), shot(1, 4), shot(2, 5), shot(3, 6)] }] }), "grab:a0:f1", "put:f1:1", "grab:a1:c0", "end");
    expect(hulls(s)[0]).toBe(100 - 3 - 2 * 4 - 2 * 5);
    expect(inHand(s, "a1")?.n).toBe(5);
    expect(s.wounds.map((w) => w.n)).toEqual([0, 0, 0, 6, 0]);
  });
  it("Hostage Line, Tightening Line: each hit on that ship is 2 grip; what is squeezed out of it is not a hit", () => {
    let s = press(board({ hand: ["dogLead+metal:4", "sling", "palm"], crates: 1, foes: [{}, { shots: [shot(2, 5)] }] }), "grab:a0:f1", "grab:a2:f1", "grab:a1:c0", "throw:c0:f1");
    expect(arm(s, "a0").grip).toBe(4 + 2);
    s = press(s, "put:f1:2", "end");
    expect(arm(s, "a0").grip).toBe(4 + 2 + 2 - 1);
  });

  it("Coat Hooks: whatever its pull the foe is caught, for one turn, though a hand holds the Hooks", () => {
    let s = press(board({ hand: ["coatHooks", "palm"], foes: [{ shots: [shot(2, 9)] }] }), "grab:a0:f1", "grab:a1:a0");
    expect(inPlay(night(s), "a0")).toBe(false);
    s = end(s);
    expect(wound(s, 2)).toBe(0);
    expect(hulls(s)).toEqual([99]);
    s = end(s);
    expect(wound(s, 2)).toBe(9);
  });
  it("Coat Hooks slip though nobody tires", () => {
    const s = night(press(board({ hand: ["coatHooks", "teaUrn"], crates: 1 }), "grab:a0:f1", "grab:a1:c0"));
    expect(inPlay(s, "a0")).toBe(false);
    expect(arm(s, "a1").grip).toBe(3);
  });
  it("Coat Hooks, Row of Pegs: it hangs up the next one, round and round; with no other, it slips for good", () => {
    let s = press(board({ hand: ["coatHooks+own:1"], foes: [{ shots: [shot(0, 3)] }, { shots: [shot(1, 3)] }] }), "grab:a0:f1", "end");
    expect(arm(s, "a0").on).toBe("f2");
    expect(s.wounds.map((w) => w.n)).toEqual([0, 3, 0, 0, 0]);
    s = end(s);
    expect(arm(s, "a0").on).toBe("f1");
    expect(s.wounds.map((w) => w.n)).toEqual([3, 3, 0, 0, 0]);
    expect(hulls(s)).toEqual([99, 99]);
    s = press(board({ hand: ["coatHooks+own:1"], foes: [{ shots: [shot(2, 3)] }] }), "grab:a0:f1");
    expect(inPlay(night(s), "a0")).toBe(false);
    s = press(s, "end", "end");
    expect(hulls(s)).toEqual([99]);
    expect(wound(s, 2)).toBe(3);
  });
  // A slip by itself is no price: a fresh hand comes for it (2026-12-23).
  it("Coat Hooks: each slip costs a new hand, but not one that goes on to the next ship, and not letting go", () => {
    const deck = Array.from({ length: 12 }, () => "palm"), come = (card: string, foes: number, drop = false) => end(press(board({ hand: [card], deck, foes: Array.from({ length: foes }, () => ({ shots: [] })) }), "grab:a0:f1", ...(drop ? ["drop:a0"] : []))).arms.length;
    expect([come("palm", 1), come("coatHooks", 1), come("coatHooks+metal", 2), come("coatHooks", 1, true)]).toEqual([5, 4, 4, 5]);
    expect([come("coatHooks+own", 1), come("coatHooks+own", 2), come("coatHooks+both", 2)]).toEqual([4, 5, 5]);
  });
  it("Coat Hooks, Barbed: a foe it lets go of bleeds, more each time", () => {
    let s = press(board({ hand: ["coatHooks+metal"] }), "grab:a0:f1", "drop:a0", "end");
    expect(hulls(s)).toEqual([95]);
    s = press(s, "grab:a0:f1", "end", "end");
    expect(hulls(s)).toEqual([95 - 1 - 10]);
  });

  it("Station Keeper: what it lets go of goes on standing, takes hits, and does not drift away", () => {
    let s = press(board({ hand: ["doorstop", "palm"], crates: 1, foes: [{ shots: [shot(0, 2)] }] }), "grab:a0:c0", "drop:a0", "end", "end", "end");
    expect(wound(s, 0)).toBe(0);
    expect(s.things.map((x) => [x.n, x.rib, x.stands])).toEqual([[1, 0, true]]);
    s = end(s);
    expect(wound(s, 0)).toBe(1);
    expect(s.things).toEqual([]);
  });
  it("Station Keeper: a thing that stood nowhere stands at a bare rib; what is thrown or passed does not stay", () => {
    const s = board({ hand: ["doorstop", "palm"], drift: [["wreck", 6]] });
    const k = s.things[0]?.id ?? "";
    expect(press(s, `grab:a0:${k}`, "drop:a0").things[0]).toMatchObject({ stands: true, rib: 0 });
    expect(press(s, `grab:a0:${k}`, `pass:a1:${k}:a0`).things[0]).toMatchObject({ stands: false });
  });
  it("Station Keeper: what stands so pays when the fight ends", () => {
    const s = board({ hand: ["doorstop"], drift: [["wreck", 6]] });
    expect(press(s, `grab:a0:${s.things[0]?.id}`, "drop:a0").things[0]?.memo["pays"]).toBe(1);
  });
  it("Station Keeper: once a turn it can act again when it has let go of one, and not of a ship", () => {
    const s = press(board({ hand: ["doorstop"], crates: 3 }), "grab:a0:c0", "drop:a0", "grab:a0:c1");
    expect(inHand(s, "a0")?.id).toBe("c1");
    expect(allowed(press(s, "drop:a0"), "grab:a0:c2")).toBe(false);
    expect(allowed(press(s, "end", "drop:a0"), "grab:a0:c2")).toBe(true);
    expect(allowed(press(board({ hand: ["doorstop"], crates: 1 }), "grab:a0:f1", "end", "drop:a0"), "grab:a0:c0")).toBe(false);
  });
  it("Station Keeper, Recovered: a container that breaks where it was left is on her back again, whole; in a hand it is not", () => {
    const at = (way: string, ...more: string[]): State => press(board({ hand: [`doorstop${way}`, "palm"], crates: 1, foes: [{ shots: [shot(0, 9)] }] }), "grab:a0:c0", "drop:a0", ...more, "end");
    expect(at("").things).toEqual([]);
    expect(at("+own").things.map((x) => [x.kind, x.n, x.home !== null])).toEqual([["crate", 7, true]]);
    expect(wound(at("+own"), 0)).toBe(2);
    expect(at("+own", "grab:a1:c0").things).toEqual([]);
  });
  it("Station Keeper, Sealed Off: the wound behind it does not bleed while no hand is on it", () => {
    const s = board({ hand: ["doorstop+metal", "palm"], crates: 1, wounds: { 0: 8 } });
    expect(end(press(s, "grab:a0:c0")).blood).toBe(62);
    expect(end(press(s, "grab:a0:c0", "drop:a0")).blood).toBe(70);
    expect(end(press(s, "grab:a0:c0", "drop:a0", "grab:a1:c0")).blood).toBe(62);
  });

  it("Ram Plate: the first blow each turn on what it holds harms nothing, and its next throw is harder by it", () => {
    const s = press(board({ hand: ["frontDoor"], crates: 1, foes: [{ shots: [shot(0, 30), shot(0, 4)] }] }), "grab:a0:c0", "end");
    expect([inHand(s, "a0")?.n, wound(s, 0), arm(s, "a0").grip]).toEqual([3, 0, TAKEN.frontDoor.grip - 1]);
    const thrown = press(s, "throw:c0:f1");
    expect(hullOf(thrown)).toBe(100 - 3 - 30);
  });
  it("Ram Plate: what it stopped adds up until it throws, and then it is gone", () => {
    const s = press(board({ hand: ["frontDoor"], crates: 2, foes: [{ shots: [shot(0, 8)] }] }), "grab:a0:c0", "end", "end", "throw:c0:f1");
    expect([hullOf(s), arm(s, "a0").memo["ram"]]).toEqual([100 - 7 - 16, 0]);
  });
  it("Ram Plate, Thicker Plate: the second blow, too", () => {
    const s = press(board({ hand: ["frontDoor+own"], crates: 1, foes: [{ shots: [shot(0, 9), shot(0, 5), shot(0, 2)] }] }), "grab:a0:c0", "end");
    expect(inHand(s, "a0")?.n).toBe(7 - 2);
    expect(hullOf(press(s, "throw:c0:f1"))).toBe(100 - 5 - 14);
  });
  it("Ram Plate, Shared Load: the next throw of any hand is harder by it, once", () => {
    const s = press(board({ hand: ["frontDoor+metal", "sling", "sling"], crates: 3, foes: [{ shots: [shot(0, 20)] }] }), "grab:a0:c0", "end", "grab:a1:c1", "throw:c1:f1");
    expect(hullOf(s)).toBe(100 - 7 - 20);
    expect(hullOf(press(s, "throw:c0:f1"))).toBe(100 - 27 - 7);
  });

  it("Ram Head: hits for its grip, holds nothing, and is done", () => {
    const s = board({ hand: ["bootScraper:7", "palm"], crates: 1 });
    expect(allowed(s, "grab:a0:f1") || allowed(s, "grab:a0:c0")).toBe(false);
    const t = press(s, "strike:a0:f1");
    expect(hulls(t)).toEqual([93]);
    expect(allowed(t, "strike:a0:f1")).toBe(false);
  });
  // It went by the other ships that were caught, and against one ship alone there were none (asked for so, 2026-12-24).
  it("Ram Head: harder by the grip of every hand that holds, whatever it holds, and by none that is empty", () => {
    const s = board({ hand: ["bootScraper:7", "palm:3", "palm:4", "palm:5"], crates: 1, wounds: { 2: 9 }, foes: [{}, {}] });
    const hits = (...before: string[]): number => 100 - (hulls(press(s, ...before, "strike:a0:f1"))[0] ?? 0);
    expect([hits(), hits("grab:a1:f1"), hits("grab:a1:f2"), hits("grab:a1:f2", "grab:a2:c0"), hits("grab:a1:f2", "grab:a2:c0", "grab:a3:w2")]).toEqual([7, 10, 10, 14, 19]);
  });
  it("Boot Scraper, grown its own way: the wreck is in a cubicle, whoever held the foe, or drifts with none free", () => {
    const at = (o: object) => press(board({ hand: ["bootScraper+own", "palm"], foes: [{ hull: 7 }, {}], ...o }), "grab:a1:f1", "strike:a0:f1"), s = at({});
    expect(s.things).toMatchObject([{ kind: "wreck", left: null }]);
    expect([s.things[0]?.home === null, arm(s, "a1").on]).toEqual([false, null]);
    expect(at({ cubicles: [0], crates: 1 }).things.find((x) => x.kind === "wreck")?.home).toBe(null);
  });
  it("Boot Scraper, Both Boots: what is over goes on, each foe once", () => {
    expect(hulls(press(board({ hand: ["bootScraper+metal:7"], foes: [{ hull: 2 }, { hull: 1 }, {}] }), "strike:a0:f1"))).toEqual([96]);
    expect(hulls(press(board({ hand: ["bootScraper+metal:7"], foes: [{}, { hull: 2 }] }), "strike:a0:f2"))).toEqual([95]);
    // The hands on the first have let go by then, and what they added goes on all the same.
    expect(hulls(press(board({ hand: ["bootScraper+metal:7", "palm:3"], foes: [{ hull: 2 }, {}] }), "grab:a1:f1", "strike:a0:f1"))).toEqual([100 - 7 - 3 + 2]);
  });

  it("Letterbox: takes a shot out of the foe's plan and has it as a shell; not from a caught foe", () => {
    const s = board({ hand: ["letterbox", "greatArm"], foes: [{ pull: 7, shots: [shot(2, 9), shot(3, 4)] }] });
    const t = press(s, "grab:a0:xf1.0");
    expect(inHand(t, "a0")).toMatchObject({ kind: "shell", n: 9 });
    expect(end(t).wounds.map((w) => w.n)).toEqual([0, 0, 0, 4, 0]);
    expect(allowed(press(s, "grab:a1:f1"), "grab:a0:xf1.0")).toBe(false);
  });
  it.each(["", "+own", "+metal", "+both"])("Letterbox%s: once a fight, however often it is drawn, and each for itself", (way) => {
    const s = press(board({ hand: [`letterbox${way}`, `letterbox${way}`], foes: [{ shots: [shot(2, 9), shot(3, 4)] }] }), "grab:a0:xf1.0");
    // Second Post has taken all there were.
    expect(allowed(s, "grab:a1:xf1.0")).toBe(way !== "+own" && way !== "+both");
    const next = press(s, "end", "throw:s2:f1", "end", "end");
    const by = next.arms.filter((a) => a.card === "letterbox" && a.on === null);
    expect(by.map((a) => allowed(next, `grab:${a.id}:xf1.0`)).sort()).toEqual([false, true]);
  });
  it("Letterbox, Second Post: all the shots of that foe, as one", () => {
    const s = press(board({ hand: ["letterbox+own"], foes: [{ shots: [shot(2, 9), shot(3, 4), { t: "lob", rib: 1, n: 5 }] }] }), "grab:a0:xf1.1");
    expect(inHand(s, "a0")?.n).toBe(13);
    expect(s.foes[0]?.acts.map((x) => x.t)).toEqual(["lob"]);
  });
  it("Letterbox, Return to Sender: back at once", () => {
    const s = board({ hand: ["letterbox+metal", "letterbox"], crates: 1, foes: [{ shots: [shot(2, 9)] }] });
    expect(hulls(press(s, "grab:a0:xf1.0", `throw:${"s2"}:f1`))).toEqual([91]);
    expect(allowed(press(s, "grab:a1:xf1.0"), "throw:s2:f1")).toBe(false);
    expect(allowed(press(s, "grab:a0:c0"), "throw:c0:f1")).toBe(false);
  });

  const more = Number(TAKEN.looseOne.n["more"]);
  // It struck for the same small number whichever hand let go (asked for so, 2026-12-24).
  it("Parting Blow: while it holds, a hand that lets go or throws strikes the ship with the least hull for the grip it had left", () => {
    const s = press(board({ hand: ["sorryGun", "palm:3", "greatArm:7"], crates: 3, foes: [{}, { hull: 50 }] }), "grab:a1:c0", "grab:a2:c1");
    expect(hulls(press(s, "drop:a1"))).toEqual([100, 50]);
    const t = press(s, "grab:a0:c2", "drop:a1");
    expect(hulls(t)).toEqual([100, 50 - 3]);
    expect(hulls(press(t, "drop:a2"))).toEqual([100, 50 - 3 - 7]);
    expect(hulls(press(t, "drop:a0"))).toEqual([100, 47]);
    const thrown = press(board({ hand: ["sorryGun", "sling:2"], crates: 2, foes: [{}, { hull: 50 }] }), "grab:a0:c0", "grab:a1:c1", "throw:c1:f1");
    expect(hulls(thrown)).toEqual([100 - 7, 50 - 2]);
  });
  it("Parting Blow: a hand that has tired strikes for less, and one that slips has no grip left and strikes nobody", () => {
    const s = board({ hand: ["sorryGun:4", "palm:2"], crates: 2, on: { a0: "c0", a1: "c1" }, foes: [{ shots: [] }] }), tired = press(s, "end");
    expect(hulls(press(tired, "drop:a1"))).toEqual([100 - 1]);
    expect(hulls(press(tired, "end"))).toEqual([100]);
  });
  it("Parting Blow: what lends that hand grip goes into the blow", () => {
    const s = board({ hand: ["sorryGun", "goodRiddance:1", "palm:3", "palm:3"], crates: 4, on: { a0: "c0", a1: "c1", a2: "c2", a3: "c3" } });
    expect(hulls(press(s, "drop:a2", "drop:a3"))).toEqual([100 - 3 - 3]);
    expect(hulls(press(s, "drop:a2", "drop:a3", "drop:a1"))).toEqual([100 - 3 - 3 - (1 + 6)]);
  });
  it("Parting Blow, Running Hot: 2 harder each further time in the turn, and from the start next turn", () => {
    const s = press(board({ hand: ["sorryGun+own", "palm:3", "palm:3", "palm:3"], crates: 4 }), "grab:a0:c0", "grab:a1:c1", "grab:a2:c2", "grab:a3:c3", "drop:a1", "drop:a2");
    expect(hulls(s)).toEqual([100 - 3 - 5]);
    expect(hulls(press(s, "end", "drop:a3"))).toEqual([92 - 2]);
  });
  it("Parting Blow, Left Loaded: from among the spent as well", () => {
    const s = board({ hand: ["palm:3", "greatArm:7"], gone: ["sorryGun+metal"], crates: 2 });
    expect(hulls(press(s, "grab:a0:c0", "drop:a0", "grab:a1:c1", "drop:a1"))).toEqual([100 - 3 - 7]);
  });

  // It hit for the same small number however many were there (asked for so, 2026-12-24).
  it("Twin Lance: each time another hand grabs a ship it hits that ship, for more by each hand that was on it already", () => {
    const s = board({ hand: ["looseOne", "palm", "palm", "palm"], crates: 1, foes: [{}, {}] });
    expect(hulls(press(s, "grab:a1:f1"))).toEqual([100 - 2, 100]);
    expect(hulls(press(s, "grab:a1:f1", "grab:a2:f1", "grab:a3:f1"))).toEqual([100 - 2 - (2 + more) - (2 + 2 * more), 100]);
    expect(hulls(press(s, "grab:a1:f1", "grab:a2:f2"))).toEqual([98, 98]);
    expect(hulls(press(s, "grab:a1:c0"))).toEqual([100, 100]);
  });
  it("Twin Lance: it is a hand on that ship itself, and a grab of its own is none of another's", () => {
    const s = board({ hand: ["looseOne", "palm"], foes: [{}] });
    expect(hulls(press(s, "grab:a0:f1"))).toEqual([100]);
    expect(hulls(press(s, "grab:a0:f1", "grab:a1:f1"))).toEqual([100 - (2 + more)]);
  });
  it("Twin Lance: once it has let go it does nothing more that turn", () => {
    expect(hulls(press(board({ hand: ["looseOne", "palm"], on: { a0: "f1" } }), "drop:a0", "grab:a1:f1"))).toEqual([100]);
  });
  it("Twin Lance, Half Release: harder by half of what it holds, and keeps it", () => {
    const s = press(board({ hand: ["looseOne+own", "palm"], crates: 1 }), "grab:a0:c0", "grab:a1:f1");
    expect(hulls(s)).toEqual([100 - 2 - 3]);
    expect(inHand(s, "a0")?.n).toBe(7);
  });
  it("Twin Lance, Answers Blows: each ship that strikes is hit first; broken by it, it does not strike", () => {
    const s = press(board({ hand: ["looseOne+metal"], crates: 1, foes: [{ hull: 2, shots: [shot(3, 9)] }, { shots: [shot(4, 2), shot(4, 1)] }] }), "grab:a0:c0", "end");
    expect(hulls(s)).toEqual([100 - 2 * 2]);
    expect(s.wounds.map((w) => w.n)).toEqual([0, 0, 0, 0, 3]);
    // Every hand on a ship makes the answer to its blow harder.
    const on = (hands: readonly string[]): number => hulls(press(board({ hand: ["looseOne+metal", ...hands], crates: 1, foes: [{ shots: [shot(3, 9)] }], on: { a0: "c0", a1: "f1", a2: "f1" } }), "end"))[0] as number;
    expect([on(["palm:1"]), on(["palm:1", "palm:1"])]).toEqual([100 - 1 - (2 + more), 100 - 2 - (2 + 2 * more)]);
  });

  it("Heavy Lid: the foe it holds does not fire its biggest shot", () => {
    const s = press(board({ hand: ["kettleLid"], foes: [{ shots: [shot(1, 4), shot(2, 9), shot(3, 9)] }, { shots: [shot(4, 5)] }] }), "grab:a0:f1", "end");
    expect(s.wounds.map((w) => w.n)).toEqual([0, 4, 0, 9, 5]);
  });
  it("Heavy Lid, Every Lid: nor does any of the same name", () => {
    const s = press(board({ hand: ["kettleLid+own"], foes: [{ shots: [shot(1, 4)] }, { shots: [shot(4, 5), shot(0, 1)] }, { kind: "picket", shots: [shot(2, 3)] }] }), "grab:a0:f1", "end");
    expect(s.wounds.map((w) => w.n)).toEqual([1, 0, 3, 0, 0]);
  });
  it("Heavy Lid, Pressure: let go, that foe has all of it", () => {
    const s = press(board({ hand: ["kettleLid+metal"], foes: [{ shots: [shot(1, 14), shot(2, 1)] }] }), "grab:a0:f1", "end");
    expect(hulls(s)).toEqual([98]);
    expect(hulls(press(s, "drop:a0"))).toEqual([84]);
    expect(hulls(end(s))).toEqual([98 - 1 - 28]);
  });

  it("Cold Hands: do not tire, cannot be opened, do not throw; another hand on it may", () => {
    const s = press(board({ hand: ["coldHands", "palm"], crates: 1 }), "grab:a0:c0", "end", "end", "end");
    expect(arm(s, "a0")).toMatchObject({ grip: 3, on: "c0" });
    expect(allowed(s, "drop:a0") || allowed(s, "throw:c0:f1")).toBe(false);
    const t = press(board({ hand: ["coldHands", "palm", "palm"], crates: 1 }), "grab:a0:c0", "grab:a1:c0", "end");
    expect(allowed(t, "pass:a2:c0:a0")).toBe(false);
    const u = press(t, "throw:c0:f1");
    expect(hulls(u)).toEqual([93]);
    expect(arm(u, "a0").on).toBe(null);
  });
  // It only held on, whatever the others did (asked for so, 2026-12-24).
  it("Chain Stopper: +1 grip each time another hand lets go, throws or slips, and it keeps that", () => {
    const o = board({ hand: ["coldHands", "palm:3", "palm:1", "sling:2"], crates: 3, foes: [{ shots: [] }], on: { a0: "f1", a1: "c0", a2: "c1", a3: "c2" } });
    const s = press(o, "drop:a1");
    expect(arm(s, "a0").grip).toBe(4);
    const t = press(s, "throw:c2:f1");
    expect([arm(t, "a0").grip, ...hulls(t)]).toEqual([5, 93]);
    // It has squeezed with 5, and then a Palm slips.
    const u = end(t);
    expect([arm(u, "a0").grip, arm(u, "a0").on, ...hulls(u)]).toEqual([6, "f1", 88]);
  });
  it("Chain Stopper, Bites Again: on the next ship with all it has gained", () => {
    const s = press(board({ hand: ["coldHands+metal", "palm:3"], foes: [{ hull: 4, shots: [] }, { shots: [] }], crates: 1, on: { a0: "f1", a1: "c0" } }), "drop:a1", "end");
    expect(arm(s, "a0")).toMatchObject({ on: "f2", grip: 4 + 1 });
  });
  it("Cold Hands, Frozen Solid: no hand on the same thing tires", () => {
    const s = press(board({ hand: ["coldHands+own", "palm", "palm"], crates: 1 }), "grab:a0:f1", "grab:a1:f1", "grab:a2:c0", "end");
    expect([arm(s, "a1").grip, arm(s, "a2").grip]).toEqual([3, 2]);
  });
  it("Cold Hands, Dead Man's Grip: the foe broken, it is on the next", () => {
    let s = press(board({ hand: ["coldHands+metal"], foes: [{}, { hull: 4 }, {}] }), "grab:a0:f2", "end");
    expect(arm(s, "a0")).toMatchObject({ on: "f3", grip: 4 });
    expect(drifts(s).map((x) => x.kind)).toEqual(["wreck"]);
    s = press(board({ hand: ["coldHands+metal"], foes: [{ hull: 4 }] }), "grab:a0:f1", "end");
    expect(s.over).toBe("won");
    expect(inHand(s, "a0")?.kind).toBe("wreck");
  });

  it("Wrong Way Up: a thing into a wound, both lose the smaller number, the rest drifts", () => {
    const s = press(board({ hand: ["wrongWayUp"], crates: 1, wounds: { 3: 4, 1: 10 } }), "grab:a0:c0", "end");
    const t = press(s, "throw:c0:w3");
    expect([wound(t, 3), wound(t, 1)]).toEqual([0, 10]);
    expect(drifts(t).map((x) => x.n)).toEqual([3]);
    const u = press(s, "throw:c0:w1");
    expect(wound(u, 1)).toBe(3);
    expect(u.things).toEqual([]);
    expect(allowed(press(board({ hand: ["palm"], crates: 1, wounds: { 3: 4 } }), "grab:a0:c0", "end"), "throw:c0:w3")).toBe(false);
  });
  it("Wrong Way Up, Plugged: the rest stays there", () => {
    const s = press(board({ hand: ["wrongWayUp+own"], crates: 1, wounds: { 3: 4 } }), "grab:a0:c0", "end", "throw:c0:w3");
    expect(s.things[0]).toMatchObject({ n: 3, rib: 3, stands: true });
  });
  it("Wrong Way Up, Live Ammunition: a caught foe goes in, and comes out loose", () => {
    const s = press(board({ hand: ["wrongWayUp+metal:3"], foes: [{ pull: 2, hull: 30 }], wounds: { 3: 12 } }), "grab:a0:f1", "end", "throw:f1:w3");
    expect(hulls(s)).toEqual([30 - 3 - 12]);
    expect(wound(s, 3)).toBe(0);
    expect(arm(s, "a0").on).toBe(null);
  });

  it("Jack-in-the-Box: comes when a container breaks, in her turn with its act", () => {
    const s = press(board({ hand: ["sling"], deck: ["jackInTheBox"], crates: 2 }), "grab:a0:c0", "throw:c0:f1");
    expect(inPlay(s, "a1")).toBe(true);
    expect(arm(press(s, "grab:a1:c1"), "a1").on).toBe("c1");
  });
  it("Jack-in-the-Box: a container shot to nothing, and it is there for the next turn; two containers, two Jacks", () => {
    const s = press(board({ hand: ["palm", "palm"], gone: ["jackInTheBox", "jackInTheBox"], crates: 2, foes: [{ shots: [shot(0, 7), shot(1, 7)] }] }), "grab:a0:c0", "grab:a1:c1", "end");
    expect(inPlay(s, "a2") && inPlay(s, "a3")).toBe(true);
    const one = press(board({ hand: ["palm"], gone: ["jackInTheBox", "jackInTheBox"], crates: 1, foes: [{ shots: [shot(0, 7)] }] }), "grab:a0:c0");
    expect(night(one).arms.filter((a) => a.card === "jackInTheBox").length).toBe(1);
  });
  it("Jack-in-the-Box, Surprise: it holds whoever did it", () => {
    const s = press(board({ hand: ["palm"], gone: ["jackInTheBox+own"], crates: 1, foes: [{}, { shots: [shot(0, 7)] }] }), "grab:a0:c0", "end");
    expect(arm(s, "a1").on).toBe("f2");
    const t = press(board({ hand: ["sling"], gone: ["jackInTheBox+own"], crates: 1 }), "grab:a0:c0", "throw:c0:f1");
    expect(arm(t, "a1").on).toBe("f1");
  });
  it("Jack-in-the-Box, Any Box: out of a broken foe too", () => {
    const s = board({ hand: ["bootScraper"], gone: ["jackInTheBox+metal", "jackInTheBox"], foes: [{ hull: 3 }, {}] });
    const t = press(s, "strike:a0:f1");
    expect([inPlay(t, "a1"), inPlay(t, "a2")]).toEqual([true, false]);
  });
});

describe("taken uncommons", () => {
  const up = (hand: string, foes: readonly Post[]): State => press(board({ hand: [hand, "palm"], crates: 1, foes }), "grab:a0:c0", "end", "throw:c0:f1");
  it("Casting Rod: thrown in the turn of the grab, it lands as that turn ends, larger by every other throw of the turn, and the rest drifts", () => {
    // Every other throw here is one container.
    const more = 7;
    const s = press(board({ hand: ["bigLoudOne"], crates: 1, foes: [{ hull: 7, shots: [shot(2, 9)] }, {}] }), "grab:a0:c0", "throw:c0:f1");
    expect([hulls(s), s.things[0]?.n]).toEqual([[7, 100], 7]);
    const t = end(s);
    expect(hulls(t)).toEqual([100]);
    // It had landed before the ships acted.
    expect(wound(t, 2)).toBe(0);
    // One throw before it and one after it.
    const many = press(board({ hand: ["sling", "bigLoudOne", "sling"], crates: 3, foes: [{ hull: 20 }, {}] }), "grab:a0:c0", "throw:c0:f2", "grab:a1:c1", "throw:c1:f1");
    expect(many.things.find((x) => x.id === "c1")?.n).toBe(7 + more);
    const all = press(many, "grab:a2:c2", "throw:c2:f2");
    expect(all.things.find((x) => x.id === "c1")?.n).toBe(7 + 2 * more);
    const rest = end(all);
    expect([hulls(rest), drifts(rest).filter((x) => x.kind === "crate").map((x) => x.n)]).toEqual([[86], [7 + 2 * more - 20]]);
  });
  it("Casting Rod: of two, each is larger by the throw of the other, and not by the throws of the turn before", () => {
    const more = 7, s = press(board({ hand: ["bigLoudOne", "bigLoudOne", "bigLoudOne"], crates: 3 }), "grab:a0:c0", "throw:c0:f1", "grab:a1:c1", "throw:c1:f1", "end");
    expect(hulls(s)).toEqual([100 - 2 * (7 + more)]);
    expect(hulls(press(s, "grab:a2:c2", "throw:c2:f1", "end"))).toEqual([100 - 2 * (7 + more) - 7]);
  });
  it("Casting Rod: that ship gone, it lands on the one with the least hull; a hand can take it out of the air first", () => {
    const s = board({ hand: ["bigLoudOne", "bootScraper:7", "palm"], crates: 1, foes: [{ hull: 7 }, {}, { hull: 60 }] });
    expect(hulls(press(s, "grab:a0:c0", "throw:c0:f1", "strike:a1:f1", "end"))).toEqual([100, 53]);
    const t = press(s, "grab:a0:c0", "throw:c0:f2", "grab:a2:c0", "end");
    expect(hulls(t)).toEqual([7, 100, 60]);
    expect(inHand(t, "a2")?.n).toBe(7);
  });
  it("Casting Rod: a ship it threw flies as from any hand, and not in the turn of the grab", () => {
    const s = press(board({ hand: ["bigLoudOne"], foes: [{ pull: 2, hull: 30 }, {}] }), "grab:a0:f1");
    expect(allowed(s, "throw:f1:f2")).toBe(false);
    expect(hulls(press(s, "end", "throw:f1:f2"))).toEqual([100 - 27]);
  });
  it("Casting Rod, Breaks Up: on every ship, whole", () => {
    const more = 7, s = press(board({ hand: ["bigLoudOne+own", "sling"], crates: 2, foes: [{}, { hull: 5 }, {}] }), "grab:a0:c0", "throw:c0:f1", "grab:a1:c1", "throw:c1:f1", "end");
    expect(hulls(s)).toEqual([100 - 7 - 7 - more, 100 - 7 - more]);
    expect(s.things.filter((x) => x.kind === "crate")).toEqual([]);
  });
  it("Casting Rod, Pins Down: the ship it lands on does nothing that turn", () => {
    const s = press(board({ hand: ["bigLoudOne+metal"], crates: 1, foes: [{ shots: [shot(2, 3)] }] }), "grab:a0:c0", "throw:c0:f1", "end");
    expect([hulls(s), wound(s, 2)]).toEqual([[93], 0]);
    expect(wound(end(s), 2)).toBe(3);
  });

  it("Long Lance: thrown in the turn of the grab, through every ship from there to the right, and it is back in this hand as large as it was", () => {
    const row = (to: string, foes: readonly Post[] = [{}, { hull: 3 }, {}]): State => press(board({ hand: ["longNose"], crates: 1, foes }), "grab:a0:c0", `throw:c0:${to}`);
    expect(hulls(row("f1"))).toEqual([93, 93]);
    expect(hulls(row("f2"))).toEqual([100, 93]);
    // It does not go round to the first.
    expect([hulls(row("f3")), inHand(row("f3"), "a0")?.n]).toEqual([[100, 3, 93], 7]);
    // One throw a turn, and the next turn another.
    const s = row("f1");
    expect([allowed(s, "throw:c0:f1"), hulls(press(s, "end", "throw:c0:f1"))]).toEqual([false, [86, 86]]);
  });
  it("Long Lance: a ship that no throw can reach is passed over", () => {
    const s = press(board({ hand: ["longNose"], crates: 1, foes: [{}, { kind: "tagalong" }, {}] }), "grab:a0:c0", "throw:c0:f1");
    expect(s.foes.map((f) => f.max - f.hull)).toEqual([7, 0, 7]);
  });
  it("Long Lance: a ship it holds is thrown as by any hand, at one ship, and not in the turn of the grab", () => {
    const s = press(board({ hand: ["longNose"], foes: [{ pull: 1, hull: 30 }, {}, {}] }), "grab:a0:f1");
    expect(allowed(s, "throw:f1:f2")).toBe(false);
    expect(hulls(press(s, "end", "throw:f1:f2"))).toEqual([100 - (30 - TAKEN.longNose.grip), 100]);
  });
  it("Long Lance, Comes Round: on its way back it hits every ship again, and passes over one that broke on the way out", () => {
    const go = (foes: readonly Post[]): State => press(board({ hand: ["longNose+own"], crates: 1, foes }), "grab:a0:c0", "throw:c0:f1"), s = go([{}, {}, {}]);
    expect([hulls(s), inHand(s, "a0")?.n]).toEqual([[86, 86, 86], 7]);
    expect(hulls(go([{}, { hull: 7 }, { hull: 14 }, {}]))).toEqual([86, 86]);
    expect(events(press(board({ hand: ["longNose+own"], crates: 1, foes: [{}, { hull: 7 }, {}] }), "grab:a0:c0"), "throw:c0:f1").map((e) => e as { readonly t: string; readonly to?: string }).flatMap((e) => (e.t === "throw" ? [e.to] : []))).toEqual(["f1", "f2", "f3", "f3", "f1"]);
  });
  it("Long Lance, Gathers Wrecks: takes the wrecks along, hits harder by twice the number of each, and is so much larger when it is back", () => {
    const foes = [{ hull: 3 }, { hull: 4 }, {}], s = press(board({ hand: ["longNose+metal"], crates: 1, foes }), "grab:a0:c0", "throw:c0:f1");
    expect([hulls(s), inHand(s, "a0")?.n, s.things.length]).toEqual([[100 - (7 + 2 * 6 + 2 * 6)], 7 + 2 * 6 + 2 * 6, 1]);
  });

  it("Wreck Lance: a wreck in it strikes the weakest for twice its number each turn and loses nothing", () => {
    const s = board({ hand: ["niceGun"], drift: [["wreck", 6]], foes: [{}, { hull: 50 }] });
    const t = press(s, `grab:a0:${s.things[0]?.id}`, "end", "end");
    expect(hulls(t)).toEqual([100, 50 - 2 * 2 * 6]);
    expect(inHand(t, "a0")?.n).toBe(6);
  });
  it("The Nice Gun, The Full Set: so does a wreck in any other hand, once", () => {
    const s = board({ hand: ["niceGun+own", "palm", "palm", "niceGun+own"], drift: [["wreck", 6], ["wreck", 4]] });
    const [k, l] = s.things.map((x) => x.id);
    expect(hulls(press(s, `grab:a0:${k}`, `grab:a1:${l}`, `grab:a2:${l}`, "end"))).toEqual([100 - 2 * (6 + 4)]);
  });
  it("The Nice Gun, Any Old Iron: anything at all, and it is smaller after", () => {
    let s = press(board({ hand: ["niceGun+metal"], crates: 1 }), "grab:a0:c0", "end");
    expect([hulls(s), inHand(s, "a0")?.n]).toEqual([[100 - 2 * 7], 4]);
    s = press(s, "end", "end");
    expect(hulls(s)).toEqual([86 - 2 * (4 + 1)]);
    expect(s.things).toEqual([]);
  });

  it("Hat Stand: the hand it holds takes no place, so one more comes", () => {
    const s = board({ hand: ["hatStand", "palm"], deck: ["palm", "palm", "palm", "palm", "palm"], crates: 1 });
    expect(press(s, "grab:a1:c0", "end").arms.length).toBe(5);
    expect(press(s, "grab:a1:c0", "grab:a0:a1", "end").arms.length).toBe(6);
  });
  it("Hat Stand, Long Row: nor does any hand that hangs on that one", () => {
    const s = board({ hand: ["hatStand+own", "palm", "palm"], deck: ["palm", "palm", "palm", "palm", "palm", "palm"], crates: 1 });
    expect(press(s, "grab:a2:c0", "grab:a1:a2", "grab:a0:a1", "end").arms.length).toBe(7);
  });
  it("Hat Stand, Left Hanging: let go of, that hand still takes none, until it is empty", () => {
    const s = press(board({ hand: ["hatStand+metal", "palm"], deck: ["palm", "palm", "palm", "palm", "palm", "palm"], crates: 1 }), "grab:a1:c0", "grab:a0:a1", "drop:a0", "end");
    expect(s.arms.length).toBe(6);
    expect(press(s, "drop:a1", "end").arms.length).toBe(5);
  });

  // It had two acts a turn; now it squeezes in time with the others (asked for so, 2026-12-24).
  const more = Number(TAKEN.goodBoots.n["more"]);
  it("Squeeze Engine: the hand it is on squeezes at once for each other hand that lets go, throws or is taken over, and not for one that slips", () => {
    const o = { hand: ["goodBoots", "palm:4", "palm", "palm:1"], crates: 1, foes: [{}, {}], on: { a1: "f1", a0: "a1", a2: "c0", a3: "f2" }, turn: 2 };
    const s = board(o);
    expect(hulls(press(s, "drop:a2"))).toEqual([100 - 4, 100]);
    expect(hulls(press(s, "throw:c0:f1"))).toEqual([100 - 7 - 4, 100]);
    expect(hulls(press(s, "drop:a2", "drop:a3"))).toEqual([100 - 4 - (4 + more), 100]);
    // At the end of the turn all squeeze once, and the hand with 1 grip slips.
    const t = end(s);
    expect([hulls(t), arm(t, "a3").on, arm(t, "a1").grip]).toEqual([[100 - 4, 100 - 1], null, 4]);
    // Its own hand lets go, or the Squeeze Engine itself.
    expect(hulls(press(s, "drop:a1"))).toEqual([100, 100]);
    expect(hulls(press(s, "drop:a0"))).toEqual([100, 100]);
  });
  it("Squeeze Engine: on a hand on a wound, each that lets go closes the wound further; on a hand with a container nothing comes of it", () => {
    const s = press(board({ hand: ["goodBoots", "palm", "palm"], crates: 1, wounds: { 3: 9 }, on: { a1: "w3", a0: "a1", a2: "c0" }, turn: 2 }), "drop:a2");
    expect(wound(s, 3)).toBe(9 - 3);
    expect(hulls(press(board({ hand: ["goodBoots", "palm", "palm"], crates: 2, on: { a1: "c1", a0: "a1", a2: "c0" }, turn: 2 }), "drop:a2"))).toEqual([100]);
  });
  // It was the same each time, and a Palm in its place gained as much (asked for so, 2026-12-24).
  it("Squeeze Engine: each time harder than the last, for as long as it hangs on that hand, and from the start on another", () => {
    const s = board({ hand: ["goodBoots:4", "palm", "palm", "palm", "palm"], crates: 3, foes: [{ shots: [] }], on: { a1: "f1", a0: "a1", a2: "c0", a3: "c1", a4: "c2" }, turn: 2 });
    const two = press(s, "drop:a2", "drop:a3");
    expect(hulls(two)).toEqual([100 - 3 - (3 + more)]);
    expect(ask(two).power(arm(two, "a1")), "it catches by its grip").toBe(3);
    // The squeeze as the turn ends is by its grip; the next turn goes on where this one stopped.
    const next = end(two);
    expect(hulls(next)).toEqual([hulls(two)[0]! - 3]);
    expect(hulls(press(next, "drop:a4"))).toEqual([hulls(next)[0]! - (3 + 2 * more)]);
    const anew = press(next, "drop:a0", "end");
    expect(anew.arms.find((a) => a.id === "a0")?.memo["beats"] ?? 0).toBe(0);
  });
  // Its squeeze breaks a ship, by that hands let go, and by that it squeezes: this must come to an end.
  it("Squeeze Engine with a Change of Hands: every hand opens once, whoever drives whom, and that is the end of it", () => {
    const at = { a1: "f1", a0: "a1", a3: "f1", a2: "a3", a4: "c0", a5: "f2" }, hand = ["goodBoots", "palm", "goodBoots", "palm", "ticklishBit", "palm"], deck = Array.from({ length: 12 }, () => "palm");
    const s = press(board({ hand, deck, crates: 1, foes: [{}, {}], on: at, turn: 2 }), "drop:a4");
    for (const id of Object.keys(at)) expect(inPlay(s, id) && arm(s, id).on !== null, id).toBe(false);
    // The first Squeeze Engine opens, then its hand: the second still holds, and its hand squeezes for each of the two.
    expect(hulls(s)).toEqual([100 - 3 - (3 + more), 100]);
    const breaks = press(board({ hand, deck, crates: 1, foes: [{ hull: 4 }, {}], on: at, turn: 2 }), "drop:a4");
    expect(breaks.foes.map((f) => f.hull)).toEqual([100]);
    for (const id of Object.keys(at)) expect(inPlay(breaks, id) && arm(breaks, id).on !== null, id).toBe(false);
  });
  it("Good Boots, Double Time: again and again, 1 grip less each time, then it slips; and what it alone had caught is loose from the next turn", () => {
    const s = night(press(board({ hand: ["goodBoots+own", "palm"], foes: [{ pull: 3, shots: [shot(2, 9)] }] }), "grab:a1:f1", "grab:a0:a1"));
    expect(hulls(s)).toEqual([100 - 3 - 2 - 1]);
    expect(wound(s, 2)).toBe(0);
    expect(hulls(press(board({ hand: ["goodBoots+own", "greatArm"], on: { a1: "f1", a0: "a1" } }), "end"))).toEqual([100 - 28]);
    const won = press(board({ hand: ["goodBoots+own", "palm"], on: { a1: "f1", a0: "a1" }, foes: [{ hull: 4 }] }), "end");
    expect([won.over, inHand(won, "a1")?.kind]).toEqual(["won", "wreck"]);
    expect(inPlay(s, "a1") || inPlay(s, "a0")).toBe(false);
  });
  it("Squeeze Engine, Double Stroke: twice each time, and once if the ship breaks by the first", () => {
    const o = { hand: ["goodBoots+metal", "palm", "palm"], crates: 1, on: { a1: "f1", a0: "a1", a2: "c0" }, turn: 2 };
    expect(hulls(press(board(o), "drop:a2"))).toEqual([100 - 3 - 3]);
    const both = press(board({ ...o, hand: ["goodBoots+metal", "palm", "palm", "palm"], crates: 2, on: { ...o.on, a3: "c1" } }), "drop:a2", "drop:a3");
    expect(hulls(both), "both of the second time are harder").toEqual([100 - 3 - 3 - 2 * (3 + more)]);
    const won = press(board({ ...o, foes: [{ hull: 3 }, {}] }), "drop:a2");
    expect([won.foes.length, inHand(won, "a1")?.kind]).toEqual([1, "wreck"]);
  });

  it("Wire Net: all that drifts is one thing; with a wreck in it, one wreck", () => {
    const s = board({ hand: ["bagOfBolts"], drift: [["wreck", 6], ["shell", 5], ["crate", 7]], crates: 1 });
    const t = press(s, `grab:a0:${s.things.find((x) => x.kind === "shell")?.id}`);
    expect(inHand(t, "a0")).toMatchObject({ kind: "wreck", n: 18, of: "post" });
    expect(t.things.length).toBe(2);
  });
  it("Wire Net: a whole stack off her back is one, and covers the ribs on both sides", () => {
    const s = press(board({ hand: ["bagOfBolts"], drift: [["wreck", 6]], crates: 7, foes: [{ shots: [shot(2, 4), shot(0, 1), shot(3, 2)] }] }), "grab:a0:c6");
    expect(inHand(s, "a0")).toMatchObject({ kind: "crate", n: 14, rib: 2 });
    expect(drifts(s).length).toBe(1);
    const t = end(s);
    expect(inHand(t, "a0")?.n).toBe(14 - 4 - 2);
    expect(t.wounds.map((w) => w.n)).toEqual([1, 0, 0, 0, 0]);
  });
  it("Wire Net, Sorted: each wreck in it pays", () => {
    const s = board({ hand: ["bagOfBolts+own"], drift: [["wreck", 6], ["wreck", 5]] });
    const x = inHand(press(s, `grab:a0:${s.things[0]?.id}`), "a0");
    expect([x?.memo["each"], x?.bag]).toEqual([1, ["post", "post"]]);
  });
  it("Wire Net, Scatter: thrown by any hand, it hits every foe whole", () => {
    const s = board({ hand: ["bagOfBolts+metal", "sling"], drift: [["wreck", 6], ["shell", 5]], foes: [{}, { hull: 3 }, {}] });
    const id = s.things[0]?.id;
    const t = press(s, `grab:a0:${id}`, `pass:a1:${id}:a0`, `throw:${id}:f1`);
    expect(hulls(t)).toEqual([89, 89]);
    expect(t.things.some((x) => x.id === id)).toBe(false);
  });

  const torn = Number(TAKEN.tinOpener.n.x);
  it("Tin Opener: tears so much off and holds that, and the foe goes on", () => {
    const s = press(board({ hand: ["tinOpener"], foes: [{ shots: [shot(2, 3)] }] }), "grab:a0:f1");
    expect(hulls(s)).toEqual([100 - torn]);
    expect(inHand(s, "a0")).toMatchObject({ kind: "wreck", n: torn, of: "post" });
    expect(hulls(end(s))).toEqual([100 - torn]);
    expect(wound(end(s), 2)).toBe(3);
  });
  it("Shears: only a piece off a ship that nothing has hurt yet pays, however whole it looks", () => {
    const pays = (s: State): number => resultOf(K, s).wrecks.length;
    for (const way of ["", "+own", "+metal"]) {
      const s = press(board({ hand: [`tinOpener${way}`, `tinOpener${way}`, "palm"], foes: [{ pull: 5 }, { hull: 50 }] }), "grab:a0:f1");
      expect(pays(s), way).toBe(1);
      expect(pays(press(s, "grab:a1:f1")), way).toBe(1);
      expect(pays(press(s, "grab:a1:f2")), way).toBe(2);
    }
    // Hurt and mended is hurt.
    const once = end(press(board({ hand: ["palm:1", "tinOpener"], foes: [{ pull: 5 }], turn: 1 }), "grab:a0:f1")), f = once.foes[0]!;
    expect(f.hull).toBe(99);
    const mended = { ...once, foes: [{ ...f, hull: f.max }], arms: [...once.arms, ...board({ hand: ["palm", "tinOpener"] }).arms.slice(1)] };
    expect(pays(press(mended, "grab:a1:f1"))).toBe(0);
  });
  it("Tin Opener: broken by it, the foe leaves its one real wreck here, whoever held it", () => {
    const s = press(board({ hand: ["tinOpener", "greatArm"], foes: [{ hull: 5 }, {}] }), "grab:a1:f1", "grab:a0:f1");
    expect(s.things.map((x) => x.kind)).toEqual(["wreck"]);
    expect(inHand(s, "a0")?.kind).toBe("wreck");
    expect(arm(s, "a1").on).toBe(null);
  });
  it("Tin Opener, Big Tin: as much as its pull", () => {
    const s = press(board({ hand: ["tinOpener+own"], foes: [{ pull: 12 }] }), "grab:a0:f1");
    expect([hulls(s), inHand(s, "a0")?.n]).toEqual([[88], 12]);
    expect(hulls(press(board({ hand: ["tinOpener+own"], foes: [{ pull: 2 }] }), "grab:a0:f1"))).toEqual([100 - torn]);
    // The pull of the last ship is no number, and was taken for one: 99 of its 265 hull went in one grab (2026-12-23).
    expect(hulls(press(board({ hand: ["tinOpener+own"], foes: [{ kind: "everythingInItsPlace" }] }), "grab:a0:f1"))).toEqual([255 - torn]);
  });
  it("Tin Opener, Hole in the Side: the next throw at that foe hurts it twice over, and only that one", () => {
    const s = press(board({ hand: ["tinOpener+metal", "sling", "sling"], crates: 2, foes: [{}, {}] }), "grab:a0:f1", "grab:a1:c0", "grab:a2:c1");
    expect(hulls(press(s, "throw:c0:f1"))).toEqual([100 - torn - 14, 100]);
    expect(hulls(press(s, "throw:c0:f1", "throw:c1:f1"))).toEqual([100 - torn - 14 - 7, 100]);
    expect(hulls(press(s, "throw:c0:f2", "throw:c1:f1"))).toEqual([100 - torn - 14, 93]);
  });

  it("Sap Press: boils a container away, and no hand tires while it does", () => {
    let s = press(board({ hand: ["teaUrn", "palm"], crates: 1 }), "grab:a0:c0", "grab:a1:f1", "end", "end");
    expect([inHand(s, "a0")?.n, arm(s, "a0").grip, arm(s, "a1").grip]).toEqual([1, 3, 3]);
    s = end(s);
    expect(s.things).toEqual([]);
    expect(arm(s, "a1").grip).toBe(3);
    expect(arm(end(s), "a1").grip).toBe(2);
  });
  it("Sap Press: her worst wound closes by what it boils away, but not one under a Cork", () => {
    const s = board({ hand: ["teaUrn", "cork"], crates: 1, wounds: { 1: 4, 3: 9 } });
    expect(press(s, "grab:a0:c0", "end").wounds.map((w) => w.n)).toEqual([0, 4, 0, 6, 0]);
    expect(press(s, "grab:a0:c0", "end").blood).toBe(70 - 4 - 6);
    expect(press(s, "grab:a0:c0", "grab:a1:w3", "end").wounds.map((w) => w.n)).toEqual([0, 1, 0, 9, 0]);
    expect(press(s, "grab:a0:c0", "end", "end", "end").wounds.map((w) => w.n)).toEqual([0, 3, 0, 3, 0]);
  });
  it("Sap Press, Anything Wet: a wreck will do", () => {
    const s = board({ hand: ["teaUrn+own:3", "palm"], drift: [["wreck", 6]] });
    const t = press(s, `grab:a0:${s.things[0]?.id}`, "grab:a1:f1", "end");
    expect([inHand(t, "a0")?.n, arm(t, "a1").grip]).toEqual([3, 3]);
  });
  it("Sap Press, Boils Over: the turn it is empty no foe acts", () => {
    const s = press(board({ hand: ["teaUrn+metal:3"], crates: 1, foes: [{ shots: [shot(3, 2)] }, { shots: [shot(4, 2)] }] }), "grab:a0:c0", "put:c0:0", "end", "end");
    expect([wound(s, 3), wound(s, 4)]).toEqual([2, 4]);
    expect([wound(end(s), 3), wound(end(s), 4)]).toEqual([2, 3]);
    expect([wound(end(end(s)), 3), wound(end(end(s)), 4)]).toEqual([4, 5]);
  });

  it("The One With Buttons: every other hand squeezes now, and again as the turn ends", () => {
    const s = press(board({ hand: ["oneWithButtons", "palm", "sling"], crates: 1, wounds: { 2: 9 } }), "grab:a1:f1", "grab:a2:w2", "grab:a0:c0");
    expect([hulls(s), wound(s, 2)]).toEqual([[97], 7]);
    expect(s.blood).toBe(70);
    expect(hulls(end(s))).toEqual([94]);
  });
  it("The One With Buttons, All of Them: a hand with nothing left to hold may act again", () => {
    const s = press(board({ hand: ["oneWithButtons+own", "palm", "palm"], crates: 1, wounds: { 2: 3 } }), "grab:a1:w2", "grab:a2:f1", "grab:a0:c0");
    expect(allowed(s, "grab:a1:f1")).toBe(true);
    expect(allowed(s, "throw:f1:f1") || arm(s, "a2").acted === false).toBe(false);
  });
  it("The One With Buttons, The Red One: once more after the foes have acted, that turn", () => {
    const s = press(board({ hand: ["oneWithButtons+metal", "palm"], crates: 1 }), "grab:a1:f1", "grab:a0:c0", "end");
    expect(hulls(s)).toEqual([91]);
    expect(hulls(end(s))).toEqual([89]);
  });

  it("Dinner Gong: a shot on what it holds and every other hand on a foe squeezes", () => {
    const s = press(board({ hand: ["dinnerGong", "palm", "sling"], crates: 2, foes: [{ shots: [shot(0, 2), shot(0, 2)] }, {}] }), "grab:a0:c0", "grab:a1:f2", "grab:a2:c1", "end");
    expect(hulls(s)).toEqual([100, 91]);
  });
  it("Dinner Gong: it rings for her own shots at the foe it holds, and once for one at a rib; not for a throw", () => {
    const s = board({ hand: ["dinnerGong:3", "palm", "sorryGun:2", "sling:2"], crates: 3, on: { a0: "f1", a1: "f1", a2: "c0", a3: "c1" }, foes: [{ pull: 5, shots: [] }, { shots: [shot(2, 4)] }] });
    expect(hulls(press(s, "drop:a3"))).toEqual([100 - 2 - 3, 100]);
    expect(hulls(press(board({ hand: ["dinnerGong:3", "palm", "sling:2"], crates: 1, on: { a0: "f1", a1: "f1" } }), "grab:a2:c0", "throw:c0:f1"))).toEqual([93]);
    expect(hulls(press(board({ hand: ["dinnerGong:3", "palm"], on: { a0: "f1", a1: "f1" }, foes: [{ pull: 5 }, { shots: [shot(2, 4)] }] }), "put:f1:2", "end"))).toEqual([100 - 6 - 4 - 3, 100]);
    const chair = board({ hand: ["dinnerGong:3", "palm", "captainsChair:4"], on: { a0: "f1", a1: "f1", a2: "f2" }, foes: [{ hull: 50 }, { pull: 4, shots: [shot(2, 9)] }] });
    expect(hulls(press(chair, "end"))).toEqual([50 - 6 - 9 - 3, 100 - 4 - 4]);
  });
  it("Dinner Gong, Seconds: hands on wounds too, on the one the shot has just made", () => {
    const s = press(board({ hand: ["dinnerGong+own", "palm"], crates: 1, wounds: { 0: 8 }, foes: [{ shots: [shot(0, 9)] }] }), "grab:a0:c0", "grab:a1:w0", "end");
    expect(wound(s, 0)).toBe(8 - 3 + 2 - 3);
  });
  it("Dinner Gong, Silence, Please: whoever fired it does nothing more", () => {
    const s = press(board({ hand: ["dinnerGong+metal"], crates: 1, foes: [{ shots: [shot(0, 2), shot(3, 9)] }, { shots: [shot(4, 2)] }] }), "grab:a0:c0", "end");
    expect(s.wounds.map((w) => w.n)).toEqual([0, 0, 0, 0, 2]);
    expect(end(s).wounds.map((w) => w.n)).toEqual([0, 0, 0, 0, 4]);
  });
});

describe("taken parts together", () => {
  it("every pair, played at random: it ends, nothing loops, and the end of a turn is what the page foretold", () => {
    const ids = Object.values(TAKEN).map((p) => p.id);
    const ways = ["", "+own", "+metal", "+both"] as const;
    let dice = 7;
    const roll = (k: number): number => { dice = (Math.imul(dice, 1103515245) + 12345) >>> 0; return (dice >>> 8) % k; };
    const board5 = (s: State): unknown => [s.over, s.blood, s.foes.map((f) => [f.id, f.hull]), s.things.map((x) => [x.id, x.n, x.rib]), s.wounds.map((w) => w.n)];
    for (const [i, p] of ids.entries()) for (const q of ids.slice(i)) {
      const [a, b] = [p + ways[roll(4)], q + ways[roll(4)]];
      let s = lay({ hand: [a, b, "palm", "sling"], deck: [b, a, "seam", "palm", "greatArm"], foes: ["picket", "greaser", "picket"], crates: 6, seed: roll(1e6) });
      const did: string[] = [];
      while (s.over === null && s.turn < 8) {
        for (let n = 0; n < 60 && s.over === null; n++) {
          const can = keys(K, s).filter((k) => k !== "end" && (!/^(put|drop)/.test(k) || roll(5) === 0));
          const key = can[roll(can.length + 1)];
          if (key === undefined) break;
          did.push(key);
          const r = step(K, s, key);
          expect(r.events, did.join(" ")).not.toContainEqual({ t: "fuse" });
          s = r.state;
        }
        if (s.over !== null) break;
        did.push("end");
        const said = night(s);
        s = step(K, s, "end").state;
        expect(board5(s), `${a} ${b}: ${did.join(" ")}`).toEqual(board5(said));
      }
    }
  });
});
