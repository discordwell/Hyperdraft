// What a press on a phone says: a thing's words, then a row for each number that stands on it, its sign and its name
// first. A desk gives each number words of its own by hover; under a thumb they would each be too small to find.

import type { ReactNode } from "react";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";

export type Row = { readonly glyph?: string; readonly art?: string; readonly name: string; readonly line: string };

/**
 * Where in a fight the words of a thing stand: a foe's over Pip, and as far as it stands from him where it is alone; his,
 * and those of the large card that lies over him, over the foes. The hand and End turn stay in sight (skin/phone.ts).
 */
export type Over = "pip" | "pip and more" | "foes";

function Rows({ rows, over, all }: { readonly rows: readonly Row[]; readonly over: Over | undefined; readonly all: boolean }): ReactNode {
  return (
    <ul className="ph-rows" data-listed={over ?? ""} data-all={all ? "" : undefined}>
      {rows.map((r, i) => (
        <li key={i}>
          {r.art !== undefined ? <Art artKey={r.art} w={24} h={24} fit="contain" style={{ width: 24, height: 24 }} /> : r.glyph !== undefined ? <Glyph name={r.glyph} size={18} /> : <span />}
          <span>
            <b>{r.name}</b>
            {r.line === "" ? "" : ` ${r.line}`}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** `all`: the rows say every word of the game's own on the thing, so no list of those stands under them (skin/phone.ts). */
export function listed(title: string, line: string, rows: readonly Row[], over?: Over, all = false): TipWords {
  if (rows.length === 0) return { title, line };
  return { title, line, extra: { key: rows.map((r) => `${r.name} ${r.line}`).join("|"), node: <Rows rows={rows} over={over} all={all} /> } };
}
