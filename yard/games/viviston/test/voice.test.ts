import { beforeEach, expect, test, vi } from "vitest";
import { comes } from "../client/fight/play.ts";
import type { Ev, Fight } from "../client/fight/seam.ts";

const heard: unknown[][] = [];
vi.mock("../client/sound/mouth.ts", () => ({ sound: new Proxy({}, { get: (_, name) => (...with_: unknown[]) => void heard.push([name, ...with_]) }) }));
const { creeping, voice } = await import("../client/fight/voice.ts");

const foe = (id: string, kind: string, acts: Fight["foes"][number]["acts"] = []): Fight["foes"][number] => ({ id, kind, hull: 9, max: 9, slot: 0, rib: null, tame: false, acts });
const hand = (on: string | null): Fight["arms"][number] => ({ id: "a1", card: "palm", grip: 3, on, acted: false, limp: false });
const fight = (foes: Fight["foes"], arms: Fight["arms"] = [hand(null)]): Fight => ({ turn: 1, blood: 9, max: 9, arms, foes, things: [], wounds: [], over: null });
/** What is heard of one event, with these ships there. */
const of = (foes: Fight["foes"], e: Ev): unknown[][] => {
  const v = voice();
  v.knows(fight(foes));
  heard.length = 0;
  v.say(e);
  return [...heard];
};
beforeEach(() => void (heard.length = 0));

test("whoever strikes her is heard by the weapon it has, and by whose it is", () => {
  const there = [foe("f1", "picket"), foe("f2", "boom"), foe("f3", "turretA")];
  const blow = (by: string): unknown => of(there, { t: "wound", by, rib: 2, n: 5 })[0];
  expect([blow("f1"), blow("f2"), blow("f3")]).toEqual([["blow", "ram", 5, { whose: "melk" }], ["blow", "saw", 5, { whose: "bitaxi" }], ["blow", "guillotine", 5, { whose: "court" }]]);
});
test("a blow that is held at her shield is not in the rib", () => {
  expect(of([foe("f1", "picket")], { t: "blank", by: "f1", rib: 2, n: 5 }).map(([name]) => name)).toEqual(["stops"]);
});
test("a missile taken out of its flight is the one's who sent it, and is taken once", () => {
  const v = voice(), there = [foe("f1", "picket"), foe("f3", "turretA")];
  const all = (...es: readonly Ev[]): unknown[][] => { heard.length = 0; es.forEach(v.say); return [...heard]; };
  v.knows(fight(there));
  expect(all({ t: "snatch", arm: "a1", from: "f3", id: "s7", n: 4 }, { t: "grab", arm: "a1", to: "s7" })).toEqual([["grip", { whose: "court", after: 0 }]]);
  all({ t: "lob", by: "f3", id: "s8", rib: 2, n: 4 });
  expect(all({ t: "grab", arm: "a2", to: "s8" })).toEqual([["grip", { whose: "court", after: 0 }]]);
  // A page that is opened in the middle of a fight has seen none of that.
  const later = voice(), flying: Fight["things"][number] & { by: string } = { id: "s9", kind: "shell", n: 4, of: null, by: "f3", rib: null, home: null, left: null, land: 2 };
  later.knows({ ...fight(there), things: [flying] });
  heard.length = 0;
  later.say({ t: "grab", arm: "a1", to: "s9" });
  expect(heard).toEqual([["grip", { whose: "court", after: 0 }]]);
});
test("what they do among themselves is not heard: nothing carries it", () => {
  expect(of([foe("f1", "hospital")], { t: "act", by: "f1", act: "nurse" })).toEqual([]);
});
test("a missile comes nearer as her hands are spent, and by the turn; nothing creeps without one, or once it is over", () => {
  const slug = foe("f1", "tagalong", [{ t: "shot", rib: 1, n: 4 }]), fire = (turns: number) => foe("f2", "fireship", [{ t: "blast", rib: 1, n: 9, in: turns }]);
  expect(creeping(fight([foe("f1", "picket", [{ t: "shot", rib: 1, n: 4 }])]))).toBeNull();
  expect(creeping({ ...fight([slug]), over: "won" })).toBeNull();
  expect(creeping(fight([slug], [hand("f1")]))!).toBeGreaterThan(creeping(fight([slug]))!);
  expect(creeping(fight([fire(0)]))!).toBeGreaterThan(creeping(fight([fire(2)]))!);
});
test("whoever strikes first has the time to come in, at a hand too", () => {
  const first = (...events: readonly Ev[]): number => comes(events, events.findIndex((e) => e.t !== "hurt"));
  expect(first({ t: "hurt", id: "f1", n: 3 }, { t: "wound", by: "f1", rib: 1, n: 4 })).toBeGreaterThanOrEqual(500);
  expect(first({ t: "hurt", id: "f1", n: 3 }, { t: "act", by: "f1", act: "snip" }, { t: "letgo", arm: "a1", from: "f1", why: "made" })).toBeGreaterThanOrEqual(500);
  expect(first({ t: "hurt", id: "f1", n: 3 }, { t: "act", by: "f1", act: "graze" }, { t: "bleed", rib: null, n: 1 })).toBeLessThan(500);
});
test("in the new look each ship of the first act strikes or takes with a sound of its own, once; without it they have the weapons they had", async () => {
  const eight = ["picket", "greaser", "bailiff", "wrecker", "limpet", "tagalong", "fireship", "bumboat"], there = eight.map((kind, i) => foe(`f${i}`, kind));
  const does = (kind: string, by: string): readonly Ev[] => kind === "limpet" ? [{ t: "stick", by, arm: "a1" }] : kind === "bumboat" ? [{ t: "seize", by, id: "c1" }] : kind === "fireship" ? [{ t: "blast", id: by, n: 8 }, { t: "wound", by, rib: 1, n: 8 }] : [{ t: "wound", by, rib: 1, n: 8 }];
  const heardIn = async (): Promise<unknown[]> => {
    vi.resetModules();
    const v = (await import("../client/fight/voice.ts")).voice();
    v.knows(fight(there));
    return eight.map((kind, i) => { heard.length = 0; does(kind, `f${i}`).forEach(v.say); return heard.filter(([name]) => name === "bite" || name === "blow" || name === "taking").map(([, what]) => what); });
  };
  vi.stubGlobal("document", {});
  const anew = await heardIn();
  vi.unstubAllGlobals();
  expect(anew.map((x) => (x as unknown[]).length)).toEqual(eight.map(() => 1));
  expect(new Set(anew.flatMap((x) => x as unknown[])).size).toBe(eight.length);
  expect((await heardIn()).slice(0, 4)).toEqual([["ram"], ["saw"], ["weight"], ["weight"]]);
});
// It went off on her rib, stood whole in its old place for a third of a second more, and its wound came after that (2026-12-23).
test("a ship that goes off is gone in that moment, and so is its wound there, though she was struck just before", () => {
  const goes: readonly Ev[] = [{ t: "blast", id: "f2", rib: 2, n: 16 }, { t: "leave", id: "f2" }, { t: "wound", by: "f2", rib: 2, n: 16 }];
  for (const events of [goes, [{ t: "wound", by: "f1", rib: 1, n: 20 } as Ev, ...goes]]) expect(new Set(events.slice(-3).map((e) => comes(events, events.indexOf(e)))).size).toBe(1);
});
