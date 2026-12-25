import { createElement } from "react";
import { beforeAll, expect, it, vi } from "vitest";
import type { Action, CaseId, EncounterView, TuningName } from "@yard/core";
import type { CaseRoom, CaseView } from "@yard/mechanics";
import { WITNESSES, noir } from "@yard/content-noir";
import { CaseBand } from "../../src/encounter/CaseBand.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { UnderFile } from "../../src/encounter/Says.tsx";
import { StoreContext, useSnap } from "../../src/shared/app/context.tsx";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { mounted } from "../../../shell/test/mounted.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt } from "./helpers.ts";

beforeAll(assets);

// Regression (2026-12-24, the pictures of this change): the rule's slip kept clear of one chip over each man's head, and
// the arrow of the next turn before it lay on the slip's words, "Drop >", at Dutch Albrecht's Funeral; on a phone, where
// a head cost it as much as a chip, a row lay on it in many cases. The chips are drawn over it, so it goes over a head first.
// The owner, 2026-12-24: at Settings' largest words nothing lies over a number.

// Regression (2026-12-24, by finger from the title): the case lies ready under the black page with the run's hook, and the
// one press that took the page away folded the rule too, so whoever began at the title never saw it large.
it("the press that takes the opening's black page away leaves the odd rule out; the next one folds it", async () => {
  const { store, clock } = testStore();
  store.newRun("regular", { seed: 1, coldOpen: "night_court" });
  clock.advance(1000);
  store.advancePrologue(true);
  expect(store.getSnapshot().prologue?.phase).toBe("black");
  // Somebody who has played before: his first fight shows him nothing.
  store.markTaught("step");
  const File = () => {
    useSnap();
    return createElement(UnderFile, { m: encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!, tabs: false, fit: 1, reduced: true });
  };
  vi.stubGlobal("HTMLElement", class {});
  vi.stubGlobal("KeyboardEvent", class {});
  const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(File)));
  const out = () => page.of("div").some((d) => d["data-region"] === "says" && d["data-out"] === "true");
  const press = () => page.tells("pointerdown", { button: 0, target: null });
  expect(out()).toBe(true);
  for (let i = 0; i < 9 && store.getSnapshot().prologue !== null; i++) {
    await press();
    await page.after(() => store.advancePrologue());
  }
  await page.after(() => clock.advance(2000));
  expect(store.getSnapshot().prologue).toBeNull();
  expect(out()).toBe(true);
  await press();
  expect(out()).toBe(false);
});

// Regression (somebody who had won, 2026-12-25): what else there is to know of a rule was said only at the sign the slip folds
// into, so whoever read the large words before his first card played that turn without it.
it("out, the odd rule's slip says to whoever points at it what its large words leave out, in every case", async () => {
  vi.stubGlobal("HTMLElement", class {});
  vi.stubGlobal("KeyboardEvent", class {});
  const said: string[] = [];
  for (const id of Object.keys(noir.content.cases)) {
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, id, { hard: true }));
    clock.advance(400);
    const m = encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!;
    const more = (m.enc.mech?.["case"] as CaseView | undefined)?.says?.more;
    if (more === undefined) continue;
    const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(UnderFile, { m, tabs: false, fit: 1, reduced: true })));
    expect(page.of("span").find((x) => x["class"] === "enc-says")?.["data-tip-line"], id).toBe(more);
    said.push(id);
  }
  expect(said).toContain("visiting_hours");
});

// Regression (a stranger with a phone, 2026-12-24): whoever begins a run as Dot tells it learned in the fourth turn that a
// beaten man gets up. What is different with the cards in one's hand is said in the run's first fight, before its own odd rule.
it("a run somebody else tells says first what is different with the cards, and the case's own rule after it, one at a time", async () => {
  vi.stubGlobal("HTMLElement", class {});
  vi.stubGlobal("KeyboardEvent", class {});
  const says = async (id: keyof typeof WITNESSES) => {
    const { store, clock } = testStore();
    store.newRun("hard", { seed: 1, coldOpen: "night_court", tuning: `deal-${id}` as TuningName });
    store.markTaught("step");
    clock.advance(1000);
    while (store.getSnapshot().prologue !== null) store.advancePrologue(true);
    clock.advance(2000);
    const File = () => {
      useSnap();
      return createElement(UnderFile, { m: encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!, tabs: false, fit: 1, reduced: true });
    };
    const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(File)));
    const at = () => page.of("div").filter((d) => d["data-region"] === "says" || d["data-region"] === "rule-sign").map((d) => (d["data-region"] === "rule-sign" ? "sign" : d["data-out"] === "true" ? d["data-words"] : "goes")).join(" ");
    const seen = [at()];
    for (let i = 0; i < 2; i++) {
      await page.tells("pointerdown", { button: 0, target: null });
      await page.after(() => new Promise((r) => setTimeout(r, 160)));
      seen.push(at());
    }
    await page.away();
    return seen;
  };
  expect(await says("dot")).toEqual(["telling", "rule", "sign"]);
  // Nothing is different with the Judge's own cards.
  expect(await says("judge-birdsall")).toEqual(["rule", "sign", "sign"]);
});

// Regression (2026-12-25): with a case's odd rule out on its first turn, UNDO held and the line of an earlier case that has no
// such rule pressed, the slip went back into the file saying a rule that room does not have, and the whole page was blank.
it("the way back from a case with an odd rule into one that has none leaves the page standing, and so does the way on again", async () => {
  vi.stubGlobal("HTMLElement", class {});
  vi.stubGlobal("KeyboardEvent", class {});
  vi.stubGlobal("requestAnimationFrame", () => 0);
  const { store, clock } = testStore();
  store.load(firstTurnSession(noir, "somebodys_been_in_her_room", { oneBlow: true }));
  const now = () => store.getSnapshot().obs!;
  const oddRule = (id: CaseId): boolean => (noir.content.cases[id]!.mech?.["case"] as CaseRoom | undefined)?.says !== undefined;
  const ruled = () => now().screen.view === "encounter" && oddRule((now().screen as EncounterView).case.id);
  const press = (is: (a: Action) => boolean) => (clock.advance(1000), store.press(now().legal.find((l) => is(l.action))!.key));
  expect(ruled()).toBe(false);
  press((a) => a.t === "play");
  press((a) => a.t === "takeCard");
  press((a) => a.t === "follow" && ((target) => target.kind === "case" && oddRule(target.case))(noir.content.leads[a.lead]!.target));
  clock.advance(1000);
  expect(ruled()).toBe(true);
  const Fight = () => (useSnap(), createElement(CaseBand, { m: encounterModel(store.getSnapshot(), frameAt(1728, 934), noir.content)!, preview: null }));
  const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(Fight)));
  const slip = () => page.of("div").some((d) => d["data-region"] === "says");
  expect(slip()).toBe(true);
  await page.after(async () => store.openWay(true));
  const on = store.way()!.lines.find((l) => l.where === "here")!.at;
  for (const at of [0, on, 0]) {
    await page.after(async () => (store.goTo(at), clock.advance(1000)));
    expect([ruled(), slip()]).toEqual([at === on, at === on]);
  }
  await page.away();
});
