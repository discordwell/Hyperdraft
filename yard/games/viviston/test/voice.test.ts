import { beforeEach, expect, test, vi } from "vitest";
import { beats, comes } from "../client/fight/play.ts";
import type { Ev, Fight } from "../client/fight/seam.ts";
import { PANE } from "../content/foes/glasshouse.ts";
import { board, events, press } from "./board.ts";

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
test("a blunt blow that gets through is heard by what it does to all of her, the more it costs the louder call, and no wound with it; a ram is heard in it, an edge is not", () => {
  const there = [foe("f1", "picket"), foe("f2", "boom")], names = (by: string, n: number): unknown[] => of(there, { t: "batter", by, rib: 2, n }).map(([name, what, k]) => [name, name === "batter" ? what : k]);
  for (const n of [3, 9, 30]) expect([names("f1", n), names("f2", n)]).toEqual([[["blow", n], ["batter", n]], [["batter", n]]]);
});
test("blows of one ship that come one after another are softer after the first, of both kinds, and with what it strikes is heard once; those of another ship, or a turn later, are heard whole", () => {
  vi.useFakeTimers({ toFake: ["performance"] });
  const v = voice(); v.knows(fight([foe("f1", "picket"), foe("f2", "picket")]));
  const less = (t: string, by: string, ms: number): number => { vi.advanceTimersByTime(ms); heard.length = 0; v.say({ t, by, rib: 1, n: 5 }); return (heard.at(-1)?.at(-1) as { less?: number }).less ?? 0; };
  for (const t of ["wound", "batter"]) {
    vi.advanceTimersByTime(9000);
    const [first, ...others] = [less(t, "f1", 400), less(t, "f1", 400), less(t, "f1", 400), less(t, "f1", 400)];
    expect(first).toBe(0);
    for (const l of others) expect(l).toBeGreaterThan(0);
    expect([less(t, "f2", 400), less(t, "f1", 400), less(t, "f1", 9000)]).toEqual([0, 0, 0]);
  }
  const weapons = (...all: readonly Ev[]): number => { vi.advanceTimersByTime(9000); heard.length = 0; for (const e of all) { vi.advanceTimersByTime(105); v.say(e); } return heard.filter(([name]) => name === "blow").length; }, one = (t: string, by = "f1"): Ev => ({ t, by, rib: 1, n: 5 });
  expect([weapons(one("wound"), one("wound"), one("wound")), weapons(one("block"), one("batter")), weapons(one("batter"), one("batter", "f2"))]).toEqual([1, 1, 2]);
  vi.useRealTimers();
});
test("a ship that was on its way is heard to arrive when it comes, once; one that another ship calls only comes alongside", () => {
  const v = voice(), soon = { ...fight([foe("f1", "picket")]), comes: [{ kind: "wrecker", in: 2, slot: 1 }] } as Fight, names = (e: Ev): unknown[] => { heard.length = 0; v.say(e); return heard.map(([name]) => name); };
  v.knows(soon);
  expect(names({ t: "enter", id: "f5", kind: "clerk" })).toEqual(["comes"]);
  // The board after that turn is told before the turn is played.
  v.knows(fight([foe("f1", "picket"), foe("f6", "wrecker")]));
  expect(names({ t: "enter", id: "f6", kind: "wrecker" })).toEqual(["arrives"]);
  expect(names({ t: "enter", id: "f7", kind: "wrecker" })).toEqual(["comes"]);
});
test("a container is put away with another sound than a wreck, once, as it stands: a hand that only begins to carry it in is not heard", () => {
  const names = (...all: readonly Ev[]): unknown[] => { const v = voice(); v.knows(fight([])); heard.length = 0; all.forEach(v.say); return heard.filter(([name]) => name === "stows").map(([, what]) => what); };
  const carried = (id: string, brief: boolean) => beats([{ t: "stow", id, rib: 2, arm: "a1" }], null, brief).list.toSorted((a, b) => a.at - b.at);
  for (const brief of [false, true]) {
    expect([names(...carried("c1", brief).map((b) => b.e)), names(...carried("k4", brief).map((b) => b.e))]).toEqual([["box"], ["wreck"]]);
    // Said as the hand sets out, and it stands when the hand has it there, however fast the turn is.
    const said = carried("c1", brief).find((b) => b.e.t === "down")!, stands = carried("c1", brief).find((b) => b.e.t === "stowed")!;
    expect([names({ t: "stow", id: "c1", rib: 2, arm: "a1" }), said.at + Number(said.e.in)]).toEqual([[], stands.at]);
  }
  // What a rule puts there is there at once; what her hands hold as the fight is won stays in them.
  expect([names({ t: "stow", id: "k4", rib: 2 }), names({ t: "stow", id: "k4" })]).toEqual([["wreck"], []]);
});
test("a missile taken out of its flight is the one's who sent it, and is taken once", () => {
  const v = voice(), there = [foe("f1", "picket"), foe("f3", "turretA")];
  const all = (...es: readonly Ev[]): unknown[][] => { heard.length = 0; es.forEach(v.say); return [...heard]; };
  v.knows(fight(there));
  expect(all({ t: "snatch", arm: "a1", from: "f3", id: "s7", n: 4 }, { t: "grab", arm: "a1", to: "s7" })).toEqual([["grip", { whose: "court" }]]);
  all({ t: "lob", by: "f3", id: "s8", rib: 2, n: 4 });
  expect(all({ t: "grab", arm: "a2", to: "s8" })).toEqual([["grip", { whose: "court" }]]);
  // A page that is opened in the middle of a fight has seen none of that.
  const later = voice(), flying: Fight["things"][number] & { by: string } = { id: "s9", kind: "shell", n: 4, of: null, by: "f3", rib: null, home: null, left: null, land: 2 };
  later.knows({ ...fight(there), things: [flying] });
  heard.length = 0;
  later.say({ t: "grab", arm: "a1", to: "s9" });
  expect(heard).toEqual([["grip", { whose: "court" }]]);
});
test("a fruit is heard once it is ripe, by what is in it; whoever gets it has the same note; and what a hand of hers has picked, or falls to her as the ship breaks, is a container like any other", () => {
  const hangs = (id: string, of: string) => ({ id, kind: "fruit", of, by: "f1", n: 4, rib: null, home: null, left: null }), v = voice();
  const on = (...ripe: readonly string[]): Fight => ({ ...fight([foe("f1", "orchard", ripe.map((id) => ({ t: "drinks", id })))]), things: [hangs("b1", "box"), hangs("b2", "fist"), hangs("b3", "drop"), hangs("b4", "box")] });
  const all = (...es: readonly Ev[]): unknown[] => { heard.length = 0; es.forEach(v.say); return heard.map(([name, what, i]) => (typeof i === "number" ? [name, what, i] : [name, what])); };
  v.knows(on("b1"));
  expect(all({ t: "grow", id: "b1", n: 2, now: 7 }, { t: "grow", id: "b2", n: 1, now: 2 })).toEqual([["ripens", "box", 0]]);
  expect(all({ t: "grab", arm: "a1", to: "b1" }, { t: "change", id: "b1", kind: "crate", n: 7 })).toEqual([["picks", "box"]]);
  // In a hand it is a container: thrown it bursts, put away it stands there as one does.
  expect(all({ t: "down", id: "b1", in: 340 })[0]).toEqual(["stows", "box"]);
  expect(all({ t: "gone", id: "b1" }).map((x) => (x as unknown[])[0])).toEqual(["burst"]);
  expect(all({ t: "act", by: "f1", act: "drinks" }, { t: "gone", id: "b2" })).toEqual([["eaten", "fist", 0]]);
  expect(all({ t: "break", id: "f1", why: "boss" }, { t: "change", id: "b3", kind: "crate", n: 7 }, { t: "stow", id: "b3", rib: 1 }).filter((x) => ["falls", "stows"].includes((x as string[])[0]!))).toEqual([["falls", "drop", 0], ["stows", "box"]]);
});
test("when all that hangs there is ripe at once the ship is heard first, and then each of them by itself", () => {
  const v = voice(), ids = ["b1", "b2", "b3"], of = ["box", "fist", "drop"];
  v.knows({ ...fight([foe("f1", "orchard", ids.map((id) => ({ t: "drinks", id })))]), things: ids.map((id, i) => ({ id, kind: "fruit", of: of[i]!, n: 4, rib: null, home: null, left: null })) });
  heard.length = 0; for (const id of ids) v.say({ t: "grow", id, n: 2, now: 7 });
  expect(heard).toEqual([["bears"], ["ripens", "box", 0], ["ripens", "fist", 1], ["ripens", "drop", 2]]);
});
test("the ships that come back are heard with what each of them struck her with, as the wall comes and as each is let out; and with each that is broken a third of the wall goes", () => {
  const v = voice(), names = (e: Ev): unknown[] => { heard.length = 0; v.say(e); return heard.map(([name]) => name); };
  v.knows({ ...fight([foe("f1", "appeal"), foe("f2", "boom")]), comes: [{ kind: "turretA", in: 3, slot: 2 }, { kind: "picket", in: 6, slot: 3 }] } as Fight);
  expect(names({ t: "pushes", id: "f1" })).toEqual(["hold", "again", "great"]);
  const niche = (at: number): unknown => { names({ t: "niche", id: "f1", at }); return heard[0]; };
  expect([0, 1, 2].map(niche)).toEqual([["tried", { by: "saw", whose: "bitaxi" }], ["tried", { by: "guillotine", whose: "court" }], ["tried", { by: "ram", whose: "melk" }]]);
  expect(names({ t: "lets", id: "f1" })).toEqual(["retried"]);
  expect(names({ t: "enter", id: "f5", kind: "turretA" })).toEqual(["retried"]);
  expect(names({ t: "break", id: "f2" })).toEqual(["third", "hull"]);
  expect(names({ t: "hurt", id: "f1", n: 1, by: "appeal" })).toEqual([]);
  expect(names({ t: "break", id: "f1", why: "boss" })).toEqual(["great", "chord", "chord"]);
});
test("as the Capstan comes each of its five hauls is heard in the picture in which it is in, and then its press, at whatever pace it comes; cut short, it is heard once", async () => {
  const { Entry, OUTSIDE } = await import("../client/fight/entry.ts");
  for (const pace of [1, 0.5]) {
    const v = voice(), entry = new Entry("f1", "capstan", pace), all: { readonly name: unknown; readonly what: unknown; readonly out: number }[] = [];
    v.knows(fight([foe("f1", "capstan"), foe("f2", "chain")]));
    for (let now = 0; !entry.over(now); now += 0.016) { heard.length = 0; entry.tells(now).forEach(v.say); for (const [name, what] of heard) all.push({ name, what, out: entry.hauled(now)! }); }
    const hauls = all.filter((q) => q.name === "tugs");
    expect(hauls.map((q) => q.what), `at ${pace}`).toEqual([1, 2, 3, 4, 5]);
    hauls.forEach((q, i) => expect(OUTSIDE - q.out, `haul ${i + 1} at ${pace}`).toBeCloseTo(2.4 + i, 5));
    expect(all.map((q) => q.name).filter((name) => name === "hooked" || name === "great" || name === "clacks"), `at ${pace}`).toEqual(["hooked", "great", "clacks"]);
    expect(all.at(-1)!.name).toBe("clacks");
  }
  const v = voice(), entry = new Entry("f1", "capstan", 1); v.knows(fight([foe("f1", "capstan"), foe("f2", "chain")])); entry.tells(0); heard.length = 0; entry.tells(0.1, true).forEach(v.say);
  expect(heard.filter(([name]) => name === "great")).toEqual([["great", "capstan.comes"]]);
});
test("the chain winds with one sound a turn, holds with another, and with its last length the music stands back until the press has shut, which is heard alone", () => {
  const holds = { on: false }, v = voice({ brief: () => false, caught: () => holds.on }), chain = (hull: number): Fight => fight([foe("f1", "capstan"), { ...foe("f2", "chain"), hull, max: 5 }]);
  const names = (f: Fight, ...es: readonly Ev[]): unknown[] => { heard.length = 0; v.knows(f); es.forEach(v.say); return heard.filter(([name]) => name !== "creeps").map(([name, what]) => (name === "waits" || name === "hauls" ? [name, what] : name)); };
  const hauls: readonly Ev[] = [{ t: "act", by: "f2", act: "haul" }, { t: "hurt", id: "f2", n: 1, by: "f2" }];
  names(chain(3));
  expect(names(chain(2), ...hauls)).toEqual([["hauls", 2]]);
  holds.on = true;
  expect(names(chain(2), { t: "caught", id: "f2" })).toEqual(["stands"]);
  holds.on = false;
  expect(names(chain(1), ...hauls)).toEqual([["waits", true], ["hauls", 1]]);
  expect(names(chain(5), { t: "batter", by: "f1", rib: 2, n: 24 }, { t: "act", by: "f2", act: "haul" }, { t: "mend", id: "f2", n: 4 })).toEqual([["waits", false], "presses", "batter"]);
});
test("each of the small ones is heard as it comes loose, their blows are one row, and the last of them ends in its own way", () => {
  const v = voice(), all = (...es: readonly Ev[]): unknown[] => { heard.length = 0; es.forEach(v.say); return heard.map(([name]) => name); };
  v.knows({ ...fight([foe("f1", "muster"), foe("f2", "muster"), foe("f3", "muster")]), comes: [{ kind: "muster", in: 2, slot: 3 }] } as Fight);
  expect(all(...["f4", "f5", "f6"].map((id) => ({ t: "enter", id, kind: "muster" })))).toEqual(["loose", "loose", "loose"]);
  all(...["f1", "f2", "f3"].map((by) => ({ t: "batter", by, rib: 1, n: 3 })));
  expect(heard.filter(([name]) => name === "batter").map(([, , how]) => (how as { less?: number }).less !== undefined)).toEqual([false, true, true]);
  expect([all({ t: "break", id: "f1" }), all({ t: "break", id: "f2", why: "boss" })]).toEqual([["one"], ["great", "chord", "chord"]]);
});
test("the Glasshouse, played: each planter is heard as it is let go, and as it breaks, on her or on the pane it is thrown back at; a pane creaks and holds, or goes; and what only cracked is whole again as the turn ends", () => {
  let s = board({ hand: ["palm:5", "palm", "palm", "palm", "palm"], deck: Array.from({ length: 12 }, () => "palm"), foes: ["glasshouse"], blood: 200 });
  const v = voice(), its = new Set(["plants", "potted", "creaks", "goes", "heals", "tumble", "batter", "dent"]), after = (key: string): unknown[] => { const told = events(s, key) as unknown as readonly Ev[]; s = press(s, key); v.knows(s as unknown as Fight); heard.length = 0; told.forEach(v.say); return heard.map(([name]) => name).filter((name) => its.has(name as string)); };
  const aloft = (): string => s.things.find((x) => x.kind === "shell")!.id, free = (): string => s.arms.find((a) => a.on === null)!.id;
  v.knows(s as unknown as Fight);
  expect(after("end")).toEqual(["plants"]);
  const pot = aloft(); after(`grab:${free()}:${pot}`);
  expect(after("end")).toEqual(["plants", "plants"]);
  expect(after(`throw:${pot}:f1`)).toEqual(["tumble", "potted", "creaks"]);
  // Two come down on her, three more are let go, and the pane that held is whole again.
  expect(after("end")).toEqual(["potted", "batter", "potted", "batter", "plants", "plants", "plants", "heals"]);
  s = { ...s, foes: s.foes.map((f) => ({ ...f, hull: PANE * 8 + 1 })) } as typeof s; const last = aloft(); after(`grab:${free()}:${last}`); after("end");
  s = { ...s, foes: s.foes.map((f) => ({ ...f, hull: PANE * 8 + 1 })) } as typeof s;
  expect(after(`throw:${last}:f1`)).toEqual(["tumble", "potted", "goes"]);
});
test("Sentence is heard once a turn as it comes nearer, and in the turn it falls the music stands back until it is down: that is one blow, whatever it breaks; it lifts off her, and the second time it breaks on her", () => {
  vi.useFakeTimers({ toFake: ["performance"] });
  const v = voice(), wall = (turn: number, left: number): Fight => ({ ...fight([foe("f1", "sentence", [0, 1, 2, 3, 4].map((rib) => ({ t: "shot", rib, n: 22, in: left })))]), turn });
  const heardOf = (f: () => void): unknown[][] => { vi.advanceTimersByTime(9000); heard.length = 0; f(); return heard.filter(([name]) => name !== "creeps"); }, say = (...all: readonly Ev[]): unknown[][] => heardOf(() => all.forEach(v.say));
  const blow: readonly Ev[] = [{ t: "act", by: "f1", act: "falls" }, { t: "falls", id: "f1", n: 112 }, ...[0, 1, 2, 3, 4].map((rib): Ev => ({ t: "batter", by: "f1", rib, n: 22 })), { t: "block", by: "f1", id: "c1", rib: 2, n: 22, left: 0 }, { t: "gone", id: "c1" }];
  v.knows(wall(3, 1)); expect(say({ t: "sinks", id: "f1", n: 1 })).toEqual([["nears", 1]]);
  expect(say({ t: "sheds", id: "t1", by: "f1" }, { t: "sheds", id: "t2", by: "f1" })).toEqual([["sheds", 0], ["sheds", 1]]);
  expect(heardOf(() => v.knows(wall(4, 0)))).toEqual([["waits", true]]);
  // The board after that turn is told before the turn is played.
  expect(heardOf(() => v.knows(wall(5, 3)))).toEqual([]);
  expect(say(...blow)).toEqual([["waits", false], ["downs", 112]]);
  expect(say({ t: "act", by: "f1", act: "rises" })).toEqual([["lifts"]]);
  expect(say({ t: "gone", id: "c2" }).map(([name]) => name)).toEqual(["burst"]);
  v.knows(wall(8, 0)); heardOf(() => v.knows({ ...wall(8, 0), foes: [], over: "won" }));
  expect(say(...blow, { t: "act", by: "f1", act: "ends" }, { t: "break", id: "f1", why: "boss" }).filter(([name]) => name !== "chord")).toEqual([["waits", false], ["downs", 112], ["great", "sentence.slides"]]);
  vi.useRealTimers();
});
test("Sentence that is broken by her hands before it falls has an end of its own, and nothing waits for it any more", () => {
  const v = voice(), f = fight([foe("f1", "sentence", [{ t: "shot", rib: 1, n: 4 }])]); v.knows(f); v.knows({ ...f, foes: [], over: "won" }); heard.length = 0;
  v.say({ t: "break", id: "f1", why: "boss" });
  expect(heard.filter(([name]) => name !== "chord")).toEqual([["waits", false], ["great", "sentence.breaks"]]);
});
test("on her way each light is heard as it goes, and she lets go of her breath only once the last of them is dark; to a boss she goes in silence, and with no light left she breathes as she sets out", async () => {
  const { heard: says } = await import("../client/sound/heard.ts"), { CUT } = await import("../client/sound/page.ts"), { sailing } = await import("../look/city/burns.ts");
  type Seen = Parameters<typeof says>[1]; const at = (lights: number, day: number, page: object = { at: "chart" }): Seen => ({ lights, day, page }) as unknown as Seen;
  const way = (from: Seen, to: Seen): readonly { readonly sound: string; readonly after: number }[] => [{ e: "sailed", days: 3 }, { e: "days", n: 3, lights: 3 }].flatMap((e) => says(e as Parameters<typeof says>[0], from, to)).map((b) => { const { sound, after = 0 } = b as { sound: string; after?: number }; return { sound, after }; });
  const all = way(at(20, 9), at(17, 12)), lights = all.filter((b) => b.sound === "day"), dark = sailing(20, 17, 3).dark;
  expect(lights).toHaveLength(3);
  lights.forEach((b, i) => expect(b.after + 1000 * CUT).toBeCloseTo(dark[i]!, 0));
  expect(all.find((b) => b.sound === "breath.out")!.after).toBeGreaterThan(dark.at(-1)!);
  expect(way(at(20, 9), at(17, 12, { at: "fight", rank: "boss" }))).toEqual([]);
  expect(way(at(0, 9), at(0, 12)).map((b) => b.sound)).toEqual(["breath"]);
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
// It went off on her rib, stood whole in its old place for a third of a second more, and its wound came after that (2026-12-23).
test("a ship that goes off is gone in that moment, and so is its wound there, though she was struck just before", () => {
  const goes: readonly Ev[] = [{ t: "blast", id: "f2", rib: 2, n: 16 }, { t: "leave", id: "f2" }, { t: "wound", by: "f2", rib: 2, n: 16 }];
  for (const events of [goes, [{ t: "wound", by: "f1", rib: 1, n: 20 } as Ev, ...goes]]) expect(new Set(events.slice(-3).map((e) => comes(events, events.indexOf(e)))).size).toBe(1);
});
// Ifeoma kept the ships quiet, the rules called that `still` as the board called the moment before the last ship breaks, and the music of the last fight was gone after its second turn (2026-12-23).
test("ships that are kept quiet do not end the music, and a hand that is put to sleep does not come out of her", () => {
  const quiet = (events(board({ hand: ["palm", "palm"], foes: [{ acts: [] }], people: ["ifeoma"] }), "end") as unknown as readonly Ev[]).filter((e) => e.t === "still");
  expect(quiet).not.toEqual([]);
  for (const e of [...quiet, { t: "out", arm: "a1", n: 2 }]) expect(of([foe("f1", "picket")], e)).toEqual([]);
});
test("her hands squeeze one after the other, and what they take is together what was done, with armour and with what comes on top", () => {
  for (const n of [8, 10, 13]) {
    const parts = beats([{ t: "squeeze", id: "f1", n: 10, hands: [["a1", 7], ["a2", 3]] }, { t: "hurt", id: "f1", n, by: "hands", left: 5 }]).list.filter((b) => b.e.t === "gives").toSorted((a, b) => a.at - b.at);
    expect(parts.reduce((sum, b) => sum + (b.e.n ?? 0), 0)).toBe(n);
    expect(new Set(parts.map((b) => b.at)).size).toBe(parts.length);
  }
});
/** What is seen of a turn, in the order it is seen. */
const seen = (o: Parameters<typeof board>[0], key: string) => beats(events(board({ crates: 5, turn: 2, foes: [{ hull: 100 }], ...o }), key) as unknown as readonly Ev[]).list.toSorted((a, b) => a.at - b.at);
// The hull went down to 26, and up again to 33, for the squeeze was told before the hit and seen after it (2026-12-24).
test("the hand under a Squeeze Engine closes as the other opens, a Parting Blow strikes then, and a hull that is struck twice never goes up", () => {
  for (const card of ["goodBoots", "goodBoots+metal", "sorryGun"]) {
    const list = seen({ hand: ["palm", card, "sling"], on: { a0: "f1", a1: card === "sorryGun" ? "f1" : "a0", a2: "c0" } }, "throw:c0:f1"), at = (t: string): number => list.find((b) => b.e.t === t)!.at, closes = list.filter((b) => b.e.t === "grips").map((b) => b.at);
    const hurts = list.filter((b) => b.e.t === "hurt"), left = hurts.map((b) => b.hull ?? b.e.left ?? NaN);
    expect(left, card).toEqual(hurts.map((_, i) => 100 - hurts.slice(0, i + 1).reduce((n, b) => n + (b.e.n ?? 0), 0)));
    expect(Math.round(card === "sorryGun" ? hurts.find((b) => b.e.by === "a1")!.at : at("grips")), card).toBe(Math.round(at("letgo")));
    // Double Stroke: the second time is one of its own.
    if (card === "goodBoots+metal") expect(closes[1]! - closes[0]!).toBeGreaterThan(80);
  }
});
test("where several hands open, the hand under a Squeeze Engine closes for each, one after another", () => {
  const list = seen({ hand: ["palm", "palm", "palm", "goodBoots", "ticklishBit"], on: { a0: "c0", a1: "c1", a2: "f1", a3: "a2", a4: "c2" } }, "drop:a4");
  const grips = list.filter((b) => b.e.t === "grips").map((b) => b.at);
  expect(grips.length).toBe(2);
  expect(grips[1]! - grips[0]!).toBeGreaterThan(80);
});
// Its number stood at her wound while it still flew from her brow (2026-12-24).
test("a ship that a Dead Ahead runs down and that is not caught strikes only when it is back in its bay", () => {
  const held = press(board({ hand: ["deadAhead"], on: { a0: "f1" }, crates: 6, turn: 3, foes: [{ kind: "picket", hull: 60, acts: [{ t: "shot", n: 9, rib: 3 }] }] }), "put:f1:0"), { list } = beats(events(held, "end") as unknown as readonly Ev[]), at = (of: (e: Ev) => boolean): number => list.find((b) => of(b.e))!.at;
  expect(at((e) => e.t === "wound" && e.by === "f1") - at((e) => e.t === "hurt" && e.by === "ram")).toBeGreaterThan(420);
});
test("a ship winds up when her hands are through and the ship before it has struck; a turn that is wanted quick is no longer for it", () => {
  const turn: readonly Ev[] = [{ t: "squeeze", id: "f3", n: 3, hands: [["a1", 3]] }, { t: "hurt", id: "f3", n: 3, by: "hands", left: 9 }, { t: "wound", by: "f1", rib: 1, n: 4 }, { t: "wound", by: "f2", rib: 2, n: 4 }, { t: "wound", by: "f3", rib: 3, n: 4 }];
  const { list, ms } = beats(turn), through = list.find((b) => b.e.t === "hurt")!.at, blows = list.filter((b) => b.e.t === "wound");
  blows.forEach((b, i) => expect(b.at - (b.winds ?? Infinity)).toBeGreaterThanOrEqual(i === 0 ? through : blows[i - 1]!.at));
  expect(beats(turn, null, true).ms).toBeLessThan(ms);
});
test("a ship that has longer has it once a turn, before its first blow, and says so as it sets out; a turn that is wanted quick knows nothing of it", () => {
  const turn: readonly Ev[] = [{ t: "wound", by: "f1", rib: 1, n: 4 }, { t: "wound", by: "f2", rib: 2, n: 4 }, { t: "wound", by: "f2", rib: 3, n: 4 }], longer = (by: string): number => (by === "f2" ? 500 : 0);
  const at = (l: typeof longer): readonly number[] => turn.map((_, i) => comes(turn, i, false, l)), [as, now] = [at(() => 0), at(longer)] as const, { list, ms } = beats(turn, null, false, longer), said = list.filter((b) => b.e.t === "looms");
  expect(now.map((t, i) => Math.round(t - as[i]!))).toEqual([0, 500, 500]);
  expect(ms - beats(turn).ms).toBe(500);
  expect(said.map((b) => [b.e.by, Math.round(b.at + (b.e.n ?? 0))])).toEqual([["f2", Math.round(now[1]!)]]);
  expect(beats(turn, null, true, longer)).toEqual(beats(turn, null, true));
});
test("in the new look each ship of the first act strikes or takes with a sound of its own, once; without it they have the weapons they had", async () => {
  const all = ["picket", "greaser", "bailiff", "wrecker", "limpet", "tagalong", "fireship", "bumboat", "seenAndNotHeard", "usualChannels", "ifEveryoneDidThat", "handsToYourself", "clerk"], there = all.map((kind, i) => foe(`f${i}`, kind));
  const does = (kind: string, by: string): readonly Ev[] => kind === "limpet" ? [{ t: "stick", by, arm: "a1" }] : kind === "bumboat" ? [{ t: "seize", by, id: "c1" }] : kind === "fireship" ? [{ t: "blast", id: by, n: 8 }, { t: "wound", by, rib: 1, n: 8 }] : [{ t: "wound", by, rib: 1, n: 8 }];
  const heardIn = async (): Promise<unknown[]> => {
    vi.resetModules();
    const v = (await import("../client/fight/voice.ts")).voice();
    v.knows(fight(there));
    return all.map((kind, i) => { heard.length = 0; does(kind, `f${i}`).forEach(v.say); return heard.filter(([name]) => name === "bite" || name === "blow" || name === "taking").map(([, what]) => what); });
  };
  vi.stubGlobal("document", {});
  const anew = await heardIn();
  vi.unstubAllGlobals();
  expect(anew.map((x) => (x as unknown[]).length)).toEqual(all.map(() => 1));
  expect(new Set(anew.flatMap((x) => x as unknown[])).size).toBe(all.length);
  expect((await heardIn()).slice(0, 4)).toEqual([["ram"], ["saw"], ["weight"], ["weight"]]);
});
test("in the new look the last ship of the act is not heard before it shuts its jaw over her, and with that the music begins; and its jaw is as loud whatever it costs", async () => {
  vi.resetModules(); vi.stubGlobal("document", {});
  const v = (await import("../client/fight/voice.ts")).voice(); vi.unstubAllGlobals();
  v.knows(fight([foe("f1", "usualChannels")]));
  const names = (...all: readonly Ev[]): unknown[] => { heard.length = 0; all.forEach(v.say); return heard.map(([name]) => name); };
  expect(names({ t: "hushed" }, { t: "shadows", id: "f1", n: 1200 }, { t: "beats", id: "f1" })).toEqual(["hold", "still"]);
  expect(names({ t: "snaps", id: "f1" }, { t: "pushes", id: "f1" })).toEqual(["snaps", "hold", "again"]);
  const jaw = (n: number): unknown => { v.say({ t: "ends", n: 1 }); heard.length = 0; v.say({ t: "wound", by: "f1", rib: 1, n }); return (heard.find(([name]) => name === "bite")?.[3] as { gain?: number }).gain; };
  expect([jaw(3), jaw(30)]).toEqual([0, 0]);
});
test("while the last ship of the act stands open and waits the music stands back: from when it tears itself loose until its ram has touched her, is held again, is undone, or is broken; and what follows its ram is a bite again", async () => {
  vi.resetModules(); vi.stubGlobal("document", {});
  let held = false;
  const v = (await import("../client/fight/voice.ts")).voice({ brief: () => false, caught: () => held }); vi.unstubAllGlobals();
  const at = (turn: number, torn?: number): Fight => ({ ...fight([{ ...foe("f1", "usualChannels"), memo: torn === undefined ? {} : { torn } } as never, foe("f2", "picket")]), turn } as Fight);
  const names = (does: () => void): unknown[] => { heard.length = 0; does(); return heard.filter(([name]) => ["waits", "rams", "bite", "sinks", "tears", "thrown"].includes(name as string)).map(([name, what]) => (name === "bite" ? what : name === "waits" || name === "thrown" ? `${String(name)} ${String(what)}` : name)); };
  const hit = (by: string): Ev => ({ t: "wound", by, rib: 1, n: 11 }), flies = (arm: string): Ev => ({ t: "letgo", arm, why: "made", from: "f1" });
  expect(names(() => v.knows(at(3)))).toEqual([]);
  expect(names(() => { v.knows(at(3, 3)); v.say({ t: "tears", id: "f1", n: 1350 }); v.say(flies("a1")); v.say(flies("a2")); })).toEqual(["waits true", "tears", "thrown 0", "thrown 1"]);
  expect(names(() => v.knows(at(4, 3)))).toEqual([]);
  // The board after that turn is said before the turn is played.
  expect(names(() => { v.knows(at(5, 3)); v.say(hit("f2")); })).toEqual(["raider.look"]);
  expect(names(() => v.say(hit("f1")))).toEqual(["waits false", "rams"]);
  expect(names(() => v.knows(at(5, 3)))).toEqual([]);
  v.knows(at(4, 3)); held = true;
  expect(names(() => v.knows(at(4, 3)))).toEqual(["waits false"]);
  held = false; v.knows(at(4, 3));
  expect(names(() => v.knows(at(3)))).toEqual(["waits false"]);
  v.knows(at(4, 3));
  expect(names(() => v.say({ t: "break", id: "f1" } as Ev))).toEqual(["waits false", "sinks"]);
});
test("what the last ship of the act does at the hands that hold it is further away each time nothing else has happened, and near again after that", async () => {
  vi.resetModules(); vi.stubGlobal("document", {});
  const v = (await import("../client/fight/voice.ts")).voice(); vi.unstubAllGlobals();
  v.knows(fight([foe("f1", "usualChannels")]));
  const often = (...all: readonly Ev[]): unknown[] => { heard.length = 0; all.forEach(v.say); return heard.filter(([name]) => name === "strains").map(([, n]) => n); }, hauls: Ev = { t: "strains", id: "f1" };
  expect(often(hauls, hauls, { t: "over", id: "a1" }, hauls, { t: "touch", arm: "a1" }, hauls)).toEqual([0, 1, 2, 0]);
});
test("what comes in silence thins the music until its own touch, whoever else strikes and whatever the board says of the ships meanwhile, and that touch is the heaviest", async () => {
  vi.resetModules(); vi.stubGlobal("document", {});
  const v = (await import("../client/fight/voice.ts")).voice(), there = fight([foe("f1", "seenAndNotHeard"), foe("f2", "picket")]), hit = (by: string): Ev => ({ t: "wound", by, rib: 1, n: 6 });
  vi.unstubAllGlobals();
  const thins = (...all: readonly Ev[]): unknown[] => { heard.length = 0; all.forEach(v.say); return heard.filter(([name]) => name === "thins").map(([, ms]) => ms); };
  v.knows(there);
  expect(thins({ t: "looms", by: "f1", n: 900 }, hit("f2"))).toEqual([900]);
  expect(thins(hit("f1"), hit("f1"))).toEqual([0]);
  // The board says again who is there in the middle of the turn: on the built page that had ended the silence before the ship had come.
  thins({ t: "looms", by: "f1", n: 900 }); heard.length = 0; v.knows(there); v.say(hit("f1"));
  expect(heard.filter(([name]) => name === "thins" || name === "bite").map(([name, what, , how]) => [name, what, (how as { gain?: number } | undefined)?.gain])).toEqual([["thins", 0, undefined], ["bite", "ambush.look", 0]]);
});
