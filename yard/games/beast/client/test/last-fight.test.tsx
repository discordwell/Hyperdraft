// The front gate's chain as it is seen (mechanics/cage/gate.ts), from each event's own cue on, on the desk and on a phone.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/last-fight.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Delivered, GameShape, StageFigure } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { GATE_DECKS } from "../../content/gate-decks.ts";
import { RISEN } from "../../content/act3/index.ts";
import { UNLOCKED_SAYS } from "../../content/act3/script.ts";
import { sceneOf } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { GateWay } from "../../mechanics/types.ts";
import { GATE_WAYS } from "../../mechanics/types.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { soundOf } from "../../audio/cues.ts";
import { DRESS } from "../dress.tsx";
import { Fight } from "../fight.tsx";
import { beforeGate } from "../gate.ts";
import client from "../index.tsx";
import { ROOM_DOOR } from "../room-door.ts";
import type { BeastEvent, BeastState, Model, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { stanced } from "../skin/foe-acts.ts";
import { fieldOf } from "../skin/field.tsx";
import { ROOM_DOOR_ART } from "../skin/names.ts";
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

/** The turn that shuts him in for good, whoever he let in still loose. */
const last = press(edit(press(first.to, "endTurn:press").to, (es, c) => { for (const x of es.enc.enemies) if ((x.enemy as string) === "beast_a3_gate_two") putIn(es, c, x.uid); c.bars = 200; }, game) as BeastState, "endTurn:press");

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
      expect(then.figures.map((f) => f.id), name).toEqual(["hero", ROOM_DOOR, is]);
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
  it.each(GATE_WAYS)("leaves the room dark and him in the cage the door shut on, until the door of SCP-3125's room is there or somebody runs: %s", (way) => {
    const { step, him } = ends(way), is = (uid: number) => (x: GameEvent) => x.e === "defeated" && (x.enemy as unknown as number) === uid;
    const ran = step.events.find((x) => x.e === "defeated" && (x as { how?: string }).how === "fled" && x.enemy as unknown as number !== him && way === "queue") as unknown as { readonly enemy: number } | undefined;
    expect(ran !== undefined, "somebody of the queue is loose").toBe(way === "queue");
    for (const size of SIZES) {
      const at = told(step, size), name = `${way}, ${size.w} by ${size.h}`;
      const slam = at.after(is(him)), cage = at.laid().cage;
      expect(slam, name).toMatchObject({ lights: "low", quiet: { alive: [] } });
      expect(slam.figures.find((f) => f.id === thingFigure(him)), name).toMatchObject({ kind: "down" });
      expect(at.laid().things.find((t) => t.uid === him), name).toMatchObject({ stand: "cage" });
      expect(slam.page, `${name}: nobody has won yet`).not.toContain("the fight is won");
      const over = at.after(ran === undefined ? arrives("beast_a3_door") : is(ran.enemy));
      expect([over.lights, over.quiet], name).toEqual([undefined, undefined]);
      expect(at.laid().things.find((t) => t.uid === him), `${name}: carried off`).toMatchObject({ stand: "shut" });
      expect(at.laid().stood, `${name}: from where it stood`).toEqual(cage);
      // The seven locks are open in the stillness, and go with his cell. Regression (filmed, 2026-12-24): once he was in his
      // cell SCP-2317's chains stood up over the empty cage again, the next lock pink, until the turn was over.
      expect(slam.page.split('data-lock="off"').length - 1, name).toBe(way === "chains" ? 7 : 0);
      for (const page of [over.page, at.settled().page]) expect(page, name).not.toMatch(/data-chains=|data-lock=|data-open-locks/);
      expect([slam, over].map((p) => p.page.includes("data-cell-counts=")), `${name}: what he pays is counted once the stillness is over`).toEqual([false, true]);
      for (const page of [slam.page, over.page, at.settled().page]) expect(page.includes('data-region="furnace" data-shut="true"'), name).toBe(way === "fire");
      expect(at.settled().lights, name).toBeUndefined();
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

// 2026-12-23, asked for so: the door slid in from the edge like a person.
describe("the door of SCP-3125's room", () => {
  const shut = stanced(ROOM_DOOR_ART, "closed");
  const uid = (last.events.find((x) => arrives("beast_a3_door")(x as unknown as GameEvent)) as unknown as { readonly enemy: number }).enemy;

  it("stands shut at the back of the yard all fight, and opens there once he is in for good", () => {
    for (const size of SIZES) {
      const name = `${size.w} by ${size.h}`;
      const from = told(first, size), at = told(last, size);
      const doors = [from.after((x) => x.e === "defeated"), from.settled(), at.after(arrives("beast_a3_door"))].map((p) => p.figures.filter((f) => f.art.startsWith(ROOM_DOOR_ART)));
      for (const d of doors) expect(d, name).toHaveLength(1);
      const [before, after, opens] = doors.map((d) => d[0]!) as [StageFigure, StageFigure, StageFigure];
      expect([before.art, after.art, opens.art], name).toEqual([shut, shut, ROOM_DOOR_ART]);
      expect(opens, name).toMatchObject({ id: thingFigure(uid), was: before.id });
      for (const d of [after, opens]) expect([d.feet, d.height], `${name}: where it stood`).toEqual([before.feet, before.height]);
      const { figures } = from.settled();
      expect(figures[1], `${name}: behind everybody`).toEqual(after);
      expect(before.feet.y, `${name}: up the floor`).toBeLessThan(figures[0]!.feet.y);
    }
  });

  it("is no thing of the fight till then: nothing of it is told, heard or pointed at", () => {
    expect(told(first, SIZES[0]!).settled().page).not.toContain("The Open Door");
    expect(last.events.filter((x) => x.e === "arrived").map((x) => soundOf(x as unknown as GameEvent))).toEqual(["room.opens"]);
  });
});

/** The step through the open door. */
const inside = press(last.to, "endTurn:enter");

// 2026-12-23, asked for so: he goes in by the door, and what is in its room is seen for the first time there.
describe("the Beast goes into SCP-3125's room", () => {
  const uidOf = (def: string) => (inside.events.find((x) => arrives(def)(x as unknown as GameEvent)) as unknown as { readonly enemy: number }).enemy;
  const part = thingFigure(uidOf("beast_a3_scp_3125"));
  const hers = inPage(sceneOf("a3-boss").lines![5]!.text);

  it("goes up to the door and into its light, and the room stands behind it empty till SCP-3125 unfolds there", () => {
    for (const size of SIZES) {
      const name = `${size.w} by ${size.h}`;
      const at = told(inside, size);
      const goes = at.after(arrives("beast_a3_scp_3125"));
      const hero = goes.figures[0]!, door = goes.figures.find((f) => f.art === ROOM_DOOR_ART)!;
      expect(hero.feet.x, `${name}: to the door`).toBeCloseTo(door.feet.x, 5);
      expect(hero.height, `${name}: through it`).toBeLessThan(door.height);
      expect(goes.figures.some((f) => f.id === part), `${name}: what is in there is not seen yet`).toBe(false);
      expect(goes.page, name).not.toContain(`data-plate-of="${part}"`);
      expect(goes.page, name).toContain('data-room-light="grows"');
      expect(goes.page, name).not.toContain(hers);

      const there = at.after(isMech("entered"));
      const then = at.settled();
      expect(there.backdrop, name).toBe(then.backdrop);
      expect(there.backdrop, name).not.toBe(goes.backdrop);
      expect(there.page, name).toContain('data-room-light="full"');
      expect(there.page, name).toContain(hers);
      const [folded, out] = [there, then].map((p) => p.figures.find((f) => f.id === part)!) as [StageFigure, StageFigure];
      expect(folded.art, name).toBe(stanced(out.art, "folded"));
      expect([folded.feet, folded.height], `${name}: where it stays`).toEqual([out.feet, out.height]);
      // Nothing of it is over the empty room, nor while it unfolds; then all of it.
      const falls = at.after((x) => x.e === "defeated"), stands = at.after((x) => x.e === "cardMoved");
      expect(falls.page, name).toContain('data-room-light="falls"');
      for (const p of [there, falls]) {
        for (const what of ["data-plate-of", "data-intent-of"]) expect(p.page, `${name}: ${what}`).not.toContain(`${what}="${part}"`);
        expect(p.figures.find((f) => f.id === part), name).toEqual(folded);
        expect(fieldOf(p), `${name}: no field yet`).toBeNull();
      }
      expect(stands.page, name).toContain(`data-plate-of="${part}"`);
      expect(stands.figures.find((f) => f.id === part)!.art, name).toBe(out.art);
      expect(fieldOf(stands), name).not.toBeNull();
      expect(stands.page, `${name}: hers till the turn is told`).toContain(hers);
      for (const p of [there, then]) expect(p.figures.some((f) => f.art.startsWith(ROOM_DOOR_ART)), `${name}: the door is behind him`).toBe(false);
      expect(there.figures[0]!.feet, name).toEqual(then.figures[0]!.feet);
    }
  });
});
