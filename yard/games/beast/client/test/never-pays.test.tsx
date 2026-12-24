// As asked, 2026-12-24: "A CLICK NEVER SPENDS": over every page of the scripted run, no press on anything but a button named as
// paying (`data-pays`) takes prize money, health, a card or a trophy from him. The ways of a fight's own turn are not of it:
// a card played, and WORK.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/never-pays.test.tsx

import { expect, it } from "vitest";
import { less, pressAll, type Pressed, type Purse } from "../../../../packages/shell/test/presses.ts";
import { engine, type Shape } from "../engine.tsx";
import client from "../index.tsx";
import { script } from "./scripted.ts";

type State = Shape["state"];
const purse = (s: State): Purse => {
  const { gold, hp, maxHp, deck, relics } = s.run;
  return { numbers: { gold, health: hp, "most health": maxHp }, things: [...Object.values(deck).map((c) => `${c.card} ${c.uid}`), ...relics.map(String)] };
};
/** The same run with the money for whatever it stands at. */
const rich = (s: State): State => ({ ...s, run: { ...s.run, gold: 900 } });

it.each(["desk", "phone"] as const)("never pays for a thing by a press on it, on any page of the scripted run, %s", async (form) => {
  const faults: string[] = [], before: Pressed = new Map();
  let goods = 0;
  for (const f of script(null).frames) {
    if (f.save === null) continue;
    const s = rich(f.save as State), legal = engine.legal(engine.observe(s));
    const { goods: n } = await pressAll<Shape>(client, s, form, (key, by) => {
      const l = legal.find((x) => (x.key as string) === key);
      if (l === undefined || l.action.t === "play" || l.action.t === "endTurn") return;
      const r = engine.step(s, l.key), lost = r.ok ? less(purse(s), purse(r.state)) : "";
      if (lost !== "") faults.push(`${f.id}, ${form}: "${by}" sends ${key}: ${lost}`);
    }, before);
    goods += n;
  }
  expect([...before].filter(([, pressed]) => pressed.size === 0).map(([page]) => page), "pages with nothing to press").toEqual([]);
  expect(faults).toEqual([]);
  // On a phone most of them are read on a sheet of their own, with the button there.
  expect(goods, "things that cost something").toBeGreaterThan(form === "desk" ? 10 : 0);
}, 900_000);
