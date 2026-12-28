// The five signs at the top right of every page of a run, in this order in every game (asked for so, 2026-12-24, the speaker
// 2026-12-27): deck, map, wiki, sound, menu, before the battery. The shell lays them over the page and over an open drawer (ui/Corner.tsx), so the press
// that opened the map shuts it, and D and M press the first two. A phone has no room for a second deck beside the map: its
// tapes at the left of the row are the deck's sign there (finder.tsx). Between fights UNDO stands at the row's free end, left
// of them all, as the shell's own would (asked for so, 2026-12-24): always on Regular, else while there is something to take
// back; a fight has its own.

import type { CSSProperties } from "react";
import type { DesignBox, ViewProps } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { DeckButton, MapButton } from "../../../packages/shell/src/ui/Corner.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { RulesButton, SettingsButton } from "../../../packages/shell/src/ui/RunBar.tsx";
import { sortLayout } from "../../../packages/shell/src/ui/Sort.tsx";
import { SORT, sortChoiceOf } from "../../../packages/shell/src/ui/sort.ts";
import { UndoButton, undoStands } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { deckSays } from "./bag.tsx";
import { listAsked } from "./card-now.ts";
import { ROW, SIGNS_H, signsRow } from "./corners.ts";
import { KEY } from "./finder.tsx";
import { rightCorner } from "./phone/bar.tsx";
import type { Model, Shape } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";
import { SoundKey } from "./sound-key.tsx";
import { pageObs } from "./table.tsx";

/**
 * The signs alone take a press: the battery beside them, which the shell's layer reaches over, keeps its words. The sign of
 * what is open now, and of the page one is on, wears the frame of what is picked (keys.ts).
 */
const CSS = `[data-region="corner"] { pointer-events: none; } [data-region="corner"] button { pointer-events: auto; }
[data-region="corner"] button:is([aria-expanded="true"], [aria-pressed="true"]) { border-color: var(--focus) !important; box-shadow: 0 0 0 2px var(--focus); }`;
/** On the smallest phones UNDO's key has its sign alone, as the others have (as asked, 2026-12-24). */
const SIGN_ALONE = `[data-region="corner"] [data-control="undo"] > span { display: none; }`, SMALL = 740;
const MAP_TIP = { title: "The map", line: "Every room on this floor, and the ways between them." };

/**
 * A look at the draw pile (the shell's ui/Sort.tsx) stands at a phone's top, PEEK and DONE at the right of its first row:
 * they end before the signs, which lie over it. Regression (seen on a phone, 2026-12-24): the signs lay over PEEK.
 */
function lookHead(box: DesignBox, cards: number): string {
  const { left, width } = sortLayout(box, cards);
  return `[data-region="${SORT.region}"] > .row:first-child { padding-right: ${Math.max(0, Math.ceil(left + width - rightCorner(box.size.w).map.x))}px; }`;
}

/** UNDO on a page between fights, and on the one a card opens in a fight to pick from (pick-page.tsx), which covers the fight's own. It stands out of the corner's own box, so its coming moves nothing. */
function StopUndo(props: { readonly model: Model; readonly style: CSSProperties }) {
  const { shell } = props.model;
  const o = pageObs(props.model), at = o?.screen.view;
  // On a run's last page only where it leads back, as the shell's own stands there (its app/App.tsx).
  if (!undoStands(props.model) || (at === "encounter" && listAsked(o) === null) || (at === "over" && shell.undoDepth === 0)) return null;
  return <UndoButton style={{ ...props.style, position: "absolute", letterSpacing: 0 }} />;
}

/**
 * It alone, on the painted pages of a story: where the menu's key stands on a page with no health beside it. `signs`: the five signs are in sight
 * and out of reach, so it stands on their own speaker. Regression (2026-12-28): on the page of what healed him between acts it lay over his health.
 */
export function SoundAlone({ box, signs = false }: Pick<ViewProps<Shape>, "box"> & { readonly signs?: boolean }) {
  const phone = box.form === "phone", { w } = box.size, row = signsRow(box.size);
  const right = phone ? (signs ? w - rightCorner(w).sound.x - PHONE.tap : 8) : signs ? row.right + ROW.key + ROW.keyGap : 24;
  return <div className="display" style={{ padding: `${phone ? (PHONE.bar - 38) / 2 : row.y}px ${right}px 0 0`, color: PALETTE.paper }}><SoundKey style={phone ? { ...KEY, width: PHONE.tap, height: 38 } : KEY} /></div>;
}

/** `signs`: false over a painted page of the story, which has none of the five; UNDO alone stands there, where it leads back. */
export function RunCorner({ box, model, signs = true }: ViewProps<Shape> & { readonly signs?: boolean }) {
  const o = pageObs(model);
  if (o === null) return null;
  const hasMap = o.run.map !== undefined;
  if (box.form === "phone") {
    const right = rightCorner(box.size.w), from = right.map.x, look = sortChoiceOf(o);
    const key: CSSProperties = { ...KEY, position: "absolute", top: (PHONE.bar - 38) / 2, width: PHONE.tap, height: 38, fontSize: 18 };
    return (
      <div className="display" style={{ position: "relative", width: box.size.w - from, height: PHONE.bar, color: PALETTE.paper }}>
        <style>{box.size.w < SMALL ? `${CSS}\n${SIGN_ALONE}` : CSS}</style>
        {look !== null && <style>{lookHead(box, look.cards.length)}</style>}
        <StopUndo model={model} style={{ ...key, left: right.undo.x - from, fontSize: 12 }} />
        {signs && hasMap && (
          <MapButton tip={MAP_TIP} style={{ ...key, left: 0 }}>
            <Glyph name="map" size={22} />
          </MapButton>
        )}
        {signs && <RulesButton style={{ ...key, left: right.rules.x - from }} />}
        {signs && <SoundKey style={{ ...key, left: right.sound.x - from }} />}
        {signs && <SettingsButton style={{ ...key, left: right.settings.x - from }} />}
      </div>
    );
  }
  const deck = deckSays(o, o.screen.view === "encounter"), row = signsRow(box.size);
  return (
    <div className="display" style={{ position: "relative", boxSizing: "border-box", width: row.w, height: SIGNS_H, padding: `${row.y}px ${row.right}px 0 0`, color: PALETTE.paper }}>
      <style>{CSS}</style>
      <StopUndo model={model} style={{ ...KEY, left: -(ROW.key + ROW.keyGap), top: row.y, fontSize: 12 }} />
      {signs && <div style={{ display: "flex", alignItems: "center", gap: ROW.keyGap, height: row.h }}>
        <DeckButton n={deck.count} tip={deck.tip} style={KEY}>
          <Glyph name="deck" size={22} />
        </DeckButton>
        {hasMap && (
          <MapButton tip={MAP_TIP} style={KEY}>
            <Glyph name="map" size={22} />
          </MapButton>
        )}
        <RulesButton style={KEY} />
        <SoundKey style={KEY} />
        <SettingsButton style={KEY} />
      </div>}
    </div>
  );
}
