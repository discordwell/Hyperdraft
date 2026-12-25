// What a stranger on Hard asked of the page and got no answer to (2026-12-24): will this end of turn win, and does it count
// as one with exactly 1; what does a foe do that is gone before it can act; which card of the hand is taken.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { begin, enc, fight, flame, page, play, withEnergy } from "../../test/table.ts";
import { lanternOf, wickOf } from "../../mechanics/wick.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { costSaid } from "../fight.tsx";
import { onOne } from "../lantern.tsx";
import { turnEndOf } from "../turn-end.ts";

const box = (r: ReturnType<typeof boxFor>): DesignBox => { if (!r.ok) throw new Error("no box"); return r.box; };
const BOXES = { desk: box(boxFor({ w: 1728, h: 934 })), phone: box(boxOf({ w: 844, h: 390 }, client.forms ?? [], { top: 0, right: 0, bottom: 0, left: 0 }, true, client.bleeds)) };
const FORMS = ["desk", "phone"] as const;
/** The page once it has come to rest. */
function html(state: GameState, on: keyof typeof BOXES = "desk"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: BOXES[on] })));
}

/** The act's keeper with 2 health and 4 Bleeding, past the one time it gets up again. */
function bleedsOut(energy: number, room = "1_fog"): GameState {
  const state = withEnergy(fight(["fold", "fold", "fold", "fold", "fold"], { room, foes: [2], lit: 1 }), energy);
  enc(state).enemies[0]!.statuses["bleeding"] = 4;
  return state;
}

describe("a turn's end that wins", () => {
  it.each([[1, "lit"], [2, "out"]] as const)("is said by END TURN, and on %i energy what it leaves the lantern is what the win does", (energy, last) => {
    const state = bleedsOut(energy), won = play(state, "endTurn:"), end = turnEndOf(state)!;
    expect(won.screen.screen).toBe("reward");
    const now = lanternOf(won.run);
    expect(end.wins?.lantern).toMatchObject({ lit: now.lit, last: now.last });
    expect(now.last === "out").toBe(last === "out");
    for (const on of FORMS) expect(html(state, on)).toContain("You win");
  });
  it("is said with the health it costs, where a foe strikes first", () => {
    expect(costSaid({ lost: 6, falls: false, hits: 6, bleeds: 0, wins: { lantern: null } }, 40, false).short).toBe("You win • −6 health");
  });
  it("is not said of one who gets up again, and over that one stands with how much", () => {
    const state = bleedsOut(1, "1_beacon");
    expect(turnEndOf(state)?.wins).toBeUndefined();
    expect(html(state)).not.toContain("You win");
    expect(html(state)).toContain('data-chip-glyph="foe-rights"');
  });
});

it("shows over a foe who falls before it can act that it does, and no blow of nothing", () => {
  const state = bleedsOut(1);
  expect(html(state)).toContain('data-chip-glyph="goes-under"');
  expect(html(state)).not.toContain('data-chip-glyph="hit"');
});

// Regression (a newcomer on Hard, 2026-12-24): the Choir Gull showed 13 and hit for 22, the last card having been an attack.
describe("a foe that answers your last card shows both of its blows", () => {
  const over = (state: GameState, on: keyof typeof BOXES): string[] => [...html(state, on).matchAll(/data-chip-glyph="([^"]+)"(?: data-chip-n="(\d+)")?/g)].map(([, glyph, n]) => `${glyph}${n === undefined ? "" : ` ${n}`}`);
  const parts = (state: GameState): string[] => page(state).enemies[0]!.intent!.parts.map((p) => (p.part === "hit" ? `hit ${p.perHit}` : p.part === "block" ? `guard ${p.amount}` : p.part === "status" ? `${p.status} ${p.stacks}` : p.part));
  it.each(["1_deep", "2_mast", "2_beacon"] as const)("the one that comes now, and after the card that would change it the other (%s)", (room) => {
    const start = fight(["firefly", "fold", "firefly", "fold", "fold"], { room });
    const struck = play(start, "play:1:e1"), turned = play(struck, "play:2");
    expect(parts(struck)).not.toEqual(parts(turned));
    for (const on of FORMS) {
      expect(over(struck, on).join(", ")).toContain([...parts(struck), "last-other", ...parts(turned)].join(", "));
      expect(over(turned, on).join(", ")).toContain([...parts(turned), "last-attack", ...parts(struck)].join(", "));
    }
  });
});

it("says the Flame a win on exactly 1 brings into the next fight, and it starts with that", () => {
  const state = withEnergy(fight(["leftlight", "fold", "fold", "fold", "fold"], { room: "1_shore", foes: [5], lit: 1 }), 1), wick = wickOf(page(state))!;
  const win = onOne(wick, 1).find((l) => l.on === "win")!.sums.filter(([sign]) => sign === "flame");
  expect(win).toHaveLength(1);
  enc(state).enemies[0]!.statuses["bleeding"] = 9;
  expect(Number(win[0]![1])).toBe(flame(begin(play(state, "endTurn:"), "1_pier")));
});

describe("the card a foe takes as the turn ends", () => {
  /** Bread Thief on the turn it snatches. */
  const thief = () => withEnergy(play(fight(["beam", "fold", "fold", "fold", "beam", "dust", "beam", "fold", "beam", "fold", "beam", "fold"], { room: "1_mast", foes: [400] }), "endTurn:"), 3);
  const marked = (state: GameState) => turnEndOf(state)?.takes?.map((t) => t.card) ?? [];
  it("has its sign, and the sign goes to the next as that one is played", () => {
    let state = thief();
    for (let n = 0; n < 3 && marked(state).length === 0; n++) state = withEnergy(play(state, "endTurn:"), 3);
    const [first] = marked(state);
    expect(first).toBeDefined();
    for (const on of FORMS) expect(html(state, on).match(/data-taken-by="foe-thief"/g)).toHaveLength(1);
    // It is the one that goes.
    const { took } = enc(play(state, "endTurn:")).mech!["foes"] as unknown as { readonly took: Readonly<Record<string, readonly number[]>> };
    expect(Object.values(took).flat()).toEqual([first]);
    const way = client.engine.observe(state).legal.find((l) => l.key.startsWith(`play:${first}`))!.key;
    const [second] = marked(play(state, way));
    expect(second).toBeDefined();
    expect(second).not.toBe(first);
  });
});
