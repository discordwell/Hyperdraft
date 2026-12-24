// What a case pays, by how it ends: in the fight a picture and a number for each thing it gives, no words beside them (the
// owner, 2026-12-23: "an icon with numbers is all you need"). Which way of ending it a row is for, and what it gives in
// words, are under the pointer or a finger held on it; the row it would pay as the room stands is the lit one.

import type { JobView, PayingView } from "@yard/core";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Fact, Given, JobStamp, PayCoin, PayMark, owesTip, sentence } from "../run/parts.tsx";
import { PAYS } from "../shared/layout/encounter.ts";
import { cardName } from "../shared/ui/card/words.ts";
import { Strike, Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { chipBox, faceBox, speakerHead } from "./LineBubble.tsx";
import type { EncounterModel } from "./model.ts";
import { thingsOf, waysListed } from "./pays.ts";

/** What one way of ending the case pays, as symbols, and before it how it comes about, where a thing and a number say that. */
function Pay(props: { readonly pay: PayingView; readonly size: number; /** The turn it is. */ readonly turn: number }) {
  const { pay, size, turn } = props;
  const nothing = pay.goldRange === undefined && pay.gold === 0 && !pay.card && !pay.relic && pay.owes === undefined && pay.gives === undefined;
  return (
    <>
      <PayMark pay={pay} size={size} turn={turn} focusable={false} />
      <PayCoin pay={pay} size={size} focusable={false} />
      {pay.relic && <Fact sym="relic" size={size} focusable={false} tip={{ title: "A relic", line: "Yours as the case closes." }} />}
      {pay.card && <Fact sym="gift" size={size} {...(pay.picks === undefined ? {} : { n: pay.picks })} focusable={false} tip={{ title: pay.picks === undefined ? "A card" : `${pay.picks} cards`, line: `Pick ${pay.picks ?? "a card"}${pay.picks === undefined ? " for your deck" : " of the cards offered"} when the case closes.` }} />}
      {pay.owes !== undefined && <Fact sym="owed" size={size} focusable={false} tip={owesTip(pay)} />}
      {pay.gives?.map((g) => (
        <Given key={g} said={g} size={size} />
      ))}
      {nothing && <Fact sym="coin" n={0} tone="dim" size={size} focusable={false} tip={{ title: "Nothing", line: "" }} />}
    </>
  );
}

/** Whether every way the case can pay stands in a list under it: where there is more than one, and the picture has the room. */
const listed = (m: EncounterModel): boolean => m.layout.phone !== true && waysListed(m.enc);

/** How far in from the left the list reaches where it hangs under the steps, in design pixels. */
const LIST_REACH = 290;

/** The list and the steps it hangs from as the page drew them: a step of many tiles is taller than the layout's. */
type Hung = { readonly w: number; readonly h: number; readonly steps: { readonly w: number; readonly h: number } };

/** Whether the list, hung `top` under the steps, would lie on the detective's face and has room beside them, short of the first man's intent. */
function overHisFace(m: EncounterModel, list: Hung, top: number): boolean {
  const l = m.layout;
  const head = speakerHead(m, { who: { by: "augie" } });
  if (head === null) return false;
  const face = faceBox(head.x, head.top, head.h);
  const covers = l.band.y + list.steps.h + top + list.h > face.y && face.x < l.band.x + list.w;
  return covers && l.band.x + list.steps.w + 8 * l.u + list.w < Math.min(l.backdrop.w, ...l.chips.map((c) => chipBox(c, l.u).x));
}

/** A row of the list: what it is for and what it gives, in words, under the pointer. */
function Row(props: { readonly words: TipWords; readonly state: "now" | "not" | "open"; readonly reduced: boolean; readonly children: ReactNode }) {
  const tip = useTip(props.words, { reduced: props.reduced });
  const pad = useTapPad(true);
  return (
    <span {...tip} className="enc-pays" data-pays={props.state} role="img" aria-label={`${props.words.title}. ${props.words.line}`} style={pad.style}>
      {props.children}
      {pad.node}
    </span>
  );
}

/** The kind of lead this case came as, and beside it, once the next press closes the case, the card that makes better. */
function JobRow(props: { readonly m: EncounterModel; readonly job: JobView; readonly reduced: boolean }) {
  const { m, job } = props;
  const face = m.betters === undefined ? null : m.faceOf(m.betters);
  return (
    <Row words={{ page: null, title: job.name, line: face === null ? job.says : `Close it now and ${cardName(face)} is upgraded.` }} state={face === null ? "open" : "now"} reduced={props.reduced}>
      <JobStamp job={job} />
      {face !== null && (
        <span className="enc-betters" data-betters={m.betters}>
          <Sym name="upgrade" size={Math.max(16, 20 * m.layout.u)} />
          {cardName(face)}
        </span>
      )}
    </Row>
  );
}

/**
 * Every way the case can pay, under its steps, the one it would pay as the room stands lit; none is where what closes it
 * decides. Where a bystander stands at the left it hangs beside the steps, or it would lie over his head and his words over it;
 * and so where the detective's own face would be under it, if it ends short of whoever he faces there. A room that pays with
 * the things in it has them in one row, in the order they go, each struck once it is out of the door.
 */
export function PaysList(props: { readonly m: EncounterModel; readonly under: boolean; /** How far down, and beside the file how far along, the rule's slip or its sign pushes it. */ readonly down: number; readonly along: number; readonly reduced: boolean }) {
  const { m, reduced } = props;
  const el = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<Hung | null>(null);
  useLayoutEffect(() => {
    const steps = el.current?.offsetParent;
    if (el.current === null || !(steps instanceof HTMLElement)) return;
    const now = { w: el.current.offsetWidth, h: el.current.offsetHeight, steps: { w: steps.offsetWidth, h: steps.offsetHeight } };
    if (JSON.stringify(now) !== JSON.stringify(drawn)) setDrawn(now);
  });
  const paying = listed(m) ? m.enc.paying : undefined;
  const job = m.layout.phone === true ? undefined : m.enc.job;
  const things = m.layout.phone === true ? null : thingsOf(m.enc);
  if (paying === undefined && job === undefined && things === null) return null;
  const u = m.layout.u;
  const size = Math.max(16, 20 * u);
  const top = props.down + (props.under && props.down === 0 ? PAYS.tabs : PAYS.bare) * u;
  const beside = m.extras.some((e) => e.kind === "person" && e.feet.x < LIST_REACH * u) || (drawn !== null && overHisFace(m, drawn, top));
  return (
    <div ref={el} data-region="pays" role="group" aria-label="What it pays" className="enc-pays-list" style={beside ? { top: 0, left: `calc(100% + ${props.along + 8 * u}px)` } : { top: `calc(100% + ${top}px)` }}>
      {job !== undefined && (
        <JobRow m={m} job={job} reduced={reduced} />
      )}
      {things !== null && (
        <span className="enc-pays-things">
          {things.map((t) => (
            <Row key={t.name} words={{ page: null, title: t.name, line: `${sentence(t.says)}. ${t.inside ? "It's yours if it's still inside when the case closes." : "It's out of the door."}` }} state={t.inside ? "now" : "not"} reduced={reduced}>
              <span style={{ position: "relative", display: "inline-flex" }}>
                <Given said={t.says} size={size} />
                {!t.inside && <Strike />}
              </span>
            </Row>
          ))}
        </span>
      )}
      {paying?.ways.map((w) => (
        <Row key={w.says} words={{ page: "t:case", title: w.says ?? "What it pays", line: `Pays ${w.text}.` }} state={paying.byDeed === true ? "open" : w === paying.now || w.says === paying.now.says ? "now" : "not"} reduced={reduced}>
          <Pay pay={w} size={size} turn={m.enc.turn} />
        </Row>
      ))}
    </div>
  );
}

/** What the case pays if it closes as the room stands, for a case that pays by how it ends; every way is under the pointer. */
export function PaysNow(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const { m, reduced } = props;
  const phone = m.layout.phone === true;
  // The things a case pays with stand in the list too, each with what it is worth (PaysList).
  const paying = listed(m) || (thingsOf(m.enc) !== null && !phone) ? undefined : m.enc.paying;
  const job = phone ? m.enc.job : undefined;
  if (paying === undefined) {
    return job === undefined ? null : (
      <span data-region="pays-now" style={{ display: "contents" }}>
        <JobRow m={m} job={job} reduced={reduced} />
      </span>
    );
  }
  // The things of a room that pays with them are named one by one, in the list or under the pointer: here how many, the gold
  // and the card. All of it ran out of the box and over END TURN (Mrs. Toth's six things, 2026-12-23).
  const { gives, ...short } = paying.now;
  const now = thingsOf(m.enc) === null ? paying.now : short;
  return (
    <span data-region="pays-now" style={{ display: "contents" }}>
      <Row words={{ page: "t:case", title: `It would pay ${paying.now.text} now`, line: paying.ways.length > 1 ? paying.ways.map((w) => `${w.says}: ${w.text}.`).join(" ") : "" }} state="now" reduced={reduced}>
        <Pay pay={now} size={Math.max(16, 22 * m.layout.u)} turn={m.enc.turn} />
      </Row>
    </span>
  );
}
