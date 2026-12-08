// The effects overlay: one layer over the page with no pointer events, drawing what fx.ts lays on the replay's clock:
// flying cards (drawn by the shell's card face, handed in as `card`), number pops over the plates, and status stamps
// (the game's glyphs). Numbers and symbols only (BRIEF 5.4): a blow's pop is its number, Block's and a heal's a signed
// one.

import type { ReactNode } from "react";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { Clock, GameShape, GlyphSet, Replayer, Size } from "../../game.ts";
import type { Item, Locate } from "./fx.ts";
import { Effects, ease, poseAt } from "./fx.ts";

export type FxLayerProps = {
  readonly replay: Pick<Replayer<GameShape>, "subscribe" | "progress">;
  readonly clock: Clock;
  readonly glyphs: GlyphSet;
  /** A card's face by uid at a size: the shell's card frame, as the views draw it. */
  readonly card: (uid: number, size: Size) => ReactNode;
  /** Where an element stands in the design box (fx.ts `domLocate` unless given). */
  readonly locate?: Locate;
};

/** A pop's text: a blow's number taken, Block or health gained with its sign. */
export const popText = (it: Extract<Item, { kind: "pop" }>): string => (it.of === "hit" ? `-${it.n}` : `+${it.n}`);

function Glyph(props: { readonly glyphs: GlyphSet; readonly name: string; readonly size: number }) {
  const g = props.glyphs[props.name];
  if (g === undefined) return null;
  return <svg viewBox="0 0 24 24" width={props.size} height={props.size} fill="currentColor" aria-hidden="true" dangerouslySetInnerHTML={{ __html: g.svg }} />;
}

export function FxLayer(props: FxLayerProps) {
  const fx = useMemo(() => new Effects(props.replay, props.clock, props.locate), [props.replay, props.clock, props.locate]);
  useEffect(() => () => fx.dispose(), [fx]);
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const t = fx.now();
  const items = fx.active();
  if (t === null || items.length === 0) return null;
  return (
    <div data-region="fx" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {items.map((it) => {
        if (it.kind === "card") {
          if (t < it.keys[0]!.t) return null;
          const base = it.keys[0]!.r;
          const r = poseAt(it.keys, t);
          const k = r.w / Math.max(1, base.w);
          // Scaled rather than laid out again, so a shrinking card keeps its print.
          return (
            <div key={it.id} data-fx="card" data-fx-uid={it.uid} style={{ position: "absolute", left: r.x, top: r.y, width: base.w, height: base.h, transform: `scale(${k})`, transformOrigin: "0 0" }}>
              {props.card(it.uid, { w: base.w, h: base.h })}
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
        const dy = -36 * ease(f);
        return (
          <div key={it.id} data-fx="pop" data-fx-of={it.of} style={{ position: "absolute", left: it.at.x - 60, width: 120, top: it.at.y + dy - 28, textAlign: "center", opacity: f > 0.8 ? 1 - (f - 0.8) / 0.2 : 1 }}>
            <span style={{ fontSize: 28, lineHeight: 1, fontWeight: 700, whiteSpace: "nowrap" }}>{popText(it)}</span>
          </div>
        );
      })}
    </div>
  );
}
