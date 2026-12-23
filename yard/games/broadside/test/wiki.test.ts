// The handbook: whatever a player can point at has a page, no page leads nowhere or gives away what comes later, and the
// answers it gives are what the rules do.

import { describe, expect, it } from "vitest";
import { ARTIFACTS } from "../content/artifacts.ts";
import { CARDS } from "../content/cards.ts";
import { EVENTS } from "../content/events.ts";
import { ask, run, tongue } from "../content/index.ts";
import { TERM_WORDS } from "../content/words.ts";
import type { Happening } from "../../../packages/run/src/types.ts";
import { PAGES, lookUp, pageAt, partnersOf } from "../wiki/pages.ts";
import { QUESTIONS } from "../wiki/words.ts";
import type { RunState } from "../content/types.ts";

const events: Readonly<Record<string, Happening>> = EVENTS;
const at = (id: string) => pageAt.get(id)!;

describe("the handbook", () => {
  it("has a page for every card, souvenir, stop and word, and every page says something and leads somewhere", () => {
    for (const id of Object.keys(CARDS)) expect(at(`c:${id}`).text, id).toContain(tongue.card(id, 0).text);
    for (const id of Object.keys(ARTIFACTS)) expect(at(`r:${id}`).text, id).toContain(tongue.artifactWords(id));
    for (const id of Object.keys(TERM_WORDS)) expect(pageAt.has(`t:${id}`), id).toBe(true);
    for (const [id, e] of Object.entries(events)) for (const c of e.choices) for (const uses of [c.price, c.gain]) expect(at(`u:stop.${id}`).text).toContain(tongue.words(uses));
    expect(new Set(PAGES.map((p) => p.id)).size).toBe(PAGES.length);
    for (const p of PAGES) {
      expect(p.title.trim() + p.lines.join(""), p.id).not.toMatch(/undefined|NaN|\[object|^$/);
      for (const to of [...p.links, ...p.partners, ...p.see]) expect(pageAt.has(to), `${p.id} leads to ${to}`).toBe(true);
    }
  });

  it("does not name a stop that is only met after another, unless it is asked for by its name", () => {
    const later = Object.keys(events).filter((id) => events[id]?.after !== undefined).map((id) => at(`u:stop.${id}`));
    expect(later.length).toBeGreaterThan(5);
    for (const p of PAGES.filter((x) => !x.again)) for (const l of later) expect(p.links.includes(l.id) || p.text.includes(l.title), `${p.title} names ${l.title}`).toBe(false);
    expect(ask.pages.filter((p) => later.some((l) => l.id === p.id))).toEqual([]);
    expect(lookUp("lemonade").map((p) => p.title)).toEqual(["The Lemonade Stand"]);
    expect(lookUp("the lemonade building").map((p) => p.id)).toContain("u:stop.lemonadeTwo");
  });

  it("finds a thing by its name first, and names partners both ways", () => {
    expect(lookUp("bald tires")[0]?.id).toBe("r:tires");
    expect(lookUp("COINS")[0]?.id).toBe("t:coins");
    expect(lookUp("  ")).toEqual([]);
    expect(partnersOf("sweep")).toContain("c:cones");
    expect(partnersOf("cones")).toContain("c:sweep");
  });
});

describe("what people ask", () => {
  const start = (): RunState => {
    const s = run.newRun({ seed: 3, difficulty: "hard" });
    return { ...s, asks: [] };
  };
  const keys = (s: RunState): string[] => run.legal(s).map((a) => a.key);
  const go = (s: RunState, key: string): RunState => {
    const r = run.step(s, key);
    if (!r.ok) throw new Error(r.why);
    return r.state;
  };
  const shop = (s: RunState): RunState => ({ ...s, place: { at: "shop", shelf: { cards: [], artifacts: [], odd: [], removal: 60 } } });

  const PLAYED: Record<(typeof QUESTIONS)[keyof typeof QUESTIONS][number]["id"], () => void> = {
    "stop-wrecks"() {
      // The Junkyard's first choice costs 20.
      const s: RunState = { ...start(), place: { at: "event", id: "junkyard" } };
      expect(keys({ ...s, health: 21 })).toContain("choose:press");
      expect(keys({ ...s, health: 20 })).not.toContain("choose:press");
    },
    "over-full"() {
      const s: RunState = { ...start(), place: { at: "rest" } };
      expect(go({ ...s, health: s.healthMax - 3 }, "rest:repair").health).toBe(s.healthMax);
    },
    "both-jobs"() {
      const s: RunState = { ...start(), place: { at: "rest" } };
      expect(go({ ...s, health: 10 }, "rest:repair").place.at).toBe("chart");
    },
    "tune-twice"() {
      const s = start();
      const once: RunState = { ...s, place: { at: "rest" }, deck: s.deck.map((c, i) => ({ ...c, level: i === 0 ? 1 : 0 })) };
      expect(keys(go(once, "rest:refit"))).not.toContain(`pick:${once.deck[0]!.uid}`);
    },
    "just-leave"() {
      for (const id of Object.keys(events)) {
        const s: RunState = { ...start(), place: { at: "event", id } };
        const n = go(s, "leave");
        expect([n.health, n.healthMax, n.gold, n.deck, n.begins]).toEqual([s.health, s.healthMax, s.gold, s.deck, s.begins]);
      }
    },
    dearer() {
      const bought = go(go({ ...shop(start()), gold: 500 }, "remove"), `pick:${start().deck[0]!.uid}`);
      expect(bought.removals).toBe(1);
      expect(keys(bought)).not.toContain("remove");
      // The Car Wash throws one out for hull.
      const washed = go(go({ ...start(), place: { at: "event", id: "carwash" } }, "choose:twice"), `pick:${start().deck[0]!.uid}`);
      expect([washed.deck.length, washed.removals]).toEqual([start().deck.length - 1, 0]);
    },
  };
  for (const q of Object.values(QUESTIONS).flat()) it(`${q.q} ${q.a}`, PLAYED[q.id]);
});
