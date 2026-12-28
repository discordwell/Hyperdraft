// What she was told of a stop before she makes it (`told` in rules/observe.ts): a mark at the stop on the map, and in its card the things themselves. Somebody at a signal was paid for it, with a day, a container
// or blood, and the map showed nothing of it (found 2026-12-28); and since it says no more who waits where, news is the one way to see ahead.

import type { ReactNode } from "react";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { book, tongue } from "../content/game.ts";
import type { Told } from "../rules/observe.ts";
import type { CardOffer } from "../rules/types.ts";
import { inked } from "../look/dress.ts";
import { Icon } from "../look/icon.tsx";
import { partIn } from "../look/parts.ts";
import { Grip, Organ } from "./card.tsx";
import { nameOf } from "./engine.ts";
import { faceOf, linesOf } from "./face.ts";
import { hangsDown } from "./hold-hand.ts";
import { Face, Mark } from "./marks.tsx";
import type { Props } from "./parts.tsx";
import { Tile } from "./parts.tsx";
import { NEWS } from "./words.ts";

/** Beside a stop she was told of: somebody's word, in a balloon. */
export const Heard = ({ size }: { readonly size: number }) => (
  <svg className="pl-heard" viewBox="0 0 48 44" width={size} height={size * 0.92} aria-hidden="true">
    <path d="M8 3H40Q45 3 45 8V25Q45 30 40 30H24L13 41L15 30H8Q3 30 3 25V8Q3 3 8 3Z" fill="#fbf0dc" stroke="#1d1722" strokeWidth={3} strokeLinejoin="round" />
    <path d="M12 12H36M12 20H29" stroke="#1d1722" strokeWidth={3.4} strokeLinecap="round" />
  </svg>
);
/** So much of a painted hand, from the top, is the thing and the fingers on it. */
const HANDFUL = inked ? 0.76 : 0.66;
const Part = ({ card, w, h }: { readonly card: CardOffer; readonly w: number; readonly h: number }) => {
  const held = partIn(card.id);
  return <>{held !== null ? <img src={held.src} alt="" draggable={false} style={{ width: (h / HANDFUL / held.hand.h) * held.hand.w, ...hangsDown(held.hand, h, h / HANDFUL) }} /> : <Organ card={card} w={w} h={h} />}<Grip face={faceOf(card)} size={Math.min(20, h * 0.44)} /></>;
};

/** Whoever it is, with what they do and what that costs, for whoever points at them. */
function Who({ id, size }: { readonly id: string; readonly size: number }) { const { gives, asks } = linesOf(id); return <span className="pl-who-is" {...useTip({ title: nameOf(id), line: `${gives}${asks === null ? "" : ` ${asks}`}` })}><Face id={id} size={size} /></span>; }

type Item = { readonly key: string; readonly card: CardOffer | null; readonly shows: (w: number, h: number) => ReactNode; readonly name: string; /** Its words need more room than a picture. */ readonly wide?: true; /** What it wants. */ readonly wants: ReactNode };
const partItem = (key: string, card: CardOffer, wants: ReactNode): Item => { const face = faceOf(card); return { key, card, shows: (w, h) => <Part card={card} w={w} h={h} />, name: `${face.name}${card.level === 1 ? "+" : ""}`, wants }; };
function itemsOf(told: Told, icon: number): readonly Item[] {
  switch (told.of) {
    case "port": return told.deals.map(({ goods, price }, i): Item => {
      const wants = <>{price}<Icon id="box" size={icon} /></>;
      if (goods.kind === "part") return partItem(`${i}`, goods.card, wants);
      if (goods.kind === "person") return { key: `${i}`, card: null, shows: (_, h) => <Who id={goods.id} size={h * 0.86} />, name: nameOf(goods.id), wants };
      return { key: `${i}`, card: null, shows: (_, h) => (goods.kind === "blood" ? <Mark name="blood" size={h * 0.6} /> : <b className="pl-plus">+</b>), name: goods.kind === "blood" ? NEWS.blood(goods.n) : NEWS.better, wants };
    });
    case "graveyard": return told.things.map(({ card, salvage, hands }, i): Item => {
      const wants = <>{hands}<Mark name="hand" size={icon} /></>;
      return card !== null ? partItem(`${i}`, card, wants) : { key: `${i}`, card: null, shows: () => <small>{tongue.words(book.salvage[salvage]?.does ?? [])}</small>, name: nameOf(salvage), wide: true, wants };
    });
    case "lifeboat": return told.people.map((id): Item => ({ key: id, card: null, shows: (_, h) => <Who id={id} size={h * 0.86} />, name: nameOf(id), wants: null }));
    case "boss": return [];
  }
}
export function News({ told, phone, send }: { readonly told: Told; readonly phone: boolean; readonly send: Props["send"] }) {
  const all = itemsOf(told, phone ? 13 : 18), words = all.some((it) => it.wide === true), /* six finds in one row of the card on a phone */ [w, wide, h] = phone ? [words ? 56 : 64, 75, 40] : [96, 127, 64];
  if (all.length === 0 || told.of === "boss") return null;
  return (
    <section className="pl-news">
      <h3>{NEWS.of[told.of]}</h3>
      <div>{all.map((it) => { const own = it.wide === true ? wide : w, body = <span className="pl-item" data-news={it.key} style={{ width: own }}><span style={it.wide === true ? { width: own, minHeight: h } : { width: own, height: h }}>{it.shows(own, h)}</span><b>{it.name}</b>{it.wants !== null && <i>{it.wants}</i>}</span>; return it.card === null ? <span key={it.key}>{body}</span> : <Tile key={it.key} card={it.card} send={send}>{body}</Tile>; })}</div>
    </section>
  );
}
