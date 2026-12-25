// The desk at the end of a won fight, seen as one sees one's own: the screen upright, the keyboard, somebody asleep beside it on their
// arm. It is the whole reward: the notes stuck to the screen are the cards, the plate is the cookies, a hard fight leaves the drawer open,
// and a present fits beside the keyboard. The rules hand these out one after the other (`Phase`); the page stays the same one.

import type { CSSProperties, ReactNode } from "react";
import { useEffect } from "react";
import type { CardFaceView, HubView } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { ThingOffer } from "../../../packages/shell/src/ui/Offer.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { DEVELOPERS, type Developer } from "../content/developers.ts";
import { LIMIT } from "../content/limit.ts";
import type { Model } from "./engine.tsx";
import { givesOf } from "./gives.ts";
import type { Size } from "./ink.tsx";
import { Fir, Gift, Ink, Page, Sheet, rnd } from "./ink.tsx";
import { painted } from "./pictures.ts";
import { faceOf } from "./table.tsx";

export type DeskAt = { readonly who: Developer; readonly leave: HubView | null; readonly keep: HubView; readonly sack: number };

export function deskOf(m: Pick<Model, "obs" | "shown">): DeskAt | null {
  const o = m.shown ?? m.obs, hub = o?.screen.view === "board" ? o.screen.hub ?? [] : [];
  const keep = hub.find((h) => h.key.endsWith("desk:keep")), at = sleeperOf(m);
  return keep === undefined || at === null ? null : { who: at.who, keep, leave: hub.find((h) => h.key.endsWith("desk:leave")) ?? null, sack: at.sack };
}
/** Who sleeps at the desk of the fight just won, from the moment it is won. */
export function sleeperOf(m: Pick<Model, "obs" | "shown">): { readonly who: Developer; readonly sack: number } | null {
  const at = (m.shown ?? m.obs) as unknown as { readonly desk?: string; readonly sack?: number } | null, who = DEVELOPERS.find((d) => d.id === at?.desk);
  return who === undefined ? null : { who, sack: at?.sack ?? 0 };
}

export type Phase =
  | { readonly at: "notes"; readonly cards: readonly { readonly face: CardFaceView; readonly key: ActionKey | null }[]; readonly skip: ActionKey | null }
  | { readonly at: "drawer"; readonly things: readonly { readonly id: string; readonly name: string; readonly text: string; readonly key: ActionKey | null }[]; readonly skip: ActionKey | null }
  | { readonly at: "ask"; readonly leave: string | null; readonly keep: string; readonly gives: string }
  | { readonly at: "left"; readonly gives: string; readonly moves: boolean; readonly onGo: () => void };

/** Where things lie, on a page of 1440 by 810, and on a phone's of 844 by 390. */
const DESK = { of: [1440, 810], edge: 356, window: [66, 66, 262, 204], screen: [384, 82, 404, 250], card: [806, 62, 178, 248, 192], sleeper: [300, 612, 1], keys: [668, 500, 1], place: [936, 626, 2.7], paper: [1066, 424, 330], strip: [520, 704, 430], plate: [118, 420, 1] } as const;
const PHONE = { of: [844, 390], edge: 184, window: [12, 52, 104, 88], screen: [132, 52, 236, 122], card: [384, 50, 124, 173, 132], sleeper: [116, 322, 0.5], keys: [300, 250, 0.5], place: [424, 330, 1.35], paper: [520, 236, 312], strip: [196, 344, 260], plate: [34, 206, 0.5] } as const;

const CSS = `
@keyframes d-drop { 0% { transform: translateY(-420px); } 80% { transform: translateY(6px); } 100% { transform: none; } }
@keyframes d-on { from { opacity: 0; } to { opacity: 1; } }
@keyframes d-push { from { transform: translate(-190px, 26px); } to { transform: none; } }
@keyframes d-press { 0%, 100% { transform: none; } 50% { transform: translateY(5px); } }
.i-page .d-note { transition: transform 110ms; }
.i-page button.d-note:hover:not(:disabled) { transform: translateY(6px) rotate(0deg) !important; }
.d-tape { position: absolute; left: 50%; top: -9px; width: 34%; height: 20px; margin-left: -17%; background: var(--sheet-2); border: 2px solid var(--k); opacity: .92; z-index: 2; pointer-events: none; }
.d-words { font-family: var(--font-body); line-height: 1.25; margin: 0; }
`;
/** When each thing happens once one is left, in ms. */
const T = { press: 420, lamps: 640, each: 85, light: 1540, hand: 1760, go: 3500 } as const;
const on = (at: number, ms = 1): CSSProperties => ({ animation: `d-on ${ms}ms ${at}ms linear both` });

/** The ten lights of their limit on their screen. */
function Lamps(props: { readonly w: number; readonly lit: boolean; readonly runs: boolean }) {
  const a = props.w / (LIMIT * 1.42 - 0.42), b = a * 1.42;
  return <g>{Array.from({ length: LIMIT }, (_, i) => <g key={i}><rect x={i * b} width={a} height={a * 1.5} rx={a * 0.14} fill="var(--spent)" stroke="var(--snow-0)" strokeWidth="2" />{props.lit && <rect x={i * b} width={a} height={a * 1.5} rx={a * 0.14} fill="var(--glow)" stroke="var(--k)" strokeWidth="2.4" style={props.runs ? on(T.lamps + i * T.each) : undefined} />}</g>)}</g>;
}

const HAIR = ["#15161c", "#2a2024", "#8d93a0", "#d9dde4", "#3a2a2c", "#5b5f6c"] as const, SKIN = [["#e3c3b0", "#b58f7e"], ["#c69475", "#93664d"], ["#8f5f47", "#633d2d"], ["#5f3d31", "#3f2720"]] as const, KNIT = [["var(--fir)", "var(--fir-2)"], ["#4b5f8c", "#303e61"], ["#7b8394", "#525969"], ["#cfd5df", "#97a1b3"], ["#3b3f52", "#242738"]] as const;
const pickOf = <X,>(xs: readonly X[], seed: string, i: number): X => xs[Math.floor(rnd(seed, i) * xs.length)]!;
/** Somebody asleep on their folded arms, from above and behind: the face to the screen. Their hair, skin and jumper are their own. */
function Asleep(props: { readonly id: string; readonly lit: boolean }) {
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
      {props.lit && <path d="M98 -98L108 -80C104 -72 96 -70 92 -66M88 -124L99 -100" stroke="var(--glow)" strokeWidth="6" fill="none" strokeLinecap="round" />}
    </g>
  );
}

/** The room, the desk and what lies on it. */
function Room(props: { readonly size: Size; readonly l: typeof DESK | typeof PHONE; readonly who: Developer; readonly lit: boolean; readonly runs: boolean; readonly paid: number | null }) {
  const { l, size, who, lit, runs } = props, kx = size.w / l.of[0], ky = size.h / l.of[1], u = Math.min(kx, ky), edge = l.edge * ky;
  const [wx, wy, ww, wh] = l.window, [sx, sy, sw, sh] = l.screen, at = ([x, y, s]: readonly [number, number, number]) => `translate(${x * kx} ${y * ky}) scale(${s * u})`, krampus = painted("krampus-small"), k = l === PHONE ? 0.5 : 1;
  const planks = Math.ceil(size.w / (118 * k * kx));
  return (
    <Sheet size={size}>
      <rect width={size.w} height={edge + 4} fill="var(--board-2)" />
      {Array.from({ length: planks }, (_, i) => <g key={i}><path d={`M${(i + 0.4) * 118 * k * kx} 0V${edge}`} stroke="var(--k)" strokeWidth={3 * k + 0.4} />{i % 2 === 0 && <path d={`M${(i + 0.72) * 118 * k * kx} ${edge * (0.2 + rnd("plank", i) * 0.4)}v${edge * 0.24}`} stroke="var(--k)" strokeWidth={1.6} />}</g>)}
      <g transform={`translate(${wx * kx} ${wy * ky})`}>
        <rect x={-9 * k} y={-9 * k} width={ww * kx + 18 * k} height={wh * ky + 18 * k} fill="var(--board)" stroke="var(--k)" strokeWidth={4 * k} />
        <svg width={ww * kx} height={wh * ky} viewBox="0 0 262 204" preserveAspectRatio="xMidYMax slice" style={{ overflow: "hidden" }}>
          <rect width="262" height="204" fill="var(--sky)" /><path d="M0 118L46 76L84 112L128 62L180 116L214 88L262 126V204H0Z" fill="var(--sky-2)" stroke="var(--k)" strokeWidth="2" />
          <Fir x={36} y={186} s={74} row={1} seed="f1" /><Ink d="M88 150L148 112H262V150Z" fill="var(--snow-1)" w={2.6} /><path d="M98 150H262V204H98Z" fill="var(--wall-1)" stroke="var(--k)" strokeWidth="2.6" />
          {[118, 166, 214].map((x) => <rect key={x} x={x} y={162} width="26" height="24" fill="var(--glow)" stroke="var(--k)" strokeWidth="2.6" />)}
          {krampus !== null && <image href={krampus} x="176" y="28" width="27" height="86" transform="translate(379 0) scale(-1 1)" />}
          {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={rnd("w", i) * 262} cy={rnd("w", i + 50) * 190} r={1.4 + rnd("w", i + 90) * 1.6} fill="var(--sheet)" />)}
          <path d="M0 204V190C60 178 200 180 262 192V204Z" fill="var(--snow-2)" stroke="var(--k)" strokeWidth="3" />
        </svg>
        <path d={`M${(ww * kx) / 2} 0V${wh * ky}M0 ${wh * ky * 0.46}H${ww * kx}`} stroke="var(--k)" strokeWidth={9 * k} /><rect width={ww * kx} height={wh * ky} fill="none" stroke="var(--k)" strokeWidth={5 * k} />
      </g>
      <rect y={edge} width={size.w} height={size.h - edge} fill="#40507a" /><path d={`M0 ${edge}H${size.w}`} stroke="var(--k)" strokeWidth={6 * k} />
      {Array.from({ length: 11 }, (_, i) => { const y = edge + ((i + 0.6) / 11) * (size.h - edge), x = rnd("grain", i) * size.w * 0.8; return <path key={i} d={`M${x} ${y}h${size.w * (0.08 + rnd("grain", i + 20) * 0.22)}`} stroke="var(--k)" strokeWidth={1.8} opacity="0.7" />; })}
      {lit && <path d={`M${sx * kx} ${edge}L${(sx - 190) * kx} ${size.h}H${(sx + sw + 330) * kx}L${(sx + sw) * kx} ${edge}Z`} fill="var(--glow)" opacity="0.32" style={runs ? { animation: `d-light 1ms ${T.light}ms linear both` } : undefined} />}
      <g transform={`translate(${sx * kx} ${sy * ky})`}>
        <path d={`M${sw * kx * 0.4} ${sh * ky}H${sw * kx * 0.6}L${sw * kx * 0.63} ${edge - sy * ky + 14 * k}H${sw * kx * 0.37}Z`} fill="var(--k)" /><ellipse cx={(sw * kx) / 2} cy={edge - sy * ky + 14 * k} rx={sw * kx * 0.24} ry={11 * k} fill="var(--sack-2)" stroke="var(--k)" strokeWidth={3 * k} />
        <rect x={5 * k} y={6 * k} width={sw * kx} height={sh * ky} rx={8 * k} fill="var(--k)" /><rect width={sw * kx} height={sh * ky} rx={8 * k} fill="var(--sack-2)" stroke="var(--k)" strokeWidth={4 * k} /><rect x={13 * k} y={13 * k} width={sw * kx - 26 * k} height={sh * ky - 32 * k} fill="#0d1f45" stroke="var(--k)" strokeWidth={3 * k} />
        <path d={`M${13 * k} ${13 * k}H${sw * kx * 0.42}L${sw * kx * 0.16} ${sh * ky - 19 * k}H${13 * k}Z`} fill="#14295a" />
        <g transform={`translate(${sw * kx * 0.11} ${sh * ky * 0.5})`}><Lamps w={sw * kx * 0.78} lit={lit} runs={runs} /></g>
        <text x={sw * kx * 0.11} y={sh * ky * 0.36} fill="var(--sheet)" fontSize={l === PHONE ? 15 : 27 * u} style={{ fontFamily: "var(--font-display)" }}>{lit ? "" : "Limit reached. Resets at 3:00."}</text>
      </g>
      <g transform={at(l.plate)}>
        <ellipse cx="8" cy="40" rx="96" ry="34" fill="var(--k)" /><ellipse cy="32" rx="92" ry="32" fill="var(--sheet)" stroke="var(--k)" strokeWidth="3.6" /><ellipse cy="29" rx="62" ry="19" fill="var(--sheet-2)" stroke="var(--k)" strokeWidth="1.8" />
        {[[-26, 24], [22, 28], [-2, 12]].map(([x, y], i) => <g key={i}><ellipse cx={x! + 2} cy={y! + 4} rx="27" ry="12" fill="var(--k)" /><ellipse cx={x} cy={y} rx="27" ry="12" fill="#d8c4a0" stroke="var(--k)" strokeWidth="2.8" /><path d={`M${x! - 13} ${y! - 1}h.1M${x! + 3} ${y! - 5}h.1M${x! + 11} ${y! + 3}h.1M${x! - 3} ${y! + 5}h.1`} stroke="var(--k)" strokeWidth="5" strokeLinecap="round" /></g>)}
      </g>
      <g transform={at(l.keys)}>
        <path d="M-134 -42H140L168 56H-148Z" fill="var(--k)" transform="translate(6 8)" /><path d="M-134 -42H140L168 56H-148Z" fill="var(--sack-2)" stroke="var(--k)" strokeWidth="3.6" strokeLinejoin="round" />
        {Array.from({ length: 4 }, (_, r) => Array.from({ length: 12 }, (_, i) => { const y = -34 + r * 20.5, a = 126 + r * 4.4, step = (2 * a + 6) / 12; return <rect key={`${r} ${i}`} x={-a + i * step} y={y} width={step - 4} height={15.5} rx="2.4" fill={lit ? "var(--sheet)" : "var(--sheet-2)"} stroke="var(--k)" strokeWidth="1.6" />; }))}
        <rect x="-60" y="47" width="0" height="0" />
      </g>
      <g transform={at(l.place)}>{!lit && <><path d="M-26 1H12L26 -7V-34L12 -30H-26Z" fill="none" stroke="var(--sheet)" strokeWidth="1.3" strokeDasharray="4 3.4" strokeLinejoin="round" /><ellipse cx="0" cy="-34" rx="9" ry="4" fill="none" stroke="var(--sheet)" strokeWidth="1.2" strokeDasharray="3 2.6" /></>}</g>
      <g transform={at(l.sleeper)}><Asleep id={who.id} lit={lit && !runs} /></g>
      <style>{"@keyframes d-light { from { opacity: 0; } to { opacity: .32; } }"}</style>
    </Sheet>
  );
}

const Note = (props: { readonly children: ReactNode; readonly turn: number; readonly style: CSSProperties; readonly actionKey: ActionKey | null }) => (
  <ActionButton actionKey={props.actionKey} className="i-bare d-note" style={{ position: "absolute", transform: `rotate(${props.turn}deg)`, ...props.style }}><span aria-hidden="true" className="d-tape" />{props.children}</ActionButton>
);

/** The sack as it is now: a parcel for each he can still give, and the one at the bottom with a name on it. */
export function SackRow(props: { readonly n: number; readonly s: number }) {
  const { n, s } = props, tip = useTip({ title: n === 1 ? "1 present left" : `${n} presents left`, line: "A reset each. Open one yourself in a fight: your limit is whole and you get a new hand. Then somebody gets none." });
  return <span {...tip} role="img" aria-label={`${n} presents left`} style={{ display: "inline-block", width: Math.max(1, n) * 52 * s, height: 44 * s, flex: "none" }}><svg width={Math.max(1, n) * 52 * s} height={44 * s} viewBox={`-26 -42 ${Math.max(1, n) * 52} 45`} style={{ overflow: "visible" }}>{n === 0 ? <g opacity=".45"><Gift shut /></g> : Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${i * 52} 0)`}><Gift /></g>)}</svg></span>;
}

export function DeskPage(props: { readonly size: Size; readonly phone: boolean; readonly act: number; readonly who: Developer; readonly sack: number; readonly paid: number | null; readonly phase: Phase }) {
  const { size, phone, who, phase, sack } = props, l = phone ? PHONE : DESK, kx = size.w / l.of[0], ky = size.h / l.of[1], u = Math.min(kx, ky), left = phase.at === "left", runs = left && phase.moves;
  const [cx, cy, cw, ch, step] = l.card, [px, py, pw] = l.paper, [tx, ty, tw] = l.strip, [gx, gy, gs] = l.place, w = cw * u, h = ch * u;
  useEffect(() => { if (phase.at !== "left") return; const t = setTimeout(phase.onGo, phase.moves ? T.go : 1600); return () => clearTimeout(t); }, [phase.at]);
  const paper = (children: ReactNode, wide = pw): ReactNode => <div data-region="choices" className="i-note" style={{ position: "absolute", left: (px + pw - wide) * kx, top: py * ky, width: wide * kx, boxSizing: "border-box", padding: phone ? "8px 12px 10px" : "18px 22px 22px" }}>{children}</div>;
  const forOne = (gives: string): ReactNode => <><p className="d-words" style={{ fontSize: phone ? "var(--fs-sm)" : "var(--fs-lg)" }}>{who.name} gives you</p><p className="d-words" data-words="rules" style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", fontWeight: 700, marginTop: 2 }}>{gives.charAt(0).toUpperCase() + gives.slice(1)}</p></>;
  return (
    <Page act={props.act} region="desk">
      <style>{CSS}</style>
      <Room size={size} l={l} who={who} lit={left} runs={runs} paid={props.paid} />
      {props.paid !== null && props.paid > 0 && <span className="display" style={{ position: "absolute", left: (l.plate[0] + (phone ? 52 : 84)) * kx, top: (l.plate[1] - (phone ? 14 : 26)) * ky, fontSize: phone ? "var(--fs-lg)" : "var(--fs-title)", textShadow: "2px 2px 0 var(--k), -1px -1px 0 var(--k), 1px -1px 0 var(--k), -1px 1px 0 var(--k)" }}>+{props.paid}</span>}
      <div data-region="developer" style={{ position: "absolute", left: tx * kx, top: ty * ky, width: tw * kx, transform: "rotate(-1.2deg)", padding: phone ? "4px 12px" : "11px 22px 12px", boxSizing: "border-box", background: "var(--sheet)", color: "var(--letters)", borderTop: "3px dashed var(--k)", borderBottom: "3px dashed var(--k)", boxShadow: "5px 6px 0 var(--k)" }}>
        <p className="d-words" data-words="story" style={{ fontSize: phone ? "var(--fs-sm)" : "var(--fs-xl)" }}><b>{who.name}.</b> {who.did}</p>
      </div>
      {phase.at === "notes" && (
        <>
          <div data-zone="reward" data-region="options">{phase.cards.map((c, i) => <Note key={`${c.face.card}${i}`} actionKey={c.key} turn={[-1.7, 1.1, -0.7, 1.4][i % 4]!} style={{ left: (cx + i * step) * kx, top: (cy + [4, 14, 0, 9][i % 4]!) * ky, width: w, height: h }}><Card face={faceOf(c.face, 1000 + i)} w={w} h={h} zone="reward" tips /></Note>)}</div>
          {phase.skip !== null && <ActionButton actionKey={phase.skip} className="i-press" moveOn="skip" attrs={{ "data-quiet": "" }} style={{ position: "absolute", right: (l.of[0] - px - pw) * kx, top: (cy + ch + (phone ? 14 : 30)) * ky, ...(phone ? { padding: "4px 14px", fontSize: "var(--fs-lg)" } : {}) }}>Take none</ActionButton>}
          {!phone && <div style={{ position: "absolute", left: px * kx, top: (py + 62) * ky, width: pw * kx, opacity: 0.94 }}><div className="i-note" style={{ padding: "16px 22px 18px" }}><p className="d-words" style={{ fontSize: "var(--fs-lg)" }}>For a reset {who.name} gives you</p><p className="d-words" data-words="rules" style={{ fontSize: "var(--fs-xl)", fontWeight: 700, marginTop: 2 }}>{givesOf(who)}</p></div></div>}
        </>
      )}
      {phase.at === "drawer" && (
        <div style={{ position: "absolute", left: (phone ? 384 : 806) * kx, top: (phone ? 190 : 372) * ky, right: 24 * kx, bottom: 0, background: "var(--board)", border: "4px solid var(--k)", borderBottom: "none", boxShadow: "inset 0 26px 0 var(--k)", padding: phone ? "34px 12px 8px" : "46px 24px 18px", boxSizing: "border-box" }}>
          <div data-region="options" className="row" style={{ gap: phone ? 8 : 16, flexWrap: "nowrap", alignItems: "stretch", justifyContent: "center" }}>{phase.things.map((t) => <ThingOffer key={t.id} thing={{ picture: `relic/${t.id}`, name: t.name, text: t.text }} actionKey={t.key} width={Math.min(280, (600 * kx) / phase.things.length - 16)} take={{ title: `Take ${t.name}`, line: "It works for the rest of the night." }} moveOn="relic" />)}</div>
          {phase.skip !== null && <div className="row" style={{ justifyContent: "flex-end", marginTop: phone ? 6 : 16 }}><ActionButton actionKey={phase.skip} className="i-press" moveOn="leave" attrs={{ "data-quiet": "" }}>Shut it</ActionButton></div>}
        </div>
      )}
      {phase.at === "ask" && paper(
        <>
          {forOne(phase.gives)}
          <div className="row" style={{ gap: 10, margin: phone ? "6px 0" : "16px 0 18px", alignItems: "center", flexWrap: "nowrap" }}><SackRow n={sack} s={phone ? 0.52 : 0.92} /></div>
          <div className="row" style={{ gap: phone ? 10 : 16, flexWrap: "nowrap", justifyContent: "flex-start" }}>
            <ActionButton actionKey={phase.leave} className="i-press" reason="The sack is empty." control="desk-leave" style={phone ? { padding: "5px 12px", fontSize: "var(--fs-lg)" } : undefined}>Leave one here</ActionButton>
            <ActionButton actionKey={phase.keep} className="i-press" moveOn="leave" attrs={{ "data-quiet": "" }} control="desk-keep" style={phone ? { padding: "5px 12px", fontSize: "var(--fs-lg)" } : undefined}>Go on</ActionButton>
          </div>
        </>,
      )}
      {left && (
        <>
          <svg aria-hidden="true" width={2} height={2} viewBox="0 0 2 2" style={{ position: "absolute", left: gx * kx, top: gy * ky, overflow: "visible", ...(runs ? { animation: "d-drop 300ms ease-in both" } : {}) }}><path d={`M${-22 * gs * u} ${4 * gs * u}H${20 * gs * u}L${32 * gs * u} ${-4 * gs * u}`} stroke="var(--k)" strokeWidth={7 * u} fill="none" /><g transform={`scale(${gs * u})`} style={runs ? { animation: `d-press 200ms ${T.press}ms ease-in-out both` } : undefined}><Gift /></g></svg>
          <div style={runs ? { animation: `d-push 620ms ${T.hand}ms cubic-bezier(.2,.7,.3,1) both, d-on 1ms ${T.hand}ms linear both` } : undefined}>{paper(forOne(phase.gives))}</div>
          <UiButton control="go-on" label="Go on" onClick={phase.onGo} style={{ position: "absolute", inset: 0, background: "none", border: "none", zIndex: 5 }}>{null}</UiButton>
        </>
      )}
    </Page>
  );
}
