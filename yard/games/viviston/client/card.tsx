// A part as it is read before it is hers. What she grows is a piece of skin with an organ in it; what she takes is a
// plate cut off a ship, with her flesh already climbing over its corner; what she set out with is a paper from the locker.

import type { CSSProperties, ReactNode } from "react";
import { useMemo } from "react";
import { tongue } from "../content/game.ts";
import type { CardOffer, Family } from "../rules/types.ts";
import { usePartPicture } from "./art.ts";
import { Hands, Mark } from "./marks.tsx";
import { plated, skinned } from "./shapes.ts";

/** A card's height for its width. */
export const TALL = 1.42;

const outline = (family: Family, id: string, w: number, h: number): string => (family === "taken" ? plated(id, w, h) : skinned(id, w, h, family === "start" ? 0.55 : 1));

/** The outline behind a card's words, in its family's stuff. */
function Hide({ family, id, w, h }: { readonly family: Family; readonly id: string; readonly w: number; readonly h: number }) {
  const d = useMemo(() => outline(family, id, w, h), [family, id, w, h]);
  // Her skin has begun to close over the corner she holds it by.
  const s = Math.min(w, h);
  const creep = `M-2.5 ${h - s * 0.52}C${s * 0.035} ${h - s * 0.4} ${s * 0.012} ${h - s * 0.24} ${s * 0.07} ${h - s * 0.15}S${s * 0.2} ${h - s * 0.085} ${s * 0.29} ${h - s * 0.06}S${s * 0.5} ${h - s * 0.018} ${s * 0.6} ${h + 2.5}L${s * 0.05} ${h + 3}Q-3 ${h + 3} -3 ${h - s * 0.04}Z`;
  return (
    <svg className="hf-hide" data-family={family} viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <path className="fill" d={d} />
      <path className="rim" d={d} />
      {family === "taken" && <path className="creep" d={creep} />}
    </svg>
  );
}

/** What a part does, its changed words marked. */
export function Does({ card }: { readonly card: CardOffer }) {
  const view = tongue.card(card.id, card.way);
  return <>{view.spans.map((s, i) => (s.changed ? <em key={i}>{s.text}</em> : <span key={i}>{s.text}</span>))}</>;
}

export function PartPicture({ card, w, h }: { readonly card: CardOffer; readonly w: number; readonly h: number }) {
  const url = usePartPicture(card);
  return <span className="hf-pic" style={{ width: w, height: h, ...(url === null ? {} : { backgroundImage: `url("${url}")` }) }} data-ready={url !== null} />;
}

/** A whole card. */
export function PartCard({ card, w, foot, tall = TALL, wide = false }: { readonly card: CardOffer; readonly w: number; readonly foot?: ReactNode; readonly tall?: number; /** It lies on its side: the picture left, the words beside it. */ readonly wide?: boolean }) {
  const view = tongue.card(card.id, card.way);
  const h = Math.round(w * tall);
  const long = view.text.length;
  if (wide) {
    const size = Math.max(10.5, Math.min(h * (long > 90 ? 0.098 : 0.112), w * 0.058, 16));
    return (
      <span className="hf-card hf-wide" data-family={view.family} data-card={card.id} data-rarity={view.rarity} style={{ width: w, height: h, fontSize: size }}>
        <Hide family={view.family} id={card.id} w={w} h={h} />
        <PartPicture card={card} w={w * 0.36} h={h * 0.8} />
        {card.way !== null && <span className="hf-way" data-way={card.way}><Mark name={card.way} size={size * 1.3} /></span>}
        <span className="hf-words"><span className="hf-cost" data-changed={view.handsChanged}><Hands n={view.hands} size={size * 1.35} /></span><b>{view.name}</b><span><Does card={card} /></span>{foot}</span>
      </span>
    );
  }
  const pic = tall < 1.2 ? 0.34 : long > 120 ? 0.42 : long > 80 ? 0.48 : 0.54;
  return (
    <span className="hf-card" data-family={view.family} data-card={card.id} data-rarity={view.rarity} style={{ width: w, height: h, fontSize: w * (long > 120 ? 0.069 : long > 80 ? 0.078 : 0.088), "--w": `${w}px` } as CSSProperties}>
      <Hide family={view.family} id={card.id} w={w} h={h} />
      <PartPicture card={card} w={w * 0.86} h={h * pic} />
      <span className="hf-cost" data-changed={view.handsChanged}><Hands n={view.hands} size={w * 0.13} /></span>
      {card.way !== null && <span className="hf-way" data-way={card.way}><Mark name={card.way} size={w * 0.13} /></span>}
      <span className="hf-words" style={{ top: h * (pic + 0.045) }}>
        <b>{view.name}</b>
        <Grain rarity={view.rarity} />
        <span><Does card={card} /></span>
        {foot}
      </span>
    </span>
  );
}

/** How rare: one grain, two or three. */
export const Grain = ({ rarity }: { readonly rarity: string }) => <i className="hf-grain" data-rarity={rarity}>{Array.from({ length: { common: 1, uncommon: 2, rare: 3 }[rarity] ?? 0 }, (_, i) => <i key={i} />)}</i>;

/** A part small: its picture, its name and its hands. */
export function PartTile({ card, w }: { readonly card: CardOffer; readonly w: number }) {
  const view = tongue.card(card.id, card.way);
  const h = Math.round(w * 1.02);
  return (
    <span className="hf-card hf-tile" data-family={view.family} data-card={card.id} style={{ width: w, height: h, fontSize: Math.max(11, w * 0.115) }}>
      <Hide family={view.family} id={card.id} w={w} h={h} />
      <PartPicture card={card} w={w * 0.84} h={h * 0.56} />
      <span className="hf-cost"><Hands n={view.hands} size={Math.max(11, w * 0.15)} /></span>
      {card.way !== null && <span className="hf-way" data-way={card.way}><Mark name={card.way} size={w * 0.16} /></span>}
      <span className="hf-words" style={{ top: h * 0.6 }}><b>{view.name}</b></span>
    </span>
  );
}
