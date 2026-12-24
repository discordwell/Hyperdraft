// The four signs at the top right of every page of a run, in this order in every game (asked for so, 2026-12-24): deck, map,
// wiki, menu, before the battery. The shell lays them over the page and over an open drawer (ui/Corner.tsx), so the press
// that opened the map shuts it, and D and M press the first two. A phone has no room for a second deck beside the map: its
// tapes at the left of the row are the deck's sign there (finder.tsx).

import type { CSSProperties } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { DeckButton, MapButton } from "../../../packages/shell/src/ui/Corner.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { RulesButton, SettingsButton } from "../../../packages/shell/src/ui/RunBar.tsx";
import { deckSays } from "./bag.tsx";
import { ROW, SIGNS_H, signsRow } from "./corners.ts";
import { KEY } from "./finder.tsx";
import { planStands } from "./grid.tsx";
import { rightCorner } from "./phone/bar.tsx";
import type { Shape } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";
import { pageObs } from "./table.tsx";

/**
 * The signs alone take a press: the battery beside them, which the shell's layer reaches over, keeps its words. The sign of
 * what is open now, and of the page one is on, wears the frame of what is picked (keys.ts).
 */
const CSS = `[data-region="corner"] { pointer-events: none; } [data-region="corner"] button { pointer-events: auto; }
[data-region="corner"] button:is([aria-expanded="true"], [aria-pressed="true"]) { border-color: var(--focus) !important; box-shadow: 0 0 0 2px var(--focus); }`;
const MAP_TIP = { title: "The map", line: "Every room on this floor, and the ways between them." };

export function RunCorner({ box, model }: ViewProps<Shape>) {
  const o = pageObs(model);
  if (o === null) return null;
  const hasMap = planStands(o);
  if (box.form === "phone") {
    const right = rightCorner(box.size.w), from = right.map.x;
    const key: CSSProperties = { ...KEY, position: "absolute", top: (PHONE.bar - 38) / 2, width: PHONE.tap, height: 38, fontSize: 18 };
    return (
      <div className="display" style={{ position: "relative", width: box.size.w - from, height: PHONE.bar, color: PALETTE.paper }}>
        <style>{CSS}</style>
        {hasMap && (
          <MapButton tip={MAP_TIP} style={{ ...key, left: 0 }}>
            <Glyph name="map" size={22} />
          </MapButton>
        )}
        <RulesButton style={{ ...key, left: right.rules.x - from }} />
        <SettingsButton style={{ ...key, left: right.settings.x - from }} />
      </div>
    );
  }
  const deck = deckSays(o, o.screen.view === "encounter"), row = signsRow(box.size);
  return (
    <div className="display" style={{ boxSizing: "border-box", width: row.w, height: SIGNS_H, padding: `${row.y}px ${row.right}px 0 0`, color: PALETTE.paper }}>
      <style>{CSS}</style>
      <div style={{ display: "flex", alignItems: "center", gap: ROW.keyGap, height: row.h }}>
        <DeckButton n={deck.count} tip={deck.tip} style={KEY}>
          <Glyph name="deck" size={22} />
        </DeckButton>
        {hasMap && (
          <MapButton tip={MAP_TIP} style={KEY}>
            <Glyph name="map" size={22} />
          </MapButton>
        )}
        <RulesButton style={KEY} />
        <SettingsButton style={KEY} />
      </div>
    </div>
  );
}
