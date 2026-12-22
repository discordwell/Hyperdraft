// Somebody at the office door with one thing under his coat (core BoardView `door`; content `Door`). He stands in the
// door's pane with a paper tag under him: his face and his price. A press opens what he has, large, with the press that
// buys it; he is there till the day is done, and nothing waits on him.

import type { DoorView } from "@yard/core";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { phoneTextFloor } from "../../shared/layout/run-phone.ts";
import { skin } from "../../shared/theme/skin.ts";
import { ActionButton } from "../../shared/ui/Button.tsx";
import { Art } from "../../shared/ui/Art.tsx";
import { ScaledCard } from "../../shared/ui/card/Card.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import { Words } from "../../shared/ui/Words.tsx";
import { Face } from "./parts.tsx";

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** The tag on the door, as shares of the door's own box: across its middle, under the pane. */
const TAG = { x: 0.1, y: 0.56, w: 0.8, h: 0.13 } as const;

export function DoorTag(props: { readonly door: DoorView; readonly at: Rect; readonly gold: number; readonly act: number; readonly onOpen: () => void }) {
  const { name, gets, price } = props.door;
  const short = price - props.gold;
  const tip = useTip({ title: `${name}, at the door`, line: `${capital(gets)}, for ${price} gold. Today only.${short > 0 ? ` You need ${short} more.` : ""}`, page: "t:gold" });
  const r = props.at;
  return (
    <button type="button" {...tip} className="door-tag on-paper" data-control="door" data-pick-up={props.door.key ?? undefined} data-short={short > 0 ? "true" : undefined} aria-label={`${name}, at the door: ${gets}, for ${price} gold`} style={{ left: r.x + TAG.x * r.w, top: r.y + TAG.y * r.h, width: TAG.w * r.w, height: TAG.h * r.h }} onClick={props.onOpen}>
      <Face art={props.door.by} act={props.act} className="door-tag-face" />
      <span className="door-tag-price">
        <Sym name="coin" size={30} />
        {price}
      </span>
    </button>
  );
}

/** What he has, drawn as itself: a card's face, a relic with its words, or the words of what he does. */
function Good(props: { readonly door: DoorView; readonly act: number; readonly frame: Frame }) {
  const { card, relic, gets } = props.door;
  const k = Math.min(1.8, (props.frame.size.h - 150) / skin.card.wide.h);
  if (card !== undefined)
    return (
      <div style={{ ["--face-k" as string]: k }}>
        <ScaledCard face={card} act={props.act} textFloor={props.frame.form === "phone" ? phoneTextFloor(k) : undefined} />
      </div>
    );
  return (
    <div className="door-good">
      {relic !== undefined && (
        <span className="emblem">
          <Art assetKey={`relic/${relic.relic}`} act={props.act} fit="contain" />
        </span>
      )}
      <b>{relic?.name ?? capital(gets)}</b>
      {relic !== undefined && (
        <span data-words="rules">
          <Words text={relic.text} />
        </span>
      )}
    </div>
  );
}

export function AtTheDoor(props: { readonly door: DoorView; readonly gold: number; readonly act: number; readonly frame: Frame; readonly onClose: () => void }) {
  const { name, by, says, price, key } = props.door;
  return (
    <>
      <button type="button" className="pop-shade" data-control="close-door" aria-label="Not today" onClick={props.onClose} />
      <div data-region="at-the-door" role="dialog" aria-modal="true" aria-label={`${name}, at the door`} className="dialog at-the-door">
        <div className="at-the-door-who">
          <Face art={by} act={props.act} className="caller-face" />
          <h1>{name}</h1>
          <p data-words="story">{says}</p>
        </div>
        <div className="at-the-door-good">
          <Good door={props.door} act={props.act} frame={props.frame} />
          <div className="row" style={{ alignItems: "center", justifyContent: "center", flexWrap: "nowrap", gap: 16 }}>
            <button type="button" onClick={props.onClose}>
              NOT NOW
            </button>
            {key === null ? (
              <span className="at-the-door-short">
                {price} gold. You have {props.gold}.
              </span>
            ) : (
              <ActionButton actionKey={key} className="btn-big">
                BUY, {price} GOLD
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
