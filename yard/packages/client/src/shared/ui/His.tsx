// What goes with him from page to page, each always in its place: today's leaf of the wall calendar (the day, his heart,
// his money) with what he keeps under it, the block of cards with the rubber band (his deck), and the paper tabs. At home
// none of it is laid over the picture: the leaf hangs on the wall and the block lies on the desk (run/hub/Office.tsx), and
// two tabs are left. In a fight the case's file has the corner and only the tabs and what he keeps are left (`HisInFight`). Numbers that move come from the presented View.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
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
import { useLaid } from "./Laid.tsx";
import { RelicEmblem } from "./RelicTile.tsx";
import { DAYS_PER_ACT, useSwell, VariantMark } from "./RunBar.tsx";
import { Sym } from "./Sym.tsx";
import type { TipWords } from "./Tip.tsx";
import { useTip } from "./Tip.tsx";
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
  const tip = useTip({ page: "t:gold", title: `$${props.gold}`, line: "" });
  const swell = useSwell("purse");
  return (
    <span {...tip} {...swell} className="leaf-purse" data-gold={props.gold} role="img" aria-label={`$${props.gold}`}>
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
      <path d={wire} transform="translate(3 4)" stroke="color-mix(in srgb, var(--wire-shade) 45%, transparent)" strokeWidth={6} />
      <path d={wire} stroke="var(--wire)" strokeWidth={5.4} />
      <path d={wire} stroke="var(--wire-lit)" strokeWidth={1.6} />
    </svg>
  );
}

/** What asking a favor does, and what it is worth on a case: in the office as in a fight. */
export const favorLine = (text: string, symbols: readonly string[]): string => `${text} Once, any time on your turn, for nothing. Or spend the favor on the case: ${symbols.length} ${symbols[0] ?? ""}.`;

/** Somebody who owes you one: his calling card, half under the leaf. */
function OwesYou(props: { readonly f: FavorView }) {
  const { f } = props;
  const tip = useTip({ page: "t:favor", title: `${f.name} owes you one`, line: favorLine(f.text, f.card.symbols) });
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
  // What a turn finds out is counted once it has been told.
  const { busy } = useSnap();
  const now = store.unread().size;
  const [told, setTold] = useState(now);
  if (!busy && told !== now) setTold(now);
  const n = Math.min(told, now);
  return (
    <div className="paper-tabs">
      {props.run !== null && (
        <Tab control="casebook" tip={{ title: "Casebook", line: "What you have found out." }} onClick={() => store.openDrawer("casebook")}>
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

/** The block of his cards, as large as its holder; a press opens them. */
export function Block(props: { readonly obs?: Observation | undefined; readonly deck: number }) {
  const store = useStore();
  const tip = useTip({ page: "t:deck", title: `Your deck, ${props.deck} cards`, line: "" });
  return (
    <button type="button" {...tip} className="his-block" data-control="deck" aria-label={`Deck ${props.deck}`} onClick={() => store.openDrawer("deck")} style={{ backgroundImage: useLaid(BLOCK) }}>
      <DeckSlip obs={props.obs} />
    </button>
  );
}

/** His things on a page. `home`: in the office, where the wall and the desk have them. `obs`: a page that shows another moment than the one on the screen. */
export function HisThings(props: { readonly home?: boolean; readonly obs?: Observation }) {
  const snap = useSnap();
  const h = useHis();
  const phone = useFrameNow()?.form === "phone";
  const leaf = useLaid(LEAF);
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
          <div className="his-leaf" style={{ ...at(h.leaf), backgroundImage: leaf }}>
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
        <VariantMark fight />
        <Kept run={run} size={size} first={phone} style={{ flexWrap: "nowrap", gap: KEPT.gap }} />
      </div>
      <Tabs run={run} />
      {snap.saveError !== null && <span className="his-unsaved small">Not saving: this browser blocked storage.</span>}
    </div>
  );
}
