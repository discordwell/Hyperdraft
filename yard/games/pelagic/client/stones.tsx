// Her mana stones (the contract's 3.7): in a fight of Act 2 and 3 each stone gets a colour before anything else. Over the
// mana's cup stand her stones, empty, and three pearls: a pearl pressed goes into the next stone, or is dragged into one;
// a filled stone pressed is empty again. The last one filled is the choice, and the turn begins. After that they stand
// among her sources (`StoneToken`), and give their mana as those do.

import type { CSSProperties, PointerEvent } from "react";
import { useRef, useState } from "react";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { ActionKey, Point, Rect } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { swallowReleaseClick } from "../../../packages/shell/src/ui/click.ts";
import { designPoint, designRect } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { TERM } from "../content/term-ids.ts";
import { actText } from "../mechanics/how.ts";
import { COLOURS, COLOUR_WORD, FALL } from "../mechanics/types.ts";
import type { Colour } from "../mechanics/types.ts";
import { THING } from "./shape.tsx";
import { PLATE } from "./board/skin-paint.ts";

export const stonesKey = (colours: readonly Colour[]): ActionKey => `mech:${FALL}:${actText({ act: "stones", colours })}` as ActionKey;

/** A stone cut in facets, empty or of its colour: `size` round. */
export function Stone(props: { readonly colour: Colour | null; readonly size: number; readonly over?: boolean }) {
  const { colour, size } = props;
  // As a source's token is: dark, ringed in its colour, its mark in the middle; a stone's edge is cut, not round.
  const line = props.over === true ? PLATE.marked : colour === null ? "var(--paper)" : `var(--game-${colour})`;
  return (
    <span aria-hidden="true" data-stone={colour ?? "empty"} style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", width: size, height: size, flex: "none" }}>
      <svg viewBox="0 0 24 24" width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d="M2.2 14L7 4.6L17 3.6L22 12L18 20.6H6.4Z" style={{ fill: "var(--ink)", stroke: line, strokeWidth: props.over === true ? 2.2 : 1.8, strokeLinejoin: "round", ...(colour === null ? { strokeDasharray: "2.6 2" } : {}) }} />
        {colour !== null && <path d="M7 4.6L9 8M17 3.6L15.6 7.6M22 12L18 13M18 20.6L15.6 17M6.4 20.6L8.4 17M2.2 14L6.2 13" style={{ fill: "none", stroke: line, strokeWidth: 1.1, strokeLinecap: "round" }} />}
      </svg>
      {colour !== null && <span style={{ position: "relative", display: "inline-flex" }}><Glyph name={colour} size={Math.round(size * 0.46)} /></span>}
    </span>
  );
}

const ROUND: CSSProperties = { padding: 0, minWidth: 0, minHeight: 0, border: "none", background: "transparent", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", touchAction: "none" };

function Pearl(props: { readonly colour: Colour; readonly size: number; readonly line: string; readonly onPress: () => void; readonly onDown: (e: PointerEvent<HTMLElement>) => void }) {
  const { colour, size } = props;
  const word = COLOUR_WORD[colour];
  const tip = useTip({ title: `${word[0]!.toUpperCase()}${word.slice(1)}`, line: props.line }, { page: THING.term(TERM[colour]) });
  return (
    <span onPointerDown={props.onDown} style={{ display: "inline-flex", touchAction: "none" }}>
      <UiButton control={`stone:${colour}`} label={`${word} for the next stone`} tip={tip} onClick={props.onPress} style={{ ...ROUND, width: size, height: size, cursor: "grab" }}>
        <PearlFace colour={colour} size={size} />
      </UiButton>
    </span>
  );
}

const PearlFace = (props: { readonly colour: Colour; readonly size: number }) => (
  <span aria-hidden="true" style={{ width: props.size, height: props.size, borderRadius: "50%", boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "var(--ink)", border: `4px solid var(--game-${props.colour})`, boxShadow: `inset 0 0 0 1.5px var(--ink), 0 0 12px var(--game-${props.colour})` }}>
    <Glyph name={props.colour} size={Math.round(props.size * 0.62)} />
  </span>
);

/**
 * The choice stands with its foot on `rect`: the mana's cup, or the open water between the food and the hunter, where it
 * covers neither her health nor her fish: on a phone, and where the hunter's kin stand over the cup.
 */
export function StonesChoice(props: { readonly n: number; readonly rect: Rect; readonly phone: boolean; readonly onDone: (key: ActionKey) => void }) {
  const { n, rect, phone } = props;
  const [set, setSet] = useState<readonly (Colour | null)[]>(() => Array.from({ length: n }, () => null));
  const [carried, setCarried] = useState<{ readonly colour: Colour; readonly at: Point; readonly over: number | null } | null>(null);
  const holes = useRef<(HTMLElement | null)[]>([]);
  const fill = (i: number, colour: Colour | null): void => {
    if (i < 0) return;
    const next = set.map((c, j) => (j === i ? colour : c));
    setSet(next);
    if (next.every((c) => c !== null)) props.onDone(stonesKey(next as readonly Colour[]));
  };
  /** The stone a pearl let go at `p` falls into: the nearest it is near. */
  const under = (p: Point): number | null => {
    let best: { readonly i: number; readonly d: number } | null = null;
    holes.current.forEach((el, i) => {
      const r = designRect(el);
      const d = Math.hypot(p.x - r.x - r.w / 2, p.y - r.y - r.h / 2);
      if (el !== null && d < r.w * 1.1 && (best === null || d < best.d)) best = { i, d };
    });
    return (best as { readonly i: number } | null)?.i ?? null;
  };
  const down = (colour: Colour) => (e: PointerEvent<HTMLElement>): void => {
    if (e.button !== 0 || !e.isPrimary) return;
    const from = designPoint(e.clientX, e.clientY);
    let moved = false;
    const stop = (): void => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", stop, true);
      setCarried(null);
    };
    const move = (ev: globalThis.PointerEvent): void => {
      const p = designPoint(ev.clientX, ev.clientY);
      if (!moved && Math.hypot(p.x - from.x, p.y - from.y) < 6) return;
      if (!moved) sayTouch("lift", { kind: "control", id: `stone:${colour}` });
      moved = true;
      setCarried({ colour, at: p, over: under(p) });
    };
    const up = (ev: globalThis.PointerEvent): void => {
      stop();
      if (!moved) return;
      swallowReleaseClick();
      const i = under(designPoint(ev.clientX, ev.clientY));
      // `hole:`: it falls into one, and is not put back.
      sayTouch("back", { kind: "control", id: `${i === null ? "stone" : "hole"}:${colour}` });
      if (i !== null) fill(i, colour);
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", stop, true);
  };
  const [pearl, stone, gap, pad] = phone ? [44, 44, 8, 10] : [58, 62, 13, 18];
  const wide = Math.max(3 * pearl + 2 * gap, n * stone + (n - 1) * gap) + 2 * pad + 5;
  const next = set.indexOf(null);
  const tip = useTip({ title: n === 1 ? "Your mana stone" : "Your mana stones", line: `${n === 1 ? "It gives" : "Each gives"} one mana of its colour every turn of this fight. Choose before you play.` }, { page: THING.term(TERM.stones) });
  return (
    <>
      <div {...tip} data-region="stones" style={{ position: "absolute", left: `max(6px, min(${rect.x + rect.w / 2 - wide / 2}px, calc(100% - ${wide + 6}px)))`, width: wide, boxSizing: "border-box", bottom: `calc(100% - ${rect.y - 8}px)`, zIndex: 20, display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 6 : 11, padding: `${phone ? 8 : 14}px ${pad}px`, background: "var(--ink)", border: "2.5px solid var(--game-glow)", borderRadius: 18, boxShadow: "0 0 34px var(--game-lit)" }}>
        <div style={{ display: "flex", gap }}>
          {COLOURS.map((c) => <Pearl key={c} colour={c} size={pearl} line={`A ${COLOUR_WORD[c]} stone: one ${COLOUR_WORD[c]} mana every turn of this fight.`} onPress={() => fill(next, c)} onDown={down(c)} />)}
        </div>
        <div style={{ display: "flex", gap }}>
          {set.map((c, i) => (
            <span key={i} ref={(el) => void (holes.current[i] = el)} style={{ display: "inline-flex" }}>
              <UiButton control={`stone-${i}`} label={c === null ? `Stone ${i + 1}, empty` : `Stone ${i + 1}, ${COLOUR_WORD[c]}. Press to empty it.`} onClick={() => c !== null && fill(i, null)} style={{ ...ROUND, borderRadius: 10, width: stone, height: stone, cursor: c === null ? "default" : "pointer" }}>
                <Stone colour={c} size={stone} over={carried?.over === i || (carried === null && i === next)} />
              </UiButton>
            </span>
          ))}
        </div>
      </div>
      {carried !== null && (
        <div aria-hidden="true" style={{ position: "absolute", left: carried.at.x - pearl / 2, top: carried.at.y - pearl / 2, zIndex: "var(--z-flight)", pointerEvents: "none" }}>
          <PearlFace colour={carried.colour} size={pearl} />
        </div>
      )}
    </>
  );
}

/** A stone once it has its colour, among her sources. */
export function StoneToken(props: { readonly colour: Colour; readonly size: number; /** Part of a larger anchor of words. */ readonly quiet: boolean }) {
  const word = COLOUR_WORD[props.colour];
  const tip = useTip({ title: `${word[0]!.toUpperCase()}${word.slice(1)} stone`, line: `One ${word} mana every turn of this fight.` }, { page: THING.term(TERM.stones) });
  return (
    <span {...(props.quiet ? {} : tip)} role="img" aria-label={`${word} stone`} style={{ display: "inline-flex" }}>
      <Stone colour={props.colour} size={props.size} />
    </span>
  );
}
