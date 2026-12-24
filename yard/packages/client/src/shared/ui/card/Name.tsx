// The one way a card's name is drawn: the name, and right behind it the + of a card that has been upgraded. In a sentence,
// a title or a label it is `cardName` (words.ts).
//
// The owner, 2026-12-24, for every game: "cards should show if they have an upgrade or not. Little + next to the card
// title!" An exact wish, which stays through later changes: the + stands wherever the card or its name does, and outside
// whatever of the name is shrunk or cut; the second line in an upgraded frame is a mark beside it, never the only one.

import type { CardFaceView } from "@yard/core";
import { plusOf } from "./words.ts";

type Named = Pick<CardFaceView, "name" | "tierMark">;

/** The + itself, set never too small to be seen (theme/css.ts `.card-plus`). `corner`: on a picture of the card with no name on it, where its title would end. */
export function Plus(props: { readonly face: Named; readonly corner?: boolean }) {
  const plus = plusOf(props.face);
  return plus === "" ? null : (
    <span data-plus="true" className={props.corner === true ? "card-plus card-plus-corner" : "card-plus"}>
      {plus}
    </span>
  );
}

/** The name alone, for a title that draws a `Plus` of its own beside it, and for nothing else. */
export const bareName = (f: Named): string => f.name;

/** A name that may take several lines, broken after a space or a hyphen, its + at its last word's end and never on a line of its own. */
export function NameLines(props: { readonly face: Named }) {
  const name = props.face.name.trim();
  const last = Math.max(name.lastIndexOf(" "), name.lastIndexOf("-")) + 1;
  return plusOf(props.face) === "" ? (
    props.face.name
  ) : (
    <>
      {name.slice(0, last)}
      <span style={{ whiteSpace: "nowrap" }}>
        {name.slice(last)}
        <Plus face={props.face} />
      </span>
    </>
  );
}
