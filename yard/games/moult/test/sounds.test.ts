// What is heard, by the page's own rules for it. Each of these was heard wrong, or not at all, on 23 December 2026. The client is no part of
// this project's types, so its parts are asked for by their address.

import { expect, it } from "vitest";
import { game } from "../content/index.ts";

type Turned = (from: string | null, to: string | null, obs: unknown, model?: unknown) => { readonly sound: string } | null;
const part = async <T>(at: string): Promise<T> => (await import(new URL(`../client/${at}`, import.meta.url).href)) as T;
const { at, bed } = await part<{ at(obs: unknown): unknown; bed(page: string, at: unknown): readonly string[] }>("audio/beds.ts");
const { audio } = await part<{ readonly audio: { readonly page: Turned; readonly over: Turned } }>("audio.ts");
const { ACTS } = await part<{ readonly ACTS: Readonly<Record<string, { readonly heard: readonly unknown[] }>> }>("pages/acts.ts");

// The Victualler's Men, one of the first fights of Act 2, came with the music of the Victualler, who is its boss.
it("a boss brings music of its own, and a common fight brings its act's", () => {
  const heard = (act: number, enemy: string): string => bed("fight", at({ run: { act, hp: 9, maxHp: 9, map: null }, screen: { view: "encounter", block: 5, enemies: [{ enemy, hp: 9, maxHp: 9 }] } })).join(" ");
  const fights = Object.values(game.content.cases).flatMap(({ act, enemies }) => enemies.map(({ enemy }) => ({ enemy, role: game.content.enemies[enemy]!.role, music: heard(act, enemy), plain: heard(act, "nobody") })));
  expect(fights.filter(({ role, music, plain }) => role === "regular" && music !== plain).map((f) => f.enemy)).toEqual([]);
  const bosses = new Map(fights.filter((f) => f.role === "boss").map((f) => [f.enemy, f]));
  expect([...bosses.values()].filter(({ music, plain }) => music === plain).map((f) => f.enemy)).toEqual([]);
});

// A map is heard to grow once in a sitting, and test files share theirs (vitest.config.ts): this one is in no other file.
const map = { at: null, stops: [{ id: "sounds", kind: "fight" }] }, road = (scenes: readonly unknown[]) => ({ run: { act: 2, map: { ...map, scenes } }, screen: { view: "map" } });
// On leaving a boss's page the next act's map was heard to grow under the pictures that lay over it, and again after them.
it("the next act's map is heard to grow after the pictures that lie over it, and once", () => {
  const told = road([{ id: "a", panels: [] }]);
  expect([audio.page("reward", "run", told)?.sound, audio.over("scene:1", null, told)?.sound, audio.page("title", "run", road([]))?.sound]).toEqual(["page", "grows.town", "page"]);
});

// "Start" was silent, and so were the fifteen pictures of the story after the opening.
it("a new run and every picture of its story are heard, whether the page comes with the picture or it follows another", () => {
  for (const from of ["title", "newRun", "ending"]) expect(audio.page(from, "run", { run: { act: 1, map: { at: null, stops: [], scenes: [] } } }, { scene: 0, shell: { intro: true } })?.sound).toBe("told.1");
  const panels = Object.keys(ACTS).filter((id) => !id.startsWith("scene/open-")).map((panel) => ({ panel, lines: [] })), name = (panel: string): string => (ACTS[panel]!.heard.length === 0 ? "page" : `told.${panel.slice(6)}`);
  for (const [first, on, obs] of [["reward", "run", road([{ id: "a", panels }])], ["fight", "ending", { run: { act: 3, map: null }, screen: { view: "over", ending: panels } }]] as const) {
    expect(panels.map((_, n) => audio.over(n === 0 ? null : `scene:${n}`, `scene:${n + 1}`, obs)?.sound)).toEqual(panels.map((p) => name(p.panel)));
    expect(audio.page(first, on, obs, { scene: 0, shell: { intro: false } })?.sound).toBe(name(panels[0]!.panel));
  }
});
