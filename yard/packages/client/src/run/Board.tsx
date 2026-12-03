// The lead board (SPEC §7.1): the calendar, the day line, every lead as a full
// card in one row, the deck strip and the off-duty tiles. Walking the beat
// replaces the lead row when it is the only legal action (§7.7).

import { useState } from "react";
import type { BoardView, CardSymbol, LogEntry } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { boardLayout } from "../shared/layout/board.ts";
import type { Frame } from "../shared/layout/screens.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";
import { Calendar, LETTERS } from "./Calendar.tsx";
import { LeadCard } from "./LeadCard.tsx";
import { Rest } from "./Rest.tsx";

const SYMBOL_ORDER: readonly CardSymbol[] = ["boot", "lens", "lips", "key", "book", "wild"];

/** The day line's words for each way a lead leaves (SPEC §7.1). */
function dayLine(events: readonly LogEntry[]): string[] {
  const out: string[] = [];
  const walk = (xs: readonly LogEntry[]) => {
    for (const x of xs) {
      if ("block" in x) walk(x.children);
      else if (x.e === "leadGone") {
        if (x.why === "vanish") out.push(`${x.title} went cold.`);
        else if (x.why === "sour") out.push(`${x.title} went sour.`);
        else if (x.why === "consequence") out.push(`${x.title} went cold.`);
        else if (x.why === "pushedOut") out.push(`${x.title} was taken off the board.`);
        else if (x.why === "closedRoute") out.push(`${x.title} has no case left to lead to.`);
      }
    }
  };
  walk(events);
  return out;
}

export function Board(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  const [sel, setSel] = useState<number | null>(null);
  const obs = snap.obs;
  if (obs === null || obs.screen.view !== "board") return null;
  const board: BoardView = obs.screen;
  const l = boardLayout(props.frame, board.leads.length);
  const counts = new Map<CardSymbol, number>();
  for (const c of obs.run.deck) for (const s of c.symbols) counts.set(s, (counts.get(s) ?? 0) + 1);
  const walk = keyOf(obs, "walkBeat");
  const onlyWalk = walk !== null && obs.legal.length === 1;
  const rest = store.currentSession()?.previewRest() ?? null;
  const offDutyPerAct = store.game.content.economy.offDutyPerAct;
  const lines = dayLine(snap.lastEvents);
  const pos = (r: { x: number; y: number; w: number; h: number }) => ({ position: "absolute" as const, left: r.x, top: r.y, width: r.w, height: r.h });
  return (
    <div data-region="board" style={{ position: "absolute", inset: 0 }}>
      <RunBar style={pos(l.runBar)} />
      <div style={pos(l.calendar)}>
        <Calendar board={board} offDutyPerAct={offDutyPerAct} />
      </div>
      <div data-region="day-line" className="type" style={pos(l.dayLine)}>
        DAY {obs.run.day}: {lines.length === 0 ? "" : lines.join(" ")} {board.offDutyLeft} off-duty days left in this act.
      </div>
      <div data-region="leads" style={{ ...pos(l.leads), overflowX: l.hiddenLeads > 0 ? "auto" : "hidden", scrollSnapType: "x mandatory" }}>
        {onlyWalk ? (
          <div className="col" style={{ alignItems: "center", justifyContent: "center", height: "100%" }}>
            <p>No lead is open and no off-duty day is left, so you walk the beat.</p>
            <ActionButton actionKey={walk}>WALK THE BEAT</ActionButton>
          </div>
        ) : (
          board.leads.map((lead, i) => (
            <div key={lead.lead} onClick={() => setSel(i)} style={{ position: "absolute", left: l.leadCards[i]!.x - l.leads.x, top: 0, width: l.leadCards[i]!.w, height: l.leadCards[i]!.h, scrollSnapAlign: "start" }}>
              <LeadCard lead={lead} letter={LETTERS[i] ?? "?"} selected={sel === i} />
            </div>
          ))
        )}
        {l.hiddenLeads > 0 && (
          <button type="button" style={{ position: "sticky", left: "100%", top: 0 }} onClick={(e) => e.currentTarget.parentElement?.scrollBy({ left: l.leadCards[0]!.w, behavior: "smooth" })}>
            +{l.hiddenLeads} LEADS
          </button>
        )}
      </div>
      <div data-region="deck-strip" className="row display" style={{ ...pos(l.deckStrip), alignItems: "center" }}>
        YOUR DECK
        {SYMBOL_ORDER.map((s) => (
          <span key={s} data-count={s}>
            <Glyph glyph={{ set: "symbol", name: s }} size={16} title={s} /> {counts.get(s) ?? 0}
          </span>
        ))}
      </div>
      <div data-region="off-duty" className="row" style={{ ...pos(l.offDuty), flexWrap: "nowrap" }}>
        <OffDutyTile what="rest" title="REST" text={rest === null ? "You are at full HP." : `Heal ${rest.heal}, to ${rest.after} of ${obs.run.maxHp}.`} />
        <OffDutyTile what="study" title="STUDY" text="Upgrade cards." />
        <OffDutyTile what="fence" title="THE FENCE" text={`Buy cards and relics, or remove a card. GOLD ${obs.run.gold}`} />
      </div>
      {snap.resting && <Rest />}
    </div>
  );
}

function OffDutyTile(props: { readonly what: "rest" | "study" | "fence"; readonly title: string; readonly text: string }) {
  const snap = useSnap();
  return (
    <ActionButton actionKey={keyOf(snap.obs, "offDuty", (a) => a.what === props.what)} style={{ flex: 1, height: "100%", textTransform: "none", textAlign: "left" }}>
      <span className="display">{props.title}</span>
      <br />
      <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-md)" }}>{props.text}</span>
      <br />
      <span className="small">Uses the day and 1 off duty</span>
    </ActionButton>
  );
}
