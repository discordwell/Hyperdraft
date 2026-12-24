// What a finger held on a press that goes, buys or chooses is told (shared/ui/Tip.tsx): the words are on the press itself,
// `data-tip-line`. Regression (somebody new on a phone, 2026-12-24): FOLLOW, Rosa's choices, and the casebook, the folder and the
// telephone in the office were held to ask what they are, and said nothing.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { Screen } from "../../src/shared/app/App.tsx";
import { BETWEEN } from "../../src/shared/app/parts.ts";
import type { Hub, Store } from "../../src/shared/app/store.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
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

  it("is told what each answer to a caller costs and brings", () => {
    const answers = tags(at((o) => o.screen.view === "board" && o.screen.caller !== undefined)).filter((t) => t.includes("caller-way"));
    expect(answers.length).toBeGreaterThan(1);
    expect(answers.filter(saysNothing)).toEqual([]);
  });
});
