import { begin, observe, noir, legalActions } from "./lib.ts";
const s = begin(process.argv[2]!, process.argv[3]!);
const o = observe(noir, s) as any;
const cut = (x: any, d: number): any => (x === null || typeof x !== "object" ? (typeof x === "string" && x.length > 160 ? x.slice(0, 160) + "…" : x) : d === 0 ? (Array.isArray(x) ? `[${x.length}]` : `{${Object.keys(x).slice(0, 30).join(",")}}`) : Array.isArray(x) ? x.slice(0, 2).map((y) => cut(y, d - 1)) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, cut(v, d - 1)])));
console.log(JSON.stringify(cut(o, Number(process.argv[4] ?? 3)), null, 1));
console.log(legalActions(noir, s).slice(0, 60).map((l) => l.key).join("  "));
