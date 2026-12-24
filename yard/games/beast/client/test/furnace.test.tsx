// The Doorman's furnace on the fight's page (furnace.tsx; mechanics/cage/foes/gate_fire.ts): the card that burns as the
// turn ends is in the burning man's hand before the press, the one a held card would put there too, and the door is shut
// once the Doorman is. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/furnace.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { edit, read } from "../../test/helpers/cage-fixture.ts";
import { GATES } from "../../content/act3/index.ts";
import { ACT_THREE_THINGS } from "../../content/act3/things.ts";
import { game as pack } from "../../content/index.ts";
import { TheFurnace } from "../furnace.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import type { FightLayout } from "../table.tsx";
import { cageOf, furnaceNow, layoutOf } from "../table.tsx";
import { ARCH, HAND, holdsFire, throwsFire } from "../skin/fire-now.ts";
import { makeFireThrown } from "../skin/fire-throw.ts";
import { makeFire } from "../skin/scp_457.ts";

const HIT = ACT_THREE_THINGS.gate_fire.moves[1]!.hit;
const deck = ["duck", "duck", "hello", "hello", "surprise"].map((k) => ({ card: `beast_${k}`, upgraded: false, tier: 0 as const }));
/** Whoever is out runs in, with bars enough, and the door shuts on them. */
const shutIn = (s: GameState): GameState => {
  const full = edit(s, (es, cage) => {
    for (const e of es.enc.enemies) {
      e.hp = 0;
      if (!cage.inCage.includes(e.uid)) cage.inCage.push(e.uid);
    }
    cage.bars = 400;
    es.run.hp = es.run.maxHp;
  }, pack);
  const r = step(pack, full, { t: "endTurn", payload: "press" }, { events: false });
  if (!r.ok) throw new Error("refused");
  return r.state;
};
/** The turn after his first form is shut in: he is back, with the furnace. */
const back = shutIn(encounterState(pack, { caseId: GATES.fire, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 } as never, 1));
const hand = (s: GameState) => read(s, pack).enc.piles.hand.map((c) => ({ uid: c.uid as unknown as number, card: String((s as never as { run: { deck: Record<string, { card: string }> } }).run.deck[c.uid]!.card) }));
const played = (s: GameState, uid: number): GameState => {
  const a = legalActions(pack, s).find((l) => l.action.t === "play" && (l.action.card as unknown as number) === uid)!;
  const r = step(pack, s, a.action, { events: false });
  if (!r.ok) throw new Error("refused");
  return r.state;
};

const SIZES = [[1728, 934], [844, 390]] as const;
function storeOf(s: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  return store;
}
function shown(s: GameState, held: number | null, [w, h]: readonly [number, number]): { readonly html: string; readonly l: FightLayout } {
  const store = storeOf(s);
  if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: held } });
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return { html: renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box }))), l: layoutOf(store.getSnapshot().model, b.box) as FightLayout };
}
const lit = (html: string): readonly string[] => /data-burns="(\d+)" data-burns-n="(\d+)"( data-preview)?/.exec(html)?.slice(1) ?? [];

describe("the Doorman's furnace", () => {
  it.each(SIZES)("holds up the card that burns, and hangs what he hits for over its arch, at %i by %i", (...size) => {
    const hello = hand(back).find((c) => c.card === "beast_hello")!, duck = hand(back).find((c) => c.card === "beast_duck")!;
    // None played: the biggest number of the hand. One held: that one, before it is played.
    expect(lit(shown(back, null, size).html).slice(0, 2)).toEqual([String(hand(back).find((c) => c.card === "beast_surprise")!.uid), "6"]);
    expect(lit(shown(back, hello.uid, size).html)).toEqual([String(hello.uid), "4", " data-preview"]);
    const now = played(back, hello.uid);
    expect(lit(shown(now, null, size).html)).toEqual([String(hello.uid), "4", undefined]);
    expect(lit(shown(now, duck.uid, size).html)).toEqual([String(duck.uid), "5", " data-preview"]);
    const { html, l } = shown(now, null, size);
    expect(html).toContain(`data-region="furnace" data-shut="false" data-fed="0"`);
    expect(html).toContain(String(HIT + 4));
    const him = l.things.find((t) => t.stand === "loose")!, arch = l.furnace!;
    expect(arch.x).toBeGreaterThanOrEqual(l.cage.x + l.cage.w);
    expect(him.box.x).toBeGreaterThanOrEqual(arch.x + arch.w);
    expect(him.box.x + him.box.w).toBeLessThanOrEqual(l.window.x + l.window.w);
    if (size[0] > 1000) expect(l.stands.get(him.figure)!.intent).toMatchObject({ x: arch.x + arch.w / 2 });
  });

  // On a phone the card stood whole in his hand after it had burned, until the next one was lit (seen on film, 2026-12-24).
  it("has the flame alone in his hand once the card has burned", () => {
    const store = storeOf(played(back, hand(back).find((c) => c.card === "beast_hello")!.uid)), { model } = store.getSnapshot(), uid = hand(back).find((c) => c.card === "beast_hello")!.uid;
    const drawn = (exhausted: readonly number[], strikes?: string): string => {
      const now = [{ kind: "feeds", foe: 1, on: { card: uid }, n: 2 }] as unknown as Parameters<typeof TheFurnace>[0]["now"];
      const furnace = createElement(TheFurnace, { m: { ...model, told: strikes === undefined ? null : { ran: [], burst: false, strikes }, view: { ...model.view, encounter: { ...model.view!.encounter, exhausted } } } as unknown as typeof model, at: { x: 0, y: 0, w: 234, h: 300 }, cage: cageOf(model.obs!), now, then: [], played: [uid], small: () => ({ name: "Hello, Everybody!", w: 40, h: 55, drawn: createElement("i", null, "its face") }), u: 1 });
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, furnace));
    };
    expect(drawn([])).toContain("its face");
    expect(lit(drawn([uid]))).toEqual([String(uid), "2", undefined]);
    expect(drawn([uid])).not.toContain("its face");
    // Regression (filmed, 2026-12-24): as he struck, the card stood in the flame whole again for one picture.
    expect(drawn([], thingFigure(furnaceNow(model)!.of!))).not.toContain("its face");
  });

  it.each(SIZES)("shuts as he is shut in, at %i by %i, and stands in no other fight of his", (...size) => {
    const html = shown(shutIn(back), null, size).html;
    expect(html).toContain('data-region="furnace" data-shut="true"');
    expect(lit(html)).toEqual([]);
    const unlocked = shutIn(encounterState(pack, { caseId: GATES.queue, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 } as never, 1));
    expect(shown(unlocked, null, size).html).not.toContain('data-region="furnace"');
  });
});

// The page lays the card on his fingers, and the figure they belong to is drawn on the stage under it.
describe("SCP-457's raised hand", () => {
  it.each([0, 0.1, 0.5, 1])("has its two fingertips where the page's card stands, with %f of the arch burned", (fed) => {
    const fire = makeFire("fire", () => ({ fed, strikes: null, shut: false, opens: false }));
    fire.root.scale.setScalar(ARCH.h * 0.92);
    fire.root.updateMatrixWorld(true);
    const tips = new THREE.Box3().setFromObject(fire.root.getObjectByName("up")!, true), foot = -0.53 * ARCH.h;
    expect(tips.max.y - foot).toBeCloseTo((1 - HAND.y) * ARCH.h, 0);
    expect(tips.min.x).toBeLessThan((HAND.x - 0.5) * ARCH.w);
    expect(tips.max.x).toBeGreaterThan((HAND.x - 0.5) * ARCH.w);
  });
});

// Regression (filmed, 2026-12-24): he leaned out with an empty hand and the Beast was struck across the whole yard by nothing.
describe("the fire he throws", () => {
  const from = [1.2, 0.3] as const, to = [-2.4, 0.1] as const;
  const shot = (n: number, ms: number) => ({ art: "", tall: 2, from: [3, 0] as const, to, ms, flight: 270, lasts: 530, sent: { what: throwsFire(n), ground: [-2, -2] as const } });
  const drawn = (n: number, ms: number | null) => {
    const thrown = makeFireThrown(), it = thrown.root.getObjectByName("fire")!;
    const seen = (at: number | null) => {
      thrown.draw(at === null ? [] : [shot(n, at)]);
      return { there: thrown.root.visible, x: it.position.x, y: it.position.y, size: it.scale.x };
    };
    holdsFire({ x: from[0], y: from[1], lit: 1, n, time: 1 });
    const held = seen(null), leaves = seen(0);
    return { held, leaves, then: seen(ms), after: seen(null) };
  };
  it("stands in his hand, leaves it, is on the Beast at the blow, and is not in the hand again", () => {
    const { held, leaves, then, after } = drawn(33, 270);
    expect(held.there).toBe(true);
    expect(held.x).toBe(from[0]);
    expect([leaves.x, leaves.y]).toEqual([...from]);
    expect(then.x).toBeCloseTo(to[0]);
    expect(then.y).toBeCloseTo(to[1]);
    expect(after.there).toBe(false);
    holdsFire(null);
  });
  it("is as big as its number", () => {
    const sizes = [5, 13, 33, 116].map((n) => drawn(n, 100).then.size);
    expect([...sizes].sort((a, b) => a - b)).toEqual(sizes);
    expect(sizes[3]! / sizes[1]!).toBeGreaterThan(2.5);
    holdsFire(null);
  });
});
