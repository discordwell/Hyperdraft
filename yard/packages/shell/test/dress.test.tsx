// The frame's dress as the shell draws it (game.ts `BarDress`, `Caption`, `Frame`; ask T6-video-bar): a dressed bar
// draws its face, each dress item as a glyph, its number and its word, and its progress line, each part marked
// `data-dress` and none of them a control, a tooltip's anchor or a focus stop; a bar with no dress is drawn as it
// always was; a caption files its line apart from the words at rest; the frame's inks are defined only by a skin that
// has them.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { skinVars } from "../src/theme/css.ts";
import { Captions } from "../src/ui/Caption.tsx";
import { RunBar } from "../src/ui/RunBar.tsx";
import { tinySkin } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

const DRESS = { face: "face/host", items: [{ glyph: "hit", n: 214, word: "watching" }, { glyph: "guard", n: 3, word: "kept", field: "relics" }], progress: { word: "Route", parts: [1, 0.5, 0] } } as const;

/** The markup of the part marked `data-dress="<part>"`, through its closing tag at its own depth. */
function part(markup: string, name: string): string[] {
  return [...markup.matchAll(new RegExp(`<(span|div) data-dress="${name}"`, "g"))].map((m) => {
    const tag = m[1]!;
    let depth = 0;
    const re = new RegExp(`<${tag}[\\s>]|</${tag}>`, "g");
    re.lastIndex = m.index!;
    for (let x = re.exec(markup); x !== null; x = re.exec(markup)) {
      depth += x[0].startsWith("</") ? -1 : 1;
      if (depth === 0) return markup.slice(m.index!, x.index + x[0].length);
    }
    return markup.slice(m.index!);
  });
}

describe("the run bar's dress", () => {
  it("draws the face, each item's glyph, number and word, and the progress line, none of them a control", () => {
    const { store } = testStore();
    const markup = render(store, createElement(RunBar, { dress: DRESS, middle: "Act 1" }));
    expect(part(markup, "face")).toHaveLength(1);
    const items = part(markup, "item");
    expect(items.map((x) => x.replace(/<[^>]+>/g, ""))).toEqual(["214watching", "3kept"]);
    expect(items[1]).toContain('data-value-of="relics"');
    const progress = part(markup, "progress");
    expect(progress[0]!.replace(/<[^>]+>/g, "")).toBe("Route");
    expect([...progress[0]!.matchAll(/width:(\d+)%/g)].map((m) => Number(m[1]))).toEqual([100, 50, 0]);
    for (const x of [...items, ...progress, ...part(markup, "face")]) expect(x).not.toMatch(/<button|tabindex|data-tip|data-control|role="button"|data-action-key/);
    expect(markup).toContain("Act 1");
  });

  // Ask T7-dress-tips: the third game's "214 watching" and "N subscribed" said nothing when pointed at.
  it("gives a dress item with a tip its tooltip on a hover, and still no control and no focus stop", () => {
    const { store } = testStore();
    const tipped = { ...DRESS, items: [{ glyph: "hit", n: 214, word: "watching", tip: { title: "Watching", line: "How many people watch the video now." } }] };
    const [item] = part(render(store, createElement(RunBar, { dress: tipped })), "item");
    expect(item).toContain('data-tip="Watching"');
    expect(item).toContain('data-tip-line="How many people watch the video now."');
    expect(item).toContain('tabindex="-1"');
    expect(item).not.toMatch(/<button|data-control|role="button"|data-action-key|tabindex="0"/);
  });

  it("draws a bar with no dress as before: no dress part, no progress line", () => {
    const { store } = testStore();
    const markup = render(store, createElement(RunBar, { left: "L", right: "R" }));
    expect(markup).not.toContain("data-dress");
    expect(markup.startsWith('<div data-region="run-bar" class="ink display" style="display:flex;align-items:center;gap:14px;padding:0 12px')).toBe(true);
  });

  // Ask T7-caption-wrap: a wrapped caption's lines were centred in a box as wide as the row, far from the speaker.
  it("sets a caption's lines from the speaker's side, so a wrapped line reads as one line said", () => {
    const { store } = testStore();
    const markup = render(store, createElement(Captions, { lines: [{ by: "Night Guard", text: "Something in a guard's cap is walking the block, and it is not a guard." }] }));
    expect(markup).toMatch(/<span data-words="line" style="text-align:left">Something in a guard/);
  });

  it("files a caption's line apart from the words at rest, its speaker its own run", () => {
    const { store } = testStore();
    const markup = render(store, createElement(Captions, { lines: [{ by: "The Dummy", text: "No. You were meant to hide." }] }));
    expect(markup).toContain('data-caption=""');
    expect(markup).toMatch(/<span data-words="line"[^>]*>The Dummy<\/span><span data-words="line"[^>]*>No\. You were meant to hide\.<\/span>/);
  });

  it("defines the frame's inks only for a skin that has them", () => {
    expect(Object.keys(skinVars(tinySkin)).filter((k) => /^--(frame|caption|on-caption)/.test(k))).toEqual([]);
    const framed = { ...tinySkin, tokens: { ...tinySkin.tokens, frame: { page: "#eeeeee", line: "#111111", mark: "#cc3388", trough: "#999999", caption: { fill: "#113322", text: "#eeeeee" } } } };
    expect(Object.keys(skinVars(framed)).filter((k) => /^--(frame|caption|on-caption)/.test(k))).toEqual(["--frame-page", "--frame-line", "--frame-mark", "--frame-trough", "--caption", "--on-caption"]);
  });
});
