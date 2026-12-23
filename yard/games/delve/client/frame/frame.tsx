// Delve!'s own frame round every page of a run, in place of a strip on top (2026-12-23, as asked): her belt along the foot
// with her purse, her tin of ore and her keepsakes on it and her pack at its end, which is the deck; the layers of the rock
// at the right edge, her lamp at the one she has reached; the question mark and the settings as two loose stones on top of
// it. What it says of each is bar.tsx's. Her health stands where she stands: in a fight as in one, on every other page
// herself.tsx.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { BoxContext, useForm } from "../../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { DesignBox, Size } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { DealInBar } from "../../../../packages/shell/src/ui/Deals.tsx";
import { CLOSE_TIP } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { RulesButton, SettingsButton } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { type TipWords, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { GOLD_LINE, kitDoes, metalHex, oreInks, oreItems, oreWords } from "../bar.tsx";
import { STILL_CSS, usePixels } from "../card.tsx";
import { FoundSign, dealsInCards } from "../found.tsx";
import { Flights } from "../gave.tsx";
import { hurried } from "../hurry.ts";
import { usePace } from "../lively.ts";
import { namedIn } from "../named.tsx";
import { Cells } from "../painted.tsx";
import { PHONE_CSS } from "../phone/css.ts";
import { ListedRows, listedKey, type Listed } from "../phone/hand.tsx";
import { useSpent } from "../raise.tsx";
import type { DelveObs, FrameProps, PaidNow } from "../shape.tsx";
import { CONTROL, DRAWER, VALUE, keepsakeArt } from "../shape.tsx";
import { INK } from "../skin.tsx";
import { PLACE } from "../skin/cut.ts";
import { keepsake } from "../skin/keepsakes.ts";
import { coinsIn } from "../stall-times.ts";
import { depthWords, keepersHeld, runCounts } from "../stats.tsx";
import { keepsakePage } from "../things.tsx";
import { useWon } from "../won.tsx";
import { LAYERS, belt, lip, pack, purse, stone, tin, under, wall, type Rock } from "./draw.ts";
import { BELT, LIP, PILES_ON_BELT, STONE, WALL, overBelt } from "./room.ts";

/** What stands on a page inside her frame: the shell's own sheets there (the deck opened over a stall) have the room over her belt for their box. */
export function InFrame(props: { readonly box: DesignBox; readonly children: ReactNode }) {
  const { box } = props, inside = useMemo(() => ({ ...box, size: overBelt(box.size, box.form ?? "desk") }), [box]);
  return <BoxContext.Provider value={inside}>{props.children}</BoxContext.Provider>;
}

/** A cell of the frame's own drawings, whole pixels of the screen. */
const cellAt = (px: number, phone: boolean): number => Math.max(1, Math.round((phone ? 1.35 : 1.9) * px)) / px;
/** A number on her belt. */
const NUMBER: CSSProperties = { display: "inline-block", fontSize: 20, lineHeight: 1, color: "var(--paper)", textShadow: "0 1px 0 #13293B, 0 0 3px #13293B" };
/** The size of her gold and of her deck's count, the two that are read and pressed most. */
const COUNT = { desk: 25, phone: 20 } as const;
/** Nothing in a fight is paid with gold or ore: there they step back, and can still be read (as asked, 2026-12-23: 4.5 to 1 against the leather at the least, its light flecks too). */
const BACK: CSSProperties = { filter: "brightness(.62) saturate(.8)" }, BACK_INK = "#C4D0D0";

/** A number that changes is seen to change where it stands (as asked, 2026-12-23). `runs`: it is being counted, and every step of that is no change of its own. */
function Num(props: { readonly n: number; readonly field?: string | undefined; readonly runs?: boolean; readonly style?: CSSProperties }) {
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
  const { n, short, paid, phone, back } = props, pace = usePace(), tip = useTip({ title: `${n} gold`, line: GOLD_LINE });
  const at = useRef<HTMLSpanElement | null>(null), [shown, show] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = at.current, gold = paid?.gold ?? 0;
    if (el === null || gold === 0 || pace === 0 || typeof el.animate !== "function") return;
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

type OreHeld = { readonly metal: number; readonly n: number; readonly dug: number };
/** One metal of her ore by its nugget, and the ore of it won in this fight, dashed until the fight is won. */
function Metal(props: { readonly x: OreHeld; readonly phone: boolean; readonly back: boolean; readonly tip?: ReturnType<typeof useTip> }) {
  const { x, phone, back, tip } = props;
  return (
    <span {...tip} {...(tip === undefined ? {} : { role: "img", "aria-label": oreSays(x) })} data-ore={x.metal} style={{ ...inBelt(phone), gap: 3 }}>
      <span style={{ display: "inline-flex", ...oreInks(x.metal), ...(back ? { filter: "brightness(.8)" } : {}) }}>
        <Glyph name="ore" size={phone ? 15 : 20} />
      </span>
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
/** Her tin of ore: each metal beside it by its nugget, on a phone all of it one press that lists them. */
function Ores(props: { readonly all: readonly OreHeld[]; readonly phone: boolean; readonly h: number; readonly back: boolean }) {
  const { all, phone, h, back } = props;
  return phone ? <OresPressed {...props} /> : (
    <span className="display" style={{ ...ON_BELT, gap: 12 }}>
      <Tin all={all} h={h} back={back} />
      {all.map((x) => <MetalTold key={x.metal} x={x} phone={phone} back={back} />)}
    </span>
  );
}
function OresPressed({ all, phone, h, back }: Parameters<typeof Ores>[0]) {
  const rows: Listed[] = all.map((x) => ({ glyph: "ore", ...oreWords(x.metal, x.n, x.dug) })), one = all.length === 1 ? rows[0]! : null;
  const tip = useTip(one ?? { title: "Your ore", line: "", extra: { key: listedKey(rows), node: <ListedRows rows={rows} /> } }, { acts: false, page: "t:ore" });
  return (
    <span {...tip} role="img" aria-label={`${all.map(oreSays).join(", ")}`} data-ores={all.length} className="display" style={{ ...ON_BELT, gap: 5, minWidth: 44 }}>
      <Tin all={all} h={h} back={back} />
      {all.map((x) => <Metal key={x.metal} x={x} phone={phone} back={back} />)}
    </span>
  );
}

type Hangs = { readonly id: string; readonly name: string; readonly does: string; /** One of the King's keepers' things: its loop is gold. */ readonly kit: boolean };
/** A keepsake on its loop of leather; what makes it stir (keeps.tsx) swings it by that. */
function Loop(props: { readonly x: Hangs; readonly w: number; readonly h: number; readonly tip?: ReturnType<typeof useTip>; readonly style?: CSSProperties }) {
  const { x, w, h, tip } = props, art = keepsake(x.id.replace(/^delve_/, "")), cell = art === null ? 1 : Math.min((h - 4) / art.h, w / art.w);
  return (
    <span {...tip} {...(tip === undefined ? {} : { role: "img", "aria-label": x.name })} {...{ [x.kit ? "data-kit" : "data-relic"]: x.id }} style={{ position: "relative", flex: `0 1 ${w}px`, minWidth: 0, height: h, display: "grid", placeItems: "end center", justifyContent: "center", transformOrigin: "50% 100%", ...props.style }}>
      <span aria-hidden="true" style={{ position: "absolute", left: "calc(50% - 4px)", bottom: 0, width: 8, height: h - 6, background: x.kit ? INK.gold : INK.oak, boxShadow: "inset -3px 0 0 rgb(0 0 0 / .28)" }} />
      <span style={{ position: "relative", display: "block", filter: "drop-shadow(0 2px 0 rgb(0 0 0 / .45))" }}>{art === null ? <Art artKey={keepsakeArt(x.id)} w={w - 4} h={h - 4} fit="contain" /> : <Cells of={art} cell={cell} />}</span>
    </span>
  );
}
const LoopTold = (props: Parameters<typeof Loop>[0]) => <Loop {...props} tip={useTip({ title: props.x.name, line: props.x.does, ...namedIn(props.x.does) }, props.x.kit ? {} : { page: keepsakePage(props.x.id) })} />;

/** Past the room her belt has they close up like coins in a row, and the one pointed at has its whole room (as asked, 2026-12-23). */
const HANGS_CSS = ".delve-hangs > * { transition: flex-shrink 90ms ease-out; } .delve-hangs > :is(:hover, :focus-visible) { flex-shrink: 0 !important; z-index: 1; }";
/** What hangs on her belt: each her own on a desk; on a phone every one is seen, and one press lists them all. */
function Hanging(props: { readonly all: readonly Hangs[]; readonly phone: boolean; readonly h: number }) {
  const { all, phone, h } = props, rows: Listed[] = all.map((x) => ({ glyph: x.kit ? "boss" : "relic", title: x.name, line: x.does })), n = all.length;
  const tip = useTip({ title: n === 1 ? "Your keepsake" : `Your ${n} keepsakes`, line: "", extra: { key: listedKey(rows), node: <ListedRows rows={rows} /> } }, { acts: false, page: "t:keepsake" });
  if (n === 0) return null;
  const held = { "data-keepsakes": all.filter((x) => !x.kit).length };
  if (!phone) return <span {...held} className="delve-hangs" style={{ ...ON_BELT, gap: n > 14 ? 0 : 5, flex: "0 1 auto", minWidth: 0 }}>{all.map((x) => <LoopTold key={x.id} x={x} w={38} h={h} />)}</span>;
  return (
    <span {...tip} {...held} role="img" aria-label={n === 1 ? "Your keepsake" : `Your ${n} keepsakes`} style={{ ...ON_BELT, gap: 1, flex: "0 1 auto", minWidth: 44, justifyContent: "center" }}>
      {all.map((x) => <Loop key={x.id} x={x} w={28} h={h - 4} />)}
    </span>
  );
}

/** The wager this run is played under, or what else is odd about it. */
function DealHere(props: { readonly phone: boolean }) {
  const deal = useStore().deal();
  return deal === null ? null : <span style={{ ...inBelt(props.phone), flex: "none" }}><DealInBar deal={deal} named={!props.phone} /></span>;
}

/** The rock the hand stands before, in the band's place (fight.tsx `HandBand`). */
export function Under(props: { readonly w: number; readonly h: number; readonly rock: Rock; readonly phone: boolean }) {
  const cell = cellAt(usePixels(), props.phone);
  return <Cells of={under(`${Math.ceil(props.w / cell)}:${Math.ceil(props.h / cell)}:${props.rock}`)} cell={cell} />;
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

/** The rock at the right edge, open as deep as she has come: pressed, it says how far this run is. What a finger presses of it is as wide as the stones, down to `to`. */
function Depth(props: { readonly o: DelveObs; readonly size: Size; readonly phone: boolean; readonly cell: number; readonly to: number; readonly open: () => void }) {
  const { o, phone, cell } = props, { w: W, h: H } = props.size, form = phone ? "phone" : "desk", tip = useTip(depthWords(o)), { act, row } = runCounts(o);
  const deep = Math.min(LAYERS.all, (act - 1) * LAYERS.act + Math.max(1, row)), cells = (d: number) => Math.round(d / cell);
  const w = WALL[form], top = (phone ? 1 : 6) + 2 * STONE[form].h - (phone ? 6 : 3), h = H - BELT[form] - top, turf = 5 * cell, lampAt = turf + ((deep - 0.5) * (h - turf)) / LAYERS.all, pressed = Math.max(w, phone ? STONE.phone.w : 0), under = phone ? 6 : 0;
  return (
    <button type="button" {...tip} data-region="depth" data-control={CONTROL.stats} data-depth={`${act}.${row}`} aria-label={`${depthWords(o).title}. ${depthWords(o).line}`} onClick={props.open} style={{ all: "unset", position: "absolute", left: W - pressed, top: top + under, width: pressed, height: Math.min(H - BELT[form], props.to) - top - under, cursor: "pointer", zIndex: "var(--z-live)" }}>
      <span aria-hidden="true" style={{ position: "absolute", right: 0, top: -under, pointerEvents: "none" }}>
        <Cells of={wall(`${cells(w)}:${cells(h)}:${deep}`)} cell={cell} />
      </span>
      <span aria-hidden="true" style={{ position: "absolute", right: w * 0.49 - (phone ? 11 : 17), top: lampAt - under - (phone ? 20 : 22), pointerEvents: "none", filter: `drop-shadow(0 0 ${phone ? 6 : 12}px ${INK.lamp})` }}>
        <Glyph name="lamp" size={phone ? 22 : 34} />
      </span>
    </button>
  );
}

/** The settings' stone over her open workbench: it is lit, and a second press shuts the bench (as asked, 2026-12-23). */
const LitStone = (props: { readonly shuts: () => void; readonly style: CSSProperties; readonly children: ReactNode }) => (
  <button type="button" {...useTip(CLOSE_TIP)} data-control="settings-close" aria-label="Settings" aria-expanded="true" className="display" style={props.style} onClick={props.shuts}>{props.children}</button>
);

/** The two loose stones over it: the settings and the rules. `shuts`: they stand on her open workbench (bench.tsx). */
export function Stones(props: { readonly w: number; readonly phone: boolean; readonly shuts?: () => void }) {
  const { phone, shuts } = props, cell = cellAt(usePixels(), phone), { w, h } = STONE[phone ? "phone" : "desk"], cells = (d: number) => Math.round(d / cell);
  const look: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", minHeight: 0, minWidth: 0, padding: 0, background: "none", border: 0, boxShadow: "none", color: INK.text };
  const signed = (sign: string) => <span style={{ fontSize: phone ? 22 : 25, fontWeight: 700, lineHeight: 1, position: "relative", left: phone ? 1 : -2 }}>{sign}</span>;
  return ([["settings", SettingsButton, "≡"], ["rules", RulesButton, "?"]] as const).map(([k, Button, sign], i) => (
    <span key={k} data-region="stone" style={{ position: "absolute", left: props.w - w - (i === 0 && !phone ? 5 : 0), top: (phone ? 1 : 6) + i * h, width: w, height: h, zIndex: "var(--z-live)" }}>
      <span aria-hidden="true" style={{ position: "absolute", right: 0, bottom: phone ? 2 : 0, ...(shuts !== undefined && i === 0 ? { filter: `drop-shadow(0 0 ${phone ? 6 : 12}px ${INK.lamp})` } : {}) }}>
        <Cells of={stone(`${cells(phone ? 40 : w)}:${cells(phone ? 40 : h)}:${i + 2}${shuts !== undefined && i === 0 ? ":lit" : ""}`)} cell={cell} />
      </span>
      {shuts !== undefined && i === 0 ? <LitStone shuts={shuts} style={look}>{signed(sign)}</LitStone> : <Button className="display" style={look}>{signed(sign)}</Button>}
    </span>
  ));
}

/** Her pack at the belt's end, which is the deck: it bulges with the cards in it. In a fight it rises no higher than the stone under her cards. */
function Pack(props: { readonly n: number; readonly w: number; readonly h: number; readonly phone: boolean; readonly cell: number; readonly open: () => void }) {
  const { n, w, h, phone, cell } = props, tip = useTip({ title: `Your deck, ${n} cards`, line: "Every card you own." }), cells = (d: number) => Math.round(d / cell);
  return (
    <button type="button" {...tip} data-control={CONTROL.deck} aria-label={`Deck, ${n} cards`} onClick={props.open} style={{ all: "unset", position: "absolute", right: phone ? 2 : 6, bottom: 0, width: w, height: h, cursor: "pointer", transformOrigin: "50% 100%" }}>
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

/** The belt, the rock at the right edge and the two stones, over any page of a run. */
export function Frame({ model, send, size, depthTo = size.h }: FrameProps): ReactNode {
  const phone = useForm() === "phone", won = useWon(model), spent = useSpent(model), unsaved = useSnap().shell.saveError !== null, px = usePixels(), o = model.shown ?? model.obs;
  if (o === null) return null;
  const form = phone ? "phone" : "desk", { w, h } = size, cell = cellAt(px, phone), cells = (d: number) => Math.round(d / cell);
  const run = o.inner.run, fight = o.inner.screen.view === "encounter", tall = BELT[form], stands = phone ? tall + LIP.phone : tall + 9, n = run.deck.length, packW = packWidth(n, phone);
  const ore = oreItems(o, model.view?.ore).map((x) => ({ ...x, n: x.n - won.short(`ore:${x.metal}`) - spent(x.metal) }));
  const hangs: Hangs[] = [...run.relics.map((r) => ({ id: r.relic as string, name: r.name, does: r.text, kit: false })), ...keepersHeld(o).map((f) => ({ id: f.id, name: f.name ?? f.id, does: kitDoes(f.id), kit: true }))];
  // No box of its own: a page's things stand between its parts. The shell hides a strip on top while its first lesson stands there; this is none.
  return (
    <div data-region="run-bar" style={{ display: "contents", visibility: "visible" }}>
      <style>{`${STILL_CSS}\n${phone ? PHONE_CSS : HANGS_CSS}`}</style>
      <Flights model={model} />
      {won.air}
      <Depth o={o} size={size} phone={phone} cell={cell} to={depthTo} open={() => send({ kind: "drawer", open: DRAWER.stats })} />
      <Stones w={w} phone={phone} />
      {!fight && (
        <span aria-hidden="true" data-region="lip" style={{ position: "absolute", left: 0, top: h - tall - LIP[form] + 1, width: w, height: LIP[form], pointerEvents: "none", zIndex: "var(--z-live)" }}>
          <Lip w={w} rock={PLACE[run.act - 1]!} phone={phone} feet={[]} />
        </span>
      )}
      <div data-region="belt" style={{ position: "absolute", left: 0, bottom: 0, width: w, height: tall, zIndex: "var(--z-live)" }}>
        <span aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0 }}>
          <Cells of={belt(`${cells(w) + 1}:${cells(tall)}:${phone ? 0 : cells(10)}`)} cell={cell} />
        </span>
        <div style={{ position: "absolute", left: phone ? 6 : 62, bottom: 0, height: stands, right: phone ? (fight ? PILES_ON_BELT.right + PILES_ON_BELT.w : packW) + 6 : packW + 16, display: "flex", alignItems: "flex-end", gap: phone ? 8 : 22 }}>
          <Gold n={run.gold} short={won.short("gold")} paid={model.paid ?? null} phone={phone} h={stands} back={fight} />
          <Ores all={ore} phone={phone} h={stands} back={fight} />
          <Hanging all={hangs} phone={phone} h={stands} />
          <DealHere phone={phone} />
          <span style={{ flex: 1 }} />
          {unsaved && <span className="small" style={{ ...inBelt(phone), flex: "0 1 auto", minWidth: 110, fontSize: phone ? 12 : 15, lineHeight: 1.1, color: "var(--paper)" }}>Not saving: this browser blocked storage.</span>}
          {dealsInCards(o) && <span style={{ ...inBelt(phone), flex: "none" }}><FoundSign o={o} phone={phone} /></span>}
        </div>
        <Pack n={n} w={packW} h={fight ? tall + LIP[form] : stands + (phone ? 6 : 10)} phone={phone} cell={cell} open={() => send({ kind: "drawer", open: DRAWER.deck })} />
      </div>
    </div>
  );
}
