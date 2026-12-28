// Somebody at the office door with one thing under his coat (core BoardView `door`; content `Door`). He stands in the
// door's pane with a paper tag under him: what he has, small, and his price, so it is wanted before anything is pressed. A press opens what he has, large, with the press that
// buys it; he is there till the day is done, and nothing waits on him.

import type { ReactNode } from "react";
import { useLayoutEffect } from "react";
import type { DoorView, FavorView } from "@yard/core";
import { favorLine } from "@yard/core";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { phoneTextFloor } from "../../shared/layout/run-phone.ts";
import { skin } from "../../shared/theme/skin.ts";
import { SYMBOLS, type SymbolName } from "../../shared/theme/symbols.ts";
import { ActionButton } from "../../shared/ui/Button.tsx";
import { Art } from "../../shared/ui/Art.tsx";
import { ScaledCard } from "../../shared/ui/card/Card.tsx";
import { favorTip } from "../../shared/ui/His.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import { Words } from "../../shared/ui/Words.tsx";
import { InDeck } from "../InDeck.tsx";
import { Face } from "./parts.tsx";
import { Plus } from "../../shared/ui/card/Name.tsx";
import { pageOfCall } from "../../shared/wiki/pages.ts";

const isSymbol = (name: string): name is SymbolName => name in SYMBOLS;

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** What he has, as a picture: the card's, the relic, or the one its seller brings, with the sign of what it does on its corner. */
function Thing(props: { readonly door: DoorView; readonly act: number }) {
  const { card, relic, shows } = props.door;
  const pic = card !== undefined ? `card/${card.card}` : relic !== undefined ? `relic/${relic.relic}` : shows?.pic;
  const sign = shows?.sign !== undefined && isSymbol(shows.sign) ? shows.sign : null;
  if (pic === undefined) return null;
  return (
    <span className="door-thing">
      <Art assetKey={pic} act={props.act} fit={relic !== undefined ? "contain" : "cover"} />
      {card !== undefined && <Plus face={card} corner />}
      {sign !== null && (
        <span className="door-thing-sign">
          <Sym name={sign} size={24} />
        </span>
      )}
    </span>
  );
}

/** He is gone tomorrow: the hot tip's sign, a day running out (new players, 2026-12-27: one got money overnight for what he had, and he was gone). */
const DaySign = () => (
  <span className="day-sign" aria-hidden="true">
    <Sym name="tip" size={22} />
  </span>
);

/** The tag on the door, as shares of the door's own box: low, over the letter slot, clear of the pane and of what is chalked under it. */
const TAG = { x: 0.1, y: 0.69, w: 0.8, h: 0.13 } as const;
/** How high the tag is on a phone at the least, px: a thumb's (hub/style.ts). */
const TAG_TAP = 74;
/** Where the tag ends on a door that stands at `door`. */
export const tagFoot = (door: Rect, phone: boolean): number => door.y + TAG.y * door.h + Math.max(TAG.h * door.h, phone ? TAG_TAP : 0);

/** Who is at the door, what he has and what it costs, under the pointer on him and on his tag. */
function useOffer(door: DoorView, gold: number) {
  const { name, gets, price, owes } = door;
  const short = price - gold;
  const does = owes === undefined ? "" : ` ${favorLine(owes.text, owes.card.symbols)}`;
  return useTip({ title: `${name}, at the door`, line: `$${price}: ${gets}.${does} Today only.${short > 0 ? ` You need $${short} more.` : ""}`, page: pageOfCall(name) });
}

/** Himself behind the glass, or the whole door with him where nothing else is behind it: a press on him is a press on his tag. */
export function DoorFace(props: { readonly door: DoorView; readonly at: Rect; readonly gold: number; readonly onOpen: () => void; readonly children?: ReactNode }) {
  const tip = useOffer(props.door, props.gold);
  const { x, y, w, h } = props.at;
  return (
    <button type="button" {...tip} className="hot" data-control="door-face" aria-label={`${props.door.name}, at the door`} style={{ left: x, top: y, width: w, height: h }} onClick={props.onOpen}>
      {props.children}
    </button>
  );
}

export function DoorTag(props: { readonly door: DoorView; readonly at: Rect; readonly gold: number; readonly act: number; readonly onOpen: () => void }) {
  const { name, gets, price } = props.door;
  const short = price - props.gold;
  const tip = useOffer(props.door, props.gold);
  const r = props.at;
  return (
    <button type="button" {...tip} className="door-tag on-paper" data-control="door" data-pick-up={props.door.key ?? undefined} data-short={short > 0 ? "true" : undefined} aria-label={`${name}, at the door: ${gets}, for $${price}`} style={{ left: r.x + TAG.x * r.w, top: r.y + TAG.y * r.h, ["--tag" as string]: `${TAG.w * r.w}px`, width: TAG.w * r.w, height: TAG.h * r.h }} onClick={props.onOpen}>
      <Thing door={props.door} act={props.act} />
      <span className="door-tag-price">
        <Sym name="coin" size={30} />
        {price}
      </span>
      <DaySign />
    </button>
  );
}

/**
 * Somebody who will owe you one: pointed at, it says what he does for you. Regression (a newcomer on Hard, 2026-12-25): a
 * favor cost $100, and neither the door, the talk nor its picture said what it did.
 */
function Owing(props: { readonly door: DoorView; readonly owes: FavorView; readonly act: number }) {
  const tip = useTip(favorTip(props.owes));
  return (
    <div {...tip} className="door-good">
      <Thing door={props.door} act={props.act} />
      <b>{capital(props.door.gets)}</b>
    </div>
  );
}

/** What he has, drawn as itself: a card's face, a relic with its words, or the words of what he does. */
function Good(props: { readonly door: DoorView; readonly act: number; readonly frame: Frame }) {
  const { card, relic, gets, owes } = props.door;
  const k = Math.min(1.8, (props.frame.size.h - 150) / skin.card.wide.h);
  if (card !== undefined)
    return (
      <div style={{ ["--face-k" as string]: k }}>
        <ScaledCard face={card} act={props.act} textFloor={props.frame.form === "phone" ? phoneTextFloor(k) : undefined} foot={<InDeck piece={card} />} />
      </div>
    );
  if (owes !== undefined) return <Owing door={props.door} owes={owes} act={props.act} />;
  return (
    <div className="door-good">
      {relic !== undefined && (
        <span className="emblem">
          <Art assetKey={`relic/${relic.relic}`} act={props.act} fit="contain" />
        </span>
      )}
      {relic === undefined && <Thing door={props.door} act={props.act} />}
      <b>{relic?.name ?? capital(gets)}</b>
      {relic !== undefined && (
        <span data-words="rules">
          <Words text={relic.text} />
        </span>
      )}
      {relic !== undefined && <InDeck piece={{ relic: relic.relic }} />}
    </div>
  );
}

export function AtTheDoor(props: { readonly door: DoorView; readonly gold: number; readonly act: number; readonly frame: Frame; readonly onClose: () => void }) {
  const { name, by, says, price, key } = props.door;
  // As what is picked up at the desk or in the shop (PickedUp.tsx): Enter buys, Esc sends him off.
  useLayoutEffect(() => {
    document.querySelector<HTMLElement>("[data-region=at-the-door] .btn-big")?.focus({ preventScroll: true });
  }, [key]);
  return (
    <>
      <button type="button" className="pop-shade" data-control="close-door" aria-label="Not today" onClick={props.onClose} />
      <div data-region="at-the-door" role="dialog" aria-modal="true" aria-label={`${name}, at the door`} className="dialog at-the-door">
        <div className="at-the-door-who">
          <Face art={by} act={props.act} className="caller-face" />
          <h1>{name}</h1>
          <span className="at-the-door-day display">
            <DaySign />
            Today only
          </span>
          {says !== undefined && <p data-words="story">{says}</p>}
        </div>
        <div className="at-the-door-good">
          <Good door={props.door} act={props.act} frame={props.frame} />
          <div className="row" style={{ alignItems: "center", justifyContent: "center", flexWrap: "nowrap", gap: 16 }}>
            <button type="button" onClick={props.onClose}>
              NOT NOW
            </button>
            {key === null ? (
              <span className="at-the-door-short">
                ${price}. You have ${props.gold}.
              </span>
            ) : (
              <ActionButton actionKey={key} className="btn-big">
                BUY, ${price}
              </ActionButton>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/** What is picked up (`Snapshot.pickedUp`) while what he has is open: the key that buys it, or this where it cannot be paid for. */
export const doorKey = (door: DoorView): string => door.key ?? "door";
