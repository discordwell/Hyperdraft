// What goes with him from page to page, each always in its place: today's leaf of the wall calendar (the day, his heart,
// his money) with what he keeps under it, the block of cards with the rubber band (his deck), and the paper tabs. At home
// none of it is laid over the picture: the leaf hangs on the wall and the block lies on the desk (run/hub/Office.tsx), and
// two tabs are left. In a fight the case's file has the corner and only the tabs and what he keeps are left (`HisInFight`). Numbers that move come from the presented View.

import type { CSSProperties, ReactNode } from "react";
import type { FavorView, Observation, RunView } from "@yard/core";
import { witnessOf } from "@yard/content-noir";
import { useAir } from "../app/air.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { hisPlaces, NO_PAGE } from "../layout/his.ts";
import type { His } from "../layout/his.ts";
import { KEPT } from "../layout/encounter.ts";
import { useFrameNow } from "../layout/phone.ts";
import { openWiki } from "../wiki/store.ts";
import { Portrait } from "./Face.tsx";
import { KitSlots } from "./Piece.tsx";
import { RelicEmblem } from "./RelicTile.tsx";
import { DAYS_PER_ACT, useSwell, VariantMark } from "./RunBar.tsx";
import { Sym } from "./Sym.tsx";
import type { TipWords } from "./Tip.tsx";
import { useTip } from "./Tip.tsx";
import { inCasebook } from "./flags.ts";
import LEAF from "./his/leaf.webp";
import BLOCK from "./his/block.webp";

/** Where his things lie on the page being drawn. */
export function useHis(): His {
  const frame = useFrameNow();
  return hisPlaces(frame?.size ?? NO_PAGE, frame?.form ?? "desk");
}

/** What a leaf says, as the screen has it now: what has not landed yet is not counted yet. */
function useToday(obs: Observation | undefined): { readonly run: RunView; readonly hp: number; readonly gold: number; readonly deck: number; readonly coming: number; readonly onWay: number } | null {
  const snap = useSnap();
  const shown = obs ?? snap.shown ?? snap.obs;
  const coming = useAir("purse");
  const onWay = useAir("deck");
  if (shown === null) return null;
  const view = obs === undefined ? snap.view : null;
  const run = shown.run;
  return { run, hp: view?.hp ?? run.hp, gold: view?.gold ?? run.gold, deck: view?.deck.length ?? run.deck.length, coming, onWay };
}

/** The act's days as boxes to fill, today's in red pencil, the last one's dark; their words a tooltip. */
function Days(props: { readonly day: number; readonly number: boolean }) {
  const tip = useTip({ page: "t:day", title: `Day ${props.day} of ${DAYS_PER_ACT}`, line: `Day ${DAYS_PER_ACT} is the act's last case.` });
  return (
    <span {...tip} className="leaf-day" role="img" aria-label={`Day ${props.day} of ${DAYS_PER_ACT}`}>
      {props.number && <b>{props.day}</b>}
      <span className="leaf-days">
        {Array.from({ length: DAYS_PER_ACT }, (_, i) => (
          <i key={i} data-day={i + 1} data-today={i + 1 === props.day ? "true" : undefined} data-gone={i + 1 < props.day ? "true" : undefined} data-last={i + 1 === DAYS_PER_ACT ? "true" : undefined} />
        ))}
      </span>
    </span>
  );
}

function Heart(props: { readonly hp: number; readonly max: number }) {
  const tip = useTip({ page: "t:hp", title: `HP ${props.hp} of ${props.max}`, line: "" });
  return (
    <span {...tip} className="leaf-hp" data-hp={props.hp} data-wide={props.hp >= 100 ? "true" : undefined} role="img" aria-label={`HP ${props.hp} of ${props.max}`}>
      <Sym name="heart" size={50} />
      <b>{props.hp}</b>
      <small>/{props.max}</small>
    </span>
  );
}

function Purse(props: { readonly gold: number; readonly coming: number }) {
  const tip = useTip({ page: "t:gold", title: `${props.gold} gold`, line: "" });
  const swell = useSwell("purse");
  return (
    <span {...tip} {...swell} className="leaf-purse" data-gold={props.gold} role="img" aria-label={`Gold ${props.gold}`}>
      <Sym name="coin" size={34} />
      {props.gold - props.coming}
    </span>
  );
}

/** What stands written on a leaf: `wall`, on the calendar at home, whose leaf is higher and has the days at its foot. */
export function LeafSays(props: { readonly obs?: Observation | undefined; readonly wall?: boolean }) {
  const t = useToday(props.obs);
  if (t === null) return null;
  const wall = props.wall === true;
  return (
    <>
      {wall ? <span className="leaf-day"><b>{t.run.day}</b></span> : <Days day={t.run.day} number />}
      <Heart hp={t.hp} max={t.run.maxHp} />
      <Purse gold={t.gold} coming={t.coming} />
      {wall && <Days day={t.run.day} number={false} />}
    </>
  );
}

/** The slip under the rubber band: how many cards the block has. */
export function DeckSlip(props: { readonly obs?: Observation | undefined; readonly className?: string }) {
  const t = useToday(props.obs);
  const swell = useSwell("deck");
  return t === null ? null : (
    <span {...swell} className={props.className ?? "block-slip"} data-deck={t.deck}>
      {t.deck - t.onWay}
    </span>
  );
}

/** Whoever tells this run: a small photograph clipped to the leaf, and what is different their way in its words. */
export function TellerPhoto(props: { readonly teller: NonNullable<ReturnType<typeof witnessOf>>; readonly rule: string; readonly act: number }) {
  const tip = useTip({ page: null, title: props.teller.name, line: props.rule });
  return (
    <span {...tip} className="leaf-photo" data-teller={props.teller.id} role="img" aria-label={`${props.teller.name}: ${props.rule}`}>
      <span>
        <Portrait art={props.teller.face} act={props.act} />
      </span>
      <Clip />
    </span>
  );
}

/** A paper clip, as wide as its holder. */
export function Clip(props: { readonly className?: string; readonly style?: CSSProperties }) {
  const wire = "M12 60V16a11 11 0 0 1 22 0v50a17 17 0 0 1-34 0V24";
  return (
    <svg className={props.className ?? "paper-clip"} style={props.style} viewBox="-4 0 46 90" aria-hidden="true">
      <path d={wire} transform="translate(3 4)" stroke="rgb(76 58 34 / 0.45)" strokeWidth={6} />
      <path d={wire} stroke="#9aa1a8" strokeWidth={5.4} />
      <path d={wire} stroke="#e8ecef" strokeWidth={1.6} />
    </svg>
  );
}

/** Somebody who owes you one: his calling card, half under the leaf. */
function OwesYou(props: { readonly f: FavorView }) {
  const { f } = props;
  const tip = useTip({ page: "t:favor", title: `${f.name} owes you one`, line: `${f.text} Once, any time on your turn, for nothing.` });
  return (
    <span {...tip} className="leaf-card display" data-owes={f.favor} role="img" aria-label={`${f.name} owes you one. ${f.text}`}>
      {f.name.toUpperCase()}
    </span>
  );
}

export const Owed = (props: { readonly run: RunView }) => <>{props.run.favors?.map((f) => <OwesYou key={f.favor} f={f} />)}</>;

/** What he keeps, as the things themselves: on a phone the first, and how many. */
export function Kept(props: { readonly run: RunView; readonly size: number; readonly first?: boolean; readonly style?: CSSProperties }) {
  const store = useStore();
  const { relics, act } = props.run;
  const n = relics.length;
  // A place nothing lies in yet: what he takes flies there.
  if (n === 0) return <span className="relic-shelf his-kept" style={{ ...props.style, minHeight: props.size, minWidth: props.size }} />;
  return (
    <button type="button" className="relic-shelf his-kept" onClick={() => store.openDrawer("relics")} aria-label={`Relics: ${n}`} style={props.style}>
      {(props.first === true ? relics.slice(0, 1) : relics).map((r) => (
        <span key={r.relic} data-off={r.off} style={{ position: "relative", width: props.size, height: props.size }}>
          <RelicEmblem relic={r.relic} name={r.off === true ? `${r.name}: tagged, and off for this fight` : r.name} text={r.text} act={act} size={props.size} focusable={false} />
          {r.off === true && <Sym name="tag" size={18} style={{ position: "absolute", right: -5, bottom: -5, color: "var(--spot-on-ink)" }} />}
        </span>
      ))}
      {props.first === true && n > 1 && <span data-relic-count={n}>{n}</span>}
    </button>
  );
}

/** A tab of paper from the page's top edge. */
function Tab(props: { readonly tip: TipWords; readonly control: string; readonly onClick: () => void; readonly children: ReactNode }) {
  const tip = useTip({ page: null, ...props.tip });
  return (
    <button type="button" {...tip} className="paper-tab" data-control={props.control} aria-label={props.tip.title} onClick={props.onClick}>
      <span>{props.children}</span>
    </button>
  );
}

function Tabs(props: { readonly run: RunView | null }) {
  const store = useStore();
  const n = props.run === null ? 0 : inCasebook(store.game.content, props.run);
  return (
    <div className="paper-tabs">
      {props.run !== null && (
        <Tab control="casebook" tip={{ title: "Casebook", line: "What you have learned, and what happened." }} onClick={() => store.openDrawer("casebook")}>
          <Sym name="casebook" size={34} />
          {n > 0 && <small>{n}</small>}
        </Tab>
      )}
      <Tab control="rules" tip={{ title: "Rules", line: "What every word in the game means." }} onClick={() => openWiki()}>
        ?
      </Tab>
      <Tab control="menu" tip={{ title: "Menu", line: "" }} onClick={() => store.openDrawer("settings")}>
        <svg width={28} height={24} viewBox="0 0 28 24" aria-hidden="true">
          <path d="M2 4h24M2 12h24M2 20h24" stroke="currentColor" strokeWidth={4} />
        </svg>
      </Tab>
    </div>
  );
}

function Block(props: { readonly obs: Observation | undefined; readonly deck: number }) {
  const store = useStore();
  const tip = useTip({ page: "t:deck", title: `Your deck, ${props.deck} cards`, line: "" });
  return (
    <button type="button" {...tip} className="his-block" data-control="deck" aria-label={`Deck ${props.deck}`} onClick={() => store.openDrawer("deck")} style={{ backgroundImage: `url(${BLOCK})` }}>
      <DeckSlip obs={props.obs} />
    </button>
  );
}

/** His things on a page. `home`: in the office, where the wall and the desk have them. `obs`: a page that shows another moment than the one on the screen. */
export function HisThings(props: { readonly home?: boolean; readonly obs?: Observation }) {
  const snap = useSnap();
  const h = useHis();
  const phone = useFrameNow()?.form === "phone";
  const t = useToday(props.obs);
  if (t === null) return null;
  const { run } = t;
  const home = props.home === true;
  const teller = witnessOf(run.tuning?.name);
  const at = (r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });
  const under = h.leaf.h + 4;
  return (
    <div data-region="run-bar" className="his" data-home={home ? "true" : undefined}>
      {!home && (
        <>
          <div className="his-under" style={{ left: h.leaf.x, top: under, width: h.leaf.w, height: h.block.y - under - 8 }}>
            <Owed run={run} />
            <Kept run={run} size={phone ? 44 : Math.round(Math.min(64, run.relics.length > 9 ? 44 : 64) * h.k)} first={phone} />
            {run.kit !== undefined && <KitSlots kit={run.kit} act={run.act} size={phone ? 24 : Math.round(44 * h.k)} />}
            <VariantMark />
          </div>
          <div className="his-leaf" style={{ ...at(h.leaf), backgroundImage: `url(${LEAF})` }}>
            <LeafSays obs={props.obs} />
            {teller !== null && <TellerPhoto teller={teller} rule={run.tuning?.deal ?? ""} act={run.act} />}
          </div>
          <div className="his-block-at" style={at(h.block)}>
            <Block obs={props.obs} deck={t.deck} />
          </div>
        </>
      )}
      <Tabs run={home ? null : run} />
      {snap.saveError !== null && <span className="his-unsaved small">Not saving: this browser blocked storage.</span>}
    </div>
  );
}

/**
 * In a fight the case's file has the corner and the leaf stays away: what he keeps and the tabs lie at the top right. His
 * purse lies there too while it is asked for (`purse`): a step is paid with it, or the case pays.
 */
export function HisInFight(props: { readonly purse: boolean; readonly u: number; readonly style?: CSSProperties }) {
  const snap = useSnap();
  const phone = useFrameNow()?.form === "phone";
  const { u } = props;
  const t = useToday(undefined);
  if (t === null) return null;
  const { run } = t;
  const teller = witnessOf(run.tuning?.name);
  const n = run.relics.length + (teller === null ? 0 : 1);
  const size = phone ? 30 : Math.round((n > 6 ? KEPT.small : KEPT.side) * u);
  return (
    <div data-region="run-bar" className="his" style={{ zIndex: "var(--z-live)", ...props.style }}>
      <div className="fight-kept">
        <span className="fight-purse" data-out={props.purse ? "true" : undefined}>
          <Purse gold={t.gold} coming={t.coming} />
        </span>
        {run.kit !== undefined && <KitSlots kit={run.kit} act={run.act} size={phone ? 24 : Math.round(30 * u)} />}
        {teller !== null && !phone && <TellerPhoto teller={teller} rule={run.tuning?.deal ?? ""} act={run.act} />}
        <Kept run={run} size={size} first={phone} style={{ flexWrap: "nowrap", gap: KEPT.gap }} />
      </div>
      <Tabs run={run} />
      {snap.saveError !== null && <span className="his-unsaved small">Not saving: this browser blocked storage.</span>}
    </div>
  );
}

export const HIS_CSS = `
.fight-kept { position: absolute; top: 6px; right: calc(var(--his-tabs) + 10px); display: flex; align-items: center; gap: 8px; height: calc(var(--tab-h) - 8px); color: var(--paper); }
.fight-kept .leaf-photo { position: relative; display: block; width: 46px; height: 46px; box-sizing: border-box; padding: 3px; background: #f3ecda; }
.fight-kept .paper-clip { width: 14px; left: 26px; top: -12px; }
.fight-purse { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; background: #f3ecda; color: #1d1a19; --cut: #f3ecda; box-shadow: 3px 4px 0 rgb(20 14 12 / 0.5); visibility: hidden; }
.fight-purse[data-out] { visibility: visible; }
.fight-purse .leaf-purse { font-size: 32px; }
[data-form="phone"] .fight-purse .leaf-purse { font-size: 20px; }

.his { position: absolute; inset: 0; pointer-events: none; color: var(--ink); font-family: var(--font-display); letter-spacing: 0.02em; }
.his > * { pointer-events: auto; }
.his-leaf { position: absolute; background-size: calc(276 / 270 * 100%) auto; background-repeat: no-repeat; font-size: calc(var(--his-k) * 1px); box-sizing: border-box; padding: 49em 14em 0 18em; }
.his-leaf > * { display: flex; align-items: center; }
.leaf-day { gap: 10em; height: 36em; color: var(--ink); }
.leaf-day b, .leaf-hp b { font-weight: 400; }
.leaf-day b { font-size: 44em; line-height: 0.9; }
.leaf-days { display: inline-flex; gap: 2em; }
.leaf-days i { box-sizing: border-box; width: 10em; height: 13em; border: max(1px, 1.6em) solid var(--ink); }
.leaf-days i[data-last] { background: var(--ink); }
.leaf-days i[data-gone] { background: color-mix(in srgb, var(--ink) 55%, transparent); }
.leaf-days i[data-today] { background: var(--mark); border-color: var(--mark); }
.leaf-hp { gap: 9em; height: 76em; color: var(--mark); --cut: var(--paper); }
.leaf-hp svg { width: 50em; height: 50em; }
.leaf-hp b { font-size: 84em; line-height: 0.9; color: #1d1a19; font-variant-numeric: tabular-nums; }
.leaf-hp small { font-size: 32em; line-height: 1.37; align-self: flex-end; margin-left: -0.12em; color: #6d5f52; }
.leaf-hp[data-wide] { gap: 5em; }
.leaf-hp[data-wide] svg { width: 38em; height: 38em; }
.leaf-hp[data-wide] b { font-size: 70em; }
.leaf-purse svg { width: 0.72em; height: 0.72em; }
.leaf-purse { display: inline-flex; align-items: center; gap: 0.14em; --cut: #f3ecda; width: max-content; font-size: 46em; line-height: 0.96; color: #1d1a19; font-variant-numeric: tabular-nums; }
.his-leaf > .leaf-photo { position: absolute; display: block; right: 10em; bottom: 10em; width: 58em; height: 58em; rotate: 4deg; box-sizing: border-box; padding: 3em; background: #f3ecda; box-shadow: 3em 4em 0 rgb(20 14 12 / 0.45); }
.leaf-photo > span { display: block; width: 100%; height: 100%; overflow: hidden; background: var(--ink); }
.paper-clip { position: absolute; width: 18em; left: 32em; top: -18em; fill: none; stroke-linecap: round; overflow: visible; }
/* At home: the wall's own calendar, a higher leaf, and the slip on the block that lies on the desk. */
.wall-leaf { background: none; padding: 6em 8em 0 13em; pointer-events: none; }
.wall-leaf > * { pointer-events: auto; }
.wall-leaf .leaf-day:first-child { height: 40em; margin-left: 2em; }
.wall-leaf .leaf-day b { font-size: 56em; }
.wall-leaf .leaf-hp { height: 100em; gap: 5em; }
.wall-leaf .leaf-hp svg { width: 42em; height: 42em; }
.wall-leaf .leaf-hp b { font-size: 92em; }
.wall-leaf .leaf-hp small { font-size: 26em; line-height: 1.9; }
.wall-leaf .leaf-hp[data-wide] svg { width: 28em; height: 28em; }
.wall-leaf .leaf-hp[data-wide] b { font-size: 68em; }
.wall-leaf .leaf-purse { width: auto; font-size: 54em; line-height: 1.2; border-top: 0.04em solid color-mix(in srgb, var(--ink) 45%, transparent); padding-top: 0.07em; }
.wall-leaf .leaf-day:last-of-type { height: 20em; }
.wall-leaf .leaf-days { gap: 1.5em; }
.wall-owes { position: absolute; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.desk-slip { position: absolute; left: 25.7%; top: 77.5%; width: 2.5%; height: 2.9%; display: grid; place-items: center; background: #f3ecda; color: #1d1a19; font-family: var(--font-display); font-size: calc(var(--his-k) * 34px); line-height: 1; box-shadow: 2px 2px 0 rgb(20 14 12 / 0.5); pointer-events: none; }
.his-under { position: absolute; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; pointer-events: none; }
.his-under > * { pointer-events: auto; }
.leaf-card { margin-top: -10px; padding: 11px 10px 4px; background: #f3ecda; color: var(--ink); border-bottom: 3px solid var(--aim-line); box-shadow: 3px 4px 0 rgb(20 14 12 / 0.45); font-size: 17px; line-height: 1; white-space: nowrap; }
.his-kept { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; min-width: 0; min-height: 0; padding: 0; background: none; border: 0; color: var(--paper); font-size: 30px; }
button.his-kept:focus-visible { outline: 3px solid var(--paper); }
.his-kept > span, .his-kept [data-relic-id] { display: block; }
.his-block-at { position: absolute; }
.his-block { position: relative; display: block; width: 100%; height: 100%; min-width: 0; min-height: 0; padding: 0; border: 0; background-color: transparent; background-size: calc(205 / 200 * 100%) auto; background-repeat: no-repeat; container-type: size; }
.block-slip { position: absolute; left: 12%; bottom: 7%; min-width: 31cqw; padding: 0 5cqw; box-sizing: border-box; background: #f3ecda; color: #1d1a19; font-family: var(--font-display); font-size: 23cqw; line-height: 24cqw; text-align: center; letter-spacing: 0.02em; box-shadow: 2px 3px 0 rgb(20 14 12 / 0.5); }
.paper-tabs { position: absolute; top: 0; right: var(--tabs-right); display: flex; gap: var(--tab-gap); }
.paper-tab { position: relative; flex: none; width: var(--tab-w); height: var(--tab-h); min-width: 0; min-height: 0; padding: 0; border: 0; background: none; color: #1d1a19; font-family: var(--font-display); font-size: calc(var(--tab-w) * 0.66); line-height: 1; }
.paper-tab::before, .paper-tab::after { content: ""; position: absolute; inset: 0; clip-path: polygon(0 0, 100% 0, 100% 80%, 86% 100%, 14% 100%, 0 80%); background: #f3ecda; }
.paper-tab::before { translate: 4px 5px; background: rgb(20 14 12 / 0.5); }
.paper-tab > span { position: relative; z-index: 1; display: grid; place-items: center; width: 100%; height: 92%; }
.paper-tab svg { width: 56%; height: auto; }
.paper-tab small { position: absolute; right: 7%; top: 6%; font-size: 0.42em; color: var(--mark); }
.paper-tab:hover::after { background: #fffaf0; }
.his-unsaved { position: absolute; right: var(--tabs-right); top: calc(var(--his-head) + 12px); padding: 4px 10px; background: #f3ecda; color: #1d1a19; letter-spacing: 0; font-family: var(--font-body); }
`;
