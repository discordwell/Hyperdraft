// A part as it is read before it is hers. What she grows is a piece of skin with an organ in it; what she takes is a
// plate cut off a ship; what she set out with is a paper from the locker. The picture is large, the grip is the one number.

import type { CSSProperties, ReactNode } from "react";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CardOffer, Family } from "../rules/types.ts";
import { partPicture } from "./art.ts";
import type { PartFace } from "./face.ts";
import { faceOf } from "./face.ts";
import { aside, letters, lies } from "./fit.ts";
import { Hand, Mark } from "./marks.tsx";
import { plated, skinned } from "./shapes.ts";

/** A card's height for its width. */
export const TALL = 1.42;

const outline = (family: Family, id: string, w: number, h: number): string => (family === "taken" ? plated(id, w, h) : skinned(id, w, h, family === "start" ? 0.55 : 1));

/** A picture on a card: its address, null until it is there, and how much of the card it fills from the left and the top. */
export type Pic = { readonly url: string | null; readonly w: number; readonly h: number; /** No words stand on the card: it does not fade. */ readonly whole?: boolean };
/**
 * The outline a card's words stand on, in its family's stuff, and its picture, which runs to the card's own edge and fades
 * where the words begin.
 */
export function Hide({ family, id, w, h, pic }: { readonly family: Family; readonly id: string; readonly w: number; readonly h: number; readonly pic?: Pic }) {
  const d = useMemo(() => outline(family, id, w, h), [family, id, w, h]);
  const key = useId();
  const aside = pic !== undefined && pic.h >= h;
  return (
    <svg className="hf-hide" data-family={family} viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <path className="fill" d={d} />
      {pic !== undefined && (
        <>
          <defs>
            <clipPath id={`${key}c`}><path d={d} /></clipPath>
            <linearGradient id={`${key}g`} x2={aside ? 1 : 0} y2={aside ? 0 : 1}><stop offset=".78" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
            <mask id={`${key}m`}><rect width={pic.w} height={pic.h} fill={`url(#${key}g)`} /></mask>
          </defs>
          {/* The dark that is behind every picture stands there until the picture does. */}
          <g clipPath={`url(#${key}c)`} className="hf-pic"><g mask={pic.whole === true ? undefined : `url(#${key}m)`}><rect width={pic.w} height={pic.h} fill="#22383f" />{pic.url !== null && <image href={pic.url} width={pic.w} height={pic.h} preserveAspectRatio="xMidYMid slice" />}</g></g>
        </>
      )}
      <path className="rim" d={d} />
    </svg>
  );
}

/** What a part does, its changed words marked. */
export const Does = ({ face }: { readonly face: PartFace }) => <>{face.spans.map((s, i) => (s.changed ? <em key={i}>{s.text}</em> : <span key={i}>{s.text}</span>))}</>;

/** Its grip, how strong and for how many turns, and a second hand when it takes two places. */
export function Grip({ face, size }: { readonly face: PartFace; readonly size: number }) {
  return (
    <span className="hf-grip-of" data-changed={face.gripChanged} style={{ fontSize: size }} aria-label={`grip ${face.grip}, ${face.places} ${face.places === 1 ? "place" : "places"}`}>
      <b>{face.grip}</b>{face.places > 1 && <span>{Array.from({ length: face.places }, (_, i) => <Hand key={i} size={size * 0.5} />)}</span>}
    </span>
  );
}
const Name = ({ face, times = 1 }: { readonly face: PartFace; readonly times?: number }) => <b className="hf-card-name">{face.name}{times > 1 && <Times n={times} />}{face.way !== null && <i>{face.way}</i>}</b>;
/** So many of the same. */
const Times = ({ n }: { readonly n: number }) => <span className="hf-times"> &times;{n}</span>;

/** A whole card. */
export function PartCard({ card, w, foot, tall = TALL, wide = false, size: asked, times = 1 }: { readonly card: CardOffer; readonly w: number; readonly foot?: ReactNode; readonly tall?: number; /** It lies on its side: the picture left, the words beside it. */ readonly wide?: boolean; /** Its letters, where they have been reckoned (`fit.ts`). */ readonly size?: number; /** It stands for so many of the same. */ readonly times?: number }) {
  const face = faceOf(card);
  const url = partPicture(card);
  const h = Math.round(w * tall);
  const long = face.text.length;
  // The words take what they need and the picture has the rest. They are measured before the card is seen, and again when
  // the letters have come.
  const at = useRef<HTMLSpanElement>(null);
  const [words, setWords] = useState(h * 0.4);
  useLayoutEffect(() => {
    let live = true;
    const measure = (): void => { const last = at.current?.lastElementChild; if (live && last instanceof HTMLElement) setWords(last.offsetTop + last.offsetHeight); };
    measure();
    void document.fonts.ready.then(measure);
    return () => { live = false; };
  }, [card.id, card.way, w, h]);
  if (wide) {
    const pic = aside(w);
    const size = asked ?? (letters(face, w, h, 9, Math.max(w < 200 ? 10 : 14, Math.min(h * (long > 90 ? 0.098 : 0.112), w * 0.058, 16))) || 9);
    return (
      <span className="hf-card hf-wide" data-family={face.family} data-card={card.id} data-rarity={face.rarity} style={{ width: w, height: h, fontSize: size }}>
        <Hide family={face.family} id={card.id} w={w} h={h} pic={{ url, w: w * pic, h }} />
        <Grip face={face} size={Math.min(h * 0.27, w * 0.13)} />
        <span className="hf-words" style={{ left: `${pic * 100}%` }}><Name face={face} times={times} /><span><Does face={face} /></span>{foot}</span>
      </span>
    );
  }
  const size = asked ?? (letters(face, w, h, 9, Math.max(w < 170 ? 9 : 14, w * (long > 120 ? 0.069 : long > 80 ? 0.076 : 0.084))) || 9);
  const pic = Math.max(0.24, Math.min(0.62, 1 - (words + size * 0.7) / h - 0.1));
  return (
    <span className="hf-card" data-family={face.family} data-card={card.id} data-rarity={face.rarity} style={{ width: w, height: h, fontSize: size, "--w": `${w}px` } as CSSProperties}>
      <Hide family={face.family} id={card.id} w={w} h={h} pic={{ url, w, h: h * (pic + 0.05) }} />
      <Grip face={face} size={w * 0.23} />
      <span ref={at} className="hf-words" style={{ top: h * (pic + 0.045) }}>
        <Name face={face} times={times} />
        <Grain rarity={face.rarity} />
        <span><Does face={face} /></span>
        {foot}
      </span>
    </span>
  );
}

/** How rare: one grain, two or three. */
export const Grain = ({ rarity }: { readonly rarity: string }) => <i className="hf-grain" data-rarity={rarity}>{Array.from({ length: { common: 1, uncommon: 2, rare: 3 }[rarity] ?? 0 }, (_, i) => <i key={i} />)}</i>;

/** A part smaller still, among many: its picture, and its whole name under it on whatever it lies on. */
export function PartStamp({ card, w, h, size }: { readonly card: CardOffer; readonly w: number; readonly h: number; /** Its name's letters. */ readonly size: number }) {
  const face = faceOf(card);
  return (
    <span className="hf-stamp" style={{ width: w, fontSize: size }}>
      <span className="hf-card" data-family={face.family} data-card={card.id} style={{ width: w, height: h }}>
        <Hide family={face.family} id={card.id} w={w} h={h} pic={{ url: partPicture(card), w, h, whole: true }} />
        <Grip face={face} size={h * 0.44} />
      </span>
      <b>{face.name}</b>
    </span>
  );
}
/** A card with its words in a place of `w` by `h`, standing or lying as the place is. `size`: its letters; without it they are as large as fits. */
export function PartFits({ card, w, h, size, times = 1, foot }: { readonly card: CardOffer; readonly w: number; readonly h: number; readonly size?: number; readonly times?: number; readonly foot?: ReactNode }) {
  const words = size ?? (Math.min(16, letters(faceOf(card), w, h)) || 11);
  return <PartCard card={card} w={w} tall={h / w} wide={lies(w, h)} size={words} times={times} foot={foot} />;
}
/** A part small: its picture, its name and its grip. */
export function PartTile({ card, w, times = 1 }: { readonly card: CardOffer; readonly w: number; readonly times?: number }) {
  const face = faceOf(card);
  const url = partPicture(card);
  const h = Math.round(w * 1.02);
  // A name of two lines needs more of a small one.
  const at = w < 90 ? 0.57 : 0.66;
  return (
    <span className="hf-card hf-tile" data-family={face.family} data-card={card.id} style={{ width: w, height: h, fontSize: Math.min(Math.max(11, w * 0.115), Math.max(8.5, (w * 1.6) / Math.max(...face.name.split(" ").map((s) => s.length)))) }}>
      <Hide family={face.family} id={card.id} w={w} h={h} pic={{ url, w, h: h * (at + 0.02) }} />
      <Grip face={face} size={Math.max(15, w * 0.25)} />
      {card.way !== null && <span className="hf-way" data-way={card.way}><Mark name={card.way} size={w * 0.16} /></span>}
      <span className="hf-words" style={{ top: h * at }}><b>{face.name}{times > 1 && <Times n={times} />}</b></span>
    </span>
  );
}
