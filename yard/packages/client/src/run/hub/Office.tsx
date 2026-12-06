// Augie's office (office-and-city.md §2): home between cases and the frame every day starts in. The city map on the
// wall and the door are the way out; the case file holds today's leads as the board's cards (the two-click path); in
// Act 1 the cot and the desk lamp are Rest and Study; the deck, the notebook and the calendar open what they hold.
// The day's passages rise from the notebook one at a time, each by its channel's object (the note under the door,
// the telephone, Ida's silhouette behind the glass); a click folds each back.

import type { ActNo, BoardView, Observation } from "@yard/core";
import type { CityThing, Passage } from "@yard/content-noir";
import { noirCity, noirStory } from "@yard/content-noir";
import type { ReactNode } from "react";
import { useState } from "react";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { keyOf } from "../../shared/app/legal.ts";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { ActionButton } from "../../shared/ui/Button.tsx";
import { Art } from "../../shared/ui/Art.tsx";
import { RunBar } from "../../shared/ui/RunBar.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { morning } from "../account.ts";
import { Calendar } from "../Calendar.tsx";
import { LeadCard } from "../LeadCard.tsx";
import { Fact } from "../parts.tsx";
import { useDayOff } from "./dayoff.tsx";
import { CHANNEL_THING, Face, Picture, StoryLines, speakerArt } from "./parts.tsx";
import type { Pin } from "./places.ts";
import { containIn, pinsOf } from "./places.ts";

const pos = (r: Rect) => ({ left: r.x, top: r.y, width: r.w, height: r.h });

/** A thing's box in the picture's pixels. */
export function thingRect(pic: Rect, thing: CityThing): Rect {
  const p = noirCity.office.things[thing];
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  return { x: x0 * pic.w, y: y0 * pic.h, w: (Math.max(...xs) - x0) * pic.w, h: (Math.max(...ys) - y0) * pic.h };
}

/** The office picture's box in the design box: the whole painting, from the top. */
export const officeRect = (frame: Frame): Rect => containIn(frame.size, 1440, 900);

/** A clickable thing in the office: its box, its name on hover. */
function Hot(props: { readonly thing: CityThing; readonly pic: Rect; readonly label: string; readonly onClick: () => void; readonly lit?: boolean; readonly children?: ReactNode }) {
  return (
    <button type="button" className="hot" data-thing={props.thing} data-lit={props.lit === true ? "true" : undefined} aria-label={props.label} style={pos(thingRect(props.pic, props.thing))} onClick={props.onClick}>
      {props.children}
      <span className="hot-label">{props.label}</span>
    </button>
  );
}

/** Act 1's Rest and Study at home (§5): the cot and the desk lamp, closed with why when the day off is not allowed. */
function DayOffHot(props: { readonly off: "rest" | "study"; readonly thing: CityThing; readonly pic: Rect; readonly label: string }) {
  const d = useDayOff(props.off);
  const open = d.key !== null;
  const tip = useTip(open ? { title: d.title, line: d.line } : { title: `${d.title}: closed today`, line: d.whyNot });
  const r = pos(thingRect(props.pic, props.thing));
  return open ? (
    <ActionButton actionKey={d.key} className="hot" tip={tip} style={{ ...r, position: "absolute" }}>
      <span data-thing={props.thing} data-dayoff={props.off} />
      <span className="hot-label">
        {props.label} <Fact sym={d.sym} n={d.n} tone="paper" size={16} focusable={false} tip={{ title: d.title, line: d.line }} />
      </span>
    </ActionButton>
  ) : (
    <span {...tip} className="hot" data-thing={props.thing} data-dayoff={props.off} data-closed="true" role="img" aria-label={`${d.title}: closed today. ${d.whyNot}`} style={{ ...r }}>
      <span className="closed-card">CLOSED</span>
    </span>
  );
}

/** The wall map in miniature: today's pins on it, so a glance from the office says where the leads are (§2). */
function WallMap(props: { readonly pins: readonly Pin[]; readonly act: number }) {
  return (
    <span style={{ position: "absolute", inset: 6, overflow: "hidden" }}>
      <Art assetKey={noirCity.map} act={props.act} fit="fill" />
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
    <button type="button" className="page" data-region="passage" data-passage={props.at} data-speaker={p.speaker} style={pos(props.rect)} onClick={props.onNext} aria-label="Next page">
      <span className="who">
        <Face art={speakerArt(p.speaker)} act={props.act} />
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

/** The case file opened (§6): today's leads as the board's cards in a row, each with FOLLOW. */
function CaseFile(props: { readonly obs: Observation; readonly board: BoardView; readonly frame: Frame; readonly onClose: () => void }) {
  const store = useStore();
  const snap = useSnap();
  const [following, setFollowing] = useState<string | null>(null);
  const { arrived } = morning(snap.lastEvents);
  const n = Math.max(1, props.board.leads.length);
  const W = props.frame.size.w;
  const H = props.frame.size.h;
  const w = Math.min(250, (W - 48 - (n - 1) * 12) / n);
  const h = Math.min(430, H - 180);
  const x0 = (W - (n * w + (n - 1) * 12)) / 2;
  const must = props.board.mustFollow?.lead ?? null;
  return (
    <div data-region="case-file" role="dialog" aria-label="The case file" className="hub" style={{ background: "color-mix(in srgb, var(--ink) 92%, transparent)", zIndex: 4 }}>
      <div className="kicker" style={{ position: "absolute", left: 24, top: 52, fontSize: "var(--fs-md)" }}>
        <Fact sym="folder" tone="paper" size={22} tip={{ title: "The case file", line: "Today's leads. Follow one, or go out to the map." }} />
      </div>
      <div data-region="leads" style={{ position: "absolute", left: 0, top: 96, width: W, height: h }}>
        {props.board.leads.map((lead, i) => (
          <LeadCard
            key={lead.lead}
            lead={lead}
            obs={props.obs}
            content={store.game.content}
            must={must === lead.lead}
            arrived={arrived.has(lead.lead)}
            lifting={following === lead.lead && snap.busy}
            onFollow={() => setFollowing(lead.lead)}
            style={{ position: "absolute", left: x0 + i * (w + 12), top: 0, width: w, height: h }}
          />
        ))}
      </div>
      <button type="button" className="back" data-control="close-file" style={{ left: 24, bottom: 20 }} onClick={props.onClose}>
        THE OFFICE
      </button>
    </div>
  );
}

export function Office(props: { readonly frame: Frame; readonly file: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const [calendar, setCalendar] = useState(false);
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "board") return null;
  const board = obs.screen;
  const act = obs.run.act as ActNo;
  const pic = officeRect(props.frame);
  const pins = pinsOf(board, store.game.content);
  const told = snap.told;
  const passages = told?.office ?? [];
  const reading = snap.page < passages.length ? passages[snap.page]! : null;
  const thingNow = reading === null ? null : (CHANNEL_THING[reading.speaker] ?? null);
  const glass = reading === null ? undefined : noirStory.channels.find((c) => c.id === reading.speaker)?.glass;
  const city = noirCity.acts[act];
  const walk = keyOf(obs, "walkBeat");
  const onlyWalk = walk !== null && obs.legal.length === 1;
  const caption = obs.run.day === 2 ? (noirStory.acts.find((a) => a.act === act)?.caption ?? null) : null;
  const pageW = Math.min(620, pic.w * 0.5);
  const pageRect: Rect = { x: pic.x + (pic.w - pageW) / 2, y: pic.y + pic.h * 0.36, w: pageW, h: Math.min(250, pic.h * 0.36) };
  return (
    <div data-region="office" data-hub="office" data-act={act} className="hub">
      <RunBar style={{ height: 36 }} />
      <Picture assetKey={noirCity.office.picture} act={act} rect={pic} region="office-picture">
        <span className="hub-pic" style={pos(thingRect(pic, "window"))} data-window={act}>
          <Art assetKey={city.office.window} act={act} fit="cover" />
        </span>
        {glass !== undefined && (
          <span className="hub-pic" style={pos(thingRect(pic, "door"))} data-glass={glass}>
            <Art assetKey={glass} act={act} fit="contain" />
          </span>
        )}
        <Hot thing="wall_map" pic={pic} label="THE MAP" onClick={() => store.goHub({ at: "map" })}>
          <WallMap pins={pins} act={act} />
        </Hot>
        {onlyWalk ? (
          <ActionButton actionKey={walk} className="hot" style={{ ...pos(thingRect(pic, "door")), position: "absolute" }}>
            <span data-thing="door" data-walk-door="true" />
            <span className="hot-label" style={{ opacity: 1 }}>
              WALK THE BEAT
            </span>
          </ActionButton>
        ) : (
          <Hot thing="door" pic={pic} label="GO OUT" onClick={() => store.goHub({ at: "map" })} />
        )}
        <Hot thing="calendar" pic={pic} label={`DAY ${obs.run.day}`} onClick={() => setCalendar((c) => !c)} />
        {city.rest === "cot" && <DayOffHot off="rest" thing="cot" pic={pic} label="REST" />}
        {city.study === "desk" && <DayOffHot off="study" thing="lamp_books" pic={pic} label="STUDY" />}
        <Hot thing="deck" pic={pic} label="DECK" onClick={() => store.openDrawer("deck")} />
        <Hot thing="notebook" pic={pic} label="NOTEBOOK" onClick={() => store.openDrawer("log")} />
        <Hot thing="case_file" pic={pic} label="CASE FILE" onClick={() => store.goHub({ at: "file" })} />
        {act === 1 && <FourDollars pic={pic} />}
        {thingNow === "telephone" && <span className="hot ring-ringing" data-ringing="true" style={{ ...pos(thingRect(pic, "telephone")), borderColor: "var(--spot)" }} />}
        {thingNow === "letter_slot" && reading !== null && (
          <span className="hub-pic" data-prop={reading.speaker} style={pos(thingRect(pic, "letter_slot"))}>
            <Art assetKey={speakerArt(reading.speaker)} act={act} fit="contain" />
          </span>
        )}
      </Picture>
      {caption !== null && reading === null && (
        <div className="caption" data-region="caption" style={{ left: pic.x + 24, top: 48 }}>
          {caption}
        </div>
      )}
      {reading !== null && !props.file && <Page passage={reading} at={snap.page} of={passages.length} act={act} rect={pageRect} onNext={() => store.readPassage()} />}
      {calendar && (
        <div data-region="calendar-big" className="on-paper" role="dialog" aria-label="The calendar" style={{ position: "absolute", left: "50%", top: 70, transform: "translateX(-50%)", width: Math.min(980, props.frame.size.w - 48), background: "var(--paper)", color: "var(--on-paper)", padding: 12, border: "var(--stroke) solid var(--ink)", zIndex: 4 }} onClick={() => setCalendar(false)}>
          <Calendar board={board} content={store.game.content} narrow={props.frame.fx < 0.5} turned={false} />
        </div>
      )}
      {props.file && <CaseFile obs={obs} board={board} frame={props.frame} onClose={() => store.goHub({ at: "office" })} />}
    </div>
  );
}

function FourDollars(props: { readonly pic: Rect }) {
  const tip = useTip({ title: "Four dollars", line: "Ida Pruitt's four dollars." });
  return <span {...tip} className="hot" data-thing="four_dollars" role="img" aria-label="Ida Pruitt's four dollars." style={pos(thingRect(props.pic, "four_dollars"))} />;
}
