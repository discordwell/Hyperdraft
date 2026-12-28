// Delve!'s own frame round every page of a run, in place of a strip on top (2026-12-23, as asked): her belt along the foot
// with her purse, her tin of ore and her keepsakes on it and her pack at its end, which is the deck; the layers of the rock
// at the right edge, her lamp at the one she has reached; the corner's signs as loose stones on top of it (corner.tsx). What it says of each is bar.tsx's. Her health stands where she stands: in a fight as in one, on every other page
// herself.tsx.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { Size } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { DealInBar } from "../../../../packages/shell/src/ui/Deals.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { OPENS_ONLY } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { type TipWords, tips, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { GOLD_LINE, Nugget, ORE_LINE, UNKEPT, dugWords, kitDoes, metalHex, oreItems, oreWords } from "../bar.tsx";
import { STILL_CSS, frameCell as cellAt, usePixels } from "../card.tsx";
import { FoundSign, dealsInCards } from "../found.tsx";
import { Flights } from "../gave.tsx";
import { hurried } from "../hurry.ts";
import { KingSign, kingAt } from "../king-sign.tsx";
import { usePace } from "../lively.ts";
import { hers, namedIn } from "../named.tsx";
import { Cells } from "../painted.tsx";
import { PHONE_CSS } from "../phone/css.ts";
import { ListedRows, listedKey, type Listed } from "../phone/hand.tsx";
import { useSpent } from "../raise.tsx";
import type { KingComes } from "../../content/act3/ways.ts";
import type { DelveObs, FrameProps, Model, PaidNow } from "../shape.tsx";
import { CONTROL, DRAWER, VALUE, keepsakeArt } from "../shape.tsx";
import { INK } from "../skin.tsx";
import { PLACE } from "../skin/cut.ts";
import { keepsake } from "../skin/keepsakes.ts";
import { atCups } from "../place-times.ts";
import { coinsIn } from "../stall-times.ts";
import { depthWords, isHome, keepersHeld, runCounts } from "../stats.tsx";
import { TAKE } from "../taken.tsx";
import { keepsakePage } from "../things.tsx";
import { usePay, useWon } from "../won.tsx";
import { LAYERS, belt, lip, pack, purse, tin, under, wall, type Rock } from "./draw.ts";
import { BELT, LIP, STONE, WALL, cornerFoot, pilesEnd } from "./room.ts";

/** A number on her belt. */
const NUMBER: CSSProperties = { display: "inline-block", fontSize: 20, lineHeight: 1, color: "var(--paper)", textShadow: "0 1px 0 #13293B, 0 0 3px #13293B" };
/** The size of her gold and of her deck's count, the two that are read and pressed most. */
const COUNT = { desk: 25, phone: 20 } as const;
/** Nothing in a fight is paid with gold or ore: there they step back, and can still be read (as asked, 2026-12-23: 4.5 to 1 against the leather at the least, its light flecks too). */
const BACK: CSSProperties = { filter: "brightness(.62) saturate(.8)" }, BACK_INK = "#C4D0D0";

/** A number that changes is seen to change where it stands (as asked, 2026-12-23). `runs`: it is being counted, and every step of that is no change of its own. */
export function Num(props: { readonly n: number; readonly field?: string | undefined; readonly runs?: boolean; readonly style?: CSSProperties }) {
  const { n, runs = false } = props, at = useRef<HTMLSpanElement>(null), was = useRef(n), pace = usePace();
  useLayoutEffect(() => {
    const changed = was.current !== n;
    was.current = n;
    if (changed && !runs && pace > 0) at.current?.animate?.([{ transform: "none", color: "var(--game-lit)" }, { transform: "translateY(-3px) scale(1.3)", color: "var(--game-lit)", offset: 0.35 }, {}], { duration: 260 * pace, easing: "ease-out" });
  }, [n, runs]);
  return <span ref={at} data-value-of={props.field} style={{ ...NUMBER, ...props.style }}>{n}</span>;
}

/** Her purse, the coin every price wears on its breast. */
const Purse = (props: { readonly h: number; readonly style?: CSSProperties }) => (
  <span data-purse="" style={{ position: "relative", display: "block", flex: "none", ...props.style }}>
    <Cells of={purse("")} cell={props.h / 25} />
    <span style={{ position: "absolute", left: props.h * 0.19, bottom: props.h * 0.03, display: "inline-flex" }}>
      <Glyph name="gold" size={Math.round(props.h * 0.44)} />
    </span>
  </span>
);

/** How a thing on the belt stands on it: its picture on the belt's foot, its number in the belt's middle. */
const ON_BELT: CSSProperties = { display: "inline-flex", alignItems: "flex-end", height: "100%", flex: "none" };
const inBelt = (phone: boolean): CSSProperties => ({ height: BELT[phone ? "phone" : "desk"], display: "inline-flex", alignItems: "center" });

/** Her gold: what a stall is paid runs out of it as its coins fall into the honesty box (stall-moves.tsx; 2026-12-23, as asked: "the bar's gold runs down"), and what a fight won pays comes in as its coins land (`short`: how much is still on its way). */
function Gold(props: { readonly n: number; readonly short: number; readonly paid: PaidNow | null; readonly phone: boolean; readonly h: number; readonly back: boolean }) {
  const { n, short, paid, phone, back } = props, pace = usePace(), again = useSnap().shell.back === true, tip = useTip({ title: `${n} gold`, line: GOLD_LINE });
  const at = useRef<HTMLSpanElement | null>(null), [shown, show] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = at.current, gold = paid?.gold ?? 0;
    // A page gone back to stands finished: nothing is paid a second time.
    if (el === null || again || gold === 0 || pace === 0 || typeof el.animate !== "function") return;
    const runs = hurried(el.animate([{ color: "var(--game-lit)" }, { color: "var(--game-lit)", offset: 0.8 }, {}], { duration: coinsIn(gold) * pace }));
    let frame = 0;
    const count = (): void => {
      show(n + Math.round(gold * (1 - (runs.effect?.getComputedTiming().progress ?? 1))));
      frame = requestAnimationFrame(count);
    };
    const over = (): void => {
      cancelAnimationFrame(frame);
      show(null);
    };
    runs.onfinish = over;
    count();
    return () => {
      runs.cancel();
      over();
    };
  }, [paid]);
  return (
    <span {...tip} role="img" aria-label={`${n} gold`} className="display" style={{ ...ON_BELT, gap: phone ? 3 : 6 }}>
      <Purse h={props.h} {...(back ? { style: BACK } : {})} />
      <span ref={at} style={{ ...inBelt(phone), color: back ? BACK_INK : "var(--paper)" }}>
        <Num n={(shown ?? n) - short} runs={shown !== null} field={VALUE.gold} style={{ fontSize: COUNT[phone ? "phone" : "desk"], color: "inherit" }} />
      </span>
    </span>
  );
}

/** What she has bet at the tinker's cups is out of her purse from the press on, though the page before still stands (place-times.ts). */
const betGone = (m: Model): number => (m.shown?.event?.chose === null && m.dug != null && atCups(m.dug) ? (m.paid?.gold ?? 0) : 0);

type OreHeld = { readonly metal: number; readonly n: number; readonly dug: number };
/** One metal of her ore by its nugget, and the ore of it won in this fight, dashed until the fight is won. */
function Metal(props: { readonly x: OreHeld; readonly phone: boolean; readonly back: boolean; readonly tip?: ReturnType<typeof useTip> }) {
  const { x, phone, back, tip } = props;
  return (
    <span {...tip} {...(tip === undefined ? {} : { role: "img", "aria-label": oreSays(x) })} data-ore={x.metal} style={{ ...inBelt(phone), gap: 3 }}>
      <Nugget metal={x.metal} size={phone ? 15 : 20} {...(back ? { style: { filter: "brightness(.8)" } } : {})} />
      <Num n={x.n} field={VALUE.ore(x.metal)} style={{ fontSize: phone ? 16 : 20, ...(back ? { color: BACK_INK } : {}) }} />
      {x.dug > 0 && (
        <span data-dug="" className="display" style={{ ...NUMBER, fontSize: phone ? 14 : 17, padding: "1px 4px", border: "1.5px dashed var(--paper)", borderRadius: 3 }}>
          +<Num n={x.dug} field={VALUE.dug} style={{ fontSize: "inherit" }} />
        </span>
      )}
    </span>
  );
}
const oreSays = (x: OreHeld): string => { const { title } = oreWords(x.metal, x.n, x.dug); return x.dug === 0 ? title : `${title}, and ${x.dug} more from this fight`; };
const MetalTold = (props: Parameters<typeof Metal>[0]) => <Metal {...props} tip={useTip(oreWords(props.x.metal, props.x.n, props.x.dug), { page: "t:ore" })} />;

const Tin = (props: { readonly all: readonly OreHeld[]; readonly h: number; readonly back: boolean }) => (
  <span data-tin-of-ore="" style={{ display: "block", flex: "none", ...(props.back ? BACK : {}) }}>
    <Cells of={tin(props.all.filter((x) => x.n > 0).map((x) => metalHex(x.metal)).join(","))} cell={props.h / 25} />
  </span>
);
/** Her tin of ore: it lists all of it, and each metal beside it by its nugget says its own; on a phone all of it is one press. */
function Ores({ all, phone, h, back }: { readonly all: readonly OreHeld[]; readonly phone: boolean; readonly h: number; readonly back: boolean }) {
  const rows: Listed[] = all.map((x) => ({ glyph: "ore", pic: <Nugget metal={x.metal} size={20} />, title: oreWords(x.metal, x.n, 0).title, line: x.dug === 0 ? "" : dugWords(x.dug) }));
  const tip = useTip(all.length === 1 ? oreWords(all[0]!.metal, all[0]!.n, all[0]!.dug) : { title: "Your ore", line: ORE_LINE, extra: { key: listedKey(rows), node: <ListedRows rows={rows} /> } }, { acts: false, page: "t:ore" });
  const told = { ...tip, role: "img", "aria-label": all.map(oreSays).join(", "), "data-ores": all.length };
  if (!phone)
    return (
      <span className="display" style={{ ...ON_BELT, gap: 12 }}>
        <span {...told} style={ON_BELT}><Tin all={all} h={h} back={back} /></span>
        {all.map((x) => <MetalTold key={x.metal} x={x} phone={phone} back={back} />)}
      </span>
    );
  return (
    <span {...told} className="display" style={{ ...ON_BELT, gap: 5, minWidth: 44 }}>
      <Tin all={all} h={h} back={back} />
      {all.map((x) => <Metal key={x.metal} x={x} phone={phone} back={back} />)}
    </span>
  );
}

type Hangs = { readonly id: string; readonly name: string; readonly does: string; /** One of the King's keepers' things: its loop is gold. */ readonly kit: boolean };
/** The picture of what hangs there, as large as `w` by `h` holds it. */
function Hung({ id, w, h }: { readonly id: string; readonly w: number; readonly h: number }) {
  const art = keepsake(id);
  return art === null ? <Art artKey={keepsakeArt(id)} w={w - 4} h={h} fit="contain" /> : <Cells of={art} cell={Math.min(h / art.h, w / art.w)} />;
}
/** A keepsake on its loop of leather; what makes it stir (keeps.tsx) swings it by that. */
function Loop(props: { readonly x: Hangs; readonly w: number; readonly h: number; readonly tip?: ReturnType<typeof useTip>; readonly style?: CSSProperties }) {
  const { x, w, h, tip } = props;
  return (
    <span {...tip} {...(tip === undefined ? {} : { role: "img", "aria-label": x.name })} {...{ [x.kit ? "data-kit" : "data-relic"]: x.id }} style={{ position: "relative", flex: `0 1 ${w}px`, minWidth: 0, height: h, display: "grid", placeItems: "end center", justifyContent: "center", transformOrigin: "50% 100%", ...props.style }}>
      <span aria-hidden="true" style={{ position: "absolute", left: "calc(50% - 4px)", bottom: 0, width: 8, height: h - 6, background: x.kit ? INK.gold : INK.oak, boxShadow: "inset -3px 0 0 rgb(0 0 0 / .28)" }} />
      <span style={{ position: "relative", display: "block", filter: "drop-shadow(0 2px 0 rgb(0 0 0 / .45))" }}><Hung id={x.id} w={w} h={h - 4} /></span>
    </span>
  );
}
const hangsWords = (x: Hangs): TipWords => ({ title: x.name, line: x.does, ...namedIn(x.does) }), hangsPage = (x: Hangs) => (x.kit ? {} : { page: keepsakePage(x.id) });
const LoopTold = (props: Parameters<typeof Loop>[0]) => <Loop {...props} tip={useTip(hangsWords(props.x), hangsPage(props.x))} />;

/** Past the room her belt has they close up like coins in a row, and the one pointed at has its whole room (as asked, 2026-12-23). */
const HANGS_CSS = ".delve-hangs > * { transition: flex-shrink 90ms ease-out; } .delve-hangs > :is(:hover, :focus-visible) { flex-shrink: 0 !important; z-index: 1; }";
/** What hangs on her belt, each with its own words. */
function Hanging(props: { readonly all: readonly Hangs[]; readonly phone: boolean; readonly h: number }) {
  const { all, phone, h } = props;
  if (all.length === 0) return null;
  if (phone) return <HangingPressed all={all} h={h} />;
  return <span data-keepsakes={all.filter((x) => !x.kit).length} className="delve-hangs" style={{ ...ON_BELT, gap: all.length > 14 ? 0 : 5, flex: "0 1 auto", minWidth: 0 }}>{all.map((x) => <LoopTold key={x.id} x={x} w={38} h={h} />)}</span>;
}
/** The one the words are of stands out of the row, whole. */
const TOLD_OF: CSSProperties = { flex: "0 0 28px", zIndex: 1, transform: "translateY(-3px) scale(1.25)", filter: `drop-shadow(0 0 5px ${INK.lamp})` };
/** On a phone the row is one press as wide as a finger, which says the one the finger is on; from there all of them are a press away. */
function HangingPressed({ all, h }: { readonly all: readonly Hangs[]; readonly h: number }) {
  const [on, setOn] = useState(0), row = useRef<HTMLSpanElement>(null), x = all[Math.min(on, all.length - 1)]!;
  const list = (): void => {
    const el = row.current, rows: Listed[] = all.map((x) => ({ glyph: "relic", pic: <Hung id={x.id} w={28} h={28} />, title: x.name, line: x.does }));
    if (el !== null) tips.hold({ id: tips.id(), words: { title: `Your ${all.length} keepsakes`, line: "", extra: { key: listedKey(rows), node: <ListedRows rows={rows} /> } }, el, from: el, page: "t:keepsake" }, "touch");
  };
  const tip = useTip({ ...hangsWords(x), ...(all.length === 1 ? {} : { more: { label: `All ${all.length}`, go: list } }) }, { acts: false, ...hangsPage(x) });
  const nearest = (e: PointerEvent<HTMLElement>): void => {
    const far = [...e.currentTarget.children].map((c) => { const r = c.getBoundingClientRect(); return Math.abs((r.left + r.right) / 2 - e.clientX); });
    setOn(far.indexOf(Math.min(...far)));
  };
  return (
    <span {...tip} ref={row} onPointerDown={(e) => { nearest(e); tip.onPointerDown(e); }} onPointerMove={(e) => { if (e.pointerType === "mouse") nearest(e); tip.onPointerMove(e); }} data-keepsakes={all.filter((x) => !x.kit).length} role="img" aria-label={all.length === 1 ? x.name : `Your ${all.length} keepsakes`} style={{ ...ON_BELT, gap: 1, flex: "0 1 auto", minWidth: 44, justifyContent: "center" }}>
      {all.map((y) => <Loop key={y.id} x={y} w={28} h={h - 4} {...(y === x && tip["aria-describedby"] !== undefined ? { style: TOLD_OF } : {})} />)}
    </span>
  );
}

/** This browser keeps nothing of the run: a sign, and what it means under it (2026-12-23, as asked: on a page an icon and its number, no sentence beside it). */
function Unkept(props: { readonly phone: boolean }) {
  const tip = useTip(UNKEPT);
  return (
    <span {...tip} role="img" aria-label={`${UNKEPT.title}. ${UNKEPT.line}`} data-unkept="" style={{ ...inBelt(props.phone), flex: "none", justifyContent: "center", ...(props.phone ? { minWidth: 44 } : {}) }}>
      <Glyph name="unkept" size={props.phone ? 22 : 26} />
    </span>
  );
}

/** The wager this run is played under, or what else is odd about it. */
function DealHere(props: { readonly phone: boolean }) {
  const deal = useStore().deal();
  return deal === null ? null : <span style={{ ...inBelt(props.phone), flex: "none" }}><DealInBar deal={deal} named={false} /></span>;
}

/** That rock by its name (draw.ts `under`), `w` by `h` px in cells of `cell` px. */
export const rockUnder = ({ w, h }: Size, cell: number, rock: Rock): string => `${Math.ceil(w / cell)}:${Math.ceil(h / cell)}:${rock}`;
/** The rock the hand stands before, in the band's place (fight.tsx `HandBand`). */
export function Under(props: { readonly w: number; readonly h: number; readonly rock: Rock; readonly phone: boolean }) {
  const cell = cellAt(usePixels(), props.phone);
  return <Cells of={under(rockUnder(props, cell, props.rock))} cell={cell} />;
}

/** Where cards stand, block by block, from the page's left: each block's left and right end. */
export type Feet = readonly (readonly [number, number])[];
/** The blocks of the ground the cards stand in; bare ground with none. Its top edge lies on the cards' feet, over their edge. */
export function Lip(props: { readonly w: number; readonly rock: Rock; readonly phone: boolean; readonly feet: Feet }) {
  const cell = cellAt(usePixels(), props.phone), cells = (d: number) => Math.round(d / cell);
  return (
    <span style={{ position: "relative", display: "block", top: -4 * cell }}>
      <Cells of={lip(`${cells(props.w) + 1}:${cells(LIP[props.phone ? "phone" : "desk"]) + 4}:${props.rock}|${props.feet.map(([a, b]) => `${cells(a)}-${cells(b)}`).join(",")}`)} cell={cell} />
    </span>
  );
}

/** The rock at the right edge, open as deep as she has come: pressed, it says how far this run is. Its layers end over the King's place (../king-sign.tsx); on a desk a fight's hand lies over the rock under them. What a finger presses of it is as wide as the stones, down to `to`. `king`: on a phone's map who waits under them stands in the same press (2026-12-24, as asked: from under UNDO's stone to the foot of the edge is one press. At 667 by 331 that stone and the King left 26 px of it to a finger). */
export function Depth(props: { readonly o: DelveObs; readonly size: Size; readonly phone: boolean; readonly cell: number; readonly to: number; readonly fight: boolean; readonly king?: KingComes | undefined; readonly open: () => void }) {
  const { o, phone, cell } = props, { w: W, h: H } = props.size, form = phone ? "phone" : "desk", tip = useTip(depthWords(o)), { act, row } = runCounts(o);
  const deep = Math.min(LAYERS.all, (act - 1) * LAYERS.act + Math.max(1, row)), home = isHome(o), cells = (d: number) => Math.round(d / cell);
  const w = WALL[form], top = cornerFoot(form) - (phone ? 6 : 3), h = H - BELT[form] - top, turf = 5 * cell, bed = H - BELT[form] - kingAt(props.size, phone).y + (phone ? 2 : 10), crust = Math.max(0, Math.min(STONE[form].h, h - bed - turf - 2 * LAYERS.all)), lampAt = turf + crust + ((deep - 0.5) * (h - bed - turf - crust)) / LAYERS.all, pressed = Math.max(w, phone ? STONE.phone.w : 0), under = phone ? 6 : 0;
  // A phone's lamp is as high as eight layers: at the first it hangs under its line and at the last over it, so that UNDO's stone never lies on it where the rock over the layers is as high as that stone (2026-12-24).
  const lift = phone ? Math.min(20, (20 * (deep - 0.5)) / LAYERS.all + STONE.phone.h - crust) : 22;
  // Regression (a reader, 2026-12-28): her lamp climbed home on the last page and stood by her house, and this one stayed at the bottom. It
  // is up in the grass once she is home, right under the stones, and climbs there with her (climb.tsx `wayUp`) from `--deep` under it.
  const deepAt = lampAt - under - lift, lampTop = home ? (phone ? 1 : 4) : deepAt;
  const free = Math.min(H - BELT[form], props.to) - top - under, at = { "data-region": "depth", "data-depth": `${act}.${row}` };
  const style: CSSProperties = { all: "unset", position: "absolute", left: W - pressed, top: top + under, width: pressed, height: Math.max(0, free), zIndex: props.fight && !phone ? 1 : "var(--z-live)" };
  const drawn = (
    <>
      <span aria-hidden="true" style={{ position: "absolute", right: 0, top: -under, pointerEvents: "none" }}>
        <Cells of={wall(`${cells(w)}:${cells(h)}:${deep}:${cells(bed)}:${cells(crust)}`)} cell={cell} />
      </span>
      <span aria-hidden="true" data-depth-lamp={home ? "home" : deep} style={{ position: "absolute", right: w * 0.49 - (phone ? 11 : 17), top: lampTop, ...(home ? { "--deep": `${deepAt - lampTop}px` } : {}), pointerEvents: "none", filter: `drop-shadow(0 0 ${phone ? 6 : 12}px ${INK.lamp})` }}>
        <Glyph name="lamp" size={phone ? 22 : 34} />
      </span>
    </>
  );
  // Where a phone's fight leaves less of it than a finger needs it is only looked at; over the open map it is all there (map-over.tsx).
  if (phone && free < STONE.phone.h) return <span aria-hidden="true" {...at} style={{ ...style, pointerEvents: "none" }}>{drawn}</span>;
  return (
    <button type="button" {...tip} {...OPENS_ONLY} {...at} data-control={CONTROL.stats} aria-label={`${depthWords(o).title}. ${depthWords(o).line}`} onClick={props.open} style={{ ...style, cursor: "pointer" }}>
      {drawn}
      {props.king !== undefined && <KingSign comes={props.king} size={props.size} within={{ x: W - pressed, y: top + under }} />}
    </button>
  );
}

/** Her pack at the belt's end, which is the deck: it bulges with the cards in it. In a fight, and on a phone's every page, it rises no higher than the stone under her cards (2026-12-24: 6 px higher after a fight won on a phone, it jumped and covered the last digit of what Dig on makes of him who waits). */
function Pack(props: { readonly n: number; readonly w: number; readonly h: number; readonly phone: boolean; readonly cell: number; readonly open: () => void }) {
  const { n, w, h, phone, cell } = props, tip = useTip({ title: `Your deck, ${n} cards`, line: "Every card you own." }), cells = (d: number) => Math.round(d / cell);
  return (
    <button type="button" {...tip} {...OPENS_ONLY} data-control={CONTROL.pack} aria-label={`Deck, ${n} cards`} onClick={props.open} style={{ all: "unset", position: "absolute", right: phone ? 2 : 6, bottom: 0, width: w, height: h, cursor: "pointer", transformOrigin: "50% 100%" }}>
      <span aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0 }}>
        <Cells of={pack(`${cells(w)}:${cells(h)}:${n}`)} cell={cell} />
      </span>
      {/* 2026-12-23, as asked: as large as her purse's number, on a ground that carries it. */}
      <span className="display" style={{ position: "absolute", left: 0, right: phone ? 4 : 8, bottom: phone ? 5 : 4, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: phone ? "1px 5px 0" : "2px 8px 1px", borderRadius: 3, background: "#13293B", lineHeight: 1 }}><Num n={n} field={VALUE.deck} style={{ fontSize: COUNT[phone ? "phone" : "desk"] }} /></span>
      </span>
    </button>
  );
}
/** How wide the pack is with `n` cards in it. */
const packWidth = (n: number, phone: boolean): number => Math.min(phone ? 70 : 104, (phone ? 54 : 76) + n * (phone ? 0.7 : 1.1));

/** Her keepsakes as they hang: one she has just taken hangs there from when it lands (taken.tsx), before the page has turned. Regression (filmed, 2026-12-24): it flew to the belt, was gone for 400 ms, and came with the next page. */
function useHung(model: Model, o: DelveObs | null) {
  const took = model.took?.relic ?? null, pace = usePace(), [landed, setLanded] = useState<string | null>(null);
  useEffect(() => {
    if (took === null) return setLanded(null);
    const id = setTimeout(() => setLanded(took), TAKE.ms * pace);
    return () => clearTimeout(id);
  }, [took]);
  return ((took !== null && landed === took ? model.obs : null) ?? o)?.inner.run.relics ?? [];
}

/** The belt, the rock at the right edge and the stones on it, over any page of a run. */
export function Frame({ model, send, size, depthTo = size.h, king }: FrameProps): ReactNode {
  const phone = useForm() === "phone", won = useWon(model), pay = usePay(model), spent = useSpent(model), unsaved = useSnap().shell.saveError !== null, px = usePixels(), o = model.shown ?? model.obs, relics = useHung(model, o);
  if (o === null) return null;
  const form = phone ? "phone" : "desk", { w, h } = size, cell = cellAt(px, phone), cells = (d: number) => Math.round(d / cell);
  const run = o.inner.run, fight = o.inner.screen.view === "encounter", tall = BELT[form], stands = phone ? tall + LIP.phone : tall + 9, n = hers(run.deck).length, packW = packWidth(n, phone);
  const held = oreItems(o, model.view?.ore), first = (pay?.metals ?? []).filter((metal) => !held.some((x) => x.metal === metal)).map((metal) => ({ metal, n: 0, dug: 0 }));
  const ore = [...held, ...first].map((x) => ({ ...x, n: x.n - won.short(`ore:${x.metal}`) - spent(x.metal) + (pay?.had(`ore:${x.metal}`) ?? 0), dug: x.dug - (pay?.dug(x.metal) ?? 0) }));
  const hangs: Hangs[] = [...relics.map((r) => ({ id: r.relic as string, name: r.name, does: r.text, kit: false })), ...keepersHeld(o).map((f) => ({ id: f.id, name: f.name ?? f.id, does: kitDoes(f.id, o), kit: true }))];
  // No box of its own: a page's things stand between its parts. The shell hides a strip on top while its first lesson stands there; this is none.
  return (
    <div data-region="run-bar" style={{ display: "contents", visibility: "visible" }}>
      <style>{`${STILL_CSS}\n${phone ? PHONE_CSS : HANGS_CSS}`}</style>
      <Flights model={model} />
      {won.air}
      {pay?.air}
      <Depth o={o} size={size} phone={phone} cell={cell} to={depthTo} fight={fight} king={king} open={() => send({ kind: "drawer", open: DRAWER.stats })} />
      {!fight && (
        <span aria-hidden="true" data-region="lip" style={{ position: "absolute", left: 0, top: h - tall - LIP[form] + 1, width: w, height: LIP[form], pointerEvents: "none", zIndex: "var(--z-live)" }}>
          <Lip w={w} rock={PLACE[run.act - 1]!} phone={phone} feet={[]} />
        </span>
      )}
      <div data-region="belt" style={{ position: "absolute", left: 0, bottom: 0, width: w, height: tall, zIndex: "var(--z-live)" }}>
        <span aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0 }}>
          <Cells of={belt(`${cells(w) + 1}:${cells(tall)}:${phone ? 0 : cells(10)}`)} cell={cell} />
        </span>
        <div style={{ position: "absolute", left: phone ? 6 : 62, bottom: 0, height: stands, right: (fight ? pilesEnd(form) : packW) + (phone ? 6 : 16), display: "flex", alignItems: "flex-end", gap: phone ? 8 : 22 }}>
          <Gold n={run.gold - betGone(model) + (pay?.had("gold") ?? 0)} short={won.short("gold")} paid={model.paid ?? null} phone={phone} h={stands} back={fight && pay === null} />
          <Ores all={ore} phone={phone} h={stands} back={fight && pay === null} />
          <Hanging all={hangs} phone={phone} h={stands} />
          <DealHere phone={phone} />
          <span style={{ flex: 1 }} />
          {unsaved && <Unkept phone={phone} />}
          {dealsInCards(o) && <span style={{ ...inBelt(phone), flex: "none" }}><FoundSign o={o} phone={phone} /></span>}
        </div>
        <Pack n={n} w={packW} h={fight || phone ? tall + LIP[form] : stands + 10} phone={phone} cell={cell} open={() => send({ kind: "drawer", open: DRAWER.deck })} />
      </div>
    </div>
  );
}
