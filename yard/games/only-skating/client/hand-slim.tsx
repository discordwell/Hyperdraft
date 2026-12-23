// A card of her hand where its place is too narrow for its words: the same sticker, its picture first, the wheel of its
// cost on that and beside it what else it takes, its name whole on black, and on the cream what it gives as signs. All of it
// stands in the part the next card leaves in sight. Its words are not begun there: they are read whole on the card once it is looked at.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { CardMark } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { CardProps } from "../../../packages/shell/src/ui/card/Card.tsx";
import { TitleWords, useFlying } from "../../../packages/shell/src/ui/card/Card.tsx";
import { SOFT_HYPHEN } from "../../../packages/shell/src/ui/card/name.ts";
import { setCardFace } from "../../../packages/shell/src/ui/card/faces.ts";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import { cardTop, standsAt } from "./hand-face.tsx";
import { Scuffed } from "./scuffed.tsx";
import { CardSigns, TakeMarks, pinnedOf } from "./signs.tsx";

/** The sizes its name, its signs and what it takes are tried at, the largest first, and how much of it is picture. */
const FORM = {
  desk: { name: [18, 17, 16, 15, 14, 13, 12], signs: [22, 20, 18, 16], disc: 28, takes: [18, 16, 14] },
  phone: { name: [14, 13, 12, 11, 10], signs: [18, 16, 14, 13], disc: 22, takes: [15, 13, 11] },
} as const;
const PICTURE = [0.5, 0.44, 0.38, 0.32, 0.26] as const;
/** What it takes and what it gives where not even the smallest of those fits, set close. */
const CLOSE = { takes: [11, 10, 9], signs: [11, 10] } as const;
/** Between two of its signs, and between their rows. */
const GAP = "2px .4em";
const LINE = 1.08;
/** What is kept free at each side of its words, and of one with hardly any room for them. */
const SIDE = 4, NARROW = { under: 40, side: 2 } as const;
/** One this narrow for its height has its name on three lines sooner than smaller on two. */
const LINES = 3;

/** A name made of two words breaks between them, sooner than where the shell finds a syllable ("Noseg-rind", and "Boardslide" nowhere). */
const HALVES = /(\p{L}{3,})(ball|boat|bone|down|fish|flip|less|grind|lash|mare|mill|plant|rail|ride|side|slide|spin|time)(?!\p{L})/giu;
export const halved = (title: string): string => title.replace(HALVES, `$1${SOFT_HYPHEN}$2`);

/** `counts`: how much of itself it counts for, where that is less than the whole (scuffed.tsx). */
type Slim = CardProps & { readonly inSight: number; readonly counts?: number | undefined };

/** One of a desk's hand: as high as the others of its cost stand, on the place's foot, and straight, so what the next one covers of each is the same. */
export function HandSlim(props: Slim) {
  return <SlimFace {...props} h={standsAt(props.h, props.face.cost)} style={{ flex: "none", top: cardTop(props.h, props.face.cost), "--askew": "0deg" } as CSSProperties} />;
}

export function SlimFace(props: Slim) {
  const { face: f, w, h } = props;
  const form = useForm() === "phone" ? "phone" : "desk", at = FORM[form];
  const flying = useFlying(f.uid);
  const fonts = useFontsIn();
  const sight = Math.min(w, props.inSight), side = sight < NARROW.under ? NARROW.side : SIDE, room = Math.max(0, sight - 2 * side);
  const id = `${f.title}|${f.upgraded}|${sight}|${h}`;
  /** Whether a word of its name is wider than its line at every size, and is broken at a syllable. */
  const [breaks, setBreaks] = useState({ id, on: false });
  const broken = breaks.id === id && breaks.on;
  const el = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), name = useRef<HTMLSpanElement>(null), pic = useRef<HTMLDivElement>(null), gives = useRef<HTMLDivElement>(null), price = useRef<HTMLSpanElement>(null);
  const rows = (f.marks ?? (f.glyph === null ? [] : [[{ glyph: f.glyph }]])) as readonly (readonly CardMark[])[];
  const { takes } = pinnedOf(f.pinned ?? "");
  const says = props.says === null || props.says === undefined ? {} : saysAttrs(props.says);
  useLayoutEffect(() => {
    if (el.current !== null) setCardFace(el.current, f);
  });
  // Fitted on the drawn card, before it is painted: what it takes first, which is always said; then its name; then as much
  // picture as leaves its signs whole and holds its price, with its name a step smaller where that is what it needs.
  useLayoutEffect(() => {
    const [n, b, p, g, q] = [name.current, bar.current, pic.current, gives.current, price.current];
    if (n === null || b === null || p === null || g === null || n.offsetHeight === 0) return;
    let paid = 0;
    if (q !== null) {
      const marks = [...q.querySelectorAll<HTMLElement>("[data-takes]")];
      const holds = (px: number): boolean => {
        q.style.fontSize = `${px}px`;
        return marks.every((m) => m.offsetWidth <= sight - side);
      };
      delete q.dataset["close"];
      if (!at.takes.some(holds)) {
        q.dataset["close"] = "";
        CLOSE.takes.some(holds);
      }
      paid = q.offsetHeight + 2;
    }
    const named = (px: number): boolean => {
      n.style.fontSize = `${px}px`;
      return n.scrollWidth <= Math.ceil(room) && n.offsetHeight <= Math.ceil(px * LINE * LINES) + 1;
    };
    const first = at.name.findIndex(named);
    if (first < 0 && !broken) return setBreaks({ id, on: true });
    const inside = p.parentElement!.clientHeight, sizes = first < 0 ? at.name.slice(-1) : at.name.slice(first);
    for (const [signs, gap] of [[at.signs, GAP], [CLOSE.signs, "1px 2px"]] as const) {
      if (g.firstElementChild !== null) (g.firstElementChild as HTMLElement).style.gap = gap;
      for (const size of sizes) {
        named(size);
        const free = inside - b.offsetHeight;
        for (const share of PICTURE)
          for (const px of signs) {
            g.style.fontSize = `${px}px`;
            const high = Math.max(paid, Math.round(h * share));
            if (g.firstElementChild === null ? free >= high : free - high >= (g.firstElementChild as HTMLElement).offsetHeight + (signs === at.signs ? 4 : 1) && g.scrollWidth <= Math.ceil(sight)) {
              p.style.height = `${high}px`;
              g.style.visibility = "";
              return;
            }
          }
      }
    }
    // No room for its signs whole: they are not there.
    p.style.height = `${Math.max(0, inside - b.offsetHeight)}px`;
    g.style.visibility = "hidden";
  }, [id, broken, fonts, JSON.stringify([rows, takes])]);
  // The price: the wheel, and what else it takes beside it, or over it where what is in sight of the card holds no more.
  const cost = f.cost === null && takes.length === 0 ? null : (
    <span ref={price} style={{ position: "absolute", left: side - 1, bottom: 1, maxWidth: sight - side, fontSize: at.takes[0], display: "flex", flexWrap: "wrap-reverse", alignItems: "center", gap: 2 }}>
      {f.cost !== null && (
        <span className="card-cost display" {...says} data-playable={props.playable === false ? "false" : "true"} aria-label={`costs ${f.cost}${props.playable === false ? ", cannot be played now" : ""}`} style={{ width: at.disc, height: at.disc, fontSize: Math.round(at.disc * 0.76) }}>
          {f.cost}
        </span>
      )}
      <TakeMarks takes={takes} />
    </span>
  );
  const card = (
    <div
      ref={el}
      className="card"
      data-card={f.title}
      data-card-uid={f.uid}
      data-card-zone={props.zone}
      data-card-kind={f.kind}
      data-slim=""
      data-thing={f.id === undefined ? undefined : `c:${f.id}`}
      data-rarity={f.rarity}
      data-upgraded={f.upgraded ? "true" : undefined}
      data-tier={f.tier}
      data-selected={props.selected === true ? "true" : undefined}
      onPointerDown={props.onPointerDown}
      style={{ position: "relative", width: w, height: h, color: "var(--on-card)", ...(props.onPointerDown === undefined ? {} : { touchAction: "none" }), ...props.style, ...(flying ? { visibility: "hidden" } : {}) }}
    >
      {/* The sheet lays the card's shadow on its first drawing. */}
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }} aria-hidden="true" />
      <div style={{ position: "absolute", inset: 3, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div ref={pic} className="card-window" style={{ position: "relative", flex: "none", height: Math.round(h * PICTURE[0]), overflow: "hidden" }}>
          {f.art !== null ? <Art artKey={f.art} w={Math.max(w, h)} h={Math.round(Math.max(w, h) / 2)} /> : f.glyph !== null && <Glyph name={f.glyph} size={Math.min(40, room)} />}
          {cost}
        </div>
        <div ref={bar} className="card-bar" style={{ flex: "none", width: sight, boxSizing: "border-box", ...BAR }}>
          <span ref={name} data-card-name="true" className="display" style={{ display: "block", width: room, fontSize: at.name[0], lineHeight: LINE, letterSpacing: sight < 80 ? "-0.02em" : 0, textAlign: "center", textWrap: "balance", hyphens: "manual" }}>
            <TitleWords title={broken ? halved(f.title) : f.title} step={{ px: 12, wrap: true, ...(broken ? { syllables: true } : {}) }} plus={f.upgraded} />
          </span>
        </div>
        <div ref={gives} data-card-marks="" aria-hidden="true" className="display" style={{ order: 2, flex: 1, minHeight: 0, width: sight, background: "var(--card)", display: "grid", placeItems: "center", overflow: "hidden", lineHeight: 1 }}>
          {rows.length > 0 && (
            <span style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: GAP, maxWidth: room }}>
              {rows.flat().map((m, i) => (
                <span key={i} {...(m.text?.startsWith("+") === true ? { "data-adds": "" } : {})} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                  {m.glyph !== undefined && <Glyph name={m.glyph} size={18} style={{ width: "1.05em", height: "1.05em" }} />}
                  {m.text}
                </span>
              ))}
            </span>
          )}
        </div>
      </div>
      {f.pinned !== undefined && <CardSigns pinned={f.pinned} h={h} cutOnly />}
    </div>
  );
  return <Scuffed counts={props.counts} uid={f.uid}>{card}</Scuffed>;
}
/** Its name's strip: the sheet gives it its black, and the room round the words is the face's own here. */
const BAR: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", minHeight: 20 };
