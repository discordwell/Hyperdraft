// The Copy Works on the page: at each notch of the lever its signs and the share under each copy show what it then does; a
// copy stands under its carriage as long as the rules have it, at every size of page; and its casting, its strike and its
// fall are played in that order.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { flat } from "../../../../packages/sim/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { card, fight } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { shownAhead } from "../ahead.tsx";
import { cues } from "../beats.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { trainLayout } from "../layout.tsx";
import { phoneTrainLayout } from "../phone/fight.tsx";
import { enemyPlate, endsOf } from "../table.tsx";
import type { FoePlace, LtState, Model, Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import { copyRect } from "../copied.tsx";
import { aspectOf } from "../art.tsx";
import { elements } from "./elements.ts";
import { PHONES, boxAt } from "./page-at.tsx";

const DESK = boxAt({ w: 1728, h: 934 }, "desk");
const KEY = { end: "endTurn", highball: "highball", wide: "wide" } as const;
const WORKS = FIG.foe(1);

/** Its fight on Hard as it opens, with those carriages coupled from the front. */
function works(cars: readonly CardKey[]): LtState {
  const deck = [...cars, ...Array.from({ length: 24 }, () => "brace" as const)];
  const s = fightStart(game, { caseId: fight("a2_copies"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  const inner = edit(s, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const [on, rest] = [all.slice(0, cars.length), all.slice(cars.length)];
    const held = es.enc.piles.hand.map((h, i) => ({ ...h, uid: rest[i]! }));
    Object.assign(es.enc.piles, { hand: held, exhausted: [...on], discard: [], unseen: [], window: rest.slice(held.length) });
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
  }, game);
  return { inner, seam: [] };
}
function storeOf(s: LtState): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
const modelOf = (s: LtState): Model => storeOf(s).getSnapshot().model as Model;
const keyOf = (s: LtState, notch: keyof typeof KEY) => endsOf(modelOf(s).legal)[KEY[notch]]!;
const step = (s: LtState, key: string) => {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r;
};
const drawn = (s: LtState) => {
  const store = storeOf(s);
  return elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: DESK, model: store.getSnapshot().model as Model, send: sendOf(store) }))));
};
const copiesOn = (s: LtState): string[] => drawn(s).flatMap((e) => e.attrs["data-copy-of"] ?? []);
const sharesOn = (s: LtState): number[] => drawn(s).flatMap((e) => (e.attrs["data-copy-gives"] === undefined ? [] : [Number(e.attrs["data-copy-gives"])]));

const TRAIN = ["slag_shot", "headbutt", "brace"] as const;
/** The turn after a Wide open pulled as it casts: the carriages are alight, and burn up as this turn ends. */
const alight = (): LtState => {
  const third = step(step(works(TRAIN), "endTurn:").state, "endTurn:").state;
  return step(third, keyOf(third, "wide")).state;
};

describe("the Copy Works' signs", () => {
  it("show the hit it lands and how many it casts, at each notch of the lever", () => {
    const [casts, strikes] = [works(TRAIN), step(works(TRAIN), "endTurn:").state];
    const seen = new Set<string>();
    for (const [name, s] of [["casts", casts], ["strikes", strikes]] as const) {
      for (const notch of ["end", "highball", "wide"] as const) {
        const m = modelOf(s);
        const { screen } = m.obs!.inner;
        if (screen.view !== "encounter") throw new Error("no fight");
        const signs = enemyPlate(screen.enemies[0]!, null, false, [], shownAhead(m, { on: "lever", notch, turn: screen.turn }, null)).intent!.chips;
        const events = flat(step(s, keyOf(s, notch)).log as never) as readonly GameEvent[];
        const lands = events.flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
        const cast = events.filter((e) => e.e === "mech" && e.ev === "cast").length;
        const where = `${name}, ${notch}: ${JSON.stringify(signs.map((c) => [c.glyph, c.n]))}`;
        expect(signs.filter((c) => c.glyph === "hit").map((c) => c.n), where).toEqual(lands);
        expect(signs.filter((c) => c.glyph === "cast").map((c) => c.n ?? 0), where).toEqual(name === "casts" ? [cast] : []);
        for (const c of signs) seen.add(c.glyph);
      }
    }
    expect([...seen].sort()).toEqual(["cast", "grit", "hit"]);
  });

  it("have under each copy what it adds to the hit, on a turn the copies hit and on no other", () => {
    const first = works(TRAIN);
    expect([copiesOn(first), sharesOn(first)]).toEqual([[], []]);
    const second = step(first, "endTurn:").state;
    const gives = (flat(step(second, "endTurn:").log as never) as readonly GameEvent[]).flatMap((e) => (e.e === "mech" && e.ev === "gives" ? [e.n] : []));
    expect(copiesOn(second)).toEqual(["1", "2", "3"]);
    // The Brace deals nothing: its copy stands there with no number.
    expect(sharesOn(second)).toEqual(gives.filter((n) => n > 0));
    expect(sharesOn(second)).toEqual([4, 1]);
    const third = step(second, "endTurn:").state;
    expect([copiesOn(third), sharesOn(third)]).toEqual([["1", "2", "3"], []]);
  });

  it("show no copy once the carriages have burned up", () => {
    expect(copiesOn(alight())).toEqual(["1", "2", "3"]);
    expect(copiesOn(step(alight(), "endTurn:").state)).toEqual([]);
  });
});

describe("where its train stands", () => {
  it("is under hers: itself under her engine, each copy under its carriage, and no two of them meet", () => {
    const input = { flatcars: 6, cars: {}, foes: [{ uid: 1, kind: "copy_works", place: { at: "alongside" } as FoePlace }] };
    const pages = [[1728, 934, trainLayout] as const, [1280, 720, trainLayout] as const, ...PHONES.map((p) => [p.w, p.h, phoneTrainLayout] as const)];
    for (const [w, h, lay] of pages) {
      const l = lay({ size: { w, h } }, input, aspectOf);
      const f = l.foes[0]!;
      const rects = l.cars.map((c) => copyRect(c.box, f));
      expect(f.feet.x, `${w} by ${h}: it stands under her engine`).toBeLessThan(l.engine.box.x + l.engine.box.w);
      for (const [i, r] of rects.entries()) {
        expect(r.x, `${w} by ${h}: copy ${i + 1} stands under its carriage`).toBe(l.cars[i]!.box.x);
        expect(r.y, `${w} by ${h}: copy ${i + 1} stands under the rail`).toBeGreaterThan(l.rail);
      }
    }
  });
});

/** What the page plays as `key` is pressed, each beat with when; and what it is told of its words and its fall. */
function played(s: LtState, key: string, hp?: number) {
  const { engine } = client;
  if (hp !== undefined && s.inner.screen.screen === "encounter") s.inner.screen.enc.enemies[0]!.hp = hp;
  const [before, r] = [engine.observe(s), step(s, key)];
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal");
  const told = (flat(shown as never) as readonly { readonly e: string; readonly text?: string }[]).filter((e) => e.e === "words" || e.e === "defeated").map((e) => e.text ?? e.e);
  return { beats: laid.flatMap((c) => c.beats.map((b) => ({ at: c.at, b }))), told };
}
const cue = (beats: ReturnType<typeof played>["beats"], name: string) => beats.filter(({ b }) => b.beat === "scenery" && b.cue === name);

describe("what it does, played", () => {
  it("casts the copies one behind another, from the front, with its own picture", () => {
    const { beats } = played(works(TRAIN), "endTurn:");
    const cast = cue(beats, "cast");
    expect(cast.map(({ b }) => (b as { who: string }).who)).toEqual([1, 2, 3].map(FIG.car));
    expect(new Set(cast.map((c) => c.at)).size).toBe(3);
    for (const c of cast) expect(beats.some(({ at, b }) => at === c.at && b.beat === "pose" && b.who === WORKS && b.pose === "cast")).toBe(true);
  });

  it("has each copy give before the hit lands", () => {
    const { beats } = played(step(works(TRAIN), "endTurn:").state, "endTurn:");
    const lands = beats.find(({ b }) => b.beat === "hit" && b.who === FIG.hero)!;
    const gives = cue(beats, "gives");
    expect(gives.length).toBeGreaterThan(0);
    for (const g of gives) expect(g.at).toBeLessThan(lands.at);
  });

  it("melts the copies as their carriages burn up", () => {
    expect(cue(played(alight(), "endTurn:").beats, "melts").map(({ b }) => (b as { who: string }).who).sort()).toEqual([1, 2, 3].map(FIG.car));
  });

  it("has its last words heard to their end before it falls", () => {
    const { beats, told } = played(works(TRAIN), "endTurn:", 1);
    expect(told.at(-1)).toBe("defeated");
    expect(told).toHaveLength(2);
    const falls = beats.find(({ b }) => b.beat === "defeat")!;
    const says = beats.filter(({ at, b }) => at < falls.at && b.beat === "hold").at(-1)!;
    expect(falls.at - says.at).toBeGreaterThanOrEqual((says.b as { ms: number }).ms);
  });
});
