// The close scene and the walk home (office-and-city.md §1.4, §11; BUILD-WORDS W4, W6): after the reward, the case's
// place dimmed, the found thing in front, each speech beside its speaker's portrait, and under a thin rule each lead the
// close told (its follow-ups, the one it hands on), its pin dropping beside its name. A click finishes the typing, the
// next goes home: a dotted line across the map from the case to the office's sign, then the office. Esc goes straight
// to the office. A day off's close is its picture alone, with no words, and no walk home follows it: the day goes to the
// next morning in the office (W4).

import type { ActNo } from "@yard/core";
import { centroid, leadFace, nameOf, noirCity, noirStory } from "@yard/content-noir";
import type { Passage } from "@yard/content-noir";
import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import type { Frame } from "../../shared/layout/screens.ts";
import { isReal } from "../../shared/assets/resolve.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { SET_WORDS } from "../set-words.ts";
import { SetWords } from "../SetWords.tsx";
import { useAnim } from "../parts.tsx";
import { paced, usePace } from "../../shared/app/pace.ts";
import { sound } from "../../audio/door.ts";
import { LampUp } from "../../shared/ui/LampUp.tsx";
import { HealBar } from "../../shared/ui/RunBar.tsx";
import { dayStill, HisThings, useHis } from "../../shared/ui/His.tsx";
import { healOf } from "../account.ts";
import { CaseCrop, MapGround, mapRect } from "./CityMap.tsx";
import { Fact } from "../parts.tsx";
import { toldAtOnce, toldDayOff } from "../../shared/session/journal.ts";
import { Receipt } from "../Reward.tsx";
import { RUN_PHONE } from "../../shared/layout/run-phone.ts";
import { NameLabel } from "../../shared/ui/NameUnder.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { undoAt, undoThere } from "../../shared/ui/Undo.tsx";
import { Backdrop, Face, GoOn, goesOn, speakerArt, useHold, useRow } from "./parts.tsx";
import { PIN_TAKES } from "./Carry.tsx";
import { harrow } from "./city.ts";
import { containIn, italicRuns, onPicture } from "./places.ts";

type Point = { readonly x: number; readonly y: number };

/** Characters a second a close's speeches type at (§1.4). */
export const TYPE_CPS = 70;

/** The walk home (§1.4): its first step, as the case's pin sits on the map, its last, and the map going up on the office's wall (`Carry.tsx`), in ms at Normal. */
const WALK = { first: PIN_TAKES, last: 600, on: 660 } as const;

/** What was found is drawn out of the case's file as that shuts, or up from the lower edge where no file lies: when, from this page's first frame, and for how long, in ms at Normal; and how wide of the file it is as it begins. */
const DRAWN = { at: 18, ms: 240, wide: 0.3 } as const;
/** When the shut file sets out for the pin where nothing was found, in ms at Normal: it is shut by then. */
const SHUT_BY = 98;

/** A box the page is drawn in, with what one px of it is on the screen. */
const seenAt = (el: HTMLElement) => ({ r: el.getBoundingClientRect(), k: el.getBoundingClientRect().width / el.offsetWidth || 1 });

/** Goes small and round onto the closed case's pin on the map, and gives way to the pin's own picture as it sits; off by the lower edge where the map has none (a run taken up again there). */
function toPin(el: HTMLElement, after = 0): void {
  const pin = document.querySelector<HTMLElement>('[data-region="walk"] [data-walk-from]');
  if (paced(1) === 0 || el.offsetWidth === 0) return;
  if (pin === null) {
    el.animate([{ transform: "none" }, { transform: "translate(0, 110vh)" }], { duration: paced(160), delay: paced(after), easing: "cubic-bezier(0.5, 0, 0.9, 0.5)", fill: "both" });
    return;
  }
  const { r, k } = seenAt(el);
  const to = pin.getBoundingClientRect();
  const [w, h] = [el.offsetWidth, el.offsetHeight];
  const round = Math.min(w, h);
  const how = { duration: paced(PIN_TAKES - after), delay: paced(after), fill: "both" } as const;
  const shift = `translate(${(to.left + to.width / 2 - r.left - r.width / 2) / k}px, ${(to.top + to.height / 2 - r.top - r.height / 2) / k}px)`;
  el.animate([{ transformOrigin: "50% 50%", transform: "none", clipPath: "inset(0px 0px round 0px)" }, { transformOrigin: "50% 50%", transform: `${shift} scale(${to.width / k / round})`, clipPath: `inset(${(h - round) / 2}px ${(w - round) / 2}px round ${round / 2}px)` }], { ...how, easing: "cubic-bezier(0.4, 0, 0.3, 1)" });
  el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], how);
}

/** What was found, between the case's file and the case's pin. `ready`: it stands where it will. `night`: a day off's picture has a light of its own. */
function useFound(page: { readonly current: HTMLElement | null }, ready: boolean, left: boolean, night: boolean): void {
  const picture = () => page.current?.querySelector<HTMLElement>("[data-close-picture]") ?? null;
  useLayoutEffect(() => {
    const file = document.querySelector<HTMLElement>(".paid[data-over] .open-file");
    const el = picture();
    if (!ready || night || el === null || paced(1) === 0) return;
    const { r, k } = seenAt(el);
    const out = (f: DOMRect) => {
      const wide = f.width * DRAWN.wide;
      return `translate(${(f.left + wide / 2 - r.left - r.width / 2) / k}px, ${(f.top + f.height * 0.42 - r.top - r.height / 2) / k}px) scale(${wide / r.width})`;
    };
    el.animate([{ transform: file === null ? "translate(0, 110vh)" : out(file.getBoundingClientRect()) }, { transform: "none" }], { duration: paced(DRAWN.ms), delay: paced(DRAWN.at), easing: "cubic-bezier(0.16, 0.8, 0.3, 1)", fill: "backwards" });
  }, [ready]);
  useLayoutEffect(() => {
    const el = picture();
    if (left && !night && el !== null) toPin(el);
  }, [left]);
}

/**
 * Story lines typed out to `chars` characters (their italics kept; a space between lines counts as one). The rest is
 * laid out unseen, so the card holds its final size while it types; `caret` marks where the typing stands.
 */
export function TypedLines(props: { readonly lines: readonly string[]; readonly chars: number; readonly caret?: boolean }) {
  let left = props.chars;
  let caretPut = false;
  const out: ReactNode[] = [];
  const put = (k: string, text: string, italic: boolean) => {
    const seen = left <= 0 ? "" : text.slice(0, left);
    const unseen = text.slice(seen.length);
    left -= text.length;
    const wrap = (key: string, t: string, hidden: boolean) => {
      const style = hidden ? { visibility: "hidden" as const } : undefined;
      return italic ? (
        <i key={key} style={style}>
          {t}
        </i>
      ) : (
        <span key={key} style={style}>
          {t}
        </span>
      );
    };
    if (seen !== "") out.push(wrap(`${k}s`, seen, false));
    if (unseen !== "") {
      if (props.caret === true && !caretPut) {
        out.push(<span key={`${k}c`} className="caret" aria-hidden="true" />);
        caretPut = true;
      }
      out.push(wrap(`${k}u`, unseen, true));
    }
  };
  props.lines.forEach((line, i) => {
    if (i > 0) put(`${i}sp`, " ", false);
    italicRuns(line).forEach((r, k) => put(`${i}.${k}`, r.text, r.italic));
  });
  return <>{out}</>;
}

/** The characters story lines type to, as TypedLines counts them. */
export const typedLength = (lines: readonly string[]): number => lines.reduce((n, l, i) => n + (i > 0 ? 1 : 0) + italicRuns(l).reduce((m, r) => m + r.text.length, 0), 0);

/**
 * Characters typed so far on the client's clock, up to `total`, at `cps` a second from `from` ms on (as they stand: a
 * caller that goes with the speed sets them by its pace); `on` hears each as it is typed; `finish` shows them all.
 */
export function useTyping(total: number, key: unknown, whole: boolean, how: { readonly cps?: number; readonly from?: number; readonly on?: (nth: number) => void } = {}): { readonly chars: number; readonly finish: () => void } {
  const store = useStore();
  const [chars, setChars] = useState(whole ? total : 0);
  const { cps = TYPE_CPS, from = 0 } = how;
  const on = useRef(how.on);
  on.current = how.on;
  const stop = useRef<() => void>(() => undefined);
  useEffect(() => {
    if (whole) {
      setChars(total);
      return;
    }
    const clock = store.clock;
    const t0 = clock.now() + from;
    let live = true;
    let typed = 0;
    setChars(0);
    clock.loop(() => {
      if (!live) return false;
      const n = Math.min(total, Math.max(0, Math.floor(((clock.now() - t0) * cps) / 1000)));
      if (n > typed) on.current?.(n - 1);
      typed = n;
      setChars((c) => (c >= total ? c : n));
      return n < total;
    });
    stop.current = () => void (live = false);
    return stop.current;
  }, [store, total, key, whole, cps, from]);
  return {
    chars,
    finish: () => {
      stop.current();
      setChars(total);
    },
  };
}

/** A close picture's shape (W13 painted every `close/<x>` at 1672 x 941; `close/sal` and `close/numbers_man` at 1671). */
const FOUND_ASPECT = 1672 / 941;

/** The gaps round the found thing and the card under it, in px. */
const GAP = 16;

/**
 * Where the found thing stands and the card goes under it: the picture as large as the frame holds above the card's
 * measured height, contained, never cropped (each blank a word is set over stays on screen at every size; at 1024 wide a
 * cover cropped 209 to 300 px off each side, yard/notes/words-art-check-2.md), the two centred together.
 */
function foundBox(W: number, H: number, cardH: number, head = 0): { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly cardY: number } {
  const top = head + GAP;
  const below = cardH > 0 ? cardH + GAP : 0;
  const h = Math.max(0, Math.min(H - top - below - GAP, (W - 2 * GAP) / FOUND_ASPECT));
  const w = h * FOUND_ASPECT;
  const y = top + Math.max(0, (H - top - GAP - (h + below)) / 2);
  return { x: (W - w) / 2, y, w, h, cardY: y + h + GAP };
}

/** One speech of a close: the speaker's portrait beside the words, typed out to `chars` characters. */
function Speech(props: { readonly speaker: Passage["speaker"]; readonly lines: readonly string[]; readonly act: number; readonly chars: number; readonly done: boolean; readonly children?: ReactNode }) {
  const name = nameOf(useStore().game.content, props.speaker);
  return (
    <div className="close-speech" data-speech={props.speaker}>
      <span className="who">
        <Face art={speakerArt(props.speaker)} act={props.act} className="bust" />
        {name !== null && <NameLabel who={props.speaker} name={name} />}
      </span>
      <div className="words" data-words="story">
        <p className="how" data-how="true">
          <TypedLines lines={props.lines} chars={props.chars} caret={!props.done && props.chars > 0 && props.chars < typedLength(props.lines)} />
        </p>
        {props.children}
      </div>
    </div>
  );
}

/**
 * The close (BUILD-WORDS W6): the case's place dimmed; in front, the found thing (the schedule, the bedroll, the ledger
 * page), contained; under it the speech beside its speaker's portrait, typed out in a breath; and each lead it told
 * (a follow-up, the lead it hands on) as its pin and its name under a thin rule. A close may have no words. Without a found
 * thing the card stands where it always has. A close with no words and nothing found (a day off's picture, W4) is shown
 * whole over its own colours. Regression (hub look, defect 9): the words showed whole and the handed-on lead popped in
 * 5 s later, the card half empty between.
 */
/** A day off's night: its picture comes up out of the dark, and stands while a rest fills his bar; the morning comes in the office (Dawn.tsx). In ms at Normal. */
const NIGHT = { comes: 240, turns: 1200 } as const;
/** How wide the night's bar grows (style.ts `.heal-large`). */
const NIGHT_BAR = 640;
/** What the arrow of a page that goes on takes at the page's right edge (style.ts `.go-on`). */
const GO_ON_W = 62;
/** How long a case's picture with nothing said over it holds before it goes on. */
const FOUND_MS = 2600;

/**
 * A lead the close hands on: the face it has on the map, a plus at its corner for one more, and its name. Regression (a
 * player's first half hour, 2026-12-23): "Mrs. Abernathy goes in" beside a shouting man was read as his name.
 */
function HandedLead(props: { readonly lead: string; readonly title: string; readonly shown: boolean; readonly children: ReactNode }) {
  const tip = useTip({ title: props.title, line: "A new lead. Look for this face on the map.", page: "t:lead" });
  return (
    <div {...(props.shown ? tip : {})} className="handed" data-lead-on={props.lead} data-shown={props.shown ? "true" : "coming"}>
      <span className="drop-slot">{props.shown && props.children}{props.shown && <b className="one-more" aria-hidden="true">+</b>}</span>
      <span className="lead-name display" style={{ visibility: props.shown ? "visible" : "hidden" }}>
        {props.title}
      </span>
    </div>
  );
}

/** `left`: he has gone on, and it fades over the page he has come to. */
export function Close(props: { readonly frame: Frame; readonly left?: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const his = useHis();
  const scene = snap.told?.scene ?? null;
  const reduced = !useAnim() || store.clock.frozen();
  const dayOff = toldDayOff(snap.journal);
  const how = scene?.lines ?? [];
  const total = typedLength(how);
  // Typed twice as fast as Augie speaks in Room 9, every other letter is heard.
  const typing = useTyping(total, scene, reduced, { on: (nth) => nth % 2 === 0 && how.join(" ")[nth] !== " " && sound("key") });
  // The receipt of a case that had no reward screen (one paid in gold, one that pays nothing). Regression (a player's
  // log, 2026-12-22): "last press, black, tomorrow's office. No slip, no word from him, no picture." The run's last case has none: the run's account follows.
  const last = snap.seam?.plan.act === null;
  const slip = !dayOff && !last && toldAtOnce(snap.journal) ? snap.receipt : null;
  const found = scene?.picture !== undefined && isReal(scene.picture) ? scene.picture : null;
  // A close that is a picture with no words and nothing to choose (WORDS.md rule 8; a day off's, a case's whose receipt
  // was read) goes on by itself after a breath, as the intro's wordless panel does; a press still goes at once (the
  // words build's screen look, 2026-12-09: "the day-off pictures have no words but still wait for a click"). One with
  // writing in it (a letter, a page of a ledger) is there to be read, and waits.
  const written = found !== null && SET_WORDS[found] !== undefined;
  const mute = total === 0 && slip === null && !written && (scene?.leads.length ?? 0) === 0;
  const goOn = () => store.goHub({ at: dayOff ? "office" : "walk" });
  const pace = usePace();
  useHold(props.left === true ? null : dayOff ? (NIGHT.comes + NIGHT.turns) * (pace === 0 ? 1 : pace) : FOUND_MS, () => {
    if (mute) goOn();
  }, mute ? scene : null);
  const card = useRef<HTMLDivElement>(null);
  const [cardH, setCardH] = useState(0);
  useLayoutEffect(() => {
    const el = card.current;
    if (el === null) return;
    const read = () => setCardH(el.offsetHeight);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scene]);
  const page = useRef<HTMLDivElement>(null);
  useFound(page, (total === 0 && (scene?.leads.length ?? 0) === 0) || cardH > 0, props.left === true, dayOff);
  // Between two acts (rule 186) the close is the act's that ended: its bar is the boss's reward's, not the next act's.
  const before = snap.seam?.phase === "close" ? snap.seam.plan.before : null;
  const obs = before ?? snap.shown;
  if (scene === null || obs === null) return null;
  const act = obs.run.act;
  const healed = dayOff ? healOf(snap.lastEvents) : 0;
  const done = typing.chars >= total;
  const H = props.frame.size.h;
  const phone = props.frame.form === "phone";
  const undo = undoAt(props.frame, snap);
  // The receipt stands in a column at the left, and the found thing and the words have the rest.
  const slipW = slip === null ? 0 : phone ? RUN_PHONE.receipt : 288;
  const left = his.column + (slip === null ? 0 : slipW + (phone ? GAP : 2 * GAP));
  const W = props.frame.size.w - left;
  // The leads the close told, its follow-ups and the one it hands on, each as its map pin and its name (W6).
  const leadsOn = scene.leads.flatMap((lead) => {
    const def = store.game.content.leads[lead];
    if (def === undefined) return [];
    const at = def.target.kind === "case" ? def.target.case : def.target.routes[0]!.case;
    // The lead's one face, as its card and its map pin show it (leadFace), else its case's place.
    return [{ lead, title: def.title, pin: leadFace(lead, scene) ?? store.game.content.cases[at]?.place.plate ?? null }];
  });
  const place = snap.toldPlace ?? `bg/act/${act}`;
  const words = how.length > 0;
  // With nothing said under it the picture ends over UNDO. Regression (a newcomer, 2026-12-28): UNDO lay on its lower edge.
  const alone = !words && leadsOn.length === 0;
  const box = found === null ? null : foundBox(W, alone && !phone && undoThere(snap) ? undo.y : H, alone ? 0 : cardH, his.head);
  // A close with no words and nothing found in front (a day off's picture) is shown whole over its own colours: under
  // cover the cot's sleeper and the desk's clock stood past a 1024-wide screen's edges (W4). The closes' pictures are
  // painted 1672 by 941.
  const whole = box === null && !words && slip === null ? containIn(props.frame.size, 1672, 941) : null;
  // Words that stand at the arrow's height end before it (new players on a phone, 2026-12-27: they lay over it, and its tip alone stuck out).
  const cardW = box === null ? Math.min(840, W - GO_ON_W - (phone ? 2 * GAP : 64)) : Math.max(Math.min(560, W - 2 * GAP), box.w);
  const cardAt = left + Math.min((W - cardW) / 2, box === null ? W - GO_ON_W - GAP - cardW : Infinity);
  // At the page's foot the words end where UNDO stands, while it does.
  const cardTo = (whole !== null || box !== null) && undoThere(snap) ? undo.x - 12 : Infinity;
  const short = total < 140;
  // The receipt stands beside the words, level with them; with none, at the page's edge: the middle is the picture's (what
  // was found, or the place itself: the man in the ice).
  const slipAt =
    !phone && box === null && (words || leadsOn.length > 0) ? { left: cardAt - slipW - GAP, width: slipW, top: Math.max(70, H * 0.26), bottom: "auto" }
    : { left: his.column + (phone ? 0 : GAP), width: slipW };
  const handOn =
    leadsOn.length === 0
      ? null
      : leadsOn.map((l) => (
          <HandedLead key={l.lead} lead={l.lead} title={l.title} shown={done}>
            {l.pin !== null && <Face art={l.pin} act={act} className="drop" />}
          </HandedLead>
        ));
  return (
    <div
      ref={page} data-region="close" data-hub="close" className="hub close-scene" role="button" tabIndex={0} aria-label={last ? "Go on" : "To the office"}
      data-typed={done ? "done" : "typing"} data-found={found ?? undefined} data-day-off={dayOff ? "true" : undefined}
      onClick={goesOn(() => (!done ? typing.finish() : goOn()))}
    >
      {whole === null ? (
        <>
          <div className="hub-pic" style={{ inset: 0 }}>
            <Art assetKey={place} act={act} fit="cover" />
          </div>
          <div className="dim" />
        </>
      ) : (
        <>
          <Backdrop assetKey={place} act={act} />
          <div className={dayOff ? "hub-pic night" : "hub-pic"} data-close-picture={place} style={{ left: whole.x, top: whole.y, width: whole.w, height: whole.h, ["--comes" as string]: `${NIGHT.comes}ms`, ["--turns" as string]: `${NIGHT.turns}ms` }}>
            <Art assetKey={place} act={act} fit="fill" />
          </div>
          {dayOff && healed > 0 && (
            // Over UNDO where the page is too narrow for the two beside each other: on a phone it lay on the bar's number.
            <div className="night-heal" style={(props.frame.size.w + NIGHT_BAR) / 2 > undo.x ? { bottom: H - undo.y + 8 } : undefined}>
              <HealBar large heal={{ from: obs.run.hp - healed, to: obs.run.hp, max: obs.run.maxHp, ms: NIGHT.turns * pace }} />
            </div>
          )}
          {dayOff && <LampUp />}
        </>
      )}
      {box !== null && (
        <div className="close-found" data-region="close-found" data-close-picture={found} style={{ left: left + box.x, top: box.y, width: box.w, height: box.h }}>
          <Art assetKey={found!} act={act} fit="fill" />
          {/* The words its painting leaves blank (the ledger's row, the letter, the stencil; W11). */}
          <SetWords picture={found!} fit="fill" />
        </div>
      )}
      {!mute && done && <GoOn />}
      <HisThings {...(before === null ? { day: dayStill(obs.run.day) } : { obs: before })} />
      {slip !== null && (
        <div className="close-slip" data-region="close-slip" style={slipAt}>
          <Receipt r={slip} act={act} relics={obs.run.relics} />
        </div>
      )}
      {(words || handOn !== null) && (
        <div
          ref={card}
          className="close-card"
          data-region="close-card"
          data-short={short && box === null ? "true" : undefined}
          data-under-found={box === null ? undefined : "true"}
          style={{ left: cardAt, top: box !== null ? box.cardY : whole !== null ? Math.max(70, H - cardH - 24) : Math.max(70, H * 0.26), width: Math.min(cardW, cardTo - cardAt) }}
        >
          {how.length > 0 && (
            <Speech speaker={scene.speaker} lines={how} act={act} chars={typing.chars} done={done}>
              {handOn !== null && (
                <>
                  <hr className="rule" />
                  {handOn}
                </>
              )}
            </Speech>
          )}
          {how.length === 0 && handOn !== null && <div className="words handed-only">{handOn}</div>}
        </div>
      )}
    </div>
  );
}

/**
 * The walk home after a case (§1.4): the map at its own grade, the closed case's pin, and his steps in chalk, one after
 * another, to the office's boot sign; then the map goes up on the office's wall. The sign has no word on it, "The office"
 * under the pointer (first-run.new.md 15). Regression (hub look, defect 5): the bare painting flashed brighter than the
 * map, the route was red on red brick, and nothing marked either end, so it read as a glitch.
 */
export function Walk(props: { readonly frame: Frame; readonly left?: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const pace = usePace();
  const left = props.left === true;
  useHold(left ? null : WALK.on * (pace === 0 ? 1 : pace), () => store.goHub({ at: "office" }));
  // Walking the beat is a loop from the office's sign out through the case and home again (seams.pictures.md: "the map
  // with a dotted loop through the Flats and back to the office's sign"); a followed lead, a line home.
  const beat = snap.journal.findLast((e) => e.followed !== undefined || e.t === "walkBeat")?.t === "walkBeat";
  const steps = beat ? 11 : 7;
  const apart = (WALK.last - WALK.first) / (steps - 1);
  useRow(left ? 0 : steps, WALK.first, apart, (nth) => sound("step", { nth }));
  useRow(left || !snap.journal.some((e) => e.caseName !== null) ? 0 : 1, PIN_TAKES, 0, () => sound("pin"));
  // A case that tells no scene: its file itself goes to the pin.
  useLayoutEffect(() => {
    const file = document.querySelector<HTMLElement>(".paid[data-over] .open-file");
    if (file !== null) toPin(file, SHUT_BY);
  }, []);
  const obs = snap.shown;
  if (obs === null) return null;
  const act = obs.run.act as ActNo;
  const pic = mapRect(props.frame);
  const last = snap.journal.findLast((e) => e.caseName !== null)?.caseName ?? null;
  const caseId = last === null ? null : (Object.values(store.game.content.cases).find((c) => c.name === last)?.id ?? null);
  const town = harrow();
  const from = onPicture(pic, (caseId !== null ? town.where[caseId]?.spot : undefined) ?? centroid(town.districts.flats.poly));
  const to = onPicture(pic, centroid(town.buildings.office.poly));
  const mid = (from.x + to.x) / 2;
  const top = Math.min(from.y, to.y);
  const legs = beat ? [[to, { x: mid - 70, y: top - 70 }, from], [from, { x: mid + 70, y: Math.max(from.y, to.y) + 70 }, to]] : [[from, { x: mid, y: top - 60 }, to]];
  const route = Array.from({ length: steps }, (_, k) => {
    const t = ((k + 0.5) / steps) * legs.length;
    const [a, b, c] = legs[Math.floor(t)]! as [Point, Point, Point];
    const u = t % 1;
    const on = (p: number, q: number, r: number) => (1 - u) * (1 - u) * p + 2 * u * (1 - u) * q + u * u * r;
    return { x: on(a.x, b.x, c.x), y: on(a.y, b.y, c.y) };
  });
  return (
    <div data-region="walk" data-hub="walk" data-walk={beat ? "beat" : "home"} data-left={left ? "true" : undefined} className="hub" role="button" tabIndex={0} aria-label="To the office" onClick={goesOn(() => store.goHub({ at: "office" }))}>
      {pic.h < props.frame.size.h && <Backdrop assetKey={noirCity.map} act={act} />}
      <div className="hub-pic" style={{ left: pic.x, top: pic.y, width: pic.w, height: pic.h }}>
        <MapGround act={act} />
      </div>
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        {route.map((p, k) => (
          <circle key={k} className="walk-step" cx={p.x} cy={p.y} r={7} style={{ ["--at" as string]: `${WALK.first + apart * k}ms` }} />
        ))}
      </svg>
      {caseId !== null && (
        <span className="pin walk-from" data-walk-from={caseId} style={{ left: from.x, top: from.y }}>
          <span className="face">
            <CaseCrop caseId={caseId} act={act} />
          </span>
        </span>
      )}
      <div className="building" data-walk-to="office" style={{ left: to.x, top: to.y }}>
        <span className="sign">
          <Fact sym="boot" tone="paper" size={18} focusable={false} tip={{ page: null, title: "The office", line: "" }} />
        </span>
      </div>
      <HisThings day={dayStill(obs.run.day)} />
    </div>
  );
}
