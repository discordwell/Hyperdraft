// A card raised at the forge between fights, seen (2026-12-23, as asked: "the card flies onto the stone before Wren, one ore
// for each it costs after it, the count falling as each lands, one blow with sparks, the new metal runs over it from the
// struck edge, it flies home; a press skips, and three raises in a row do not become a wait"). The page waits for it, so
// till it is home the tiles and their prices are what they were. Where the page has no room for her, on the map's page and
// on a phone, the ore goes to the tile and the hammer falls on it there. At a night's forge see nightfall.tsx.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CardView, GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { COURSE } from "../mechanics/types.ts";
import { metalInk } from "./bar.tsx";
import { PaneFace } from "./bunk.tsx";
import { boxIn, wholePage } from "./gave.tsx";
import type { Box } from "./gave.tsx";
import { usePace } from "./lively.ts";
import { nextFace } from "./peek.tsx";
import { useReplayed } from "./replayed.ts";
import type { DelveEvent, DelveObs, Model, Raised } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { hammer } from "./skin/cards.ts";
import { faceOf } from "./table.tsx";
import { CARD } from "./views.tsx";

/**
 * Ms at Normal from the press. Before Wren: the card lies on the stone, the first ore leaves the count, each flies so long
 * and all are there by the blow, the metal has run over it, it is home. On its tile: the blow, all there by then.
 */
const STONE = { lies: 210, ore: 90, flies: 190, there: 450, blow: 540, runs: 170, lifts: 710, home: 900 } as const;
const TILE = { lies: 0, ore: 0, flies: 160, there: 220, blow: 250, runs: 0, lifts: 250, home: 250 } as const;
/** How long the tile answers as the card is home, or struck in it. */
const ANSWERS = 190;
/** The most pieces a price goes over in. */
const MOST = 6;

/** Whether the page has her at the stone (views.tsx `Reward`), for the beats, which know no page. */
let atStone = false;
const times = (): typeof STONE | typeof TILE => (atStone ? STONE : TILE);

const raises = (o: DelveObs | null | undefined, uid: number): boolean => o?.legal.some((l) => l.key === `mech:${COURSE}:raise:${uid}`) === true;

type Upgraded = Extract<GameEvent, { readonly e: "cardUpgraded" }>;
/** Whether the card goes up as a copy of one `told` to have gone up right before it in the same step (Clay Mould). */
export const upAsCopy = (e: DelveEvent, told: readonly DelveEvent[], before: DelveObs | null | undefined): boolean => {
  if (e.e !== "cardUpgraded" || before == null) return false;
  const was = (uid: number) => before.inner.run.deck.find((c) => (c.uid as unknown as number) === uid), it = was(e.card as unknown as number);
  return it !== undefined && told.some((x) => x.e === "cardUpgraded" && x.card !== e.card && was(x.card as unknown as number)?.card === it.card);
};
/** The page's wait and what is heard in it where the forge on the page strikes the card; one raised any other way is heard at once. */
export function raiseBeats(e: Upgraded, before: DelveObs | null | undefined, level: MotionLevel): readonly Beat[] {
  if (level === "off" || !raises(before, e.card as unknown as number)) return [{ beat: "sound", sound: "forge.raise" }];
  const t = times();
  return [
    { beat: "hold", ms: t.home, press: "ends" },
    ...(atStone ? [{ beat: "sound", sound: "card.take" }, { beat: "sound", sound: "row.lay", after: t.lies - 30, gain: -3 }] as const : []),
    { beat: "sound", sound: "forge.raise", after: t.blow },
    ...(atStone ? [{ beat: "sound", sound: "card.laid", after: t.home - 20 }] as const : []),
  ];
}

/** The raise under way on the page as it is drawn, null once it is done: the card in the deck there still has its old tier. */
export function raisingIn(m: Pick<Model, "raised" | "shown" | "obs">): Raised | null {
  const { raised } = m, o = m.shown ?? m.obs;
  const was = raised === null ? undefined : o?.inner.run.deck.find((c) => (c.uid as unknown as number) === raised.uid);
  return was !== undefined && was.tier < raised!.tier ? raised : null;
}

type Piece = { readonly from: number; readonly n: number };
const piecesOf = (r: Raised): readonly Piece[] => {
  const n = r.paid?.n ?? 0, of = Math.min(MOST, n), t = times();
  const apart = of < 2 ? 0 : Math.min(70, (t.there - t.flies - t.ore) / (of - 1));
  return Array.from({ length: of }, (_, i) => ({ from: t.ore + i * apart, n: Math.floor(((i + 1) * n) / of) - Math.floor((i * n) / of) }));
};

/** How much of a raise's price has gone from the count, by its metal: the count falls as each piece lands. */
export function useSpent(m: Model): (metal: number) => number {
  const raising = raisingIn(m), pace = usePace(), [spent, setSpent] = useState(0);
  const runs = raising !== null && raising.paid !== null && pace > 0;
  useReplayed(runs ? (t) => setSpent(piecesOf(raising).reduce((n, p) => (t >= p.from + times().flies ? n + p.n : n), 0)) : null);
  return (metal) => (runs && raising.paid!.metal === metal ? spent : 0);
}

const STRUCK_CSS = `
@keyframes delve-struck { 0% { transform: translateY(4px) scale(1.05, 0.9); filter: brightness(1.6); } 45% { transform: translateY(-3px) scale(1.03); filter: none; } 100% { transform: none; } }
@keyframes delve-struck-tier { from { transform: scale(1.9); } to { transform: scale(1); } }
[data-region="forge"] [data-struck] { animation: delve-struck var(--struck) ease-out; }
[data-region="forge"] [data-struck] [data-new-tier] { display: inline-block; animation: delve-struck-tier var(--struck) cubic-bezier(.3, 0, .3, 1); }
`;
/** The sheet of a tile that has just been struck, and what marks it as that. */
export const StruckSheet = () => <style>{STRUCK_CSS}</style>;
export const struck = (now: boolean, pace: number): { readonly attrs: Readonly<Record<string, string>>; readonly style: CSSProperties } =>
  now && pace > 0 ? { attrs: { "data-struck": "" }, style: { "--struck": `${ANSWERS * pace}ms` } as CSSProperties } : { attrs: {}, style: {} };

const clamp = (u: number): number => Math.min(1, Math.max(0, u));
const both = (u: number): number => u * u * (3 - 2 * u);
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;

/** The stone before Wren, in the page's px: where the card's middle lies on it and how wide it is there. Her blow comes from its left. */
export type Stone = { readonly x: number; readonly y: number; readonly w: number };

/** Where what crosses the page starts from: the ore's mark on her belt, the card's tile. */
type From = { readonly host: HTMLElement; readonly bar: Box | null; readonly tile: Box };

/**
 * One raise as it goes, mounted while it does. `tile`: the card's own in the forge's row; `to`: the tier and words it goes
 * to; `stone`: where Wren strikes it, null where the page has no room for her.
 */
export function Raising(props: { readonly raised: Raised; readonly card: CardView; readonly to: { readonly tier: number; readonly text: string }; readonly o: DelveObs; readonly stone: Stone | null; readonly tile: () => Element | null | undefined }) {
  const { raised, card, stone, o } = props, t0 = stone === null ? TILE : STONE, pieces = piecesOf(raised);
  const [from, setFrom] = useState<From | null>(null);
  const face = useRef<HTMLSpanElement>(null), next = useRef<HTMLSpanElement>(null), edge = useRef<HTMLSpanElement>(null), tool = useRef<HTMLSpanElement>(null), ore = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const host = wholePage(), tile = props.tile();
    if (host === null || tile == null) return;
    const boxOf = boxIn(host);
    const bar = raised.paid === null ? null : document.querySelector(`[data-ore="${raised.paid.metal}"] [data-glyph]`);
    setFrom({ host, bar: bar === null ? null : boxOf(bar), tile: boxOf(tile) });
    // Its place in the row is empty while it is away.
    if (stone === null || !(tile instanceof HTMLElement)) return;
    const { opacity } = tile.style;
    tile.style.opacity = "0.25";
    return () => void (tile.style.opacity = opacity);
  }, [raised]);

  useReplayed((t) => {
    if (from === null) return;
    const { tile, bar } = from, home = { x: tile.x + tile.w / 2, y: tile.y + tile.h / 2 }, on = stone ?? home;
    pieces.forEach((p, i) => {
      const el = ore.current?.children[i] as HTMLElement | undefined;
      if (el === undefined || bar === null) return;
      const u = clamp((t - p.from) / t0.flies), out = (i - (pieces.length - 1) / 2) * 15, gone = clamp((t - t0.blow) / 60);
      const x = mix(bar.x + bar.w / 2, on.x + out, both(u)), y = mix(bar.y + bar.h / 2, on.y + 6, u * u) - Math.sin(Math.PI * u) * 24;
      el.style.opacity = t < p.from || gone === 1 ? "0" : "1";
      el.style.transform = `translate(${x - bar.w / 2}px, ${y - bar.h / 2 + gone * 6}px) scale(${mix(1, 1.4, Math.sin(Math.PI * Math.min(u, 0.5))) * (1 - gone * 0.8)})`;
    });
    if (tool.current !== null) {
      const s = t < t0.blow * 0.6 ? 34 * both(t / (t0.blow * 0.6)) : t < t0.blow ? mix(34, -62, clamp((t - t0.blow * 0.6) / (t0.blow * 0.4)) ** 2) : -62;
      tool.current.style.opacity = String(clamp(t / 60));
      tool.current.style.transform = `rotate(${s}deg)`;
    }
    if (face.current === null || stone === null) return;
    const goes = both(clamp(t / t0.lies)), back = both(clamp((t - t0.lifts) / (t0.home - t0.lifts))), u = goes - back, since = t - t0.blow;
    const small = stone.w / CARD.w, start = tile.w / CARD.w, k = mix(start, small, u), hit = since < 0 ? 0 : Math.max(0, 1 - since / 110);
    const x = mix(home.x, on.x, u), y = mix(home.y, on.y, u) - Math.sin(Math.PI * u) * 46;
    face.current.style.opacity = String(clamp(t / 40));
    face.current.style.transform = `translate(${x - (CARD.w * k) / 2 + hit * 5}px, ${y - (CARD.h * k) / 2 + hit * 3}px) scale(${k}) rotate(${(1 - u) * u * 26 + hit * 4 - u * 3}deg)`;
    // The new metal runs over it from the edge she struck.
    const far = clamp(since / t0.runs) * 118 - 9;
    next.current!.style.clipPath = `polygon(0 0, ${far + 9}% 0, ${far - 9}% 100%, 0 100%)`;
    edge.current!.style.opacity = since < 0 || since > t0.runs ? "0" : "1";
    edge.current!.style.clipPath = `polygon(${far + 3}% 0, ${far + 15}% 0, ${far - 3}% 100%, ${far - 15}% 100%)`;
  });

  if (from === null) return null;
  const uid = card.uid as unknown as number, up = nextFace(card, uid, o.inner, props.to), h = hammer(), tall = Math.max(44, Math.min(84, from.tile.h * 1.15));
  const all: CSSProperties = { position: "absolute", inset: 0 };
  return createPortal(
    <span aria-hidden="true" data-raising={uid} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", zIndex: 9 }}>
      {stone !== null && (
        <span ref={face} style={{ position: "absolute", left: 0, top: 0, width: CARD.w, height: CARD.h, transformOrigin: "0 0", opacity: 0, willChange: "transform" }}>
          <span style={all}><PaneFace faced={faceOf(card, uid, o.inner)} tier={card.tier} size={CARD} /></span>
          <span ref={next} style={{ ...all, clipPath: "inset(0 100% 0 0)" }}>{up !== null && <PaneFace faced={up} tier={props.to.tier} size={CARD} />}</span>
          <span ref={edge} style={{ ...all, inset: -3, background: INK.lamp, opacity: 0 }} />
        </span>
      )}
      <span ref={ore}>
        {from.bar !== null && pieces.map((_, i) => (
          <span key={i} style={{ position: "absolute", left: 0, top: 0, width: from.bar!.w, height: from.bar!.h, opacity: 0, ...({ "--ore-fill": metalInk(raised.paid!.metal), "--ore-vein": "var(--game-ink-paper)" } as CSSProperties) }}>
            <Glyph name="ore" size={from.bar!.h} />
          </span>
        ))}
      </span>
      {/* The hammer stands on its grip at the tile's right, its head over the card. */}
      {stone === null && (
        <span ref={tool} style={{ position: "absolute", left: from.tile.x + from.tile.w / 2 + tall * 0.62, top: from.tile.y + from.tile.h / 2 - tall * 0.86, width: (tall * h.w) / h.h, height: tall, transformOrigin: "60% 92%", opacity: 0 }}>
          <svg width="100%" height="100%" viewBox={`0 0 ${h.w} ${h.h}`} shapeRendering="crispEdges" style={{ display: "block" }} dangerouslySetInnerHTML={{ __html: h.paths() }} />
        </span>
      )}
    </span>,
    from.host,
  );
}

/** Tells the beats whether this page has her at the stone, while it stands. */
export function useStone(there: boolean): void {
  useLayoutEffect(() => {
    atStone = there;
    return () => void (atStone = false);
  }, [there]);
}
/** When her blow lands, ms at Normal from the press. */
export const BLOW = STONE.blow;
