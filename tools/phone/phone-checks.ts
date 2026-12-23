// The yard's phone checks on a phone pass of our own (loops/phone-facts.ts phonePass), every scripted frame but the many alike. node phone-checks.ts --dist DIR --port N --out DIR [--ids a,b]
import { mkdirSync, readFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const imp = (p: string) => import(Y + p); const arg = (n: string, d: string) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]!; };
const { launch } = await imp("packages/shell/gfx/browser.ts"); const { serve } = await imp("packages/shell/gfx/serve.ts"); const { loadShellClient } = await imp("packages/shell/node/load.ts"); const { loopGame } = await imp("loops/steps.ts");
const { phonePass } = await imp("loops/phone-facts.ts"); const c = (n: string) => imp(`harness/checks/screen/phone-${n}.check.ts`);
const { fitProblems } = await c("fits"), { hoverProblems, tipProblems } = await c("no-hover-only"), { pressProblems } = await c("press-size"), { turnProblems } = await c("turn");
const client = await loadShellClient(loopGame(["--game", "mothlight"])) as any; const want = arg("--ids", ""); const per: Record<string, number> = {};
const frames = client.frames.scripted().filter((f: any) => { if (f.save === null && !/title|new-run|intro/.test(f.id)) return false; if (want !== "") return want.split(",").includes(f.id); if (/-blow/.test(f.id)) return false; const k = f.id.startsWith("encounter-") ? "encounter" : f.id.replace(/[-\d]+$/, ""); per[k] = (per[k] ?? 0) + 1; return per[k]! <= (k === "encounter" ? 6 : 8); });
console.log(frames.length, "frames:", frames.map((f: any) => f.id).join(" "));
const dir = arg("--out", process.env.HOME + "/phone-runs/checks") + "/"; mkdirSync(dir, { recursive: true }); const server = await serve(Number(arg("--port", "47912")), arg("--dist", "")); const browser = await launch();
const { index, failed, ms } = await phonePass({ browser, url: server.url, query: "", dir, build: "phone", jobs: frames.map((f: any, i: number) => ({ f, hash: `${f.id}-${i}` })), force: true, workers: 1, plants: false, game: "mothlight" });
await browser.close(); server.close();
const faults: any[] = []; const rules = new Set<string>(); let n = 0;
for (const f of index.frames) for (const [size, file] of Object.entries(f.files)) { n++; const page = { at: `${f.id} @phone ${size}`, facts: JSON.parse(readFileSync(dir + file, "utf8")), frame: f, size }; faults.push(...fitProblems(page), ...pressProblems(page), ...hoverProblems(page, rules)); }
faults.push(...tipProblems({ index }), ...index.turns.flatMap((t: any) => turnProblems(t)));
const by = new Map<string, string[]>(); for (const x of faults) { const k = x.code; (by.get(k) ?? by.set(k, []).get(k)!).push(`${x.path}: ${x.message}`); }
console.log(`${n} pages read at ${index.sizes.join(" ")}, ${index.tips.reduce((s: number, t: any) => s + t.tries.length, 0)} explanations opened by a finger, ${index.turns.length} pages turned, ${(ms / 1000).toFixed(0)} s, not read ${JSON.stringify(failed).slice(0, 800)}`);
for (const [k, v] of by) console.log(`${k} x${v.length}\n  ${v.slice(0, 14).join("\n  ")}`);
console.log(faults.length, "faults"); process.exit(0);
