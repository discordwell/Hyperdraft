// The way in for new paintings, any number at any time:
//
//   WORKSHOP=<folder> node games/four-dollars/art/arrivals.ts <folder of raw paintings> [--again <key>]... [--look <folder>]
//
// The folder holds raw paintings by their key in an ask list (art-runs/yard-noir/asks/*.json): <key>.webp or <key>.png, a
// figure or a relic cut out with real alpha, a room, a page between fights (dayoff.*) or a card whole. What is new there (or painted again) since the last time is finished as `pnpm art:finals`
// finishes it, at the size the ask list gives, and put into the frozen folder the build reads (packages/client/art/
// paintings.json `folder`), with its entry in that folder's manifest and its line in that folder's .gitattributes: these
// go into git as plain files, because not every machine can write to the art server. Of every figure a face is cut from the
// raw painting, head and shoulders as a bust is painted, until a portrait of its own comes. Then `pnpm client:art` puts them
// into the page's tables. arrived.json, beside the pictures, keeps which raw painting each was made from.
//
// WORKSHOP is the folder the bodies are made with (packages/client/tools/relief/person.sh says what is in it): its Python,
// the model that finds a face, and the one that reads a figure's relief, which is written too. Checked and said for each: a
// clean cut-out, the whole figure in the frame, where the light comes from and which way he looks. A pose is finished at the
// size its head says. --look draws a sheet of what was made, to look at.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { removeDir, tempDir } from "../../../packages/tmp/src/index.ts";
import type { FinalsRow, FinalsTable, Manifest, Room } from "../../../tools/art/finals.ts";
import { finishOfKind, makeFinals, SPRITE_PX_PER_UNIT, STAGE } from "../../../tools/art/finals.ts";
import { ROOM_CUTS } from "./room-cuts.ts";
import { PLATE_SCENES } from "./scenes.ts";
import { ENEMY_NAMES } from "./skins.ts";

type Kind = "char" | "person" | "bust" | "bgCase" | "card" | "relic";
type Ask = { readonly key: string; /** Absent in a list that leaves it to the key. */ readonly kind?: Kind; readonly style?: string; readonly size: readonly [number, number]; readonly drawn_height?: number };
/** What arrivals.py says of a raw painting. Shares are of the raw picture's own sides. */
type Seen = {
  readonly key: string;
  /** The figure's outline by its solid pieces, and the sides of the frame it touches. */
  readonly pieces: number;
  readonly dropped: number;
  readonly touches: readonly string[];
  readonly looks: "left" | "right" | "front" | null;
  /** The face: its middle and the side of the square a bust of it fills, in the raw picture's pixels; null with no face found. */
  readonly face: readonly [number, number, number] | null;
  /** How large the head is in the raw picture, in any one measure, and how sure the model is of the face (0 to 1). */
  readonly big: readonly [number, number] | null;
  /** The first and the last column with any of him in it; null for a room. */
  readonly across: readonly [number, number] | null;
};

/** What it says of a finished figure: where the light falls from, and his face on the canvas (x, y, the radius of its disc; shares of its width, height and height). */
type Stood = { readonly key: string; readonly light: string; readonly head: readonly [number, number, number] | null };

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../../../..");
const client = join(repo, "yard/packages/client");
const ASKS = join(repo, "art-runs/yard-noir/asks");
const STYLE = "B";
/** An ordinary man's `drawn_height` in the ask lists. */
const ORDINARY = 798;
/** How tall that man is on his canvas, in pixels. */
const ORDINARY_PX = (STAGE.feet - STAGE.head) * SPRITE_PX_PER_UNIT;
/** What rooms are finished to: the size the others of the folder have. */
const ROOM = [1400, 788] as const;
/** How wide a card's picture is finished. A card shows its whole width and the middle of its height, so it comes 3:2 or 16:9. */
const CARD = [768, 432] as const;

/**
 * A face the model does not find, or finds wrong: its middle and its bust's side as shares of the raw picture's width
 * (x, y and side alike), read off the painting.
 */
const FACES: Readonly<Record<string, readonly [number, number, number]>> = {
  "char.duchess.idle": [0.24, 0.13, 0.36],
  "char.pale_crawler.idle": [0.2, 0.154, 0.2],
  "person.lot_telephone": [0.47, 0.14, 0.42],
  // Five people: the widow, in the middle of them.
  "person.ninth_ward_voters": [0.48, 0.185, 0.22],
};

/**
 * What is wiped from beside a figure, each piece by its corners, in the raw picture's pixels: a scrap of the ground the
 * cut-out left, or a sweep painted in the air behind a blow, which is no part of a body.
 */
const WIPES: Readonly<Record<string, readonly (readonly (readonly [number, number])[])[]>> = {
  "char.arne_skog.idle": [[[338, 615], [374, 615], [374, 642], [338, 642]]],
  "char.julian_voorhees.seated": [[[80, 1129], [225, 1129], [225, 1192], [80, 1192]]],
  "char.ma_mulcahy.idle": [[[78, 48], [119, 48], [117, 60], [100, 76], [92, 83], [78, 86]]],
};

/**
 * How much larger a pose is to be finished than the painter drew it beside the standing picture, by eye: a head in a
 * towel, a beast's, or one thrown back. Every other pose is sized by its face (`sizeOf`).
 */
const SIZES: Readonly<Record<string, number>> = {
  // The four chairs of one room, by the head and by each other.
  "char.bishop_carrow.towel": 1.25,
  "char.commissioner_haig.towel": 1,
  "char.judge_amory.towel": 1,
  "char.mr_lindauer.towel": 1.2,
  // By the helmet and the boots: the face behind the glass is too small to go by.
  "char.augie_diver.attack": 0.97,
  "char.augie_diver.hurt": 1,
  "char.ma_mulcahy.attack": 1.2,
  // By the cap and the boots.
  "char.man_on_the_lid.hit": 0.96,
  "char.pale_crawler.attack": 1,
  "char.pale_crawler.hit": 1,
  "char.victor.attack": 1.1,
};
/**
 * Whoever sits with his weight behind his feet stands on the middle of himself and his chair, not of his feet, or he
 * would sit beside his own plate and under the next one's: where that is across the picture of him, from its left side.
 * One who lies along the floor has it so in every pose that his trunk stays where it is while his arms and his neck move.
 */
const SITS: Readonly<Record<string, number>> = { "char.julian_voorhees.seated": 0.5, "char.voorhees_cousin_2.seated": 0.45, "char.pale_crawler.idle": 0.625, "char.pale_crawler.attack": 0.654, "char.pale_crawler.hit": 0.521, "char.hollow_man.hit": 0.377, "char.man_on_the_lid.idle": 0.529, "char.man_on_the_lid.attack": 0.538, "char.man_on_the_lid.hit": 0.417 };
/**
 * Whoever does not touch the floor, and how far under the lowest of him it lies, in the raw picture's pixels: the Dead
 * Man hangs over it, and Hale of 1909 was never painted down to it. Each pose so that his head keeps its height. The man
 * on the lid is thrown up off it, and it is his spade that lies there.
 */
const HANGS: Readonly<Record<string, number>> = { "char.hale_1909.idle": 95, "char.hale_1909.attack1": 50, "char.hale_1909.attack2": 80, "char.hollow_man.idle": 90, "char.hollow_man.attack": 60, "char.hollow_man.hit": 170, "char.man_on_the_lid.hit": 0 };
/**
 * How tall somebody is painted, in the measure of the ask lists' `drawn_height`, where that is not what was asked: one
 * who lies is measured by his length, one with no feet by his head, a diver up to the end of his hose, and one asleep on
 * his feet by his shoulders and his hems beside himself awake.
 */
const TALL: Readonly<Record<string, number>> = { pale_crawler: 176, hale_1909: 835, hollow_man: 830, augie_diver: 876, nell_asleep: 722, doc_asleep: 697, rosa_asleep: 735, tuesday_asleep: 709, ida_asleep: 678 };
/**
 * Painted in one pose alone, with no standing picture to size it by: how tall it is on its canvas, in pixels. Ashworth's
 * chair is Judge Amory's, painted again, so it is as large as that one is finished.
 */
const ALONE: Readonly<Record<string, number>> = { "char.gray_spats.towel": 479 };
/** From where on a face is surely found, and a difference in size that is one: the model's own reading wavers by a twentieth. */
const SURE = 0.65;
const SAME = 0.06;

/** The rooms it rains in (the stage draws the rain, never the painting), by their key in the manifest. */
const RAINS: Readonly<Record<string, { readonly raining: boolean }>> = { "bg/case/the_man_in_the_rain": { raining: true } };

/** Painted to its frame's edge, with nothing to cut out; and who has a body: a face, a light to read, a way he looks. */
const WHOLE = /^(?:bg|card|dayoff)\./;
/** Of those, what fills the screen: a fight's room, and a page between fights. */
const SCENE = /^(?:bg|dayoff)\./;
const SOMEBODY = /^(?:char|person)\./;

/** An enemy who was asked for as a bystander, looking right: he is taken in as the fighter he is, turned round. */
const FIGHTERS: Readonly<Record<string, string>> = { "person.jimmy_zelenko": "char.jimmy_zelenko.idle", "person.the_tollman": "char.the_tollman.idle", "person.judge_birdsall": "char.judge_birdsall.idle" };
/** Painted looking away from whom he fights, though asked for looking at him: turned round. */
const TURNED: ReadonlySet<string> = new Set(["char.man_with_a_bag.idle", "char.hale_1889.idle", "char.hale_1889.attack1", "char.hale_1889.defeat"]);

const args = process.argv.slice(2);
const after = (flag: string): string[] => args.flatMap((a, i) => (args[i - 1] === flag ? [a] : []));
const from = args.find((a, i) => !a.startsWith("--") && !["--again", "--look"].includes(args[i - 1] ?? ""));
const workshop = process.env["WORKSHOP"];
if (from === undefined || workshop === undefined) {
  console.error("usage: WORKSHOP=<folder> node games/four-dollars/art/arrivals.ts <folder of raw paintings> [--again <key>]... [--look <folder>]");
  process.exit(2);
}
// The finishing tool calls python3: the workshop's has what it needs.
process.env["PATH"] = `${join(workshop, "venv/bin")}:${process.env["PATH"]}`;

const run = (cmd: string, a: readonly string[]): string => {
  const r = spawnSync(cmd, a, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`${cmd} ${a[0]} failed (${r.status ?? r.signal})`);
  return r.stdout;
};
const sorted = <T>(o: Readonly<Record<string, T>>): Record<string, T> => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
const save = (file: string, text: string): void => {
  writeFileSync(`${file}.part`, text);
  renameSync(`${file}.part`, file);
};

/** What a picture is, by its key: a list may leave it out. */
const kindOf = (key: string): Kind => (key.startsWith("bg.") ? "bgCase" : (key.split(".")[0] as Kind));
const asks = new Map<string, Ask>(readdirSync(ASKS).filter((f) => f.endsWith(".json")).sort().flatMap((f) => (JSON.parse(readFileSync(join(ASKS, f), "utf8")) as { subjects: Ask[] }).subjects.map((a) => ({ ...a, kind: a.kind ?? kindOf(a.key) })).map((s): [string, Ask] => (FIGHTERS[s.key] === undefined ? [s.key, s] : [FIGHTERS[s.key]!, { ...s, key: FIGHTERS[s.key]!, kind: "char" }]))));
const pool = join(repo, (JSON.parse(readFileSync(join(client, "art/paintings.json"), "utf8")) as { folder: string }).folder);
const ledgerFile = join(pool, "arrived.json");
const ledger: Record<string, string> = existsSync(ledgerFile) ? (JSON.parse(readFileSync(ledgerFile, "utf8")) as Record<string, string>) : {};

/** The raw paintings on hand by key, each with the start of its hash. */
const raw = new Map<string, { readonly file: string; readonly sha: string; readonly turned: boolean }>();
for (const f of readdirSync(from).sort()) {
  const m = /^((?:char|person|bust|bg|card|relic|dayoff)\..+)\.(webp|png)$/.exec(f);
  const key = m === null ? undefined : (FIGHTERS[m[1]!] ?? m[1]!);
  if (key !== undefined && !raw.has(key)) raw.set(key, { file: join(from, f), sha: createHash("sha256").update(readFileSync(join(from, f))).digest("hex").slice(0, 16), turned: m![1] !== key || TURNED.has(key) });
}
const unknown = [...raw.keys()].filter((k) => !asks.has(k));
const again = new Set(after("--again"));
const fresh = [...raw.keys()].filter((k) => asks.has(k) && (ledger[k] !== raw.get(k)!.sha || again.has(k)));
if (unknown.length > 0) console.log(`in no ask list, left alone: ${unknown.join(", ")}`);
/** The rooms' cuts (room-cuts.ts) into the folder's manifest, for the rooms that are still the picture they were read off. */
function cutRooms(): void {
  const file = join(pool, "manifest.json");
  const was = readFileSync(file, "utf8");
  const m = JSON.parse(was) as { backgrounds: Record<string, object> };
  for (const [key, c] of Object.entries(ROOM_CUTS)) {
    const at = key.replace("bg.case.", "bg/case/");
    if (m.backgrounds[at] === undefined) continue;
    if (ledger[key] !== c.raw) console.log(`  !! ${key} was painted again: read its cuts anew (room-cuts.ts)`);
    else m.backgrounds[at] = { ...m.backgrounds[at], ...(c.occluders === undefined ? {} : { occluders: Object.values(c.occluders) }), ...(c.ways === undefined ? {} : { ways: c.ways }) };
  }
  const now = `${JSON.stringify(m, null, 1)}\n`;
  if (now !== was) save(file, now);
}

if (fresh.length === 0) {
  cutRooms();
  console.log(`nothing new: ${raw.size} there, all in`);
  process.exit(0);
}

const personOf = (key: string): string => key.split(".")[1]!;
// A person's poses share one canvas, so with a new one all of his are finished again.
const whole = new Set(fresh.filter((k) => k.startsWith("char.")).map(personOf));
const todo = [...raw.keys()].filter((k) => asks.has(k) && (fresh.includes(k) || (k.startsWith("char.") && whole.has(personOf(k)))));
console.log(`${fresh.length} new of ${raw.size}: ${fresh.join(", ")}`);

const work = tempDir("yard-arrivals-");
try {
  const rawDir = join(work, `raw/${STYLE}`);
  const out = join(work, "out");
  for (const d of [rawDir, join(work, `matte/${STYLE}`), out]) mkdirSync(d, { recursive: true });
  const jobs = todo.map((key) => ({ key, file: raw.get(key)!.file, turned: raw.get(key)!.turned, cut: !WHOLE.test(key), raw: join(rawDir, `${key}.png`), matte: join(work, `matte/${STYLE}`, `${key}.png`), face: FACES[key] ?? null, wipe: WIPES[key] ?? null }));
  save(join(work, "jobs.json"), JSON.stringify(jobs));
  const seen = new Map((JSON.parse(run("python3", [join(here, "arrivals.py"), "open", join(work, "jobs.json"), join(workshop, "models/dw-ll_ucoco_384.onnx")])) as Seen[]).map((s) => [s.key, s]));

  const rows = todo.map((key): FinalsRow => {
    const [kind, id, pose] = key.split(".") as [string, string, string?];
    const k = asks.get(key)!.kind ?? (key.startsWith("bg.case.") ? "bgCase" : kind);
    return { key: key.replaceAll(".", "/"), kind: k, contentId: k === "bgCase" ? key.slice("bg.case.".length) : id, pose: kind === "char" ? (ALONE[key] === undefined ? pose! : "idle") : null, file: key, parent: null, facing: kind === "char" ? "left" : "right" };
  });
  const shareOf = (key: string): number => (TALL[personOf(key)] ?? asks.get(key)?.drawn_height ?? ORDINARY) / ORDINARY;
  const alone = new Map(todo.flatMap((k): [string, string][] => (ALONE[k] === undefined ? [] : [[personOf(k), k]])));
  const height = (key: string) => {
    const one = alone.get(personOf(key));
    return one === undefined ? { share: shareOf(key), why: "the ask list's drawn_height" } : { share: ALONE[one]! / ORDINARY_PX, why: "his one pose's height on its canvas" };
  };
  /**
   * How many times larger than the painter drew it a pose is finished, so that the head is as large as the standing
   * one's: every picture is painted to fill its frame, so whoever sits, lies or lunges comes in another size.
   */
  const sizeOf = (key: string): number | null => {
    if (SIZES[key] !== undefined) return SIZES[key];
    const [idle, pose] = [seen.get(`char.${personOf(key)}.idle`)?.big, seen.get(key)!.big];
    if (idle == null || pose == null || idle[1] < SURE || pose[1] < SURE) return null;
    const k = idle[0] / pose[0];
    return Math.abs(k - 1) < SAME ? 1 : Math.round(k * 100) / 100;
  };
  const poses = todo.filter((k) => k.startsWith("char.") && !k.endsWith(".idle") && ALONE[k] === undefined);
  const unsized = poses.filter((k) => sizeOf(k) === null);
  for (const k of unsized) console.log(`  !! ${k}: no face to size him by: stand him beside his idle and give his size in SIZES (arrivals.ts)`);
  const drawnScale = Object.fromEntries(poses.flatMap((k) => ((sizeOf(k) ?? 1) === 1 ? [] : [[k.replaceAll(".", "/"), { ratio: 1 / sizeOf(k)!, raw: createHash("sha256").update(readFileSync(join(rawDir, `${k}.png`))).digest("hex").slice(0, 12), why: "his head beside the standing one's" }]])));
  const table: FinalsTable = {
    styles: null,
    rows: () => rows,
    finish: (r) => (WHOLE.test(r.file) ? { matte: false, alpha: false, as: { kind: "flat", size: r.kind === "card" ? CARD : ROOM, shape: r.kind !== "card" } } : finishOfKind(r.kind)!),
    background: (r) => r.kind === "bgCase",
    height: (id) => height(`char.${id}.idle`),
    person: (id) => height(`person.${id}`),
    scenes: { ...PLATE_SCENES, ...RAINS },
    aliases: ENEMY_NAMES,
  };
  const manifestFile = join(pool, "manifest.json");
  const was = JSON.parse(readFileSync(manifestFile, "utf8")) as Manifest;
  // A canvas his later poses fit into, and the one he has once he has one: a body baked from his idle lies on it.
  const room = (id: string, tall: number): Room => {
    const c = was.characters[id];
    return c === undefined || !whole.has(id) || ledger[`char.${id}.idle`] === undefined
      ? { left: Math.round(0.55 * tall), right: Math.round(0.5 * tall), above: Math.round(1.1 * tall), below: 4 }
      : { left: c.anchor, right: c.canvas[0] - c.anchor, above: c.baseline, below: c.canvas[1] - c.baseline };
  };
  const feet = Object.fromEntries(todo.flatMap((k) => { const [at, across] = [SITS[k], seen.get(k)!.across]; return at === undefined || across === null ? [] : [[k.replaceAll(".", "/"), across[0] + at * (across[1] - across[0])]]; }));
  const hangs = Object.fromEntries(todo.flatMap((k) => (HANGS[k] === undefined ? [] : [[k.replaceAll(".", "/"), HANGS[k]]])));
  const rep = makeFinals({ table, style: STYLE, from: rawDir, out, room, drawnScale, feet, hangs });
  for (const w of rep.warnings) console.log(`  !! ${w}`);
  const characters = Object.fromEntries(Object.entries(rep.manifest.characters).map(([id, c]) => { const k = alone.get(id); return [id, k === undefined ? c : { ...c, height: Math.round((STAGE.feet - STAGE.head) * shareOf(k) * 10_000) / 10_000, poses: [k.split(".")[2]!] }]; }));

  // A face for everyone who stands: from his idle, or his one painting, unless his portrait itself has come.
  const cuts = todo.flatMap((key) => {
    const face = seen.get(key)!.face;
    const id = personOf(key);
    // Old Tuesday had his portrait before he walked in a painting of his own.
    const portrait = existsSync(join(pool, `bust.${id}.webp`)) && ledger[`char.${id}.idle`] === undefined && ledger[`person.${id}`] === undefined;
    if (!(key.startsWith("person.") || key.endsWith(".idle")) || portrait || raw.has(`bust.${id}`) || (key.startsWith("person.") && raw.has(`char.${id}.idle`))) return [];
    if (face === null) console.log(`  !! ${key}: no face found; give it one in FACES (arrivals.ts)`);
    return face === null ? [] : [{ from: join(work, `matte/${STYLE}`, `${key}.png`), face, to: join(out, `bust.${id}.webp`) }];
  });
  save(join(work, "cuts.json"), JSON.stringify(cuts));
  run("python3", [join(here, "arrivals.py"), "faces", join(work, "cuts.json")]);

  // A scene weighs what the folder's other rooms do.
  const rooms = todo.filter((k) => SCENE.test(k));
  save(join(work, "rooms.json"), JSON.stringify(rooms.map((k) => ({ from: join(rawDir, `${k}.png`), size: ROOM, to: join(out, `${k}.webp`) }))));
  run("python3", [join(here, "arrivals.py"), "rooms", join(work, "rooms.json")]);

  const made = readdirSync(out).filter((f) => /\.(webp|png)$/.test(f)).sort();
  for (const f of made) {
    const stem = f.replace(/\.(webp|png)$/, "");
    rmSync(join(pool, `${stem}.${f.endsWith(".webp") ? "png" : "webp"}`), { force: true });
    writeFileSync(join(pool, f), readFileSync(join(out, f)));
  }
  const canvases = Object.entries(characters).filter(([id, c]) => ledger[`char.${id}.idle`] !== undefined && was.characters[id] !== undefined && String(was.characters[id]!.canvas) !== String(c.canvas));
  for (const [id] of canvases) console.log(`  !! ${id}: his canvas has grown for a new pose, so a body made on the old one is to be baked again`);
  const attributes = join(pool, ".gitattributes");
  const lines = new Set(existsSync(attributes) ? readFileSync(attributes, "utf8").split("\n").filter((l) => l !== "" && !l.startsWith("#")) : []);
  for (const f of made) lines.add(`${f} -filter -diff -merge`);
  save(attributes, `# Paintings that went in as plain files, not through Git LFS (games/four-dollars/art/arrivals.ts writes this list).\n${[...lines].sort().join("\n")}\n`);

  // The relief by which the stage lights a painting, and the reading a body is made from.
  const figures = todo.filter((k) => SOMEBODY.test(k));
  for (const k of figures) rmSync(join(workshop, "raw", `${k}.npz`), { force: true });
  if (figures.length > 0) run("python3", [join(client, "tools/relief/relief.py"), pool, join(workshop, "raw"), join(client, "public/relief"), join(workshop, "models/david_l.onnx"), ...figures]);
  save(join(work, "stood.json"), JSON.stringify(figures.map((key) => ({ key, painting: join(pool, `${key}.webp`), reading: join(workshop, "raw", `${key}.npz`), face: FACES[key] === undefined }))));
  const stood = new Map((JSON.parse(run("python3", [join(here, "arrivals.py"), "stood", join(work, "stood.json"), join(workshop, "models/dw-ll_ucoco_384.onnx")])) as Stood[]).map((l) => [l.key, l]));
  // Where his face is on his finished canvas goes beside its size: the screens hang his words and his name by it.
  const headed = <T extends object>(kind: string, pose: string, of: Readonly<Record<string, T>>) => Object.fromEntries(Object.entries(of).map(([id, c]) => { const head = stood.get(`${kind}.${id}${pose}`)?.head ?? null; return [id, head === null ? c : { ...c, head }]; }));
  save(manifestFile, `${JSON.stringify({ ...was, characters: sorted({ ...was.characters, ...headed("char", ".idle", characters) }), people: sorted({ ...was.people, ...headed("person", "", rep.manifest.people) }), backgrounds: { ...was.backgrounds, ...rep.manifest.backgrounds } }, null, 1)}\n`);

  for (const key of todo) {
    const s = seen.get(key)!;
    const said: string[] = [];
    if (!WHOLE.test(key)) said.push(`${s.pieces} piece${s.pieces === 1 ? "" : "s"}`, s.touches.length === 0 ? "whole" : `!! CUT at the ${s.touches.join(" and ")}`);
    if (SOMEBODY.test(key)) {
      const want = key.startsWith("char.") ? "left" : "right";
      const l = stood.get(key)?.light;
      said.push(s.looks === null ? "no face" : s.looks === want ? `looks ${s.looks}` : `!! looks ${s.looks}, asked ${want}`);
      if (poses.includes(key)) said.push(`x${sizeOf(key) ?? "1 (not sized)"} of his size as painted`);
      if (l !== undefined) said.push(/^above|left/.test(l) ? `light from ${l}` : `!! light from ${l}`);
    }
    console.log(`  ${key}${a.style === undefined ? "" : ` (${a.style})`}: ${said.join(", ") || "in"}`);
  }
  for (const key of todo) ledger[key] = raw.get(key)!.sha;
  save(ledgerFile, `${JSON.stringify(sorted(ledger), null, 1)}\n`);
  cutRooms();
  const [look] = after("--look");
  if (look !== undefined) {
    mkdirSync(look, { recursive: true });
    save(join(work, "sheet.json"), JSON.stringify(made.map((f) => join(pool, f))));
    run("python3", [join(here, "arrivals.py"), "sheet", join(work, "sheet.json"), look]);
  }
  console.log(`${made.length} pictures finished into ${pool.slice(repo.length + 1)}, ${cuts.length} faces cut. Next: pnpm client:art, look, commit.`);
} finally {
  removeDir(work);
}
