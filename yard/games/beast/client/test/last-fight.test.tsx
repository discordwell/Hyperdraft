// The front gate's chain as it is seen (mechanics/cage/gate.ts), from each event's own cue on, on the desk and on a phone.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/last-fight.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Delivered, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { GATE_DECKS } from "../../content/gate-decks.ts";
import { RISEN } from "../../content/act3/index.ts";
import { UNLOCKED_SAYS } from "../../content/act3/script.ts";
import { game } from "../../content/index.ts";
import type { GateWay } from "../../mechanics/types.ts";
import { GATE_WAYS } from "../../mechanics/types.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { DRESS } from "../dress.tsx";
import { Fight } from "../fight.tsx";
import { beforeGate } from "../gate.ts";
import client from "../index.tsx";
import type { BeastEvent, BeastState, Model, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";
import type { CagedScene } from "../skin/theatre.tsx";
import { fightLayout, sceneWith } from "../table.tsx";

const SIZES = [{ w: 1728, h: 934 }, { w: 1024, h: 768 }, { w: 844, h: 390 }];
const flat = (log: readonly unknown[]): readonly BeastEvent[] => log.flatMap((x) => ((x as { children?: readonly unknown[] }).children !== undefined ? flat((x as { children: readonly unknown[] }).children) : [x as BeastEvent]));

function press(s: BeastState, start: string): { readonly from: BeastState; readonly to: BeastState; readonly events: readonly BeastEvent[] } {
  const e = client.engine;
  const key = e.legal(e.observe(s)).find((l) => (l.key as string).startsWith(start))!.key;
  const r = e.step(s, key);
  if (!r.ok) throw new Error(r.reason);
  return { from: s, to: r.state, events: flat(e.shown(r.log, e.observe(s), e.observe(r.state))) };
}

/** Everybody loose is in the cage, behind bars that hold. */
const caught = (s: BeastState): BeastState => edit(s, (es, c) => { for (const x of es.enc.enemies) putIn(es, c, x.uid); c.bars = 200; }, game) as BeastState;

/** The turn that shuts the Doorman in, and the one that shuts him in for good. */
const first = press(caught(press(beforeGate(11, GATE_DECKS[0]!) as BeastState, "travel:").to), "endTurn:press");

/** The turn he is shut in the other way: loose, with a point of nerve left, and his own door swings back on him (mechanics/cage/index.ts `swing`). */
const byHisDoor = press(edit(press(beforeGate(11, GATE_DECKS[0]!) as BeastState, "travel:").to, (es) => { es.enc.player.block = 999; for (const x of es.enc.enemies) x.hp = 1; }, game) as BeastState, "endTurn:press");

/** The page after each event of a step, as the replay tells it. */
function told(step: ReturnType<typeof press>, size: { readonly w: number; readonly h: number }) {
  const e = client.engine;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  // With motion reduced a line stands whole from its first frame (script-stage.tsx `GateSays`): this markup has no clock to bring it up.
  store.setSettings({ speed: "instant", motion: "reduced" });
  store.loadFixture(JSON.parse(JSON.stringify(step.from)) as BeastState);
  const { shell } = store.getSnapshot().model;
  const [shown, obs] = [e.observe(step.from), e.observe(step.to)];
  const b = boxFor(size, size.h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error("no box");
  let view = e.present(step.from);
  let tells: Model["told"] = null;
  const model = (o: Pick<Model, "shown" | "view" | "told">): Model => ({ obs, legal: [], aim: null, rest: null, scene: 0, shell, ...o });
  const look = (m: Model) => ({
    ...(sceneWith(DRESS)(m, b.box) as CagedScene),
    page: renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => {}, box: b.box, dress: DRESS }))),
  });
  // Each event of going in a while after the one before it; a card's a while after the door is gone (client/beats.tsx holds them so).
  const when = (x: BeastEvent): number => step.events.indexOf(x);
  const after = (is: (x: GameEvent) => boolean) => {
    const at = step.events.findIndex((x) => is(x as unknown as GameEvent));
    if (at < 0) throw new Error("no such event");
    view = e.present(step.from);
    tells = null;
    for (const x of step.events.slice(0, at + 1)) {
      view = e.fold(view, x);
      tells = toldAfter(tells, { cue: { t: "event", event: x } as unknown as Delivered<BeastEvent>["cue"], at: when(x) });
    }
    return look(model({ shown, view, told: tells }));
  };
  const settled = (settings: Partial<typeof shell.settings> = {}) => {
    const m = model({ shown: obs, view: e.present(step.to), told: null });
    return look({ ...m, shell: { ...shell, settings: { ...shell.settings, ...settings } } });
  };
  const floor = (o: Pick<Model, "shown" | "view" | "told">) => fightLayout(DRESS, model(o), b.box)!;
  const striking = (who: string) => look(model({ shown, view: e.present(step.from), told: toldAfter(null, { cue: { t: "block", edge: "start", block: { block: "enemyAct" }, within: [] } as unknown as Delivered<BeastEvent>["cue"], beats: [{ beat: "attack", who, at: ["hero"], hits: 1, swing: "lunge", weight: "heavy" } as unknown as NonNullable<Delivered<BeastEvent>["beats"]>[number]], at: 0 }) }));
  return { after, settled, striking, starts: () => look(model({ shown, view: e.present(step.from), told: null })), before: () => floor({ shown, view: e.present(step.from), told: null }), laid: () => floor({ shown, view, told: tells ?? null }) };
}

const isMech = (ev: string) => (x: GameEvent) => x.e === "mech" && x.ev === ev;
const arrives = (def: string) => (x: GameEvent) => x.e === "arrived" && (x.def as string) === def;
const inPage = (line: string): string => line.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
const OUT = 'data-cell-left=""';

// 2026-12-23, asked for so: his change is seen, in the cell he was shut in, in this order; nobody comes in or goes out.
describe("the Doorman lets himself out", () => {
  const [him] = first.events.flatMap((x) => (x.e === "defeated" ? [x.enemy as unknown as number] : []));
  const risen = (first.events.find((x) => arrives("beast_a3_gate_two")(x as unknown as GameEvent)) as unknown as { readonly enemy: number }).enemy;
  const UNLOCKED = inPage(UNLOCKED_SAYS), line = inPage(UNLOCKED_SAYS.split(/[.!?]/)[0]!);

  it("stands in his open cell as he was, says his line, and changes on that spot; his cell is left open and empty at the side", () => {
    for (const size of SIZES) {
      const at = told(first, size);
      const name = `${size.w} by ${size.h}`;
      const [was, is] = [thingFigure(him!), thingFigure(risen)];
      const nobodys = (p: { readonly page: string }) => { for (const part of ["data-intent-of", "data-plate-of"]) expect(p.page, `${name}: ${part}`).not.toContain(`${part}="${is}"`); };
      const shut = at.after((x) => x.e === "defeated");
      const [caged] = shut.figures.filter((f) => f.id === was);
      expect(caged, name).toMatchObject({ kind: "down" });
      expect(shut.page, name).toContain('data-his-cell="shut"');
      expect(shut.page, name).not.toContain(line);

      // Open, with him in it whole, and nobody else.
      const open = at.after(arrives("beast_a3_gate_two"));
      const [stands] = open.figures.filter((f) => f.id === was);
      expect(stands, name).toMatchObject({ kind: "fighter", art: caged!.art.split("+")[0], feet: caged!.feet, height: caged!.height });
      expect(open.figures.some((f) => f.id === is), `${name}: his second form is not there yet`).toBe(false);
      expect(open.page, name).toContain('data-his-cell="open"');
      expect(open.page, name).toContain(UNLOCKED);
      nobodys(open);

      // Then what was under his livery, where he stood.
      const changes = at.after(isMech("unlocked"));
      const he = changes.figures.find((f) => f.id === is)!;
      expect(he, name).toMatchObject({ kind: "fighter", was });
      expect(he.feet.x, `${name}: on the spot`).toBeCloseTo(caged!.feet.x, 5);
      expect(changes.figures.some((f) => f.id === was), "he is one, never two").toBe(false);
      expect(changes.page, name).toContain(UNLOCKED);
      expect(changes.page, name).toContain(`data-plate-of="${is}"`);
      expect(changes.page, "no number over him yet").not.toContain(`data-intent-of="${is}"`);

      const then = at.settled();
      expect(then.page, name).toContain(OUT);
      // At Instant no bubble came up, so his line stands with the fight's, in short rows beside the corner; at Normal one has said it, and it is not said again.
      const read = (page: string) => page.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
      expect(read(then.page), name).toContain(line);
      expect(read(at.settled({ speed: "normal", motion: "lively" }).page), name).not.toContain(line);
      expect(then.page, name).toContain(`data-intent-of="${is}"`);
      expect(then.figures.filter((f) => f.kind === "fighter").map((f) => f.id), name).toEqual(["hero", is]);
    }
  });

  // Regression (2026-12-23, found by filming the whole fight): shut in by his own door he walked out through that cell's
  // bars to the open cage, said his line and changed in there, and slid back.
  it("does all of it where he stood when his own door shuts on him, and the open cage stands where it was", () => {
    const uidOf = (is: (x: GameEvent) => boolean) => (byHisDoor.events.find((x) => is(x as unknown as GameEvent)) as unknown as { readonly enemy: number }).enemy;
    const [was, is] = [thingFigure(uidOf((x) => x.e === "defeated")), thingFigure(uidOf(arrives("beast_a3_gate_two")))];
    expect(byHisDoor.events.some((x) => isMech("swung")(x as unknown as GameEvent))).toBe(true);
    for (const size of SIZES) {
      const at = told(byHisDoor, size);
      const name = `${size.w} by ${size.h}`;
      expect(at.starts().page, `${name}: said on him before the press`).toContain('data-own-door="shuts"');
      expect(at.striking(was).page, `${name}: and gone as he goes to strike`).not.toContain("data-own-door=");
      const floor = at.before();
      const stood = floor.stands.get(was)!;
      const x = stood.feet.x - floor.stage.x;
      const cage = (page: string) => {
        expect(page, name).toContain('data-open-cage="0"');
        expect(page, `${name}: the open cage is whole`).not.toContain("data-cage-shut");
      };
      for (const [told, kind] of [[(x: GameEvent) => x.e === "defeated", "down"], [arrives("beast_a3_gate_two"), "fighter"]] as const) {
        const { figures, page } = at.after(told);
        expect(figures.find((f) => f.id === was), name).toMatchObject({ kind, feet: { x: expect.closeTo(x, 6) }, height: stood.height });
        expect(page, name).toContain(`data-his-cell="${kind === "down" ? "shut" : "open"}"`);
        cage(page);
        const l = at.laid();
        expect(l.cage, name).toEqual(floor.cage);
        expect(l.stood!.x + l.stood!.w / 2, `${name}: his cell is round him`).toBeCloseTo(stood.feet.x, 5);
        expect(l.stood!.x, `${name}: and clear of the open cage`).toBeGreaterThan(l.cage.x + l.cage.w);
      }
      const his = at.laid().stood;
      const { figures, page } = at.after(isMech("unlocked"));
      expect(figures.find((f) => f.id === is)!.feet.x, `${name}: on the spot`).toBeCloseTo(x, 5);
      expect(figures.some((f) => f.id === was), "he is one, never two").toBe(false);
      expect(at.laid().stood, `${name}: it gives way where it stood`).toEqual(his);
      expect(page, `${name}: his line is on the side with room for it`).toContain('data-gate-says="left"');
      cage(page);
      const then = at.settled();
      expect(then.page, name).toContain(OUT);
    }
  });
});

// 2026-12-24, as asked: the door that shuts him in for good is the loudest and the stillest of all, and he goes with what he
// fought by. It fell like any other: no dark, nothing held, and SCP-2317's locks were gone with it from one picture to the next.
describe("the Doorman shut in for good", () => {
  /** The same turn, the way he fights this time, and one of the queue's loose. */
  const ends = (way: GateWay) => {
    const his = RISEN[way] as string, one = press(caught(press(beforeGate(11, GATE_DECKS[0]!, way) as BeastState, "travel:").to), "endTurn:press").to;
    const two = way === "queue" ? press(one, "endTurn:press").to : one;
    const step = press(edit(two, (es, c) => { for (const x of es.enc.enemies) if ((x.enemy as string) === his) { putIn(es, c, x.uid); es.run.hp = es.run.maxHp; } c.bars = 200; }, game) as BeastState, "endTurn:press");
    return { step, him: (two.screen as unknown as { enc: { enemies: readonly { uid: number; enemy: string }[] } }).enc.enemies.find((x) => x.enemy === his)!.uid };
  };
  it.each(GATE_WAYS)("leaves the room dark and him in the cage the door shut on, until somebody runs or the fight is over: %s", (way) => {
    const { step, him } = ends(way), is = (uid: number) => (x: GameEvent) => x.e === "defeated" && (x.enemy as unknown as number) === uid;
    const ran = step.events.find((x) => x.e === "defeated" && (x as { how?: string }).how === "fled" && x.enemy as unknown as number !== him && way === "queue") as unknown as { readonly enemy: number } | undefined;
    expect(ran !== undefined, "somebody of the queue is loose").toBe(way === "queue");
    for (const size of SIZES) {
      const at = told(step, size), name = `${way}, ${size.w} by ${size.h}`;
      const slam = at.after(is(him)), cage = at.laid().cage;
      expect(slam, name).toMatchObject({ lights: "low", quiet: { alive: [] } });
      expect(slam.figures.find((f) => f.id === thingFigure(him)), name).toMatchObject({ kind: "down" });
      expect(at.laid().things.find((t) => t.uid === him), name).toMatchObject({ stand: "cage" });
      // The seven locks are open in the stillness, and what he pays is counted once that is over.
      expect(slam.page.split('data-lock="off"').length - 1, name).toBe(way === "chains" ? 7 : 0);
      expect(slam.page.includes("data-cell-counts="), name).toBe(false);
      expect(slam.page.includes('data-region="furnace" data-shut="true"'), name).toBe(way === "fire");
      if (ran === undefined) continue;
      const over = at.after(is(ran.enemy));
      expect([over.lights, over.quiet], name).toEqual([undefined, undefined]);
      expect(at.laid().things.find((t) => t.uid === him), `${name}: carried off`).toMatchObject({ stand: "shut" });
      expect(at.laid().stood, `${name}: from where it stood`).toEqual(cage);
      expect(over.page.includes("data-cell-counts="), name).toBe(true);
    }
    // On the 3D stage what he fought by is a figure of its own, and goes down in that stillness and not after it.
    vi.stubGlobal("location", { search: "" });
    vi.stubGlobal("WebGL2RenderingContext", class {});
    try {
      expect(told(step, SIZES[0]!).after(is(him)).quiet, way).toEqual({ alive: [], end: { queue: [], chains: ["huge", "huge:hand"], fire: ["burning"] }[way] });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
