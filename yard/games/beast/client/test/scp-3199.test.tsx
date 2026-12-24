// SCP-3199 on the page (2026-12-24): as an egg is laid, half of the number under its mother's feet stands under the egg, and
// she is smaller, in the same moment; and eight of them can be read. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/scp-3199.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent } from "../../../../packages/core/src/index.ts";
import { foldEvents, playerEvents, playerView, statusTableOf } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, press } from "../../test/helpers/foe-fight.ts";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { cageNow } from "../fight.tsx";
import client from "../index.tsx";
import type { BeastEvent, BeastObs, BeastState, CageTold, Model, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { enemyShown, fightLayout, sceneWith, standing, thingNow } from "../table.tsx";
import { READ } from "../skin.tsx";
import { turnOf } from "../turn.tsx";

const seen = (f: FoeFight): BeastObs => engine.observe(f.s as unknown as BeastState) as BeastObs;
const flat = (xs: readonly (GameEvent | EventBlock)[]): GameEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children as never) : [x]));
const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
const SIZES = [["a desk", 1728, 934], ["a phone", 844, 390]] as const;
/** The fight after so many turns with nothing played, 45 Fright on it at first. */
function after(turns: number): FoeFight {
  let f = foeFight([{ key: "scp_3199", fright: 45 }], [], { hp: 200, hard: true, room: "a2_boss_3199" });
  for (let t = 0; t < turns; t++) f = press(f).after;
  return f;
}
function storeOf(f: FoeFight): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.s as Shape["state"]);
  store.settleNow();
  return store;
}

/** The page after each event of the turn that ends `f`: what stands under each one's feet, and how tall it is. */
function replayed(f: FoeFight, size: readonly [number, number]) {
  const [before, next] = [seen(f), press(f)];
  const now = seen(next.after), base = storeOf(f).getSnapshot().model;
  let told: CageTold | null = null, view = playerView(f.s);
  return flat(playerEvents(next.events, before as never, now as never)).map((event) => {
    told = toldAfter(told, { cue: { t: "event", event: event as BeastEvent, within: [] } as never });
    view = foldEvents(view, [{ block: "turn", label: "", children: [event] } as never], statusTableOf(f.game));
    const m = { ...base, obs: now, shown: before, view, told } as unknown as Model;
    const cage = cageNow(m)!, scene = sceneWith(DRESS)(m, boxOf(...size))!;
    return {
      event,
      row: standing(m).map((e) => {
        const uid = e.uid as unknown as number, x = thingNow(cage.things.find((t) => t.uid === uid)!, enemyShown(e, m.view?.encounter ?? null));
        return { uid, fright: x.fright, breaks: x.nerve, push: x.push, egg: x.foe?.egg === true, tall: scene.figures.find((g) => g.id === thingFigure(uid))!.height };
      }),
    };
  });
}

describe.each(SIZES)("SCP-3199's laying, told on %s", (_, w, h) => {
  // Asked for (2026-12-24): half of the number goes over to the egg, and the body gets smaller in the same moment.
  it("has half of the number under the egg as it stands there, and its mother smaller by then", () => {
    for (const turns of [0, 1, 2]) {
      const told = replayed(after(turns), [w, h]);
      const sum = (row: (typeof told)[number]["row"], of: "breaks" | "push"): number => row.reduce((n, x) => n + x[of], 0);
      // No number under any feet is ever one that none of them has.
      for (const { event, row } of told) for (const x of row) expect([x.fright >= 0, x.fright <= x.breaks], `turn ${turns + 1}, ${event.e}`).toEqual([true, true]);
      const whole = told[0]!.row;
      const laid = told.flatMap(({ event }, i) => (event.e === "arrived" ? [i] : []));
      expect(laid).toHaveLength(2 ** turns);
      for (const i of laid) {
        // Its own half goes in the event right behind the egg, which shows nothing of its own.
        const [was, is] = [told[i - 1]!.row, told[i + 1]!.row];
        const egg = is.find((x) => !was.some((y) => y.uid === x.uid))!, mother = is.find((x) => was.some((y) => y.uid === x.uid && y.breaks !== x.breaks))!;
        expect([mother.breaks, mother.push, egg.egg, mother.egg]).toEqual([egg.breaks, egg.push, true, false]);
        expect(Math.abs(mother.fright - egg.fright)).toBeLessThanOrEqual(1);
        expect(mother.tall).toBeLessThan(was.find((x) => x.uid === mother.uid)!.tall);
        expect([sum(is, "breaks"), sum(is, "push")]).toEqual([sum(whole, "breaks"), sum(whole, "push")]);
      }
      // Nothing under any feet changes as the replay ends.
      const end = press(after(turns)).after, o = seen(end);
      expect(told.at(-1)!.row.map((x) => [x.uid, x.fright, x.breaks, x.push, x.egg])).toEqual(o.turn!.cage.things.map((x) => [x.uid, x.fright, x.nerve, x.push, x.foe?.egg === true]));
    }
  });
});

describe("SCP-3199's brood", () => {
  it("says of a body what it does and of an egg what happens next, in two sentences at most", () => {
    const said = [0, 1, 3, 4].map((t) => [...new Set(seen(after(t)).turn!.cage.things.map((x) => x.foe!.says))]);
    expect(said.map((x) => x.map((s) => s.startsWith("This is an egg. When you end your turn it hatches")))).toEqual([[false], [false, true], [false, true], [false]]);
    for (const s of said.flat()) expect(s.split(/[.] /).length, s).toBeLessThanOrEqual(2);
  });

  // Asked for (2026-12-24): "No number under 15.5 px on 844 by 390", each its Fright, and its fist where it has hatched.
  it("has every number on a phone at the size one reads, with eight of them there too", () => {
    for (const turns of [0, 1, 2, 3, 4]) {
      const f = after(turns), page = createElement(Page, { box: boxOf(844, 390) });
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(f) as unknown as Store<GameShape> }, page));
      const lines = markup.split(' data-thing-line="').slice(1).map((x) => x.slice(0, x.indexOf("</div>")));
      const things = seen(f).turn!.cage.things;
      expect(lines).toHaveLength(things.length);
      for (const [i, line] of lines.entries()) {
        expect([...line.matchAll(/font-size:([\d.]+)px/g)].map((m) => Number(m[1])).filter((px) => px < READ), `turn ${turns + 1}`).toEqual([]);
        const at = (what: string): number => Number(line.match(new RegExp(`data-value-of="${what}:[^"]*">(\\d+)<`))?.[1]);
        expect([at("fright"), at("nerve")]).toEqual([things[i]!.fright, things[i]!.nerve]);
      }
      const fists = [...markup.matchAll(/data-intent-of="[^"]*"/g)].length, hits = [...markup.matchAll(/data-chip-glyph="hit"/g)].length;
      expect([fists, hits]).toEqual([things.length, things.filter((x) => x.foe?.egg !== true).length]);
    }
  });

  // Regression (seen on the page, 2026-12-24): two of them in the cage each peck and lay, and on a phone the fist of the second
  // lay over the egg of the first.
  it("has room for a fist and an egg in the sign of each of two in a phone's cage", () => {
    const f = after(2);
    const s = edit(f.s, (es, c) => es.enc.enemies.slice(0, 2).forEach((e) => putIn(es, c, e.uid)), f.game);
    const l = fightLayout(DRESS, storeOf({ ...f, s }).getSnapshot().model as Model, boxOf(844, 390)) as PhoneFightLayout;
    const signs = l.things.filter((t) => t.stand === "cage").map((t) => l.phone.intents.get(t.uid)!);
    expect(signs).toHaveLength(2);
    for (const r of signs) expect(r.w).toBeGreaterThanOrEqual(80);
    expect(Math.abs(signs[0]!.x - signs[1]!.x)).toBeGreaterThanOrEqual(80);
  });

  it("has all its pecks together on END TURN", () => {
    expect([0, 1, 2, 3, 4].map((t) => turnOf(after(t).game, after(t).s)!.ends[0]!.hits.total)).toEqual([8, 10, 16, 20, 40]);
  });
});
