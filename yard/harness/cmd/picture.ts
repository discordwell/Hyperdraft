// `pnpm yard picture --game <id>`: one picture of a game's world before anything else is painted (docs/yard/HOW.md, the row
// after step 4). Three calls:
//
//   --scene <file>                    the file's one paragraph, what is on the screen in the middle of a good fight, painted in
//                                     six manners: six pictures on one numbered page
//   --take <number>                   that picture is the game's key picture (games/<id>/key.png), and the fight, the map, one card
//                                     and the people are painted in its hand: a page of the four beside it
//   --place <picture> --at x,y,w,h    a finished picture in the key picture at its place, in the key picture's pixels
//
// With the first two, as needed:
//   --message <file>    his message, for a game whose own.md is not there yet: it is written with the message at its head
//   --his "<words>"     his sentences for the orders, word for word (may be given again); without it, those of his message that
//                       share most with the paragraph
//   --manners <file>    other manners, a line each, up to six
//   --things <file>     other words for the four pictures, a line each, up to six
//   --seen "<words>"    what somebody who was told nothing says the picture is, and where: the empty line of the page
//   --ask "<question>"  what had to be invented to paint it, as a question to him (up to three)
//
// All of it stands in art-runs/yard-<id>/world/. A call made again paints only what is missing, and needs only what is new.
// Where the order has changed, the pictures painted from the older one are set aside in world/older/.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { isGameId } from "../../packages/core/src/manifest.ts";
import { withWorld, worldOf } from "../run/own.ts";
import { paste, writeKey, writeSheet } from "../run/world-page.ts";

export const about = "--game <id> --scene <file> | --take <number> | --place <picture> --at x,y,w,h: one scene in six manners on a page, then four pictures in the hand of the one he took, then a finished picture at its place";

const YARD = fileURLToPath(new URL("../../", import.meta.url));

/** Six ways to paint one scene, as far apart as they go: in ground, line, colour and light. */
const MANNERS: readonly string[] = [
  "Pen and black ink on white paper: every shadow is hatching, fine lines laid close or crossed, with no grey and no colour.",
  "A hand-coloured plate out of an old atlas of anatomy: engraved lines that follow every form, thin clear washes of rose, ochre and blue over them, bare cream paper behind.",
  "Chalk on rough black paper: the dark is the paper itself, the forms are rubbed in with the thumb, and a few hard strokes of pure colour stand where the light falls.",
  "Thick oil paint on canvas, put on wet with a broad brush and a knife: no outlines, strong colour laid plane beside plane, the light in ridges on top.",
  "A print from cut wooden blocks in five flat inks: carved outlines that swell and taper, hard edges, the grain of the wood in every colour, nothing shaded.",
  "One frame of a film, shot with real things in real light: a wide lens, deep shadow, haze in the air, every surface as a camera sees it.",
];

/** What is painted in the hand of the picture he took. */
const THINGS: readonly string[] = [
  "The fight as its screen shows it before the first blow: the place, and everyone and everything on both sides, each whole, clear of the next and easy to tell apart when small. One wide picture, 16 by 9, painted to its edges, its bottom quarter quiet.",
  "The map of the whole way, and not the fight: where it begins, where it ends, a dozen or so places to stop at between them, and the ways that part and meet again, made as a thing that would exist in this world. One wide picture, 16 by 9, painted to its edges.",
  "One card of the game, upright, 5 by 7, seen straight on and whole: the frame that all its cards will have, and in it one blow of this fight, close. The places for its name and its words are there, and empty.",
  "The people of this world, four or five of them, side by side and whole from head to foot, no two alike in shape, face or bearing, on one plain ground. One wide picture, 16 by 9.",
];

const NOTHING_WRITTEN = "nothing in the picture is written or an interface: no words, letters or numbers, no buttons, bars or panels.";

/** The most words of a paragraph, and of his sentences beside it: a painter keeps no more. */
const MOST = { scene: 150, his: 60 };

/** One picture of a batch (tools/art/codex_image.py). `from` is the key picture's source: another one makes another order. */
type Job = { readonly prompt: string; readonly out: string; readonly key?: false; readonly from?: string };

/** What a list of pictures was ordered from. */
type Order = { readonly scene: string; readonly his: string; readonly lines: readonly string[]; readonly from?: string };
type Kept = { readonly order: Order; readonly seen: string; readonly asks: readonly string[] };
type Name = "six" | "hand";

class Refused extends Error {}
const refuse = (why: string): never => {
  throw new Refused(why);
};

const count = (s: string): number => s.split(/\s+/).filter(Boolean).length;
const oneLine = (s: string): string => s.trim().replace(/\s+/g, " ");

function textOf(file: string): string {
  if (!existsSync(file)) return refuse(`there is no file ${file}`);
  return readFileSync(file, "utf8").trim() || refuse(`${file} is empty`);
}

function linesOf(file: string): readonly string[] {
  const lines = textOf(file).split("\n").map(oneLine).filter(Boolean);
  return lines.length <= 6 ? lines : refuse(`${file} has ${lines.length} lines, and each is a picture: six at most`);
}

const COMMON = /^(?:about|also|been|both|does|each|even|every|from|have|here|into|just|like|more|most|much|only|other|over|same|some|such|than|that|their|them|then|there|these|they|thing|this|those|very|want|well|were|what|when|where|which|while|will|with|would|your)$/;
const roots = (s: string): ReadonlySet<string> => new Set((s.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !COMMON.test(w)).map((w) => w.replace(/(?:ing|ed|es|s)$/, "")));

/**
 * His own sentences about what the paragraph shows: those that share its words, a word he says seldom counting for more, in
 * his order. A message can be about ten other things, and a painter told of all of them paints none.
 */
export function hisOwn(world: string, scene: string): string {
  const said = world.split("\n").flatMap((l) => [...new Intl.Segmenter("en", { granularity: "sentence" }).segment(l)].map((s) => s.segment.trim())).filter(Boolean);
  if (count(world) <= MOST.his) return said.join(" ");
  const shown = roots(scene);
  const each = said.map(roots);
  const worth = each.map((rs) => [...rs].filter((r) => shown.has(r)).reduce((n, r) => n + 1 / each.filter((s) => s.has(r)).length, 0));
  const kept: number[] = [];
  let left = MOST.his;
  for (const i of said.map((_, i) => i).sort((a, b) => worth[b]! - worth[a]! || a - b)) {
    if (kept.length > 0 && (worth[i] === 0 || count(said[i]!) > left)) continue;
    kept.push(i);
    left -= count(said[i]!);
  }
  return kept.sort((a, b) => a - b).map((i) => said[i]!).join(" ");
}

const sixJobs = ({ scene, his, lines }: Order): readonly Job[] =>
  lines.map((manner, i) => ({
    prompt: [scene, `The man it is painted for says of it: "${his}"`, manner, `One wide picture, 16 by 9, painted to its edges. The bottom quarter stays quiet, with nothing in it that matters, and ${NOTHING_WRITTEN}`].join("\n\n"),
    out: `six/${i + 1}.png`,
    key: false,
  }));

const handJobs = ({ scene, his, lines, from }: Order): readonly Job[] =>
  lines.map((thing, i) => ({
    prompt: [thing, `The man it is painted for says of this world: "${his}"`, `The middle of a fight in it: ${scene}`, `In all of it, ${NOTHING_WRITTEN}`].join("\n\n"),
    out: `hand/${i + 1}.png`,
    from: from!,
  }));

/** Moves the pictures of an older list that the new one does not order, with the page that showed them, to `older/<n>/`. */
function setAside(world: string, name: Name, jobs: readonly Job[]): void {
  const list = join(world, `${name}.json`);
  if (!existsSync(list)) return;
  const stale = (JSON.parse(readFileSync(list, "utf8")) as readonly Job[]).filter((was) => existsSync(join(world, was.out)) && !jobs.some((j) => isDeepStrictEqual(j, was)));
  if (stale.length === 0) return;
  let n = 1;
  while (existsSync(join(world, "older", String(n)))) n++;
  const to = join(world, "older", String(n));
  mkdirSync(to, { recursive: true });
  for (const f of [`${name}.jpg`, ...stale.flatMap((j) => [j.out, `${j.out}.json`])]) if (existsSync(join(world, f))) renameSync(join(world, f), join(to, basename(f)));
  console.log(`The order is another than before: ${stale.length} older ${stale.length === 1 ? "picture is" : "pictures are"} in ${to}, and what was seen and asked of the older page went with ${stale.length === 1 ? "it" : "them"}.`);
}

export async function picture(yard: string, argv: readonly string[]): Promise<number> {
  const one = { type: "string" } as const;
  const more = { type: "string", multiple: true } as const;
  const { values: o } = parseArgs({ args: [...argv], options: { game: one, scene: one, message: one, his: more, manners: one, take: one, things: one, seen: one, ask: more, place: one, at: one } });
  const id = o.game;
  if (id === undefined) return refuse(`usage: pnpm yard picture ${about}`);
  if (!isGameId(id)) return refuse(`'${id}' is not a game's id: small letters, digits and dashes, a letter or a digit first`);
  const own = join(yard, "games", id, "own.md");
  const key = join(yard, "games", id, "key.png");
  const world = resolve(yard, "../art-runs", `yard-${id}`, "world");

  if (o.place !== undefined) {
    if (!existsSync(key)) return refuse(`${id} has no key picture yet: \`--take <number>\` makes it`);
    if (!existsSync(o.place)) return refuse(`there is no file ${o.place}`);
    const [x, y, w, h, ...rest] = (o.at ?? "").split(",").map((n) => (/^\d+$/.test(n) ? Number(n) : NaN));
    const head = readFileSync(key);
    const size = { w: head.readUInt32BE(16), h: head.readUInt32BE(20) };
    if (x === undefined || y === undefined || w === undefined || h === undefined || rest.length > 0 || !(w > 0 && h > 0 && x + w <= size.w && y + h <= size.h)) return refuse(`--at says where, as x,y,w,h in whole pixels inside the key picture, which is ${size.w} by ${size.h}`);
    const to = join(world, "placed", `${basename(o.place, extname(o.place))}.png`);
    mkdirSync(dirname(to), { recursive: true });
    await paste(key, o.place, { x, y, w, h }, to);
    console.log(`In its place: ${to}`);
    return 0;
  }

  if ((o.ask?.length ?? 0) > 3) return refuse("three questions at most: he answers three, and not ten");
  const name: Name = o.take === undefined ? "six" : "hand";
  const memory = join(world, "page.json");
  const kept = (existsSync(memory) ? JSON.parse(readFileSync(memory, "utf8")) : {}) as { readonly six?: Kept; readonly hand?: Kept };
  const was = kept[name]?.order;

  const scene = (o.scene === undefined ? kept.six?.order.scene : textOf(o.scene)) ?? refuse("--scene names the file with the paragraph: what is on the screen in the middle of a good fight, and nothing else");
  if (count(scene) > MOST.scene) return refuse(`the paragraph has ${count(scene)} words, and a painter keeps ${MOST.scene}: leave only what the picture cannot be without`);

  let page = existsSync(own) ? readFileSync(own, "utf8") : readFileSync(join(yard, "harness/starter/own.md"), "utf8");
  if (o.message !== undefined) {
    const message = textOf(o.message);
    const there = worldOf(page);
    if (there !== null && !oneLine(there).includes(oneLine(message))) return refuse(`${own} holds a message of his already. What he said later goes under it there, with its day`);
    if (there === null) {
      page = withWorld(page, message);
      mkdirSync(dirname(own), { recursive: true });
      writeFileSync(own, page);
    }
  }
  const message = worldOf(page) ?? refuse(`${own} holds no message of his. Put what he wrote, whole, in a file and name it with --message <file>`);
  for (const h of o.his ?? []) if (!oneLine(message).includes(oneLine(h))) return refuse(`he did not write "${h}": --his takes his words as they stand in ${own}`);

  let order: Order;
  if (name === "six") {
    const his = o.his?.map(oneLine).join(" ") ?? (was?.scene === scene ? was.his : hisOwn(message, scene));
    order = { scene, his, lines: o.manners === undefined ? (was?.lines ?? MANNERS) : linesOf(o.manners) };
  } else {
    const from = join(world, `six/${o.take}.png`);
    const there = existsSync(dirname(from)) ? readdirSync(dirname(from)).filter((f) => /^\d+\.png$/.test(f)).map((f) => f.slice(0, -4)).sort() : [];
    if (!there.includes(o.take!)) return refuse(there.length === 0 ? "nothing is painted yet to take: --scene <file> comes first" : `there is no picture ${o.take}: ${there.join(", ")}`);
    const his = o.his?.map(oneLine).join(" ") ?? kept.six?.order.his ?? hisOwn(message, scene);
    order = { scene, his, lines: o.things === undefined ? (was?.lines ?? THINGS) : linesOf(o.things), from: createHash("sha256").update(readFileSync(from)).digest("hex") };
    if (!isDeepStrictEqual(order, was) || !existsSync(key)) {
      await writeKey(from, key);
      mkdirSync(join(world, "hand"), { recursive: true });
      cpSync(key, join(world, "hand/key.png"));
      console.log(`The key picture is picture ${o.take}: ${key}`);
    }
  }

  const list = join(world, `${name}.json`);
  const fresh = !isDeepStrictEqual(order, was);
  if (fresh) {
    const jobs = (name === "six" ? sixJobs : handJobs)(order);
    setAside(world, name, jobs);
    mkdirSync(world, { recursive: true });
    writeFileSync(list, `${JSON.stringify(jobs, null, 1)}\n`);
  }
  const seen = o.seen === undefined ? (fresh ? "" : kept[name]!.seen) : oneLine(o.seen);
  const asks = o.ask?.map(oneLine) ?? (fresh ? [] : kept[name]!.asks);
  writeFileSync(memory, `${JSON.stringify({ ...kept, [name]: { order, seen, asks } satisfies Kept }, null, 1)}\n`);

  const jobs = JSON.parse(readFileSync(list, "utf8")) as readonly Job[];
  const missing = (): readonly number[] => jobs.flatMap((j, i) => (existsSync(join(world, j.out)) ? [] : [i + 1]));
  // The painter waits for the machine's image lock even with nothing to paint.
  if (missing().length > 0) {
    if (fresh) console.log(`His words in the order: "${order.his}"`);
    const ran = spawnSync("python3", [join(yard, "tools/art/codex_image.py"), "batch", list, ...(name === "hand" ? ["--game", id] : [])], { stdio: "inherit" });
    if (ran.error !== undefined) throw ran.error;
  }
  const lost = missing();
  if (lost.length === jobs.length) {
    console.error("yard picture: nothing was painted; the lines above say why. The same command goes on from here");
    return 1;
  }
  const html = join(world, `${name}.html`);
  const pictures = jobs.map((j, i) => (lost.includes(i + 1) ? null : j.out));
  const jpg = await writeSheet(html, { title: name === "six" ? `${id}: one scene, ${jobs.length} ways` : `${id}: in the hand of picture ${o.take}`, his: order.his, seen, pictures, asks, ...(name === "hand" ? { key: "hand/key.png" } : {}) });
  console.log(`The page: ${html}\nThe same as one picture: ${jpg}`);
  if (lost.length > 0) {
    console.error(`yard picture: ${lost.join(", ")} of ${jobs.length} ${lost.length === 1 ? "is" : "are"} not painted; the lines above say why. The same command paints what is missing`);
    return 1;
  }
  return 0;
}

export async function main(argv: readonly string[]): Promise<number> {
  try {
    return await picture(YARD, argv);
  } catch (e) {
    if (!(e instanceof Refused)) throw e;
    console.error(`yard picture: ${e.message}`);
    return 2;
  }
}
