// A part as it is read before it is hers. What she grows is a piece of skin with an organ in it; what she takes is a
// plate cut off a ship; what she set out with is a paper from the locker. The picture is large, the grip is the one number.

import type { CSSProperties, ReactNode } from "react";
import { createContext, useCallback, useContext, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CardOffer, Family } from "../rules/types.ts";
import { partPicture } from "./art.ts";
import { Piece } from "./craft.tsx";
import type { PartFace, Says } from "./face.ts";
import { faceOf, saysAt } from "./face.ts";
import { aside, letters, lies } from "./fit.ts";
import { Hand, Mark } from "./marks.tsx";
import { plated, skinned } from "./shapes.ts";
import { Signed } from "./signed.tsx";
import { Said } from "./steps/said.tsx";
import { traitOf } from "../content/parts/peoples.ts";
import { isMet } from "./words-met.ts";
import { madeBy, whose } from "./whose.ts";

/** A card's height for its width. */
export const TALL = 1.42;

const outline = (family: Family, id: string, w: number, h: number): string => (family === "taken" ? plated(id, w, h) : skinned(id, w, h, family === "start" ? 0.55 : 1));

/** A picture on a card: its address, null until it is there, and how much of the card it fills from the left and the top. */
export type Pic = { readonly url: string | null; readonly w: number; readonly h: number; /** It has a ground of its own and fills its place; else it stands on the card's. */ readonly ground: boolean; /** The way it has grown, where the picture itself does not show it. */ readonly shown?: string | undefined; /** No words stand on the card: it does not fade. */ readonly whole?: boolean };
/** The picture of this part in a place of `w` by `h`. */
export function picOf(card: Pick<CardOffer, "id" | "way">, w: number, h: number, whole = false): Pic {
  const pic = partPicture(card);
  return { url: pic?.url ?? null, w, h, whole, ground: pic?.shows !== false, ...(pic?.shows === false && card.way !== null ? { shown: card.way } : {}) };
}
/**
 * The card's own ground, cut to the shape of its family, and its picture. One with a ground of its own runs to the card's
 * edge and fades where the words begin; one on nothing stands whole on the card's ground.
 */
export function Hide({ family, id, w, h, pic }: { readonly family: Family; readonly id: string; readonly w: number; readonly h: number; readonly pic?: Pic }) {
  const d = useMemo(() => outline(family, id, w, h), [family, id, w, h]);
  const key = useId();
  const lying = pic !== undefined && pic.h >= h;
  const off = pic === undefined ? 0 : Math.min(pic.w, pic.h) * 0.07;
  return (
    <svg className="hf-hide" data-family={family} viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <path className="fill" d={d} />
      {pic?.ground === true && (
        <>
          <defs>
            <clipPath id={`${key}c`}><path d={d} /></clipPath>
            <linearGradient id={`${key}g`} x2={lying ? 1 : 0} y2={lying ? 0 : 1}><stop offset=".78" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
            <mask id={`${key}m`}><rect width={pic.w} height={pic.h} fill={`url(#${key}g)`} /></mask>
          </defs>
          {/* The dark that is behind every such picture stands there until the picture does. */}
          <g clipPath={`url(#${key}c)`} className="hf-pic"><g mask={pic.whole === true ? undefined : `url(#${key}m)`}><rect width={pic.w} height={pic.h} fill="#22383f" />{pic.url !== null && <image href={pic.url} width={pic.w} height={pic.h} preserveAspectRatio="xMidYMid slice" />}</g></g>
        </>
      )}
      {pic?.ground === false && pic.url !== null && <image className="hf-pic" data-shown={pic.shown} href={pic.url} x={off} y={off} width={pic.w - 2 * off} height={pic.h - (lying ? 2 : 1.4) * off} preserveAspectRatio="xMidYMid meet" />}
      <path className="rim" d={d} />
    </svg>
  );
}

/** A part's picture with no card round it, whole in a place of `w` by `h`, or in all the room it is left. */
export function Organ({ card, w, h }: { readonly card: Pick<CardOffer, "id" | "way">; readonly w?: number; readonly h?: number }) {
  const pic = partPicture(card), people = madeBy(card.id);
  return <span className="hf-organ" data-ground={pic?.shows} data-shown={pic?.shows === true ? undefined : (card.way ?? undefined)} style={w === undefined || h === undefined ? undefined : { width: w, height: h }}>{pic !== null ? <img src={pic.url} alt="" draggable={false} /> : people !== null && <Piece people={people} />}</span>;
}

/** What a part does, its changed words marked. The word of its people is explained after it, as long as that is new. */
export function Does({ face }: { readonly face: PartFace }) {
  const word = traitOf(face.id), begins = word === undefined ? "" : `${word.name}. `, [first, ...more] = face.spans;
  if (word === undefined || first === undefined || !first.text.startsWith(begins) || isMet(word)) return <Spans of={face.spans} />;
  return <><Said text={begins} /><small className="hf-remind">{word.text} </small><Spans of={[{ ...first, text: first.text.slice(begins.length) }, ...more]} /></>;
}
const Spans = ({ of }: { readonly of: PartFace["spans"] }) => <>{of.map((s, i) => (s.changed ? <em key={i}><Said text={s.text} /></em> : <span key={i}><Said text={s.text} /></span>))}</>;

/** Its grip, how strong and for how many turns, and a second hand when it takes two places. */
export function Grip({ face, size }: { readonly face: PartFace; readonly size: number }) {
  return (
    <span className="hf-grip-of" data-changed={face.gripChanged} style={{ fontSize: size }} aria-label={`grip ${face.grip}, ${face.places} ${face.places === 1 ? "place" : "places"}`}>
      <b>{face.grip}</b>{face.places > 1 && <span>{Array.from({ length: face.places }, (_, i) => <Hand key={i} size={size * 0.5} />)}</span>}
    </span>
  );
}
const Name = ({ face, times = 1 }: { readonly face: PartFace; readonly times?: number }) => <b className="hf-card-name"><Signed>{face.name}</Signed>{times > 1 && <Times n={times} />}{face.way !== null && <i>{face.way}</i>}</b>;
/** So many of the same. */
const Times = ({ n }: { readonly n: number }) => <>{" "}<span className="hf-times">&times;{n}</span></>;
/** Whether the parts shown here still lie in wrecks. */
export const InWreck = createContext(false);
/** Whose it was, and how rare it is. */
export const Kin = ({ face }: { readonly face: Pick<PartFace, "id" | "rarity"> }) => <span className="hf-kin">{whose(face.id, useContext(InWreck))}<Grain rarity={face.rarity} /></span>;

/** Cards that stand in one row give their words the room the longest of them needs: so their pictures are as high as each other, and their names stand in one line (asked for so, 2026-12-23). */
const Beside = createContext<{ readonly most: number; readonly needs: (card: string, words: number) => void } | null>(null);
export function InRow({ children }: { readonly children: ReactNode }) {
  const [all, setAll] = useState<Readonly<Record<string, number>>>({});
  const needs = useCallback((card: string, words: number) => setAll((was) => (was[card] === words ? was : { ...was, [card]: words })), []);
  const most = Math.max(0, ...Object.values(all)), row = useMemo(() => ({ most, needs }), [most, needs]);
  return <Beside.Provider value={row}>{children}</Beside.Provider>;
}
/** The largest letters of a card of `w` by `h`, on a desk and on a phone. */
export const most = (w: number, h: number, wide: boolean, phone: boolean): number =>
  phone ? (wide ? Math.max(w < 200 ? 10 : 14, Math.min(h * 0.11, w * 0.056, 16)) : w < 170 ? 11 : w < 240 ? 15 : 16.5) : wide ? Math.min(h * 0.085, w * 0.05, 21) : Math.min(w * 0.066, 20);
/** What it says there, however small: on a phone a finger opens it large. */
const saying = (card: CardOffer, w: number, h: number, wide: boolean, phone: boolean): Says => (phone ? null : saysAt(card, w, h, most(w, h, wide, phone))) ?? { face: faceOf(card), size: letters(faceOf(card), w, h, 9, most(w, h, wide, phone)) || 9, brief: false };

/** A whole card. */
export function PartCard({ card, w, foot, tall = TALL, wide = false, says, phone = false, times = 1 }: { readonly card: CardOffer; readonly w: number; readonly foot?: ReactNode; readonly tall?: number; /** It lies on its side: the picture left, the words beside it. */ readonly wide?: boolean; /** What it says and in what letters, where that has been reckoned (`saysAt`). */ readonly says?: Says; readonly phone?: boolean; /** It stands for so many of the same. */ readonly times?: number }) {
  const h = Math.round(w * tall);
  const { face, size, brief } = says ?? saying(card, w, h, wide, phone);
  // The words take what they need and the picture has the rest. They are measured before the card is seen, and again when
  // the letters have come.
  const at = useRef<HTMLSpanElement>(null);
  const [own, setWords] = useState(h * 0.4), row = useContext(Beside), needs = row?.needs, words = Math.max(own, row?.most ?? 0);
  useLayoutEffect(() => {
    let live = true;
    const measure = (): void => { const last = at.current?.lastElementChild; if (live && last instanceof HTMLElement) { const high = last.offsetTop + last.offsetHeight; setWords(high); needs?.(card.id, high); } };
    measure();
    void document.fonts.ready.then(measure);
    return () => { live = false; };
  }, [card.id, card.way, w, h, size, needs]);
  if (wide) {
    const pic = aside(w), drawn = picOf(card, w * pic, h);
    return (
      <span className="hf-card hf-wide" data-family={face.family} data-card={card.id} data-way={card.way ?? undefined} data-rarity={face.rarity} data-ground={drawn.ground} style={{ width: w, height: h, fontSize: size }}>
        <Hide family={face.family} id={card.id} w={w} h={h} pic={drawn} />
        <Grip face={face} size={Math.min(h * 0.27, w * 0.12)} />
        {h > 150 && w > 290 && <Kin face={face} />}
        <span className="hf-words" data-brief={brief} style={{ left: `${pic * 100 + 1}%` }}><Name face={face} times={times} /><span><Does face={face} /></span>{foot}</span>
      </span>
    );
  }
  // Under the words the sheet leaves a twentieth of the card, and the last line needs a little for what hangs below it.
  const pic = Math.max(0.24, Math.min(0.62, 0.94 - (words + size * 0.25) / h));
  const drawn = picOf(card, w, h * pic);
  return (
    <span className="hf-card" data-family={face.family} data-card={card.id} data-way={card.way ?? undefined} data-rarity={face.rarity} data-ground={drawn.ground} style={{ width: w, height: h, fontSize: size, "--w": `${w}px` } as CSSProperties}>
      <Hide family={face.family} id={card.id} w={w} h={h} pic={drawn.ground ? { ...drawn, h: h * (pic + 0.03) } : drawn} />
      <Grip face={face} size={w * 0.21} />
      <span ref={at} className="hf-words" data-brief={brief} style={{ top: h * pic }}>
        <Name face={face} times={times} />
        <Kin face={face} />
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
  const face = faceOf(card), drawn = picOf(card, w, h, true);
  return (
    <span className="hf-stamp" style={{ width: w, fontSize: size }}>
      <span className="hf-card" data-family={face.family} data-card={card.id} data-way={card.way ?? undefined} data-ground={drawn.ground} style={{ width: w, height: h }}>
        <Hide family={face.family} id={card.id} w={w} h={h} pic={drawn} />
        <Grip face={face} size={Math.min(18, h * 0.44)} />
      </span>
      <b><Signed>{face.name}</Signed></b>
    </span>
  );
}
/** A card with its words in a place of `w` by `h`, standing or lying as the place is. */
export function PartFits({ card, w, h, says, phone = false, times = 1, foot }: { readonly card: CardOffer; readonly w: number; readonly h: number; readonly says?: Says; readonly phone?: boolean; readonly times?: number; readonly foot?: ReactNode }) {
  return <PartCard card={card} w={w} tall={h / w} wide={lies(w, h)} {...(says === undefined ? {} : { says })} phone={phone} times={times} foot={foot} />;
}
/** A part small: its picture, its name and its grip. */
export function PartTile({ card, w, times = 1 }: { readonly card: CardOffer; readonly w: number; readonly times?: number }) {
  const face = faceOf(card);
  const h = Math.round(w * 1.02);
  // A name of two lines needs more of a small one.
  const at = w < 90 ? 0.57 : 0.66;
  const drawn = picOf(card, w, h * at);
  return (
    <span className="hf-card hf-tile" data-family={face.family} data-card={card.id} data-way={card.way ?? undefined} data-ground={drawn.ground} style={{ width: w, height: h, fontSize: Math.min(Math.max(11, w * 0.105), Math.max(8.5, (w * 1.6) / Math.max(...face.name.split(" ").map((s) => s.length)))) }}>
      <Hide family={face.family} id={card.id} w={w} h={h} pic={drawn} />
      <Grip face={face} size={Math.max(15, w * 0.2)} />
      {card.way !== null && <span className="hf-way" data-way={card.way}><Mark name={card.way} size={w * 0.15} /></span>}
      <span className="hf-words" style={{ top: h * at }}><b><Signed>{face.name}</Signed>{times > 1 && <Times n={times} />}</b></span>
    </span>
  );
}
