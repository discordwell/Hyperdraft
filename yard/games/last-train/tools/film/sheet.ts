// A film on paper: its frames in rows with their times, what the hand did, what began to sound and what jumped under each,
// drawn as a page in the same browser.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Browser } from "./camera.ts";
import { stills } from "./pictures.ts";
import type { Box } from "./reading.ts";
import { shown } from "./reading.ts";
import type { Film } from "../film.ts";

/** A sheet is no wider or higher than what is read in one look; a long film has several. */
const WIDE = 1960;
const HIGH = 1900;
const LABEL = 44;

const text = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export const secs = (ms: number): string => `${Math.round(ms)} ms`;

/** Writes `sheet.png`, `sheet-2.png` and on into `dir`; returns their names. `box`: only this part of the page, in the page's own pixels. */
export async function sheets(browser: Browser, film: Film, dir: string, box: Box | null, name = "sheet"): Promise<readonly string[]> {
  const { frames, scale, w, h } = film;
  const cut = box === null ? null : { x: Math.round(box.x * scale), y: Math.round(box.y * scale), w: Math.round((box.w * scale) / 2) * 2, h: Math.round((box.h * scale) / 2) * 2 };
  const shape = (cut?.h ?? h) / (cut?.w ?? w);
  // As many to a row as leaves each wide enough to read: four of a whole page, more of a tall or a small part of one.
  const across = cut === null ? 4 : Math.max(2, Math.min(8, Math.round(WIDE / Math.min(620, Math.max(230, cut.w / scale)))));
  const wide = Math.floor((WIDE - 20) / across) - 10;
  const down = Math.max(1, Math.floor((HIGH - 60) / (wide * shape + LABEL + 10)));
  const picked = shown(frames.map((f) => ({ fresh: f.fresh, jumps: f.jumps, told: f.did !== null || f.sounds.length > 0 })));
  const tmp = mkdtempSync(join(tmpdir(), "film-sheet-"));
  const names: string[] = [];
  try {
    await stills(join(dir, "film.mp4"), picked, tmp, { box: cut, wide });
    const page = await (await browser.newContext({ viewport: { width: WIDE, height: 400 } })).newPage();
    const pages = Math.ceil(picked.length / (across * down));
    for (let p = 0; p < pages; p++) {
      const cells = picked.slice(p * across * down, (p + 1) * across * down).map((n, i) => {
        const f = frames[n]!;
        const jpg = readFileSync(join(tmp, `${p * across * down + i + 1}.jpg`)).toString("base64");
        const notes = [
          ...(f.did === null ? [] : [`<b class="hand">${text(f.did)}</b>`]),
          ...f.sounds.map((s) => `<b class="${s.db === null ? "mute" : "sound"}">${text(s.name)}${s.db === null ? ` (${s.outcome})` : ` ${s.db.toFixed(0)} dB`}</b>`),
          ...(f.jumps.length === 0 ? [] : [`<b class="jump">jump ${f.jumps.map((j) => `${(j.share * 100).toFixed(0)}%`).join(" ")}</b>`]),
        ].join(" ");
        const gap = n - (picked[p * across * down + i - 1] ?? n - 1) > 1 ? ' class="after"' : "";
        return `<figure${gap}><img src="data:image/jpeg;base64,${jpg}"><figcaption><i>${n}</i> ${secs(f.at)} ${notes}</figcaption></figure>`;
      });
      const head = `${film.id}: ${film.says} <span>${film.view === "phone" ? "a phone, by finger" : "a desk, by mouse"}, ${film.speed === "fast" ? "Fast" : "Normal"}; ${frames.length} frames, ${secs(frames.length * film.frameMs)}${pages > 1 ? `; sheet ${p + 1} of ${pages}` : ""}. Frame number, time; red: the hand; blue: a sound that starts, its loudness; yellow: a jump. A bar at the left: frames left out before it.</span>`;
      await page.setContent(`<style>
        body{margin:0;padding:10px;background:#17171a;color:#eee;font:15px/1.25 system-ui,"Liberation Sans",Arial,sans-serif;width:${WIDE - 20}px}
        h1{font-size:19px;margin:0 0 8px} h1 span{font-weight:400;font-size:14px;color:#aaa;display:block}
        main{display:grid;grid-template-columns:repeat(${across},${wide}px);gap:10px}
        figure{margin:0;border-left:4px solid transparent} figure.after{border-color:#777}
        img{display:block;width:${wide - 4}px;height:${Math.round((wide - 4) * shape)}px} figcaption{min-height:${LABEL - 6}px;padding-top:3px} i{font-style:normal;color:#999}
        b{font-weight:600;border-radius:3px;padding:0 4px} .hand{background:#a22} .sound{background:#246} .mute{background:#444;color:#bbb} .jump{background:#dc3;color:#000}
      </style><h1>${head}</h1><main>${cells.join("")}</main>`);
      const file = p === 0 ? `${name}.png` : `${name}-${p + 1}.png`;
      writeFileSync(join(dir, file), await page.screenshot({ fullPage: true }));
      names.push(file);
    }
    await page.context().close();
  } finally {
    rmSync(tmp, { recursive: true });
  }
  return names;
}
