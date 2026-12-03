// The lead board (SPEC §7.1): the calendar, the day line, every lead as a case
// folder in one row, the deck strip and the off-duty tiles. Walking the beat
// replaces the lead row when it is the only legal action (§7.7). Leads that
// arrived this morning are pinned in; a followed lead lifts as the day turns.

import { useRef, useState } from "react";
import type { BoardView, Observation } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { boardLayout } from "../shared/layout/board.ts";
import type { Frame, Rect } from "../shared/layout/screens.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";
import { dayLine, morning } from "./account.ts";
import { Calendar, LETTERS } from "./Calendar.tsx";
import { LeadCard } from "./LeadCard.tsx";
import { DeckStrip, useAnim } from "./parts.tsx";
import { Rest } from "./Rest.tsx";
import { RunNote } from "./teach/Teach.tsx";

const pos = (r: Rect) => ({ position: "absolute" as const, left: r.x, top: r.y, width: r.w, height: r.h });

export function Board(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  const anim = useAnim();
  const [following, setFollowing] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(0);
  const leadsRef = useRef<HTMLDivElement>(null);
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "board") return null;
  const board: BoardView = obs.screen;
  const l = boardLayout(props.frame, board.leads.length);
  const narrow = props.frame.fx < 0.5;
  const walkKey = keyOf(obs, "walkBeat");
  const onlyWalk = walkKey !== null && obs.legal.length === 1;
  const lines = dayLine(snap.lastEvents, store.game.content);
  const { arrived, turned } = morning(snap.lastEvents);
  const must = board.mustFollow === null ? null : (board.leads.find((x) => x.lead === board.mustFollow?.lead) ?? null);
  const dayText = [...(must === null ? [] : [`${must.title} must be followed today.`]), ...lines, ...(board.leads.length === 0 ? ["No lead is open."] : [])].join(" ");
  // Centre the row when the leads leave room; with more than fit, the row scrolls from its left edge.
  const used = board.leads.length === 0 ? 0 : l.leadCards[board.leads.length - 1]!.x + l.leadCards[board.leads.length - 1]!.w - l.leads.x;
  const inset = l.hiddenLeads > 0 ? 0 : Math.max(0, (l.leads.w - used) / 2);
  // With more leads than fit (1024 with 5 or 6), the row scrolls a whole card at a time; each edge says how many are past it.
  const step = (l.leadCards[1]?.x ?? 0) - (l.leadCards[0]?.x ?? 0) || 1;
  const scrollLeads = (dir: 1 | -1) => leadsRef.current?.scrollBy({ left: dir * step, behavior: anim ? "smooth" : "auto" });
  return (
    <div data-region="board" data-anim={anim ? "on" : "off"} className="run-screen" style={{ display: "block" }}>
      <RunBar style={pos(l.runBar)} />
      <div style={pos(l.calendar)}>
        <Calendar board={board} offDutyPerAct={store.game.content.economy.offDutyPerAct} narrow={narrow} turned={turned} />
      </div>
      <div data-region="day-line" className="typed" style={{ ...pos(l.dayLine), display: "flex", alignItems: "baseline", gap: 12, whiteSpace: "nowrap", overflow: "hidden", fontSize: dayText.length > (narrow ? 90 : 130) ? "var(--fs-xs)" : "var(--fs-md)", paddingRight: l.hiddenLeads > 0 ? 270 : 0 }}>
        <span className="num spot" style={{ fontSize: "var(--fs-lg)" }}>
          DAY {obs.run.day}
        </span>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={dayText}>
          {dayText}
        </span>
      </div>
      <div
        data-region="leads"
        ref={leadsRef}
        onScroll={(e) => setScrolled(Math.round(e.currentTarget.scrollLeft / step))}
        style={{ ...pos(l.leads), overflowX: l.hiddenLeads > 0 ? "auto" : "hidden", overflowY: "hidden", scrollSnapType: "x mandatory", scrollbarWidth: "thin" }}
      >
        {onlyWalk ? (
          <div className="col" style={{ alignItems: "center", justifyContent: "center", height: "100%", gap: 18 }}>
            <p className="typed" style={{ fontSize: "var(--fs-lg)", maxWidth: 560, textAlign: "center", margin: 0 }}>
              No lead is open and no off-duty day is left, so you walk the beat.
            </p>
            <ActionButton actionKey={walkKey} className="btn-big">
              WALK THE BEAT
            </ActionButton>
          </div>
        ) : (
          board.leads.map((lead, i) => {
            const r = l.leadCards[i]!;
            return (
              <LeadCard
                key={lead.lead}
                lead={lead}
                letter={LETTERS[i] ?? "?"}
                obs={obs}
                must={must?.lead === lead.lead}
                arrived={arrived.has(lead.lead)}
                lifting={following === lead.lead && snap.busy}
                onFollow={() => setFollowing(lead.lead)}
                style={{ left: r.x - l.leads.x + inset, top: 0, width: r.w, height: r.h, scrollSnapAlign: "start" }}
              />
            );
          })
        )}
      </div>
      {l.hiddenLeads > 0 && !onlyWalk && (
        <div className="more-leads" style={{ left: l.leads.x + l.leads.w - 260, top: l.dayLine.y - 3, width: 260, height: l.leads.y - l.dayLine.y + 2 }}>
          <button type="button" data-control="more-leads-left" disabled={scrolled === 0} onClick={() => scrollLeads(-1)} aria-label="Scroll the leads left">
            {scrolled > 0 ? `◂ ${scrolled}` : "◂"}
          </button>
          <button type="button" data-control="more-leads" disabled={l.hiddenLeads - scrolled <= 0} onClick={() => scrollLeads(1)}>
            {l.hiddenLeads - scrolled > 0 ? `+${l.hiddenLeads - scrolled} ${l.hiddenLeads - scrolled === 1 ? "LEAD" : "LEADS"} ▸` : "▸"}
          </button>
        </div>
      )}
      <DeckStrip deck={obs.run.deck} style={pos(l.deckStrip)} />
      {/* A margin note (SPEC §11.2) rides the deck strip's empty right side, between the leads and the off-duty tiles it is about. */}
      <RunNote style={{ position: "absolute", right: props.frame.size.w - l.deckStrip.x - l.deckStrip.w, top: l.deckStrip.y + l.deckStrip.h / 2, transform: "translateY(-50%)", width: l.deckStrip.w - (narrow ? 330 : 400), zIndex: 2 }} />
      <div data-region="off-duty" style={pos(l.offDuty)}>
        <OffDuty narrow={narrow} />
      </div>
      {snap.resting && <Rest />}
    </div>
  );
}

/** Rest's preview for each board the tiles have drawn, kept so a board still shown says what it said. */
const restPreviews = new WeakMap<Observation, { readonly heal: number; readonly after: number } | null>();

/**
 * The three off-duty tiles (SPEC §7.1): each says it uses the day and 1 off duty, and is enabled only by its own
 * action. They read the board shown, as the run bar does: while Rest's beat plays, the board under it is still the
 * day that rested. Regression (2026-12-03, VERIFY-client-b): the REST tile under the morgue panel read the next
 * state's heal while the run bar still said the HP before it.
 */
function OffDuty(props: { readonly narrow: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const obs = snap.shown ?? snap.obs!;
  const live = obs === snap.obs;
  if (live && !restPreviews.has(obs)) restPreviews.set(obs, store.currentSession()?.previewRest() ?? null);
  const rest = restPreviews.get(obs) ?? null;
  const restKey = keyOf(obs, "offDuty", (a) => a.what === "rest");
  const board = obs.screen.view === "board" ? obs.screen : null;
  const reason = board?.offDutyLeft === 0 ? "No off-duty days left in this act." : board?.mustFollow != null ? "A lead must be followed today." : undefined;
  const tiles = [
    {
      what: "rest" as const,
      title: "REST",
      bust: "bust/doc",
      say: restKey === null ? "Heal at the morgue." : rest === null || rest.heal === 0 ? "You are at full HP." : `Heal ${rest.heal}, to ${rest.after} of ${obs.run.maxHp}.`,
    },
    { what: "study" as const, title: "STUDY", bust: null, say: "Upgrade cards." },
    { what: "fence" as const, title: "THE FENCE", bust: "bust/rosa", say: `Buy cards and relics, or remove a card. GOLD ${obs.run.gold}` },
  ];
  return (
    <div className="duty-row">
      {tiles.map((t) => (
        <ActionButton key={t.what} actionKey={keyOf(obs, "offDuty", (a) => a.what === t.what)} className="duty" reason={reason}>
          {t.bust !== null ? (
            <span className="duty-face">
              <Art assetKey={t.bust} act={obs.run.act} />
            </span>
          ) : (
            <span className="duty-face" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink)" }}>
              <BookMark size={props.narrow ? 40 : 56} />
            </span>
          )}
          <span className="txt">
            <span className="ttl">{t.title}</span>
            <span className="say">{t.say}</span>
            <span className="kicker">Uses the day and 1 off duty</span>
          </span>
        </ActionButton>
      ))}
    </div>
  );
}

/** Study's tile mark: an open book under a lamp, drawn in code. */
function BookMark(props: { readonly size: number }) {
  return (
    <svg width={props.size} height={props.size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 4 v6 M14 16 a10 6 0 0 1 20 0 z" stroke="currentColor" strokeWidth={2} fill="currentColor" />
      <path d="M23 26 C 18 22, 10 21, 4 22 V 42 C 10 41, 18 42, 23 45 Z M25 26 C 30 22, 38 21, 44 22 V 42 C 38 41, 30 42, 25 45 Z" fill="currentColor" />
    </svg>
  );
}
