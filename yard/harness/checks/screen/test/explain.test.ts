// The explanation checks (the kit's GRAMMAR.md; LN473, LN496, LN528, LN536, LN537, LN617): the clean explanation read
// passes all six; each plant fails its own check on its own code; a game with no registry says so once; a read with no
// explanation pass is not trusted; a way that could not walk fails; and each check's edges: a game that marks nothing,
// no word inside an explanation, no symbol, no offer, a page of faces with no pick, a click that does not pick.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Sentence } from "../../../../packages/shell/gfx/marks.ts";
import { symbolClashes, symbolMeaning } from "../../../../packages/shell/gfx/marks.ts";
import type { Check, Plant } from "../../types.ts";
import { FIGHT, PACK_GAME, plantExplainRoot } from "../../../plants/screen/explain-base.ts";
import keywordMarked from "../keyword-marked.check.ts";
import hoverWiki, { missingPages, pageNamed, unmarkedThings } from "../hover-tooltip-click-wiki.check.ts";
import holds from "../right-click-holds-the-explanation.check.ts";
import nested from "../nested-explanations-click-to-wiki.check.ts";
import upgrades, { behindSaid, packFaults } from "../right-click-shows-upgrades.check.ts";
import symbols from "../one-symbol-a-kind-everywhere.check.ts";
import { codeOf, termNamer } from "../explain.ts";
import { compileTerms } from "../../../../packages/wiki/src/registry.ts";
import keywordPlain from "../../../plants/screen/keyword-plain.plant.ts";
import keywordPlainInside from "../../../plants/screen/keyword-plain-inside.plant.ts";
import pageMissing from "../../../plants/screen/page-missing.plant.ts";
import tipDead from "../../../plants/screen/tip-dead.plant.ts";
import popoutOff from "../../../plants/screen/popout-off.plant.ts";
import clickNothing from "../../../plants/screen/click-opens-nothing.plant.ts";
import chipUnmarked from "../../../plants/screen/chip-unmarked.plant.ts";
import holdLetsGo from "../../../plants/screen/hold-lets-go.plant.ts";
import closePlays from "../../../plants/screen/close-plays.plant.ts";
import nestedFourth from "../../../plants/screen/nested-fourth.plant.ts";
import innerDead from "../../../plants/screen/inner-word-dead.plant.ts";
import innerNowhere from "../../../plants/screen/inner-click-nowhere.plant.ts";
import offerNothing from "../../../plants/screen/offer-shows-nothing.plant.ts";
import faceDiffers from "../../../plants/screen/upgrade-face-differs.plant.ts";
import holdPicks from "../../../plants/screen/hold-picks-card.plant.ts";
import twoGlyphs from "../../../plants/screen/term-two-glyphs.plant.ts";
import oneGlyph from "../../../plants/screen/glyph-two-meanings.plant.ts";
import tipFlickers from "../../../plants/screen/tip-flickers.plant.ts";
import markCovered from "../../../plants/screen/mark-covered.plant.ts";
import nestedHidesOuter from "../../../plants/screen/nested-hides-outer.plant.ts";
import keywordPartMarked from "../../../plants/screen/keyword-part-marked.plant.ts";
import keywordPlainSmallDesk from "../../../plants/screen/keyword-plain-small-desk.plant.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const CHECKS: readonly Check[] = [keywordMarked, hoverWiki, holds, nested, upgrades, symbols];
const codes = (faults: readonly { readonly code: string }[] | undefined): string[] => [...new Set((faults ?? []).map((f) => f.code))].sort();

describe("the clean explanation read", () => {
  it("passes every explanation check with no finding", async () => {
    const ctx = plantExplainRoot(t.ctx, "clean");
    for (const c of CHECKS) {
      const v = await c.run(PACK_GAME, ctx);
      expect(faultsOf(v), c.id).toEqual([]);
      expect(v.state, c.id).toBe("pass");
    }
  });

  it("reads a term inside its own page and a thing's name holding a term's word as no unmarked use", async () => {
    const v = await keywordMarked.run(NO_GAME, plantExplainRoot(t.ctx, "own-page"));
    // Two on the frames at rest, and three inside what each of the three ways opened (Block's own explanation, its own page, and the Bell's).
    expect(v.evidence).toMatch(/11 uses of a term/);
    expect(v.state).toBe("pass");
  });

  it("holds the upgrades to the pack: the clean read's faces are the scaffold's", async () => {
    const v = await upgrades.run(PACK_GAME, plantExplainRoot(t.ctx, "pack"));
    expect(v.evidence).toMatch(/3 cards held to the pack's faces/);
  });
});

describe("each plant", () => {
  const cases: readonly [Check, Plant, string][] = [
    [keywordMarked, keywordPlain, "screen.keyword-unmarked"],
    // Regressions (harness-words verify r1): K2, a term plain inside an explanation; H2, a thing whose page is a 404;
    // H5, an unmarked chip whose hover shows nothing.
    [keywordMarked, keywordPlainInside, "screen.keyword-unmarked"],
    [hoverWiki, pageMissing, "screen.wiki-page-missing"],
    [hoverWiki, tipDead, "screen.tip-unshown"],
    [hoverWiki, popoutOff, "screen.tip-unshown"],
    [hoverWiki, clickNothing, "screen.click-no-wiki"],
    [hoverWiki, chipUnmarked, "screen.thing-unmarked"],
    [holds, holdLetsGo, "screen.hold-lost-away"],
    [holds, closePlays, "screen.close-acted"],
    [nested, nestedFourth, "screen.nested-fourth"],
    [nested, innerDead, "screen.nested-unopened"],
    [nested, innerNowhere, "screen.nested-no-wiki"],
    [upgrades, offerNothing, "screen.upgrades-unheld"],
    [upgrades, faceDiffers, "screen.upgrades-differ"],
    [upgrades, holdPicks, "screen.upgrades-hold-picks"],
    [symbols, twoGlyphs, "screen.symbol-two-drawings"],
    [symbols, oneGlyph, "screen.symbol-two-meanings"],
    // Regressions (harness-words verify r3): H12, a tooltip that closes by itself under the resting mouse; H9, a thing in
    // sight under a clear layer on every frame, walked by no way; N4, level 1 hidden as level 2 opens on a desk; K6, a
    // term marked on its first letter alone; K5, a term drawn plain at a smaller desk size.
    [hoverWiki, tipFlickers, "screen.tip-closes"],
    [hoverWiki, markCovered, "screen.mark-unreached"],
    [nested, nestedHidesOuter, "screen.nested-hidden"],
    [keywordMarked, keywordPartMarked, "screen.keyword-part-marked"],
    [keywordMarked, keywordPlainSmallDesk, "screen.keyword-unmarked"],
  ];
  for (const [check, plant, code] of cases)
    it(`${plant.id} fails ${check.id} on ${code}`, async () => {
      expect(check.plants).toContain(plant.id);
      const made = await plant.make(NO_GAME, t.ctx);
      const v = await check.run(made.game, made.ctx);
      expect(v.state).toBe("fail");
      expect(codes(v.faults)).toEqual([code]);
    });

  it("each fails only its own check", async () => {
    for (const plant of [keywordPlain, keywordPlainInside, chipUnmarked, pageMissing, tipDead, holdLetsGo, nestedFourth, faceDiffers, twoGlyphs, tipFlickers, markCovered, nestedHidesOuter, keywordPartMarked, keywordPlainSmallDesk]) {
      const made = await plant.make(NO_GAME, t.ctx);
      const failing: string[] = [];
      for (const c of CHECKS) if ((await c.run(PACK_GAME, made.ctx)).state === "fail") failing.push(c.id);
      expect(failing, plant.id).toHaveLength(1);
    }
  });
});

describe("a game with no registry", () => {
  it("says so once on the words, and the things are read as any game's", async () => {
    const ctx = plantExplainRoot(t.ctx, "no-registry", () => {}, null);
    const k = await keywordMarked.run(NO_GAME, ctx);
    expect(k.state).toBe("pass");
    expect(faultsOf(k)).toEqual([expect.stringMatching(/^wiki\.no-registry /)]);
    const h = await hoverWiki.run(NO_GAME, ctx);
    expect(h.state).toBe("pass");
    expect(codes(h.faults)).toEqual(["wiki.no-registry"]);
    expect(h.evidence).toMatch(/no registry/);
    const chip = plantExplainRoot(t.ctx, "no-registry-chip", (x) => void x.frames[0]!.marks.unmarked.push({ what: "card", name: "Scaffold Strike", region: "hand" }), null);
    const v = await hoverWiki.run(NO_GAME, chip);
    expect(v.state).toBe("fail");
    expect(codes(v.faults)).toEqual(["screen.thing-unmarked", "wiki.no-registry"]);
  });
});

describe("the edges", () => {
  it("does not trust facts with no explanation read", async () => {
    const ctx = plantExplainRoot(t.ctx, "none");
    const { readFileSync, writeFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const file = join(ctx.root, "loops", ".cache", "stub", "facts", "index.json");
    const index = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    delete index["explain"];
    writeFileSync(file, JSON.stringify(index));
    for (const c of CHECKS) expect((await c.run(PACK_GAME, ctx)).state, c.id).toBe("untrusted");
  });

  it("fails the walks' checks where a way could not walk, and not the reads'", async () => {
    const ctx = plantExplainRoot(t.ctx, "blind", (x) => void (x.ways[2]!.blind = "WebKit would not start"));
    for (const c of [hoverWiki, holds, nested, upgrades]) expect(codes((await c.run(PACK_GAME, ctx)).faults), c.id).toContain("screen.explain-way-blind");
    for (const c of [keywordMarked, symbols]) expect((await c.run(PACK_GAME, ctx)).state, c.id).toBe("pass");
  });

  it("fails a game that marks nothing, its anchors with no mark and its cards offered counting for none", async () => {
    const ctx = plantExplainRoot(t.ctx, "nothing", (x) => {
      for (const f of x.frames) f.marks.spots = f.marks.spots.filter((s) => s.kind === "tip" || s.kind === "pick");
      for (const w of x.ways) w.spots = w.spots.filter((s) => s.walk === "tip");
    });
    expect(codes((await hoverWiki.run(PACK_GAME, ctx)).faults)).toContain("screen.nothing-marked");
    expect(codes((await holds.run(PACK_GAME, ctx)).faults)).toContain("screen.hold-unread");
    expect(codes((await nested.run(PACK_GAME, ctx)).faults)).toContain("screen.nested-unread");
  });

  // Regression (harness-words verify r2, its set M: a build stripped of every mark): a finger's tap closing each plain
  // tooltip is recorded as a hold walk, and those closes passed the holds check of a game that marks nothing.
  it("fails a game that marks nothing though a finger's taps closed its anchors with no mark", async () => {
    const ctx = plantExplainRoot(t.ctx, "nothing-but-tips", (x) => {
      for (const f of x.frames) f.marks.spots = f.marks.spots.filter((s) => s.kind === "tip");
      for (const w of x.ways) {
        const tips = w.spots.filter((s) => s.walk === "tip");
        w.spots = [...tips, ...(w.way === "mouse" ? [] : tips.map((s) => ({ ...s, walk: "hold" as const })))];
      }
    });
    const v = await holds.run(PACK_GAME, ctx);
    expect(v.state).toBe("fail");
    expect(codes(v.faults)).toEqual(["screen.hold-unread"]);
  });

  it("passes a game whose explanations hold no word inside, with a plain finding", async () => {
    const ctx = plantExplainRoot(t.ctx, "no-inner", (x) => {
      for (const w of x.ways) for (const s of w.spots) if (s.walk === "nested") s.inner = 0;
    });
    const v = await nested.run(PACK_GAME, ctx);
    expect(v.state).toBe("pass");
    expect(codes(v.faults)).toEqual(["screen.no-inner-words"]);
  });

  it("passes a game that draws no symbol with a meaning, with a plain finding", async () => {
    const v = await symbols.run(PACK_GAME, plantExplainRoot(t.ctx, "no-symbols", (x) => x.frames.forEach((f) => void (f.marks.symbols = []))));
    expect(v.state).toBe("pass");
    expect(codes(v.faults)).toEqual(["screen.no-symbols"]);
    expect(v.evidence).toMatch(/not read: what a canvas draws \(1 frame draws one\)/);
  });

  it("passes a run that offers no card with a plain finding; fails a page of faces with no pick and a click that does not pick", async () => {
    const none = plantExplainRoot(t.ctx, "no-offer", (x) => {
      for (const w of x.ways) w.spots = w.spots.filter((s) => s.walk !== "upgrades");
      x.frames[1]!.marks.cards = { faces: 0, picks: 0 };
    });
    const v = await upgrades.run(PACK_GAME, none);
    expect(v.state).toBe("pass");
    expect(codes(v.faults)).toEqual(["screen.no-offer"]);
    const unpicked = await upgrades.run(PACK_GAME, plantExplainRoot(t.ctx, "unpicked", (x) => void (x.frames[1]!.marks.cards = { faces: 4, picks: 0 })));
    expect(codes(unpicked.faults)).toEqual(["screen.pick-unmarked"]);
    const dead = await upgrades.run(PACK_GAME, plantExplainRoot(t.ctx, "dead-pick", (x) => void (x.ways[1]!.picks[0]!.picked = false)));
    expect(codes(dead.faults)).toEqual(["screen.pick-does-nothing"]);
  });

  it("reads a card's upgrades said none, where the pack has one, as differing", async () => {
    const v = await upgrades.run(
      PACK_GAME,
      plantExplainRoot(t.ctx, "said-none", (x) => {
        const s = x.ways[0]!.spots.find((s) => s.walk === "upgrades")!;
        s.upgrades = { ...s.upgrades!, faces: [], none: true };
      }),
    );
    expect(codes(v.faults)).toEqual(["screen.upgrades-differ"]);
    expect(v.faults![0]!.message).toMatch(/no further upgrade, and the pack has 1/);
  });
});

// Regression (harness-words verify r3, its plant H9): a mark no frame at rest has in reach was walked by no way, and no
// check said so.
describe("a mark no way walked", () => {
  const horn = (more: Record<string, unknown>) => ({ key: "thing:r:horn", kind: "thing" as const, page: "r:horn", name: "Horn", hid: true as const, ...more });
  it("fails it in sight under a clear layer, and lists it in the holds, going in and the upgrades", async () => {
    const made = await markCovered.make(NO_GAME, t.ctx);
    const v = await hoverWiki.run(NO_GAME, made.ctx);
    expect(v.faults![0]!.message).toMatch(/^thing "Horn" \(r:horn\) is in sight on 2 of the 2 frames at rest that draw it, under div\[data-region="veil"\], which draws nothing there/);
    for (const c of [holds, nested]) {
      const w = await c.run(PACK_GAME, made.ctx);
      expect(w.state, c.id).toBe("pass");
      expect(codes(w.faults), c.id).toEqual(["screen.mark-unwalked"]);
      expect(w.faults![0]!.message, c.id).toMatch(/thing "Horn" \(r:horn\), under div\[data-region="veil"\] on 2 frames \(in sight there under what draws nothing: screen\.hover-tooltip-click-wiki fails it\)$/);
    }
    expect((await upgrades.run(PACK_GAME, made.ctx)).faults).toEqual([]);
  });

  it("lists one under what is drawn over it or past the window's edge, a plain finding", async () => {
    const v = await hoverWiki.run(NO_GAME, plantExplainRoot(t.ctx, "drawn-over", (x) => {
      x.frames[0]!.marks.spots.push(horn({ under: "img[alt=\"scene\"]" }));
      x.frames[1]!.marks.spots.push(horn({ under: "the window's edge" }));
      x.pages.push("r:horn");
    }));
    expect(v.state).toBe("pass");
    expect(codes(v.faults)).toEqual(["screen.mark-unwalked"]);
    expect(v.faults![0]!.message).toMatch(/1 marks are drawn on frames at rest only out of reach .*: thing "Horn" \(r:horn\), under img\[alt="scene"\] on 2 frames/);
  });

  it("says nothing of one in reach on some frame, one a way walked, or one on a frame held mid-play alone", async () => {
    const v = await hoverWiki.run(NO_GAME, plantExplainRoot(t.ctx, "reached", (x) => {
      x.frames[0]!.marks.spots.push(horn({ clear: true, under: "div" }));
      x.frames[1]!.marks.spots.push({ key: "thing:r:horn", kind: "thing", page: "r:horn", name: "Horn" });
      x.frames[1]!.marks.spots.push({ key: "thing:r:bell", kind: "thing", page: "r:bell", name: "Bell", hid: true, under: "div", clear: true });
      x.frames.push({ ...x.frames[1]!, frame: "plant/moment", tags: ["moment:hit"], marks: { ...x.frames[1]!.marks, spots: [horn({ key: "thing:r:gong", page: "r:gong", name: "Gong", clear: true, under: "div" })] } });
      x.pages.push("r:horn", "r:gong");
    }));
    expect(v.state).toBe("pass");
    expect(faultsOf(v)).toEqual([]);
  });
});

describe("the list of faults", () => {
  // Regression (harness-words verify r3): beast's 758 keyword faults showed as 150, with no word of the 608 past them.
  it("says how many faults past the cap it leaves out, and of what", async () => {
    const v = await keywordMarked.run(NO_GAME, plantExplainRoot(t.ctx, "many", (x) => {
      for (let i = 0; i < 160; i++) x.frames[0]!.marks.sentences.push({ text: `Gain ${i} Block now.`, marks: [], within: `r:x${i}`, region: "hand" });
    }));
    expect(v.faults!.filter((f) => f.code === "screen.keyword-unmarked")).toHaveLength(150);
    const left = v.faults!.find((f) => f.code === "screen.faults-unlisted")!;
    expect(left.message).toMatch(/^10 more faults past the 150 listed are not listed here: by code screen\.keyword-unmarked \(10\); at 1 of the places read$/);
    expect(v.evidence).toMatch(/160 faults, the first 150 listed and 10 not/);
  });
});

describe("the words inside, and the pages", () => {
  it("reads the words inside each explanation and wiki page the walks opened, a term's own excused", async () => {
    const v = await keywordMarked.run(NO_GAME, plantExplainRoot(t.ctx, "inside"));
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/inside 9 things the walks opened/);
    const k2 = await keywordMarked.run(NO_GAME, (await keywordPlainInside.make(NO_GAME, t.ctx)).ctx);
    expect(k2.faults![0]!.message).toMatch(/^inside the explanation of "Bell" on the fight page, "Ring it: gain 3 Block\.": "Block" \(the term Block\) is drawn plain/);
  });

  // Regression (harness-words verify r2, its plant K4): the reward's "Gain 4 Block." with Block marked as the term Draw
  // passed: any mark over the word was taken as its own.
  it("fails a term marked as another term", async () => {
    const v = await keywordMarked.run(NO_GAME, plantExplainRoot(t.ctx, "mismarked", (x) => void x.frames[1]!.marks.sentences.push({ text: "Gain 4 Block.", marks: [{ from: 7, to: 12, term: "draw" }], within: null, region: "reward" })));
    expect(v.state).toBe("fail");
    expect(codes(v.faults)).toEqual(["screen.keyword-mismarked"]);
    expect(v.faults![0]!.message).toMatch(/"Gain 4 Block\.": "Block" \(the term Block\) is marked as the term draw/);
  });

  // Regressions (harness-words verify r2 and r3, their plants K3 and K5): every term at rest drawn plain in the phone form
  // alone, or on a desk under 1300 px wide, marked at 1440 by 900, passed: the desk's full size (and the first phone
  // size) alone were read.
  it("reads the words of every frame at rest at each other size read, desk and phone", async () => {
    const plain: Sentence = { text: "Gain 5 Block.", marks: [], within: null, region: "hand" };
    const at = (size: string, form: "desk" | "phone", sentences: readonly Sentence[]) => ({ size, form, frames: [{ frame: FIGHT, sentences }] });
    const v = await keywordMarked.run(NO_GAME, plantExplainRoot(t.ctx, "phone-plain", (x) => void (x.words = [at("844x390", "phone", [plain])])));
    expect(v.state).toBe("fail");
    expect(codes(v.faults)).toEqual(["screen.keyword-unmarked"]);
    expect(v.faults![0]!.path).toMatch(/\(phone at 844x390\)$/);
    const desk = await keywordMarked.run(NO_GAME, plantExplainRoot(t.ctx, "desk-plain", (x) => void (x.words = [at("1920x1080", "desk", [{ ...plain, marks: [{ from: 7, to: 12, term: "block" }] }]), at("1024x768", "desk", [plain])])));
    expect(desk.faults!.map((f) => f.path)).toEqual([`${FIGHT} (desk at 1024x768)`]);
    const marked = await keywordMarked.run(NO_GAME, plantExplainRoot(t.ctx, "sizes-marked", (x) => void (x.words = ["1024x768", "1280x720", "1920x1080", "2560x1440"].map((z) => at(z, "desk", [{ ...plain, marks: [{ from: 7, to: 12, term: "block" }] }])).concat([at("844x390", "phone", [{ ...plain, marks: [{ from: 7, to: 12, term: "block" }] }])]))));
    expect(marked.state).toBe("pass");
    expect(marked.evidence).toMatch(/at 1440x900 and again at desk 1024x768, desk 1280x720, desk 1920x1080, desk 2560x1440, phone 844x390/);
  });

  // Regression (harness-words verify r3, on beast): its bonus "Read the notice on the door" read "Read" as the term Read.
  it("reads a fight's bonus names before the terms, the core's and a module's", async () => {
    const ctx = plantExplainRoot(t.ctx, "bonus-name", (x) => {
      x.frames[0]!.marks.sentences.push({ text: "Bonus: Block the door", marks: [], within: null, region: "fight" }, { text: "Bonus: Block the gate", marks: [], within: null, region: "fight" });
    });
    expect((await keywordMarked.run(NO_GAME, ctx)).faults!.length).toBe(2);
    const v = await keywordMarked.run({ content: { cases: { a: { optional: { name: "Block the door" } }, b: { mech: { gate: { step: { name: "Block the gate" } } } } } } } as never, ctx);
    expect(v.state).toBe("pass");
  });

  // Regression (harness-words verify r2, on beast): "Act 1: The Deep Cells" read Cells as the term, the registry naming no act.
  it("reads an act's name before the terms", async () => {
    const ctx = plantExplainRoot(t.ctx, "act-name", (x) => void x.frames[0]!.marks.sentences.push({ text: "Act 1: The Block Lands", marks: [], within: null, region: "map" }));
    expect((await keywordMarked.run(NO_GAME, ctx)).state).toBe("fail");
    const v = await keywordMarked.run({ content: { acts: [{ name: "The Block Lands" }] } } as never, ctx);
    expect(v.state).toBe("pass");
  });

  // bench-wiki's first run with the words inside (mender r1, 2026-12-21): the explanation of the tip "Draw pile" is headed
  // "Draw pile", and the heading was read as a use of the term Draw drawn plain.
  it("takes the heading of what is open as its name, and a sentence under it as words", async () => {
    const heading = { text: "Block wall", marks: [], within: null, region: null, open: "explanation" as const, explains: "Block wall" };
    const v = await keywordMarked.run(
      NO_GAME,
      plantExplainRoot(t.ctx, "heading", (x) => {
        const tip = x.ways[0]!.spots.find((s) => s.walk === "tip")! as { words?: unknown };
        tip.words = [heading, { ...heading, text: "A Block wall holds." }];
      }),
    );
    expect(v.faults!.map((f) => f.message)).toEqual([expect.stringMatching(/^inside the explanation of "Block wall" on the fight page, "A Block wall holds\.": "Block"/)]);
  });

  it("lists a mark whose page the wiki file lacks and whose name names none of its pages, failing nothing", async () => {
    const frames = [{ frame: "f", kind: "fight", marks: { spots: [{ key: "thing:r:bench_bell", kind: "thing" as const, page: "r:bench_bell", name: "Bench Bell" }, { key: "pick:c:a_x+", kind: "pick" as const, page: "c:a_x", name: "Anvil+" }] } }] as never;
    const got = missingPages(frames, ["c:a"], { "c:a": "Anvil" });
    expect(got.absent).toEqual(['r:bench_bell "Bench Bell"']);
    expect(got.faults.map((f) => f.code)).toEqual(["screen.wiki-page-missing"]);
    expect(got.faults[0]!.message).toMatch(/pick "Anvil\+" is marked with the page c:a_x, which the wiki file does not hold, though it holds c:a \("Anvil"\)/);
    const v = await hoverWiki.run(NO_GAME, plantExplainRoot(t.ctx, "absent", (x) => void x.frames[0]!.marks.spots.push({ key: "thing:r:bench_bell", kind: "thing", page: "r:bench_bell", name: "Bench Bell" })));
    expect(v.state).toBe("pass");
    expect(codes(v.faults)).toEqual(["screen.thing-page-absent"]);
  });

  // Regression (harness-words verify r2, its plant H8): the wiki file lost c:scaffold_look; the reward's desk drew the
  // card with no mark (a pick, page null) and only the fingers' spots at the phone's size carried the page, so no check
  // read it, neither as a fault nor as a note.
  it("fails a mark of the game's own card whose page the wiki file lacks, read on the spots the ways walked", async () => {
    const lost = { kind: "pick" as const, name: "Scaffold Look", page: "c:scaffold_look", alone: false };
    const plant = (x: Parameters<Parameters<typeof plantExplainRoot>[2] & object>[0]) => {
      x.frames[1]!.marks.spots.push({ key: "pick:Scaffold Look", kind: "pick", page: null, name: "Scaffold Look" });
      x.ways[1]!.spots.push({ frame: x.frames[1]!.frame, walk: "show", spot: lost, faults: [] });
    };
    const v = await hoverWiki.run(PACK_GAME, plantExplainRoot(t.ctx, "lost-page", plant));
    expect(v.state).toBe("fail");
    expect(codes(v.faults)).toEqual(["screen.wiki-page-missing"]);
    expect(v.faults![0]!.message).toMatch(/^pick "Scaffold Look" is marked with the page c:scaffold_look, the page of the game's own card scaffold_look, and the wiki file does not hold it: its click/);
    expect(v.faults![0]!.path).toMatch(/finger-chromium at 844x390/);
    // A thing of the client alone (the bench's Bell, no trophy of the pack) stays a plain finding.
    const bell = await hoverWiki.run(PACK_GAME, plantExplainRoot(t.ctx, "client-thing", (x) => void x.ways[2]!.spots.push({ frame: x.frames[0]!.frame, walk: "show", spot: { kind: "thing", name: "Bench Bell", page: "r:bench_bell", alone: true }, faults: [] })));
    expect(bell.state).toBe("pass");
    expect(codes(bell.faults)).toEqual(["screen.thing-page-absent"]);
  });

  it("says how many anchors with no page the walks showed", async () => {
    const v = await hoverWiki.run(NO_GAME, plantExplainRoot(t.ctx, "no-page", (x) => void x.frames[0]!.marks.unmarked.push({ what: "explained", name: "Shaken", region: "fight" })));
    expect(v.state).toBe("pass");
    expect(v.faults![0]!.message).toMatch(/^1 anchors of words carry no page.*; 1 of them walked by a hover and a finger's tap: "Shaken"/);
  });

  // Regression (harness-words mend r2, on beast): the census keeps an anchor's first 60 characters and a walk its whole
  // words, so "Waiting here too: The Thing with a Thousand Eyes and The Hall Monitor.", walked three ways, was said unwalked.
  it("counts an anchor whose words run past what the census keeps as walked by its whole words", async () => {
    const long = "Waiting here too: The Thing with a Thousand Eyes and The Hall Monitor.";
    const v = await hoverWiki.run(
      NO_GAME,
      plantExplainRoot(t.ctx, "no-page-long", (x) => {
        x.frames[0]!.marks.unmarked.push({ what: "explained", name: long.slice(0, 60), region: "run" });
        x.ways[0]!.spots.push({ frame: x.frames[0]!.frame, walk: "tip", spot: { kind: "tip", name: long, page: null, alone: true }, faults: [] });
      }),
    );
    expect(v.faults![0]!.message).toMatch(/^1 anchors of words carry no page.*; 1 of them walked by a hover and a finger's tap: "Waiting here too/);
  });
});

describe("the parts", () => {
  it("files the mouse's faults by what they say, and a finger's by their own code", () => {
    expect(codeOf("hold", { rule: 2, at: "x", what: "its held explanation closed as the mouse came into it" })).toBe("screen.hold-lost-in");
    expect(codeOf("nested", { rule: 4, at: "x", what: 'a click on "Block", which has no page, opened the wiki' })).toBe("screen.nested-wiki-unasked");
    expect(codeOf("show", { rule: 6, at: "x", what: "a click on a thing with no page opened the wiki" })).toBe("screen.click-wiki-unasked");
    expect(codeOf("show", { rule: 1, at: "x", what: "a tap showed no explanation", code: "screen.tip-untapped" } as never)).toBe("screen.tip-untapped");
    expect(codeOf("upgrades", { rule: 7, at: "x", what: "something new" })).toBe("screen.rule-7");
  });

  it("reads a symbol's meaning from its anchor: an intent naming a term is the term, else its word; a card's glyph by its name, else its kind", () => {
    const named = (s: string) => (s.toLowerCase().startsWith("block") ? "block" : null);
    expect(symbolMeaning({ by: "intent", title: "Block 5" }, named)).toBe("t:block");
    expect(symbolMeaning({ by: "intent", title: "Attack 6" }, named)).toBe("word:attack");
    expect(symbolMeaning({ by: "card", kind: "attack" }, named)).toBe("word:attack");
    expect(symbolMeaning({ by: "card", kind: "skill" }, named, "scare")).toBe("word:scare");
    expect(symbolMeaning({ by: "tip", title: "Block 3" }, named)).toBe("t:block");
    expect(symbolMeaning({ by: "none" }, named)).toBeNull();
  });

  it("reads a tip whose title names no term as no meaning: its words say more than its symbol", () => {
    expect(symbolMeaning({ by: "tip", title: "Gold 99" }, () => null)).toBeNull();
    const c = symbolClashes([{ frame: "a", symbols: [{ drawing: "svg:safe", how: "svg", name: "safe", anchor: { by: "tip", title: "Push: 4" } }] }, { frame: "b", symbols: [{ drawing: "svg:keter", how: "svg", name: "keter", anchor: { by: "tip", title: "Push: 23" } }] }], () => null);
    expect({ meanings: c.meanings, drawings: c.drawings, unmeant: c.read.unmeant }).toEqual({ meanings: [], drawings: [], unmeant: 2 });
  });

  // Regressions (harness-words, 2026-12-20, the first explanation pass on bench-wiki and beast): bench-wiki's hit glyph
  // on Attack cards and on its foe's Hit was called one drawing of two meanings, its shop's "Remove a card: 75 gold" (a
  // card and a coin in one anchor) one meaning drawn two ways, and beast's Skill cards, each with its own glyph, one kind
  // drawn ten ways.
  it("reads a card's glyph and a foe's intent that say one act as one meaning, and two acts as two", () => {
    const hit = { drawing: "svg:hit", how: "svg" as const, name: "hit" };
    expect(symbolClashes([{ frame: "fight", symbols: [{ ...hit, anchor: { by: "card", kind: "attack" } }, { ...hit, anchor: { by: "intent", title: "Hit" } }] }], () => null).drawings).toEqual([]);
    const hand = { drawing: "svg:hand", how: "svg" as const, name: "hand" };
    expect(symbolClashes([{ frame: "fight", symbols: [{ ...hand, anchor: { by: "card", kind: "grab" } }, { ...hand, anchor: { by: "intent", title: "Shove 4" } }] }], () => null).drawings.map((d) => d.name)).toEqual(["hand"]);
    const skills = ["block", "scare", "bars"].map((g) => ({ drawing: `svg:${g}`, how: "svg" as const, name: g, anchor: { by: "card" as const, kind: "skill" } }));
    expect(symbolClashes([{ frame: "fight", symbols: skills }], () => null).meanings).toEqual([]);
  });

  // Regression (harness-words, 2026-12-21, the census on beast's marks): its junk card wears the empty ring of a move lost
  // (client table.tsx `cardNumbers`), as its foe's "Skips its move" does, and the ring was called one drawing of two meanings.
  it("reads an intent by the act its words say, so a move lost and a foe skipping its move are one meaning", () => {
    const lost = { drawing: "svg:lost", how: "svg" as const, name: "lost" };
    expect(symbolClashes([{ frame: "fight-hard", symbols: [{ ...lost, anchor: { by: "card", kind: "junk" } }] }, { frame: "marks", symbols: [{ ...lost, anchor: { by: "intent", title: "Skips its move" } }] }], () => null).drawings).toEqual([]);
    const hit = { drawing: "svg:hit", how: "svg" as const, name: "hit" };
    expect(symbolClashes([{ frame: "fight", symbols: [{ ...hit, anchor: { by: "card", kind: "attack" } }, { ...hit, anchor: { by: "intent", title: "Skips its move" } }] }], () => null).drawings.map((d) => d.name)).toEqual(["hit"]);
    // last-train's "Hits a car" is its own act, drawn by its own glyph: no second drawing of its foes' Hit.
    const carHit = { drawing: "svg:car-hit", how: "svg" as const, name: "car-hit" };
    expect(symbolClashes([{ frame: "fight", symbols: [{ ...hit, anchor: { by: "intent", title: "Hit" } }, { ...carHit, anchor: { by: "intent", title: "Hits a car" } }, { ...hit, anchor: { by: "intent", title: "Hits twice" } }] }], () => null).meanings).toEqual([]);
  });

  it("reads one of several symbols in one anchor of words as a part of what it says, no meaning of its own", () => {
    expect(symbolMeaning({ by: "part", title: "Remove a card: 75 gold" }, () => null)).toBeNull();
    const c = symbolClashes([{ frame: "fence", symbols: [{ drawing: "svg:junk", how: "svg", name: "junk", anchor: { by: "part", title: "Remove a card: 75 gold" } }, { drawing: "svg:coin", how: "svg", name: "gold", anchor: { by: "part", title: "Remove a card: 75 gold" } }] }], () => null);
    expect({ meanings: c.meanings, unmeant: c.read.unmeant }).toEqual({ meanings: [], unmeant: 2 });
  });

  it("says what each way in to cards behind a control opened, and where its way back left the game", () => {
    expect(behindSaid([{ way: "mouse" }])).toBe("no card offered behind a control (a click's via)");
    expect(behindSaid([{ way: "mouse", behind: [{ frame: "fence", via: ['[data-control="remove-card"]'], opened: 5, back: true }] }, { way: "finger-webkit", behind: [{ frame: "fence", via: ['[data-control="remove-card"]'], opened: 5, back: false }] }])).toBe(
      'cards behind a control, pressed through the click\'s via and left by its way back: fence behind [data-control="remove-card"] (mouse): 5 cards offered opened, the way back left the game where it was; fence behind [data-control="remove-card"] (finger-webkit): 5 cards offered opened, the way back did not leave the game where it was',
    );
  });

  it("reads an anchor of words with no mark as a fault where the wiki holds its page, and lists it plainly where it holds none", () => {
    const frames = [{ frame: "fight", kind: "fight", marks: { unmarked: [{ what: "explained", name: "Scaffold Dummy", region: "fight" }, { what: "explained", name: "99 gold", region: "run-bar" }, { what: "explained", name: "114 gold", region: "run-bar" }, { what: "glyph", name: "last", region: "ahead" }] } }] as never;
    const got = unmarkedThings(frames, { "e:scaffold_dummy": "Scaffold Dummy", "t:block": "Block" });
    expect(got.faults.map((f) => f.message)).toEqual([expect.stringMatching(/^an anchor of words "Scaffold Dummy" in fight explains itself .*\(e:scaffold_dummy/), expect.stringMatching(/^a glyph "last" in ahead carries no mark and stands in no explanation/)]);
    expect(got.alone).toEqual(["# gold"]);
    expect(pageNamed("Block 5", { "t:block": "Block" })).toBe("t:block");
    expect(pageNamed("Remove a card: 75 gold", { "t:block": "Block" })).toBeNull();
  });

  // Regression (harness-words verify r4): a chip whose title names a term whole opens the term's page with no mark, and
  // three such were called out of their pages' reach.
  it("reads an anchor whose title names a term whole, its count aside, as the term's own", () => {
    const frames = [{ frame: "fight", kind: "fight", marks: { unmarked: [{ what: "explained", name: "Rise 2", region: "fight" }, { what: "explained", name: "Rise of the Dummy", region: "fight" }] } }] as never;
    const titles = { "t:rise": "Rise" };
    const named = termNamer(compileTerms({ game: "stub", terms: [{ id: "rise", name: "Rise", kind: "term", short: "It climbs.", page: [], rules: [], makes: [], reads: [] }] }));
    expect(unmarkedThings(frames, titles).faults).toHaveLength(1);
    expect(unmarkedThings(frames, titles, named)).toEqual({ faults: [], alone: ["Rise of the Dummy"] });
    expect(termNamer(null)("Rise")).toBeNull();
  });

  // Regression (harness-words verify r4): in a game whose cards start a tier up, each of its 58 held cards was held to the
  // pack a tier too low, and its line of glyphs and numbers to the pack's sentence.
  it("holds a card's upgrades to the tiers above the one it is drawn at, and a face of glyphs to all but its words", async () => {
    const tuned = { ...PACK_GAME, content: { ...PACK_GAME.content, tuning: { ...PACK_GAME.content.tuning, topTier: 4 } } } as typeof PACK_GAME;
    const def = Object.values(PACK_GAME.content.cards).find((d) => d.type !== "junk")!;
    const face = (title: string) => ({ title, cost: null, text: "2 16 +8", page: `c:${def.id}` });
    const held = (tier: number | undefined, faces: number, title = def.name) => packFaults(tuned, [{ where: "reward (mouse at 1440x900)", at: `card "${def.name}"`, up: { card: { ...face(def.name), upgraded: false, ...(tier === undefined ? {} : { tier }) }, faces: Array.from({ length: faces }, () => face(title)), none: false } as never }]);
    expect((await held(1, 3)).faults).toEqual([]);
    // Drawn with no tier of its own, one not marked upgraded is the first: four are above it.
    expect((await held(undefined, 3)).faults.map((f) => f.message)).toEqual([expect.stringMatching(/draws 3 upgrade faces, and the pack has 4/)]);
    expect((await held(1, 2)).faults.map((f) => f.message)).toEqual([expect.stringMatching(/draws 2 upgrade faces, and the pack has 3/)]);
    expect((await held(1, 3, "Another Card")).faults).toHaveLength(1);
  });

  // Regression (harness-words, 2026-12-20): last-train's title picture, named the game's title, was called a thing with no
  // mark; a picture with no page of its own (a title, an ending's art) is legitimately without one.
  it("reads a named picture as a fault only where its name names a page the wiki file holds", () => {
    const frames = [{ frame: "title", kind: "title", marks: { unmarked: [{ what: "image", name: "Last Train", region: "title" }, { what: "image", name: "Scaffold Dummy", region: "fight" }] } }] as never;
    const got = unmarkedThings(frames, { "e:scaffold_dummy": "Scaffold Dummy" });
    expect(got.faults.map((f) => f.message)).toEqual([expect.stringMatching(/^an image "Scaffold Dummy" in fight .*\(e:scaffold_dummy/)]);
    expect(got.alone).toEqual([]);
  });
});
