// A run that was saved goes on in the next build. Any word that changed made it "from another version", and the next run
// was written over it (2026-12-22). The runs in fixtures/ are the test player's, saved by that commit's own code.

import { readFileSync } from "node:fs";
import { expect, onTestFinished, test } from "vitest";
import { ENVELOPE_VERSION, namespaceOf } from "../../../packages/shell/src/game.ts";
import { memoryStore, readSlot, writeSlot } from "../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../packages/shell/src/session/session.ts";
import { type Shape, contentOf, engine } from "../client/engine.ts";
import { profiles } from "../client/streak.ts";
import { KINDS } from "../content/foes.ts";
import { book, run } from "../content/index.ts";
import { RESTS } from "../content/parts/found.ts";
import type { State } from "../fight/types.ts";
import { seatsOf } from "../rules/reckon.ts";
import type { RunState } from "../rules/types.ts";
import { ask } from "./board.ts";

const game = { id: "viviston", ns: namespaceOf("viviston"), engine };
type Kept = { readonly hash: string; readonly saves: Readonly<Record<string, RunState>> };
const kept = (commit: string): Kept => JSON.parse(readFileSync(new URL(`./fixtures/saves-${commit}.json`, import.meta.url), "utf8")) as Kept;
const old = kept("493ad4aca");
/** What the page finds when that run lies in the slot. */
const opened = (state: RunState, hash = old.hash) => {
  const store = memoryStore();
  writeSlot<Shape>(store, { v: ENVELOPE_VERSION, game: game.ns, schema: engine.schema, contentHash: hash, variant: null, state, profile: profiles.fresh, kept: null, rec: null, undo: null } as Parameters<typeof writeSlot<Shape>>[1]);
  return readSlot<Shape>(store, expectOf<Shape>(game));
};

/** What it did not remember (2026-12-24): what each ship has cost her, and at which stops those stand who come back; whoever stands at one is promised no more. */
const unknown = () => ({ cost: expect.any(Object), returns: expect.any(Array), promises: expect.any(Array) });
/** The same with nobody burning her who does not any more (2026-12-23), and with what it did not remember. */
const unburnt = (state: RunState): RunState => { const s = structuredClone(state) as any; Object.assign(s, unknown()); for (const f of s.place.fight?.foes ?? []) f.acts = f.acts.filter((a: any) => a.t !== "graze" || KINDS[f.kind]?.does?.["graze"]); /* what is small takes only 1 off a Lyrebird now: it has the share it had left of the hull it has now */ for (const f of s.place.fight?.foes ?? []) if (f.kind === "bouncer") [f.hull, f.max] = [f.hull, f.max].map((n: number) => Math.ceil((n * KINDS["bouncer"]!.hull) / 51)); return s; };

test.each(Object.entries(old.saves))("a run saved by an older build stands where it stood, and goes on: %s", (_what, state) => {
  expect(old.hash).not.toBe(engine.contentHash(null));
  const slot = opened(state);
  if (slot.kind !== "ok") throw new Error(slot.kind);
  if (state.place.at !== ("lifeboat" as string)) expect(slot.envelope.state).toEqual(unburnt(state));
  let s: RunState = slot.envelope.state, dice = 7;
  for (let i = 0; i < 60 && run.ended(s) === null; i++) {
    const { legal } = run.observe(s);
    dice = (dice * 48271) % 2147483647;
    const r = run.step(s, legal[dice % legal.length]!.key);
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
});

test("what joined her keeps its order on her strip, and when one leaves, those behind it close up; also in a run an older build saved", () => {
  // An older build wrote down a place for each, and those are not asked any more.
  const joined = ["hug", "cork", "hush"].map((id, i) => ({ uid: `old${i}`, id, level: 0 as const, way: null, from: "port", berth: 2 - i })), port = Object.values(old.saves).find((s) => s.place.at === "port")!;
  const had: RunState = { ...port, deck: [...port.deck.filter((c) => c.from === "start"), ...joined], containers: 2, asks: [{ ask: "home", back: true, then: [] }] };
  expect([...seatsOf(had.deck)]).toEqual([["old0", 0], ["old1", 1], ["old2", 2]]);
  const r = run.step(had, "home:old0"); if (!r.ok) throw new Error(r.why);
  expect([...seatsOf(r.state.deck)]).toEqual([["old1", 0], ["old2", 1]]);
});

// Until 2026-12-23 a part went home from a dock for nothing.
test("a run saved in the middle of a dock goes on, and what went home before is reckoned in", () => {
  const port = old.saves["3 port"] as RunState, s = inTheSlot(port as unknown as Old), { page } = run.observe(s);
  expect("at" in page && page.at === "port" && page.home).toEqual({ open: true, why: null, price: port.tally.home, next: port.tally.home + 1 });
  // One who had been asked already which it is, and could not pay now, pays what there is.
  const asked = inTheSlot({ ...port, containers: 1, asks: [{ ask: "home", back: true, then: [] }] }), r = run.step(asked, `home:${port.deck[0]!.uid}`);
  if (!r.ok) throw new Error(r.why);
  expect([r.state.containers, r.state.deck.length, r.state.place.at]).toEqual([0, port.deck.length - 1, "port"]);
});

/** What a state was made of until 2026-12-22, where people asked one at a time. */
type Old = Omit<RunState, "place" | "asks"> & { place: unknown; asks: unknown[] };
const old3 = old.saves["3 lifeboat"] as unknown as Old & { place: { readonly who: string; readonly behind: number } };
const inTheSlot = (s: Old): RunState => { const slot = opened(s as RunState); if (slot.kind !== "ok") throw new Error(slot.kind); return slot.envelope.state; };

test("a run saved in a lifeboat finds everybody there who was left", () => {
  const { who, behind } = old3.place, s = inTheSlot(old3), [ask] = s.asks;
  expect(behind).toBe(2);
  if (ask?.ask !== "aboard") return expect.fail("nobody asks");
  expect(ask).toMatchObject({ who: [who, expect.any(String), expect.any(String)], from: "lifeboat" });
  expect(new Set(ask.who).size).toBe(3);
  for (const id of ask.who) expect(old3.people.map((p) => p.id)).not.toContain(id);
  expect({ at: s.at, been: s.been, deck: s.deck, people: s.people, blood: s.blood, place: s.place }).toEqual({ at: old3.at, been: old3.been, deck: old3.deck, people: old3.people, blood: old3.blood, place: { at: "chart" } });
});

test("whom she had been told of is still there, and nobody who had gone by comes back", () => {
  const [one, two] = Object.keys(book.people).filter((id) => book.people[id]?.tier === "plain" && !old3.shown.people.includes(id)) as [string, string];
  const place = { ...old3.place, behind: 1, known: [one] };
  expect(inTheSlot({ ...old3, place, shown: { ...old3.shown, people: [...old3.shown.people, one, two] } }).asks).toEqual([{ ask: "aboard", who: [old3.place.who, one], from: "lifeboat", deal: null }]);
  expect(inTheSlot({ ...old3, place: { ...old3.place, behind: 0 } }).asks).toEqual([{ ask: "aboard", who: [old3.place.who], from: "lifeboat", deal: null }]);
});

test("a run saved while somebody was coming aboard asks first", () => {
  const seam = old.saves["2 seam"] as unknown as Old, s = inTheSlot({ ...seam, people: [], asks: [{ ask: "aboard", who: "obuya", from: "boss" }] });
  expect(s.asks).toEqual([{ ask: "aboard", who: ["obuya"], from: "boss", deal: null }]);
  expect(s.people).toEqual([]);
});

// 2026-12-23: these people got other rules. What the old ones had noted in a fight is still there, and says nothing any more.
const ANEW = ["agnieszka", "ifeoma", "sixtieth", "lunt", "bernadette", "norm", "lucian", "maud", "usher", "fatoumata", "abernathys"];
const NOTED = { "agnieszka.at": "3:1", "ifeoma.up": 1, "lunt.on": "f1", "bernadette.first": "0:f1" };
test.each(ANEW)("a run saved with %s aboard goes on, on the chart and in the middle of a fight", (id) => {
  for (const what of ["1 chart", "3 fight boss late"]) {
    const saved = structuredClone(old.saves[what]) as any;
    saved.people = [{ id, counts: {} }];
    if (saved.place.fight !== undefined) {
      const { fight } = saved.place;
      fight.people = [{ id, counts: {} }];
      fight.notes = { ...fight.notes, ...NOTED };
      for (const f of fight.foes) f.memo = { ...f.memo, lifted: fight.turn, owed: 1 };
    }
    const slot = opened(saved);
    if (slot.kind !== "ok") throw new Error(slot.kind);
    let s: RunState = slot.envelope.state, ended = 0;
    expect(s.people.map((p) => p.id)).toEqual([id]);
    for (let i = 0, dice = 11; i < 200 && run.ended(s) === null; i++) {
      const { legal } = run.observe(s);
      dice = (dice * 48271) % 2147483647;
      // Every fourth act ends the turn, where that can be done: most of the rules speak then.
      const key = i % 4 === 3 ? legal.find((a) => a.key === "f:end")?.key : undefined;
      if (key !== undefined) ended++;
      const r = run.step(s, key ?? legal[dice % legal.length]!.key);
      if (!r.ok) throw new Error(r.why);
      s = r.state;
    }
    expect(ended).toBeGreaterThan(0);
  }
});

const withRows = (): void => {
  const { strikes, hulls } = book.numbers;
  Object.assign(book.numbers, { strikes: [1, 1.5, 1.5], hulls: [1, 1.2, 1.2] });
  onTestFinished(() => void Object.assign(book.numbers, { strikes, hulls }));
};
// 2026-12-23: from the second act on every ship may strike harder than it did until then, and have more hull.
test("a fight saved while its ships still burned her goes on: only the two that burn now still do, and every other act stands", () => {
  const { hash, saves } = kept("59d0d7c13"), was = (saves["2 fight"]!.place as any).fight;
  expect(was.foes.map((f: any) => [f.kind, f.acts.some((a: any) => a.t === "graze")])).toEqual([["tick", true], ["bouncer", true]]);
  const slot = opened(saves["2 fight"]!, hash);
  if (slot.kind !== "ok") throw new Error(slot.kind);
  const { fight } = slot.envelope.state.place as any;
  expect(fight.foes.map((f: any) => f.acts)).toEqual([was.foes[0].acts, was.foes[1].acts.filter((a: any) => a.t !== "graze")]);
  expect(run.step(slot.envelope.state, "f:end").ok).toBe(true);
  // A build whose ships have other rules is another build, or nobody would look at the run it finds.
  expect(contentOf(KINDS)).toBe(engine.contentHash(null));
  expect(contentOf({ ...KINDS, bouncer: { ...KINDS["bouncer"], text: "Burns." } })).not.toBe(engine.contentHash(null));
});
test("a run saved in the second act before ships struck harder there goes on: the fight she stands in keeps its blows, and the next has the new ones", () => {
  const { hash, saves } = kept("59d0d7c13");
  expect(hash).not.toBe(engine.contentHash(null));
  const open = (state: RunState): RunState => { const slot = opened(state, hash); if (slot.kind !== "ok") throw new Error(slot.kind); expect(slot.envelope.state).toEqual(unburnt(state)); return slot.envelope.state; };
  const press = (s: RunState, key: string): RunState => { const r = run.step(s, key); if (!r.ok) throw new Error(r.why); return r.state; };
  const fightOf = (s: RunState): any => (s.place.at === "fight" ? s.place.fight : null);
  const before = book.numbers.foeHits.hard;
  withRows();

  // The blows shown as it was saved come as they were shown; those after are what the ships strike with now, by the old measure and one more for the siege on the first of each ship.
  const blows = fightOf(saves["2 fight"]!).foes.flatMap((f: any) => { const { n } = KINDS[f.kind]!; return Array.from({ length: n["bays"] ?? 1 }, (_, i) => Math.round(Number(n["hit"]) * before) + (i === 0 ? 1 : 0)); });
  let s = open({ ...saves["2 fight"]!, place: { ...saves["2 fight"]!.place, fight: { ...fightOf(saves["2 fight"]!), blood: 9999 } } } as RunState), turns = 0;
  for (; turns < 4 && fightOf(s) !== null; turns++) {
    expect(fightOf(s).hits).toBe(before);
    expect(fightOf(s).foes.map((f: any) => f.max)).toEqual(fightOf(unburnt(saves["2 fight"]!)).foes.map((f: any) => f.max));
    expect(fightOf(s).foes.flatMap((f: any) => f.acts.flatMap((x: any) => (x.t === "shot" ? [x.n] : [])))).toEqual(turns === 0 ? [11, 17] : blows);
    s = press(s, "f:end");
  }
  expect(turns).toBe(4);

  let met = open(saves["2 chart"]!);
  for (let i = 0, dice = 3; i < 200 && fightOf(met) === null; i++) {
    const { legal } = run.observe(met);
    dice = (dice * 48271) % 2147483647;
    met = press(met, legal[dice % legal.length]!.key);
  }
  expect([met.act, fightOf(met).hits]).toEqual([2, before * 1.5]);
  for (const f of fightOf(met).foes) expect(f.max, f.kind).toBe(Math.round(KINDS[f.kind]!.hull * 1.2));
});

// The ships at a way out had several pairs of numbers within that day.
test.each([{}, { hits: 1.3, hulls: 1 }, { hits: 1.3 * 1.3, hulls: 1.1 }])("a run saved inside the fight at a way out keeps the blows and the hull of that fight: %o", (laid) => {
  withRows();
  const saved = structuredClone(old.saves["3 fight boss late"]) as any, { fight } = saved.place;
  // Without its shutters, which are called again.
  Object.assign(fight, { blood: 9999, foes: fight.foes.slice(0, 1), ...laid });
  const had = new Map<string, number>(fight.foes.map((f: any) => [f.id, f.max]));
  let s = inTheSlot(saved), called = 0;
  for (let turn = 0; turn < 8 && s.place.at === "fight"; turn++) {
    const now = s.place.fight as State;
    expect([now.hits, now.hulls]).toEqual([fight.hits, fight.hulls]);
    for (const f of now.foes) if (had.has(f.id)) expect(f.max, f.id).toBe(had.get(f.id)); else { called++; expect(f.max, f.id).toBe(Math.round(KINDS[f.kind]!.hull * (fight.hulls ?? 1))); }
    const r = run.step(s, "f:end");
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
  expect(called).toBeGreaterThan(0);
});

test("one that names what is no longer there is refused, whatever it is", () => {
  const { "3 fight boss late": fight, "1 chart": chart } = old.saves as Readonly<Record<string, RunState>>;
  const broken: ((s: any) => void)[] = [(s) => { s.deck[0].id = "gone"; }, (s) => { s.people = [{ id: "gone", counts: {} }]; }, (s) => { s.arms[0] = "gone"; }, (s) => { s.chart.stops.find((x: any) => x.group !== null).group = "gone"; }];
  for (const harm of broken) { const s = structuredClone(chart); harm(s); expect(opened(s as RunState).kind).toBe("stale"); }
  for (const harm of [(s: any) => { s.place.fight.foes[0].kind = "gone"; }, (s: any) => { s.place.fight.deck[0].card = "gone"; }]) { const s = structuredClone(fight); harm(s); expect(opened(s as RunState).kind).toBe("stale"); }
  expect(opened({} as RunState).kind).toBe("stale");
});

// Parts with new rules since 23 December 2026, with what their old rules had left behind in a fight.
// The Reprisal is among them: for some hours of that day it had another rule, and a fight can have been saved under it.
const REMADE = ["goodSilver", "politeCough", "looseOne", "halfABridge", "bigLoudOne", "dinnerGong", "longNose", "dogLead", "doorstop", "bagOfBolts", "coatHooks", "holdStill", "pouch", "itchyPalm",
  "everybodyPull", "idleHands", "handMeDown", "bootScraper", "churchOrgan", "frontDoor", "fatLip", "sundayBest", "milkTeeth", "sorryGun", "whip", "coldHands", "mother", "goodBoots"];
const LEFT = { swung: 3, struck: 1, rung: 2, "hush f2": 3, quick: 0, carrying: 0, cuts: 2, cut: 3 };
test.each([null, "own", "metal"] as const)("a run saved with the parts of old rules in play, and one of their throws in the air, goes on: %s", (way) => {
  for (const by of [0, 4]) {
    const saved = structuredClone(old.saves["3 fight boss late"]) as any, { fight } = saved.place, at = (i: number): string => REMADE[(i + by) % REMADE.length]!;
    for (const [i, a] of fight.arms.entries()) Object.assign(a, { card: at(i), way, grip: 4, memo: { ...LEFT } });
    for (const [i, c] of fight.deck.entries()) Object.assign(c, { card: at(i + fight.arms.length), way });
    Object.assign(fight.things[0], { home: null, land: "f2", air: 1, words: { card: "bigLoudOne", way } });
    Object.assign(fight.things[1], { home: null, rib: 2, stands: true });
    const slot = opened(saved);
    if (slot.kind !== "ok") throw new Error("why" in slot ? slot.why : slot.kind);
    let s: RunState = slot.envelope.state, ended = 0;
    for (let i = 0, dice = 11 + by; i < 200 && run.ended(s) === null; i++) {
      const { legal } = run.observe(s);
      dice = (dice * 48271) % 2147483647;
      const key = i % 6 === 5 ? legal.find((a) => a.key === "f:end")?.key : undefined;
      if (key !== undefined) ended++;
      const r = run.step(s, key ?? legal[dice % legal.length]!.key);
      if (!r.ok) throw new Error(r.why);
      s = r.state;
    }
    expect(ended).toBeGreaterThan(1);
  }
});

test.each(["ngaire", "pim", "keepDry", "ifeoma"])("a run saved with %s aboard, wrecks adrift and what the old rule had tied together, goes on", (who) => {
  // Their rules are others since 23 December 2026.
  const saved = structuredClone(old.saves["3 fight boss late"]) as any, { fight } = saved.place;
  for (const aboard of [saved.people, fight.people]) if (!aboard.some((p: { id: string }) => p.id === who)) aboard.push({ id: who, counts: {} });
  const [one, two, tied] = fight.things, arm = fight.arms.find((a: { on: string | null }) => a.on === null);
  Object.assign(one, { kind: "wreck", of: "pike", n: 5, home: null, rib: null, stands: false, left: 2 });
  Object.assign(two, { kind: "wreck", of: "oyster", n: 9, home: null, rib: null, stands: false, left: 0 });
  Object.assign(tied, { kind: "crate", n: 14, bag: ["crate", "crate"], home: null, rib: null, stands: false, left: null, held: 1, memo: { ngaire: 1, each: 0 } });
  expect(arm).toBeDefined();
  arm.on = tied.id;
  const slot = opened(saved);
  if (slot.kind !== "ok") throw new Error("why" in slot ? slot.why : slot.kind);
  let s: RunState = slot.envelope.state, ended = 0;
  for (let i = 0, dice = 5; i < 120 && run.ended(s) === null; i++) {
    const { legal } = run.observe(s), end = i % 5 === 4 ? legal.find((a) => a.key === "f:end")?.key : undefined;
    dice = (dice * 48271) % 2147483647;
    if (end !== undefined) ended++;
    const r = run.step(s, end ?? legal[dice % legal.length]!.key);
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
  expect(ended).toBeGreaterThan(1);
});

// Six parts rest since 23 December 2026, and every ship has another row. What had been laid out before that lies there as it was.
test("parts that rest now stay where an older build had laid them, and in the deck of whoever has them", () => {
  const card = (id: string) => ({ id, level: 0 as const, way: null }), [one, two] = RESTS as readonly [string, string];
  const goes = (from: RunState, first: string): RunState => {
    let s = from, dice = 7;
    for (let i = 0; i < 80 && run.ended(s) === null; i++) {
      const { legal } = run.observe(s);
      dice = (dice * 48271) % 2147483647;
      const r = run.step(s, i === 0 ? first : legal[dice % legal.length]!.key);
      if (!r.ok) throw new Error(r.why);
      s = r.state;
      if (i === 0) expect(s.deck.map((c) => c.id)).toEqual(expect.arrayContaining([...RESTS]));
    }
    return s;
  };
  const joined = RESTS.map((id, i) => ({ uid: `rest${i}`, id, level: 0, way: null, from: "picket" }));
  for (const what of ["3 ask wrecks", "3 graveyard", "3 port"]) {
    const saved = structuredClone(old.saves[what]) as any;
    saved.deck = [...saved.deck.filter((c: { from: string }) => c.from === "start"), ...joined];
    saved.containers = 0;
    delete saved.shown.left;
    if (what === "3 ask wrecks") saved.asks[0].wrecks = saved.asks[0].wrecks.map((w: object) => ({ ...w, parts: [card(one), card(two)], fate: null }));
    if (what === "3 graveyard") for (const t of saved.place.things) if (t.card) t.card = card(one);
    if (what === "3 port") for (const d of saved.place.deals) if (d.goods.kind === "part") d.goods.card = card(two);
    const s = inTheSlot(saved);
    expect(s, what).toEqual({ ...saved, ...unknown() });
    if (what === "3 ask wrecks") {
      const after = goes(s, `graft:0:${one}`);
      expect(after.shown.left).toBeDefined();
    } else if (what === "3 port") {
      const { legal } = run.observe({ ...s, containers: 9 }), deal = legal.find((a) => a.do === "deal" && s.place.at === "port" && s.place.deals[a.deal]?.goods.kind === "part");
      const bought = goes({ ...s, containers: 9 }, deal!.key);
      expect(bought.tally.paid).toBeGreaterThan(s.tally.paid);
    } else goes(s, run.observe(s).legal[0]!.key);
  }
});

// 2026-12-23, and once more on 2026-12-24: a Paired Palm got another rule.
test("a run saved in the middle of a fight with Paired Palms in it goes on, by the new rule", () => {
  const saved = structuredClone(old.saves["3 fight boss late"]) as any, { fight } = saved.place, all = [...fight.arms, ...fight.deck, ...fight.gone];
  for (const c of all) Object.assign(c, { card: "palm", way: "own", learned: [], memo: {} });
  const slot = opened(saved);
  if (slot.kind !== "ok") throw new Error(slot.kind);
  let s: RunState = slot.envelope.state;
  if (s.place.at !== "fight") throw new Error(s.place.at);
  const f = ask(s.place.fight as State), a = f.s.arms[0]!;
  expect(f.power(a) - a.grip, "no more for every other Palm she has").toBeLessThanOrEqual(2);
  for (let i = 0; i < 40 && run.ended(s) === null; i++) {
    const { legal } = run.observe(s), r = run.step(s, (i % 4 === 3 ? legal.find((k) => k.key === "f:end") : undefined)?.key ?? legal[(i * 7) % legal.length]!.key);
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
});
