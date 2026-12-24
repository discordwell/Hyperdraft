// `yard picture`, the whole way through: his message and one paragraph give the page of six, the key picture, the page of four
// and a picture pasted at its place, and the game made afterwards keeps what they left. No picture is painted: the image
// tool's own stand-in (tools/art/test-standin/codex) makes flat ones, each in a colour of its own.

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { expect, it, vi } from "vitest";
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
const SCENE = "A whale as long as a street swims low in the water, and forty passengers stand on its back with oars, one of them asleep on his feet and sleeping well. Three eels rise in front of them, and a trunk of luggage slides toward its mouth.";

const pixel = (png: string, x: number, y: number): string => execFileSync("python3", ["-c", "import sys\nfrom PIL import Image\nprint(Image.open(sys.argv[1]).convert('RGB').getpixel((int(sys.argv[2]), int(sys.argv[3]))))", png, String(x), String(y)], { encoding: "utf8" }).trim();

it("three commands, from his message to a picture at its place", async () => {
  const yard = emptyYard();
  // The painter finds the key picture from where it stands itself, so it is copied and not linked.
  for (const f of ["codex_image.py", "paths.py"]) cpSync(join(YARD, "tools/art", f), join(yard, "tools/art", f));
  const root = dirname(yard);
  const painted = join(root, "sessions");
  mkdirSync(painted);
  for (const [name, value] of Object.entries({ PATH: `${join(YARD, "tools/art/test-standin")}${delimiter}${process.env["PATH"]}`, CODEX_HOME: join(root, "codex"), YARD_IMAGE_LOCK: join(root, "image.lock"), FAKE_CODEX_FLAT: "1672x941", FAKE_CODEX_PIDS: painted })) vi.stubEnv(name, value);
  const file = (name: string, text: string): string => {
    writeFileSync(join(root, name), text);
    return join(root, name);
  };
  const yardPicture = (...argv: string[]): Promise<number> => picture(yard, ["--game", GAME, ...argv]);
  const home = join(yard, "games", GAME);
  const world = join(root, "art-runs", `yard-${GAME}`, "world");
  const read = (f: string): string => readFileSync(join(world, f), "utf8");

  await expect(yardPicture("--scene", file("scene.txt", SCENE))).rejects.toThrow(/holds no message of his/);
  await expect(yardPicture("--scene", file("long.txt", "whale ".repeat(151)), "--message", file("his.txt", HIS))).rejects.toThrow(/151 words/);

  expect(await yardPicture("--scene", join(root, "scene.txt"), "--message", join(root, "his.txt"))).toBe(0);
  expect(worldOf(readFileSync(join(home, "own.md"), "utf8"))).toBe(HIS);
  type Job = { readonly prompt: string; readonly out: string; readonly key?: boolean };
  const listed = (f: string): readonly Job[] => JSON.parse(read(f)) as readonly Job[];
  const six = listed("six.json");
  expect(six).toHaveLength(6);
  for (const { prompt, key } of six) {
    expect(key).toBe(false);
    expect(prompt.startsWith(SCENE)).toBe(true);
    expect(prompt).toContain("The passengers stand on its back and row at whatever comes up out of the water.");
    expect(prompt).not.toMatch(/the shop|before I sleep/);
  }
  expect(read("six.html").match(/<img /g)).toHaveLength(6);
  expect(existsSync(join(world, "six.jpg"))).toBe(true);

  expect(await yardPicture("--take", "4")).toBe(0);
  const key = readFileSync(join(home, "key.png"));
  expect(key.readUInt32BE(16)).toBe(1600);
  expect(pixel(join(home, "key.png"), 800, 450)).toBe(pixel(join(world, six[3]!.out), 800, 450));
  const four = listed("hand.json");
  expect(four).toHaveLength(4);
  for (const { out } of four) expect((JSON.parse(read(`${out}.json`)) as { refs: { path: string }[] }).refs.map((r) => r.path.split("/").at(-1))).toEqual(["key.png"]);
  // The fight and the card are told the fight; the map and the people only where it is.
  expect(four.map(({ prompt }) => prompt.includes("Three eels rise"))).toEqual([true, false, true, false]);
  for (const { prompt } of four) expect(prompt).toContain("A whale as long as a street swims low in the water");
  expect(read("hand.html").match(/<img /g)).toHaveLength(5);

  const card = join(world, four[2]!.out);
  expect(await yardPicture("--place", card, "--at", "100,200,320,180")).toBe(0);
  const placed = join(world, "placed", readdirSync(join(world, "placed"))[0]!);
  expect(pixel(placed, 260, 290)).toBe(pixel(card, 5, 5));
  expect(pixel(placed, 90, 290)).toBe(pixel(join(home, "key.png"), 90, 290));

  // What somebody saw is written in without painting anything again.
  expect(await yardPicture("--seen", "a whale with people on it, at sea")).toBe(0);
  expect(read("six.html")).toContain("a whale with people on it, at sea");
  expect(readdirSync(painted)).toHaveLength(10);

  // Another paragraph and another choice, and the painter fails (it cannot read this size): the pages stay as they were, with every picture they show.
  const pages = [read("six.html"), read("hand.html")];
  vi.stubEnv("FAKE_CODEX_FLAT", "none");
  expect(await yardPicture("--scene", file("other.txt", SCENE.replace("Three eels", "Two eels")))).toBe(1);
  expect(await yardPicture("--take", "2")).toBe(1);
  expect([read("six.html"), read("hand.html")]).toEqual(pages);
  for (const [, src] of pages.join().matchAll(/src="([^"]+)"/g)) expect(existsSync(join(world, src!)), src).toBe(true);
  vi.stubEnv("FAKE_CODEX_FLAT", "1672x941");
  expect(await yardPicture("--take", "2")).toBe(0);
  expect(read("hand.html")).not.toBe(pages[1]);
  expect(pixel(join(home, "key.png"), 800, 450)).toBe(pixel(join(world, six[1]!.out), 800, 450));

  const game = { id: GAME, title: "Slow Ferry", sentence: "a ferry that is a living whale" };
  const left = [readFileSync(join(home, "own.md")), readFileSync(join(home, "key.png"))];
  expect(refusal(yard, game)).toBeNull();
  writeGame(yard, game);
  expect([readFileSync(join(home, "own.md")), readFileSync(join(home, "key.png"))]).toEqual(left);
  expect(existsSync(join(home, "game.json"))).toBe(true);
});
