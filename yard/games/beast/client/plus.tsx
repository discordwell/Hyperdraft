// As asked, 2026-12-24: "cards should show if they have an upgrade or not. Little + next to the card title!"
// A card made better has a + right behind its name wherever the game writes the name. A whole face has it from the shell
// (ui/card/Card.tsx, `data-plus`), and everything smaller from here. The + is no part of the letters that come closer and
// smaller for a narrow room: it keeps the size of its row, so a long name never loses it. A line that names a card says
// core's `cardLabel`, or `titleOf` where it has the face.

import type { CardFace } from "../../../packages/shell/src/game.ts";
import { apart } from "./reads.ts";
import type { NameSet } from "./reads.ts";

/** A face's name as a line says it. */
export const titleOf = (f: Pick<CardFace, "title" | "upgraded">): string => (f.upgraded === true ? `${f.title}+` : f.title);

const Plus = (props: { readonly plus: string; readonly px?: number }) => (props.plus === "" ? null : <span data-plus="true" style={{ flex: "none", ...(props.px === undefined ? {} : { fontSize: props.px }) }}>{props.plus}</span>);

/** A name on its one line of a row, as reads.ts `nameIn` sets it, and its + at the size all of the row have. */
export function RowName(props: { readonly set: NameSet }) {
  const { set } = props;
  return (
    <>
      <span style={{ fontSize: set.px, letterSpacing: `${set.track}em` }}>{set.name}</span>
      <Plus plus={set.plus} px={set.size} />
    </>
  );
}

/** A card's name where it has all the room it needs, `label` as `cardLabel` and `titleOf` give it. */
export function CardName(props: { readonly label: string }) {
  const { name, plus } = apart(props.label);
  return (
    <span>
      {name}
      <Plus plus={plus} />
    </span>
  );
}
