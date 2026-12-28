// Dig on, on the page after a fight won (2026-12-22; mechanics/course/digon.ts): the black hole in the floor of the won
// fight's room (slabs.tsx), pressed whole, and beside it the one she feeds by it.
// 2026-12-23, as asked, after a stranger ("'+1, 4 this fight, 16, 24, 34, 46' on one yellow board. I had to point at it to
// understand it."): "one look says what a press gives and what it feeds": in the hole its two words and the one thing it
// gives now, and beside it he who waits with the act's boss, "his own size and his teeth growing with each press". What it
// goes by, and what each press to come makes of him, is its tooltip's. As asked the same evening, after another ("Only the
// hover says the wolf at the boss grows from 34 to 50 to 68 health. I pressed twice first."): on him stands what grows, his
// health and what the next press makes of it, and his blow only where that press changes it.
// A press is seen: Wren digs a course out of the ground at her feet (skin/digs.ts), its ore flies to her tin, and what
// the noise wakes hears it; only then does he who waits grow.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ActionKey, Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { DIG_ON, digOnOreWords } from "../mechanics/course/digon.ts";
import { type ArrivalView, oneOf } from "../mechanics/noise/index.ts";
import { COURSE, TIER_NAMES } from "../mechanics/types.ts";
import { metalInk } from "./bar.tsx";
import { figureAspect, look } from "./art.tsx";
import { useFilms, useLively } from "./lively.ts";
import { useComes } from "./won.tsx";
import type { OpenFace } from "./shape.tsx";
import { game } from "../content/index.ts";
import { waitWords, wakesWords } from "../mechanics/course/road.ts";
import { noiseTuning } from "../mechanics/noise/tuning.ts";
import { foePage } from "./things.tsx";
import { doingArt } from "./foe-looks.ts";
import { INK, METAL, tone } from "./skin.tsx";
import { MOST_FED } from "./skin/cast.ts";
import { DIG } from "./skin/digs.ts";
import type { DigRoom } from "./skin/digs.ts";
import type { OpenRoom } from "./skin/theatre.tsx";
import { useSignPx } from "./sign-px.ts";
import { GrowingFigure, grewWords, grown, useGrowing } from "./waits.tsx";
import { PRESS, enamel } from "./enamel.ts";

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
export function MapOpens() {
  const [opens] = useState(useFilms());
  return opens ? <OutOfDark long={1.2} z={2} css="" /> : null;
}

function OutOfDark(props: { readonly long: number; readonly z: number; readonly css: string }) {
  return (
    <span data-opens="" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", background: INK.coal, opacity: 0, zIndex: props.z, animation: `delve-room-dark calc(var(--t-slow) * ${props.long}) ease-out` }}>
      <style>{`@keyframes delve-room-dark{from{opacity:1}to{opacity:0}}${props.css}`}</style>
    </span>
  );
}

/**
 * What a press does, in words: the ore, and what it makes of him who waits, or whom it wakes. As asked (2026-12-24): "what
 * she gets, what it makes of him; the rest to the wiki", which has how often she may, the price and when he steps in.
 */
function digOnWords(f: OpenFace): string {
  if (f.left === 0) return "This seam is dug out.";
  const { who, was } = f.more;
  const makes =
    was === null
      ? `The noise wakes ${oneOf(who.name)} with ${who.hp} health. It goes to wait with ${f.boss}.`
      : `The ${was.name} waiting with ${f.boss} grows from ${was.hp} health to ${who.hp}${who.hit === was.hit ? "" : `, and its hits from ${was.hit} to ${who.hit}`}.${grewWords(f.grew, was)}`;
  return `You get ${digOnOreWords(f)}. ${makes}`;
}

/** What Skip's tooltip adds while she may still dig on and the choice is the page's last (2026-12-23: a first-time player lost the face to it, and nothing had said so). */
export const leavesFace = (f: OpenFace | undefined): string => (f !== undefined && f.left > 0 && f.last === true ? " You leave the seam, so you can't dig on." : "");

/** How long its ore flies to her tin, in slow moves of the shell's (320 ms). */
const ORE_FLIES = 2.4;
const slowMs = (): number => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--t-slow")) || 320;
/** When, in ms from its press, a dig on's blow lands, what it wakes opens its eyes, comes out of its hole and goes on ahead, and the ore is in her tin. */
export function digBeats(): { readonly blow: number; readonly eyes: number; readonly out: number; readonly goes: number; readonly lands: number } {
  const slow = slowMs();
  return { blow: DIG.blow * slow, eyes: DIG.heard * slow, out: DIG.comes * slow, goes: DIG.turns * slow, lands: (DIG.blow + ORE_FLIES) * slow };
}
const DUG_CSS = `
@keyframes delve-dig-ore{0%{opacity:0;transform:scale(.4)}12%{opacity:1;transform:translate(0,-60%) scale(1.25)}30%{opacity:1;transform:translate(0,-75%) scale(1.25)}92%{opacity:1}100%{opacity:0;transform:translate(var(--ox),var(--oy)) scale(.8)}}
@keyframes delve-dig-grows{0%{transform:scale(var(--was))}45%{transform:scale(1.18)}100%{transform:none}}`;

/** The ore of the dig on just pressed, touching nothing: out of the ground where her pick struck, and up to the count in her tin. */
function OreFlies(props: { readonly h: number; readonly metal: number }) {
  const { h } = props, ref = useRef<HTMLSpanElement>(null);
  const [from, setFrom] = useState<{ readonly x: number; readonly y: number; readonly ox: number; readonly oy: number } | null>(null);
  useLayoutEffect(() => {
    const host = ref.current?.parentElement ?? null, face = document.querySelector("[data-dig-face]")?.getBoundingClientRect();
    if (host === null || face === undefined) return;
    // The page's own scale on the screen, so everything here is in its pixels.
    const r = host.getBoundingClientRect(), k = host.offsetWidth === 0 ? 1 : r.width / host.offsetWidth;
    const count = document.querySelector(`[data-ore="${props.metal}"]`)?.getBoundingClientRect() ?? r;
    setFrom({ x: (face.left - r.left) / k, y: (face.top - r.top) / k, ox: (count.left - face.left) / k, oy: (count.top - face.top) / k });
  }, []);
  return (
    <span ref={ref} data-dig-ore-flies="" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
      {from !== null && (
        <span style={{ position: "absolute", left: from.x - h / 2, top: from.y - h / 2, opacity: 0, "--ox": `${from.ox}px`, "--oy": `${from.oy}px`, animation: `delve-dig-ore calc(var(--t-slow) * ${ORE_FLIES}) calc(var(--t-slow) * ${DIG.blow}) ease-in` } as CSSProperties}>
          <Glyph name="ore" size={h} />
        </span>
      )}
    </span>
  );
}

/**
 * The dig on that has just been pressed here: its number, or null before one; the face as it was before it; and whether what
 * its noise wakes has come out of its hole by now. He who waits is as he was till then (2026-12-22: he grew at the press,
 * before the pick had come down).
 */
type Dug = { readonly n: number | null; readonly before: OpenFace | null; readonly heard: boolean };
function useDug(face: OpenFace): Dug {
  const lively = useFilms();
  const [seen, setSeen] = useState<Dug & { readonly face: OpenFace }>({ face, n: null, before: null, heard: true });
  if (face.made !== seen.face.made) {
    const dug = face.made > seen.face.made && lively;
    setSeen({ face, n: dug ? face.made : null, before: dug ? seen.face : null, heard: !dug });
  }
  const { before, heard } = seen;
  useEffect(() => {
    if (heard) return;
    const id = setTimeout(() => setSeen((s) => ({ ...s, heard: true })), slowMs() * DIG.out);
    return () => clearTimeout(id);
  }, [before, heard]);
  return seen;
}

/** The sign in the dark way goes and comes back in so long, in slow moves. */
const ASIDE = 0.4;
/** What the sign in the dark way wears while `face` is dug at: it goes aside as what a dig on wakes comes out there, which had it on its chest, and stands again when that has gone (as asked, 2026-12-24). The way itself is pressed all the while. `out`: she goes out there herself. */
export function useWaySign(face: OpenFace | undefined, out: boolean): CSSProperties {
  const lively = useLively(), made = face?.made ?? 0, dug = useRef(made), [aside, setAside] = useState(false);
  useEffect(() => {
    const wakes = made > dug.current && lively;
    dug.current = made;
    if (!wakes) return setAside(false);
    const goes = setTimeout(() => setAside(true), slowMs() * (DIG.comes - ASIDE)), back = setTimeout(() => setAside(false), slowMs() * DIG.gone);
    return () => {
      clearTimeout(goes);
      clearTimeout(back);
    };
  }, [made, lively]);
  return { ...(aside || out ? { opacity: 0 } : {}), transition: `opacity calc(var(--t-slow) * ${ASIDE})` };
}

/** She in the room a fight was won in (slabs.tsx), whether or not its face stands open. */
export function useOpenFace(face: OpenFace | undefined, room: DigRoom, lively: boolean): OpenRoom {
  const name = face === undefined ? undefined : TIER_NAMES[face.metal];
  return { room, made: face?.made ?? 0, of: face === undefined ? 0 : face.made + face.left, ore: face?.ore ?? 0, ink: name === undefined ? INK.slateLight : METAL[name], who: face === undefined ? "" : look.figureArt(face.wait.kind), lively };
}

/** How much of the control's width is the hole; he stands on the rest. */
const HOLE = 0.54;
/** The hole of a control that stands at `r`: the room's painting has it there (slabs.tsx). */
export const holeOf = (r: Rect): Rect => ({ ...r, w: Math.round(r.w * HOLE) });

/** How tall he stands by the hole, in px, with his own health and with eight times as much or more, and how large his number is, which stands in a line with what the hole gives. */
const TALL = { desk: { own: 72, most: 136, px: 22 }, phone: { own: 27, most: 50, px: 13 } } as const;
/** He with `hp`, whose own is `own`: how tall, and how long his teeth are (skin/cast.ts `fed`). Each dig is seen on both till he has eight times his own. */
function fedOn(hp: number, own: number, form: "desk" | "phone"): { readonly h: number; readonly teeth: number } {
  const u = Math.min(1, Math.max(0, Math.log2(hp / own) / 3)), t = TALL[form];
  return { h: Math.round(t.own + (t.most - t.own) * u ** 0.8), teeth: Math.ceil(u * MOST_FED) };
}

/**
 * He whom the digs feed, by the hole: as large as his health makes him, and on him his health and what the next press makes
 * of it (`next`; null once the seam is dug out), under the sign the act's map has it by. His blow stands under it only where
 * the press changes that too. Before anybody waits he is a shade, as he comes, with what the press gives him alone. `was`:
 * the health he had, as he takes in a dig.
 */
function Fed(props: { readonly who: ArrivalView; readonly next: ArrivalView | null; readonly own: number; readonly form: "desk" | "phone"; readonly shade: boolean; readonly was: number | null }) {
  const { who, next, own, form, shade, was } = props, { h, teeth } = fedOn(who.hp, own, form), px = useSignPx()(TALL[form].px);
  const art = look.figureArt(who.kind), w = Math.round(h * figureAspect(art));
  return (
    <span data-fed={who.hp} data-fed-teeth={teeth} data-fed-shade={shade ? "" : undefined} style={{ position: "relative", display: "inline-flex", flexDirection: "column", alignItems: "center", transformOrigin: "50% 80%", ...(was === null ? {} : { "--was": fedOn(was, own, form).h / h, animation: "delve-dig-grows calc(var(--t-slow) * 1.4) ease-out" }) } as CSSProperties}>
      <span style={{ display: "block", width: w, height: h, ...(shade ? { filter: "brightness(0) drop-shadow(0 0 1px var(--paper))", opacity: 0.75 } : {}) }}>
        <Art artKey={doingArt(art, teeth === 0 ? null : `fed${teeth}`)} w={w} h={h} fit="contain" />
      </span>
      {/* The boss's crown, as over him on the act's map (a player by hand, 2026-12-27: "a wolf of 16 health comes, now or in the next fight"). */}
      <span style={{ position: "absolute", left: -px * 0.9, top: -px * 0.3, lineHeight: 0 }}><Glyph name="boss" size={Math.round(px * 1.2)} /></span>
      <span className="display" style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2, marginTop: -2, padding: form === "phone" ? "1px 4px" : "2px 8px", ...enamel("iron"), fontSize: px, lineHeight: 1 }}>
        <Grows sign="health" now={shade ? null : who.hp} next={next?.hp ?? null} px={px} />
        {!shade && next !== null && next.hit !== who.hit && <Grows sign="hit" now={who.hit} next={next.hit} px={px} />}
      </span>
    </span>
  );
}

/** A number of his by its sign, and what the next press makes of it: "34 → 50"; what he would come with ("16") before he waits, where an arrow read as a fall of hers (2026-12-27). */
function Grows(props: { readonly sign: "health" | "hit"; readonly now: number | null; readonly next: number | null; readonly px: number }) {
  const { sign, now, next, px } = props;
  return (
    <span data-grows={sign} style={{ display: "inline-flex", alignItems: "center", gap: 3, whiteSpace: "nowrap" }}>
      <Glyph name={sign} size={px} />
      {now !== null && <span>{now}</span>}
      {next !== null && <span style={{ color: tone(INK.rose, 2) }}>{now === null ? next : `→ ${next}`}</span>}
    </span>
  );
}

/** The control in the room's floor, the hole, and beside it on the rest of `r` whom it feeds: `k` its key while it is open. */
export function DigOnButton(props: { readonly face: OpenFace; readonly k: ActionKey | null; readonly form: "desk" | "phone"; readonly r: Rect }) {
  const sign = useSignPx(), { face: f, form, r } = props, phone = form === "phone", open = f.left > 0, px = phone ? 19 : 34;
  const words = digOnWords(f), tip = useTip({ title: "Dig on", line: words });
  const his = f.more.was === null ? wakesWords(f.boss, f.more.who, noiseTuning(game)) : grown(waitWords(f.boss, f.more.was, noiseTuning(game)), f.grew, f.more.was), hisTip = useTip(his, { focusable: false, page: foePage((f.more.was ?? f.more.who).kind) });
  const ink = metalInk(f.metal), fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  const { n: dug, before, heard } = useDug(f), { more } = before === null || heard ? f : before;
  // As the page opens he takes in the one the fight's last Work sent him.
  const grows = useGrowing(f.grew, f.more.was ?? f.more.who), g = f.grew === undefined ? { who: more.was ?? more.who, runs: null, gained: null } : grows;
  const hole = holeOf({ x: 0, y: 0, w: r.w, h: r.h });
  return (
    <span style={{ ...at(r), display: "block", ...fill }}>
      <style>{DUG_CSS}</style>
      <ActionButton
        actionKey={open ? props.k : null}
        tip={tip}
        reason={words}
        {...(open ? {} : { label: "Dig on" })}
        attrs={{ "data-dig-on": String(f.left), "data-dig-ore": String(f.ore) }}
        style={{ ...at(hole), minWidth: 0, minHeight: 0, padding: 0, border: "none", boxShadow: "none", background: "transparent", color: "var(--paper)", opacity: 1 }}
      >
        {open && (
          <span style={{ position: "absolute", inset: 0, display: "flex", flexDirection: phone ? "column-reverse" : "row", alignItems: "center", justifyContent: "center", gap: phone ? 4 : 20, whiteSpace: "nowrap" }}>
            <span {...PRESS} className="display" style={{ paddingInline: phone ? 7 : 10, paddingTop: phone ? 3 : 5, fontSize: sign(phone ? 13 : 20), lineHeight: 1.1 }}>Dig on</span>
            <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: phone ? 3 : 6, fontSize: px, lineHeight: 1 }}>
              {`+${f.ore}`}
              <Glyph name="ore" size={px + 4} />
            </span>
          </span>
        )}
      </ActionButton>
      {/* Regression (a player by hand, 2026-12-27): he pressed the wolf beside the hole to learn what it was, and that dug on. A
          figure's press says who it is, here as everywhere, and only the hole digs. */}
      <span {...hisTip} data-waits-for={f.boss} data-tip-clear="" role="img" aria-label={`${his.title}. ${his.line}`} style={{ position: "absolute", left: hole.w, right: 0, top: 0, bottom: 0, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <GrowingFigure key={dug !== null && heard ? dug : "before"} g={g} h={fedOn((g.who ?? f.more.who).hp, f.own, form).h} bare>
          <Fed who={g.who ?? f.more.was ?? f.more.who} next={open ? more.who : null} own={f.own} form={form} shade={f.grew === undefined && more.was === null} was={before !== null && heard ? (before.more.was ?? before.more.who).hp : null} />
        </GrowingFigure>
      </span>
      {dug !== null && <OreFlies key={dug} h={phone ? 22 : 30} metal={f.metal} />}
    </span>
  );
}
