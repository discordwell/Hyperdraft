// What the page shows of the cards the Other Mr. Sloane plays at you (docs/yard/four-dollars/fights.md, 58) is what comes.
// Regression (somebody new to him, 2026-12-24): his numbers for the next turn were those of the cards you then drew
// yourself, three cards lay before him where he played two, and on the first turn, on which he does nothing, END TURN said
// that nobody knows.

import { describe, expect, it } from "vitest";
import type { CardUid, EncounterView, GameEvent, GameState, LogEntry } from "@yard/core";
import { endTurnPlan, legalActions, observe, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { intentChips } from "../../src/encounter/chips.ts";
import { faceUpAt, laidBy, laidOut } from "../../src/encounter/FaceUp.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, phoneFrame, render } from "./helpers.ts";

const HIM = "the_other_mr_sloane";
/** Cards that hit, that cover, that do both or neither, that look at the pile or put something on it, that count who is about to attack, and that hit three times or give you Grit. */
const DECK = ["haymaker", "duck", "sleeve_card", "case_file", "jab", "second_look", "keep_an_eye_out", "palm_a_card", "legman", "caught_red_handed", "mutual_friend", "flurry", "bad_temper"];

const viewOf = (s: GameState): EncounterView => {
  const { screen } = observe(noir, s);
  if (screen.view !== "encounter") throw new Error("no fight");
  return screen;
};
const flat = (xs: readonly LogEntry[], within: readonly string[] = []): readonly { readonly e: GameEvent; readonly within: readonly string[] }[] => xs.flatMap((x) => ("block" in x ? flat(x.children, [...within, x.block]) : [{ e: x, within }]));

/** What the page shows of him if the turn ends now with this pitch, and what then comes. */
function both(s: GameState, payload: string): { readonly shown: unknown; readonly comes: unknown; readonly sure: boolean } {
  const v = viewOf(s), plan = endTurnPlan(noir, s, payload)!, him = plan.actors.find((a) => a.uid === v.enemies[0]?.uid);
  const chips = him?.intent == null || !him.acts ? [] : intentChips(him.intent, { actor: him.statuses, you: v.statuses, meter: v.meter, steps: v.beats.flatMap((b) => b.steps) });
  const n = (sym: string) => Number(chips.find((c) => c.sym === sym)?.n ?? 0);
  const next = step(noir, s, { t: "endTurn", payload: payload as never });
  if (!next.ok) throw new Error("the turn does not end");
  // What a closed case gives back comes after it.
  const over = next.state.screen.screen !== "encounter";
  const his = flat(next.events).filter((x) => x.within.includes("enemyAct"));
  const sum = (of: (e: GameEvent) => number) => his.reduce((k, x) => k + of(x.e), 0);
  return {
    sure: plan.unknown.length === 0,
    shown: { cards: laidBy(plan).map((c) => c.uid), hits: laidBy(plan).reduce((k, c) => k + c.hits, 0) === n("fist") ? n("fist") : "his number is not that of his cards", covers: n("shield"), lost: over ? 0 : plan.lost },
    comes: {
      cards: his.flatMap(({ e }) => (e.e === "cardMoved" && e.from === "window" && e.to === "discard" ? [e.card] : [])),
      hits: sum((e) => (e.e === "hit" && e.target.unit === "player" ? e.amount : 0)),
      covers: sum((e) => (e.e === "block" && e.unit.unit === "enemy" && e.delta > 0 ? e.delta : 0)),
      lost: over ? 0 : s.run.hp - next.state.run.hp,
    },
  };
}

describe("the cards he will play at you", () => {
  it("on your first turn none lies there, no number stands, and nothing is unknown", () => {
    for (const hard of [false, true]) {
      const s = firstTurnState(noir, HIM, hard ? { hard } : {}), v = viewOf(s), plan = endTurnPlan(noir, s, "")!;
      expect([v.faceUp, plan.unknown, plan.lost]).toEqual([0, [], 0]);
      const { intent, justIn, statuses } = v.enemies[0]!;
      const chips = intentChips(intent!, { actor: statuses, you: v.statuses, meter: v.meter, steps: [] });
      // What he does a turn later is told as what it is: so many cards, and which they are nobody knows yet.
      expect([justIn, chips.map((c) => [c.sym, c.n, c.hit])]).toEqual([true, [["deck", hard ? "3" : "2", null]]]);
    }
  });

  it("after every one of your acts, what lies there, his two numbers and what END TURN takes are what comes if the turn ends there", () => {
    let seen = 0, unsure = 0;
    const turns = new Set<number>();
    for (let seed = 1; seed <= 8; seed++) {
      let s = firstTurnState(noir, HIM, { seed, cards: DECK, ...(seed % 2 === 0 ? { hard: true as const } : {}) });
      s = structuredClone(s);
      s.run.hp = s.run.maxHp = 400;
      let r = seed * 7919;
      for (let act = 0; act < 45 && s.screen.screen === "encounter"; act++) {
        const all = legalActions(noir, s);
        const pitches = all.flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload as string] : []));
        // With nothing pitched, and with something: a pitch may settle who signed, or take the card on top.
        for (const pitch of pitches.length === 0 ? [] : ["", pitches[r % pitches.length]!]) {
          const { shown, comes, sure } = both(s, pitch);
          if (sure) { expect(shown, `seed ${seed}, act ${act}, pitched "${pitch}"`).toEqual(comes); seen++; turns.add(viewOf(s).turn); } else unsure++;
        }
        // Mostly a card played, now and then a turn ended, with or without a pitch.
        r = (r * 48271) % 2147483647;
        const [plays, ends] = [all.filter((l) => l.action.t !== "endTurn"), all.filter((l) => l.action.t === "endTurn")];
        const from = plays.length > 0 && (ends.length === 0 || r % 4 !== 0) ? plays : ends;
        const next = step(noir, s, from[(r >> 3) % from.length]!.action);
        if (!next.ok) throw new Error("not legal");
        s = next.state;
      }
    }
    expect(seen).toBeGreaterThan(300);
    expect(unsure).toBeLessThan(seen / 5);
    expect(turns.size).toBeGreaterThan(3);
  });

  it("the page lays out just those, as many as he plays", async () => {
    await assets();
    const next = step(noir, firstTurnState(noir, HIM, { hard: true, cards: DECK }), { t: "endTurn", payload: "" as never });
    if (!next.ok) throw new Error("no second turn");
    const { store, clock } = testStore();
    store.load(new Session(noir, next.state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    store.timeline.finish();
    const plan = endTurnPlan(noir, next.state, "")!, plays = plan.actors[0]!.plays!;
    expect(plays).toHaveLength(3);
    expect(render(store).match(/data-face-up="/g)).toHaveLength(3);
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), noir.content)!;
    expect(laidOut(m)).toEqual(plays);
    // Each says what it does in his hands, and together they are what comes.
    const does = laidBy(plan);
    expect([does.map((d) => d.uid), does.reduce((n, d) => n + d.hits, 0)]).toEqual([plays, plan.total]);
    expect(render(store).match(/data-does="/g)).toHaveLength(3);
    // While the turn ends they lie there as they did, until he plays each.
    store.setSettings({ speed: "normal" });
    expect(store.press(store.endTurnKey()!)).toBeNull();
    clock.advance(60);
    expect(store.timeline.busy()).toBe(true);
    expect(render(store).match(/data-does="/g)).toHaveLength(3);
    // Held for the turn, he plays none, whatever lies on top.
    expect(faceUpAt({ ...m, laid: [] })).toEqual([]);
  });

  // Regression (somebody new to him, 2026-12-24): on the last step you stood so near him that his cards lay at not half their
  // size for the rest of the fight, "CONNECTIO / NS" on one of them.
  it("they lie as large on the last step as on the first", async () => {
    await assets();
    const wide = (s: GameState): readonly number[] => {
      const { store } = testStore();
      store.load(new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
      store.timeline.finish();
      return [frameAt(1728, 934), phoneFrame()].map((f) => faceUpAt(encounterModel(store.getSnapshot(), f, noir.content)!)[0]!.rect.w);
    };
    // Every turn as much as may be goes on the case, until some of it is on throwing him out.
    let s = firstTurnState(noir, HIM, { hard: true, cards: Array.from({ length: 48 }, (_, i) => (i % 2 === 0 ? "sweet_talk" : "cross_reference")) });
    s = structuredClone(s);
    s.run.hp = s.run.maxHp = 400;
    const onTheLast = () => viewOf(s).beats[1]!.steps[0]!.placed;
    const turns: (readonly number[])[] = [];
    for (let t = 0; t < 8 && onTheLast() === 0; t++) {
      const pitches = legalActions(noir, s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload as string] : []));
      const next = step(noir, s, { t: "endTurn", payload: pitches.reduce((a, b) => (b.length > a.length ? b : a), "") as never });
      if (!next.ok) throw new Error("the turn does not end");
      s = next.state;
      turns.push(wide(s));
    }
    expect([onTheLast() > 0, viewOf(s).faceUp]).toEqual([true, 3]);
    const [first, last] = [turns[0]!, turns.at(-1)!];
    last.forEach((w, i) => expect(w, `${i === 0 ? "desk" : "phone"}: ${JSON.stringify(turns)}`).toBeGreaterThan(0.85 * first[i]!));
  });
});
