// `yard picture` (cmd/picture.ts): the owner's own choice of how a new game looks, from his message to the key picture, one
// question at a time. No picture is painted: the image tool's stand-in (tools/art/test-standin/codex) makes flat ones, each in
// a colour of its own.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { beforeEach, expect, it, vi } from "vitest";
import { refusal, writeGame } from "../cmd/new.ts";
import { picture } from "../cmd/picture.ts";
import { worldOf } from "../run/own.ts";
import { emptyYard } from "./empty-yard.ts";
import { YARD } from "./git.ts";

const GAME = "slow-ferry";
const HIS = `Two things before I sleep. The balance of the other game is fine, leave it alone, and I would rather look at the shop next week when I have the time.

I want a game about a ferry that is a living whale. The passengers stand on its back and row at whatever comes up out of the water. It gets hungry and it eats the luggage first.

Anyway tell me when there is something to look at.`;
const FIGHT = "Three eels rise in front of them, and a trunk of luggage slides toward its mouth.";
const SCENE = `A whale as long as a street swims low in the water, and forty passengers stand on its back with oars, one of them asleep on his feet and sleeping well. ${FIGHT}`;
const WHALE = "- the whale: one living body, grey and wet, a mouth in front; no planks, no rail, no wheelhouse";

type Job = { readonly prompt: string; readonly out: string; readonly refs?: readonly string[] };
let yard: string, root: string, home: string, world: string, painted: string;
const file = (name: string, ...lines: readonly string[]): string => (writeFileSync(join(root, name), lines.join("\n")), join(root, name));
const yardPicture = (...argv: string[]): Promise<number> => picture(yard, ["--game", GAME, ...argv]);
const right = (...ns: readonly number[]): string[] => ns.flatMap((n) => ["--right", `${n}: a whale with people on it, at sea`]);
const read = (f: string): string => readFileSync(join(world, f), "utf8");
const orders = (round: string): readonly Job[] => JSON.parse(read(`${round}.json`)) as readonly Job[];
/** The numbers of the pictures on a page of his. */
const shown = (round: string): readonly number[] => [...read(`${round}.html`).matchAll(/<b>(\d+)(?: new)?<\/b><\/a>/g)].map((m) => Number(m[1]));
const his = (...scene: readonly string[]): string[] => ["--scene", file("scene.txt", SCENE, ...scene), "--message", file("his.txt", HIS)];

beforeEach(() => {
  yard = emptyYard();
  // The painter finds the key picture from where it stands itself, so it is copied and not linked.
  for (const f of ["codex_image.py", "paths.py"]) cpSync(join(YARD, "tools/art", f), join(yard, "tools/art", f));
  root = dirname(yard);
  home = join(yard, "games", GAME);
  world = join(root, "art-runs", `yard-${GAME}`, "world");
  painted = join(root, "sessions");
  mkdirSync(painted);
  for (const [name, value] of Object.entries({ PATH: `${join(YARD, "tools/art/test-standin")}${delimiter}${process.env["PATH"]}`, CODEX_HOME: join(root, "codex"), YARD_IMAGE_LOCK: join(root, "image.lock"), FAKE_CODEX_FLAT: "1672x941", FAKE_CODEX_PIDS: painted })) vi.stubEnv(name, value);
});

it("six manners of his own scene, six designs in the hand he takes, and the one he takes of those is the key picture", async () => {
  expect(await yardPicture(...his(WHALE))).toBe(0);
  expect(worldOf(readFileSync(join(home, "own.md"), "utf8"))).toBe(HIS);
  const six = orders("six");
  expect([six.length, shown("six")]).toEqual([6, [1, 2, 3, 4, 5, 6]]);
  // The painter gets his words on the game, and nothing else he wrote.
  for (const { prompt } of six) {
    expect(prompt).toContain("The passengers stand on its back and row at whatever comes up out of the water.");
    expect(prompt).not.toMatch(/the shop|before I sleep/);
  }

  // What a stranger did not recognise is not built on, unless he says that he likes it.
  expect(await yardPicture(...right(1, 2, 4, 5, 6), "--wrong", "3: a ferry with a mast")).toBe(0);
  await expect(yardPicture("--take", "3")).rejects.toThrow(/--liked/);
  // Other words for what was seen wrongly: that one alone is painted again.
  expect(await yardPicture("--scene", file("scene.txt", SCENE, WHALE.replace("no planks", "no mast, no planks")))).toBe(0);
  expect(readdirSync(painted)).toHaveLength(7);

  expect(await yardPicture("--take", "4")).toBe(0);
  expect(existsSync(join(home, "key.png"))).toBe(false);
  const designs = orders("designs");
  expect(new Set(designs.map(({ prompt }) => prompt)).size).toBe(6);
  for (const { refs } of designs) expect(refs).toEqual([six[3]!.out]);
  expect(await yardPicture(...right(7, 8, 9, 10, 11, 12))).toBe(0);
  expect(await yardPicture("--take", "8")).toBe(0);
  const key = readFileSync(join(home, "key.png")), four = orders("four");
  expect(key.readUInt32BE(16)).toBe(1600);
  for (const { refs } of four) expect(refs).toEqual([designs[1]!.out]);

  // Another choice, and the painter fails: his page stays as it was, with every picture it shows.
  const page = read("four.html");
  vi.stubEnv("FAKE_CODEX_FLAT", "none");
  expect(await yardPicture("--take", "11")).toBe(1);
  expect(read("four.html")).toBe(page);
  for (const [, src] of page.matchAll(/src="([^"]+)"/g)) expect(existsSync(join(world, src!)), src).toBe(true);

  // The game made afterwards keeps what they left.
  const game = { id: GAME, title: "Slow Ferry", sentence: "a ferry that is a living whale" }, left = () => [readFileSync(join(home, "own.md")), readFileSync(join(home, "key.png"))], before = left();
  expect(refusal(yard, game)).toBeNull();
  writeGame(yard, game);
  expect(left()).toEqual(before);
});

it("where he answers only once, the six differ in both, and the one he takes is the key picture", async () => {
  expect(await yardPicture(...his(WHALE), "--once", "--designs", file("designs.txt", "Curled round the eels in a ring. It squeezes. Seen from straight above."))).toBe(0);
  expect(orders("six")[0]!.prompt).toContain("Curled round the eels in a ring.");
  expect(await yardPicture("--take", "2", "--liked")).toBe(0);
  expect([existsSync(join(home, "key.png")), orders("four").length]).toEqual([true, 4]);
});

it("nothing is painted without his message, nor of a scene that a painter has another picture of", async () => {
  await expect(yardPicture("--scene", file("scene.txt", SCENE, WHALE))).rejects.toThrow(/holds no message of his/);
  for (const [why, ...lines] of [[/151 words/, "whale ".repeat(151), WHALE], [/is not said to be unlike anything/, SCENE, WHALE, "- the oars: long bare poles"], [/"warship"/, SCENE.replace("Three eels", "A steel warship and three eels"), WHALE]] as const) await expect(yardPicture("--scene", file("bad.txt", ...lines), "--message", file("his.txt", HIS))).rejects.toThrow(why);
  expect([existsSync(world), readdirSync(painted)]).toEqual([false, []]);
});

it("in a set of pictures one that is told as another was is not painted, and only a row that changed is painted again", async () => {
  const row = (name: string, eye: string): string => `| ${name} | a rower, arms made long by the work | ${name} rows at an eel | ${eye} | an arm's length for ${name} | ${name} is hit | daylight | upright, 4 by 5 | wet strokes |`;
  const people = (last: string): readonly string[] => ["--set", file("people.md", "| name | is | does | eye | distance | moment | light | format | brush |", "|---|---|---|---|---|---|---|---|---|", ...["from the front", "from below", "over the shoulder", "from above", last].map((eye, i) => row(["Ada", "Bo", "Cy", "Di", "Ed"][i]!, eye)), "same is: they sit in a row in the fight", "same format: they stand in a row", "same brush: one hand")];
  mkdirSync(home, { recursive: true });
  writeFileSync(join(home, "key.png"), "his key picture");
  writeFileSync(join(home, "own.md"), "**Not in this game:** no sails, nothing that\nstands on three legs\n\n**Its one tension:** (not said)\n");
  await expect(yardPicture(...people("from the front").map((x, i) => (i === 1 ? file("same.md", readFileSync(x, "utf8").replaceAll(/from below|over the shoulder|from above/g, "from the front")) : x)))).rejects.toThrow(/eye: "from the front" 5 times/);
  expect(await yardPicture(...people("from the front"))).toBe(0);
  expect(readdirSync(painted)).toHaveLength(5);
  expect(await yardPicture(...people("from the stern"))).toBe(0);
  expect(readdirSync(painted)).toHaveLength(6);
  // What he said does not belong in the game goes to the painter with every order (2026-12-27: a mirror on a tripod, in space, a day after he had said so).
  for (const { prompt } of JSON.parse(read("sets/people.json")) as readonly Job[]) expect(prompt).toContain("does not have: no sails, nothing that stands on three legs.");
});
