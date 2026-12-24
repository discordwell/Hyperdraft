// A name a graphics card's language keeps for itself (`long`, `half`, `sample`) stops the whole shader, and what it draws is
// never seen: the page goes on without a word. So was the cord a Bailiff throws, whose shader had a number called `long`.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const HERE = new URL(".", import.meta.url).pathname;
const ROOTS = [join(HERE, ".."), join(HERE, "../../../../packages/shell/src")];
/** GLSL ES 3.00, 3.8 "Keywords": the words kept for later, and those of its own a name is easily taken from. */
const KEPT = new Set(("attribute varying coherent volatile restrict readonly writeonly resource noperspective patch sample subroutine common partition active asm class union enum typedef template this " +
  "goto inline noinline public static extern external interface long short double half fixed unsigned superp input output filter sizeof cast namespace using flat smooth centroid invariant layout precision").split(" "));
const DECLARES = /\b(?:float|int|uint|bool|[iub]?vec[234]|mat[234]|sampler(?:2D|3D|Cube))\s+([A-Za-z_][^;(){}`]*)/g;

/** The names a shader's text gives to its numbers. */
function named(text: string): string[] {
  return [...text.matchAll(DECLARES)].flatMap((m) => m[1]!.replace(/\([^)]*\)/g, "").split(",").map((x) => /^\s*([A-Za-z_]\w*)/.exec(x)?.[1] ?? ""));
}

describe("the shaders", () => {
  it("call nothing by a word the language keeps", () => {
    const files = ROOTS.flatMap((root) => readdirSync(root, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !/(^|\/)test\//.test(f)).map((f) => join(root, f)));
    const texts = files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/`[^`]*`/g)].filter((m) => /gl_FragColor|gl_Position|\bvoid main\b|#include </.test(m[0])).map((m) => ({ f, text: m[0] })));
    expect(texts.length).toBeGreaterThan(20);
    expect(texts.flatMap(({ f, text }) => named(text).filter((n) => KEPT.has(n)).map((n) => `${f.split("/").pop()}: ${n}`))).toEqual([]);
  });
});
