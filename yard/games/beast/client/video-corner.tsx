// The act's video among what the run holds (2026-12-27): his thumbnail small, how often it has counted, and the plaques, lit as
// they are reached. Pointing at it says its rule again and what comes next. In LAST TO LEAVE THE CAGE it also says who stays in
// the cage: the thumbnail wears the sign of a burst while the turn's end, or the card held, would let that one out, and is grey
// from when it got out until the next one stays.

import { enemyId } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Sitter } from "../mechanics/cage/videos.ts";
import { plaquesAt } from "../mechanics/cage/videos.ts";
import { COUNTS_TO, PLAQUES } from "../mechanics/cage/videos-numbers.ts";
import { VIDEOS } from "../videos/index.ts";
import { gameAt } from "./acts.ts";
import type { BeastObs, CageTurn, EndOffer, Model, PlayPreview } from "./shape.tsx";
import { HOLDS, PALETTE } from "./skin.tsx";
import type { Filmed } from "./video-page.tsx";
import { PlaqueSign, plaqueNext } from "./video-page.tsx";
import { Thumb } from "./video-thumbs.tsx";

/**
 * A fight's page with whether whoever stays in the cage gets out: by the card held as it is played, or by the end pointed at
 * (`on`), else END TURN, as that card would leave it (`then`, cage.tsx `endsAir`).
 */
export function filmedThen(o: BeastObs, ends: readonly EndOffer[], then: readonly EndOffer[], on: EndOffer["payload"] | null, plays: readonly (PlayPreview | null)[]): BeastObs {
  const { video } = o, uid = video?.sits?.uid, payload = on ?? "press";
  if (video === undefined || uid === undefined) return o;
  const played = on === null && plays.length > 0 && plays.every((p) => p !== null && p.things[String(uid)] === undefined);
  const end = [...then, ...ends].find((x) => x.payload === payload);
  return played || end?.sits?.gone !== undefined ? { ...o, video: { ...video, goes: true } } : o;
}

/**
 * The cage while a step is told, with whoever stays there still in it once its door has shut: its push goes on, and nothing of the others is left.
 * Without it the plate counts down to 0 over the one that has just taken its place in there (`shutOn`, fight.tsx).
 */
export function stillIn(cage: CageTurn["cage"] | null, m: Pick<Model, "obs" | "told">): CageTurn["cage"] | null {
  const uid = m.obs?.video?.sits?.uid;
  if (cage === null || m.told?.shut === undefined || m.told.burst || !cage.things.some((x) => x.uid === uid && !x.inCage)) return cage;
  const things = cage.things.map((x) => (x.uid === uid ? { ...x, inCage: true, sits: true as const } : x));
  const push = cage.push + things.reduce((n, x) => n + (x.uid === uid ? x.push : 0), 0);
  return { ...cage, things, push, door: { ...cage.door, short: Math.max(0, push - cage.bars) } };
}

const rooms = (n: number): string => `${n} ${n === 1 ? "room" : "rooms"}`;

/** Who stays in the cage and for how long, or who got out last and what then happens; null while nobody has stayed yet. */
function staysSaid({ sits, left, goes }: NonNullable<Filmed["video"]>, name: (x: Sitter) => string): string | null {
  if (sits !== undefined) return `${name(sits)}, ${sits.rooms === 0 ? "in its first room" : rooms(sits.rooms)}.${goes === true ? " As things stand it gets out this turn." : ""}`;
  if (left === undefined) return null;
  return `${name(left)} got out ${left.rooms === 0 ? "in its first room" : `after ${rooms(left.rooms)}`}.${left.last === true ? "" : " The next one you shut in takes its place."}`;
}

/** What pointing at it says: the rule, who stays in the cage, what it has counted, and the next plaque. */
export function videoTip(o: Filmed): TipWords | null {
  const v = o.video;
  if (v === undefined) return null;
  const { name, rule, counts } = VIDEOS[v.id]!, next = PLAQUES.find((p) => v.n < COUNTS_TO[v.id]![p]);
  const stays = staysSaid(v, (x) => gameAt(o).content.enemies[enemyId(x.enemy)]!.name);
  return { title: name, line: [rule, ...(stays === null ? [] : [stays]), `${counts}: ${v.n}.${next === undefined ? "" : ` ${plaqueNext(v.id, next, o)}`}`].join("\n") };
}

/** The page as a step has told it so far: who stays in the cage, or that nobody does now, stands on it as soon as that is told. */
function asTold(o: Filmed, m: Pick<Model, "obs" | "told">): Filmed {
  const seat = m.told?.seat;
  if (o.video === undefined || seat === undefined) return o;
  const { sits: _, left: __, goes: ___, ...v } = o.video, { sits, left } = m.obs?.video ?? {};
  if (seat === "taken") return { ...o, video: { ...v, ...(sits === undefined ? {} : { sits: { ...sits, rooms: 0 } }) } };
  return { ...o, video: { ...v, ...(left === undefined ? {} : { left }) } };
}

const SIZE = { desk: { thumb: 68, px: 22, plaque: 15, out: 30 }, phone: { thumb: 46, px: 14, plaque: 9, out: 21 } } as const;
/** The thumbnail comes forward and goes back as somebody stays in the cage. */
const TAKES = "@keyframes beast-video-takes { 22%, 60% { transform: scale(1.5); outline-color: var(--focus); } }";

/** Nothing in an act without a video. */
export function VideoItem(props: { readonly o: Filmed }) {
  const m = useSnap().model as unknown as Model, o = asTold(props.o, m), v = o.video;
  const phone = useForm() === "phone", s = SIZE[phone ? "phone" : "desk"], words = videoTip(o), tip = useTip(words ?? { title: "", line: "" });
  if (v === undefined || words === null) return null;
  const reached = plaquesAt(v.id, v.n), goes = v.goes === true, nobody = v.left !== undefined;
  const takes = m.told?.seat === "taken" && levelOf(m.shell.settings.motion) !== "off";
  return (
    <span {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-video={v.id} {...(goes ? { "data-video-goes": "" } : {})} {...(nobody ? { "data-video-nobody": "" } : {})} style={{ display: "inline-flex", alignItems: "center", gap: 7, pointerEvents: "auto", ...HOLDS }}>
      <span style={{ position: "relative", flex: "none", ...(takes ? { zIndex: 1 } : {}) }}>
        {takes && <style>{TAKES}</style>}
        <Thumb id={v.id} act={o.run.act} w={s.thumb} style={{ outline: "1.5px solid var(--btn-frame)", ...(nobody ? { filter: "grayscale(1) brightness(0.6)" } : goes ? { filter: "brightness(0.5)" } : {}), ...(takes ? { animation: "beast-video-takes 900ms ease-in-out", transformOrigin: "0 0" } : {}) }} />
        {goes && (
          <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--hot)", filter: `drop-shadow(0 0 2px ${PALETTE.glass}) drop-shadow(0 0 2px ${PALETTE.glass})` }}>
            <Glyph name="burst" size={s.out} />
          </span>
        )}
      </span>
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
