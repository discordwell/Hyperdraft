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
import { SOFT_HYPHEN, plusesOf } from "../../../packages/shell/src/ui/card/name.ts";
import { setCardFace } from "../../../packages/shell/src/ui/card/faces.ts";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import { EDGES, cardTop, standsAt } from "./hand-face.tsx";
import { Scuffed } from "./scuffed.tsx";
import { CardSigns, TakeMarks, pinnedOf } from "./signs.tsx";
import { oneLine } from "./stickers.ts";

/**
 * The sizes its name, its signs and what it takes are tried at, the largest first. `strip`: how high its name's strip is,
 * and `gives` the room its signs have under that, on a card `h` high in its form: the same on every card of a hand,
 * whatever it says, so that their names stand on one line (the owner, 2026-12-23: "Names jump in the hand").
 */
const FORM = {
  desk: { name: [18, 17, 16, 15, 14, 13, 12], signs: [22, 20, 18, 16, 14], disc: 28, takes: [18, 16, 14], strip: 46, gives: () => 62 },
  phone: { name: [14, 13, 12, 11, 10], signs: [18, 16, 14, 13], disc: 22, takes: [15, 13, 11], strip: 34, gives: (h: number) => Math.round(h * 0.28) },
} as const;
/** Its name, what it takes and what it gives where not even the smallest of those fits, set close. */
const CLOSE = { name: [9, 8], takes: [11, 10, 9], signs: [12, 11, 10] } as const;
/** Between two of its signs, and between their rows. */
const GAP = "2px .4em";
const LINE = 1.08;
/** What is kept free at each side of its words, and of one with hardly any room for them. */
const SIDE = 4, NARROW = { under: 40, side: 2 } as const;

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
  const sight = Math.min(w, props.inSight), side = sight < NARROW.under ? NARROW.side : SIDE;
  // Its face begins inside its edge, further in on one that is fixed (stickers.ts `FACE`): what is to be seen of its name and its signs is that much less.
  const inset = w * (f.upgraded ? 0.044 : 0.02), seen = Math.min(sight - inset, w - 2 * inset), room = Math.max(0, seen - 2 * side);
  const id = `${f.title}|${f.upgraded}|${sight}|${h}`;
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
  const line = { strip: at.strip, words: at.gives(h) }, picture = h - line.strip - line.words - EDGES * w;
  // Fitted on the drawn card, before it is painted: what it takes, its name and what it gives, each as large as its own room holds.
  useLayoutEffect(() => {
    const [n, g, q] = [name.current, gives.current, price.current];
    if (n === null || g === null || n.offsetHeight === 0) return;
    if (q !== null) {
      const marks = [...q.querySelectorAll<HTMLElement>("[data-takes]")];
      const holds = (px: number): boolean => {
        q.style.fontSize = `${px}px`;
        return q.offsetHeight < picture && marks.every((m) => m.offsetWidth <= sight - side);
      };
      delete q.dataset["close"];
      if (!at.takes.some(holds)) {
        q.dataset["close"] = "";
        CLOSE.takes.some(holds);
      }
    }
    const named = (px: number): boolean => {
      n.style.fontSize = `${px}px`;
      return n.scrollWidth <= Math.ceil(room) && n.offsetHeight <= at.strip;
    };
    if (!at.name.some(named)) {
      if (!broken) return setBreaks({ id, on: true });
      CLOSE.name.some(named);
    }
    const signs = g.firstElementChild as HTMLElement | null;
    if (signs === null) return;
    const given = (gap: string, air: number) => (px: number): boolean => {
      signs.style.gap = gap;
      g.style.fontSize = `${px}px`;
      return signs.offsetHeight + air <= g.clientHeight && g.scrollWidth <= Math.ceil(seen);
    };
    // Where there is no room for all its signs, the last are left out: what it lays and adds stands first.
    const each = [...signs.children] as HTMLElement[];
    for (let n = each.length; n > 0; n--) {
      each.forEach((m, i) => (m.style.display = i < n ? "inline-flex" : "none"));
      if (at.signs.some(given(GAP, 4)) || CLOSE.signs.some(given("1px 2px", 1))) break;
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
      onPointerDown={props.onPointerDown}
      {...oneLine(line, { position: "relative", width: w, height: h, color: "var(--on-card)", ...(props.onPointerDown === undefined ? {} : { touchAction: "none" }), ...props.style, ...(flying ? { visibility: "hidden" } : {}) })}
    >
      {/* The sheet lays the card's shadow on its first drawing. */}
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }} aria-hidden="true" />
      <div style={{ position: "absolute", inset: 3, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div className="card-window" style={{ position: "relative", overflow: "hidden" }}>
          {f.art !== null ? <Art artKey={f.art} w={Math.max(w, h)} h={Math.round(Math.max(w, h) / 2)} /> : f.glyph !== null && <Glyph name={f.glyph} size={Math.min(40, room)} />}
          {cost}
        </div>
        <div className="card-bar" style={{ width: seen, ...BAR }}>
          <span ref={name} data-card-name="true" className="display" style={{ display: "block", width: room, fontSize: at.name[0], lineHeight: LINE, letterSpacing: sight < 80 ? "-0.02em" : 0, textAlign: "center", textWrap: "balance", hyphens: "manual" }}>
            <TitleWords title={broken ? halved(f.title) : f.title} step={{ px: 12, wrap: true, ...(broken ? { syllables: true } : {}) }} plus={plusesOf(f)} />
          </span>
        </div>
        <div ref={gives} data-card-marks="" aria-hidden="true" className="display" style={{ order: 2, width: seen, background: "var(--card)", display: "grid", placeItems: "center", overflow: "hidden", lineHeight: 1 }}>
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
const BAR: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center" };
