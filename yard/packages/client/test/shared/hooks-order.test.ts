// Regression (2026-12-03): SideColumn returned early before its useState, so
// loading an encounter with a side column after one without crashed React
// ("Rendered more hooks than during the previous render") and blanked the
// encounter screen. A component's hooks must all run before its first return;
// this reads every component's source and fails on a hook after an early return.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = new URL("../../src/", import.meta.url).pathname;

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? sources(join(dir, d.name)) : d.name.endsWith(".tsx") ? [join(dir, d.name)] : []));
}

const HOOK = /\buse(State|Effect|LayoutEffect|Memo|Ref|Callback|SyncExternalStore|Snap|Store)\(/;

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
    const found = sources(SRC).flatMap((f) => hooksAfterReturn(readFileSync(f, "utf8")).map((x) => `${f.slice(SRC.length)} ${x}`));
    expect(found).toEqual([]);
  });

  it("catches a hook after an early return", () => {
    const bad = ["export function Panel() {", "  const s = useSnap();", "  if (s.x === null) return null;", "  const [open] = useState(false);", "  return <div />;", "}"].join("\n");
    expect(hooksAfterReturn(bad)).toHaveLength(1);
  });
});
