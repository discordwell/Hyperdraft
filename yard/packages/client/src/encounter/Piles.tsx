// The piles (SPEC §4.2; ui-v2 D19): a glyph and a count for the draw pile and
// the discard pile, and for the exhausted cards when there are any. No words:
// what each is, and its key, is its tooltip (the owner, 2026-12-04, BRIEF 5.4:
// "I don't want to read a bunch of language if I don't have to"). Each opens
// its drawer; the draw pile never shows its order. Effects fly to and from
// these buttons by their data-pile.

import { useStore } from "../shared/app/context.tsx";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { words } from "../shared/theme/symbols.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { EncounterModel } from "./model.ts";

type PileKind = "draw" | "discard" | "exhausted";

const PILE: { readonly [K in PileKind]: { readonly sym: SymbolName; readonly key: string | null } } = {
  draw: { sym: "deck", key: "D" },
  discard: { sym: "discard", key: "X" },
  exhausted: { sym: "exhaust", key: null },
};

function Pile(props: { readonly kind: PileKind; readonly n: number; readonly u: number; readonly reduced: boolean; readonly phone?: boolean }) {
  const store = useStore();
  const p = PILE[props.kind];
  const w = words(p.sym, { n: props.n });
  const tip = useTip(w, { reduced: props.reduced });
  const u = props.u;
  return (
    <button
      type="button"
      {...tip}
      data-pile={props.kind}
      data-pile-count={props.n}
      onClick={() => store.openDrawer(props.kind)}
      aria-label={`${w.title}. ${w.line}`}
      style={{ position: "relative", minHeight: 0, minWidth: 0, height: props.phone === true ? 44 : 34 * u, ...(props.phone === true ? { width: "100%", justifyContent: "center" } : {}), padding: `0 ${5 * u}px 0 ${4 * u}px`, display: "inline-flex", alignItems: "center", gap: 3 * u, fontSize: Math.max(12, 20 * u), lineHeight: 1, ...({ "--cut": "var(--btn)" } as object) }}
    >
      <Sym name={p.sym} size={Math.max(12, 18 * u)} />
      {props.n}
      {p.key !== null && (
        <span className="keycap letter" aria-hidden="true" style={{ position: "absolute", right: -6, top: -8 }}>
          {p.key}
        </span>
      )}
    </button>
  );
}

export function Piles(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const pv = props.m.pv;
  const u = props.m.layout.u;
  const phone = props.m.layout.phone === true;
  return (
    // On the phone a column of presses, each 44 tall, over the energy (encounter-phone.ts).
    <div data-region="piles" style={{ display: "flex", gap: 5 * u, flex: "none", flexWrap: "wrap", ...(phone ? { flexDirection: "column", flexWrap: "nowrap", gap: 4 } : {}) }}>
      <Pile kind="draw" n={pv.unseen.length} u={u} reduced={props.reduced} phone={phone} />
      <Pile kind="discard" n={pv.discard.length} u={u} reduced={props.reduced} phone={phone} />
      {pv.exhausted.length > 0 && <Pile kind="exhausted" n={pv.exhausted.length} u={u} reduced={props.reduced} phone={phone} />}
    </div>
  );
}
