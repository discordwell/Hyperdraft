// Pieces the run screens share (SPEC §7): the screen frame with its run bar,
// the deck strip, the hanging bulb and the title's rain. Drawn in code from
// the skin's tokens; images come through the asset catalog (Art).

import type { CSSProperties, ReactNode } from "react";
import { useContext, useState } from "react";
import type { CardSymbol, CardView, Game, GoldRange, JobView, LeadPay, RelicId } from "@yard/core";
import { dollars, exhibitSaid, favorLine, goldBounds } from "@yard/core";
import { StoreContext, useSnap, useStore } from "../shared/app/context.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { HisThings } from "../shared/ui/His.tsx";
import { artManifest, plateKeyOf, plateOf } from "../shared/assets/resolve.ts";
import { STAGE } from "../shared/layout/encounter.ts";
import type { Frame } from "../shared/layout/screens.ts";
import { Art } from "../shared/ui/Art.tsx";
import { motionLevel, systemReduced } from "../stage/level.ts";
import { PlaceAfter } from "../stage/SoftPlace.tsx";
import { skin } from "../shared/theme/skin.ts";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { SYMBOL_PAGE, pickSign, words } from "../shared/theme/symbols.ts";
import { Drawing, Sym } from "../shared/ui/Sym.tsx";
import { ruleDrawing } from "../encounter/rule-things.ts";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import "./style.ts";

/**
 * A fact of the rules drawn as a symbol and its number, its words a tooltip (screen R4, 2026-12-05; ui-v2 D20's slight
 * tooltip): hover, a long-press or the keyboard's focus opens it, and a screen reader reads its title and line. `tone`
 * colours it: ink on paper, the hot red for a loss or a warning, the spot for what helps, dim for what cannot be had.
 */
export function Fact(props: {
  readonly sym: SymbolName;
  readonly n?: number | string | null | undefined;
  /** What the number would be but for something he holds: struck, before it. */
  readonly was?: number | string | undefined;
  readonly tip: TipWords;
  readonly size?: number;
  readonly tone?: "ink" | "hot" | "spot" | "dim" | "paper";
  readonly focusable?: boolean;
  readonly data?: Record<string, string | number>;
  readonly children?: ReactNode;
}) {
  const tip = useTip({ page: SYMBOL_PAGE[props.sym], ...props.tip }, { focusable: props.focusable ?? true });
  const pad = useTapPad(true);
  const data = Object.fromEntries(Object.entries(props.data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  const size = props.size ?? 20;
  return (
    <span {...tip} {...data} className="fact" data-fact={props.sym} data-tone={props.tone ?? "ink"} role="img" aria-label={props.tip.line === "" ? props.tip.title : `${props.tip.title}. ${props.tip.line}`} style={pad.style}>
      <Sym name={props.sym} size={size} />
      {props.was !== undefined && <s className="fact-n" style={{ fontSize: Math.round(size * 0.9) }}>{props.was}</s>}
      {props.n !== undefined && props.n !== null && <span className="fact-n" style={{ fontSize: Math.round(size * 1.05) }}>{props.n}</span>}
      {props.children}
      {pad.node}
    </span>
  );
}

/**
 * How a way of ending a case comes about, as a thing and its number where those say all of it (core `WayMark`): the clock
 * and "\u22644" for "Closed by turn 4", which is under the pointer. `turn`: in the fight, the turn it is, which stands before the
 * last one that will do ("2/4"), for nothing else on the page counts them.
 */
export function PayMark(props: { readonly pay: LeadPay; readonly size: number; readonly turn?: number; readonly focusable?: boolean }) {
  const { mark, says } = props.pay;
  const turn = mark?.pic === "clock" ? props.turn : undefined;
  const tip = useTip({ page: "t:case", title: says ?? "", line: turn === undefined ? "" : `It is turn ${turn}.` }, { focusable: props.focusable ?? true });
  const pad = useTapPad(true);
  if (mark === undefined) return null;
  const n = "atMost" in mark ? (turn !== undefined && turn <= mark.atMost ? `${turn}/${mark.atMost}` : `\u2264${mark.atMost}`) : "atLeast" in mark ? `${mark.atLeast}+` : `${mark.just}`;
  return (
    <span {...tip} className="fact" data-pay-mark={mark.pic} data-n={n} data-tone="ink" role="img" aria-label={says} style={pad.style}>
      <Drawing svg={ruleDrawing(mark.pic)} size={props.size} name={mark.pic} />
      <span className="fact-n" style={{ fontSize: Math.round(props.size * 1.05) }}>{n}</span>
      {pad.node}
    </span>
  );
}

/** What somebody who owes you one for a case is worth: what he does when asked, and what he is on a case. */
export const owesTip = (pay: LeadPay): TipWords => ({ page: "t:favor", title: `${pay.owes} owes you one`, line: pay.favor === undefined ? "" : favorLine(pay.favor.text, pay.favor.symbols) });

const range = ({ min, max }: GoldRange): number | string => (min === max ? min : `${min}-${max}`);

/** Why a pay is not the usual one: what it would be, and without what. */
export const usualLine = (game: Game, usual: GoldRange & { readonly by: readonly RelicId[] }): string => `${dollars(usual)} without ${usual.by.map((r) => game.content.relics[r]?.name ?? r).join(" and ")}.`;

/** The gold of a pay, as the range it is drawn from ("12-20"); nothing for a way of ending a case that pays none. `line`: when it is his, where that is not as the case closes. */
export function PayCoin(props: { readonly pay: LeadPay; readonly line?: string; readonly size?: number; readonly focusable?: boolean; readonly data?: Record<string, string | number> }) {
  const { game } = useStore();
  const gold = goldBounds(props.pay.goldRange ?? props.pay.gold);
  const { usual } = props.pay;
  if (gold.max === 0) return null;
  return <Fact sym="coin" n={range(gold)} was={usual === undefined ? undefined : range(usual)} tip={{ title: dollars(gold), line: [props.line ?? "", usual === undefined ? "" : usualLine(game, usual)].filter((l) => l !== "").join(" ") }} {...(props.size === undefined ? {} : { size: props.size })} {...(props.focusable === undefined ? {} : { focusable: props.focusable })} {...(props.data === undefined ? {} : { data: props.data })} />;
}

/**
 * A price as the coin and its number, a list price struck before it when cut; hot when you cannot pay it. `asked`: how
 * often he has pressed for it all the same: then it says what he is short.
 */
export function Price(props: { readonly price: number; readonly list?: number | null; readonly short: number; readonly asked?: number }) {
  const { asked = 0 } = props;
  return (
    <span className="price" data-price={props.price} data-short={props.short > 0 ? props.short : undefined}>
      {props.list != null && props.list > props.price && <s>{props.list}</s>}
      <Sym name="coin" size={20} />
      <span>{props.price}</span>
      {asked > 0 && props.short > 0 && <span className="short-by">${props.short} short</span>}
    </span>
  );
}

/** What else a case gives, by core's own words for it (ops/reward.ts `grantText`): its picture, and its number where it has one. */
const GIVES: readonly (readonly [RegExp, SymbolName, ((said: string) => string)?])[] = [
  [/^\$(\d+)/, "coin", (t) => /\d+/.exec(t)![0]],
  [/max health/, "maxHp", (t) => `+${/\d+/.exec(t)![0]}`],
  [/made better|upgrade/, "upgrade", (t) => /^\d+/.exec(t)?.[0] ?? ""],
  [/thrown out/, "remove", (t) => /^\d+/.exec(t)?.[0] ?? ""],
  [/favor|owes? you/, "owed"],
];

/** A number of cards to keep, 1 where it is not said, as `Fact` takes its sign. */
export const pickFact = (picks = 1): { readonly sym: SymbolName; readonly n?: string } => {
  const { sym, n } = pickSign(picks);
  return n === null ? { sym } : { sym, n };
};

export const sentence = (t: string): string => `${t.charAt(0).toUpperCase()}${t.slice(1)}`;

/** What he picks a card of his own for, where a case does something to his deck instead of handing him a thing. */
const PICKED: readonly (readonly [RegExp, string])[] = [[/made better|upgrade/, "to upgrade"], [/thrown out/, "to take out of your deck for good"]];

/** One of those things as its picture; whatever has none of its own is a thing you keep. */
export function Given(props: { readonly said: string; readonly size: number }) {
  // An exhibit has the sign of what goes into the Casebook, as on a step that gives one.
  const exhibit = Object.values(useContext(StoreContext)?.game.content.flags ?? {}).some((f) => f.name === props.said);
  const [, sym, n] = exhibit ? [null, "clue" as const, undefined] : GIVES.find(([is]) => is.test(props.said)) ?? [null, null, undefined];
  const count = n?.(props.said) ?? "";
  const sign = sym !== null ? { sym, ...(count === "" ? {} : { n: count }) } : /\bcards?\b/.test(props.said) ? pickFact(Number(/^\d+/.exec(props.said)?.[0] ?? 1)) : { sym: "relic" as const };
  const picked = PICKED.find(([is]) => is.test(props.said))?.[1];
  const line = exhibit ? `Yours as the case closes. ${exhibitSaid({})}` : picked === undefined ? "Yours as the case closes." : `Pick ${count === "" ? "a card" : `${count} cards`} ${picked} when the case closes.`;
  return <Fact {...sign} size={props.size} focusable={false} tip={{ title: sentence(props.said), line }} />;
}

/** The kind of lead, stamped on its picture, in its words' own ink; `says`, what the kind does, is under the pointer on it. */
export function JobStamp(props: { readonly job: JobView; readonly says: string }) {
  const tip = useTip({ page: "t:lead", title: props.job.name, line: props.says }, { focusable: true });
  const pad = useTapPad(true);
  return (
    <span {...tip} className="job-stamp" data-job={props.job.id}>
      {props.job.name}
      {pad.node}
    </span>
  );
}

/** Pips for a count of `of`, `on` of them filled (the days off left, Study's upgrades left), their words a tooltip. */
/**
 * `on` of `of` as filled pips. `usable`: of those on, how many can still be used; the rest are drawn hollow and dashed
 * (the days off an act's days no longer leave room for, rule 109 and ruling 22).
 */
export function CountPips(props: { readonly on: number; readonly of: number; readonly goes?: number; /** Drawn as this symbol in place of a dot. */ readonly sym?: SymbolName; readonly tip: TipWords; readonly data?: Record<string, string | number> }) {
  const tip = useTip(props.tip);
  const data = Object.fromEntries(Object.entries(props.data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  const stays = props.on - (props.goes ?? 0);
  const pad = useTapPad(true);
  return (
    <span {...tip} {...data} className="count-pips" role="img" aria-label={`${props.tip.title}. ${props.tip.line}`} style={pad.style}>
      {Array.from({ length: props.of }, (_, i) => (
        <span key={i} className={props.sym === undefined ? "count-pip" : "count-sym"} data-on={i < stays ? "true" : i < props.on ? "goes" : "false"}>
          {props.sym !== undefined && <Sym name={props.sym} size={30} />}
        </span>
      ))}
      {pad.node}
    </span>
  );
}

/** Symbols in rule order (rule 1), wilds last: the deck strip's order. */
export const SYMBOL_ORDER: readonly CardSymbol[] = ["boot", "lens", "lips", "key", "book", "wild"];

/** Printed symbols across the deck, wilds apart (SPEC §7.1: a count, the client's only arithmetic on cards). */
export function symbolCounts(deck: readonly Pick<CardView, "symbols">[]): ReadonlyMap<CardSymbol, number> {
  const counts = new Map<CardSymbol, number>();
  for (const c of deck) for (const s of c.symbols) counts.set(s, (counts.get(s) ?? 0) + 1);
  return counts;
}

/** Whether the run screens animate: off under reduced motion (the setting, or the system's when it says so) and at Instant. */
export function useAnim(): boolean {
  const s = useSnap().settings;
  const [reduced] = useState(systemReduced);
  return motionLevel(s.motion, reduced) !== "off" && s.speed !== "instant";
}

/** Where a page stands: a painting; `after`: as the fight there left it, seen as it was fought in. */
export type Room = { readonly art: string; readonly act: number; readonly after?: { readonly frame: Frame; readonly mirror: boolean } };

/** The place of the fight just finished, or of whoever gives him something. */
export function useRoom(frame: Frame): Room | undefined {
  const { room, encounter, stage, obs } = useSnap();
  const act = obs?.run.act ?? 1;
  if (room === null) return undefined;
  if (encounter === null || room !== plateKeyOf(encounter.case.id, act)) return { art: room, act };
  const { plate, mirror } = stage?.place ?? encounter.stage.place;
  return { art: plateOf(plate, encounter.case.id, act), act, after: { frame, mirror } };
}

/**
 * A run screen: his things at its edges (ui/His.tsx) and a body that fills the rest, on a flat sheet, in the painted place
 * `room`, its lights down, or before a picture of its own (`behind`). `over`: the run is over, and its page tells it all.
 */
export function RunScreen(props: { readonly region: string; readonly over?: boolean; readonly behind?: ReactNode; readonly room?: Room | undefined; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const anim = useAnim();
  return (
    <div data-region={props.region} data-anim={anim ? "on" : "off"} className="run-screen" style={props.style}>
      {props.room !== undefined && (
        <div className="run-room" data-room={props.room.art} aria-hidden="true">
          {props.room.after === undefined ? <Art assetKey={props.room.art} act={props.room.act} fit="cover" /> : <PlaceAfter {...props.room.after} plateKey={props.room.art} act={props.room.act} />}
        </div>
      )}
      {props.behind}
      <HisThings home={props.over === true} />
      <div className="run-body" data-whole={props.over === true ? "true" : undefined}>{props.children}</div>
    </div>
  );
}

/** The deck's symbol and each symbol's count; `ghost` adds an offer's symbols, drawn dotted (SPEC §7.3). */
export function DeckStrip(props: { readonly deck: readonly Pick<CardView, "symbols">[]; readonly ghost?: readonly CardSymbol[] | null; readonly style?: CSSProperties }) {
  const counts = symbolCounts(props.deck);
  const extra = symbolCounts(props.ghost === undefined || props.ghost === null ? [] : [{ symbols: props.ghost }]);
  return (
    <div data-region="deck-strip" className="deck-strip" style={props.style}>
      <Fact sym="deck" tone="paper" size={20} tip={{ page: "t:deck", title: "Your deck's symbols", line: "" }} />
      {SYMBOL_ORDER.map((s) => {
        const n = counts.get(s) ?? 0;
        const plus = extra.get(s) ?? 0;
        return (
          <SymbolCount key={s} symbol={s} n={n} plus={plus} />
        );
      })}
    </div>
  );
}

/** One symbol's count in the deck's strip; `plus`: the offer's beside it, in the count. */
function SymbolCount(props: { readonly symbol: CardSymbol; readonly n: number; readonly plus: number }) {
  const { symbol: s, n, plus } = props;
  const tip = useTip({ ...words(s), math: `Your deck has ${n}${plus > 0 ? `, ${n + plus} with this card` : ""}.` });
  const pad = useTapPad(true);
  return (
    <span {...tip} className={plus > 0 ? "sym ghost" : "sym"} data-count={s} aria-label={`${s} ${n + plus}`} style={pad.style}>
      <Glyph glyph={{ set: "symbol", name: s }} size={18} title={s} />
      {n + plus}
      {pad.node}
    </span>
  );
}

/** A hanging bulb and its hard-edged cone of light (packet A: one lamp, overhead), the cone in paper or the act's spot. */
export function Bulb(props: { readonly width: number; readonly height: number; readonly cone?: "paper" | "spot" }) {
  const w = props.width;
  const h = props.height;
  const cx = w / 2;
  const fill = props.cone === "spot" ? "var(--spot)" : "var(--paper)";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path d={`M${cx - 14} ${h * 0.2} L${cx + 14} ${h * 0.2} L${cx + w * 0.34} ${h} L${cx - w * 0.34} ${h} Z`} fill={fill} />
      <line x1={cx} y1={0} x2={cx} y2={h * 0.15} stroke="var(--paper)" strokeWidth={3} />
      <path d={`M${cx - 22} ${h * 0.2} a 22 14 0 0 1 44 0 z`} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2} />
      <circle cx={cx} cy={h * 0.2 + 5} r={6} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2} />
    </svg>
  );
}

/**
 * A figure standing on a whole picture: the character's pose key and where its feet stand across the picture (0 to 1).
 * `feet`: how far down they stand, where its ground is painted lower than the 82% line. Regression (a newcomer, 2026-12-28):
 * on the page of Act 3 he hung before the gatepost.
 */
export type PictureFigure = { readonly who: string; readonly pose: string; readonly x: number; readonly feet?: number };

/**
 * A background shown whole (the maintainer's ruling, 2026-12-03: "a background is shown whole ... with the characters'
 * heads at about 40% of its height and their feet at about 82%"): the picture the box's width at its own shape, each
 * figure's feet on the 82% line, sized and anchored by the finals' manifest as the stage stands them. Everything is in
 * percentages of the picture, so it needs no measuring. Without a manifest a figure stands 42% of the picture tall.
 */
export function WholePicture(props: { readonly bg: string; readonly act: number; readonly figures?: readonly PictureFigure[]; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const m = artManifest();
  return (
    <div data-whole-picture={props.bg} style={{ position: "absolute", left: 0, top: 0, width: "100%", aspectRatio: `${1 / STAGE.aspect}`, overflow: "hidden", ...props.style }}>
      <Art assetKey={props.bg} act={props.act} fit="fill" />
      {(props.figures ?? []).map((f) => {
        const c = m?.characters[f.who];
        // The canvas is drawn at the picture's height over spritePxPerUnit, (anchor, baseline) on the feet.
        const hShare = c !== undefined && m !== null ? c.canvas[1] / m.spritePxPerUnit : 0.42;
        const wShare = c !== undefined && m !== null ? (c.canvas[0] / m.spritePxPerUnit) * STAGE.aspect : 0.42 * 0.66 * STAGE.aspect;
        const feetY = c !== undefined ? c.baseline / c.canvas[1] : 1;
        const feetX = c !== undefined ? c.anchor / c.canvas[0] : 0.5;
        return (
          <div
            key={`${f.who}/${f.pose}`}
            data-picture-figure={f.who}
            style={{ position: "absolute", height: `${hShare * 100}%`, width: `${wShare * 100}%`, top: `${((f.feet ?? STAGE.feet) - hShare * feetY) * 100}%`, left: `${(f.x - wShare * feetX) * 100}%` }}
          >
            <Art assetKey={`char/${f.who}/${f.pose}`} act={props.act} fit="contain" style={{ objectPosition: "bottom" }} />
          </div>
        );
      })}
      {props.children}
    </div>
  );
}

/**
 * A card face's scale on a screen whose layout steps at 1280 wide (run/style.ts's 1279 px rules), ramped over the 100 px
 * below the step so the size never pops (the owner, 2026-12-06, BRIEF 5.13: resizing "just kind of awkwardly pops in";
 * the late notes' screen.resize-sweep fault: a reward option went from 200x273 to 241x331 and a Study card from 208x286
 * to 170x233 in one frame at 1280). `narrow` at 1180 and below, `wide` at 1280 and above, the window's CSS width `w`.
 */
export function faceScaleAt(w: number, narrow: number, wide: number): number {
  const t = Math.min(1, Math.max(0, (w - FACE_RAMP_FROM) / (FACE_RAMP_TO - FACE_RAMP_FROM)));
  return Math.round((narrow + (wide - narrow) * t) * 1000) / 1000;
}

/** Where faceScaleAt's ramp starts and ends: it ends at the layout's step, so 1280 and wider draw as before. */
const FACE_RAMP_FROM = 1180;
const FACE_RAMP_TO = 1280;

/** The card reward's offers: their scale below and above the ramp. */
export const OFFER_K = { narrow: 1.3, wide: 1.6 } as const;
