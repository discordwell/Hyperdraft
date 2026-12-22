// A toy's page: the game's bar, water and band in the game's own places (client/table.tsx `layoutOf`), with the toy's rule
// in between. `mount(toy)` is all a toy's main.tsx calls.

import type { CSSProperties, ReactNode } from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { trackInput } from "../../../../packages/shell/src/app/input.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { useViewport } from "../../../../packages/shell/src/app/viewport.ts";
import type { GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { DEFAULT_SETTINGS } from "../../../../packages/shell/src/game.ts";
import { installSkin } from "../../../../packages/shell/src/theme/css.ts";
import { installTouchPage } from "../../../../packages/shell/src/theme/touch.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { measureOf } from "../../client/board/measure.ts";
import { DOOM, LOSS, PLATE } from "../../client/board/skin-paint.ts";
import { drawing } from "../../client/flat.tsx";
import { glyphs } from "../../client/glyphs.tsx";
import { skins } from "../../client/skin.tsx";
import { layoutOf } from "../../client/table.tsx";
import { cup, endTurnShell } from "../../skin/ui.ts";
import { COLOURS, pictureOf } from "./cards.ts";
import { Cards } from "./hand.tsx";
import { Numbers } from "./numbers.tsx";
import { Stage } from "./stage.tsx";
import type { Toy } from "./table.ts";
import { Table } from "./table.ts";

const skin = skins.skins[0]!;

/** What the shell's Card, Glyph and Art read of the store: the skin, the marks and the pictures. */
const shell = {
  game: { glyphs, words: { keywords: [], title: "Pelagic" }, art: { hero: "maren", picture: () => null, figure: () => null, standIn: (key: string) => (key.startsWith("toy/") ? pictureOf(key.slice(4)) : drawing(key)) } },
  skin,
  fx: { subscribe: () => () => {}, flying: () => false },
  subscribe: () => () => {},
  getSnapshot: () => SNAP,
};
const SNAP = { shell: { settings: { ...DEFAULT_SETTINGS, labels: false } } };

const CUP = cup();
const SHELL = endTurnShell();
const CHIP: CSSProperties = { background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", borderRadius: 12, padding: 0, minWidth: 0, minHeight: 0, boxSizing: "border-box" };

export function mount<X>(toy: Toy<X>): Table<X> {
  installSkin(skin);
  installTouchPage();
  trackInput();
  const table = new Table<X>(toy);
  createRoot(document.getElementById("toy")!).render(
    <StoreContext.Provider value={shell as unknown as Store<GameShape>}>
      <Page table={table as unknown as Table} />
    </StoreContext.Provider>,
  );
  return table;
}

function Page(props: { readonly table: Table }) {
  const { table: t } = props;
  useSyncExternalStore(t.subscribe, t.version, t.version);
  const port = useViewport();
  const front = useRef<HTMLCanvasElement>(null);
  const [first] = useState(() => boxOf({ w: 1440, h: 900 }, ["desk", "phone"]));
  const found = boxOf(port, ["desk", "phone"], port.insets);
  const box = found.ok ? found.box : first.ok ? { ...first.box, scale: Math.min(port.w / 1440, port.h / 900), offset: { x: 0, y: 0 } } : null!;
  const phone = box.form === "phone";
  const laid = layoutOf(box);
  // No toy has the game's ink button: its place is the hand's, or on a desk the sources'.
  const l = phone ? { ...laid, hand: { ...laid.hand, w: laid.undo.x - 8 - laid.hand.x } } : { ...laid, sources: { ...laid.sources, x: laid.hand.x + laid.hand.w + 6, w: laid.endTurn.x - laid.hand.x - laid.hand.w - 14 } };
  const plain = measureOf(l.stage, phone);
  const measure = t.toy.lays?.(plain) ?? plain;
  t.measure = measure;
  const view = t.shown();
  const { fight: f } = t;
  const bar = phone ? 48 : 36;
  const deck = phone ? { x: box.size.w / 2 - 40, y: bar / 2 } : { x: l.piles!.x + 14, y: l.piles!.y + 14 };
  const verdict = f.over ?? view.board.verdict;
  const undo = t.past.at(-1) ?? null;
  const over = f.over !== null && t.playing === null;
  const piles = <Piles deck={f.deck.length} spent={f.spent.length} size={phone ? 16 : 20} row={phone} />;
  return (
    <BoxContext.Provider value={box}>
      <div data-region="app" data-form={box.form} data-resting={t.resting ? "" : undefined} onPointerDownCapture={(e) => {
        t.hurry();
        t.lower(e.target);
      }} style={{ position: "absolute", left: box.offset.x, top: box.offset.y, width: box.size.w, height: box.size.h, transform: `scale(${box.scale})`, transformOrigin: "0 0", overflow: "clip", userSelect: "none", WebkitUserSelect: "none" }}>
        <Stage key={`${phone}`} table={t} rect={l.stage} box={box} front={front} />
        <Numbers table={t} view={view} rect={l.stage} measure={measure} />

        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "var(--ink)", borderBottom: "var(--stroke-hair) solid var(--line)", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {phone && piles}
          <Again onPress={() => t.again()} style={{ position: "absolute", right: phone ? 4 : 10, top: 0, height: bar - 2, width: phone ? 48 : 40 }} size={phone ? 22 : 20} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)" }} />
        {l.piles !== null && <div style={{ ...at(l.piles) }}>{piles}</div>}

        <Mana table={t} rect={l.sources} size={phone ? 16 : 28} phone={phone} />
        {l.verdict !== null && verdict !== null && <Verdict verdict={verdict} rect={l.verdict} />}
        <button type="button" className="display" data-control="undo" disabled={undo === null || (!t.resting && !over)} onClick={() => t.undo()} style={{ ...at(l.undo), ...CHIP, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, lineHeight: 1, textTransform: "none", cursor: undo === null ? "default" : "pointer", opacity: undo === null ? 0.55 : 1 }}>
          <span style={{ fontSize: phone ? 13 : 16, display: "inline-flex", alignItems: "center", gap: phone ? 3 : 6 }}>
            <svg width={phone ? 14 : 18} height={phone ? 14 : 18} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}><path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3" style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" }} /></svg>
            UNDO
          </span>
          {undo !== null && <span data-undo-word="" style={{ fontSize: phone ? 10.5 : undo.word.length > 11 ? 10 : 11, letterSpacing: undo.word.length > 11 ? -0.2 : undefined, maxWidth: l.undo.w - 4, overflow: "hidden", textAlign: "center", ...(phone ? { whiteSpace: "normal" } : { textOverflow: "ellipsis", whiteSpace: "nowrap" }) }}>{undo.word}</span>}
        </button>
        {/* The shell frames any button under a mouse, and this one is round: it brightens instead. */}
        <style>{`[data-control="end-turn"]:hover:not(:focus-visible), [data-control="again"]:hover:not(:focus-visible) { outline: none !important; filter: brightness(1.09); }`}</style>
        <button type="button" data-control={over ? "again" : "end-turn"} aria-label={over ? "Start again" : "End turn"} disabled={!over && !t.resting} onClick={() => (over ? t.again() : t.endTurn())} style={{ ...at(l.endTurn), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", boxShadow: "none", cursor: "pointer", color: "var(--paper)" }}>
          {over ? <RoundAgain /> : <EndTurn phone={phone} verdict={t.playing === null ? view.board.verdict : null} dim={!t.resting} />}
        </button>

        <Cards table={t} box={box} layout={l} deck={deck} />
        {t.toy.page?.({ table: t, view, water: l.stage, measure })}
        <canvas ref={front} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 1000 }} />
      </div>
    </BoxContext.Provider>
  );
}

const ROUND = "M19.5 12a7.5 7.5 0 1 1-2.3-5.4M17.6 2.6v4.6h-4.6";
function Again(props: { readonly onPress: () => void; readonly style: CSSProperties; readonly size: number }) {
  return (
    <button type="button" data-control="start-again" aria-label="Start again" onClick={props.onPress} style={{ ...props.style, minWidth: 0, minHeight: 0, padding: 0, background: "transparent", border: "none", color: "var(--paper)", display: "grid", placeItems: "center", cursor: "pointer" }}>
      <svg width={props.size} height={props.size} viewBox="0 0 24 24" aria-hidden="true"><path d={ROUND} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.3, strokeLinecap: "round", strokeLinejoin: "round" }} /></svg>
    </button>
  );
}
/** Where END TURN stood, once the fight is over: round again. */
const RoundAgain = () => (
  <svg viewBox="-58 -58 116 116" aria-hidden="true" style={{ width: "100%", height: "100%" }}>
    <circle r={56} style={{ fill: "var(--ink)" }} /><circle r={52} style={{ fill: "var(--paper)" }} /><circle r={47} style={{ fill: "var(--game-glow)" }} />
    <g transform="translate(-36 -36) scale(3)"><path d={ROUND} style={{ fill: "none", stroke: "var(--ink)", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" }} /></g>
  </svg>
);

const WORDS = { dies: "YOU DIE", wins: "YOU WIN" } as const;
/** The words of a turn that ends the fight, as the game says them (client/fight.tsx `VERDICT`). */
function Verdict(props: { readonly verdict: "wins" | "dies"; readonly rect: Rect }) {
  const look: CSSProperties = props.verdict === "dies" ? PLATE.dying : { background: "var(--game-glow)", color: "var(--ink)", borderColor: "var(--paper)" };
  return (
    <div data-verdict={props.verdict} className="display" style={{ ...at(props.rect), ...look, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxSizing: "border-box", border: "2.5px solid", borderRadius: 12, fontSize: 27, fontWeight: 850, lineHeight: 1, letterSpacing: 0.6, whiteSpace: "nowrap" }}>
      <Glyph name={props.verdict === "dies" ? "dies" : "strike"} size={24} />
      {WORDS[props.verdict]}
    </div>
  );
}

/** END TURN's shell (client/fight.tsx `EndTurnFace`). */
function EndTurn(props: { readonly phone: boolean; readonly verdict: "wins" | "dies" | null; readonly dim: boolean }) {
  const { phone, verdict } = props;
  const doomed = verdict === "dies";
  return (
    <span style={{ position: "relative", display: "flex", width: "100%", height: "100%", alignItems: "flex-end", justifyContent: "center", opacity: props.dim ? 0.55 : 1, transition: "opacity .2s" }}>
      <svg aria-hidden="true" viewBox="-58 -58 116 116" style={{ position: "absolute", left: "50%", top: 0, height: phone ? "100%" : "92%", aspectRatio: "1", transform: "translateX(-50%)", ...(doomed ? { filter: "hue-rotate(228deg) saturate(1.1) brightness(.78)" } : {}) }} dangerouslySetInnerHTML={{ __html: SHELL }} />
      <span className="display" style={{ position: "relative", width: "100%", padding: phone ? "3px 0" : "6px 0", borderRadius: phone && verdict !== null ? 10 : 999, background: doomed ? DOOM : "var(--ink)", color: "var(--paper)", fontSize: phone ? 14 : 20, lineHeight: 1.05, textAlign: "center", whiteSpace: "nowrap", border: `var(--stroke-hair) solid ${doomed ? LOSS : "var(--line)"}` }}>
        {phone && verdict !== null && <span style={{ display: "block", fontSize: 18, fontWeight: 850, color: doomed ? LOSS : "var(--game-glow)" }}>{WORDS[verdict]}</span>}
        END TURN
      </span>
    </span>
  );
}

function Piles(props: { readonly deck: number; readonly spent: number; readonly size: number; readonly row: boolean }) {
  const card = (x: number, y: number, turn: number, fill: string, key: string): ReactNode => <rect key={key} x={x} y={y} width={11} height={15} rx={2} transform={`rotate(${turn} ${x + 5.5} ${y + 7.5})`} style={{ fill, stroke: "var(--line)", strokeWidth: 1.4 }} />;
  const pile = (n: number, marks: ReactNode, name: string): ReactNode => (
    <span data-pile={name} data-n={n} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: props.size, lineHeight: 1, color: "var(--paper)" }}>
      <svg aria-hidden="true" width={props.size * 1.3} height={props.size * 1.3} viewBox="0 0 24 24" style={{ overflow: "visible" }}>{marks}</svg>
      {n}
    </span>
  );
  return (
    <div style={{ display: "flex", flexDirection: props.row ? "row" : "column", gap: props.row ? 22 : 16, alignItems: "flex-start" }}>
      {pile(props.deck, [card(8, 6, 0, "var(--chip-frame)", "a"), card(5, 3, 0, "var(--chip)", "b"), <circle key="c" cx={10.5} cy={10.5} r={3} style={{ fill: "none", stroke: "var(--line)", strokeWidth: 1.2 }} />], "deck")}
      {pile(props.spent, [card(4, 5, -16, "var(--paper)", "a"), card(9, 4, 12, "var(--paper)", "b")], "spent")}
    </div>
  );
}

/** The sources laid and the mana they gave, in the shell's cup (client/fight.tsx `Sources`, `ManaCup`); what a held card would take is already out of it. */
function Mana(props: { readonly table: Table; readonly rect: Rect; readonly size: number; readonly phone: boolean }) {
  const { table: t, rect, phone } = props;
  // More than there is room for are smaller.
  const size = Math.min(props.size, Math.floor(rect.w / Math.max(1, t.fight.sources.length)) - 3);
  const f = t.held?.run != null && t.held.way?.hint !== true ? t.held.run.f : t.playing?.key === "end" ? t.playing.from : t.fight;
  const now = COLOURS.reduce((n, c) => n + f.mana[c], 0);
  // With no source laid the cup has the corner to itself, and is as a desk's.
  const low = phone && f.sources.length > 0;
  const cupH = phone ? (low ? 31 : 50) : Math.max(36, Math.min(70, rect.h - size - 7));
  const cupW = low ? rect.w : Math.min(rect.w, Math.round(cupH * (f.sources.length > 0 ? 1.4 : 1.66)));
  const mark = (c: string, n: number): ReactNode => <Glyph key={c} name={c} size={n} />;
  return (
    <div data-mana={now} style={{ ...at(rect), display: "flex", flexDirection: "column", gap: low ? 2 : 3, justifyContent: "flex-end", alignItems: "center", pointerEvents: "none" }}>
      <div style={{ display: "flex", gap: 3, justifyContent: "center" }}>
        {f.sources.map((s, i) => (
          <span key={i} style={{ ...CHIP, width: size, height: size, borderRadius: size / 2, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{s.colours.map((c) => mark(c, Math.round(size * 0.7)))}</span>
        ))}
      </div>
      <div style={{ position: "relative", width: cupW, height: cupH, flex: "none" }}>
        <svg aria-hidden="true" viewBox="-76 -54 152 108" preserveAspectRatio="none" width={cupW} height={cupH} style={{ position: "absolute", inset: 0 }} dangerouslySetInnerHTML={{ __html: CUP }} />
        {/* Inside the cloud's own edge (skin/ui.ts `cup`): how much there is, and under it of what. */}
        <span className="display" style={{ position: "absolute", inset: low ? "20% 9% 18% 11%" : "19% 6% 17%", display: "flex", flexDirection: low ? "row" : "column", alignItems: "center", justifyContent: low ? "space-between" : "center", gap: phone ? 1 : 3, lineHeight: 1 }}>
          <span style={{ fontSize: low ? 19 : Math.round(cupH * 0.35), color: "var(--game-glow)" }}>{now}</span>
          <span style={{ display: "flex", justifyContent: "center", gap: phone ? 3 : 5, color: "var(--paper)", fontSize: phone ? 11 : 13 }}>
            {COLOURS.filter((c) => f.mana[c] > 0).map((c) => <span key={c} style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>{mark(c, phone ? 11 : 14)}{f.mana[c]}</span>)}
          </span>
        </span>
      </div>
    </div>
  );
}
