// The corner of every page of a run: four loose stones on top of the rock at the right edge, and what each opens (as asked,
// 2026-12-24: "deck, map, wiki, menu", in every game at the same place and in the same order; room.ts `CORNER` lists them).
// The one of what is open now is lit, and a second press shuts it.

import type { CSSProperties, ReactNode } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { CLOSE_TIP } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { OPENS_ONLY, RulesButton, SettingsButton } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { type TipWords, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { frameCell, usePixels } from "../card.tsx";
import { Cells } from "../painted.tsx";
import type { Send } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../shape.tsx";
import { CONTROL, DRAWER } from "../shape.tsx";
import { INK } from "../skin.tsx";
import { stone } from "./draw.ts";
import { CORNER, STONE, type Corner } from "./room.ts";

const DECK: TipWords = { title: "Your deck", line: "Every card you own. D opens it." };
const MAP: TipWords = { title: "The map", line: "This act, and the ways still open to you. M opens it." };
const HERE: TipWords = { title: "The map", line: "You're looking at it." };

type Button = { readonly look: CSSProperties; readonly here: boolean; readonly children: ReactNode };

/** The keys of those two, the same in every game; `map`: whether one opens here, which it does not on its own page. */
export function cornerKeys(e: Pick<globalThis.KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey">, map: boolean, send: Send<Shape>): boolean {
  const key = e.key.toLowerCase(), open = e.ctrlKey || e.metaKey || e.altKey ? undefined : key === "d" ? DRAWER.deck : key === "m" && map ? DRAWER.map : undefined;
  if (open === undefined) return false;
  send({ kind: "drawer", open });
  return true;
}

/** A stone that opens a drawer of the game's own; on the page that shows the same (`here`) it only says so. */
const Opens = (name: string, control: string, says: TipWords) =>
  function OpensDrawer({ look, here, children }: Button) {
    const store = useStore(), tip = useTip(here ? HERE : says);
    return (
      <button type="button" {...tip} data-control={control} aria-label={says.title} className="display" style={{ ...look, ...(here ? { cursor: "default" } : {}) }} {...(here ? { "aria-pressed": true } : { ...OPENS_ONLY, onClick: () => store.openDrawer(name) })}>
        {children}
      </button>
    );
  };

const letter = (sign: string) => (phone: boolean): ReactNode => <span style={{ fontSize: phone ? 22 : 25, fontWeight: 700, lineHeight: 1, position: "relative", left: phone ? 1 : -2 }}>{sign}</span>;
const picture = (name: string) => (phone: boolean): ReactNode => <span style={{ display: "grid", placeItems: "center", position: "relative", left: phone ? 1 : -2 }}><Glyph name={name} size={phone ? 25 : 27} /></span>;

/** Each sign of the corner, its drawing and its button. */
const SIGNS: { readonly [K in Corner]: { readonly sign: (phone: boolean) => ReactNode; readonly opens: (props: Button) => ReactNode } } = {
  deck: { sign: picture("deck"), opens: Opens(DRAWER.deck, CONTROL.deckSign, DECK) },
  map: { sign: picture("map"), opens: Opens(DRAWER.map, CONTROL.map, MAP) },
  rules: { sign: letter("?"), opens: ({ look, children }) => <RulesButton className="display" style={look}>{children}</RulesButton> },
  settings: { sign: letter("≡"), opens: ({ look, children }) => <SettingsButton className="display" style={look}>{children}</SettingsButton> },
};

/** The stone of what is open over the page: a second press shuts it (as asked, 2026-12-23 and 24). */
const Shuts = (props: { readonly name: Corner; readonly shuts: () => void; readonly look: CSSProperties; readonly children: ReactNode }) => (
  <button type="button" {...useTip(CLOSE_TIP)} data-control={`${props.name}-close`} aria-label={props.name === "map" ? "The map" : "Settings"} aria-expanded="true" className="display" style={props.look} onClick={props.shuts}>{props.children}</button>
);

/**
 * The four stones. `open`: which of them has its page open now, over which they are drawn again, and what shuts it; `here`: the
 * page is the map itself; `map`: false where there is none to open, and its stone is not there, the others where they always are.
 */
export function Stones(props: { readonly w: number; readonly phone: boolean; readonly here?: boolean; readonly map?: boolean; readonly open?: { readonly name: Corner; readonly shuts: () => void } }) {
  const { phone, open, here = false } = props, cell = frameCell(usePixels(), phone), { w, h } = STONE[phone ? "phone" : "desk"], cells = (d: number) => Math.round(d / cell);
  const look: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", minHeight: 0, minWidth: 0, padding: 0, background: "none", border: 0, boxShadow: "none", color: INK.text };
  return CORNER.map((name, i) => {
    if (name === "map" && props.map === false) return null;
    const { sign, opens: Button } = SIGNS[name], lit = open?.name === name || (here && name === "map");
    return (
      <span key={name} data-region="stone" data-stone={name} style={{ position: "absolute", left: props.w - w - (i % 2 === 0 && !phone ? 5 : 0), top: (phone ? 1 : 6) + i * h, width: w, height: h, zIndex: "var(--z-live)" }}>
        <span aria-hidden="true" style={{ position: "absolute", right: 0, bottom: phone ? 2 : 0, ...(lit ? { filter: `drop-shadow(0 0 ${phone ? 6 : 12}px ${INK.lamp})` } : {}) }}>
          <Cells of={stone(`${cells(phone ? 40 : w)}:${cells(phone ? 40 : h)}:${i + 2}${lit ? ":lit" : ""}`)} cell={cell} />
        </span>
        {open?.name === name ? <Shuts name={name} shuts={open.shuts} look={look}>{sign(phone)}</Shuts> : <Button look={look} here={here && name === "map"}>{sign(phone)}</Button>}
      </span>
    );
  });
}
