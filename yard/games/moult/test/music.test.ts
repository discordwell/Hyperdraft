// The Victualler's Men, one of the first fights of Act 2, came with the music of the Victualler, who is its boss: his part
// was looked for by how a foe's name begins (2026-12-23).

import { expect, it } from "vitest";
import { game } from "../content/index.ts";

type Beds = { at(obs: unknown): unknown; bed(page: string, at: unknown): readonly string[] };
// By its address: the client's types want a page's.
const { at, bed } = (await import(new URL("../client/audio/beds.ts", import.meta.url).href)) as Beds;
const PARTS = ["stag", "wallfish", "hornet", "dor", "forty", "nine", "robber", "victualler", "upholsterer", "tongue", "dowager", "nineteen", "hauled", "dressed", "lodged"];
/** What a boss is heard by for whom no part is written yet: a hard fight's. */
const HARD = ["chase", "ratchet"], NEW = ["porter"];

it("a boss brings a part of its own, and a common fight brings none", () => {
  const roles = game.content.enemies as Readonly<Record<string, { readonly role: string }>>;
  for (const c of Object.values(game.content.cases)) for (const { enemy } of c.enemies) {
    const { role } = roles[enemy]!, own = bed("fight", at({ run: { act: c.act, hp: 9, maxHp: 9, map: null }, screen: { view: "encounter", block: 5, enemies: [{ enemy, hp: 9, maxHp: 9 }] } })).filter((b) => (NEW.includes(enemy) ? HARD : PARTS).includes(b));
    if (role === "boss" || role === "regular") expect([enemy, own.length]).toEqual([enemy, role === "boss" ? 1 : 0]);
  }
});

it("Forty-legs is heard with the legs it has left", () => {
  const heard = (pairs: number): number => bed("fight", at({ run: { act: 1, hp: 9, maxHp: 9, map: null }, screen: { view: "encounter", block: 5, enemies: [{ enemy: "forty_legs", hp: 9, maxHp: 9, traits: [{ id: "pairsLeft", n: pairs }] }] } })).filter((b) => b.startsWith("forty")).length;
  expect([15, 10, 9, 5, 4, 0].map(heard)).toEqual([3, 3, 2, 2, 1, 1]);
});

// On leaving a boss's page the next act's map was heard to grow under the pictures that lay over it, and again after them (2026-12-23).
it("an act's map is heard to grow when it is seen to: after the pictures that lie over it, and once", async () => {
  type Turned = (from: string | null, to: string | null, obs: unknown) => { readonly sound: string } | null;
  const { audio } = (await import(new URL("../client/audio.ts", import.meta.url).href)) as { readonly audio: { readonly page: Turned; readonly over: Turned } };
  const map = { at: null, stops: [{ id: "a", kind: "fight" }] }, obs = (scenes: readonly unknown[]) => ({ run: { act: 2, map: { ...map, scenes } }, screen: { view: "map" } });
  expect(audio.page("reward", "run", obs([{ id: "a", panels: [] }]))?.sound).toBe("page");
  expect(audio.over("scene:1", null, obs([{ id: "a", panels: [] }]))?.sound).toBe("grows.town");
  // And the town's own music comes with it, where Loy's had been under the pictures.
  expect(bed("run", at({ ...obs([{ id: "b", panels: [] }]), screen: { view: "map" } }))).toContain("loy");
  audio.over("scene:1", null, obs([{ id: "b", panels: [] }]));
  expect(bed("run", at({ ...obs([{ id: "b", panels: [] }]), screen: { view: "map" } }))).not.toContain("loy");
  expect(audio.page("title", "run", obs([]))?.sound).toBe("page");
});

// "Start" was heard as nothing at all: the run's page and the first picture of its story come in one drawing, and of the two only
// the page is asked for a sound, which left it to the picture (2026-12-23).
it("a new run is heard to begin with the first picture of its story", async () => {
  type Turned = (from: string | null, to: string | null, obs: unknown) => { readonly sound: string } | null;
  const { audio } = (await import(new URL("../client/audio.ts", import.meta.url).href)) as { readonly audio: { readonly page: Turned } };
  expect(audio.page("newRun", "run", { run: { act: 1, map: { at: null, stops: [], scenes: [] } } })?.sound).toBe("told.1");
});

// The fifteen pictures of the story after the opening moved and were silent (2026-12-23).
it("each picture of the story is heard as it moves, whether its page comes with it or it follows another", async () => {
  type Turned = (from: string | null, to: string | null, obs: unknown, model?: unknown) => { readonly sound: string } | null;
  const { audio } = (await import(new URL("../client/audio.ts", import.meta.url).href)) as { readonly audio: { readonly page: Turned; readonly over: Turned } };
  const { ACTS } = (await import(new URL("../client/pages/acts.ts", import.meta.url).href)) as { readonly ACTS: Readonly<Record<string, { readonly heard: readonly unknown[] }>> };
  const panels = Object.keys(ACTS).filter((id) => !id.startsWith("scene/open-")).map((panel) => ({ panel, lines: [] }));
  const road = { run: { act: 2, map: { at: null, stops: [], scenes: [{ id: "a", panels }] } }, screen: { view: "map" } }, end = { run: { act: 3, map: null }, screen: { view: "over", ending: panels } };
  panels.forEach(({ panel }, n) => {
    const sound = ACTS[panel]!.heard.length === 0 ? "page" : `told.${panel.slice(6)}`;
    for (const obs of [road, end]) expect(audio.over(n === 0 ? null : `scene:${n}`, `scene:${n + 1}`, obs)?.sound).toBe(sound);
  });
  expect(audio.page("reward", "run", road, { scene: 0 })?.sound).toBe("told.sold-stag");
  expect(audio.page("fight", "ending", end, { scene: 0 })?.sound).toBe("told.sold-stag");
});
