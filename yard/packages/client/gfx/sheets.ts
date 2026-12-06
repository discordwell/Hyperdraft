// The frames pass's contact sheets: every frame at 1440 by 900 as a thumbnail, grouped by case and by screen, the
// sampled frames at the three sizes side by side, and the failing frames large with their problems on the picture.
// Each sheet is an HTML page in gfx/out/sheets/ and a PNG of it, so a person can look through a run in a minute.

import { writeFileSync } from "node:fs";
import { mkdirSync } from "node:fs";
import { launch } from "./browser.ts";
import type { Frame } from "./frames.ts";
import { tagValue } from "./frames.ts";
import type { Shot } from "./run.ts";
import { newProblems } from "./run.ts";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const STYLE = `body { margin: 0; padding: 16px; background: #15171c; color: #e8e2d4; font: 13px/1.3 system-ui, sans-serif; }
h1 { font-size: 18px; margin: 0 0 12px; } h2 { font-size: 14px; margin: 18px 0 6px; color: #c9b98f; }
.grid { display: flex; flex-wrap: wrap; gap: 8px; }
figure { margin: 0; width: 288px; position: relative; }
figure img { width: 288px; display: block; border: 2px solid #2b2f38; }
figure.fail img { border-color: #e0433a; }
figure.wide { width: 480px; } figure.wide img { width: 480px; }
figcaption { font-size: 11px; color: #a9a397; word-break: break-all; }
figure.fail figcaption { color: #ff8f86; }
.problem { position: absolute; left: 2px; right: 2px; top: 2px; background: rgba(150, 20, 15, 0.88); color: #fff; font-size: 11px; padding: 2px 4px; }
.problems { font-size: 11px; color: #ffb3ad; margin: 2px 0 0; padding-left: 14px; }`;

function problemsOf(s: Shot): string[] {
  return [...newProblems(s).fresh];
}

function figure(s: Shot, wide = false, list = false): string {
  const problems = problemsOf(s);
  const img = s.file === null ? `<div style="height:162px;background:#300"></div>` : `<a href="../${esc(s.file)}"><img src="../${esc(s.file)}" loading="eager"></a>`;
  const first = problems.length === 0 ? "" : `<div class="problem">${esc(s.frame)}: ${esc(problems[0]!.slice(0, 120))}</div>`;
  const all = list && problems.length > 0 ? `<ul class="problems">${problems.slice(0, 12).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : "";
  return `<figure class="${problems.length > 0 ? "fail" : ""} ${wide ? "wide" : ""}">${img}${first}<figcaption>${esc(s.frame)} @${s.size}</figcaption>${all}</figure>`;
}

function page(title: string, body: string): string {
  return `<!doctype html><meta charset="utf-8"><title>${esc(title)}</title><style>${STYLE}</style><h1>${esc(title)}</h1>${body}`;
}

/** Writes the sheets' HTML and photographs each to a PNG. */
export async function writeSheets(out: string, frames: readonly Frame[], shots: readonly Shot[]): Promise<void> {
  const dir = `${out}sheets/`;
  mkdirSync(dir, { recursive: true });
  const full = new Map(shots.filter((s) => s.size === "1440x900").map((s) => [s.frame, s]));
  const skinA = shots.filter((s) => s.size.endsWith("-A"));
  const group = (key: (f: Frame) => string) => {
    const g = new Map<string, Shot[]>();
    for (const f of frames) {
      const s = full.get(f.id);
      if (s === undefined) continue;
      const k = key(f);
      g.set(k, [...(g.get(k) ?? []), s]);
    }
    return [...g].map(([k, ss]) => `<h2>${esc(k)} (${ss.length})</h2><div class="grid">${ss.map((s) => figure(s)).join("")}</div>`).join("");
  };
  const failing = shots.filter((s) => problemsOf(s).length > 0);
  const bySize = new Map<string, Shot[]>();
  for (const s of shots) bySize.set(s.frame, [...(bySize.get(s.frame) ?? []), s]);
  const sized = [...bySize.values()].filter((ss) => ss.length > 1);
  const sheets: Record<string, string> = {
    "by-case": page("Frames by case", group((f) => tagValue(f, "case") ?? `screen: ${tagValue(f, "screen") ?? "?"}`)),
    "by-screen": page("Frames by screen", group((f) => tagValue(f, "screen") ?? `fight (${tagValue(f, "tier") ?? "?"})`)),
    sizes: page("The sampled frames at 1440 by 900, 1280 by 720 and 1024 by 768", sized.map((ss) => `<div class="grid" style="margin-bottom:10px">${ss.map((s) => figure(s)).join("")}</div>`).join("")),
    "skin-a": page("The sample in skin A at 1440 by 900", `<div class="grid">${skinA.map((s) => figure(s)).join("")}</div>`),
    failing: page(`Failing frames (${failing.length})`, failing.length === 0 ? "<p>None.</p>" : `<div class="grid">${failing.map((s) => figure(s, true, true)).join("")}</div>`),
  };
  for (const [name, html] of Object.entries(sheets)) writeFileSync(`${dir}${name}.html`, html);
  writeFileSync(`${dir}index.html`, page("gfx sheets", `<ul>${Object.keys(sheets).map((n) => `<li><a href="${n}.html">${n}</a> (<a href="${n}.png">png</a>)</li>`).join("")}</ul>`));
  const browser = await launch();
  try {
    const p = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    for (const name of Object.keys(sheets)) {
      await p.goto(`file://${dir}${name}.html`);
      await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => undefined))));
      await p.screenshot({ path: `${dir}${name}.png`, fullPage: true });
    }
  } finally {
    await browser.close();
  }
}
