// The run page shows the act ahead (BRIEF 5.27, the owner's golden rule; LN20, LN22): the zine's page (grid.tsx) draws
// every stop and road of the act's map with the page contract's attributes, each stop its own kind with the kind's
// word and what it pays in its tooltip, the stops open now the ways on, a hard fight marked and its pay said, whoever
// stands at a stop on it as a picture, with no key to read them by; and it lays the whole act inside the page at every
// size, no stop on another (B5.27-run-page; packet 5). From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/ahead.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { aheadOf } from "../../../../packages/shell/gfx/page-reads.ts";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import { BOSSES, fight, wayOf } from "../../content/keys.ts";
import { cutOut } from "../art.tsx";
import { DOORS } from "../doors.ts";
import client from "../index.tsx";
import { rowOf, spotSays, spotSign } from "../../mechanics/line/spots.ts";
import { signRows } from "../place-marks.ts";
import { UNMET, layerOf, mapGlyphs, spotKindsOf, stopWords, trickOf, whoWaits, zineGeometry, leadsOn } from "../grid.tsx";
import { cornerSizes } from "../margins.ts";
import { printOf } from "../paper-map.tsx";
import { spotsAhead } from "../sets-ahead.ts";
import { COSTS, MAP } from "../skin/palette.ts";
import { spotOfFight } from "../spots.ts";
import type { Model } from "../shape.tsx";
import { HER, bossFoe, caseAt, standsAt } from "../stop-figure.tsx";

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

/** What a stop's ring shows on it: the picture of who stands there, and whether nobody can say yet who it is. */
const shownAt = (html: string, id: string): { readonly art: string | null; readonly dark: boolean } => {
  const at = html.indexOf(tagsWith(html, { "data-stop": id }).find((t) => t.includes("style="))!);
  const next = html.indexOf(" data-stop=", html.indexOf(" data-stop=", at) + 1);
  const inside = tagsWith(html.slice(at, next < 0 ? undefined : next), {}).find((t) => t.includes("data-stands="));
  return { art: inside === undefined ? null : attr(inside, "data-stands"), dark: inside?.includes("data-dark") ?? false };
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
  it("draws every stop and road ahead, each stop its kind with the kind's word in its tooltip, and the last its boss's name", () => {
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
          expect(attr(tags[0]!, "data-tip") ?? "", `stop ${id}'s tooltip`).toContain(stop.kind === LAST_STOP ? stop.name! : map.kinds[stop.kind]!);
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
      // Whoever stands there is seen before it is chosen, and what can't be reached yet lies quieter.
      const s = map.stops.find((x) => x.id === stop)!;
      expect(shownAt(html, stop).art, stop).toBe(standsAt(s, mapGlyphs()[s.kind]!)?.art ?? null);
      expect(tagsWith(html, { "data-stop": stop })[0]!).not.toContain("data-far");
    }
    const ahead = tagsWith(html, { "data-stop-been": "ahead" });
    expect(ahead.length).toBeGreaterThan(0);
    for (const t of ahead) expect(t.includes("data-far"), attr(t, "data-stop")!).toBe(!["door"].includes(attr(t, "data-stop-kind")!));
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
    }
  });

  // The verifier's breaks M49 and M50 (T7 r1, 2026-12-15): a hard fight drawn as a plain one, or at a plain stop's size,
  // passed the suite.
  it("says by the base at a stop's foot whether it is open, hers or a hard fight, which stands larger than a plain one", () => {
    const map = mapOf(hard), next = map.next ?? [];
    const html = renderState(client, hard, [1440, 900]);
    const size = (tag: string): number => Number(/width:\s*([0-9.]+)px/.exec(attr(tag, "style") ?? "")![1]);
    const tagOf = (id: string): string => tagsWith(html, { "data-stop": id }).find((t) => t.includes("style="))!;
    const baseOf = (id: string): string => { const at = html.indexOf(tagOf(id)); return /<span[^>]*data-base="[^>]*>/.exec(html.slice(at))![0]; };
    const red = COSTS.theirs, plain = map.stops.find((x) => x.kind === "fight" && x.been === undefined && !next.includes(x.id))!;
    for (const s of map.stops) {
      const base = baseOf(s.id), kind = attr(base, "data-base"), hardOne = s.kind.endsWith("hard") || s.kind === LAST_STOP;
      expect(kind, s.id).toBe(s.id === map.at ? "her" : next.includes(s.id) ? "open" : s.been === "passed" ? "gone" : s.been === "taken" ? "been" : hardOne ? "hard" : "plain");
      if (s.been !== "passed") expect(attr(base, "style")!.includes(red), s.id).toBe(hardOne);
    }
    const hards = map.stops.filter((x) => x.kind === "hard");
    expect(hards.some((x) => next.includes(x.id))).toBe(true);
    for (const h of hards) expect(size(tagOf(h.id)), h.id).toBeGreaterThanOrEqual(Math.round(size(tagOf(plain.id)) * 1.2 * (next.includes(h.id) ? 1.1 : 1)) - 1);
  });

  it("has every act's ground printed for its paper", () => {
    for (const { act } of game.content.acts) {
      expect(client.art.picture(`thing/${printOf(act)}`), `act ${act}`).not.toBeNull();
      expect(MAP.sheet[act], `act ${act}`).toBeDefined();
    }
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

  // A stranger met six stops of one word and a legend of six signs (2026-12-23): a stop says by its picture who is there.
  it("stands on each fight the foe of its own with the most health, a shape nobody knows yet on one dealt as she enters it, and says its spot in its words", () => {
    const html = renderState(client, ways, [1440, 900]);
    const map = mapOf(ways);
    const people = new Set<string>();
    let known = 0;
    let dark = 0;
    for (const s of map.stops) {
      if (!["first", "fight", "again", "hard"].includes(s.kind) || s.id === map.at) continue;
      const it = shownAt(html, s.id), c = caseAt(s);
      expect(it.dark, s.id).toBe(c === undefined);
      if (c === undefined) {
        dark++;
        continue;
      }
      known++;
      const most = Math.max(...c.enemies.map((e) => game.content.enemies[e.enemy]!.hp));
      expect(c.enemies.filter((e) => game.content.enemies[e.enemy]!.hp === most).map((e) => cutOut(e.enemy as string)), s.id).toContain(it.art);
      people.add(it.art!);
      const line = attr(tagsWith(html, { "data-stop": s.id })[0]!, "data-tip-line") ?? "", trick = trickOf(s);
      if (trick !== null) expect(line, s.id).toContain(spotSays(trick, false)!.says);
      else {
        expect(spotKindsOf(s), s.id).toEqual((c.mech as { readonly line: { readonly kinds: readonly string[] } }).line.kinds);
        expect(line, s.id).toContain("The spot helps");
      }
    }
    expect(known).toBeGreaterThan(3);
    expect(dark).toBeGreaterThan(0);
    expect(people.size).toBeGreaterThan(2);
  });

  it("has a picture of whoever may stand at a stop: one with none is drawn by skin/render/wiki.ts", () => {
    const who = [{ art: HER }, { art: cutOut("many") }, ...["shop", "rest", "stash", "fight"].map((kind) => standsAt({}, kind)!), ...Object.values(game.content.cases).map((c) => standsAt(c, "fight")!)];
    for (const { art } of who) expect(client.art.picture(art), art).not.toBeNull();
  });

  // The coins of one stop lay over the ring of the stop above them (2026-12-23): a ring is what is pressed.
  it("stands nobody over the ring of the stop above, and Brother Many in his own", () => {
    const px = (style: string, of: string): number => Number(new RegExp(`(?:^|;)${of}:(-?[0-9.]+)px`).exec(style)![1]);
    for (const s of [ways, hard]) for (const size of [[1440, 900], [1728, 934], [1024, 768]] as const) {
      const html = renderState(client, s, size);
      const stops = mapOf(s).stops.map((x) => {
        const at = attr(tagsWith(html, { "data-stop": x.id }).find((t) => t.includes("style="))!, "style")!, d = px(at, "width");
        const from = html.indexOf(` data-stop="${x.id}"`), its = tagsWith(html.slice(from, html.indexOf("</button>", from)), {}).find((t) => t.includes("data-stands="));
        return { id: x.id, kind: x.kind as string, r: d / 2, x: px(at, "left") + d / 2, y: px(at, "top") + d / 2, who: its === undefined ? null : { art: attr(its, "data-stands"), tall: px(attr(its, "style")!, "height"), broad: px(attr(its, "style")!, "width") } };
      });
      for (const a of stops) {
        if (a.who === null) continue;
        const top = a.y + 0.34 * 2 * a.r - a.who.tall;
        expect(a.who.tall, `${a.id} at ${size.join("x")}`).toBeGreaterThan(a.r);
        for (const b of stops.filter((b) => b.y + b.r < a.y && Math.abs(b.x - a.x) < b.r)) expect(top, `${a.id} under ${b.id} at ${size.join("x")}`).toBeGreaterThan(b.y + b.r);
      }
      expect(stops.filter((x) => x.kind === "door").map((x) => x.who?.art)).toEqual([cutOut("many")]);
    }
  });

  // Regression (2026-12-24, 844 by 390): at the top stop before Act 1's boss she stood with her head under the map's sign at the page's corner.
  it("stands nobody with their head under the four signs at a phone's corner", () => {
    const px = (style: string, of: string): number => Number(new RegExp(`(?:^|;)${of}:(-?[0-9.]+)px`).exec(style)![1]);
    const last = playTo(3, (_, o) => o.screen.view === "board" && (o.run.map?.next ?? []).some((id) => o.run.map!.stops.find((x) => x.id === id)!.kind === LAST_STOP), walkOn);
    const signs = cornerSizes(844, true);
    let under = 0;
    for (const s of [ways, last]) {
      const html = renderState(client, s, [844, 390], "phone");
      for (const x of mapOf(s).stops) {
        const from = html.indexOf(` data-stop="${x.id}"`), at = attr(tagsWith(html, { "data-stop": x.id })[0]!, "style")!, d = px(at, "width"), end = html.indexOf(" data-stop=", from + 1);
        const who = tagsWith(html.slice(from, end < 0 ? undefined : end), {}).find((t) => t.includes("data-stands="));
        if (who === undefined || px(at, "left") + d / 2 < signs.x) continue;
        under++;
        expect(px(at, "top") + d / 2 + 0.34 * d - px(attr(who, "style")!, "height"), x.id).toBeGreaterThanOrEqual(signs.foot - 0.5);
      }
    }
    expect(under).toBeGreaterThan(4);
  });

  // "Quiet Please, Lost Property Stash, ladder up" (2026-12-23): two names ran into the next stop's.
  it("names everybody under a stop of the undercity where there is room, and else the greatest of them", () => {
    const stop = { name: game.content.cases["a1_under_hush" as keyof typeof game.content.cases]!.name };
    expect(whoWaits(stop, "Fight", false, 400)).toBe("Quiet Please, Lost Property");
    expect(whoWaits(stop, "Fight", false, 176)).toMatch(/^(Quiet Please|Lost Property)$/);
  });

  // A fork between two fights is a choice by what each spot's trick asks and pays: the stop says both, at the run's
  // difficulty, and nothing of a kind the spot doesn't help any more.
  it("says a fight's own trick and what it pays in the place of the kinds its spot helps", () => {
    const stop = { id: "x", kind: "fight", x: 0, y: 0, name: "The Flyover" } as unknown as Parameters<typeof stopWords>[0];
    expect(rowOf(trickOf(stop) ?? "")).not.toBeNull();
    const reads = { hard: true, kinds: false }, hard = stopWords(stop, "Fight", reads).line;
    expect(hard).toContain("land 90 to 120");
    // What it pays is on its sign, the one the fight will have, and in the words of that sign's picture.
    const coin = spotSign(trickOf(stop)!, true)!.pays.map((p) => ("n" in p ? p.n : null));
    expect(coin).toEqual([30]);
    expect(signRows(spotSign(trickOf(stop)!, true)!.figure, spotSign(trickOf(stop)!, true)!.pays).at(-1)!.says).toMatch(/coin/i);
    expect(hard).not.toContain("The spot helps");
    expect(stopWords(stop, "Fight").line).toContain("land 60 to 80");
    expect(spotKindsOf(stop)).toEqual([]);
    expect(spotKindsOf(stop, game, { hard: true, kinds: true }).length).toBeGreaterThan(0);
  });

  // Regression (played by thumb at 844 by 390, 2026-12-24): the stash's three things and the boss's pay stood in the title, in
  // capitals, one word to a line and as high as the screen.
  it("has a title of a few words on every stop, and what a stop holds past that leads its words", () => {
    let long = 0;
    for (const n of [1, 5, 11, 23])
      for (const s of mapOf(playTo(n, (_, o) => o.screen.view === "board")).stops) {
        const { title, line } = stopWords(s as Parameters<typeof stopWords>[0], "Stash");
        expect(title.length, title).toBeLessThanOrEqual("Stash: ".length + 40);
        if (title === "Stash" && /^[A-Z0-9]/.test(line)) long++;
      }
    expect(long).toBeGreaterThan(0);
  });

  // Regression (played by somebody new, 2026-12-24): "Brother Many. The Management, in a bowl." and "The Levy, on the stairs"
  // told neither person from gang nor what the bowl was, and "The Provost. The Provosts" said one name twice.
  it("says once who waits, by a name that shows what he is", () => {
    const fights = Object.entries(game.content.cases).filter(([, c]) => c.marks !== undefined && c.tier !== "boss");
    expect(fights.length).toBeGreaterThan(30);
    const said = (id: string, name: string, marks: readonly string[]): string => stopWords({ id: "x", kind: "fight", x: 0, y: 0, name, case: id, marks } as unknown as Parameters<typeof stopWords>[0], "Fight").line;
    for (const [id, c] of fights) {
      const line = said(id, c.name, c.marks!), [first, second] = line.split(/[.,] /);
      expect(line, id).not.toMatch(/Management|The Levy,|in a bowl/);
      expect(second!.replace(/^The /, "").replace(/s$/, ""), line).not.toBe(first!.replace(/^The /, "").replace(/s$/, ""));
    }
    const of = (id: string): string => said(id, game.content.cases[id as keyof typeof game.content.cases]!.name, game.content.cases[id as keyof typeof game.content.cases]!.marks!);
    expect(of("a1_under_robe")).toMatch(/^Brother Many, in a skate bowl\. /);
    expect(of("a1_under_safety")).toMatch(/^Health and Safety\. The Inspector, on a ramp\. /);
    expect(of("a1_new_boots")).toMatch(/^New Boots\. The Levy's troopers, on the stairs\./);
  });

  // Somebody of Lord Alabaster's stands in half the fights before his name is said again (Act 2's first page): the places
  // where his men are what counts say whose they are, in the line that is there anyway.
  it("names Lord Alabaster at a place of Act 1 where his men are what counts, once", () => {
    for (const id of ["a1_marble", "a1_statue"]) {
      const c = game.content.cases[id as keyof typeof game.content.cases]!, line = stopWords({ id: "x", kind: "fight", x: 0, y: 0, name: c.name, case: id, marks: c.marks } as unknown as Parameters<typeof stopWords>[0], "Fight").line;
      expect(line.split("Lord Alabaster's"), line).toHaveLength(2);
    }
    expect(spotSays(trickOf({ name: game.content.cases["a1_statue" as keyof typeof game.content.cases]!.name, case: "a1_statue" } as never)!, false)!.says).toContain("Lord Alabaster's man");
  });

  // Regression (2026-12-24, walked at both sizes): a dark figure said only what its fight pays, and nothing of who that is.
  it("says of a dark figure, and of nobody else, that she finds out who it is there", () => {
    let dark = 0;
    for (const n of [1, 5, 11, 23]) {
      const map = mapOf(playTo(n, (_, o) => o.screen.view === "board"));
      for (const s of map.stops as readonly Parameters<typeof stopWords>[0][]) {
        const unmet = s.been === undefined && s.kind !== LAST_STOP && standsAt(s, mapGlyphs()[s.kind] ?? "")?.dark === true;
        expect(stopWords(s, map.kinds[s.kind]!).line.includes(UNMET), `${s.id} of seed ${n}`).toBe(unmet);
        if (unmet) dark++;
      }
    }
    expect(dark).toBeGreaterThan(0);
  });

  it("asks one thing on a run's first map, where to go: no key, no gods' offer, and nothing said of the undercity before she stands at its hole", () => {
    for (const n of [1, 5, 11]) {
      const first = playTo(n, (_, o) => o.screen.view === "board");
      const o = observe(game, first);
      expect(o.legal.every((l) => l.action.t === "travel"), `seed ${n}`).toBe(true);
      const html = renderState(client, first, [1728, 934]);
      expect(html).not.toContain('data-region="map-key"');
      expect(html).not.toContain('data-region="offer"');
      expect(unescape(html.replace(/<[^>]*>/g, " "))).not.toMatch(/WANTS OUT|pay double/i);
    }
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
          expect(b.y + b.size, `${w}x${h} ${b.id}`).toBeLessThanOrEqual(h);
        }
        for (const a of boxes) for (const b of boxes) if (a.id < b.id) expect(a.x + a.size <= b.x || b.x + b.size <= a.x || a.y + a.size <= b.y || b.y + b.size <= a.y, `${w}x${h}: ${a.id} on ${b.id}`).toBe(true);
        const boss = map.stops.find((s) => s.kind === LAST_STOP)!;
        const far = Math.max(...map.stops.map((s) => (geo.orient === "across" ? geo.at(s.id).x : geo.at(s.id).y)));
        expect(geo.orient === "across" ? geo.at(boss.id).x : geo.at(boss.id).y).toBe(far);
      }
    }
  });

  // Regression (2026-12-23): the boss was looked for at the front of his room, two of his men stood there, and a sign of a
  // house stood at the road's end in every act.
  it("ends the road on the act's boss himself, never on his sign", () => {
    expect((["a1-boss", "a2-boss", "a3-boss"] as const).map((k) => bossFoe(fight(k)))).toEqual(["pay_wagon", "cook", "lord"]);
    const html = renderState(client, ways, [1440, 900]);
    expect(html).toContain('data-region="at-the-end"');
    expect(html).not.toContain('data-glyph="boss"');
  });

  // The owner, 2026-12-24: who waits stands on the map from the first step, and in every act how Lord Alabaster fights: he
  // says it where he is pointed at. His sign beside him, "x2 x3 x4", told a stranger nothing in Act 1 (2026-12-24): it is on his own stop.
  it("ends each act's road on whoever this run was dealt, with what he does, and has Lord Alabaster before his dome on the way there", () => {
    for (const [key, open] of Object.entries(DOORS)) {
      const act = BOSSES[key]!.act;
      if (act === 4) continue; // its one road's page is the Rest before her
      const html = renderState(client, open(1), [1728, 934]);
      const does = tagsWith(html, { "data-region": "at-the-end" }).length === 1 ? [...html.matchAll(/data-does="([^"]*)"/g)].map((m) => m[1]) : null;
      const last = html.slice(html.indexOf('data-region="at-the-end"'));
      expect(attr(tagsWith(last, {}).find((t) => t.includes("data-stands="))!, "data-stands"), key).toBe(cutOut(bossFoe(fight(key))!));
      expect(does?.includes(key), key).toBe(true);
      const dome = tagsWith(html, { "data-region": "at-the-dome" });
      expect(dome.map((t) => attr(t, "aria-label")), key).toEqual(act < 3 ? ["Lord Alabaster"] : []);
      expect(does?.length, key).toBe(1);
      if (act < 3) expect(attr(dome[0]!, "data-tip-line"), key).not.toBe("");
    }
  });

  // A stranger (2026-12-24) went to a shrine for its coin and met three stops with no choice between them, two of them hard fights.
  it("knows of every stop all the ways that lead on from it, to the end, and of one behind her none", () => {
    for (const [key, open] of Object.entries(DOORS)) {
      const map = mapOf(open(1));
      for (const s of map.stops) {
        const on = leadsOn(map, s.id);
        if (s.been !== undefined && s.id !== map.at) { expect(on, `${key} ${s.id}`).toBeNull(); continue; }
        // What can be come to in one stop, in two, and so on, by the roads alone.
        let far = [s.id];
        const all = new Set<string>();
        while (far.length > 0) { far = [...new Set(map.paths.filter(([a]) => far.includes(a)).map(([, b]) => b))]; far.forEach((x) => all.add(x)); }
        expect([...(on?.stops ?? [])].sort(), `${key} ${s.id}`).toEqual([...all].sort());
        for (const r of on?.roads ?? []) expect(all.has(r.split(">")[1]!)).toBe(true);
      }
    }
  });

  it("opens a second run on its map: she stands at its start, one stop is open, and a press on it goes into the first fight", () => {
    const { fresh, started } = client.engine.profiles;
    const s = client.engine.newRun({ seed: seed(3), difficulty: "hard", variant: null }, started(fresh, client.engine.newRun({ seed: seed(2), difficulty: "hard", variant: null }, fresh)));
    const html = renderState(client, s, [1728, 934]), open = client.engine.observe(s).legal.filter((l) => l.action.t === "travel");
    expect(tagsWith(html, { "data-region": "at-the-start" })).toHaveLength(1);
    expect(tagsWith(html, { "data-region": "at-the-dome" })).toHaveLength(1);
    expect(open).toHaveLength(1);
    const gone = client.engine.step(s, open[0]!.key as never);
    expect(gone.ok && gone.state.screen.screen).toBe("encounter");
  });

  it("says of the last stop his name and what he does, in at most two short sentences", () => {
    for (const key of Object.keys(BOSSES)) {
      const map = mapOf(DOORS[key]!(1)), { title, line } = stopWords(map.stops.find((s) => s.kind === LAST_STOP)! as Parameters<typeof stopWords>[0], "Boss", { hard: true, kinds: false });
      const name = game.content.cases[fight(key)]!.name, way = wayOf(key);
      expect([title, line]).toEqual([way === null ? name : `${name}: ${way}`, spotSays(key, true)!.ahead]);
      expect(line.split(/[.!?](?:\s|$)/).filter((x) => x !== "").length, `${key}: ${line}`).toBeLessThanOrEqual(2);
      expect(line.length, `${key}: ${line}`).toBeLessThanOrEqual(120);
    }
  });

  it("says of Lord Alabaster before his dome what he asks of a deck first", () => {
    const first = { "a3-boss": "You can't land on him before 4 marks.", "a3-collection": "Your first trick of each kind hits you for 20, 5 of it past your Block.", "a3-deep": "If he falls before step 3, he gets back up." };
    for (const [key, asks] of Object.entries(first)) expect(spotSays(key, true)!.ahead.startsWith(`${asks} `), key).toBe(true);
    expect(tagsWith(renderState(client, ways, [1728, 934]), { "data-region": "at-the-dome" })[0]).toContain("data-tip-line=");
  });

  it("names a glyph for every kind of stop the map holds", () => {
    const glyphs = mapGlyphs();
    for (const k of [...Object.keys(game.content.map?.kinds ?? {}), LAST_STOP]) expect(glyphs[k], k).toBeDefined();
  });
});
