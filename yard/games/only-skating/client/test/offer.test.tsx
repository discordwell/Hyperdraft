// The dark gods' offer on the pages between fights (offer.tsx; LN317, LN321, LN597; mechanic synthesis 2.7; T4 r4 unit
// client, 2026-12-20): wherever the observation lists it, each blessing shown and Walk on are separate controls, in the
// their own order and never the menu's, each blessing's price said as the engine's step pays it, the gods'
// line said over them; the run bar then counts the debt and holds the blessing in its act's place, by its god's mark
// (LN612, LN624). Each page is drawn from a state the pack itself reaches. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/offer.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState, HubView, Observation } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import { bailiffFor } from "../../mechanics/debt/bailiff.ts";
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import { EACH_ONCE, ONE_EACH, debtPrice, priceWords } from "../../mechanics/debt/price.ts";
import { askWords, waysToPay } from "../../mechanics/feats.ts";
import { BLESSINGS, KINDS } from "../../mechanics/types.ts";
import { CLOSER } from "../closer.tsx";
import client from "../index.tsx";
import { DEAL_RULE, HELD_RULE, ONCE_RULE, TWICE_RULE, dealLines, godName, offerParts } from "../offer.tsx";
import type { SkateObs } from "../shape.tsx";
import { HUB, TERM, offerOf, readHub } from "../shape.tsx";

type Legal = ReturnType<typeof legalActions>[number];

/** Plays a new run by the greedy player (a `prefer`red act first) to the first state `want` holds, her health kept full. */
function playTo(n: number, want: (s: GameState, o: Observation) => boolean, prefer: (l: Legal) => boolean = () => false): GameState {
  const r = rand(n);
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000; i++) {
    if (want(s, observe(game, s))) return s;
    const legal = legalActions(game, s);
    const pick = legal.find(prefer) ?? greedyPolicy(r, legal, s, game);
    const out = step(game, s, pick.action, { events: false });
    if (!out.ok) break;
    s = { ...out.state, run: { ...out.state.run, hp: out.state.run.maxHp } };
  }
  throw new Error("the run never came to the state asked for");
}

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
/** Each opening tag of the markup that carries every attribute given. */
const tagsWith = (markup: string, attrs: Readonly<Record<string, string>>): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));

const SIZES = [
  [1440, 900],
  [1024, 768],
] as const;

/** The opening stash after the first fight, the first page the gods offer on (beside the first three parts: LN545, LN551). */
const reward = playTo(7, (_, o) => o.screen.view === "reward" && offerOf(o).length > 0, (l) => l.action.t === "takeCard" || l.action.t === "skipCard");
/** The page after the opening stash, with the offer still standing beside the map. */
const board = playTo(7, (_, o) => o.screen.view === "board" && offerOf(o).length > 0 && o.legal.some((l) => l.action.t === "travel"), (l) => l.action.t === "takeRelic" || l.action.t === "skipCard" || l.action.t === "takeCard");

describe("the gods' offer", () => {
  // A blessing is brought up large by its control, and taken there (closer.tsx): a debt is not taken back; so is a part of
  // the first three, beside them, since the others go. The first offer has one way out, Walk on, which leaves the parts too (sellers.tsx), so leaving them has no control of its own.
  it("draws each blessing shown and Walk on as its own control, beside every other act of the page", () => {
    for (const s of [reward, board]) {
      const o = observe(game, s);
      const lifted = (l: Legal): boolean => l.action.t === "takeRelic";
      const own = (l: Legal): boolean => readHub(l.key as string)?.t !== "take" && l.action.t !== "leaveRelic" && !lifted(l);
      for (const [w, h] of SIZES) {
        const html = renderState(client, s, [w, h]);
        for (const l of o.legal) expect(tagsWith(html, { "data-action-key": l.key as string }), `${o.screen.view} ${w}x${h}: ${l.key as string}`).toHaveLength(own(l as Legal) ? 1 : 0);
        for (const l of o.legal.filter((x) => lifted(x as Legal))) expect(tagsWith(html, { "data-control": CLOSER.at(l.key as string) }), l.key as string).toHaveLength(1);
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
    const o = observe(game, reward);
    const takes = offerOf(o).filter((h) => readHub(h.key as string)?.t === "take");
    expect(takes.length).toBeGreaterThan(0);
    const html = renderState(client, reward, [1440, 900]);
    for (const h of takes) {
      expect(tagsWith(html, { "data-says": "gains", "data-says-of": "debts", "data-says-n": "1", "data-says-on": encodeURIComponent(h.key as string) })).toHaveLength(1);
      const before = client.engine.observe(reward) as SkateObs;
      const after = step(game, reward, o.legal.find((l) => l.key === h.key)!.action, { events: false });
      if (!after.ok) throw new Error("the take was refused");
      expect((client.engine.observe(after.state) as SkateObs).gods.owed.length - before.gods.owed.length).toBe(1);
    }
  });

  // 2026-12-23, a fresh player who took every blessing: three kinds in one line paid both prices they read, and paid one;
  // four grinds with two in the deck read as two; and why the second Bailiff hit harder was said nowhere.
  it("says before she owes two that a way to pay works once, and once she holds one why the next hits harder", () => {
    const none = { places: [{ act: 1, blessing: null }], seen: [], owed: [] } as unknown as Parameters<typeof dealLines>[0];
    const one = { places: [{ act: 1, blessing: BLESSINGS[0] }, { act: 1, blessing: null }], seen: [], owed: [{}] } as unknown as Parameters<typeof dealLines>[0];
    expect(dealLines(none, 1)).toEqual([...DEAL_RULE]);
    expect(dealLines({ ...one, owed: [] }, 1)).toEqual([HELD_RULE]);
    expect(dealLines(one, 1)).toEqual([HELD_RULE, ONCE_RULE]);
    expect(dealLines({ ...one, seen: ["hatTrick"] }, 1)).toEqual([HELD_RULE]);
    expect(dealLines(one, 2)).toEqual([HELD_RULE, TWICE_RULE]);
    for (const k of KINDS) {
      expect(priceWords(debtPrice(game, k, 1, 0, []), 1)).toContain(EACH_ONCE);
      for (const act of [2, 3, 4]) expect(priceWords(debtPrice(game, k, act, 0, []), 1)).toContain(ONE_EACH);
      // Who owes nothing has no second debt to be told of (the lead, 2026-12-23: an offer says what is asked now).
      for (const act of [1, 2, 3, 4]) for (const x of [EACH_ONCE, ONE_EACH]) expect(priceWords(debtPrice(game, k, act, 0, []))).not.toContain(x);
    }
  });

  it("says who offers, over the offer", () => {
    expect(unescape(renderState(client, reward, [1024, 768]))).toContain("The dark gods");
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
    const o = observe(game, reward);
    const take = offerOf(o).find((h) => readHub(h.key as string)?.t === "take")!;
    const id = (readHub(take.key as string) as { readonly id: string }).id;
    const out = step(game, reward, o.legal.find((l) => l.key === take.key)!.action, { events: false });
    if (!out.ok) throw new Error("the take was refused");
    const html = renderState(client, out.state, [1024, 768]);
    expect(html).toMatch(/data-value-of="debts"[^>]*>1</);
    const god = blessingDef(id as never).god;
    // Her board on the bar carries one crack, in the god's sign.
    expect(tagsWith(html, { "data-board": god })).toHaveLength(1);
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
  it("holds each blessing out of the dark under its god's name, with the feat it asks now and its Bailiff on it, and in its explanation", () => {
    const o = observe(game, reward);
    const owed = (client.engine.observe(reward) as SkateObs).gods.owed.map((d) => d.god);
    const html = renderState(client, reward, [1440, 900]);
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
      const act = observe(game, reward).run.act;
      const line = inner.slice(inner.indexOf(`data-price-act="${act}"`)).split("data-price-act")[1]!;
      const way = waysToPay(def.god, act, [])[0]!;
      const drawn = line.slice(line.indexOf(`data-way="${way.feat}"`)).split("data-way")[1]!;
      for (const k of KINDS) expect(drawn.split("data-have")[0]!.split("data-price-bailiff")[0]!.split(`data-glyph="${k}"`).length - 1, `${r.id} ${k}`).toBe(way.needs[k]);
      const him = bailiffFor(game, def.god, act, 0);
      expect(line.replace(/<[^>]*>/g, " ")).toMatch(new RegExp(`${him.hp}\\s+${him.hit}`));
      expect(unescape(tag), r.id).toContain(askWords(def.god, act));
      expect(unescape(tag), r.id).toContain(priceWords(debtPrice(game, def.god, act, 0, [])));
    }
  });
});
