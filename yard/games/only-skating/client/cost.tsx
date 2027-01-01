// What costs her, drawn (docs/yard/only-skating/frame.md, "What a turn costs her"; the owner's sheet, 2026-12-24): a red splash with a
// number is health she loses, the splash on her plaster with a minus is a price, a sign and its number in bone on ink is
// what else somebody does, and paper is what is read or pressed. Each is drawn at any size: `Splash`, `Price`, `Deed`,
// `Strip`, and the signs of a bill's parts (`PartSign`). The numbers come from costs.ts.
//
// Every size here is in the px of the page they were drawn on, 1728 by 934 on a desk and 844 by 390 on a phone; `--u`, set
// once round them (`unit`), is one of those px on the page there is.

import type { CSSProperties, ReactNode } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useGround } from "../../../packages/shell/src/art/use-again.ts";
import type { BillPart } from "./bill.ts";
import { PicturePlus } from "./card-plus.tsx";
import type { Comes, Seen, SeenPart } from "./costs.ts";
import type { N } from "./num.tsx";
import { UNSURE } from "./num.tsx";
import { thingGlyph } from "./place-marks.ts";
import { godGlyph, markGlyph } from "./shape.tsx";
import { COSTS } from "./skin/palette.ts";
import { FoeSign } from "./stop-figure.tsx";
import { STARS } from "./skin/splash.ts";
import { u } from "./unit.ts";

export { u, unit, unitOf } from "./unit.ts";

export const shade = (a: number): string => `rgba(${COSTS.shade},${a})`;

/** How faint what is not lost lies. */
export const PALE = 0.35;
type Size = { readonly w: number; readonly h: number; readonly f: number };
/** One of the six by the number of whoever it stands over, the same all through a fight. */
type Star = { readonly star?: number; /** Nothing of it is lost. */ readonly pale?: boolean; /** So it would be, with the card she looks at. */ readonly would?: boolean };

/** A red splash, bare or with what is written in it. */
export function Splash(props: Star & Size & { readonly children?: ReactNode; readonly struck?: boolean; readonly attrs?: object }) {
  const { w, h, f, would = false } = props, d = STARS[(((props.star ?? 0) % STARS.length) + STARS.length) % STARS.length], ink = would ? COSTS.bone : COSTS.ink;
  return (
    <span data-splash="" {...(props.pale === true ? { "data-pale": "" } : {})} {...(would ? { "data-would-be": "" } : {})} {...props.attrs} style={{ position: "relative", display: "inline-grid", placeItems: "center", flex: "none", width: u(w), height: u(h), fontFamily: "var(--font-display)", fontSize: u(f), lineHeight: 1, letterSpacing: "0.01em", color: COSTS.bone, whiteSpace: "nowrap" }}>
      <svg aria-hidden="true" viewBox="-50 -50 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", opacity: props.pale === true ? PALE : undefined }}>
        {/* Its shadow is the star again, a little lower: a filter on each would be drawn anew with every frame of a card held over them. */}
        <path d={d} transform={`translate(0 ${(300 / h).toFixed(1)})`} fill={shade(0.55)} stroke={shade(0.55)} vectorEffect="non-scaling-stroke" style={{ strokeWidth: u(Math.max(3, h * 0.125)) }} />
        <path d={d} fill={ink} stroke={ink} vectorEffect="non-scaling-stroke" style={{ strokeWidth: u(Math.max(3, h * 0.125)) }} />
        <path d={d} fill={COSTS.theirs} stroke={COSTS.rim} vectorEffect="non-scaling-stroke" style={{ strokeWidth: u(1.5) }} />
        {props.struck === true && <path d="M-46 40L46 -40" fill="none" stroke={COSTS.bone} vectorEffect="non-scaling-stroke" style={{ strokeWidth: u(Math.max(3, h * 0.11)) }} />}
      </svg>
      <span style={{ position: "relative", textShadow: `0 ${u(2)} 0 color-mix(in srgb, ${COSTS.under} 80%, transparent)`, ...(would ? WOULD_LINE : {}) }}>{props.children}</span>
    </span>
  );
}
/** Under a number that is not so yet. */
export const WOULD_LINE: CSSProperties = { background: `linear-gradient(${COSTS.bone},${COSTS.bone}) 0 100%/100% ${u(3)} no-repeat` };

/** What a number says where it may be that nobody can know it. */
export const figureOf = (n: N | null): string => (n === null || n === UNSURE ? "?" : String(n));

/** What one foe does to her this turn: 78 by 68, wider for two figures and for three. Nothing: it is struck out. */
export function BlowSplash(props: Star & { readonly n: N | null; readonly h?: number; readonly attrs?: object }) {
  const { n, h = 68, attrs, ...star } = props, says = figureOf(n), k = h / 68, none = n === 0;
  const size = says.length > 2 ? { w: 100, f: 44 } : { w: says.length > 1 ? 86 : 78, f: 48 };
  return <Splash {...star} w={size.w * k} h={h} f={size.f * k} struck={none} attrs={{ ...attrs, "data-blow": says }}>{none ? null : says}</Splash>;
}

/** One of her plasters, `h` px high. `empty`: she has none left. */
export function Plaster(props: { readonly h: number; readonly style?: CSSProperties }) {
  const holes = [6.5, 11.6, 36, 41.2].flatMap((y) => [6.3, 12.7].map((x) => ({ x, y })));
  return (
    <svg aria-hidden="true" data-plaster="" viewBox="0 0 19 48" style={{ flex: "none", overflow: "visible", width: u((props.h * 19) / 48), height: u(props.h), ...props.style }}>
      <rect x={0.6} y={0.6} width={17.8} height={46.8} rx={8.9} fill={COSTS.hers} stroke={COSTS.outline} strokeWidth={2.4} />
      <rect x={1.8} y={16} width={15.4} height={15.5} fill={COSTS.pad} />
      {holes.map((o, i) => (
        <circle key={i} cx={o.x} cy={o.y} r={1.7} fill={COSTS.hersDeep} />
      ))}
    </svg>
  );
}
/** From this height on a price has its plaster: smaller, it stands beside one that has. */
const WITH_PLASTER = 28;

/** The splash of what is taken of her in a strip `h` px of which are for it, a price's and any other's beside one. */
export const splashIn = (h: number, says: string): Size => ({ w: h * (says.length > 2 ? 1.3 : 1.12) * Math.max(1, says.length / 5), h, f: h * 0.68 });

export type PriceProps = Star & { readonly comes: Comes; readonly h: number; /** How large it is written, where not by its height. */ readonly f?: number; /** It lies on paper. */ readonly paper?: boolean; /** Without its plaster, where there is no room for that. */ readonly bare?: boolean; readonly attrs?: object };
/**
 * What an end of the turn, or a place, takes of her health: the splash on her plaster, `h` px high. Nothing: a pale 0.
 * Health gained is a whole plaster and `+7`. Where it is all she has, whoever goes down lies there in the plaster's place, clear of the splash's points;
 * where Bail Money pays she gets up again, and the number is the health she has then.
 */
export function Price(props: PriceProps) {
  const { comes, h, attrs, paper = false, bare: alone = false, ...star } = props, f = props.f ?? splashIn(h, "").f;
  if (comes !== "hidden" && "gains" in comes)
    return (
      <span {...attrs} data-price={`+${comes.gains}`} style={{ display: "inline-flex", alignItems: "center", flex: "none", gap: u(h * 0.14), fontFamily: "var(--font-display)", fontSize: u(f * 1.1), lineHeight: 1, color: COSTS.hers, whiteSpace: "nowrap", height: u(h) }}>
        <Plaster h={h * 0.94} />+{comes.gains}
      </span>
    );
  if (comes !== "hidden" && "stands" in comes)
    return (
      <span {...attrs} data-price={`0 → ${comes.stands}`} style={{ display: "inline-flex", alignItems: "center", flex: "none", gap: u(h * 0.12), boxSizing: "border-box", height: u(h), fontFamily: "var(--font-display)", fontSize: u(f), lineHeight: 1, color: COSTS.hers, whiteSpace: "nowrap", ...(paper ? { margin: `0 ${u(h * 0.3)} 0 ${u(h * 0.1)}`, padding: `0 ${u(h * 0.18)}`, background: COSTS.ink, clipPath: CROOKED } : {}) }}>
        <Glyph name="gets_up" style={{ width: u(f * 0.9), height: u(f * 0.9), color: COSTS.bone }} />
        {comes.stands}
      </span>
    );
  const n = comes === "hidden" ? null : comes.n, says = n === 0 ? "0" : `−${figureOf(n)}`, none = n === 0, fatal = comes !== "hidden" && comes.fatal;
  const before: CSSProperties = { margin: `0 ${u(h * -0.16)} 0 ${u(h * 0.16)}`, position: "relative", zIndex: -1 };
  return (
    <span {...attrs} data-price={says} style={{ display: "inline-flex", alignItems: "center", flex: "none", isolation: "isolate" }}>
      {h >= WITH_PLASTER && !alone && (fatal ? <Glyph name="falls" style={{ width: u(h * 0.52), height: u(h * 0.52), color: paper ? COSTS.ink : COSTS.bone, ...before, ...(paper ? { margin: `0 ${u(h * 0.23)} 0 ${u(h * 0.07)}` } : { marginRight: u(h * -0.06) }) }} /> : <Plaster h={h * 1.12} style={{ rotate: "34deg", width: u(h * 0.44), ...before }} />)}
      <Splash {...star} pale={none || star.pale === true} {...splashIn(h, says)} f={f}>
        {says}
      </Splash>
    </span>
  );
}

/** Its four slightly crooked corners, and the same one rim wider. */
const CROOKED = "polygon(0 6%,97% 0,100% 93%,3% 100%)";
const DEED = { rim: 1.5, gap: 5, side: (h: number): number => (h < 20 ? 4 : h < 40 ? 7 : 9), type: 30 / 42 } as const;
/** How wide that stands, `h` px high, with so many signs and letters in it. */
export const deedWide = (h: number, signs: number, letters: number): number =>
  2 * (DEED.rim + DEED.side(h)) + signs * h * DEED.type + letters * h * 0.32 + DEED.gap * Math.max(0, signs + (letters > 0 ? 1 : 0) - 1);
/** What else somebody does, or has done to her: its sign and its number in bone on ink, 42 px high, or 34. `gods`: it is the dark gods'. `on`: another ground than ink, `rim`: another edge and writing than bone. */
export function Deed(props: { readonly children: ReactNode; readonly h?: number; readonly gods?: boolean; readonly on?: string; readonly rim?: string; readonly would?: boolean; readonly style?: CSSProperties; readonly attrs?: object }) {
  const h = props.h ?? 42, rim = props.rim ?? (props.gods === true ? COSTS.gods : COSTS.bone);
  return (
    <span data-deed="" {...props.attrs} style={{ display: "inline-flex", flex: "none", boxSizing: "border-box", padding: u(DEED.rim), background: rim, clipPath: CROOKED, ...props.style }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: u(DEED.gap), boxSizing: "border-box", height: u(h), padding: `0 ${u(DEED.side(h))}`, background: props.on ?? COSTS.ink, color: rim, clipPath: CROOKED, fontFamily: "var(--font-display)", fontSize: u(h * DEED.type), lineHeight: 1, whiteSpace: "nowrap" }}>{props.children}</span>
    </span>
  );
}
/** A sign in it, as high as its number. */
export const DeedSign = (props: { readonly name: string; readonly px?: number }) => <Glyph name={props.name} style={{ width: props.px === undefined ? "1em" : u(props.px), height: props.px === undefined ? "1em" : u(props.px) }} />;

/** The address of one of the look's things, for a ground. */
export const useThing = (name: string): string => useGround(useStore().game.art.picture(`thing/${name}`));

/** The paper for what the shell itself draws on the page (sheet.ts `--paper-of`: its drawers), whose texture no stylesheet can name. */
export const PaperOf = () => <style>{`:root { --paper-of: ${useThing("paper")}; }`}</style>;

/** The strip of paper UNDO is, in a fight and between fights, with its arrow `sign` px high, in a row with the word or over it (sheet.ts `[data-undo]`): the button lies in it. */
export function UndoPaper(props: { readonly sign: number; readonly lies: "row" | "over"; readonly style: CSSProperties; readonly children: ReactNode; readonly attrs?: object }) {
  return <span data-undo={props.lies} {...props.attrs} style={{ ...props.style, ["--paper-of" as string]: useThing("paper"), ["--sign" as string]: u(props.sign) }}>{props.children}</span>;
}

const CUT = "polygon(0 3%,.7% 0,99.5% 1.5%,100% 97%,99.2% 100%,.4% 98%)";
const TORN = "polygon(0 3%,.7% 0,99.6% 1.5%,98.9% 9%,99.7% 17%,99% 27%,99.8% 38%,99.1% 47%,100% 58%,99.2% 70%,99.8% 82%,99% 90%,99.5% 98%,.4% 100%)";
/** How far apart what stands on a strip is. */
export const STRIP_GAP = 9;
/** A strip of paper `h` px high: what is read or pressed. `end`: what stands on the ink at its left. */
export function Strip(props: { readonly h: number; readonly f: number; readonly end?: ReactNode; readonly endPad?: string; readonly pad?: string; readonly children?: ReactNode; /** It takes no press now. */ readonly cannot?: boolean; /** Its right edge is torn: it holds a sentence. */ readonly torn?: boolean; readonly style?: CSSProperties }) {
  const paper = useThing("paper"), no = props.cannot === true;
  return (
    // Under it lies its own shadow, cut as it is.
    <span data-strip="" {...(no ? { "data-cannot": "" } : {})} style={{ position: "relative", display: "inline-flex", flex: "none", height: u(props.h), opacity: no ? 0.34 : undefined, ...props.style }}>
      {!no && <span aria-hidden="true" style={{ position: "absolute", inset: `${u(2)} 0 ${u(-2)}`, background: shade(0.55), boxShadow: `0 ${u(4)} ${u(9)} ${shade(0.5)}` }} />}
      <span style={{ position: "relative", display: "flex", alignItems: "stretch", background: `${paper}, ${COSTS.sheet}`, backgroundBlendMode: "multiply", color: COSTS.ink, clipPath: props.torn === true ? TORN : CUT, fontFamily: "var(--font-display)", fontSize: u(props.f), lineHeight: 1, letterSpacing: "0.02em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
        {props.end !== undefined && <span style={{ display: "flex", alignItems: "center", gap: u(8), background: COSTS.ink, color: COSTS.bone, padding: props.endPad ?? `0 ${u(13)}` }}>{props.end}</span>}
        {props.children !== undefined && <span data-on-paper="" style={{ display: "flex", alignItems: "center", gap: u(STRIP_GAP), padding: props.pad ?? `0 ${u(12)}` }}>{props.children}</span>}
      </span>
    </span>
  );
}

/** Her Block, given or taken off her: a shield with `+4` or `−4` in it. */
export function Shield(props: { readonly h: number; readonly says: string; /** Block that comes or goes; absent, Block there is. */ readonly gives?: boolean; readonly would?: boolean; readonly attrs?: object }) {
  const { h } = props;
  return (
    <span style={{ position: "relative", display: "inline-grid", placeItems: "center", flex: "none", width: u(h * 0.84), height: u(h), fontFamily: "var(--font-display)", fontSize: u(h * (props.says.length > 2 ? 0.46 : 0.56)), lineHeight: 1, color: props.gives === undefined ? COSTS.ink : props.gives ? COSTS.hersDeep : COSTS.theirs }}>
      <svg aria-hidden="true" viewBox="0 0 42 50" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        <path d="M21 1.5L39 8 37.5 27Q35 40 21 48.5 7 40 4.5 27L3 8Z" fill={COSTS.bone} stroke={props.gives === true ? COSTS.hers : COSTS.outline} strokeWidth={2.5} />
        <path d="M21 6.5L34.7 11.3 33.5 26.5Q31.3 36.5 21 43.2 10.7 36.5 8.5 26.5L7.3 11.3Z" fill="none" stroke={COSTS.steel} strokeWidth={1.8} />
      </svg>
      <span {...props.attrs} style={{ position: "relative", top: u(h * -0.04), ...(props.would === true ? { ...WOULD_LINE, backgroundImage: "linear-gradient(currentColor, currentColor)" } : {}) }}>{props.says}</span>
    </span>
  );
}

/** What each cause is shown by, where that is a sign: they close in, she falls off, a Grip is spent, what hung over her comes down, something hits back at once, somebody steps in. */
const SIGN: { readonly [K in BillPart["why"]]?: string } = { hits: "hit", closes: "closing", falls: "wipeout", grip: "grip", hangs: "held", strikes: "hit", enters: "arrive", asks: "relic", line: "line", energy: "energy", mark: "mark-spin" };
export const PART_TITLE: { readonly [K in BillPart["why"]]: string } = { blow: "Hit", hits: "Hit", closes: "Closing in", falls: "You wipe out", grip: "A Grip", hangs: "What hangs over you", mark: "The mark", place: "This place", strikes: "Hits back", enters: "Who steps in", asks: "It asks", mends: "Health back", block: "Block", bares: "Block gone", line: "Off your line", tows: "On your rope", learns: "Better for good", energy: "Energy next turn" };
/** What stands under a part's sign where the signs have their names (named.tsx): short, for there is little room. */
export const PART_NAME: { readonly [K in BillPart["why"]]: string } = { blow: "Hit", hits: "Hit", closes: "Closing in", falls: "Wipe-out", grip: "Grip", hangs: "Hanging", mark: "The mark", place: "The place", strikes: "Hits back", enters: "Steps in", asks: "It asks", mends: "Health", block: "Block", bares: "Block", line: "The line", tows: "Tow Rope", learns: "For good", energy: "Next turn" };
/** A part of a bill in words, for whoever hears the page. */
const partSaid = (p: SeenPart): string => `${p.part.name ?? PART_TITLE[p.part.why]}${bare(p) ? "" : ` ${figureOf(p.n)}`}`;
/** A fall, or a mark, that takes no health. */
const bare = (p: SeenPart): boolean => (p.part.why === "falls" || p.part.why === "mark") && p.n === 0;

/** How large the name of a part is that has one in its row, of that row's height. */
const WORDED = 0.56;
/** A Grip that is spent, and energy she hasn't next turn, by its name and how much; null for any other part. */
const wordOf = (p: SeenPart): { readonly name: string; readonly says: string } | null =>
  p.part.why === "grip" ? { name: "Grip", says: `−${figureOf(p.n)}` } : p.part.why === "energy" ? { name: "Energy", says: typeof p.n !== "number" || p.part.usual === undefined ? figureOf(p.n) : `${p.n < p.part.usual ? "−" : "+"}${Math.abs(p.n - p.part.usual)}` } : null;
/** How much nearer its figure stands to a bolt that is alone, of how large it is: a bolt is narrow in its place. */
export const BOLT = 0.14;

/** One part of a price: what it comes of and how much. `h`: the splash's height; the sign beside it is a little lower. `thing`: the place's own. `all`: it is the whole price, which has its number (costs.ts `isAll`). `paper`: it lies on that and not on ink. `attrs`: its own words, where it has them. */
export function PartSign(props: { readonly part: SeenPart; readonly h: number; readonly thing: string | null; readonly star?: number; readonly all?: boolean; readonly paper?: boolean; /** There is no room for the clock before the energy. */ readonly bolt?: boolean; /** What is no health says its name, and of energy how much less it is: on RIDE ON, where its sign alone told nobody anything. */ readonly words?: boolean; readonly attrs?: object }) {
  const { part: p, h, thing } = props, { why, art } = p.part, says = figureOf(p.n), g = h * (28 / 34), look: CSSProperties = { width: u(g), height: u(g), flex: "none" };
  const box: CSSProperties = { display: "inline-flex", alignItems: "center", gap: u(h * 0.09), flex: "none", fontFamily: "var(--font-display)", fontSize: u(h * (25 / 34)), lineHeight: 1, whiteSpace: "nowrap", color: props.paper === true ? COSTS.ink : COSTS.bone, opacity: p.pale ? PALE : undefined };
  const attrs = { ...props.attrs, "data-part": why, "data-part-n": says, role: "img", "aria-label": partSaid(p), ...(p.pale ? { "data-pale": "" } : {}) };
  const word = props.words === true ? wordOf(p) : null;
  if (word !== null) return <span {...attrs} style={{ ...box, gap: u(h * 0.16) }}><span style={{ fontSize: u(h * WORDED), letterSpacing: "0.03em", textTransform: "uppercase", opacity: 0.85 }}>{word.name}</span><span style={p.would ? WOULD_LINE : undefined}>{word.says}</span></span>;
  if (why === "block" || why === "bares") return <span {...attrs} style={box}><Shield h={h * 1.18} says={`${why === "block" ? "+" : "−"}${says}`} gives={why === "block"} /></span>;
  if (why === "mends") return <span {...attrs} style={{ ...box, color: COSTS.hers }}><Plaster h={h * 0.94} />+{says}</span>;
  // Spent, as health is, and none of it: her mint is what she gets (2026-12-24: the fist with a mint number was read as a gain).
  if (why === "grip") return <span {...attrs} style={box}><Glyph name="grip" style={look} />−{says}</span>;
  if (why === "line") return <span {...attrs} style={box}><Glyph name="line" style={look} /><span style={p.would ? WOULD_LINE : undefined}>−{says}</span></span>;
  if (why === "tows") return <span {...attrs} style={box}><FoeSign foe={p.part.head ?? ""} size={g} by={u} /><span style={p.would ? WOULD_LINE : undefined}>−{says}</span></span>;
  // The long hand gives the trick back twice, or keeps the card: a number of hers either way, and none of her health.
  if (why === "mark" && p.part.gives !== undefined) return <span {...attrs} style={{ ...box, ...(p.part.gives === "twice" ? { color: COSTS.hers } : {}) }}><Glyph name={markGlyph("hands")} style={{ ...look, color: COSTS.gods }} />{p.part.gives === "twice" ? "×2" : <Glyph name="kept" style={look} />}</span>;
  // In bone, as on LAND: what somebody does, and not yet what she loses by it.
  if (why === "blow" || (p.part.says !== undefined && why !== "mark")) return <span {...attrs} style={box}><Glyph name={thing === null || why === "strikes" ? "hit" : thingGlyph(thing)} style={look} />{props.all !== true && <span style={p.would ? WOULD_LINE : undefined}>{says}</span>}</span>;
  if (why === "learns") return <span {...attrs} style={{ ...box, color: COSTS.hers }}>{art !== undefined && <span style={{ ...look, borderRadius: "50%", overflow: "hidden" }}><Art artKey={art} w={Math.round(g)} h={Math.round(g)} fit="cover" /></span>}+{says}</span>;
  // The clock is her next turn, as on a card: the bolt alone was read as what this end asks of her energy.
  if (why === "energy") return <span {...attrs} style={box}>{props.bolt !== true && <Glyph name="turns" style={look} />}<Glyph name="energy" style={props.bolt === true ? { ...look, marginRight: u(-h * BOLT) } : look} /><span style={p.would ? WOULD_LINE : undefined}>{says}</span></span>;
  const god = p.part.god ?? p.part.mark, sign = p.part.mark !== undefined ? markGlyph(p.part.mark) : god !== undefined ? godGlyph(god) : why === "place" ? (thing === null ? "land" : thingGlyph(thing)) : p.part.foe === true ? "fee" : SIGN[why]!;
  return (
    <span {...attrs} style={box}>
      {why === "asks" && art !== undefined ? (
        <span style={{ position: "relative", ...look }}>
          <span style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden" }}>
            <Art artKey={art} w={Math.round(g)} h={Math.round(g)} fit="cover" />
          </span>
          {p.part.fixed === true && <PicturePlus h={g} />}
        </span>
      ) : (why === "strikes" || why === "hits") && props.all !== true ? null : (
        // The sign of a hit is a splash itself: with its number beside it, it would be two.
        <Glyph name={sign} style={god === undefined ? look : { ...look, color: COSTS.gods }} />
      )}
      {props.part.stays}
      {props.all !== true && !bare(p) && (
        <Splash w={h * (says.length > 2 ? 1.5 : 38 / 34)} h={h} f={h * (25 / 34)} star={props.star ?? 1} would={p.would}>
          {says}
        </Splash>
      )}
    </span>
  );
}
/** How wide the energy she has next turn is, in so many figures, the clock before it or the `bolt` alone. */
export const energyWide = (h: number, figures: number, bolt = false): number => h * ((bolt ? 1 : 2) * (0.82 + 0.09) + 0.3 * figures);
/** How wide it is drawn, in the same px. */
export const partWide = (p: SeenPart, h: number, all = false, words = false): number => {
  const word = words ? wordOf(p) : null;
  if (word !== null) return h * (0.42 * WORDED * word.name.length + 0.16 + 0.32 * word.says.length);
  const stays = p.stays === undefined ? 0 : h * (0.09 + 0.3 * p.stays.length);
  if (p.part.gives !== undefined) return h * 1.7;
  if (all || bare(p)) return h * 0.82 + stays;
  const n = figureOf(p.n).length;
  switch (p.part.why) {
    case "block":
    case "bares": return h * 1.18 * 0.84;
    case "mends": return h * (0.4 + 0.3 * (n + 1));
    case "line":
    case "tows":
    case "learns": return h * (0.92 + 0.3 * (n + 1));
    case "energy": return energyWide(h, n);
    case "grip": return h * (0.92 + 0.3 * (n + 1));
    case "blow": return h * (0.92 + 0.3 * n);
    default: return h * (0.82 + 0.09 + (n > 2 ? 1.5 : 38 / 34)) + stays;
  }
};

/** A blow as it is drawn: its number, or that nobody can see it. */
export const seenStar = (s: Seen, uid: number): Star => ({ star: uid, pale: s.pale, would: s.would });
