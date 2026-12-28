// What a finger held on a press that goes, buys or chooses is told (shared/ui/Tip.tsx): the words are on the press itself,
// `data-tip-line`. Regression (somebody new on a phone, 2026-12-24): FOLLOW, Rosa's choices, and the casebook, the folder and the
// telephone in the office were held to ask what they are, and said nothing.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { WALK_IN, noir } from "@yard/content-noir";
import { RUN_CSS } from "../../src/run/style.ts";
import { Screen } from "../../src/shared/app/App.tsx";
import { BETWEEN } from "../../src/shared/app/parts.ts";
import type { Hub, Store } from "../../src/shared/app/store.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import { assets, phoneFrame } from "../encounter/helpers.ts";
import { frameSessions } from "../shared/frames.ts";
import { testStore } from "../shared/store-runs.ts";

beforeAll(async () => {
  await assets();
  await BETWEEN.load();
});

const page = (store: Store): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: phoneFrame() }, createElement(Screen, { frame: phoneFrame() }))));
const tags = (markup: string): string[] => [...markup.matchAll(/<(?:button|span)[^>]*>/g)].map((m) => m[0]);
const saysNothing = (tag: string): boolean => !/ data-tip-line="[^"]{12,}"/.test(tag);

/** The first page like this one, with him at `hub`. */
function at(want: (o: Observation) => boolean, hub?: Hub): string {
  const { store } = testStore();
  store.load([...frameSessions(want)][0]!.session);
  store.timeline.finish();
  if (hub !== undefined) store.goHub(hub);
  return page(store);
}
const morning = (o: Observation): boolean => o.screen.view === "board" && o.screen.caller === undefined && o.screen.leads.length > 1 && o.legal.some((l) => l.action.t === "follow");

describe("a finger held on a press", () => {
  it("is told what the things in the office are, the quiet telephone among them", () => {
    const things = tags(at(morning, { at: "office" })).filter((t) => /data-thing="(notebook|case_file|deck|calendar|wall_map|door)"|aria-label="Telephone"/.test(t) && !t.includes("<span data-thing"));
    expect(things.length).toBeGreaterThanOrEqual(5);
    expect(things.filter(saysNothing)).toEqual([]);
  });

  it("is told what FOLLOW does", () => {
    const follows = tags(at(morning, { at: "file" })).filter((t) => t.includes('data-move-on="follow"'));
    expect(follows.length).toBeGreaterThan(0);
    expect(follows.filter(saysNothing)).toEqual([]);
  });

  it("is told what every kind of lead does by its stamp on the card, and what hangs on the door", () => {
    const kinds = new Map<string, string>();
    for (const [nth, f] of [...frameSessions((o) => o.screen.view === "board" && o.screen.leads.some((l) => l.job !== undefined && l.job.id !== WALK_IN))].entries()) {
      if (nth > 40) break;
      const { store } = testStore();
      store.load(f.session);
      store.timeline.finish();
      store.goHub({ at: "file" });
      for (const t of tags(page(store))) if (t.includes("job-stamp")) kinds.set(/data-job="(\w+)"/.exec(t)![1]!, t);
    }
    expect(kinds.size).toBeGreaterThan(3);
    expect([...kinds.values()].filter(saysNothing)).toEqual([]);
    // Words on a thing no pointer reaches are told to nobody (a stranger's thumb on A LESSON, 2026-12-24).
    expect(RUN_CSS).toContain(".job-stamp {");
    expect(RUN_CSS).not.toMatch(/\.job-stamp \{[^}]*pointer-events: none/);
    const { store } = testStore(), { save } = [...frameSessions((o) => morning(o) && o.run.act === 1)][0]!.frame;
    store.load(saveSession(noir, { ...save, run: { ...save.run, day: 9 } }));
    store.goHub({ at: "office" });
    const nine = tags(page(store)).filter((t) => t.includes("data-on-door"));
    expect(nine).toHaveLength(1);
    expect(nine.filter(saysNothing)).toEqual([]);
  });

  it("is told what each answer to a caller costs and brings", () => {
    const answers = tags(at((o) => o.screen.view === "board" && o.screen.caller !== undefined)).filter((t) => t.includes("caller-way"));
    expect(answers.length).toBeGreaterThan(1);
    expect(answers.filter(saysNothing)).toEqual([]);
  });
});
