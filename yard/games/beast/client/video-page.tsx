// The page before an act (2026-12-27): three of his videos side by side, each its thumbnail (video-thumbs.tsx), its rule in a
// sentence, and what it counts with its three plaques and the gift each brings. A press on one shoots it, and the run walks on
// into the act. Nothing round them is loud, for they are.
//
// Whether it stands is the board's to say: while it offers a video it offers nothing else (mechanics/cage/videos.ts `picksVideo`).

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { lastActOf } from "../mechanics/cage/last-fight.ts";
import { SHOOT } from "../mechanics/cage/videos.ts";
import type { Plaque } from "../mechanics/cage/videos-numbers.ts";
import { COUNTS_TO, GIFTS, PLAQUES } from "../mechanics/cage/videos-numbers.ts";
import { CAGE } from "../mechanics/types.ts";
import { VIDEOS } from "../videos/index.ts";
import { gameAt } from "./acts.ts";
import type { BeastObs, Model } from "./shape.tsx";
import { HOLDS, PALETTE } from "./skin.tsx";
import { Thumb } from "./video-thumbs.tsx";

/** The videos the page offers now, by id, each with the key that shoots it. */
export type VideoOffer = { readonly id: string; readonly k: ActionKey };
const OFFERS = `mech:${CAGE}:${SHOOT}`;
export const videosAsked = (m: Pick<Model, "legal">): readonly VideoOffer[] => m.legal.flatMap((l) => (l.key.startsWith(OFFERS) ? [{ id: l.key.slice(OFFERS.length), k: l.key }] : []));

/** A page's observation, with its act's video where it has one. */
export type Filmed = Observation & Pick<BeastObs, "video">;

// ---- a plaque -----------------------------------------------------------------------------------------------------------

const METAL: Readonly<Record<Plaque, readonly [light: string, dark: string]>> = { silver: ["#f4f7fa", "#8f9dac"], gold: ["#ffe88a", "#d0911a"], diamond: ["#e2fbff", "#4fb2e6"] };
const PLAQUE_NAME: Readonly<Record<Plaque, string>> = { silver: "Silver plaque", gold: "Gold plaque", diamond: "Diamond plaque" };

/** One of them, `h` high: a plate of its metal with the play mark on it; `off`: not reached yet. */
export function PlaqueSign(props: { readonly of: Plaque; readonly h: number; readonly off?: boolean }) {
  const [light, dark] = METAL[props.of], id = `beast-plaque-${props.of}`;
  return (
    <svg aria-hidden="true" data-plaque={props.of} viewBox="0 0 32 24" width={(props.h * 4) / 3} height={props.h} style={{ flex: "none", display: "block", ...(props.off === true ? { opacity: 0.38 } : {}) }}>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={light} />
        <stop offset="1" stopColor={dark} />
      </linearGradient>
      <rect x="1" y="1" width="30" height="22" rx="4" fill={`url(#${id})`} stroke={PALETTE.glass} strokeWidth="2" />
      <path d="M12 6.5 22 12 12 17.5Z" fill={PALETTE.glass} />
    </svg>
  );
}

/** When a plaque's gift is given: as the act's boss falls, or in the last act, whose boss ends the run, as the plaque is reached. */
export const givenWhen = (o: Filmed): string => (o.run.act === lastActOf(gameAt(o)) ? "as soon as you reach it" : "as this act's boss falls");
const GIFT: Readonly<Record<Plaque, { readonly glyph: string; readonly n: string; readonly says: string }>> = {
  silver: { glyph: "prize", n: String(GIFTS.silver.money), says: `${GIFTS.silver.money} prize money` },
  gold: { glyph: "trophy", n: `1 of ${GIFTS.gold.trophies}`, says: `You also pick one of ${GIFTS.gold.trophies} trophies` },
  diamond: { glyph: "deck", n: `1 of ${GIFTS.diamond.cards}`, says: `You also pick one of ${GIFTS.diamond.cards} rare cards` },
};
export const plaqueTip = (id: string, p: Plaque, o: Filmed): TipWords => ({ title: `${PLAQUE_NAME[p]}: ${COUNTS_TO[id]![p]}`, line: `${GIFT[p].says} ${givenWhen(o)}.` });

/** The same in one sentence, for the count that goes on. */
export const plaqueNext = (id: string, p: Plaque, o: Filmed): string => `At ${COUNTS_TO[id]![p]}: ${GIFT[p].says.replace("You also", "you also")} ${givenWhen(o)}.`;

/** A plaque with the count it stands at, and under it its gift. */
function PlaqueOffer(props: { readonly id: string; readonly p: Plaque; readonly o: BeastObs; readonly px: number }) {
  const { p, px } = props, words = plaqueTip(props.id, p, props.o), tip = useTip(words, { focusable: false });
  const row: CSSProperties = { display: "inline-flex", alignItems: "center", gap: Math.round(px * 0.35), ...HOLDS };
  return (
    <span {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-video-plaque={p} className="display" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: Math.round(px * 0.3), fontSize: px, lineHeight: 1 }}>
      <span style={row}>
        <PlaqueSign of={p} h={Math.round(px * 1.15)} />
        <span>{COUNTS_TO[props.id]![p]}</span>
      </span>
      <span style={{ ...row, fontSize: Math.round(px * 0.82), opacity: 0.92 }}>
        <Glyph name={GIFT[p].glyph} size={Math.round(px * 0.95)} />
        <span>{GIFT[p].n}</span>
      </span>
    </span>
  );
}

// ---- the page -----------------------------------------------------------------------------------------------------------

/** The words' sizes, the room between two of them and between their parts. */
const SIZES = { desk: { rule: 21, counts: 17, plaque: 22, gap: 40, part: 14 }, phone: { rule: 13, counts: 12, plaque: 14, gap: 12, part: 6 } } as const;
/** How much of the room's height a thumbnail takes at the most. */
const THUMB_MOST = 0.5;
const LEAST_OF = 3;

const CSS = `
[data-video-offer] > button { transition: transform 120ms ease-out; }
[data-video-offer] > button > [data-video-thumb] { outline: 3px solid var(--btn-frame); }
[data-video-offer] > button:is(:hover, :focus-visible) { transform: translateY(-4px); background: transparent; outline: none; }
[data-video-offer] > button:is(:hover, :focus-visible) > [data-video-thumb] { outline: 5px solid var(--focus); }
`;

function Offer(props: { readonly offer: VideoOffer; readonly o: BeastObs; readonly w: number; readonly s: (typeof SIZES)[keyof typeof SIZES] }) {
  const { offer: { id, k }, o, w, s } = props, video = VIDEOS[id]!, textPx = useTextPx(), tip = useTip({ title: video.name, line: video.note });
  return (
    <div data-video-offer={id} style={{ width: w, flex: "none", display: "flex", flexDirection: "column", gap: s.part }}>
      <ActionButton actionKey={k} tip={tip} label={`${video.name}. ${video.rule}`} control={`video-${id}`} moveOn="video" attrs={{ "data-offer": `video/${id}` }} style={{ flex: "1 0 auto", padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, color: "inherit", display: "flex", flexDirection: "column", justifyContent: "flex-start", gap: s.part, textAlign: "left", ...HOLDS, whiteSpace: "normal" }}>
        <Thumb id={id} act={o.run.act} w={w} />
        <span data-words="rules" style={{ fontSize: textPx(s.rule), lineHeight: 1.32, fontWeight: "normal" }}>
          <RulesText text={video.rule} size={textPx(s.rule)} tips />
        </span>
      </ActionButton>
      <span style={{ fontSize: textPx(s.counts), lineHeight: 1.2, opacity: 0.85 }}>{video.counts}</span>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        {PLAQUES.map((p) => (
          <PlaqueOffer key={p} id={id} p={p} o={o} px={textPx(s.plaque)} />
        ))}
      </div>
    </div>
  );
}

/** One shot in this run already: its thumbnail in the dark, and when. Regression (a player, 2026-12-28): it was gone from among them, and nothing said why. */
function Shot(props: { readonly id: string; readonly act: number; readonly w: number; readonly s: (typeof SIZES)[keyof typeof SIZES] }) {
  const { id, act, w, s } = props, textPx = useTextPx();
  return (
    <div data-video-shot={id} style={{ width: w, flex: "none", display: "flex", flexDirection: "column", gap: s.part }}>
      <Thumb id={id} act={act} w={w} style={{ filter: "grayscale(0.7) brightness(0.4)" }} />
      <span style={{ fontSize: textPx(s.rule), lineHeight: 1.32, opacity: 0.85 }}>Shot in act {act}</span>
    </div>
  );
}

/** Those offered side by side in the room `w` by `h`; as wide as three stand, however many there are, and the plaques of all on one line, however long a rule is. */
export function VideoPick(props: { readonly offers: readonly VideoOffer[]; readonly o: BeastObs; readonly w: number; readonly h: number }): ReactNode {
  const s = SIZES[useForm() === "phone" ? "phone" : "desk"], n = Math.max(LEAST_OF, props.offers.length), shot = (props.o.shot ?? []).slice(0, n - props.offers.length);
  const w = Math.floor(Math.min((props.w - (n - 1) * s.gap) / n, (props.h * THUMB_MOST * 16) / 9));
  return (
    <div data-region="videos" role="group" aria-label={`Pick a video for Act ${props.o.run.act}`} style={{ display: "flex", justifyContent: "center", gap: s.gap, color: "var(--on-back)" }}>
      <style>{CSS}</style>
      {props.offers.map((offer) => (
        <Offer key={offer.id} offer={offer} o={props.o} w={w} s={s} />
      ))}
      {shot.map((x) => (
        <Shot key={x.id} {...x} w={w} s={s} />
      ))}
    </div>
  );
}

/** What the page is, said once over them. */
export const videoHeading = (act: number): string => `Pick a video for Act ${act}`;
