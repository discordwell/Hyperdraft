// The dark gods' offer on the pages between fights (offer.tsx; LN317, LN321, LN597): each gift says its price as the
// engine's step takes it, and what is taken is then on the bar. (That every one has its control: answers.test.tsx.)
// The owner on it, LN577, stands in offer.tsx.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../../content/index.ts";
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import { debtTuning } from "../../mechanics/debt/tuning.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { SkateObs } from "../shape.tsx";
import { FIG, offerOf, readHub } from "../shape.tsx";
import { FORMS, boxAt, elements, markup, storeAt } from "./page.tsx";

const seesOf = (s: GameState) => engine.observe(s) as SkateObs;
/** The gifts of a page's offer, by their keys. */
const gifts = (s: GameState) => offerOf(seesOf(s)).flatMap(({ key }) => ((r) => (r?.t === "take" ? [{ key: key as string, id: r.id }] : []))(readHub(key as string)));
const offers = client.frames.scripted().map((f) => f.save as GameState | null).filter((s) => s !== null && gifts(s).length > 0) as readonly GameState[];
const onMap = offers.find((s) => seesOf(s).legal.some((l) => l.action.t === "travel"))!, atRest = offers.find((s) => !seesOf(s).legal.some((l) => l.action.t === "travel"))!;
/** The last Rest, where a debt would be a Bailiff in the last fight and is paid with health there and then (2026-12-24, a person's whole evening: nobody took one). */
const last = { ...atRest, run: { ...atRest.run, act: 4, hp: 40, map: { ...atRest.run.map!, act: 4 } } } as GameState;

it.each([["on the map", onMap], ["at the last Rest", last]] as const)("a gift says its price as the step takes it, and is then on the bar, %s", (_, s) => {
  const { hp } = debtTuning(game).atOnce, lasts = s === last, had = seesOf(s), takes = gifts(s);
  expect(takes.length).toBeGreaterThan(0);
  for (const { key, id } of takes) {
    const r = engine.step(s, key as never);
    if (!r.ok) throw new Error(r.reason);
    const has = seesOf(r.state);
    expect([had.run.hp - has.run.hp, has.gods.owed.length - had.gods.owed.length]).toEqual(lasts ? [hp, 0] : [0, 1]);
    for (const form of FORMS) {
      const page = (of: GameState) => elements(markup(storeAt(of), boxAt(form))), says = page(s).filter((e) => e.attrs["data-says-on"] === encodeURIComponent(key) && "data-says-n" in e.attrs).map(({ attrs: a }) => [a["data-says"], a["data-says-of"], a["data-says-n"]]);
      expect(says, `${id}, ${form}`).toContainEqual(lasts ? ["costs", valueField.hp(FIG.hero), String(hp)] : ["gains", "debts", "1"]);
      const now = page(r.state), { god } = blessingDef(id), mark = (e: (typeof now)[number]) => e.attrs["data-god"] === god && "data-held" in e.attrs;
      expect(now.find(mark)?.attrs["data-held"], `${id}, ${form}`).toBe(String(has.gods.places.filter((p) => p.blessing !== null && p.blessing.god === god).length));
      expect(now.find((e) => e.attrs["data-value-of"] === "debts")?.text ?? "0", `${id}, ${form}`).toBe(String(has.gods.owed.length));
    }
  }
});
