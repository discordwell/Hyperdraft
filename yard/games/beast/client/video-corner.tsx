// The act's video among what the run holds (2026-12-27): his thumbnail small, how often it has counted, and the plaques, lit as
// they are reached. Pointing at it says its rule again and what comes next.

import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { plaquesAt } from "../mechanics/cage/videos.ts";
import { COUNTS_TO, PLAQUES } from "../mechanics/cage/videos-numbers.ts";
import { VIDEOS } from "../videos/index.ts";
import { HOLDS } from "./skin.tsx";
import type { Filmed } from "./video-page.tsx";
import { PlaqueSign, plaqueNext } from "./video-page.tsx";
import { Thumb } from "./video-thumbs.tsx";

/** What pointing at it says: the rule, what it has counted, and the next plaque; of one that is over, that it is. */
export function videoTip(o: Filmed): TipWords | null {
  const v = o.video;
  if (v === undefined) return null;
  const { name, rule, counts } = VIDEOS[v.id]!, next = v.over ? undefined : PLAQUES.find((p) => v.n < COUNTS_TO[v.id]![p]);
  return { title: name, line: [v.over ? `It is over: ${LOST[v.id] ?? ""}` : rule, `${counts}: ${v.n}.${next === undefined ? "" : ` ${plaqueNext(v.id, next, o)}`}`].join("\n") };
}
/** How a video came to be over before its act. */
const LOST: Readonly<Record<string, string>> = { "last-to-leave": "whoever sat in your cage got out." };

const SIZE = { desk: { thumb: 68, px: 22, plaque: 15 }, phone: { thumb: 46, px: 14, plaque: 9 } } as const;

/** Nothing in an act without a video. */
export function VideoItem(props: { readonly o: Filmed }) {
  const phone = useForm() === "phone", s = SIZE[phone ? "phone" : "desk"], words = videoTip(props.o), tip = useTip(words ?? { title: "", line: "" });
  const v = props.o.video;
  if (v === undefined || words === null) return null;
  const reached = plaquesAt(v.id, v.n);
  return (
    <span {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-video={v.id} {...(v.over ? { "data-video-over": "" } : {})} style={{ display: "inline-flex", alignItems: "center", gap: 7, pointerEvents: "auto", ...HOLDS }}>
      <Thumb id={v.id} act={props.o.run.act} w={s.thumb} style={{ outline: "1.5px solid var(--btn-frame)", ...(v.over ? { filter: "grayscale(1) brightness(0.6)" } : {}) }} />
      {/* On a phone the plaques stand under the count. */}
      <span style={{ display: "inline-flex", flexDirection: phone ? "column" : "row", alignItems: "center", gap: phone ? 3 : 7 }}>
        <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: s.px, lineHeight: 1 }}>
          <Glyph name="play" size={Math.round(s.px * 0.8)} />
          <span data-video-count="">{v.n}</span>
        </span>
        <span style={{ display: "inline-flex", gap: 2 }}>
          {PLAQUES.map((p) => (
            <PlaqueSign key={p} of={p} h={s.plaque} off={!reached.includes(p)} />
          ))}
        </span>
      </span>
    </span>
  );
}
