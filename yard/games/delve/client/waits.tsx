// Who waits with the act's boss (2026-12-22; dig on; mechanics/noise/waits.ts), and who waits in the next fight (an event
// that is dug woke him): his own figure and the health he comes with, beside the boss or the next fights on the act's map,
// and on the page after a fight. His words are a tooltip.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { arrivedStyle, useAlong } from "../../../packages/shell/src/ui/presence.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { FigureId } from "../../../packages/shell/src/game.ts";
import type { ArrivalView } from "../mechanics/noise/index.ts";
import { game } from "../content/index.ts";
import { noiseTuning } from "../mechanics/noise/tuning.ts";
import { nextWords, waitWords } from "../mechanics/course/road.ts";
import { figureAspect, look } from "./art.tsx";
import { useFilms, usePace } from "./lively.ts";
import { useSignPx } from "./sign-px.ts";
import { FoeHead } from "./heads.tsx";
import { INK } from "./skin.tsx";
import { foePage } from "./things.tsx";
import type { AtBoss, AtNext } from "./shape.tsx";
import { enamel } from "./enamel.ts";

/** How much harder each of his hits is than his own. */
export const Rise = (props: { readonly n: number; readonly size: number }) => (
  <span data-wait-rise={props.n} style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
    <Glyph name="rise" size={props.size} />
    {props.n}
  </span>
);

/** The number on a chip of his and the sign beside it, in px. */
export const CHIP = { px: 12, sign: 11 } as const;

/** His figure `h` tall, and the health he has now, by the heart (as asked, 2026-12-23), on a chip at his feet, or at his side (`beside`) where a small figure would stand behind it. `to`: the health he goes up to. `px`: how large its number is. */
export function WaitFigure(props: { readonly who: AtBoss["who"]; readonly h: number; readonly px?: number; readonly to?: number | null; readonly beside?: boolean }) {
  const { h, who } = props;
  const to = props.to ?? null;
  const art = look.figureArt(who.kind), px = useSignPx()(props.px ?? CHIP.px), sign = (CHIP.sign * px) / CHIP.px;
  const w = Math.round(Math.min(h * 1.15, h * figureAspect(art)));
  return (
    <span data-wait-hp={who.hp} data-wait-to={to ?? undefined} style={{ position: "relative", flex: "none", ...(props.beside === true ? { display: "inline-flex", alignItems: "flex-end", height: h } : { display: "inline-block", width: w, height: h }) }}>
      <Art artKey={art} w={w} h={h} fit="contain" />
      <span aria-hidden="true" className="small num" style={{ ...(props.beside === true ? { position: "relative", margin: "0 0 2px -3px" } : to !== null ? { position: "absolute", right: -4, bottom: -4 } : { position: "absolute", left: "50%", bottom: -6, transform: "translateX(-50%)" }), display: "inline-flex", alignItems: "center", gap: 2, padding: "0 4px", ...enamel("iron"), lineHeight: 1.25, whiteSpace: "nowrap", fontSize: px }}>
        <Glyph name="health" size={sign} />
        {to === null ? who.hp : `${who.hp} → ${to}`}
        {to === null && who.rise > 0 && <Rise n={who.rise} size={sign} />}
      </span>
    </span>
  );
}

/**
 * He who waits with the boss, at the notch of the boss's bar where he steps in (as asked, 2026-12-23: "the notch with his
 * head stands on the boss's bar from the fight's first frame, so that whoever counts on ending the boss in one Work sees
 * him there"). The bar is the shell's and its length goes with the health's digits, so its place is read off it: `share`
 * of its length from its left end. It stands in the box that holds the plate, over the bar; on a phone (`on`) on the bar
 * itself, as the boss's body ends at the plate's top and his signs stand under the bar.
 */
export function AtNotch(props: { /** Whose bar it is: it comes with his plate. */ readonly of: FigureId; readonly kind: string; /** Drawn in place of the figure of its `kind`, so wide. */ readonly face?: { readonly node: ReactNode; readonly w: number }; readonly share: number; readonly h: number; readonly words: { readonly title: string; readonly line: string }; readonly on?: boolean; /** The notch has just broken: at which pace (lively.ts). */ readonly breaks?: number }) {
  const { h, share } = props, on = props.on === true, there = useAlong(props.of);
  const me = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState<{ readonly x: number; readonly y: number } | null>(null);
  const tip = useTip(props.words, { focusable: false, page: foePage(props.kind) });
  useLayoutEffect(() => {
    const host = me.current?.parentElement ?? null, bar = host?.querySelector<HTMLElement>("[data-hp-bar]") ?? null;
    if (host === null || bar === null) return;
    const read = (): void => {
      let x = bar.offsetWidth * share, y = 0;
      for (let e: HTMLElement | null = bar; e !== null && e !== host; e = e.offsetParent as HTMLElement | null) [x, y] = [x + e.offsetLeft, y + e.offsetTop];
      if (on) y += bar.offsetHeight / 2;
      setAt((was) => (was !== null && was.x === x && was.y === y ? was : { x, y }));
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const seen = new ResizeObserver(read);
    seen.observe(bar);
    return () => seen.disconnect();
  }, [share, on]);
  // On a light tab of his own, as a dark figure on the dark plate and the place's ground is not to be seen at this size.
  const art = look.figureArt(props.kind), w = props.face?.w ?? Math.round(Math.min(h * 1.5, h * figureAspect(art))), pad = on ? 2 : 3, stem = on ? 0 : 11;
  const [wide, tall] = [w + 2 * pad, h + 2 * pad];
  return (
    <span ref={me} {...(on ? {} : tip)} data-at-notch={props.kind} data-goes-with={props.of} role="img" aria-label={`${props.words.title}. ${props.words.line}`} style={{ position: "absolute", left: (at?.x ?? 0) - wide / 2, top: (at?.y ?? 0) - (on ? tall / 2 : tall + stem), width: wide, height: tall + stem, ...arrivedStyle(there), ...(at === null ? { visibility: "hidden" } : {}), zIndex: "var(--z-live)", ...(on ? { pointerEvents: "none" } : {}), ...(props.breaks === undefined ? {} : { transformOrigin: on ? "50% 0" : "50% 100%", animation: `delve-notch-calls ${320 * props.breaks}ms ease-out backwards` }) } as CSSProperties}>
      {props.breaks !== undefined && <span style={{ position: "absolute", left: wide / 2 - 2, [on ? "top" : "bottom"]: -6, width: 4, height: 16, background: INK.gold, animation: `delve-notch-breaks ${420 * props.breaks}ms ease-out both` }} />}
      {!on && <span style={{ position: "absolute", left: wide / 2 - 1.5, top: tall - 1, width: 3, height: stem + 1, background: "var(--paper)" }} />}
      <span style={{ position: "absolute", inset: `0 0 ${stem}px 0`, padding: pad, boxSizing: "border-box", background: "var(--paper)", borderRadius: 4, boxShadow: "0 0 0 1px var(--ink)" }}>
        {props.face?.node ?? <Art artKey={art} w={w} h={h} fit="contain" />}
      </span>
    </span>
  );
}

/**
 * The ore The Geode grows by at the notches of its bar (2026-12-24, as asked: "seen on the bar as she passes it"): how much,
 * at the last of them the Work as laid takes it past, and as the Work runs at each as its health falls past it, till it shuts.
 */
export function OreAtNotch(props: { readonly of: FigureId; readonly grows: { readonly n: number; readonly share: number; readonly live: boolean }; readonly h: number; readonly on?: boolean }) {
  const { grows, h } = props, pace = usePace(), size = Math.round(h * 0.7), digits = Math.round(h * 0.62);
  return (
    <>
      <style>{CALLED_CSS}</style>
      <AtNotch
        key={grows.live ? grows.n : "told"} of={props.of} kind="ore" share={grows.share} h={h} on={props.on === true} {...(grows.live && pace > 0 ? { breaks: pace } : {})}
        words={{ title: `${grows.n} more ore`, line: "Each notch of its health it comes past puts one more ore in it, from the next time it shuts." }}
        face={{ w: size + digits * 1.3, node: <span className="num" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: h, fontSize: digits, fontWeight: 700, color: INK.coal }}>+{grows.n}<Glyph name="ore" size={size} /></span> }}
      />
    </>
  );
}

/** How long (ms at Normal) the face at a broken notch stays at least, and at most, where nobody steps for it. */
const CALLED = { least: 800, most: 4200 } as const;
const CALLED_CSS = `@keyframes delve-notch-calls{0%{opacity:0;transform:translateY(16px) scale(.4)}45%{opacity:1;transform:translateY(-5px) scale(1.25)}100%{opacity:1;transform:none}}@keyframes delve-notch-breaks{0%{opacity:1;transform:scale(1,1)}100%{opacity:0;transform:scale(5,2.4)}}`;
/**
 * A notch of The King's bar breaks as his health falls past it, and shows whom it brings, till that one has stepped onto
 * her course (2026-12-23, as asked: "If the rule brings him one turn later, let the notch show whom it will bring").
 * `part`: the health from one notch to the next; `stepped`: how many have stepped this turn.
 */
export function NotchCalls(props: { readonly of: FigureId; readonly kind: string; readonly hp: number; readonly max: number; readonly part: number; readonly stepped: number; readonly h: number; readonly words: { readonly title: string; readonly line: string }; readonly on?: boolean }) {
  const { hp, part, stepped } = props, pace = usePace(), was = useRef(hp);
  const [on, setOn] = useState<{ readonly at: number; readonly stepped: number; readonly since: number } | null>(null);
  useLayoutEffect(() => {
    const from = was.current, past = Math.ceil(hp / part) * part;
    was.current = hp;
    if (pace > 0 && hp > 0 && past < from) setOn({ at: past, stepped, since: performance.now() });
  }, [hp, part, pace, stepped]);
  const done = on !== null && stepped > on.stepped;
  useEffect(() => {
    if (on === null) return;
    const t = setTimeout(() => setOn(null), Math.max(0, (done ? CALLED.least : CALLED.most) * pace - (performance.now() - on.since)));
    return () => clearTimeout(t);
  }, [on, done, pace]);
  if (on === null) return null;
  return (
    <>
      <style>{CALLED_CSS}</style>
      <AtNotch key={on.since} of={props.of} kind={props.kind} share={on.at / props.max} h={props.h} words={props.words} on={props.on === true} breaks={pace} />
    </>
  );
}

/** Who the last map showed waiting, with the boss or in the next fight, so that one who has come since, or comes heavier, is seen to come. */
const shown = new Map<string, string>();
const COMES_CSS = `@keyframes delve-wait-comes{0%{opacity:0;translate:110px 0}15%{opacity:1}20%{translate:88px -9px}40%{translate:62px 0}60%{translate:34px -9px}80%{translate:10px 0}90%{translate:3px -5px}100%{translate:0 0}}`;

/** So many who wait in the next fight stand side by side; of more, the first, and how many come with him. */
const SIDE_BY_SIDE = 2;

/** Everyone who waits in the next fight (2026-12-24: See You Downstairs may send several), each as `WaitMark` draws him. `tight`: the first alone where there are more, their number over his shoulder. */
export function WaitMarks(props: { readonly who: AtNext["who"]; readonly h: number; readonly px?: number; readonly beside?: boolean; readonly comes?: true; readonly tight?: true; readonly style?: CSSProperties }) {
  const { who, h, style, tight, ...how } = props, shows = tight === true || who.length > SIDE_BY_SIDE ? who.slice(0, 1) : who;
  const all = useTip({ title: `${who.length} in your next fight`, line: `They stand there from the first turn: ${who.map((w) => `${w.name}, ${w.hp} health`).join("; ")}.` }, { focusable: false });
  if (who.length === 1) return <WaitMark at={{ who: who[0]! }} {...props} />;
  return (
    <span data-group={who.length} style={{ position: "relative", display: "inline-flex", alignItems: "flex-end", gap: 6, width: "max-content", ...style }}>
      {shows.map((w, k) => <WaitMark key={k} nth={k} at={{ who: w }} h={h} {...how} />)}
      {shows.length < who.length && (
        <span {...all} role="img" aria-label={`${who.length} in your next fight`} data-next-more={who.length - shows.length} className="small num" style={{ padding: "0 4px", ...enamel("iron"), lineHeight: 1.25, fontSize: props.px ?? CHIP.px, ...(tight === true ? { position: "absolute", right: -14, top: -6 } : {}) }}>
          +{who.length - shows.length}
        </span>
      )}
    </span>
  );
}

/** He who waits, `h` tall, with his words in a tooltip. `comes`: where he is new, or heavier, he trots up to his place. `nth`: which he is of those who wait in the next fight. */
export function WaitMark(props: { readonly at: AtBoss | { readonly who: ArrivalView }; readonly nth?: number; readonly h: number; readonly px?: number; readonly beside?: boolean; readonly comes?: true; readonly style?: CSSProperties }) {
  const boss = "boss" in props.at;
  const words = "boss" in props.at ? grown(waitWords(props.at.boss, props.at.who, noiseTuning(game)), props.at.grew, props.at.who) : nextWords(props.at.who);
  const tip = useTip(words, { focusable: false, page: foePage(props.at.who.kind) });
  const { who } = props.at, where = "boss" in props.at ? props.at.boss : `next${props.nth ?? 0}`, now = `${who.name}:${who.hp}`, films = useFilms();
  const [is] = useState(() => props.comes === true && films && shown.get(where) !== now);
  useEffect(() => {
    if (props.comes === true) shown.set(where, now);
  }, [where, now, props.comes]);
  return (
    <span {...tip} {...(boss ? { "data-boss-wait": "" } : { "data-next-wait": "" })} role="img" aria-label={`${words.title}. ${words.line}`} style={{ display: "inline-flex", width: "max-content", ...props.style }}>
      {is && <style>{COMES_CSS}</style>}
      <span style={{ display: "inline-flex", ...(is ? { animation: "delve-wait-comes calc(var(--t-slow) * 3) calc(var(--t-slow) * 0.8) linear backwards" } : {}) }}>
        <WaitFigure who={props.at.who} h={props.h} {...(props.px === undefined ? {} : { px: props.px })} {...(props.beside === true ? { beside: true } : {})} />
      </span>
    </span>
  );
}

/**
 * 2026-12-22 (a first player: the wolf he had left at 56 health had 60 at the next win, and nothing he saw had done it).
 * On the page after a fight whose winning Work woke one, it runs up to him who waits with the boss, as it goes, and he
 * takes it in: his health and his hits count up, and what he gained stays over his head.
 */
export type Growing = {
  /** Whom the page shows by now: he who waited, then each step up; null until the first of all has run up. */
  readonly who: ArrivalView | null;
  /** The kind that is running up to him now. */
  readonly runs: string | null;
  /** What he has gained from it, once it is there; null for the first of all. */
  readonly gained: { readonly hp: number; readonly rise: number } | null;
};
/** In slow moves of the shell's from the page's opening: when it sets out, how long it runs, and how long the count takes, in how many steps. */
const RUNS = { at: 1.3, long: 3, counts: 2.4, steps: 8 } as const;

export function useGrowing(grew: AtBoss["grew"], who: ArrivalView): Growing {
  const films = useFilms();
  const [step, setStep] = useState(() => (films && grew !== undefined ? 0 : RUNS.steps));
  useEffect(() => {
    if (step >= RUNS.steps) return;
    const slow = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--t-slow")) || 320;
    const id = setTimeout(() => setStep(step + 1), slow * (step === 0 ? RUNS.at + RUNS.long : RUNS.counts / RUNS.steps));
    return () => clearTimeout(id);
  }, [step]);
  if (grew === undefined) return { who, runs: null, gained: null };
  const { was } = grew;
  if (step === 0) return { who: was, runs: grew.by, gained: null };
  if (was === null) return { who, runs: null, gained: null };
  const up = (from: number, to: number): number => Math.round(from + ((to - from) * step) / RUNS.steps);
  return { who: { ...who, hp: up(was.hp, who.hp), rise: up(was.rise, who.rise), hit: up(was.hit, who.hit) }, runs: null, gained: { hp: who.hp - was.hp, rise: who.rise - was.rise } };
}

const GROWS_CSS = `@keyframes delve-wait-grows{0%{transform:none}35%{transform:scale(1.25)}100%{transform:none}}@keyframes delve-wait-gained{0%{opacity:0;translate:0 10px}100%{opacity:1;translate:0 0}}`;

/** He who waits, as `useGrowing` has him: `children` his figure, the one that runs up to him over it, `h` tall, and what he gained over his head (not where he is `bare`). */
export function GrowingFigure(props: { readonly g: Growing; readonly h: number; readonly bare?: true; readonly children: ReactNode }) {
  const { g, h } = props;
  const [films] = useState(useFilms()), px = useSignPx()(CHIP.px), sign = (CHIP.sign * px) / CHIP.px;
  const art = g.runs === null ? null : look.figureArt(g.runs);
  return (
    <span data-wait-grows={g.runs !== null ? "comes" : g.gained !== null ? "grown" : undefined} style={{ position: "relative", display: "inline-flex" }}>
      <style>{COMES_CSS + GROWS_CSS}</style>
      <span style={{ display: "inline-flex", opacity: g.who === null ? 0 : 1, ...(g.gained !== null && films ? { animation: "delve-wait-grows calc(var(--t-slow) * 1.2)" } : {}) }}>{props.children}</span>
      {art !== null && (
        <span style={{ position: "absolute", left: 0, bottom: 0, zIndex: 1, animation: `delve-wait-comes calc(var(--t-slow) * ${RUNS.long}) calc(var(--t-slow) * ${RUNS.at}) linear backwards` }}>
          <Art artKey={art} w={Math.round(Math.min(h * 1.15, h * figureAspect(art)))} h={h} fit="contain" />
        </span>
      )}
      {g.gained !== null && props.bare !== true && (
        <span aria-hidden="true" data-wait-gains={`${g.gained.hp}/${g.gained.rise}`} className="small num" style={{ position: "absolute", right: -6, bottom: "100%", marginBottom: 1, zIndex: 1, display: "inline-flex", alignItems: "center", gap: 3, padding: "0 4px", ...enamel("iron"), lineHeight: 1.25, whiteSpace: "nowrap", fontSize: px, ...(films ? { animation: "delve-wait-gained var(--t-slow) ease-out" } : {}) }}>
          <Glyph name="health" size={sign} />
          {`+${g.gained.hp}`}
          {g.gained.rise > 0 && (
            <>
              <Glyph name="rise" size={sign} />
              {`+${g.gained.rise}`}
            </>
          )}
        </span>
      )}
    </span>
  );
}

/** What the fight's last Work had already added to him, as a sentence behind another: nothing where it added none. */
export function grewWords(grew: AtBoss["grew"], who: ArrivalView, gave = "had already given"): string {
  if (grew === undefined || grew.was === null || who.hp <= grew.was.hp) return "";
  const rise = who.rise - grew.was.rise;
  return ` What your last Work woke ${gave} it ${who.hp - grew.was.hp} health${rise > 0 ? ` and ${rise} to each hit` : ""}.`;
}

/**
 * His words, and why he is heavier than he was. Regression (a player on a phone, 28 December 2026): he had 50 health on the map and 65 after
 * the next fight, with nothing dug on. The fight's noise had woken another who joined him, and only the words of "Dig on" said so.
 */
export const grown = (words: TipWords, grew: AtBoss["grew"], who: ArrivalView): TipWords => ({ ...words, line: `${words.line}${grewWords(grew, who, "gave")}` });

/** On the page after a fight: the boss's head, and he who waits with him. */
export function WaitsAhead(props: { readonly at: AtBoss; readonly h: number; readonly px?: number }) {
  const { at, h } = props;
  const g = useGrowing(at.grew, at.who);
  return (
    <span data-waits-ahead="" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <FoeHead foe={at.foe} h={h} />
      <GrowingFigure g={g} h={h}>
        <WaitMark at={{ ...at, who: g.who ?? at.who }} h={h} {...(props.px === undefined ? {} : { px: props.px })} />
      </GrowingFigure>
    </span>
  );
}
