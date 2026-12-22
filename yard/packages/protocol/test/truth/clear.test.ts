// What a blow that clears the room brings (rules 39, 180 to 182; ui-v2 D13, the
// aim preview): the observation's `ifCleared` is what the engine does when the
// last one standing falls. The kill fills its Defeat step first, the beat that
// opens takes the symbols held for it (ruling 10), and the case may close
// there; only a room still open brings the next wave.
//
// Regression (screen look 2, 2026-12-04, defect 1): `ifCleared` read only the
// waves, never the case track. The Ledger Cage's Ragman alone with three keys
// held for Out the rag chute showed "2 Ragpickers come in", and the blow
// filled Defeat the Ragman, the held keys filled the chute and the case
// closed; Big Sal alone with the ledger read showed "1 Goon and 1 Mugger come
// in again", and the kill closed the case. No test compared the promise with
// what the killing play does, and the random-play search the look ran never
// held symbols or left a boss alone with its Defeat the last step. So this one
// stands every enemy alone at 1 HP at every state of random encounters (a
// boss's Defeat with symbols held for the next beat among them) and holds the
// promise to every play that fells it.

import { describe, expect, it } from "vitest";
import type { EncounterView, EnemyUid, GameEvent, GameState, IfClearedView, LegalAction } from "@yard/core";
import { legalActions, observe, parseSpendPayload, step } from "@yard/core";
import { RAGMAN, THE_LEDGER_CAGE } from "@yard/content-noir";
import { edit, encounterOf, flat, noir, rand, randomAction, randomSetup, starter } from "./helpers.ts";

const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 80);

/** What a play that fells `uid` did, read from its events by hand: the case closing comes first, then who came in. */
function didOf(events: readonly GameEvent[]): string {
  const end = events.find((e) => e.e === "encounterEnded");
  if (end !== undefined && end.e === "encounterEnded" && end.result === "victory") return end.way === "passed" ? "passed" : "cracked";
  const again = events.some((e) => e.e === "waveIn" && e.why === "again");
  const came = new Map<string, number>();
  for (const e of events) if (e.e === "arrived") came.set(e.def, (came.get(e.def) ?? 0) + 1);
  if (came.size === 0) return "nothing";
  return `${again ? "again" : "next"} ${[...came].map(([k, n]) => `${n} ${k}`).join(", ")}`;
}

function promiseOf(c: IfClearedView | null): string {
  if (c === null) return "nothing";
  if (c.then === "passed" || c.then === "cracked") return c.then;
  return `${c.then} ${c.comes.map((a) => `${a.count} ${a.enemy}`).join(", ")}`;
}

/** A card that fills a step after its blow (Throw Him Out) is the aim preview's own play to read (client), not the room's. */
function fillsAfter(v: EncounterView, l: LegalAction): boolean {
  if (l.action.t !== "play") return false;
  const uid = l.action.card;
  const h = v.hand.find((x) => x.uid === uid);
  return h !== undefined && JSON.stringify(noir.content.cards[h.card]).includes('"op":"fill"');
}

/** `s` with only `uid` standing, at 1 HP and no Block. */
function alone(s: GameState, uid: EnemyUid): GameState {
  return edit(s, (c) => {
    if (c.screen.screen !== "encounter") return;
    c.screen.enc.enemies = c.screen.enc.enemies.filter((e) => e.uid === uid);
    c.screen.enc.enemies[0]!.hp = 1;
    c.screen.enc.enemies[0]!.block = 0;
  });
}

/** Each play that fells the one standing in `s`: the promise against what it did. */
function check(s: GameState, at: string, bad: string[], seen: Map<string, number>): void {
  const v = observe(noir, s).screen as EncounterView;
  // Somebody who is not yours to hit is never felled: he leaves as a step fills (The Women at the Gate), which the clear says nothing of.
  if (v.enemies[0]!.untouchable) return;
  const lone = v.enemies[0]!.uid;
  const promise = promiseOf(v.ifCleared);
  for (const l of legalActions(noir, s)) {
    if (l.action.t !== "play" || fillsAfter(v, l)) continue;
    const r = step(noir, s, l.action);
    if (!r.ok) continue;
    const events = flat(r.events);
    // Who leaves as a step fills (the Ashworth House's guests) was not felled.
    const fell = events.findIndex((e) => e.e === "defeated" && e.enemy === lone && e.how !== "fled");
    if (fell === -1) continue;
    // What the fall did, up to the card's next hit: a card's later hits move on to whoever came in (rule 70, LN447), and
    // what they do then is the aim preview's own play to read (client), as a fill after the blow is. A hit the kill's
    // own triggers deal is no attack (rule 64) and is part of the fall (the doubled pool's review, 2026-12-20: at 1500
    // encounters Mop the Floor's hit on the kill cut the reading before Gold Tooth's Fills brought the wave).
    const next = events.findIndex((e, i) => i > fell && e.e === "hit" && e.attack);
    const did = didOf(next === -1 ? events : events.slice(0, next));
    seen.set(did.split(" ")[0]!, (seen.get(did.split(" ")[0]!) ?? 0) + 1);
    if (did !== promise) bad.push(`${at} ${l.key}: promised "${promise}", did "${did}"`);
  }
}

describe("what clearing the room brings is what felling the last one standing does", () => {
  it("over random encounters, with each enemy left alone at 1 HP: every play that fells it does what ifCleared says", () => {
    const bad: string[] = [];
    const seen = new Map<string, number>();
    for (let i = 0; i < ENCOUNTERS; i++) {
      const r = rand(95_000_000 + i);
      let s: GameState = encounterOf(noir, { ...randomSetup(noir, r), hp: 999 }, 95_000_000 + i);
      for (let n = 0; n < 30 && s.screen.screen === "encounter"; n++) {
        const enc = s.screen.enc;
        if (enc.phase === "player" && enc.pending === null && enc.outcome === null)
          for (const e of enc.enemies) check(alone(s, e.uid), `seed ${i} turn ${enc.turn} alone ${e.enemy}`, bad, seen);
        const legal = legalActions(noir, s);
        const ends = legal.filter((l) => l.action.t === "endTurn");
        const most = Math.max(0, ...ends.map((l) => (l.action.t === "endTurn" ? parseSpendPayload(l.action.payload)!.spend.length : 0)));
        // Spend as much as it can, so symbols are held while only a Defeat is open.
        const big = ends.filter((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === most);
        const pick = big.length > 0 && r.chance(0.4) ? big[r.below(big.length)]! : randomAction(r, legal);
        const res = step(noir, s, pick.action, { events: false });
        if (!res.ok) throw new Error("rejected");
        s = res.state;
      }
    }
    expect(bad.slice(0, 10)).toEqual([]);
    expect(seen.get("next") ?? 0).toBeGreaterThan(50);
    expect(seen.get("again") ?? 0).toBeGreaterThan(5);
    expect(seen.get("passed") ?? 0).toBeGreaterThan(20);
    expect(seen.get("cracked") ?? 0).toBeGreaterThan(5);
  }, 240_000);

  it("the Ledger Cage: the Ragman alone, the keys held for Out the rag chute; his fall cracks the case, and no Ragpicker comes", () => {
    // The look's game (keys-b.json) reached turn 5 this way; here the state is set as it stood: beats 1 and 2 and Dot's
    // page done, the Ragman's Defeat open with Out the rag chute after it, three keys held, the Ragman alone.
    let s = encounterOf(noir, { ...starter(noir, THE_LEDGER_CAGE), hp: 999 }, 4242);
    const steps = (x: GameState) => (x.screen.screen === "encounter" ? x.screen.enc.progress.beats : []);
    const last = steps(s).length - 1;
    s = edit(s, (c) => {
      if (c.screen.screen !== "encounter") return;
      const enc = c.screen.enc;
      const beats = enc.progress.beats;
      for (let b = 0; b < last; b++) for (const st of beats[b]!.steps) st.filled = st.key !== "defeat_the_ragman";
      enc.progress.held = { symbols: ["key", "key", "key"], wilds: 0 };
      enc.enemies = enc.enemies.filter((e) => e.enemy === RAGMAN);
      enc.enemies[0]!.hp = 1;
      enc.enemies[0]!.block = 0;
    });
    const v = observe(noir, s).screen as EncounterView;
    expect(v.beats.map((b) => b.steps.map((x) => `${x.key}${x.filled ? "*" : ""}`)).join(" > ")).toMatch(/defeat_the_ragman > out_the_rag_chute$/);
    expect(promiseOf(v.ifCleared)).toBe("cracked");
    const bad: string[] = [];
    check(s, "ledger cage", bad, new Map());
    expect(bad).toEqual([]);
  });
});
