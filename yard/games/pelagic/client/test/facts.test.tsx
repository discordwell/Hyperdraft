// Pelagic's facts (facts.tsx `facts`) held to the state and to its pages, as the gate's page checks hold them over the
// recorded frames (`screen.truth`, `screen.installed-card-seen`): every number a page marks (`data-value-of`) is given by
// the facts and is the number drawn; every figure's statuses and intent the facts hold are drawn, the same; a card
// standing on Maren's side is placed on the floor or among the sources, and drawn there. Each scripted frame is drawn as
// the graphics loop places it (harness/checks/page/sweep.tsx `renderFrame`). From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/facts.test.tsx

import { describe, expect, it } from "vitest";
import type { PartView } from "../../../../packages/core/src/index.ts";
import { renderFrame } from "../../../../harness/checks/page/sweep.tsx";
import type { FrameRecord } from "../../../../packages/shell/src/game.ts";
import { MOMENT_TAG } from "../../../../packages/shell/src/page.ts";
import { engine } from "../engine.tsx";
import { FORECAST, facts, frames, heldChips, isAfterField } from "../facts.tsx";
import client from "../index.tsx";
import type { PgObs, PgState } from "../shape.tsx";
import { FIG, VALUE, ZONE, mechOf } from "../shape.tsx";

/** An element of rendered markup: its tag, its attributes, its parent, and its words (a screen reader's left out). */
type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly parent: El | null; text: string };

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "ellipse", "line", "polyline", "polygon", "use", "stop"]);

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

/** The elements of the markup React renders, in document order, each with the words drawn inside it. */
function elements(markup: string): El[] {
  const out: El[] = [];
  let at: El = { tag: "#root", attrs: {}, parent: null, text: "" };
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      for (let e: El | null = at; e !== null; e = e.parent) {
        if ((e.attrs["class"] ?? "").split(/\s+/).includes("sr-only")) break;
        e.text += unescape(m[5]);
      }
      continue;
    }
    if (m[1] === "/") {
      if (!VOID.has(m[2]!.toLowerCase())) at = at.parent ?? at;
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[a[1]!] = unescape(a[2] ?? "");
    const el: El = { tag: m[2]!.toLowerCase(), attrs, parent: at, text: "" };
    out.push(el);
    if (!VOID.has(el.tag) && m[4] !== "/") at = el;
  }
  return out;
}

const firstNumber = (s: string): number | null => {
  const m = /-?\d+/.exec(s);
  return m === null ? null : Number(m[0]);
};

const SIZE = [1280, 720] as const;
const all = frames.scripted();
const drawn = all.filter((f) => f.save !== null);
const fights = drawn.filter((f) => f.tags.includes("page:fight") && !f.tags.some((t) => t.startsWith(`${MOMENT_TAG}:`)));
const obsOf = (f: FrameRecord): PgObs => engine.observe(f.save as PgState);
const byId = (id: string): FrameRecord => all.find((f) => f.id === id)!;
const pages = new Map<string, El[]>();
const page = (f: FrameRecord): El[] => {
  let els = pages.get(f.id);
  if (els === undefined) pages.set(f.id, (els = elements(renderFrame(client, f, SIZE))));
  return els;
};

describe("the numbers a page marks", () => {
  it("are each given by the facts, and drawn as the state holds them, on every scripted frame", () => {
    const unknown = new Set<string>();
    const wrong: string[] = [];
    for (const f of drawn) {
      const truth = facts.truth(obsOf(f));
      for (const e of page(f)) {
        const field = e.attrs["data-value-of"];
        if (field === undefined || FORECAST.includes(field) || isAfterField(field)) continue;
        const shown = firstNumber(e.text);
        if (shown === null) continue;
        if (truth[field] === undefined) unknown.add(`${field} (${f.id})`);
        else if (truth[field] !== shown) wrong.push(`${f.id}: ${field} drawn ${shown}, the state holds ${truth[field]}`);
      }
    }
    expect([...unknown]).toEqual([]);
    expect(wrong).toEqual([]);
  });

  // The outcome strip is a forecast of END TURN, not the state (facts.tsx `FORECAST`): each number is the engine's
  // forecast, and stands under END TURN's claim of the same number where the forecast is sure, which the sweep holds to
  // the step.
  it("but the outcome strip's, each the engine's forecast, under END TURN's claim of it where the forecast is sure", () => {
    let read = 0;
    let claimed = 0;
    for (const f of fights) {
      const t = obsOf(f).turn;
      const out = t?.outcome ?? null;
      for (const e of page(f)) {
        const field = e.attrs["data-value-of"];
        if (field === undefined || !FORECAST.includes(field) || t === null || out === null) continue;
        read++;
        const shown = firstNumber(e.text);
        expect(shown, `${f.id}: ${field}`).toBe(field === VALUE.hunterLoses ? out.hunter : out.maren.afterBlock);
        let claim: El | null = e;
        while (claim !== null && claim.attrs["data-says"] === undefined) claim = claim.parent;
        if (claim === null) continue;
        claimed++;
        expect((claim.attrs["data-says-on"] ?? "").split(" ").map(decodeURIComponent), `${f.id}: ${field}`).toContain(t.end.key);
        expect(Number(claim.attrs["data-says-n"]), `${f.id}: ${field}`).toBe(shown);
      }
    }
    expect(read).toBeGreaterThan(0);
    expect(claimed).toBeGreaterThan(0);
  });

  it("give the fall's own numbers, each follower's and each foe's", () => {
    const o = obsOf(byId("fight-followers"));
    const t = facts.truth(o);
    const fall = mechOf(o)!.fall;
    expect(fall.followers.length).toBeGreaterThanOrEqual(2);
    expect(t[VALUE.fall]).toBe(fall.fall);
    expect(t[VALUE.manaNow]).toBe(fall.manaNow);
    expect(t[VALUE.handLimit]).toBe(fall.handLimit);
    for (const x of fall.followers) expect([t[VALUE.power(x.id)], t[VALUE.toughness(x.id)]]).toEqual([x.now.power, x.now.toughness]);
    for (const e of o.screen.view === "encounter" ? o.screen.enemies : []) expect(t[VALUE.foeHp(e.uid as number)]).toBe(e.hp);
    expect(t[VALUE.hp]).toBe(o.run.hp);
    expect(t[VALUE.gold]).toBe(o.run.gold);
  });
});

describe("each figure the facts hold", () => {
  it("is drawn with its statuses and its intent as the state holds them, on every fight", () => {
    const faults: string[] = [];
    let compared = 0;
    for (const f of fights) {
      const els = page(f);
      for (const h of facts.figures!(obsOf(f))) {
        for (const [status, n] of Object.entries(h.statuses)) {
          compared++;
          const chips = els.filter((e) => e.attrs["data-status-of"] === h.figure && e.attrs["data-status"] === status);
          const counts = chips.map((e) => (e.attrs["data-status-count"] === "none" ? null : firstNumber(e.text)));
          if (chips.length === 0) faults.push(`${f.id}: ${h.figure} holds ${status} ${n}, not drawn`);
          else if (counts.every((c) => c !== null && c !== Math.abs(n))) faults.push(`${f.id}: ${h.figure}'s ${status} drawn ${counts.join("/")}, held ${n}`);
        }
        if (h.intent === null) continue;
        compared++;
        const row = els.find((e) => e.attrs["data-intent-of"] === h.figure);
        if (row === undefined) {
          faults.push(`${f.id}: the intent of ${h.figure} is held and not drawn`);
          continue;
        }
        if (h.intent.unread) continue;
        const chips = els.filter((e) => e.attrs["data-chip-glyph"] !== undefined && within(e, row));
        const num = (x: string | undefined) => (x === undefined || x === "" || x === "null" ? null : Number(x));
        const shown = chips.map((e) => ({ glyph: e.attrs["data-chip-glyph"]!, n: num(e.attrs["data-chip-n"]), times: num(e.attrs["data-chip-times"]) ?? 1 }));
        const held = h.intent.chips;
        const said = (xs: readonly { glyph: string; n: number | null; times: number }[]) => xs.filter((c) => c.n !== null).map((c) => `${c.glyph} ${c.times > 1 ? `${c.times}x` : ""}${c.n}`);
        if (JSON.stringify(said(held)) !== JSON.stringify(said(shown))) faults.push(`${f.id}: the intent of ${h.figure} holds ${said(held).join(", ")} and draws ${said(shown).join(", ")}`);
        const glyphs = (xs: readonly { glyph: string }[]) => [...new Set(xs.map((c) => c.glyph))].sort();
        if (JSON.stringify(glyphs(held)) !== JSON.stringify(glyphs(shown))) faults.push(`${f.id}: the intent of ${h.figure} holds ${glyphs(held).join(" ")} and draws ${glyphs(shown).join(" ")}`);
      }
    }
    expect(compared).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });

  it("holds Maren's statuses and every foe's on the frame that sets them", () => {
    const held = facts.figures!(obsOf(byId("fight-statuses")));
    expect(held.find((h) => h.figure === FIG.hero)!.statuses).toMatchObject({ inked: 1, away: 1 });
    expect(held.filter((h) => h.figure.startsWith("e")).some((h) => (h.statuses["grown"] ?? 0) > 0)).toBe(true);
  });
});

/** Whether an element stands inside another. */
const within = (e: El, row: El): boolean => {
  for (let x: El | null = e.parent; x !== null; x = x.parent) if (x === row) return true;
  return false;
};

describe("a foe's intent read as chips", () => {
  it("is a strike's number and times, Twice when it strikes more than once, and each mark", () => {
    const hit = { part: "hit", how: "reach", hits: 2, perHit: 3, byThen: [], flags: ["through", "atGlow:2"] } as unknown as PartView;
    expect(heldChips(hit)).toEqual([
      { glyph: "strike", n: 3, times: 2 },
      { glyph: "twice", n: null, times: 1 },
      { glyph: "through", n: null, times: 1 },
      { glyph: "at-glow", n: null, times: 1 },
    ]);
  });

  it("is an Eat with its number, a kin's Guard as the block's bar with none, and a Call with how many come", () => {
    expect(heldChips({ part: "mech", by: "fall", ev: "eat", n: 2, text: "" } as unknown as PartView)).toEqual([{ glyph: "eat", n: 2, times: 1 }]);
    expect(heldChips({ part: "mech", by: "fall", ev: "guard", n: 0, text: "" } as unknown as PartView)).toEqual([{ glyph: "block", n: null, times: 1 }]);
    expect(heldChips({ part: "arrives", arrivals: [{ enemy: "kin_squid", name: "Squid", count: 2 }] } as unknown as PartView)).toEqual([{ glyph: "call", n: 2, times: 1 }]);
  });
});

describe("where the facts place a fight's cards", () => {
  it("is each card once: the hand, the spent pile, and a card out of the fight on the floor, among the sources or out", () => {
    const o = obsOf(byId("fight-followers"));
    const where = facts.where!(o);
    const fall = mechOf(o)!.fall;
    for (const x of fall.followers) if (x.card !== null) expect(where[`card:${x.card}`]).toBe(ZONE.floor);
    for (const s of fall.sources) expect(where[`card:${s.card}`]).toBe(ZONE.sources);
    const sc = o.screen;
    if (sc.view !== "encounter") throw new Error("not a fight");
    for (const c of sc.hand) expect(where[`card:${c.uid}`]).toBe(ZONE.hand);
    for (const c of sc.discard) expect(where[`card:${c.uid}`]).toBe(ZONE.discard);
    expect(Object.keys(where).length).toBe(sc.hand.length + sc.discard.length + sc.exhausted.length);
  });

  it("is drawn: every card placed off the hand and the piles is drawn in its zone, on every fight", () => {
    const PILES = new Set<string>([ZONE.hand, ZONE.draw, ZONE.discard, ZONE.exhausted, "deck"]);
    const unseen: string[] = [];
    for (const f of fights) {
      const cards = page(f).filter((e) => e.attrs["data-card-uid"] !== undefined);
      for (const [id, place] of Object.entries(facts.where!(obsOf(f)))) {
        if (PILES.has(place)) continue;
        const uid = id.slice("card:".length);
        if (!cards.some((e) => e.attrs["data-card-uid"] === uid && e.attrs["data-card-zone"] === place)) unseen.push(`${f.id}: ${id} at ${place}`);
      }
    }
    expect(unseen).toEqual([]);
  });
});
