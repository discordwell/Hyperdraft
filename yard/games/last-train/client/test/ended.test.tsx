// A run's last page (ended.tsx, ends.ts, punched.tsx), and what the client keeps for it (engine.tsx `went`). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/ended.test.tsx

import { Texture } from "pixi.js";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import type { PoseArt } from "../../../../packages/shell/src/stage/actors.ts";
import { ActorView } from "../../../../packages/shell/src/stage/actors.ts";
import { Director } from "../../../../packages/shell/src/stage/director.ts";
import type { StageTokens } from "../../../../packages/shell/src/stage/light.ts";
import { game } from "../../content/index.ts";
import { trainRunOf } from "../../mechanics/road/state.ts";
import { stage } from "../art.tsx";
import { answerAt } from "../ended.tsx";
import { STOPS, lostLayout, lostRail, wonLayout } from "../ends.ts";
import type { FieldSeen } from "../last-field.ts";
import { ROLLS, downAt, herdAt } from "../last-field.ts";
import { picturesOver } from "../pages.tsx";
import { INK_OF } from "../front.ts";
import { PLACE } from "../phone/fight.tsx";
import { PHONE_GRID, TAP, TEXT_LEAST, inside, least, meets, textW } from "../phone/rect.tsx";
import { FULL_ENGINE } from "../rail/parts.ts";
import { Ride } from "../rail/ride.ts";
import { Travel } from "../rail/travel.ts";
import { deckUp } from "../reach.ts";
import type { Running } from "../scene.tsx";
import { stageScene } from "../scene.tsx";
import type { LtState } from "../shape.tsx";
import { pageObs } from "../shape.tsx";
import { SIZES } from "../sizes.tsx";
import { nightLine } from "../skin.tsx";
import { aspectDrawn } from "../staged.tsx";
import { PHONES, drawnAt, frameOf, redraw, tagsWith } from "./page-at.tsx";

/** The letters of the longest name of an act. */
const NAME_LONGEST = Math.max(...game.content.acts.map((a) => a.name.length));
const NAMES = [...new Set(Object.values(game.content.enemies).map((e) => e.name))];
const DESKS: readonly Size[] = [1024, 1280, 1440, 1665, 1800].flatMap((w) => [768, 860, 900].map((h) => ({ w, h })));
const PAGES: readonly (readonly [Form, readonly Size[]])[] = [["desk", DESKS], ["phone", PHONE_GRID]];

/** The rows of the button that keeps the run (ended.tsx `keeps`), before the press and after it. */
const KEEPS: Readonly<Record<Form, readonly string[]>> = { desk: ["KEEP THIS RUN", "OPEN THIS RUN"], phone: ["KEEP", "OPEN", "RUN"] };

function apart(parts: Readonly<Record<string, Rect>>, box: Size, where: string): void {
  const all = Object.entries(parts);
  for (const [n, [name, r]] of all.entries()) {
    expect(inside(r, box), `${name} at ${where}: ${JSON.stringify(r)}`).toBe(true);
    for (const [other, q] of all.slice(n + 1)) expect(meets(r, q), `${name} over ${other} at ${where}`).toBe(false);
  }
}

describe("a run's last page", () => {
  it("stands a won run's words and buttons whole and apart, each a finger tall on a phone", () => {
    for (const [form, sizes] of PAGES)
      for (const box of sizes) {
        const l = wonLayout(box, { left: 0, right: 0 }, form, []);
        const where = `${form} ${box.w}x${box.h}`;
        const presses = { back: l.back, choose: l.choose, keep: l.keep, again: l.again, ...(l.past === null ? {} : { past: l.past }) };
        apart({ ...presses, said: { x: l.said.x, y: l.said.y, w: l.said.w, h: l.said.px * 2.6 } }, box, where);
        // Regression (a look at a won run's page, 2026-12-23): his last runs lay dark over Daisy's legs.
        const daisy = l.herd.find((g) => g.art === "player")!;
        if (l.past !== null) expect(l.past.x, where).toBeGreaterThan(daisy.x + daisy.h * 0.3);
        expect(l.title.x >= 0 && l.title.y + l.title.px < l.rail, where).toBe(true);
        if (form === "phone") for (const [name, r] of Object.entries(presses)) if (name !== "past") expect(least(r), `${name} at ${where}`).toBeGreaterThanOrEqual(TAP);
        for (const word of KEEPS[form]) expect(textW(word.length, l.px.keep, "display"), `${word} at ${where}`).toBeLessThanOrEqual(l.keep.w);
        expect(l.said.px, where).toBeGreaterThanOrEqual(form === "phone" ? TEXT_LEAST : 16);
        for (const g of l.herd) expect(g.feet <= box.h && g.feet - g.h > 0, `${g.art} at ${where}`).toBe(true);
      }
  });

  it("stands a lost run's ticket, what beat her and every button whole and apart, wherever she fell", () => {
    for (const [form, sizes] of PAGES)
      for (const box of sizes)
        for (const rail of new Set([lostRail(box, form), Math.round(lostRail(box, form) * (form === "desk" ? 0.72 : 1))]))
          for (const act of [1, 2, 3])
            for (let stop = 1; stop <= STOPS; stop++) {
              const l = lostLayout(box, form, rail, act, stop);
              const where = `${form} ${box.w}x${box.h}, rail ${rail}, act ${act} stop ${stop}`;
              const presses = { choose: l.choose, back: l.back, keep: l.keep, why: l.why, fresh: l.fresh };
              const D: Rect = { x: l.devil.x - l.devil.h * 0.17, y: l.devil.feet - l.devil.h, w: l.devil.h * 0.34, h: l.devil.h };
              const foe: Rect = { x: l.beat.x, y: l.beat.y, w: l.beat.foe, h: l.beat.foe };
              const says: Rect = { x: l.says.x, y: l.says.y, w: l.says.w, h: l.says.h };
              apart({ ...presses, says, ticket: l.ticket, ran: { x: l.ran.x, y: l.ran.y, w: l.ran.w, h: l.ran.px * 3 } }, box, where);
              apart({ ...presses, says, foe }, box, where);
              // He stands at the tear, on the page, and on no name: neither on her piece nor on a fold.
              expect(D.x >= 0 && D.x + D.w <= l.ticket.x + 1, `he stands at the tear at ${where}`).toBe(true);
              const folds = l.rest.folds.length * l.rest.fold;
              expect(l.ticket.x - l.rest.flat, `clear of the folds at ${where}`).toBeLessThanOrEqual(D.x + 4);
              expect(l.ticket.x - l.rest.flat - folds, `the folds on the page at ${where}`).toBeGreaterThanOrEqual(-1);
              expect(meets(says, { x: l.ticket.x - l.rest.flat - folds, y: l.ticket.y + l.rest.drop, w: folds, h: l.ticket.h }), `his words over a fold at ${where}`).toBe(false);
              // Every act is named once: those behind her on her piece, those ahead on a fold.
              expect([...Array.from({ length: l.named ? act : act - 1 }, (_, i) => i + 1), ...l.rest.folds], where).toEqual([1, 2, 3]);
              expect(textW(NAME_LONGEST, l.rest.px, "display") * 0.86, `a name on its fold at ${where}`).toBeLessThanOrEqual(l.rest.fold);
              if (l.named) expect(l.ticket.w - (act - 1) * STOPS * l.col - (l.beat.on ? 0 : foe.w) - textW(NAME_LONGEST, l.px.act, "display") * 0.86, `its name beside whoever stands on it at ${where}`).toBeGreaterThanOrEqual(0);
              // Her own piece is the larger part of the ticket from her third stop on.
              if (act > 1 || stop > 2) expect(l.ticket.w, `her piece at ${where}`).toBeGreaterThanOrEqual((l.rest.flat + folds) * 0.75);
              // Whoever beat her stands over the stop it happened at, large enough to be known, its name beside it in one line.
              expect(l.beat.foe, `who beat her at ${where}`).toBeGreaterThanOrEqual(form === "desk" ? 64 : 34);
              expect(l.beat.y + l.beat.foe, where).toBeLessThanOrEqual(l.ticket.y + l.painted);
              expect(l.beat.y + (l.beat.on ? (l.beat.foe - l.beat.px) / 2 : 0) + l.beat.px, `its name over the ticket at ${where}`).toBeLessThanOrEqual(l.ticket.y + 3);
              for (const name of NAMES) expect(textW(name.length, l.beat.px, "display") * 0.86, `${name} at ${where}`).toBeLessThanOrEqual(l.beat.w - l.beat.foe * 1.6);
              expect(l.ran.w * (form === "phone" ? 2 : 1), `room for what it did to his row at ${where}`).toBeGreaterThanOrEqual(textW(34, l.ran.px));
              for (const word of form === "phone" ? ["WHY DID", "I LOSE?"] : ["WHY DID I LOSE?"]) expect(textW(word.length, l.px.why, "display") + 6, `${word} at ${where}`).toBeLessThanOrEqual(l.why.w);
              for (const word of KEEPS[form]) expect(textW(word.length, l.px.keep, "display"), `${word} at ${where}`).toBeLessThanOrEqual(l.keep.w);
              for (const [word, r] of [["REGULAR", l.choose], ["TITLE", l.back]] as const) expect(textW(word.length, l.px.choose, "display"), `${word} at ${where}`).toBeLessThanOrEqual(r.w);
              expect(l.told.w, `what the game says to it at ${where}`).toBeLessThanOrEqual(l.why.x + l.why.w);
              expect(l.ticket.y, where).toBeGreaterThan(rail);
              if (form === "phone") for (const r of Object.values(presses)) expect(least(r), where).toBeGreaterThanOrEqual(TAP);
              expect(Math.min(l.says.px, l.ran.px, l.rest.px, l.px.act, l.px.on), where).toBeGreaterThanOrEqual(form === "phone" ? TEXT_LEAST : 16);
            }
  });

  // Regression (a look at a lost run's page, 2026-12-23): behind the cab, under a bar too near its roof, her answer covered whoever rode the first carriage.
  it("says her answer clear of whoever rides the train, and of the bar", () => {
    const lost = frameOf("ending-lost").save!;
    for (const [form, sizes] of [["desk", [{ w: 1728, h: 934 }, { w: 1280, h: 720 }]], ["phone", PHONES]] as const)
      for (const size of sizes)
        for (const riders of [["mabel"], ["old_milkers"], ["old_milkers", "mabel", "nell"]]) {
          const { store } = drawnAt("ending-lost", size, form);
          const { run } = lost.inner;
          store.loadFixture({ ...lost, inner: { ...lost.inner, run: { ...run, mech: { ...run.mech, train: { ...trainRunOf(run)!, riders } } } } } as unknown as LtState);
          store.settleNow();
          const { model, box } = redraw(store, size, form);
          const at = answerAt(model, box, form === "phone" ? 13.5 : 26);
          const where = `${form} ${size.w}x${size.h} with ${riders.join(", ")}`;
          const stood = stageScene(model, box, "ending")!.figures.filter((f) => f.id.startsWith("rider:"));
          expect(stood.length, where).toBe(riders.length);
          for (const f of stood) {
            const w = f.height * aspectDrawn(f.art);
            expect(meets(at, { x: f.feet.x - w / 2, y: f.feet.y - f.height, w, h: f.height }), `${f.art} at ${where}`).toBe(false);
          }
          expect(at.y, where).toBeGreaterThanOrEqual(form === "phone" ? 46 : 37);
        }
  });
});

describe("the last field", () => {
  // Regression (a look at a won run's page, 2026-12-23): her train slid in on locked wheels, a picture of the page's own, and
  // the herd faded in see-through. The stage has them now, once the story's last picture is gone on from.
  it("is the stage's: her train on its rails, and everybody who comes down off it into the grass", () => {
    for (const [form, size] of [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const) {
      const { model, box } = drawnAt("ending-won", size, form);
      const seen = (seamAt: number): FieldSeen | null => {
        const field = (stageScene({ ...model, seamAt }, box, "ending")?.scenery as unknown as Running | undefined)?.field;
        return field === undefined ? null : (JSON.parse(field) as FieldSeen);
      };
      const over = picturesOver(model).length;
      expect(over, form).toBeGreaterThan(0);
      expect(seen(over - 1), form).toBeNull();
      const { herd } = seen(over)!;
      const rail = (stageScene({ ...model, seamAt: over }, box, "ending")!.scenery as unknown as Running).rail;
      expect(herd.map((g) => g.art), form).toEqual(expect.arrayContaining(["player", "ox", "stoker", ...(pageObs(model)!.aboard ?? []).slice(0, 2).map((a) => a.key)]));
      for (const g of herd) {
        expect(g.from.feet, `${g.art} rides, ${form}`).toBeLessThan(rail);
        expect(g.feet, `${g.art} stands, ${form}`).toBeGreaterThan(rail);
        const down = downAt(g, ROLLS.down * 2, ROLLS.down);
        expect([down.x, down.y, down.h].map((n) => Math.round(n)), `${g.art} comes to stand there, ${form}`).toEqual([g.x, g.feet, g.h].map((n) => Math.round(n)));
      }
    }
  });
});

/** A figure's picture as the stage has it, its foot where the stage finds it: the engine's by its wheels, a carriage's in its middle. */
function pictureOf(art: string): PoseArt {
  const { w, h, box: [left, top, right, bottom] } = SIZES[`char.${art}.idle`]!;
  const middle = (top + bottom) / 2;
  return { texture: Texture.WHITE, status: "picture", width: w, height: h, top, bottom, left, right, feetX: art === "engine" ? INK_OF.engine.feetX : (left + right) / 2, headLeft: left, headRight: right, ends: { left: middle, right: middle }, bands: [] };
}

type Vehicle = { readonly left: number; readonly right: number; readonly rail: number; readonly dx: number; readonly dy: number };
type Rolled = { readonly t: number; readonly stopped: number | null; readonly train: readonly Vehicle[]; readonly herd: readonly { readonly g: FieldSeen["herd"][number]; readonly at: ReturnType<typeof herdAt> }[] };

/** A won run's page as the stage draws it from the moment she sets off until all of them are down, a frame each 16 ms. */
function rolled(size: Size, form: Form, riders: readonly string[]): { /** How large she is drawn, by the desk's train. */ readonly k: number; readonly built: readonly string[]; readonly frames: readonly Rolled[] } {
  const { store } = drawnAt("ending-won", size, form);
  const won = frameOf("ending-won").save!;
  const { run } = won.inner;
  store.loadFixture({ ...won, inner: { ...won.inner, run: { ...run, mech: { ...run.mech, train: { ...trainRunOf(run)!, riders } } } } } as unknown as LtState);
  store.settleNow();
  const { model, box } = redraw(store, size, form);
  const scene = stageScene({ ...model, seamAt: picturesOver(model).length }, box, "ending")!;
  const running = scene.scenery as unknown as Running;
  const seen = JSON.parse(running.field!) as FieldSeen;
  const scale = running.engine / FULL_ENGINE;
  const travel = new Travel();
  const ride = new Ride(travel);
  const views = scene.figures.map((f) => {
    const view = new ActorView({ ...nightLine.tokens.stage, keyline: null } as StageTokens);
    const inner = view as unknown as { arts: Map<string, PoseArt>; idle: PoseArt };
    inner.idle = pictureOf(f.art);
    inner.arts.set("idle", inner.idle);
    return { f, view, w: f.height * aspectDrawn(f.art) };
  });
  const sway = (who: string) => {
    const n = views.findIndex((v) => v.f.id === who);
    const { f, w } = views[n]!;
    return travel.brings(ride.vehicle(who, n, f.feet.x, w, scale), scale);
  };
  const d = new Director({ poses: stage.poses, looks: stage.looks, pictured: () => true, sway });
  d.place(scene, 0);
  d.snap();
  travel.arrives((size.w - (views[0]!.f.feet.x - views[0]!.w / 2)) / scale, ROLLS.ms);
  const frames: Rolled[] = [];
  for (let t = 16; t <= ROLLS.ms + ROLLS.down + (seen.herd.length + 1) * ROLLS.apart; t += 16) {
    const stood = travel.stands;
    travel.step(16);
    if (!stood && travel.stands) ride.jolt(6);
    ride.step(t);
    const train = views.map(({ f, view, w }): Vehicle => {
      const rig = d.rigs.get(f.id)!;
      const at = d.sampleOf(rig, t, { now: t, reduced: false, level: "light" });
      const s = view.inside(rig, at, d.edgeBehind(rig, t, at.pose));
      const drawn = view.box(s, rig)!;
      return { left: drawn.x, right: drawn.x + drawn.w, rail: s.y, dx: s.x - f.feet.x, dy: s.y - f.feet.y };
    });
    frames.push({ t, stopped: travel.arrived, train, herd: seen.herd.map((g, i) => ({ g, at: herdAt(g, i, travel.arrived, 1, (n) => train[n]!) })) });
  }
  return { k: views[0]!.w / 1155, built: views.map((v) => v.f.art), frames };
}

// Regression (a film of a won run's page, 2026-12-23): the first carriage stood in the tender until the engine had drawn
// it out, held inside the page's edge by the stage, and three of the herd rode in the air behind the coal and over the gap.
describe("her train as it rolls into the last field", () => {
  /** How far the couplers give, and how far off the boards' far edge a hoof may be; px of the desk's train. */
  const [SLACK, BOARDS] = [8, 12];
  /** The cab's floor and the tender's coal, from the engine's front, and how high the coal lies, over the tender's rim and at its top (char.engine.idle). */
  const [FLOOR, COAL, HEAP] = [[640, 880], [880, 1155], [178, 232]] as const;
  const RIDERS = [[], ["mabel", "old_milkers"], ["nell", "cow_on_the_line", "lookout", "lamplighter"], ["ezra", "top_pen", "night_shift"]];

  it("keeps every vehicle its coupler's length behind the one before it, from past the page's edge until she stands", () => {
    for (const [form, size] of [["desk", { w: 1728, h: 934 }], ["desk", { w: 1024, h: 768 }], ["phone", { w: 844, h: 390 }]] as const) {
      const { k, frames } = rolled(size, form, []);
      const last = frames.at(-1)!.train;
      expect(last.length, form).toBeGreaterThan(4);
      expect(frames[0]!.train[0]!.left, `she comes from past the edge, ${form}`).toBeGreaterThan(size.w * 0.9);
      for (const { t, train } of frames)
        for (let n = 1; n < train.length; n++) {
          const rests = last[n]!.left - last[n - 1]!.right;
          expect(Math.abs(train[n]!.left - train[n - 1]!.right - rests), `vehicle ${n} at ${t} ms, ${form} ${size.w}`).toBeLessThanOrEqual(SLACK * k);
        }
    }
  });

  it("has the boards, the coal, the cab's floor or the grass under each of the herd, but for the step down", () => {
    for (const [form, size] of [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const)
      for (const riders of RIDERS) {
        const { k, built, frames } = rolled(size, form, riders);
        const aloft = new Map<number, number>();
        for (const { t, stopped, train, herd } of frames)
          for (const [i, { g, at }] of herd.entries()) {
            const where = `${g.art} on ${g.from.on} at ${t} ms, ${form}, with ${riders.join(", ")}`;
            if (at.rides) {
              const { on } = g.from;
              const v = train[typeof on === "number" ? on : 0]!;
              const legs = 0.35 * at.h * aspectDrawn(g.art);
              const [from, to] = typeof on === "number" ? [0, v.right - v.left] : (on === "cab" ? FLOOR : COAL).map((x) => x * k);
              expect(at.x - legs - v.left, where).toBeGreaterThanOrEqual(from!);
              expect(at.x + legs - v.left, where).toBeLessThanOrEqual(to!);
              const up = (v.rail - at.y) / k;
              if (typeof on === "number") expect(Math.abs(up - (deckUp(built[on]!) * (v.right - v.left)) / k), where).toBeLessThanOrEqual(BOARDS);
              else if (on === "coal") expect(up > HEAP[0] && up < HEAP[1], `${where}: ${up}`).toBe(true);
            } else if (Math.abs(at.y - g.feet) > 0.5) aloft.set(i, (aloft.get(i) ?? 0) + 16);
            if (stopped === null) expect(at.rides, `${where}: nobody leaves her before she stands`).toBe(true);
          }
        for (const [i, ms] of aloft) expect(ms, `${frames[0]!.herd[i]!.g.art} on her way down, ${form}`).toBeLessThanOrEqual(ROLLS.down + 16);
        for (const { g, at } of frames.at(-1)!.herd) expect([Math.round(at.x), Math.round(at.y), at.rides], `${g.art} in the grass, ${form}`).toEqual([Math.round(g.x), Math.round(g.feet), false]);
      }
  });
});

/** A run that ended in its third act, its stops of the acts before as the client kept them. */
function lostLate(went: LtState["went"]): LtState {
  const won = frameOf("ending-won").save!;
  const lost = frameOf("ending-lost").save!;
  const run = { ...lost.inner.run, act: 3, map: { ...won.inner.run.map!, taken: won.inner.run.map!.taken.slice(0, 4), passed: [] } };
  return { ...lost, inner: { ...lost.inner, run } as GameState, ...(went === undefined ? {} : { went }) };
}
const ticketOf = (save: LtState): string => {
  const { store } = drawnAt("ending-lost", { w: 1440, h: 900 }, "desk");
  store.loadFixture(save);
  store.settleNow();
  return tagsWith(redraw(store, { w: 1440, h: 900 }, "desk").markup, { "data-region": "run-ticket" })[0]!;
};

describe("the land under a lost run's last page", () => {
  // Regression (a run lost on a phone without a graphics card, 2026-12-23): the painting stayed where the fight had it, and
  // her train, gone up to leave the ticket its room, stood in the air over its rails.
  it("goes up with her train where it is a painting", () => {
    for (const size of PHONES.filter((s) => s.w >= 800)) {
      const { model, box } = drawnAt("ending-lost", size, "phone");
      const scene = stageScene(model, box, "ending")!;
      const painted = Math.max(scene.rect.h, (scene.rect.w * PLACE.h) / PLACE.w);
      const line = scene.rect.h - (1 - PLACE.rail) * painted - (scene.raised ?? 0);
      expect(Math.abs(line - (scene.scenery as unknown as Running).rail), `${size.w}x${size.h}`).toBeLessThan(2);
      expect(scene.rect.h - (scene.raised ?? 0), `down to the foot at ${size.w}x${size.h}`).toBeGreaterThanOrEqual(size.h);
    }
  });
});

describe("the ticket of a lost run", () => {
  it("is punched at every stop she passed, in the acts behind her too, and says where she fell", () => {
    const here = frameOf("ending-lost").save!.inner.run;
    const { markup } = drawnAt("ending-lost", { w: 1440, h: 900 }, "desk");
    const ticket = tagsWith(markup, { "data-region": "run-ticket" })[0]!;
    expect(ticket).toContain(`data-punched="${(here.act - 1) * STOPS + here.map!.taken.length - 1}"`);
    expect(ticket).toContain(`aria-label="Act ${here.act}, stop ${here.map!.taken.length}"`);
    const act = Array.from({ length: STOPS }, (_, i) => ({ kind: i === STOPS - 1 ? LAST_STOP : "fight" }));
    expect(ticketOf(lostLate([act, act]))).toContain('data-punched="27"');
  });

  // A run saved before the client kept the stops behind her still has its page.
  it("stands for a run whose earlier stops nobody kept", () => {
    expect(ticketOf(lostLate(undefined))).toContain('aria-label="Act 3, stop 4"');
  });
});
