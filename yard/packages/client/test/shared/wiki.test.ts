// Harrow in the wiki every game of ours has (shared/wiki, the shell's frame): every way into it leads to an entry it has,
// every picture and sign it names can be drawn here, and it goes on, back and shut as it does everywhere. What the frame
// itself does is the shell's to test (packages/shell/test/wiki-frame.test.ts).

import { readManifest } from "../../../core/node/manifest.ts";
import { noir } from "@yard/content-noir";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { Entries } from "../../../wiki/src/entries.ts";
import { ALL_SEEN, bare, coursesIn, isOpen, signsIn } from "../../../wiki/src/entries.ts";
import { entriesFor } from "../../../wiki/bin/entries.ts";
import { contrast } from "../../../wiki/src/plan/look.ts";
import { look } from "../../../../games/four-dollars/wiki/plan.ts";
import { PAPERS } from "../../src/shared/theme/papers.ts";
import { followActs } from "../../src/shared/wiki/reached.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { forgetPages, reachedNow } from "../../../shell/src/wiki/pages.ts";
import { onLook } from "../../src/shared/app/looks.ts";
import { catalogRow } from "../../src/shared/assets/resolve.ts";
import { SYMBOLS } from "../../src/shared/theme/symbols.ts";
import { hasPage, pageOfCall, pageOfRoom, printedCard } from "../../src/shared/wiki/pages.ts";
import { WikiStore } from "../../src/shared/wiki/store.ts";
import { GAME_TERMS } from "../../src/shared/wiki/terms.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { assets } from "../encounter/helpers.ts";

let e: Entries;
beforeAll(async () => {
  await assets();
  e = await entriesFor(readManifest("four-dollars"));
  // A loaded machine slows a test and never fails it.
}, 600_000);
afterEach(forgetPages);

describe("a way into the wiki", () => {
  it("leads to an entry, for every word, card, relic and foe the game explains", () => {
    const held = { t: e.words, c: e.cards, r: e.relics, e: e.foes }, { cards, relics, enemies } = noir.content;
    const asked = { t: GAME_TERMS.terms.map((t) => t.id), c: Object.keys(cards), r: Object.keys(relics), e: Object.keys(enemies) };
    for (const k of ["t", "c", "r", "e"] as const) {
      const has = new Set(held[k].map((x) => x.id));
      expect(asked[k].filter((id) => !hasPage(`${k}:${id}`)), k).toEqual([]);
      expect(asked[k].filter((id) => !has.has(id)), k).toEqual([]);
    }
    expect(["c:no_such_card", "e:no_such_foe", "t:no_such_word", "v:nobody", null].filter(hasPage)).toEqual([]);
  });

  it("leads from whoever calls at the office, or stands at its door, to what is told of them", () => {
    expect(e.events.filter((v) => v.kind !== "room" && (pageOfCall(v.name) !== `v:${v.id}` || !hasPage(`v:${v.id}`)))).toEqual([]);
  });

  // Regression (a stranger with the wiki, 2026-12-24): the wiki knew The Night Exchange by no name, for it told of fights on the pages of foes and nobody stands there.
  it("leads from a fight with nobody in it to the page of that fight, and no other fight has one", () => {
    const rooms = e.events.filter((v) => v.kind === "room").map((v) => v.id);
    expect(rooms).toContain("the_night_exchange");
    expect(e.fights.filter((f) => f.rows.length === 0).map((f) => f.id).sort()).toEqual([...rooms].sort());
    expect(e.fights.filter((f) => pageOfRoom(f.id) !== null).map((f) => f.id).sort()).toEqual([...rooms].sort());
    expect(rooms.filter((id) => !hasPage(`v:${id}`))).toEqual([]);
  });
});

// The lead, 2026-12-24 (ADDENDUM-421): every word opens on one plain true sentence, and none is without.
describe("a word's page", () => {
  it("opens on a plain sentence, for every word of the game", () => {
    expect(e.words.length).toBeGreaterThan(100);
    expect(e.words.filter((w) => !/^[A-Z$].{8,188}[.!?]$/.test(w.plain ?? "")).map((w) => w.id)).toEqual([]);
  });
});

// The page of The Midnight Reading called its second step the last one, and Hard has a third.
describe("a fight's page", () => {
  it("names every step of the case, Hard's own too, and says of all but the last that the next one opens", () => {
    for (const c of Object.values(noir.content.cases)) {
      const lines = (e.fights.find((f) => f.id === c.id)!.lines ?? []).map(bare), said = lines.join("\n");
      expect([...c.beats, ...(c.hardBeats ?? [])].flatMap((b) => b.steps).filter((s) => !said.includes(`“${s.name}”`)).map((s) => s.name), c.id).toEqual([]);
      expect(lines.filter((x) => /the next steps? opens?\.$/.test(x)).length, c.id).toBe(Math.max(0, c.beats.length - 1));
    }
  });
});

// The run's plan lay light on the light paper of his wiki, and nothing of it could be read.
describe("the page a run is planned on", () => {
  it("is written in ink that can be read on the paper of his wiki", () => {
    for (const k of ["ink", "soft", "hard"] as const) expect(contrast(look[k]!, PAPERS.slip), k).toBeGreaterThanOrEqual(4.5);
  });
});

describe("what the wiki's pages draw", () => {
  it("is in the game's own pictures, signs and cards", () => {
    const keyOf = (pic: string): string | null => (pic.startsWith("e:") ? `char/${pic.slice(2)}/idle` : pic.startsWith("r:") ? `relic/${pic.slice(2)}` : pic.startsWith("c:") ? `card/${pic.slice(2)}` : pic.startsWith("glyph:") ? null : pic);
    const named = [...JSON.stringify(e).matchAll(/"pic":"([^"]+)"/g)].map((m) => m[1]!);
    const pics = new Set([...named, ...e.foes.map((f) => `e:${f.id}`), ...e.relics.map((r) => `r:${r.id}`), ...e.cards.map((c) => `c:${c.id}`)]);
    expect([...pics].filter((p) => keyOf(p) !== null && catalogRow(keyOf(p)!) === null)).toEqual([]);
    const signs = new Set([...[...pics].filter((p) => p.startsWith("glyph:")).map((p) => p.slice(6)), ...coursesIn(e).flatMap(signsIn).map((s) => s.sign), ...e.signs.map((s) => s.sign)]);
    expect([...signs].filter((s) => !(s in SYMBOLS))).toEqual([]);
    expect(e.cards.filter((c) => printedCard(c.id) === null)).toEqual([]);
  });

  it("has a card as a run prints it", () => {
    const deck = firstTurnSession(noir, "ninth_street_shakedown").obs().run.deck.filter((c) => !c.upgraded);
    expect(deck.length).toBeGreaterThan(5);
    for (const { uid: _, ...face } of deck) expect(printedCard(face.card)).toEqual(face);
  });
});

describe("a later act's foe", () => {
  it("is open once a run in this browser has come to its act, and stays so", () => {
    const held = e.foes.find((f) => f.waits?.act === 3)!.waits;
    const kept = new Map<string, string>();
    const storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
    let act = 1;
    let look = (): void => {};
    const store = { getSnapshot: () => ({ mode: "run", obs: { run: { act } } }), subscribe: (l: () => void) => ((look = l), () => {}) } as unknown as Store;
    followActs(store, storage);
    expect(isOpen(held, reachedNow())).toBe(false);
    expect(isOpen(held, ALL_SEEN)).toBe(true);
    act = 3;
    look();
    expect(isOpen(held, reachedNow())).toBe(true);
    // The next time the page is opened.
    forgetPages();
    act = 1;
    followActs(store, storage);
    expect(isOpen(held, reachedNow())).toBe(true);
  });
});

describe("the wiki over the page", () => {
  it("goes on from page to page and back, and shuts from the first", () => {
    const w = new WikiStore();
    w.open("t:hunch");
    w.open("t:wild");
    expect(w.get()?.stack).toEqual(["t:hunch", "t:wild"]);
    w.back();
    expect(w.get()?.stack).toEqual(["t:hunch"]);
    w.back();
    expect(w.isOpen()).toBe(false);
  });

  it("asks the page he is on where it opens, once, and opens once however often its sign is pressed", () => {
    const w = new WikiStore();
    const asked: (string | null)[] = [];
    w.asksFirst((page) => (asked.push(page), page ?? "/how"));
    w.open();
    w.open("/how");
    w.open("t:block");
    expect(asked).toEqual([null]);
    expect(w.get()?.stack).toEqual(["/how", "t:block"]);
    const at = new WikiStore();
    at.open();
    at.open();
    expect(at.get()?.stack).toEqual([null]);
  });

  it("keeps of what was looked up its place, and no word of a question", () => {
    const looks: string[] = [];
    const off = onLook((l) => looks.push(l));
    const w = new WikiStore();
    w.open();
    w.open("q:how do I block");
    w.open("t:block");
    off();
    expect(looks).toEqual(["wiki:page", "wiki:ask", "wiki:t:block"]);
  });
});
