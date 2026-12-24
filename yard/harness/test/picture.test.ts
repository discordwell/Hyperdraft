// `yard picture`, the whole way through: his message and one paragraph give six manners, the hand he takes gives six designs,
// the design he takes is the key picture and gives the last four, and he is shown each as soon as it is painted. No picture is
// painted: the image tool's own stand-in (tools/art/test-standin/codex) makes flat ones, each in a colour of its own.

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { beforeEach, expect, it, vi } from "vitest";
import { refusal, writeGame } from "../cmd/new.ts";
import { picture } from "../cmd/picture.ts";
import { worldOf } from "../run/own.ts";
import { emptyYard } from "./empty-yard.ts";
import { YARD } from "./git.ts";

const GAME = "slow-ferry";
// The passengers of the paragraph sleep too: one word alone, said once, is no reason to send the painter his first sentence.
const HIS = `Two things before I sleep. The balance of the other game is fine, leave it alone, and I would rather look at the shop next week when I have the time.

I want a game about a ferry that is a living whale. The passengers stand on its back and row at whatever comes up out of the water. It gets hungry and it eats the luggage first.

Anyway tell me when there is something to look at.`;
const FIGHT = "Three eels rise in front of them, and a trunk of luggage slides toward its mouth.";
const SCENE = `A whale as long as a street swims low in the water, and forty passengers stand on its back with oars, one of them asleep on his feet and sleeping well. ${FIGHT}`;
const WHALE = "- the whale: one living body, grey and wet, a mouth in front; no planks, no rail, no wheelhouse";
const OARS = "- the oars: long bare poles, flat at one end; not spears";

const pixel = (png: string, x: number, y: number): string => execFileSync("python3", ["-c", "import sys\nfrom PIL import Image\nprint(Image.open(sys.argv[1]).convert('RGB').getpixel((int(sys.argv[2]), int(sys.argv[3]))))", png, String(x), String(y)], { encoding: "utf8" }).trim();

type Job = { readonly prompt: string; readonly out: string; readonly refs?: readonly string[] };
let yard: string, root: string, home: string, world: string, painted: string;
const file = (name: string, ...lines: readonly string[]): string => {
  writeFileSync(join(root, name), lines.join("\n"));
  return join(root, name);
};
const yardPicture = (...argv: string[]): Promise<number> => picture(yard, ["--game", GAME, ...argv]);
const right = (...ns: readonly number[]): string[] => ns.flatMap((n) => ["--right", `${n}: a whale with people on it, at sea`]);
const read = (f: string): string => readFileSync(join(world, f), "utf8");
const orders = (round: string): readonly Job[] => JSON.parse(read(`${round}.json`)) as readonly Job[];
/** The numbers on a page of his. */
const shown = (round: string): readonly number[] => [...read(`${round}.html`).matchAll(/<b>(\d+)(?: new)?<\/b><\/a>/g)].map((m) => Number(m[1]));
/** Those of them nobody has said anything of yet. */
const fresh = (round: string): readonly number[] => [...read(`${round}.html`).matchAll(/<b>(\d+) new<\/b><\/a>/g)].map((m) => Number(m[1]));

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

it("from his message to a picture at its place, one question at a time", async () => {
  const scene = file("scene.txt", SCENE, "", WHALE, OARS);
  expect(await yardPicture("--scene", scene, "--message", file("his.txt", HIS))).toBe(0);
  expect(worldOf(readFileSync(join(home, "own.md"), "utf8"))).toBe(HIS);
  const six = orders("six");
  expect(six).toHaveLength(6);
  for (const { prompt } of six) {
    expect(prompt.startsWith(SCENE)).toBe(true);
    expect(prompt).toContain("The passengers stand on its back and row at whatever comes up out of the water.");
    expect(prompt).not.toMatch(/the shop|before I sleep/);
    for (const thing of [WHALE, OARS]) expect(prompt.toLowerCase()).toContain(thing);
  }

  // Nobody has looked at them, and he has them all; but no six more are painted like one of them, unless he says so.
  expect([shown("six"), fresh("six")]).toEqual([[1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6]]);
  await expect(yardPicture("--take", "4")).rejects.toThrow(/nobody who was told nothing has seen rightly what picture 4 is.*--liked/);
  expect(await yardPicture(...right(1, 2, 4, 5), "--wrong", "3: a ferry with a mast")).toBe(0);
  expect([shown("six"), fresh("six")]).toEqual([[1, 2, 3, 4, 5, 6], [6]]);
  expect(read("six.html")).toContain("a ferry with a mast");
  await expect(yardPicture("--take", "3")).rejects.toThrow(/--liked/);
  expect(await yardPicture(...right(6))).toBe(0);

  // Other words for what was seen wrongly: that one alone is painted again.
  expect(readdirSync(painted)).toHaveLength(6);
  expect(await yardPicture("--scene", file("scene.txt", SCENE, WHALE.replace("no planks", "no mast, no planks"), OARS))).toBe(0);
  expect(readdirSync(painted)).toHaveLength(7);
  expect(orders("six").map(({ out }, i) => out === six[i]!.out)).toEqual([true, true, false, true, true, true]);
  expect(fresh("six")).toEqual([3]);

  // In the hand of the one he takes, six that differ in what they are. The fight says how all of it stands, so they do not get it.
  expect(await yardPicture("--take", "4")).toBe(0);
  expect(existsSync(join(home, "key.png"))).toBe(false);
  const designs = orders("designs");
  expect(new Set(designs.map(({ prompt }) => prompt)).size).toBe(6);
  for (const { prompt, refs } of designs) {
    expect(refs).toEqual([six[3]!.out]);
    expect(prompt).not.toContain(FIGHT);
  }
  expect(await yardPicture(...right(7, 8, 9, 10, 11, 12))).toBe(0);
  expect(shown("designs")).toEqual([7, 8, 9, 10, 11, 12]);

  expect(await yardPicture("--take", "8")).toBe(0);
  const key = readFileSync(join(home, "key.png"));
  expect(key.readUInt32BE(16)).toBe(1600);
  expect(pixel(join(home, "key.png"), 800, 450)).toBe(pixel(join(world, designs[1]!.out), 800, 450));
  const four = orders("four");
  // The fight and the card are told the fight; the map and the people only where it is.
  expect(four.map(({ prompt }) => prompt.includes(FIGHT))).toEqual([true, false, true, false]);
  for (const { prompt, refs } of four) {
    expect(refs).toEqual([designs[1]!.out]);
    expect(prompt).toContain("A whale as long as a street swims low in the water");
  }
  expect(await yardPicture(...right(13, 14, 15, 16))).toBe(0);
  expect(shown("four")).toEqual([13, 14, 15, 16]);
  expect(readdirSync(painted)).toHaveLength(17);

  const card = join(world, four[2]!.out);
  expect(await yardPicture("--place", card, "--at", "100,200,320,180")).toBe(0);
  const placed = join(world, "placed", readdirSync(join(world, "placed"))[0]!);
  expect(pixel(placed, 260, 290)).toBe(pixel(card, 5, 5));
  expect(pixel(placed, 90, 290)).toBe(pixel(join(home, "key.png"), 90, 290));

  // Another choice, and the painter fails (it cannot read this size): his page stays as it was, with every picture it shows.
  const page = read("four.html");
  vi.stubEnv("FAKE_CODEX_FLAT", "none");
  expect(await yardPicture("--take", "11")).toBe(1);
  expect(read("four.html")).toBe(page);
  for (const [, src] of page.matchAll(/src="([^"]+)"/g)) expect(existsSync(join(world, src!)), src).toBe(true);

  // The game made afterwards keeps what they left.
  const game = { id: GAME, title: "Slow Ferry", sentence: "a ferry that is a living whale" };
  const left = [readFileSync(join(home, "own.md")), readFileSync(join(home, "key.png"))];
  expect(refusal(yard, game)).toBeNull();
  writeGame(yard, game);
  expect([readFileSync(join(home, "own.md")), readFileSync(join(home, "key.png"))]).toEqual(left);
  expect(existsSync(join(home, "game.json"))).toBe(true);
});

it("he answers only once: six that differ in both, and the one he takes is the key picture", async () => {
  expect(await yardPicture("--scene", file("scene.txt", SCENE, WHALE, OARS), "--message", file("his.txt", HIS), "--once", "--designs", file("designs.txt", "Curled round the eels in a ring. It squeezes. Seen from straight above."))).toBe(0);
  const six = orders("six");
  expect(six[0]!.prompt).toContain("Curled round the eels in a ring.");
  for (const { prompt } of six) expect(prompt).not.toContain(FIGHT);
  expect(await yardPicture("--take", "2", "--liked")).toBe(0);
  expect(existsSync(join(home, "key.png"))).toBe(true);
  expect(orders("four")).toHaveLength(4);
});

it("writes the orders alone where nobody paints, and goes on from the pictures once they are there", async () => {
  const scene = ["--scene", file("scene.txt", SCENE, WHALE), "--message", file("his.txt", HIS)];
  expect(await yardPicture(...scene, "--orders")).toBe(0);
  expect(orders("six")).toHaveLength(6);
  expect(existsSync(join(world, "six"))).toBe(false);
  // One has come back: it is on his page, and the others are still ordered.
  mkdirSync(join(world, "six"));
  execFileSync("python3", ["-c", "import sys\nfrom PIL import Image\nImage.new('RGB', (160, 90)).save(sys.argv[1])", join(world, orders("six")[1]!.out)]);
  expect(await yardPicture(...scene, "--orders")).toBe(0);
  expect(fresh("six")).toEqual([2]);
  expect(await yardPicture(...scene)).toBe(0);
  expect(readdirSync(join(world, "six")).filter((f) => f.endsWith(".png"))).toHaveLength(6);
});

it("a set is a table: one picture told five times is not ordered, a row that changes is painted again, and all stand on one sheet", async () => {
  const head = "| name | is | does | eye | distance | moment | light | format | brush |\n|---|---|---|---|---|---|---|---|---|";
  const row = (name: string, eye: string, format = "upright, 4 by 5", does = `${name} rows at an eel`): string => `| ${name} | a rower, arms made long by the work | ${does} | ${eye} | an arm's length for ${name} | ${name} is hit | ${name}'s lamp | ${format} | ${name}'s own |`;
  const five = ["Ada", "Bo", "Cy", "Di", "Ed"];
  const people = (...rows: readonly string[]): readonly string[] => ["--set", file("people.md", head, ...rows)];
  const other = (why: string): readonly string[] => [`same is: ${why}`, `same format: ${why}`];
  mkdirSync(home, { recursive: true });
  await expect(yardPicture(...people(row("Ada", "from below")))).rejects.toThrow(/no key picture yet/);
  writeFileSync(join(home, "key.png"), "his key picture");

  await expect(yardPicture(...people(...five.map((n) => row(n, `from the front, at ${n}'s height`)), ...other("they row")))).rejects.toThrow(/eye: "from the front" 5 times \(Ada, Bo, Cy, Di, Ed\)/);
  await expect(yardPicture(...people(row("Ada", "from below", undefined, "")))).rejects.toThrow(/Ada does not say "does"/);
  await expect(yardPicture(...people(row("Ada", "from below", undefined, "Ada pours from a teapot")))).rejects.toThrow(/Ada has a teapot in it/);
  await expect(yardPicture(...people(row("Ada", "from below"), "same format:"))).rejects.toThrow(/gives no reason/);
  expect(existsSync(join(world, "sets"))).toBe(false);

  const eyes = ["from the front", "from below", "over the shoulder", "from above", "from the front"];
  const table = (last: string): readonly string[] => people(...five.map((n, i) => row(n, i === 4 ? last : eyes[i]!, n === "Bo" ? "cut out, upright" : undefined)), ...other("they sit in a row in the fight"));
  expect(await yardPicture(...table("from the front"))).toBe(0);
  const first = orders("sets/people") as readonly (Job & { readonly transparent?: true })[];
  expect(first.map((j) => j.transparent)).toEqual([undefined, true, undefined, undefined, undefined]);
  expect(first[2]!.prompt).toContain("over the shoulder");
  expect(readFileSync(join(world, "sets/people.jpg")).length).toBeGreaterThan(1000);
  expect(readdirSync(painted)).toHaveLength(5);
  expect(await yardPicture(...table("from the stern"))).toBe(0);
  expect(readdirSync(painted)).toHaveLength(6);
  expect(orders("sets/people").map(({ out }, i) => out === first[i]!.out)).toEqual([true, true, true, true, false]);
});

it("writes no order without his message, nor for a thing that a painter has another picture of", async () => {
  const his = ["--message", file("his.txt", HIS)];
  await expect(yardPicture("--scene", file("scene.txt", SCENE, WHALE))).rejects.toThrow(/holds no message of his/);
  for (const [why, ...lines] of [
    [/151 words/, "whale ".repeat(151), WHALE],
    [/says nothing of the things/, SCENE],
    [/the oars is not said to be unlike anything/, SCENE, WHALE, "- the oars: long bare poles"],
    [/"warship"/, SCENE.replace("Three eels", "A steel warship and three eels"), WHALE],
    [/"tower"/, SCENE, WHALE, "- the eels: each as high as a tower; no scales"],
  ] as const) await expect(yardPicture("--scene", file("bad.txt", ...lines), ...his)).rejects.toThrow(why);
  expect(existsSync(world)).toBe(false);
  // What it must not be taken for is said by its name, and a word may mean here what everybody pictures.
  expect(await yardPicture("--scene", file("usual.txt", SCENE.replace("Three eels", "A tower and three eels"), "- the whale: one grey body; no ship, no deck"), ...his, "--usual", "tower")).toBe(0);
});
