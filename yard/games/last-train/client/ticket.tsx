// A card is a ticket with two parts, for it has two uses: PLAY above, dark under its painting, and COUPLE below, a stub
// of pale stock in the paint of the carriage it becomes. A line of holes parts them where it tears, with a half round
// punched out of both edges, and the land is seen through every hole. An upgraded one is held by four bolts at its
// corners. One that says a single thing (the Cinder) is a stub whose PLAY is burnt off.
//
// The shell keeps the card's element with its explanation, its presses and its flight (`CardSlots.whole`); all that
// stands on the face is drawn here, the same in the hand, a reward, the shop, the shed and the deck. The words stand at
// one size wherever they fit (`wordSizes`); the painting takes the room they leave.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { CardDrawn, CardMark } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { CardAlso, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { RarityCorner } from "../../../packages/shell/src/ui/card/rarity.tsx";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import type { Look, Sign } from "./outright.ts";
import { coupleCost, lookOf, sameLost, slipMarks } from "./outright.ts";
import { cardSides } from "./sides.ts";
import { paintOf } from "./table.tsx";

/** How a ticket is cut, by its width: its corners' and notches' halves, the disc its cost stands in, the room at its words' sides, its name's largest size. */
type Cut = { readonly corner: number; readonly notch: number; readonly disc: number; readonly side: number; readonly name: number };
const CUTS: readonly (Cut & { readonly from: number })[] = [
  { from: 200, corner: 9.5, notch: 8.5, disc: 35, side: 11, name: 24 },
  { from: 150, corner: 8, notch: 7, disc: 30, side: 9, name: 20 },
  { from: 0, corner: 6.5, notch: 6, disc: 26, side: 7, name: 17 },
];
const PHONE_CUT: Cut = { corner: 6, notch: 5, disc: 23, side: 7, name: 16 };
export const cutOf = (w: number, phone: boolean): Cut => (phone ? PHONE_CUT : CUTS.find((c) => w >= c.from)!);

/** The holes along the line it tears at: how far apart, and half of one. */
const HOLES = { desk: { apart: 7.7, r: 1.85 }, phone: { apart: 5, r: 1.15 } } as const;
/** In the hand on a desk its foot stands behind the rack's lip: no word is written there. */
export const FOOT = 15;

/** The least size a card's words are read at, in design px: 16 on a window 1728 wide, 11 on a phone. Under it they stand only where nothing else holds them whole. */
export const WORDS_READ = { desk: 15.5, phone: 11 } as const;
type Sizes = { readonly read: readonly number[]; readonly under: readonly number[] };
/** The words' sizes in the order tried, on a face `w` by `h`: a large one, to be chosen, is read at arm's length. */
export function wordSizes(w: number, h: number, phone: boolean): Sizes {
  if (!phone) return { read: h >= 320 ? [18, 17, 16] : h >= 290 ? [17.5, 16.5, 15.5] : [15.5], under: [14.5, 13.5, 12.5, 11.5, 11, 10.5, 10, 9.5, 9] };
  if (w >= 190) return { read: [14.5, 14, 13.5, 13], under: [12.5, 12, 11.5, 11, 10.5, 10, 9.5, 9] };
  return { read: w >= 156 ? [13, 12.5, 12, 11.5, 11] : h >= 170 ? [12, 11.5, 11] : [11.5, 11], under: [10.5, 10, 9.5, 9] };
}
/** The share of a face its painting has before the words take the room, and the least of it: its cost and its name stand on it. */
const PICTURE = 0.34;
const pictureLeast = (cut: Cut): number => cut.disc + 5;
/** The room a name `lines` lines high at `px` leaves the words of a ticket `all` high (its foot not counted), its painting over them. */
export const wordsMost = (cut: Cut, all: number, name: { readonly name: number; readonly lines: number }): number => all - Math.max(pictureLeast(cut), name.lines * name.name * NAME_LINE + 12);

/** The size a ticket's words stand at, `high` tall at each: the largest that leaves the painting its share, else the largest with which they stand whole, else null. */
export function wordsAt(high: (px: number) => number, all: number, most: number, sizes: Sizes): number | null {
  return sizes.read.find((px) => high(px) <= all * (1 - PICTURE)) ?? [sizes.read.at(-1)!, ...sizes.under].find((px) => high(px) <= most) ?? null;
}

const round = (r: number, x: number, y: number): string => `A${r} ${r} 0 0 0 ${x} ${y}`;

/** A ticket's outline: a round bite at each corner, and `tear` down it a half round out of both edges. */
export function ticketPath(w: number, h: number, corner: number, notch: number, tear: number | null): string {
  const [right, left] = tear === null ? ["", ""] : [`V${tear - notch}${round(notch, w, tear + notch)}`, `V${tear + notch}${round(notch, 0, tear - notch)}`];
  return `M${corner} 0H${w - corner}${round(corner, w, corner)}${right}V${h - corner}${round(corner, w - corner, h)}H${corner}${round(corner, 0, h - corner)}${left}V${corner}${round(corner, corner, 0)}Z`;
}

/** One lying on its side, as a phone's hand holds them: it tears from top to foot, `tear` along it. */
export function slipPath(w: number, h: number, corner: number, notch: number, tear: number | null): string {
  const [top, foot] = tear === null ? ["", ""] : [`H${tear - notch}${round(notch, tear + notch, 0)}`, `H${tear + notch}${round(notch, tear - notch, h)}`];
  return `M${corner} 0${top}H${w - corner}${round(corner, w, corner)}V${h - corner}${round(corner, w - corner, h)}${foot}H${corner}${round(corner, 0, h - corner)}V${corner}${round(corner, corner, 0)}Z`;
}

/** The same, its head burnt off: a ragged edge, the same for every one. */
export function burntPath(w: number, h: number, corner: number, deep: number): string {
  const n = Math.round(w / (deep * 0.87));
  const at = (i: number): number => {
    const x = Math.sin((i + 3) * 91.7) * 9301.13;
    return x - Math.floor(x);
  };
  const edge = Array.from({ length: n + 1 }, (_, i) => `L${((w * i) / n).toFixed(1)} ${(deep * (0.15 + 0.85 * at(i))).toFixed(1)}`).join("");
  return `M${w} ${h - corner}${round(corner, w - corner, h)}H${corner}${round(corner, 0, h - corner)}${edge}Z`;
}

/** The holes a ticket tears at, along a line `long` that stands `tear` across it: from side to side, or (`down`) from top to foot. */
export function holesPath(long: number, tear: number, notch: number, phone: boolean, down = false): string {
  const { apart, r } = phone ? HOLES.phone : HOLES.desk;
  const n = Math.floor((long - 2 * notch - 6) / apart);
  const from = (long - (n - 1) * apart) / 2;
  const at = (along: number): string => (down ? `${tear - r} ${along.toFixed(2)}` : `${(along - r).toFixed(2)} ${tear}`);
  return Array.from({ length: n }, (_, i) => `M${at(from + i * apart)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`).join("");
}

/** A bolt's head in a corner, its slot turned as the corner is. */
export function Bolt(props: { readonly x: number; readonly y: number; readonly r: number; readonly turn: number }) {
  const { r } = props;
  return (
    <g data-bolt="" transform={`translate(${props.x} ${props.y}) rotate(${props.turn})`}>
      <circle r={r} style={{ fill: "var(--game-ink-steel)", stroke: "var(--game-ink-plum-deep)", strokeWidth: r * 0.28 }} />
      <path d={`M${-r * 0.75} 0H${r * 0.75}`} style={{ stroke: "var(--game-ink-plum-deep)", strokeWidth: r * 0.3, strokeLinecap: "round" }} />
      <path d={`M${-r * 0.15} ${-r * 0.6}A${r * 0.62} ${r * 0.62} 0 0 1 ${r * 0.45} ${-r * 0.42}`} style={{ stroke: "var(--game-ink-white)", strokeWidth: r * 0.17, fill: "none", opacity: 0.8 }} />
    </g>
  );
}

/** The two wheels a stub stands on, for it is the carriage: on the rack's lip in the hand, on whatever a ticket lies on elsewhere. */
export function Wheels(props: { readonly w: number; readonly y: number; readonly r: number; readonly over?: boolean }) {
  const { w, y, r } = props;
  return (
    <g data-wheels="">
      {[0.2, 0.8].map((x) => (
        <g key={x} transform={`translate(${(w * x).toFixed(1)} ${y})`}>
          <circle r={r} style={{ fill: "var(--game-ink-steel)", stroke: "var(--game-ink-plum-deep)", strokeWidth: r * 0.26 }} />
          <circle r={r * 0.6} style={{ fill: "var(--game-ink-slate)", stroke: "var(--game-ink-plum-deep)", strokeWidth: r * 0.16 }} />
          <circle r={r * 0.2} style={{ fill: "var(--game-ink-steel)" }} />
        </g>
      ))}
    </g>
  );
}

/** What a half does outright: a sign and its number each, `was` the numbers before an upgrade (in its place, both are written). */
export function Outright(props: { readonly signs: readonly Sign[]; readonly was?: readonly Sign[] | undefined; readonly inPlace?: boolean }) {
  return (
    <span data-outright="" className="display">
      {props.signs.map((s, i) => {
        const was = props.was?.[i];
        const fresh = props.was !== undefined && was?.n !== s.n;
        return (
          <span key={i} data-sign={s.glyph}>
            <Glyph name={s.glyph} style={{ width: "0.86em", height: "0.86em" }} />
            {fresh && props.inPlace === true && was !== undefined && <><span className="card-was">{was.n}</span><span className="card-to">{"\u25b8"}</span></>}
            {s.n.includes("\u00d7") && <small>{s.n.split("\u00d7")[0]}{"\u00d7"}</small>}
            {fresh ? <mark className="card-new">{s.n.split("\u00d7").at(-1)}</mark> : s.n.split("\u00d7").at(-1)}
          </span>
        );
      })}
    </span>
  );
}

/** How long a card is pointed at before its whole words come, as a tooltip does. */
const WORDS_AFTER = 180;

export const RIM: Readonly<Record<string, string>> = { uncommon: "var(--game-rarity-uncommon)", rare: "var(--game-rarity-rare)" };

/** Signs for the sentences, in a hand too full for them: what a part gives, a sign and its number each. */
export function Signs(props: { readonly row: readonly CardMark[]; readonly px: number }) {
  return (
    <span data-card-marks="" className="display" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: props.px * 0.36, fontSize: props.px, lineHeight: 1 }}>
      {props.row.map((m, i) => (
        <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: props.px * 0.12 }}>
          {m.glyph !== undefined && <Glyph name={m.glyph} size={props.px * 0.8} />}
          {m.text}
        </span>
      ))}
    </span>
  );
}

/** What a card gives played, and coupled: the shell's rows, the second begun by the sign of coupling (shape.tsx `marksIn`), which the stub says itself. */
export function signRows(marks: readonly (readonly CardMark[])[], text?: string): readonly [readonly CardMark[], readonly CardMark[]] {
  const parts = text === undefined ? null : cardSides(text);
  if (parts !== null && parts.length === 2) return [slipMarks(parts[0]!.text, signRows(marks)[0]), slipMarks(parts[1]!.text, signRows(marks)[1])];
  const couples = (r: readonly CardMark[]): boolean => r[0]?.glyph === "couple" && r.length > 1;
  const more: readonly CardMark[] = [{ text: "…" }];
  return [marks.find((r) => !couples(r)) ?? more, marks.find(couples)?.slice(1) ?? more];
}

type Fit = { readonly words: number; readonly name: number; readonly lines: number; readonly tear: number | null; /** The halves whose words stand in a row beside their sign, two lines at most; the others run round it. */ readonly row?: string };
/** What a face was fitted to once, by all that decides it: a hand laid again, or a deck opened, measures nothing twice. */
const FITTED = new Map<string, Fit>();

/** A name's line, as a share of its size. */
const NAME_LINE = 0.95;
/** A name's sizes in the order tried: one line down to seven tenths of the largest, then two lines, set smaller so that they cover less of the painting. */
export function nameAt(holds: (px: number, lines: 1 | 2) => boolean, most: number, words: boolean): { readonly name: number; readonly lines: 1 | 2 } {
  const least = 9;
  for (let px = most; px >= most * (words ? 0.7 : 0.5); px -= 0.5) if (holds(px, 1)) return { name: px, lines: 1 };
  if (words) for (let px = most * 0.86; px >= least; px -= 0.5) if (holds(px, 2)) return { name: px, lines: 2 };
  for (let px = most * 0.5; px > least; px -= 0.5) if (holds(px, 1)) return { name: px, lines: 1 };
  return { name: least, lines: 2 };
}
/** The largest a face's name stands at, and the room it has beside its cost and its rarity's corner. */
export const nameMost = (cut: Cut, w: number, h: number, phone: boolean): number => cut.name + (phone ? (w >= 190 ? 2 : 0) : h >= 320 ? 4 : h >= 290 ? 3 : 0);
export const nameWide = (cut: Cut, w: number, rarity: string): number => w - cut.side - cut.disc - 6 - (RIM[rarity] === undefined ? cut.side : 16);

/** Sets each half's words in a row beside their sign where they are two lines there at most, else round it; says which. */
function beside(el: HTMLElement, px: number): string {
  return [...el.querySelectorAll<HTMLElement>("[data-look]")].filter((side) => {
    const words = side.querySelector<HTMLElement>("[data-rest]");
    if (words === null || side.querySelector("[data-outright]") === null) return false;
    side.dataset["look"] = "row";
    if (words.offsetHeight <= px * 1.17 * 2 + 2 && words.scrollWidth <= words.clientWidth + 1) return true;
    side.dataset["look"] = "round";
    return false;
  }).map((side) => side.dataset["side"]).join("");
}

export function TicketFace(props: CardDrawn): ReactNode {
  const { face, w, h, narrow } = props;
  const slots = useStore().skin.card;
  const phone = useForm() === "phone";
  const fonts = useFontsIn();
  const cut = cutOf(w, phone);
  const parts = cardSides(face.text);
  const one = parts === null || parts.length < 2;
  const burnt = face.id === "cinder";
  // At rest a card is looked at; pointed at or up it says its whole words.
  const [read, setRead] = useState(false);
  const resting = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const point = (on: boolean): void => {
    clearTimeout(resting.current);
    if (on) resting.current = setTimeout(() => setRead(true), WORDS_AFTER);
    else setRead(false);
  };
  const looks: readonly Look[] | null = narrow || parts === null || read || props.selected === true || props.zone === "peek" ? null : parts.map((s) => lookOf(s.text.trim().replace(/^Can't be played\. /, "")));
  const same = looks === null || one ? null : sameLost(looks[0]!, looks[1]!);
  const before = looks === null || face.was === undefined ? null : (cardSides(face.was.text)?.map((s) => lookOf(s.text.trim())) ?? null);
  const inHand = props.zone === "hand" && !phone;
  const foot = inHand ? FOOT : 0;
  const sizes = wordSizes(w, h, phone);
  const most = narrow && !phone ? Math.min(23, cut.name + 4) : nameMost(cut, w, h, phone);
  const inPlace = face.was?.inPlace === true;
  // A cost that is another, written in its place: the disc it had, small, and the one it has now.
  const dearer = inPlace && face.was!.cost !== face.cost;
  const room = narrow ? Math.min(w, props.inSight) - 6 : nameWide(cut, w, face.rarity) - (dearer ? cut.disc : 0);
  const key = [face.title, face.text, face.was?.text ?? "", inPlace ? face.was!.cost : "", w, h, narrow ? props.inSight : "", foot, fonts, phone, looks === null].join("|");
  const [fit, setFit] = useState<{ readonly key: string; readonly fit: Fit } | null>(null);
  const now = fit?.key === key ? fit.fit : (FITTED.get(key) ?? { words: sizes.read.at(-1)!, name: most * 0.8, lines: 2, tear: null });
  const name = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const had = FITTED.get(key);
    if (had !== undefined) {
      if (fit?.key !== key) setFit({ key, fit: had });
      return;
    }
    const el = text.current;
    if (el === null) return;
    const all = h - foot;
    const title = name.current;
    const holds = (px: number, lines: 1 | 2): boolean => {
      title!.style.fontSize = `${px}px`;
      title!.style.whiteSpace = lines === 2 ? "normal" : "nowrap";
      return title!.scrollWidth <= room + 0.5 && (lines === 1 || title!.offsetHeight <= px * (NAME_LINE * lines + 0.2));
    };
    const named = title === null ? { name: most, lines: 1 } : nameAt(holds, most, /[ -]/.test(face.title));
    let words = sizes.read.at(-1)!;
    let row = "";
    if (!narrow) {
      const high = (px: number): number => {
        el.style.fontSize = `${px}px`;
        row = beside(el, px);
        return el.scrollWidth <= w + 0.5 ? el.offsetHeight : Infinity;
      };
      const size = wordsAt(high, all, wordsMost(cut, all, named), sizes);
      words = size ?? sizes.under.at(-1)!;
      if (size === null || size < props.readAt) props.onCut?.();
      high(words);
    }
    const stub = el.querySelector<HTMLElement>('[data-side="1"]');
    const got: Fit = { words, ...named, row, tear: stub === null || el.offsetHeight === 0 ? null : Math.round(all - el.offsetHeight + stub.offsetTop) };
    if (fonts && el.offsetHeight > 0) FITTED.set(key, got);
    if (fit === null || fit.key !== key || JSON.stringify(fit.fit) !== JSON.stringify(got)) setFit({ key, fit: got });
  });
  const { corner, notch, disc, side } = cut;
  const tear = one ? null : now.tear;
  const deep = phone ? 7 : 14;
  const out = burnt ? burntPath(w, h, corner, deep) : ticketPath(w, h, corner, notch, tear);
  const holes = tear === null ? "" : holesPath(w, tear, notch, phone);
  const line = phone ? 1.6 : 2.6;
  const paint = burnt ? "ash" : (paintOf(face.id ?? null) ?? "bone");
  const no = !props.playable;
  const rows = narrow ? signRows(face.marks ?? [], face.text) : null;
  const signs = phone ? 15 : 25;
  const title = `${face.title}${face.upgraded ? "+" : ""}`;
  const cost = face.cost !== null && (
    <span className="card-cost display" {...(props.says === null ? {} : saysAttrs(props.says))} data-playable={no ? "false" : "true"} data-new={face.was !== undefined && face.was.cost !== face.cost ? "" : undefined} aria-label={`costs ${face.cost}${no ? ", cannot be played now" : ""}`} style={{ width: disc, height: disc, fontSize: disc * 0.62 }}>
      {face.cost}
      {no && <span data-cant-play="" aria-hidden="true" />}
    </span>
  );
  const costs = !dearer ? cost : (
    <span data-change="cost" style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
      <span className="card-was card-cost display" style={{ width: disc * 0.76, height: disc * 0.76, fontSize: disc * 0.46 }}>{face.was!.cost}</span>
      <span className="card-to" aria-label="now">{"\u25b8"}</span>
      {cost}
    </span>
  );
  const bolt = phone ? 5 : Math.max(5.5, corner * 0.88);
  const rarity = slots?.rarity === undefined ? <RarityCorner rarity={face.rarity} w={w} radius={0} words={!phone && !narrow} /> : slots.rarity(face);
  return (
    <span onPointerEnter={(e) => e.pointerType === "mouse" && point(true)} onPointerLeave={() => point(false)} data-ticket={one ? "one" : "two"} data-no={no ? "" : undefined} data-lit={props.selected ? "" : undefined} data-narrow={narrow ? "" : undefined} data-burnt={burnt ? "" : undefined} style={{ position: "absolute", inset: 0, display: "block", "--stock": `var(--game-stock-${paint})`, "--side": `${side}px` } as CSSProperties}>
      <svg width={w} height={h} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path data-glow="" d={out} style={{ fill: "none", stroke: "var(--game-ring)", strokeWidth: phone ? 7 : 11, strokeLinejoin: "round" }} />
        <path d={out} style={{ fill: "none", stroke: "var(--game-ink-plum-deep)", strokeWidth: phone ? 4.4 : 6.4, strokeLinejoin: "round" }} />
      </svg>
      <span style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", clipPath: `path(evenodd, "${out}${holes}")` }}>
        <span className="card-window" style={{ position: "relative", display: "block", flex: "1 1 0", minHeight: 0, overflow: "hidden", border: "none", borderRadius: 0 }}>
          {face.art !== null ? <Art artKey={face.art} w={Math.round(Math.max(w, h * 0.8))} h={Math.round(Math.max(w, h * 0.8) / 2)} fit="cover" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : face.glyph !== null && <Glyph name={face.glyph} size={Math.min(w * 0.4, 64)} />}
          <span data-shade="" aria-hidden="true" />
          {rarity}
          <span data-head="" style={{ position: "absolute", inset: 0, ...(narrow ? { width: Math.min(w, props.inSight) } : {}), display: "flex", ...(narrow ? { flexDirection: "column", justifyContent: "space-between", padding: `6px 3px 5px` } : { alignItems: "center", height: `min(100%, ${Math.max(disc, now.lines * now.name * NAME_LINE) + 2 * (phone ? 3 : 5)}px)`, gap: phone ? 4 : 6, paddingLeft: phone ? 5 : 7 }), ...(burnt ? { top: deep * 0.6 } : {}) }}>
            <span style={{ flex: "none", display: "inline-flex", ...(narrow ? { paddingLeft: 2 } : {}) }}>{costs}</span>
            {(!narrow || props.inSight >= 56) && (
              <span ref={name} data-card-name="true" className="display" style={{ minWidth: 0, maxWidth: room, fontSize: now.name, lineHeight: NAME_LINE, whiteSpace: now.lines > 1 ? "normal" : "nowrap", ...(narrow ? { alignSelf: "center", textAlign: "center", textWrap: "balance" } : {}) }}>
                {face.title}
                {face.upgraded && <span data-plus="true" style={{ fontSize: 0 }}>+</span>}
              </span>
            )}
          </span>
        </span>
        {rows === null ? (
          <div ref={text} className="card-text" data-words="rules" data-fit-text={now.words} style={{ position: "relative", flex: "none", fontSize: now.words }}>
            {looks !== null ? looks.map((look, i) => {
              const x = i === 1 && same !== null ? same : look;
              const pays = coupleCost(parts![i]!.name);
              return (
                <div key={i} data-side={one ? "one" : i} data-look={now.row?.includes(String(i)) === true ? "row" : "round"} data-pure={x.rest === "" || x.rest === "every foe" ? "" : undefined} aria-hidden="true">
                  {(x.signs.length > 0 || pays !== null) && (
                    <span data-lead="">
                      {pays !== null && <span className="card-cost display" data-couple-cost={pays}>{pays}</span>}
                      {x.signs.length > 0 && <Outright signs={x.signs} was={before?.[i]?.signs} inPlace={inPlace} />}
                    </span>
                  )}
                  {x.rest !== "" && <span data-rest=""><RulesText text={x.rest} size={now.words} tips={false} was={before?.[i]?.rest} inPlace={inPlace} /></span>}
                </div>
              );
            }) : parts === null ? <div data-side="one">{face.text.trim() !== "" && <RulesText text={face.text} size={now.words} tips={props.tips} was={face.was?.text} inPlace={inPlace} />}</div> : <RulesText text={face.text} size={now.words} tips={props.tips} was={face.was?.text} inPlace={inPlace} />}
          </div>
        ) : (
          <div ref={text} className="card-text" style={{ position: "relative", flex: "none", width: Math.min(w, props.inSight) }}>
            {!burnt && <div data-side="0"><Signs row={rows[0]} px={signs} /></div>}
            {!one && <div data-side="1"><Signs row={rows[1]} px={signs} /></div>}
          </div>
        )}
        {foot > 0 && <span data-foot="" style={{ flex: "none", height: foot, background: parts?.length === 1 ? "var(--ground)" : "var(--stub)" }} />}
        <svg width={w} height={h} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path data-rim="" d={out} style={{ fill: "none", stroke: RIM[face.rarity] ?? "var(--card-frame)", strokeWidth: line * 2 }} />
        </svg>
      </span>
      <svg width={w} height={h} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
        {tear !== null && <path data-tear={tear} d={holes} style={{ fill: "none", stroke: "none" }} />}
        {(!one || /couple/i.test(parts?.[0]?.name ?? "")) && <Wheels w={narrow ? Math.min(w, props.inSight) : w} y={inHand ? h - foot + 2 : h + (phone ? 1 : 2)} r={phone ? 5 : inHand ? 9 : 10} />}
        {face.upgraded && [[0, 0, 45], [w, 0, -45], [w, h, 45], [0, h, -45]].map(([x, y, turn], i) => <Bolt key={i} x={x! === 0 ? 1.5 : w - 1.5} y={y! === 0 ? 1.5 : h - 1.5} r={bolt} turn={turn!} />)}
      </svg>
      {face.also !== undefined && <CardAlso mark={face.also} left={phone ? 5 : 7} top={disc + (phone ? 6 : 10)} />}
      {face.pinned !== undefined && <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: Math.min(w, props.inSight), pointerEvents: "none" }}>{slots?.pinned?.(face.pinned, h)}</span>}
      <span className="sr-only">{narrow ? title : looks === null ? "" : face.text}</span>
    </span>
  );
}
