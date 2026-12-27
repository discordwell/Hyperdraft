// The effects overlay: one layer over the page with no pointer events, drawing what fx.ts lays on the replay's clock:
// flying cards (copies of the cards the page draws), number pops over the plates, and status stamps (the game's
// glyphs). Numbers and symbols only (BRIEF 5.4): a blow's pop is its number, Block's and a heal's a signed one; at
// motion off it is a mark that stands still beside the plate's number while that changes.

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { DrawnAt, FigureId, GlyphSet, Travelled } from "../../game.ts";
import { CardBack } from "../../ui/card/Card.tsx";
import { wholeOf } from "../../ui/card/faces.ts";
import type { Effects, Item } from "./fx.ts";
import type { NumberLook, StampLook } from "./numbers.ts";
import { ON_BODY, ease, poseAt, turnedUp } from "./fx.ts";

export type FxLayerProps = {
  /** The page's effects (the store's `fx`). */
  readonly fx: Effects;
  readonly glyphs: GlyphSet;
  /** The game's own picture of a number (`GameClient.numbers`). */
  readonly numbers?: Pick<NumberLook, "Draw">;
  /** The game's own picture of a status gained (`GameClient.stamps`). */
  readonly stamps?: Pick<StampLook, "Draw">;
  /** How far the picture they lie on has gone (game.ts `StageApi.travelled`): they go with it. */
  readonly travelled?: () => Travelled | null;
  /** Where a figure is drawn now (game.ts `StageApi.drawnAt`). */
  readonly drawnAt?: (who: FigureId) => DrawnAt | null;
};
type Spot = { readonly x: number; readonly y: number };

/** How far a figure moves under its number before that goes along, px: the blow's own jolt does not shake it. */
const LOOSE = 20;
/**
 * How far a number has gone with the figure it is on, which stood at `was` as it landed. Regression (filmed, 2026-12-23): he
 * leapt back from the door, and what it had taken of him hung in the empty air for half a second.
 */
function goneWith(was: Spot, now: Spot): Spot {
  const x = now.x - was.x, y = now.y - was.y, far = Math.hypot(x, y), k = far <= LOOSE ? 0 : 1 - LOOSE / far;
  return { x: x * k, y: y * k };
}

/** The dark edge that keeps a number read over any picture under it (white on a white machine said nothing). */
const POP_EDGE = "0 0 3px var(--ground), 0 0 3px var(--ground), 0 0 8px var(--ground)";

type Pop = Extract<Item, { kind: "pop" }>;
const popSign = (it: Pop): string => (it.of === "hit" || it.of === "blocked" ? "-" : "+");
/** A number as it is written, a comma at each thousand. */
const popNumber = (it: Pop): string => it.n.toLocaleString("en-US");

/**
 * A number's size by the force behind it: a game's sheet may set the least (`--game-pop-least`) and what the greatest adds
 * (`--game-pop-more`), and a size none is under, however little is behind it (`--game-pop-floor`). One on a figure stays
 * inside the width it is given, and one over its head inside what the page has over that.
 */
const popSize = (it: Pop): string => {
  const size = `max(var(--game-pop-floor, 0px), calc(var(--game-pop-least, 28px) + ${it.force} * var(--game-pop-more, 56px)))`;
  return it.room === null ? size : `min(${size}, ${Math.round(Math.min(it.room / (popNumber(it).length * SIGN_EM), it.over === true ? it.at.y / SLAM : Infinity))}px)`;
};
/** A number hit in is so much larger at first. */
const SLAM = 1.25;
/** A sign of a number at its widest, in em of its size. */
const SIGN_EM = 0.62;
/** How far a number rises as it goes. */
const POP_RISE = 36;

/**
 * A blow's number on the figure it hit: there on the blow's own frame and hit in a little further, still while the blow is
 * read, then up and away. Its sign is an element of its own (`data-fx-sign`), for a game whose sheet leaves it out.
 */
function OnBody(props: { readonly it: Pop; readonly since: number; readonly left: number; readonly strays: number; readonly glyphs: GlyphSet }) {
  const { it, since, left, strays } = props;
  const going = it.still ? 0 : Math.min(1, Math.max(0, 1 - left / ON_BODY.goes));
  const slam = it.still ? 1 : 1 + (SLAM - 1) * (1 - ease(Math.min(1, since / ON_BODY.lands)));
  return (
    <div data-fx="pop" data-fx-of={it.of} data-fx-who={it.who} data-fx-still={it.still ? "true" : undefined} style={{ position: "absolute", left: it.at.x + strays, top: it.at.y - POP_RISE * going ** 2, opacity: 1 - going, transform: `translate(-50%, ${it.over === true ? "-100%" : "-50%"}) scale(${slam})`, transformOrigin: it.over === true ? "50% 100%" : undefined }}>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: "0.12em", fontSize: popSize(it), lineHeight: 1, whiteSpace: "nowrap", color: it.force > 0.45 ? "var(--game-pop-hot, inherit)" : undefined, textShadow: "var(--game-pop-edge, 0 0 4px var(--ink), 0 2px 0 var(--ink))" }}>
        {it.of === "blocked" && <Glyph glyphs={props.glyphs} name={props.glyphs["guard"] === undefined ? "block" : "guard"} size="0.72em" />}
        <span>
          <span data-fx-sign={popSign(it)}>{popSign(it)}</span>
          {popNumber(it)}
        </span>
      </span>
    </div>
  );
}

function Glyph(props: { readonly glyphs: GlyphSet; readonly name: string; readonly size: number | string }) {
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

type Size = { readonly w: number; readonly h: number };
/** A card in flight: whole where the page showed a strip of it, else the copy of what the page drew. */
const Flies = ({ node, size }: { readonly node: Element; readonly size: Size }) => wholeOf(node)?.(size.w, size.h) ?? <Copy node={node} />;

/** How high over the straight way a piece flies that crosses over, px. */
const ARC = 48;

/** A card on its way from a pile it lay face down in, turned up as far as `u`: its back, then its face. */
function Turned(props: { readonly node: Element; readonly size: Size; readonly u: number }) {
  const { u } = props;
  return (
    <div data-fx-face={u < 0.5 ? "down" : "up"} style={{ width: props.size.w, height: props.size.h, transform: `scaleX(${Math.abs(Math.cos(Math.PI * u))})` }}>
      {u < 0.5 ? <CardBack w={props.size.w} h={props.size.h} /> : <Flies node={props.node} size={props.size} />}
    </div>
  );
}

export function FxLayer(props: FxLayerProps) {
  const fx = props.fx;
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const items = fx.active(), factor = fx.factor();
  /** Where whoever each number is on was drawn as it landed, and last. */
  const landed = useRef(new Map<string, { readonly was: DrawnAt; readonly last: DrawnAt }>());
  for (const id of landed.current.keys()) if (!items.some((it) => it.id === id)) landed.current.delete(id);
  if (items.length === 0) return null;
  const gone = props.travelled?.() ?? null;
  return (
    <div data-region="fx" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", ...(gone === null ? {} : { transform: `scale(${gone.nearer}) translateX(${-gone.x}px)`, transformOrigin: `${gone.from.x}px ${gone.from.y}px` }) }}>
      {items.map((it) => {
        const t = fx.timeOf(it) ?? 0;
        if (it.kind === "card") {
          if (it.keys === null || it.clone === null || t < it.keys[0]!.t) return null;
          const r = poseAt(it.keys, t);
          // Scaled rather than laid out again, so a shrinking card keeps its print.
          return (
            <div key={it.id} data-fx="card" data-fx-uid={it.uid} style={{ position: "absolute", left: r.x, top: r.y, width: it.size.w, height: it.size.h, transform: `scale(${r.w / Math.max(1, it.size.w)})`, transformOrigin: "0 0", ...(it.fades === undefined ? {} : { opacity: 1 - Math.min(1, Math.max(0, (t - it.fades) / Math.max(1, it.until - it.fades))) }) }}>
              {it.turns !== undefined ? <Turned node={it.clone} size={it.size} u={turnedUp({ goes: it.goes, turns: it.turns }, t)} /> : <Flies node={it.clone} size={it.size} />}
            </div>
          );
        }
        if (t < it.from) return null;
        if (it.kind === "stamp" && it.own !== undefined && props.stamps !== undefined) {
          const { who, delta, pace } = it.own, { Draw } = props.stamps;
          return <Draw key={it.id} who={who} glyph={it.glyph} delta={delta} age={(t - it.from) / pace} left={(it.until - t) / pace} />;
        }
        if (it.kind === "piece") {
          const w = Math.min(1, (t - it.from) / Math.max(1, it.until - it.from)), size = 24;
          // To him where he stands now. Regression (filmed, 2026-12-24): the coins he had shaken out of her flew past him to his empty place.
          const to = it.to.x + (props.drawnAt?.(it.who)?.strays ?? 0);
          return (
            <div key={it.id} data-fx="piece" data-fx-glyph={it.glyph} style={{ position: "absolute", left: it.at.x + (to - it.at.x) * ease(w) - size / 2, top: it.at.y + (it.to.y - it.at.y) * ease(w) - ARC * Math.sin(Math.PI * w) - size / 2, width: size, height: size, transform: `scale(${1 - 0.3 * w * w})` }}>
              <Glyph glyphs={props.glyphs} name={it.glyph} size={size} />
            </div>
          );
        }
        // One that comes across is on its way first, as large as it slams on.
        const way = it.kind === "stamp" && it.lands > 0 ? Math.min(1, (t - it.from) / it.lands) : 1;
        const from = it.kind === "stamp" ? it.from + it.lands : it.from;
        const f = Math.max(0, t - from) / Math.max(1, it.until - from);
        if (it.kind === "stamp") {
          // Slams on large, holds, and drops toward the plate's chips as it shrinks.
          const slam = way < 1 ? 1 + 0.4 * ease(way) : it.comes !== null && f < 0.15 ? 1 + 0.4 * (1 - ease(f / 0.15)) : it.comes !== null && f <= 0.75 ? 1 : f < 0.3 ? 1 + 0.8 * (1 - ease(f / 0.3)) : f > 0.75 ? 1 - 0.4 * ((f - 0.75) / 0.25) : 1;
          const drop = f > 0.75 ? ((f - 0.75) / 0.25) * it.at.h * 0.6 : 0;
          const size = Math.max(28, Math.min(48, it.at.h * 1.4));
          const x = it.at.x + it.at.w / 2, y = it.at.y - size / 2 - 6;
          const [left, top] = it.comes === null ? [x, y] : [it.comes.x + (x - it.comes.x) * ease(way), it.comes.y + (y - it.comes.y) * ease(way)];
          return (
            <div key={it.id} data-fx="stamp" data-fx-glyph={it.glyph} style={{ position: "absolute", left: left - size / 2, top: top - size / 2 + drop, width: size, height: size, transform: `scale(${slam})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Glyph glyphs={props.glyphs} name={it.glyph} size={size} />
            </div>
          );
        }
        if (it.own !== undefined && props.numbers !== undefined) {
          const { r, pace } = it.own, { Draw } = props.numbers;
          const after = it.of !== "hit" ? Infinity : Math.min(...items.map((x) => (x.kind === "pop" && x.own !== undefined && x.of === "hit" && x.who === it.who && x.from > it.from && x.from <= t ? x.from : Infinity)));
          const on = landed.current.get(it.id), now = it.still ? null : (props.drawnAt?.(it.who) ?? on?.last ?? null);
          if (now !== null) landed.current.set(it.id, { was: on?.was ?? now, last: now });
          const was = on?.was ?? now;
          // One laid by the plate of somebody who is elsewhere stays by that plate: a moth's in a cage that burst flew beside it over another (filmed, 2026-12-23).
          const goes = now === null || was === null || Math.abs(r.x + r.w / 2 - was.x) > (was.w + r.w) / 2 ? null : goneWith(was, now);
          return (
            <div key={it.id} data-fx="pop" data-fx-of={it.of} data-fx-who={it.who} data-fx-still={it.still ? "true" : undefined} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, ...(goes === null ? {} : { translate: `${goes.x}px ${goes.y}px` }) }}>
              <Draw who={it.who} of={it.of} n={it.n} w={r.w} h={r.h} age={(t - it.from) / pace} left={(it.until - t) / pace} still={it.still} {...(after === Infinity ? {} : { next: (t - after) / pace })} />
            </div>
          );
        }
        if (it.room !== null) return <OnBody key={it.id} it={it} since={(t - it.from) / factor} left={(it.until - t) / factor} strays={props.drawnAt?.(it.who)?.strays ?? 0} glyphs={props.glyphs} />;
        // At motion off the number stands still beside the plate until it goes.
        const dy = it.still ? 0 : -36 * ease(f);
        const opacity = it.still || f <= 0.8 ? 1 : 1 - (f - 0.8) / 0.2;
        const wide = 120 + 240 * it.force;
        const slam = it.still || it.force === 0 ? undefined : `scale(${1 + it.force * (1 - ease(Math.min(1, f / 0.15)))})`;
        return (
          <div key={it.id} data-fx="pop" data-fx-of={it.of} data-fx-who={it.who} data-fx-still={it.still ? "true" : undefined} style={{ position: "absolute", left: it.at.x - wide / 2, width: wide, top: `calc(${it.at.y + dy}px - ${popSize(it)})`, textAlign: "center", opacity, transform: slam }}>
            <span style={{ fontFamily: "var(--font-display)", fontSize: popSize(it), lineHeight: 1, fontWeight: 700, whiteSpace: "nowrap", textShadow: it.force > 0 ? "0 0 4px var(--ink), 0 2px 0 var(--ink)" : POP_EDGE, ...(it.of === "blocked" ? { display: "inline-flex", alignItems: "center", gap: 4 } : {}) }}>
              {/* What Block took is said on its shield: it was "-0" over the figure, which said nothing of it. */}
              {it.of === "blocked" && <Glyph glyphs={props.glyphs} name={props.glyphs["guard"] === undefined ? "block" : "guard"} size={26} />}
              <span data-fx-sign={popSign(it)}>{popSign(it)}</span>
              {popNumber(it)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
