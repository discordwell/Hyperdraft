// The art catalog (catalog.ts): the pictures a game's own tables ask for. The game here is made up: a ferryman on a river of
// lanterns. From yard/:
//   node_modules/.bin/vitest run --config tools/art/vitest.config.ts catalog

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";
import { GiB, testVolume } from "../../harness/run/disk.ts";
import type { Content, Game } from "../../packages/core/src/index.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import type { GameArt, Loaded } from "./catalog.ts";
import { artPlan, contextFor, diskAt, tablesFromData } from "./catalog.ts";
import type { Amendments, ArtPaths } from "./jobs.ts";
import { buildArtCatalog } from "./jobs.ts";
import { parsePacket } from "./packets.ts";

const YARD = resolve(import.meta.dirname, "../.."), FIRST_GAME = /\b(noir|four[- ]dollars|augie|harrow|detective|1931|content-noir|packages\/client)\b/i;
const block = (heading: string, text: string): string => `### ${heading}\n\n\`\`\`\n${text}\n\`\`\`\n`;
const recipe = parsePacket(["# Style L", "## Prompt blocks", ...["Core block, Acts 1 and 2", "Figure closing (sprites, model sheets, busts)", "Card closing", "Object closing", "Picture closing (backgrounds), dry", "Picture closing (backgrounds), raining", "Stage line, Acts 1 and 2 (backgrounds), dry", "Stage line, Act 1 (backgrounds), raining", "Frame line for relics", "Background line for sprites", "Background line for objects", "Background line for model sheets", "No-text line for pictures"].map((h) => block(h, `${h.toUpperCase()}.`))].join("\n"), "L");

const enemy = (id: string, name: string, act: number, role: string, ...moves: readonly string[]) => ({ id, name, acts: [act], role, hp: 10, pattern: { actions: moves.map((m) => ({ name: m, effect: [{ op: "attack", amount: 3, times: 1 }] })) }, triggers: [] });
const content = {
  name: "lantern-river",
  enemies: { moth: enemy("moth", "Lantern Moth", 1, "regular", "Flutter"), keeper: enemy("keeper", "The Keeper", 2, "boss", "Toll", "Douse") },
  people: { ferrywoman: { id: "ferrywoman", name: "The ferrywoman" } },
  cards: { row: { id: "row", name: "Row" }, drift: { id: "drift", name: "Drift" } },
  relics: { coin: { id: "coin", name: "Obol" } },
  cases: { first: { id: "first", act: 1, place: { plate: "bg/case/first" } }, second: { id: "second", act: 2, place: { plate: "bg/case/dock" } } },
  leads: {},
  flags: {},
} as unknown as Content;
const art: GameArt = {
  world: "a river of paper lanterns that carries the dead",
  game: "a deckbuilder of a ferryman on a river of lanterns",
  cast: {
    moth: { name: "Lantern Moth", kind: "a moth as big as a dog", look: "grey wings" },
    keeper: { name: "The Keeper", kind: "the old man who keeps the last lock", look: "a long black coat", poses: { contact: "the pole lands, facing screen-left" } },
    ferryman: { name: "The Ferryman", kind: "a young woman with a long oar", look: "a patched blue coat", hero: true, poses: { idle: "leaning on her oar, facing screen-right", row: "pulling the oar, facing screen-right" } },
  },
  people: { ferrywoman: { who: "the ferrywoman's mother", look: "a grey shawl", figure: { pose: "standing still, facing screen-left" } } },
  places: { "bg/case/first": { act: 1, scene: "a jetty of black planks", raining: true } },
  panels: { crossing: { act: 1, scene: "The ferryman rows her mother across.", cast: [{ file: "bust.ferrywoman.png", who: "the ferryman's mother" }] } },
};

const root = testDir("yard-art-game-"), folder = join(root, "yard/games/lantern-river");
const paths: ArtPaths = { jobsDir: join(root, "art/catalog/L"), rawDir: join(root, "art/raw/L"), finalDir: join(root, "art/final/L"), lockedDir: join(root, "art/locked"), rejectedDir: join(root, "art/rejected/L") };
for (const d of [...Object.values(paths), join(folder, "art/subjects"), join(folder, "style")]) mkdirSync(d, { recursive: true });
for (const [f, words] of [["cards", { row: "An oar dipping into black water." }], ["relics", { coin: "A worn silver coin." }]] as const) writeFileSync(join(folder, `art/subjects/${f}.json`), JSON.stringify(words));
const loaded: Loaded = { manifest: { id: "lantern-river", title: "Lantern River", pack: { module: "unused.ts", export: "game" }, root }, game: { content, rules: {} } as unknown as Game, source: "this test", tables: (ctx) => tablesFromData(ctx, art), packet: () => recipe };
const catalog = (amendments: Amendments = {}) => buildArtCatalog({ tables: tablesFromData(contextFor(loaded, { style: "L", recipe, paths }), art), paths, amendments });

it("each thing a game holds gets its pictures, painted after its own, with no word of another game in them", () => {
  const { sheets, jobs, skipped } = catalog(), all = [...sheets, ...jobs], out = (key: string) => all.find((j) => j.key === key)!.out, refs = (key: string) => all.find((j) => j.key === key)!.refs;
  expect(all.map((j) => j.key).sort()).toEqual(["bg/case/first", "bust/ferrywoman", "card/row", ...["idle", "row"].map((p) => `char/ferryman/${p}`), ...["attack1", "attack2", "contact", "defeat", "hit", "idle"].map((p) => `char/keeper/${p}`), ...["attack", "hit", "idle"].map((p) => `char/moth/${p}`), "panel/crossing", "person/ferrywoman", "relic/coin", "sheet/ferryman", "sheet/keeper", "sheet/moth"]);
  expect([refs("char/keeper/idle"), refs("person/ferrywoman"), refs("panel/crossing")]).toEqual([[out("sheet/keeper")], [out("bust/ferrywoman")], [out("bust/ferrywoman")]]);
  expect(all.filter((j) => FIRST_GAME.test(j.prompt))).toEqual([]);
  // What no words were written for is named, and waits in the plan.
  expect(skipped.map((s) => s.key)).toEqual(["card/drift", "bg/case/dock"]);
  const { waiting, pictures } = artPlan(loaded, { style: "L", recipe });
  expect([waiting.card, waiting.place, pictures]).toEqual([1, 1, all.length + 2]);
});

// 2026-12-08: the catalog threw on a change that was written for a card the game had since dropped.
it("a change written for a picture the game no longer asks for is kept, and stops nothing", () => {
  expect(catalog({ "card/gone": { why: "a card since dropped" } }).notes).toEqual([expect.stringContaining("card/gone")]);
});

// 2026-12-08: pictures were painted by the rule while the art check asked for those of the game's pose plan: every boss would
// have failed, and been painted a fall that the plan makes in code.
it("a game with a pose plan is painted in the poses of its plan", () => {
  writeFileSync(join(folder, "style/poses.json"), JSON.stringify({ painted: ["idle", "attack", "hit"], roles: { boss: ["contact"] }, enemies: { moth: ["guard"] }, code: ["recover", "defeat"] }));
  const { jobs, skipped } = catalog();
  expect(jobs.filter((j) => /^char\/(keeper|moth)\//.test(j.key)).map((j) => j.key).sort()).toEqual([...["attack", "contact", "hit", "idle"].map((p) => `char/keeper/${p}`), ...["attack", "hit", "idle"].map((p) => `char/moth/${p}`)]);
  expect(skipped.map((s) => s.key)).toContain("char/moth/guard");
});

// 2026-12-08: a batch of some hundred pictures would have filled the disk.
it("a batch that the disk has no room for is refused", () => {
  const at = (free: number) => diskAt(loaded.manifest, { pictures: 400, why: "this test" }, testVolume(root, free * GiB)).ok;
  expect([at(200), at(6)]).toEqual([true, false]);
});

it("a game with no art yet is counted and finished as itself, and no other game is read for it", () => {
  mkdirSync(join(root, "none"));
  const run = (...args: readonly string[]) => spawnSync(process.execPath, ["--import", join(YARD, "packages/sim/test/fixtures/game-trap.ts"), ...args], { cwd: YARD, encoding: "utf8", env: { ...process.env, YARD_GAME_TRAP: "content-noir,games/four-dollars,packages/client" } });
  const plan = run("tools/art/catalog.ts", "--game", "stub", "--plan"), finals = run("tools/art/finals.ts", "--game", "stub", "plain", "--from", join(root, "none"), "--out", join(root, "none-final"), "-j", "1");
  expect([plan.stderr, plan.status, finals.stderr, finals.status]).toEqual(["", 0, "", 0]);
  expect(plan.stdout).toContain("budget: 0 pictures");
  expect(plan.stdout + finals.stdout).not.toMatch(FIRST_GAME);
});
