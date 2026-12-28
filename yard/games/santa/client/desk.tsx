// The desk at the end of a won fight, seen as one sees one's own: the screen upright, the keyboard, somebody asleep beside it on their
// arm. It is the whole reward: the notes stuck to the screen are the cards, the plate is the cookies, a hard fight leaves the drawer open,
// and a present fits beside the keyboard. The rules hand these out one after the other (`Phase`); the page stays the same one.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { CardFaceView, HubView } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { ThingOffer } from "../../../packages/shell/src/ui/Offer.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { type Developer, devOf } from "../content/developers.ts";
import { LIMIT } from "../content/limit.ts";
import type { Model } from "./engine.tsx";
import { NOT_HERE, presentsLeft } from "../content/signs.ts";
import { Hint } from "./hints.tsx";
import type { Size } from "./ink.tsx";
import { Falls, Fir, Ink, Page, rnd } from "./ink.tsx";
import { LimitStrip } from "./light.tsx";
import { painted } from "./painted.ts";
import { Parcel, Tag } from "./presents.tsx";
import { faceOf } from "./table.tsx";

export type DeskAt = { readonly who: Developer; readonly leave: HubView | null; readonly keep: HubView; readonly sack: number };

export function deskOf(m: Pick<Model, "obs" | "shown">): DeskAt | null {
  const o = m.shown ?? m.obs, hub = o?.screen.view === "board" ? o.screen.hub ?? [] : [];
  const keep = hub.find((h) => h.key.endsWith("desk:keep")), at = sleeperOf(m);
  return keep === undefined || at === null ? null : { who: at.who, keep, leave: hub.find((h) => h.key.endsWith("desk:leave")) ?? null, sack: at.sack };
}
/** Min-jun's card for every first hand, chosen after the present: each kind in the deck by its action. */
export function firstOf(m: Pick<Model, "obs" | "shown">): ReadonlyMap<number, ActionKey> | null {
  const o = m.shown ?? m.obs, hub = o?.screen.view === "board" ? o.screen.hub ?? [] : [], all = hub.filter((h) => h.key.includes("desk:first:"));
  return all.length === 0 ? null : new Map(all.map((h) => [Number(h.key.slice(h.key.lastIndexOf(":") + 1)), h.key as unknown as ActionKey]));
}
/** Who sleeps at the desk of the fight just won, from the moment it is won. */
export function sleeperOf(m: Pick<Model, "obs" | "shown">): { readonly who: Developer; readonly sack: number } | null {
  const at = (m.shown ?? m.obs) as unknown as { readonly desk?: string; readonly sack?: number; readonly names?: Readonly<Record<string, string>> } | null, who = devOf(at?.desk, at?.names);
  return who === null ? null : { who, sack: at?.sack ?? 0 };
}

export type Phase =
  | { readonly at: "notes"; readonly cards: readonly { readonly face: CardFaceView; readonly key: ActionKey | null }[]; readonly skip: ActionKey | null; /** They come for a present that lies there already. */ readonly lit?: boolean; /** One press takes them all: a page saved with the stamp's old rule. */ readonly all?: boolean; /** As many as one likes: so many are taken. */ readonly any?: number }
  | { readonly at: "drawer"; readonly things: readonly { readonly id: string; readonly name: string; readonly text: string; readonly key: ActionKey | null }[]; readonly skip: ActionKey | null; readonly lit?: boolean; /** Whose shelf they come from, where there are several: a present given three fights ago. */ readonly from?: string }
  | { readonly at: "ask"; readonly leave: string | null; readonly keep: string; readonly gives: string }
  | { readonly at: "left"; readonly gives: string; readonly moves: boolean; readonly onGo: () => void };

/** The painted desks' size, and where things stand in every one of them: the drawn one keeps to the same places. */
const PICTURE = { w: 1672, h: 941, screen: [540, 275, 588, 268], place: [1204, 742], plate: [118, 592] } as const;
/** What lies over the picture, on a page of 1440 by 810 and on a phone's of 844 by 390: notes, papers, and his list on the chair. */
const DESK = { of: [1440, 810], drop: 0.5, card: [872, 58, 178, 248, 188], paper: [1106, 470, 318], strip: [440, 20, 620], parcel: 128, light: 44 } as const;
const PHONE = { of: [844, 390], drop: 0.62, card: [440, 54, 124, 173, 132], paper: [580, 58, 252], strip: [214, 5, 354], parcel: 70, light: 24 } as const;
/** Where the notes hang, by how many there are: the first one's left, from one to the next, and their size. Up to three hang beside the screen; more are a little
 * smaller and begin over its upper edge. A fourth hung beside the page, where nobody saw it (the owner, 2026-12-25). */
export function notesAt(n: number, phone: boolean): { readonly x: number; readonly step: number; readonly s: number } {
  const { card: [cx, , cw, , step], of: [wide] } = phone ? PHONE : DESK, right = cx + 2 * step + cw;
  if (n <= 3) return { x: cx, step, s: 1 };
  const s = Math.min(0.9, (right - 0.02 * wide) / ((n - 1) * step + cw));
  return { x: right - s * ((n - 1) * step + cw), step: s * step, s };
}

const CSS = `
@keyframes d-drop { 0% { transform: translateY(-420px); } 80% { transform: translateY(6px); } 100% { transform: none; } }
@keyframes d-on { from { opacity: 0; } to { opacity: 1; } }
@keyframes d-push { from { transform: translate(-190px, 26px); } to { transform: none; } }
@keyframes d-here { 0%, 100% { transform: none; } 50% { transform: translateY(-10px); } }
.d-called > * { animation: d-here 260ms ease-in-out 2; }
.d-called .d-note, .i-page .d-called button { outline: 4px solid var(--sheet); outline-offset: 5px; }
.i-page button.d-place:hover { outline: none; }
.i-page button.d-place:hover path:last-child, .i-page button.d-place:focus-visible path:last-child { stroke-dasharray: none; }
@keyframes d-press { 0%, 100% { transform: none; } 50% { transform: translateY(5px); } }
.i-page .d-note { transition: transform 110ms; }
.i-page button.d-note:hover:not(:disabled) { transform: translateY(6px) rotate(0deg) !important; }
.d-tape { position: absolute; left: 50%; top: -13px; width: 34%; height: 18px; margin-left: -17%; background: var(--sheet-2); border: 2px solid var(--k); opacity: .92; z-index: 2; pointer-events: none; }
.i-page .i-press { white-space: nowrap; flex: none; }
.d-words { font-family: var(--font-body); line-height: 1.25; margin: 0; }
`;
/** When each thing happens once one is left, in ms: the lights take 55 each (light.tsx). Then it stays: it is what he goes round for, and it was gone in two seconds. */
const T = { press: 420, lamps: 640, light: 1240, hand: 1500, go: 2200 } as const;
const on = (at: number, ms = 1): CSSProperties => ({ animation: `d-on ${ms}ms ${at}ms linear both` });

const HAIR = ["#15161c", "#2a2024", "#8d93a0", "#d9dde4", "#3a2a2c", "#5b5f6c"] as const, SKIN = [["#e3c3b0", "#b58f7e"], ["#c69475", "#93664d"], ["#8f5f47", "#633d2d"], ["#5f3d31", "#3f2720"]] as const, KNIT = [["var(--fir)", "var(--fir-2)"], ["#4b5f8c", "#303e61"], ["#7b8394", "#525969"], ["#cfd5df", "#97a1b3"], ["#3b3f52", "#242738"]] as const;
const pickOf = <X,>(xs: readonly X[], seed: string, i: number): X => xs[Math.floor(rnd(seed, i) * xs.length)]!;
/** Somebody asleep on their folded arms, from above and behind: the face to the screen. Their hair, skin and jumper are their own. */
function Asleep(props: { readonly id: string }) {
  const { id } = props, hair = pickOf(HAIR, id, 1), [skin, skin2] = pickOf(SKIN, id, 2), [knit, knit2] = pickOf(KNIT, id, 3), cut = Math.floor(rnd(id, 4) * 5);
  return (
    <g>
      <path d="M-262 210C-258 96 -190 16 -70 8C70 4 176 70 196 210Z" fill="var(--k)" transform="translate(16 10)" />
      <Ink d="M-250 210C-246 96 -180 20 -66 12C66 8 164 74 184 210Z" fill={knit} w={4} off={2} /><path d="M20 14C104 30 164 92 182 210H96C96 120 76 54 20 14Z" fill={knit2} />
      <Ink d="M-206 96C-262 30 -250 -62 -176 -84L70 -118C112 -122 128 -84 104 -62L-60 14Z" fill={knit} w={4} off={2} /><path d="M-206 90C-226 60 -232 20 -218 -14C-190 6 -120 4 100 -62L-58 12Z" fill={knit2} />
      <Ink d="M70 -118C96 -134 150 -132 168 -112C182 -98 170 -82 146 -82L104 -64C88 -76 76 -96 70 -118Z" fill={skin} w={3.4} /><path d="M118 -112L166 -108M116 -98L164 -94" stroke="var(--k)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-206 60L-168 72M-216 30L-176 42M-196 86L-160 94M130 120L160 108M138 150L170 140M-120 60C-60 40 0 40 60 62M-140 96C-70 70 10 72 80 98" stroke="var(--k)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <Ink d="M-96 -70C-104 -142 -40 -186 26 -176C78 -168 104 -132 98 -98L108 -80C104 -72 96 -70 92 -66C84 -42 50 -30 10 -32C-40 -34 -88 -40 -96 -70Z" fill={skin} w={4} off={2} />
      <path d="M-90 -62C-60 -34 30 -26 92 -66C84 -42 50 -30 10 -32C-40 -34 -80 -40 -90 -62Z" fill={skin2} />
      <path d="M58 -112C68 -104 80 -104 88 -110M54 -130C66 -136 80 -134 88 -128" stroke="var(--k)" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M72 -68C80 -66 88 -68 92 -72" stroke="var(--k)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <g>
        {cut === 1 && <Ink d="M-70 -176C-110 -214 -70 -246 -36 -226C-12 -212 -22 -184 -40 -172Z" fill={hair} w={4} />}
        <Ink d={cut === 2 ? "M34 -176C4 -200 -112 -190 -122 -92C-128 -40 -150 -10 -140 30C-104 34 -72 4 -62 -34C-40 -60 -10 -76 4 -108C24 -118 44 -140 58 -150C54 -166 46 -172 34 -176Z" : cut === 3 ? "M46 -172C40 -200 6 -204 -10 -192C-30 -212 -70 -200 -76 -176C-108 -174 -124 -138 -108 -112C-124 -88 -106 -56 -80 -58C-62 -42 -34 -54 -34 -76C-8 -76 6 -96 0 -112C24 -110 46 -128 42 -146C56 -150 58 -166 46 -172Z" : "M48 -166C10 -196 -96 -186 -108 -98C-112 -66 -98 -48 -74 -50C-50 -52 -40 -70 -36 -92C-10 -92 6 -104 10 -122C30 -122 50 -138 58 -150Z"} fill={hair} w={4} />
        <path d="M-84 -126C-68 -154 -40 -168 -8 -170M-92 -96C-84 -120 -66 -136 -46 -144M-30 -146C-14 -154 6 -156 24 -152" stroke={hair === "#15161c" ? "var(--snow-0)" : "var(--k)"} strokeWidth="3" fill="none" strokeLinecap="round" />
        {cut === 4 && <path d="M-100 -118C-40 -150 20 -160 62 -140" stroke="var(--k)" strokeWidth="13" fill="none" />}
        {cut === 4 && <Ink d="M-52 -112C-60 -80 -40 -62 -20 -70C-6 -78 -8 -108 -24 -118C-36 -122 -48 -122 -52 -112Z" fill="var(--sack-2)" w={4} />}
        {cut !== 4 && cut !== 2 && <Ink d="M-26 -96C-34 -78 -22 -64 -10 -70C0 -76 2 -96 -8 -102C-16 -106 -22 -104 -26 -96Z" fill={skin} w={3} off={0} />}
      </g>
    </g>
  );
}

/** The desk as drawn until somebody's own is painted. */
function DrawnDesk(props: { readonly who: Developer }) {
  const krampus = painted("krampus.small");
  return (
    <svg viewBox={`0 0 ${PICTURE.w} ${PICTURE.h}`} width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <rect width="1672" height="941" fill="var(--board-2)" />
      {Array.from({ length: 13 }, (_, i) => <g key={i}><path d={`M${40 + i * 136} 0V530`} stroke="var(--k)" strokeWidth="5" /><path d={`M${100 + i * 136} ${90 + rnd("plank", i) * 240}v${60 + rnd("plank", i + 30) * 90}`} stroke="var(--k)" strokeWidth="2.4" /></g>)}
      <rect x="506" y="-20" width="656" height="262" fill="var(--board)" stroke="var(--k)" strokeWidth="7" />
      <svg x="546" y="0" width="576" height="216" viewBox="0 0 576 216" style={{ overflow: "hidden" }}>
        <rect width="576" height="216" fill="var(--sky)" /><path d="M0 130L90 58L160 112L236 40L330 120L420 70L576 150V216H0Z" fill="var(--sky-2)" stroke="var(--k)" strokeWidth="3" />
        <Fir x={300} y={196} s={104} row={1} seed="f1" /><Ink d="M-20 168L60 116H180L236 168Z" fill="var(--snow-1)" w={3.4} /><path d="M-10 168H222V216H-10Z" fill="var(--wall-1)" stroke="var(--k)" strokeWidth="3.4" /><Ink d="M346 152L420 104H590V152Z" fill="var(--snow-2)" w={3.4} /><path d="M360 152H590V216H360Z" fill="var(--wall-2)" stroke="var(--k)" strokeWidth="3.4" />
        {[40, 104, 168].map((x) => <rect key={x} x={x} y="178" width="28" height="26" fill="var(--glow)" stroke="var(--k)" strokeWidth="3" />)}{[404, 480].map((x) => <rect key={x} x={x} y="166" width="34" height="32" fill="var(--glow)" stroke="var(--k)" strokeWidth="3" />)}
        {krampus !== null && <image href={krampus} x="0" y="6" width="32" height="102" transform="translate(500 0) scale(-1 1)" />}
        <Falls n={46} w={576} h={230} seed="w" r={1.2} />
        <path d="M288 0V216" stroke="var(--k)" strokeWidth="13" />
      </svg>
      <path d="M470 242C520 206 600 226 640 216H1030C1080 212 1150 214 1200 242Z" fill="var(--snow-3)" stroke="var(--k)" strokeWidth="5" />
      <path d="M0 805H1672V941H0Z" fill="var(--k)" /><path d="M0 527H1672V768H0Z" fill="#40507a" /><path d="M0 768H1672V806H0Z" fill="#2f3d61" /><path d="M0 527H1672M0 768H1672M0 806H1672" stroke="var(--k)" strokeWidth="6" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${rnd("grain", i) * 1400} ${546 + i * 18.4}h${90 + rnd("grain", i + 20) * 340}`} stroke="var(--k)" strokeWidth="2.4" opacity="0.75" />)}
      <g><path d="M1264 820H1642V960H1264Z" fill="#2f3d61" stroke="var(--k)" strokeWidth="6" /><path d="M1306 834H1612V926H1306Z" fill="#40507a" stroke="var(--k)" strokeWidth="4" /><circle cx="1464" cy="884" r="19" fill="var(--sack-2)" stroke="var(--k)" strokeWidth="5" /></g>
      <path d="M808 560H884V608H808Z" fill="var(--k)" /><path d="M726 588H960L976 636H712Z" fill="var(--sack-2)" stroke="var(--k)" strokeWidth="5" strokeLinejoin="round" />
      <rect x="534" y="268" width="620" height="304" rx="11" fill="var(--k)" /><rect x="526" y="259" width="616" height="302" rx="10" fill="var(--sack-2)" stroke="var(--k)" strokeWidth="6" /><rect x="540" y="275" width="588" height="268" fill="#0d1f45" stroke="var(--k)" strokeWidth="4" /><path d="M540 275H790L650 543H540Z" fill="#14295a" />
      <g transform="translate(118 566) scale(1)"><ellipse cx="8" cy="40" rx="96" ry="34" fill="var(--k)" /><ellipse cy="32" rx="92" ry="32" fill="var(--sheet)" stroke="var(--k)" strokeWidth="4.4" /><ellipse cy="29" rx="62" ry="19" fill="var(--sheet-2)" stroke="var(--k)" strokeWidth="2.2" />{[[-26, 24], [22, 28], [-2, 12]].map(([x, y], i) => <g key={i}><ellipse cx={x! + 2} cy={y! + 4} rx="27" ry="12" fill="var(--k)" /><ellipse cx={x} cy={y} rx="27" ry="12" fill="#d8c4a0" stroke="var(--k)" strokeWidth="3.4" /><path d={`M${x! - 13} ${y! - 1}h.1M${x! + 3} ${y! - 5}h.1M${x! + 11} ${y! + 3}h.1M${x! - 3} ${y! + 5}h.1`} stroke="var(--k)" strokeWidth="5" strokeLinecap="round" /></g>)}</g>
      <path d="M662 650H1088L1112 744H640Z" fill="var(--k)" transform="translate(6 9)" /><path d="M662 650H1088L1112 744H640Z" fill="var(--sack-2)" stroke="var(--k)" strokeWidth="5" strokeLinejoin="round" />
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 16 }, (_, i) => { const y = 659 + r * 20.5, a = 206 + r * 4.6, step = (2 * a + 5) / 16; return <rect key={`${r} ${i}`} x={875 - a + i * step} y={y} width={step - 5} height={15.5} rx="2.4" fill="var(--sheet-2)" stroke="var(--k)" strokeWidth="2" />; }))}
      <g transform="translate(330 716) scale(1.14)"><Asleep id={props.who.id} /></g>
    </svg>
  );
}

/** Somebody's room and desk, from over the empty chair. Lit: they have their tokens again. */
function Room(props: { readonly size: Size; readonly l: typeof DESK | typeof PHONE; readonly who: Developer; readonly lit: boolean; readonly runs: boolean }) {
  const { l, who, lit, runs } = props, { k, left, top } = coverOf(props.size, l), url = painted(`desk.${who.id}`), [sx, sy, sw, sh] = PICTURE.screen;
  const [on10, setOn] = useState(lit && !runs);
  useEffect(() => { if (!runs) return; const t = setTimeout(() => setOn(true), T.lamps); return () => clearTimeout(t); }, [runs]);
  const picture = url === null ? <DrawnDesk who={who} /> : <img src={url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
  return (
    <div aria-hidden="true" style={{ position: "absolute", left, top, width: PICTURE.w * k, height: PICTURE.h * k }}>
      {picture}
      <div style={{ position: "absolute", left: sx * k, top: sy * k, width: sw * k, height: sh * k, display: "grid", alignContent: "center", justifyItems: "start", gap: l.light * 0.36, paddingLeft: sw * k * 0.055, boxSizing: "border-box" }}>
        <span className="display" style={{ color: "var(--sheet)", fontSize: l.light * 0.72, lineHeight: 1 }}>{on10 ? "Limit reset." : l === PHONE ? <>Limit reached.<br />Resets at 3:00.</> : "Limit reached. Resets at 3:00."}</span>
        <LimitStrip left={on10 ? LIMIT : 0} h={l.light} style={{ background: "none", padding: 0 }} />
      </div>
    </div>
  );
}
/** How the picture covers the page. */
const coverOf = (size: Size, l: typeof DESK | typeof PHONE) => { const k = Math.max(size.w / PICTURE.w, size.h / PICTURE.h); return { k, left: (size.w - PICTURE.w * k) / 2, top: (size.h - PICTURE.h * k) * l.drop }; };

const Note = (props: { readonly children: ReactNode; readonly turn: number; readonly style: CSSProperties; readonly actionKey: ActionKey | null }) => (
  <ActionButton actionKey={props.actionKey} className="i-bare d-note" style={{ position: "absolute", transform: `rotate(${props.turn}deg)`, ...props.style }}><span aria-hidden="true" className="d-tape" />{props.children}</ActionButton>
);

/** On a thing that is offered: the whole of it takes it, and nobody guessed so (2026-12-25). */
export const TakeIt = () => <span className="i-takes display">Take it</span>;

/** The sack as it is now: a parcel for each he can still give, and the one at the bottom with a name on it. */
export function SackRow(props: { readonly n: number; readonly s: number }) {
  const { n, s } = props, tip = useTip(n === 0 ? NOT_HERE : presentsLeft(n), { page: "t:present" });
  if (n === 0) return <span {...tip} role="img" aria-label={`${NOT_HERE.title}. ${NOT_HERE.line}`} style={{ display: "inline-flex", alignItems: "flex-end", gap: 12 * s, flex: "none", cursor: "help" }}><Parcel w={52 * s} /><Tag w={30 * s} /><span className="d-words" style={{ fontSize: s < 0.8 ? "var(--fs-sm)" : "var(--fs-md)", fontWeight: 700, lineHeight: 1.1, alignSelf: "center" }}>For another house</span></span>;
  return <span {...tip} role="img" aria-label={n === 1 ? "1 present left" : `${n} presents left`} style={{ display: "inline-flex", gap: 7 * s, flex: "none" }}>{Array.from({ length: n }, (_, i) => <Parcel key={i} w={52 * s} />)}</span>;
}

export function DeskPage(props: { readonly size: Size; readonly phone: boolean; readonly act: number; readonly who: Developer; readonly sack: number; readonly paid: number | null; readonly phase: Phase }) {
  const { size, phone, who, phase, sack } = props, l = phone ? PHONE : DESK, kx = size.w / l.of[0], ky = size.h / l.of[1], u = Math.min(kx, ky), left = phase.at === "left" || ((phase.at === "notes" || phase.at === "drawer") && phase.lit === true), runs = phase.at === "left" && phase.moves;
  const [, cy, cw, ch] = l.card, hang = notesAt(phase.at === "notes" ? phase.cards.length : 3, phone), cx = hang.x, [px, py, pw] = l.paper, [tx, ty, tw] = l.strip, w = cw * u, h = ch * u, c = coverOf(size, l), pic = ([x, y]: readonly [number, number]) => ({ left: c.left + x * c.k, top: c.top + y * c.k }), parcel = l.parcel * u, stands = pic(PICTURE.place);
  // The open drawer's width: his list is as wide as that leaves it.
  // Four of them need more than a drawer's room: on a phone all of the page, two and two. Regression (a player at a desk, 2026-12-27, and worse on a phone): the shelf ran out of the page's foot, there with all that one can press.
  const many = phase.at === "drawer" && phase.things.length > 1, tall = phone ? 42 : 60;
  const drawer = phase.at === "drawer" ? (many ? Math.min(size.w - 16, phone ? size.w : (phase.things.length * 240 + 60) * kx) : Math.min((phone ? 440 : 610) * kx, (phone ? 290 : 296) + (phone ? 40 : 90))) : 0, strip = Math.min(tw * kx, drawer === 0 ? Infinity : Math.max(190, size.w - (tx + 38) * kx - drawer));
  // The place for a present, pressed: it is left there where that is asked, and before that it says what comes first and lights it.
  const store = useStore(), leave = phase.at === "ask" ? phase.leave : null, [called, setCalled] = useState(0), first = phase.at === "notes" ? "First choose a card." : phase.at === "ask" && leave === null ? NOT_HERE.line : null;
  useEffect(() => setCalled(0), [phase.at]);
  useEffect(() => { if (called === 0) return; const t = setTimeout(() => setCalled(0), 1800); return () => clearTimeout(t); }, [called]);
  const place = useTip(first === null ? { title: "Give a present", line: `${who.name} gets it, and you get what the note says. In the last fight, they send you 1 token.` } : { title: "The place for a present", line: first });
  const paper = (children: ReactNode): ReactNode => <div data-region="choices" className="i-note" style={{ position: "absolute", left: px * kx, ...(phone ? { top: py * ky } : { bottom: 40 * ky }), width: pw * kx, boxSizing: "border-box", padding: phone ? "8px 12px 12px" : "16px 18px 20px" }}>{children}</div>;
  const forOne = (gives: string): ReactNode => <><p className="d-words" style={{ fontSize: phone ? "var(--fs-sm)" : "var(--fs-lg)" }}>{left ? `From ${who.name}` : "What you get for a present"}</p><p className="d-words" data-words="rules" style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", fontWeight: 700, marginTop: 2 }}>{gives.charAt(0).toUpperCase() + gives.slice(1)}</p></>;
  return (
    <Page act={props.act} region="desk">
      <style>{CSS}</style>
      <Room key={`${who.id}${left}`} size={size} l={l} who={who} lit={left} runs={runs} />
      {props.paid !== null && props.paid > 0 && <span className="display" style={{ position: "absolute", ...pic([PICTURE.plate[0], PICTURE.plate[1] - (phone ? 92 : 78)]), transform: "translateX(-50%)", fontSize: phone ? "var(--fs-lg)" : "var(--fs-title)", lineHeight: 1, textShadow: "2px 2px 0 var(--k), -2px -2px 0 var(--k), 2px -2px 0 var(--k), -2px 2px 0 var(--k), 4px 5px 0 var(--k)" }}>+{props.paid}</span>}
      {!left && phase.at !== "drawer" && <button type="button" {...place} className="i-bare d-place" data-control="desk-place" aria-label={first ?? "Give a present"} onClick={() => { if (leave !== null) store.send({ kind: "act", key: leave as ActionKey }); else setCalled((n) => n + 1); }} style={{ position: "absolute", left: stands.left - parcel / 2, top: stands.top - parcel * 0.84, width: parcel, height: parcel * 0.84 }}><svg aria-hidden="true" width={parcel} height={parcel * 0.84} viewBox="0 0 100 84" style={{ overflow: "visible" }}><path d="M5 33L64 40V81L5 72ZM64 40L95 27V65L64 81M5 33L38 21L95 27" fill="none" stroke="var(--k)" strokeWidth="6" strokeLinejoin="round" /><path d="M5 33L64 40V81L5 72ZM64 40L95 27V65L64 81M5 33L38 21L95 27" fill="none" stroke="var(--sheet)" strokeWidth="2.6" strokeDasharray="6 4.6" strokeLinejoin="round" /></svg></button>}
      {called > 0 && first !== null && <span key={called} role="status" className="i-note d-words" style={{ position: "absolute", left: stands.left, top: stands.top + 8, transform: "translateX(-50%)", padding: phone ? "2px 10px" : "5px 16px 7px", fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", fontWeight: 700, whiteSpace: "nowrap", zIndex: 4, pointerEvents: "none" }}>{first}</span>}
      <div data-region="developer" style={{ position: "absolute", left: tx * kx, bottom: ty * ky, width: "max-content", maxWidth: strip, transform: "rotate(-1.2deg)", padding: phone ? "4px 12px" : "11px 22px 12px", boxSizing: "border-box", background: "var(--sheet)", color: "var(--letters)", borderTop: "3px dashed var(--k)", borderBottom: "3px dashed var(--k)", boxShadow: "5px 6px 0 var(--k)" }}>
        <p className="d-words" data-words="story" style={{ fontSize: phone ? "var(--fs-sm)" : "var(--fs-xl)" }}><b>{who.name}.</b> {who.did}</p>
      </div>
      {phase.at === "notes" && (
        <>
          <div key={called} data-zone="reward" data-region="options" className={called > 0 ? "d-called" : undefined}>{phase.cards.map((c, i) => <Note key={`${c.face.card}${i}`} actionKey={c.key} turn={[-1.7, 1.1, -0.7, 1.4][i % 4]!} style={{ left: (hang.x + i * hang.step) * kx, top: (cy + [4, 14, 0, 9][i % 4]!) * ky, width: w * hang.s, height: h * hang.s }}><Card face={faceOf(c.face, 1000 + i)} w={w * hang.s} h={h * hang.s} zone="reward" tips /></Note>)}</div>
          {phase.all === true && <span className="i-note d-words" data-words="rules" style={{ position: "absolute", left: cx * kx, top: (cy + ch + (phone ? 14 : 30)) * ky, padding: phone ? "4px 10px" : "7px 16px 9px", fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", fontWeight: 700 }}>One press takes all {phase.cards.length}.</span>}
          {phase.skip !== null && <ActionButton actionKey={phase.skip} className="i-press" moveOn="skip" attrs={{ "data-quiet": "" }} style={{ position: "absolute", right: (l.of[0] - px - pw) * kx, top: (cy + ch + (phone ? 14 : 30)) * ky, ...(phone ? { padding: "4px 14px", fontSize: "var(--fs-lg)" } : {}) }}>{phase.any === undefined || phase.any === 0 ? "Take none" : "Go on"}</ActionButton>}
          {phase.any !== undefined && <span className="i-note d-words" data-words="rules" style={{ position: "absolute", left: cx * kx, top: (cy + ch + (phone ? 14 : 30)) * ky, padding: phone ? "4px 10px" : "7px 16px 9px", fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", fontWeight: 700 }}>{phase.any === 0 ? "Take as many as you like." : `${phase.any} taken. Take more if you like.`}</span>}
          {!phone && !left && <div style={{ position: "absolute", left: px * kx, top: (py + 62) * ky, width: pw * kx, opacity: 0.94 }}><div className="i-note" style={{ padding: "16px 22px 18px" }}><p className="d-words" style={{ fontSize: "var(--fs-lg)" }}>What you get for a present</p><p className="d-words" data-words="rules" style={{ fontSize: "var(--fs-xl)", fontWeight: 700, marginTop: 2 }}>{who.gets}</p></div></div>}
        </>
      )}
      {/* Under the open drawer, which stands before the desk. */}
      {left && <div aria-hidden="true" style={{ position: "absolute", left: stands.left - parcel / 2, top: stands.top - parcel * 0.84, pointerEvents: "none", ...(runs ? { animation: "d-drop 300ms ease-in both" } : {}) }}><div style={runs ? { animation: `d-press 200ms ${T.press}ms ease-in-out both` } : undefined}><Parcel w={parcel} /></div></div>}
      {phase.at === "drawer" && (
        <div style={{ position: "absolute", width: drawer, top: (phone ? (many ? 54 : 122) : many ? 300 : 350) * ky, right: many && phone ? 8 : 24 * kx, bottom: 0, background: "var(--board)", border: "4px solid var(--k)", borderBottom: "none", padding: phone ? `${tall + 8}px 12px 8px` : `${tall + 18}px 24px 18px`, boxSizing: "border-box" }}>
          <div className="row" style={{ position: "absolute", left: 0, right: 0, top: 0, height: tall, padding: phone ? "0 2px 0 12px" : "0 8px 0 24px", boxSizing: "border-box", background: "var(--k)", color: "var(--paper)", alignItems: "center", justifyContent: "space-between", flexWrap: "nowrap", gap: 12 }}>
            <span className="display" style={{ fontSize: phone ? 18 : 26, lineHeight: 1, whiteSpace: "nowrap" }}>{phase.from === undefined ? "" : `${phase.from}'s bookshelf. Take 1 rare artifact.`}</span>
            {phase.skip !== null && <ActionButton actionKey={phase.skip} className="i-press" moveOn="leave" attrs={{ "data-quiet": "" }} style={{ boxShadow: "none", ...(phone ? { minHeight: 38, padding: "3px 14px", fontSize: "var(--fs-lg)" } : { minHeight: 46, padding: "6px 18px" }) }}>{many ? "Leave them" : "Leave it"}</ActionButton>}
          </div>
          <div key={called} data-region="options" className={called > 0 ? "row d-called" : "row"} style={{ gap: phone ? 8 : 16, flexWrap: many && phone ? "wrap" : "nowrap", alignItems: "stretch", justifyContent: "center" }}>{phase.things.map((t) => <ThingOffer key={t.id} thing={{ picture: `relic/${t.id}`, name: t.name, text: t.text }} actionKey={t.key} width={many ? Math.floor((drawer - (phone ? 48 : 64)) / (phone ? 2 : phase.things.length)) - (phone ? 0 : 16) : 280} take={{ title: `Take ${t.name}`, line: "It works for the rest of the run." }} moveOn="relic" {...(phone ? {} : { picture: 118 })} under={many && phone ? undefined : <TakeIt />} />)}</div>
        </div>
      )}
      {phase.at === "ask" && paper(
        <>
          <Hint id="desk" now={phase.leave !== null} phone={phone} style={{ left: 0, right: 0, [phone ? "top" : "bottom"]: `calc(100% + ${phone ? 8 : 12}px)` }} />
          {forOne(phase.gives)}
          {/* (players, 2026-12-25) Whoever plays for the first time does not know it until Krampus stands there, and keeps the presents. */}
          {/* (for the owner, 2026-12-25) These words. */}{phase.leave !== null && <p className="d-words" data-words="back" style={{ fontSize: phone ? "var(--fs-sm)" : "var(--fs-lg)", marginTop: phone ? 2 : 6 }}>In the last fight, they send you 1 token.</p>}
          <div className="row" style={{ gap: 10, margin: phone ? "6px 0" : "16px 0 18px", alignItems: "center", flexWrap: "nowrap" }}><SackRow n={sack} s={phone ? 0.52 : 0.92} /></div>
          <div className="row" style={{ gap: phone ? 10 : 12, flexWrap: "nowrap", justifyContent: "flex-start" }}>
            <ActionButton actionKey={phase.leave} className="i-press" reason={NOT_HERE.line} control="desk-leave" style={phone ? { padding: "5px 12px", fontSize: "var(--fs-lg)" } : { padding: `9px ${Math.round(17 * kx)}px 10px` }}>Give a present</ActionButton>
            <ActionButton actionKey={phase.keep} className="i-press" moveOn="leave" attrs={{ "data-quiet": "" }} control="desk-keep" style={phone ? { padding: "5px 12px", fontSize: "var(--fs-lg)" } : { padding: `9px ${Math.round(17 * kx)}px 10px` }}>Go on</ActionButton>
          </div>
        </>,
      )}
      {phase.at === "left" && (
        <>
          <div style={{ position: "absolute", inset: 0, ...(runs ? { animation: `d-push 620ms ${T.hand}ms cubic-bezier(.2,.7,.3,1) both, d-on 1ms ${T.hand}ms linear both` } : {}) }}>{paper(forOne(phase.gives))}</div>
          <UiButton control="go-on" label="Go on" attrs={{ "data-move-on": "left" }} onClick={phase.onGo} style={{ position: "absolute", inset: 0, background: "none", border: "none", zIndex: 5, padding: 0 }}><span className="i-note display" style={{ position: "absolute", right: (l.of[0] - px - pw) * kx, ...(phone ? { bottom: 12 } : { top: (py - 74) * ky }), padding: phone ? "4px 16px" : "9px 26px 10px", fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.15, textTransform: "none", letterSpacing: ".02em", ...(runs ? on(T.go) : {}) }}>Go on</span></UiButton>
        </>
      )}
    </Page>
  );
}
