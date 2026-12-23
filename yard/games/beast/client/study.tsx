// The cards on Ruth's page (views.tsx `Study`): how large they stand, each drawn as she would make it with what is new on
// it marked, and the card as it is now beside the one pointed at. A fresh player on Hard, 2026-12-22 (shots 0084, 0178):
// the page drew thirteen better faces 151 px wide, their words at 12 px, over a page two thirds empty, and said nowhere
// what a card is now, so they took Surprise! twice because they could not read the rest.

import type { CSSProperties } from "react";
import { useRef } from "react";
import { Card } from "./pictured.tsx";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { BlackBars, Bright, barsOver, drawBars, tugged } from "./black-bar.tsx";
import { LoudOver } from "./fight.tsx";
import { RaisedFace } from "./raised.tsx";
import { TAG_ABOVE } from "./skin.tsx";
import { ease, leap, swell } from "./skin/foe-pose.ts";
import { useStop } from "./stop-moves.ts";
import type { Stop } from "./stops.ts";
import { STOPS } from "./stops.ts";
import type { BeastFace } from "./table.tsx";
import { faceOf, readAgainst } from "./table.tsx";
import { SHORT } from "./trays.tsx";
import { ASPECT, MadeMark, PAGE_WORK, evenRow, keptWhy, madeTip, small, workOf } from "./views.tsx";

/**
 * The widest a card stands on Ruth's page, and the narrowest. At 184 the words of every better card in the pack stand at
 * 13 px or more, 119 of the 121 at 14 or more (at 176 one is at 12 and nine at 13); a deck that does not fit so scrolls.
 */
export const STUDY_MOST = 240;
export const STUDY_LEAST = 184;
/** The room between two cards in a row, and between two rows: the rarity tag hangs over a card's top. */
const APART = { x: 10, y: TAG_ABOVE + 6 } as const;

export type StudyFit = { readonly w: number; readonly h: number; readonly perRow: number; readonly scrolls: boolean };

/** The largest that `n` cards stand at in `room`, whole and in even rows; at the least width where they do not fit so, scrolling. */
export function studyFit(n: number, room: { readonly w: number; readonly h: number }): StudyFit {
  for (let w = STUDY_MOST; ; w--) {
    const h = Math.round(w * ASPECT);
    const across = Math.max(1, Math.floor((room.w + APART.x) / (w + APART.x)));
    const scrolls = Math.ceil(n / across) * (h + APART.y) > room.h;
    if (!scrolls || w <= STUDY_LEAST) return { w, h, perRow: evenRow(n, across), scrolls };
  }
}

/** The row that holds the cards: as wide as `perRow` of them, a tag's room over the first. */
export const studyRows = (size: StudyFit) => ({ gap: `${APART.y}px ${APART.x}px`, width: size.perRow * (size.w + APART.x) - APART.x, paddingTop: APART.y }) as const;

/** The card as he has it now, for the page that would change it: null where the deck holds no such card. */
export function nowOf(o: Observation | null, uid: number): BeastFace | null {
  const now = o?.run.deck.find((c) => c.uid === uid);
  return now === undefined ? null : faceOf(now, uid, o);
}

/** A card on Ruth's page at its size, its Loud chip over its picture where its name leaves it no room (fight.tsx `LoudOver`). */
function Drawn(props: { readonly face: BeastFace; readonly w: number; readonly h: number; readonly zone?: string; readonly tips?: boolean }) {
  const face = small(props.face, props.w);
  return (
    <LoudOver face={face} w={props.w} h={props.h}>
      <Card face={face} w={props.w} h={props.h} zone={props.zone} tips={props.tips === true} />
    </LoudOver>
  );
}

/** What a card on Ruth's page says when it is pointed at: the card as it is now, whole, as large as the better one it stands beside (the shell's `TipWords.beside`). */
export const nowTip = (now: BeastFace, better: BeastFace, w: number, h: number): TipWords => ({
  title: `Now: ${now.title}`,
  line: `${now.text} Made better: ${better.text}`,
  beside: { key: `${now.uid}|${now.title}|${now.text}|${w}`, node: <Drawn face={now} w={w} h={h} tips /> },
});

/** A card on Ruth's page, the button that makes it so, what is new on it marked. One made better on this visit stands in its place, marked as done; one his deck keeps has lost its colours and says why. */
export function StudyCard(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation; readonly k: ActionKey | null; readonly made: boolean; readonly w: number; readonly h: number }) {
  const { uid, o, w, h } = props;
  const work = workOf(o);
  const now = work === "upgrade" && !props.made ? nowOf(o, uid) : null;
  const plain = faceOf(props.card, uid, o);
  const face = now === null ? plain : readAgainst(plain, now);
  const why = work === "remove" && !props.made ? keptWhy(props.card, props.k, true) : null;
  const tip = useTip(props.made ? madeTip(face) : why !== null ? { title: face.title, line: `${face.text} ${why}` } : now === null ? { title: PAGE_WORK[work].says(face.title), line: face.text } : nowTip(now, face, w, h));
  if (props.made)
    return (
      <span {...tip} role="img" aria-label={madeTip(face).title} style={{ position: "relative", display: "flex", flex: "none" }}>
        <span style={{ display: "flex", opacity: 0.6 }}>
          <Drawn face={face} w={w} h={h} zone="study" />
        </span>
        <MadeMark />
      </span>
    );
  if (why !== null)
    return (
      <span {...tip} data-kept="" role="img" aria-label={`${face.title}. ${why}`} style={{ display: "flex", flex: "none", ...SHORT }}>
        <Drawn face={face} w={w} h={h} zone="study" />
      </span>
    );
  return (
    <ActionButton actionKey={props.k} tip={tip} attrs={now === null ? {} : { "data-was": now.title }} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <RaisedFace card={props.card} uid={uid} o={o} w={w} h={h}>
        {/* Pointed at anywhere, its Loud chip and its tag too, it is the card that is asked about. */}
        <span style={{ display: "block", ...(now === null ? {} : { pointerEvents: "none" }) }}>
          <Drawn face={face} w={w} h={h} zone="study" />
        </span>
      </RaisedFace>
    </ActionButton>
  );
}

// ---- a card in her hands ------------------------------------------------------------------------------------------------

/** How much larger than on its page a card is while she has it before her. */
const HELD = 1.22;

/** On a card's place on the page, by its uid: the desk's cards and a phone's tabs. */
export const studyPlace = (uid: number) => ({ "data-study-place": String(uid) });

/** Where a card comes apart: down its middle, in a torn edge. */
const TEAR = [[54, 0], [47, 9], [55, 21], [45, 34], [53, 46], [44, 58], [54, 70], [46, 83], [52, 100]] as const;
const edge = TEAR.map(([x, y]) => `${x}% ${y}%`);
const HALVES = [`polygon(-9% -9%, 54% -9%, ${edge.join(", ")}, 52% 109%, -9% 109%)`, `polygon(109% -9%, 54% -9%, ${edge.join(", ")}, 52% 109%, 109% 109%)`] as const;

const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const share = (t: number, from: number, to: number): number => Math.min(1, Math.max(0, (t - from) / (to - from)));

/**
 * The card that a step on Ruth's page works on, over the page while the step is told (stops.ts): turned over, a page of a
 * file with a black bar on all that is new on it, which she pulls off (black-bar.tsx); or torn in two. `lifts`:
 * where on the page it is worked on, for a page whose places are too small for it; else over its own place.
 */
export function InHerHands(props: { readonly stop: Stop | null; readonly o: Observation; readonly better: CardFaceView | null; readonly w: number; readonly h: number; readonly lifts?: { readonly x: number; readonly y: number } }) {
  const { stop, o, w, h, lifts } = props;
  const all = useRef<HTMLDivElement>(null);
  const on = stop?.on === "betters" || stop?.on === "tears" ? stop : null;
  const now = on === null ? null : nowOf(o, on.card);
  const better = on?.on !== "betters" || props.better === null || now === null ? null : readAgainst(faceOf(props.better, on.card, o), now);
  useStop(all, on === null || now === null ? null : `${on.on} ${on.card}`, (el, hands) => {
    const of = (name: string): HTMLElement => el.querySelector<HTMLElement>(`[data-hers="${name}"]`)!;
    const place = document.querySelector<HTMLElement>(`[data-region="study"] [data-study-place="${on!.card}"]`), card = of("card"), from = hands.at(card);
    const home = place === null ? { ...from, x: el.offsetWidth / 2, y: el.offsetHeight / 2 } : hands.at(place), held = lifts ?? home, small = place === null ? 1 : Math.min(home.w / w, home.h / h);
    if (place !== null) hands.takes(place).style.visibility = "hidden";
    const stands = (x: number, y: number, kx: number, ky: number, turn = 0): void => {
      card.style.transform = `translate(${x - from.x}px, ${y - from.y}px) rotate(${turn}deg) scale(${kx}, ${ky})`;
    };
    if (on!.on === "tears") {
      const was = of("was"), other = of("half"), { at, ends } = STOPS.tears;
      return (t) => {
        const up = ease(t, 0, at), u = share(t, at, ends);
        card.style.visibility = "visible";
        stands(mix(home.x, held.x, up), mix(home.y, held.y, up) + 3 * Math.sin(t / 7) * swell(t, 40, at - 10, at), mix(small, lifts === undefined ? 1.05 : 1, up), mix(small, lifts === undefined ? 1.05 : 1, up));
        for (const [half, side] of [[was, -1], [other, 1]] as const) {
          half.style.transform = `translate(${side * (6 * ease(t, at, at + 30) + 0.3 * w * u)}px, ${h * (1.15 * u * u - 0.14 * Math.sin(Math.PI * Math.min(1, u * 2)))}px) rotate(${side * 24 * u}deg)`;
          half.style.opacity = String(1 - ease(u, 0.6, 1));
        }
      };
    }
    const { turned, stops, peels, snaps, gone, ends } = STOPS.betters, mark = of("mark"), sheet = of("sheet"), larger = lifts === undefined ? HELD : 1;
    // Whole on the page, however near its edge its place is.
    const within = (at: number, side: number, room: number, over: number): number => Math.min(room - (side * larger) / 2 - 8, Math.max((side * larger) / 2 + over, at));
    const to = lifts ?? { x: within(home.x, w, el.offsetWidth, 8), y: within(home.y, h, el.offsetHeight, 16) };
    let bars: readonly Rect[] = [];
    return (t) => {
      // What is new is looked for until she takes hold: its words may be fitted to it anew after its first frame.
      if (t < peels || bars.length === 0) bars = barsOver(card, w);
      const up = ease(t, 0, turned), back = ease(t, gone - 40, ends), k = mix(mix(small, larger, up), small, back), tug = tugged(t, STOPS.betters), grips = swell(t, stops, peels, peels + 60);
      // It turns over as it comes up, and is a page of a file: what is new on it is blacked out.
      const turns = t < turned ? Math.max(0.04, Math.abs(Math.cos(Math.PI * share(t, 0, turned)))) : 1, wide = k * (1 + 0.012 * tug);
      card.style.visibility = "visible";
      sheet.style.opacity = String(1 - 0.4 * ease(t, ends - 100, ends));
      stands(mix(mix(home.x, to.x, up), home.x, back) + 6 * tug, mix(mix(home.y, to.y, up), home.y, back) - 5 * tug + 3 * grips - leap(t, 0, turned, 6), wide * turns, wide, 2.4 * tug - 0.8 * grips);
      drawBars(card, t < turned / 2 ? [] : bars, t, STOPS.betters, w / STUDY_MOST);
      // The end that stuck is torn off, and stays on the card as its mark.
      const last = bars.at(-1), lands = ease(t, snaps, snaps + 150), far = last === undefined ? { x: 0, y: 0 } : { x: last.x + last.w - w / 2, y: last.y + last.h / 2 };
      mark.style.visibility = t < snaps ? "hidden" : "inherit";
      mark.style.transform = `translate(${far.x * (1 - lands)}px, ${far.y * (1 - lands) - leap(t, snaps, snaps + 150, 24)}px) rotate(${-200 * (1 - lands)}deg) scale(${mix(0.7, 1, lands) + 0.35 * swell(t, snaps + 130, snaps + 165, snaps + 240)})`;
    };
  });
  if (on === null || now === null) return null;
  const whole: CSSProperties = { position: "absolute", inset: 0 };
  return (
    <div ref={all} data-in-her-hands={on.on} aria-hidden="true" style={{ ...whole, pointerEvents: "none", zIndex: 5 }}>
      <div data-hers="card" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, visibility: "hidden" }}>
        {better !== null && (
          <>
            <span data-hers="sheet" data-file="" style={whole}>
              <Drawn face={better} w={w} h={h} zone="held" />
              <Bright w={w} h={h} />
            </span>
            <BlackBars w={w} h={h} />
            <span data-hers="mark" style={{ position: "absolute", left: "50%", top: 2, width: 0, height: 0, visibility: "hidden" }}>
              <MadeMark style={{ left: 0, top: -12 }} />
            </span>
          </>
        )}
        {on.on === "tears" &&
          (["was", "half"] as const).map((half, i) => (
            <span key={half} data-hers={half} style={{ ...whole, clipPath: HALVES[i]! }}>
              <Drawn face={now} w={w} h={h} zone={i === 0 ? "held" : "half"} />
            </span>
          ))}
      </div>
    </div>
  );
}
