// What goes with him from page to page, each always in its place: today's leaf of the wall calendar (the day, his heart,
// his money) with what he keeps under it, and the block of cards with the rubber band (his deck). At home none of it is
// laid over the picture: the leaf hangs on the wall and the block lies on the desk (run/hub/Office.tsx). In a fight the
// case's file has the corner and only what he keeps is left (`HisInFight`). Numbers that move come from the presented
// View. The signs at the top right are the page's (Corner.tsx).

import type { CSSProperties } from "react";
import type { FavorView, Observation, RunView } from "@yard/core";
import { favorLine } from "@yard/core";
import { witnessOf } from "@yard/content-noir";
import { useAir } from "../app/air.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { hisPlaces, NO_PAGE } from "../layout/his.ts";
import type { His } from "../layout/his.ts";
import type { KeptAt } from "../layout/encounter.ts";
import { KEPT } from "../layout/encounter.ts";
import { PHONE_ENC } from "../layout/encounter-phone.ts";
import { useFrameNow } from "../layout/phone.ts";
import { Portrait } from "./Face.tsx";
import { KitSlots } from "./Piece.tsx";
import { actedIn } from "./acted.ts";
import { useLaid } from "./Laid.tsx";
import { RelicEmblem } from "./RelicTile.tsx";
import { DAYS_PER_ACT, useSwell, VariantMark } from "./RunBar.tsx";
import { Sym } from "./Sym.tsx";
import type { TipWords } from "./Tip.tsx";
import { useTip } from "./Tip.tsx";
import { photoOnPhone } from "./photo.ts";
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
  const heals = useAir("heart");
  if (shown === null) return null;
  const view = obs === undefined ? snap.view : null;
  const run = shown.run;
  return { run, hp: (view?.hp ?? run.hp) - heals, gold: view?.gold ?? run.gold, deck: view?.deck.length ?? run.deck.length, coming, onWay };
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
export function LeafSays(props: { readonly obs?: Observation | undefined; readonly wall?: boolean; readonly day?: number | undefined }) {
  const t = useToday(props.obs);
  if (t === null) return null;
  const wall = props.wall === true;
  const day = props.day ?? t.run.day;
  return (
    <>
      {wall ? <span className="leaf-day"><b>{day}</b></span> : <Days day={day} number />}
      <Heart hp={t.hp} max={t.run.maxHp} />
      <Purse gold={t.gold} coming={t.coming} />
      {wall && <Days day={day} number={false} />}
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

/** The words of a tip on whoever owes you one, or will. */
export const favorTip = (f: FavorView): TipWords => ({ page: `c:${f.card.card}`, title: `${f.name} owes you one`, line: favorLine(f.text, f.card.symbols) });

/** Somebody who owes you one: his calling card, half under the leaf. */
function OwesYou(props: { readonly f: FavorView }) {
  const { f } = props;
  const tip = useTip(favorTip(f));
  return (
    <span {...tip} className="leaf-card display" data-owes={f.favor} role="img" aria-label={`${f.name} owes you one. ${f.text}`}>
      {f.name.toUpperCase()}
    </span>
  );
}

export const Owed = (props: { readonly run: RunView }) => <>{props.run.favors?.map((f) => <OwesYou key={f.favor} f={f} />)}</>;

/**
 * What he keeps where there is no room for the things themselves: a relic's sign and how many. Held, it says which.
 * Regression (a first player on a phone, 2026-12-24): the first of them stood there with the count, and Loaded Dice and a 2 read as two dice.
 */
function KeptSign(props: { readonly run: RunView; readonly size: number; readonly style?: CSSProperties }) {
  const store = useStore();
  const { relics } = props.run;
  const [first] = relics;
  const nameOf = (r: (typeof relics)[number]): string => (r.off === true ? `${r.name} (off for this fight)` : r.waits !== undefined ? `${r.name} (${r.waits} waits)` : r.name);
  const acted = [...actedIn(useSnap().lastEvents)].flatMap(([id, n]) => relics.filter((r) => r.relic === id).map((r) => (n > 1 ? `${r.name} ×${n}` : r.name)));
  const tip = useTip(relics.length === 1 ? { page: `r:${first!.relic}`, title: nameOf(first!), line: first!.text } : { page: "t:relic", title: `${relics.length} relics`, line: `${acted.length === 0 ? "" : `Just used: ${acted.join(", ")}. All of them: `}${relics.map(nameOf).join(", ")}. Press to read them.` });
  return (
    <button type="button" {...tip} className="relic-shelf his-kept" onClick={() => store.openDrawer("relics")} aria-label={`Relics: ${relics.length}`} style={{ ...props.style, "--cut": "var(--ink)" } as CSSProperties}>
      <Sym name="relic" size={props.size} />
      <span data-relic-count={relics.length}>{relics.length}</span>
    </button>
  );
}

/** What he keeps, as the things themselves; `sign`, on a phone, as one sign and how many. */
export function Kept(props: { readonly run: RunView; readonly size: number; readonly sign?: boolean; readonly style?: CSSProperties }) {
  const store = useStore();
  const { relics, act } = props.run;
  const n = relics.length;
  // A place nothing lies in yet: what he takes flies there.
  if (n === 0) return <span className="relic-shelf his-kept" style={{ ...props.style, minHeight: props.size, minWidth: props.size }} />;
  if (props.sign === true) return <KeptSign run={props.run} size={props.size} {...(props.style === undefined ? {} : { style: props.style })} />;
  return (
    <button type="button" className="relic-shelf his-kept" onClick={() => store.openDrawer("relics")} aria-label={`Relics: ${n}`} style={props.style}>
      {relics.map((r) => (
        <span key={r.relic} data-off={r.off} style={{ position: "relative", width: props.size, height: props.size }}>
          <RelicEmblem relic={r.relic} name={r.off === true ? `${r.name}: tagged, and off for this fight` : r.waits !== undefined ? `${r.name}: ${r.waits} waits` : r.name} text={r.text} act={act} size={props.size} focusable={false} />
          {r.off === true && <Sym name="tag" size={18} style={{ position: "absolute", right: -5, bottom: -5, color: "var(--spot-on-ink)" }} />}
          {r.waits !== undefined && (
            <span className="display" data-waits={r.waits} style={{ position: "absolute", right: -6, bottom: -6, minWidth: 18, padding: "0 3px", textAlign: "center", fontSize: 15, lineHeight: "18px", background: "var(--paper)", color: "var(--on-paper)", border: "1.5px solid var(--ink)" }}>
              {r.waits}
            </span>
          )}
        </span>
      ))}
    </button>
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

/** The day whose leaf is still on his pad as he comes home from it: that one is torn off in the office (run/hub/Office.tsx). */
export const dayStill = (day: number): number => (day > 1 ? day - 1 : DAYS_PER_ACT);

/** The leaf in its corner, laid at `style`. */
export function HisLeaf(props: { readonly obs?: Observation | undefined; readonly day?: number | undefined; readonly style: CSSProperties }) {
  const paper = useLaid(LEAF);
  const run = useToday(props.obs)?.run;
  const teller = witnessOf(run?.tuning?.name);
  return (
    <div className="his-leaf" style={{ ...props.style, backgroundImage: paper }}>
      <LeafSays obs={props.obs} day={props.day} />
      {run !== undefined && teller !== null && <TellerPhoto teller={teller} rule={run.tuning?.deal ?? ""} act={run.act} />}
    </div>
  );
}

/** Said where the run is no longer saved, by what the browser answered: a full one is not one that lets the game store nothing. */
function Unsaved({ why }: { readonly why: string | null }) {
  return why === null ? null : <span className="his-unsaved small" role="status">{/quota/i.test(why) ? "Not saving: this browser has no room left." : "Not saving: this browser blocked storage."}</span>;
}

/** His things on a page. `home`: in the office, where the wall and the desk have them. `obs`: a page that shows another moment than the one on the screen; `day`: another day's leaf. */
export function HisThings(props: { readonly home?: boolean; readonly obs?: Observation; readonly day?: number | undefined }) {
  const snap = useSnap();
  const h = useHis();
  const phone = useFrameNow()?.form === "phone";
  const t = useToday(props.obs);
  if (t === null) return null;
  const { run } = t;
  const home = props.home === true;
  const at = (r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });
  const under = h.leaf.h + 4;
  return (
    <div data-region="run-bar" className="his" data-home={home ? "true" : undefined}>
      {!home && (
        <>
          <div className="his-under" style={{ left: h.leaf.x, top: under, width: h.leaf.w, height: h.block.y - under - 8 }}>
            <Owed run={run} />
            <Kept run={run} size={phone ? 44 : Math.round(Math.min(64, run.relics.length > 9 ? 44 : 64) * h.k)} sign={phone} />
            {run.kit !== undefined && <KitSlots kit={run.kit} act={run.act} size={phone ? 21 : Math.round(44 * h.k)} />}
            <VariantMark />
          </div>
          <HisLeaf obs={props.obs} day={props.day} style={at(h.leaf)} />
          <div className="his-block-at" style={at(h.block)}>
            <Block obs={props.obs} deck={t.deck} />
          </div>
        </>
      )}
      <Unsaved why={snap.saveError} />
    </div>
  );
}

/**
 * In a fight the case's file has the corner and the leaf stays away: what he keeps lies at the top right, beside the signs. His
 * purse lies there too while it is asked for (`purse`): a step is paid with it, or the case pays.
 */
export function HisInFight(props: { readonly purse: boolean; readonly u: number; /** How what he keeps lies there; none on a phone. */ readonly kept?: KeptAt | undefined; /** Relics gained in what is being shown, which have come down among his others already. */ readonly landed?: readonly string[]; readonly style?: CSSProperties }) {
  const snap = useSnap();
  const phone = useFrameNow()?.form === "phone";
  const { u } = props;
  const t = useToday(undefined);
  if (t === null) return null;
  const more = (snap.obs?.run.relics ?? []).filter((r) => props.landed?.includes(r.relic) === true && !t.run.relics.some((x) => x.relic === r.relic));
  const run = more.length === 0 ? t.run : { ...t.run, relics: [...t.run.relics, ...more] };
  const teller = witnessOf(run.tuning?.name);
  const size = Math.round(props.kept?.side ?? 30);
  const two = props.kept?.rows === 2;
  const stands = phone ? photoOnPhone(run) : "beside";
  const photo = teller !== null && stands !== null;
  const kept: CSSProperties = photo && stands === "alone" ? { position: "absolute", right: 0, zIndex: -1, pointerEvents: "none" } : { flexWrap: "nowrap", gap: KEPT.gap };
  return (
    <div data-region="run-bar" className="his" style={{ zIndex: "var(--z-live)", ...props.style }}>
      <div className="fight-kept" data-rows={two ? 2 : undefined}>
        <span className="fight-purse" data-out={props.purse ? "true" : undefined}>
          <Purse gold={t.gold} coming={t.coming} />
        </span>
        {run.kit !== undefined && <KitSlots kit={run.kit} act={run.act} size={phone ? PHONE_ENC.kitSlot : two ? size : Math.round(30 * u)} />}
        {photo && <TellerPhoto teller={teller} rule={run.tuning?.deal ?? ""} act={run.act} />}
        <VariantMark fight />
        <Kept run={run} size={size} sign={phone} style={two ? { display: "grid", gridTemplateRows: "auto auto", gridAutoFlow: "column", gap: `4px ${KEPT.gap}px` } : kept} />
      </div>
      <Unsaved why={snap.saveError} />
    </div>
  );
}
