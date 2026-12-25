// node save.ts <boards:k> <case> <out.json> [hp=N] [regular] [deal=N] [-- move ...]: the state as the page's save.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { begin, goKey } from "./lib.ts";

const args = process.argv.slice(2);
const at = args.indexOf("--");
const [ref, id, out, ...o] = (at < 0 ? args : args.slice(0, at)) as [string, string, string, ...string[]];
const num = (k: string): number | undefined => {
  const x = o.find((y) => y.startsWith(k + "="));
  return x === undefined ? undefined : Number(x.slice(k.length + 1));
};
let s = begin(ref, id, { hp: num("hp"), deal: num("deal"), difficulty: o.includes("regular") ? "regular" : "hard" } as never);
for (const m of at < 0 ? [] : args.slice(at + 1)) s = goKey(s, m);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(s));
console.log(out, s.screen.screen);
