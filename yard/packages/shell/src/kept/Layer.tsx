// The page of a kept run lies over whatever is on screen, as a drawer that takes the page (ui/Drawer.tsx). What it says is a
// part of its own (Kept.tsx), fetched when a mark is first pressed: the frame stands from the press.

import type { CSSProperties } from "react";
import { useEffect } from "react";
import { later, useLater } from "../app/later.ts";
import type { DesignBox, Rect } from "../game.ts";
import { PHONE } from "../theme/css.ts";
import { Drawer } from "../ui/Drawer.tsx";

export const KEPT = later(() => import("./Kept.tsx"));

const WORDS = { title: "A run you kept", coming: "Loading the run", lost: "The page did not load.", again: "Try again" } as const;

/** What of a desk's page stays in sight round it; a phone's it takes whole. It lies over the game's corner too, where an ending has one (ui/Corner.tsx). */
const ROUND = 28;
/** Its padding and its edge. */
const PAD = 14, EDGE = 2;

const placeOf = ({ size: { w, h }, form }: DesignBox): Rect => (form === "phone" ? { x: 0, y: 0, w, h } : { x: ROUND, y: ROUND, w: w - 2 * ROUND, h: h - 2 * ROUND });

/** What stands where a part of the script is still to come: what it is, or that it did not come and a way to ask for it again. */
export function Coming({ lost, again, phone }: { readonly lost: boolean; readonly again: () => void; readonly phone: boolean }) {
  return (
    <div className="col" role="status" style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12 }}>
      <p style={{ margin: 0 }}>{lost ? WORDS.lost : WORDS.coming}</p>
      {lost && (
        <button type="button" data-control="kept-again" onClick={again} style={phone ? { minHeight: PHONE.tap } : undefined}>
          {WORDS.again}
        </button>
      )}
    </div>
  );
}

export function KeptLayer(props: { readonly box: DesignBox; readonly runId: string }) {
  const phone = props.box.form === "phone", at = placeOf(props.box), part = useLater(KEPT);
  useEffect(() => void KEPT.want(), []);
  const [x, y] = phone ? [PHONE.edge, 0] : [PAD, PAD], edge = phone ? 0 : EDGE;
  const frame: CSSProperties = { boxSizing: "border-box", width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: `${y}px ${x}px`, ...(phone ? {} : { border: `${EDGE}px solid var(--paper)`, borderRadius: "var(--radius)" }) };
  return (
    <Drawer title={WORDS.title} kind="kept" full={at}>
      <div className="ink" data-sheet={phone ? "" : undefined} style={frame}>
        {part.it !== null ? (
          <part.it.KeptRunPage runId={props.runId} room={{ w: at.w - 2 * (x + edge), h: at.h - 2 * (y + edge) }} phone={phone} />
        ) : (
          <Coming lost={part.lost} again={() => void KEPT.want()} phone={phone} />
        )}
      </div>
    </Drawer>
  );
}
