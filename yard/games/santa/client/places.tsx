// The stops where nobody sleeps, a place each: an office with two doors (a rest), the vending machine (the
// shop), a room under an open skylight (an event), and the table where a card is worked on. Drawn on 1440 by 810, which covers the page.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { CardFaceView, FenceView } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace } from "../../../packages/shell/src/game.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { wordsOf } from "../../../packages/shell/src/ui/card/faces.ts";
import { titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Taken } from "../../../packages/shell/src/ui/CardList.tsx";
import { WITH_TAKEN, useTaken } from "../../../packages/shell/src/ui/CardList.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { OFFICE, officeSays } from "../content/stops.ts";
import { useFits } from "./fits.ts";
import type { Size } from "./ink.tsx";
import { Falls, Fir, Page, rnd } from "./ink.tsx";
import { painted } from "./painted.ts";
import { faceOf } from "./table.tsx";

type Place = { readonly size: Size; readonly phone: boolean; readonly act: number };

/** A drawing of 1440 by 810 over the whole page, and where a point of it lies there. */
export function Scene(props: { readonly size: Size; /** Cut at the foot alone, where the page is too low for all of it. */ readonly high?: boolean; readonly children: ReactNode }) {
  return <svg aria-hidden="true" viewBox="0 0 1440 810" preserveAspectRatio={props.high === true ? "xMidYMin slice" : "xMidYMid slice"} width={props.size.w} height={props.size.h} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">{props.children}</svg>;
}
export const over = ({ w, h }: Size) => { const k = Math.max(w / 1440, h / 810), x0 = (w - 1440 * k) / 2, y0 = (h - 810 * k) / 2; return { k, at: (x: number, y: number) => ({ left: x0 + x * k, top: y0 + y * k }) }; };

export const PLACE_CSS = `
.p-half { position: absolute; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; }
.p-half .i-note { transition: transform 110ms, box-shadow 110ms; text-align: left; }
/* Half of the page is the press, and a ring round that runs out of the page: two white lines from the top to the foot (a player, 2026-12-27). It is round its words. */
.i-page button.p-half { outline: none !important; box-shadow: none !important; } .i-page button.p-half:is(:hover, :focus-visible):not(:disabled) .i-note { outline: 3px solid var(--focus); outline-offset: 3px; }
.i-page button.p-half:hover:not(:disabled) .i-note { transform: translate(-1px, -4px); box-shadow: 8px 11px 0 var(--k); }
.i-page button.p-half:disabled { opacity: 1; } .i-page button.p-half:disabled .i-note { opacity: .55; }
@keyframes p-back { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
@keyframes p-hour { from { transform: rotate(30deg); } to { transform: rotate(0deg); } }
@keyframes p-fall { 0% { transform: rotate(0deg); } 18% { transform: rotate(7deg) translateY(6px); } 100% { transform: rotate(24deg) translateY(720px); } }
@keyframes p-hum { 0%, 100% { transform: none; } 50% { transform: translateX(.7px); } }
.i-page .p-good { transition: transform 110ms; }
.i-page button.p-good:hover:not(:disabled) { transform: translateY(5px); }
`;

/** A clock on the wall, `hour` on its face. */
const Clock = (props: { readonly x: number; readonly y: number; readonly r: number; readonly hour: number; readonly runs?: boolean }) => {
  const { r, runs = false } = props;
  return (
    <g transform={`translate(${props.x} ${props.y})`}>
      <circle cx="7" cy="9" r={r + 9} fill="var(--k)" /><circle r={r + 7} fill="var(--fir)" stroke="var(--k)" strokeWidth="5" /><circle r={r - 7} fill="var(--sheet)" stroke="var(--k)" strokeWidth="4" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0 ${-r + 14}V${-r + (i % 3 === 0 ? 30 : 22)}`} transform={`rotate(${i * 30})`} stroke="var(--k)" strokeWidth={i % 3 === 0 ? 6 : 3} />)}
      <g transform={`rotate(${props.hour * 30})`}><path d={`M-5 10L0 ${-r * 0.52}L5 10Z`} fill="var(--k)" stroke="var(--k)" strokeWidth="4" style={runs ? { animation: "p-hour 900ms 200ms ease-in-out both" } : undefined} /></g>
      <path d={`M-3 13L0 ${-r * 0.8}L3 13Z`} fill="var(--coat)" stroke="var(--k)" strokeWidth="3" style={runs ? { animation: "p-back 900ms 200ms ease-in-out both" } : undefined} /><circle r="7" fill="var(--k)" />
    </g>
  );
};

/** A painted place over the whole of a scene. */
export const Painting = ({ url }: { readonly url: string }) => <image href={url} width="1440" height="810" preserveAspectRatio="xMidYMid slice" />;

/** An office from the inside, until it is painted: one wall, two doorways, and behind them a couch under a clock and a desk under its work. */
function Office() {
  const door = (x: number, light: string, inside: ReactNode): ReactNode => (
    <g transform={`translate(${x} 0)`}>
      <path d="M-14 66H394V504H-14Z" fill="var(--board)" stroke="var(--k)" strokeWidth="6" /><svg x="10" y="90" width="360" height="414" viewBox="0 0 360 414" style={{ overflow: "hidden" }}><rect width="360" height="414" fill={light} /><path d="M0 330H360V414H0Z" fill="var(--board-2)" stroke="var(--k)" strokeWidth="5" />{inside}</svg>
      <path d="M10 504V90H370V504" fill="none" stroke="var(--k)" strokeWidth="6" />
    </g>
  );
  return (
    <>
      <rect width="1440" height="810" fill="var(--board-2)" /><path d="M0 504H1440V810H0Z" fill="var(--board)" /><path d="M0 504H1440M0 486H1440" stroke="var(--k)" strokeWidth="6" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 160} 504l${(i - 4.5) * 40} 306`} stroke="var(--k)" strokeWidth="3" />)}
      {door(170, "#2f4a86", <><Clock x={180} y={92} r={48} hour={11} /><path d="M34 236C34 206 60 206 74 214H290C306 206 330 206 330 236V360H34Z" fill="var(--fir)" stroke="var(--k)" strokeWidth="6" /><path d="M62 284H302V338H62ZM182 284V338" fill="var(--fir)" stroke="var(--k)" strokeWidth="5" /><path d="M210 208L286 208L300 300L226 312Z" fill="var(--snow-3)" stroke="var(--k)" strokeWidth="5" /></>)}
      {door(890, "#2f4a86", <>{Array.from({ length: 54 }, (_, i) => <path key={i} d={`M${14 + (i % 9) * 38 + rnd("n", i) * 6} ${12 + Math.floor(i / 9) * 34 + rnd("m", i) * 6}h26v24h-26Z`} fill={i % 5 === 0 ? "var(--snow-3)" : "var(--sheet)"} stroke="var(--k)" strokeWidth="3" />)}<path d="M28 262H332V284H28ZM44 284V372H92V284M268 284V372H316V284" fill="#6b5648" stroke="var(--k)" strokeWidth="6" />{[[52, 11], [122, 7], [196, 14], [264, 5]].map(([x, n]) => Array.from({ length: n! }, (_, i) => <path key={`${x}${i}`} d={`M${x! + rnd(`p${x}`, i) * 8} ${252 - i * 10}h58v9h-58Z`} fill="var(--sheet)" stroke="var(--k)" strokeWidth="3" />))}</>)}
    </>
  );
}

/** The middle of the two doorways in each act's painted office, as shares of its width: what each gives stands under it. */
const DOORS = [[0.258, 0.744], [0.261, 0.803], [0.261, 0.72]] as const;
/** The rest: an office with two doors, and one goes through one of them. */
export function OfficePage(props: Place & { readonly rest: ActionKey | null; readonly study: ActionKey | null; readonly heals: number; /** It is as much as is gone. */ readonly all: boolean; readonly improves: number }) {
  const { size, phone } = props, of = props.act > 3 ? 1 : props.act, url = painted(`office.${of}`), { k, at } = over(size), [rest, study] = DOORS[of - 1]!, side = (door: number) => ({ left: at(door * 1440 - 300, 0).left, top: phone ? 48 : 36, width: 600 * k, height: size.h - (phone ? 48 : 36), paddingBottom: phone ? 14 : 40, boxSizing: "border-box" }) as const;
  const says = officeSays(props), said = (does: string, line: string): ReactNode => <span className="i-note" style={{ display: "block", padding: phone ? "7px 14px 9px" : "15px 24px 18px", maxWidth: phone ? 330 : 460 }}><span className="display" style={{ display: "block", fontSize: phone ? "var(--fs-lg)" : 32, lineHeight: 1.1, whiteSpace: "nowrap" }}>{does}</span><span data-words="rules" style={{ display: "block", fontFamily: "var(--font-body)", fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.3, marginTop: 4 }}>{line}</span></span>;
  return (
    <Page act={props.act} region="rest-or-study">
      <style>{PLACE_CSS}</style>
      <Scene size={size} high={phone}>{url !== null ? <Painting url={url} /> : <Office />}</Scene>
      {/* (the owner, 2026-12-25) His words for the two doors: "take some time back" and "catch up on your backlog". */}
      <ActionButton actionKey={props.rest} className="i-bare p-half" reason="You have lost no health." style={side(rest)} tip={null}>{said(OFFICE.rest, says.rest)}</ActionButton>
      <ActionButton actionKey={props.study} className="i-bare p-half" reason="Every card you have is improved." style={side(study)} tip={null}>{said(OFFICE.study, says.study)}</ActionButton>
    </Page>
  );
}

/** Some time taken back, over whatever comes next: the hand of a clock goes back an hour. */
export function HourBack(props: Place & { readonly heals: number; readonly moves: boolean; readonly onGo: () => void }) {
  const go = useRef(props.onGo);
  go.current = props.onGo;
  useEffect(() => { const t = setTimeout(() => go.current(), props.moves ? 2300 : 1600); return () => clearTimeout(t); }, []);
  const tip = useTip({ title: "Go on", line: `You get ${props.heals} health back.` });
  return (
    <Page act={props.act} region="rested" style={{ zIndex: "var(--z-dialog)" as never }}>
      <style>{PLACE_CSS}</style>
      <Scene size={props.size}><rect width="1440" height="810" fill="var(--sky)" /><path d="M0 520L200 330L330 430L560 210L760 420L960 300L1180 460L1440 340V810H0Z" fill="var(--sky-2)" stroke="var(--k)" strokeWidth="6" /><path d="M560 210L640 294L580 330L530 290L486 318Z" fill="var(--snow-lit)" stroke="var(--k)" strokeWidth="5" /><path d="M0 610C300 550 1100 560 1440 620V810H0Z" fill="var(--snow-lit)" stroke="var(--k)" strokeWidth="6" /><Falls n={60} w={1440} h={700} seed="h" r={1.7} /><Clock x={720} y={350} r={190} hour={11} runs={props.moves} /></Scene>
      <span className="display" style={{ position: "absolute", left: 0, right: 0, bottom: props.phone ? 22 : 74, textAlign: "center", fontSize: props.phone ? 34 : 62, lineHeight: 1, color: "var(--letters)" }}>{props.heals} health back</span>
      <UiButton control="go-on" tip={tip} label={`${props.heals} health back. Go on`} attrs={{ "data-move-on": "rested" }} onClick={props.onGo} style={{ position: "absolute", inset: 0, background: "none", border: "none" }}>{null}</UiButton>
    </Page>
  );
}

// ---- the machine ---------------------------------------------------------------------------------------------------------------

type Good = { readonly id: string; readonly price: number; readonly full?: number | undefined; readonly sold: boolean; readonly key: ActionKey | null; readonly face?: CardFaceView; readonly thing?: { readonly name: string; readonly text: string } };

/** A spiral of the machine, seen from the front: what is in it hangs from its last turn. */
const Coil = ({ w }: { readonly w: number }) => { const n = Math.floor((w - 16) / 13), d = Array.from({ length: n }, (_, i) => `M${8 + i * 13} 22a10 11 0 1 1 13 0`).join(""); return <svg aria-hidden="true" width={w} height="26" style={{ display: "block", overflow: "visible" }}><path d={d} fill="none" stroke="var(--k)" strokeWidth="6.4" strokeLinecap="round" /><path d={d} fill="none" stroke="var(--sack)" strokeWidth="2.8" strokeLinecap="round" /></svg>; };

/** Its picture in a square of this size: the shell's fills whatever it stands in. */
const Pic = ({ id, s }: { readonly id: string; readonly s: number }) => <span style={{ flex: "none", width: s, height: s }}><Art artKey={`relic/${id}`} w={s} h={s} fit="contain" /></span>;
/** An artifact as it hangs there: its picture and its name; what it does where one points at it. */
function Hangs({ id, thing, w, h }: { readonly id: string; readonly thing: NonNullable<Good["thing"]>; readonly w: number; readonly h: number }) {
  const tip = useTip({ title: thing.name, line: thing.text }), pic = Math.min(w * 0.86, h * 0.68);
  return <span {...tip} className="i-note" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-evenly", width: w, height: h, boxSizing: "border-box", padding: w < 100 ? "4px 1px" : "4px 6px", textAlign: "center" }}><Pic id={id} s={pic} /><b className="display" style={{ fontSize: w < 100 ? 12.5 : "var(--fs-lg)", lineHeight: 1 }}>{thing.name}</b></span>;
}

/** What a slot holds, by its size: a card, or a thing with its name and words. */
const Ware = ({ good: g, w, h, uid, grows = false }: { readonly good: Good; readonly w: number; readonly h: number; readonly uid: number; /** Its sheet is as high as its words need: the last line of four stood under the button on a phone. */ readonly grows?: boolean }) =>
  g.face !== undefined ? <Card face={faceOf(g.face, uid)} w={w} h={h} zone="shop" tips /> : (
    <span className="i-note" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: w, ...(grows ? { minHeight: h } : { height: h }), boxSizing: "border-box", padding: 10, textAlign: "center", fontFamily: "var(--font-body)" }}><Pic id={g.id} s={h * 0.38} /><b className="display" style={{ fontSize: "var(--fs-lg)", lineHeight: 1 }}>{g.thing!.name}</b><span data-words="rules" style={{ fontSize: "var(--fs-md)", lineHeight: 1.2 }}>{g.thing!.text}</span></span>
  );

function Price({ good: g, small = false }: { readonly good: Good; readonly small?: boolean }) {
  const stuck = g.full !== undefined && !g.sold, tag = useTip(g.sold ? { title: "Empty", line: "You had that one." } : { title: `${g.price} cookies`, line: stuck ? `It hangs half off its spiral: half the price. It was ${g.full}.` : g.key === null ? "You have too few." : "Press it to look at it. Its button buys it." });
  return <span {...tag} className="display" style={{ position: "relative", flex: "none", padding: small ? "0 5px 1px" : "1px 10px 2px", background: stuck ? "var(--coat)" : "var(--sheet)", color: stuck ? "var(--sheet)" : "var(--letters)", border: "2.5px solid var(--k)", fontSize: small ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.1, opacity: g.sold || g.key !== null ? 1 : 0.6, whiteSpace: "nowrap" }}>{g.sold ? "Empty" : <>{stuck && <s aria-label={`was ${g.full}`} style={{ opacity: 0.75, marginRight: 7 }}>{g.full}</s>}{g.price}</>}</span>;
}

/** One press takes a thing up, large and where it hangs, and the button under it pays: a press on the goods never does. */
const Up = ({ good: g, big, uid, gold, style }: { readonly good: Good; readonly big: Size; readonly uid: number; readonly gold: number; readonly style: CSSProperties }) => (
  <span {...WITH_TAKEN} data-region="taken" style={{ position: "absolute", width: big.w, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, ...style }}><span style={{ display: "block", borderRadius: 14, boxShadow: "7px 8px 0 var(--k)" }}><Ware good={g} w={big.w} h={g.thing === undefined || big.w < 200 ? big.h : big.h * 0.8} uid={uid + 500} grows /></span><ActionButton pays actionKey={g.key} className="i-press" control="buy" tip={null} style={{ padding: "5px 20px 7px" }}><span style={{ display: "block", whiteSpace: "nowrap" }}>Buy for {g.price}</span><span style={{ display: "block", whiteSpace: "nowrap", fontFamily: "var(--font-body)", fontSize: "var(--fs-md)", lineHeight: 1.1, letterSpacing: 0 }}>{gold - g.price} cookies left</span></ActionButton></span>
);

/** A card as the machine has it on a phone: its picture, cost, name and price over all that it says. */
function Line({ face, price }: { readonly face: CardFace; readonly price: ReactNode }) {
  const cost = useStore().skin.card?.cost, px = useTextPx(), words = px(14), fits = useFits<HTMLSpanElement>(true), name = useFits<HTMLSpanElement>(true);
  return (
    <span ref={fits} data-card-line={face.title} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3, boxSizing: "border-box", padding: "4px 5px", textAlign: "left", background: "var(--card)", color: "var(--on-card)", border: "var(--stroke) solid var(--k)", borderRadius: 8, fontSize: words }}>
      <span className="display" style={{ display: "flex", alignItems: "center", gap: 5, lineHeight: 1 }}>
        {/* Twelve lights leave a long name no room beside a picture. */}
        {face.art !== null && !(Number(face.cost) > 9) && <span aria-hidden="true" style={{ flex: "none", width: 34, height: 26, overflow: "hidden", display: "grid", placeItems: "center" }}><Art artKey={face.art} w={34} h={26} /></span>}
        <span style={{ position: "relative", flex: "none", display: "inline-flex" }}>{cost?.(face, { form: "phone", w: 72 })}</span>
        <span ref={name} style={{ flex: "1 1 0", minWidth: 0 }}><span style={{ display: "block" }}>{titleOf(face)}</span></span>
        {price}
      </span>
      <span data-fits="" className="card-text" data-words="rules" style={{ fontFamily: "var(--font-body)", lineHeight: 1.17 }}><RulesText text={wordsOf(face)} size={words} tips={false} /></span>
    </span>
  );
}

/** On a phone a card is a line with all its words, and an artifact its picture and its name: hung as cards, five beside three were too narrow to be read to the end. */
function Shelf(props: { readonly good: Good; readonly uid: number; readonly taken: Taken; readonly gold: number; readonly big: Size; readonly low: boolean; readonly x: string; readonly at: readonly [row: number, column: number] }) {
  const { good: g, big } = props, was = useRef(g.sold), falls = g.sold && !was.current, up = g.key !== null && props.taken.up === g.key, fits = useFits<HTMLSpanElement>(props.low && g.thing !== undefined), words = useTip({ title: g.thing?.name ?? "", line: g.thing?.text ?? "" }, { focusable: false });
  const price = <Price good={g} small />;
  return (
    <>
      <span style={{ gridRow: props.at[0] + 1, gridColumn: props.at[1] + 1, minWidth: 0, minHeight: 0, display: "flex", ...(falls ? { animation: "p-fall 620ms cubic-bezier(.5,0,.9,.6) forwards", pointerEvents: "none" } : g.sold ? { visibility: "hidden" } : {}) }}>
        <span {...(g.key === null ? {} : props.taken.on(g.key))} style={{ flex: 1, minWidth: 0, display: "flex" }}>
          <ActionButton goods actionKey={g.key} className="i-bare p-good" reason={`${g.thing === undefined ? "" : `${g.thing.text} `}You have too few cookies.`} style={{ flex: 1, minWidth: 0, display: "flex" }} tip={g.thing === undefined ? null : words}>
            {g.face !== undefined ? <Line face={faceOf(g.face, props.uid)} price={price} /> : <span className="i-note" ref={fits} style={{ flex: 1, minWidth: 0, display: "flex", boxSizing: "border-box", padding: "3px 2px", textAlign: "center" }}><span style={{ flex: 1, minWidth: 0, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-evenly" }}><Pic id={g.id} s={38} /><b className="display" style={{ fontSize: 12.5, lineHeight: 1 }}>{g.thing!.name}</b>{price}</span></span>}
          </ActionButton>
        </span>
      </span>
      {up && <Up good={g} big={big} uid={props.uid} gold={props.gold} style={{ left: props.x, top: "50%", transform: "translate(-50%, -50%)", zIndex: 5 }} />}
    </>
  );
}

/** `rises`: in the lower row what is taken up grows upwards. */
function Slot(props: { readonly good: Good; readonly w: number; readonly h: number; readonly uid: number; readonly taken: Taken; readonly gold: number; readonly big: Size; readonly rises: boolean }) {
  const { good: g, w, h } = props, was = useRef(g.sold), falls = g.sold && !was.current, stuck = g.full !== undefined && !g.sold, up = g.key !== null && props.taken.up === g.key, { big } = props;
  return (
    <span className="col" style={{ position: "relative", width: w, alignItems: "stretch", gap: 0, ...(up ? { zIndex: 5 } : {}) }}>
      <Coil w={w} />
      <span style={{ position: "relative", height: h, marginTop: -11, zIndex: falls ? 3 : 0 }}>
        {(!g.sold || falls) && <span style={{ position: "absolute", inset: 0, transformOrigin: "88% 0", ...(falls ? { animation: "p-fall 620ms cubic-bezier(.5,0,.9,.6) forwards", pointerEvents: "none" } : stuck ? { transform: "rotate(-5deg) translate(-3px, 4px)" } : {}) }}><span {...(g.key === null ? {} : props.taken.on(g.key))} style={{ display: "block", width: w, height: h }}><ActionButton goods actionKey={g.key} className="i-bare p-good" reason="You have too few cookies." style={{ width: w, height: h }} tip={null}>{g.thing === undefined ? <Ware good={g} w={w} h={h} uid={props.uid} /> : <Hangs id={g.id} thing={g.thing} w={w} h={h} />}</ActionButton></span></span>}
      </span>
      <span style={{ alignSelf: "center", marginTop: 12 }}><Price good={g} /></span>
      {up && <Up good={g} big={big} uid={props.uid} gold={props.gold} style={{ left: (w - big.w) / 2, ...(props.rises ? { bottom: -26 } : { top: 4 }) }} />}
    </span>
  );
}

/** Where the panel cuts each act's painted machine, so that he and it are both in it. */
const CUT = [25, 16, 34] as const;
/** The shop. What it takes back out of the deck goes into the flap at its foot. */
export function MachinePage(props: Place & { readonly shop: FenceView; readonly now: unknown; readonly gold: number; readonly buy: (card: string) => ActionKey | null; readonly buyRelic: (relic: string) => ActionKey | null; readonly leave: ActionKey | null; readonly flap: { readonly can: boolean; readonly line: string; readonly ends: boolean }; readonly onFlap: () => void }) {
  const { size, phone, shop } = props, { h } = size, bar = phone ? 48 : 36, u = Math.min(size.w / 1440, h / 810);
  const goods: Good[] = [...shop.cards.map((c): Good => ({ id: c.card.card, price: c.price, full: c.full, sold: c.sold, key: c.sold ? null : props.buy(c.card.card), face: c.card })), ...shop.relics.map((r): Good => ({ id: r.relic, price: r.price, sold: r.sold, key: r.sold ? null : props.buyRelic(r.relic), thing: r }))];
  const half = Math.ceil(goods.length / 2), rows = [goods.slice(0, half), goods.slice(half)], cardH = 206 * u, side = phone ? 128 : 250 * u, gap = 26 * u, w = 150 * u, body = side + (phone ? size.w - 84 - side : Math.max(...rows.map((r) => r.length)) * (w + gap) + 60 * u);
  // Where it stands is painted: a panel of its own at the left, and the pane from near beside it.
  const url = painted(`shop.${Math.min(props.act, 3)}`), left = url !== null ? size.w - body - (phone ? 34 : 60 * u) : (size.w - body) / 2, panel = left - (phone ? 18 : 34 * u);
  const taken = useTaken(props.now), big = phone ? { w: 144, h: 200 } : { w: 236 * u, h: 329 * u };
  const flap = useTip({ title: `Put a card in: ${shop.removalPrice} cookies`, line: props.flap.line }), takes = useTip({ title: "Takes cookies only", line: `You have ${props.gold}.` });
  // With a browser's bars on the phone the column at the right has no room for the flap's words, nor a shelf for a thing's name.
  const low = phone && h < 385, fits = useFits<HTMLDivElement>(low);
  const put = (
    <UiButton control={TAKE_OUT.open} tip={flap} label={`Put a card in, and it is gone: ${shop.removalPrice} cookies`} disabled={!props.flap.can} onClick={props.onFlap} {...(props.flap.ends ? { attrs: { "data-removal-ends": "true" } } : {})} style={{ flex: low ? "1 0 auto" : phone ? "1 1 0" : "none", height: phone ? "auto" : 74 * u, background: "var(--k)", border: "4px solid var(--k)", borderRadius: 0, boxShadow: "none", padding: 0, minHeight: 0, textTransform: "none", display: "flex", alignItems: "stretch", opacity: 1 }}>
      <span style={{ flex: 1, display: "flex", flexDirection: phone ? "column" : "row", alignItems: "center", justifyContent: "center", gap: phone ? 6 : 14, background: "var(--sack-2)", borderBottom: "8px solid var(--k)", color: "var(--sheet)", fontFamily: "var(--font-body)", fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)", ...(phone ? { padding: 4, lineHeight: 1.15 } : {}) }}>
        <span>{shop.removalUsed ? "The flap is shut." : "Put a card in here, and it is gone."}</span>{!shop.removalUsed && <b className="display" style={{ padding: "1px 10px 2px", background: "var(--sheet)", color: "var(--letters)", border: "2.5px solid var(--k)", fontSize: "var(--fs-lg)", lineHeight: 1.1 }}>{shop.removalPrice}</b>}
      </span>
    </UiButton>
  );
  // Two cards beside each other and the artifacts at the end, each in a row of its own; what is taken up stands over its own column.
  const lines = Math.max(Math.ceil(shop.cards.length / 2), shop.relics.length), shelves = phone && (
    <div style={{ position: "relative", flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "1fr 1fr 82px", gridTemplateRows: `repeat(${lines}, minmax(0, 1fr))`, gap: 5, padding: "5px 1px 8px" }}>
      {goods.map((g, i) => <Shelf key={`${g.id}${i}`} good={g} uid={2000 + i} taken={taken} gold={props.gold} big={big} low={low} x={g.thing !== undefined ? "84%" : i % 2 === 0 ? "22%" : "65%"} at={g.thing !== undefined ? [i - shop.cards.length, 2] : [i >> 1, i % 2]} />)}
    </div>
  );
  return (
    <Page act={props.act} region="fence">
      <style>{PLACE_CSS}</style>
      <Scene size={size}><rect width="1440" height="810" fill="var(--sky)" /><path d="M0 470L170 300L270 380L420 250L560 400L1010 420L1130 280L1240 380L1360 290L1440 360V810H0Z" fill="var(--sky-2)" stroke="var(--k)" strokeWidth="5" /><Fir x={90} y={640} s={330} row={1} seed="m1" /><Fir x={1370} y={650} s={360} row={1} seed="m2" /><Fir x={190} y={690} s={230} row={2} seed="m3" /><path d="M0 640C300 600 1100 606 1440 650V810H0Z" fill="var(--snow-3)" stroke="var(--k)" strokeWidth="6" /><path d="M300 640L60 810H1380L1140 640Z" fill="var(--snow-lit)" /><Falls n={80} w={1440} h={760} seed="m" r={1.4} /></Scene>
      {url !== null && <img src={url} alt="" draggable={false} style={{ position: "absolute", left: 0, top: 0, width: panel, height: h, objectFit: "cover", objectPosition: `${CUT[Math.min(props.act, 3) - 1]}% 50%`, borderRight: "8px solid var(--k)", boxSizing: "border-box" }} />}
      <div style={{ position: "absolute", left, top: bar + (phone ? 6 : 18 * u), width: body, bottom: phone ? 8 : 34 * u, display: "flex", background: "var(--fir)", border: "5px solid var(--k)", borderRadius: "10px 10px 4px 4px", boxShadow: "12px 0 0 var(--fir-2), 12px 0 0 5px var(--k)", boxSizing: "border-box" }}>
        <span aria-hidden="true" style={{ position: "absolute", left: -12, right: -22, top: phone ? -8 : -16, height: phone ? 12 : 22, background: "var(--snow-lit)", border: "4px solid var(--k)", borderRadius: "14px 18px 9px 11px" }} />
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", padding: phone ? "10px 0 8px 10px" : `${20 * u}px 0 ${16 * u}px ${20 * u}px`, gap: phone ? 8 : 14 * u }}>
          <div data-zone="shop" data-region="options" style={{ flex: 1, minHeight: 0, background: "var(--sheet)", border: "4px solid var(--k)", boxShadow: "inset 0 -10px 0 var(--sheet-2)", display: "flex", flexDirection: "column", justifyContent: "space-evenly", overflow: taken.up === null ? "hidden" : "visible", padding: "0 4px" }}>
            {phone ? shelves : rows.map((row, r) => <div key={r} style={{ display: "flex", justifyContent: "space-evenly" }}>{row.map((g, i) => <Slot key={`${g.id}${i}`} good={g} w={w} h={cardH} uid={2000 + r * 10 + i} taken={taken} gold={props.gold} big={big} rises={r > 0} />)}</div>)}
          </div>
          {!phone && put}
        </div>
        <div ref={fits} style={{ width: side, flex: "none", padding: phone ? "14px 12px 10px" : `${28 * u}px ${22 * u}px ${20 * u}px`, boxSizing: "border-box" }}><div style={{ height: "100%", display: "flex", flexDirection: "column", gap: phone ? 8 : 18 * u, alignItems: "stretch" }}>
          <span className="display" style={{ background: "var(--sheet)", color: "var(--letters)", border: "4px solid var(--k)", padding: phone ? "4px 10px" : "10px 14px 12px", fontSize: phone ? "var(--fs-lg)" : 34 * u, lineHeight: 1.05, textAlign: "center" }}>Takes cookies only.</span>
          <span {...takes} role="img" aria-label={`You have ${props.gold} cookies`} className="display" style={{ background: "var(--k)", color: "var(--sheet)", border: "4px solid var(--sack)", outline: "3px solid var(--k)", padding: phone ? "2px 8px" : "8px 12px", fontSize: phone ? "var(--fs-lg)" : 40 * u, lineHeight: 1.1, textAlign: "center" }}>{props.gold}</span>
          {!phone && <svg aria-hidden="true" viewBox="0 0 200 180" style={{ width: "100%", flex: "1 1 0", minHeight: 0, animation: "p-hum 90ms linear infinite" }}>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={34 + (i % 3) * 46} y={8 + Math.floor(i / 3) * 32} width="38" height="25" rx="3" fill="var(--sack)" stroke="var(--k)" strokeWidth="4" />)}<path d="M30 146H170M30 158H170M30 170H170" stroke="var(--k)" strokeWidth="5" /></svg>}
          {phone && put}
          <ActionButton actionKey={props.leave} moveOn="leave" className="i-press" attrs={{ "data-quiet": "" }} style={phone ? { marginTop: "auto", padding: "6px 12px" } : undefined}>Go on</ActionButton>
        </div></div>
      </div>
    </Page>
  );
}

/** The ground of a page that is a list of cards: a table, seen from above. */
export function TablePage(props: Place & { readonly region: string; readonly children: ReactNode }) {
  const top = props.phone ? 48 : 36;
  return (
    <Page act={props.act} region={props.region}>
      <Scene size={props.size}><rect width="1440" height="810" fill="var(--board-2)" />{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M0 ${60 + i * 128}H1440`} stroke="var(--k)" strokeWidth="5" />)}{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${rnd("table", i) * 1300} ${76 + i * 30}h${60 + rnd("table", i + 40) * 240}`} stroke="var(--k)" strokeWidth="2.2" opacity=".6" />)}</Scene>
      <div style={{ position: "absolute", left: 0, right: 0, top, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: props.phone ? 12 : 24, boxSizing: "border-box" }}>{props.children}</div>
    </Page>
  );
}
