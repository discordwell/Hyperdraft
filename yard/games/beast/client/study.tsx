// Ruth's page (views.tsx `Study`): the cards she can work on, each as it is in his deck and equal ones once, in a list that
// scrolls; and beside the list, in a place that never moves, the one pointed at, large, with the card it becomes and what is
// new on it marked. As asked, 2026-12-23: every card of a list is read without pointing, and the one pointed at stands large
// beside the list and never over another. Before that the list drew what each card becomes, and what it is lay over its row.

import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import { Card, Together } from "./pictured.tsx";
import { titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { ListLay } from "../../../packages/shell/src/ui/CardList.tsx";
import { CardList, WITH_TAKEN, listLay, useTaken } from "../../../packages/shell/src/ui/CardList.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BlackBars, Bright, FULL, barsOver, drawBars, tugged } from "./black-bar.tsx";
import { LIST, ListFace } from "./list.tsx";
import { ease, leap, swell } from "./skin/foe-pose.ts";
import { useStop } from "./stop-moves.ts";
import type { Stop } from "./stops.ts";
import { STOPS } from "./stops.ts";
import type { BeastFace } from "./table.tsx";
import { faceOf, readAgainst } from "./table.tsx";
import { HOLDS, PALETTE } from "./skin.tsx";
import { SHORT } from "./trays.tsx";
import type { StudyPlace } from "./views.tsx";
import { MADE_TOP, MadeMark, PAGE_WORK, SomeMade, keptWhy, madeTip, workOf } from "./views.tsx";
import { MAIN_KEY } from "./keys.ts";

/** How Ruth's page lies in `room`: its list, and beside it two large cards where a card becomes another (`pair`). */
export const studyLay = (room: Size, pair: boolean): ListLay => listLay({ w: room.w, h: room.h - ACT_H - GAP_UNDER }, LIST, pair ? 2 : 1);

/** Equal cards on Ruth's page, one entry of the list: the one a press works on, how many are left to work on, and how many she has done on this visit. */
export type Stack = StudyPlace & { readonly key: string; readonly n: number; readonly done: number };

/** The page's places as its list shows them: equal cards once, where the first of them stands. A stack keeps its place, whatever is done to its cards. */
export function stacked(places: readonly StudyPlace[]): readonly Stack[] {
  const all = new Map<string, StudyPlace[]>();
  for (const p of places) {
    const key = `${p.card.card} ${p.card.tier}${p.k === null && !p.made ? " kept" : ""}`;
    all.set(key, [...(all.get(key) ?? []), p]);
  }
  return [...all].map(([key, of]) => {
    const left = of.filter((p) => !p.made);
    return { ...(left[0] ?? of.at(-1)!), key, n: left.length === 0 ? of.length : left.length, done: of.length - left.length };
  });
}

/** The card as he has it now, for the page that would change it: null where the deck holds no such card. */
function nowOf(o: Observation | null, uid: number): BeastFace | null {
  const now = o?.run.deck.find((c) => c.uid === uid);
  return now === undefined ? null : faceOf(now, uid, o);
}

/** A card on Ruth's page as it is, and as it is once she has worked on it, what is new on it marked: `now` is null where she makes it no other card. */
function facesOf(s: Stack, o: Observation): { readonly now: BeastFace | null; readonly then: BeastFace; readonly why: string | null } {
  const work = workOf(o), now = work === "upgrade" && !s.made ? nowOf(o, s.uid) : null, plain = faceOf(s.card, s.uid, o);
  return { now, then: now === null ? plain : readAgainst(plain, now), why: work === "remove" && !s.made ? keptWhy(s.card, s.k, true) : null };
}

/** A card of the list: the button that has her work on it, as it is in his deck. One she is done with stands in its place, marked; one his deck keeps has lost its colours. */
function Listed(props: { readonly s: Stack; readonly o: Observation; readonly at: Size; readonly shown: boolean }) {
  const { s, o } = props;
  const { now, then, why } = facesOf(s, o);
  const face = now ?? then, act = PAGE_WORK[workOf(o)];
  const drawn = <ListFace face={face} n={s.n} at={props.at} zone="study" selected={props.shown} {...(s.made ? { style: { opacity: 0.6 } } : {})} />;
  return (
    <>
      {s.made ? (
        <span role="img" aria-label={madeTip(face).title}>
          {drawn}
        </span>
      ) : why !== null ? (
        <span data-kept="" role="img" aria-label={`${titleOf(face)}. ${why}`} style={{ display: "flex", ...SHORT }}>
          {drawn}
        </span>
      ) : (
        <ActionButton goods actionKey={s.k} tip={null} label={now === null ? `${act.says(titleOf(face))}. ${face.text}` : `${titleOf(now)}. ${now.text} Made better: ${then.text}`} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, ...HOLDS, display: "flex" }}>
          {drawn}
        </ActionButton>
      )}
      {s.made ? <MadeMark /> : s.done > 0 && <SomeMade done={s.done} left={s.n} />}
    </>
  );
}

/** The card pointed at or taken up, large: as it is and, beside it, as she makes it. `up`: it is taken up, and what she does with it is a button under it. `away`: she has it in her hands. */
function LargeCard(props: { readonly s: Stack; readonly o: Observation; readonly lay: ListLay; readonly pair: boolean; readonly up?: boolean; readonly away?: boolean }) {
  const { s, o, lay, pair } = props;
  const { w, h } = lay.large;
  const { now, then, why } = facesOf(s, o), both = pair && now !== null ? [now, then] : [then];
  return (
    <div data-study-large={s.uid} {...WITH_TAKEN} style={{ flex: "none", width: lay.side, paddingTop: LIST.apart.y, display: "flex", flexDirection: "column", gap: GAP_UNDER }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {pair && <span style={{ width: w, height: h }}>{now !== null && <Card face={now} among={both} w={w} h={h} zone="now" tips read />}</span>}
        {pair && now !== null && <Glyph name="raised" size={LIST.between - 12} style={{ transform: "rotate(90deg)" }} />}
        <span data-her-table="" style={{ position: "relative", width: w, height: h, ...(props.away === true ? { visibility: "hidden" } : {}) }}>
          <Card face={then} among={both} w={w} h={h} zone="then" tips read />
          {s.made && <MadeMark />}
        </span>
      </div>
      {why !== null ? (
        <span style={{ fontSize: "var(--fs-md)", lineHeight: 1.3, textAlign: "center" }}>{why}</span>
      ) : (
        <span style={{ display: "flex", alignSelf: pair ? "flex-end" : "center", width: w, height: ACT_H }}>
          {props.up === true && (
            <ActionButton pays actionKey={s.k} tip={null} control={`better-${s.uid}`} style={{ flex: 1, minHeight: ACT_H, whiteSpace: "nowrap" }} attrs={MAIN_KEY}>
              {PAGE_WORK[workOf(o)].act}
            </ActionButton>
          )}
        </span>
      )}
    </div>
  );
}
const GAP_UNDER = 10;
/** The button under the large card, whose room stands empty until a card is taken up. */
const ACT_H = 48;

/** The list and the card pointed at beside it, `room` tall at the most. A press on a card takes it up, and the button under it alone has her work on it (2026-12-23; 2026-12-24). `now`: the newest observation. `at`: the card a step works on as it is told. The first of the list is large until another is pointed at, and the last one pointed at stays. */
export function StudyCards(props: { readonly places: readonly StudyPlace[]; readonly o: Observation; readonly now: unknown; readonly room: { readonly w: number; readonly h: number }; readonly at: number | null }) {
  const { o, room } = props;
  const cards = stacked(props.places), pair = workOf(o) === "upgrade", lay = studyLay(room, pair);
  const [pointed, point] = useState<string | null>(null);
  const taken = useTaken(props.now);
  const large = cards.find((s) => s.uid === props.at) ?? cards.find((s) => s.key === (taken.up ?? pointed)) ?? cards[0];
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: LIST.aside, flex: "0 1 auto", minHeight: 0, maxHeight: room.h }}>
      <Together cards={cards.map((s) => facesOf(s, o)).map(({ now, then }) => now ?? then)}>
        <CardList
          items={cards}
          keyOf={(s) => s.key}
          draw={(s) => <Listed s={s} o={o} at={lay.card} shown={s === large} />}
          lay={lay}
          sizes={LIST}
          tall={room.h}
          name="study"
          point={(s) => s !== null && point(s.key)}
          taken={taken}
          takes={(s) => s.k !== null}
          attrs={{ "data-study-list": "" }}
          rows={{ "data-zone": "study", "data-glide": "" }}
          place={(s) => ({ ...studyPlace(s.uid), ...(s.n > 1 && !s.made ? { "data-study-more": "" } : {}) })}
        />
      </Together>
      {large !== undefined && <LargeCard s={large} o={o} lay={lay} pair={pair} up={taken.up === large.key} away={props.at !== null} />}
    </div>
  );
}

// ---- a card in her hands ------------------------------------------------------------------------------------------------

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
 * where on the page it is worked on; else where the page shows it large.
 */
export function InHerHands(props: { readonly stop: Stop | null; readonly o: Observation; readonly better: CardFaceView | null; readonly w: number; readonly h: number; readonly lifts?: { readonly x: number; readonly y: number } }) {
  const { stop, o, w, h } = props;
  const all = useRef<HTMLDivElement>(null);
  const on = stop?.on === "betters" || stop?.on === "tears" ? stop : null;
  const now = on === null ? null : nowOf(o, on.card);
  const better = on?.on !== "betters" || props.better === null || now === null ? null : readAgainst(faceOf(props.better, on.card, o), now);
  useStop(all, on === null || now === null ? null : `${on.on} ${on.card}`, (el, hands) => {
    const of = (name: string): HTMLElement => el.querySelector<HTMLElement>(`[data-hers="${name}"]`)!;
    const place = document.querySelector<HTMLElement>(`[data-region="study"] [data-study-place="${on!.card}"]`), card = of("card"), from = hands.at(card);
    const home = place === null ? { ...from, x: el.offsetWidth / 2, y: el.offsetHeight / 2 } : hands.at(place), small = place === null ? 1 : Math.min(home.w / w, home.h / h);
    const table = document.querySelector<HTMLElement>('[data-region="study"] [data-her-table]'), held = props.lifts ?? (table === null ? home : hands.at(table));
    // The others of its stack stay where they are.
    if (place !== null && !place.hasAttribute("data-study-more")) hands.takes(place).style.visibility = "hidden";
    const stands = (x: number, y: number, kx: number, ky: number, turn = 0): void => {
      card.style.transform = `translate(${x - from.x}px, ${y - from.y}px) rotate(${turn}deg) scale(${kx}, ${ky})`;
    };
    if (on!.on === "tears") {
      const was = of("was"), other = of("half"), { at, ends } = STOPS.tears;
      return (t) => {
        const up = ease(t, 0, at), u = share(t, at, ends);
        card.style.visibility = "visible";
        stands(mix(home.x, held.x, up), mix(home.y, held.y, up) + 3 * Math.sin(t / 7) * swell(t, 40, at - 10, at), mix(small, 1, up), mix(small, 1, up));
        for (const [half, side] of [[was, -1], [other, 1]] as const) {
          half.style.transform = `translate(${side * (6 * ease(t, at, at + 30) + 0.3 * w * u)}px, ${h * (1.15 * u * u - 0.14 * Math.sin(Math.PI * Math.min(1, u * 2)))}px) rotate(${side * 24 * u}deg)`;
          half.style.opacity = String(1 - ease(u, 0.6, 1));
        }
      };
    }
    const { turned, stops, peels, snaps, gone, ends } = STOPS.betters, mark = of("mark"), sheet = of("sheet");
    let bars: readonly Rect[] = [];
    return (t) => {
      // What is new is looked for until she takes hold: its words may be fitted to it anew after its first frame.
      if (t < peels || bars.length === 0) bars = barsOver(card, w);
      const up = ease(t, 0, turned), back = ease(t, gone - 40, ends), k = mix(mix(small, 1, up), small, back), tug = tugged(t, STOPS.betters), grips = swell(t, stops, peels, peels + 60);
      // It turns over as it comes up, and is a page of a file: what is new on it is blacked out.
      const turns = t < turned ? Math.max(0.04, Math.abs(Math.cos(Math.PI * share(t, 0, turned)))) : 1, wide = k * (1 + 0.012 * tug);
      card.style.visibility = "visible";
      sheet.style.opacity = String(1 - 0.4 * ease(t, ends - 100, ends));
      stands(mix(mix(home.x, held.x, up), home.x, back) + 6 * tug, mix(mix(home.y, held.y, up), home.y, back) - 5 * tug + 3 * grips - leap(t, 0, turned, 6), wide * turns, wide, 2.4 * tug - 0.8 * grips);
      drawBars(card, t < turned / 2 ? [] : bars, t, STOPS.betters, w / FULL);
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
              <Card face={better} among={[now, better]} w={w} h={h} zone="held" />
              <Bright w={w} h={h} />
            </span>
            <BlackBars w={w} h={h} />
            <span data-hers="mark" style={{ position: "absolute", left: "50%", top: 2, width: 0, height: 0, visibility: "hidden" }}>
              <MadeMark style={{ left: 0, top: MADE_TOP - 2 }} />
            </span>
          </>
        )}
        {on.on === "tears" &&
          (["was", "half"] as const).map((half, i) => (
            <span key={half} data-hers={half} style={{ ...whole, clipPath: HALVES[i]! }}>
              <Card face={now} among={[now]} w={w} h={h} zone={i === 0 ? "held" : "half"} />
            </span>
          ))}
      </div>
    </div>
  );
}
