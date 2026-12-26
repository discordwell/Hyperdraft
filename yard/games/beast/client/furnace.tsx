// The furnace the Doorman opens where he comes back with the fire (content/act3/ways.ts; mechanics/cage/foes/gate_fire.ts;
// 2026-12-24). The burning man stands in it and holds up the card that burns as the turn ends: the last one played, or,
// with none played, the one he would take out of the hand. He is bigger for all he has burned. What he hits for hangs
// over the arch (shares.ts `lastRoom`), and the door falls shut as the Doorman is shut in.
//
// He, the arch and its door are a figure of the stage's (skin/scp_457.ts), which stands where this has its box; the card in
// his hand is here. Where the page has no 3D all three are drawn here too, him as a dark cut-out in his fire.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Fire } from "../mechanics/types.ts";
import { usePace } from "./door.tsx";
import type { CageView, FoeSign, Model } from "./shape.tsx";
import { ZONE, thingFigure } from "./shape.tsx";
import type { SignsProps } from "./signs.tsx";
import { ARCH, HAND, burnsInHand, eaten } from "./skin/fire-now.ts";
import { MIDDLE_LAMP } from "./skin/last-lights.tsx";
import { PALETTE } from "./skin/palette.ts";
import { furnaceNow, inForGood, lineOf } from "./table.tsx";
import { FURNACE_COMES, FURNACE_OPENS, FURNACE_SHUTS } from "./unlocks.ts";

/** The arch's box as it is drawn in, and how wide it is for its height (shares.ts lays it out by this). */
const BOX = ARCH;
/** How far the card on his fingers is turned. */
const TURNED = -6;
/** How wide the card in his hand is, of the arch. */
const CARD = 0.24;

const ORANGE = "#F58A2E";
const MOUTH = "M30 300V116Q30 32 117 32Q204 32 204 116V300Z";

const IRON = "M3 300V112Q3 3 117 3Q231 3 231 112V300Z";

/** So many ms at Normal, at the speed the page plays at (`--pace`, on the furnace's own box). */
const paced = (ms: number): string => `calc(${ms}ms * var(--pace, 1))`;
/** Opacity `o`, in `ms` and after `after`; at once with motion off. */
const fades = (still: boolean, o: number, ms: number, after = 0) => ({ opacity: o, ...(still ? {} : { transition: `opacity ${paced(ms)} ease-in ${paced(after)}` }) });
/** The iron while the room's lamps are out, and until the one over it is up again (last-lights.tsx draws the stage's dark, which lies under this page). */
const shade = (still: boolean, dark: boolean) => (dark ? fades(still, 0.6, 40) : fades(still, 0, MIDDLE_LAMP.ms, MIDDLE_LAMP.after));

/** The iron arch round the fire: darker than the Doorman beside it, who is the one he fights, and its light falls on the floor to him while it is `lit`. */
function Arch(props: { readonly lit: boolean; readonly dark: boolean; readonly still: boolean }) {
  const rivets = [[15, 280], [15, 220], [15, 160], [18, 102], [40, 52], [78, 24], [117, 17], [156, 24], [194, 52], [216, 102], [219, 160], [219, 220], [219, 280]] as const;
  return (
    <>
      <ellipse cx={190} cy={301} rx={210} ry={15} fill={PALETTE.lemon} style={fades(props.still, props.lit ? 0.35 : 0, FURNACE_SHUTS.out)} />
      <path d={IRON} fill={PALETTE.grease} stroke={PALETTE.ink} strokeWidth={6} strokeLinejoin="round" />
      {rivets.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={4} fill={PALETTE.steelDark} stroke={PALETTE.ink} strokeWidth={1.6} />)}
      <path d={IRON + MOUTH} fillRule="evenodd" fill={PALETTE.ink} style={shade(props.still, props.dark)} />
      <path d={MOUTH} fill={PALETTE.greaseRed} stroke={PALETTE.ink} strokeWidth={5} />
    </>
  );
}

/** The burning man, dark in his fire, as big as `big` (0 to 1) of what the arch holds. Down is up for him: his hair, his tie and his coat stand up from him. */
function BurningMan(props: { readonly big: number; /** Out, he is a dark man and no more. */ readonly burns: boolean; readonly still: boolean }) {
  const tall = BOX.h * (0.46 + 0.24 * props.big), x = BOX.w * (0.43 + 0.14 * props.big), foot = 0.96 * BOX.h;
  const y = (k: number): number => foot - tall * k;
  const w = (k: number): number => tall * k;
  const hand = { x: HAND.x * BOX.w, y: HAND.y * BOX.h };
  const lick = (k: number): object => (props.still ? {} : { className: "furnace-lick", style: { animationDelay: `${-k * 370}ms` } });
  const flame = (cx: number, base: number, wide: number, high: number): string =>
    `M${cx - wide} ${base}Q${cx - wide * 1.1} ${base - high * 0.45} ${cx - wide * 0.35} ${base - high * 0.62}Q${cx - wide * 0.3} ${base - high * 0.86} ${cx + wide * 0.1} ${base - high}Q${cx + wide * 0.2} ${base - high * 0.7} ${cx + wide * 0.62} ${base - high * 0.55}Q${cx + wide * 1.15} ${base - high * 0.36} ${cx + wide} ${base}Z`;
  const fire = 0.6 + 0.4 * props.big, burns = fades(props.still, props.burns ? 1 : 0, FURNACE_SHUTS.out);
  return (
    <>
      <g style={burns}>
        <path {...lick(0)} d={flame(117, 304, 96, 292 * fire)} fill={ORANGE} />
        <path {...lick(1)} d={flame(66, 304, 44, 214 * fire)} fill={PALETTE.lemon} />
        <path {...lick(2)} d={flame(168, 304, 44, 232 * fire)} fill={PALETTE.lemon} />
        <path {...lick(3)} d={flame(118, 304, 62, 262 * fire)} fill={PALETTE.lemon} />
      </g>
      <g fill={PALETTE.ink} stroke={PALETTE.ink} strokeLinejoin="round" strokeLinecap="round">
        <path d={`M${x - w(0.085)} ${y(0.8)}Q${x} ${y(0.86)} ${x + w(0.085)} ${y(0.8)}L${x + w(0.07)} ${y(0.42)}H${x - w(0.07)}Z`} strokeWidth={4} />
        <path d={`M${x - w(0.035)} ${y(0.44)}L${x - w(0.045)} ${y(0.02)}M${x + w(0.035)} ${y(0.44)}L${x + w(0.05)} ${y(0.02)}`} strokeWidth={w(0.062)} fill="none" />
        <path d={`M${x - w(0.07)} ${y(0.01)}H${x - w(0.03)}M${x + w(0.03)} ${y(0.01)}H${x + w(0.08)}`} strokeWidth={w(0.03)} fill="none" />
        <path d={`M${x + w(0.07)} ${y(0.78)}Q${x + w(0.16)} ${y(0.62)} ${x + w(0.11)} ${y(0.46)}`} strokeWidth={w(0.045)} fill="none" />
        <path d={`M${x - w(0.07)} ${y(0.78)}Q${(x + hand.x) / 2} ${y(0.6)} ${hand.x} ${hand.y + 12}M${hand.x} ${hand.y + 14}L${hand.x - 5} ${hand.y}M${hand.x} ${hand.y + 14}L${hand.x + 6} ${hand.y}`} strokeWidth={w(0.045)} fill="none" />
        <ellipse cx={x} cy={y(0.905)} rx={w(0.052)} ry={w(0.068)} strokeWidth={2} />
      </g>
      <g fill={ORANGE} style={burns}>
        <path {...lick(1)} d={flame(x, y(0.945), w(0.05), w(0.16))} />
        <path {...lick(2)} d={flame(x + w(0.1), y(0.5), w(0.035), w(0.2))} />
        <path {...lick(0)} d={flame(x - w(0.09), y(0.52), w(0.03), w(0.15))} />
      </g>
      <g fill={PALETTE.lemon} style={burns}>
        <circle cx={x - w(0.02)} cy={y(0.91)} r={w(0.011)} />
        <circle cx={x + w(0.02)} cy={y(0.91)} r={w(0.011)} />
      </g>
    </>
  );
}

/**
 * Its iron door: folded back on its hinges at the Doorman's side while he holds it open, and over the fire once he is shut
 * in, when that is out (2026-12-24, as asked). `dark`: the room's lamps are out, and the iron with them.
 */
function Door(props: { readonly shut: boolean; readonly still: boolean; readonly opens?: boolean; readonly dark: boolean }) {
  return (
    <g style={{ transformOrigin: "207px 0", transform: `scaleX(${props.shut ? 1 : -0.3})`, ...(props.still ? {} : { transition: `transform ${paced(FURNACE_SHUTS.ms)} cubic-bezier(.6,0,.9,.4) ${props.shut ? paced(FURNACE_SHUTS.after) : "0ms"}`, ...(props.opens === true ? { animation: `furnace-opens ${FURNACE_OPENS.ms}ms cubic-bezier(.3,0,.3,1) ${FURNACE_OPENS.after}ms backwards` } : {}) }) }}>
      <path d={MOUTH} fill={PALETTE.steelDark} stroke={PALETTE.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M46 300V118Q46 48 117 48Q188 48 188 118V300" fill="none" stroke={PALETTE.grease} strokeWidth={5} />
      <path d="M70 128H164M70 146H164M70 164H164" stroke={PALETTE.ink} strokeWidth={9} strokeLinecap="round" />
      <path d="M52 214H92" stroke={PALETTE.ink} strokeWidth={13} strokeLinecap="round" />
      <path d="M53 214H91" stroke={PALETTE.steelDark} strokeWidth={7} strokeLinecap="round" />
      <path d={MOUTH} fill={PALETTE.ink} style={shade(props.still, props.dark)} />
      <path d="M72 128H162M72 146H162M72 164H162" stroke={ORANGE} strokeWidth={4} strokeLinecap="round" style={fades(props.still, props.shut ? 0 : 1, FURNACE_SHUTS.out)} />
    </g>
  );
}

/** The three of them, `w` by `h`: with `fed` burned, or shut with null. `opens`: its door swings open now. `dark`: the room's lamps are out. */
export function FurnaceDrawn(props: { readonly w: number; readonly h: number; readonly fed: number | null; readonly still: boolean; readonly opens?: boolean; readonly dark?: boolean }) {
  const { fed, still, dark = false } = props;
  return (
    <svg aria-hidden="true" width={props.w} height={props.h} viewBox={`0 0 ${BOX.w} ${BOX.h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <Arch lit={fed !== null} dark={dark} still={still} />
      <clipPath id="furnace-mouth"><path d={MOUTH} /></clipPath>
      <g clipPath="url(#furnace-mouth)"><BurningMan big={eaten(fed ?? 0)} burns={fed !== null} still={still} /></g>
      <Door shut={fed === null} still={still} opens={props.opens === true} dark={dark} />
    </svg>
  );
}

const LICKS = "@keyframes furnace-lick{from{transform:scaleY(.93)}to{transform:scaleY(1.05) skewX(2deg)}}.furnace-lick{transform-box:fill-box;transform-origin:50% 100%;animation:furnace-lick 520ms ease-in-out infinite alternate}@keyframes furnace-opens{from{transform:scaleX(1)}}";

type FurnaceProps = {
  readonly at: Rect;
  /** The fire in it; null once its door is shut. */
  readonly fire: Fire | null;
  /** The card it burns as the turn ends (sign `feeds`): as the turn stands, and with the card held played. */
  readonly now: FoeSign | null;
  readonly then: FoeSign | null;
  /** The cards played this turn, by uid. */
  readonly played: readonly number[];
  /** The cards gone for this fight as the page tells it now, by uid: the one he held is among them once it has burned. */
  readonly burned: readonly number[];
  readonly small: SignsProps["small"];
  readonly u: number;
  readonly still: boolean;
  /** He is just out of his cell: its door swings open, and no card is held up yet. */
  readonly opens: boolean;
  /** The door has just shut the Doorman in for good, and the room's lamps are out. */
  readonly dark: boolean;
  /** His blow is on its way. */
  readonly strikes: boolean;
  /** The page has no 3D, so the furnace is drawn here. */
  readonly drawn: boolean;
};

/** What it says when pointed at. */
export function furnaceTip(fire: Fire | null): TipWords {
  if (fire === null) return { title: "The furnace is shut", line: "It shut with the Doorman." };
  return { title: "The Doorman's furnace", line: `As each turn ends it burns the last card you played, and he hits harder by the biggest number on it from then on. ${fire.fed === 0 ? "It has burned nothing yet." : `So far that is ${fire.fed}.`}` };
}

/** What the card in his hand says: why it is this one, and what it does. */
export function burnsTip(name: string, n: number, played: boolean): TipWords {
  const does = `It is gone for this fight, and he hits ${n} harder from then on.`;
  return { title: `${name} burns as your turn ends`, line: `${played ? "It is the last card you played: play another and that one burns." : "You have played none, so he takes the one with the biggest number from your hand."} ${does}` };
}

function InHand(props: { readonly sign: FoeSign; readonly faint: boolean; readonly played: boolean; /** It has burned, and he has only the flame of it until the next is lit. */ readonly gone: boolean; /** He hits, and what he held is gone with it: never over his face (asked for so, 2026-12-24). The card is out of it at once. Regression (filmed that day): as he struck it stood in the flame whole again for one picture. */ readonly away: boolean; readonly still: boolean; /** The page has no 3D, so its fire is drawn here. */ readonly drawn: boolean; readonly at: { readonly x: number; readonly y: number; readonly w: number }; readonly small: SignsProps["small"]; readonly u: number }): ReactNode {
  useLayoutEffect(() => {
    burnsInHand(!props.away);
    return () => burnsInHand(false);
  }, [props.away]);
  const { sign, faint, at, u } = props, n = sign.n ?? 0;
  const uid = "card" in sign.on ? sign.on.card : null;
  const card = uid === null ? null : props.small(uid, { w: Math.round(at.w) });
  const tip = useTip(burnsTip(card?.name ?? "Your card", n, props.played));
  if (card === null || uid === null) return null;
  return (
    <span {...tip} role="img" aria-label={`${burnsTip(card.name, n, props.played).title}. ${burnsTip(card.name, n, props.played).line}`} data-burns={String(uid)} data-burns-n={String(n)} {...(faint ? { "data-preview": "" } : {})} style={{ position: "absolute", left: at.x - card.w / 2, top: at.y - card.h, width: card.w, height: card.h, zIndex: "var(--z-live)", transform: `rotate(${TURNED}deg)`, transformOrigin: "50% 100%", opacity: props.away ? 0 : 1, ...(props.still || !props.away ? {} : { transition: "opacity 80ms" }) }}>
      {/* On the stage it is the figure's own fire the card has caught (skin/scp_457.ts). */}
      {props.drawn && <svg aria-hidden="true" width={card.w * 1.5} height={card.h * 1.42} viewBox="0 0 150 142" preserveAspectRatio="none" style={{ position: "absolute", left: -card.w * 0.25, top: -card.h * 0.37, overflow: "visible" }}>
        <path d="M14 142V92Q4 70 20 52Q20 66 30 64Q26 38 46 22Q44 40 56 42Q56 16 78 0Q74 24 92 36Q100 30 98 16Q118 34 116 58Q126 58 128 46Q144 66 136 92V142Z" fill={ORANGE} stroke={PALETTE.ink} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M24 142V98Q22 82 34 74Q38 82 46 76Q44 56 60 46Q62 60 74 56Q76 40 84 32Q90 52 104 62Q110 72 120 70Q130 84 126 98V142Z" fill={PALETTE.lemon} />
      </svg>}
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", borderRadius: 5, ...(faint ? { outline: `2px dashed ${PALETTE.pink}`, outlineOffset: 2 } : {}) }}>{!props.gone && !props.away && card.drawn}</span>
      <span aria-hidden="true" className="display" style={{ position: "absolute", left: "50%", bottom: -15 * u, transform: `translateX(-50%) rotate(${-TURNED}deg)`, display: "inline-flex", alignItems: "center", gap: 3 * u, height: 26 * u, padding: `0 ${8 * u}px`, borderRadius: 4, whiteSpace: "nowrap", background: "var(--chip)", color: "var(--on-chip)", border: faint ? `2px dashed ${PALETTE.pink}` : `2px solid ${PALETTE.ink}`, fontSize: 19 * u }}>
        <Glyph name="hit" size={17 * u} />+{n}
      </span>
    </span>
  );
}

function Furnace(props: FurnaceProps) {
  const { at, fire, u, still } = props, pace = usePace();
  const words = furnaceTip(fire), tip = useTip(words);
  const sign = props.then ?? props.now;
  const uid = sign !== null && "card" in sign.on ? sign.on.card : null;
  const faint = sign !== null && (props.now === null || !("card" in props.now.on) || props.now.on.card !== uid || props.now.n !== sign.n);
  const hand = { x: at.w * HAND.x, y: at.h * HAND.y, w: at.w * CARD };
  // What he hit with does not come back into his hand: it stays empty until the next is lit.
  const gone = uid !== null && props.burned.includes(uid), spent = useRef<number | null>(null);
  if (props.strikes) spent.current = uid;
  return (
    <div data-region="furnace" data-shut={String(fire === null)} data-fed={String(fire?.fed ?? 0)} style={{ "--pace": pace, position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, ...(still ? {} : { animation: props.opens ? `yard-comes ${FURNACE_COMES.ms}ms ease-out ${FURNACE_COMES.after}ms backwards` : "yard-comes 400ms ease-out" }) } as CSSProperties}>
      {!still && props.drawn && <style>{LICKS}</style>}
      <span {...tip} role="img" aria-label={`${words.title}. ${words.line}`} style={{ position: "absolute", inset: 0 }}>
        {props.drawn && <FurnaceDrawn w={at.w} h={at.h} fed={fire?.fed ?? null} still={still} opens={props.opens} dark={props.dark} />}
      </span>
      <span data-zone={ZONE.furnace} aria-hidden="true" style={{ position: "absolute", left: hand.x - hand.w / 2, top: hand.y - hand.w * 1.4, width: hand.w, height: hand.w * 1.4, pointerEvents: "none" }} />
      {!props.opens && fire !== null && sign !== null && uid !== null && <InHand sign={sign} faint={faint} played={faint || props.played.includes(uid)} gone={gone} away={props.strikes || (gone && spent.current === uid)} still={still} drawn={props.drawn} at={hand} small={props.small} u={u} />}
    </div>
  );
}

/** The furnace on the fight's page, at `at` where the room has one (table.tsx `furnaceNow`). `now` and `then`: what the things' rules do as the turn ends, as it stands and with the card held played. */
export function TheFurnace(props: { readonly m: Model; readonly at: Rect | undefined; readonly cage: CageView | null; readonly now: readonly FoeSign[]; readonly then: readonly FoeSign[]; readonly played: readonly number[]; readonly small: SignsProps["small"]; readonly u: number }) {
  const { m, at } = props, stands = furnaceNow(m), theatre = useOwnStage();
  // It opens as he is out of his cell, not while he stands up in it.
  if (at === undefined || stands === null || m.told?.gate === "changes") return null;
  const burns = (signs: readonly FoeSign[]): FoeSign | null => signs.find((s) => s.kind === "feeds") ?? null;
  const fire = stands.of === null ? null : (lineOf(props.cage, stands.of)?.foe?.fire ?? NOT_YET);
  return <Furnace at={at} fire={fire} now={burns(props.now)} then={burns(props.then)} played={props.played} burned={(m.view?.encounter?.exhausted ?? []) as readonly unknown[] as readonly number[]} small={props.small} u={props.u} still={levelOf(m.shell.settings.motion) === "off"} opens={m.told?.gate === "free"} strikes={stands.of !== null && m.told?.strikes === thingFigure(stands.of)} dark={inForGood(m) === "still"} drawn={!theatre} />;
}
/** The fire before the fight has said what is in it. */
const NOT_YET: Fire = { fed: 0, last: null, hand: [] };
