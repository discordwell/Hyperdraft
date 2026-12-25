// The Doorman at the Chains on the page (2026-12-24): what each end of the turn says of SCP-2317 is what the press then does,
// and it stands in the cage and nowhere in the row (client/chained.tsx, client/turn.tsx `offerOf`).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Delivered, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { cageIn, edit, putIn, read } from "../../test/helpers/cage-fixture.ts";
import { GATES } from "../../content/act3/index.ts";
import { game as pack } from "../../content/index.ts";
import { CHAINS, LOCK } from "../../mechanics/cage/foes/scp_2317.ts";
import { costTip, endLine } from "../cage.tsx";
import { PICTURES, chainedIn, chainedNow, huge, lockHangs } from "../chained.tsx";
import { cageNow } from "../fight.tsx";
import client from "../index.tsx";
import { CAGE_THINGS } from "../skin/chain_things.ts";
import { makeCast } from "../skin/cast.ts";
import { HIGH, WAY, chainsAre } from "../skin/chains-now.ts";
import { gloss } from "../skin/kit.ts";
import { type LockAt, THROW, fromHim, handAt, lockAt } from "../skin/lock-throw.ts";
import { makeFist, makeGiant } from "../skin/scp_2317.ts";
import type { CagedScene } from "../skin/theatre.tsx";
import { buildTrophy } from "../skin/trophies.ts";
import type { BeastEvent, EndOffer, Model, Shape } from "../shape.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";
import type { FightLayout } from "../table.tsx";
import { intentOf, layoutOf, sceneOf, strikesNow } from "../table.tsx";
import { BAR_H } from "../phone/rect.tsx";
import { turnOf } from "../turn.tsx";

const deck = Array.from({ length: 6 }, () => ({ card: "beast_duck", upgraded: false, tier: 0 as const }));
type Setup = { readonly block?: number; readonly bars?: number; readonly hp?: number; readonly him?: true | undefined; readonly off?: number };
const given = (s: GameState, x: Setup): GameState =>
  edit(s, (es, cage) => {
    es.run.hp = x.hp ?? es.run.maxHp;
    es.enc.player.block = x.block ?? 0;
    if (x.him === true) putIn(es, cage, es.enc.enemies[0]!.uid);
    cage.bars = x.bars ?? 0;
    if (x.off !== undefined) cage.foes![String(es.enc.enemies[1]!.uid)]!.chains = { ...CHAINS, off: x.off };
  }, pack);
const end = (s: GameState, payload = "press"): GameState => {
  const r = step(pack, s, { t: "endTurn", payload }, { events: false });
  if (!r.ok) throw new Error("refused");
  return r.state;
};
const first = encounterState(pack, { caseId: GATES.chains, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 } as never, 1);
/** The first turn of his second form, on which he winds up, and the one after it, on which he hits. */
const calm = end(given(first, { him: true, bars: 200 }));
const hits = end(given(calm, { block: 300, bars: 60 }));

const { of, each } = CHAINS;
const SCENES: readonly (readonly [string, Setup])[] = [
  ["the bars hold", { off: 3, bars: 14 }],
  ["just enough", { off: 3, bars: 9 }],
  ["too few", { off: 3, bars: 5 }],
  ["too few, and Block", { off: 3, bars: 5, block: 3 }],
  ["none", { off: 2 }],
  ["all its chains off", { off: of, bars: 2 }],
  ["him in there too, and too few", { off: 3, bars: 5, him: true }],
  ["him in there too, and enough", { off: 2, bars: 90, him: true }],
];

const box = (w: number, h: number) => {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
const opened = (s: GameState): Store<Shape> => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  return store;
};
const page = (s: GameState, w: number, h: number): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: opened(s) as unknown as Store<GameShape> }, createElement(Page, { box: box(w, h) })));

describe("an end of the turn with SCP-2317 in the cage", () => {
  const ends = SCENES.flatMap(([name, x]) => ([["he winds up", calm], ["he hits", hits]] as const).map(([when, s]) => [`${name}, ${when}`, given(s, x)] as const));
  it.each(ends)("says what the press then does: %s", (_, s) => {
    for (const o of turnOf(pack, s)!.ends) {
      const then = end(s, o.payload);
      expect([o.payload, o.costs]).toEqual([o.payload, s.run.hp - then.run.hp]);
      if (o.does !== "shut") expect([o.payload, o.barsLeft]).toEqual([o.payload, cageIn(then, pack).bars]);
      if (o.does === "holds") expect(o.stays!.breaks).toBe(cageIn(s, pack).bars - o.barsLeft);
      // The chain the turn starts with, and the one it tears off.
      const off = (x: GameState): number => (read(x, pack).enc.enemies.length < 2 ? 0 : cageIn(x, pack).foes![String(read(x, pack).enc.enemies[1]!.uid)]!.chains!.off);
      if (o.does !== "shut") expect(off(then)).toBe(Math.min(of, off(s) + 1 + Number(o.stays!.loosens)));
      // No number of his health is said twice.
      for (const words of [endLine(o), costTip(o).line]) expect(words.split("hits you").length + words.split("hit you").length - 2, words).toBeLessThanOrEqual(1);
    }
  });

  it("tells who comes through the bars, and that the last door ends it", () => {
    const press = (x: Setup): EndOffer => turnOf(pack, given(calm, x))!.ends.find((o) => o.payload === "press")!;
    expect(endLine(press({ off: 3, bars: 14 }))).toContain("SCP-2317 stays in and breaks 9 bars. 5 bars stay up.");
    expect(endLine(press({ off: 3, bars: 5 }))).toBe(`SCP-2317 breaks 5 bars and tears off one more chain. With it, they hit you for ${9 + LOCK.hard}: the bars take 5, and ${4 + LOCK.hard} reaches you.`);
    expect(endLine(press({ off: of, bars: 5 }))).not.toContain("chain");
    expect(endLine(press({ off: 2, bars: 90, him: true }))).toBe("The door shuts on one. SCP-2317 goes back behind his door.");
  });
});

const flat = (log: readonly unknown[]): readonly BeastEvent[] => log.flatMap((x) => ((x as { children?: readonly unknown[] }).children !== undefined ? flat((x as { children: readonly unknown[] }).children) : [x as BeastEvent]));

describe("SCP-2317 on the page", () => {
  it.each([["a desk", 1728, 934], ["a phone", 844, 390], ["the smallest phone", 667, 331]] as const)("stands in the cage and nowhere in the row, with the next chain's number on its lock, on %s", (_, w, h) => {
    for (const off of [1, 4, of]) {
      const s = given(calm, { off, bars: 14 }), huge = read(s, pack).enc.enemies[1]!.uid as number;
      const l = layoutOf(opened(s).getSnapshot().model, box(w, h)) as FightLayout;
      expect([l.things.some((t) => t.uid === huge), l.stands.has(thingFigure(huge)), l.lines.has(huge)]).toEqual([false, false, false]);
      const markup = page(s, w, h);
      expect(markup).toContain("data-chained-body");
      expect(markup).toContain(`data-chains="${of - off}"`);
      expect(markup.split('data-lock="off"').length - 1).toBe(off);
      expect(/data-next-chain="(\d+)"/.exec(markup)?.[1]).toBe(off === of ? undefined : String(each));
      expect(markup).not.toContain(`data-plate-of="${thingFigure(huge)}"`);
      // What the cage pays hangs on the foot rail, on the plate's top edge and far under the locks.
      const slips = /data-cage-slips="" style="([^"]*)"/.exec(markup)![1]!, over = Number(/bottom:calc\(100% \+ ([\d.]+)px\)/.exec(slips)?.[1]);
      expect(l.plate.y - over, slips).toBeGreaterThan(l.cage.y + 0.9 * l.cage.h);
      expect(markup.indexOf('data-cage-slips=""')).toBeGreaterThan(markup.indexOf('data-region="cage"'));
    }
  });

  // Its locks, its chains and its fingers lie over a figure drawn elsewhere, in the same measure.
  it("has every picture fixed to the cage as wide as it is laid", () => {
    const seen = Object.keys(CAGE_THINGS).map((name) => {
      const it = buildTrophy(name, gloss().material)!;
      it.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(it, true), size = box.getSize(new THREE.Vector3());
      return [name, Math.round(Math.max(size.x, size.y) * 1.02), Math.round(box.getCenter(new THREE.Vector3()).y)];
    });
    expect(seen).toEqual(Object.entries(PICTURES).map(([name, x]) => [name, Math.round(x.side), Math.round(x.over)]));
  });

  it.each([["a desk", 1728, 934], ["a laptop", 1280, 720], ["a phone", 844, 390], ["the smallest phone", 667, 331]] as const)("stands on the floor of the cage and under the top of the picture, with every chain off too, on %s", (_, w, h) => {
    for (const off of [0, 1, 4, of]) for (const strains of [false, true]) for (const him of [undefined, true] as const) {
      const { model } = opened(given(calm, { off, bars: 14, him })).getSnapshot(), l = layoutOf(model, box(w, h)) as FightLayout, x = chainedIn(model.obs!.turn!.cage)!;
      const { it: figure, chains } = huge(x, l.cage, "phone" in l ? BAR_H : l.stage.y, { strains, beside: him === true }, l.stage), size = figure.height * WAY;
      expect(figure.feet.y + l.stage.y).toBeCloseTo(l.cage.y + l.cage.h);
      const giant = makeGiant(figure.art, () => chains);
      giant.root.scale.setScalar(size);
      giant.root.updateMatrixWorld(true);
      const top = figure.feet.y - 0.53 * figure.height - new THREE.Box3().setFromObject(giant.root, true).max.y;
      expect(top, `${off} off`).toBeGreaterThanOrEqual("phone" in l ? BAR_H - l.stage.y - 1 : -1);
      // Over a cage as high as the Doorman in it, it bows its head.
      expect(chains.bows, `${off} off`).toBe(him === true && off >= 4);
      expect(chains.rise * (figure.height / HIGH)).toBeGreaterThan(0.2 * l.cage.h);
    }
  });

  it("reaches out over him from between its bars as it hits, and has no hand out otherwise", () => {
    const { model } = opened(given(calm, { off: 3, bars: 5 })).getSnapshot(), l = layoutOf(model, box(1728, 934)) as FightLayout, x = chainedIn(model.obs!.turn!.cage)!;
    const at = (does: "pushes" | "hits" | null) => {
      const { hand, chains } = huge(does === null ? x : { ...x, heaves: { does, at: 0 } }, l.cage, l.stage.y, { strains: false, beside: false }, l.stage), fist = makeFist(hand.art, () => chains), size = hand.height * WAY;
      const gone = fist.animate(0, 0, 0);
      fist.root.scale.setScalar(size);
      fist.root.updateMatrixWorld(true);
      return { gone, seen: fist.root.children[0]!.visible, box: new THREE.Box3().setFromObject(fist.root, true), middle: hand.feet.y - 0.53 * hand.height, x: hand.feet.x };
    };
    expect([at(null), at("pushes")].map((s) => [s.gone, s.seen])).toEqual([[undefined, false], [undefined, false]]);
    const hits = at("hits"), left = hits.x + hits.box.min.x, foot = hits.middle - hits.box.min.y, cage = l.cage.x - l.stage.x;
    expect([hits.seen, hits.gone !== undefined && hits.gone[0] < -0.5]).toEqual([true, true]);
    expect(left).toBeLessThan(cage - 0.3 * l.cage.w);
    expect(left).toBeGreaterThan(0);
    expect(foot).toBeLessThan(l.cage.y + l.cage.h - l.stage.y + 1);
  });

  // Each chain falls, and it comes up, as that is told, not all at once when the turn is over.
  it("pushes or comes through and loses each chain as the replay tells it, comes in with all of them, and goes back down as the last door shuts", () => {
    const e = client.engine;
    const seen = (s: GameState): { readonly it: readonly string[]; readonly plate: readonly string[] } => {
      const r = e.step(s as Shape["state"], "endTurn:press" as never);
      if (!r.ok) throw new Error(r.reason);
      const [shown, obs] = [e.observe(s as Shape["state"]), e.observe(r.state)];
      let told: Model["told"] = null;
      const out: string[] = [], plate: string[] = [];
      for (const x of flat(e.shown(r.log, shown, obs))) {
        told = toldAfter(told, { cue: { t: "event", event: x, within: [] } as unknown as Delivered<BeastEvent>["cue"], at: out.length });
        const it = chainedNow({ obs, shown, told }, (shown.turn?.cage.things.some((t) => t.foe?.chains !== undefined) ? shown : obs).turn?.cage ?? null);
        out.push(it === null ? "none" : it.goes === true ? "goes" : `${it.foe.chains.off}${it.heaves === undefined ? "" : ` ${it.heaves.does}`}`);
        const cage = cageNow({ obs, shown, told, view: null } as unknown as Model);
        plate.push(`${cage?.bars} / ${cage?.push}`);
      }
      const turns = (xs: readonly string[]): readonly string[] => xs.filter((x, i) => x !== xs[i - 1]);
      return { it: turns(out), plate: turns(plate) };
    };
    const held = seen(given(calm, { off: 3, bars: 14 })), short = seen(given(calm, { off: 3, bars: 5 }));
    expect(seen(given(first, { him: true, bars: 200 })).it).toEqual(["0", "1"]);
    expect(held.it).toEqual(["3 pushes", "4"]);
    expect(short.it).toEqual(["3 hits", "4", "5"]);
    expect(seen(given(calm, { off: 2, bars: 90, him: true })).it).toEqual(["goes"]);
    // Regression (seen on film, 2026-12-24): the bars it broke stood until the replay was over, two seconds after its push.
    expect(held.plate).toEqual(["5 / 9", "5 / 12"]);
    expect(short.plate).toEqual(["5 / 9", "0 / 9", "0 / 12", "0 / 15"]);
  });

  // Regression (filmed, 2026-12-24): its fingers and its locks held an empty cage for two and a half seconds, until the turn was over.
  it("stands on the stage from the moment its locks are on the page's cage", () => {
    vi.stubGlobal("WebGL2RenderingContext", class {});
    vi.stubGlobal("location", { search: "" });
    const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer as never });
    store.loadFixture(given(first, { him: true, bars: 200 }) as Shape["state"]);
    store.settleNow();
    store.send({ kind: "act", key: "endTurn:press" as never });
    const seen = new Set<string>();
    for (let t = 0; t < 14000; t += 40) {
      clock.advance(40);
      const m = store.getSnapshot().model as Model;
      seen.add(`${chainedIn(cageNow(m)) === null ? "no locks" : "locks"}, ${(sceneOf(m, box(1440, 900)) as CagedScene).chains === undefined ? "nobody" : "it"}`);
    }
    vi.unstubAllGlobals();
    expect([...seen]).toEqual(["no locks, nobody", "locks, it"]);
  });
});

// 2026-12-24, as asked: on the turns he winds up he throws the lock that has just sprung open.
describe("the lock the Doorman throws", () => {
  const doorman = (s: GameState) => opened(s).getSnapshot().model.obs!;
  const his = (s: GameState) => {
    const { screen } = doorman(s);
    if (screen.view !== "encounter") throw new Error("no fight");
    return screen.enemies[0]!;
  };

  it("is a fist with its number over him before the hollow one of the next turn, and a hit of this turn's", () => {
    const [winds, blow] = [his(calm), his(hits)];
    const chips = (x: typeof winds) => intentOf(x)!.chips.map((c) => [c.glyph, c.n, c.later === true]);
    expect(chips(winds)).toEqual([["hit", LOCK.hard, false], ["winds", 20, true]]);
    expect(chips(blow)[0]).toEqual(["hit", 20, false]);
    expect(intentOf(winds)!.chips[0]!.tip).toBe(`The First Lock: throws a lock at you for ${LOCK.hard}.`);
    expect([winds, blow].map((x) => strikesNow(x.intent))).toEqual([true, true]);
  });

  it("is off the rail from when it is thrown, lies on the floor until the next turn begins, and is gone from the rail for good", () => {
    const e = client.engine, s = given(calm, { bars: 200 }), r = e.step(s as Shape["state"], "endTurn:press" as never);
    if (!r.ok) throw new Error(r.reason);
    const [shown, obs] = [e.observe(s as Shape["state"]), e.observe(r.state)];
    let told: Model["told"] = null, at = 0;
    const seen = flat(e.shown(r.log, shown, obs)).map((event) => {
      told = toldAfter(told ?? null, { cue: { t: "event", event, within: [] } as unknown as Delivered<BeastEvent>["cue"], at: at++ });
      const x = chainedNow({ obs, shown, told }, shown.turn!.cage)!;
      return `${x.foe.chains.off} off, thrown ${(x.foe.chains.thrown ?? []).join()}${x.flies === undefined ? "" : x.flies.gone ? ", gone" : ", there"}`;
    });
    expect(seen.filter((x, i) => x !== seen[i - 1])).toEqual(["1 off, thrown ", "1 off, thrown 0, there", "1 off, thrown 0, gone", "2 off, thrown 0, gone"]);
    // The page after it: two chains off, and one open lock on the rail.
    for (const [w, h] of [[1728, 934], [844, 390]] as const) {
      const markup = page(r.state as GameState, w, h);
      expect(markup.split('data-lock="off"').length - 1).toBe(1);
      expect(markup).not.toContain("data-thrown-lock");
    }
  });

  it.each([["a desk", 1728, 934], ["a laptop", 1280, 720], ["a phone", 844, 390], ["the smallest phone", 667, 331]] as const)("goes from its place on the rail into his hand, on to the Beast and to the floor beside him, on %s", (_, w, h) => {
    for (const lock of [0, 2, 4, 6]) {
      const { model } = opened(given(calm, { off: lock + 1, bars: 14 })).getSnapshot(), l = layoutOf(model, box(w, h)) as FightLayout;
      const him = l.stands.get(thingFigure(his(calm).uid as unknown as number))!, beast = l.stands.get(HERO)!, { x, y, turn } = lockHangs(l.cage, lock, 0), hangs: LockAt = { x, y, turn, big: 1 };
      const at = (t: number): LockAt => lockAt(t, hangs, him, beast);
      expect(at(0)).toEqual(hangs);
      // His hand is where it hangs as he plucks it, and holds it until he lets go.
      const hand = handAt(THROW.plucks, fromHim(hangs, him)), its = fromHim(hangs, him);
      expect(hand.x).toBeCloseTo(its.x);
      expect(hand.y).toBeCloseTo(its.y);
      const hit = at(THROW.lands), lies = at(THROW.lies);
      expect(Math.abs(hit.x - beast.feet.x)).toBeLessThan(0.25 * beast.height);
      expect(beast.feet.y - hit.y).toBeGreaterThan(0.35 * beast.height);
      expect(beast.feet.y - hit.y).toBeLessThan(0.8 * beast.height);
      expect(Math.abs(lies.y - beast.feet.y)).toBeLessThan(0.05 * beast.height);
      expect(lies.x).toBeGreaterThan(beast.feet.x);
      expect(lies.x).toBeLessThan(him.feet.x);
      // It never jumps.
      for (let t = 5; t <= THROW.lies; t += 5) expect(Math.hypot(at(t).x - at(t - 5).x, at(t).y - at(t - 5).y), `lock ${lock}, ${t} ms`).toBeLessThan(0.09 * w);
    }
  });

  it("is plucked by his own free hand, as far off as it hangs", () => {
    const figure = makeCast("villain");
    const palm = (ms: number, lock: { readonly x: number; readonly y: number }): THREE.Vector3 => {
      chainsAre({ throws: lock } as never);
      figure.root.position.set(0, 0, 0);
      figure.root.rotation.set(0, 0, 0);
      figure.root.scale.set(1, 1, 1);
      figure.animate(1 + ms / 1000, 0, 0, { name: "throws", at: ms / THROW.ms, to: null, began: 1, blows: { landed: 0, of: 0, next: 0 } } as never);
      figure.root.updateMatrixWorld(true);
      let nearest = new THREE.Vector3(Infinity, 0, 0);
      const to = handAt(ms, lock);
      figure.root.traverse((x) => {
        const p = x.getWorldPosition(new THREE.Vector3());
        if (Math.hypot(p.x - to.x, p.y - to.y) < Math.hypot(nearest.x - to.x, nearest.y - to.y)) nearest = p;
      });
      return nearest;
    };
    for (const lock of [{ x: -1.5, y: -0.12 }, { x: -0.8, y: 0.1 }]) for (const ms of [THROW.plucks, THROW.back, THROW.lets]) {
      const hand = handAt(ms, lock), p = palm(ms, lock);
      expect(Math.hypot(p.x - hand.x, p.y - hand.y), `${ms} ms`).toBeLessThan(0.08);
    }
    chainsAre(null);
  });
});
