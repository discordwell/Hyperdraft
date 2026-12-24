// `pnpm yard picture --game <id>`: one picture of a game's world before anything else is painted (docs/yard/HOW.md, the row
// after step 4). USAGE below says its three calls and what may go with them.
//
// All of it stands in art-runs/yard-<id>/world/: six.html and hand.html, and the lists they were ordered with. A picture's file
// is named for its order as well as its number, so another paragraph paints beside the older pictures and never over them: a
// page he has open stays whole until the new one is written, and going back to an older order paints nothing.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { isGameId } from "../../packages/core/src/manifest.ts";
import { withWorld, worldOf } from "../run/own.ts";
import { paste, sizeOf, writeKey, writeSheet } from "../run/world-page.ts";

export const about = "--game <id> --scene <file> | --take <number> | --place <picture> --at x,y,w,h: one scene in six manners on a page, then four pictures in the hand of the one he took, then a finished picture at its place (`pnpm yard picture` says the rest)";

const USAGE = `usage: pnpm yard picture --game <id>, and one of
  --scene <file>                  the file's one paragraph, what one would see in the middle of a good fight, painted in six
                                  manners: six pictures on one numbered page. Its first sentence says where it is
  --take <number>                 that picture is the game's key picture (games/<id>/key.png), and the fight, the map, one card
                                  and the people are painted in its hand: a page of the four beside it
  --place <picture> --at x,y,w,h  a finished picture in the key picture at its place, in the key picture's pixels

with --scene:
  --message <file>    his message, for a game whose own.md does not hold it yet: it is written at its head
  --manners <file>    other manners, a line each: they come first, and ours fill up the six
with --scene or --take:
  --his "<words>"     his sentences for the orders and the top of the page, word for word (again for a second place in his
                      message). Without it: the one passage of his message that shares most with the paragraph
  --seen "<words>"    what somebody who was told nothing says it is, and where: of the paragraph, before it is painted
  --ask "<question>"  what had to be invented to paint it, as a question to him (up to three)
with --take:
  --things <file>     other words for the four pictures, a line each, up to six; {scene} in a line is where the paragraph
                      goes, and a line without it gets the paragraph's first sentence

A call made again paints only what is missing, and needs only what is new: --seen alone writes that line into the page of six,
--take <number> --seen into the other.`;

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

/** What is painted in the hand of the picture he took. The map and the people are not given the fight: a painter who is, paints it. */
const THINGS: readonly string[] = [
  "The fight as the game's screen shows it, from far enough off that everyone and everything on both sides is in it whole, and easy to tell apart when small. One wide picture, 16 by 9, painted to its edges, its bottom quarter quiet. The fight: {scene}",
  "The map of the whole way: where it begins, where it ends, a dozen or so places to stop at between them, and the ways that part and meet again, made as a thing that would exist in this world. One wide picture, 16 by 9, painted to its edges.",
  "One card of the game, upright, 5 by 7, seen straight on and whole: the frame that all its cards will have, and in it one blow of a fight, close, and nothing else of that fight. The places for its name and its words are there, and empty. The fight: {scene}",
  "Four or five who live in this world, people or whatever else lives there, side by side and whole from head to foot, no two alike in shape, face or bearing, on one plain ground. One wide picture, 16 by 9.",
];

const NOTHING_WRITTEN = "nothing in the picture is written or an interface: no words, letters or numbers, no buttons, bars or panels.";

/** The most words of a paragraph, and of his sentences beside it: a painter keeps no more. */
const MOST = { scene: 150, his: 60 };

/** One picture of a batch (tools/art/codex_image.py). */
type Job = { readonly prompt: string; readonly out: string; readonly key?: false };

/** What a list of pictures was ordered from; `from` is the picture the key picture was made of. */
type Order = { readonly scene: string; readonly his: readonly string[]; readonly lines: readonly string[]; readonly from?: string };
/** What a page shows. */
type Shown = { readonly order: Order; readonly jobs: readonly Job[]; readonly seen: string; readonly asks: readonly string[] };
/** world/page.json. It is written with a page and says what that page shows; `key` is what key.png was made of. */
type Kept = { readonly six?: Shown; readonly hand?: Shown; readonly key?: string };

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

const sentences = (text: string): readonly string[] => {
  const all: string[] = [];
  let open = "";
  for (const { segment } of new Intl.Segmenter("en", { granularity: "sentence" }).segment(text)) {
    open += segment;
    // A sentence that ends inside a quotation is not cut there.
    if (open.split('"').length % 2 === 1 && open.split("\u201c").length === open.split("\u201d").length) {
      all.push(open.trim());
      open = "";
    }
  }
  return open.trim() === "" ? all : [...all, open.trim()];
};

const COMMON = /^(?:about|also|been|both|does|each|even|every|from|have|here|into|just|like|more|most|much|only|other|over|same|some|such|than|that|their|them|then|there|these|they|thing|this|those|very|want|well|were|what|when|where|which|while|will|with|would|your)$/;
const roots = (s: string): ReadonlySet<string> => new Set((s.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !COMMON.test(w)).map((w) => w.replace(/(?:ing|ed|es|s)$/, "")));

/** Fewer words than this in common with the paragraph, and a passage is about something else. */
const AKIN = 3;

/**
 * What he says of the thing the paragraph shows: the whole of a short message, or the passage of a long one that shares most
 * with the paragraph, a word he says seldom counting for more. One passage, unbroken, out of one paragraph of his: a message
 * can be about ten other things, and single sentences picked from all over it, by a word each, brought those in. Null where no
 * passage is plainly the one.
 */
export function hisOwn(message: string, scene: string): string | null {
  if (count(message) <= MOST.his) return oneLine(message);
  // His lines may be wrapped; an empty line, a list's next item and a heading begin a paragraph. "(12-24)" is our date on it.
  const paragraphs = message.split(/\n\s*\n|\n(?=\s*(?:[-*#|]|\d+[.)])\s)/).map((p) => sentences(oneLine(p).replace(/^\(\d\d-\d\d\) /, "")));
  const each = paragraphs.flat().map(roots);
  const shown = roots(scene);
  let best: { readonly said: string; readonly worth: number } | null = null;
  for (const p of paragraphs)
    for (let from = 0; from < p.length; from++) {
      if (![...roots(p[from]!)].some((r) => shown.has(r))) continue;
      for (let to = from + 1; to <= p.length; to++) {
        const said = p.slice(from, to).join(" ");
        if (count(said) > MOST.his) break;
        const shared = [...roots(said)].filter((r) => shown.has(r));
        const worth = shared.reduce((n, r) => n + Math.log(1 + each.length / each.filter((s) => s.has(r)).length), 0);
        if (shared.length >= AKIN && worth > (best?.worth ?? 0)) best = { said, worth };
      }
    }
  return best === null ? null : best.said;
}

/** His passages, each in quotation marks of its own. */
const quoted = (his: readonly string[]): string => his.map((h) => `"${h}"`).join(" ");

/** A job whose file is named for its number and for all it is ordered from. */
const job = (folder: string, i: number, prompt: string, from = ""): Job => ({ prompt, out: `${folder}/${i + 1}-${createHash("sha256").update(prompt + from).digest("hex").slice(0, 8)}.png` });

const sixJobs = ({ scene, his, lines }: Order): readonly Job[] =>
  lines.map((manner, i) => ({
    ...job("six", i, [scene, `The man it is painted for says of it: ${quoted(his)}`, manner, `One wide picture, 16 by 9, painted to its edges. The bottom quarter stays quiet, with nothing in it that matters, and ${NOTHING_WRITTEN}`].join("\n\n")),
    key: false,
  }));

const handJobs = ({ scene, his, lines, from }: Order): readonly Job[] =>
  lines.map((thing, i) => {
    const sight = thing.includes("{scene}") ? [] : [`One sight in this world: ${sentences(oneLine(scene))[0]!}`];
    return job("hand", i, [thing.replaceAll("{scene}", () => scene), `The man it is painted for says of this world: ${quoted(his)}`, ...sight, `In all of it, ${NOTHING_WRITTEN}`].join("\n\n"), from);
  });

export async function picture(yard: string, argv: readonly string[]): Promise<number> {
  const one = { type: "string" } as const;
  const more = { type: "string", multiple: true } as const;
  const { values: o } = parseArgs({ args: [...argv], options: { game: one, scene: one, message: one, his: more, manners: one, take: one, things: one, seen: one, ask: more, place: one, at: one, help: { type: "boolean" } } });
  if (o.help === true || argv.length === 0) {
    console.log(USAGE);
    return o.help === true ? 0 : 2;
  }
  const id = o.game;
  if (id === undefined) return refuse(`which game? --game <id>\n\n${USAGE}`);
  if (!isGameId(id)) return refuse(`'${id}' is not a game's id: small letters, digits and dashes, a letter or a digit first`);
  const own = join(yard, "games", id, "own.md");
  const key = join(yard, "games", id, "key.png");
  const world = resolve(yard, "../art-runs", `yard-${id}`, "world");

  if (o.place !== undefined) {
    if (!existsSync(key)) return refuse(`${id} has no key picture yet: \`--take <number>\` makes it`);
    if (!existsSync(o.place)) return refuse(`there is no file ${o.place}`);
    const [x, y, w, h, ...rest] = (o.at ?? "").split(",").map((n) => (/^\d+$/.test(n) ? Number(n) : NaN));
    const size = sizeOf(key);
    if (x === undefined || y === undefined || w === undefined || h === undefined || rest.length > 0 || !(w > 0 && h > 0 && x + w <= size.w && y + h <= size.h)) return refuse(`--at says where, as x,y,w,h in whole pixels inside the key picture, which is ${size.w} by ${size.h}`);
    // Named for its place too: two files called ship.png are two pictures.
    const to = join(world, "placed", `${basename(o.place, extname(o.place))}-${x}-${y}-${w}-${h}.png`);
    mkdirSync(dirname(to), { recursive: true });
    if (!(await paste(key, o.place, { x, y, w, h }, to))) return refuse(`${o.place} is not a picture that a browser can show`);
    console.log(`In its place: ${to}`);
    return 0;
  }

  if ((o.ask?.length ?? 0) > 3) return refuse("three questions at most: he answers three, and not ten");
  const name = o.take === undefined ? "six" : "hand";
  const memory = join(world, "page.json");
  const kept = (existsSync(memory) ? JSON.parse(readFileSync(memory, "utf8")) : {}) as Kept;
  const was = kept[name];
  const keep = (now: Kept): void => {
    mkdirSync(world, { recursive: true });
    writeFileSync(memory, `${JSON.stringify(now, null, 1)}\n`);
  };

  // The picture he took, by the number it has on the page.
  let taken: { readonly file: string; readonly from: string } | null = null;
  if (o.take !== undefined) {
    const there = (kept.six?.jobs ?? []).flatMap((j, i) => (existsSync(join(world, j.out)) ? [String(i + 1)] : []));
    if (!there.includes(o.take)) return refuse(there.length === 0 ? "nothing is painted yet to take: --scene <file> comes first" : `there is no picture ${o.take}: ${there.join(", ")}`);
    const file = join(world, kept.six!.jobs[Number(o.take) - 1]!.out);
    taken = { file, from: createHash("sha256").update(readFileSync(file)).digest("hex") };
  }

  const scene = (o.scene === undefined ? kept.six?.order.scene : textOf(o.scene)) ?? refuse("--scene names the file with the paragraph: what one would see in the middle of a good fight, and nothing else");
  if (count(scene) > MOST.scene) return refuse(`the paragraph has ${count(scene)} words, and a painter keeps ${MOST.scene}: leave only what the picture cannot be without`);

  // The starter's page is for a game that will be made from the starter; one that is there has answered its questions.
  let page = existsSync(own) ? readFileSync(own, "utf8") : existsSync(join(yard, "games", id, "game.json")) ? "# What this game does its own way\n" : readFileSync(join(yard, "harness/starter/own.md"), "utf8");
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

  // His sentences stand as they were while the paragraph does: this page's, and on a new page of the four, those of the six.
  const before = [taken !== null && was?.order.from !== taken.from ? undefined : was, kept.six].find((p) => p?.order.scene === scene)?.order.his;
  const picked = o.his === undefined && before === undefined;
  const his = o.his?.map(oneLine) ?? before ?? [hisOwn(message, scene) ?? refuse(`no passage of his message is plainly about this paragraph. Choose what he says of it, at most ${MOST.his} words, as it stands in ${own}, and give it with --his "<his words>"`)];

  const lines = taken === null
    ? (o.manners === undefined ? (was?.order.lines ?? MANNERS) : [...linesOf(o.manners), ...MANNERS].slice(0, 6))
    : (o.things === undefined ? (was?.order.lines ?? THINGS) : linesOf(o.things));
  const order: Order = { scene, his, lines, ...(taken === null ? {} : { from: taken.from }) };
  if (taken !== null && (kept.key !== taken.from || !existsSync(key))) {
    await writeKey(taken.file, key);
    mkdirSync(join(world, "hand"), { recursive: true });
    cpSync(key, join(world, keyOn(taken.from)));
    keep({ ...kept, key: taken.from });
    console.log(`The key picture is picture ${o.take}: ${key}`);
  }

  const fresh = !isDeepStrictEqual(order, was?.order);
  const jobs = fresh ? (taken === null ? sixJobs : handJobs)(order) : was!.jobs;
  const missing = (): readonly number[] => jobs.flatMap((j, i) => (existsSync(join(world, j.out)) ? [] : [i + 1]));
  // The painter waits for the machine's image lock even with nothing to paint.
  if (missing().length > 0) {
    if (picked) {
      console.log(`His words in the order: ${quoted(his)}`);
      if (his[0] !== oneLine(message)) console.log('If he says it better elsewhere, stop this now and give those words with --his "<his words>": given later, they paint it all again');
    }
    const list = join(world, `${name}.json`);
    mkdirSync(world, { recursive: true });
    writeFileSync(list, `${JSON.stringify(jobs, null, 1)}\n`);
    const ran = spawnSync("python3", [join(yard, "tools/art/codex_image.py"), "batch", list, ...(taken === null ? [] : ["--game", id])], { stdio: "inherit" });
    if (ran.error !== undefined) throw ran.error;
  }
  const lost = missing();
  const html = join(world, `${name}.html`);
  if (lost.length === jobs.length) {
    console.error(`yard picture: nothing was painted; the lines above say why.${existsSync(html) ? ` ${html} is still the page from before.` : ""} The same command goes on from here`);
    return 1;
  }
  // What somebody said, and what had to be invented, is of the paragraph; on the second page, of its pictures.
  const stands = was !== undefined && (taken === null ? was.order.scene === scene : !fresh);
  const seen = o.seen === undefined ? (stands ? was.seen : "") : oneLine(o.seen);
  const asks = o.ask?.map(oneLine) ?? (stands ? was.asks : []);
  const pictures = jobs.map((j, i) => (lost.includes(i + 1) ? null : j.out));
  const jpg = await writeSheet(html, {
    ...(taken === null
      ? { title: `${id}: one scene, ${jobs.length} ways`, asked: "Somebody who read the scene, and was told nothing else, says:" }
      : { title: `${id}: in the hand of picture ${o.take}`, asked: "Somebody who was told nothing says:", key: keyOn(taken.from) }),
    his, seen, pictures, asks,
  });
  keep({ ...kept, ...(taken === null ? {} : { key: taken.from }), [name]: { order, jobs, seen, asks } satisfies Shown });
  console.log(`The page: ${html}\nThe same as one picture: ${jpg}`);
  if (lost.length > 0) {
    console.error(`yard picture: ${lost.length === 1 ? "picture" : "pictures"} ${lost.join(" and ")} ${lost.length === 1 ? "is" : "are"} not painted; the lines above say why. The same command paints what is missing`);
    return 1;
  }
  return 0;
}

/** The key picture as the second page shows it, from the page. */
const keyOn = (from: string): string => `hand/key-${from.slice(0, 8)}.png`;

export async function main(argv: readonly string[]): Promise<number> {
  try {
    return await picture(YARD, argv);
  } catch (e) {
    const slip = e instanceof Error && "code" in e && String(e.code).startsWith("ERR_PARSE_ARGS_");
    if (!(e instanceof Refused || slip)) throw e;
    console.error(`yard picture: ${e.message}${slip ? `\n\n${USAGE}` : ""}`);
    return 2;
  }
}
