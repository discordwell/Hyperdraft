// A run that was saved goes on in the next build. Any word that changed made it "from another version", and the next run
// was written over it (2026-12-22). The runs in fixtures/ are the test player's, saved by that commit's own code.

import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { ENVELOPE_VERSION, namespaceOf } from "../../../packages/shell/src/game.ts";
import { memoryStore, readSlot, writeSlot } from "../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../packages/shell/src/session/session.ts";
import { type Shape, contentOf, engine } from "../client/engine.ts";
import { profiles } from "../client/streak.ts";
import { KINDS } from "../content/foes.ts";
import { run } from "../content/index.ts";
import { RESTS } from "../content/parts/found.ts";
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

/** Pressed at random for a while. */
const goesOn = (from: RunState): void => {
  let s = from, dice = 7;
  for (let i = 0; i < 80 && run.ended(s) === null; i++) {
    const { legal } = run.observe(s);
    dice = (dice * 48271) % 2147483647;
    const r = run.step(s, legal[dice % legal.length]!.key);
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
};

/** What it did not remember (2026-12-24): what each ship has cost her, and at which stops those stand who come back; whoever stands at one is promised no more. */
const unknown = () => ({ cost: expect.any(Object), returns: expect.any(Array), promises: expect.any(Array), bosses: expect.any(Array) });
/** The same with nobody burning her who does not any more (2026-12-23), and with what it did not remember. */
const unburnt = (state: RunState): RunState => { const s = structuredClone(state) as any; Object.assign(s, unknown()); for (const f of s.place.fight?.foes ?? []) f.acts = f.acts.filter((a: any) => a.t !== "graze" || KINDS[f.kind]?.does?.["graze"]); /* what is small takes only 1 off a Lyrebird now: it has the share it had left of the hull it has now */ for (const f of s.place.fight?.foes ?? []) if (f.kind === "bouncer") [f.hull, f.max] = [f.hull, f.max].map((n: number) => Math.ceil((n * KINDS["bouncer"]!.hull) / 51)); return s; };

test.each(Object.entries(old.saves))("a run saved by an older build stands where it stood, and goes on: %s", (_what, state) => {
  expect(old.hash).not.toBe(engine.contentHash(null));
  const slot = opened(state);
  if (slot.kind !== "ok") throw new Error(slot.kind);
  // The last battle begins again (below).
  if (state.place.at !== ("lifeboat" as string) && !(state.act === 3 && state.place.at === "fight" && state.place.rank === "boss")) expect(slot.envelope.state).toEqual(unburnt(state));
  goesOn(slot.envelope.state);
});

// Until 2026-12-26 the city fired at the last ship, and on Hard another lay behind it. Whoever was in that fight stands before it once more, landed at the city, with the blood and the containers she came with.
test("a run in the middle of the last fight of an older build has unloaded at the city, against the ship it was fighting, and that battle begins again", () => {
  const { hash, saves } = kept("48cafe0af"), runs = Object.values(saves).filter((s) => s.place.at === "fight"); expect(runs).toHaveLength(3);
  for (const was of runs) {
    const slot = opened(was, hash); if (slot.kind !== "ok") throw new Error(slot.kind);
    const s = slot.envelope.state, ship = was.place.at === "fight" ? was.place.group : "";
    expect([s.place, s.bosses.at(-1), s.blood, s.lights]).toEqual([expect.objectContaining({ at: "arrival", cargo: was.containers, flagship: ship, again: true }), ship, was.blood, was.lights]);
    const fights = run.step(s, "on"); expect(fights.ok && fights.state.place.at === "fight" && [fights.state.place.group, (fights.state.place.fight as { readonly turn: number }).turn]).toEqual([ship, 1]);
    goesOn(s);
  }
});

test("a run saved on the way keeps the last ship it was shown", () => {
  const { hash, saves } = kept("48cafe0af"), was = saves["hard chart"]!, slot = opened(was, hash); if (slot.kind !== "ok") throw new Error(slot.kind);
  expect(run.observe(slot.envelope.state).last).toBe((was as unknown as { readonly last: string }).last); goesOn(slot.envelope.state);
});

// Until 2026-12-28 the Eider burned for 5.2 on Hard, and whoever had met it went on with 59.599999999999994 blood.
test("a run that was saved with a broken number has the nearest whole one, and nobody who lives has none", () => {
  const { hash, saves } = kept("48cafe0af"), broken = (was: RunState, blood: number): RunState => { const s = structuredClone(was) as any; s.blood = blood; s.cost = { ...s.cost, leastSaid: 10.4 }; s.tally.bloodLost += 0.4; if (s.place.at === "fight") { s.place.fight.blood = blood; for (const f of s.place.fight.foes) f.acts.push({ t: "graze", n: 5.2, always: true }); } return s; };
  const chart = saves["hard chart"]!, fight = Object.values(old.saves).find((s) => s.place.at === "fight" && s.place.rank !== "boss")!; let fights = 0;
  for (const [was, by] of [[chart, hash], [fight, old.hash]] as const) for (const [blood, now] of [[59.599999999999994, 60], [38.4, 38], [0.3, 1]] as const) {
    const slot = opened(broken(was, blood), by); if (slot.kind !== "ok") throw new Error(slot.kind);
    const s = slot.envelope.state; expect([s.blood, s.tally.bloodLost, s.cost?.["leastSaid"]]).toEqual([now, was.tally.bloodLost, 10]);
    if (s.place.at === "fight") { fights += 1; const f = s.place.fight as any; expect([f.blood, f.foes.flatMap((x: any) => x.acts).filter((x: any) => x.n !== undefined && !Number.isInteger(x.n))]).toEqual([now, []]); }
    goesOn(s);
  }
  expect(fights).toBe(3);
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
const inTheSlot = (s: Old): RunState => { const slot = opened(s as RunState); if (slot.kind !== "ok") throw new Error(slot.kind); return slot.envelope.state; };

test("whoever sat in a lifeboat, or was to come back, in a run of an older build is still there", () => {
  const boat = old.saves["3 lifeboat"] as unknown as Old & { place: { readonly who: string; readonly behind: number } }, [ask] = inTheSlot(boat).asks;
  if (ask?.ask !== "aboard") throw new Error("nobody asks"); expect([ask.who[0], new Set(ask.who).size, ask.who.filter((id) => boat.people.some((p) => p.id === id))]).toEqual([boat.place.who, 1 + boat.place.behind, []]);
  const all = ["493ad4aca", "59d0d7c13"].flatMap((commit) => Object.values(kept(commit).saves)).filter((s) => s.promises.length > 0), ids = (of: readonly { readonly id: string }[]): string[] => of.map((p) => p.id).toSorted(); expect(all.length).toBeGreaterThan(0);
  const now = all.map((s) => inTheSlot(s as unknown as Old)); expect(now.map((s) => ids([...s.returns, ...s.promises]))).toEqual(all.map((s) => ids(s.promises))); expect(now.some((s) => s.returns.length > 0)).toBe(true);
});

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

test("one that names what is no longer there is refused, whatever it is", () => {
  const { "2 fight hard late": fight, "1 chart": chart } = old.saves as Readonly<Record<string, RunState>>;
  const broken: ((s: any) => void)[] = [(s) => { s.deck[0].id = "gone"; }, (s) => { s.people = [{ id: "gone", counts: {} }]; }, (s) => { s.arms[0] = "gone"; }, (s) => { s.chart.stops.find((x: any) => x.group !== null).group = "gone"; }];
  for (const harm of broken) { const s = structuredClone(chart); harm(s); expect(opened(s as RunState).kind).toBe("stale"); }
  for (const harm of [(s: any) => { s.place.fight.foes[0].kind = "gone"; }, (s: any) => { s.place.fight.deck[0].card = "gone"; }]) { const s = structuredClone(fight); harm(s); expect(opened(s as RunState).kind).toBe("stale"); }
  expect(opened({} as RunState).kind).toBe("stale");
});

// Six parts rest since 23 December 2026, and every ship has another row. What had been laid out before that lies there as it was.
test("parts that rest now stay where an older build had laid them, and in the deck of whoever has them", () => {
  const card = (id: string) => ({ id, level: 0 as const, way: null }), [one, two] = RESTS as readonly [string, string];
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
    goesOn(s);
  }
});
