// "You have to include pieces that, when you read them, they're connected even if it's just an algorithm throwing shit together" (the owner, 2026-12-27): an event says by name what of this run it is about, whoever comes back for it
// means the same one, and what is promised for the landing is there when she lands.

import { expect, test } from "vitest";
import { signalWords } from "../client/say.ts";
import { book } from "../content/index.ts";
import { aboutHere } from "../rules/about.ts";
import { grafted } from "../rules/reckon.ts";
import { anySignal } from "../rules/stock.ts";
import type { RunState } from "../rules/types.ts";
import { begin, must, quick, wander } from "./quick.ts";

test("an event names who or what of this run it is about, those who come back mean the same, and no gap is ever read", () => {
  const met = { named: 0, plain: 0, again: 0 };
  for (let seed = 1; seed <= 40; seed++) {
    const had = new Map<string, RunState["chosen"][number]["about"]>();
    wander(seed, (s) => {
      // Whoever is to come back means the one that it was about.
      const last = s.chosen.at(-1);
      if (last?.about !== undefined) for (const p of [...s.promises, ...s.returns]) if (book.signals[p.id]?.after === last.signal) { expect(p.about, p.id).toEqual(last.about); met.again++; }
      const { page, legal } = quick.observe(s);
      if (!("at" in page) || page.at !== "signal") return;
      const signal = book.signals[page.id]!, words = signalWords(page.id, page.about), all = [...words.says, ...page.choices.flatMap((c) => [words.choice(c.id), c.price, c.gain])].join(" ");
      expect(all, page.id).not.toMatch(/[{}]|undefined/);
      expect(page.choices.some((c) => legal.some((a) => a.key === `choose:${c.id}`)) || legal.some((a) => a.key === "leave"), page.id).toBe(true);
      const { who, left, uid, foe } = page.about ?? {};
      if (who !== undefined) expect(s.people.some((p) => p.id === who) || signal.after !== undefined, `${page.id}: ${who}`).toBe(true);
      if (left !== undefined) expect(s.people.some((p) => p.id === left), `${page.id}: ${left}`).toBe(false);
      if (uid !== undefined) expect(s.deck.some((c) => c.uid === uid), page.id).toBe(true);
      if (signal.last !== undefined) expect(signal.last, page.id).toContain(s.bosses.at(-1));
      if (foe !== undefined) expect(s.story.some((l) => l.what === "won"), page.id).toBe(true);
      if ((signal.about ?? []).length > 0) met[page.about === undefined ? "plain" : "named"]++;
      // Whoever comes back is about the one it was about when she chose that.
      const was = signal.after === undefined ? undefined : had.get(signal.after);
      for (const kind of signal.about ?? []) if (was?.[kind] !== undefined && kind !== "day" && kind !== "ahead" && kind !== "boss") { expect(page.about?.[kind], `${page.id}: ${kind}`).toBe(was[kind]); met.again++; }
      had.set(page.id, page.about);
    }, begin(seed, seed % 2 ? "hard" : "regular"));
  }
  expect(met.named).toBeGreaterThan(8); expect(met.again).toBeGreaterThan(1);
});

test("what is promised for the landing comes as she lands, the lights by the number that the chart says", () => {
  const gives = [{ v: "lights", n: 9 }, { v: "next", how: "rested" }] as const; let seen = 0;
  for (let seed = 1; seed <= 3; seed++) wander(seed, (s) => {
    if (s.place.at !== "chart" || s.asks.length > 0 || s.act !== book.numbers.acts) return;
    const at = { ...s, lights: 12, containers: 3, landing: [{ signal: "bets", choice: "bet", gives }] } as RunState, stop = quick.observe(at).chart.stops.find((x) => x.kind === "boss" && x.open);
    if (stop === undefined) return;
    const { state } = must(at, `go:${stop.id}`);
    expect(state.lights).toBe(stop.after.lights);
    expect(state.lights - must({ ...at, landing: [] }, `go:${stop.id}`).state.lights).toBe(9);
    expect([state.place.at, state.begins.filter((b) => b === "rested").length - at.begins.filter((b) => b === "rested").length]).toEqual(["arrival", 1]);
    seen++; return "stop";
  }, begin(seed));
  expect(seen).toBeGreaterThan(0);
});

// 2026-12-27, 392 runs counted: "House for Sale" had nothing for whoever had paid the house off in 18 of 36 runs, for every cubicle was full or there was no container left; so with Back from Home in 7 of 17, with The Shadow of a Hand in 5 of 14.
test("whatever state she is in, an event that comes has something she can do, and whoever comes back has something for her", () => {
  const at: RunState[] = [];
  for (const act of [1, 2, 3]) for (let seed = 1, n = 0; n < 3; seed++) wander(seed * 7 + act, (s, events) => (s.act === act && events.some((e) => e.e === "stop") && s.asks.length === 0 ? (at.push(s), n++, "stop") : undefined));
  const poor = { containers: 0 }, whole = (s: RunState) => ({ blood: s.bloodMax }), full = (s: RunState) => ({ racks: grafted(s) + s.containers });
  const worst: readonly ((s: RunState) => Partial<RunState>)[] = [() => ({}), () => poor, whole, full, () => ({ blood: 1 }), () => ({ lights: 1 }), () => ({ lights: 40 }), (s) => ({ ...poor, ...whole(s), racks: grafted(s) }), (s) => ({ ...whole(s), ...full(s), begins: ["weak"], awaits: ["lifeboat", "ports", "graveyard"] }), (s) => ({ ...poor, blood: 1, lights: 1, racks: grafted(s) })];
  const met = { came: 0, kept: 0, back: 0 }, ids = Object.keys(book.signals), can = (s: RunState): boolean => quick.legal(s).some((a) => a.key.startsWith("choose:"));
  for (const base of at) for (const [i, bad] of worst.entries()) for (const id of ids) {
    const s = { ...base, ...bad(base) } as RunState, { after, inside, needs } = book.signals[id]!, about = aboutHere(book, s, id), page = { ...s, place: { at: "signal", id, ...(about === undefined ? {} : { about }) } } as RunState;
    if (inside !== undefined) continue;
    if (after === undefined) { if (anySignal(book, { ...s, promises: [], returns: [], shown: { ...s.shown, signals: ids.filter((x) => x !== id) } }) !== id) { met.kept++; continue; } met.came++; }
    else if (needs !== undefined && !s.people.some((p) => p.id === needs)) continue; else met.back++;
    expect(can(page), `${id}, act ${s.act}, state ${i}`).toBe(true);
  }
  expect(Object.entries(met).filter(([, n]) => n < 100)).toEqual([]);
});
