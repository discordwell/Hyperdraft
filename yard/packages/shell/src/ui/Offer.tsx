// A thing offered to keep (a relic, a trophy, a charm): drawn as what it is, its picture over its name and what it does,
// the whole of it the button that takes it, as the first game's reward page lays out a relic (its RelicOffer). Several
// stand side by side, each as wide as its share of the row allows; the page draws the control that leaves them beside.
// What it does is rules text (`data-words="rules"`), read when it is wanted and not counted at rest; its name is the
// screen's. And a thing the run holds, as a small picture in the run bar that says its name and what it does when
// pointed at.

import type { CSSProperties } from "react";
import type { ActionKey } from "../engine.ts";
import { Art } from "./Art.tsx";
import { ActionButton } from "./Button.tsx";
import { RulesText } from "./card/Card.tsx";
import { useTip } from "./Tip.tsx";

export type Thing = {
  /** The art key of its picture (`relic/<id>`); the game's stand-in is drawn until it is painted. */
  readonly picture: string;
  readonly name: string;
  /** What it does, in the game's rules words. */
  readonly text: string;
};

/** Words for a screen reader and the page's own text, never drawn. */
const UNSEEN: CSSProperties = { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" };

/** The widest a thing offered stands, by how many stand in the row: one wide, two and three narrower (the first game's). */
export const offerWidth = (n: number): number => (n <= 1 ? 380 : n === 2 ? 340 : 300);

/**
 * A thing offered: its picture, name and what it does, the button that takes it (`actionKey`; null: it cannot be taken
 * now). `take`: what pointing at it says it does when pressed, in the game's words.
 */
export function ThingOffer(props: { readonly thing: Thing; readonly actionKey: ActionKey | null; readonly width: number; readonly take: { readonly title: string; readonly line: string }; readonly moveOn?: string; readonly style?: CSSProperties }) {
  const tip = useTip(props.take);
  const pic = Math.round(Math.min(160, props.width * 0.5));
  return (
    <div data-offer={props.thing.picture} style={{ flex: `0 1 ${props.width}px`, minWidth: 0, display: "flex", ...props.style }}>
      <ActionButton actionKey={props.actionKey} tip={tip} moveOn={props.moveOn} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "16px 18px", minHeight: 0, textTransform: "none", whiteSpace: "normal" }}>
        <span aria-hidden="true" style={{ width: pic, height: pic, flex: "none", borderRadius: "var(--radius)", overflow: "hidden" }}>
          <Art artKey={props.thing.picture} w={pic} h={pic} fit="contain" />
        </span>
        <span className="display" style={{ fontSize: "var(--fs-lg)", textAlign: "center" }}>
          {props.thing.name}
          {/* Read aloud, the name and what it does are two sentences: "Crowd Pleaser: at the start of your turn ..."
              (ask T7-offer-words: read as one run, "Crowd PleaserAt the start of your turn"). Not drawn. */}
          <span style={UNSEEN}>: </span>
        </span>
        {/* The game's keywords marked with their meaning a hover away, as on a card (ask beast T7-trophy-keywords). */}
        <span data-words="rules" style={{ fontSize: "var(--fs-md)", lineHeight: 1.35, textAlign: "center" }}>
          <RulesText text={props.thing.text} size={16} tips={true} />
        </span>
      </ActionButton>
    </div>
  );
}

/** A thing the run holds, in the run bar: its picture, saying its name and what it does when pointed at. */
export function ThingHeld(props: { readonly thing: Thing; readonly size?: number }) {
  const tip = useTip({ title: props.thing.name, line: props.thing.text });
  const size = props.size ?? 24;
  return (
    <span {...tip} role="img" aria-label={props.thing.name} data-held={props.thing.picture} style={{ display: "inline-block", width: size, height: size, flex: "none", borderRadius: "50%", overflow: "hidden", border: "var(--stroke-hair) solid var(--line)" }}>
      <Art artKey={props.thing.picture} w={size} h={size} fit="cover" />
    </span>
  );
}
