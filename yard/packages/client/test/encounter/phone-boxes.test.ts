// The box that stops a man, on a phone. Regression (a player at Lindauer's on turn 5, 2026-12-24): with five men in the
// room the Doorway's box lay wholly under the next man's 17, where a finger read his blow; and the raised card had PLAY and
// SPEND beside it, and no press for the stop.

import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type { CardUid, CaseId, GameState } from "@yard/core";
import { spendAction, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { answerFor, stopsOf } from "../../src/encounter/answer.ts";
import { stepsOf } from "../../src/encounter/beats.ts";
import type { Chip } from "../../src/encounter/chips.ts";
import { intentChips } from "../../src/encounter/chips.ts";
import { placeRow } from "../../src/encounter/IntentChips.tsx";
import type { EncounterModel } from "../../src/encounter/model.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { AHEAD, rowsAt, waysAt } from "../../src/encounter/ways.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { overlaps } from "../../src/shared/layout/screens.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { edit, enc as stateOf, end } from "../../../protocol/test/truth/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, phoneFrame, render } from "./helpers.ts";

// The figures as tall as they are painted: whose head rises into the signs' lane goes by that.
beforeAll(async () => {
  await assets();
  await initAssets(noir.content, async () => null, async () => JSON.parse(readFileSync(new URL("../../art/manifest.json", import.meta.url), "utf8")));
});

function on(state: GameState): Store {
  const { store, clock } = testStore();
  store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  clock.advance(400);
  return store;
}

/** A digit of the chips' letters is no wider than this of its size. */
const DIGIT = 0.36;
const wide = (n: number | string, size: number): number => String(n).length * DIGIT * size;
const row = (widths: readonly number[], gap: number): number => widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, widths.length - 1);

/** How wide a chip is drawn at `u` (shared/ui/Sym.tsx SymChip, with its rider and what it takes). */
function chipW(c: Chip, u: number): number {
  let w = 4 + 42 * u;
  if (c.faces.length > 0) w += (13 + 22 * c.faces.length) * u;
  if ((c.times ?? 1) > 1) w += 3 * u + wide(`${c.times}x`, Math.max(12, 20 * u));
  if (c.n !== null) w += 3 * u + wide(c.n, 34 * u);
  if (c.n !== null && c.byThen !== null) w += 3 + 8 * u + Math.max(14, 16 * u) + (c.byThen.stacks > 0 ? u + wide(c.byThen.stacks, Math.max(15, 17 * u)) : 0);
  w += 28 * u * (c.takes?.length ?? 0);
  for (const r of c.riders) w += 4 + 41 * u + wide(r.stacks, 25 * u);
  return w;
}

/** The box's width at `u`, with what stands before it (AnswerSlot.tsx). */
const boxW = (u: number, gold: number | null): number => Math.max(38 * u, 6 + 36 * u + (gold === null ? 0 : 3 * u + wide(gold, 28 * u))) + 2 * u;

/** Where a man's row stands, and the box in it, with `lids` over the stage. */
function rowOf(m: EncounterModel, i: number, lids: readonly Rect[]): { readonly row: Rect; readonly box: Rect | null; readonly k: number } {
  const l = m.layout, u = l.u, slot = l.chips[i]!, e = m.enc.enemies.find((x) => x.uid === m.pv.enemies[i]!.uid)!;
  const ctx = { actor: e.statuses, you: m.pv.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats) };
  // One just in does nothing now, the pause, and has his move behind it as the turn after's (ChipRow).
  const own = row(e.justIn || e.intent === null ? [4 + 42 * u] : intentChips(e.intent, ctx).map((c) => chipW(c, u)), 6 * u);
  const next = e.justIn ? e.intent : (e.next ?? null);
  const parts: number[] = [];
  let box: { readonly at: number; readonly w: number } | null = null;
  const now = e.justIn ? null : answerFor(m, e.uid);
  if (now !== null) {
    parts.push(boxW(u, now.gold));
    box = { at: 0, w: parts[0]! };
  }
  if (next !== null) {
    const s = u * AHEAD, before = 26 * s + row(intentChips(next, ctx).map((c) => chipW(c, s)), 3 * s), stop = next.stop === undefined ? 0 : boxW(s, next.stop.gold);
    if (box === null && stop > 0) box = { at: before, w: stop };
    parts.push(before + stop);
  }
  const tail = row(parts, 6 * u);
  const f = placeRow({ own, tail, line: 44 * u, high: (42 + 6 + 44) * u }, 6 * u, slot, 24 * u, lids, i === 0, l.chips.filter((_, j) => j !== i));
  const h = (f.lines === 2 ? 92 : 44) * u * f.k, x = f.slot.x + f.left;
  const from = f.lines === 2 ? x + (Math.max(own, tail) - tail) * f.k * (f.slot.align === "end" ? 1 : f.slot.align === "start" ? 0 : 0.5) : x + (own + 6 * u) * f.k;
  // In two lines what follows stands under what he does now.
  return { row: { x, y: f.slot.foot - h, w: f.w, h }, box: box === null ? null : { x: from + box.at * f.k, y: f.slot.foot - 44 * u * f.k, w: box.w * f.k, h: 44 * u * f.k }, k: f.k };
}

describe("on a phone, in every room with four and more men, through nine turns on Hard", () => {
  it("the box to press lies under no sign and over none, wherever the case's file ends", { timeout: 120_000 }, () => {
    const bad = new Set<string>(), signs = new Set<string>();
    let boxes = 0, least = 1;
    for (const id of Object.keys(noir.content.cases)) {
      const def = noir.content.cases[id as CaseId]!;
      if (def.enemies.length + def.waves.reduce((n, w) => n + w.enemies.length, 0) < 4) continue;
      let state = edit(firstTurnState(noir, id, { hard: true }), (s) => void Object.assign(stateOf(s).player, { hp: 100_000, maxHp: 100_000 }));
      for (let turn = 1; turn <= 9; turn++) {
        const store = on(state), m = encounterModel(store.getSnapshot(), phoneFrame(), noir.content);
        if (m === null) break;
        const plan = store.currentSession()!.plan([], false);
        // As wide as the file may be; the Dead Cart's room is full, and its file ends at 323 on the page.
        const file = id === "the_dead_cart_act3" ? { ...m.layout.band, w: 330 } : m.layout.band;
        if (waysAt(m, noir.content, plan === null ? null : { plan, staged: false }, [file]).some((w) => rowsAt(m).some((r) => overlaps({ ...r, x: r.x + 1, w: r.w - 2 }, w)))) signs.add(`${id}, turn ${turn}`);
        const { band, runBar } = m.layout;
        if (m.pv.enemies.length >= 4)
          for (const to of [0, 200, 320, 400, 430, 460, 500, 540, band.w]) {
            const lids = [{ ...band, w: to }, runBar];
            const rows = m.pv.enemies.map((_, i) => rowOf(m, i, lids));
            rows.forEach(({ box, k }, i) => {
              if (box === null) return;
              boxes++;
              least = Math.min(least, k);
              const on = [...lids, ...rows.flatMap((r, j) => (j === i ? [] : [r.row]))].findIndex((r) => overlaps({ x: box.x + 0.5, y: box.y + 0.5, w: box.w - 1, h: box.h - 1 }, r));
              // Nor out of his own stretch, where the next man's signs may be wider next turn.
              const { x, w } = m.layout.chips[i]!;
              if (on >= 0 || box.x + box.w > x + w + 0.5) bad.add(`${id}, turn ${turn}, the file to ${to}: man ${i + 1}'s box on ${on < 0 ? "the next man's side" : (["the file", "the buttons"][on] ?? "a man's signs")}, at ${k.toFixed(2)}`);
            });
          }
        const next = step(noir, state, spendAction([]), { events: false });
        if (!next.ok || next.state.screen.screen !== "encounter" || next.state.screen.enc.pending !== null) break;
        state = next.state;
      }
    }
    expect([...bad]).toEqual([]);
    // The room's sign and the door's stand clear of a man's whole row and not only of its middle. Regression (seen on a
    // phone, 2026-12-24): in the jungle the arrow of the first man's next move lay on the room's -1. At the Dead Cart whoever climbs down lay on the next man's, with the picture's top free over him.
    expect([...signs]).toEqual([]);
    expect(boxes).toBeGreaterThan(500);
    // Nobody's at the smallest a row is drawn, where it runs out of his stretch.
    expect(least).toBeGreaterThan(0.45);
  });
});

describe("a card raised on a phone whose symbol stops somebody", () => {
  /** The Raid Wagon on Hard, whose sergeant shows his move on the case a turn early and is stopped by lips, and what stands beside a raised card there. */
  const beside = (card: string): { readonly markup: string; readonly store: Store; readonly uid: number } => {
    const store = on(firstTurnState(noir, "the_raid_wagon_act2", { hard: true, cards: Array<string>(12).fill(card) }));
    const uid = enc(store).hand.find((h) => h.card === card)!.uid;
    store.select(uid);
    const markup = render(store, phoneFrame());
    return { markup: markup.slice(markup.indexOf("data-card-controls")), store, uid };
  };
  const pressed = (markup: string): string[] => [...markup.matchAll(/data-action-key="(answer:[^"]*)"/g)].map((x) => x[1]!);

  it("has STOP beside PLAY and SPEND, and it gives him the card", () => {
    const { markup, store, uid } = beside("sweet_talk");
    const him = enc(store).enemies.find((e) => e.answerAhead != null)!.uid;
    expect(markup).toMatch(/data-stop-press="\d+"[^>]*>STOP/);
    expect(markup).toContain("SPEND ▸");
    expect(pressed(markup)).toEqual([`answer:e${him}:${uid}:ahead`]);
    store.press(pressed(markup)[0]!);
    expect(enc(store).enemies.find((e) => e.uid === him)!.answerAhead ?? null).toBeNull();
    expect(enc(store).hand.map((h) => h.uid)).not.toContain(uid);
  });

  // Regression (the Wake, 2026-12-24): the press asked HIRED MOURNER 3 or HIRED MOURNER 5, no number stood on the men, and
  // the raised card lay over one of them.
  it("lights the men where more than one would take it, with the card out of their way, and the one pressed gets it", () => {
    let state = firstTurnState(noir, "the_wake_for_augie_sloane", { hard: true, day: 20, cards: Array<string>(12).fill("cross_reference") });
    for (let turn = 1; turn < 3; turn++) state = end(noir, state);
    const store = on(state);
    const { uid } = enc(store).hand.find((h) => h.card === "cross_reference")!;
    const m = encounterModel(store.getSnapshot(), phoneFrame(), noir.content)!;
    const men = stopsOf(m, uid).map((s) => s.uid);
    expect(men).toHaveLength(2);
    store.select(uid);
    const raised = render(store, phoneFrame());
    expect(raised).toContain("data-stop-asks");
    for (const { uid: he, name } of enc(store).enemies) expect(raised.slice(raised.indexOf("data-card-controls")), `${he}`).not.toContain(name.toUpperCase());
    store.aim(uid, true);
    const asks = render(store, phoneFrame());
    expect(asks).not.toContain("data-raised=");
    expect([...asks.matchAll(/data-aim-ring="(\d+)"/g)].map((x) => Number(x[1]))).toEqual(men);
    expect(asks).not.toContain('data-aim-solid="true"');
    expect([...asks.matchAll(/data-aim-target="true"/g)]).toHaveLength(2);
    const presses = [...new Set(pressed(asks))];
    expect(presses).toEqual(men.map((he) => `answer:e${he}:${uid}`));
    const held = enc(store).enemies.find((e) => e.uid === men[1])!.holds;
    expect(held).not.toEqual([]);
    expect(store.press(presses[1]!)).toBeNull();
    store.timeline.finish();
    expect(enc(store).enemies.find((e) => e.uid === men[1])!.holds ?? []).toEqual([]);
    expect(enc(store).enemies.find((e) => e.uid === men[0])!.holds).not.toEqual([]);
    expect(store.getSnapshot().aiming).toBeNull();
  });

  it("has none where nobody waits for its symbol", () => {
    const { markup } = beside("jab");
    expect(markup).not.toContain("data-stop-press");
    expect(markup).toContain("data-control=\"put-back\"");
  });
});
