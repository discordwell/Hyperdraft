// What the game's own rule counts (content/index.ts, the module's `counts`), on the fight's page: a count of the fight
// stands over the hero's head, where a foe's next move stands over a foe's; one kept on each foe is a mark on its plate
// (table.tsx `countChips`). It says its name, its number and the number it turns at. Pointing at it says its sentence, and
// pressing it opens its page of RULES. A game that wants a dial in place of the number draws it here, and keeps
// `data-value-of`: the page's tests hold the number shown to the engine's.

import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { termPage } from "../../../packages/shell/src/wiki/terms.ts";
import type { Count } from "./engine.tsx";
import { glyphs } from "./glyphs.tsx";
import { countField } from "./table.tsx";

function CountMark(props: { readonly count: Count; readonly n: number }) {
  const { count: c, n } = props;
  const tip = useTip({ title: `${c.name} ${n}${c.of === null ? "" : ` of ${c.of}`}`, line: c.says }, { page: termPage(c.id) });
  return (
    <span {...tip} data-count={c.id} role="img" aria-label={`${c.name} ${n}${c.of === null ? "" : ` of ${c.of}`}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "4px 14px 4px 10px", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", borderRadius: 8, fontSize: "var(--fs-lg)", whiteSpace: "nowrap" }}>
      {c.id in glyphs && <Glyph name={c.id} size={24} />}
      <span>{c.name}</span>
      <span style={{ fontSize: "var(--fs-xl)" }}>
        <span data-value-of={countField(c.id)}>{n}</span>
        {c.of !== null && <span style={{ opacity: 0.6 }}>/{c.of}</span>}
      </span>
    </span>
  );
}

/** The fight's own counts, standing on the point `at`. */
export function Counts(props: { readonly counts: readonly Count[]; readonly at: { readonly x: number; readonly y: number } }) {
  const all = props.counts.flatMap((c) => (typeof c.n === "number" ? [{ c, n: c.n }] : []));
  if (all.length === 0) return null;
  return (
    <div data-region="counts" className="row" style={{ position: "absolute", left: props.at.x, top: props.at.y, transform: "translate(-50%, -100%)", gap: 8, flexWrap: "nowrap", zIndex: "var(--z-live)" }}>
      {all.map(({ c, n }) => <CountMark key={c.id} count={c} n={n} />)}
    </div>
  );
}
