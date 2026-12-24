// Takes the painter's pictures into the game: whatever is painted and not in it yet, and nothing else. From yard/:
//
//   node games/last-train/art/take-in.ts [--asks DIR] [--from DIR] [--refuse NAME ...] [--rest FIGURE ...] [--second NAME ...] [--kept DIR] [--sheet FILE] [name ...]
//
// `--asks` is the folder the pictures were asked for from (art-runs/yard-last-train/grown, or a later one, which may ask
// again for what is in the game already): its `rows/*.json` say what each picture is of, and the kit beside them in which
// words. A file that shows the older picture of its name was not painted from the new words, and is refused by itself. `--from` is the folder they were painted into (its `raw/`). A name (`char.auditor`, `card.meltdown`) takes that
// one in again. `--refuse` keeps one out: it was looked at and is to be painted again, and its next painting may go in.
// It needs Playwright's Chromium, and a python3 with Pillow, numpy, scipy and scikit-image.
//
// Pictures go in by the smallest set that may stand in the game (take_in.py `words`): a card's own; its carriage at rest
// with the carriage at work; a foe in all its poses; a fitting; a scene. A set waits until it is painted whole, and what it
// replaces stands until then, with its words. `--rest char.<foe>` takes a foe in by its picture at rest alone, where the
// older painting is of another than the one who comes: its older blow and hit go out with it, and the stage leans the one
// drawing into its blow and back from one (packages/shell/src/stage/rig.ts `STAND_IN_LEAN`) until its own two are painted
// and go in by themselves. `--rest char.car_<card>` does the same for a carriage, whose older picture at work goes out and
// which activates as it stands (client/art.tsx `figureUrl`). `--second NAME` takes in the second take of a picture that was painted twice (`<name>.b.png`),
// and it stays in when the tool is run again, until the picture is named without it. A carriage painted at work alone, whose
// older picture at rest stays (`kept` in its row), needs the painter's own file of that one, to be brought to its size:
// `--kept` is where it lies (the run's own raw/ of the kept style, which Git LFS holds). Each picture goes all the way to
// where the game draws it:
//
// 1. its words into `art/grown.json`, which the art tables read (tables.ts), over those of the picture it replaces;
// 2. cut out, scaled and written as WebP into the kept style's finals (tools/art/finals.ts). A pose the painter drew
//    larger or smaller than the figure's rest is brought to its size: a carriage by its wheels, a figure by what is seen
//    in both (take_in.py `fit`), and a struck machine is laid level where it would jump off its place;
// 3. measured: its box into client/sizes.tsx (sizes.ts), the wheels that turn, the boots that stand on a trolley,
//    every foe's feet and how high a carriage's load and its boards lie into client/rail/stands.json (take_in.py `stands`);
// 4. a carriage's picture at work into style/poses.json, and a foe's way of keeping up with the train into
//    client/rail/foes.json. That row is the hand's from then on; what it says of an older picture goes with it (`rowAfter`),
//    as does where an older card had its middle (client/middles.json) and what it was about (client/subjects.json).
//
// It ends with a sheet of what it took in, each at the size the game draws it, outside the repository: look at it. What was
// taken in is kept in grown.json by the sum of the painter's file, under its folder, so a picture painted again is taken in
// again, and the folders' orders may be run again at any time and in any order (`planOf`). A run that stopped half way is
// run again. Nothing here asks what the game's content holds: a picture may come before its card, and a card before its
// picture.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { removeDir, tempDir } from "../../../packages/tmp/src/index.ts";
import type { DrawnScale } from "../../../tools/art/finals.ts";
import { loadFinalsTable, makeFinals } from "../../../tools/art/finals.ts";
import type { Grown, GrownFigure, Kind, Like, Taken } from "./grown.ts";
import { readGrown, writeGrown } from "./grown.ts";
import { FINAL_DIR, SIZES_FILE, isFigureFinal, measureAll, readSizesFile, sizeFaults, sizesFile } from "./sizes.ts";

const GAME = "last-train";
const HERE = import.meta.dirname;
const PY = join(HERE, "take_in.py");
const POSES_FILE = join(HERE, "../style/poses.json");
const FOES_FILE = join(HERE, "../client/rail/foes.json");
const STANDS_FILE = join(HERE, "../client/rail/stands.json");
/** Where a card's picture has its middle, where that is not the picture's own: [x, y], said by eye (client/art.tsx `middle`). */
const MIDDLES_FILE = join(HERE, "../client/middles.json");
/** What a card's painting is about, by which a ticket hangs it, said by eye too (client/subjects.ts `Subject`). */
const SUBJECTS_FILE = join(HERE, "../client/subjects.json");

/** What goes into the game together: its pictures, a figure's rest first, and the words they are painted from (take_in.py `words`). */
export type Asked = { readonly id: string; readonly kind: Kind; readonly names: readonly string[]; readonly says: object; /** What its second take has otherwise, where one was asked for. */ readonly other?: string; /** Older pictures that go out with it, for it comes without its own of them (`--rest`). */ readonly drops?: readonly string[]; /** A carriage painted at work alone: its older picture at rest, which stays. */ readonly kept?: string };

export type Plan = {
  /** The sets to make now, each whole, since one scale draws a figure's poses. */
  readonly make: readonly Asked[];
  /** Painted, but not to be shown yet, and why. */
  readonly waits: readonly { readonly names: readonly string[]; readonly why: string }[];
  /** Asked for and not painted. */
  readonly missing: readonly string[];
  /** In the game from a folder asked in later, and left alone. */
  readonly later: readonly string[];
  /** Painted, and asked for by no row. */
  readonly strays: readonly string[];
};

/** What the game has: the files taken in, by folder, and those refused; and whether a picture stands among the finals. */
export type Has = { readonly taken: Taken; readonly refused: Readonly<Record<string, string>>; readonly made: (name: string) => boolean };

/** Whether a name on the command line means this picture: its own, or its figure's. */
const means = (said: string, name: string): boolean => name === said || name.startsWith(`${said}.`);

/**
 * What a run does for `folder`. `painted`: each picture there is, with its sum; `again`: names to take in whatever was
 * taken or refused; `alone`: foes and carriages to take in by their rest alone while their other pictures are not painted.
 */
export function planOf(folder: string, asked: readonly Asked[], painted: ReadonlyMap<string, string>, has: Has, again: readonly string[] = [], alone: readonly string[] = []): Plan {
  const make: Asked[] = [];
  const waits: { names: readonly string[]; why: string }[] = [];
  const missing: string[] = [];
  const later: string[] = [];
  const own = has.taken[folder] ?? {};
  const folders = Object.keys(has.taken);
  const since = new Set(folders.includes(folder) ? folders.slice(folders.indexOf(folder) + 1).flatMap((f) => Object.keys(has.taken[f]!)) : []);
  for (const a of asked) {
    if (a.names.some((n) => since.has(n))) {
      later.push(...a.names);
      continue;
    }
    const named = (n: string): boolean => again.some((x) => means(x, n));
    const refused = a.names.filter((n) => painted.has(n) && painted.get(n) === has.refused[n] && !named(n));
    const lacks = a.names.filter((n) => !painted.has(n));
    const there = a.names.filter((n) => !lacks.includes(n) && !refused.includes(n));
    const fresh = there.filter((n) => own[n] !== painted.get(n) || !has.made(n) || named(n));
    if (lacks.length + refused.length === 0) {
      if (fresh.length > 0) make.push(a);
    } else if (restsAlone(a, alone) && there.includes(a.names[0]!)) {
      make.push({ ...a, names: [a.names[0]!], drops: a.names.slice(1) });
    } else if (fresh.length + refused.length > 0) {
      waits.push({ names: [...fresh, ...refused], why: [...(refused.length > 0 ? [`${refused.join(", ")} was refused and is not painted again`] : []), ...(lacks.length > 0 ? [`${lacks.join(", ")} not painted`] : [])].join("; ") });
    } else if (a.names.some((n) => own[n] === undefined || !has.made(n))) missing.push(...lacks);
  }
  const known = new Set(asked.flatMap((a) => a.names));
  return { make, waits, missing, later, strays: [...painted.keys()].filter((n) => !known.has(n)).sort() };
}

/** The painter's files of one folder by the picture each may go in as, with its sum: a second take, `<name>.b`, in the place
 *  of the first where it is asked for (`second`), or where it is what the game has and the picture is not named `again`. */
export function takesOf(sums: ReadonlyMap<string, string>, own: Readonly<Record<string, string>>, second: readonly string[], again: readonly string[] = []): ReadonlyMap<string, { readonly file: string; readonly sum: string }> {
  const out = new Map<string, { file: string; sum: string }>();
  for (const [file, sum] of sums) if (!file.endsWith(".b")) out.set(file, { file, sum });
  for (const [file, sum] of sums) {
    const name = file.slice(0, -2);
    if (file.endsWith(".b") && (second.includes(name) || (own[name] === sum && !again.some((x) => means(x, name))))) out.set(name, { file, sum });
  }
  return out;
}

/** What is asked for in the words it was painted from: a second take's with what it has otherwise. */
export const inTake = (a: Asked, second: boolean): Asked => {
  if (!second || a.other === undefined) return a;
  const part = a.kind === "panels" ? "scene" : "card";
  return { ...a, says: { ...a.says, [part]: `${(a.says as Readonly<Record<string, string>>)[part]} This is a second take, which has one thing otherwise: ${a.other}` } };
};

/** Whether the run was told to take this foe or carriage in by its rest alone. */
const restsAlone = (a: Asked, alone: readonly string[]): boolean => a.names.length > 1 && alone.some((x) => a.names[0] === `${x}.idle`);

/** Those of `asked` that may turn out to be the picture that stands: painted, not taken in yet, and asked for in other words.
 *  A run that stopped half way has written the new words already, and what stands may be its own work. */
export function toCompare(folder: string, asked: readonly Asked[], painted: ReadonlyMap<string, string>, was: Omit<Grown, "//">, made: (name: string) => boolean): readonly string[] {
  const own = was.taken[folder] ?? {};
  return asked.flatMap((a) => {
    const stood = (was[a.kind] as Readonly<Record<string, object>>)[a.id] as Readonly<Record<string, unknown>> | undefined;
    if (stood !== undefined && Object.entries(a.says).every(([k, v]) => isDeepStrictEqual(stood[k], v))) return [];
    return a.names.filter((n) => painted.has(n) && own[n] !== painted.get(n) && made(n));
  });
}

/** What grown.json says once the sets `made` are in: their words in the place of what stood there, and their sums under `folder` alone. */
export function grownAfter(was: Omit<Grown, "//">, folder: string, made: readonly Asked[], painted: ReadonlyMap<string, string>): Omit<Grown, "//"> {
  const names = new Set(made.flatMap((a) => a.names));
  const drops = new Set(made.flatMap((a) => a.drops ?? []));
  const without = (sums: Readonly<Record<string, string>>): Record<string, string> => Object.fromEntries(Object.entries(sums).filter(([n]) => !names.has(n) && !drops.has(n)));
  const taken = Object.fromEntries(Object.entries(was.taken).map(([f, sums]) => [f, without(sums)]));
  const words: Record<Kind, Record<string, object>> = { cards: { ...was.cards }, foes: { ...was.foes }, riders: { ...was.riders }, fittings: { ...was.fittings }, panels: { ...was.panels } };
  for (const { id, kind, says } of made) {
    // A card's picture and its carriage go in apart, so each leaves the other's words. A new carriage is wholly in its paint.
    words[kind][id] = kind !== "cards" ? says : { ...words.cards[id], ...("car" in says ? { coat: undefined } : {}), ...says };
  }
  const sums = Object.fromEntries([...names].map((n) => [n, painted.get(n)!]));
  return { ...(words as unknown as Omit<Grown, "//">), taken: names.size === 0 ? taken : { ...taken, [folder]: { ...taken[folder], ...sums } }, refused: without(was.refused) };
}

/** The start of a file's sha256. */
const sumOf = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 12);

function python(args: readonly string[]): string {
  const r = spawnSync("python3", [PY, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`take_in.py ${args[0]} failed (exit ${r.status ?? r.signal})`);
  return r.stdout;
}

/** Those of `names` whose painter's file shows what their final shows. */
function sameAs(names: readonly string[], fileOf: (name: string) => string): readonly string[] {
  if (names.length === 0) return [];
  const same = JSON.parse(python(["same", JSON.stringify(names.map((n) => [n, fileOf(n), join(FINAL_DIR, `${n}.webp`)]))])) as readonly string[];
  if (same.length > 0) console.log(`refused, the older picture under a new name (${same.length}): ${same.join(", ")}`);
  return same;
}

type Lie = { readonly ratio: number; readonly turn: number; readonly inliers: number; readonly range: readonly [number, number]; readonly off: number };
type Fit = { readonly id: string; readonly poses: Readonly<Record<string, Lie | null>> };

/** Fewer matches than this say nothing of a figure's size, and a pose this near its rest's is left as drawn. */
const SEEN = 20;
const NEAR = 0.02;
/** A struck machine thrown back so far that its body would be drawn this share of its height off its place is laid level. */
const OFF = 0.2;

/** How the painter drew the poses that are not at rest: how large against the rest, and how they stand. */
type Drawn = { readonly scales: Record<string, DrawnScale>; readonly level: Record<string, number>; readonly stretch: Record<string, number>; readonly notes: readonly string[] };

/** As foes.json says, or as measured where the measure is sure. */
function drawnAs(names: readonly string[], from: string, sums: ReadonlyMap<string, string>, foes: Readonly<Record<string, Foe>>, work: string): Drawn {
  const figures = names.filter((n) => n.startsWith("char.") && n.endsWith(".idle")).map((n) => n.split(".")[1]!);
  const jobs = figures.flatMap((id) => {
    const poses = names.filter((n) => n.startsWith(`char.${id}.`) && !n.endsWith(".idle")).map((n) => [n.split(".")[2]!, join(from, `${n}.png`)]);
    return poses.length === 0 ? [] : [{ id, wheels: id.startsWith("car_"), idle: join(from, `char.${id}.idle.png`), poses: Object.fromEntries(poses) as Record<string, string> }];
  });
  const file = join(work, "fit.json");
  writeFileSync(file, JSON.stringify(jobs));
  const scales: Record<string, DrawnScale> = {};
  const level: Record<string, number> = {};
  const stretch: Record<string, number> = {};
  const notes: string[] = [];
  const read = jobs.length === 0 ? [] : python(["fit", file]).trim().split("\n").map((l) => JSON.parse(l) as Fit);
  for (const { id, poses } of read)
    for (const [pose, lie] of Object.entries(poses)) {
      const name = `char.${id}.${pose}`;
      const foe = foes[id];
      const drawn = (ratio: number, why: string): void => void (scales[`char/${id}/${pose}`] = { ratio, raw: sums.get(name)!, why });
      if (id.startsWith("car_")) {
        if (lie === null) notes.push(`${name}: its wheels are not clear, so its size was not measured`);
        else if (Math.abs(lie.ratio - 1) > 0.003) drawn(lie.ratio, "by its wheels");
        continue;
      }
      const sure = lie !== null && lie.inliers >= SEEN && lie.range[1] - lie.range[0] <= 0.06;
      const said = foe?.drawn?.[pose];
      if (said !== undefined) drawn(said, "by eye, in foes.json");
      else if (!sure) notes.push(`${name}: its size is not sure (${lie === null ? "too little of it is as at rest" : `${lie.ratio} of its rest's, by ${lie.inliers} points`}), left as drawn: look, and say it in foes.json (\`drawn\`)`);
      else if (Math.abs(lie.ratio - 1) > NEAR) drawn(lie.ratio, `by ${lie.inliers} points seen in both`);
      const turn = foe?.level?.[pose] ?? (sure && foe?.gait === "wheels" && pose === "hit" && Math.abs(lie.off) > OFF ? lie.turn : 0);
      if (turn !== 0) level[name] = turn;
      // A dog's leap at a car is also its stride at its longest (ride.ts), and its body stays where it is as it runs.
      if (foe?.gait === "paws" && pose === "attack") {
        if (sure) stretch[id] = -lie.off;
        else notes.push(`${name}: how far it lies from its rest is not sure: set \`stretch\` in foes.json so that its body stays in its place as it runs`);
      }
    }
  return { scales, level, stretch, notes };
}

async function main(argv: readonly string[]): Promise<number> {
  const { values, positionals } = parseArgs({ args: [...argv], allowPositionals: true, options: { asks: { type: "string" }, from: { type: "string" }, refuse: { type: "string", multiple: true, default: [] }, rest: { type: "string", multiple: true, default: [] }, second: { type: "string", multiple: true, default: [] }, kept: { type: "string" }, sheet: { type: "string" }, j: { type: "string", default: "4" } } });
  const m = readManifest(GAME);
  const asks = resolve(values.asks ?? join(m.root, m.art!.run!, "grown"));
  const from = resolve(values.from ?? join(asks, "raw"));
  const folder = basename(asks);
  for (const [what, dir] of [["rows", join(asks, "rows")], ["pictures", from]] as const)
    if (!existsSync(dir)) {
      console.error(`no ${what} at ${dir}`);
      return 2;
    }

  const { "//": _, ...read } = readGrown();
  const files = new Map(readdirSync(from).filter((f) => f.endsWith(".png")).map((f) => [f.slice(0, -4), sumOf(join(from, f))]));
  const takes = takesOf(files, read.taken[folder] ?? {}, values.second, positionals);
  const painted = new Map([...takes].map(([n, t]) => [n, t.sum]));
  const fileOf = (n: string): string => join(from, `${takes.get(n)!.file}.png`);
  const asked = (JSON.parse(python(["words", asks])) as readonly Asked[]).map((a) => inTake(a, takes.get(a.names[0]!)?.file === `${a.names[0]!}.b`));
  const unknown = [...positionals.filter((x) => !asked.some((a) => a.names.some((n) => means(x, n)))), ...values.refuse.filter((x) => !painted.has(x)), ...values.second.filter((x) => !files.has(`${x}.b`)), ...values.rest.filter((x) => !painted.has(`${x}.idle`) || !asked.some((a) => restsAlone(a, [x])))];
  if (unknown.length > 0) {
    console.error(`no such picture: ${unknown.join(", ")}`);
    return 2;
  }
  const made = (n: string): boolean => existsSync(join(FINAL_DIR, `${n}.webp`));
  const same = sameAs(toCompare(folder, asked, painted, read, made).filter((n) => read.refused[n] !== painted.get(n) && !positionals.some((x) => means(x, n))), fileOf);
  const was = { ...read, refused: { ...read.refused, ...Object.fromEntries([...values.refuse, ...same].map((n) => [n, painted.get(n)!])) } };
  const plan = planOf(folder, asked, painted, { ...was, made }, positionals, values.rest);
  const names = plan.make.flatMap((a) => a.names);
  const kept = plan.make.flatMap((a) => a.kept ?? []);
  const keptIn = resolve(values.kept ?? join(m.root, m.art!.run!, "raw", m.art!.style!));
  const lacking = kept.filter((n) => !existsSync(join(keptIn, `${n}.png`)));
  if (lacking.length > 0) {
    console.error(`painted at work beside a rest that stays, whose own file is not in ${keptIn}: ${lacking.join(", ")}`);
    return 2;
  }
  const drops = plan.make.flatMap((a) => (a.drops ?? []).filter(made));
  const next = grownAfter(was, folder, plan.make, painted);
  const foes = JSON.parse(readFileSync(FOES_FILE, "utf8")) as Record<string, Foe>;
  const notes: string[] = [];
  for (const a of plan.make)
    if (a.kind === "foes") {
      const old = foes[a.id];
      const own = was.taken[folder] ?? {};
      foes[a.id] = rowAfter(old, (a.says as GrownFigure).like, !a.names.some((n) => n in own), a.names.filter((n) => own[n] !== painted.get(n)).map((n) => n.split(".")[2]!));
      if (old !== undefined && spaced(old) !== spaced(foes[a.id])) notes.push(`char.${a.id}: foes.json said ${spaced(old)} of its older picture, and says now ${spaced(foes[a.id])}`);
    }
  // What was said by eye of an older painting goes with it.
  const still = (n: string): boolean => !names.includes(n) || was.taken[folder]?.[n] === painted.get(n);
  const said = (file: string, name: (key: string) => string): Record<string, unknown> => Object.fromEntries(Object.entries(JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>).filter(([key]) => still(name(key))));
  const middles = said(MIDDLES_FILE, (n) => n);
  const subjects = said(SUBJECTS_FILE, (id) => `card.${id}`);
  const unsaid = names.filter((n) => n.startsWith("card.") && subjects[n.slice("card.".length)] === undefined);
  if (unsaid.length > 0) notes.push(`say by eye what these are about, in client/subjects.json: ${unsaid.join(", ")}`);
  const work = tempDir("last-train-take-in-");
  try {
    if (names.length > 0) {
      const only = join(work, "new");
      const out = join(work, "finals");
      mkdirSync(only);
      for (const n of names) symlinkSync(fileOf(n), join(only, `${n}.png`));
      for (const n of kept) symlinkSync(join(keptIn, `${n}.png`), join(only, `${n}.png`));
      const drawn = drawnAs([...kept, ...names], only, painted, foes, work);
      const scales = { ...drawn.scales };
      for (const [id, stretch] of Object.entries(drawn.stretch)) foes[id] = { ...foes[id]!, stretch };
      const lays = names.flatMap((n) => {
        const [kind, id] = n.split(".");
        const round = kind === "char" && foes[id!]?.round === true;
        const cut = kind === "char" ? (foes[id!]?.cut?.[n.split(".")[2]!] ?? []) : [];
        return round || cut.length > 0 || drawn.level[n] !== undefined ? [{ from: fileOf(n), to: join(only, `${n}.png`), degrees: -(drawn.level[n] ?? 0), round, cut }] : [];
      });
      if (lays.length > 0) {
        for (const l of lays) unlinkSync(l.to);
        writeFileSync(join(work, "lay.json"), JSON.stringify(lays));
        python(["lay", join(work, "lay.json")]);
        for (const l of lays) {
          // A scale is told by the sum of the picture it is of, and this is another now.
          const key = basename(l.to, ".png").replaceAll(".", "/");
          if (scales[key] !== undefined) scales[key] = { ...scales[key], raw: sumOf(l.to) };
        }
      }
      notes.push(
        ...drawn.notes,
        ...Object.entries(drawn.scales).map(([k, s]) => `${k.replaceAll("/", ".")}: drawn ${s.ratio} times as large as its rest (${s.why}), brought to its size`),
        ...Object.entries(drawn.level).map(([n, turn]) => `${n}: thrown back ${turn} degrees, laid level so that it stays in its place`),
      );
      // The art tables read the new words, so these go before the finals; they go back if none come of it.
      writeGrown({ ...next, taken: was.taken });
      try {
        const { table } = await loadFinalsTable(m);
        const rep = makeFinals({ table, style: m.art!.style!, from: only, out, j: Number(values.j), drawnScale: scales });
        // Every card is painted wider than the catalog's shape, and the game's frame takes its middle.
        notes.push(...rep.warnings.filter((w) => !w.includes("not the catalog's")));
        const got = new Set(rep.written.map((w) => w.file));
        const none = [...kept, ...names].filter((n) => !got.has(`${n}.webp`));
        if (none.length > 0) throw new Error(`no WebP was made of ${none.join(", ")}`);
      } catch (e) {
        writeGrown(was);
        throw e;
      }
      // The one that stays too: all poses of a figure stand on one canvas, and the new one may need a larger.
      for (const n of [...kept, ...names]) {
        const to = join(FINAL_DIR, `${n}.webp`);
        // Never written over: another checkout may share the older file by a link.
        rmSync(to, { force: true });
        copyFileSync(join(out, `${n}.webp`), to);
      }
      for (const n of drops) rmSync(join(FINAL_DIR, `${n}.webp`), { force: true });
    }

    // The boxes of what is new, and of whatever a run that stopped left without one.
    const sizes = Object.fromEntries(Object.entries(readSizesFile(readFileSync(SIZES_FILE, "utf8"))).filter(([n]) => !drops.includes(n)));
    const unmeasured = [...new Set([...[...kept, ...names].filter((n) => isFigureFinal(`${n}.webp`)), ...sizeFaults(sizes).map((f) => f.split(":")[0]!)])].sort();
    if (unmeasured.length > 0) writeFileSync(SIZES_FILE, sizesFile({ ...sizes, ...(await measureAll(FINAL_DIR, unmeasured)) }));

    const poses = JSON.parse(readFileSync(POSES_FILE, "utf8")) as { pieces: Record<string, readonly string[]> };
    const { "*": every, ...pieces } = poses.pieces;
    for (const id of Object.keys(next.cards)) if (made(`char.car_${id}.attack`)) pieces[id] ??= ["char.car_{id}.attack"];
    writeFileSync(POSES_FILE, posesFile({ ...poses, pieces: { "*": every!, ...Object.fromEntries(Object.entries(pieces).sort(([a], [b]) => (a < b ? -1 : 1))) } }));

    writeFileSync(FOES_FILE, rowsFile(foes));
    writeFileSync(MIDDLES_FILE, rowsFile(middles));
    writeFileSync(SUBJECTS_FILE, rowsFile(subjects));
    const figures = [...new Set(names.filter((n) => n.startsWith("char.")).map((n) => n.split(".")[1]!))];
    for (const line of python(["stands", FINAL_DIR, FOES_FILE, STANDS_FILE, "--only", ...figures]).split("\n")) if (line !== "") notes.push(line);

    // Last, so a run that stopped before here does it all again.
    writeGrown(next);
    if (names.length > 0) {
      const sheet = resolve(values.sheet ?? join(tmpdir(), "last-train-take-in", `${folder}-${new Date().toISOString().slice(5, 16).replaceAll(/\D/g, "")}.png`));
      mkdirSync(dirname(sheet), { recursive: true });
      writeFileSync(join(work, "sheet.json"), JSON.stringify({ finals: FINAL_DIR, stands: STANDS_FILE, sizes: AT, middles, names: plan.make.flatMap((a) => [...(a.kept === undefined ? [] : [a.kept]), ...a.names]) }));
      notes.push(`look at them all: ${python(["sheet", join(work, "sheet.json"), sheet]).trim().split("\n").join(" ")}`);
    }
  } finally {
    removeDir(work);
  }

  const list = (what: string, of: readonly string[]): void => {
    if (of.length > 0) console.log(`${what} (${of.length}): ${of.join(", ")}`);
  };
  list("taken in now", names);
  list("gone out, for their figures come without their own yet: take them out of git too", drops);
  for (const n of notes) console.log(`  ${n}`);
  for (const line of renamed(asks, plan.make.map((a) => a.id))) console.log(`  ITS NAMES CHANGE WITH IT, in the same commit: ${line}`);
  for (const w of plan.waits) console.log(`waits: ${w.names.join(", ")} (${w.why})`);
  list("asked for by no row", plan.strays);
  // A figure of which nothing is painted by its name alone.
  const by = (start: RegExp): readonly string[] => [...new Set(plan.missing.flatMap((n) => (start.test(n) ? [n.replace(start, "").split(".")[0]!] : [])))];
  list("not painted yet, cards", by(/^card\./));
  list("not painted yet, carriages", by(/^char\.car_/));
  list("not painted yet, foes and riders", by(/^char\.(?!car_)/));
  list("not painted yet, fittings", by(/^relic\./));
  list("not painted yet, scenes", by(/^panel\./));
  if (plan.later.length > 0) console.log(`${plan.later.length} are in the game from a later folder, and stay`);
  console.log(`${Object.keys(next.taken[folder] ?? {}).length} of the ${asked.flatMap((a) => a.names).length} pictures asked for in ${folder} are in the game`);
  return 0;
}

/** Where a thing's names change with its picture: its line in the table of the folder's README ("What changes with its picture"). */
function renamed(asks: string, ids: readonly string[]): readonly string[] {
  const file = join(asks, "README.md");
  return !existsSync(file) ? [] : readFileSync(file, "utf8").split("\n").filter((l) => ids.includes(/^\| `(\w+)` \|/.exec(l)?.[1] ?? ""));
}

/** How large the sheet draws them, in px: a fight in a window of 1728 by 934 (client/layout.tsx `ENGINE_MOST`, `CAR` and `FOE`), a card's picture in each shape of frame, and a fitting in the run's bar. */
const AT = {
  engine: 0.2 * 934,
  car: 0.42,
  foe: 0.245 * 934,
  // The frame of most cards; of a long card in the hand; of a short one in a reward; and of one held up on a phone.
  cards: [[124, 61], [158, 34], [208, 160], [36, 54]],
  fitting: 40,
} as const;

/**
 * A foe's row in client/rail/foes.json, whose other parts ride.ts reads. By eye, where the measure is not sure: `drawn`,
 * how large a pose of it was painted against its rest, and `level`, by how many degrees one is thrown back, clockwise, to
 * be laid level again (0: it stays as painted). `round`: painted facing left, as all are, and turned round to face the
 * train, since it stands on the line ahead of it; "painted": the painter had turned it already. `cut`: what is cut out of a pose, outlined in the painting's own px: a thing
 * that flies on its own, which the game draws, or one that would stand by itself on the page. `hat`: what it wears,
 * outlined in its rest's px. A change here is taken in by naming the foe: `take-in.ts char.<id>`.
 */
export type Foe = {
  readonly gait?: string;
  readonly rails?: true;
  readonly round?: true | "painted";
  readonly rig?: string;
  readonly strikes?: "right";
  readonly burst?: true;
  readonly star?: true;
  readonly foot?: number | Readonly<Record<string, number>>;
  readonly back?: number;
  readonly lies?: Readonly<Record<string, number>>;
  readonly throws?: string;
  readonly stretch?: number;
  readonly wheels?: Readonly<Record<string, unknown>>;
  readonly drawn?: Readonly<Record<string, number>>;
  readonly level?: Readonly<Record<string, number>>;
  readonly cut?: Readonly<Record<string, readonly (readonly (readonly [number, number])[])[]>>;
  readonly hat?: Readonly<Record<string, unknown>>;
};

/** How a new foe keeps up with the train, by what it was painted beside, until the hand says otherwise. */
const KEEPS_UP: Readonly<Record<Like, Foe>> = {
  machine: { gait: "wheels" },
  train: { gait: "wheels", rails: true },
  imp: { gait: "trolley" },
  devil: { gait: "trolley" },
  horseman: { gait: "hooves" },
  animal: { gait: "paws" },
  cow: { gait: "legs" },
  cows: { gait: "hooves" },
};

/**
 * A foe's row once its pictures are new. `other`: they take the place of another figure's, or of an older painting of it:
 * all that was drawn or measured by hand on that one goes, and the foe goes on as it did and strikes with what it did,
 * but on wheels and rails of its own where it is painted as a train. Else `poses` were painted again, and only what was
 * measured on them goes: all of it with the rest, which the others are measured against.
 */
export function rowAfter(row: Foe | undefined, like: Like, other: boolean, poses: readonly string[]): Foe {
  if (row === undefined) return KEEPS_UP[like];
  if (other) return { ...(like === "train" ? KEEPS_UP.train : { ...(row.gait === undefined ? {} : { gait: row.gait }), ...(row.rails === true ? { rails: true } : {}) }), ...(row.round === undefined ? {} : { round: row.round }), ...(row.throws !== undefined ? { throws: row.throws } : {}) };
  const gone = (pose: string): boolean => poses.includes("idle") || poses.includes(pose);
  const left = Object.entries(row).flatMap(([part, v]) => {
    if (part === "stretch" || part === "strikes" || part === "burst" || part === "star" || (part === "foot" && typeof v === "number")) return gone("attack") ? [] : [[part, v]];
    if (part === "back") return gone("hit") ? [] : [[part, v]];
    if (part === "hat") return gone("idle") ? [] : [[part, v]];
    if (part !== "drawn" && part !== "level" && part !== "lies" && part !== "foot" && part !== "wheels" && part !== "cut") return [[part, v]];
    const stay = Object.entries(v as object).filter(([pose]) => !gone(pose));
    return stay.length === 0 ? [] : [[part, Object.fromEntries(stay)]];
  });
  return Object.fromEntries(left) as Foe;
}

/** One row a line, so a change to one reads as one. */
const rowsFile = (rows: Readonly<Record<string, unknown>>): string =>
  `{\n${Object.keys(rows).sort().map((k) => `  ${JSON.stringify(k)}: ${spaced(rows[k])}`).join(",\n")}\n}\n`;
const spaced = (v: unknown): string => (typeof v === "object" && v !== null && !Array.isArray(v) ? `{ ${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${spaced(x)}`).join(", ")} }` : Array.isArray(v) ? `[${v.map(spaced).join(", ")}]` : JSON.stringify(v));

/** style/poses.json as it is laid out: its parts one a line, a card's pieces one a line. */
function posesFile(p: Readonly<Record<string, unknown>> & { readonly pieces: Readonly<Record<string, unknown>> }): string {
  const nested = (v: unknown): string => (typeof v === "object" && v !== null && !Array.isArray(v) && Object.keys(v).length > 0 ? `{\n${Object.entries(v).map(([k, x]) => `    ${JSON.stringify(k)}: ${spaced(x)}`).join(",\n")}\n  }` : JSON.stringify(v, null, 1).replace(/\n */g, " ").replace(/^\[ | \]$/g, (s) => s.trim()));
  return `{\n${Object.entries(p).map(([k, v]) => `  ${JSON.stringify(k)}: ${nested(v)}`).join(",\n")}\n}\n`;
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
