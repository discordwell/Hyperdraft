// The effects overlay: one layer over the page with no pointer events, drawing what fx.ts lays on the replay's clock:
// flying cards (copies of the cards the page draws), number pops over the plates, and status stamps (the game's
// glyphs). Numbers and symbols only (BRIEF 5.4): a blow's pop is its number, Block's and a heal's a signed one; at
// motion off it is a mark that stands still beside the plate's number while that changes.

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { GlyphSet } from "../../game.ts";
import type { Effects, Item } from "./fx.ts";
import type { NumberLook } from "./numbers.ts";
import { ease, poseAt } from "./fx.ts";

export type FxLayerProps = {
  /** The page's effects (the store's `fx`). */
  readonly fx: Effects;
  readonly glyphs: GlyphSet;
  /** The game's own picture of a number (`GameClient.numbers`). */
  readonly numbers?: Pick<NumberLook, "Draw">;
};

/** The dark edge that keeps a number read over any picture under it (white on a white machine said nothing). */
const POP_EDGE = "0 0 3px var(--ground), 0 0 3px var(--ground), 0 0 8px var(--ground)";

/** A pop's text: a blow's number taken, by health or by Block, and Block or health gained with its sign. */
export const popText = (it: Extract<Item, { kind: "pop" }>): string => (it.of === "hit" || it.of === "blocked" ? `-${it.n}` : `+${it.n}`);

function Glyph(props: { readonly glyphs: GlyphSet; readonly name: string; readonly size: number }) {
  const g = props.glyphs[props.name];
  if (g === undefined) return null;
  return <svg viewBox="0 0 24 24" width={props.size} height={props.size} fill="currentColor" aria-hidden="true" dangerouslySetInnerHTML={{ __html: g.svg }} />;
}

/** A copy of a card the page draws, put in place once. */
function Copy(props: { readonly node: Element }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const b = box.current;
    if (b === null) return;
    b.replaceChildren(props.node);
  }, [props.node]);
  return <div ref={box} />;
}

export function FxLayer(props: FxLayerProps) {
  const fx = props.fx;
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const items = fx.active();
  if (items.length === 0) return null;
  return (
    <div data-region="fx" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {items.map((it) => {
        const t = fx.timeOf(it) ?? 0;
        if (it.kind === "card") {
          if (it.keys === null || it.clone === null || t < it.keys[0]!.t) return null;
          const r = poseAt(it.keys, t);
          // Scaled rather than laid out again, so a shrinking card keeps its print.
          return (
            <div key={it.id} data-fx="card" data-fx-uid={it.uid} style={{ position: "absolute", left: r.x, top: r.y, width: it.size.w, height: it.size.h, transform: `scale(${r.w / Math.max(1, it.size.w)})`, transformOrigin: "0 0", ...(it.fades === undefined ? {} : { opacity: 1 - Math.min(1, Math.max(0, (t - it.fades) / Math.max(1, it.until - it.fades))) }) }}>
              <Copy node={it.clone} />
            </div>
          );
        }
        if (t < it.from) return null;
        const f = (t - it.from) / Math.max(1, it.until - it.from);
        if (it.kind === "stamp") {
          // Slams on large, holds, and drops toward the plate's chips as it shrinks.
          const slam = f < 0.3 ? 1 + 0.8 * (1 - ease(f / 0.3)) : f > 0.75 ? 1 - 0.4 * ((f - 0.75) / 0.25) : 1;
          const drop = f > 0.75 ? ((f - 0.75) / 0.25) * it.at.h * 0.6 : 0;
          const size = Math.max(28, Math.min(48, it.at.h * 1.4));
          return (
            <div key={it.id} data-fx="stamp" data-fx-glyph={it.glyph} style={{ position: "absolute", left: it.at.x + it.at.w / 2 - size / 2, top: it.at.y - size - 6 + drop, width: size, height: size, transform: `scale(${slam})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Glyph glyphs={props.glyphs} name={it.glyph} size={size} />
            </div>
          );
        }
        if (it.own !== undefined && props.numbers !== undefined) {
          const { r, pace } = it.own, { Draw } = props.numbers;
          return (
            <div key={it.id} data-fx="pop" data-fx-of={it.of} data-fx-who={it.own.who} data-fx-still={it.still ? "true" : undefined} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
              <Draw of={it.of} n={it.n} w={r.w} h={r.h} age={(t - it.from) / pace} left={(it.until - t) / pace} still={it.still} />
            </div>
          );
        }
        // At motion off the number stands still beside the plate until it goes.
        const dy = it.still ? 0 : -36 * ease(f);
        const opacity = it.still || f <= 0.8 ? 1 : 1 - (f - 0.8) / 0.2;
        const size = Math.round(28 * (1 + 2 * it.force));
        const wide = 120 + 240 * it.force;
        const slam = it.still || it.force === 0 ? undefined : `scale(${1 + it.force * (1 - ease(Math.min(1, f / 0.15)))})`;
        return (
          <div key={it.id} data-fx="pop" data-fx-of={it.of} data-fx-still={it.still ? "true" : undefined} style={{ position: "absolute", left: it.at.x - wide / 2, width: wide, top: it.at.y + dy - size, textAlign: "center", opacity, transform: slam }}>
            <span style={{ fontSize: size, lineHeight: 1, fontWeight: 700, whiteSpace: "nowrap", textShadow: it.force > 0 ? "0 0 4px var(--ink), 0 2px 0 var(--ink)" : POP_EDGE, ...(it.of === "blocked" ? { display: "inline-flex", alignItems: "center", gap: 4 } : {}) }}>
              {/* What Block took is said on its shield: it was "-0" over the figure, which said nothing of it. */}
              {it.of === "blocked" && <Glyph glyphs={props.glyphs} name={props.glyphs["guard"] === undefined ? "block" : "guard"} size={26} />}
              {popText(it)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
