// A test hook's sheet of the combat screen's symbols (`__yard.symbols()`):
// every symbol of theme/symbols.ts large and at the size it shows in a fight,
// on its own family's chip, with its name and its tooltip's words, and below
// them the parts built from them (a chip of each family, the status chips, the
// heart tag, the pips, the fist), drawn by the client's own parts in the
// skin's colours, so the set can be photographed and looked at as one sheet.

import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import type { SymbolFamily, SymbolName } from "../theme/symbols.ts";
import { SLOTS, SYMBOLS, SYMBOL_NAMES, SYMBOL_PX, slots, words } from "../theme/symbols.ts";
import { Fist, HeartTag, Pips, StatusChip, Sym, SymChip, chipColours } from "../ui/Sym.tsx";
import type { ChipFamily } from "../ui/Sym.tsx";

/** The size each family shows at in a fight, at 1440 by 900 (ui-v2 section 4). */
export const FIGHT_PX: { readonly [F in SymbolFamily]: number } = {
  attack: SYMBOL_PX.intent,
  room: SYMBOL_PX.intent,
  board: SYMBOL_PX.intent,
  block: SYMBOL_PX.status,
  status: SYMBOL_PX.status,
  drinking: SYMBOL_PX.status,
  case: SYMBOL_PX.tile,
  reward: SYMBOL_PX.tile,
  table: SYMBOL_PX.tile,
  you: 17,
  card: SYMBOL_PX.card,
  symbol: SYMBOL_PX.card,
  step: 14,
  // The run screens draw their symbols at 18 to 22 px (screen R4); the run bar's 18 is the smallest.
  run: 18,
};

/** The chip each family's symbols sit on in the sheet. */
const ON: { readonly [F in SymbolFamily]: ChipFamily | "hurt" | "help" } = {
  attack: "harm",
  room: "harm",
  block: "self",
  status: "hurt",
  drinking: "hurt",
  board: "board",
  case: "case",
  reward: "case",
  you: "harm",
  table: "self",
  card: "self",
  symbol: "board",
  step: "board",
  run: "self",
};

/** Sample values for a template's names, so the sheet shows each tooltip as it would read. */
const SAMPLE: Readonly<Record<string, string | number>> = {
  n: 2,
  m: 20,
  d: 0,
  names: "1 Ragpicker",
  card: "Bruise",
  pile: "discard pile",
  rival: "The Butler",
  result: "Rewrite Search the study",
  step: "Search the study",
  to: "3 of book",
  from: "Call in a Debt",
  name: "the Peacoat",
  ways: "Defeat the Ragpicker, or 3 of lips or book",
  filled: 1,
  size: 4,
  sources: "Pickpocket 4, Goon 2",
  b: 0,
  placed: 1,
  count: 3,
};

export const sampleWords = (name: SymbolName): { readonly title: string; readonly line: string } => words(name, Object.fromEntries(slots(name).map((k) => [k, SAMPLE[k] ?? k])));

function Cell(props: { readonly name: SymbolName; readonly u: number }) {
  const d = SYMBOLS[props.name];
  const w = sampleWords(props.name);
  const on = ON[d.family];
  return (
    <div data-sheet-sym={props.name} title={`${w.title}. ${w.line}`} style={{ ...chipColours("self"), border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 * props.u, padding: 6 * props.u, borderRadius: 6 }}>
      <Sym name={props.name} size={SYMBOL_PX.large * props.u} label={d.name} />
      <span style={{ ...chipColours(on), display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 30 * props.u, height: 30 * props.u, borderRadius: 4, borderWidth: 1.5 }}>
        <Sym name={props.name} size={FIGHT_PX[d.family] * props.u} style={{ color: "var(--glyph)" }} />
      </span>
      <span className="display" style={{ fontSize: 12 * props.u, lineHeight: 1 }}>
        {props.name}
      </span>
    </div>
  );
}

function Row(props: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div data-sheet-row={props.label} style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
      <span className="display" style={{ width: 110, fontSize: 14, color: "var(--paper)" }}>
        {props.label}
      </span>
      {props.children}
    </div>
  );
}

function Sheet(props: { readonly u: number }) {
  const u = props.u;
  return (
    <div style={{ padding: 14 * u, color: "var(--paper)" }}>
      <div className="display" style={{ fontSize: 24 * u, marginBottom: 8 * u }}>
        THE SYMBOLS · {SYMBOL_NAMES.length} · LARGE AND AT FIGHT SIZE
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${78 * u}px, 1fr))`, gap: 5 * u }}>
        {SYMBOL_NAMES.map((n) => (
          <Cell key={n} name={n} u={u} />
        ))}
      </div>
      <Row label="INTENT CHIPS">
        <SymChip family="harm" sym="hook" n={5} label="Hook 5" scale={u} />
        <SymChip family="harm" sym="fist" times={2} n={8} label="Two Swings, 2 hits of 8" scale={u} />
        <SymChip family="harm" sym="fist" n={2} label="Grab 2, then Exposed 2 on you" scale={u}>
          <StatusChip sym="exposed" n={2} kind="hurt" label="Exposed 2" scale={u * 0.85} />
        </SymChip>
        <SymChip family="harm" sym="fist" n={7} label="Punch 7, counting the Exposed 2 the Grab leaves" scale={u} mark={{ sym: "exposed", n: 2 }} />
        <SymChip family="harm" sym="fist" n={5} label="Punch 5, your Exposed gone by then" scale={u} mark={{ sym: "exposed", n: 0 }} />
        <SymChip family="harm" sym="water" n={3} label="Cold water 3" scale={u} />
        <SymChip family="harm" sym="earth" n={9} label="Falling earth 9" scale={u} />
        <SymChip family="harm" sym="reach" n={7} label="Reach 7" scale={u} />
        <SymChip family="self" sym="shield" n={12} label="Block 12 and Grit 2" scale={u}>
          <Sym name="grit" size={24 * u} />
          <span className="display" style={{ fontSize: 26 * u, lineHeight: 1 }}>
            +2
          </span>
        </SymChip>
        <SymChip family="board" sym="arrive" n={1} label="1 Ragpicker comes in" scale={u} />
        <SymChip family="board" sym="again" n={2} label="2 Goons come in again" scale={u} />
        <SymChip family="board" sym="flee" label="Leaves" scale={u} />
        <SymChip family="case" sym="advance" n="+1" label="Advance 1" scale={u} />
        <SymChip family="none" sym="arrive" n={0} label="1 Sewer Rat would come, but six are here: nothing now" scale={u} struck />
        <SymChip family="none" sym="hesitate" label="Hesitates" scale={u} />
      </Row>
      <Row label="STATUS CHIPS">
        <StatusChip sym="exposed" n={2} kind="hurt" label="Exposed 2" scale={u} />
        <StatusChip sym="shaken" n={1} kind="hurt" label="Shaken 1" scale={u} />
        <StatusChip sym="bleeding" n={2} kind="hurt" label="Bleeding 2" scale={u} />
        <StatusChip sym="grit" n={2} kind="help" label="Grit 2" scale={u} />
        <StatusChip sym="shield" n={8} kind="help" label="Block 8" scale={u} />
        <StatusChip sym="drunk" n={3} kind="hurt" label="Drunk 3: misses on 20%, no symbols on 0%" scale={u}>
          <Sym name="miss" size={16 * u} />
          <span className="display" style={{ fontSize: 17 * u }}>
            20%
          </span>
          <Sym name="dead" size={16 * u} />
          <span className="display" style={{ fontSize: 17 * u }}>
            0%
          </span>
        </StatusChip>
      </Row>
      <Row label="HEART · PIPS · FIST">
        <HeartTag loss={25} label="25 HP if you end now" scale={u} />
        <HeartTag loss={9} least causes={<Sym name="hidden" size={17 * u} />} label="At least 9 HP if you end now: your glasses hide the enemies' moves" scale={u} />
        <HeartTag loss={0} label="All blocked" scale={u} />
        <span style={{ display: "inline-flex", padding: 6 * u, background: "var(--chip-board)", color: "var(--chip-board-glyph)", borderRadius: 6 }}>
          <Pips count={3} placed={1} ghost={1} label="1 of 3, 1 more if you end now" scale={u} />
        </span>
        <span style={{ display: "inline-flex", padding: 6 * u, background: "var(--chip-self)", color: "var(--on-chip-self)", borderRadius: 6 }}>
          <Pips count={4} placed={0} ghost={2} label="0 of 4, 2 more if you end now" scale={u} />
        </span>
        <Fist standing={4} label="Fight through: 4 standing" scale={u} />
      </Row>
    </div>
  );
}

/** Mounts the sheet over the page at the screen's scale `u`; returns every symbol's name, family and drawing for measuring. */
export async function mountSymbolSheet(u = 1): Promise<{ readonly symbols: readonly { readonly name: SymbolName; readonly family: SymbolFamily; readonly svg: string; readonly fight: number }[]; readonly slots: typeof SLOTS }> {
  document.getElementById("yard-symbols")?.remove();
  const host = document.createElement("div");
  host.id = "yard-symbols";
  host.style.cssText = "position:fixed;inset:0;overflow:auto;z-index:1000;background:var(--ink)";
  document.body.appendChild(host);
  createRoot(host).render(<Sheet u={u} />);
  for (let i = 0; i < 10; i++) await new Promise<void>((r) => requestAnimationFrame(() => r()));
  return { symbols: SYMBOL_NAMES.map((name) => ({ name, family: SYMBOLS[name].family, svg: SYMBOLS[name].svg, fight: FIGHT_PX[SYMBOLS[name].family] })), slots: SLOTS };
}
