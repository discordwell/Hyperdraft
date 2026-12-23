// The casebook as a page. Regression (a stranger, 2026-12-23): it opened at the bottom of a machine's log beside an empty
// column, its red number never went out, and what was only spoken (the gray Packard, the gentleman Dot feared, the
// reporter's notebook) was written nowhere.

import type { ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, expect, it } from "vitest";
import type { FlagId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { RAGMAN_PAYING, WORD_OUT } from "../../../content-noir/src/act1/flags.ts";
import { HisInFight } from "../../src/shared/ui/His.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import type { JournalEntry } from "../../src/shared/session/journal.ts";
import { casebook, unread } from "../../src/shared/session/found.ts";
import { Drawers } from "../../src/run/drawers/Drawers.tsx";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, tagsWith } from "../encounter/helpers.ts";

beforeAll(assets);

const entry = (day: number, more: Partial<JournalEntry>): JournalEntry => ({ key: "k", name: "n", t: "endTurn", act: 1, day, caseName: null, lines: [], ...more });
const closes = (day: number, words: string): JournalEntry => entry(day, { told: { scene: { where: "scene", speaker: "bust/vendor", lines: [words], leads: [] }, office: [] } });
const knows = (...flags: FlagId[]): Parameters<typeof casebook>[1] => ({ act: 1, flags, flagMeanings: Object.fromEntries(flags.map((f) => [f, noir.content.flags[f]!.meaning])) });

it("puts what was only spoken under its day, the newest day first", () => {
  const days = casebook(
    [closes(3, "It's a gray Packard, he says, and he never saw the man who pays him."), closes(4, "That reporter's notebook was all bums going missing out of the jungle."), entry(4, { flags: [WORD_OUT] }), closes(7, "It wasn't the Ragman that Dot was scared of, mister. It was some gentleman.")],
    knows(WORD_OUT),
    noir.content,
  );
  expect(days.map((d) => [d.day?.day, d.notes])).toEqual([
    [7, ["Dot feared some gentleman, not the Ragman."]],
    [4, ["A reporter's notebook: men missing from the jungle.", noir.content.flags[WORD_OUT]!.meaning]],
    [3, ["The car after Dot is a gray Packard."]],
  ]);
});

it("counts on its tab the lines it marks, and none once it has been open", () => {
  const { store } = testStore();
  const s = firstTurnSession(noir, "the_tin_derby", { day: 9, flags: [RAGMAN_PAYING] });
  s.journal.push(closes(3, "It's a gray Packard, he says, and he never saw the man who pays him."), entry(8, { flags: [RAGMAN_PAYING] }));
  store.load(s);
  const page = (what: ReactElement): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: frameAt(1728, 934) }, what)));
  const open = (): string => page(createElement(Drawers, { kind: "casebook" }));
  const marks = (): number => tagsWith(open(), { "data-new": "true" }).length;
  const onTab = (): string | undefined => /data-control="casebook"[^]*?<small>(\d+)<\/small>/.exec(page(createElement(HisInFight, { purse: false, u: 1 })))?.[1];
  expect(marks()).toBe(s.casebook().flatMap((d) => d.notes).length);
  expect(onTab()).toBe(String(marks()));
  store.readCasebook();
  expect(marks()).toBe(0);
  expect(onTab()).toBeUndefined();
  // The log is behind it, not on it.
  expect(open()).not.toContain("data-log-turn");
  expect(unread(s.casebook(), s.read).size).toBe(0);
});
