// Who sleeps in the rock beside the seam (2026-12-22; skin/den.ts) on the page: his hollow past the course's last block, the
// marks between the seam and him, his health, and the words over him. While a Work is replayed the rings of its noise run
// from their blocks to the marks they light (heard.ts), over the course.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import { ChipFace } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { grownWords } from "../mechanics/noise/index.ts";
import { look } from "./art.tsx";
import { type HeardNow, RING, type Ringing, heardBefore, heardNow } from "./heard.ts";
import { useLively } from "./lively.ts";
import { isPhone } from "./phone/fight.tsx";
import type { DelveObs, Model, NoiseView, Place } from "./shape.tsx";
import { DEN, type DenLook, boxOf, heardMark, marksOf, whole } from "./skin/den.ts";
import { type FightLayout, type Wakes, blockAt, encounterOf, noiseOf, pageObs, wakeWords, wakesOf } from "./table.tsx";

/** What the Work as laid does to who sleeps by the seam, in a word on his hollow. */
const DOES = { sleeps: "Sleeps", stirs: "Stirs", wakes: "Wakes" } as const;

/** What the Work as laid does to who sleeps by the seam; null with nothing laid, nobody asleep, or the fight won by it and him not woken. */
export function denDoes(o: DelveObs, wakes: Wakes | null): keyof typeof DOES | null {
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

const TIMES = ["", "Once", "Twice", "Three times"];
/** So many times more the dark must hear her. */
const more = (n: number): string => `${TIMES[n] ?? `${n} times`} more, and it wakes`;
const weight = (a: NonNullable<NoiseView["next"]>): string => `with ${a.hp} health${a.rise > 0 ? ` and each hit ${a.rise} harder` : ""}`;

/** What one noise fills of a wave of `of`, in words. */
const PART: Readonly<Record<number, string>> = { 1: "a wave", 2: "half a wave", 3: "a third of a wave", 4: "a quarter of a wave" };
/** Which full wave from now, for those past the next. */
const NTH_FROM_NOW = ["", "next", "second", "third", "fourth", "fifth", "sixth"];

/**
 * The words over who sleeps by the seam: what he is, and what the marks between them are. 2026-12-23 (a fresh player): the
 * line never said how much noise fills a wave, and with four or more to go it named only "the last from now".
 */
export function sleeperWords(n: NoiseView): { readonly title: string; readonly line: string } {
  if (n.next === null) return { title: "An empty hollow", line: "What slept here is up. No more noise wakes anything in this fight." };
  // Where the first the dark hears wakes him, each noise is a wave of its own (skin/den.ts `marksOf`).
  const each = n.wakesAt === 1, left = each ? Math.ceil(n.of - n.heard) : n.wakesAt - n.marks;
  const last = left === 1 ? `The next ${each ? "" : "full wave "}wakes it` : `${each ? "T" : "Each full wave stirs it, and t"}he ${NTH_FROM_NOW[left] ?? `${left}th`} from now wakes it`;
  return {
    title: `${n.next.name}, ${n.marks === 0 ? "asleep" : "stirring"}`,
    line: `Each ore you dig fills ${each ? PART[1] : (PART[n.of] ?? `one part in ${n.of} of a wave`)} toward it, and so does the noise of some cards. ${last}, ${weight(n.next)}.${n.grown === null ? "" : ` ${grownWords(n.grown)}`}`,
  };
}

/** The words over one the Work as laid stirs. */
export function stirWords(now: NoiseView, after: NoiseView): { readonly title: string; readonly line: string } {
  return { title: "This Work stirs it", line: `It turns over and sleeps on. ${more(now.wakesAt - after.marks)}${now.next === null ? "" : ` ${weight(now.next)}`}.` };
}

const px = (n: number): string => `${Math.round(n * 10) / 10}px`;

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
    const block = r.from < 0 ? l.beside : blockAt(l.course, r.from), mid = { x: block.x + block.w / 2, y: block.y + block.h / 2 };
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
 * uneasy where it would stir him or wake him. While a card is laid, or held over a block, a word says which of the three this
 * Work does (`denDoes`). As the Work is replayed its rings light the marks. Once he is up the hollow is empty.
 */
export function Den(props: { readonly m: Model; readonly o: DelveObs; readonly l: FightLayout; readonly place: Place }) {
  const { m, o, l } = props;
  const played = usePlayed(), phone = isPhone(l), r = l.den;
  const noise = noiseOf(o)!, wakes = wakesOf(o.turn?.after), up = wakes !== null && cameUp(m, wakes.kind);
  const now: NoiseView = up ? { ...noise, next: null } : noise, after = up ? noise : (o.turn?.after.noise ?? noise);
  const passed = after.level - now.level, does = up ? null : denDoes(o, wakes);
  const words = up || now.next === null ? sleeperWords({ ...now, next: null }) : wakes !== null ? wakeWords(wakes, { waves: passed, more: wakes.hp - now.next.hp }) : does === "stirs" ? stirWords(now, after) : sleeperWords(now);
  const tip = useTip(words, { focusable: false });
  const who = up ? null : now.next;
  const heard = who === null ? null : heardNow(o, m.view);
  // What stands heard under the rings of the Work under way: all there was, less what it hushes.
  const from = Math.min(heardBefore(now), heard?.noise ?? Infinity), full = Math.min(now.marks, Math.floor(from / now.of));
  const drawn: DenLook = {
    place: props.place, who: who?.kind ?? null, waves: now.wakesAt, of: now.of, wakes: false, grown: now.carried,
    full, heard: from - full * now.of, more: Math.max(0, (now.marks + passed) * now.of + after.heard - from), uneasy: does === "stirs" || does === "wakes",
  };
  const u = cellOf(r), box = { x: 0, y: 0, w: r.w, h: r.h };
  const depth = (d: "rock" | "head" | "marks", style: CSSProperties = {}) => <span aria-hidden="true" data-den-depth={d} style={{ ...place(box), display: "block", lineHeight: 0, pointerEvents: "none", ...style }} dangerouslySetInnerHTML={{ __html: look.den(drawn, d)({ w: r.w, h: r.h }) }} />;
  const moves = heard !== null && played !== null;
  return (
    <>
      <div {...tip} data-den={who?.kind ?? ""} data-den-wakes={up || wakes === null ? undefined : ""} role="img" aria-label={`${words.title}. ${words.line}`} style={{ ...place(r), zIndex: 1 }}>
        {heard !== null && <style>{RINGS_CSS}</style>}
        {depth("rock")}
        {who !== null && depth("head", moves ? takes(heard.rings, drawn.waves * drawn.of, u, played) : {})}
        {who !== null && depth("marks")}
        {heard !== null && <Lit den={r} look={drawn} from={Math.floor(from)} heard={heard} played={played} />}
        {who !== null && (
          <span aria-hidden="true" style={{ position: "absolute", right: 2, top: phone ? -l.course.marks : -30, pointerEvents: "none" }}>
            <ChipFace glyph={wakes === null ? "asleep" : "arrive"} u={0.8} dashed={wakes !== null} label={`${(wakes ?? who).hp} health`}><span>{(wakes ?? who).hp}</span></ChipFace>
          </span>
        )}
        {does !== null && (
          <span aria-hidden="true" data-den-does={does} className="display" style={{ position: "absolute", right: 2, bottom: phone ? -5 : 2, padding: "1px 4px", borderRadius: 4, fontSize: phone ? 13 : 16, lineHeight: 1.1, whiteSpace: "nowrap", pointerEvents: "none", background: does === "wakes" ? "var(--hot)" : "var(--game-ink-coal)", color: "var(--paper)" }}>
            {DOES[does]}
          </span>
        )}
      </div>
      {moves && <Rings l={l} look={drawn} rings={heard.rings} played={played} />}
    </>
  );
}
