// What is said as a hunt is won: the hunt's close in the bible (bible/story.ts), one line at the foot of its reward's
// page, with the one who says it. It stands on every page of that reward, over no control and in nobody's way, and
// nothing waits for it.
//
// It is said the first time that hunt is won in a run: a road can meet a hunt twice, and a joke told twice is worse than
// none. It is said by somebody who is there: Bosun and Whisk are cards, which can be given up or left at home. Carmine's
// close is on the picture of a won run instead (views.tsx `Ending`): his fight pays nothing.

import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import type { Speaker } from "../../../packages/lint/src/story/types.ts";
import { storyOf } from "../bible/story.ts";
import { foeId } from "../content/foes.ts";
import { hunterOf } from "../content/keys.ts";
import { nameOf } from "./intro.ts";
import type { PgObs } from "./shape.tsx";
import { ART } from "./shape.tsx";

/** The mates who are cards of the gang's deck, by their card, which is their figure too (art keys). */
const MATES: Partial<Record<Speaker, { readonly card: string; readonly art: string }>> = {
  mate: { card: "grouper", art: "bosun" },
  scout: { card: "goatfish", art: "whisk" },
};

export type Said = { readonly by: string; readonly text: string; readonly art: string };

/** What is said of the hunt just won at the stop she stands on, or null. */
export function saidNow(o: PgObs): Said | null {
  const map = o.run.map;
  const here = map?.stops.find((s) => s.id === map.at);
  if (map === undefined || here?.been !== "taken") return null;
  const { act } = o.run;
  // The last fight of an act has no name on the map: an act has two bosses, and which it was is the hunt just won.
  const story = storyOf(o.won === null ? [] : [o.won]);
  const scene = story.scenes.find((s) => s.act === act && s.fight && (here.kind === "last" ? s.slot === "boss" : s.title === here.name));
  const close = scene?.close;
  if (scene === undefined || close === undefined || close.text === "") return null;
  if (here.name !== undefined && map.stops.some((s) => s.been === "taken" && s.id !== here.id && s.name === here.name)) return null;
  const mate = MATES[close.by];
  if (mate !== undefined && !o.run.deck.some((c) => c.card === mate.card && o.deck?.cards.find((x) => x.uid === c.uid)?.home !== true)) return null;
  const hunter = ART.foe(foeId(hunterOf(o.won ?? scene.key)));
  return { by: nameOf(close.by, story), text: close.text, art: close.by === "player" ? ART.hero : (mate?.art ?? hunter) };
}

/** Half the widest PASS on a phone ("Heal 4, 15 catch"), and a gap. */
const PASS_HALF = 124;

/** The line at the left of the row where a reward's page has its controls (`foot`), which stand at the right, or on a phone in the middle; `alone`: this page has none. */
export function SaidLine(props: { readonly o: PgObs; readonly box: DesignBox; readonly foot: Rect; readonly wide: boolean; readonly alone: boolean }) {
  const said = saidNow(props.o);
  if (said === null) return null;
  const { foot, wide } = props;
  const phone = props.box.form === "phone";
  const pic = phone ? { w: 52, h: PHONE.tap } : wide ? { w: 116, h: 80 } : { w: 72, h: 60 };
  const edge = phone ? PHONE.edge : 24;
  return (
    <div
      data-region="said"
      className="row"
      style={{ position: "absolute", left: edge, bottom: props.box.size.h - foot.y - foot.h + (phone ? PHONE.gap : 12), width: phone && !props.alone ? foot.w / 2 - edge - PASS_HALF : foot.w * 0.6, gap: phone ? 8 : 14, alignItems: "center", flexWrap: "nowrap", pointerEvents: "none" }}
    >
      {/* The line is on their right: the gang's figures face it, a hunter's is drawn facing left. */}
      <span aria-hidden="true" style={{ flex: "none", width: pic.w, height: pic.h, ...(said.art.startsWith("enemy/") ? { transform: "scaleX(-1)" } : {}) }}>
        <Art artKey={said.art} w={pic.w} h={pic.h} fit="contain" />
      </span>
      <p data-line="said" style={{ margin: 0, minWidth: 0, fontSize: phone ? "var(--fs-xs)" : wide ? "var(--fs-lg)" : "var(--fs-md)", lineHeight: phone ? 1.2 : 1.35 }}>
        <span className="display">{said.by}: </span>
        {said.text}
      </p>
    </div>
  );
}
