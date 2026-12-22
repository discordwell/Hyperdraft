// The written lines of a game that no code asks for (flow.ts), read from its source alone, in seconds.

import { existsSync, globSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { clientOf } from "../../packages/core/node/manifest.ts";
import { YARD } from "../../loops/steps.ts";
import type { Node } from "../../packages/shell/node/ast.ts";
import { parser } from "../../packages/shell/node/ast.ts";
import type { Asked, Entry } from "./flow.ts";
import { follow } from "./flow.ts";
import type { Pictures } from "./pictures.ts";
import { picturesOf } from "./pictures.ts";
import type { Line } from "./written.ts";
import { isData, linesOf, partsOf } from "./written.ts";

export type Written = {
  /** Every line of the game's data modules. */
  readonly lines: readonly Line[];
  /** Those no code asks for. */
  readonly unused: readonly Line[];
  /** Those only the makers' own code reads: a test, a player. */
  readonly tests: ReadonlySet<Line>;
  /** Those only the wiki's modules ask for. */
  readonly wiki: ReadonlySet<Line>;
  readonly pictures: Pictures;
  readonly asked: Asked;
};

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return f === "node_modules" || f.startsWith(".") ? [] : statSync(p).isDirectory() ? files(p) : [p];
  });

/** The packages a game's code calls: where a key that nothing in its own folder names may still be named. */
const packageNames = (yard: string): ReadonlySet<string> => {
  const out = new Set<string>();
  for (const f of globSync("packages/{core,shell,wiki,protocol,kit}/src/**/*.{ts,tsx}", { cwd: yard }))
    for (const m of readFileSync(join(yard, f), "utf8").matchAll(/["'`]([\w-]+)["'`]|\b(\w+)\??:/g)) out.add((m[1] ?? m[2]!).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""));
  return out;
};

export async function writtenIn(m: Manifest): Promise<Written> {
  const parse = await parser();
  const home = join(m.root, "yard/games", m.id);
  const homes = [home, dirname(join(m.root, m.pack.module))];
  const own = (p: string): boolean => homes.some((h) => p.startsWith(`${h}/`));
  const trees = new Map<string, Node>();
  const tree = (p: string): Node => {
    let t = trees.get(p);
    if (t === undefined) trees.set(p, (t = parse(p, readFileSync(p, "utf8"))));
    return t;
  };
  const lines = new Map<string, ReadonlyMap<number, Line>>();
  const linesAt = (p: string): ReadonlyMap<number, Line> => {
    let had = lines.get(p);
    if (had === undefined) {
      const file = relative(home, p);
      lines.set(p, (had = new Map(isData(file) ? linesOf(file, tree(p)).map((l) => [l.at, l]) : [])));
    }
    return had;
  };
  let outside: ReadonlySet<string> | null = null;
  const c = clientOf(m);
  if (c?.kind !== "shell") throw new Error(`${m.id}'s client is not a module the shell draws`);
  const client = join(m.root, c.module);
  const wikiDir = `${join(home, "wiki")}/`;
  // The wiki's modules: the one its manifest names, and those its builds find by their names.
  const wiki: Entry[] = [...new Set([...(m.wiki === undefined ? [] : [join(m.root, m.wiki)]), ...["plan.ts", "terms.ts", "build.ts"].map((f) => join(home, "wiki", f)).filter((p) => existsSync(p))])].map((path) => ({ path, name: null }));
  const asked = follow(
    {
      module: (p) => (/\.json$/.test(p) ? { json: JSON.parse(readFileSync(p, "utf8")) as unknown } : /\.[jt]sx?$/.test(p) ? { program: tree(p) } : null),
      lists: (p) => p.includes("/art/"),
      resolve(from, spec) {
        if (!spec.startsWith(".")) return null;
        const p = join(dirname(from), spec.split("?")[0]!);
        const at = [p, `${p}.ts`, `${p}.tsx`, join(p, "index.ts")].find((x) => own(x) && /\.(?:[jt]sx?|json)$/.test(x) && existsSync(x));
        return at === undefined || at.endsWith(".d.ts") ? null : at;
      },
      glob: (from, pattern) => (/\.[jt]sx?$|\.json$/.test(pattern) && !pattern.startsWith("!") ? globSync(pattern, { cwd: dirname(from) }).map((f) => join(dirname(from), f)).filter(own) : []),
      line: (p, at) => linesAt(p).get(at) ?? null,
      later: (p) => p.startsWith(wikiDir),
      outside(key) {
        outside ??= packageNames(YARD);
        return outside.has(key.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""));
      },
    },
    [{ path: client, name: "default" }, { path: join(m.root, m.pack.module), name: m.pack.export }],
    wiki,
  );
  const code = files(home).filter((p) => /\.tsx?$/.test(p) && !p.endsWith(".d.ts"));
  const all = code.filter((p) => isData(relative(home, p))).flatMap((p) => [...linesAt(p).values()]).filter((l) => !asked.tags.has(l.text));
  const unused = all.filter((l) => !asked.by.has(l));
  const makers = readBy(home, code.filter((p) => !asked.modules.has(p)), new Set(unused.map((l) => l.file)));
  const tests = new Set(unused.filter((l) => makers(l)));
  return { lines: all, unused: unused.filter((l) => !tests.has(l)), tests, wiki: asked.later, pictures: picturesOf(m.root, m.id, asked), asked };
}

/** Whether the makers' own code (a test, a player) takes the line's record as a value and names the line's place in it: a plan its tests hold the game to, not a line the game forgot. */
function readBy(home: string, code: readonly string[], files: ReadonlySet<string>): (l: Line) => boolean {
  const takes = new Map<string, Map<string, string>>();
  for (const p of code) {
    const text = readFileSync(p, "utf8");
    for (const [, names, spec] of text.matchAll(/^import (?!type\b)\{([^}]*)\} from "(\.[^"]*)"/gm)) {
      const file = relative(home, join(dirname(p), spec!));
      if (!files.has(file)) continue;
      const by = takes.get(file) ?? new Map<string, string>();
      takes.set(file, by);
      for (const n of names!.split(",").map((x) => x.trim().split(" ")[0]!)) if (n !== "" && n !== "type") by.set(n, (by.get(n) ?? "") + text);
    }
  }
  const says = new Map<string, boolean>();
  return ({ file, key }) => {
    const [first, ...rest] = partsOf(key);
    const text = takes.get(file)?.get(first!);
    if (text === undefined) return false;
    // By the field, not by the record's own name, which a test may say of anything.
    return (rest.length > 1 ? rest.slice(1) : rest).some((k) => {
      const name = k.replace(/\[.*$/, "");
      const id = `${file} ${first} ${name}`;
      let yes = says.get(id);
      if (yes === undefined) says.set(id, (yes = /^[a-z]\w+$/i.test(name) && new RegExp(`\\.${name}\\b`).test(text)));
      return yes;
    });
  };
}
