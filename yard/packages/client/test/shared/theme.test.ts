// The skins' rules (SPEC §9): no literal colour anywhere in src/ outside the
// theme folder, and no custom property read that no skin defines, so a palette
// is reset in its skin's one file and no component; and in both skins every
// text-on-fill pair the tokens allow meets WCAG contrast (4.5 for body text,
// 3.0 for display text).

import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { DEFAULT_SETTINGS } from "../../src/shared/session/save.ts";
import { SPOT_VARS, skinCss, skinVars } from "../../src/shared/theme/css.ts";
import type { Skin } from "../../src/shared/theme/skin.ts";
import { DEFAULT_SKIN, SKINS, chooseSkin } from "../../src/shared/theme/skin.ts";

const SRC = new URL("../../src/", import.meta.url).pathname;
const THEME = join(SRC, "shared/theme");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) ? [p] : [];
  });
}

const sources = files(SRC).map((f) => ({ f, rel: f.slice(SRC.length), text: readFileSync(f, "utf8") }));

function hex6(c: string): string | null {
  return /^#[0-9a-fA-F]{6}$/.test(c) ? c : null;
}

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1, 7), 16);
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

/** A #RRGGBBAA colour laid over an opaque background. */
function over(top: string, bg: string): string {
  const a = Number.parseInt(top.slice(7, 9) || "FF", 16) / 255;
  const p = Number.parseInt(top.slice(1, 7), 16);
  const b = Number.parseInt(bg.slice(1, 7), 16);
  const ch = (sh: number) => Math.round(((p >> sh) & 255) * a + ((b >> sh) & 255) * (1 - a));
  return `#${[16, 8, 0].map((sh) => ch(sh).toString(16).padStart(2, "0")).join("")}`;
}

describe("the skin binding", () => {
  it("draws B unless the page or the settings name A", () => {
    expect(DEFAULT_SKIN).toBe("B");
    expect(DEFAULT_SETTINGS.skin).toBe(DEFAULT_SKIN);
    expect(chooseSkin("", null)).toBe("B");
    expect(chooseSkin("?hooks=1", JSON.stringify({ skin: "A" }))).toBe("A");
    expect(chooseSkin("?skin=B", JSON.stringify({ skin: "A" }))).toBe("B");
    expect(chooseSkin("?skin=A&hooks=1", null)).toBe("A");
    expect(chooseSkin("?skin=Z", "not json")).toBe("B");
  });
});

describe("the skins' tokens", () => {
  it("keeps every colour literal inside src/shared/theme", () => {
    const bad: string[] = [];
    for (const { f, rel, text } of sources) {
      if (f.startsWith(THEME)) continue;
      text.split("\n").forEach((line, i) => {
        if (/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])|\brgba?\(|\bhsla?\(/.test(line)) bad.push(`${rel}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(bad).toEqual([]);
  });

  it("names no colour by keyword outside src/shared/theme", () => {
    const keyword = /\b(?:color|background|fill|stroke|border(?:-[a-z]+)?|outline|accentColor|borderColor|backgroundColor)["']?\s*:\s*["'`]?[^;"'`}\n]*\b(white|black|red|blue|green|yellow|orange|gr[ae]y|purple|pink|brown|navy|maroon|gold)\b/;
    const bad: string[] = [];
    for (const { f, rel, text } of sources) {
      if (f.startsWith(THEME)) continue;
      text.split("\n").forEach((line, i) => {
        if (keyword.test(line)) bad.push(`${rel}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(bad).toEqual([]);
  });

  // A component reads its colours, sizes and faces through var(--...). A name no skin defines would draw nothing (or
  // the browser's default) in every skin, and a palette reset could never reach it.
  it("reads no custom property that the skins do not define", () => {
    const local = new Set<string>();
    for (const { text } of sources) for (const m of text.matchAll(/["'`\s{;(](--[a-z0-9-]+)["']?\s*:/g)) local.add(m[1]!);
    const defined = (s: Skin) => new Set([...Object.keys(skinVars(s)), ...SPOT_VARS]);
    const a = defined(SKINS.A);
    const b = defined(SKINS.B);
    expect([...a].sort()).toEqual([...b].sort());
    const bad: string[] = [];
    for (const { f, rel, text } of sources) {
      if (f.startsWith(THEME)) continue;
      for (const m of text.matchAll(/var\((--[a-z0-9-]+)/g)) if (!a.has(m[1]!) && !local.has(m[1]!)) bad.push(`${rel}: ${m[1]}`);
    }
    expect(bad).toEqual([]);
  });

  it("writes every token of both skins into the stylesheet", () => {
    for (const s of [SKINS.A, SKINS.B]) {
      const css = skinCss(s);
      for (const [k, v] of Object.entries(skinVars(s))) expect(css, `${s.id} ${k}`).toContain(`${k}: ${v}`);
    }
  });
});

for (const s of [SKINS.A, SKINS.B]) {
  describe(`skin ${s.id}'s contrast`, () => {
    const c = s.color;
    const pair = (label: string, text: string, fill: string, min: number) => {
      const t = hex6(text);
      const f = hex6(fill);
      if (t === null || f === null) return;
      expect(contrast(t, f), `${s.id}: ${label}`).toBeGreaterThanOrEqual(min);
    };

    it("meets contrast for every pair the tokens allow", () => {
      pair("paper on ink", c.paper, c.ink, 4.5);
      pair("paper on the ground", c.paper, c.ground, 4.5);
      pair("text on paper", c.onPaper, c.paper, 4.5);
      // The hot fill carries display letters only (a danger button, a hit): B's cream on pulp red is 4.2.
      pair("hot", c.hot.text, c.hot.fill, 3);
      pair("plate", c.plate.text, c.plate.fill, 4.5);
      pair("button", c.button.text, c.button.fill, 4.5);
      pair("card text", c.card.text, c.card.fill, 4.5);
      pair("cost", c.card.cost.text, c.card.cost.fill, 3);
      pair("spend band", c.card.band.text, c.card.band.fill, 4.5);
      pair("card back's mark", c.card.back.text, c.card.back.fill, 3);
      for (const [k, v] of Object.entries(c.card.bar)) pair(`${k} bar`, v.text, v.fill, 3);
      pair("step done", c.step.done.text, c.step.done.fill, 4.5);
      pair("step now", c.step.now.text, c.step.now.fill, 4.5);
      pair("step waiting", c.step.wait.text, c.step.wait.fill, 4.5);
      pair("attack mark on a bubble", c.mark, c.paper, 3);
      for (const act of [1, 2, 3] as const) {
        const a = c.acts[act];
        pair(`on-spot, act ${act}`, a.onSpot, a.spot, 4.5);
        pair(`spot on ink, act ${act}`, a.spotOnInk, c.ink, 3);
      }
    });

    if (s.parts.endTurn === "pennant") {
      it("keeps END TURN's letters and the starburst's numerals readable", () => {
        pair("pennant letters", c.pennant.text, c.pennant.fill, 3);
        pair("armed pennant letters", c.pennant.onHot, c.pennant.hot, 3);
        pair("disabled pennant letters", c.pennant.onOff, c.pennant.off, 3);
        // The numerals are outlined: the outline carries them against the star, the fill against the outline.
        pair("burst numerals on their outline", c.burst.numeral, c.burst.outline, 3);
        pair("burst outline on the star's shadow", c.burst.outline, c.burst.shadow, 3);
      });
    }

    // The interface stands on a picture since the maintainer's ruling (2026-12-03): text that stood on flat ink stands
    // on the panel token, which must keep it readable over any picture, so the panel is checked over pure white, the
    // worst background there is. (Over the style B finals the worst measured is 12.3 for paper and 6.4 for the act 1
    // spot: notes/client-stage-b.notes.md.)
    it("keeps text on the stage's panel readable over the brightest picture", () => {
      const worst = over(s.stage.panel, "#FFFFFF");
      expect(contrast(c.paper, worst)).toBeGreaterThanOrEqual(4.5);
      for (const act of [1, 2, 3] as const) expect(contrast(c.acts[act].spotOnInk, worst), `spot on the panel, act ${act}`).toBeGreaterThanOrEqual(3);
    });
  });
}
