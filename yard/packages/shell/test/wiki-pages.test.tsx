// The pages of the wiki's frame as they are drawn: what stands on them and what does not.

import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Entries, FoeEntry } from "../../wiki/src/entries.ts";
import { ALL_SEEN, noEntries } from "../../wiki/src/entries.ts";
import type { Draw } from "../src/wiki/frame/draw.ts";
import { Found, resultsOf } from "../src/wiki/frame/Found.tsx";
import { madeOf, placeFrom } from "../src/wiki/frame/made.ts";
import { FoesPage } from "../src/wiki/frame/pages/foes.tsx";
import { HintsPage } from "../src/wiki/frame/pages/hints.tsx";
import { HowPage } from "../src/wiki/frame/pages/how.tsx";
import type { LitPage } from "../src/wiki/frame/state.ts";
import { FrameContext } from "../src/wiki/frame/state.ts";

const draw: Draw = { Card: ({ id }) => <i data-card={id} />, shape: 0.7, tiers: () => 1, Pic: ({ pic }) => <i data-pic={pic} />, Sign: ({ name }) => <i data-sign={name} /> };
const LIT: LitPage = { things: [], stands: () => [], at: { x: 0, y: 0, k: 1 }, fight: null, over: () => null };
const wikiOf = (e: Partial<Entries>) => madeOf({ ...noEntries({ id: "tiny", title: "Tiny" }), ...e });
const drawn = (e: Partial<Entries>, page: ReactNode): string => {
  const w = wikiOf(e), box = { w: 1440, h: 900 };
  return renderToStaticMarkup(<FrameContext.Provider value={{ w, draw, place: placeFrom(w, null), page: null, go: () => {}, close: () => {}, form: "desk", box, hard: false, reached: ALL_SEEN, home: "" }}>{page}</FrameContext.Provider>);
};
const words = (html: string): string => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const squid = (act: number): FoeEntry => ({ id: `squid_${act}`, name: "Squid", act, role: "plain", health: { regular: "20" }, rule: `It strikes in water ${act}.`, fights: [] });

describe("the wiki's pages", () => {
  // The card games' lead, 2026-12-24: "a step of How to play without a card has an empty panel".
  it("give a step that shows nothing no panel, and its number still", () => {
    const html = drawn({ how: { turn: [{ head: "Play", text: "Lay a card.", shows: ["glyph:hand"] }, { head: "Wait", text: "It strikes." }, { head: "Rest", text: "You heal.", shows: ["c:gone"] }] } }, <HowPage />);
    const steps = html.split("<figure").slice(1);
    expect(steps.map((s) => [s.includes("wk-ph"), /<em>(\d)<\/em>/.exec(s)?.[1]])).toEqual([[true, "1"], [false, "2"], [false, "3"]]);
  });

  // The same day, Pelagic: "squid" found three rows that all said "Squid".
  it("say after each of several found under one name what tells it apart", () => {
    const e = { foes: [squid(1), squid(2), squid(3), { ...squid(1), id: "whale", name: "Squid Eater" }] }, w = wikiOf(e);
    const html = drawn(e, <Found found={resultsOf(w, "squid", ALL_SEEN, new Set())} chosen={0} lit={LIT} line="squid" />);
    expect([...html.matchAll(/<b>(Squid[^/]*?)<\/(?:em|b)>/g)].map((m) => words(m[1]!))).toEqual(["Squid Act 1", "Squid Act 2", "Squid Act 3", "Squid Eater"]);
  });

  it("tell two of one name apart among all the foes by more than the act they stand under", () => {
    const foes = [squid(2), { ...squid(2), id: "old_squid", health: { regular: "90" } }, squid(3)];
    expect(words(drawn({ foes }, <FoesPage />))).toContain("Squid 20 health Squid 90 health Act 3 Squid");
  });

  it("light the hint that was found, among the others", () => {
    const e = { mistakes: [{ head: "You wait.", text: "It grows." }, { head: "You run.", text: "It follows." }] };
    const [one, other] = drawn(e, <HintsPage asked={[...wikiOf(e).hints.keys()][1]!} />).split("<li").slice(1);
    expect([one!.includes("wk-asked-for"), other!.includes("wk-asked-for")]).toEqual([false, true]);
  });
});
