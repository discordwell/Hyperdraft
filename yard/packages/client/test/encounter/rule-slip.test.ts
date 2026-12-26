// The slip with a case's odd rule (encounter/Says.tsx): out large until he has seen it, then folded into its sign.

import { createElement } from "react";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import type { Action, CaseId, EncounterView, TuningName } from "@yard/core";
import type { CaseRoom, CaseView } from "@yard/mechanics";
import { noir } from "@yard/content-noir";
import { CaseBand } from "../../src/encounter/CaseBand.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { UnderFile } from "../../src/encounter/Says.tsx";
import { StoreContext, useSnap } from "../../src/shared/app/context.tsx";
import { isBack } from "../../src/shared/app/pace.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { mounted } from "../mounted.ts";
import { shown } from "../shared/stands.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt } from "./helpers.ts";

beforeAll(assets);
beforeEach(() => {
  vi.stubGlobal("HTMLElement", class {});
  vi.stubGlobal("KeyboardEvent", class {});
  vi.stubGlobal("requestAnimationFrame", () => 0);
});

const modelOf = (store: Store) => encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!;
/** What lies under the case's file, and a press somewhere on the page. */
async function under(store: Store) {
  const File = () => (useSnap(), createElement(UnderFile, { m: modelOf(store), tabs: false, fit: 1, reduced: true }));
  const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(File)));
  return {
    page,
    /** The words that are out, or the sign they fold into. */
    out: () => page.of("div").flatMap((d) => (d["data-region"] === "rule-sign" ? ["sign"] : d["data-region"] === "says" ? [d["data-out"] === "true" ? d["data-words"] : "goes"] : [])).join(" "),
    press: () => page.tells("pointerdown", { button: 0, target: null }),
  };
}
/** The run's first case, the opening's words before it; whoever has played before, his first fight shows him nothing. */
function begun(difficulty: "regular" | "hard", tuning?: string) {
  const { store, clock } = testStore();
  store.newRun(difficulty, { seed: 1, coldOpen: "night_court", ...(tuning === undefined ? {} : { tuning: tuning as TuningName }) });
  store.markTaught("step");
  clock.advance(1000);
  return { store, clock };
}

// Regression (2026-12-24, by finger from the title): the case lies ready under the black page with the run's hook, and the
// one press that took the page away folded the rule too, so whoever began at the title never saw it large.
it("the press that takes the opening's black page away leaves the odd rule out; the next one folds it", async () => {
  const { store, clock } = begun("regular");
  store.advancePrologue(true);
  expect(store.getSnapshot().prologue?.phase).toBe("black");
  const { page, out, press } = await under(store);
  for (let i = 0; i < 9 && store.getSnapshot().prologue !== null; i++) {
    await press();
    await page.after(() => store.advancePrologue());
  }
  await page.after(() => clock.advance(2000));
  expect([store.getSnapshot().prologue, out()]).toEqual([null, "rule"]);
  await press();
  expect(out()).not.toContain("rule");
});

// Regression (somebody who had won, 2026-12-25): what else there is to know of a rule was said only at the sign the slip folds
// into, so whoever read the large words before his first card played that turn without it.
it("out, it says to whoever points at it what its large words leave out, in every case", async () => {
  const said: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    const { store } = shown(firstTurnState(noir, id, { hard: true }));
    const more = (modelOf(store).enc.mech?.["case"] as CaseView | undefined)?.says?.more;
    if (more === undefined) continue;
    const { page } = await under(store);
    expect(page.of("span").find((x) => x["class"] === "enc-says")?.["data-tip-line"], id).toBe(more);
    said.push(id);
  }
  expect(said).toContain("visiting_hours");
});

// Regression (a stranger with a phone, 2026-12-24): whoever begins a run as Dot tells it learned in the fourth turn that a
// beaten man gets up. What is different with the cards in one's hand is said in the run's first fight, before its own odd rule.
it("a run somebody else tells says first what is different with the cards, and the case's own rule after it, one at a time", async () => {
  // Nothing is different with the Judge's own cards.
  for (const [tuning, said] of [["deal-dot", ["telling", "rule", "sign"]], ["deal-judge-birdsall", ["rule", "sign", "sign"]]] as const) {
    const { store, clock } = begun("hard", tuning);
    while (store.getSnapshot().prologue !== null) store.advancePrologue(true);
    clock.advance(2000);
    const { page, out, press } = await under(store);
    const seen = [out()];
    for (let i = 0; i < 2; i++) {
      await press();
      await page.after(() => new Promise((r) => setTimeout(r, 160)));
      seen.push(out());
    }
    expect(seen).toEqual(said);
  }
});

// Regression (2026-12-25): with a case's odd rule out on its first turn, UNDO held and the line of an earlier case that has no
// such rule pressed, the slip went back into the file saying a rule that room does not have, and the whole page was blank.
it("the way back from a case with an odd rule into one that has none leaves the page standing, and so does the way on again", async () => {
  let frames = 0;
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => (frames++, setTimeout(() => (frames--, f()), 0)));
  const { store, clock } = shown(firstTurnState(noir, "somebodys_been_in_her_room", { oneBlow: true }));
  const now = () => store.getSnapshot().obs!;
  const oddRule = (id: CaseId): boolean => (noir.content.cases[id]!.mech?.["case"] as CaseRoom | undefined)?.says !== undefined;
  const ruled = () => now().screen.view === "encounter" && oddRule((now().screen as EncounterView).case.id);
  const press = (is: (a: Action) => boolean) => (clock.advance(1000), store.press(now().legal.find((l) => is(l.action))!.key));
  press((a) => a.t === "play");
  press((a) => a.t === "takeCard");
  press((a) => a.t === "follow" && ((target) => target.kind === "case" && oddRule(target.case))(noir.content.leads[a.lead]!.target));
  clock.advance(1000);
  expect(ruled()).toBe(true);
  const Fight = () => (useSnap(), createElement(CaseBand, { m: modelOf(store), preview: null }));
  const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(Fight)));
  const slip = () => page.of("div").some((d) => d["data-region"] === "says");
  expect(slip()).toBe(true);
  await page.after(async () => store.openWay(true));
  const on = store.way()!.lines.find((l) => l.where === "here")!.at;
  for (const at of [0, on, 0]) {
    await page.after(async () => (store.goTo(at), clock.advance(1000)));
    expect([ruled(), slip()]).toEqual([at === on, at === on]);
  }
  // A page just gone back to makes no sound until it stands, and whatever this worker plays next would make none either.
  await vi.waitUntil(() => frames === 0 && !isBack());
});
