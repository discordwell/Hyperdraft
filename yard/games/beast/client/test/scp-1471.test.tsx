// SCP-1471 on the page (client/from-far.ts; 2026-12-24): it stands as many steps off as it has left, the number over it with
// a card held is the number that stands once the card is laid, and its last step says what lands before it is taken. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/scp-1471.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { edit, read } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts } from "../../test/helpers/foe-fight.ts";
import { foeFight, playIn, press } from "../../test/helpers/foe-fight.ts";
import { follows } from "../../audio/cues.ts";
import { FAR, STRIKE } from "../../mechanics/cage/foes/scp_1471.ts";
import { audio } from "../audio.ts";
import { HEAD } from "../corners.ts";
import { Films } from "../filming.tsx";
import { SCP_1471, SKULL, blowOn } from "../from-far.ts";
import client from "../index.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { heldFace } from "../phone/fight.tsx";
import { LAST_DOOR } from "../last-door.ts";
import { wonModel } from "../room-behind.tsx";
import type { CageTold, Model, Shape } from "../shape.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import type { FightLayout } from "../table.tsx";
import { carriedOff, cellBox, lastShut, layoutOf, sceneOf } from "../table.tsx";
import { turnOf } from "../turn.tsx";

const HAND = ["duck", "put_up_bars", "surprise"] as const;
/** The fight with it that many steps from him. */
function from(steps: number, opts: FoeFightOpts & { readonly hp?: number } = {}): FoeFight {
  const f = foeFight(["scp_1471"], [...HAND], opts);
  return { ...f, s: edit(f.s, (_es, c) => void (c.foes![f.things[0]!]!.away = steps), f.game) };
}
/** Every number of steps it can stand at, from the far end on. */
const FROM_FAR = Array.from({ length: FAR }, (_x, k) => FAR - k);
const SIZES = [["a desk", 1728, 934], ["a phone", 844, 390]] as const;
type Wide = readonly [number, number];

function storeOf(f: FoeFight): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.s as Shape["state"]);
  store.settleNow();
  return store;
}
const boxOf = ([w, h]: Wide) => {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
/** The fight's page, with a card of the hand held or none. */
function page(f: FoeFight, size: Wide, held: number | null = null): string {
  const store = storeOf(f);
  if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: f.hand[held]! as unknown as number } });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxOf(size) })));
}
/** The signs over its head: each its glyph and its number, and whether it is the hollow dashed one of a blow that comes later. */
function signs(markup: string, uid: number): readonly string[] {
  const of = markup.slice(markup.indexOf(`data-intent-of="${thingFigure(uid)}"`)).split("data-intent-of=")[1]!;
  return of.split(" data-chip-glyph=").slice(1).map((chip) => `${/^"([a-z]+)"/i.exec(chip)![1]} ${/data-chip-n="(\d+)"/.exec(chip)![1]}${/^[^>]*>\s*<[^>]*dashed/.test(chip) ? " later" : ""}`);
}
const told = (markup: string, attr: string): readonly string[] => [...markup.matchAll(new RegExp(` ${attr}="([^"]*)"`, "g"))].map((m) => m[1]!);
const at = (steps: number): readonly string[] => [`hit ${STRIKE}${steps === 1 ? "" : " later"}`, `steps ${steps}`];

describe.each(SIZES)("SCP-1471 on %s", (_, w, h) => {
  const size: Wide = [w, h];

  it("says its blow and its steps over its head, one step less over a card held, and that is what stands once the card is laid", () => {
    for (let steps = FAR; steps > 1; steps--) {
      const f = from(steps), uid = f.things[0]!;
      expect(signs(page(f, size), uid), `${steps}`).toEqual(at(steps));
      for (const card of HAND.keys()) {
        const target = HAND[card] === "surprise" ? [0] : [];
        expect(signs(page(f, size, card), uid), `${HAND[card]} at ${steps}`).toEqual(at(steps - 1));
        expect(signs(page(playIn(f, card, ...target), size), uid), `${HAND[card]} laid at ${steps}`).toEqual(at(steps - 1));
      }
    }
  });

  it("says on its last step what each card and the turn's end bring down on him, less his Block, and that is what lands", () => {
    const f = from(1), uid = f.things[0]!, hp = f.s.run.hp, ends = STRIKE;
    expect(signs(page(f, size), uid)).toEqual(at(1));
    expect([turnOf(f.game, f.s)!.ends[0]!.hits.total, press(f).lost]).toEqual([ends, ends]);
    const lands = HAND.map((c, i) => hp - playIn(f, i, ...(c === "surprise" ? [0] : [])).s.run.hp);
    expect(lands[0]).toBeLessThan(STRIKE);
    expect(lands.slice(1)).toEqual([STRIKE, STRIKE]);
    expect(told(page(f, size), "data-brings").map(Number)).toEqual(lands);
    for (const [i, n] of lands.entries()) {
      const held = page(f, size, i);
      // At his side as well where there is room beside him: a phone has it on the card alone.
      expect([told(held, "data-strikes"), told(held, "data-strikes-left")]).toEqual(h < 500 ? [[], []] : [[String(STRIKE)], [String(n)]]);
      // It is far away again once it has struck.
      expect(signs(held, uid)).toEqual(at(FAR));
    }
    // Block he has already counts too.
    const g = { ...f, s: edit(f.s, (es) => void (es.enc.player.block = 5), f.game) };
    expect(told(page(g, size), "data-brings").map(Number)).toEqual(lands.map((n) => n - 5));
    expect(turnOf(g.game, g.s)!.ends[0]!.hits.total - press(g).lost).toBe(5);
    expect(told(page(from(2), size), "data-brings")).toEqual([]);
  });

  it("says so where the blow would end the run", () => {
    const f = from(1, { hp: 5 });
    expect(told(page(f, size), "data-brings").slice(1)).toEqual([String(STRIKE), String(STRIKE)]);
  });

  it("stands nearer and larger with each step, behind him, its plate at its own place", () => {
    const seen = FROM_FAR.map((steps) => {
      const f = from(steps), m = storeOf(f).getSnapshot().model, l = layoutOf(m, boxOf(size)) as FightLayout, scene = sceneOf(m, boxOf(size))!;
      const him = scene.figures.findIndex((x) => x.id === HERO), it = scene.figures.findIndex((x) => x.id === thingFigure(f.things[0]!));
      return { behind: it < him, x: scene.figures[it]!.feet.x, tall: scene.figures[it]!.height, plate: JSON.stringify(l.lines.get(f.things[0]!)) };
    });
    expect(seen.map((s) => s.behind)).toEqual(seen.map(() => true));
    for (const [k, s] of seen.slice(1).entries()) expect([s.x < seen[k]!.x, s.tall > seen[k]!.tall, s.plate], `${FAR - k - 1}`).toEqual([true, true, seen[k]!.plate]);
  });

  it("stands behind him till its blow is done, and is far away again at once, with no sign over it on the way", () => {
    const f = from(1), id = thingFigure(f.things[0]!), m = storeOf(f).getSnapshot().model;
    const x = (told: CageTold | null, of: FoeFight = f) => (layoutOf({ ...(of === f ? m : storeOf(of).getSnapshot().model), told }, boxOf(size)) as FightLayout).stands.get(id)!.feet.x;
    const was = { ran: [], burst: false } as const, far = x(null, from(FAR));
    expect([x(null), x({ ...was, strikes: id }), x({ ...was, struck: [id] }), x({ ...was, struck: [id], blowOver: true })]).toEqual([x(null), x(null), x(null), far]);
    const thing = { uid: f.things[0]! as unknown as number, inCage: false, foe: { away: 1 } } as unknown as Parameters<typeof blowOn>[0];
    expect([null, { ...was, strikes: id }, { ...was, struck: [id] }, { ...was, struck: [id], blowOver: true as const }].map((told) => blowOn(thing, told))).toEqual([null, "on", "on", "over"]);
  });

  // Seen on the pages, 2026-12-24: with two steps to go it stood behind the empty cage, and read as shut in it.
  it("never stands behind the cage on its way", () => {
    for (const steps of FROM_FAR.slice(0, -1)) {
      const f = from(steps), l = layoutOf(storeOf(f).getSnapshot().model, boxOf(size)) as FightLayout, s = l.stands.get(thingFigure(f.things[0]!))!;
      expect(s.feet.x - 0.193 * s.height, `${steps} steps`).toBeGreaterThanOrEqual(l.cage.x + l.cage.w);
    }
  });

  it("keeps its head and its signs off each other, his counts and the page's corners, and its signs off the card he holds, however near it stands", () => {
    for (const steps of FROM_FAR) {
      const f = from(steps), l = layoutOf(storeOf(f).getSnapshot().model, boxOf(size)) as FightLayout, s = l.stands.get(thingFigure(f.things[0]!))!;
      const phone = "phone" in l ? (l as PhoneFightLayout) : null, [w, h] = phone === null ? [110, 34] : [90, 24];
      const sign = { x: s.intent.x - w / 2, y: s.intent.y - h, w, h };
      const skull = { x: s.feet.x - SKULL.left * s.height, y: s.feet.y - s.height, w: (SKULL.left + SKULL.right) * s.height, h: (1 - SKULL.up + SKULL.high / 2) * s.height };
      const page = phone === null ? { x: 0, y: l.stage.y, w: size[0], h: HEAD } : l.counts, card = phone === null ? null : heldFace(phone);
      const meet = ([a, b]: readonly [Rect, Rect]) => a.x + a.w > b.x + 0.5 && b.x + b.w > a.x + 0.5 && a.y + a.h > b.y + 0.5 && b.y + b.h > a.y + 0.5;
      expect(([[skull, sign], [skull, page], [sign, page], ...(card === null ? [] : [[sign, card]])] as [Rect, Rect][]).filter(meet), `${steps} steps`).toEqual([]);
    }
  });
});

// Asked for 2026-12-24: each step is heard nearer than the one before, the last right behind him, and then silence, as it is far away again.
it("is heard to take each step as it is seen to, and not as it stands there, as a step is taken back or as it has struck", () => {
  const model = (f: FoeFight) => storeOf(f).getSnapshot().model;
  const heard = (a: FoeFight, b: FoeFight) => audio.model!(model(a), model(b));
  for (let steps = FAR; steps > 1; steps--) {
    const f = from(steps);
    for (const next of [playIn(f, 0), press(f).after]) {
      expect(heard(f, next), `${steps}`).toEqual(follows(steps - 1));
      expect(heard(next, f), `${steps} taken back`).toBeNull();
    }
    expect(heard(f, f)).toBeNull();
  }
  const last = from(1);
  for (const struck of [playIn(last, 0), press(last).after]) for (const [a, b] of [[last, struck], [struck, last]] as const) expect(heard(a, b)).toBeNull();
});

describe("SCP-1471 in the cage", () => {
  it("has no steps to go", () => {
    const f = foeFight([{ key: "scp_1471", in: true }], ["put_up_bars"], { bars: 90 });
    expect(read(f.s, f.game).enc.enemies).toHaveLength(1);
    expect(page(f, [1728, 934], 0)).not.toContain('data-chip-glyph="steps"');
  });

  // Asked for 2026-12-24: "it is taller than the cage and looks out over the top". The price tag hangs on the cage, and lay over its eyes.
  it.each(SIZES)("looks out over the top of it, its skull clear of the cage and of its sign: %s", (_, w, h) => {
    const f = foeFight([{ key: "scp_1471", in: true }], ["put_up_bars"], { bars: 90 }), l = layoutOf(storeOf(f).getSnapshot().model, boxOf([w, h])) as FightLayout;
    const s = l.stands.get(thingFigure(f.things[0]!))!, him = l.stands.get(HERO)!;
    expect(s.feet.y - (SKULL.up - SKULL.high / 2) * s.height).toBeLessThanOrEqual(l.cage.y);
    expect(s.intent.y).toBeLessThanOrEqual(s.feet.y - s.height);
    expect(s.height).toBeGreaterThan(0.95 * him.height);
  });

  // Seen on the pages, 2026-12-24: the shut cell ended at its chest and grew round it as it was carried off, and on a phone its steps stood over the cage again from the press on.
  it.each(SIZES)("is whole in its cell from the slam that wins the fight, which sets out as tall as it stood, and has no steps to go on the way: %s", (_, w, h) => {
    const f = foeFight([{ key: "scp_1471", in: true }], ["put_up_bars"], { bars: 90, room: "a2_boss_1471" }), id = thingFigure(f.things[0]!), clock = new ManualClock();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
    store.loadFixture(f.s as Shape["state"]);
    store.send({ kind: "act", key: "endTurn:press" as never });
    let slammed = 0, off = 0, where = 0, cell: number | null = null;
    for (let t = 0; store.replayer.busy() && t < 6000; t += 100, clock.advance(100)) {
      const m = store.getSnapshot().model, l = layoutOf(m, boxOf([w, h])) as FightLayout | null;
      if (l === null || l.stands === undefined) break;
      const s = l.stands.get(id);
      if (lastShut(m) !== null) {
        slammed++;
        expect(l.cage.y, `${t} ms`).toBeLessThan(s!.feet.y - s!.height);
        expect(l.cage.y, `${t} ms`).toBeGreaterThanOrEqual(l.stage.y);
        cell = l.cage.h;
        where = (s!.feet.x - l.cage.x) / l.cage.w;
      } else if (carriedOff(m)) {
        off++;
        expect(l.stood!.h, `${t} ms`).toBe(cell);
        // As in the cage, a bar between its eyes and none over them; and all of the cell in the window.
        const b = cellBox({ stands: [s!], enemies: [SCP_1471], g: f.game });
        expect((s!.feet.x - b.x) / b.w, `${t} ms`).toBeCloseTo(where, 1);
        expect(b.x + b.w, `${t} ms`).toBeLessThanOrEqual(l.window.x + l.window.w);
      }
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxOf([w, h]) })));
      expect(markup, `${t} ms`).not.toContain('data-chip-glyph="steps"');
    }
    expect([slammed > 5, off > 5]).toEqual([true, true]);
  });
});

// Asked for so (2026-12-24): it is only there while he films. His camera goes off and on again, once, over the shut cage.
describe("the moment it falls", () => {
  const FRAME = 20;
  type Seen = { readonly t: number; readonly rec: string; readonly corners: boolean; readonly there: boolean; readonly still: boolean; readonly rest: string };
  /** The win over one thing shut in alone, a picture each `FRAME`, with a press at each of `presses` (ms from END TURN). */
  async function won(key: string, size: Wide, settings: Partial<Shape["model"]["shell"]["settings"]> = {}, presses: readonly ((x: Seen) => boolean)[] = []) {
    const f = foeFight([{ key, in: true }], ["put_up_bars"], { bars: 200 }), id = thingFigure(f.things[0]!), clock = new ManualClock(), box = boxOf(size);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
    store.setSettings(settings);
    store.loadFixture(f.s as Shape["state"]);
    const within = (what: ReactNode) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, what);
    const Camera = () => createElement(Films, { m: useSnap().model as unknown as Model });
    const heard = new Map<string, number>(), began = clock.now();
    store.replayer.subscribe((d) => (d.beats ?? []).forEach((b) => b.beat === "sound" && b.sound.startsWith("film.") && heard.set(b.sound, d.at! - began + (b.after ?? 0))));
    const page = await mounted(within(createElement(Camera))), seen: Seen[] = [], left = [...presses];
    await page.after(() => store.send({ kind: "act", key: "endTurn:press" as never }));
    for (let t = 0; store.replayer.busy() && t < 8000; t += FRAME) {
      const m = store.getSnapshot().model, scene = sceneOf(m, box);
      if (m.shown === null || scene === null || !scene.figures.some((x) => x.id === HERO)) break;
      const markup = renderToStaticMarkup(within(createElement(Page, { box }))), rec = /<span[^>]* data-rec="(on|off)".*?REC<\/span><\/span>/, corners = /<svg data-dress="item" aria-hidden="true"[^>]*z-live[^>]*><path.*?<\/svg>/;
      const now: Seen = { t, rec: rec.exec(markup)![1]!, corners: corners.test(markup), there: scene.figures.some((x) => x.id === id), still: lastShut(m) === "boss", rest: markup.replace(rec, "").replace(corners, "") };
      seen.push(now);
      if (left[0]?.(now) === true) await page.after(() => { left.shift(); store.replayer.skip(); });
      await page.after(() => clock.advance(FRAME));
    }
    return { seen, heard, id, box, after: store.getSnapshot().model };
  }
  const dark = (x: Seen): boolean => x.rec === "off";

  it.each(SIZES)("puts REC, the corners and it out together for half a second, all else as it was, and has them back before anything moves: %s", async (_, w, h) => {
    const { seen, heard } = await won("scp_1471", [w, h]), still = seen.filter((x) => x.still), off = seen.filter(dark);
    for (const x of seen) expect([x.corners, x.there], `${x.t} ms`).toEqual([!dark(x), !dark(x)]);
    expect(off.length * FRAME).toBeGreaterThanOrEqual(LAST_DOOR.boss.still / 3 - FRAME);
    expect(off.at(-1)!.t - off[0]!.t, "once, and not in pieces").toBe((off.length - 1) * FRAME);
    // It stands in the shut cage before and after, and what is besides them never changes.
    for (const [side, xs, least] of [["before", still.filter((x) => x.t < off[0]!.t), 700], ["after", still.filter((x) => x.t > off.at(-1)!.t), 200]] as const) expect(xs.length * FRAME, side).toBeGreaterThan(least);
    expect(off.every((x) => x.still)).toBe(true);
    // His camera is heard as it goes off, and as it goes on again.
    for (const [sound, t] of [["film.off", off[0]!.t], ["film.on", off.at(-1)!.t + FRAME]] as const) expect(Math.abs(heard.get(sound)! - t), `${sound} ${heard.get(sound)}`).toBeLessThanOrEqual(2 * FRAME);
    const [last] = still.filter((x) => x.t < off[0]!.t).slice(-1);
    for (const x of off) expect(x.rest === last!.rest, `${x.t} ms`).toBe(true);
  });

  it("is off no shorter than can be seen at Fast and with motion reduced, inside the stillness there is", async () => {
    for (const settings of [{ speed: "fast" }, { motion: "reduced" }] as const) {
      const { seen } = await won("scp_1471", [1728, 934], settings), off = seen.filter(dark), says = JSON.stringify(settings);
      expect(off.length * FRAME, says).toBeGreaterThanOrEqual(120 - FRAME);
      expect(off.every((x) => x.still && !x.there), says).toBe(true);
      expect(seen.at(-1)!.there, says).toBe(true);
    }
  });

  it("never leaves the cage empty behind a press while it is", async () => {
    const { seen, id, box, after } = await won("scp_1471", [1728, 934], {}, [dark, dark]);
    expect(dark(seen.at(-1)!)).toBe(true);
    const behind = wonModel(after)!;
    expect(sceneOf(behind, box)!.figures.map((x) => x.id)).toContain(id);
  });

  it("is of its fight alone: no other boss puts REC out", async () => {
    for (const key of ["director", "scp_3199", "grey", "scp_939", "scp_2006"]) {
      const { seen } = await won(key, [1728, 934]);
      expect(seen.some((x) => x.still), key).toBe(true);
      expect(seen.filter((x) => dark(x) || !x.corners).map((x) => x.t), key).toEqual([]);
    }
  });
});
