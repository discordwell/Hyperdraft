// The run page shows the act ahead (BRIEF 5.27, the owner's golden rule; LN20, LN22): the zine's page (grid.tsx) draws
// every stop and road of the act's map with the page contract's attributes, each stop its own kind with the kind's
// word and what it pays in its tooltip, the stops open now the ways on, a hard fight marked and its pay said, a fight
// its party's face over its spot's shape; and it lays the whole act inside the page at every size, no stop on another
// (B5.27-run-page; packet 5). From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/ahead.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { aheadOf } from "../../../../harness/checks/screen/map-shows-ahead.check.ts";
import { renderState } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { rowOf, spotSays } from "../../mechanics/line/spots.ts";
import { layerOf, mapGlyphs, marksOf, spotKindsOf, stopWords, trickOf, zineGeometry } from "../grid.tsx";
import { spotsAhead } from "../sets-ahead.ts";
import { spotOfFight } from "../spots.ts";
import type { Model } from "../shape.tsx";
import { partyGlyph } from "../shape.tsx";

type Legal = ReturnType<typeof legalActions>[number];

/** Plays new runs by the greedy player (a `prefer`red act first), from the seed `n` on, to the first state `want` holds, her health kept full. */
function playTo(n: number, want: (s: GameState, o: Observation) => boolean, prefer: (l: Legal) => boolean = () => false): GameState {
  for (let from = n; from < n + 12; from++) {
    const r = rand(from);
    let s = newRun(game, { seed: seed(from), difficulty: "regular" });
    for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
      if (want(s, observe(game, s))) return s;
      const legal = legalActions(game, s);
      const pick = legal.find(prefer) ?? greedyPolicy(r, legal, s, game);
      const out = step(game, s, pick.action, { events: false });
      if (!out.ok) break;
      s = { ...out.state, run: { ...out.state.run, hp: out.state.run.maxHp } };
    }
  }
  throw new Error("the run never came to the state asked for");
}

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const tagsWith = (markup: string, attrs: Readonly<Record<string, string>>): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));
const attr = (tag: string, name: string): string | null => {
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
  return m === null ? null : unescape(m[1]!);
};

/** The map's run layer as the page reads it, for a state. */
const mapOf = (s: GameState) => layerOf({ obs: client.engine.observe(s), shown: null, legal: [] } as unknown as Model).map!;

/** Walks past the gods' offer wherever it stands, so the map is the page. */
const walkOn = (l: Legal): boolean => l.action.t === "mech" && l.action.payload === "walk";

/** A page of the map with two ways on or more. */
const ways = playTo(11, (_, o) => o.screen.view === "board" && o.legal.filter((l) => l.action.t === "travel").length >= 2, walkOn);
/** A page of the map with a hard fight open now. */
const hard = playTo(5, (_, o) => o.screen.view === "board" && (o.run.map?.stops ?? []).some((s) => s.kind === "hard" && (o.run.map?.next ?? []).includes(s.id)), walkOn);

describe("the run page's view of the act ahead", () => {
  it("draws every stop and road ahead, each stop its kind with the kind's word in its tooltip", () => {
    for (const s of [ways, hard]) {
      const map = mapOf(s);
      const ahead = aheadOf(map);
      for (const size of [
        [1440, 900],
        [1024, 768],
      ] as const) {
        const html = renderState(client, s, size);
        for (const id of ahead.stops) {
          const stop = map.stops.find((x) => x.id === id)!;
          const tags = tagsWith(html, { "data-stop": id });
          expect(tags, `stop ${id}`).toHaveLength(1);
          expect(attr(tags[0]!, "data-stop-kind")).toBe(stop.kind);
          expect(attr(tags[0]!, "data-tip") ?? "", `stop ${id}'s tooltip`).toContain(map.kinds[stop.kind]!);
        }
        // React writes a road's ">" as "&gt;" in its attribute.
        for (const [a, b] of ahead.paths) expect(tagsWith(html, { "data-path": `${a}&gt;${b}` }), `road ${a}>${b}`).toHaveLength(1);
      }
    }
  });

  it("makes each stop open now the control that goes there, and leaves the rest to plan by", () => {
    const o = observe(game, ways);
    const html = renderState(client, ways, [1024, 768]);
    const travel = o.legal.filter((l) => l.action.t === "travel");
    const map = mapOf(ways);
    for (const l of travel) {
      const stop = (l.action as { readonly stop: string }).stop;
      expect(tagsWith(html, { "data-action-key": l.key as string, "data-stop": stop, "data-stop-been": "next" })).toHaveLength(1);
      // A fight open now wears its party's face and its spot's kinds before it is chosen (LN616, LN638).
      const s = map.stops.find((x) => x.id === stop)!;
      const { party } = marksOf(s);
      if (party !== null) expect(html.slice(html.indexOf(tagsWith(html, { "data-stop": stop })[0]!))).toContain(`data-glyph="${partyGlyph(party)}"`);
      if (spotKindsOf(s).length > 0) expect(tagsWith(html, { "data-kinds-of": stop }), stop).toHaveLength(1);
    }
    expect(tagsWith(html, { "data-stop-been": "ahead" }).length).toBeGreaterThan(0);
  });

  it("marks a hard fight by its word and says the part it pays before it is chosen", () => {
    const map = mapOf(hard);
    const html = renderState(client, hard, [1024, 768]);
    const ahead = map.stops.filter((x) => x.kind === "hard" && x.been === undefined);
    expect(ahead.length).toBeGreaterThan(0);
    for (const s of ahead) {
      const tip = attr(tagsWith(html, { "data-stop": s.id })[0]!, "data-tip") ?? "";
      expect(tip).toContain("Hard fight");
      expect(tip).toContain("a part");
      expect(tagsWith(html, { "data-pays-of": s.id })).toHaveLength(1);
    }
  });

  // The verifier's breaks M49 and M50 (T7 r1, 2026-12-15): a hard fight drawn without its second ring, or at a plain
  // stop's size, passed the suite.
  it("draws a hard fight ringed twice and larger than a plain fight", () => {
    const map = mapOf(hard);
    const html = renderState(client, hard, [1440, 900]);
    const size = (tag: string): number => Number(/width:\s*([0-9.]+)px/.exec(attr(tag, "style") ?? "")![1]);
    const tagOf = (id: string): string => tagsWith(html, { "data-stop": id }).find((t) => t.includes("style="))!;
    const hards = map.stops.filter((x) => x.kind === "hard");
    const plains = map.stops.filter((x) => x.kind === "fight" && !(map.next ?? []).includes(x.id) && x.id !== map.at);
    expect(hards.length).toBeGreaterThan(0);
    expect(plains.length).toBeGreaterThan(0);
    const plain = size(tagOf(plains[0]!.id));
    for (const h of hards) {
      const tag = tagOf(h.id);
      expect(attr(tag, "style"), h.id).toMatch(/box-shadow:[^;]*inset 0 0 0 5px/);
      const open = (map.next ?? []).includes(h.id);
      expect(size(tag), h.id).toBeGreaterThanOrEqual(Math.round(plain * 1.2 * (open ? 1.1 : 1)) - 1);
    }
    for (const p of plains) expect(attr(tagOf(p.id), "style"), p.id).not.toMatch(/inset 0 0 0 5px/);
  });

  // The verifier's finding 12: a Shop not reached yet was drawn in her pen's rose, the ink of a way on.
  // A fight waits for its place's set when it is not here, so the page fetches the set of every fight the map offers.
  it("knows the place of every fight open now, before she goes there", () => {
    for (const s of [ways, hard]) {
      const map = mapOf(s), next = map.next ?? [], dealt = new Map((s.run.map?.stops ?? []).map((x) => [x.id, x.case]));
      const ahead = spotsAhead(map.stops, Object.fromEntries(next.map((id) => [id, true])), s.run.act);
      const fights = next.flatMap((id) => dealt.get(id) ?? []);
      expect(fights.length).toBeGreaterThan(0);
      for (const f of fights) expect(ahead, String(f)).toContain(spotOfFight(String(f).replaceAll("_", "-")));
    }
  });

  it("draws a Shop's wheel in her rose only while it is open now", () => {
    const html = renderState(client, ways, [1440, 900]);
    const map = mapOf(ways);
    const shops = map.stops.filter((x) => x.kind === "shop");
    expect(shops.length).toBeGreaterThan(0);
    for (const sh of shops) {
      const at = html.indexOf(tagsWith(html, { "data-stop": sh.id }).find((t) => t.includes("style="))!);
      const inner = html.slice(at, html.indexOf("</", at + 1) + 200);
      const rose = /data-glyph="shop"[^>]*style="[^"]*color/.test(inner);
      expect(rose, sh.id).toBe((map.next ?? []).includes(sh.id));
    }
  });

  // T7 r5 (unit pages; LN616, LN617, LN638): a fight's spot is drawn by the kinds of trick it helps, from the pack's own
  // spot data, each kind's one symbol; a spot's shape glyph under the face read as a kind (a ramp under spin's arrow).
  it("draws a fight whose party the map shows as that party's face, with its spot's kinds from the pack", () => {
    const map = mapOf(ways);
    const html = renderState(client, ways, [1440, 900]);
    let faces = 0;
    let tagged = 0;
    for (const s of map.stops) {
      const { party, spot } = marksOf(s);
      if (party === null || s.id === map.at) continue;
      faces++;
      expect(html).toContain(`data-glyph="${partyGlyph(party)}"`);
      const at = html.indexOf(tagsWith(html, { "data-stop": s.id }).find((t) => t.includes("style="))!);
      const inner = html.slice(at, html.indexOf("</", at + 1) + 200);
      if (spot !== null) expect(inner, s.id).not.toContain(`data-glyph="${spot}"`);
      const c = Object.values(game.content.cases).find((x) => x.name === s.name);
      if (c === undefined) continue;
      const trick = trickOf(s);
      if (trick !== null) {
        expect(attr(tagsWith(html, { "data-stop": s.id })[0]!, "data-tip-line") ?? "", s.id).toContain(spotSays(trick, false)!.says);
        tagged++;
        continue;
      }
      const kinds = spotKindsOf(s);
      expect(kinds, s.id).toEqual((c.mech as { readonly line: { readonly kinds: readonly string[] } }).line.kinds);
      const tag = tagsWith(html, { "data-kinds-of": s.id });
      expect(tag, s.id).toHaveLength(1);
      expect(attr(tag[0]!, "data-kinds"), s.id).toBe(kinds.join(" "));
      expect(attr(tagsWith(html, { "data-stop": s.id })[0]!, "data-tip-line") ?? "", s.id).toContain("The spot helps");
      tagged++;
    }
    expect(faces).toBeGreaterThan(0);
    expect(tagged).toBeGreaterThan(0);
  });

  // A fork between two fights is a choice by what each spot's trick asks and pays: the stop says both, at the run's
  // difficulty, and nothing of a kind the spot doesn't help any more.
  it("says a fight's own trick and what it pays in the place of the kinds its spot helps", () => {
    const stop = { id: "x", kind: "fight", x: 0, y: 0, name: "The Flyover" } as unknown as Parameters<typeof stopWords>[0];
    expect(rowOf(trickOf(stop) ?? "")).not.toBeNull();
    const hard = stopWords(stop, "Fight", 2, { hard: true, kinds: false }).line;
    expect(hard).toContain("Land for 90 to 120");
    expect(hard).toContain("It pays 30 coin, and two fewer come.");
    expect(hard).not.toContain("The spot helps");
    expect(stopWords(stop, "Fight", 2).line).toContain("Land for 60 to 80");
    expect(spotKindsOf(stop)).toEqual([]);
    expect(spotKindsOf(stop, game, { hard: true, kinds: true }).length).toBeGreaterThan(0);
  });

  it("names the four kinds of trick in the key, each by its symbol", () => {
    const html = renderState(client, ways, [1024, 768]);
    const at = html.indexOf('data-region="map-key-kinds"');
    expect(at).toBeGreaterThan(0);
    const key = html.slice(at, html.indexOf("</div>", at));
    for (const k of ["spin", "grind", "flip", "hands"]) expect(key, k).toContain(`data-glyph="${k}"`);
    expect(unescape(key.replace(/<[^>]*>/g, " "))).toMatch(/Spin[\s\S]*Grind[\s\S]*Hands[\s\S]*Flip/);
  });

  it("lays the whole act inside the page at every size, the boss at the far edge, no stop on another", () => {
    for (const n of [1, 5, 11, 23]) {
      const map = mapOf(playTo(n, (_, o) => o.screen.view === "board"));
      // The run page at the narrow and the wide size, with and without the offer's band at its foot (212 high, T7 r5),
      // and the map drawer.
      for (const [w, h] of [
        [992, 696],
        [1408, 828],
        [992, 468],
        [1408, 600],
        [320, 628],
      ] as const) {
        const geo = zineGeometry(map, w, h);
        const boxes = map.stops.map((s) => {
          const p = geo.at(s.id);
          const size = geo.sizeOf(s, true);
          return { id: s.id, x: p.x - size / 2, y: p.y - size / 2, size };
        });
        for (const b of boxes) {
          expect(b.x, `${w}x${h} ${b.id}`).toBeGreaterThanOrEqual(0);
          expect(b.x + b.size, `${w}x${h} ${b.id}`).toBeLessThanOrEqual(w);
          expect(b.y, `${w}x${h} ${b.id}`).toBeGreaterThanOrEqual(geo.skyH);
          expect(b.y + b.size, `${w}x${h} ${b.id}`).toBeLessThanOrEqual(h - geo.keyH);
        }
        for (const a of boxes) for (const b of boxes) if (a.id < b.id) expect(a.x + a.size <= b.x || b.x + b.size <= a.x || a.y + a.size <= b.y || b.y + b.size <= a.y, `${w}x${h}: ${a.id} on ${b.id}`).toBe(true);
        const boss = map.stops.find((s) => s.kind === LAST_STOP)!;
        const far = Math.max(...map.stops.map((s) => (geo.orient === "across" ? geo.at(s.id).x : geo.at(s.id).y)));
        expect(geo.orient === "across" ? geo.at(boss.id).x : geo.at(boss.id).y).toBe(far);
      }
    }
  });

  it("names a glyph for every kind of stop the map holds", () => {
    const glyphs = mapGlyphs();
    for (const k of [...Object.keys(game.content.map?.kinds ?? {}), LAST_STOP]) expect(glyphs[k], k).toBeDefined();
  });
});
