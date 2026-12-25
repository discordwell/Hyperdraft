// The stops where nobody sleeps, a place each: the customs hut on a pass with two clocks that do not agree (a rest), the vending machine (the
// shop), a room under an open skylight (an event), and the table where a card is worked on. Drawn on 1440 by 810, which covers the page.

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { CardFaceView, FenceView } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { Taken } from "../../../packages/shell/src/ui/CardList.tsx";
import { WITH_TAKEN, useTaken } from "../../../packages/shell/src/ui/CardList.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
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

function Hut({ phone }: { readonly phone: boolean }) {
  const y = phone ? 178 : 146, r = phone ? 66 : 84;
  return (
    <>
      <rect width="1440" height="810" fill="var(--board-2)" />{Array.from({ length: 13 }, (_, i) => <g key={i}><path d={`M${50 + i * 118} 0V650`} stroke="var(--k)" strokeWidth="5" /><path d={`M${104 + i * 118} ${60 + rnd("hut", i) * 300}v${50 + rnd("hut", i + 20) * 120}`} stroke="var(--k)" strokeWidth="2.4" /></g>)}
      <path d="M0 650H1440V810H0Z" fill="var(--board)" /><path d="M0 650H1440M0 712H1440" stroke="var(--k)" strokeWidth="6" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 160 + 40} 650l${(i - 4.5) * 14} 160`} stroke="var(--k)" strokeWidth="4" />)}
      {/* The door on the other side, and an hour earlier behind it. */}
      <path d="M120 262H600V690H120Z" fill="var(--k)" /><svg x="142" y="284" width="436" height="406" viewBox="0 0 436 406" style={{ overflow: "hidden" }}><rect width="436" height="406" fill="var(--sky)" /><path d="M-10 230L70 130L120 176L210 72L300 190L360 140L450 236V406H-10Z" fill="var(--sky-2)" stroke="var(--k)" strokeWidth="4" /><path d="M210 72L240 112L214 128L196 108L178 120Z" fill="var(--snow-lit)" stroke="var(--k)" strokeWidth="3" /><Fir x={62} y={270} s={120} row={1} seed="p1" /><Fir x={392} y={284} s={150} row={2} seed="p2" /><path d="M-10 262C80 236 320 244 450 270V406H-10Z" fill="var(--snow-lit)" stroke="var(--k)" strokeWidth="5" /><path d="M196 256C190 300 150 340 100 410H330C290 350 250 300 236 256Z" fill="var(--shade-lit)" /><path d="M212 280h12M198 306h16M226 316h18M184 340h20M232 356h24" stroke="var(--k)" strokeWidth="5" strokeLinecap="round" /><Falls n={34} w={436} h={330} seed="p" r={1.3} /></svg>
      <path d="M120 262H600V690H574V288H146V690H120Z" fill="var(--board)" stroke="var(--k)" strokeWidth="5" /><path d="M146 690L20 752V210L120 262" fill="var(--fir-2)" stroke="var(--k)" strokeWidth="6" /><path d="M126 470h.1" stroke="var(--sack)" strokeWidth="18" strokeLinecap="round" />
      {/* The border, on the floor and up the wall. */}
      <path d="M716 0V650L700 810" stroke="var(--k)" strokeWidth="22" fill="none" /><path d="M716 0V650L700 810" stroke="var(--sheet)" strokeWidth="12" fill="none" /><path d="M716 0V650L700 810" stroke="var(--coat)" strokeWidth="12" strokeDasharray="42 42" fill="none" />
      {/* The counter nobody stands at. */}
      <path d="M852 262H1282V388H852Z" fill="var(--k)" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${860 + (i % 6) * 70} ${270 + Math.floor(i / 6) * 58}h62v48h-62Z`} fill="var(--board-2)" stroke="var(--board)" strokeWidth="4" />)}<path d="M876 298l34 -8l6 26h-38ZM1088 354l38 -8l4 20h-40Z" fill="var(--sheet-2)" stroke="var(--k)" strokeWidth="3" />
      <path d="M800 470H1350L1378 500H772Z" fill="#40507a" stroke="var(--k)" strokeWidth="6" /><path d="M772 500H1378V524H772Z" fill="var(--board)" stroke="var(--k)" strokeWidth="6" /><path d="M794 524H1356V700H794Z" fill="var(--fir)" stroke="var(--k)" strokeWidth="6" /><path d="M1236 527H1353V697H1236Z" fill="var(--fir-2)" /><path d="M826 552H1000V674H826ZM1030 552H1204V674H1030Z" fill="none" stroke="var(--k)" strokeWidth="5" />
      <path d="M960 484L990 440H1072L1060 488Z" fill="var(--sheet)" stroke="var(--k)" strokeWidth="4" /><path d="M1000 458h48M994 468h50" stroke="var(--k)" strokeWidth="3" /><g><path d="M1136 484V462H1196V484Z" fill="var(--sack-2)" stroke="var(--k)" strokeWidth="4" /><path d="M1156 462C1158 440 1150 430 1166 418C1182 430 1174 440 1176 462Z" fill="var(--coat)" stroke="var(--k)" strokeWidth="4" /></g>
      <Clock x={360} y={y} r={r} hour={11} /><Clock x={1067} y={y} r={r} hour={12} />
    </>
  );
}

/** The rest: one of two halves of a hut, each under its own clock. `runs`: a step was taken under the left one, and its hour goes back. */
export function PassPage(props: Place & { readonly rest: ActionKey | null; readonly study: ActionKey | null; readonly heals: number; /** It is as much as is gone. */ readonly all: boolean }) {
  const { size, phone } = props, url = painted(`rest.${Math.min(props.act, 3)}`), { k, at } = over(size), side = (x: number, w: number) => ({ left: at(x, 0).left, top: phone ? 48 : 36, width: w * k, height: size.h - (phone ? 48 : 36), paddingBottom: phone ? 14 : 34, boxSizing: "border-box" }) as const;
  const said = (does: string, line: string): ReactNode => <span className="i-note" style={{ display: "block", padding: phone ? "7px 14px 9px" : "15px 24px 18px", maxWidth: phone ? 330 : 460 }}><span className="display" style={{ display: "block", fontSize: phone ? "var(--fs-lg)" : 32, lineHeight: 1.1, whiteSpace: "nowrap" }}>{does}</span><span data-words="rules" style={{ display: "block", fontFamily: "var(--font-body)", fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.3, marginTop: 4 }}>{line}</span></span>;
  return (
    <Page act={props.act} region="rest-or-study">
      <style>{PLACE_CSS}</style>
      <Scene size={size} high={phone}>{url !== null ? <Painting url={url} /> : <Hut phone={phone} />}</Scene>
      <ActionButton actionKey={props.rest} className="i-bare p-half" reason="It is midnight already. There is no more to get back." style={side(40, 640)} tip={null}>{said("Go through under the left clock", props.heals > 0 ? `You get ${props.heals} minutes back.${props.all ? " That is all you have lost." : ""}` : "You have lost none of the night.")}</ActionButton>
      <ActionButton actionKey={props.study} className="i-bare p-half" reason="Every card you have is improved." style={side(750, 640)} tip={null}>{said("Stay under the right one", "Improve a card.")}</ActionButton>
    </Page>
  );
}

/** A step under the left clock, over whatever comes next: its hand goes back an hour. */
export function HourBack(props: Place & { readonly heals: number; readonly moves: boolean; readonly onGo: () => void }) {
  const go = useRef(props.onGo);
  go.current = props.onGo;
  useEffect(() => { const t = setTimeout(() => go.current(), props.moves ? 2300 : 1600); return () => clearTimeout(t); }, []);
  const tip = useTip({ title: "Go on", line: `${props.heals} minutes of the night back.` });
  return (
    <Page act={props.act} region="rested" style={{ zIndex: "var(--z-dialog)" as never }}>
      <style>{PLACE_CSS}</style>
      <Scene size={props.size}><rect width="1440" height="810" fill="var(--sky)" /><path d="M0 520L200 330L330 430L560 210L760 420L960 300L1180 460L1440 340V810H0Z" fill="var(--sky-2)" stroke="var(--k)" strokeWidth="6" /><path d="M560 210L640 294L580 330L530 290L486 318Z" fill="var(--snow-lit)" stroke="var(--k)" strokeWidth="5" /><path d="M0 610C300 550 1100 560 1440 620V810H0Z" fill="var(--snow-lit)" stroke="var(--k)" strokeWidth="6" /><Falls n={60} w={1440} h={700} seed="h" r={1.7} /><Clock x={720} y={350} r={190} hour={11} runs={props.moves} /></Scene>
      <span className="display" style={{ position: "absolute", left: 0, right: 0, bottom: props.phone ? 22 : 74, textAlign: "center", fontSize: props.phone ? 34 : 62, lineHeight: 1, color: "var(--letters)" }}>{props.heals} minutes back</span>
      <UiButton control="go-on" tip={tip} label={`${props.heals} minutes back. Go on`} attrs={{ "data-move-on": "rested" }} onClick={props.onGo} style={{ position: "absolute", inset: 0, background: "none", border: "none" }}>{null}</UiButton>
    </Page>
  );
}

// ---- the machine ---------------------------------------------------------------------------------------------------------------

type Good = { readonly id: string; readonly price: number; readonly full?: number | undefined; readonly sold: boolean; readonly key: ActionKey | null; readonly face?: CardFaceView; readonly thing?: { readonly name: string; readonly text: string } };

/** A spiral of the machine, seen from the front: what is in it hangs from its last turn. */
const Coil = ({ w }: { readonly w: number }) => { const n = Math.floor((w - 16) / 13), d = Array.from({ length: n }, (_, i) => `M${8 + i * 13} 22a10 11 0 1 1 13 0`).join(""); return <svg aria-hidden="true" width={w} height="26" style={{ display: "block", overflow: "visible" }}><path d={d} fill="none" stroke="var(--k)" strokeWidth="6.4" strokeLinecap="round" /><path d={d} fill="none" stroke="var(--sack)" strokeWidth="2.8" strokeLinecap="round" /></svg>; };

/** What a slot holds, by its size: a card, or a thing with its name and words. */
const Ware = ({ good: g, w, h, uid }: { readonly good: Good; readonly w: number; readonly h: number; readonly uid: number }) =>
  g.face !== undefined ? <Card face={faceOf(g.face, uid)} w={w} h={h} zone="shop" tips /> : (
    <span className="i-note" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: w, height: h, boxSizing: "border-box", padding: 10, textAlign: "center", fontFamily: "var(--font-body)" }}><Art artKey={`relic/${g.id}`} w={Math.min(w * 0.5, h * 0.4)} h={Math.min(w * 0.5, h * 0.4)} fit="contain" /><b className="display" style={{ fontSize: "var(--fs-lg)", lineHeight: 1 }}>{g.thing!.name}</b><span data-words="rules" style={{ fontSize: "var(--fs-md)", lineHeight: 1.2 }}>{g.thing!.text}</span></span>
  );

/** `rises`: in the lower row what is taken up grows upwards. */
function Slot(props: { readonly good: Good; readonly w: number; readonly h: number; readonly uid: number; readonly taken: Taken; readonly gold: number; readonly big: Size; readonly rises: boolean }) {
  const { good: g, w, h } = props, was = useRef(g.sold), falls = g.sold && !was.current, stuck = g.full !== undefined && !g.sold, tag = useTip(g.sold ? { title: "Empty", line: "You had that one." } : { title: `${g.price} cookies`, line: stuck ? `It hangs half off its spiral: half the price. It was ${g.full}.` : g.key === null ? "You have too few." : "Press it to look at it. Its button buys it." }), up = g.key !== null && props.taken.up === g.key, { big } = props;
  return (
    <span className="col" style={{ position: "relative", width: w, alignItems: "stretch", gap: 0, ...(up ? { zIndex: 5 } : {}) }}>
      <Coil w={w} />
      <span style={{ position: "relative", height: h, marginTop: -11, zIndex: falls ? 3 : 0 }}>
        {(!g.sold || falls) && <span style={{ position: "absolute", inset: 0, transformOrigin: "88% 0", ...(falls ? { animation: "p-fall 620ms cubic-bezier(.5,0,.9,.6) forwards", pointerEvents: "none" } : stuck ? { transform: "rotate(-5deg) translate(-3px, 4px)" } : {}) }}><span {...(g.key === null ? {} : props.taken.on(g.key))} style={{ display: "block", width: w, height: h }}><ActionButton goods actionKey={g.key} className="i-bare p-good" reason="You have too few cookies." style={{ width: w, height: h }} tip={null}><Ware good={g} w={w} h={h} uid={props.uid} /></ActionButton></span></span>}
      </span>
      <span {...tag} className="display" style={{ position: "relative", alignSelf: "center", marginTop: 12, padding: "1px 10px 2px", background: stuck ? "var(--coat)" : "var(--sheet)", color: stuck ? "var(--sheet)" : "var(--letters)", border: "2.5px solid var(--k)", fontSize: "var(--fs-lg)", lineHeight: 1.1, opacity: g.sold || g.key !== null ? 1 : 0.6, whiteSpace: "nowrap" }}>{g.sold ? "Empty" : <>{stuck && <s aria-label={`was ${g.full}`} style={{ opacity: 0.75, marginRight: 7 }}>{g.full}</s>}{g.price}</>}</span>
      {/* One press takes a thing up, large and where it hangs, and the button under it pays: a press on the goods never does. */}
      {up && <span {...WITH_TAKEN} data-region="taken" style={{ position: "absolute", left: (w - big.w) / 2, ...(props.rises ? { bottom: -26 } : { top: 4 }), width: big.w, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}><span style={{ display: "block", borderRadius: 14, boxShadow: "7px 8px 0 var(--k)" }}><Ware good={g} w={big.w} h={big.h} uid={props.uid + 500} /></span><ActionButton pays actionKey={g.key} className="i-press" control="buy" tip={null} style={{ padding: "5px 20px 7px" }}><span style={{ display: "block", whiteSpace: "nowrap" }}>Buy for {g.price}</span><span style={{ display: "block", whiteSpace: "nowrap", fontFamily: "var(--font-body)", fontSize: "var(--fs-md)", lineHeight: 1.1, letterSpacing: 0 }}>{props.gold - g.price} cookies left</span></ActionButton></span>}
    </span>
  );
}

/** Where the panel cuts each act's painted machine, so that he and it are both in it. */
const CUT = [32, 16, 39] as const;
/** The shop. What it takes back out of the deck goes into the flap at its foot. */
export function MachinePage(props: Place & { readonly shop: FenceView; readonly now: unknown; readonly gold: number; readonly buy: (card: string) => ActionKey | null; readonly buyRelic: (relic: string) => ActionKey | null; readonly leave: ActionKey | null; readonly flap: { readonly can: boolean; readonly line: string; readonly ends: boolean }; readonly onFlap: () => void }) {
  const { size, phone, shop } = props, { h } = size, bar = phone ? 48 : 36, u = Math.min(size.w / 1440, h / 810);
  const goods: Good[] = [...shop.cards.map((c): Good => ({ id: c.card.card, price: c.price, full: c.full, sold: c.sold, key: c.sold ? null : props.buy(c.card.card), face: c.card })), ...shop.relics.map((r): Good => ({ id: r.relic, price: r.price, sold: r.sold, key: r.sold ? null : props.buyRelic(r.relic), thing: r }))];
  const rows = phone ? [goods] : [goods.slice(0, Math.ceil(goods.length / 2)), goods.slice(Math.ceil(goods.length / 2))], w = phone ? Math.min(112, (size.w - 290) / Math.max(1, goods.length)) : 150 * u, cardH = phone ? 156 : 206 * u, side = phone ? 176 : 250 * u, wide = Math.max(...rows.map((r) => r.length)) * (w + (phone ? 8 : 26 * u)) + (phone ? 26 : 60 * u), body = wide + side;
  // Where it stands is painted: a panel of its own at the left, and the pane from near beside it.
  const url = painted(`shop.${Math.min(props.act, 3)}`), left = url !== null ? size.w - body - (phone ? 34 : 60 * u) : (size.w - body) / 2, panel = left - (phone ? 18 : 34 * u);
  const taken = useTaken(props.now), big = phone ? { w: 144, h: 200 } : { w: 236 * u, h: 329 * u };
  const flap = useTip({ title: `Put a card in: ${shop.removalPrice} cookies`, line: props.flap.line }), takes = useTip({ title: "Takes cookies only", line: `You have ${props.gold}.` });
  return (
    <Page act={props.act} region="fence">
      <style>{PLACE_CSS}</style>
      <Scene size={size}><rect width="1440" height="810" fill="var(--sky)" /><path d="M0 470L170 300L270 380L420 250L560 400L1010 420L1130 280L1240 380L1360 290L1440 360V810H0Z" fill="var(--sky-2)" stroke="var(--k)" strokeWidth="5" /><Fir x={90} y={640} s={330} row={1} seed="m1" /><Fir x={1370} y={650} s={360} row={1} seed="m2" /><Fir x={190} y={690} s={230} row={2} seed="m3" /><path d="M0 640C300 600 1100 606 1440 650V810H0Z" fill="var(--snow-3)" stroke="var(--k)" strokeWidth="6" /><path d="M300 640L60 810H1380L1140 640Z" fill="var(--snow-lit)" /><Falls n={80} w={1440} h={760} seed="m" r={1.4} /></Scene>
      {url !== null && <img src={url} alt="" draggable={false} style={{ position: "absolute", left: 0, top: 0, width: panel, height: h, objectFit: "cover", objectPosition: `${CUT[Math.min(props.act, 3) - 1]}% 50%`, borderRight: "8px solid var(--k)", boxSizing: "border-box" }} />}
      <div style={{ position: "absolute", left, top: bar + (phone ? 6 : 18 * u), width: body, bottom: phone ? 8 : 34 * u, display: "flex", background: "var(--fir)", border: "5px solid var(--k)", borderRadius: "10px 10px 4px 4px", boxShadow: "12px 0 0 var(--fir-2), 12px 0 0 5px var(--k)", boxSizing: "border-box" }}>
        <span aria-hidden="true" style={{ position: "absolute", left: -12, right: -22, top: phone ? -8 : -16, height: phone ? 12 : 22, background: "var(--snow-lit)", border: "4px solid var(--k)", borderRadius: "14px 18px 9px 11px" }} />
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", padding: phone ? "10px 0 8px 10px" : `${20 * u}px 0 ${16 * u}px ${20 * u}px`, gap: phone ? 8 : 14 * u }}>
          <div data-zone="shop" data-region="options" style={{ flex: 1, minHeight: 0, background: "var(--sheet)", border: "4px solid var(--k)", boxShadow: "inset 0 -10px 0 var(--sheet-2)", display: "flex", flexDirection: "column", justifyContent: "space-evenly", overflow: taken.up === null ? "hidden" : "visible", padding: "0 4px" }}>
            {rows.map((row, r) => <div key={r} style={{ display: "flex", justifyContent: "space-evenly" }}>{row.map((g, i) => <Slot key={`${g.id}${i}`} good={g} w={w} h={cardH} uid={2000 + r * 10 + i} taken={taken} gold={props.gold} big={big} rises={r > 0} />)}</div>)}
          </div>
          <UiButton control={TAKE_OUT.open} tip={flap} label={`Put a card in, and it is gone: ${shop.removalPrice} cookies`} disabled={!props.flap.can} onClick={props.onFlap} {...(props.flap.ends ? { attrs: { "data-removal-ends": "true" } } : {})} style={{ flex: "none", height: phone ? 46 : 74 * u, background: "var(--k)", border: "4px solid var(--k)", borderRadius: 0, boxShadow: "none", padding: 0, minHeight: 0, textTransform: "none", display: "flex", alignItems: "stretch", opacity: 1 }}>
            <span style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, background: "var(--sack-2)", borderBottom: "8px solid var(--k)", color: "var(--sheet)", fontFamily: "var(--font-body)", fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }}>
              <span>{shop.removalUsed ? "The flap is shut." : "Put a card in here, and it is gone."}</span>{!shop.removalUsed && <b className="display" style={{ padding: "1px 10px 2px", background: "var(--sheet)", color: "var(--letters)", border: "2.5px solid var(--k)", fontSize: "var(--fs-lg)", lineHeight: 1.1 }}>{shop.removalPrice}</b>}
            </span>
          </UiButton>
        </div>
        <div style={{ width: side, flex: "none", padding: phone ? "14px 12px 10px" : `${28 * u}px ${22 * u}px ${20 * u}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: phone ? 8 : 18 * u, alignItems: "stretch" }}>
          <span className="display" style={{ background: "var(--sheet)", color: "var(--letters)", border: "4px solid var(--k)", padding: phone ? "4px 10px" : "10px 14px 12px", fontSize: phone ? "var(--fs-lg)" : 34 * u, lineHeight: 1.05, textAlign: "center" }}>Takes cookies only.</span>
          <span {...takes} role="img" aria-label={`You have ${props.gold} cookies`} className="display" style={{ background: "var(--k)", color: "var(--sheet)", border: "4px solid var(--sack)", outline: "3px solid var(--k)", padding: phone ? "2px 8px" : "8px 12px", fontSize: phone ? "var(--fs-lg)" : 40 * u, lineHeight: 1.1, textAlign: "center" }}>{props.gold}</span>
          {!phone && <svg aria-hidden="true" viewBox="0 0 200 180" style={{ width: "100%", flex: "1 1 0", minHeight: 0, animation: "p-hum 90ms linear infinite" }}>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={34 + (i % 3) * 46} y={8 + Math.floor(i / 3) * 32} width="38" height="25" rx="3" fill="var(--sack)" stroke="var(--k)" strokeWidth="4" />)}<path d="M30 146H170M30 158H170M30 170H170" stroke="var(--k)" strokeWidth="5" /></svg>}
          <ActionButton actionKey={props.leave} moveOn="leave" className="i-press" attrs={{ "data-quiet": "" }} style={phone ? { marginTop: "auto", padding: "6px 12px" } : undefined}>Go on</ActionButton>
        </div>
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
