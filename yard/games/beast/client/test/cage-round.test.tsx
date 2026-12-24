// The cage's cards of the cards round (2026-12-22, Part 2e), seen before they are played and as they land: Cage Match
// marks the two that will fight and shows the push that is left, Conga Line says how many it runs in, Force It Shut what
// its door costs him, and END TURN what stays up with No Bar Wasted and Scaffolding made better. Each preview is held to
// what the step then does. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cage-round.test.tsx

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, View } from "../../../../packages/core/src/index.ts";
import { cloneState, encSim, createLog, foldEvents, legalAction, observe, playerEvents, playerView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { Log } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { cues } from "../beats.tsx";
import { breakPreview, endLine, picksOn, playNow } from "../cage.tsx";
import { engine } from "../engine.tsx";
import { lineChips } from "../phone/marks.tsx";
import type { BeastEvent, BeastObs, BeastState, CageTurn, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { pickOf } from "../table.tsx";

const cageOf = (s: BeastState): CageState => (s.screen.screen === "encounter" ? s.screen.enc.mech?.[CAGE] : null) as unknown as CageState;

/** The room of three Hall Moths with these cards in the hand, each at a face, its things in the cage at these panics, and `bars` up. */
function room(cards: readonly (readonly [KindKey, boolean])[], panic: readonly number[], bars = 0): BeastState {
  const deck = [...cards, ...Array.from({ length: 8 }, () => ["duck", false] as const)].map(([k, upgraded]) => ({ card: kindId(k), upgraded }));
  const s = cloneState(encounterState(game, { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1));
  const es = encSim({ game, state: s, log: createLog(false) });
  const p = es.enc.piles;
  const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen];
  const want = cards.map(([k], i) => all.filter((u) => s.run.deck[u]!.card === kindId(k))[cards.slice(0, i).filter(([x]) => x === k).length]!);
  p.hand = want.map((uid) => ({ uid, paired: false }));
  p.window = [];
  p.unseen = all.filter((u) => !want.includes(u));
  const c = es.enc.mech![CAGE] as unknown as CageState;
  c.bars = bars;
  panic.forEach((n, i) => {
    const e = es.enc.enemies[i]!;
    e.hp = 0;
    c.inCage.push(e.uid);
    if (n > 0) c.panic[String(e.uid)] = n;
  });
  return s as BeastState;
}

const turn = (s: BeastState): CageTurn => engine.observe(s).turn!;
/** The hand's card of a kind, and the key of its play on no thing. */
function held(s: BeastState, k: KindKey) {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("no fight");
  const card = o.screen.hand.find((h) => h.card === kindId(k))!;
  return { o, card, key: `play:${card.uid}` };
}
function played(s: BeastState, key: string) {
  const l = legalAction(game, s, key as never)!;
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  return { s: r.state as BeastState, events: r.events };
}

describe("Cage Match, seen before it is read (BRIEF 5.92)", () => {
  it("marks the two that will fight, at both faces, and shows the push it leaves", () => {
    for (const [up, fighters, push] of [[false, [1, 2], "as dealt"], [true, [1, 2], "made better"]] as const) {
      const s = room([["cage_match", up]], [0, 5, 2]);
      const { o, card, key } = held(s, "cage_match");
      const t = turn(s);
      const uids = t.cage.things.map((x) => x.uid);
      const pick = pickOf(o, card)!;
      expect(picksOn(t.cage, pick), push).toEqual(fighters.map((i) => uids[i]));
      const pv = t.previews[key]!;
      const after = turn(played(s, key).s).cage;
      expect([pv.push, pv.door.short]).toEqual([after.push, after.door.short]);
      expect(pv.push).toBeLessThan(t.cage.push);
      expect(playNow(t.cage, pick, pv)).toBeNull();
      // The phone's line has no dashed push of its own: a chip says it, on each fighter and on no other thing.
      for (const x of t.cage.things) {
        const chips = lineChips(x, null, { name: "Block" } as never, picksOn(t.cage, pick).includes(x.uid) ? pick : null, pv.things[String(x.uid)]!);
        const fights = picksOn(t.cage, pick).includes(x.uid);
        expect(chips.some((c) => c.key === "pick")).toBe(fights);
        expect(chips.find((c) => c.key === "forecast")?.n ?? null).toBe(fights ? `→${after.things.find((y) => y.uid === x.uid)!.push}` : null);
        expect(breakPreview(x, pv.things[String(x.uid)]!)?.mark ?? null).toBe(fights ? "push" : null);
      }
    }
  });

  it("says it has nobody to fight while fewer than two push, in the words its play then says", () => {
    for (const [panic, says] of [[[], "The cage is empty, so nobody fights."], [[3], "Nothing in the cage has anyone to fight."]] as const) {
      const s = room([["cage_match", false]], panic);
      const { o, card, key } = held(s, "cage_match");
      const t = turn(s);
      const pick = pickOf(o, card)!;
      expect(picksOn(t.cage, pick)).toEqual([]);
      expect(playNow(t.cage, pick, t.previews[key]!)).toBe(says);
    }
  });

  it("as it lands the two go at each other at once, and each takes the other's blow for the push it loses", () => {
    const s = room([["cage_match", false]], [0, 5, 2]);
    const { o, key } = held(s, "cage_match");
    const [, b, c] = turn(s).cage.things.map((x) => thingFigure(x.uid));
    const r = played(s, key);
    const after = engine.observe(r.s);
    const shown = playerEvents(r.events, o, observe(game, r.s)) as readonly EventBlock[] as Log<BeastEvent>;
    const fold = (v: View, e: BeastEvent): View => foldEvents(v, [{ block: "play", label: "", children: [e as GameEvent] }], statusTableOf(game));
    const laid = layoutReplay<Shape>(playerView(s), { shown, panels: [] }, { engine: { fold }, cues, obs: after as BeastObs, before: engine.observe(s) as BeastObs, timing: { level: "light", reach: () => 0 } }, "normal").cues;
    const at = (beat: string) => laid.filter((x) => x.beats.some((y) => y.beat === beat && "who" in y && y.who !== "hero"));
    const [goes] = at("attack");
    const [lands] = at("hit");
    expect(goes!.beats.map((x) => (x.beat === "attack" ? [x.who, ...x.at] : x.beat))).toEqual([[b, c], [c, b]]);
    expect(lands!.beats.map((x) => (x.beat === "hit" ? [x.who, x.amount] : x.beat))).toEqual([[c, 6], [b, 6]]);
    expect(lands!.at).toBeGreaterThan(goes!.at);
  });
});

describe("what a card's play costs or brings, before the play", () => {
  it("Conga Line says how many it runs in, every go of it counted", () => {
    const s = room([["conga_line", false]], []);
    const es = encSim({ game, state: s, log: createLog(false) });
    es.enc.enemies.forEach((e, i) => void (e.hp = [5, 9, 12][i]!));
    const { o, card, key } = held(s, "conga_line");
    const t = turn(s);
    const n = cageOf(played(s, key).s).inCage.length;
    expect(n).toBeGreaterThan(1);
    expect(playNow(t.cage, pickOf(o, card), t.previews[key]!)).toBe(`It runs ${["", "one", "two", "three"][n]} of them into your cage.`);
  });

  it("Force It Shut shows the health its door takes", () => {
    for (const up of [false, true]) {
      const s = room([["final_round", up]], [2, 0]);
      const { key } = held(s, "final_round");
      const pv = turn(s).previews[key]!;
      expect(pv.hp).toBe(played(s, key).s.run.hp);
      expect(pv.hp).toBeLessThan(70);
    }
  });

  it("END TURN says what stays up with No Bar Wasted and Scaffolding made better, held or not", () => {
    // The two push 10 between them. No Bar Wasted puts up 5, Scaffolding made better 10, and it better lets one bar be over.
    for (const [cards, bars, payload, line] of [
      [["measure"], 5, "press", "The cell takes no bar"],
      [["measure"], 6, "press", "The cell takes no bar"],
      [["measure"], 7, "press", null],
      [["scaffolding"], 9, "press", "bars stay up"],
      [["measure", "scaffolding"], 0, "press", "bars stay up"],
      [["measure"], 0, "hold", "bars stay up"],
    ] as const) {
      let s = room(cards.map((k) => [k, true] as const), [1, 1], bars);
      for (const k of cards) s = played(s, held(s, k).key).s;
      const t = turn(s);
      const end = t.ends.find((e) => e.payload === payload)!;
      expect([cards, bars, end.does]).toEqual([cards, bars, "shut"]);
      const after = played(s, end.key).s;
      expect([cards, bars, end.barsLeft]).toEqual([cards, bars, cageOf(after).bars]);
      expect([cards, bars, end.barsLeft > 0]).toEqual([cards, bars, line !== null]);
      if (line !== null) expect(endLine(end, t.cage)).toContain(line);
      if (line !== null) expect(endLine(end, t.cage)).toContain(`${end.barsLeft} bars stay up`);
    }
  });
});
