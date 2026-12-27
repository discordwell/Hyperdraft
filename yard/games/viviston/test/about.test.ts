// "You have to include pieces that, when you read them, they're connected even if it's just an algorithm throwing shit together" (the owner, 2026-12-27): an event says by name what of this run it is about, whoever comes back for it
// means the same one, and what is promised for the landing is there when she lands.

import { expect, test } from "vitest";
import { signalWords } from "../client/say.ts";
import { book } from "../content/index.ts";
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
