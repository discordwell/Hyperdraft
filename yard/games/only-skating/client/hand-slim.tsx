// A card of her hand where its place is too narrow for its words: the same sticker, its picture first, the wheel of its
// cost on that and beside it what else it takes, its name whole on black, and on the cream what it gives as signs. All of it
// stands in the part the next card leaves in sight, its picture's middle too, which has all that its name and those signs leave. Its words are not begun there: they are read whole on the card once it is looked at.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { CardMark } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { CardProps } from "../../../packages/shell/src/ui/card/Card.tsx";
import { IDLE, TitleWords, useFlying } from "../../../packages/shell/src/ui/card/Card.tsx";
import { SOFT_HYPHEN, plusesOf } from "../../../packages/shell/src/ui/card/name.ts";
import { setCardFace } from "../../../packages/shell/src/ui/card/faces.ts";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import { growths } from "../../../packages/shell/src/ui/largest.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { EDGES, cardTop, standsAt } from "./hand-face.tsx";
import { cardMiddle } from "./middles.ts";
import { Scuffed } from "./scuffed.tsx";
import { CardSigns, TakeMarks, pinnedOf } from "./signs.tsx";
import { oneLine } from "./stickers.ts";

/**
 * The sizes its name, its signs and what it takes are tried at, the largest first. `strip`: how high its name's strip is at
 * the most, and `gives` the most room its signs have under that, on a card `h` high in its form. Of these it takes so many
 * whole lines as its own have, with `air` round them, and its picture has the rest (the owner's sheet, 2026-12-24).
 * `leaves`: how high a picture holds the wheel of its cost and, over that, what it brings to the multiplier (brings.tsx).
 */
const FORM = {
  desk: { name: [18, 17, 16, 15, 14, 13, 12], signs: [22, 20, 18, 16, 14], disc: 28, leaves: 52, takes: [18, 16, 14], strip: 46, gives: () => 62, air: { name: 8, signs: 12 } },
  phone: { name: [14, 13, 12, 11, 10], signs: [18, 16, 14, 13], disc: 22, leaves: 42, takes: [15, 13, 11], strip: 34, gives: (h: number) => Math.round(h * 0.28), air: { name: 5, signs: 9 } },
} as const;
/** The same with TEXT at so many times the normal: larger ones are tried before those, in as much more room, which its picture gives. */
function formAt(form: keyof typeof FORM, text: number) {
  const at = FORM[form], up = (sizes: readonly number[]): readonly number[] => (text === 1 ? sizes : [...new Set([...sizes.map((n) => Math.round(n * text)), ...sizes])].sort((a, b) => b - a));
  return { ...at, name: up(at.name), signs: up(at.signs), takes: up(at.takes), strip: Math.round(at.strip * text), gives: (h: number) => Math.round(at.gives(h) * text) };
}
/** Its name, what it takes and what it gives where not even the smallest of those fits, set close. */
const CLOSE = { name: [9, 8], takes: [11, 10, 9], signs: [12, 11, 10] } as const;
/** Between two of its signs, and between their rows; and how high one is, in shares of its size. */
const GAP = "2px .4em", ROWS = 2, SIGN = 1.05;
const LINE = 1.08;
/** The most its picture is high, in shares of what is in sight of its width: higher, it shows less than two fifths of a picture twice as wide as high, and half of a trick. */
const STANDS = 1.25;
/** What is kept free at each side of its words, and of one with hardly any room for them. */
const SIDE = 4, NARROW = { under: 40, side: 2 } as const;

/** A name made of two words breaks between them, sooner than where the shell finds a syllable ("Noseg-rind", and "Boardslide" nowhere). */
const HALVES = /(\p{L}{3,})(ball|boat|bone|down|fish|flip|less|grind|lash|mare|mill|plant|rail|ride|side|slide|spin|time)(?!\p{L})/giu;
export const halved = (title: string): string => title.replace(HALVES, `$1${SOFT_HYPHEN}$2`);
/** And none leaves one letter alone under its hyphen ("Five-" over "O"). */
const joined = (title: string): string => title.replace(/-(?=\p{L}(?!\p{L}))/gu, "-\u2060");

/**
 * Where a card's picture lies on one `w` wide with `seen` of that in sight from its left: its middle (middles.ts) is that
 * of what is in sight, and what the next card covers is the picture's still. A share of what is cut off is one of it all, less its own of what is covered.
 */
export function middleIn(art: string, w: number, seen: number): string {
  const [across, down] = cardMiddle(art);
  return `max(100%, calc(${Math.round(across * 100)}% - ${Math.round(across * (w - seen))}px)) ${Math.round(down * 100)}%`;
}

/** `counts`: how much of itself it counts for, where that is less than the whole (scuffed.tsx). */
type Slim = CardProps & { readonly inSight: number; readonly counts?: number | undefined };

/** One of a desk's hand: as high as the others of its cost stand, on the place's foot, and straight, so what the next one covers of each is the same. */
export function HandSlim(props: Slim) {
  return <SlimFace {...props} h={standsAt(props.h, props.face.cost)} style={{ flex: "none", top: cardTop(props.h, props.face.cost), "--askew": "0deg" } as CSSProperties} />;
}

export function SlimFace(props: Slim) {
  const { face: f, w, h } = props;
  const text = useTextFactor(), form = useForm(), at = formAt(form, text);
  const flying = useFlying(f.uid);
  const fonts = useFontsIn();
  const sight = Math.min(w, props.inSight), side = sight < NARROW.under ? NARROW.side : SIDE;
  // Its face begins inside its edge, further in on one that is fixed (stickers.ts `FACE`): what is to be seen of its name and its signs is that much less.
  const inset = w * (f.upgraded ? 0.044 : 0.02), seen = Math.min(sight - inset, w - 2 * inset), room = Math.max(0, seen - 2 * side);
  const id = `${f.title}|${f.upgraded}|${sight}|${h}|${text}`;
  /** Whether a word of its name is wider than its line at every size, and is broken at a syllable. */
  const [breaks, setBreaks] = useState({ id, on: false });
  const broken = breaks.id === id && breaks.on;
  const el = useRef<HTMLDivElement>(null), name = useRef<HTMLSpanElement>(null), gives = useRef<HTMLDivElement>(null), price = useRef<HTMLSpanElement>(null);
  const rows = (f.marks ?? (f.glyph === null ? [] : [[{ glyph: f.glyph }]])) as readonly (readonly CardMark[])[];
  const { takes } = pinnedOf(f.pinned ?? "");
  const says = props.says === null || props.says === undefined ? {} : saysAttrs(props.says);
  useLayoutEffect(() => {
    if (el.current !== null) setCardFace(el.current, f);
  });
  const line = { strip: at.strip, words: at.gives(h) };
  // Fitted on the drawn card, before it is painted: its name and what it gives, each as large as the most room it may have holds, and what it takes, on the picture they leave.
  useLayoutEffect(() => {
    const [card, n, g, q] = [el.current, name.current, gives.current, price.current];
    if (card === null || n === null || g === null || n.offsetHeight === 0) return;
    /** Its name and its signs with TEXT at so many times the normal, and how high a picture they leave; null where its name is to be broken first. */
    const fit = (at: ReturnType<typeof formAt>): number | null => {
      let px = 0;
      const most = at.gives(h);
      const named = (size: number): boolean => {
        n.style.fontSize = `${(px = size)}px`;
        return n.scrollWidth <= Math.ceil(room) && n.offsetHeight <= at.strip;
      };
      if (!at.name.some(named)) {
        if (!broken) return null;
        CLOSE.name.some(named);
      }
      const strip = Math.min(at.strip, Math.round(Math.max(1, Math.round(n.offsetHeight / (px * LINE))) * at.name[0]! * LINE + at.air.name));
      const signs = g.firstElementChild as HTMLElement | null;
      let lines = 1;
      if (signs !== null) {
        const given = (gap: string, air: number) => (size: number): boolean => {
          signs.style.gap = gap;
          g.style.fontSize = `${(px = size)}px`;
          return signs.offsetHeight + air <= most - (f.upgraded ? 0.024 * w : 0) && g.scrollWidth <= Math.ceil(seen);
        };
        // Where there is no room for all its signs, the last are left out: what it lays and adds stands first.
        const each = [...signs.children] as HTMLElement[];
        for (let n = each.length; n > 0; n--) {
          each.forEach((m, i) => (m.style.display = i < n ? "inline-flex" : "none"));
          if (at.signs.some(given(GAP, 4)) || CLOSE.signs.some(given("1px 2px", 1))) break;
        }
        lines = Math.max(1, Math.round(signs.offsetHeight / (px * SIGN + ROWS)));
      }
      const least = Math.min(most, Math.round(lines * (at.signs[0]! * SIGN + ROWS) + at.air.signs));
      const words = Math.min(most, Math.max(least, Math.round(h - strip - EDGES * w - seen * STANDS)));
      card.style.setProperty("--own-strip", `${strip}px`);
      card.style.setProperty("--own", `${words}px`);
      return h - strip - words - EDGES * w;
    };
    // As large as TEXT asks, or as much less as leaves room for the wheel under what the card brings. Regression (a hand of
    // ten on a phone, 2026-12-25): at the largest TEXT that lay on the wheel, and nobody could read what the card costs.
    let picture = 0;
    for (const k of growths(text)) {
      const left = fit(formAt(form, k));
      if (left === null) return setBreaks({ id, on: true });
      if ((picture = left) >= at.leaves) break;
    }
    if (q === null) return;
    const marks = [...q.querySelectorAll<HTMLElement>("[data-takes]")];
    const holds = (size: number): boolean => {
      q.style.fontSize = `${size}px`;
      return q.offsetHeight < picture && marks.every((m) => m.offsetWidth <= sight - side);
    };
    delete q.dataset["close"];
    if (!at.takes.some(holds)) {
      q.dataset["close"] = "";
      CLOSE.takes.some(holds);
    }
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
      data-flying={flying ? "" : undefined}
      onPointerDown={props.onPointerDown}
      {...oneLine(line, { position: "relative", width: w, height: h, color: "var(--on-card)", ...(props.onPointerDown === undefined ? {} : { touchAction: "none" }), ...props.style, ...(flying ? { visibility: "hidden" } : {}) })}
    >
      {/* The sheet lays the card's shadow on its first drawing. */}
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }} aria-hidden="true" />
      <div style={{ position: "absolute", inset: 3, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div className="card-window" style={{ position: "relative", overflow: "hidden" }}>
          {f.art !== null ? <Art artKey={f.art} w={Math.max(w, h)} h={Math.round(Math.max(w, h) / 2)} style={{ objectPosition: middleIn(f.art, w, Math.min(w, sight)) }} /> : f.glyph !== null && <Glyph name={f.glyph} size={Math.min(40, room)} />}
          {cost}
        </div>
        <div className="card-bar" style={{ width: seen, ...BAR }}>
          <span ref={name} data-card-name="true" className="display" style={{ display: "block", width: room, fontSize: at.name[0], lineHeight: LINE, letterSpacing: sight < 80 ? "-0.02em" : 0, textAlign: "center", textWrap: "balance", hyphens: "manual" }}>
            <TitleWords title={joined(broken ? halved(f.title) : f.title)} step={{ px: 12, wrap: true, ...(broken ? { syllables: true } : {}) }} plus={plusesOf(f)} />
          </span>
        </div>
        <div ref={gives} data-card-marks="" aria-hidden="true" className="display" style={{ order: 2, width: seen, background: "var(--card)", display: "grid", placeItems: "center", overflow: "hidden", lineHeight: 1 }}>
          {rows.length > 0 && (
            <span style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: GAP, maxWidth: room }}>
              {rows.flat().map((m, i) => (
                <span key={i} {...(m.text?.startsWith("+") === true ? { "data-adds": "" } : {})} {...(m.faint === true ? { "data-idle": "" } : {})} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(m.faint === true ? { opacity: IDLE } : {}) }}>
                  {m.glyph !== undefined && <Glyph name={m.glyph} size={18} style={{ width: `${SIGN}em`, height: `${SIGN}em` }} />}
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
const BAR: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center" };
