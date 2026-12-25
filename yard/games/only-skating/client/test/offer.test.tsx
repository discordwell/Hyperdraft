// The dark gods' offer on the pages between fights (offer.tsx; LN317, LN321, LN597; mechanic synthesis 2.7; T4 r4 unit
// client, 2026-12-20): wherever the observation lists it, each blessing shown and Walk on are separate controls, in the
// their own order and never the menu's, each blessing's price said as the engine's step pays it, the gods'
// line said over them; the run bar then counts the debt and holds the blessing in its act's place, by its god's mark
// (LN612, LN624). Each page is drawn from a state the pack itself reaches. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/offer.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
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
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import { debtTuning } from "../../mechanics/debt/tuning.ts";
import { CLOSER } from "../closer-names.ts";
import client from "../index.tsx";
import { HEALTH_RULE, dealLines } from "../offer.tsx";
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
});
