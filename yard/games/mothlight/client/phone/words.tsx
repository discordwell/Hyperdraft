// What a press on a phone says: a thing's words, then a row for each number that stands on it, its sign and its name
// first. A desk gives each number words of its own by hover; under a thumb they would each be too small to find.

import type { ReactNode } from "react";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";

export type Row = { readonly glyph?: string; readonly art?: string; readonly name: string; readonly line: string };

function Rows({ rows }: { readonly rows: readonly Row[] }): ReactNode {
  return (
    <ul className="ph-rows" data-listed="">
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

export function listed(title: string, line: string, rows: readonly Row[]): TipWords {
  if (rows.length === 0) return { title, line };
  return { title, line, extra: { key: rows.map((r) => `${r.name} ${r.line}`).join("|"), node: <Rows rows={rows} /> } };
}
