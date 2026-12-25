// SCP-3199 on the page (2026-12-24): as an egg is laid, half of the number under its mother's feet stands under the egg, and
// she is smaller, in the same moment; and eight of them can be read. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/scp-3199.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EnemyUid, EventBlock, GameEvent } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, createLog, foldEvents, newRun, playerEvents, playerView, seed, startEncounter, statusTableOf } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { edit, frighten, putIn } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { opened, press } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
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

type S = FoeFight["s"];
const observed = (s: S): BeastObs => engine.observe(s as unknown as BeastState) as BeastObs;
const seen = (f: FoeFight): BeastObs => observed(f.s);
const flat = (xs: readonly (GameEvent | EventBlock)[]): GameEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children as never) : [x]));
const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
const SIZES = [["a desk", 1728, 934], ["a phone", 844, 390]] as const;
/** Its fight after so many turns with nothing played, 45 Fright on it at first, shared as its egg would have it: on Hard two of them are there from the start. */
function after(turns: number, hard = true): FoeFight {
  let f = opened("a2_boss_3199", { hp: 200, hard });
  f = { ...f, s: edit(f.s, (es) => f.things.forEach((uid, i) => frighten(es, uid as EnemyUid, Math.floor((45 + i) / f.things.length))), f.game) };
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

type Step = { readonly from: S; readonly to: FoeFight; readonly events: readonly EventBlock[]; readonly shown: BeastObs };
const flatOf = ({ from, to, events }: Step) => flat(playerEvents(events, observed(from) as never, seen(to) as never));
/** The page after each event of a step: what stands under each one's feet, and how tall it is. */
function replayed(step: Step, size: readonly [number, number]) {
  const { from, to, shown } = step, now = seen(to), base = storeOf(to).getSnapshot().model;
  let told: CageTold | null = null, view = playerView(from);
  return flatOf(step).map((event) => {
    told = toldAfter(told, { cue: { t: "event", event: event as BeastEvent, within: [] } as never });
    view = foldEvents(view, [{ block: "turn", label: "", children: [event] } as never], statusTableOf(to.game));
    const m = { ...base, obs: now, shown, view, told } as unknown as Model;
    const cage = cageNow(m)!, scene = sceneWith(DRESS)(m, boxOf(...size));
    return {
      event,
      row: standing(m).map((e) => {
        const uid = e.uid as unknown as number, x = thingNow(cage.things.find((t) => t.uid === uid)!, enemyShown(e, m.view?.encounter ?? null));
        return { uid, fright: x.fright, breaks: x.nerve, push: x.push, egg: x.foe?.egg === true, tall: scene!.figures.find((g) => g.id === thingFigure(uid))!.height };
      }),
    };
  });
}
/** The turn that ends `f`, with nothing played in it. */
function ended(f: FoeFight): Step {
  const { after: to, events } = press(f);
  return { from: f.s, to, events, shown: seen(f) };
}
/** Its room as he goes in on Hard. */
function goesIn(): Step {
  const from = newRun(game, { seed: seed(1), difficulty: "hard", profile: NEW_PROFILE });
  delete from.run.map;
  from.run.act = 2;
  from.screen = { screen: "board" };
  const s = structuredClone(from), log = createLog(true);
  startEncounter({ game, state: s, log }, { caseId: pieceCaseId({ key: "a2_boss_3199" }), soured: false, street: null });
  const to: FoeFight = { game, s, things: [], hand: [] };
  return { from, to, events: log.take(), shown: seen(to) };
}

describe.each(SIZES)("SCP-3199's laying, told on %s", (_, w, h) => {
  // Asked for (2026-12-24): half of the number goes over to the egg, and the body gets smaller in the same moment.
  it("has half of the number under the egg as it stands there, and its mother smaller by then", () => {
    // Regular's one lays one; on Hard the two there are lay two, and then the four lay four.
    for (const [f, lay] of [[after(0, false), 1], [after(0), 2], [after(1), 4]] as const) {
      const step = ended(f), told = replayed(step, [w, h]);
      const sum = (row: (typeof told)[number]["row"], of: "breaks" | "push"): number => row.reduce((n, x) => n + x[of], 0);
      // No number under any feet is ever one that none of them has.
      for (const { event, row } of told) for (const x of row) expect([x.fright >= 0, x.fright <= x.breaks], `${lay} laid, ${event.e}`).toEqual([true, true]);
      const whole = told[0]!.row;
      const laid = told.flatMap(({ event }, i) => (event.e === "arrived" ? [i] : []));
      expect(laid).toHaveLength(lay);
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
      const o = seen(step.to);
      expect(told.at(-1)!.row.map((x) => [x.uid, x.fright, x.breaks, x.push, x.egg])).toEqual(o.turn!.cage.things.map((x) => [x.uid, x.fright, x.nerve, x.push, x.foe?.egg === true]));
    }
  });

  // Asked for (2026-12-24): on Hard its first egg is laid before he comes, so it is never told as whole, nor laid before him.
  it("has it half its size with its egg at its feet as the fight opens on Hard, and none of its numbers was ever another", () => {
    const step = goesIn(), told = replayed(step, [w, h]).filter(({ row }) => row.length > 0);
    const mother = { uid: 1, fright: 0, breaks: 120, push: 20, egg: false }, egg = { ...mother, uid: 2, egg: true };
    expect(new Set(told.map(({ row }) => JSON.stringify(row.map(({ tall: _, ...x }) => x))))).toEqual(new Set([JSON.stringify([mother]), JSON.stringify([mother, egg])]));
    expect(new Set(told.map(({ row }) => row[0]!.tall)).size).toBe(1);
    const block = { block: "encounterStart", label: "", children: flatOf(step) } as unknown as EventBlock;
    const comes = flatOf(step).filter((e) => e.e === "arrived").map((event) => cues.beats({ t: "event", event, within: [block] } as never, { obs: step.shown, before: null, level: "lively" } as never).filter((x) => x.beat === "arrive"));
    // It comes out of the hall's great door itself (as asked, 2026-12-25).
    expect(comes).toEqual([[{ beat: "arrive", who: thingFigure(1), from: "right", out: { at: [0.5, 0.656], looks: 0.463 } }], [{ beat: "arrive", who: thingFigure(2), from: "right", out: { of: thingFigure(1), laid: true } }]]);
  });
});

describe("SCP-3199's brood", () => {
  it("says of a body what it does and of an egg what happens next, in two sentences at most", () => {
    const said = [after(0, false), after(0), after(2), after(3)].map((f) => [...new Set(seen(f).turn!.cage.things.map((x) => x.foe!.says))]);
    expect(said.map((x) => x.map((s) => s.startsWith("This is an egg. When you end your turn it hatches")))).toEqual([[false], [false, true], [false, true], [false]]);
    for (const s of said.flat()) expect(s.split(/[.] /).length, s).toBeLessThanOrEqual(2);
  });

  // Asked for (2026-12-24): "No number under 15.5 px on 844 by 390", each its Fright, and its fist where it has hatched.
  it("has every number on a phone at the size one reads, with eight of them there too", () => {
    for (const turns of [0, 1, 2, 3]) {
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
    // A turn later on Hard, where the first egg is there from the start, they are too small to lay and only peck.
    const f = after(1);
    const s = edit(f.s, (es, c) => es.enc.enemies.slice(0, 2).forEach((e) => putIn(es, c, e.uid)), f.game);
    const l = fightLayout(DRESS, storeOf({ ...f, s }).getSnapshot().model as Model, boxOf(844, 390)) as PhoneFightLayout;
    const signs = l.things.filter((t) => t.stand === "cage").map((t) => l.phone.intents.get(t.uid)!);
    expect(signs).toHaveLength(2);
    for (const r of signs) expect(r.w).toBeGreaterThanOrEqual(80);
    expect(Math.abs(signs[0]!.x - signs[1]!.x)).toBeGreaterThanOrEqual(80);
  });

  it("has all its pecks together on END TURN", () => {
    expect([0, 1, 2, 3].map((t) => turnOf(after(t).game, after(t).s)!.ends[0]!.hits.total)).toEqual([8, 18, 24, 48]);
  });
});
