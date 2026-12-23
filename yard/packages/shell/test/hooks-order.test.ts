// Regression (2026-12-03): a component returned early before its useState, so loading a page with it after one without
// crashed React ("Rendered more hooks than during the previous render") and blanked the page. A component's hooks must
// all run before its first return; this reads every component of the shell and of the client template and fails on a
// hook after an early return.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const YARD = join(import.meta.dirname, "../../..");
const ROOTS = [join(YARD, "packages/shell/src"), join(YARD, "harness/scaffold/client"), join(YARD, "harness/ground")];

function sources(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? sources(join(dir, d.name)) : d.name.endsWith(".tsx") ? [join(dir, d.name)] : []));
}

const HOOK = /\buse(State|Effect|LayoutEffect|Memo|Ref|Callback|SyncExternalStore|Snap|Store|Tip|Parts|Viewport|Glide|FontsIn|GlyphTitle)\(/;

/** Each top-level component's hooks that come after a top-level `return` in its body. */
function hooksAfterReturn(text: string): string[] {
  const out: string[] = [];
  let fn: string | null = null;
  let returned: number | null = null;
  text.split("\n").forEach((line, i) => {
    const start = /^(export )?function ([A-Z]\w*)\(/.exec(line);
    if (start !== null) {
      fn = start[2]!;
      returned = null;
      return;
    }
    if (fn === null) return;
    if (line.startsWith("}")) {
      fn = null;
      return;
    }
    if (returned === null && /^ {2}(if \(.*\) )?return\b/.test(line)) returned = i + 1;
    if (returned !== null && i + 1 > returned && HOOK.test(line)) out.push(`${fn}: a hook on line ${i + 1} after the return on line ${returned}`);
  });
  return out;
}

describe("the rules of hooks", () => {
  it("runs every component's hooks before its first return", () => {
    const found = ROOTS.flatMap(sources).flatMap((f) => hooksAfterReturn(readFileSync(f, "utf8")).map((x) => `${f.slice(YARD.length + 1)} ${x}`));
    expect(found).toEqual([]);
  });

  it("catches a hook after an early return", () => {
    const bad = ["export function Panel() {", "  const s = useSnap();", "  if (s.x === null) return null;", "  const [open] = useState(false);", "  return <div />;", "}"].join("\n");
    expect(hooksAfterReturn(bad)).toHaveLength(1);
  });
});
