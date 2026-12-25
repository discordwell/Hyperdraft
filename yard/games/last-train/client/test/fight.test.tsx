// The fight page (fight.tsx), its drops (table.tsx) and its stage (scene.tsx), drawn from fights the pack deals: a
// first turn, a turn with a card laid and two cards coupled at the last whistle, and a fight with two foes and
// one aboard. On each, at every size of the grid: every legal action of the gesture table has the control its gesture
// names (gestures.tsx); each card coupled is drawn as a small face in its car's zone and each card laid in its
// flatcar's lay zone, the lift's button, and never in the hand; every control anchors a tooltip; the money, the steam
// and END TURN under the whistle are drawn; a hand card's drop on a foe, the stage or a flatcar takes the engine's own
// key; E ends the turn; the stage stands the train, Daisy and the foes by LN330's ids and arts. The fixtures are built
// from core's own `observe` and the train module's rules (an engine of the test's own, as engine.tsx's contract
// says), not from engine.tsx. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/fight.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { firstFight } from "../facts.tsx";
import type { Action, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { actionKey, createCard, createLog, encSim, legalAction, newRun, observe, playerView, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { CINDER, card } from "../../content/keys.ts";
import type { ActionKey, DesignBox, GameClient, GameShape, Legal } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { foeDataOf } from "../../mechanics/train/data.ts";
import { aimOf } from "../../mechanics/train/aim.ts";
import { turnAhead } from "../../mechanics/train/forecast.ts";
import { layPayload, liftPayload } from "../../mechanics/train/lays.ts";
import { highballCost } from "../../mechanics/train/payload.ts";
import { ctxOf } from "../../mechanics/train/port.ts";
import type { TrainState } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { NO_RIDING } from "../rail/parts.ts";
import { art, aspectOf, hasOwnCar, stage } from "../art.tsx";
import { drawnIn } from "../at-work.ts";
import { RunCorner } from "../chart.tsx";
import { DRAG_LINE, Fight, fightKeys, onNewestTurn } from "../fight.tsx";
import { cardWords } from "../../mechanics/train/words.ts";
import { hardLine } from "../hard.ts";
import client2 from "../index.tsx";
import { gestures } from "../gestures.tsx";
import { glyphs } from "../glyphs.tsx";
import { figuresOf, sceneOf } from "../scene.tsx";
import type { AshView, Lay, LtAction, LtObs, LtState, LtView, Model, Shape, TrainView } from "../shape.tsx";
import { ART, CONTROL, DROP, FIG, SEL, VALUE, ZONE, layKey, liftKey, readKey } from "../shape.tsx";
import { skins } from "../skin.tsx";
import { TicketFace } from "../ticket.tsx";
import { boxOf } from "./page-at.tsx";
import { stageDrop } from "../held.ts";
import { dropsOf, endsOf, layoutOfModel, laysOf, placesOf, playsOf } from "../table.tsx";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { dropCard, spotUnder, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { meets, trainLayout } from "../layout.tsx";
import { dropUnder, drags } from "../../../../packages/shell/src/ui/drag.ts";
import { Director } from "../../../../packages/shell/src/stage/director.ts";

// ---- an engine of the test's own, over core's observe (contract.md section 3, as the test needs it) --------------

const trainOf = (g: GameState): TrainState | null => (g.screen.screen === "encounter" ? ((g.screen.enc.mech as Record<string, unknown>)["train"] as TrainState) : null);
const inner = (key: string, action: Action): Legal<Shape> => ({ key: key as ActionKey, action: { t: "inner", action } });
const END = "endTurn:";
const HIGHBALL = `${END}:hb`;
/** The cards laid on the train, front to back. */
const laidOn = (t: TrainState | null): Lay[] => (t?.laid ?? []).map(({ card, flatcar }) => ({ card, flatcar })).sort((a, b) => a.flatcar - b.flatcar);
/** The key of the train's own act: a lay, a lift. */
const actKey = (payload: string): string => actionKey({ t: "mech", id: TRAIN, payload });

/** One step of the pack's by its key, which must be legal. */
function took(g: GameState, key: string): GameState {
  const l = legalAction(game, g, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, g, l.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  return r.state;
}
/** The fight with these cards laid. */
const withLaid = (g: GameState, lays: readonly Lay[]): GameState => lays.reduce((q, l) => took(q, actKey(layPayload(l))), g);

function look(s: LtState): LtObs {
  const o = observe(game, s.inner);
  const train = trainOf(s.inner);
  if (o.screen.view !== "encounter" || train === null) return { inner: o, lays: [], seam: s.seam, fight: null, legal: o.legal.map((l) => inner(l.key, l.action)) };
  const enc = o.screen;
  const mech = enc.mech as Record<string, unknown>;
  const es = encSim({ game, state: s.inner, log: createLog(false) });
  const ctx = ctxOf(es, train);
  const lays = laidOn(train);
  const turn = enc.pending === null;
  const ok = (key: string): boolean => legalAction(game, s.inner, key) !== null;
  const legal: Legal<Shape>[] = [];
  if (turn) {
    for (const l of o.legal) if (l.action.t === "play") legal.push(inner(l.key, l.action));
    for (const key of [END, HIGHBALL]) {
      const l = legalAction(game, s.inner, key);
      if (l !== null) legal.push(inner(l.key, l.action));
    }
    for (const h of enc.hand) {
      const card = h.uid as unknown as number;
      for (let f = 1; f <= train.flatcars; f++) if (ok(actKey(layPayload({ card, flatcar: f })))) legal.push({ key: layKey({ card, flatcar: f }), action: { t: "lay", card, flatcar: f } });
    }
    for (const l of lays) if (ok(actKey(liftPayload(l.card)))) legal.push({ key: liftKey(l.card), action: { t: "lift", card: l.card } });
  } else for (const l of o.legal) legal.push(inner(l.key, l.action));
  const ahead = (key: string) => (turn && ok(key) ? turnAhead(game, s.inner, key.slice("endTurn:".length)) : null);
  return {
    inner: o,
    lays,
    seam: s.seam,
    legal,
    fight: {
      train: mech["train"] as TrainView,
      ash: (mech["ash"] ?? null) as AshView | null,
      energy: enc.energy,
      highballCost: highballCost(ctx),
      end: ahead(END),
      highball: ahead(HIGHBALL),
      wide: null,
      pulls: { highball: { energy: highballCost(ctx), cinders: 0, why: legal.some((l) => l.key === HIGHBALL) ? null : "Not now.", would: null }, wide: { energy: 3, cinders: 0, why: "Not now.", would: null } },
      makes: { passes: 1, alight: 2, turns: 1 }, unreached: {}, coming: {},
      fewerCinders: 0,
      aim: aimOf(ctx),
      foes: Object.fromEntries(enc.enemies.map((e) => [String(e.enemy), foeDataOf(game, e.enemy, o.run.difficulty)])),
    },
  };
}

function present(s: LtState): LtView {
  const t = trainOf(s.inner);
  return { inner: playerView(s.inner), cars: { ...(t?.cars ?? {}) } as Record<string, number>, boarders: { ...(t?.boarders ?? {}) } as Record<string, number>, riding: t === null || t === undefined ? NO_RIDING : { alight: t.alight, cows: t.cows, cab: t.cab }, lays: laidOn(t), pan: 0, thrown: null, burst: null, bets: [], beside: null, behind: null, moon: null };
}

/** The game's cards are its tickets, as its page wears them (index.tsx). */
const worn = { ...skins.skins[0]!, card: { whole: TicketFace } };
/** The stub client the store renders the page with: the test's engine, the game's own art, glyphs and skin. */
const client = {
  id: "last-train",
  ns: "yard.last-train",
  words: { title: "Last Train", hook: null, drawers: { deck: "Deck" }, keywords: {} },
  engine: {
    schema: 1,
    contentHash: () => "fixture",
    variants: [],
    variantOf: () => null,
    newRun: () => {
      throw new Error("no new run in a fixture");
    },
    observe: look,
    legal: (o: LtObs) => o.legal,
    present,
    fold: (v: LtView) => v,
    differ: () => null,
    shown: (log: unknown) => log,
    name: (_o: LtObs, k: string) => k,
    narrate: () => [],
    own: () => true,
    undoable: () => true,
    ended: () => null,
    closesChunk: () => false,
    seedIfOver: () => null,
    profiles: { fresh: {}, parse: () => ({}), started: (p: unknown) => p, afterRun: (p: unknown) => p },
  },
  skin: { skins: [worn], pick: () => worn },
  art,
  glyphs,
  views: { stage: (m: Model, box: DesignBox) => sceneOf(m, box, aspectOf) },
  slice: {
    init: () => ({ aim: null, rest: null, seamAt: 0 }),
    model: (i: { obs: LtObs | null; shown: LtObs | null; view: LtView | null; legal: readonly Legal<Shape>[]; local: { aim: number | null }; shell: Model["shell"] }): Model => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, aim: i.local.aim, rest: null, seamAt: 0, shell: i.shell }),
    update: (l: object, msg: { t: string; card?: number }) => ({ ...l, aim: msg.t === "aim" ? (msg.card ?? null) : null }),
  },
  cues: { beats: () => [], panels: () => [] },
  stage,
  gestures,
  frames: { scripted: () => [], vocabulary: [], place: () => {} },
  facts: { budgets: {}, truth: () => ({}), reach: ["hand"], pending: () => null },
  audio: null,
  hooks: null,
} as unknown as GameClient<Shape>;

function storeOf(s: LtState, aim: number | null = null): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  if (aim !== null) store.send({ kind: "local", msg: { t: "aim", card: aim } });
  store.settleNow();
  return store;
}

function drawn(store: Store<Shape>, box: DesignBox): string {
  const model = store.getSnapshot().model as Model;
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model, send: sendOf(store) })));
}

// ---- the fights ---------------------------------------------------------------------------------------------------

/** The Yard Bull's fight, a foe ahead that lays Drag, on a new run's first turn. */
const first = (() => {
  const s = newRun(game, { seed: seed(7), difficulty: "regular" });
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: "a1_gate" as never, soured: false, street: null });
  return s;
})();
if (first.screen.screen !== "encounter") throw new Error("seed 7 opens on no fight");
const hand0 = (g: GameState): number[] => (g.screen.screen === "encounter" ? g.screen.enc.piles.hand.map((h) => h.uid as unknown as number) : []);

/** The first turn, with a card laid on flatcar 1. */
const firstTurn: LtState = { inner: first, seam: [] };
const [a, b] = hand0(first);
const laidOne: LtState = { inner: withLaid(first, [{ card: a!, flatcar: 1 }]), seam: [] };

/** The next turn after a whistle that coupled two cards, with a third laid on flatcar 3. */
const whistled = took(withLaid(first, [{ card: a!, flatcar: 1 }, { card: b!, flatcar: 2 }]), END);
const third = (() => {
  const s: LtState = { inner: whistled, seam: [] };
  const lay = look(s).legal.find((l): l is Legal<Shape> & { action: Extract<LtAction, { t: "lay" }> } => l.action.t === "lay" && l.action.flatcar === 3);
  if (lay === undefined) throw new Error("no card can be laid on carriage 3");
  return lay.action.card;
})();
const coupledAndLaid: LtState = { inner: withLaid(whistled, [{ card: third, flatcar: 3 }]), seam: [] };

/** Two foes, the Rustler boarded on flatcar 2 (a fight's state the pack seldom deals at its start). */
const boarded = (() => {
  const g = structuredClone(first);
  startEncounter({ game, state: g, log: createLog(false) }, { caseId: "a1_rustlers" as never, soured: false, street: null });
  const t = trainOf(g)!;
  (t.boarders as Record<string, number>)["2"] = 1;
  return g;
})();
const twoFoes: LtState = { inner: boarded, seam: [] };

const FIGHTS = { "the first turn": firstTurn, "a card laid": laidOne, "two coupled and one laid": coupledAndLaid, "two foes, one aboard": twoFoes } as const;

const boxes = SIZE_GRID.map(([w, h]) => {
  const r = boxFor({ w, h }, "desk", true);
  if (!r.ok) throw new Error(`${w}x${h} has no box`);
  return { name: `${w}x${h}`, box: r.box };
});

// ---- the markup, read as the facts walker reads a page ------------------------------------------------------------

type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly parent: El | null; readonly kids: El[]; text: string };
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "ellipse", "line", "polyline", "polygon", "use", "stop"]);

function elements(markup: string): El[] {
  const out: El[] = [];
  let at: El = { tag: "#root", attrs: {}, parent: null, kids: [], text: "" };
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      for (let e: El | null = at; e !== null; e = e.parent) e.text += m[5];
      continue;
    }
    if (m[1] === "/") {
      if (!VOID.has(m[2]!.toLowerCase())) at = at.parent ?? at;
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const x of m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[x[1]!] = x[2] ?? "";
    const el: El = { tag: m[2]!.toLowerCase(), attrs, parent: at, kids: [], text: "" };
    at.kids.push(el);
    out.push(el);
    if (!VOID.has(el.tag) && m[4] !== "/") at = el;
  }
  return out;
}

/** The elements a selector of the gesture table names: `[a="v"]`, or `[a="v"] [b="w"]` for one inside another. */
function select(els: readonly El[], selector: string): El[] {
  const parts = [...selector.matchAll(/\[([\w-]+)="([^"]*)"\]/g)].map((m) => ({ a: m[1]!, v: m[2]! }));
  const last = parts.at(-1)!;
  return els.filter((e) => {
    if (e.attrs[last.a] !== last.v) return false;
    let need = parts.length - 2;
    for (let p = e.parent; p !== null && need >= 0; p = p.parent) if (p.attrs[parts[need]!.a] === parts[need]!.v) need--;
    return need < 0;
  });
}

const isControl = (e: El): boolean => e.tag === "button" || "data-control" in e.attrs || e.attrs["role"] === "button" || ["input", "select", "textarea", "summary"].includes(e.tag);
const tipped = (e: El): boolean => (e.attrs["data-tip"] ?? "").trim() !== "";
function anchorsTip(e: El): boolean {
  for (let x: El | null = e; x !== null; x = x.parent) if (tipped(x)) return true;
  for (let x: El | undefined = e.kids.length === 1 ? e.kids[0] : undefined; x !== undefined; x = x.kids.length === 1 ? x.kids[0] : undefined) if (tipped(x)) return true;
  return false;
}

// ---- the tests ----------------------------------------------------------------------------------------------------

describe("the fight page", () => {
  for (const [name, s] of Object.entries(FIGHTS))
    for (const { name: size, box } of boxes)
      it(`${name} at ${size}: every legal action has its gesture's control, every control a tooltip`, () => {
        const store = storeOf(s);
        const obs = store.getSnapshot().model.obs!;
        const els = elements(drawn(store, box));
        expect(obs.legal.length).toBeGreaterThan(0);
        for (const l of obs.legal) {
          const g = gestures(l, obs);
          if (g.kind === "click") expect(select(els, g.at).length, `${l.key}: ${g.at}`).toBeGreaterThan(0);
          else if (g.kind === "drag") {
            expect(select(els, g.from).length, `${l.key}: ${g.from}`).toBeGreaterThan(0);
            expect(select(els, g.to).length, `${l.key}: ${g.to}`).toBe(1);
          }
        }
        const bare = els.filter((e) => isControl(e) && !anchorsTip(e)).map((e) => e.attrs["data-control"] ?? e.attrs["data-action-key"] ?? e.attrs["aria-label"] ?? e.tag);
        expect(bare).toEqual([]);
        // The money, the steam, and End turn on the lever with its plain words.
        expect(select(els, `[data-value-of="${VALUE.gold}"]`).length).toBe(1);
        const end = select(els, `[data-control="${CONTROL.endTurn}"]`);
        expect(end.length).toBe(1);
        expect(end[0]!.text.replace(/\s/g, "")).toContain("ENDTURN");
      });

  it("draws each coupled card on its carriage and each marked card on its carriage as the lift's button, never in the hand", () => {
    const store = storeOf(coupledAndLaid);
    const m = store.getSnapshot().model as Model;
    const els = elements(drawn(store, boxes[0]!.box));
    const cars = Object.entries(m.view!.cars);
    expect(cars.length).toBe(2);
    for (const [n, uid] of cars) expect(select(els, `[data-card-uid="${uid}"]`).map((e) => e.attrs["data-card-zone"]), `carriage ${n}`).toContain(ZONE.car(Number(n)));
    const chip = select(els, `[data-action-key="${liftKey(third)}"] [data-card-uid="${third}"]`);
    expect(chip.length).toBe(1);
    expect(chip[0]!.attrs["data-card-zone"]).toBe(ZONE.lay(3));
    expect(select(els, `[data-zone="${ZONE.hand}"] [data-card-uid="${third}"]`)).toEqual([]);
    // A coupled card says its name and what its car does; one sitting out for the Yard Bull's Drag says so.
    const coupled = select(els, `[data-card-zone="${ZONE.car(1)}"]`)[0]!;
    const name = m.obs!.inner.run.deck.find((c) => (c.uid as unknown as number) === m.view!.cars["1"])!.name;
    expect(coupled.parent!.attrs["data-tip"]).toBe(name);
    const sits = m.obs!.fight!.train.flatcars[0]!.sits;
    if (sits !== null) expect(coupled.parent!.attrs["data-tip-line"]).toContain("Sits out");
    // Regression (played, 2026-12-22): the carriage itself, on the rail, said nothing; only the small card over it did.
    for (const n of [1, 2]) {
      const said = select(els, `[data-carriage-said="${n}"]`)[0]!;
      const over = select(els, `[data-card-zone="${ZONE.car(n)}"]`)[0]!.parent!;
      expect([said.attrs["data-tip"], said.attrs["data-tip-line"]], `carriage ${n}`).toEqual([over.attrs["data-tip"], over.attrs["data-tip-line"]]);
    }
    // Regression (a stranger's look, 2026-12-24): under a card coupled this turn it said nothing.
    expect(select(els, `[data-carriage-said="3"]`).map((e) => [e.attrs["data-tip"], e.attrs["data-tip-line"]?.includes("Coupled this turn.")])).toEqual([[m.obs!.inner.run.deck.find((c) => (c.uid as unknown as number) === third)!.name, true]]);
    expect(select(els, `[data-carriage-said="4"]`)).toEqual([]);
  });

  it("shows the energy left with the laid cards paid, and HIGHBALL with its price, pressed only while the engine offers it", () => {
    const store = storeOf(laidOne);
    const o = store.getSnapshot().model.obs!;
    const els = elements(drawn(store, boxes[2]!.box));
    expect(select(els, `[data-value-of="${VALUE.energy}"]`)[0]!.text).toBe(String(o.fight!.energy));
    expect(o.fight!.energy).toBeLessThan(look(firstTurn).fight!.energy);
    const hb = endsOf(o.legal).highball;
    const button = select(els, `[data-control="${CONTROL.highball}"]`);
    expect(button.length).toBe(1);
    expect(button[0]!.text).toContain(String(o.fight!.highballCost));
    expect(button[0]!.attrs["data-action-key"]).toBe(hb ?? undefined);
    expect("disabled" in button[0]!.attrs).toBe(hb === null);
  });

  it("lays a picked card by a press on its carriage too", () => {
    const o = look(firstTurn);
    const lay = o.legal.find((l) => l.action.t === "lay")!;
    const card = (lay.action as { card: number }).card;
    const els = elements(drawn(storeOf(firstTurn, card), boxes[0]!.box));
    for (const x of laysOf(o.legal, card)) expect(select(els, `[data-action-key="${x.key}"]`).length, x.key).toBe(1);
  });
});

describe("a hand card's drop", () => {
  // Regression (a player's run, 2026-12-22): the Brand Inspector stood on a carriage in bright corners, and three
  // Headbutts dropped on that carriage went back to the hand with nothing said.
  it("plays at the foe a carriage carries where the carriage takes no card, lays the card where it does, and goes back from a full one", () => {
    const l = trainLayout(boxes[0]!.box, { flatcars: 4, cars: {}, foes: [{ uid: 1, kind: "brand_inspector", place: { at: "aboard", flatcar: 1 } }, { uid: 2, kind: "coyote", place: { at: "alongside" } }] }, aspectOf);
    const play = { key: "play" as ActionKey, at: DROP.foe(1) };
    const letGo = (lay: number | null, flatcar: number) => {
      const card = { ways: [play, ...(lay === null ? [] : [{ key: "lay" as ActionKey, at: DROP.flatcar(lay) }])] };
      const held = { name: "Headbutt", lays: lay === null ? [] : [{ key: "lay" as ActionKey, flatcar: lay }] };
      const spots = spotsOf(card, [{ name: DROP.stage, rect: stageDrop(l), says: "" }, ...placesOf(l, held, new Map([[1, "Brace"], [2, "Brace"]]), () => "")]);
      const on = l.cars[flatcar - 1]!.drop;
      return dropCard(card, spots, spotUnder(spots, l.hand, stageDrop(l), on.x + on.w / 2, on.y + on.h / 2), { up: false, marked: [] });
    };
    expect(letGo(null, 1)).toEqual({ t: "play", key: "play" });
    expect(letGo(1, 1)).toEqual({ t: "play", key: "lay" });
    expect(letGo(3, 2)).toEqual({ t: "back", why: "FULL" });
  });

  // T7 r1 integrator: a hand card with one play was an action button a press played, so a double click on a card held
  // to drag played it and the next (pnpm gfx:input drag.spec, revision +2) and a second touch played it (hand.spec). No
  // press or touch alone plays a card: every play is a drop, onto its foe or up onto the stage, whose aim is clear.
  it("plays every card by a drop: onto its foe, or onto the stage's aim, which takes a card with no target", () => {
    for (const s of Object.values(FIGHTS)) {
      const o = look(s);
      const plays = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "play");
      expect(plays.length).toBeGreaterThan(0);
      for (const l of plays) {
        const p = (l.action as { action: { card: number; target: number | null } }).action;
        expect(gestures(l, o)).toEqual({ kind: "drag", from: `[data-zone="hand"] [data-card-uid="${p.card}"]`, to: p.target === null ? SEL.stageAim : `[data-drop="e${p.target}"]` });
      }
    }
  });

  it("is a drag onto a foe where a card has several, and a lay onto its carriage", () => {
    const o = look(twoFoes);
    const several = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "play" && l.action.action.target !== null);
    expect(several.length).toBeGreaterThan(1);
    for (const l of several) expect(gestures(l, o).kind).toBe("drag");
    for (const l of o.legal.filter((x) => x.action.t === "lay")) expect(gestures(l, o)).toEqual({ kind: "drag", from: `[data-zone="hand"] [data-card-uid="${(l.action as { card: number }).card}"]`, to: `[data-drop="flatcar:${(l.action as { flatcar: number }).flatcar}"]` });
  });
});

describe("E", () => {
  it("ends the turn, and does nothing on a page with no END TURN", () => {
    const store = storeOf(laidOne);
    const m = store.getSnapshot().model as Model;
    const sent: unknown[] = [];
    const e = (key: string) => ({ key, ctrlKey: false, metaKey: false, altKey: false }) as KeyboardEvent;
    expect(fightKeys(e("e"), m, (i) => sent.push(i))).toBe(true);
    expect(sent).toEqual([{ kind: "act", key: END }]);
    expect(readKey(END)).toBeNull();
    expect(fightKeys(e("x"), m, (i) => sent.push(i))).toBe(false);
    expect(fightKeys(e("e"), { ...m, legal: m.legal.filter((l) => !(l.action.t === "inner" && l.action.action.t === "endTurn")) }, (i) => sent.push(i))).toBe(false);
    expect(sent.length).toBe(1);
  });
});

describe("the stage", () => {
  it("stands the engine, each carriage's carriage, the caboose, Daisy and the foes by LN330's ids and arts", () => {
    for (const { box } of boxes) {
      const m = storeOf(coupledAndLaid).getSnapshot().model as Model;
      const sc = sceneOf(m, box, aspectOf)!;
      const n = m.obs!.fight!.train.flatcars.length;
      const kindOf = (uid: number) => String(m.obs!.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)!.card);
      expect(sc.figures.map((f) => f.id)).toEqual([FIG.engine, ...Array.from({ length: n }, (_, i) => FIG.car(i + 1)), FIG.caboose, FIG.hero, ...m.view!.inner.encounter!.enemies.map((e) => FIG.foe(e.uid as unknown as number))]);
      // A coupled card's car by its kind; a flatcar with only a marked card on it stands bare until the whistle.
      expect(sc.figures.map((f) => f.art)).toEqual([ART.engine, ...Array.from({ length: n }, (_, i) => (m.view!.cars[String(i + 1)] === undefined ? ART.flat : ART.car(kindOf(m.view!.cars[String(i + 1)]!)))), ART.caboose, ART.hero, ...m.obs!.inner.screen.view === "encounter" ? m.obs!.inner.screen.enemies.map((e) => ART.foe(String(e.enemy))) : []]);
      // Each faces the train: a foe ahead, past the cowcatcher, faces right, and every other figure left (T7 r1 p1).
      const ahead = new Set(layoutOfModel(m, box, aspectOf)!.foes.filter((f) => f.place.at === "ahead").map((f) => f.id));
      expect(ahead.size).toBeGreaterThan(0);
      expect(sc.figures.every((f) => f.kind === "fighter" && !f.dark && f.faces === (ahead.has(f.id) ? "right" : "left"))).toBe(true);
      expect(sc.backdrop).toBe("bg/low_country/line");
      expect(sc.rect).toEqual({ x: 0, y: 0, w: box.size.w, h: box.size.h });
      expect(sc.bandTop).toBe(box.size.h - 214);
    }
  });

  it("stands a boarder on its carriage's carriage, and nothing off a fight or before the fight is folded in", () => {
    const m = storeOf(twoFoes).getSnapshot().model as Model;
    const sc = sceneOf(m, boxes[0]!.box, aspectOf)!;
    const car = sc.figures.find((f) => f.id === FIG.car(2))!;
    const rustler = sc.figures.find((f) => f.id === FIG.foe(1))!;
    expect(rustler.feet.y).toBeCloseTo(car.feet.y - car.height, 6);
    expect(sceneOf({ ...m, view: null }, boxes[0]!.box, aspectOf)).toBeNull();
    expect(sceneOf({ ...m, obs: { ...m.obs!, fight: null }, shown: null }, boxes[0]!.box, aspectOf)).toBeNull();
  });
});

// ---- early slice, verifier r2 -------------------------------------------------------------------------------------

/** A rect's placement as the markup draws it (`at`: left, top, width, height in px). */
function placed(e: El): { x: number; y: number; w: number; h: number } {
  const px = (k: string) => Number(new RegExp(`(?:^|;)${k}:(-?[\\d.]+)px`).exec(e.attrs["style"] ?? "")?.[1] ?? NaN);
  return { x: px("left"), y: px("top"), w: px("width"), h: px("height") };
}
const holds = (r: { x: number; y: number; w: number; h: number }, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

describe("a picked card's foe (verifier r2 finding 3)", () => {
  it("is pressed on its figure as well as its plate: each foe the card can be played at draws a press over its figure", () => {
    const o = look(twoFoes);
    const card = (o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "play" && l.action.action.target !== null)!.action as { action: { card: number } }).action.card;
    const plays = playsOf(o.legal, card).filter((p) => p.target !== null);
    expect(plays.length).toBe(2);
    for (const { box } of boxes) {
      const store = storeOf(twoFoes, card);
      const m = store.getSnapshot().model as Model;
      const l = layoutOfModel(m, box, aspectOf)!;
      const els = elements(drawn(store, box));
      for (const p of plays) {
        const foe = l.foes.find((f) => f.uid === p.target)!;
        const aim = select(els, `[data-action-key="${p.key}"]`).filter((e) => e.attrs["data-control"] === "aim-at");
        expect(aim.length, `${p.key} at ${box.size.w}x${box.size.h}`).toBe(1);
        expect(anchorsTip(aim[0]!)).toBe(true);
        const r = placed(aim[0]!);
        expect(holds(r, foe.box.x + foe.box.w / 2, foe.box.y + foe.box.h / 2), `${foe.id}'s figure ${JSON.stringify(foe.box)} under its press ${JSON.stringify(r)} ${aim[0]!.attrs["style"]}`).toBe(true);
      }
    }
    // With no card picked, no foe is a press of its own.
    expect(select(elements(drawn(storeOf(twoFoes), boxes[0]!.box)), `[data-control="aim-at"]`)).toEqual([]);
  });

  it("takes a drop or a press anywhere on the body of a foe alongside, past its plate's width", () => {
    for (const { name, box } of boxes) {
      const l = trainLayout(box, { flatcars: 4, cars: {}, foes: [{ uid: 1, kind: "heeler", place: { at: "alongside" } }, { uid: 2, kind: "heeler", place: { at: "alongside" } }] }, aspectOf);
      const drops = dropsOf(l);
      const along = [...l.foes].sort((a, b) => a.feet.x - b.feet.x);
      for (const [i, f] of along.entries()) {
        const y = f.box.y + f.box.h / 2;
        const next = along[i + 1];
        // The body from edge to edge: his own, or the one's beside him where they stand that close.
        const his = (x: number): readonly string[] => along.filter((g) => x >= g.box.x && x <= g.box.x + g.box.w).map((g) => DROP.foe(g.uid));
        for (let x = f.box.x + 2; x < f.box.x + f.box.w; x += 8) expect(his(x), `${name}: ${f.id} at ${Math.round(x)},${Math.round(y)}`).toContain(dropUnder(drops, x, y, 0));
        if (next !== undefined) expect(dropUnder(drops, f.box.x + 2, y, 0), name).toBe(DROP.foe(f.uid));
        else expect(dropUnder(drops, f.box.x + f.box.w - 2, y, 0), name).toBe(DROP.foe(f.uid));
      }
    }
  });
});

describe("the Drag (verifier r2 findings 4 and 5)", () => {
  /** The first fight with Drag 2 laid on the train. */
  const dragged = (() => {
    const g = structuredClone(first);
    trainOf(g)!.drag = 2;
    return g;
  })();
  const dragTwo: LtState = { inner: dragged, seam: [] };

  it("is drawn with the engine's count on the caboose, at every size", () => {
    for (const { name, box } of boxes) {
      const store = storeOf(dragTwo);
      const o = store.getSnapshot().model.obs!;
      expect(o.fight!.train.drag).toBe(2);
      const n = select(elements(drawn(store, box)), `[data-value-of="${VALUE.drag}"]`);
      expect(n.length, name).toBe(1);
      expect(n[0]!.text, name).toBe(String(o.fight!.train.drag));
    }
  });

  it("says what the engine's step does: it stays turn after turn until a highball clears it", () => {
    // A whistle with no highball keeps it for the next turn's pass; a highball clears it. The foes act after either, and
    // lay the same Drag after both.
    const left = (key: string): number => trainOf(took(dragged, key))?.drag ?? 0;
    expect(left(END) - left(HIGHBALL)).toBe(2);
    const tip = select(elements(drawn(storeOf(dragTwo), boxes[0]!.box)), `[data-value-of="${VALUE.drag}"]`)[0]!.parent!;
    expect(tip.attrs["data-tip-line"]!.startsWith(DRAG_LINE)).toBe(true);
    expect(DRAG_LINE).toMatch(/sit out until a Highball/);
    expect(DRAG_LINE).not.toMatch(/next/);
  });
});

describe("Hard's Ear Tag (verifier r2 finding 7)", () => {
  /** A Hard run's first fight with the Ear Tag dealt into the hand, in the first card's place. */
  const hard = (() => {
    const g = structuredClone(firstFight(game, newRun(game, { seed: seed(7), difficulty: "hard" })));
    if (g.screen.screen !== "encounter") throw new Error("no fight on Hard");
    const tag = Number(Object.entries(g.run.deck).find(([, c]) => (c.card as string) === (game.content.hardJunk as string))?.[0] ?? -1);
    if (tag < 0) throw new Error("Hard dealt no Ear Tag");
    const piles = g.screen.enc.piles;
    const uid = tag as never;
    if (!piles.hand.some((h) => (h.uid as unknown as number) === tag)) {
      for (const pile of [piles.window, piles.unseen, piles.discard]) {
        const i = pile.indexOf(uid);
        if (i >= 0) pile.splice(i, 1, piles.hand[0]!.uid);
      }
      piles.hand[0] = { uid, paired: false };
    }
    return { g, tag };
  })();

  // Waits on the pack's Ear Tag words (ask T7-ear-tag-words, words.ts `hardJunkWords`); runs once they land (shape.tsx rule 2).
  it("says on its face what coupling it costs, the energy coupling it takes (ask T7-ear-tag-words)", () => {
    const s: LtState = { inner: hard.g, seam: [] };
    const o = look(s);
    const lay = laysOf(o.legal, hard.tag)[0];
    expect(lay, "the Ear Tag can be laid").toBeDefined();
    const cost = o.fight!.energy - look({ ...s, inner: withLaid(hard.g, [{ card: hard.tag, flatcar: lay!.flatcar }]) }).fight!.energy;
    expect(cost).toBeGreaterThan(0);
    const face = (o.inner.screen.view === "encounter" ? o.inner.screen.hand : []).find((h) => (h.uid as unknown as number) === hard.tag)!;
    expect(face.text).toContain(`Coupled for ${cost}`);
    expect(face.text).toContain("never leaves your deck");
    // Drawn so on the hand's card.
    const html = drawn(storeOf(s), boxes[2]!.box).replace(/<!-- -->/g, "");
    expect(html.replace(/<[^>]*>/g, "")).toContain(`Coupled for ${cost}`);
  });
});

describe("the whistle's words (verifier r3 finding 2)", () => {
  /** Each train `fire` of a step's log by its flatcar, split at the foes' first act: before it, and after it. */
  function firesAround(events: readonly unknown[]): { readonly before: number[]; readonly after: number[] } {
    const before: number[] = [];
    const after: number[] = [];
    let foes = false;
    const walk = (xs: readonly unknown[]): void => {
      for (const x of xs) {
        const b = x as { block?: string; children?: readonly unknown[] };
        if (b.children !== undefined) {
          if (b.block === "enemyAct") foes = true;
          walk(b.children);
          continue;
        }
        const e = x as { e: string; by?: string; ev?: string; about?: { block?: number } };
        if (e.e === "mech" && e.by === "train" && e.ev === "fire" && e.about?.block !== undefined) (foes ? after : before).push(e.about.block + 1);
      }
    };
    walk(events);
    return { before, after };
  }

  it("says what the engine's whistle does, in its order: the lays couple on and activate, the foes act, the whole train runs next turn", () => {
    // Two cars coupled at the last whistle, a third laid on flatcar 3: the whistle fires flatcar 3 alone before the foes
    // act; the train's run, from flatcar 1 back (less what the Drag holds), comes when the next turn starts.
    const l = legalAction(game, coupledAndLaid.inner, END);
    if (l === null) throw new Error("no end turn with the third card laid");
    const r = step(game, coupledAndLaid.inner, l.action);
    if (!r.ok) throw new Error("the whistle was refused");
    const { before, after } = firesAround(r.events);
    expect(before).toEqual([3]);
    expect(after[0]).toBe(1);
    const end = select(elements(drawn(storeOf(coupledAndLaid), boxes[0]!.box)), `[data-control="${CONTROL.endTurn}"]`)[0]!;
    const line = end.attrs["data-tip-line"] ?? "";
    expect(line).toMatch(/^Cards you coupled this turn activate, then the foes act, then your whole train activates\./);
    expect(line).not.toMatch(/activate in order.*then the foes act/);
  });
});

describe("a carriage's words where it stands (verifier r4 finding 1)", () => {
  /** The first turn with the hand's first cards made the kinds given, in hand order. */
  function dealt(kinds: readonly CardKey[]): { readonly g: GameState; readonly uids: readonly number[] } {
    const g = structuredClone(first);
    const uids = hand0(g).slice(0, kinds.length);
    if (uids.length < kinds.length) throw new Error("the first hand is too small");
    uids.forEach((uid, i) => ((g.run.deck as Record<number, { card: unknown }>)[uid]!.card = card(kinds[i]!)));
    return { g, uids };
  }
  /** The laid chip's and, after the whistle, the coupled chip's tooltip lines on a flatcar, the swaps told, and the cars after it. */
  function laid(kinds: readonly CardKey[], at: readonly number[], flatcar: number): { readonly laid: string; readonly coupled: string; readonly swaps: readonly (readonly [number, number])[]; readonly uids: readonly number[]; readonly cars: Readonly<Record<string, number>> } {
    const { g, uids } = dealt(kinds);
    const on = withLaid(g, uids.map((card, i) => ({ card, flatcar: at[i]! })));
    const els = elements(drawn(storeOf({ inner: on, seam: [] }), boxes[2]!.box));
    const line = select(els, `[data-action-key="${liftKey(uids[at.indexOf(flatcar)]!)}"]`)[0]?.attrs["data-tip-line"] ?? "";
    const whistle = step(game, on, legalAction(game, on, END)!.action);
    if (!whistle.ok) throw new Error("the turn does not end");
    const next = whistle.state;
    // The Yard Bull's Drag sits the rear cars out and their chips say so; with it cleared each says what it does.
    const clear = structuredClone(next);
    (trainOf(clear) as { drag: number }).drag = 0;
    const after = elements(drawn(storeOf({ inner: clear, seam: [] }), boxes[2]!.box));
    const coupled = select(after, `[data-card-zone="${ZONE.car(flatcar)}"]`)[0]?.parent?.attrs["data-tip-line"] ?? "";
    const told = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? told(x.children) : [x]));
    const swaps = told(whistle.events).flatMap((e) => (e.e === "mech" && e.ev === "swap" ? [[e.about!.block! + 1, e.n] as const] : []));
    return { laid: line, coupled, swaps, cars: { ...trainOf(next)!.cars } as Record<string, number>, uids };
  }

  // The train's words read where a car stands (ask T7-car-words, words.ts `carWords`), drawn on its laid card and its car.
  it("Coupling Rod on the front car with one other car says it swaps nothing and activates that car, and the whistle does that (ask T7-car-words)", () => {
    const r = laid(["coupling_rod", "brace"], [1, 2], 1);
    const does = "Only one other carriage, so nothing swaps. Activate carriage 2.";
    expect(r.laid).toContain(does);
    expect(r.coupled).toContain(does);
    expect(r.coupled).not.toContain("Swap two carriages");
    expect(r.cars).toEqual({ "1": r.uids[0], "2": r.uids[1] });
  });

  it("Coupling Rod between two cars names the two it swaps, and the whistle swaps them (ask T7-car-words)", () => {
    const r = laid(["brace", "coupling_rod", "headbutt"], [1, 2, 3], 2);
    expect(r.laid).toContain("Swap carriages 1 and 3. Activate both.");
    // It activates as it couples and in the pass after, and swaps the same two each time: they are back where they were.
    expect(r.swaps).toEqual([[1, 3], [1, 3]]);
    expect(r.cars).toEqual({ "1": r.uids[0], "2": r.uids[1], "3": r.uids[2] });
    // After the swap it stands between the same two flatcars, and says so.
    expect(r.coupled).toContain("Swap carriages 1 and 3. Activate both.");
  });
});

describe("the deck's count in a fight (verifier r3 finding 7)", () => {
  it("counts the deck the run keeps: the Cinders a highball throws leave it when the fight ends", () => {
    const g = structuredClone(first);
    const before = Object.keys(g.run.deck).length;
    for (let i = 0; i < 3; i++) createCard(g.run, CINDER, 0, "encounter", "start");
    const store = storeOf({ inner: g, seam: [] });
    const o = store.getSnapshot().model.obs!;
    expect(o.inner.run.deck.length).toBe(before + 3);
    const { model } = store.getSnapshot();
    const n = select(elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(RunCorner, { box: boxes[2]!.box, model, send: sendOf(store) })))), `[data-value-of="${VALUE.deck}"]`);
    expect(n.length).toBe(1);
    expect(n[0]!.text).toBe(String(before));
  });
});

// ---- T7 r1 p1's look round: the lookers' findings, each held here ------------------------------------------------

describe("a hand card pressed (T7 r1 p1, first-timer 3)", () => {
  it("is picked up by a press with one foe as with two, never a control a press ignores", () => {
    for (const [name, s] of [["one foe", firstTurn], ["two foes", twoFoes]] as const) {
      const els = elements(drawn(storeOf(s), boxes[0]!.box));
      const hand = select(els, `[data-fan="hand"]`);
      expect(hand.length, name).toBeGreaterThan(0);
      for (const h of hand) expect(h.attrs["data-control"], `${name}: ${h.attrs["aria-label"]}`).toBe("aim");
    }
  });

  it("plays a picked card with no foe to aim at by a press on the open ground, by the engine's own key", () => {
    const store0 = storeOf(firstTurn);
    const m0 = store0.getSnapshot().model as Model;
    const ground = hand0(first).find((uid) => playsOf(m0.legal, uid).some((p) => p.target === null));
    expect(ground, "the first hand holds a card with no foe to aim at").toBeDefined();
    const key = playsOf(m0.legal, ground!).find((p) => p.target === null)!.key;
    const els = elements(drawn(storeOf(firstTurn, ground!), boxes[0]!.box));
    const here = select(els, `[data-control="play-here"]`);
    expect(here.map((e) => e.attrs["data-action-key"])).toEqual([key]);
    expect(anchorsTip(here[0]!)).toBe(true);
  });

  // LN4015: "a second act on the target": the picked card says so, and nothing says it at rest. Regression (a player's look,
  // 2026-12-24): it was said over the health of the foe behind the card.
  it("says what to do next on a picked card, over no foe and no carriage, and nothing at rest", () => {
    let said = 0;
    for (const { name, box } of boxes) {
      const lines = (pick?: number): readonly El[] => elements(drawn(storeOf(firstTurn, pick ?? null), box)).filter((e) => "data-where-it-goes" in e.attrs);
      expect(lines().length, name).toBe(0);
      const model = storeOf(firstTurn).getSnapshot().model as Model, l = layoutOfModel(model, box, aspectOf)!;
      const places = placesOf(l, { name: "", lays: [] }, new Map(), () => "");
      for (const uid of hand0(first)) {
        if (playsOf(model.legal, uid).length === 0) continue;
        const now = lines(uid);
        expect(now.length, `${name}: card ${uid}`).toBeLessThanOrEqual(1);
        said += now.length;
        for (const line of now) expect(places.filter((p) => meets(p.rect, placed(line))).map((p) => p.name), `${name}: card ${uid}`).toEqual([]);
      }
    }
    expect(said).toBeGreaterThan(0);
  });
});

describe("a card dragged (T7 r1 p1, looker-screen 3)", () => {
  // The owner, 2026-12-24: "What is picked up shows every place that takes it". Over one of them the others went out.
  it("marks every place it can go for as long as it is held, and lies on the carriage it is over", () => {
    const store = storeOf(twoFoes);
    const m = store.getSnapshot().model as Model;
    const uid = hand0(boarded).find((u) => playsOf(m.legal, u).some((p) => p.target !== null) && laysOf(m.legal, u).length > 0)!;
    const held = (over: string | null) => {
      if (over !== null) {
        drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over });
        handNow.set({ uid, by: "drag", over, key: [...laysOf(m.legal, uid).map((l) => ({ at: DROP.flatcar(l.flatcar), key: l.key })), ...playsOf(m.legal, uid).map((p) => ({ at: DROP.foe(p.target!), key: p.key }))].find((w) => w.at === over)?.key ?? null, marked: [] });
      }
      try {
        const page = elements(drawn(store, boxes[0]!.box));
        const marks = page.flatMap((e) => ("data-mark" in e.attrs ? e.kids.flatMap((k) => ("data-place-mark" in k.attrs ? [{ place: e.attrs["data-mark"]!, mark: k.attrs["data-place-mark"]! }] : [])) : []));
        return { places: marks.map((x) => x.place).sort(), lit: marks.filter((x) => x.mark === "lit").map((x) => x.place), lies: page.flatMap((e) => ("data-lies" in e.attrs ? [e.attrs["data-lies"]] : [])) };
      } finally {
        drags.set(null);
        handNow.set(null);
      }
    };
    const lay = laysOf(m.legal, uid)[0]!.flatcar;
    const foe = playsOf(m.legal, uid).find((p) => p.target !== null)!.target!;
    const places = [...laysOf(m.legal, uid).map((l) => DROP.flatcar(l.flatcar)), ...playsOf(m.legal, uid).map((p) => DROP.foe(p.target!))].sort();
    expect(held(DROP.flatcar(lay))).toEqual({ places, lit: [DROP.flatcar(lay)], lies: [String(lay)] });
    expect(held(DROP.foe(foe))).toEqual({ places, lit: [DROP.foe(foe)], lies: [] });
    expect(held(DROP.stage)).toEqual({ places, lit: [], lies: [] });
    expect(held(null)).toEqual({ places: [], lit: [], lies: [] });
  });
});

describe("a carriage that sits out (T7 r1 p1, looker-screen 6, first-timer 7)", () => {
  /** The next turn after a whistle that coupled one card on flatcar 1, with Drag 2 on the train. */
  const oneCar = (() => {
    const g = structuredClone(took(laidOne.inner, END));
    trainOf(g)!.drag = 2;
    return g;
  })();

  it("stops the one carriage on carriage 1 under Drag 2, as the Drag's words say: coupled carriages, counted from the back", () => {
    const o = look({ inner: oneCar, seam: [] });
    expect(o.fight!.train.flatcars.find((f) => f.flatcar === 1)!.sits).not.toBeNull();
    expect(DRAG_LINE).toMatch(/coupled carriages, counted from the back/);
    expect(DRAG_LINE).not.toMatch(/rearmost/);
  });

  it("is drawn in the dark on the train, not only on its chip, by the stage's own figure, so the shade rides with it", () => {
    const store = storeOf({ inner: oneCar, seam: [] });
    const marked = elements(drawn(store, boxes[0]!.box)).filter((e) => "data-sits-out" in e.attrs);
    expect(marked.map((e) => e.attrs["data-sits-out"])).toEqual(["1"]);
    expect(elements(drawn(storeOf(firstTurn), boxes[0]!.box)).filter((e) => "data-sits-out" in e.attrs)).toEqual([]);
    const dark = (m: Model) => sceneOf(m, boxes[0]!.box, aspectOf)!.figures.filter((f) => (f.value ?? 1) < 1).map((f) => f.id);
    expect(dark(store.getSnapshot().model as Model)).toEqual([FIG.car(1)]);
    expect(dark(storeOf(firstTurn).getSnapshot().model as Model)).toEqual([]);
  });

  // Regression (a stranger's look, 2026-12-24): Dead Ringers, last on the train, went dark under Drag, while the Cinders it has
  // work went on hitting each turn.
  it("keeps its light where sitting out stops nothing of what it does, under the Drag's own sign", () => {
    const g = structuredClone(oneCar);
    (g.run.deck as Record<number, { card: unknown }>)[a!]!.card = card("dead_ringers");
    const store = storeOf({ inner: g, seam: [] });
    const page = drawn(store, boxes[0]!.box);
    expect([page.includes('data-held-back="drag now"'), page.includes("data-sits-out")]).toEqual([true, false]);
    expect(sceneOf(store.getSnapshot().model as Model, boxes[0]!.box, aspectOf)!.figures.filter((f) => (f.value ?? 1) < 1)).toEqual([]);
  });
});

describe("HIGHBALL (T7 r1 p1, looker-rules 8, looker-screen 10)", () => {
  it("says its word at rest beside its cost", () => {
    const store = storeOf(firstTurn);
    const hb = select(elements(drawn(store, boxes[0]!.box)), `[data-control="${CONTROL.highball}"]`);
    expect(hb.length).toBe(1);
    expect(hb[0]!.text).toContain("HIGHBALL");
  });

  it("waits for the turn it is for: the page shows it only once the replay has folded in the engine's newest turn", () => {
    const m = storeOf(firstTurn).getSnapshot().model as Model;
    expect(onNewestTurn(m)).toBe(true);
    const enc = m.view!.inner.encounter!;
    const behind = { ...m, view: { ...m.view!, inner: { ...m.view!.inner, encounter: { ...enc, turn: enc.turn - 1 } } } } as Model;
    expect(onNewestTurn(behind)).toBe(false);
  });
});

describe("the stage's foes face the train (T7 r1 p1, looker-screen 2)", () => {
  it("steps a foe ahead toward the engine it strikes, never out of the stage", () => {
    for (const { name, box } of boxes) {
      const input = { flatcars: 3, cars: {}, foes: [{ uid: 1, kind: "yard_bull", place: { at: "ahead" } as const }] };
      const l = trainLayout(box, input, aspectOf);
      const d = new Director({ poses: stage.poses, looks: stage.looks, pictured: (k, p) => art.figure(k, p) !== null });
      d.level = "lively";
      const all = figuresOf(l, input.foes);
      d.place({ rect: l.stage, backdrop: "bg/low_country/line", figures: all, acting: null, bandTop: l.bandTop }, 0);
      const bull = FIG.foe(1);
      const T = 1000;
      d.beat({ beat: "attack", who: bull, at: [FIG.engine], hits: 1, swing: "blow", weight: "medium" }, T, 700);
      const rest = l.foes[0]!.feet.x;
      let least = Infinity;
      let most = -Infinity;
      for (let t = T; t <= T + 700; t += 10) {
        const s = d.sampleOf(d.rigs.get(bull)!, t, { now: t, reduced: false, idles: false, level: "lively", scale: box.size.w / 1440 });
        least = Math.min(least, s.x);
        most = Math.max(most, s.x);
      }
      expect(most, `${name}: he steps toward the engine`).toBeGreaterThan(rest + 10);
      expect(least - l.foes[0]!.box.w / 2, `${name}: he never leaves the stage`).toBeGreaterThan(-l.foes[0]!.box.w * 0.25);
    }
  });
});

describe("HARD's words (T7 r1 p1, looker-rules 7)", () => {
  // Regression (a stranger's look, 2026-12-24): "an Ear Tag card" did not tell him whether it helps him or not.
  it("say what the card Hard puts in the deck does, as its face and the deck's count show it", () => {
    const line = hardLine(game.content.economy, true);
    expect(line).toBe("Harder fights, less healing, and a card in your deck that does nothing.");
    expect(cardWords(game, game.content.cards[game.content.hardJunk]!, 0)).toContain("it does nothing");
    const deckOf = (d: "regular" | "hard") => observe(game, newRun(game, { seed: seed(7), difficulty: d })).run.deck;
    expect(deckOf("hard").length - deckOf("regular").length).toBe(1);
    expect(deckOf("hard").some((c) => (c.card as string) === game.content.hardJunk)).toBe(true);
    expect((client2.words as { hard?: string }).hard).toBe(line);
  });
});

describe("a junk card coupled on (T7 r1 p1, looker-screen 4)", () => {
  it("draws its load on its bare carriage while its carriage has no picture, and no load on a carriage painted whole", () => {
    const g = structuredClone(first);
    const cinder = createCard(g.run, CINDER, 0, "encounter", "start") as unknown as number;
    trainOf(g)!.cars["1"] = cinder as never;
    const [x] = hand0(first);
    (trainOf(g)!.cars as Record<string, number>)["2"] = x!;
    const els = elements(drawn(storeOf({ inner: g, seam: [] }), boxes[0]!.box));
    const loads = els.filter((e) => "data-car-load" in e.attrs).map((e) => e.attrs["data-car-load"]);
    expect(hasOwnCar("cinder")).toBe(false);
    expect(loads).toEqual(["1"]);
    // Regression (a player's look, 2026-12-24): pointed at, a boxcar's crate said nothing; its wheels did.
    const [crate, said] = [`[data-car-load="1"]`, `[data-carriage-said="1"]`].map((q) => boxOf(`"${select(els, q)[0]!.attrs["style"]}`));
    expect([said!.x <= crate!.x, said!.y <= crate!.y, said!.x + said!.w >= crate!.x + crate!.w, said!.y + said!.h >= crate!.y + crate!.h]).toEqual([true, true, true, true]);
  });
});

// T7 r2 looker-screen 4: with Names on, "DISCARD PILE" ran under the first hand card at 1024 by 768.
describe("the piles' names with Names on", () => {
  it("names each pile in one word, its tooltip keeping the whole name", () => {
    const store = storeOf(coupledAndLaid);
    store.setSettings({ labels: true });
    store.settleNow();
    const html = drawn(store, boxes.find((b) => b.name === "1024x768")!.box);
    const names = [...html.matchAll(/data-label-of="(draw|discard)"[^>]*>([^<]*)</g)].map((m) => m[2]);
    expect(names).toEqual(["Draw", "Discard"]);
    expect(html).toContain('data-tip="Discard pile"');
  });
});

// T7 r2 looker-screen 5: at 0 energy every hand card kept its frame, picture and words at full strength; only the cost
// disc's ring turned dashed and the tooltip said it could not be played.
describe("a hand card that can be neither played nor laid", () => {
  it("wears its cost as a dim ring, and a card that can be played as a lemon disc", () => {
    const broke = structuredClone(first);
    if (broke.screen.screen !== "encounter") throw new Error("no fight");
    broke.screen.enc.player.energy = 0;
    const box = boxes.find((b) => b.name === "1440x900")!.box;
    const none = drawn(storeOf({ inner: broke, seam: [] }), box);
    const cant = (none.match(/data-cant="true"/g) ?? []).length;
    expect(cant).toBeGreaterThan(0);
    expect((none.match(/data-price="no"/g) ?? []).length).toBe(cant);
    const some = drawn(storeOf(firstTurn), box);
    expect(some).not.toContain('data-price="no"');
    expect(some).toContain('data-price="can"');
  });

  // Regression (filmed, 2026-12-23): the hand went into the shade as the turn ended, and each card flew to the pile, and the
  // next hand out of it, at full light: the shade lay on the hand, and what flies is a copy of the ticket alone.
  it("wears the shade itself while the turn is not hers, so that its copy flies in it", () => {
    for (const { name, box } of boxes) {
      const tickets = (behind: number) => {
        const store = storeOf(firstTurn);
        const m = store.getSnapshot().model as Model;
        const enc = m.view!.inner.encounter!;
        const model = { ...m, view: { ...m.view!, inner: { ...m.view!.inner, encounter: { ...enc, turn: enc.turn - behind } } } } as Model;
        const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model, send: sendOf(store) })));
        return { all: (html.match(/data-ticket=/g) ?? []).length, rest: (html.match(/data-ticket="[a-z]+"[^>]* data-rest=/g) ?? []).length, prices: new Set([...html.matchAll(/data-price="([a-z]+)"/g)].map((x) => x[1])) };
      };
      const [hers, theirs] = [tickets(0), tickets(1)];
      expect(hers.all, name).toBeGreaterThan(0);
      expect(hers.rest, name).toBe(0);
      expect(hers.prices.has("rest"), name).toBe(false);
      expect(theirs.rest, name).toBe(theirs.all);
      expect([...theirs.prices], name).toEqual(["rest"]);
    }
  });
});

// T7 r2 first-timer 14: a coupled car's flatcar number sat in the round disc a card's cost wears, and read as the cost.
describe("a carriage's carriage number", () => {
  it("stands on a square plate, never in a round disc", () => {
    const html = drawn(storeOf(coupledAndLaid), boxes.find((b) => b.name === "1440x900")!.box);
    const numbers = [...html.matchAll(/<span[^>]*data-flatcar-number="(\d+)"[^>]*>/g)];
    expect(numbers.length).toBeGreaterThan(0);
    for (const n of numbers) expect(n[0]).not.toContain("border-radius:50%");
  });
});

// Regression (a look at films, 2026-12-24): the bowl of Handful of Coal tipped at work, and its fire was behind its own card.
describe("the small card over a carriage", () => {
  it("stands higher while the stage draws its carriage at work, where that picture is the taller one, and at its place again after", () => {
    const g = structuredClone(whistled), deck = g.run.deck as unknown as Record<string, { card: unknown }>;
    for (const [uid, kind] of [[a!, "handful_of_coal"], [b!, "rivet_gun"]] as const) deck[String(uid)]!.card = card(kind);
    const store = storeOf({ inner: g, seam: [] }), box = boxes.find((x) => x.name === "1440x900")!.box;
    const up = (): string[] => [...drawn(store, box).matchAll(/<span[^>]*data-clears=""[^>]*translateY\((-?[\d.]+)px\)[^>]*>.*?data-flatcar-number="(\d+)"/g)].map((m) => `${m[2]}: ${Number(m[1]) < -15 ? "up" : m[1]}`);
    expect(up()).toEqual([]);
    for (const n of [1, 2]) drawnIn(FIG.car(n), "attack");
    expect(up()).toEqual(["1: up"]);
    for (const n of [1, 2]) drawnIn(FIG.car(n), "idle");
    expect(up()).toEqual([]);
  });
});

// LN405 (T7 r1's open defect): two replays of one card play drew different pictures from frame 8 (pnpm gfx:input
// stage-contract.spec). The T7 r2 fixer's probe found 6 pixels, the rounded corners of the struck foe's health bar, 4
// levels apart: its plate was lifted onto a layer of its own in one replay and not the other. Every plate now stands on
// its own layer for good, and the probe's two replays draw the same at every frame.
describe("every plate of a fight", () => {
  it("stands on a layer of its own, so a replay paints it the same as the first play", () => {
    for (const s of [firstTurn, twoFoes]) {
      const html = drawn(storeOf(s), boxes.find((b) => b.name === "1440x900")!.box);
      const plates = [...html.matchAll(/<div[^>]*data-plate-of="[^"]*"[^>]*>/g)].map((m) => m[0]);
      expect(plates.length).toBeGreaterThan(1);
      for (const p of plates) expect(p).toContain("will-change:opacity");
    }
  });
});
