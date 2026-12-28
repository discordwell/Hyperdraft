// Who sleeps in the rock beside the seam (2026-12-22; skin/den.ts) on the page: his hollow past the course's last block, the
// marks between the seam and him, and his health; what this Work does to him is a sign over him, its words in his hover. While a Work is replayed the rings of its noise run
// from their blocks to the marks they light (heard.ts), over the course.

import { type CSSProperties, useEffect, useRef } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import { ChipFace } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { look } from "./art.tsx";
import { type HeardNow, RING, type Ringing, WAKE, heardBefore, heardNow } from "./heard.ts";
import { keptAt } from "./keeps.tsx";
import { useLively } from "./lively.ts";
import { isPhone } from "./phone/fight.tsx";
import type { DelveObs, Model, NoiseView, Place } from "./shape.tsx";
import { sleeps } from "./skin/alive.ts";
import { unitOf } from "./skin/rooms.ts";
import { Rise } from "./waits.tsx";
import { foeTouched, headEdge } from "./answers.ts";
import { DEN, type DenLook, boxOf, heardMark, marksOf, whole } from "./skin/den.ts";
import { type FightLayout, type Wakes, blockAt, encounterOf, noiseOf, pageObs, wakeWords, wakesOf } from "./table.tsx";

/** How wide his health is with the heart before it and his sleep after it, of three figures; and what each hit of his is harder, behind it, of two. */
const HEALTH_W = 72, RISE_W = 38;
/** How far that stands in from his hollow's right edge: out of a phone's narrow one toward Work, so it leaves the seam's ore beside him in sight. */
const healthRight = (l: FightLayout, w: number): number => (isPhone(l) ? Math.min(2, Math.max(l.den.w - w, l.den.x + l.den.w + 2 - l.work.x)) : 2);

/**
 * What the Work as laid does to who sleeps by the seam. As asked (2026-12-23) it is no word on his hollow: his sleep after his
 * health, the waves and his health's broken frame show it, and the three words are in his hover. Null
 * with nothing laid, nobody asleep, or the fight won by it and him not woken.
 */
export function denDoes(o: DelveObs, wakes: Wakes | null): "sleeps" | "stirs" | "wakes" | null {
  const now = noiseOf(o), after = o.turn?.after;
  if (wakes !== null) return "wakes";
  if (now === null || now.next === null || o.row.length === 0 || after === undefined || after.won || after.noise === null) return null;
  return after.noise.level > now.level ? "stirs" : "sleeps";
}

/** Whether one of `kind` has come in since the page's turn began, as far as the replay has come. */
function cameUp(m: Model, kind: string): boolean {
  const were = new Set((encounterOf(pageObs(m)?.inner ?? null)?.enemies ?? []).map((e) => e.uid));
  const now = new Map((encounterOf(m.obs?.inner ?? null)?.enemies ?? []).map((e) => [e.uid, e.enemy as unknown as string]));
  return (m.view?.inner.encounter?.enemies ?? []).some((e) => !were.has(e.uid) && (now.get(e.uid) ?? kind) === kind);
}

/**
 * How many waves are left and what they wake, then what makes one. As asked (2026-12-23), word for word: "3 more waves wake it:
 * 61 health, each hit 4 harder. Digging and noise make waves." So it says "it" of a Hall Miner too, and so do the lines that stand
 * with it. What a wave holds is drawn by the seam, and why he is heavier is in the wiki.
 */
const wavesLeft = (n: number, he: NonNullable<NoiseView["next"]>): string => `${n} more ${n === 1 ? "wave wakes" : "waves wake"} it: ${he.hp} health${he.rise > 0 ? `, each hit ${he.rise} harder` : ""}.`;

/** The words over who sleeps by the seam: what he is, and what wakes him. `laid`: a Work is laid that lets him sleep. */
export function sleeperWords(n: NoiseView, laid = false): { readonly title: string; readonly line: string } {
  if (n.next === null) return { title: "An empty hollow", line: "What slept here is up. No more noise wakes anything in this fight." };
  // Where the first the dark hears wakes him, each noise is a wave of its own (skin/den.ts `marksOf`).
  const left = n.wakesAt === 1 ? Math.ceil(n.of - n.heard) : n.wakesAt - n.marks;
  return { title: laid ? "This Work lets it sleep" : `${n.next.name}, ${n.marks === 0 ? "asleep" : "stirring"}`, line: `${wavesLeft(left, n.next)} Digging and noise make waves.` };
}

/** The words over one the Work as laid stirs. */
export function stirWords(now: NoiseView, after: NoiseView): { readonly title: string; readonly line: string } {
  return { title: "This Work stirs it", line: `It turns over and sleeps on.${now.next === null ? "" : ` ${wavesLeft(now.wakesAt - after.marks, now.next)}`}` };
}

const px = (n: number): string => `${Math.round(n * 10) / 10}px`;

/** How he shakes himself, how his eyes are open, and how he is up out of his hollow and the marks with him. */
const WAKES_CSS = `@keyframes delve-winds{12%{transform:translate(calc(var(--knock) * -.5),0)}30%{transform:translate(calc(var(--knock) * .6),0)}50%{transform:translate(calc(var(--knock) * -1),calc(var(--knock) * -.4))}70%{transform:translate(var(--knock),0)}88%{transform:translate(calc(var(--knock) * -1),calc(var(--knock) * -.6))}}@keyframes delve-shuts{to{opacity:0}}@keyframes delve-opens{0%{opacity:0;transform:none}1%{opacity:1;transform:scale(1.22)}50%{opacity:1;transform:scale(.97)}}@keyframes delve-leaves{to{transform:translateY(calc(var(--knock) * -23))}}`;
/** His eyes are open and he is still again in so long, and he is up out of his hollow: ms. */
const OPENS = 150, LEAVES = 70;
/** He, or the rock round him, shakes from `from` ms on, by so many px. */
const winds = (played: (ms: number) => string, from: number, by: number) => ({ ["--knock" as never]: px(by), animation: `delve-winds ${played(WAKE.winds)} ${played(from)} linear` });
/** How a ring goes, is gone, and what it lights is there; and how he takes it, by which of its swing's rings it is. Two names for the last, so that the next swing's moves him again. */
const RINGS_CSS = `@keyframes delve-hushed{from{opacity:1}to{opacity:0;transform:scale(.3)}}@keyframes delve-rings{from{opacity:1;transform:translate(var(--from-x),var(--from-y)) scale(.3)}to{opacity:1;transform:none}}@keyframes delve-unheard{from{opacity:1;transform:scale(.4)}to{opacity:0;transform:scale(1.1)}}@keyframes delve-lights{from{opacity:0}1%{opacity:1;transform:translateX(var(--knock))}}${[0, 1].map((k) => `@keyframes delve-takes-${k}{30%{transform:translate(var(--knock),0)}65%{transform:translate(calc(var(--knock) * -.4),0)}}`).join("")}`;
/** A mark stands out toward him by this much as it lights, and settles, in cells; and in so long, ms. */
const LIT = { out: 1, ms: 160 } as const;

/** How the replay's times are played: not at all where nothing moves. */
function usePlayed(): ((ms: number) => string) | null {
  const lively = useLively(), k = speedFactor[useSnap().shell.settings.speed];
  return lively ? (ms) => `${Math.round(ms * k)}ms` : null;
}

/** The picture's cells, in px on the page. */
const cellOf = (r: Rect): number => Math.min(r.w / DEN.w, r.h / DEN.h);

/** The marks a Work under way has lit: each is there from when its ring arrives. */
function Lit(props: { readonly den: Rect; readonly look: DenLook; readonly from: number; readonly heard: HeardNow; readonly played: ((ms: number) => string) | null }) {
  const marks = marksOf(props.look.waves, props.look.of), u = cellOf(props.den), foot = props.den.h;
  const by = new Map(props.heard.rings.flatMap((r) => (r.lights === null ? [] : [[r.lights, r] as const])));
  return marks.slice(0, Math.floor(props.heard.noise)).map((m, i) => {
    if (i < props.from) return null;
    const b = boxOf(m), r = by.get(i);
    const comes: CSSProperties = r === undefined || props.played === null ? {} : { animation: `delve-lights ${props.played(LIT.ms)} ${props.played(r.wait + RING.ms)} ease-out backwards`, ["--knock" as never]: px(LIT.out * u) };
    return <span key={i} data-den-lit={i} style={{ ...place({ x: b.x * u, y: foot - (b.y + b.h) * u, w: b.w * u, h: b.h * u }), display: "block", lineHeight: 0, ...comes }} dangerouslySetInnerHTML={{ __html: heardMark(m).svg({ w: b.w * u, h: b.h * u }) }} />;
  });
}

/** The rings of the Work under way, each from the block that was struck to the mark it lights. One nobody hears dies away over its block, and a mark that is hushed where it stood. */
function Rings(props: { readonly l: FightLayout; readonly look: DenLook; readonly rings: readonly Ringing[]; readonly played: (ms: number) => string }) {
  const { l, played } = props, marks = marksOf(props.look.waves, props.look.of), u = cellOf(l.den), foot = l.den.y + l.den.h;
  return props.rings.map((r) => {
    const at = r.hushed ?? r.lights, own = marks[Math.min(at ?? 0, marks.length - 1)]!, m = r.hushed === undefined ? whole(own) : own;
    const b = boxOf(m), w = b.w * u, h = b.h * u;
    const block = r.from >= 0 ? blockAt(l.course, r.from) : ((r.relic === undefined ? null : keptAt(r.relic)) ?? l.beside), mid = { x: block.x + block.w / 2, y: block.y + block.h / 2 };
    const to = at === null ? { x: mid.x - w / 2, y: mid.y - h / 2 } : { x: l.den.x + b.x * u, y: foot - (b.y + b.h) * u };
    const goes = { ["--from-x" as never]: px(mid.x - to.x - w / 2), ["--from-y" as never]: px(mid.y - to.y - h / 2), animation: `${r.hushed !== undefined ? "delve-hushed" : at === null ? "delve-unheard" : "delve-rings"} ${played(RING.ms)} ${played(r.wait)} linear` } as CSSProperties;
    return <span key={r.key} data-ring={r.lights ?? "unheard"} data-ring-from={r.from} aria-hidden="true" style={{ ...place({ x: to.x, y: to.y, w, h }), display: "block", lineHeight: 0, opacity: 0, pointerEvents: "none", zIndex: 5, ...goes }} dangerouslySetInnerHTML={{ __html: heardMark(m).svg({ w, h }) }} />;
  });
}

/** How he takes the rings of the newest swing: a start at each, the harder the nearer its mark. */
function takes(rings: readonly Ringing[], marks: number, u: number, played: (ms: number) => string): CSSProperties {
  const last = rings.at(-1)?.event, now = rings.filter((r) => r.event === last && r.lights !== null);
  const end = now.at(-1);
  if (end === undefined) return {};
  return { ["--knock" as never]: px(u * (.5 + 1.5 * (end.lights! + 1) / marks)), animation: `delve-takes-${end.event % 2} ${played(RING.ms)} ${played(end.wait + RING.ms)} ease-out` };
}

/**
 * The one asleep in the rock beside the seam as the turn stands: the marks heard, those the Work as laid would fill, and him
 * uneasy where it would stir him or wake him. While a card is laid, or held over a block, his hover says which of the three
 * this Work does (`denDoes`). As the Work is replayed its rings light the marks. Once he is up the hollow is empty.
 */
export function Den(props: { readonly m: Model; readonly o: DelveObs; readonly l: FightLayout; readonly place: Place }) {
  const { m, o, l } = props;
  const played = usePlayed(), phone = isPhone(l), r = l.den;
  const noise = noiseOf(o)!, wakes = wakesOf(o.turn?.after), up = wakes !== null && cameUp(m, wakes.kind);
  const now: NoiseView = up ? { ...noise, next: null } : noise, after = up ? noise : (o.turn?.after.noise ?? noise);
  const passed = after.level - now.level, does = up ? null : denDoes(o, wakes);
  const words = up || now.next === null ? sleeperWords({ ...now, next: null }) : wakes !== null ? wakeWords(wakes, { waves: passed, more: wakes.hp - now.next.hp }) : does === "stirs" ? stirWords(now, after) : sleeperWords(now, does === "sleeps");
  const tip = useTip(words, { focusable: false });
  const who = up ? null : now.next;
  const answers = who !== null && m.aim == null;
  const heard = who === null ? null : heardNow(o, m.view);
  // What stands heard under the rings of the Work under way: all there was, less what it hushes.
  const from = Math.min(heardBefore(now), heard?.noise ?? Infinity), full = Math.min(now.marks, Math.floor(from / now.of));
  const asleep: DenLook = {
    place: props.place, who: who?.kind ?? null, waves: now.wakesAt, of: now.of, wakes: false, grown: now.carried,
    full, heard: from - full * now.of, more: Math.max(0, (now.marks + passed) * now.of + after.heard - from), uneasy: does === "stirs" || does === "wakes",
  };
  /** Where his health stands, from his hollow's top. */
  const chipTop = phone ? -l.course.marks : -30;
  const u = cellOf(r), box = { x: 0, y: 0, w: r.w, h: r.h };
  const depth = (d: "rock" | "head" | "marks", style: CSSProperties = {}, drawn: DenLook = asleep) => <span aria-hidden="true" data-den-depth={d} style={{ ...place(box), display: "block", lineHeight: 0, pointerEvents: "none", ...style }} dangerouslySetInnerHTML={{ __html: look.den(drawn, d)({ w: r.w, h: r.h }) }} />;
  const moves = heard !== null && played !== null, comes = heard?.comes ?? null;
  // Once the rules have summed it he shakes himself, and his eyes are open: one of them, for one who only turns over.
  const roused: DenLook = { ...asleep, wakes: comes?.wakes === true, full: comes?.full ?? full, heard: 0, more: 0, uneasy: false };
  // The Work that woke him still runs: his head goes up out of the hollow as he comes out behind it (skin/stage.ts), and the marks go out.
  const leaves = up && played !== null && m.view?.loud?.told === true;
  // The stage's picture ends over the course: it draws him on this one until he is in his place (skin/theatre.tsx).
  const unit = unitOf(l.stage), over = { w: Math.ceil(l.stage.w / unit), h: Math.ceil((r.y + r.h - l.stage.y) / unit) };
  const awake: DenLook = { ...asleep, who: wakes?.kind ?? null, wakes: true };
  // He twitches in his sleep, but never while a Work runs or is laid: what moves then is what it does to him.
  const hollow = useRef<HTMLDivElement>(null), dreams = useLively() && heard === null && does === null ? (who?.kind ?? null) : null;
  useEffect(() => {
    const head = hollow.current?.querySelector<HTMLElement>('[data-den-depth="head"]') ?? null;
    return dreams === null || head === null ? undefined : sleeps(head, dreams, u);
  }, [dreams, u]);
  // Regression (a player by hand, 2026-12-27): what he will hit the front foe for, thrown a bone, stood in that foe's row of what this
  // Work does, and the foe was counted as fallen. It is by him, and dashed as his health is: both are still to come. Before his health
  // on a desk; at his hollow's foot on a phone, where the two in one row lay over the ore of the block beside him.
  const blow = wakes?.blow == null ? null : <ChipFace glyph="hit" u={0.8} dashed label={`Hits the front foe for ${wakes.blow} from next turn`}><span data-den-hits="">{wakes.blow}</span></ChipFace>;
  return (
    <>
      <div ref={hollow} {...tip} data-touched={answers ? foeTouched(who.kind, "den") : undefined} data-den={who?.kind ?? ""} data-den-does={does ?? undefined} data-den-wakes={up || wakes === null ? undefined : ""} role="img" aria-label={`${words.title}. ${words.line}`} style={{ ...place(r), zIndex: 1 }}>
        {(heard !== null || leaves) && <style>{RINGS_CSS + WAKES_CSS}</style>}
        {depth("rock", comes === null || played === null ? {} : winds(played, comes.from, u * .35))}
        {who !== null && comes === null && depth("head", moves ? takes(heard.rings, asleep.waves * asleep.of, u, played) : {})}
        {comes !== null && played !== null && depth("head", { ...winds(played, comes.from, u), animation: `${winds(played, comes.from, u).animation}, delve-shuts 1ms ${played(comes.opens)} forwards` })}
        {comes !== null && depth("head", played === null ? {} : { transformOrigin: "65% 100%", animation: `delve-opens ${played(OPENS)} ${played(comes.opens)} ease-out backwards` }, roused)}
        {leaves && <span aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>{depth("head", { ["--knock" as never]: px(u), animation: `delve-leaves ${played(LEAVES)} linear forwards` }, awake)}</span>}
        {leaves && depth("marks", { animation: `delve-shuts ${played(3 * LEAVES)} linear forwards` }, awake)}
        {who !== null && depth("marks")}
        {answers && <span data-catches="" aria-hidden="true" style={{ lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: headEdge(asleep)(box) }} />}
        {heard !== null && <Lit den={r} look={asleep} from={Math.floor(from)} heard={heard} played={played} />}
        {/* As asked (2026-12-23): his press reaches over his health, which stands above his hollow. */}
        {who !== null && <span aria-hidden="true" data-den-reach="" style={{ position: "absolute", left: 0, right: 0, top: chipTop, height: -chipTop }} />}
        {who !== null && (
          <span aria-hidden="true" style={{ position: "absolute", right: healthRight(l, HEALTH_W + ((wakes?.rise ?? 0) > 0 ? RISE_W : 0)), top: chipTop, display: "flex", gap: 4, pointerEvents: "none" }}>
            {/* As asked, 2026-12-24, after a stranger who counted "a wolf 16" among eight signs of a first turn: while he sleeps, that he sleeps
                and no number, which his words have; his health by the heart, as everybody's, where this Work wakes him.
                Regression (a player by hand, 2026-12-28): it said 216 and nothing of his hits, and a Stone Hound with a bite of 16 bit for 36. */}
            {!phone && blow}
            {wakes === null ? <ChipFace glyph="asleep" u={0.8} label="Asleep" /> : <ChipFace glyph="health" u={0.8} dashed label={`${wakes.hp} health${wakes.rise > 0 ? `, each hit ${wakes.rise} harder` : ""}`}><span>{wakes.hp}</span>{wakes.rise > 0 && <Rise n={wakes.rise} size={16} />}</ChipFace>}
          </span>
        )}
        {phone && who !== null && blow !== null && <span aria-hidden="true" style={{ position: "absolute", right: 2, bottom: -7, display: "flex", pointerEvents: "none" }}>{blow}</span>}
      </div>
      {leaves && <canvas data-from-hollow="" aria-hidden="true" width={over.w} height={over.h} style={{ position: "absolute", left: l.stage.x, top: l.stage.y, width: over.w * unit, height: over.h * unit, imageRendering: "pixelated", pointerEvents: "none", zIndex: 6 }} />}
      {moves && <Rings l={l} look={asleep} rings={heard.rings} played={played} />}
    </>
  );
}
