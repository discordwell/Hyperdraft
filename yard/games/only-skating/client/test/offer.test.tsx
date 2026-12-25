// The dark gods' offer on the pages between fights (offer.tsx; LN317, LN321, LN597; mechanic synthesis 2.7; T4 r4 unit
// client, 2026-12-20): wherever the observation lists it, each blessing shown and Walk on are separate controls, in the
// their own order and never the menu's, each blessing's price said as the engine's step pays it, the gods'
// line said over them; the run bar then counts the debt and holds the blessing in its act's place, by its god's mark
// (LN612, LN624). Each page is drawn from a state the pack itself reaches. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/offer.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, HubView, Observation } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { bailiffFor } from "../../mechanics/debt/bailiff.ts";
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import { debtPrice, priceWords } from "../../mechanics/debt/price.ts";
import { debtTuning } from "../../mechanics/debt/tuning.ts";
import { askWords, nearer, waysToPay } from "../../mechanics/feats.ts";
import type { Near } from "../../mechanics/types.ts";
import { BLESSINGS, KINDS } from "../../mechanics/types.ts";
import { CLOSER } from "../closer-names.ts";
import client from "../index.tsx";
import { godName } from "../gods.ts";
import { DEAL_RULE, GODS_SLIP, HEALTH_RULE, HELD_RULE, dealLines, offerParts } from "../offer.tsx";
import type { Shape, SkateObs } from "../shape.tsx";
import { FIG, HUB, TERM, offerOf, readHub } from "../shape.tsx";

type Legal = ReturnType<typeof legalActions>[number];

/** Plays a new run by the greedy player to the first state `want` holds, her health kept full. */
function playTo(n: number, want: (s: GameState, o: Observation) => boolean): GameState {
  const r = rand(n);
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000; i++) {
    if (want(s, observe(game, s))) return s;
    const legal = legalActions(game, s);
    const pick = greedyPolicy(r, legal, s, game);
    const out = step(game, s, pick.action, { events: false });
    if (!out.ok) break;
    s = { ...out.state, run: { ...out.state.run, hp: out.state.run.maxHp } };
  }
  throw new Error("the run never came to the state asked for");
}

/** The corner over the page she is on in `state` (views.corner), as the shell lays it. */
function cornerIn(state: GameState, [w, h]: readonly [number, number]): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(CornerLayer, { box: b.box, panel: null, inert: false, fight: false })));
}

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
/** Each opening tag of the markup that carries every attribute given. */
const tagsWith = (markup: string, attrs: Readonly<Record<string, string>>): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));

const SIZES = [
  [1440, 900],
  [1024, 768],
] as const;

/** The first page the gods offer on, the map once her second fight is won; and a Rest they stand at. */
const first = playTo(7, (_, o) => offerOf(o).length > 0 && o.legal.some((l) => l.action.t === "travel"));
const rest = playTo(7, (_, o) => offerOf(o).length > 0 && !o.legal.some((l) => l.action.t === "travel"));

describe("the gods' offer", () => {
  // A blessing is brought up large by its control, and taken there (closer.tsx): a debt is not taken back. So is a rest.
  it("draws each blessing shown and Walk on as its own control, beside every other act of the page", () => {
    for (const s of [first, rest]) {
      const o = observe(game, s);
      const own = (l: Legal): boolean => readHub(l.key as string)?.t !== "take" && !(l.action.t === "offDuty" && l.action.what === "rest");
      for (const [w, h] of SIZES) {
        const html = renderState(client, s, [w, h]);
        for (const l of o.legal) expect(tagsWith(html, { "data-action-key": l.key as string }), `${o.screen.view} ${w}x${h}: ${l.key as string}`).toHaveLength(own(l as Legal) ? 1 : 0);
        expect(tagsWith(html, { "data-action-key": HUB.walk, "data-control": "walk-on" })).toHaveLength(1);
        for (const h of offerOf(o)) {
          const r = readHub(h.key as string);
          if (r?.t === "take") expect(tagsWith(html, { "data-control": CLOSER.at(h.key as string), "data-blessing": r.id })).toHaveLength(1);
        }
      }
    }
  });

  it("stands the blessings in their own order, never the order the menu lists them in", () => {
    const view = (id: string): HubView => ({ key: `mech:debt:take:${id}`, by: "debt", name: id, price: "a debt", gives: "" }) as unknown as HubView;
    const walk = { key: HUB.walk, by: "debt", name: "Walk on", price: "nothing owed" } as unknown as HubView;
    const [a, b, c] = [BLESSINGS[0], BLESSINGS[4], BLESSINGS[9]];
    const parts = offerParts([view(c), walk, view(a), view(b)]);
    expect(parts.blessings.map((g) => g.id)).toEqual([a, b, c]);
    expect(parts.walk).toBe(HUB.walk);
  });

  it("says a blessing's price, one debt more, as the engine's step pays it", () => {
    const o = observe(game, first);
    const takes = offerOf(o).filter((h) => readHub(h.key as string)?.t === "take");
    expect(takes.length).toBeGreaterThan(0);
    const html = renderState(client, first, [1440, 900]);
    for (const h of takes) {
      expect(tagsWith(html, { "data-says": "gains", "data-says-of": "debts", "data-says-n": "1", "data-says-on": encodeURIComponent(h.key as string) })).toHaveLength(1);
      const before = client.engine.observe(first) as SkateObs;
      const after = step(game, first, o.legal.find((l) => l.key === h.key)!.action, { events: false });
      if (!after.ok) throw new Error("the take was refused");
      expect((client.engine.observe(after.state) as SkateObs).gods.owed.length - before.gods.owed.length).toBe(1);
    }
  });

  // 2026-12-23, a fresh player who took every blessing: why the second Bailiff hit harder was said nowhere.
  it("says once she holds one why the next hits harder, and of two debts nothing: the line shows what pays which", () => {
    const none = { places: [{ act: 1, blessing: null }], seen: [], owed: [] } as unknown as Parameters<typeof dealLines>[0];
    const one = { places: [{ act: 1, blessing: BLESSINGS[0] }, { act: 1, blessing: null }], seen: [], owed: [{}] } as unknown as Parameters<typeof dealLines>[0];
    expect(dealLines(none, 1)).toEqual([...DEAL_RULE]);
    expect(dealLines(one, 1)).toEqual([HELD_RULE]);
    // A feat that has paid another debt is not among those an offer draws.
    for (const k of KINDS) expect(debtPrice(game, k, 1, 0, ["hatTrick"]).ways.map((w) => w.feat)).toEqual(["ultimate"]);
  });

  // 2026-12-24, a person's whole evening: at the pump room a debt is a Bailiff in the last fight, and nobody took one.
  it("says at the last Rest what health a blessing takes, as the engine's step takes it, and draws no Bailiff", () => {
    const last = { ...rest, run: { ...rest.run, act: 4, hp: 40, map: { ...rest.run.map!, act: 4 } } } as GameState;
    const o = observe(game, last), hp = debtTuning(game).atOnce.hp, takes = offerOf(o).filter((h) => readHub(h.key as string)?.t === "take");
    expect(takes).toHaveLength(2);
    for (const size of SIZES) {
      const html = renderState(client, last, size), offer = html.slice(html.indexOf('data-region="offer"'));
      for (const h of takes) expect(tagsWith(html, { "data-says": "costs", "data-says-of": valueField.hp(FIG.hero), "data-says-n": String(hp), "data-says-on": encodeURIComponent(h.key as string) })).toHaveLength(1);
      expect([offer.split(`data-price-health="${hp}"`).length - 1, offer.includes("data-him"), offer.includes('data-glyph="debt"')]).toEqual([2, false, false]);
    }
    const before = client.engine.observe(last) as SkateObs, after = step(game, last, o.legal.find((l) => l.key === takes[0]!.key)!.action, { events: false });
    if (!after.ok) throw new Error("the take was refused");
    const now = client.engine.observe(after.state) as SkateObs;
    expect([now.run.hp, now.gods.owed.length]).toEqual([40 - hp, before.gods.owed.length]);
    expect(dealLines(before.gods, 4)).toEqual([...HEALTH_RULE]);
  });

  it("has her best landing so far under a feat of Act 2 on, and in the colour of a loss what it was short of", () => {
    const at = (act: number, near?: Near): GameState => {
      const run = { ...rest.run, act, map: { ...rest.run.map!, act } }, mech = { ...run.mech, line: { bar: null, notches: {}, record: { best: 0, longest: 0, ...(near === undefined ? {} : { near }) } } };
      return { ...rest, run: { ...run, mech } } as unknown as GameState;
    };
    const near = nearer(undefined, { spin: 5, grind: 5, hands: 8, flip: 3 });
    /** Each line of it on the page: its numbers, and the kinds it was short of. */
    const lines = (s: GameState, size: readonly [number, number]) => renderState(client, s, size).split('data-best="').slice(1).map((x) => [x.slice(0, x.indexOf('"')).split(" ").sort().join(" "), [...x.split("</button>")[0]!.matchAll(/data-short="(\w+)"/g)].map((m) => m[1])]);
    for (const size of SIZES) {
      expect(lines(at(3, near), size)).toEqual([["3 5 5 8", ["flip"]], ["3 5 5 8", ["flip"]]]);
      for (const s of [at(1, near), at(2), at(3), rest]) expect(lines(s, size)).toEqual([]);
      for (const [, short] of lines(at(2, near), size)) expect(short!.length).toBeLessThanOrEqual(1);
      expect(unescape(renderState(client, at(2, near), size))).toContain("Your best so far:");
    }
  });

  it("says who offers, over the offer", () => {
    expect(unescape(renderState(client, first, [1024, 768]))).toContain("The dark gods");
  });

  // The lead, 2026-12-23, of a first-time reader: a gift up close had seven sentences and a row for each of two acts, and
  // the next act's Bailiff was read as the one who comes now.
  it("says what is asked now and what the Bailiff does now, and nothing of a later act", () => {
    for (const act of [1, 2, 3]) for (const k of KINDS) {
      const says = priceWords(debtPrice(game, k, act, 0, [])), later = bailiffFor(game, k, act + 1, 0);
      expect(says, `${k} ${act}`).toContain(`${bailiffFor(game, k, act, 0).hp} health`);
      expect(says, `${k} ${act}`).not.toContain(`${later.hp} health`);
      expect(says, `${k} ${act}`).not.toMatch(/\bAct \d/);
    }
  });

  // T7 r5 (unit pages; packet-vigil.md section 6, LN612): the bar holds her blessings as one mark a god with how many of
  // that god's she holds, and what she owes as her board cracked once a debt in its god's sign.
  it("counts the debt a blessing took on the run bar, its god's crack on her board, and the blessing by its god's mark", () => {
    const o = observe(game, first);
    const take = offerOf(o).find((h) => readHub(h.key as string)?.t === "take")!;
    const id = (readHub(take.key as string) as { readonly id: string }).id;
    const out = step(game, first, o.legal.find((l) => l.key === take.key)!.action, { events: false });
    if (!out.ok) throw new Error("the take was refused");
    const html = renderState(client, out.state, [1024, 768]);
    expect(html).toMatch(/data-value-of="debts"[^>]*>1</);
    const god = blessingDef(id as never).god;
    // Her board at the page's corner carries one crack, in the god's sign.
    expect(tagsWith(cornerIn(out.state, [1024, 768]), { "data-board": god })).toHaveLength(1);
    // One mark for the god, holding the blessing; one god's mark alone on the bar.
    const marks = tagsWith(html, { "data-region": "blessings" });
    expect(marks).toHaveLength(1);
    const godMarks = [...html.matchAll(/<span[^>]* data-god="([a-z]+)" data-held="(\d)"/g)];
    expect(godMarks.map((m) => [m[1], m[2]])).toEqual([[god, "1"]]);
    expect(tagsWith(html, { "data-blessing": id })).toHaveLength(1);
    expect(html).toMatch(/data-region="blessings"[^>]*data-n="1"/);
    // Each is a thing the wiki explains (LN496): a hover says what it is now, a click opens its term's page.
    expect(tagsWith(html, { "data-term": TERM.debt, "aria-label": "Debts 1" })).toHaveLength(1);
    expect(tagsWith(html, { "data-term": TERM.god[god], "data-god": god })).toHaveLength(1);
    // The blessing taken leaves the offer.
    expect(tagsWith(html, { "data-action-key": take.key as string })).toHaveLength(0);
  });

  // LN577 (the owner, 2026-12-19: "It needs to be a bit more sinister"; packet-vigil.md section 7): each blessing is held
  // out of the dark under its god's mark and name. A blessing is usually a trap, and its price is written on it: the feat
  // its god asks now, in the kinds' symbols, and the Bailiff who comes until it is landed.
  // A stranger (2026-12-24) read the slip as a price, "20, 3, four signs, a small box and 3": what she gets comes first, one
  // word stands before what is wanted for it, and its Bailiff's numbers and her deck's are on the large page alone.
  // Regression (looked at 1728 by 934, 2026-12-24): every offer of Act 2 asked for seven signs, and the edge of a desk's strip
  // cut the sixth in two and left the seventh off: a price a kind short.
  it("has room on a desk's strip for every sign a gift asks for, in every act", () => {
    // What LAND takes, the room on either side of it, and a little air before the strip's edge.
    const { wants, him, land } = GODS_SLIP.desk, LAND = land * 1.9 + 42;
    for (const act of [1, 2, 3]) {
      const at = { ...rest, run: { ...rest.run, act, map: { ...rest.run.map!, act } } } as GameState;
      const html = renderState(client, at, [1728, 934]), strips = html.split(`data-price-act="${act}"`).slice(1);
      expect(strips.length, `act ${act}`).toBeGreaterThan(0);
      for (const strip of strips) for (const way of strip.slice(0, strip.indexOf("</button>")).split("data-best=")[0]!.split("data-way=").slice(1)) {
        const gap = Number(/column-gap:(\d+)px/.exec(way)![1]);
        for (const row of way.split("data-row=")) {
          const signs = [...row.matchAll(/<svg[^>]*data-glyph="[^"]*"[^>]*>/g)].map(([tag]) => Number(/width="([\d.]+)"/.exec(tag)?.[1] ?? /width:([\d.]+)px/.exec(tag)![1]));
          // Where they are counted a number stands before each.
          const wide = signs.reduce((n, w) => n + w + gap, -gap) + (gap > 2 ? signs.length * 13 : 0);
          expect(wide, `act ${act}: ${signs.length} signs in a row`).toBeLessThanOrEqual(wants - him - LAND);
        }
      }
    }
  });

  it("holds each blessing out of the dark under its god's name, then the feat it asks now with no number beside it, and all of the price in its explanation", () => {
    const o = observe(game, first);
    const owed = (client.engine.observe(first) as SkateObs).gods.owed.map((d) => d.god);
    const html = renderState(client, first, [1440, 900]);
    for (const h of offerOf(o)) {
      const r = readHub(h.key as string);
      if (r?.t !== "take") continue;
      const def = blessingDef(r.id);
      const tag = tagsWith(html, { "data-control": CLOSER.at(h.key as string), "data-blessing": r.id })[0]!;
      const at = html.indexOf(tag);
      const inner = html.slice(at, html.indexOf("</button>", at));
      expect(inner, r.id).toContain("data-gift");
      expect(inner, r.id).toContain(`data-glyph="god-${def.god}"`);
      expect(unescape(inner), r.id).toContain(godName(def.god));
      const act = observe(game, first).run.act;
      const line = inner.slice(inner.indexOf(`data-price-act="${act}"`)).split("data-price-act")[1]!;
      const way = waysToPay(def.god, act, [])[0]!;
      const drawn = line.slice(line.indexOf(`data-way="${way.feat}"`)).split("data-way")[1]!;
      for (const k of KINDS) expect(drawn.split(`data-glyph="${k}"`).length - 1, `${r.id} ${k}`).toBe(way.needs[k]);
      const says = line.slice(line.indexOf(">") + 1).replace(/<[^>]*>/g, " ").trim().split(/\s+/);
      expect(says.filter((x) => x !== "or"), r.id).toEqual(["Land"]);
      expect(inner.indexOf("data-words=\"rules\""), r.id).toBeLessThan(inner.indexOf("data-price"));
      expect(unescape(tag), r.id).toContain(askWords(def.god, act));
      expect(unescape(tag), r.id).toContain(priceWords(debtPrice(game, def.god, act, 0, [])));
    }
  });
});
