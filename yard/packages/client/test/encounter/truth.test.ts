// The screen tells the truth (audit 5.6 item 7; ui-v2 D21): ending the turn
// costs exactly the heart tag's HP, and each hit deals its chip's number. The
// owner will not playtest, so what the screen shows must be what the rules do.
// Each reference state (hooks/reference.ts) is drawn as the page draws it, its
// chips and tag read back from the markup; then the same state ends its turn
// through core's own `step`, and every hit on Augie and every HP he loses in
// the enemy turn is compared with what was drawn. A played run does the same
// at every end of turn, through the model the screen draws from.

import { describe, expect, it } from "vitest";
import type { EncounterView, EventBlock, GameEvent, GameState, LogEntry } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { BOT_DEFAULTS, SearchBot, publicModel } from "@yard/sim";
import { REFERENCES, referenceState, stagedGame } from "../../src/shared/hooks/reference.ts";
import { referenceSession } from "../../src/shared/hooks/fixtures.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { intentChips } from "../../src/encounter/chips.ts";
import { forecast } from "../../src/encounter/forecast.ts";
import { heartNow } from "../../src/encounter/PlayerPlate.tsx";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, render } from "./helpers.ts";

/** What the enemy turn did to Augie: each enemy's hits on him (before Block), in act order, and the HP he lost. */
type Landed = { readonly hits: ReadonlyMap<number, number[]>; readonly lost: number };

const isBlock = (x: LogEntry): x is EventBlock => "block" in x && "children" in x;

function walk(entries: readonly LogEntry[], visit: (e: GameEvent, within: readonly EventBlock[]) => void, open: (b: EventBlock) => void, within: readonly EventBlock[] = []): void {
  for (const x of entries) {
    if (isBlock(x)) {
      open(x);
      walk(x.children, visit, open, [...within, x]);
    } else visit(x, within);
  }
}

/** Reads the enemy turn out of an end of turn's events: an `enemyAct` block is opened for each enemy in board order (enemy-turn.ts). */
function landed(events: readonly EventBlock[], order: readonly number[]): Landed {
  const hits = new Map<number, number[]>();
  let lost = 0;
  // Every act block counts, an empty one too (an enemy whose action does nothing opens one and emits nothing).
  const acts = new Map<EventBlock, number>();
  walk(
    events,
    (e, within) => {
      if (within.find((b) => b.block === "enemyTurn") === undefined) return;
      const act = within.find((b) => b.block === "enemyAct");
      if (e.e === "hit" && e.target.unit === "player" && act !== undefined) {
        const uid = order[acts.get(act)!]!;
        hits.set(uid, [...(hits.get(uid) ?? []), e.amount]);
      }
      if (e.e === "hp" && e.unit.unit === "player" && e.delta < 0) lost -= e.delta;
    },
    (b) => {
      if (b.block === "enemyAct") acts.set(b, acts.size);
    },
  );
  return { hits, lost };
}

/** The chips each enemy's row draws, read from the page's markup: its hits as numbers, in order. */
function drawnHits(markup: string): Map<number, number[]> {
  const out = new Map<number, number[]>();
  let row: number | null = null;
  for (const m of markup.matchAll(/<[a-z]+\s[^>]*>/g)) {
    const tag = m[0];
    const of = tag.match(/data-intent-of="(\d+)"/);
    if (of !== null) {
      row = Number(of[1]);
      out.set(row, []);
    }
    const hit = tag.match(/data-chip-hit="(\d+)"/);
    const hits = tag.match(/data-chip-hits="(\d+)"/);
    if (hit !== null && hits !== null && row !== null) for (let k = 0; k < Number(hits[1]); k++) out.get(row)!.push(Number(hit[1]));
  }
  return out;
}

const endNow = (state: GameState, game = stagedGame) => {
  const o = observe(game, state);
  const end = o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0);
  if (end === undefined) throw new Error("no end of turn with nothing spent");
  const r = step(game, state, end.action);
  if (!r.ok) throw new Error("the end of turn was refused");
  return r.events;
};

describe("the screen tells the truth (audit 5.6 item 7)", () => {
  for (const ref of REFERENCES) {
    it(`${ref.id}: each hit lands its chip's number, and ending the turn costs the heart tag's HP`, async () => {
      await assets();
      const t = testStore();
      t.store.load(referenceSession(ref.id));
      t.clock.advance(400);
      const o = t.store.getSnapshot().obs!;
      if (o.screen.view !== "encounter") throw new Error("not an encounter");
      const enc = o.screen;
      for (const [w, h] of [
        [1440, 900],
        [1024, 768],
      ] as const) {
        const markup = render(t.store, frameAt(w, h));
        const drawn = drawnHits(markup);
        const tag = markup.match(/data-heart-tag="(\d+)"/);
        const shownLoss = tag === null ? 0 : Number(tag[1]);
        const after = landed(endNow(referenceState(ref.id)), enc.enemies.map((e) => e.uid));
        // Every enemy has its row; every hit it lands is a chip's number, and it lands no hit its chips do not show.
        expect([...drawn.keys()].sort(), `${ref.id} rows`).toEqual(enc.enemies.map((e) => e.uid).sort());
        for (const e of enc.enemies) expect(after.hits.get(e.uid) ?? [], `${ref.id}: ${e.name} ${e.uid}'s hits`).toEqual(drawn.get(e.uid) ?? []);
        // The tag: what the enemy turn takes after Block. No "?" on these states, so the number is the whole truth.
        expect(enc.incoming.unknown, ref.id).toBe(false);
        expect(after.lost, `${ref.id}: HP lost against the heart tag`).toBe(shownLoss);
      }
    });
  }

  it("holds at every end of turn of played runs, through the model the screen draws from", () => {
    let ends = 0;
    let hitsChecked = 0;
    for (const runSeed of [3, 11, 17, 29, 41]) {
      const session = Session.newRun(noir, { seed: runSeed, difficulty: "regular" }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
      let mirror: GameState = newRun(noir, { seed: seed(runSeed), difficulty: "regular", profile: NEW_CLIENT_PROFILE });
      const bot = new SearchBot(noir, BOT_DEFAULTS, true);
      for (let i = 0; i < 900; i++) {
        const obs = session.obs();
        if (obs.screen.view === "over") break;
        const choice = bot.decide(obs, publicModel(noir, mirror));
        const legal = obs.legal.find((l) => l.key === choice.key)!;
        let check: (() => void) | null = null;
        if (legal.action.t === "endTurn" && obs.screen.view === "encounter") {
          const enc: EncounterView = obs.screen;
          const staged = legal.action.spend;
          const spend = session.previewSpend(staged, legal.action.optionalFirst);
          const heart = heartNow({ enc, enemyName: (uid) => `Enemy ${uid}` }, staged, spend === null ? null : forecast(spend, enc, staged));
          const chips = new Map(enc.enemies.map((e) => [e.uid, e.intent === null ? [] : intentChips(e.intent, { actor: e.statuses, you: enc.statuses, meter: enc.meter, stepName: (k) => k }).flatMap((c) => (c.hit === null ? [] : Array.from({ length: c.hit.hits }, () => c.hit!.perHit)))]));
          const before = mirror;
          check = () => {
            const r = step(noir, before, legal.action);
            if (!r.ok) throw new Error("mirror refused");
            const after = landed(r.events, enc.enemies.map((e) => e.uid));
            ends++;
            // The tag: exact unless it carries "?" (a hidden intent or an unseen card can change it).
            // A tag past his HP kills him: he loses what he has (the end of turn arms in two presses, SPEC §6.8).
            if (heart === null || !heart.unknown) expect(after.lost, `seed ${runSeed} turn ${enc.turn}: HP lost against the tag`).toBe(Math.min(obs.run.hp, heart?.loss ?? 0));
            // The chips: the intents as they stand with nothing spent (a spend's on-fill can send someone out first).
            if (staged.length === 0 && !enc.intentsHidden)
              for (const e of enc.enemies) {
                expect(after.hits.get(e.uid) ?? [], `seed ${runSeed} turn ${enc.turn}: ${e.name} ${e.uid}`).toEqual(chips.get(e.uid) ?? []);
                hitsChecked++;
              }
          };
        }
        const c = session.act(choice.key);
        if (!c.ok) throw new Error(`seed ${runSeed}: ${choice.key} refused`);
        check?.();
        const m = step(noir, mirror, c.action);
        if (!m.ok) throw new Error("mirror refused");
        mirror = m.state;
      }
    }
    expect(ends).toBeGreaterThan(100);
    expect(hitsChecked).toBeGreaterThan(50);
  });
});
