// A district (office-and-city.md §3.4): "Oh you go down to the docks, and then it'll show you what is happening
// there." Its own plate full width, its name and tag (and the owner's word for it), and on its floor a station for
// each lead whose case stands there, a doorway onto the case's place with the lead's contact beside it and a tag of
// the hook and the facts; a click turns up the lead's card with FOLLOW. The act's day-off buildings in it stand as
// stations too. A district closed this act shows its plate dimmed and its teaser.

import type { ActNo } from "@yard/core";
import type { CityDistrict } from "@yard/content-noir";
import { leadHooks, noirCity, noirStory } from "@yard/content-noir";
import { useState } from "react";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import type { Frame } from "../../shared/layout/screens.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { RunBar } from "../../shared/ui/RunBar.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { morning } from "../account.ts";
import { CasePicture } from "../LeadCard.tsx";
import { Fact } from "../parts.tsx";
import { LeadPop } from "./CityMap.tsx";
import { DayOffSign } from "./dayoff.tsx";
import { Face } from "./parts.tsx";
import type { Pin } from "./places.ts";
import { buildingsOf, pinsOf } from "./places.ts";

/** The stations' x on the floor (§3.4): the city's six slots, or for fewer stations an even spread across them. */
export function stationXs(n: number): number[] {
  const slots = noirCity.stations.x;
  if (n >= slots.length) return Array.from({ length: n }, (_, i) => slots[0]! + ((slots[slots.length - 1]! - slots[0]!) * i) / Math.max(1, n - 1));
  const lo = 0.5 - (n - 1) * 0.08;
  return Array.from({ length: n }, (_, i) => lo + i * 0.16);
}

function Station(props: { readonly pin: Pin; readonly x: number; readonly feet: number; readonly w: number; readonly act: number; readonly day: number; readonly arrived: boolean; readonly onOpen: (x: number, y: number) => void }) {
  const l = props.pin.lead;
  const hook = leadHooks[l.lead] ?? l.title;
  const store = useStore();
  const tip = useTip({ title: l.title, line: hook });
  const left = l.lastDay - props.day + 1;
  const pay = l.pays[0];
  const doorH = props.w * 1.25;
  return (
    <button
      type="button"
      {...tip}
      className="station"
      data-station={l.lead}
      data-route={props.pin.route ?? undefined}
      data-elite={l.redPencil ? "true" : undefined}
      data-arrived={props.arrived ? "true" : undefined}
      aria-label={`Lead: ${l.title}`}
      style={{ left: props.x, top: props.feet }}
      onClick={(e) => {
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        props.onOpen(props.x, props.feet - doorH / 2 - r.height * 0);
      }}
    >
      <span className="door" style={{ width: props.w, height: doorH }}>
        <CasePicture content={store.game.content} caseId={props.pin.caseId} act={props.act} />
        {props.pin.contact !== null && <Face art={props.pin.contact} act={props.act} className="contact" />}
        {l.redPencil && (
          <svg className="pencil-ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-pencil="true">
            <path d="M12 6 C 50 -4, 96 6, 94 40 C 92 92, 20 98, 6 60 C 0 34, 10 14, 40 4" fill="none" stroke="var(--mark)" strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
      </span>
      <span className="tag" style={{ width: Math.max(props.w + 30, 160) }}>
        <span data-hook="true">{hook}</span>
        <span className="facts">
          {l.routes.length === 0 && l.hints[0] !== undefined && <Fact sym={l.hints[0]} size={16} focusable={false} tip={{ title: `Hint: ${l.hints[0]}`, line: "The symbol its case asks for most." }} />}
          <span className="day-pips" data-lead-days={left} data-last={left <= 1 ? "true" : undefined}>
            {Array.from({ length: Math.max(1, Math.min(left, 6)) }, (_, i) => (
              <span key={i} className="day-pip" />
            ))}
          </span>
          {pay !== undefined && <Fact sym="coin" n={pay.gold} size={16} focusable={false} tip={{ title: `${pay.gold} gold`, line: "Paid when the case closes." }} />}
          {pay?.card === true && <Fact sym="gift" size={16} focusable={false} tip={{ title: "A card", line: "Pick one of three when the case closes." }} />}
          {pay?.relic === true && <Fact sym="relic" size={16} focusable={false} tip={{ title: "A relic", line: "The case pays a relic as well." }} />}
          {l.soured && <Fact sym="sour" tone="spot" size={16} focusable={false} tip={{ title: "Soured", line: "Harder, and it pays no card." }} />}
        </span>
      </span>
    </button>
  );
}

/** A day-off building standing in its district (§3.4): its scene's picture in a square frame, its sign. */
function BuildingStation(props: { readonly id: keyof typeof noirCity.buildings; readonly offs: readonly ("rest" | "study" | "fence")[]; readonly x: number; readonly feet: number; readonly w: number; readonly act: number }) {
  const b = noirCity.buildings[props.id];
  return (
    <div className="station" data-building-station={props.id} style={{ left: props.x, top: props.feet, cursor: "default" }}>
      <span className="door" data-square="true" style={{ width: props.w, height: props.w }}>
        <Art assetKey={b.scene} act={props.act} fit="cover" />
      </span>
      <span className="building" style={{ position: "static", transform: "none" }}>
        {props.offs.map((o) => (
          <DayOffSign key={o} off={o} label={b.name} />
        ))}
      </span>
    </div>
  );
}

export function District(props: { readonly frame: Frame; readonly district: CityDistrict }) {
  const store = useStore();
  const snap = useSnap();
  const [openLead, setOpenLead] = useState<{ readonly lead: string; readonly x: number; readonly y: number } | null>(null);
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "board") return null;
  const act = obs.run.act as ActNo;
  const d = noirCity.districts[props.district];
  const W = props.frame.size.w;
  const H = props.frame.size.h;
  const hazed = !noirCity.acts[act].open.includes(props.district);
  const partial = noirCity.acts[act].partial.some((p) => p.district === props.district);
  const pins = hazed && !partial ? [] : pinsOf(obs.screen, store.game.content).filter((p) => p.district === props.district);
  const buildings = hazed ? [] : buildingsOf(act).filter((b) => b.id !== "office" && noirCity.buildings[b.id].district === props.district);
  const n = pins.length + buildings.length;
  const xs = stationXs(n);
  const feet = H * noirCity.stations.feet - 70;
  const w = Math.min(150, (W / Math.max(1, n)) * 0.55, H * 0.2);
  const { arrived } = morning(snap.lastEvents);
  const teaser = hazed && pins.length === 0 ? (noirStory.acts.find((a) => a.act === act)?.hazed[props.district] ?? null) : null;
  const open = openLead === null ? null : (obs.screen.leads.find((l) => l.lead === openLead.lead) ?? null);
  return (
    <div data-region="district" data-hub="district" data-district={props.district} data-hazed={hazed ? "true" : undefined} className="hub">
      <div className="hub-pic" style={{ inset: 0, filter: hazed ? "brightness(0.45) grayscale(0.4)" : undefined }}>
        <Art assetKey={d.plate} act={act} fit="cover" />
      </div>
      <RunBar style={{ height: 36 }} />
      <div className="district-head" data-region="district-head" style={{ top: 48 }}>
        <h1>{d.name}</h1>
        {d.owner !== null && <span className="owner">{d.owner.toUpperCase()}</span>}
        <span className="tag">{d.tag}</span>
      </div>
      {teaser !== null && (
        <div className="teaser" data-region="teaser">
          {teaser}
        </div>
      )}
      {pins.map((p, i) => (
        <Station key={`${p.lead.lead}:${p.route ?? 0}`} pin={p} x={xs[i]! * W} feet={feet} w={w} act={act} day={obs.run.day} arrived={arrived.has(p.lead.lead)} onOpen={(x, y) => setOpenLead({ lead: p.lead.lead, x, y })} />
      ))}
      {buildings.map((b, i) => (
        <BuildingStation key={b.id} id={b.id} offs={b.offs} x={xs[pins.length + i]! * W} feet={feet} w={w} act={act} />
      ))}
      {open !== null && openLead !== null && <LeadPop lead={open} obs={obs} x={openLead.x} y={openLead.y} w={250} h={410} frame={props.frame} must={obs.screen.mustFollow?.lead === open.lead} onClose={() => setOpenLead(null)} />}
      <button type="button" className="back" data-control="back-map" style={{ left: 16, bottom: 16 }} onClick={() => store.goHub({ at: "map" })}>
        THE MAP
      </button>
    </div>
  );
}
