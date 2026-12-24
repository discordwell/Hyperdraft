// Old Bessemer on the page: at each notch of the lever its signs show what it then does, the hits by the Cinders that notch
// drops into the pan or the burst they bring; the count on its badge is the Cinders it bursts at; and its burst is seen, the
// Cinders on their way to it and then the health it costs it.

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
import type { AshState } from "../../mechanics/types.ts";
import { ASH, at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { givesOver, shownAhead } from "../ahead.tsx";
import { aspectOf } from "../art.tsx";
import { cues } from "../beats.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { sceneOf } from "../scene.tsx";
import { endsOf, enemyPlate } from "../table.tsx";
import type { Lever, LtState, Model, Shape } from "../shape.tsx";
import { ART, FIG } from "../shape.tsx";
import { COAL, fedFor } from "../thrown.tsx";
import { elements } from "./elements.ts";
import { boxAt } from "./page-at.tsx";

const DESK = boxAt({ w: 1728, h: 934 }, "desk");
const KEY = { end: "endTurn", highball: "highball", wide: "wide" } as const;

/** Its fight on Hard with `cars` carriages coupled, one kind but for the `second`, and `pan` Cinders in the pan. */
function furnace(pan: number, cars: number, kind: CardKey = "brace", second: CardKey = kind): LtState {
  const s = fightStart(game, { caseId: fight("a2_furnace"), deck: Array.from({ length: 24 }, (_, i) => ({ card: card(i === 1 ? second : kind), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  const inner = edit(s, (es, t) => {
    const on = Object.values(es.run.deck).slice(0, cars).map((c) => c.uid);
    const { piles } = es.enc;
    piles.unseen = [...piles.unseen, ...piles.window, ...piles.hand.map((h) => h.uid)].filter((uid) => !on.includes(uid));
    Object.assign(piles, { window: [], hand: [], exhausted: [...on] });
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
    (es.enc.mech![ASH] as unknown as AshState).pan = pan;
  }, game);
  return { inner, seam: [] };
}
function storeOf(s: LtState): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
const modelOf = (s: LtState): Model => storeOf(s).getSnapshot().model as Model;
/** The signs over it with the pointer on a notch, each with its number and how often. */
function signsAt(s: LtState, notch: Lever): readonly (readonly [glyph: string, n: number | null, times: number])[] {
  const m = modelOf(s);
  const { screen } = m.obs!.inner;
  if (screen.view !== "encounter") throw new Error("no fight");
  const said = shownAhead(m, { on: "lever", notch, turn: screen.turn }, null);
  return enemyPlate(screen.enemies[0]!, null, false, [], said).intent!.chips.map((c) => [c.glyph, c.n, c.times] as const);
}
/** What its badge says as the page is drawn. */
function badge(s: LtState): string {
  const store = storeOf(s);
  const els = elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: DESK, model: store.getSnapshot().model as Model, send: sendOf(store) }))));
  return els.find((e) => e.attrs["data-foe-badge"] !== undefined)?.attrs["aria-label"] ?? "";
}
const step = (s: LtState, key: string) => {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r;
};

describe("Old Bessemer's signs", () => {
  it("show the hit it lands or the burst it makes, at each notch of the lever", () => {
    const seen = new Set<string>();
    for (const [pan, cars] of [[0, 3], [4, 4], [7, 1], [8, 0]] as const) {
      const s = furnace(pan, cars);
      for (const notch of ["end", "highball", "wide"] as const) {
        const key = endsOf(modelOf(s).legal)[KEY[notch]];
        if (key === null) continue;
        const signs = signsAt(s, notch);
        const events = flat(step(s, key).log as never) as readonly GameEvent[];
        const lands = events.flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
        const costs = events.flatMap((e) => (e.e === "mech" && e.ev === "bursts" ? [e.n] : []));
        const [hit, bursts] = [signs.find(([g]) => g === "hit"), signs.find(([g]) => g === "bursts")];
        const where = `${pan} in the pan, ${cars} carriages, ${notch}`;
        expect(hit === undefined ? [] : Array.from({ length: hit[2] }, () => hit[1]), where).toEqual(lands);
        expect(bursts === undefined ? [] : [bursts[1]], where).toEqual(costs);
        for (const [g] of [hit, bursts].filter((x) => x !== undefined)) seen.add(g);
      }
    }
    expect([...seen].sort()).toEqual(["bursts", "hit"]);
  });

  // Regression (a player's look, 2026-12-24): the sign said 1 Strength with the lever at Highball, and he gained 2.
  it("show the Strength its move leaves it with more of, at each notch", () => {
    const seen = new Set<number>();
    for (const [pan, cars] of [[0, 1], [0, 4], [4, 3], [3, 3]] as const) {
      const s = furnace(pan, cars);
      for (const notch of ["end", "highball", "wide"] as const) {
        const key = endsOf(modelOf(s).legal)[KEY[notch]];
        if (key === null) continue;
        const events = flat(step(s, key).log as never) as readonly GameEvent[];
        // What the pan gives it is told as Strength too: its move's comes last of all, after its hits.
        const landed = events.findLastIndex((e) => e.e === "hit" && e.target.unit === "player");
        const gained = events.slice(landed).findLast((e) => e.e === "status" && e.unit.unit === "enemy" && e.status === "grit");
        const sign = signsAt(s, notch).find(([g]) => g === "grit");
        expect(sign?.[1] ?? 0, `${pan} in the pan, ${cars} carriages, ${notch}`).toBe(landed >= 0 && gained?.e === "status" ? gained.delta : 0);
        if (sign !== undefined) seen.add(sign[1]!);
      }
    }
    expect([...seen].sort()).toEqual([1, 2]);
  });

  it("count the Cinders it bursts at now: 8, and 12 once it has", () => {
    const s = furnace(8, 0);
    expect(badge(s)).toContain("8");
    expect(badge(step(s, endsOf(modelOf(s).legal).endTurn!).state)).toContain("12");
  });
});

describe("the lever's notches before Old Bessemer", () => {
  const fightIn = (s: LtState) => client.engine.observe(s).fight!;
  const bar = (s: LtState): number => (s.inner.screen.screen === "encounter" ? s.inner.screen.enc.enemies[0]!.hp : 0);

  // Regression (a player's look, 2026-12-24): HIGHBALL said it adds 6 damage, and the bar fell 46 further by the burst it brought.
  it("say how much further its bar falls, by the burst the pull brings too", () => {
    for (const [pan, cars, burst] of [[5, 3, 80], [0, 3, 0], [8, 3, 30]] as const) {
      const s = furnace(pan, cars, "headbutt");
      const { end, pulls } = fightIn(s);
      const ends = endsOf(modelOf(s).legal);
      const further = bar(step(s, ends.endTurn!).state) - bar(step(s, ends.highball!).state);
      expect(further, `${pan} in the pan`).toBeGreaterThan(burst);
      expect(givesOver(end!, pulls.highball.would).find((g) => g.glyph === "hit"), `${pan} in the pan`).toEqual({ glyph: "hit", n: further, sure: true });
    }
  });

  // Regression (a player's look, 2026-12-24): it said 4 Cinders and 3 fell, for a carriage had taken another off the train by then.
  it("say the Cinders that fall, with a carriage gone from the train before its turn", () => {
    const s = furnace(0, 4, "brace", "cut_loose");
    const events = flat(step(s, endsOf(modelOf(s).legal).highball!).log as never) as readonly GameEvent[];
    const fell = events.find((e) => e.e === "mech" && e.by === ASH && e.ev === "dropped");
    expect(fell?.e === "mech" ? fell.n : 0).toBe(3);
    expect(fightIn(s).pulls.highball.cinders).toBe(3);
  });
});

/** What the page plays as `key` is pressed, each beat with when; and what it is told of his words and his fall. */
function played(s: LtState, key: string, hp: number) {
  const { engine } = client;
  if (s.inner.screen.screen === "encounter") s.inner.screen.enc.enemies[0]!.hp = hp;
  const [before, r] = [engine.observe(s), step(s, key)];
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal");
  const told = (flat(shown as never) as readonly { readonly e: string; readonly text?: string }[]).filter((e) => e.e === "words" || e.e === "defeated").map((e) => e.text ?? e.e);
  return { beats: laid.flatMap((c) => c.beats.map((b) => ({ at: c.at, b }))), told };
}

describe("its burst, played", () => {
  it("has the pan's Cinders go to it, then its health with its own picture, and its fall after that", () => {
    const it = FIG.foe(1);
    for (const hp of [500, 80]) {
      const s = furnace(8, 0);
      const { beats, told } = played(s, endsOf(modelOf(s).legal).endTurn!, hp);
      const fed = beats.find(({ b }) => b.beat === "status" && b.glyph === COAL.fed)!;
      const hit = beats.find(({ b }) => b.beat === "hit" && b.who === it)!;
      expect([fed.b, hit.b]).toMatchObject([{ who: it, delta: 8 }, { amount: 80 }]);
      expect(hit.at - fed.at).toBeGreaterThanOrEqual(fedFor(8));
      expect(beats.filter(({ at, b }) => at === hit.at && (b.beat === "pose" || b.beat === "scenery")).map(({ b }) => (b.beat === "pose" ? b.pose : (b as { cue: string }).cue))).toEqual(["burst", "bursts"]);
      const falls = beats.find(({ b }) => b.beat === "defeat");
      if (hp > 80) expect(falls).toBeUndefined();
      else expect(falls!.at).toBeGreaterThan(hit.at);
      // 2026-12-24: its last line, as given, told before it goes.
      expect(told).toEqual(hp > 80 ? [] : ["Well done.", "defeated"]);
    }
  });

  // Regression (a film, 2026-12-24): felled by a carriage in a pass it fell 80 ms into its last words, and nobody read them.
  it("has its last words heard to their end before it falls, felled by its burst or by a carriage", () => {
    const [full, hit] = [furnace(8, 0), furnace(0, 1, "headbutt")];
    for (const [s, hp] of [[full, 80], [hit, 1]] as const) {
      const { beats, told } = played(s, endsOf(modelOf(s).legal).endTurn!, hp);
      expect(told).toEqual(["Well done.", "defeated"]);
      const falls = beats.find(({ b }) => b.beat === "defeat")!;
      const says = beats.filter(({ at, b }) => at < falls.at && b.beat === "hold").at(-1)!;
      expect((says.b as { ms: number }).ms).toBeGreaterThan(1200);
      expect(falls.at - says.at).toBeGreaterThanOrEqual((says.b as { ms: number }).ms);
    }
  });
});

describe("the pot he has burst", () => {
  /** What he is drawn by as a page of `view` stands. */
  const drawn = (s: LtState, view = client.engine.present(s)): string | undefined => sceneOf({ ...modelOf(s), view }, DESK, aspectOf)!.figures.find((f) => f.id === FIG.foe(1))?.art;

  // Regression (a player's look, 2026-12-24): he burst with a bang and was whole again at once, even as he fell.
  it("is cracked from the bang on, for the rest of the fight, and whole again only where the burst is taken back", () => {
    const s = furnace(8, 0);
    const r = step(s, endsOf(modelOf(s).legal).endTurn!);
    expect([drawn(s), drawn(r.state), drawn(step(r.state, endsOf(modelOf(r.state).legal).endTurn!).state), drawn(s)]).toEqual([ART.foe("bessemer"), ART.cracked, ART.cracked, ART.foe("bessemer")]);
  });

  it("is whole while its fill goes to it, and cracked as it falls by it", () => {
    const s = furnace(8, 0);
    if (s.inner.screen.screen === "encounter") s.inner.screen.enc.enemies[0]!.hp = 80;
    const { engine } = client;
    const told = flat(step(s, endsOf(modelOf(s).legal).endTurn!).log as never) as readonly GameEvent[];
    const seen: string[] = [];
    let view = engine.present(s);
    for (const e of told) {
      view = engine.fold(view, e as never);
      if ((e.e === "mech" && e.ev === "bursts") || (e.e === "hp" && e.unit.unit === "enemy")) seen.push(`${e.e} ${view.burst?.cracked}`);
      if (e.e === "defeated") seen.push(`falls ${view.burst?.cracked}`);
    }
    expect(seen).toEqual(["mech false", "hp true", "falls true"]);
  });
});
