// A thing offered to keep (a relic, a trophy, a charm): drawn as what it is, its picture over its name and what it does,
// the whole of it the button that takes it, as the first game's reward page lays out a relic (its RelicOffer). Several
// stand side by side, each as wide as its share of the row allows; the page draws the control that leaves them beside.
// What it does is rules text (`data-words="rules"`), read when it is wanted and not counted at rest; its name is the
// screen's. And a thing the run holds, as a small picture in the run bar that says its name and what it does when
// pointed at.

import type { CSSProperties, ReactNode } from "react";
import { useForm } from "../app/box.ts";
import type { ActionKey } from "../engine.ts";
import { PHONE, pressRoom } from "../theme/css.ts";
import { Art } from "./Art.tsx";
import { ActionButton } from "./Button.tsx";
import { RulesText } from "./card/Card.tsx";
import { useTip } from "./Tip.tsx";
import { WorksWith } from "./WorksWith.tsx";

export type Thing = {
  /** The art key of its picture (`relic/<id>`); the game's stand-in is drawn until it is painted. */
  readonly picture: string;
  readonly name: string;
  /** What it does, in the game's rules words. */
  readonly text: string;
  /** Its wiki page (`r:<trophy>`); absent, read from its picture's `relic/<id>`; null, none (the kit's GRAMMAR.md). */
  readonly page?: string | null;
};

/** A thing's wiki page: the one it names, else `r:<id>` for its picture `relic/<id>`. */
export const thingPage = (t: Thing): string | null => (t.page !== undefined ? t.page : t.picture.startsWith("relic/") ? `r:${t.picture.slice("relic/".length)}` : null);

/** Words for a screen reader and the page's own text, never drawn. */
const UNSEEN: CSSProperties = { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" };

/** The widest a thing offered stands, by how many stand in the row: one wide, two and three narrower (the first game's). */
export const offerWidth = (n: number): number => (n <= 1 ? 380 : n === 2 ? 340 : 300);
/**
 * On a phone (`box.form === "phone"`): a thing offered is drawn as a row, its picture beside its words, about 90 to 120
 * high; three side by side in a phone's width, each this wide at most.
 */
export const phoneOfferWidth = (n: number): number => (n <= 1 ? 420 : n === 2 ? 340 : 280);
/** The largest a thing offered's picture is drawn on a phone. */
const PHONE_OFFER_PICTURE = 88;

/**
 * A thing offered: its picture, name and what it does, the button that takes it (`actionKey`; null: it cannot be taken
 * now). `take`: what pointing at it says it does when pressed, in the game's words. `picture`: its picture's side on a
 * desk, where the page has room for a larger one than half its width. `words`: what it does as the game draws it, in
 * place of `thing.text` (a thing that names a card can show that card under the hand); it stands in the same letters.
 */
export function ThingOffer(props: { readonly thing: Thing; readonly actionKey: ActionKey | null; readonly width: number; readonly take: { readonly title: string; readonly line: string }; readonly moveOn?: string; readonly style?: CSSProperties; readonly picture?: number; readonly words?: ReactNode; readonly under?: ReactNode }) {
  const tip = useTip(props.take, { page: thingPage(props.thing) });
  const phone = useForm() === "phone";
  // On a phone, held landscape, the page is short: the picture stands at the left of the words, not over them.
  if (phone) {
    const pic = Math.round(Math.min(PHONE_OFFER_PICTURE, props.width * 0.32));
    return (
      <div data-offer={props.thing.picture} style={{ flex: `0 1 ${props.width}px`, minWidth: 0, display: "flex", ...props.style }}>
        <ActionButton actionKey={props.actionKey} tip={tip} moveOn={props.moveOn} style={{ position: "relative", flex: 1, display: "flex", flexDirection: "row", alignItems: "center", gap: 10, padding: "10px 12px", minHeight: PHONE.tap, textTransform: "none", whiteSpace: "normal", textAlign: "left" }}>
          <span aria-hidden="true" style={{ width: pic, height: pic, flex: "none", borderRadius: "var(--radius)", overflow: "hidden" }}>
            <Art artKey={props.thing.picture} w={pic} h={pic} fit="contain" />
          </span>
          <span className="col" style={{ gap: 4, minWidth: 0 }}>
            <span className="display" style={{ fontSize: "var(--fs-md)" }}>
              {props.thing.name}
              <span style={UNSEEN}>: </span>
            </span>
            <span data-words="rules" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
              {props.words ?? <RulesText text={props.thing.text} size={14} tips={true} />}
            </span>
            {props.under}
          </span>
          <WorksWith thing={props.thing} />
        </ActionButton>
      </div>
    );
  }
  const pic = Math.round(props.picture ?? Math.min(160, props.width * 0.5));
  return (
    <div data-offer={props.thing.picture} style={{ flex: `0 1 ${props.width}px`, minWidth: 0, display: "flex", ...props.style }}>
      <ActionButton actionKey={props.actionKey} tip={tip} moveOn={props.moveOn} style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "16px 18px", minHeight: 0, textTransform: "none", whiteSpace: "normal" }}>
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
          {props.words ?? <RulesText text={props.thing.text} size={16} tips={true} />}
        </span>
        {props.under}
        <WorksWith thing={props.thing} />
      </ActionButton>
    </div>
  );
}

/** A thing the run holds, in the run bar: its picture, saying its name and what it does when pointed at. `children`: the picture, where the game draws it itself. */
export function ThingHeld(props: { readonly thing: Thing; readonly size?: number; readonly children?: ReactNode }) {
  const tip = useTip({ title: props.thing.name, line: props.thing.text }, { page: thingPage(props.thing) });
  const size = props.size ?? 24;
  const look: CSSProperties = { display: "inline-block", width: size, height: size, flex: "none", borderRadius: "50%", overflow: "hidden", border: "var(--stroke-hair) solid var(--line)" };
  // On a phone it is tapped for its words: a tap's room round the picture, which is drawn as on desk, where it stood.
  if (useForm() === "phone") {
    const room = pressRoom({ w: size, h: size });
    return (
      <span {...tip} role="img" aria-label={props.thing.name} data-held={props.thing.picture} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none", padding: room.padding, margin: room.margin }}>
        <span style={look}>
          {props.children ?? <Art artKey={props.thing.picture} w={size} h={size} fit="cover" />}
        </span>
      </span>
    );
  }
  return (
    <span {...tip} role="img" aria-label={props.thing.name} data-held={props.thing.picture} style={look}>
      {props.children ?? <Art artKey={props.thing.picture} w={size} h={size} fit="cover" />}
    </span>
  );
}
