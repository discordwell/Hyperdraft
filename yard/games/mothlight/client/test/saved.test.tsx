// A run in the browser's storage: the page is closed and opened again, by the same build or by a later one.

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { KEY, storageKey } from "../../../../packages/shell/src/game.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import client from "../index.tsx";
import { FORMS, onPage, tagsWith } from "./on-page.tsx";

const SLOT = storageKey(client.ns, KEY.save);
type Slot = { contentHash: string; state: GameState; undo: { base: GameState } | null };
/** This save as another build left it, changed as that build would have it. */
function byAnotherBuild(raw: string, change: (state: GameState) => void = () => {}): string {
  const slot = JSON.parse(raw) as Slot;
  for (const state of [slot.state, ...(slot.undo === null ? [] : [slot.undo.base])]) {
    Object.assign(state, { contentHash: "another-build" });
    change(state);
  }
  return JSON.stringify({ ...slot, contentHash: "another-build" });
}
/** The page opened on what the browser holds, and gone on with; null where the title has no Continue. */
function opened(storage: KeyValueStore): ReturnType<typeof onPage> | null {
  const p = onPage(null, { storage });
  if (tagsWith(p.html(), 'data-control="continue"').length === 0) return null;
  expect(p.store.send({ kind: "continue" })).toBeNull();
  p.store.settleNow();
  return p;
}
const holding = (raw: string): KeyValueStore & { readonly data: Map<string, string> } => {
  const storage = memoryStore();
  storage.setItem(SLOT, raw);
  return storage;
};
/** A Hard run in its first fight, a card played. */
function inFight(): ReturnType<typeof holding> {
  const storage = memoryStore(), p = onPage(null, { storage });
  p.store.newRun("hard", { seed: 7, intro: false });
  for (const what of [/^takeRelic/, /^travel/, /^play/]) p.press(what);
  return storage;
}
const standsAt = ({ store }: ReturnType<typeof onPage>) => { const { run, screen } = store.obs()!; return { run, screen }; };

// KEEP 45, 11 (2026-12-23): "I closed the page with 9 buttons and came back to 1, in the same fight." The save is that one, its recording left out.
it("has a stranger's 9 buttons in the fight they left, goes on, and has them still after a won fight and two more builds", () => {
  const storage = holding(readFileSync(new URL("./saved-e4ff0cef.json", import.meta.url), "utf8")), { state } = JSON.parse(storage.data.get(SLOT)!) as Slot, p = opened(storage)!;
  expect(standsAt(p)).toMatchObject({ run: { gold: 9, hp: state.run.hp, day: state.run.day }, screen: { view: "encounter" } });
  for (const on of FORMS) expect(p.html(on)).toContain('data-region="fight"');
  p.press("endTurn:");
  storage.setItem(SLOT, byAnotherBuild(storage.data.get(SLOT)!, (s) => {
    // More than anybody took for buttons: only the run's own mark tells them from gold.
    s.run.gold = 99;
    if (s.screen.screen === "encounter") for (const e of s.screen.enc.enemies) Object.assign(e, { hp: 1, block: 0 });
  }));
  const won = opened(storage)!;
  while (won.store.obs()!.screen.view === "encounter") won.press(/^play:\d+:e|^endTurn/);
  const left = standsAt(won);
  expect(left.run.gold).toBeGreaterThanOrEqual(99);
  for (let n = 0; n < 2; n++) {
    storage.setItem(SLOT, byAnotherBuild(storage.data.get(SLOT)!));
    expect(standsAt(opened(storage)!)).toEqual(left);
  }
});

// KEEP 11 (2026-12-22): every new build refused the run its player was in the middle of.
it("goes on with a fight another build saved, though its rules kept less of one then, and with its Undo", () => {
  const raw = inFight().data.get(SLOT)!, { screen } = (JSON.parse(raw) as Slot).state, { mech } = (screen as { enc: { mech: Record<string, object> } }).enc;
  const kept = [["", ""], ...Object.entries(mech).flatMap(([rule, of]) => Object.keys(of).map((what) => [rule, what] as const))] as const;
  expect(kept.length).toBeGreaterThan(4);
  for (const [rule, what] of kept) {
    const p = opened(holding(byAnotherBuild(raw, (s) => { if (rule !== "") delete (s.screen as { enc: { mech: Record<string, Record<string, unknown>> } }).enc.mech[rule]![what]; })));
    if (["", "next", "rising", "righted"].includes(what)) expect(p?.store.undo(), `without ${rule}.${what}`).toBe(true);
    // Whatever else it lacks, it opens and goes on, or it is refused whole.
    p?.press("endTurn:");
  }
});

// KEEP 11 (2026-12-22)
it("offers nothing to go on with where the save holds a card the game has not, and leaves the save as it is", () => {
  const raw = byAnotherBuild(inFight().data.get(SLOT)!, (s) => { for (const c of Object.values(s.run.deck)) Object.assign(c, { card: "gone" }); }), storage = holding(raw);
  expect(opened(storage)).toBeNull();
  expect(storage.data.get(SLOT)).toBe(raw);
});

// KEEP 45, 11 (2026-12-23): the page is closed in the middle of a turn.
it("has the same hand, the same Undo and the same next turn after the page was closed", () => {
  const storage = inFight(), p = opened(storage)!, again = opened(holding(storage.data.get(SLOT)!))!;
  expect(standsAt(again)).toEqual(standsAt(p));
  for (const page of [p, again]) page.press("endTurn:");
  expect(standsAt(again)).toEqual(standsAt(p));
  const turned = opened(holding(inFight().data.get(SLOT)!))!;
  expect(turned.store.undo()).toBe(true);
});
