// `pnpm yard picture --game <id>`: a game's world in pictures before anything else is painted (docs/yard/HOW.md, the row
// after step 4). USAGE below says its calls and what may go with them.
//
// He is asked one thing at a time: first the hand, one scene in six manners (1 to 6); then, in the hand he took, the thing the
// game is about in six designs (7 to 12); then the fight, the map, one card and the people. Six orders that told one scene
// in full came back as one drawing coloured six times, and its "warships" as ships at sea (2026-12-23). So every thing in an
// order is told by its parts and by what it must not be taken for. A picture is on his page as soon as it is painted, marked
// new; what somebody who was told nothing takes it for stands under it when they have said it (the owner's side, 2026-12-23:
// to hold one back only costs them that). Nothing more is painted in its hand before they saw it rightly, or he liked it.
//
// All of it stands in art-runs/yard-<id>/world/: a page and a list of orders for each of the three. A picture's file is named
// for its order as well as its number, so other words paint beside the older pictures and never over them. Every set after
// that (the people, the cards) is a table, and is judged on one sheet (run/picture-set.ts).

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { isGameId } from "../../packages/core/src/manifest.ts";
import { notIn, withWorld, worldOf } from "../run/own.ts";
import { NOTHING_WRITTEN, Refused, lastWords, oneLine, refuse, samey, setJobs, tableOf, textOf } from "../run/picture-set.ts";
import { paste, sizeOf, writeKey, writeSet, writeSheet } from "../run/world-page.ts";

export const about = "--game <id> --scene <file> | --take <number> | --right|--wrong \"<number>: <what they saw>\" | --set <table> | --place <picture> --at x,y,w,h: one scene in six manners, then the thing the game is about in six designs, then four pictures in that hand, each seen by somebody told nothing before he sees it (`pnpm yard picture` says the rest)";

/** The most words of a paragraph, of a thing's line, and of his sentences beside them: a painter keeps no more. */
const MOST = { scene: 150, thing: 45, his: 60 };

const USAGE = `usage: pnpm yard picture --game <id>, and one of
  --scene <file>                  one scene in six manners, pictures 1 to 6. The file: a paragraph of at most ${MOST.scene} words, what
                                  one would see in the middle of a good fight, its first sentence saying where; then a line
                                  for each thing in it, at most ${MOST.thing} words, the "no" with them:
                                    - <its name>: <its parts>; no <what it must not be taken for>
                                  The first line is the thing the game is about: say what is always true of it, not its whole
                                  shape. The others: every thing in the scene that somebody made
  --take <1 to 6>                 in the hand of that picture, the thing the game is about in six designs, pictures 7 to 12.
                                  One that was seen rightly; or any that he took himself, with --liked
  --take <7 to 12>                that picture is the game's key picture (games/<id>/key.png), and the fight, the map, one card
                                  and the people are painted in its hand, pictures 13 to 16
  --right "<number>: <words>"     what somebody who was told nothing, and was shown that picture alone, says it is and where;
  --wrong "<number>: <words>"     and whether that is the thing. As often as there are pictures. It stands on his page then.
                                  Mend the words for the wrong ones and make the same call again: only they are painted
  --set <table>                   every set after that, the people, the cards, the foes: a table with a row for each picture,
                                    | name | is | does | eye | distance | moment | light | format | brush |
                                  "is" tells a body by what it is for ("changed for work in free fall, four enormous arms,
                                  always bracing or moving, never in a heap"), not by what it is made of ("a living knot of
                                  tentacles" came back as a heap of roots). "does" is what it does in the game: whoever sees
                                  the picture half guesses the rule. A format that begins with "cut out" has no ground,
                                  and any says how much of it the game covers, where, and how small it is seen. The light is
                                  that of the place, the same in every row where they stand in one place; only where it is
                                  what the picture is about does its cell begin with "the subject". Another column that says
                                  one thing more than four times (what stands before a cell's first comma) is not ordered;
                                  where that is meant, a line under the table: same <column>: <why>. The pictures
                                  come back on one sheet, first in black, then in colour, to be judged as a set
  --place <picture> --at x,y,w,h  a finished picture in the key picture at its place, in the key picture's pixels

with --scene:
  --message <file>    his message, for a game whose own.md does not hold it yet: it is written at its head
  --once              he will answer only once: six that differ in manner and in design, and --take goes on to the last four
  --manners <file>    other manners, a line each: they come first, and ours fill up the six. Say what the hand leaves on the
                      paper (cut edges, the marks of the tool, flat colour, bare ground between), never the name of a trade:
                      "puppet film" came back as a photograph of people, "quick pen" as a finished watercolour (2026-12-23)
  --his "<words>"     his sentences for the orders and the top of the page, word for word (again for a second place in his
                      message). Without it: the one passage of his message that shares most with the paragraph
  --usual "<word>"    that word means here what everybody pictures by it (a ship at sea)
with --scene --once, or --take <1 to 6>:
  --designs <file>    other designs, a line each: its shape, what it does, from where one looks. Ours fill up the six and know
                      nothing of your thing. A design's order has the paragraph's first sentence, the things, his words and
                      a manner or the hand he took, and no more of the paragraph: what happens in the fight stands in these
                      lines. With --once the first design is painted in the first manner
with --take <7 to 12>:
  --sights <file>     other words for the four pictures, a line each, up to six; {scene} in a line is where the paragraph goes,
                      and a line without it gets the paragraph's first sentence
with any of them:
  --ask "<question>"  what had to be invented, as a question to him under the page (up to three)

  --orders            writes the list of orders and paints nothing: for a machine with no painter, where every try takes minutes
                      to fail. They are painted elsewhere; the same call again puts on his page what is there by then

A call made again paints only what is missing or was seen wrongly.`;

const YARD = fileURLToPath(new URL("../../", import.meta.url));

/** Six ways to paint one scene, as far apart as they go: in ground, line, colour and light. */
const MANNERS: readonly string[] = [
  "Pen and black ink on white paper: every shadow is hatching, fine lines laid close or crossed, with no grey and no colour.",
  "A hand-coloured plate out of an old atlas of anatomy: engraved lines that follow every form, thin clear washes of rose, ochre and blue over them, bare cream paper behind.",
  "Chalk on rough black paper: the dark is the paper itself, the forms are rubbed in with the thumb, and a few hard strokes of pure colour stand where the light falls.",
  "Thick oil paint on canvas, put on wet with a broad brush and a knife: no outlines, strong colour laid plane beside plane, the light in ridges on top.",
  "A print from cut wooden blocks in five flat inks: carved outlines that swell and taper, hard edges, the grain of the wood in every colour, nothing shaded.",
  "One frame of a film, shot with real things in real light: a wide lens, deep shadow, every surface as a camera sees it.",
];

/** Six builds of one thing, as far apart as they go: in outline, in what it does, and in where one stands to see it. */
const DESIGNS: readonly string[] = [
  "Long and low, far longer than it is high. It lies across the picture and holds one of the others fast. Seen from the side, far enough off that it is whole.",
  "Tall and upright, narrow below and heavy above. It bends down over one of the others and strikes. Seen from below, from close to its foot.",
  "Round and closed, all it has folded in behind one thick wall. It takes a blow and does not give. Seen from above.",
  "Wide and spread, long limbs or parts going out on every side from a small middle. It reaches for several at once. Seen from straight in front, coming at us.",
  "Many parts loosely held together, with gaps that one sees through. It flings a part of itself. Seen from behind, over its back, towards those it fights.",
  "Lopsided, one side built up high and heavy and the other bare. It turns its bare side away and tears something loose. Seen from close beside it, at the height of the others.",
];

/** What is painted in the hand of the key picture. The map and the people are not given the fight: a painter who is, paints it. */
const SIGHTS: readonly string[] = [
  "The fight as the game's screen shows it, from far enough off that everyone and everything on both sides is in it whole, and easy to tell apart when small. One wide picture, 16 by 9, painted to its edges, its bottom quarter quiet. The fight: {scene}",
  "The map of the whole way: where it begins, where it ends, a dozen or so places to stop at between them, and the ways that part and meet again, made as a thing that would exist in this world. One wide picture, 16 by 9, painted to its edges.",
  "One card of the game, upright, 5 by 7, seen straight on and whole: the frame that all its cards will have, and in it one blow of a fight, close, and nothing else of that fight. The places for its name and its words are there, and empty. The fight: {scene}",
  "Four or five who live in this world, people or whatever else lives there, each whole and busy with what they do there all day, no two alike in shape, face or bearing, none of them looking at us. One wide picture, 16 by 9.",
];

/**
 * Names of made things that a painter has a picture of already, and paints whatever is said beside them: "a steel warship" in
 * open space came back six times as a grey destroyer with its mast.
 */
const PICTURED = /\b(?:(?:war|battle|space|star|air|gun)?ships?|destroyers?|cruisers?|frigates?|carriers?|vessels?|(?:gun)?boats?|submarines?|fleets?|decks?|bridges?|masts?|sterns?|bows?|turrets?|cannons?|stations?|fighters?|bombers?|jets?|(?:air)?planes?|rockets?|shuttles?|tanks?|trains?|castles?|fortress(?:es)?|towers?|cathedrals?|armou?rs?|knights?|robots?|mechs?)\b/gi;
const UNLIKE = /\b(?:no|not|nor|never|neither|nothing|without)\b/i;

/** One picture of a batch (tools/art/codex_image.py), its files by their paths from the list. */
type Job = { readonly prompt: string; readonly out: string; readonly key: false; readonly refs?: readonly string[] };

/** A thing of the scene as its line has it. The first is the thing the game is about. */
type Thing = { readonly name: string; readonly says: string };

/** The three rounds, and the number its first picture has. */
const ROUNDS = { six: 1, designs: 7, four: 13 } as const;
type RoundName = keyof typeof ROUNDS;

/** What a round is ordered from: a line for each picture, a design for each besides where he answers only once, and the picture it is in the hand of. */
type Order = {
  readonly scene: string;
  readonly things: readonly Thing[];
  readonly his: readonly string[];
  readonly lines: readonly string[];
  readonly designs?: readonly string[];
  readonly from?: { readonly file: string; readonly is: string };
};
/** What somebody who was told nothing said of a picture, and whether that is the thing. */
type Saw = { readonly said: string; readonly right: boolean };
type Round = { readonly order: Order; readonly jobs: readonly Job[]; readonly saw: readonly (Saw | null)[]; readonly asks: readonly string[] };
/** world/page.json; `key` is what key.png was made of. */
type Kept = { readonly [R in RoundName]?: Round } & { readonly key?: string };

const count = (s: string): number => s.split(/\s+/).filter(Boolean).length;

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

/** What is said of a thing besides what it is not; in a paragraph a comma ends that. */
const isSaid = (s: string, ends: string): string => s.replace(new RegExp(`${UNLIKE.source}[^${ends}]*`, "gi"), " ");

/** Refuses a name that a painter has a picture of, but for those that mean just that here. */
function unpictured(said: readonly string[], usual: readonly string[]): void {
  const fine = usual.flatMap((u) => [u.toLowerCase(), `${u.toLowerCase()}s`]);
  const words = [...new Set(said.flatMap((s) => s.match(PICTURED) ?? []).map((w) => w.toLowerCase()))].filter((w) => !fine.includes(w));
  if (words.length > 0) refuse(`${words.map((w) => `"${w}"`).join(", ")}: a painter has a picture of ${words.length === 1 ? "that" : "each"} already, and paints that. Say the thing by its parts ("forty logs tied side by side with rope, a stove in the middle"). Where it is just what everybody pictures: --usual "<word>"`);
}

const LINE = '"- <its name>: <its parts>; no <what it must not be taken for>"';

/** The paragraph and the lines under it. */
function sceneOf(file: string, usual: readonly string[]): Pick<Order, "scene" | "things"> {
  const [first, ...under] = textOf(file).split(/\n(?=[ \t]*[-*] )/).map(oneLine);
  const scene = first!;
  if (/^[-*]\s/.test(scene)) return refuse(`${file} begins with a thing's line: the paragraph comes first`);
  if (count(scene) > MOST.scene) return refuse(`the paragraph has ${count(scene)} words, and a painter keeps ${MOST.scene}: leave only what the picture cannot be without`);
  if (under.length === 0) return refuse(`${file} says nothing of the things in the paragraph. Under it, a line for each: ${LINE}. First the thing the game is about, then every thing that somebody made. Such as "- the ferry: forty logs tied side by side with rope, a stove in the middle; no sail, no rail, no cabin"`);
  const things = under.map((line): Thing => {
    const [, name, says] = /^[-*]\s+([^:]{2,60}):\s*(.+)$/.exec(line) ?? refuse(`"${line}" is no thing's line: ${LINE}`);
    if (!UNLIKE.test(says!)) return refuse(`${name} is not said to be unlike anything. What must nobody take it for? ${LINE}`);
    if (count(says!) > MOST.thing) return refuse(`${name} has ${count(says!)} words, and a painter keeps ${MOST.thing}`);
    return { name: name!, says: says! };
  });
  unpictured([isSaid(scene, ".,;:"), ...things.map((t) => `${t.name}. ${isSaid(t.says, ".;:")}`)], usual);
  return { scene, things };
}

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

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const WIDE = `One wide picture, 16 by 9, painted to its edges. The bottom quarter stays quiet, with nothing in it that matters, and ${NOTHING_WRITTEN}`;
const HAND = "The reference is a finished picture. Paint with the same hand: the same marks, the same colours, the same light, the same finish.";

/** The orders of a round. A picture's file is named for its number and for all it is ordered from. */
function jobsOf(round: RoundName, { scene, things, his, lines, designs, from }: Order, never: string | null): readonly Job[] {
  const where = sentences(scene)[0]!;
  const said = `The man it is painted for says of it: ${quoted(his)}`;
  const parts = `What is in it, by its parts:\n${things.map((t) => `- ${capital(t.name)}: ${t.says}`).join("\n")}`;
  const thing = capital(things[0]!.name);
  // One design told whole, and not the paragraph: that says how everything stands, and six orders with it are one drawing.
  const built = (design: string): readonly string[] => [`${thing} fills most of the picture. In this one it is built so, and seen so: ${design}`, `Where it is: ${where}`, said, parts];
  const prompts = lines.map((line, i): readonly string[] => {
    if (round === "six") return [...(designs === undefined ? [scene, said, parts] : built(designs[i]!)), line, WIDE];
    if (round === "designs") return [`${HAND} Take nothing it shows: not its things, not their shapes, not where they stand.`, ...built(line), WIDE];
    const end = `In all of it, ${NOTHING_WRITTEN}`;
    return line.includes("{scene}")
      ? [`${HAND} ${thing} is the one it shows, of the same build, whatever is said of its shape below. Take nothing else from it, and not where things stand.`, line.replaceAll("{scene}", () => scene), said, parts, end]
      : [`${HAND} Take nothing it shows: not its things, not where they stand.`, line, `One sight in this world: ${where}`, said, end];
  });
  return prompts.map((p, i) => {
    const prompt = p.join("\n\n");
    const name = createHash("sha256").update(prompt + (from?.is ?? "")).digest("hex").slice(0, 8);
    return { prompt: `${prompt} ${lastWords(never)}`, out: `${round}/${ROUNDS[round] + i}-${name}.png`, key: false, ...(from === undefined ? {} : { refs: [from.file] }) };
  });
}

const TITLES: { readonly [R in RoundName]: string } = { six: "one scene, painted six ways", designs: "in the hand you took, built six ways", four: "in the hand of the picture you took" };

const listed = (ns: readonly number[]): string => (ns.length < 2 ? ns.join("") : `${ns.slice(0, -1).join(", ")} and ${ns.at(-1)}`);

/** Paints what is missing of a list of orders, and says itself what went wrong. */
function paint(yard: string, list: string): void {
  const ran = spawnSync("python3", [join(yard, "tools/art/codex_image.py"), "batch", list], { stdio: "inherit" });
  if (ran.error !== undefined) throw ran.error;
}

export async function picture(yard: string, argv: readonly string[]): Promise<number> {
  const one = { type: "string" } as const;
  const more = { type: "string", multiple: true } as const;
  const yes = { type: "boolean" } as const;
  const { values: o } = parseArgs({
    args: [...argv],
    options: { game: one, scene: one, message: one, his: more, manners: one, designs: one, once: yes, usual: more, take: one, sights: one, right: more, wrong: more, ask: more, set: one, place: one, at: one, liked: yes, orders: yes, help: yes },
  });
  if (o.help === true || argv.length === 0) {
    console.log(USAGE);
    return o.help === true ? 0 : 2;
  }
  const id = o.game;
  if (id === undefined) return refuse(`which game? --game <id>\n\n${USAGE}`);
  if (!isGameId(id)) return refuse(`'${id}' is not a game's id: small letters, digits and dashes, a letter or a digit first`);
  const own = join(yard, "games", id, "own.md");
  const never = existsSync(own) ? notIn(readFileSync(own, "utf8")) : null;
  const key = join(yard, "games", id, "key.png");
  const world = resolve(yard, "../art-runs", `yard-${id}`, "world");

  if (o.place !== undefined) {
    if (!existsSync(key)) return refuse(`${id} has no key picture yet: \`--take <7 to 12>\` makes it`);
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

  if (o.set !== undefined) {
    if (!existsSync(key)) return refuse(`${id} has no key picture yet, and every set is painted in its hand: \`--take <7 to 12>\` makes it`);
    const table = tableOf(o.set);
    const often = samey(table);
    if (often.length > 0) return refuse(`${o.set} would come back as one picture painted ${table.rows.length} times:\n${often.map((l) => `  ${l}`).join("\n")}\nGive them other places and moments. Where it is meant (they stand in a row in the fight), a line under the table: same <column>: <why>`);
    const name = basename(o.set, extname(o.set));
    const sets = join(world, "sets");
    const jobs = setJobs(table, name, readFileSync(key), never);
    const list = join(sets, `${name}.json`);
    mkdirSync(sets, { recursive: true });
    writeFileSync(list, `${JSON.stringify(jobs, null, 1)}\n`);
    const missing = (): readonly string[] => jobs.filter((j) => !existsSync(join(sets, j.out))).map((j) => j.row);
    if (missing().length > 0) {
      if (o.orders === true) console.log(`Orders for ${missing().length} pictures: ${list}. Each comes back at the path its order names, from that folder. None names the key picture: tools/art/codex_image.py puts it first in every order by itself`);
      else paint(yard, list);
    }
    const lost = missing();
    const code = lost.length > 0 && o.orders !== true ? 1 : 0;
    if (code === 1) console.error(`yard picture: not painted: ${lost.join(", ")}; the lines above say why. The same call paints what is missing. The orders are in ${list}`);
    if (lost.length === jobs.length) return code;
    const sheet = join(sets, `${name}.jpg`);
    await writeSet(sheet, jobs.flatMap((j, i) => (lost.includes(j.row) ? [] : [{ n: i + 1, file: join(sets, j.out), cut: j.transparent === true }])));
    console.log(`The set on one sheet, first in black, then in colour, numbered as in the table: ${sheet}\nShow it to somebody who has seen none of them: which neighbours could swap heads and nobody would notice? Change the row of one of the two, and the same call paints that one again`);
    return code;
  }

  if ((o.ask?.length ?? 0) > 3) return refuse("three questions at most: he answers three, and not ten");
  const memory = join(world, "page.json");
  let kept = (existsSync(memory) ? JSON.parse(readFileSync(memory, "utf8")) : {}) as Kept;
  const keep = (now: Kept): void => {
    kept = now;
    mkdirSync(world, { recursive: true });
    writeFileSync(memory, `${JSON.stringify(now, null, 1)}\n`);
  };
  const painted = (j: Job | undefined): boolean => j !== undefined && existsSync(join(world, j.out));
  /** The picture with that number, of the newest orders. */
  const numbered = (n: number): { readonly round: RoundName; readonly i: number } | null => {
    const round = (["four", "designs", "six"] as const).find((r) => n >= ROUNDS[r]);
    return round !== undefined && painted(kept[round]?.jobs[n - ROUNDS[round]]) ? { round, i: n - ROUNDS[round] } : null;
  };

  // What was seen in the pictures, before anything is ordered from them.
  let answered: RoundName | null = null;
  for (const [right, lines] of [[true, o.right ?? []], [false, o.wrong ?? []]] as const)
    for (const line of lines) {
      const [, n, said] = /^\s*(\d+)\s*[:=]\s*(\S[\s\S]*)$/.exec(line) ?? refuse(`"${line}" names no picture: "<number>: <what they said it is, and where>"`);
      const at = numbered(Number(n)) ?? refuse(`picture ${n} is not painted`);
      answered = at.round;
      const round = kept[at.round]!;
      keep({ ...kept, [at.round]: { ...round, saw: round.saw.map((s, i) => (i === at.i ? { said: oneLine(said!), right } : s)) } });
    }

  // Which round this call is about, and what it is ordered from.
  let name: RoundName;
  let from: Order["from"];
  if (o.scene !== undefined) name = "six";
  else if (o.take !== undefined) {
    const at = /^\d+$/.test(o.take) ? numbered(Number(o.take)) : null;
    if (at?.round === "four") return refuse("the last four are looked at, and none of them is taken");
    if (at === null) return refuse(`picture ${o.take} is not painted`);
    if (kept[at.round]!.saw[at.i]?.right !== true && o.liked !== true) return refuse(`nobody who was told nothing has seen rightly what picture ${o.take} is, and more would be painted like it. Ask one (--right "${o.take}: <what they said>"), or, where he took it himself: --liked`);
    const { out } = kept[at.round]!.jobs[at.i]!;
    from = { file: out, is: createHash("sha256").update(readFileSync(join(world, out))).digest("hex") };
    name = at.round === "six" && kept.six!.order.designs === undefined ? "designs" : "four";
  } else name = answered ?? (["four", "designs", "six"] as const).find((r) => kept[r] !== undefined) ?? refuse("--scene <file> comes first: a paragraph, what one would see in the middle of a good fight, and a line for each thing in it");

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

  const was = kept[name];
  const { scene, things } = o.scene === undefined ? (was ?? kept.six)!.order : sceneOf(o.scene, o.usual ?? []);
  const before = (was ?? kept.six)?.order.his;
  const picked = o.his === undefined && before === undefined;
  const his = o.his?.map(oneLine) ?? before ?? [hisOwn(message, [scene, ...things.map((t) => t.says)].join(" ")) ?? refuse(`no passage of his message is plainly about this paragraph. Choose what he says of it, at most ${MOST.his} words, as it stands in ${own}, and give it with --his "<his words>"`)];
  /** The lead's own lines before ours, or those the round had. */
  const six = (file: string | undefined, had: readonly string[] | undefined, ours: readonly string[]): readonly string[] => (file === undefined ? (had ?? ours) : [...linesOf(file), ...ours].slice(0, 6));
  if (o.designs !== undefined) unpictured(linesOf(o.designs).map((d) => isSaid(d, ".;:")), o.usual ?? []);
  const once = name === "six" && (o.scene === undefined ? was?.order.designs !== undefined : o.once === true);
  const order: Order = {
    scene, things, his,
    lines: name === "six" ? six(o.manners, was?.order.lines, MANNERS) : name === "designs" ? six(o.designs, was?.order.lines, DESIGNS) : o.sights === undefined ? (was?.order.lines ?? SIGHTS) : linesOf(o.sights),
    ...(once ? { designs: six(o.designs, was?.order.designs, DESIGNS) } : {}),
    ...(from ?? was?.order.from) === undefined ? {} : { from: (from ?? was?.order.from)! },
  };
  if (name === "four" && from !== undefined && (kept.key !== from.is || !existsSync(key))) {
    mkdirSync(dirname(key), { recursive: true });
    await writeKey(join(world, from.file), key);
    keep({ ...kept, key: from.is });
    console.log(`The key picture is picture ${o.take}: ${key}`);
  }

  // A picture that was seen rightly stays when the words are mended for the others; in another hand all are new.
  const same = was !== undefined && was.order.from?.is === order.from?.is;
  const slots = jobsOf(name, order, never).map((job, i): { readonly job: Job; readonly saw: Saw | null } => {
    const [old, saw] = [was?.jobs[i], was?.saw[i] ?? null];
    if (old !== undefined && painted(old) && (old.out === job.out || (same && saw?.right === true))) return { job: old, saw };
    return { job, saw: null };
  });
  const numbers = (which: (s: (typeof slots)[number]) => boolean): readonly number[] => slots.flatMap((s, i) => (which(s) ? [ROUNDS[name] + i] : []));
  const jobs = slots.map((s) => s.job);
  const asks = o.ask?.map(oneLine) ?? was?.asks ?? [];
  keep({ ...kept, [name]: { order, jobs, saw: slots.map((s) => s.saw), asks } satisfies Round });

  const list = join(world, `${name}.json`);
  // The painter waits for the machine's image lock even with nothing to paint.
  if (numbers((s) => !painted(s.job)).length > 0) {
    const stays = numbers((s) => s.saw?.right === true);
    if (stays.length > 0) console.log(`Seen rightly, and not painted again: ${listed(stays)} (without ${memory} all of it begins again)`);
    if (picked) {
      console.log(`His words in the order: ${quoted(his)}`);
      if (his[0] !== oneLine(message)) console.log('If he says it better elsewhere, stop this now and give those words with --his "<his words>": given later, they paint it all again');
    }
    writeFileSync(list, `${JSON.stringify(jobs, null, 1)}\n`);
    if (o.orders === true) console.log(`Orders for ${numbers((s) => !painted(s.job)).length} pictures: ${list}. Each comes back at the path its order names, from that folder`);
    else paint(yard, list);
  }
  const lost = numbers((s) => !painted(s.job));
  const code = lost.length > 0 && o.orders !== true ? 1 : 0;
  if (code === 1) console.error(`yard picture: ${lost.length === 1 ? "picture" : "pictures"} ${listed(lost)} ${lost.length === 1 ? "is" : "are"} not painted; the lines above say why. The same call paints what is missing. The orders are in ${list}: painted elsewhere, each goes to its \`out\` beside that list, and the same call goes on from there`);
  if (lost.length === slots.length) return code;

  const html = join(world, `${name}.html`);
  const jpg = await writeSheet(html, {
    title: `${id}: ${TITLES[name]}`,
    his, asks,
    ...(name === "four" ? { key: order.from!.file } : {}),
    pictures: numbers((s) => painted(s.job)).map((n) => ({ n, file: jobs[n - ROUNDS[name]]!.out, said: slots[n - ROUNDS[name]]!.saw?.said ?? null })),
  });
  console.log(`His page, for him now: ${html}\nThe same as one picture: ${jpg}`);

  const unseen = numbers((s) => painted(s.job) && s.saw === null);
  if (unseen.length > 0) {
    // The paths in the game's own folder tell what it is.
    const bare = mkdtempSync(join(tmpdir(), "pictures-"));
    for (const n of unseen) cpSync(join(world, jobs[n - ROUNDS[name]]!.out), join(bare, `${n}.png`));
    console.log(`Meanwhile, show each of these alone to somebody who has been told nothing, and ask: what is this, and where is it?\n${unseen.map((n) => `  ${join(bare, `${n}.png`)}`).join("\n")}\nThen, for each: --right "<number>: <what they said>", or --wrong where that is not the thing. It stands on his page then`);
  }
  const wrong = numbers((s) => painted(s.job) && s.saw?.right === false);
  if (wrong.length > 0) console.log(`Taken for something else: ${wrong.map((n) => `${n} ("${slots[n - ROUNDS[name]]!.saw!.said}")`).join(", ")}. Mend the words that did it, and make the call that painted ${wrong.length === 1 ? "it" : "them"} again: only ${wrong.length === 1 ? "that one is" : "those are"} painted`);
  return code;
}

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
