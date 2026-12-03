// The skin's rules (SPEC §9): no literal colour anywhere in src/ outside the
// theme folder, so another style pick is a re-skin; and every text-on-fill
// pair the tokens allow meets WCAG contrast (4.5 for body text, 3.0 for
// display text).

import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { skinA } from "../../src/shared/theme/skin-a.ts";

const SRC = new URL("../../src/", import.meta.url).pathname;
const THEME = join(SRC, "shared/theme");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) ? [p] : [];
  });
}

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  const ch = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch((n >> 16) & 255) + 0.7152 * ch((n >> 8) & 255) + 0.0722 * ch(n & 255);
}

function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

describe("the skin", () => {
  it("keeps every colour literal inside src/shared/theme", () => {
    const bad: string[] = [];
    for (const f of files(SRC)) {
      if (f.startsWith(THEME)) continue;
      readFileSync(f, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])|\brgba?\(|\bhsla?\(/.test(line)) bad.push(`${f.slice(SRC.length)}:${i + 1}: ${line.trim()}`);
        });
    }
    expect(bad).toEqual([]);
  });

  // The interface stands on a picture since the maintainer's ruling (2026-12-03): text that stood on flat ink stands
  // on the panel token, which must keep it readable over any picture, so the panel is checked over pure white, the
  // worst background there is. (Over the style B finals the worst measured is 12.3 for paper and 6.4 for the act 1
  // spot: notes/client-stage-b.notes.md.)
  it("keeps text on the stage's panel readable over the brightest picture", () => {
    const c = skinA.color;
    const panel = skinA.stage.panel;
    const a = Number.parseInt(panel.slice(7, 9) || "FF", 16) / 255;
    const over = (bg: string) => {
      const p = Number.parseInt(panel.slice(1, 7), 16);
      const b = Number.parseInt(bg.slice(1), 16);
      const ch = (sh: number) => Math.round(((p >> sh) & 255) * a + ((b >> sh) & 255) * (1 - a));
      return `#${[16, 8, 0].map((sh) => ch(sh).toString(16).padStart(2, "0")).join("")}`;
    };
    const worst = over("#FFFFFF");
    expect(contrast(c.paper, worst)).toBeGreaterThanOrEqual(4.5);
    for (const act of [1, 2, 3] as const) expect(contrast(c.acts[act].spotOnInk, worst), `spot on the panel, act ${act}`).toBeGreaterThanOrEqual(3);
  });

  it("meets contrast for every pair the tokens allow", () => {
    const c = skinA.color;
    expect(contrast(c.paper, c.ink)).toBeGreaterThanOrEqual(4.5);
    for (const act of [1, 2, 3] as const) {
      const s = c.acts[act];
      expect(contrast(s.onSpot, s.spot), `on-spot, act ${act}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(s.spotOnInk, c.ink), `spot on ink, act ${act}`).toBeGreaterThanOrEqual(3);
    }
  });
});
