// The corner of every page of a run: five loose stones on top of the rock at the right edge, one under the other (as asked,
// 2026-12-24: "deck, map, wiki, menu", in every game at the same place and in the same order; the speaker before the menu's
// since 2026-12-27; the shell's app/corner.ts).
// The shell lays it over the page and over an open drawer (its ui/Corner.tsx): the stone of what is open is lit, and a
// second press shuts it.

import type { CSSProperties, ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { CORNER, type CornerSign, onTheMap } from "../../../../packages/shell/src/app/corner.ts";
import { DeckButton, MapButton } from "../../../../packages/shell/src/ui/Corner.tsx";
import { CLOSE_TIP } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { type OwnButton, RulesButton, SettingsButton } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { type TipWords, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { SoundButton } from "../../../../packages/shell/src/ui/Sound.tsx";
import { UndoButton, undoStands } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { frameCell, usePixels } from "../card.tsx";
import { mapStands } from "../grid.tsx";
import { Cells } from "../painted.tsx";
import type { Model } from "../shape.tsx";
import { DRAWER } from "../shape.tsx";
import { useSignPx } from "../sign-px.ts";
import { INK } from "../skin.tsx";
import { stone } from "./draw.ts";
import { STONE, cornerFoot } from "./room.ts";
import { Speaker } from "./speaker.tsx";

const DECK: TipWords = { title: "Your deck", line: "Every card you own." };
const MAP: TipWords = { title: "The map", line: "This act, and the ways still open to you." };
const HERE: TipWords = { title: "The map", line: "You're looking at it." };

const OnMap = (props: OwnButton) => <MapButton {...props} tip={onTheMap(useStore().game.views, useSnap()) ? HERE : MAP} />;
const letter = (sign: string) => (phone: boolean): ReactNode => <span style={{ fontSize: phone ? 22 : 25, fontWeight: 700, lineHeight: 1, position: "relative", left: phone ? 1 : -2 }}>{sign}</span>;
const picture = (name: string) => (phone: boolean): ReactNode => <span style={{ display: "grid", placeItems: "center", position: "relative", left: phone ? 1 : -2 }}><Glyph name={name} size={phone ? 25 : 27} /></span>;

/** The speaker where it stands by itself: a stone of its own, in the picture of a story, where the first of the corner's is. */
export function SoundStone() {
  const phone = useForm() === "phone";
  return (
    <div style={{ position: "relative", width: STONE[phone ? "phone" : "desk"].w, height: cornerFoot(phone ? "phone" : "desk") }}>
      <OnStone i={0}><SoundButton className="display" style={LOOK}>{SIGNS.sound.sign(phone)}</SoundButton></OnStone>
    </div>
  );
}

/** Each sign of the corner, its drawing and its button. */
const SIGNS: { readonly [K in CornerSign]: { readonly sign: (phone: boolean) => ReactNode; readonly Button: (props: OwnButton) => ReactNode } } = {
  deck: { sign: picture("deck"), Button: (props) => <DeckButton {...props} tip={DECK} /> },
  map: { sign: picture("map"), Button: OnMap },
  wiki: { sign: letter("?"), Button: RulesButton },
  sound: { sign: (phone) => <span style={{ display: "grid", placeItems: "center", position: "relative", left: phone ? 1 : -2 }}><Speaker lies="stone" size={phone ? 25 : 27} /></span>, Button: SoundButton },
  menu: { sign: letter("≡"), Button: SettingsButton },
};

/** The settings' stone over her open workbench: a second press shuts it (as asked, 2026-12-23). */
const Shuts = ({ shuts, ...props }: OwnButton & { readonly shuts: () => void }) => <button type="button" {...useTip(CLOSE_TIP)} data-control="settings-close" aria-label="Settings" aria-expanded="true" {...props} onClick={shuts} />;

/** How a sign's button lies on its stone. */
const LOOK: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", minHeight: 0, minWidth: 0, padding: 0, background: "none", border: 0, boxShadow: "none", color: INK.text };

/** One stone at place `i` from the top, and on it what is pressed. */
function OnStone(props: { readonly i: number; readonly lit?: boolean; readonly children?: ReactNode }) {
  const phone = useForm() === "phone", form = phone ? "phone" : "desk", { w, h } = STONE[form], { i, lit = false } = props;
  const cell = frameCell(usePixels(), phone), cells = (d: number) => Math.round(d / cell);
  return (
    <span data-region="stone" style={{ position: "absolute", right: i % 2 === 0 && !phone ? 5 : 0, top: cornerFoot(form) - (CORNER.length - i) * h, width: w, height: h }}>
      <span aria-hidden="true" style={{ position: "absolute", right: 0, bottom: phone ? 2 : 0, ...(lit ? { filter: `drop-shadow(0 0 ${phone ? 6 : 12}px ${INK.lamp})` } : {}) }}>
        <Cells of={stone(`${cells(phone ? 40 : w)}:${cells(phone ? 40 : h)}:${i + 2}${lit ? ":lit" : ""}`)} cell={cell} />
      </span>
      {props.children}
    </span>
  );
}

/** Between fights UNDO is one more stone under those five, where the shell's own would stand: always on Regular, else only while there is something to take back. The rock goes on there without it, so that nothing else moves as it comes (as asked, 2026-12-24). It stands out of the corner's own box, whose size the drawers go by, and is hidden under them. */
function StopUndo() {
  const sign = useSignPx(), phone = useForm() === "phone", snap = useSnap(), { shown, obs } = snap.model as unknown as Model;
  // The shell hides UNDO over a drawer and over the wiki (its ui/Corner.tsx), and its stone goes with it.
  const covered = useSyncExternalStore(wiki.subscribe, wiki.isOpen, () => false) || snap.shell.drawer !== null;
  const at = (shown ?? obs)?.inner.screen.view;
  // On a run's last page only where it leads back, as the shell's own stands there (its app/App.tsx).
  if (!undoStands(snap) || at === "encounter" || (at === "over" && snap.shell.undoDepth === 0)) return null;
  return (
    <span style={covered ? { visibility: "hidden" } : {}}>
      <OnStone i={CORNER.length}>
        <UndoButton style={{ ...LOOK, letterSpacing: 0, fontSize: sign(phone ? 12 : 13) }} />
      </OnStone>
    </span>
  );
}

/** The five stones; the map's only where there is a map to open, and the others where they always are. `shuts`: they stand on her open workbench (bench.tsx), and what shuts it. */
export function Stones(props: { readonly shuts?: () => void }) {
  const store = useStore(), snap = useSnap(), phone = useForm() === "phone", form = phone ? "phone" : "desk";
  const open: CornerSign | null = props.shuts !== undefined ? "menu" : snap.shell.drawer === DRAWER.deck ? "deck" : snap.shell.drawer === DRAWER.map || (snap.shell.drawer === null && onTheMap(store.game.views, snap)) ? "map" : null;
  const { shown, obs } = snap.model as unknown as Model, stands = mapStands(shown ?? obs);
  return (
    // Its first lesson, which the shell hides a bar on top for, leaves this one in sight.
    <div style={{ position: "relative", width: STONE[form].w, height: cornerFoot(form), visibility: "visible" }}>
      {CORNER.map((name, i) => {
        if (name === "map" && !stands) return null;
        const { sign, Button } = SIGNS[name];
        return (
          <OnStone key={name} i={i} lit={open === name}>
            {name === "menu" && props.shuts !== undefined ? <Shuts className="display" style={LOOK} shuts={props.shuts}>{sign(phone)}</Shuts> : <Button className="display" style={LOOK}>{sign(phone)}</Button>}
          </OnStone>
        );
      })}
      {props.shuts === undefined && <StopUndo />}
    </div>
  );
}

/** The shell's drawers come out of the rock beside that column, where its own row would have them hang under it. */
const DRAWERS_CSS = (w: number): string => `[data-region^="drawer-"]:not([data-spread], [data-region="drawer-settings"]) { --corner-h: 0px; --corner-w: 4px; margin-right: ${w}px; }`;

/** What the shell says over a turn shown again ("Why did I lose?") stands beside that column, which stays in sight: its last button lay under the stones on a phone (2026-12-24). */
const SAID_CSS = `[data-region="lesson"] { left: calc((100% - var(--corner-w, 0px)) / 2); max-width: calc(100% - var(--corner-w, 0px) - 12px); }`;

/** The corner as the shell lays it over every page of a run, its last too (game.ts `Views.corner`). */
export const RunCorner = () => (
  <>
    <style>{`${DRAWERS_CSS(STONE[useForm() === "phone" ? "phone" : "desk"].w)}\n${SAID_CSS}`}</style>
    <Stones />
  </>
);
