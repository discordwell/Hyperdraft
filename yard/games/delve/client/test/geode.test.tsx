// The Geode on the page (2026-12-24, as asked): before the press she sees where in her row it opens. Each hit laid before
// that card is struck through and says the ore it knocks out, and no hit after it is; the points on its body and the
// number over its head are the ore in it. What each ore takes of its health is on its bar before the press, and flies off
// it as the ore comes out.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { fightsIn } from "../../content/act2/fights.ts";
import { GEODE } from "../../mechanics/course/foes/geode.ts";
import type { Row, Thing } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { engine, whatIf } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { HERO, KEY, VALUE, foeFigure } from "../shape.tsx";
import { BLOW, STILL } from "../skin/foes.ts";
import { AJAR, OPEN, SHUT, lidAt } from "../skin/geode.ts";
import { poseAt } from "../skin/motions.ts";
import { sceneOf } from "../table.tsx";

const BOXES = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;
const ROOM = fightsIn("boss").find((f) => f.foes.includes("geode"))!.id, [, EACH] = GEODE.throws, [, SNAP] = GEODE.snaps;
const FULL = 100 * GEODE.parts, [, DUG] = GEODE.dug, [, KNOCKED] = GEODE.knocked;
const pick: Thing = { kind: "pick", tier: 2 };

/** The Geode on Hard with `ore` in it, and the row of the hand's cards laid. */
function fight(row: Row, ore: number, hp = FULL): { readonly state: DelveState; readonly uids: readonly (number | null)[] } {
  const f = foeFight([{ key: "geode", full: FULL, hp }], row, { hard: true, room: ROOM, before: (_, c) => void (c.seam.ore = ore) });
  let s: DelveState = { inner: f.s, row: [] };
  for (const pair of f.payload.split(",").filter(Boolean)) {
    const [uid, at] = pair.split("@").map(Number) as [number, number];
    const r = engine.step(s, KEY.lay(uid, at));
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  return { state: s, uids: f.uids };
}

function seen(state: DelveState, form: keyof typeof BOXES) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor(BOXES[form], form);
  if (!b.ok) throw new Error("no box");
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  const from = page.indexOf("data-head-of="), mine = page.slice(from, page.indexOf("data-plate-of=", from));
  return {
    signs: [...page.matchAll(/data-sign="([^"]*)" (?:data-sign-n="([^"]*)")?/g)].map((m) => `${m[1]}${m[2] ?? ""}`),
    stopped: [...page.matchAll(/data-stopped="hit"/g)].length,
    head: [...mine.matchAll(/data-chip-glyph="([^"]*)" data-chip-n="([^"]*)"/g)].map((m) => m[2]),
    body: sceneOf(store.getSnapshot().model, b.box)!.figures.find((f) => f.art.includes("geode"))!.art.split("+")[1],
    seam: page.includes('data-seam-row="'),
    left: Number(new RegExp(`data-value-of="${VALUE.afterHp(foeFigure(engine.present(state).inner.encounter!.enemies[0]!.uid))}"[^>]*>(\\d+)<`).exec(page)?.[1]),
    notch: /data-at-notch="ore"[^>]*aria-label="(\d+) more ore/.exec(page)?.[1],
  };
}

describe.each(["desk", "phone"] as const)("The Geode on a %s", (form) => {
  it("shows the ore in it on its body and over its head, and on no block", () => {
    expect(seen(fight([], 6).state, form)).toMatchObject({ signs: [], stopped: 0, body: "ore-6-6", seam: false });
  });

  it("shows where the row opens it: the same four cards, the digging first and the hits first", () => {
    const first = seen(fight([pick, pick, "drive", "drive"], 6).state, form), last = seen(fight(["drive", "drive", pick, pick], 6).state, form);
    expect(first).toMatchObject({ signs: ["empties"], stopped: 0, body: "ore-6-0" });
    expect(last).toMatchObject({ signs: ["knocks−1", "knocks−1", "empties"], stopped: 2, body: "ore-6-0" });
  });

  it("shows at its notch the ore it will grow by, for a row that takes its health past one, and nothing for one that does not", () => {
    const at = (over: number) => seen(fight([pick], 3, FULL - 100 + 3 * DUG + over).state, form).notch;
    expect([at(0), at(1)]).toEqual(["1", undefined]);
  });

  it("turns pale the ore the row takes, and counts what is left over its head", () => {
    const { body, head } = seen(fight(["drive", pick], 6).state, form);
    expect(body).toBe("ore-6-2");
    expect(head.join(" ")).toContain(String(EACH));
    expect(head.join(" ")).toContain(String(SNAP));
  });
});

// As asked (2026-12-24): each ore that comes out takes some of its health, and one a hit knocks out more. Regression, found with
// the first of it: a hit on the shut stone had no swing and no blow, and its ore fell out as the card lit up.
describe("What an ore takes of its health", () => {
  /** The step Work makes of a fight: each blow told, the swings, and the health it has left. */
  const work = (state: DelveState, level: "lively" | "off" = "lively") => {
    const r = engine.step(state, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    const [before, after] = [engine.observe(state), engine.observe(r.state)];
    const laid = layoutReplay<Shape>(engine.present(state), { shown: engine.shown(r.log, before, after), panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level, reach: () => 0 } }, "normal").cues;
    const beats = laid.flatMap((c) => c.beats.map((b) => ({ at: c.at, b })));
    return {
      off: beats.flatMap(({ b }) => (b.beat === "hit" && b.who !== HERO ? [b.amount] : [])),
      lands: beats.flatMap(({ at, b }) => (b.beat === "hit" && b.who !== HERO ? [at] : [])),
      swings: beats.flatMap(({ at, b }) => (b.beat === "attack" && b.who === HERO ? [at] : [])),
      left: engine.present(r.state).inner.encounter!.enemies[0]!.hp,
    };
  };
  const rows: readonly (readonly [string, Row, number, readonly number[]])[] = [
    ["two hits and a dig", ["drive", "drive", pick], 5, [KNOCKED, KNOCKED, 3 * DUG]],
    ["a hit that opens it, and one that goes in", ["drive", "drive"], 1, [KNOCKED, 5]],
  ];
  it.each(rows)("flies off it with the ore, and is on its bar before Work: %s", (_, row, ore, off) => {
    const { state } = fight(row, ore), played = work(state);
    expect(played.off).toEqual(off);
    expect(played.left).toBe(FULL - off.reduce((a, b) => a + b, 0));
    for (const form of ["desk", "phone"] as const) expect(seen(state, form).left).toBe(played.left);
    expect(work(state, "off").off).toEqual(off);
  });

  it("is said of a card held over the row as well, the one that hits and the one that digs", () => {
    const f = foeFight([{ key: "geode", full: FULL }], ["drive", pick], { hard: true, room: ROOM, before: (_, c) => void (c.seam.ore = 5) });
    const o = engine.observe({ inner: f.s, row: [] }), left = f.uids.map((uid) => whatIf(o, KEY.lay(uid!, 0))!.turn!.after.foes[0]!.hp);
    expect(left).toEqual([FULL - KNOCKED, FULL - 3 * DUG]);
  });

  it("comes with her swing at the shut stone, as any blow of hers does", () => {
    const { swings, lands } = work(fight(["drive", "drive"], 5).state);
    expect(swings).toHaveLength(2);
    for (const [i, at] of swings.entries()) expect(lands[i]).toBeGreaterThan(at);
  });
});

describe("its lid", () => {
  // Its picture changes on the first frame of either: open where it lay on the ore, and full where it is shut.
  it("falls open from where it lay on the ore, and comes up on the new ore from shut", () => {
    const from = (move: "gapes" | "fills", stands: number) => lidAt(stands, poseAt(BLOW[move], 0, 0, STILL).jaw);
    expect(from("gapes", OPEN)).toBeCloseTo(AJAR, 0);
    expect(from("fills", AJAR)).toBeCloseTo(SHUT, 0);
  });
});
