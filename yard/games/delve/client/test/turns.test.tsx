// How one page gives way to the next (../turns.ts), by its own rules: what of the page that goes is seen over the one that comes.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/turns.test.tsx

import { describe, expect, it } from "vitest";
import { MORNING, TURN_CSS } from "../turns.ts";

/** The parts of a list of selectors, those in brackets kept whole. */
const parts = (list: string): readonly string[] => {
  const out = [""];
  let deep = 0;
  for (const c of list) {
    deep += c === "(" ? 1 : c === ")" ? -1 : 0;
    if (c === "," && deep === 0) out.push("");
    else out[out.length - 1] += c;
  }
  return out;
};
/** Whether the page's root is what `sel` names while the page turns from one to the other. */
function names(sel: string, from: string, to: string): boolean {
  const m = /^(?:html)?(?:\[data-turn-(from|to)(\^?)="([^"]*)"\]|:(is|not)\()/.exec(sel);
  if (m === null) return sel === "" || sel === "html";
  let end = m[0].length;
  if (m[4] === undefined) return ((has) => (m[2] === "^" ? has.startsWith(m[3]!) : has === m[3]))(m[1] === "from" ? from : to) && names(sel.slice(end), from, to);
  for (let deep = 1; deep > 0; end++) deep += sel[end] === "(" ? 1 : sel[end] === ")" ? -1 : 0;
  const any = parts(sel.slice(m[0].length, end - 1)).some((s) => names(s, from, to));
  return any === (m[4] === "is") && names(sel.slice(end), from, to);
}
const OLD = "::view-transition-old(root)";
/** What the rules say of the picture of the page that goes. */
const ofPicture = (from: string, to: string): string => [...TURN_CSS.matchAll(/^(html\S*)::view-transition-old\(root\) \{([^}]*)\}/gm)].filter(([, sel]) => names(sel!.replace(OLD, ""), from, to)).map(([, , said]) => said).join("");

describe("the picture of the page that goes", () => {
  it("is of what lies under the stage alone where she goes on over the same ground", () => {
    // Regression (the ends of fights filmed, 2026-12-24): after every fight won, and again at a boss's second choice, the page
    // that went faded over her while she swung at the rock already, two of her for 150 ms.
    for (const [from, to] of [["fight", "reward:card"], ["fight", "reward:relic"], ["fight", "reward"], ["reward:relic", "reward:card"], ["fight:lesson-0-0", "fight:lesson-1-0"]] as const) expect(ofPicture(from, to), `${from} to ${to}`).toMatch(/clip-path: inset\(var\(--stage-foot/);
    for (const [from, to] of [["reward:card", "run"], ["reward:card", "fight"], ["run", "fight"], ["fight", "ending"], [`reward:${MORNING}relic`, `reward:${MORNING}card`]] as const) expect(ofPicture(from, to), `${from} to ${to}`).not.toContain("clip-path");
  });
});
