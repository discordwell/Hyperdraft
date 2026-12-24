// Takes the painter's pictures into the game: whatever is painted and not in it yet, by name, and nothing else. From yard/:
//
//   node games/last-train/art/take-in.ts [--asks DIR] [--from DIR] [name ...]
//
// `--asks` is the folder the pictures were asked for from (art-runs/yard-last-train/grown): its `rows/*.json` say what each
// picture is of, and the kit beside them in which words. `--from` is the folder they were painted into (its `raw/`). A name
// (`char.auditor`, `card.meltdown`) takes that one in again. It needs Playwright's Chromium, and a python3 with Pillow,
// numpy, scipy and scikit-image.
//
// Each picture goes, by its row, all the way to where the game draws it:
//
// 1. its words into `art/grown.json`, which the art tables read (tables.ts): every row's, painted or not;
// 2. cut out, scaled and written as WebP into the kept style's finals (tools/art/finals.ts). A pose the painter drew
//    larger or smaller than the figure's rest is brought to its size: a carriage by its wheels, a figure by what is seen
//    in both (take_in.py `fit`), and a struck machine is laid level where it would jump off its place;
// 3. measured: its box into client/sizes.tsx (sizes.ts), the wheels that turn and the boots that stand on a trolley into
//    client/rail/stands.json (take_in.py `stands`);
// 4. a carriage's picture at work into style/poses.json, and a new foe's way of keeping up with the train into
//    client/rail/foes.json, which is then the hand's: a row that stands there is left alone.
//
// What was taken in is kept in grown.json by the sum of the painter's file, so a picture painted again is taken in again.
// A run that stopped half way is run again. A figure that has older pictures of another under its name (`again` in its row)
// waits until all of its own are painted, or it would change its shape as it strikes. Nothing here asks what the game's
// content holds: a picture may come before its card, and a card before its picture.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { removeDir, tempDir } from "../../../packages/tmp/src/index.ts";
import type { DrawnScale } from "../../../tools/art/finals.ts";
import { loadFinalsTable, makeFinals } from "../../../tools/art/finals.ts";
import type { Grown } from "./grown.ts";
import { GROWN_FILE, readGrown } from "./grown.ts";
import { FINAL_DIR, SIZES_FILE, measureAll, readSizesFile, sizeFaults, sizesFile } from "./sizes.ts";

const GAME = "last-train";
const HERE = import.meta.dirname;
const PY = join(HERE, "take_in.py");
const POSES_FILE = join(HERE, "../style/poses.json");
const FOES_FILE = join(HERE, "../client/rail/foes.json");
const STANDS_FILE = join(HERE, "../client/rail/stands.json");

/** The pictures one row gives, by what they show: a card's own, and every pose of a figure. */
export type Asked = {
  readonly id: string;
  readonly kind: "cards" | "foes" | "riders" | "fittings";
  /** Its pictures that go in together: one that is new takes the others with it, as a figure's poses share one scale. */
  readonly sets: readonly (readonly string[])[];
  /** It has older pictures under its name, so none goes in until all are there. */
  readonly whole: boolean;
};

export function askedFor(g: Pick<Grown, "cards" | "foes" | "riders" | "fittings">): readonly Asked[] {
  return [
    ...Object.keys(g.cards).map((id): Asked => ({ id, kind: "cards", sets: [[`card.${id}`], [`char.car_${id}.idle`, `char.car_${id}.attack`]], whole: false })),
    ...Object.entries(g.foes).map(([id, f]): Asked => ({ id, kind: "foes", sets: [Object.keys(f.poses).map((p) => `char.${id}.${p}`)], whole: f.again === true })),
    ...Object.keys(g.riders).map((id): Asked => ({ id, kind: "riders", sets: [[`char.${id}.idle`]], whole: false })),
    ...Object.keys(g.fittings).map((id): Asked => ({ id, kind: "fittings", sets: [[`relic.${id}`]], whole: false })),
  ];
}

export type Plan = {
  /** The pictures to make now, a figure's with every pose it has. */
  readonly make: readonly string[];
  /** Painted, but not to be shown yet, and why. */
  readonly waits: readonly { readonly name: string; readonly why: string }[];
  /** Asked for and not painted. */
  readonly missing: readonly string[];
  /** Painted, and asked for by no row. */
  readonly strays: readonly string[];
};

/**
 * What a run does. `painted`: each picture there is, with its sum; `taken`: the sums of those in the game; `made`: whether
 * a picture stands among the finals; `again`: names to take in whatever was taken (a figure's or a picture's).
 */
export function planOf(asked: readonly Asked[], painted: ReadonlyMap<string, string>, taken: Readonly<Record<string, string>>, made: (name: string) => boolean, again: readonly string[] = []): Plan {
  const make: string[] = [];
  const waits: { name: string; why: string }[] = [];
  const missing: string[] = [];
  const known = new Set<string>();
  for (const a of asked)
    for (const set of a.sets) {
      for (const n of set) known.add(n);
      const there = set.filter((n) => painted.has(n));
      missing.push(...set.filter((n) => !painted.has(n) && (taken[n] === undefined || !made(n))));
      const fresh = there.filter((n) => taken[n] !== painted.get(n) || !made(n) || again.some((x) => n === x || n.startsWith(`${x}.`)));
      if (fresh.length === 0) continue;
      const idle = set.find((n) => n.endsWith(".idle"));
      if (idle !== undefined && !painted.has(idle)) waits.push(...fresh.map((name) => ({ name, why: "no picture at rest, which sets its size" })));
      else if (a.whole && there.length < set.length) waits.push(...fresh.map((name) => ({ name, why: `its other poses are an older figure's until ${set.filter((n) => !painted.has(n)).join(", ")} is painted` })));
      else make.push(...there);
    }
  return { make, waits, missing, strays: [...painted.keys()].filter((n) => !known.has(n)).sort() };
}

/** The start of a file's sha256. */
const sumOf = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 12);

function python(args: readonly string[]): string {
  const r = spawnSync("python3", [PY, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`take_in.py ${args[0]} failed (exit ${r.status ?? r.signal})`);
  return r.stdout;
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

const json = (v: unknown): string => `${JSON.stringify(v, null, 1)}\n`;

async function main(argv: readonly string[]): Promise<number> {
  const { values, positionals } = parseArgs({ args: [...argv], allowPositionals: true, options: { asks: { type: "string" }, from: { type: "string" }, j: { type: "string", default: "4" } } });
  const m = readManifest(GAME);
  const asks = resolve(values.asks ?? join(m.root, m.art!.run!, "grown"));
  const from = resolve(values.from ?? join(asks, "raw"));
  for (const [what, dir] of [["rows", join(asks, "rows")], ["pictures", from]] as const)
    if (!existsSync(dir)) {
      console.error(`no ${what} at ${dir}`);
      return 2;
    }

  const was = readGrown();
  const words = JSON.parse(python(["words", asks])) as Omit<Grown, "//" | "taken">;
  const grown = { "//": was["//"], ...words, taken: { ...was.taken } as Record<string, string> };
  const keep = (): void => writeFileSync(GROWN_FILE, json({ ...grown, taken: Object.fromEntries(Object.entries(grown.taken).sort(([a], [b]) => (a < b ? -1 : 1))) }));
  // The words go first: the finals are laid out by the art tables, which read them.
  keep();

  const painted = new Map(readdirSync(from).filter((f) => f.endsWith(".png")).map((f) => [f.slice(0, -4), sumOf(join(from, f))]));
  const plan = planOf(askedFor(grown), painted, was.taken, (n) => existsSync(join(FINAL_DIR, `${n}.webp`)), positionals);
  const foes = JSON.parse(readFileSync(FOES_FILE, "utf8")) as Record<string, Foe>;
  const notes: string[] = [];
  const work = tempDir("last-train-take-in-");
  try {
    if (plan.make.length > 0) {
      const only = join(work, "new");
      const out = join(work, "finals");
      mkdirSync(only);
      for (const n of plan.make) symlinkSync(join(from, `${n}.png`), join(only, `${n}.png`));
      const drawn = drawnAs(plan.make, only, painted, foes, work);
      const scales = { ...drawn.scales };
      for (const [id, stretch] of Object.entries(drawn.stretch)) foes[id] = { ...foes[id]!, stretch };
      // What was drawn by hand onto an older figure's picture goes with it.
      for (const [id, f] of Object.entries(grown.foes)) if (f.again === true && was.taken[`char.${id}.idle`] === undefined && plan.make.includes(`char.${id}.idle`)) delete foes[id]?.rig;
      const lays = plan.make.flatMap((n) => {
        const [kind, id] = n.split(".");
        const round = kind === "char" && foes[id!]?.round === true;
        return round || drawn.level[n] !== undefined ? [{ from: join(from, `${n}.png`), to: join(only, `${n}.png`), degrees: -(drawn.level[n] ?? 0), round }] : [];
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
      const { table } = await loadFinalsTable(m);
      const rep = makeFinals({ table, style: m.art!.style!, from: only, out, j: Number(values.j), drawnScale: scales });
      // Every card is painted wider than the catalog's shape, and the game's frame takes its middle.
      notes.push(...rep.warnings.filter((w) => !w.includes("not the catalog's")));
      const got = new Set(rep.written.map((w) => w.file));
      for (const n of plan.make) {
        if (!got.has(`${n}.webp`)) throw new Error(`${n}: no WebP was made of it`);
        copyFileSync(join(out, `${n}.webp`), join(FINAL_DIR, `${n}.webp`));
      }
    }

    // The boxes of what is new, and of whatever a run that stopped left without one.
    const sizes = readSizesFile(readFileSync(SIZES_FILE, "utf8"));
    const unmeasured = [...new Set([...plan.make.filter((n) => n.startsWith("char.")), ...sizeFaults(sizes).map((f) => f.split(":")[0]!)])].sort();
    if (unmeasured.length > 0) writeFileSync(SIZES_FILE, sizesFile({ ...sizes, ...(await measureAll(FINAL_DIR, unmeasured)) }));

    const poses = JSON.parse(readFileSync(POSES_FILE, "utf8")) as { pieces: Record<string, readonly string[]> };
    const { "*": every, ...pieces } = poses.pieces;
    for (const id of Object.keys(grown.cards)) if (existsSync(join(FINAL_DIR, `char.car_${id}.attack.webp`))) pieces[id] ??= ["char.car_{id}.attack"];
    writeFileSync(POSES_FILE, posesFile({ ...poses, pieces: { "*": every!, ...Object.fromEntries(Object.entries(pieces).sort(([a], [b]) => (a < b ? -1 : 1))) } }));

    for (const [id, f] of Object.entries(grown.foes)) foes[id] ??= KEEPS_UP[f.like]!;
    writeFileSync(FOES_FILE, rowsFile(foes));
    for (const line of python(["stands", FINAL_DIR, FOES_FILE, STANDS_FILE, ...new Set(plan.make.filter((n) => n.startsWith("char.")).map((n) => n.split(".")[1]!))]).split("\n")) if (line !== "") notes.push(line);

    // Last, so a run that stopped before here does it all again.
    for (const n of plan.make) grown.taken[n] = painted.get(n)!;
    keep();
  } finally {
    removeDir(work);
  }

  const list = (what: string, names: readonly string[]): void => {
    if (names.length > 0) console.log(`${what} (${names.length}): ${names.join(", ")}`);
  };
  list("taken in now", plan.make);
  for (const n of notes) console.log(`  ${n}`);
  for (const w of plan.waits) console.log(`waits: ${w.name}, ${w.why}`);
  list("asked for by no row", plan.strays);
  const by = (start: string): readonly string[] => plan.missing.filter((n) => n.startsWith(start)).map((n) => n.slice(start.length));
  list("not painted yet, cards", by("card."));
  list("not painted yet, carriages", by("char.car_"));
  list("not painted yet, foes and riders", by("char.").filter((n) => !n.startsWith("car_")));
  list("not painted yet, fittings", by("relic."));
  const all = askedFor(grown).flatMap((a) => a.sets.flat());
  console.log(`${Object.keys(grown.taken).length} of the ${all.length} pictures asked for are in the game`);
  return 0;
}

/**
 * A foe's row in client/rail/foes.json, whose other parts ride.ts reads. By eye, where the measure is not sure: `drawn`,
 * how large a pose of it was painted against its rest, and `level`, by how many degrees one is thrown back, clockwise, to
 * be laid level again (0: it stays as painted). `round`: painted facing left, as all are, and turned round to face the
 * train, since it stands on the line ahead of it. A change here is taken in by naming the foe: `take-in.ts char.<id>`.
 */
type Foe = { readonly gait: string; readonly rails?: true; readonly stretch?: number; rig?: true; readonly round?: true; readonly drawn?: Readonly<Record<string, number>>; readonly level?: Readonly<Record<string, number>> };

/** How a new foe keeps up with the train, by what it was painted beside, until the hand says otherwise. */
const KEEPS_UP: Readonly<Record<string, Foe>> = {
  machine: { gait: "wheels" },
  train: { gait: "wheels", rails: true },
  imp: { gait: "trolley" },
  devil: { gait: "trolley" },
  horseman: { gait: "hooves" },
  animal: { gait: "paws" },
  cows: { gait: "hooves" },
};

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
