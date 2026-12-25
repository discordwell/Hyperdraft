// Whoever of the Management has had enough and comes up with her (mechanics/line/company.ts; content/map.ts `detours`): on
// the map past Old No from the run's first stop, in the undercity's own red; its own page once Old No is down; and beside
// her in every fight from then on.

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { PartKey } from "../content/keys.ts";
import { PARTS } from "../content/parts.ts";
import { game } from "../content/index.ts";
import { partKey, partWords } from "../mechanics/line/parts.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { cardLineOf, symbolsAt } from "../mechanics/line/data.ts";
import type { BarRead, LineView } from "../mechanics/types.ts";
import { KINDS, emptyBar } from "../mechanics/types.ts";
import type { PartPop } from "./pops.tsx";
import type { HandCard } from "./table.tsx";
import { POCKET, SIGN_RED } from "./skin/palette.ts";

type RoadPart = "can_of_worms" | "finders_keepers" | "stamp_of_approval";
/** A figure of the undercity: its art, the picture's shape and where the figure stands in it, as shares of the picture (its height, its width, its foot off the bottom and its middle). */
export type Figure = { readonly art: string; readonly wide: number; readonly tall: number; readonly broad: number; readonly foot: number; readonly mid: number };
export const FIGURES = {
  handful: { art: "char/handful/idle", wide: 900 / 1200, tall: 433 / 1200, broad: 387 / 900, foot: 73 / 1200, mid: 483 / 900 },
  lost: { art: "char/lost/idle", wide: 1760 / 1360, tall: 1145 / 1360, broad: 1422 / 1760, foot: 70 / 1360, mid: 983 / 1760 },
  inspector: { art: "char/inspector/idle", wide: 1232 / 1392, tall: 1218 / 1392, broad: 735 / 1232, foot: 95 / 1392, mid: 562 / 1232 },
  bedtime: { art: "char/bedtime/idle", wide: 2000 / 1632, tall: 1482 / 1632, broad: 994 / 2000, foot: 71 / 1632, mid: 990 / 2000 },
  quiet: { art: "char/quiet/idle", wide: 1152 / 1600, tall: 1157 / 1600, broad: 696 / 1152, foot: 113 / 1600, mid: 636 / 1152 },
} as const satisfies Readonly<Record<string, Figure>>;
/** Each of them who quits. */
type Quitter = Figure & { readonly who: string };
const QUITS: Readonly<Record<RoadPart, Quitter>> = {
  can_of_worms: { ...FIGURES.handful, who: "A handful of Brother Many's worms" },
  finders_keepers: { ...FIGURES.lost, who: "Lost Property" },
  stamp_of_approval: { ...FIGURES.inspector, who: "The Inspector" },
};

/** What a road's part is, for the page: who brings it, its name and its words; null for any other part. */
export function quitterOf(relic: string): (Quitter & { readonly key: PartKey; readonly name: string; readonly words: string }) | null {
  const key = partKey(relic);
  const q = key === null ? undefined : (QUITS as Readonly<Partial<Record<PartKey, Quitter>>>)[key];
  return key === null || q === undefined ? null : { ...q, key, name: PARTS[key].name, words: partWords(key, lineTuning(game)) };
}

/** The stop whose fight brings one of them up, and who it is; null on a map that holds none. */
export function heldAt(map: MapFacts): { readonly stop: MapStopFacts; readonly relic: string } | null {
  const stop = map.stops.find((s) => (s as { readonly holds?: string }).holds !== undefined);
  return stop === undefined ? null : { stop, relic: String((stop as { readonly holds?: string }).holds) };
}

/** One of them who quits, as `Standing` stands it. */
export function QuitterFigure(props: { readonly relic: string; readonly tall: number }): ReactNode {
  const q = quitterOf(props.relic);
  return q === null ? null : <Standing figure={q} tall={props.tall} />;
}

/** A figure of the undercity, `tall` high, in a box as wide as it is. A picture, never a control. */
export function Standing(props: { readonly figure: Figure; readonly tall: number }): ReactNode {
  const q = props.figure;
  const h = props.tall / q.tall, w = h * q.wide, box = w * q.broad;
  return (
    <span aria-hidden="true" data-figure={q.art} style={{ display: "block", position: "relative", flex: "none", width: box, height: props.tall, pointerEvents: "none" }}>
      <span style={{ position: "absolute", left: box / 2 - w * q.mid, bottom: -h * q.foot, width: w, height: h, filter: `drop-shadow(0 0 ${Math.round(props.tall / 14)}px ${POCKET.shade})` }}>
        <Art artKey={q.art} w={w} h={h} fit="contain" />
      </span>
    </span>
  );
}

/** What its words in the strip measure: the line over them, one of them, and a letter's breadth with what the ends of lines leave, in design px. */
const SAID = { head: 32, line: 19.2, letter: 6.6 } as const;

/** Past Old No on the map: who wants out, large; and, once she may go down to him (`says`), that it does, and what it would do for her where the strip holds all of that (its tip has it everywhere). `faded`: the way to it is behind her. */
export function WantsOut(props: { readonly relic: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly faded: boolean; readonly says: boolean }): ReactNode {
  const phone = useForm() === "phone";
  const q = quitterOf(props.relic);
  const tip = useTip({ title: q === null ? "" : `${q.name}: win the last fight down here and it is yours`, line: q === null ? "" : `${q.who} wants out. ${q.words}` }, { focusable: false, page: `r:${relicId(props.relic)}` });
  if (q === null) return null;
  // The low ones stand as large as the tall ones: by their breadth.
  const stout = (q.wide * q.broad) / q.tall, gap = phone ? 6 : 12;
  const tall = Math.min(props.h * 1.36, (props.w * 0.32) / stout);
  const lines = Math.ceil((q.words.length * SAID.letter) / Math.max(1, props.w - tall * stout - gap));
  const holds = !phone && SAID.head + lines * SAID.line <= props.h + 8;
  return (
    <div data-region="wants-out" {...tip} role="img" aria-label={`${q.who} wants out: ${q.name}. ${q.words}`} className="row" style={{ position: "absolute", left: props.x, top: props.y, width: props.w, height: props.h, gap, alignItems: "flex-end", flexWrap: "nowrap", ...(props.faded ? { opacity: 0.45, filter: "grayscale(1)" } : {}) }}>
      <QuitterFigure relic={props.relic} tall={tall} />
      {props.says && (
        <span className="col" style={{ gap: phone ? 1 : 3, alignSelf: "center", minWidth: 0, textShadow: `0 1px 2px ${POCKET.shade}` }}>
          <span style={{ display: "flex", flexDirection: phone ? "column" : "row", alignItems: phone ? "flex-start" : "center", gap: phone ? 1 : 10 }}>
            <span className="display" style={{ flex: "none", transform: "rotate(-3deg)", color: SIGN_RED, border: `2px solid ${SIGN_RED}`, borderRadius: 3, padding: phone ? "0 5px" : "1px 8px", background: POCKET.shade, fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)", lineHeight: 1.25, whiteSpace: "nowrap" }}>Wants out</span>
            <span className="display" style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.1, whiteSpace: "nowrap" }}>{q.name}</span>
          </span>
          {holds && <span style={{ fontSize: "var(--fs-sm)", lineHeight: `${SAID.line}px` }}>{q.words}</span>}
        </span>
      )}
    </div>
  );
}

/** The undercity's own sign, over whoever holds it. */
export const SIGN: CSSProperties = { background: "var(--ink)", color: "var(--paper)", border: `2px solid ${SIGN_RED}`, padding: "0 6px", lineHeight: 1.2, whiteSpace: "nowrap" };

/** How tall each stands beside her, as a share of her own height. */
const BESIDE: Readonly<Record<RoadPart, number>> = { can_of_worms: 0.42, finders_keepers: 0.5, stamp_of_approval: 0.78 };
const FRAMES = `@keyframes skate-beside { 0%, 100% { transform: none } 50% { transform: scale(1.03, .97) } }
@keyframes skate-beside-does { 0% { transform: none } 30% { transform: translateY(-14%) scale(1.12) } 100% { transform: none } }`;

/** One meal of the worms on their sign: its kinds' symbols, or the plain card's for one that puts nothing on the bar. `goes`: struck, for it is off the bar once she plays a card; `comes`: what the card she looks at would be. */
function MealMark(props: { readonly bar: BarRead; readonly size: number; readonly goes?: boolean; readonly comes?: boolean }): ReactNode {
  const each = KINDS.flatMap((k) => Array.from({ length: props.bar[k] }, () => k));
  return (
    <span data-meal={props.goes === true ? "goes" : props.comes === true ? "comes" : "stays"} style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 1, padding: "1px 3px", border: `2px solid ${props.comes === true ? "var(--hot)" : "transparent"}`, ...(props.comes === true ? { color: "var(--hot)" } : {}) }}>
      <span style={{ display: "inline-flex", gap: 1, opacity: props.goes === true ? 0.45 : 1 }}>{each.length === 0 ? <Glyph name="plain" size={props.size} /> : each.map((k, i) => <Glyph key={i} name={k} size={props.size} />)}</span>
      {props.goes === true && <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: "50%", borderTop: `3px solid ${SIGN_RED}`, transform: "rotate(-14deg)" }} />}
    </span>
  );
}

/** The worms' meals in the order they go, the next to go first, and, till she has played the fight's first card, which that card pushes out and what it would leave there. */
function Meals(props: { readonly line: LineView; readonly looks: Pick<HandCard, "card" | "tier"> | null; readonly size: number }): ReactNode {
  const { meals, feeds, goes } = props.line.company;
  const def = props.looks === null ? undefined : game.content.cards[props.looks.card as keyof typeof game.content.cards];
  const d = def === undefined ? null : cardLineOf(game, def);
  const comes = !feeds || def === undefined ? null : d === null ? emptyBar() : symbolsAt(d, props.looks!.tier > 0 ? 1 : 0);
  if (meals.length === 0 && comes === null) return null;
  return (
    <span data-meals="" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      {meals.map((m, i) => <MealMark key={i} bar={m.bar} size={props.size} goes={goes && i === 0} />)}
      {comes !== null && <MealMark bar={comes} size={props.size} comes />}
    </span>
  );
}

/** What its sign says over it: the worms' meals (`Meals`); the card that waits, and how often it goes off, `lit` once it is wound up all the way; on turn 1 the cards that turn into her last trick as it ends, `lit`, or how many there can be; after that he rests. */
function tally(key: PartKey, line: LineView, looks: Pick<HandCard, "card" | "tier"> | null, phone: boolean): { readonly says: ReactNode; readonly lit?: true } | null {
  const c = line.company;
  if (key === "can_of_worms") return c.meals.length === 0 && !(c.feeds && looks !== null) ? null : { says: <Meals line={line} looks={looks} size={phone ? 14 : 20} /> };
  if (key === "finders_keepers") return c.waits === null ? null : { says: `${c.waits.name} \u00d7${c.waits.turns + 1}`, ...(c.waits.full ? { lit: true as const } : {}) };
  const st = line.stamps;
  if (st === null) return null;
  if (st.last === null) return { says: <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><Glyph name="stamped" size={phone ? 12 : 16} />{st.most}</span> };
  const others = st.firsts.filter((f) => f.name !== st.last);
  return { says: others.length === 0 ? `${st.last}, free` : `${others.map((f) => f.name).join(", ")} \u2192 ${st.last}`, lit: true };
}

/** Whoever came up with her, standing behind her through every fight; `looks`: the card of her hand she looks at. A picture, never a control: its part is in the run bar. */
export function Companion(props: { readonly line: LineView; readonly relics: Observation["run"]["relics"]; readonly pops: readonly PartPop[]; readonly hero: { readonly feet: { readonly x: number; readonly y: number }; readonly height: number }; readonly looks: Pick<HandCard, "card" | "tier"> | null; readonly phone?: boolean }): ReactNode {
  const relic = props.relics.map((r) => String(r.relic)).find((r) => quitterOf(r) !== null);
  const q = relic === undefined ? null : quitterOf(relic);
  if (relic === undefined || q === null) return null;
  const { feet, height } = props.hero;
  const tall = height * BESIDE[q.key as RoadPart], broad = (tall / q.tall) * q.wide * q.broad;
  const left = Math.max(4, feet.x - height * 0.4 - broad);
  const now = props.pops.filter((p) => p.relic === relic).at(-1);
  const sign = tally(q.key, props.line, props.looks, props.phone === true);
  return (
    <div data-region="companion" aria-hidden="true" style={{ position: "absolute", left, top: feet.y - tall, width: broad, height: tall, pointerEvents: "none" }}>
      <style>{FRAMES}</style>
      <div key={now?.k ?? "still"} style={{ transformOrigin: "50% 100%", animation: now === undefined ? "skate-beside 2.4s ease-in-out infinite" : "skate-beside-does .6s ease-out" }}>
        <QuitterFigure relic={relic} tall={tall} />
      </div>
      {sign !== null && (
        // Over a low one, at the feet of the Inspector, whose head is up beside the gifts she wears; a long one runs on to the right, never off the page.
        <span style={{ position: "absolute", left: 4 - left, right: 0, bottom: q.key === "stamp_of_approval" ? 0 : "100%", display: "flex", justifyContent: "safe flex-end" }}>
          <span className="display" data-lit={sign.lit} style={{ ...SIGN, ...(sign.lit === true ? { background: SIGN_RED } : {}), fontSize: props.phone === true ? "var(--fs-sm)" : "var(--fs-md)" }}>{sign.says}</span>
        </span>
      )}
    </div>
  );
}

/** Its own page's head: who quits, large. */
export function QuitsHead(props: { readonly relic: string; readonly tall: number; readonly phone?: boolean }): ReactNode {
  const q = quitterOf(props.relic);
  if (q === null) return null;
  const phone = props.phone === true;
  return (
    <div data-region="quits" className="col" style={{ alignItems: "center", gap: phone ? 4 : 10, flexShrink: 0 }}>
      <QuitterFigure relic={props.relic} tall={props.tall} />
      <h2 className="display" style={{ margin: 0, fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)" }}>{q.who} quits</h2>
    </div>
  );
}
