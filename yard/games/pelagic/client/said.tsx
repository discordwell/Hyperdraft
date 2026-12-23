// What is said as a hunt is won, on the page of its reward: only where what was beaten comes to the whale with her, which
// nothing else on that page shows (bible/story.ts `close`). One line at its edge with the figure of the one who says it,
// on every page of that reward, over no control and in nobody's way; nothing waits for it.
//
// It is said the first time that hunt is won in a run: a road can meet a hunt twice, and it joins her once.

import type { CSSProperties } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { story } from "../bible/story.ts";
import { foeId } from "../content/foes.ts";
import { hunterOf } from "../content/keys.ts";
import { LINE_W, PHONE_LINE_W } from "./frame.ts";
import type { PgObs } from "./shape.tsx";
import { ART } from "./shape.tsx";

export type Said = { readonly by: string; readonly text: string; readonly art: string };

/** What is said of the hunt just won at the stop she stands on, or null. */
export function saidNow(o: PgObs): Said | null {
  const map = o.run.map;
  const here = map?.stops.find((s) => s.id === map.at);
  if (map === undefined || here?.been !== "taken" || here.name === undefined) return null;
  const { act } = o.run;
  const scene = story.scenes.find((s) => s.act === act && s.fight && s.title === here.name);
  const close = scene?.close;
  if (scene === undefined || close === undefined || close.text === "") return null;
  if (map.stops.some((s) => s.been === "taken" && s.id !== here.id && s.name === here.name)) return null;
  const by = story.cast.find((c) => c.id === close.by)?.name;
  if (by === undefined) throw new Error(`client/said.tsx: the story's cast has no ${close.by}`);
  return { by, text: close.text, art: close.by === "player" ? ART.hero : ART.foe(foeId(hunterOf(scene.key))) };
}

/** Half the widest PASS on a phone ("Heal 4, 15 catch"), and a gap. */
const PASS_HALF = 124;

/** The line at the top of the page of a hunt that is won, whose foot has its ground and its controls; on a phone at the left of those (`foot`), which stand in the middle; `alone`: this page has none. */
export function SaidLine(props: { readonly o: PgObs; readonly box: DesignBox; readonly foot: Rect; readonly wide: boolean; readonly alone: boolean }) {
  const said = saidNow(props.o);
  if (said === null) return null;
  const { foot, wide } = props;
  const phone = props.box.form === "phone";
  const pic = phone ? { w: 52, h: PHONE.tap } : wide ? { w: 116, h: 80 } : { w: 72, h: 60 };
  const edge = phone ? PHONE.edge : 24;
  const lies: CSSProperties = !phone ? { left: LINE_W + edge, top: 18, maxWidth: foot.w * 0.6 } : { left: PHONE_LINE_W + edge, bottom: props.box.size.h - foot.y - foot.h + 2, width: !props.alone ? foot.w / 2 - edge - PASS_HALF : foot.w * 0.6 };
  return (
    <div
      data-region="said"
      className="row"
      style={{ position: "absolute", ...lies, gap: phone ? 8 : 14, alignItems: "center", flexWrap: "nowrap", pointerEvents: "none" }}
    >
      {/* The line is on their right: the gang's figures face it, a hunter's is drawn facing left. */}
      <span aria-hidden="true" style={{ flex: "none", width: pic.w, height: pic.h, ...(said.art.startsWith("enemy/") ? { transform: "scaleX(-1)" } : {}) }}>
        <Art artKey={said.art} w={pic.w} h={pic.h} fit="contain" />
      </span>
      {/* On a ground of its own: the hunt's water and its sand are light in one act and dark in the next. */}
      <p data-line="said" className="plate" style={{ margin: 0, padding: phone ? "3px 9px 5px" : "6px 16px 8px", minWidth: 0, fontSize: phone ? "var(--fs-xs)" : wide ? "var(--fs-lg)" : "var(--fs-md)", lineHeight: phone ? 1.2 : 1.35 }}>
        <span className="display">{said.by}: </span>
        {said.text}
      </p>
    </div>
  );
}
