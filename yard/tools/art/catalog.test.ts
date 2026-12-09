// The art catalog for any game (DESIGN 7.1, 7.2): the one packet format; a second game, made up here, whose tables are
// data, made into jobs and counted into an art plan with no word of the first game in them; a game still the scaffold's
// (the fixture games and the stub), counted as nothing and never as another game; and the tool's own files, which name
// no game. The first game's catalog
// is tested in its own folder (yard/games/four-dollars/art/art.test.ts).
//
// Run: pnpm exec vitest run --config tools/art/vitest.config.ts (from yard/).

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { Content, Game } from "../../packages/core/src/index.ts";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { fixtureManifest } from "../../harness/test/fixtures/games.ts";
import { LIMITS } from "../../harness/targets.ts";
import type { GameArt, Loaded } from "./catalog.ts";
import { artPlan, catalogFor, contextFor, diskAt, diskFigure, formatPlan, loadGame, packetFile, packetPath, tablesFromData } from "./catalog.ts";
import { GiB, testVolume } from "../../harness/run/disk.ts";
import type { Amendments, ArtPaths, Job } from "./jobs.ts";
import { buildArtCatalog } from "./jobs.ts";
import { actsIn, parsePacket } from "./packets.ts";
import { BUST_REFERENCE, BYSTANDER, IDLE_REFERENCE } from "./people.ts";

const YARD = resolve(import.meta.dirname, "../..");

// ---------------------------------------------------------------------------
// A packet in the one format, made up: two cores by act, a dry stage line for Acts 1 and 2 and a raining one for Act 1.

const block = (heading: string, text: string): string => `### ${heading}\n\nWhy it is so.\n\n\`\`\`\n${text}\n\`\`\`\n`;
const PACKET = [
  "# Style L: river lanterns",
  "## Prompt blocks",
  block("Core block, Acts 1 and 2", "CORE-NIGHT."),
  block("Core block, Act 3", "CORE-DEEP."),
  block("Figure closing (sprites, model sheets, busts)", "FIGURE-CLOSE."),
  block("Card closing", "CARD-CLOSE."),
  block("Object closing", "OBJECT-CLOSE."),
  block("Picture closing (backgrounds), dry", "PLATE-DRY."),
  block("Picture closing (backgrounds), raining", "PLATE-RAIN."),
  block("Stage line, Acts 1 and 2 (backgrounds), dry", "STAGE-DRY."),
  block("Stage line, Act 1 (backgrounds), raining", "STAGE-RAIN."),
  block("Frame line for relics", "RELIC-FRAME."),
  block("Background line for sprites", "Background: SPRITE-BG."),
  block("Background line for objects", "Background: OBJECT-BG, Only the object."),
  block("Background line for model sheets", "Background: SHEET-BG."),
  block("No-text line for pictures", "NO-TEXT."),
  "## Character colours\n\n- **The Keeper**: KEEPER-COLOURS.\n",
  "## Pose words\n\n- **hit**: reeling back from a blow, still facing screen-left\n",
].join("\n");
const recipe = parsePacket(PACKET, "L");

describe("the one packet format", () => {
  it("picks the core and the stage line by act and weather, and names what a packet lacks", () => {
    expect(recipe.style("figure", 2, { hero: false, accent: "" })).toEqual(["CORE-NIGHT. FIGURE-CLOSE."]);
    expect(recipe.style("card", 3, { hero: false, accent: "" })).toEqual(["CORE-DEEP. CARD-CLOSE."]);
    expect(recipe.style("scenery", 1, { hero: false, accent: "", raining: true })).toEqual(["CORE-NIGHT. PLATE-RAIN."]);
    expect(recipe.cleared!.stage(2, false)).toBe("STAGE-DRY.");
    expect(recipe.cleared!.stage(1, true)).toBe("STAGE-RAIN.");
    expect(() => recipe.cleared!.stage(2, true)).toThrow(/no raining stage line for Act 2/);
    expect(() => recipe.cleared!.stage(3, false)).toThrow(/no stage line for Act 3/);
    expect(recipe.paint("Keeper")).toBe("KEEPER-COLOURS.");
    expect(recipe.pose("hit")).toBe("reeling back from a blow, still facing screen-left");
    expect(recipe.pose("idle")).toBeNull();
    expect(recipe.cleared!.objectFrame).toBe("RELIC-FRAME.");
  });

  it("paints no place from a packet with no stage line, and fails on a missing block that every picture needs", () => {
    const placeless = parsePacket(PACKET.replace(/### Stage line[^`]*```\n[^\n]*\n```\n/g, "").replace(/### Picture closing[^`]*```\n[^\n]*\n```\n/g, ""), "M");
    expect(placeless.style("figure", 1, { hero: false, accent: "" })).toEqual(["CORE-NIGHT. FIGURE-CLOSE."]);
    expect(() => placeless.cleared!.stage(1, false)).toThrow(/no stage line: a place is painted only from a packet that gives one/);
    expect(() => placeless.style("scenery", 1, { hero: false, accent: "" })).toThrow(/Picture closing \(backgrounds\), dry/);
    expect(() => parsePacket(PACKET.replace("### Figure closing", "### Figures"), "N")).toThrow(/no heading "### Figure closing"/);
    expect(parsePacket(PACKET.replace(/## Character colours[\s\S]*$/, ""), "O").paint("The Keeper")).toBeNull();
  });

  it("reads an act list as a heading writes it", () => {
    expect(actsIn("Act 3")).toEqual([3]);
    expect(actsIn("Acts 1 and 2")).toEqual([1, 2]);
    expect(actsIn("Acts 1, 2 and 3")).toEqual([1, 2, 3]);
    expect(actsIn("Acts 2 to 4")).toEqual([2, 3, 4]);
    expect(actsIn(undefined)).toBeNull();
    expect(() => actsIn("Act three")).toThrow(/not a list of acts/);
  });
});

// ---------------------------------------------------------------------------
// A second game, made up: a ferryman on a river of lanterns. Content is the engine's shape cut to what the art reads.

const attack = (amount: number) => ({ op: "attack", amount, times: 1 });
const CONTENT = {
  name: "lantern-river",
  enemies: {
    lantern_moth: { id: "lantern_moth", name: "Lantern Moth", acts: [1], role: "regular", hp: 10, pattern: { actions: [{ name: "Flutter", effect: [attack(3)] }] }, triggers: [] },
    keeper: { id: "keeper", name: "The Keeper", acts: [2], role: "boss", hp: 90, pattern: { actions: [{ name: "Toll", effect: [attack(9)] }, { name: "Douse", effect: [attack(12)] }] }, triggers: [] },
  },
  people: { ferrywoman: { id: "ferrywoman", name: "The ferrywoman" } },
  cards: { row: { id: "row", name: "Row" }, toll: { id: "toll", name: "Toll" }, drift: { id: "drift", name: "Drift" } },
  relics: { coin: { id: "coin", name: "Obol" } },
  cases: {
    first: { id: "first", act: 1, place: { plate: "bg/case/first" } },
    second: { id: "second", act: 2, place: { plate: "bg/case/dock" } },
  },
  leads: {},
  flags: {},
} as unknown as Content;
const GAME = { content: CONTENT, rules: {} } as unknown as Game;

const ART: GameArt = {
  world: "a river of paper lanterns that carries the dead",
  game: "a deckbuilder of a ferryman on a river of lanterns",
  cast: {
    lantern_moth: { name: "Lantern Moth", kind: "a moth as big as a dog, drawn to the lanterns", noun: "moth", look: "Grey wings dusted with soot, six thin legs, eyes like wet coal" },
    keeper: {
      name: "The Keeper",
      kind: "the old man who keeps the last lock, a man",
      noun: "lock keeper",
      look: "A long black oilcloth coat, a ring of iron keys at his belt, a hooked pole",
      poses: { contact: "the instant the hooked pole lands on someone at screen-left, three-quarter view facing screen-left" },
      strikes: { Toll: "swinging the ring of keys like a flail" },
    },
    ferryman: {
      name: "The Ferryman",
      kind: "the ferryman, a young woman with a long oar",
      noun: "ferryman",
      look: "A patched blue coat, bare feet, a long pale oar",
      hero: true,
      poses: { idle: "leaning on her oar, three-quarter view facing screen-right", row: "pulling the oar back hard, three-quarter view facing screen-right" },
    },
  },
  people: { ferrywoman: { who: "the ferrywoman's mother, an old woman, an adult", look: "A grey shawl and a lantern on a pole", figure: { pose: "standing still, holding the lantern up, three-quarter view facing screen-left" } } },
  places: { "bg/case/first": { act: 1, scene: "Scene: a jetty of black planks, lanterns drifting past.", raining: true } },
  panels: { crossing: { act: 1, scene: "The ferryman rows her mother across at dawn.", cast: [{ file: "bust.ferrywoman.png", who: "the ferryman's mother" }] } },
};

const FIRST_GAME = /\b(noir|four[- ]dollars|augie|harrow|detective|1931|content-noir|packages\/client)\b/i;

/** A scratch repository root holding the made-up game's art folder: its briefs. */
function scratchRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "yard-art-game-"));
  const art = join(root, "yard", "games", "lantern-river", "art");
  mkdirSync(join(art, "subjects"), { recursive: true });
  writeFileSync(join(art, "subjects", "cards.json"), JSON.stringify({ row: "An oar dipping into black water. The ground behind it is a clear teal.", toll: "A coin on a palm." }));
  writeFileSync(join(art, "subjects", "relics.json"), JSON.stringify({ coin: "A worn silver coin with a hole through it. The ground behind it is grey." }));
  return root;
}
function tempPaths(root: string): ArtPaths {
  const p = { jobsDir: join(root, "art", "catalog", "L"), rawDir: join(root, "art", "raw", "L"), finalDir: join(root, "art", "final", "L"), lockedDir: join(root, "art", "locked"), rejectedDir: join(root, "art", "rejected", "L") };
  for (const d of Object.values(p)) mkdirSync(d, { recursive: true });
  return p;
}
const manifestAt = (root: string): Manifest => ({ id: "lantern-river", title: "Lantern River", pack: { module: "unused.ts", export: "game" }, root });
const loaded = (root: string, art: GameArt = ART): Loaded => ({ manifest: manifestAt(root), game: GAME, source: "the test's tables", tables: (ctx) => tablesFromData(ctx, art), packet: () => recipe });

function catalog(o: { readonly art?: GameArt; readonly amendments?: Amendments } = {}) {
  const root = scratchRoot();
  const paths = tempPaths(root);
  const ctx = { ...contextFor(loaded(root), { style: "L", recipe, paths }), ...(o.amendments === undefined ? {} : { amendments: o.amendments }) };
  const tables = tablesFromData(ctx, o.art ?? ART);
  return { cat: buildArtCatalog({ tables, paths, amendments: ctx.amendments }), tables, paths };
}

describe("a second game's tables, as data (made up here)", () => {
  const { cat, tables } = catalog();
  const all: readonly Job[] = [...cat.sheets, ...cat.jobs];
  const job = (key: string): Job => {
    const j = all.find((x) => x.key === key);
    if (j === undefined) throw new Error(`no job ${key}`);
    return j;
  };

  it("makes one picture a pose for every enemy by the pose rule and for the hero by its own list, each from its model sheet made first", () => {
    expect(cat.sheets.map((s) => s.key)).toEqual(["sheet/keeper", "sheet/lantern_moth", "sheet/ferryman"]);
    expect(cat.jobs.filter((j) => j.kind === "char").map((j) => j.key)).toEqual([
      "char/keeper/idle",
      "char/keeper/attack1",
      "char/keeper/attack2",
      "char/keeper/hit",
      "char/keeper/defeat",
      "char/keeper/contact",
      "char/lantern_moth/idle",
      "char/lantern_moth/attack",
      "char/lantern_moth/hit",
      "char/ferryman/idle",
      "char/ferryman/row",
    ]);
    expect(job("sheet/ferryman").prompt).toContain("in profile facing screen-right");
    expect(job("sheet/keeper").prompt).toContain("in profile facing screen-left");
    const a1 = job("char/keeper/attack1").prompt;
    expect(a1.split("\n")[0]).toBe(recipe.reference("lock keeper"));
    expect(a1).toContain('Pose: striking toward screen-left with the move called "Toll": swinging the ring of keys like a flail');
    expect(job("char/keeper/attack2").prompt).toContain('the move called "Douse"');
    // The packet's own pose words win over the rule's; the data's beyond the rule are painted too.
    expect(job("char/lantern_moth/hit").prompt).toContain("Pose: reeling back from a blow, still facing screen-left.");
    expect(job("char/keeper/contact").prompt).toContain("Pose: the instant the hooked pole lands");
    expect(job("char/keeper/idle").prompt).toContain("A character from a river of paper lanterns that carries the dead: the old man who keeps the last lock, a man. A long black oilcloth coat, a ring of iron keys at his belt, a hooked pole. KEEPER-COLOURS.");
    expect(job("char/keeper/idle").refs).toEqual([job("sheet/keeper").out]);
    expect(job("char/keeper/idle").prompt.split("\n").at(-1)).toBe("Background: SPRITE-BG.");
  });

  it("paints each person one face, and a figure from that face where the game stands them in a picture", () => {
    expect(job("bust/ferrywoman").prompt).toContain("The ferrywoman's mother, an old woman, an adult.");
    const figure = job("person/ferrywoman");
    expect(figure.prompt.split("\n")[0]).toBe(BUST_REFERENCE);
    expect(figure.prompt).toContain(BYSTANDER);
    expect(figure.refs).toEqual([job("bust/ferrywoman").out]);
  });

  it("paints cards and relics from their briefs, a place from its scene in its weather, a panel with its cast by path", () => {
    expect(job("card/row").prompt).toContain("A card illustration for a deckbuilder of a ferryman on a river of lanterns, wide landscape format");
    expect(job("card/row").size).toEqual([1536, 512]);
    expect(job("relic/coin").prompt.split("\n")[0]).toBe("RELIC-FRAME. Object: A worn silver coin with a hole through it.");
    const place = job("bg/case/first").prompt.split("\n");
    expect(place).toEqual(["STAGE-RAIN.", "Scene: a jetty of black planks, lanterns drifting past.", "CORE-NIGHT. PLATE-RAIN.", "NO-TEXT."]);
    const panel = job("panel/crossing");
    expect(panel.prompt.split("\n")[0]).toMatch(/^The reference images show the people in this picture: the first shows the ferryman's mother\. /);
    expect(panel.refs).toEqual([job("bust/ferrywoman").out]);
  });

  it("lists what content asks for and the tables give no words for, and paints nothing of it", () => {
    expect(cat.skipped.map((s) => [s.key, s.why])).toEqual([
      ["card/drift", "no brief in art/subjects/cards.json"],
      ["bg/case/dock", "no scene in the art tables (places)"],
    ]);
    expect(tables.briefs.card).toEqual({ total: 3, missing: ["drift"], unknown: [] });
  });

  it("names nothing of the first game in any prompt", () => {
    for (const j of all) expect(j.prompt, j.key).not.toMatch(FIRST_GAME);
    for (const j of all) expect(j.prompt, j.key).toMatch(/CORE-NIGHT|CORE-DEEP/);
  });

  it("applies an amendment's pose, lists one for a picture it does not make, and refuses a pose on a card", () => {
    const amended = catalog({ amendments: { "char/lantern_moth/idle": { why: "a looker", pose: "folded on a lantern, facing screen-left" }, "card/gone": { why: "a card content dropped" } } }).cat;
    expect(amended.jobs.find((j) => j.key === "char/lantern_moth/idle")!.prompt).toContain("Pose: folded on a lantern, facing screen-left.");
    // The regression (M2, 2026-12-07): the first game's catalog threw on an amendment for a card the retune had dropped.
    expect(amended.notes).toEqual(["amendments for pictures this catalog does not make, kept for when it does: card/gone"]);
    expect(() => catalog({ amendments: { "card/row": { why: "x", pose: "y" } } })).toThrow(/amends a pose, but it is a card/);
  });

  it("paints an idle-first figure from its idle, the idle from a person's portrait", () => {
    const art: GameArt = { ...ART, cast: { ...ART.cast, lantern_moth: { ...ART.cast!["lantern_moth"]!, from: "idle", bust: "ferrywoman" } } };
    const c = catalog({ art }).cat;
    const idle = c.jobs.find((j) => j.key === "char/lantern_moth/idle")!;
    const hit = c.jobs.find((j) => j.key === "char/lantern_moth/hit")!;
    expect(c.sheets.map((s) => s.key)).not.toContain("sheet/lantern_moth");
    expect(idle.prompt.split("\n")[0]).toBe(BUST_REFERENCE);
    expect(hit.prompt.split("\n")[0]).toBe(IDLE_REFERENCE);
    expect(hit.refs).toEqual([idle.out]);
  });

  it("counts the plan from the tables: made and waiting by need, the redo allowance from LIMITS, what is drawn in code apart", () => {
    const plan = artPlan(loaded(scratchRoot()), { style: "L", recipe });
    expect(plan.scaffold).toEqual([]);
    expect(plan.made).toEqual({ figure: 12, face: 1, card: 2, relic: 1, place: 1, panel: 1, sheet: 3, other: 0 });
    expect(plan.waiting).toEqual({ figure: 0, face: 0, card: 1, relic: 0, place: 1, panel: 0, sheet: 0, other: 0 });
    expect(plan.pictures).toBe(23);
    const [rounds, share] = LIMITS["rounds.art-redo"].value;
    expect(plan.redo).toEqual({ rounds, share, pictures: rounds * Math.ceil((23 * share) / 100) });
    expect(plan.budget).toBe(23 + plan.redo.pictures);
    const drawnPlaces = artPlan(loaded(scratchRoot(), { ...ART, drawn: { place: "terrain and places are drawn in code" } }), { style: "L", recipe });
    expect(drawnPlaces.made.place + drawnPlaces.waiting.place).toBe(0);
    expect(drawnPlaces.drawn).toEqual([{ what: "place", why: "terrain and places are drawn in code" }]);
    expect(formatPlan(drawnPlaces)).toContain("drawn in code: place: terrain and places are drawn in code");
    // With no packet yet the plan still counts, without prompts.
    expect(artPlan(loaded(scratchRoot()), { style: "L", recipe: null }).pictures).toBe(23);
  });
});

// Regression (HB): a game with a pose plan (style/poses.json) was painted by the rule (a boss's attack1, attack2 and
// defeat) while the art check's coverage asked it for the plan's poses (attack, and a contact frame), so the batch
// would have failed coverage on every boss and painted a defeat the plan makes in code.
describe("a second game's pose plan", () => {
  const root = scratchRoot();
  mkdirSync(join(root, "yard/games/lantern-river/style"), { recursive: true });
  writeFileSync(join(root, "yard/games/lantern-river/style/poses.json"), JSON.stringify({ painted: ["idle", "attack", "hit"], roles: { boss: ["contact"] }, enemies: { lantern_moth: ["guard"] }, code: ["recover", "defeat"] }));
  const paths = tempPaths(root);
  const ctx = contextFor(loaded(root), { style: "L", recipe, paths });
  const cat = buildArtCatalog({ tables: tablesFromData(ctx, ART), paths, amendments: ctx.amendments });

  it("paints each enemy in the poses its plan paints, as coverage asks, and lists a pose with no words", () => {
    expect(cat.jobs.filter((j) => j.kind === "char").map((j) => j.key)).toEqual([
      "char/keeper/idle",
      "char/keeper/attack",
      "char/keeper/hit",
      "char/keeper/contact",
      "char/lantern_moth/idle",
      "char/lantern_moth/attack",
      "char/lantern_moth/hit",
      "char/ferryman/idle",
      "char/ferryman/row",
    ]);
    expect(cat.jobs.find((j) => j.key === "char/keeper/attack")!.prompt).toContain('the move called "Toll"');
    expect(cat.skipped.find((s) => s.key === "char/lantern_moth/guard")?.why).toBe("no words for lantern_moth's pose guard in the art tables (cast.lantern_moth.poses)");
  });
});

// Regression (HB): the second game's disk plan was sized at 100 pictures when it started, a constant passed to `yard
// new`, and nothing sized it again once the game had content; a batch of 300 to 500 would have filled the volume. The
// catalog every art stage runs now sizes it at the art plan's figure and refuses to write jobs the volume cannot hold.
describe("the disk plan at the art plan's figure", () => {
  const plan = artPlan(loaded(scratchRoot()), { style: "L", recipe });
  const repo = resolve(YARD, "..");
  const m: Manifest = manifestAt(repo);

  it("takes the art plan's budget once the content counts, and the catalog's pictures while it is the scaffold's", () => {
    expect(diskFigure(plan, 5)).toEqual({ pictures: plan.budget, why: expect.stringMatching(/^the art plan's budget: 23 pictures/) });
    const [rounds, share] = LIMITS["rounds.art-redo"].value;
    const scaffold = { ...plan, scaffold: ["cards:scaffold_strike"] };
    expect(diskFigure(scaffold, 40)?.pictures).toBe(40 + rounds * Math.ceil((40 * share) / 100));
    expect(diskFigure(scaffold, null)).toBeNull();
  });

  it("sizes the plan's pictures at the figure, and fails a volume that does not hold it with the floor", () => {
    const figure = { pictures: 400, why: "a test" };
    const room = mkdtempSync(join(tmpdir(), "yard-disk-"));
    const big = diskAt(m, figure, testVolume(room, 200 * GiB));
    expect(big.ok).toBe(true);
    expect(big.lines.join("\n")).toMatch(/the pictures, 400 of them, held twice/);
    const small = diskAt(m, figure, testVolume(room, 6 * GiB));
    expect(small.ok).toBe(false);
    expect(small.lines.at(-1)).toMatch(/refused, .* short/);
  });
});

describe("where a style's packet is", () => {
  it("reads the graphics lane's copy in the game's folder first, then the style stage's, and says which format failed", () => {
    const root = scratchRoot();
    const m: Manifest = { ...manifestAt(root), docs: "docs/yard/lantern-river" };
    const l: Loaded = { ...loaded(root), manifest: m, packet: (style, path) => parsePacket(readFileSync(path, "utf8"), style) };
    expect(() => catalogFor(l, "L", tempPaths(root))).toThrow(/has no style packet for L: none of yard\/games\/lantern-river\/style\/packet-L\.md, docs\/yard\/lantern-river\/style\/packet-L\.md, docs\/yard\/lantern-river\/style\/packet\.md exists/);
    mkdirSync(join(root, "docs/yard/lantern-river/style"), { recursive: true });
    writeFileSync(join(root, "docs/yard/lantern-river/style/packet.md"), "# A packet laid out its own way\n\n**Style block**\n\n> Style: ink.\n");
    expect(() => catalogFor(l, "L", tempPaths(root))).toThrow(/in the one format \(tools\/art\/packets\.ts\): docs\/yard\/lantern-river\/style\/packet\.md: .*An art stage writes the style's packet in that format to yard\/games\/lantern-river\/style\/packet-L\.md/);
    mkdirSync(join(root, "yard/games/lantern-river/style"), { recursive: true });
    writeFileSync(join(root, "yard/games/lantern-river/style/packet-L.md"), PACKET);
    expect(packetFile(m, "L")).toBe(join(root, "yard/games/lantern-river/style/packet-L.md"));
    expect(packetPath(m, "L")).toBe(join(root, "docs/yard/lantern-river/style/packet-L.md"));
    expect(catalogFor(l, "L", tempPaths(root)).cat.jobs.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------

describe("a game at its scaffold", () => {
  // The fixture games (harness/test/fixtures): lamp before its style stage, lamp-lit after it; both still the scaffold.
  it("counts nothing and says why, through its manifest, and never counts another game's", async () => {
    for (const [id, run] of [["lamp", /no art run yet/], ["lamp-lit", /art run art-runs\/yard-lamp-lit/]] as const) {
      const plan = artPlan(await loadGame(fixtureManifest(id)), { style: null, recipe: null });
      expect(plan.scaffold.length, id).toBeGreaterThan(0);
      expect(plan.budget, id).toBe(0);
      const text = formatPlan(plan);
      expect(text, id).toContain("the content is the scaffold's stand-in");
      expect(text, id).toMatch(run);
      expect(text, id).not.toMatch(FIRST_GAME);
    }
  });

  it("runs the command on one without loading the first game's content, client or tables", () => {
    const trap = join(YARD, "packages/sim/test/fixtures/game-trap.ts");
    const run = (args: readonly string[]) =>
      spawnSync(process.execPath, ["--import", trap, "tools/art/catalog.ts", "--game", "stub", ...args], { cwd: YARD, encoding: "utf8", env: { ...process.env, YARD_GAME_TRAP: "content-noir,games/four-dollars,packages/client" } });
    const plan = run(["--plan"]);
    expect(plan.stderr).toBe("");
    expect(plan.status).toBe(0);
    expect(plan.stdout).toContain("budget: 0 pictures");
    expect(plan.stdout).toContain("the art plan counts no picture yet, so the run's disk plan stands");
    const jobs = run([]);
    expect(jobs.status).toBe(2);
    expect(jobs.stderr).toMatch(/stub's manifest names no art\.style/);
    expect(jobs.stdout + jobs.stderr).not.toMatch(FIRST_GAME);
  });
});


describe("the tool names no game", () => {
  it("imports no game's content, client or tables, and says nothing of the first game", () => {
    for (const f of ["catalog.ts", "jobs.ts", "packets.ts", "people.ts", "scenes.ts", "finals.ts"]) {
      const text = readFileSync(join(import.meta.dirname, f), "utf8");
      expect(text, f).not.toMatch(/from "[^"]*(content-noir|content-anchor|packages\/client|games\/)[^"]*"/);
      expect(text, f).not.toMatch(FIRST_GAME);
    }
  });
});
