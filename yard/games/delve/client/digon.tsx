// Dig on, on the page after a fight won (2026-12-22; mechanics/course/digon.ts): one control that shows all of its price
// before the press. At its left the face as blocks, those she has dug on here gone; then the ore it gives; then how loud
// this fight was, with this dig; then the boss's own head and who waits with him, who hears it, and on his own plate the
// health he has by now and what each press to come makes of it. Its words are a tooltip.
// A press is seen: on a desk Wren digs a course out of the face in the room behind the page (skin/digs.ts), on a page with
// no room for her the pick comes down on the control's own block (`Swing`). Either way its ore flies up to the pack, and
// what the noise wakes hears it, and only then does the control say who waits now.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { DIG_ON, digOnOreWords } from "../mechanics/course/digon.ts";
import { timesWord } from "../mechanics/course/words.ts";
import { oneOf } from "../mechanics/noise/index.ts";
import { game } from "../content/index.ts";
import { noiseTuning } from "../mechanics/noise/tuning.ts";
import { stepsInWords } from "../mechanics/noise/waits.ts";
import { COURSE, TIER_NAMES } from "../mechanics/types.ts";
import { metalInk } from "./bar.tsx";
import { figureAspect, look } from "./art.tsx";
import { useLively } from "./lively.ts";
import { useComes } from "./won.tsx";
import type { OpenFace } from "./shape.tsx";
import { INK, METAL } from "./skin.tsx";
import { DIG, ROWS, digRoom, struckAt } from "./skin/digs.ts";
import type { DigRoom } from "./skin/digs.ts";
import type { OpenRoom } from "./skin/theatre.tsx";
import { FoeHead } from "./heads.tsx";
import { GrowingFigure, Rise, WaitFigure, grewWords, useGrowing } from "./waits.tsx";

/** Its key among the page's legal actions. */
export const DIG_ON_KEY = `mech:${COURSE}:${DIG_ON}`;

/**
 * The page after a fight opens out of the dark, and its things come up one after another (2026-12-22; won.tsx): it cut from
 * the last foe's fall to a page that was all there.
 */
export function RoomOpens(props: { /** The room is the fight's own, which stays (slabs.tsx): nothing goes dark. */ readonly stays?: boolean }) {
  const lively = useLively(), css = useComes(props.stays === true);
  if (!lively) return null;
  return props.stays === true ? <style>{css}</style> : <OutOfDark long={1.6} z={-1} css={css} />;
}
/** The act's map after it, out of the same dark. */
export const MapOpens = () => (useLively() ? <OutOfDark long={1.2} z={2} css="" /> : null);

function OutOfDark(props: { readonly long: number; readonly z: number; readonly css: string }) {
  return (
    <span data-opens="" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", background: INK.coal, opacity: 0, zIndex: props.z, animation: `delve-room-dark calc(var(--t-slow) * ${props.long}) ease-out` }}>
      <style>{`@keyframes delve-room-dark{from{opacity:1}to{opacity:0}}${props.css}`}</style>
    </span>
  );
}

/** Numbers in a list: "20, 42 and 66". */
const listed = (ns: readonly number[]): string => `${ns.slice(0, -1).join(", ")} and ${ns.at(-1)}`;

/** What a press does, in words: the ore, who waits for it and when he comes in, and how often more she may. */
export function digOnWords(f: OpenFace): string {
  if (f.left === 0) return "This face is dug out.";
  const { who, was } = f.more;
  const goes = was === null ? `Its noise wakes ${oneOf(who.name)} with ${who.hp} health, which waits with ${f.boss} and steps in front of him ${stepsInWords(noiseTuning(game))}.` : `The ${was.name} waiting with ${f.boss} comes with ${who.hp} health, not ${was.hp}.`;
  const grown = was === null ? "" : grewWords(f.grew, was, f.boss);
  return `${grown === "" ? "" : `${grown} `}Take ${digOnOreWords(f)} at ${f.loud} noise. ${goes} You can do this ${timesWord(f.left)}${f.made > 0 ? " more" : ""} here${f.left > 1 ? `, to ${listed(f.steps)} health` : ""}. Once you take or skip what's offered, you leave the face.`;
}

/** What Skip's tooltip adds while she may still dig on and the choice is the page's last (2026-12-23: a first-time player lost the face to it, and nothing had said so). */
export const leavesFace = (f: OpenFace | undefined): string => (f !== undefined && f.left > 0 && f.last === true ? " You leave the face, so you can't dig on." : "");

/** The parts of a dig, each in slow moves of the shell's (320 ms) from the press: when it starts, and how long it takes. */
const over = (from: number, long: number): string => `calc(var(--t-slow) * ${long}) calc(var(--t-slow) * ${from})`;
/** When the blow lands and when what it woke has heard it, in the same: in the room, and on the control alone. */
const BEATS = { room: { blow: DIG.blow, heard: DIG.out }, control: { blow: 0.75, heard: 2.4 } } as const;
/** How long its ore flies to the bar, and when what it woke runs off over the control alone, in the same. */
const ORE_FLIES = 2.4, GOES = 1.1;
const slowMs = (): number => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--t-slow")) || 320;
/**
 * When, in ms from its press, a dig on's blow lands, what it wakes opens its eyes and comes out of its hole (null where the
 * page has no room behind it to show that), it goes on ahead, and the ore is on the bar.
 */
export function digBeats(): { readonly blow: number; readonly eyes: number | null; readonly out: number | null; readonly goes: number; readonly lands: number } {
  const slow = slowMs(), room = document.querySelector("[data-dig-face]") !== null, { blow } = room ? BEATS.room : BEATS.control;
  return { blow: blow * slow, eyes: room ? DIG.heard * slow : null, out: room ? DIG.comes * slow : null, goes: (room ? DIG.turns : GOES) * slow, lands: (blow + ORE_FLIES) * slow };
}
const SWING_CSS = `
@keyframes delve-dig-pick{0%{opacity:0;transform:rotate(-75deg)}18%{opacity:1;transform:rotate(-95deg)}50%{opacity:1;transform:rotate(8deg)}66%{opacity:1;transform:rotate(-10deg)}80%{opacity:1;transform:rotate(-6deg)}100%{opacity:0;transform:rotate(-6deg)}}
@keyframes delve-dig-block{0%,99%{opacity:1}100%{opacity:0}}
@keyframes delve-dig-chip{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(var(--cx),var(--cy)) rotate(200deg)}}
@keyframes delve-dig-ore{0%{opacity:0;transform:scale(.4)}12%{opacity:1;transform:translate(0,-60%) scale(1.25)}30%{opacity:1;transform:translate(0,-75%) scale(1.25)}92%{opacity:1}100%{opacity:0;transform:translate(var(--ox),var(--oy)) scale(.8)}}
@keyframes delve-dig-goes{0%{opacity:0;transform:none;filter:brightness(1.1)}10%{opacity:1}30%{transform:translate(calc(var(--gx) * .3),-26%)}45%{transform:translate(calc(var(--gx) * .5),0)}62%{transform:translate(calc(var(--gx) * .7),-18%)}85%{opacity:1}100%{opacity:0;transform:translate(var(--gx),0)}}
@keyframes delve-dig-grows{0%{transform:none}35%{transform:scale(1.2)}100%{transform:none}}`;

/** Where the chips of a broken block fly, in its own widths. */
const CHIPS = [[-1.6, -1.5], [-0.7, -2.2], [0.8, -2], [1.7, -1.2], [1.4, 0.9]] as const;

/**
 * One dig on as it is seen over the control, touching nothing: its block `n` breaks as the blow lands, and the ore goes up
 * to the pack's count on the bar. With no `room` behind the page it is all here: the pick, the chips, and what the noise
 * woke running off by the page's right side.
 */
function Swing(props: { readonly n: number; readonly h: number; readonly metal: number; readonly ink: string; readonly who: string; readonly room: boolean }) {
  const { h, n, room } = props;
  const ref = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState<{ readonly x: number; readonly y: number; readonly b: number; readonly fx: number; readonly from: readonly [number, number]; readonly ox: number; readonly oy: number; readonly gx: number } | null>(null);
  useLayoutEffect(() => {
    const host = ref.current?.parentElement ?? null;
    const block = host?.querySelectorAll("[data-face-block]")[n - 1];
    const figure = host?.querySelector("[data-waits-for]");
    if (host === null || block === undefined || figure === null || figure === undefined) return;
    const [r, b, f] = [host.getBoundingClientRect(), block.getBoundingClientRect(), figure.getBoundingClientRect()];
    // The page's own scale on the screen, so everything here is in its pixels.
    const k = host.offsetWidth === 0 ? 1 : r.width / host.offsetWidth;
    const count = document.querySelector(`[data-ore="${props.metal}"]`)?.getBoundingClientRect() ?? r;
    const face = room ? document.querySelector("[data-dig-face]")?.getBoundingClientRect() : undefined;
    const from = face === undefined ? ([(b.left + b.width / 2 - r.left) / k, (b.top + b.height / 2 - r.top) / k] as const) : ([(face.left - r.left) / k, (face.top - r.top) / k] as const);
    setAt({ x: (b.left - r.left) / k, y: (b.top - r.top) / k, b: b.width / k, fx: (f.left - r.left) / k, from, ox: (count.left - r.left) / k - from[0], oy: (count.top - r.top) / k - from[1], gx: (innerWidth - f.left) / k });
  }, []);
  const art = look.figureArt(props.who);
  const w = Math.round(Math.min(h * 1.15, h * figureAspect(art)));
  const pick = Math.round(h * 1.15);
  const { blow } = room ? BEATS.room : BEATS.control;
  return (
    <span ref={ref} data-dig-swing={n} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
      <style>{SWING_CSS}</style>
      {at !== null && (
        <>
          {!room && (
            <span style={{ position: "absolute", left: at.fx, top: 0, opacity: 0, "--gx": `${at.gx}px`, animation: `delve-dig-goes ${over(GOES, 2.2)} linear` } as CSSProperties}>
              <span style={{ display: "block", transform: "scaleX(-1)" }}>
                <Art artKey={art} w={w} h={h} fit="contain" />
              </span>
            </span>
          )}
          <span style={{ position: "absolute", left: at.x, top: at.y, width: at.b, height: at.b, boxSizing: "border-box", background: props.ink, border: "1px solid var(--ink)", opacity: 0, animation: `delve-dig-block ${over(0, blow)} linear` }} />
          {!room &&
            CHIPS.map(([cx, cy], i) => (
              <span key={i} style={{ position: "absolute", left: at.x + at.b * 0.3, top: at.y + at.b * 0.3, width: at.b * 0.42, height: at.b * 0.42, background: props.ink, border: "1px solid var(--ink)", opacity: 0, "--cx": `${cx * at.b}px`, "--cy": `${cy * at.b}px`, animation: `delve-dig-chip ${over(blow, 1.1)} ease-out` } as CSSProperties} />
            ))}
          <span style={{ position: "absolute", left: at.from[0] - h * 0.25, top: at.from[1] - h * 0.25, opacity: 0, "--ox": `${at.ox}px`, "--oy": `${at.oy}px`, animation: `delve-dig-ore ${over(blow, ORE_FLIES)} ease-in` } as CSSProperties}>
            <Glyph name="ore" size={Math.round(h * 0.5)} />
          </span>
          {/* Its head's point on the block, turning about the hand that holds it, down and to the left. */}
          {!room && (
            <svg width={pick} height={pick} viewBox="0 0 24 24" style={{ position: "absolute", left: at.x + at.b / 2 - pick * 0.92, top: at.y + at.b / 2 - pick * 0.5, transformOrigin: "12% 96%", opacity: 0, animation: `delve-dig-pick ${over(0, 1.5)} ease-in`, overflow: "visible" }}>
              {[{ ink: INK.key, more: 1.8 }, { ink: null, more: 0 }].map(({ ink, more }) => (
                <g key={more} fill="none" strokeLinecap="butt">
                  <path d="M3 23L15 6" stroke={ink ?? INK.wood} strokeWidth={2.6 + more} />
                  <path d="M5.5 3.5C12 .8 19 3.4 22 12" stroke={ink ?? INK.paper} strokeWidth={3.4 + more} />
                </g>
              ))}
            </svg>
          )}
        </>
      )}
    </span>
  );
}

/**
 * The dig on that has just been pressed here: its number, or null before one, and the face as it was before it, until what
 * the noise wakes has heard it. The control says who waits by that one till then (2026-12-22: it said so at the press,
 * before the pick had come down).
 */
function useDug(face: OpenFace, heard: number): { readonly n: number | null; readonly before: OpenFace | null } {
  const lively = useLively();
  const [seen, setSeen] = useState<{ readonly face: OpenFace; readonly n: number | null; readonly before: OpenFace | null }>({ face, n: null, before: null });
  const dug = face.made > seen.face.made;
  if (face.made !== seen.face.made) setSeen({ face, n: dug && lively ? face.made : null, before: dug && lively ? seen.face : null });
  const { before } = seen;
  useEffect(() => {
    if (before === null) return;
    const id = setTimeout(() => setSeen((s) => ({ ...s, before: null })), slowMs() * heard);
    return () => clearTimeout(id);
  }, [before, heard]);
  return seen;
}

/** The room behind the page after a fight, with Wren at the open face, or null where the page's own things, `taken` px across its middle, leave no room for her. */
export function useOpenRoom(face: OpenFace | undefined, page: { readonly w: number; readonly h: number }, taken: number): OpenRoom | null {
  const lively = useLively();
  const room = face === undefined ? null : digRoom(page.w, page.h, taken);
  if (face === undefined || room === null) return null;
  const name = TIER_NAMES[face.metal];
  return { room, made: face.made, of: face.made + face.left, ore: face.ore, ink: name === undefined ? INK.slateLight : METAL[name], who: look.figureArt(face.wait.kind), lively };
}

/** She in the room a fight was won in (slabs.tsx), whether or not its face stands open. */
export function useOpenFace(face: OpenFace | undefined, room: DigRoom, lively: boolean): OpenRoom {
  const name = face === undefined ? undefined : TIER_NAMES[face.metal];
  return { room, made: face?.made ?? 0, of: face === undefined ? 0 : face.made + face.left, ore: face?.ore ?? 0, ink: name === undefined ? INK.slateLight : METAL[name], who: face === undefined ? "" : look.figureArt(face.wait.kind), lively };
}

/** The dark way out of that room, in parts of a window `h` px tall with a bar of `bar` at its top, for the page to close in on as she goes on (walk.tsx). */
export const wayThrough = (room: DigRoom, h: number, bar: number): { readonly x: number; readonly y: number } => ({ x: room.hole / room.w, y: (bar + 0.63 * (h - bar)) / h });

/** Where a card lies on the stone before her in that room as she strikes it, its near edge under her hammer (raise.tsx), in px of a page `h` tall with a bar of `bar` at its top. */
export function stoneIn(room: DigRoom, h: number, bar: number): { readonly x: number; readonly y: number; readonly w: number } {
  const cell = (h - bar) / ROWS, at = struckAt(room), w = 16;
  return { x: (at.x + w / 2 - 2) * cell, y: bar + (at.y + 7) * cell, w: w * cell };
}

/** The plate his health stands on: dark, as a foe's own is in a fight. */
const HIS_PLATE: CSSProperties = { display: "flex", background: "var(--plate)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--ink)", borderRadius: 4 };

/** Words by the noise: which it is. */
const LOUD_WORDS = "this fight";

/**
 * The control, `h` tall: `k` its key while it is open. `tight`, on a phone's column (150 px): smaller words,
 * and the health on its plate at the heads' feet. `room`: the dig is seen in the room behind the page (`useOpenRoom`).
 */
export function DigOnButton(props: { readonly face: OpenFace; readonly k: ActionKey | null; readonly h: number; readonly tight?: boolean; readonly room?: boolean; readonly style?: CSSProperties }) {
  const { face: f, h } = props;
  const room = props.room === true;
  const tight = props.tight === true;
  const words = digOnWords(f);
  const tip = useTip({ title: "Dig on", line: words });
  const ink = metalInk(f.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  const pip = tight ? 8 : Math.round(h * 0.24);
  // As wide as it has been: each dig takes a figure off its tally, and "You won the fight." beside it went 17 px along (seen in a film, 2026-12-23).
  const box = useRef<HTMLSpanElement | null>(null), widest = useRef(0);
  useLayoutEffect(() => void (widest.current = Math.max(widest.current, box.current?.offsetWidth ?? 0)));
  // On a phone they stand between the line of the ore and the noise and his health, whatever height the column had left.
  const headH = Math.round(tight ? Math.min(h * 0.42, h - 31) : h * 0.8);
  const waitH = Math.round(headH * (tight ? 0.95 : 0.9));
  const { n: swing, before } = useDug(f, (room ? BEATS.room : BEATS.control).heard);
  const { more, left } = before ?? f;
  // Who waits, as he did until he has heard this one; and before any, as he takes in the one the fight's last Work sent him.
  const grows = useGrowing(f.grew, f.more.was ?? f.more.who);
  const who = more.who, was = f.grew === undefined ? more.was : grows.who;
  // 2026-12-22, asked for: the boss's own small head with what he has gained so far, and what this dig adds.
  // 2026-12-23, asked for: the face says without a hover that the numbers are his health, and what each press to come makes
  // of it (over the blocks "16 28 42" read as nothing). So a heart, on his own plate and in the foes' ink: with Wren's own
  // heart a fresh player had read it as health for her (2026-12-22).
  const adds = who.hp - (more.was?.hp ?? 0);
  const steps = (before ?? f).steps;
  const px = tight ? 15 : Math.round(h * 0.4);
  const ore = (
    <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: px, lineHeight: 1 }}>
      <Glyph name="ore" size={px + 2} />
      {`+${f.ore}`}
    </span>
  );
  // 2026-12-23, asked for: the sound that makes the price, between the ore and him who hears it, and that it is this fight's.
  const loud = f.left > 0 && (
    <span aria-hidden="true" data-dig-loud={(before ?? f).loud} style={{ display: "inline-flex", flexDirection: tight ? "row" : "column", alignItems: "center", gap: tight ? 3 : 2, lineHeight: 1 }}>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: tight ? 12.5 : px }}>
        <Glyph name="noise" size={tight ? 12 : px} />
        {(before ?? f).loud}
      </span>
      <span data-dig-loud-of="" style={{ fontFamily: "var(--font-body)", fontSize: tight ? 11 : 12, letterSpacing: "normal", textTransform: "none", whiteSpace: "nowrap" }}>{LOUD_WORDS}</span>
    </span>
  );
  const heads = (
    <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center" }}>
      <FoeHead foe={f.foe} h={headH} />
      <span key={before === null ? swing : "before"} data-waits-for={f.boss} style={{ position: "relative", display: "inline-flex", marginLeft: Math.round(headH * -0.2), ...(swing === null || before !== null ? {} : { animation: `delve-dig-grows ${over(0, 1.2)}` }) }}>
        <GrowingFigure g={f.grew === undefined ? { who, runs: null, gained: null } : grows} h={waitH}>
          <WaitFigure who={who} bare h={waitH} />
        </GrowingFigure>
      </span>
    </span>
  );
  const step = (n: number, i: number) => (
    <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(i === 0 ? { color: INK.rose } : { fontSize: tight ? 11 : Math.round(px * 0.68), opacity: 0.85 }) }}>
      {(was !== null || i > 0) && <span style={{ fontFamily: "var(--font-body)", fontSize: tight ? 10 : 12 }}>→</span>}
      <span data-dig-step={n}>{n}</span>
    </span>
  );
  const tally = (
    <span aria-hidden="true" data-wait-gained={was?.hp ?? 0} data-dig-adds={left > 0 ? adds : undefined} className="display" style={{ display: "inline-flex", flexDirection: tight ? "column" : "row", alignItems: tight ? "flex-end" : "center", gap: tight ? 1 : 4, fontSize: tight ? 12.5 : px, lineHeight: 1 }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: tight ? 2 : 4 }}>
        <Glyph name="foe-health" size={tight ? 11 : px - 2} />
        {was !== null && <span>{was.hp}</span>}
        {steps.slice(0, 1).map(step)}
      </span>
      {steps.length > 1 && <span style={{ display: "inline-flex", alignItems: "center", gap: tight ? 2 : 4 }}>{steps.slice(1).map((n, i) => step(n, i + 1))}</span>}
      {!tight && was !== null && was.rise > 0 && <Rise n={was.rise} size={px} />}
    </span>
  );
  // The face, a block a press: gone as she digs it.
  const blocks = (
    <span aria-hidden="true" style={{ display: "inline-flex", gap: tight ? 2 : 3 }}>
      {Array.from({ length: f.made + f.left }, (_, i) => (
        <span key={i} data-face-block={i < f.made ? "dug" : "stands"} style={{ width: pip, height: pip, boxSizing: "border-box", border: "1px solid var(--ink)", background: i < f.made ? "transparent" : (ink ?? "var(--paper)") }} />
      ))}
    </span>
  );
  const name = (
    <span className="display" style={{ fontSize: tight ? 13 : Math.round(h * 0.32), lineHeight: 1 }}>
      Dig on
    </span>
  );
  return (
    <span ref={box} style={{ position: "relative", display: "inline-flex", height: h, ...props.style }}>
      <ActionButton
        actionKey={f.left > 0 ? props.k : null}
        tip={tip}
        reason={words}
        attrs={{ "data-dig-on": String(f.left), "data-dig-ore": String(f.ore) }}
        style={{ display: "inline-flex", alignItems: "center", justifyContent: tight ? "space-between" : "center", gap: tight ? 4 : Math.round(h * 0.2), height: h, minHeight: h, padding: `0 ${tight ? 7 : 10}px`, whiteSpace: "nowrap", ...(tight ? { width: "100%", letterSpacing: "normal" } : widest.current > 0 ? { minWidth: widest.current } : {}), ...fill }}
      >
        {tight ? (
          <>
            <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "space-evenly", height: h - 6 }}>
              {name}
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {f.left > 0 && ore}
                {blocks}
              </span>
              {loud}
            </span>
            <span style={{ position: "relative", flex: "1 1 auto", height: h - 6 }}>
              <span style={{ position: "absolute", right: 0, top: 0, display: "flex", alignItems: "flex-start" }}>
                {was !== null && was.rise > 0 && <span className="display" style={{ fontSize: 11, lineHeight: 1 }}><Rise n={was.rise} size={10} /></span>}
                {heads}
              </span>
              <span style={{ ...HIS_PLATE, position: "absolute", right: -4, bottom: -1, padding: "2px 4px" }}>{tally}</span>
            </span>
          </>
        ) : (
          <>
            <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: Math.round(h * 0.12) }}>
              {name}
              {blocks}
            </span>
            {f.left > 0 && ore}
            {loud}
            <span style={{ display: "inline-flex", alignItems: "center", gap: Math.round(h * 0.1) }}>
              {heads}
              <span style={{ ...HIS_PLATE, padding: "4px 8px" }}>{tally}</span>
            </span>
          </>
        )}
      </ActionButton>
      {swing !== null && <Swing key={swing} n={swing} h={h} metal={f.metal} ink={ink ?? "var(--paper)"} who={f.wait.kind} room={room} />}
    </span>
  );
}
