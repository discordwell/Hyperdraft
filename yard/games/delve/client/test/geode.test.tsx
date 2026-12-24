// The Geode on the page (2026-12-24, as asked): before the press she sees where in her row it opens. Each hit laid before
// that card is struck through and says the ore it knocks out, and no hit after it is; the points on its body and the
// number over its head are the ore in it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { fightsIn } from "../../content/act2/fights.ts";
import { GEODE } from "../../mechanics/course/foes/geode.ts";
import type { Row, Thing } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { BLOW, STILL } from "../skin/foes.ts";
import { AJAR, OPEN, SHUT, lidAt } from "../skin/geode.ts";
import { poseAt } from "../skin/motions.ts";
import { sceneOf } from "../table.tsx";

const BOXES = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;
const ROOM = fightsIn("boss").find((f) => f.foes.includes("geode"))!.id, [, EACH] = GEODE.throws, [, SNAP] = GEODE.snaps;
const FULL = 100 * GEODE.parts;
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
    const at = (over: number) => seen(fight([pick], 3, FULL - 100 + 3 * GEODE.deep[1] + over).state, form).notch;
    expect([at(0), at(1)]).toEqual(["1", undefined]);
  });

  it("turns pale the ore the row takes, and counts what is left over its head", () => {
    const { body, head } = seen(fight(["drive", pick], 6).state, form);
    expect(body).toBe("ore-6-2");
    expect(head.join(" ")).toContain(String(EACH));
    expect(head.join(" ")).toContain(String(SNAP));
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
