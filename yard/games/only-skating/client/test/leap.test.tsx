// The star on a card of her hand (leap.tsx): a card wears it exactly when playing it now makes a 720 or a new ride trick,
// for every card of the game on a line one short of each, and with what else counts a symbol (the Halo, Edge). What it
// makes is asked of the game itself: the line is landed, and ridden, with the card played and without it. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/leap.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { CARD_KEYS, fight } from "../../content/keys.ts";
import type { GodTrick, Kind } from "../../mechanics/types.ts";
import { GOD_TRICK_OF, KINDS, LINE_EV } from "../../mechanics/types.ts";
import type { FightOpts } from "../../test/helpers/fight.ts";
import { act, edit, endTurn, fightOf, firstLanding, lineIn, mechEvents } from "../../test/helpers/fight.ts";
import client from "../index.tsx";
import { starLies } from "../leap.tsx";
import type { Shape } from "../shape.tsx";
import { ahead, leapsAfter, leapsNow, played } from "../would.ts";
import { handUid, lay, owing, plantHand } from "./pack.tsx";

/** A trick of each kind that lays one symbol of it and does nothing else. */
const ONE: Readonly<Record<Kind, CardKey>> = { spin: "windmill", grind: "five_o", hands: "nose_grab", flip: "kickflip" };
/** Nobody falls and she has health and energy to spare: what a card makes is all there is to see. */
const start = (opts: FightOpts = {}): GameState => edit(game, fightOf(game, fight("a1-sacks"), Array.from({ length: 10 }, () => "brace"), { hp: 200, ...opts }), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { hp: 9000, maxHp: 9000 })));
/** Her line with so many of a kind up, and these in her hand. */
const with_ = (s: GameState, k: Kind, n: number, hand: readonly CardKey[]): GameState => plantHand(lay(s, Array.from({ length: n }, () => ONE[k]), Array.from({ length: n }, () => ONE[k])), hand);

const landedKinds = (events: Parameters<typeof mechEvents>[0]): Kind[] => mechEvents(events).filter((e) => e.ev === LINE_EV.ultimate).map((e) => KINDS[e.n]!);
/** What her line makes as it stands: the kinds an Ultimate of which it lands as, and the trick she would ride away on. */
function makes(s: GameState): { readonly lands: readonly Kind[]; readonly rides: Kind | null } {
  const rides = lineIn(game, endTurn(game, s).state).riding as GodTrick | null;
  const land = `endTurn:${firstLanding(game, s)}`, can = legalActions(game, s).some((l) => l.key === land);
  return { lands: can ? landedKinds(act(game, s, land).events) : [], rides: KINDS.find((k) => k !== "spin" && GOD_TRICK_OF[k] === rides) ?? null };
}
/** The kinds a card brings to it, whatever she answers what it asks; null where the turn is over with it, or she is. */
function brings(s: GameState, key: string): readonly Kind[] | null {
  const was = makes(s), all: Kind[][] = [];
  const go = (at: GameState, landed: readonly Kind[]): boolean => {
    if (at.screen.screen !== "encounter") return false;
    if (at.screen.enc.pending !== null) return legalActions(game, at).every((l) => ((r) => r.ok && go(r.state, [...landed, ...landedKinds(r.events)]))(step(game, at, l.action, { events: true })));
    const is = makes(at);
    all.push(KINDS.filter((k) => (!was.lands.includes(k) && (is.lands.includes(k) || landed.includes(k))) || (is.rides === k && was.rides !== k)));
    return true;
  };
  const r = act(game, s, key);
  return go(r.state, landedKinds(r.events)) ? KINDS.filter((k) => all.every((x) => x.includes(k))) : null;
}
const playsOf = (s: GameState, uid: number): string[] => legalActions(game, s).flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [l.key as string] : []));

describe("the star on a card", () => {
  it.each(KINDS)("stands on every card that makes the fourth of three (%s), and on no other", (k) => {
    const s0 = with_(start(), k, 3, []), wrong: string[] = [];
    let stars = 0;
    for (const card of CARD_KEYS) {
      const s = plantHand(s0, [card]), key = playsOf(s, handUid(s, card))[0];
      const is = key === undefined ? null : brings(s, key);
      if (is === null) continue;
      const says = played(s, key!)?.leaps ?? [];
      if (says.length > 0) stars++;
      if (says.join() !== is.join()) wrong.push(`${card}: wears ${says.join() || "none"}, makes ${is.join() || "none"}`);
    }
    expect(wrong).toEqual([]);
    expect(stars).toBeGreaterThan(5);
  });

  it("counts what else a landing counts: the Halo's one more, and Edge's", () => {
    const wears = (s: GameState, card: CardKey) => played(s, playsOf(s, handUid(s, card))[0]!)!.leaps;
    for (const k of KINDS) {
      const halo = with_(start({ parts: ["grip_tape_halo"] }), k, 2, [ONE[k]]);
      expect(wears(halo, ONE[k]), k).toEqual(brings(halo, playsOf(halo, handUid(halo, ONE[k]))[0]!));
    }
    const edge = with_(start({ debt: (r) => owing(r, ["edge"]) }), "spin", 2, [ONE.spin]);
    expect(wears(edge, ONE.spin)).toEqual(["spin"]);
  });

  it("stands on none once she has it", () => {
    for (const k of KINDS) expect(played(with_(start(), k, 4, [ONE[k]]), `play:${handUid(with_(start(), k, 4, [ONE[k]]), ONE[k])}`)?.leaps ?? null, k).toEqual([]);
  });

  it("is told of the others for the card she looks at: with that one played, this one makes it", () => {
    for (const k of KINDS) {
      const s = with_(start(), k, 2, [ONE[k], ONE[k], "brace"]), [a, b, c] = s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((h) => h.uid as number) : [];
      let r = leapsAfter(s, playsOf(s, a!)[0]!), at = r.next();
      while (at.done !== true) at = r.next();
      expect([at.value?.get(b!), at.value?.get(c!)], k).toEqual([[k], []]);
    }
  });
});

describe("on a slim card", () => {
  const wheel = { left: 4, top: 27, right: 26, bottom: 49 }, over = { left: 4, top: 9, right: 41, bottom: 26 }, beside = { left: 28, top: 30, right: 44, bottom: 47 };
  const on = { right: 43, top: 6, px: 24, least: 15, foot: 50, wheel };
  it("stands in the picture's upper corner, and ends with the picture", () => {
    expect(starLies({ ...on, takes: [] })).toEqual({ left: 19, top: 6, px: 24 });
    expect(starLies({ ...on, takes: [beside] })).toEqual({ left: 19, top: 6, px: 24 });
    expect(starLies({ ...on, foot: 24, takes: [] })).toEqual({ left: 25, top: 6, px: 18 });
  });
  // Regression (all cards side by side, 2026-12-24): in a phone's full hand it lay on the cards that Blindside takes.
  it("goes beside the wheel where what the card takes stands over that", () => {
    const at = starLies({ ...on, takes: [over] });
    expect(at.top).toBeGreaterThanOrEqual(over.bottom);
    expect(at.left).toBeGreaterThanOrEqual(wheel.right);
    expect(at.top + at.px).toBeLessThanOrEqual(on.foot);
    expect(at.px).toBeGreaterThanOrEqual(on.least);
  });
});

describe.each(["desk", "phone"] as const)("on the page (%s)", (form) => {
  it("stands in the hand with no card pointed at, and by the sum of none yet", async () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture(with_(start(), "spin", 3, [ONE.spin, ONE.grind, "brace"]) as Shape["state"]);
    store.settleNow();
    const o = store.getSnapshot().model.obs!, b = form === "phone" ? boxFor({ w: 844, h: 390 }, "phone") : boxFor({ w: 1728, h: 934 });
    if (!b.ok) throw new Error("no box");
    ahead.begin(o);
    await expect.poll(() => leapsNow(o).size, { timeout: 5000 }).toBe(3);
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
    expect(html.match(/data-leap="[^"]*"/g)).toEqual(['data-leap="spin"']);
    expect(html).not.toContain("data-ultimate-sign");
  });
});
