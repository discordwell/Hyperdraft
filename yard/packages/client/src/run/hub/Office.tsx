// Augie's office (office-and-city.md §2): home between cases and the frame every day starts in. The city map on the
// wall and the door are the way out; the case file holds today's leads as the board's cards (the two-click path); the
// cot and the desk lamp are Rest and Study; the deck, the notebook and the calendar open what they hold. The day's
// passages rise from the notebook one at a time, each by its channel's object (the note under the door, the
// telephone, Ida's silhouette behind the glass); a click folds each back. On a later act's day 1 (rule 186) the act's
// call is the first passage and its cold open the case file's one card: the engine has started it, and following it
// shows its card and the fight; Rest, Study, the map and the door are shut, the cold open first. The case file also
// lists the cutscenes the run has seen, each played again on a press.

import type { ActNo, BoardView, CaseId, Observation } from "@yard/core";
import { caseHint } from "@yard/core";
import type { CityThing, Passage } from "@yard/content-noir";
import { noirCity, noirStory } from "@yard/content-noir";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { keyOf } from "../../shared/app/legal.ts";
import type { Cutscene } from "../../shared/app/seam.ts";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { ActionButton } from "../../shared/ui/Button.tsx";
import type { ShareBox } from "../../shared/assets/catalog.ts";
import { isReal } from "../../shared/assets/resolve.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { DAYS_PER_ACT, RunBar } from "../../shared/ui/RunBar.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { morning } from "../account.ts";
import { Calendar } from "../Calendar.tsx";
import { CasePicture, DayPips, LeadCard, MustFollowLine } from "../LeadCard.tsx";
import { Fact } from "../parts.tsx";
import { useDayOff } from "./dayoff.tsx";
import { Backdrop, CHANNEL_THING, Picture, SpeakerFace, StoryLines, useEscape } from "./parts.tsx";
import type { OfficeLayout } from "./city.ts";
import { boxOf, harrow, officeNow } from "./city.ts";
import { containIn, pinsOf } from "./places.ts";

const pos = (r: Rect) => ({ left: r.x, top: r.y, width: r.w, height: r.h });

/** A box of shares in the picture's pixels. */
const inPic = (pic: Rect, b: ShareBox): Rect => ({ x: b[0] * pic.w, y: b[1] * pic.h, w: b[2] * pic.w, h: b[3] * pic.h });

/** A thing's box in the picture's pixels, as the office picture on screen measures it. */
export function thingRect(pic: Rect, thing: CityThing): Rect {
  return inPic(pic, boxOf(officeNow().things[thing]));
}

/**
 * The office by night (Acts 2 and 3: the window's dark, the room lit by the green lamp alone): the painting, its props
 * and the door's glass a little darker; the window view keeps its own.
 */
const OFFICE_GRADE: Readonly<Record<ActNo, string | undefined>> = { 1: undefined, 2: "brightness(0.86) saturate(0.92)", 3: "brightness(0.82) saturate(0.88)" };

/** Where a prop lands in the picture's pixels: its middle at its spot, at its height, its width from its own picture's shape. */
export function propRect(layout: OfficeLayout, pic: Rect, id: string): Rect | null {
  const at = layout.props[id];
  if (at === undefined) return null;
  const h = at.height * pic.h;
  const w = h * (PROP_ASPECT[id] ?? 1);
  return { x: at.at[0] * pic.w - w / 2, y: at.at[1] * pic.h - h / 2, w, h };
}

/**
 * A thing's hot area in the picture's pixels: its measured box, grown to hold the prop drawn on it. Regression (Her
 * Mark stage 1's look, defect 10): the blotter kept the bills' box when its painting grew a third taller (art top-up 6,
 * height 0.045 to 0.06), so the bottom of Ida's handkerchief showed no tooltip.
 */
export function hotRect(layout: OfficeLayout, pic: Rect, thing: CityThing): Rect {
  const box = inPic(pic, boxOf(layout.things[thing]));
  const prop = propRect(layout, pic, thing);
  if (prop === null) return box;
  const x = Math.min(box.x, prop.x);
  const y = Math.min(box.y, prop.y);
  return { x, y, w: Math.max(box.x + box.w, prop.x + prop.w) - x, h: Math.max(box.y + box.h, prop.y + prop.h) - y };
}

/** A prop where it lands (its middle at its spot), at its height, its width from its own picture's shape. */
function Prop(props: { readonly id: string; readonly art: string; readonly pic: Rect; readonly act: number; readonly mark?: "cage" }) {
  const r = propRect(officeNow(), props.pic, props.id);
  if (r === null) return null;
  return (
    <span className="hub-pic office-prop" data-prop={props.id} data-mark={props.mark} style={{ ...pos(r), pointerEvents: "none" }}>
      {props.mark === "cage" ? <ChalkCage /> : <Art assetKey={props.art} act={props.act} fit="contain" />}
    </span>
  );
}

/**
 * Tuesday's chalk cage on the door frame, the mark Act 1 day 9's passage names ("in Tuesday's hand: a cage"), drawn in
 * code: a stand-in for the art run's `office/prop/chalk_cage` (the painted `office/prop/chalk` is his circle and cross).
 */
function ChalkCage() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style={{ width: "100%", height: "100%" }} data-stand-in="office/prop/chalk_cage">
      <g fill="none" stroke="var(--paper)" strokeOpacity={0.85} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M50 8 v9 M30 22 Q50 12 70 22" />
        <path d="M24 24 L76 23 L77 86 L23 87 Z" />
        <path d="M37 25 L36 86 M50 24 L50 86 M63 24 L64 86" />
        <path d="M24 55 L76 54" />
      </g>
    </svg>
  );
}

/** Each arrival prop's width over its height, as painted (office/prop/*: 512 px tall). */
const PROP_ASPECT: Readonly<Record<string, number>> = { note: 600 / 512, tag: 744 / 512, paper: 793 / 512, chalk: 529 / 512, blotter: 773 / 512 };

/** The prop a channel's arrival lays down (office-and-city.md §11.5), by channel: the note under the door, Doc's toe tag, the paper, Tuesday's chalk on the frame. */
const PROP_OF: Readonly<Record<string, string>> = { door: "note", tag: "tag", paper: "paper", chalk: "chalk" };

/** The office picture's box in the design box: the whole painting, from the top. */
export const officeRect = (frame: Frame): Rect => containIn(frame.size, 1440, 900);

/**
 * A clickable thing in the office: its box and its name on a small plaque under it, shown at rest as well as on hover
 * (hub look, defect 1: with the names on hover only, the office was an unmarked painting to a touch player).
 */
function Hot(props: { readonly thing: CityThing; readonly pic: Rect; readonly label: ReactNode; readonly aria: string; readonly onClick: () => void; readonly lit?: boolean; readonly children?: ReactNode }) {
  return (
    <button type="button" className="hot" data-thing={props.thing} data-move-on={props.thing === "door" ? "go-out" : undefined} data-lit={props.lit === true ? "true" : undefined} aria-label={props.aria} style={pos(thingRect(props.pic, props.thing))} onClick={props.onClick}>
      {props.children}
      <span className="hot-label">{props.label}</span>
    </button>
  );
}

/**
 * Act 1's Rest and Study at home (§5): the cot and the desk lamp. A press asks first, with what the day gives (hub look,
 * defect 2); closed with why when the day off is not allowed. The cot at full HP stands dim: resting heals nothing.
 */
function DayOffHot(props: { readonly off: "rest" | "study"; readonly thing: CityThing; readonly pic: Rect; readonly label: string; readonly shut?: string }) {
  const store = useStore();
  const d = useDayOff(props.off);
  // A later act's day 1 (rule 186): shut, with the board's reason, though the observation is the cold open's.
  const whyNot = props.shut ?? d.whyNot;
  const open = d.key !== null && props.shut === undefined;
  const tip = useTip(open ? { title: d.title, line: d.line } : { title: `${d.title}: closed today`, line: whyNot });
  const r = pos(thingRect(props.pic, props.thing));
  const idle = props.off === "rest" && d.n === "+0";
  return open ? (
    <button type="button" {...tip} className="hot" data-thing={props.thing} data-dayoff={props.off} data-ask-off={props.off} data-idle={idle ? "true" : undefined} aria-label={d.title} style={r} onClick={() => store.askDayOff(props.off)}>
      <span className="hot-label">
        {props.label} <Fact sym={d.sym} n={d.n} tone="paper" size={16} focusable={false} tip={{ title: d.title, line: d.line }} />
      </span>
    </button>
  ) : props.off === "study" && props.shut === undefined ? (
    // Closed today, still looked in: Study's upgrades, none pressable (peek look, defect 11).
    <button type="button" {...tip} className="hot" data-thing={props.thing} data-dayoff={props.off} data-closed="true" data-ask-off={props.off} aria-label={`${d.title}: closed today. ${d.whyNot} Look in.`} style={r} onClick={() => store.askDayOff(props.off)}>
      <span className="closed-card">CLOSED</span>
    </button>
  ) : (
    <span {...tip} className="hot" data-thing={props.thing} data-dayoff={props.off} data-closed="true" data-shut-why={props.shut} role="img" aria-label={`${d.title}: closed today. ${whyNot}`} style={{ ...r }}>
      <span className="closed-card">CLOSED</span>
    </span>
  );
}

/** Why everything but the cold open's pin is shut on a later act's day 1 (rules 107, 186). */
export const COLD_OPEN_FIRST = "Day 1 is the act's cold open. Follow it first.";

/** A way out shut on a later act's day 1 (rule 186): its plaque, CLOSED, and why in its tooltip. */
function ShutHot(props: { readonly thing: CityThing; readonly pic: Rect; readonly label: string; readonly title: string; readonly why: string; readonly children?: ReactNode }) {
  const tip = useTip({ title: `${props.title}: closed today`, line: props.why });
  return (
    <span {...tip} className="hot" data-thing={props.thing} data-closed="true" data-shut-why={props.why} role="img" aria-label={`${props.title}: closed today. ${props.why}`} style={pos(thingRect(props.pic, props.thing))}>
      {props.children}
      <span className="closed-card">CLOSED</span>
    </span>
  );
}

/** The wall calendar's pad: today's number written on it in ink, as the painted pad is blank (hub look, defect 6). */
function CalendarPad(props: { readonly day: number }) {
  return (
    <svg className="cal-pad" data-pad-day={props.day} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <text x="50" y="66" textAnchor="middle" fontSize="44">
        {props.day}
      </text>
      <text x="50" y="84" textAnchor="middle" fontSize="9" letterSpacing="2">
        OF {DAYS_PER_ACT}
      </text>
    </svg>
  );
}

/** The wall map in miniature: today's pins on its paper, so a glance from the office says where the leads are (§2). */
function WallMap(props: { readonly pins: readonly { readonly spot: readonly [number, number]; readonly lead: { readonly redPencil: boolean } }[]; readonly act: number; readonly pic: Rect }) {
  const hot = thingRect(props.pic, "wall_map");
  const paper = inPic(props.pic, officeNow().wallMap);
  // The painted office has its own map on the wall; the drawn one shows the city's.
  const painted = isReal(noirCity.office.picture);
  return (
    <span style={{ position: "absolute", left: paper.x - hot.x, top: paper.y - hot.y, width: paper.w, height: paper.h, overflow: "hidden" }}>
      {!painted && <Art assetKey={noirCity.map} act={props.act} fit="fill" />}
      {props.pins.map((p, i) => (
        <span key={i} className="mini-pin" data-elite={p.lead.redPencil ? "true" : undefined} style={{ left: `${p.spot[0] * 100}%`, top: `${p.spot[1] * 100}%` }} />
      ))}
    </span>
  );
}

/** One passage on the notebook's page: who or what brought it, its words, and the dots of today's pages. */
function Page(props: { readonly passage: Passage; readonly at: number; readonly of: number; readonly act: number; readonly rect: Rect; readonly onNext: () => void }) {
  const p = props.passage;
  return (
    <button type="button" className="page" data-region="passage" data-move-on="next-page" data-passage={props.at} data-speaker={p.speaker} style={{ left: props.rect.x, top: props.rect.y, width: props.rect.w, maxHeight: props.rect.h }} onClick={props.onNext} aria-label="Next page">
      <span className="who">
        <SpeakerFace speaker={p.speaker} act={props.act} />
      </span>
      <p className="says" data-words="story">
        <StoryLines lines={p.lines} />
      </p>
      <span className="more" aria-hidden="true">
        {Array.from({ length: props.of }, (_, i) => (
          <span key={i} className="dot" data-on={i === props.at ? "true" : undefined} />
        ))}
      </span>
    </button>
  );
}

/**
 * A later act's cold open as the case file's one card (rule 186): its picture and name, and FOLLOW, which shows its card
 * and the fight the engine has already started (no action is sent: day 1's case is the act's to play).
 */
function ColdOpenCard(props: { readonly caseId: CaseId; readonly act: number; readonly style: CSSProperties }) {
  const store = useStore();
  const def = store.game.content.cases[props.caseId];
  const name = def?.name ?? props.caseId;
  const hint = def === undefined ? null : caseHint(def);
  return (
    <article className="lead" data-cold-open={props.caseId} aria-label={`Case: ${name}`} style={props.style}>
      <div className="lead-body on-paper">
        <div className="lead-face" style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="lead-pics">
            <span className="lead-pic" data-case={props.caseId}>
              <CasePicture content={store.game.content} caseId={props.caseId} act={props.act} />
            </span>
          </span>
          <span className="lead-title" role="heading" aria-level={3}>
            {name}
          </span>
          {/* Its facts as a lead card draws them: the hint and its one day. Regression (Her Mark 4a's look, finding 12):
              the card held its name and FOLLOW alone. */}
          <div className="lead-facts" data-region="lead-facts">
            {hint !== null && (
              <span className="hint-disc">
                <Fact sym={hint} tip={{ title: `Hint: ${hint}`, line: "The symbol its case asks for most." }} data={{ hint }} />
              </span>
            )}
            <DayPips left={1} tip={{ title: "Today", line: "Day 1 is the act's cold open." }} />
          </div>
        </div>
        <div className="lead-go">
          <button type="button" data-control="follow-cold-open" data-move-on="follow" onClick={() => store.followColdOpen()}>
            FOLLOW
          </button>
        </div>
      </div>
    </article>
  );
}

/**
 * A seen cutscene's name, as its button reads to a screen reader: the act's end or its start. Regression (Her Mark 4a's
 * look, nit): by the act alone, Act 2's closing and opening were both "Watch again: act 2".
 */
export const sceneLabel = (c: Pick<Cutscene, "id" | "act">): string => `Watch again: the ${c.id.endsWith("closing") ? "end" : "start"} of act ${c.act}`;

/** The cutscenes the run has seen (rule 186), each played again on a press: the case file's Scenes list. */
function Scenes(props: { readonly left: number; readonly bottom: number }) {
  const store = useStore();
  const seen = store.currentSession()?.scenes() ?? [];
  if (seen.length === 0) return null;
  return (
    <div data-region="scenes" className="row" style={{ position: "absolute", left: props.left, bottom: props.bottom, gap: 10, alignItems: "center" }}>
      <Fact sym="eye" tone="paper" size={20} tip={{ title: "Scenes", line: "The scenes between the acts, to watch again." }} />
      {seen.map((c) => (
        <button key={c.id} type="button" className="scene-thumb" data-scene={c.id} aria-label={sceneLabel(c)} onClick={() => store.replayCutscene(c.id)}>
          <Art assetKey={c.panels[0]!.panel.replace(".", "/")} act={c.act} fit="cover" />
        </button>
      ))}
    </div>
  );
}

/** The case file opened (§6): today's leads as the board's cards in a row, each with FOLLOW. */
function CaseFile(props: { readonly obs: Observation; readonly board: BoardView; readonly frame: Frame; readonly onClose: () => void; readonly coldOpen: CaseId | null }) {
  const store = useStore();
  const snap = useSnap();
  const [following, setFollowing] = useState<string | null>(null);
  const { arrived } = morning(snap.lastEvents);
  const n = Math.max(1, props.coldOpen !== null ? 1 : props.board.leads.length);
  const W = props.frame.size.w;
  const H = props.frame.size.h;
  const w = Math.min(250, (W - 48 - (n - 1) * 12) / n);
  const h = Math.min(430, H - 180);
  const x0 = (W - (n * w + (n - 1) * 12)) / 2;
  const must = props.board.mustFollow?.lead ?? null;
  return (
    <div data-region="case-file" role="dialog" aria-label="The case file" className="hub" style={{ background: "color-mix(in srgb, var(--ink) 92%, transparent)", zIndex: 4 }}>
      <div className="kicker" style={{ position: "absolute", left: 24, top: 52, fontSize: "var(--fs-md)", display: "flex", alignItems: "center", gap: 14 }}>
        <Fact sym="folder" tone="paper" size={22} tip={{ title: "The case file", line: "Today's leads. Follow one, or go out to the map." }} />
        {must !== null && <MustFollowLine id="file-must-follow" style={{ letterSpacing: "normal", textTransform: "none" }} />}
      </div>
      <div data-region="leads" style={{ position: "absolute", left: 0, top: 96, width: W, height: h }}>
        {props.coldOpen !== null && <ColdOpenCard caseId={props.coldOpen} act={props.obs.run.act} style={{ position: "absolute", left: x0, top: 0, width: w, height: h }} />}
        {props.board.leads.map((lead, i) => (
          <LeadCard
            key={lead.lead}
            lead={lead}
            obs={props.obs}
            content={store.game.content}
            must={must === lead.lead}
            {...(must !== null ? { followWhy: "file-must-follow" } : {})}
            arrived={arrived.has(lead.lead)}
            lifting={following === lead.lead && snap.busy}
            onFollow={() => setFollowing(lead.lead)}
            style={{ position: "absolute", left: x0 + i * (w + 12), top: 0, width: w, height: h }}
          />
        ))}
      </div>
      <button type="button" className="back" data-control="close-file" data-move-on="back" style={{ left: 24, bottom: 20 }} onClick={props.onClose}>
        THE OFFICE
      </button>
      <Scenes left={200} bottom={20} />
    </div>
  );
}

export function Office(props: { readonly frame: Frame; readonly file: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const [calendar, setCalendar] = useState(false);
  // The enlarged calendar is a dialog: Esc puts it away before anything else (hub look, defect 6).
  useEscape(calendar, () => setCalendar(false));
  useEffect(() => {
    if (props.file) setCalendar(false);
  }, [props.file]);
  const obs = snap.shown;
  // Rule 186: a later act's day 1 is its cold open, held behind the office until its one pin is followed; the office
  // reads the run as a board would (its days off and their reason), and its one pin is the cold open's.
  const coldOpen = snap.seam?.phase === "office" && obs !== null && obs.screen.view === "encounter" ? obs.screen.case.id : null;
  const board = obs === null ? null : obs.screen.view === "board" ? obs.screen : coldOpen !== null ? (store.currentSession()?.boardOf() ?? null) : null;
  if (obs === null || board === null) return null;
  const act = obs.run.act as ActNo;
  const pic = officeRect(props.frame);
  const town = harrow();
  const pins = coldOpen === null ? pinsOf(board, store.game.content, town) : [{ spot: town.where[coldOpen]?.spot ?? ([0.2, 0.4] as const), lead: { redPencil: false } }];
  // Rule 107: on a later act's day 1 the cold open is the one thing to follow, so Rest, Study, the map and the door are
  // shut and say so. Regression (Her Mark 4a's look, finding 7): they gave rule 109's day-off reason, odd on the map and
  // the door, which are not days off.
  const shut = coldOpen === null ? undefined : COLD_OPEN_FIRST;
  const told = snap.told;
  const passages = told?.office ?? [];
  const reading = snap.page < passages.length ? passages[snap.page]! : null;
  const thingNow = reading === null ? null : (CHANNEL_THING[reading.speaker] ?? null);
  // The day's own chalk passage names the mark on the door (R8): Act 1 day 9's cage.
  const today = noirStory.acts.find((a) => a.act === act)?.days?.[obs.run.day];
  const chalk = reading !== null && reading.speaker === "chalk" && today?.channel === "chalk" && reading.lines.join(" ") === today.words.join(" ") ? today.chalk : undefined;
  const glass = reading === null ? undefined : noirStory.channels.find((c) => c.id === reading.speaker)?.glass;
  const layout = officeNow();
  const city = noirCity.acts[act];
  const walk = keyOf(obs, "walkBeat");
  const onlyWalk = walk !== null && obs.legal.length === 1;
  const caption = obs.run.day === 2 ? (noirStory.acts.find((a) => a.act === act)?.caption ?? null) : null;
  const pageW = Math.min(620, pic.w * 0.5);
  // The page opens mid-room, moved left of the telephone or the window when the passage comes by one, so it rings in sight.
  const rightOf = thingNow === "telephone" || thingNow === "window" ? thingRect(pic, thingNow).x - 12 : Number.POSITIVE_INFINITY;
  const pageRect: Rect = { x: pic.x + Math.max(12, Math.min((pic.w - pageW) / 2, rightOf - pageW)), y: pic.y + pic.h * 0.36, w: pageW, h: Math.min(250, pic.h * 0.36) };
  return (
    <div data-region="office" data-hub="office" data-act={act} className="hub">
      {pic.h < props.frame.size.h && <Backdrop assetKey={noirCity.office.picture} act={act} />}
      <RunBar style={{ height: 36 }} />
      <Picture
        assetKey={noirCity.office.picture}
        act={act}
        rect={pic}
        region="office-picture"
        grade={OFFICE_GRADE[act]}
        // Under the case file the room is behind a screen: its door and hot spots take no press and no Tab.
        inert={props.file}
        behind={
          <span className="hub-pic" style={pos(inPic(pic, layout.window))} data-window={act}>
            <Art assetKey={city.office.window} act={act} fit="cover" />
          </span>
        }
      >
        <span style={{ position: "absolute", inset: 0, filter: OFFICE_GRADE[act], pointerEvents: "none" }}>
          <DoorGlass rect={inPic(pic, layout.doorGlass)} glass={glass} act={act} />
          {act !== 3 && <Prop id="blotter" art="office/prop/blotter" pic={pic} act={act} />}
          {reading !== null && PROP_OF[reading.speaker] !== undefined && (
            <Prop id={PROP_OF[reading.speaker]!} art={`office/prop/${PROP_OF[reading.speaker]!}`} pic={pic} act={act} {...(chalk === undefined ? {} : { mark: chalk })} />
          )}
        </span>
        {/* By night the lamp's pool alone: the room falls off into the dark away from it. */}
        {act > 1 && <span className="office-night" aria-hidden="true" />}
        {shut !== undefined ? (
          <ShutHot thing="wall_map" pic={pic} label="THE MAP" title="The map" why={shut}>
            <WallMap pins={pins} act={act} pic={pic} />
          </ShutHot>
        ) : (
          <Hot thing="wall_map" pic={pic} label="THE MAP" aria="The map" onClick={() => store.goHub({ at: "map" })}>
            <WallMap pins={pins} act={act} pic={pic} />
          </Hot>
        )}
        {shut !== undefined ? (
          <ShutHot thing="door" pic={pic} label="GO OUT" title="Go out" why={shut} />
        ) : onlyWalk ? (
          <ActionButton actionKey={walk} className="hot hot-lit" moveOn="walk" style={{ ...pos(thingRect(pic, "door")), position: "absolute" }}>
            <span data-thing="door" data-walk-door="true" />
            <span className="hot-label" style={{ opacity: 1 }}>
              WALK THE BEAT
            </span>
          </ActionButton>
        ) : (
          <Hot thing="door" pic={pic} label="GO OUT" aria="Go out" onClick={() => store.goHub({ at: "map" })} />
        )}
        <Hot thing="calendar" pic={pic} label="CALENDAR" aria={`Day ${obs.run.day} of ${DAYS_PER_ACT}`} onClick={() => setCalendar((c) => !c)}>
          <CalendarPad day={obs.run.day} />
        </Hot>
        {city.rest === "cot" && <DayOffHot off="rest" thing="cot" pic={pic} label="REST" {...(shut === undefined ? {} : { shut })} />}
        {city.study === "desk" && <DayOffHot off="study" thing="lamp_books" pic={pic} label="STUDY" {...(shut === undefined ? {} : { shut })} />}
        <Hot thing="deck" pic={pic} label="DECK" aria="Deck" onClick={() => store.openDrawer("deck")} />
        {/* The notebook keeps the story told so far, to read again (hub look, defect 4); the action log stays on L. */}
        <Hot thing="notebook" pic={pic} label="NOTEBOOK" aria="Notebook" onClick={() => store.openDrawer("notebook")} />
        <Hot thing="case_file" pic={pic} label="CASE FILE" aria="Case file" lit={coldOpen !== null} onClick={() => store.goHub({ at: "file" })} />
        {act !== 3 && <BlotterProp pic={pic} act={act} />}
        {thingNow === "telephone" && <span className="hot ring-ringing" data-ringing="true" style={{ ...pos(thingRect(pic, "telephone")), borderColor: "var(--spot)" }} />}
      </Picture>
      {caption !== null && reading === null && (
        <div className="caption" data-region="caption" style={{ left: pic.x + 24, top: 48 }}>
          {caption}
        </div>
      )}
      {reading !== null && !props.file && <Page passage={reading} at={snap.page} of={passages.length} act={act} rect={pageRect} onNext={() => store.readPassage()} />}
      {calendar && !props.file && (
        <>
          <button type="button" className="pop-shade" data-control="close-calendar" aria-label="Put the calendar back" onClick={() => setCalendar(false)} />
          <div data-region="calendar-big" className="on-paper" role="dialog" aria-label="The calendar" style={{ position: "absolute", left: "50%", top: 64, transform: "translateX(-50%)", width: Math.min(900, props.frame.size.w - 48), zIndex: 6 }} onClick={() => setCalendar(false)}>
            <Calendar board={board} content={store.game.content} narrow={props.frame.fx < 0.5} turned={false} />
          </div>
        </>
      )}
      {props.file && <CaseFile obs={obs} board={board} frame={props.frame} coldOpen={coldOpen} onClose={() => store.goHub({ at: "office" })} />}
    </div>
  );
}

/**
 * The door's frosted pane: the lettering read from inside, reversed (the painting leaves the glass blank, as an image
 * model letters badly), and a visitor's silhouette behind it while their passage is read.
 */
function DoorGlass(props: { readonly rect: Rect; readonly glass: string | undefined; readonly act: number }) {
  const r = props.rect;
  return (
    <span className="hub-pic door-glass" data-door-glass="true" style={{ ...pos(r), pointerEvents: "none" }}>
      {props.glass !== undefined && (
        <span className="hub-pic" data-glass={props.glass} style={{ inset: 0 }}>
          <Art assetKey={props.glass} act={props.act} fit="contain" style={{ objectPosition: "50% 100%" }} />
        </span>
      )}
      <svg className="door-letters" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <g transform="translate(100 0) scale(-1 1)">
          <text x="50" y="22" textAnchor="middle" fontSize="15" textLength="74" lengthAdjust="spacingAndGlyphs">A. SLOANE</text>
          <text x="50" y="33" textAnchor="middle" fontSize="8.5" textLength="62" lengthAdjust="spacingAndGlyphs">INQUIRIES</text>
        </g>
      </svg>
    </span>
  );
}

/**
 * Ida's carbon on the blotter (story v3 10.4), Acts 1 and 2; in Act 3 it is filed with the court and the blotter is bare.
 * The owner, 2026-12-08 (BRIEF 5.14, 5.17): the hook is the carbon Augie witnessed, so its tooltip says what he did with
 * it in each act.
 */
const BLOTTER_LINE: Readonly<Record<1 | 2, string>> = {
  1: "I read it to her. Not the last line.",
  // Speech alone, in the curly quotes the client sets round a spoken line (the ending's, the act card's), not straight
  // ones (Her Mark stage 1's look, finding 9).
  2: "“Keep it, Mr. Sloane. I won't have it in the house.”",
};

function BlotterProp(props: { readonly pic: Rect; readonly act: 1 | 2 }) {
  const tip = useTip({ title: "Ida's carbon", line: BLOTTER_LINE[props.act] });
  return <span {...tip} className="hot" data-thing="blotter" role="img" aria-label="Ida's carbon" style={pos(hotRect(officeNow(), props.pic, "blotter"))} />;
}
