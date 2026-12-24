// What a stop of the run hands over is said by the step that hands it over (engine.ts `flies`): the pages let it fly to where it is kept.

import { expect, test } from "vitest";
import { type PageEvent, type Shape, engine } from "../engine.ts";

type State = Shape["state"];
type Obs = ReturnType<typeof engine.observe>;

const eventsOf = (log: readonly unknown[]): PageEvent[] => log.filter((x): x is PageEvent => typeof x === "object" && x !== null && "e" in x);
/** So little is wanted that whoever slides one place goes home. */
const nearlyWon = (s: State): State => {
  const at = structuredClone(s) as unknown as { place: { fight?: { who: { want: number }[] } } };
  for (const w of at.place.fight?.who ?? []) w.want = Math.min(w.want, 1);
  return at as unknown as State;
};
/** A run played on, with every step it took: fights are nearly won, and of what else can be done something is done, a different thing in each run. */
function* walked(seed: number): Generator<{ readonly before: Obs; readonly after: Obs; readonly key: string; readonly was: State; readonly is: State; readonly log: PageEvent[] }> {
  let s = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
  for (let i = 0; i < 160; i++) {
    if (engine.present(s).moment != null) s = nearlyWon(s);
    const before = engine.observe(s), keys = engine.legal(before).map((l) => l.key as string);
    if (keys.length === 0) return;
    const tips = keys.filter((k) => k.startsWith("f:lift:")), key = tips.at(-1) ?? (keys.includes("f:end") ? "f:end" : keys[(i * 7 + seed) % keys.length]!), r = engine.step(s, key as never);
    if (!r.ok) throw new Error(r.reason);
    yield { before, after: engine.observe(r.state), key, was: s, is: r.state, log: eventsOf(r.log) };
    s = r.state;
  }
}

test("a key or a thing that a stop gives, and a key that it tunes, is named with the act that gave it, and nothing else flies", () => {
  const seen = new Set<string>();
  for (let seed = 1; seed <= 12; seed++)
    for (const { before, after, key, log } of walked(seed)) {
      const flies = log.flatMap((e) => (e.e === "flies" ? [e.flies] : []));
      if (key.startsWith("f:")) { expect(flies, key).toEqual([]); continue; }
      const had = new Set(before.deck.map((c) => c.uid)), has = new Set(after.deck.map((c) => c.uid)), level = new Map(before.deck.map((c) => [c.uid, c.level])), held = new Set(before.artifacts.map((a) => a.id));
      const came = after.deck.filter((c) => !had.has(c.uid) || c.level !== level.get(c.uid)).map((c) => `card ${c.id}`), went = before.deck.filter((c) => !has.has(c.uid)).map((c) => `out ${c.id}`), things = after.artifacts.filter((a) => !held.has(a.id)).map((a) => `thing ${a.id}`);
      const named = flies.flatMap((f) => f.what).filter((x) => x.t !== "rungs").map((x) => `${x.t} ${"id" in x ? x.id : ""}`);
      expect(named.sort(), `${seed} ${key}`).toEqual([...came, ...went, ...things].sort());
      for (const f of flies) expect(f.from).toBe(key);
      for (const x of named) seen.add(x.split(" ")[0]!);
    }
  expect([...seen].sort()).toEqual(["card", "out", "thing"]);
});

test("the keys a won fight pays with come with who was sent home, and no other page does", () => {
  let won = 0;
  for (let seed = 1; seed <= 6; seed++) {
    let fought: string | undefined;
    for (const { log, is, after } of walked(seed)) {
      for (const e of log) if (e.e === "fightBegun") fought = e.group;
      const { sent } = engine.present(is), offers = typeof after.page === "object" && "ask" in after.page;
      if (sent !== undefined) { expect(offers).toBe(true); expect(sent).toBe(fought); }
      // Of a whole floor the things for the lid come first.
      if (log.some((e) => e.e === "fightWon") && offers) { won++; expect(sent).toBe("cards" in after.page && after.page.cards !== null ? fought : undefined); }
    }
  }
  expect(won).toBeGreaterThan(3);
});
