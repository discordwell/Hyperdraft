// The pages between the fights say what they are for (early slice, verifier r1): finding 6, the new-run page drew
// "LAST TRAIN" in plain letters on a flat ground, the reward had no heading and said nothing of what the fight paid,
// the engine shed had no heading and drew only the upgraded faces, and a lost run ended on one figure on a flat ground;
// finding 8, a fitting Daisy could not pay for said nothing of what it does; finding 9, the hard setting's Ear Tag
// said "Hard puts it in your deck, and nothing takes it out", the workshop's words. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/pages-r1.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cardTextAt, observe } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { EAR_TAG, game } from "../../content/index.ts";
import { wordCount } from "../../../../packages/lint/src/card-words.ts";
import { TARGETS } from "../../../../harness/targets.ts";
import type { Shape } from "../shape.tsx";
import { ZONE } from "../shape.tsx";
import client from "../index.tsx";
import { wonOfTag } from "../slice.tsx";

/** A scripted frame loaded as the graphics loop loads it (the title's pages too), and its page's markup at a size. */
function drawn(id: string, w = 1440, h = 900): string {
  const f = client.frames.scripted().find((x) => x.id === id);
  if (f === undefined) throw new Error(`no scripted frame ${id}`);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  if (f.save === null) store.toTitle();
  else store.loadFixture(f.save as Shape["state"]);
  store.settleNow();
  if (f.tags.includes("page:newRun")) store.openNewRun();
  client.frames.place(f.tags, (i) => store.send(i));
  store.settleNow();
  const b = boxFor({ w, h }, "desk", true);
  if (!b.ok) throw new Error(`${w} by ${h} is a size of the grid`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

const unescape = (s: string): string => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

describe("the new-run page", () => {
  const m = drawn("new-run");
  it("stands in the title's night: the same land and moon, her caboose, and the Devil after it", () => {
    expect(m).toContain('data-region="new-run"');
    for (const key of ["land/1-sky", "page/moon", "char/car_caboose/idle", "char/devil/idle"]) expect(m).toContain(`data-art="${key}"`);
  });
  // Regression (the owner's local agent, 2026-12-23): what Hard does was said only to somebody who pointed at it.
  it("writes what Hard does on its button", () => {
    const button = /<button[^>]*data-setting="difficulty-hard"[^>]*>(.*?)<\/button>/.exec(m)?.[1] ?? "";
    expect(button.replace(/<[^>]*>/g, "")).toBe(`HARD${client.words.hard}`);
  });
  it("keeps the shell's controls: the difficulty, BACK and START", () => {
    expect(m).toContain('data-setting="difficulty-regular"');
    expect(m).toContain('data-setting="difficulty-hard"');
    expect(m).toContain('data-control="back"');
    expect(m).toContain('data-control="start"');
  });
});

describe("the reward's page", () => {
  it("names the fight beaten and draws what it paid, each a glyph and a number with its words behind a hover", () => {
    const f = client.frames.scripted().find((x) => x.id === "reward")!;
    expect(f.tags.some((t) => t.startsWith("won:"))).toBe(true);
    const m = drawn("reward");
    expect(m).toContain('data-region="haul"');
    expect(m).toMatch(/<h2[^>]*>[^<]+: beaten<\/h2>/);
    expect(m).toMatch(/aria-label="Paid \d+"/);
    // T7 r1's cold read: "scrip" is the trade's word (VOICE.md), said by the game's people; a control says money plainly.
    expect(m.match(/(data-tip|data-tip-line|aria-label)="[^"]*\bscrip\b[^"]*"/gi) ?? []).toEqual([]);
  });

  // Early slice, verifier r3 finding 4: the health healed could be left off the page and no test saw it.
  it("draws every part of what the fight paid: the scrip and the health healed", () => {
    const f = client.frames.scripted().find((x) => x.id === "reward")!;
    const won = wonOfTag(f.tags.find((t) => t.startsWith("won:"))?.slice("won:".length));
    expect(won).not.toBeNull();
    expect(won!.heal).toBeGreaterThan(0);
    const m = drawn("reward");
    expect(m).toContain(`aria-label="Paid ${won!.gold}"`);
    expect(m).toContain(`aria-label="Healed ${won!.heal}"`);
  });
});

describe("the engine shed", () => {
  const m = drawn("shed");
  it("has its heading", () => {
    expect(m).toMatch(/<h2[^>]*>Engine shed<\/h2>/);
  });
  // Every copy of a card as it is, and one better card beside them. Regression (a player's run, 2026-12-22): one Brace
  // stood beside five Brace+, which read as five made better, and one was.
  it("draws each card's copies as they are beside the one card the work makes", () => {
    const inZone = (zone: string) => [...m.matchAll(new RegExp(`data-card="([^"]*)"[^>]*data-card-zone="${zone}"`, "g"))].map((x) => unescape(x[1]!));
    const better = inZone(ZONE.shed);
    const asTheyAre = inZone(ZONE.shedNow);
    expect(better.length).toBeGreaterThan(0);
    expect(new Set(better).size).toBe(better.length);
    expect([...new Set(asTheyAre)].sort()).toEqual(better.map((t) => t.replace(/\+$/, "")).sort());
    expect(asTheyAre.length).toBeGreaterThan(better.length);
  });
  // Regression (a player's three runs, 2026-12-23): nothing said what changes, and he compared two cards word by word each time.
  it("marks what is new on each card the work makes, and nothing on the ones as they are", () => {
    const cards = m.split(/(?=<[a-z]+[^>]*data-card=")/).slice(1);
    const [made, are] = [ZONE.shed, ZONE.shedNow].map((z) => cards.filter((c) => c.slice(0, c.indexOf(">")).includes(`data-card-zone="${z}"`)));
    expect(made!.length).toBeGreaterThan(0);
    for (const c of made!) expect(c.includes('class="card-new"') || c.includes('data-new=""'), c.slice(0, 120)).toBe(true);
    for (const c of are!) expect(c).not.toContain('class="card-new"');
  });
});

describe("a lost run's ending", () => {
  it("stands over the line where it ended", () => {
    expect(drawn("ending-lost")).toContain('data-region="ending-place"');
  });
});

describe("the Cash Cow's crate", () => {
  it("says what each fitting does, one Daisy can pay for or not", () => {
    const f = client.frames.scripted().find((x) => x.id === "shop")!;
    const sc = observe(game, (f.save as unknown as { inner: GameState }).inner).screen;
    if (sc.view !== "fence") throw new Error("the shop frame is the Cash Cow's page");
    expect(sc.relics.length).toBeGreaterThan(0);
    const plain = unescape(drawn("shop").replace(/<[^>]+>/g, "").replace(/\s+/g, " "));
    for (const r of sc.relics) expect(plain, r.name).toContain(r.text.replace(/\s+/g, " "));
  });
});

describe("the hard setting's Ear Tag", () => {
  // Its words are the pack's: the early slice's change waits on the gameplay lane (contract rule 2).
  it("says why it is in the deck in a person's words, short enough for its face (ask T7-ear-tag-words)", () => {
    const text = cardTextAt({ game, combat: null }, EAR_TAG, 0);
    expect(text).not.toContain("nothing takes it out");
    expect(text).toContain("never leaves your deck");
    // Its lay is on its face too (verifier r2 finding 7): within the card's word budget, and measured to fit (faces.test).
    expect(text).toMatch(/lay it for \d/);
    expect(wordCount(text)).toBeLessThanOrEqual(TARGETS["cards.words"].value);
  });
});
