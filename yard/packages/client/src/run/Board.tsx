// The lead board (SPEC §7.1), read by eye (screen R4, 2026-12-05): the
// calendar, the day's news in one short line, every lead as a picture, a name
// and a hook in one row, the deck's symbols, and the three days off as picture
// tiles with what each gives as a symbol and a number and the days off left as
// pips. Walking the beat replaces the lead row when it is the only legal action
// (§7.7). Leads that arrived this morning are pinned in; a followed lead lifts
// as the day turns. The owner, 2026-12-04 (BRIEF 5.4): "there are way too many
// words"; the board held 253 to 376 (screen look 3).

import { useRef, useState } from "react";
import type { BoardView, Observation } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { boardLayout } from "../shared/layout/board.ts";
import type { Frame, Rect } from "../shared/layout/screens.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { dayLine, morning } from "./account.ts";
import { Calendar, OFF_DUTY_SYM } from "./Calendar.tsx";
import { LeadCard } from "./LeadCard.tsx";
import { CountPips, DeckStrip, Fact, useAnim } from "./parts.tsx";
import { Rest } from "./Rest.tsx";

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
  const content = store.game.content;
  const l = boardLayout(props.frame, board.leads.length);
  const narrow = props.frame.fx < 0.5;
  const walkKey = keyOf(obs, "walkBeat");
  const onlyWalk = walkKey !== null && obs.legal.length === 1;
  const { arrived, turned } = morning(snap.lastEvents);
  const must = board.mustFollow === null ? null : (board.leads.find((x) => x.lead === board.mustFollow?.lead) ?? null);
  const news = dayLine(snap.lastEvents, content);
  const dayText = [...(must === null ? [] : [`${must.title} must be followed today.`]), ...(board.leads.length === 0 ? ["No lead is open."] : [])].join(" ");
  // Centre the row when the leads leave room; with more than fit, the row scrolls from its left edge.
  const used = board.leads.length === 0 ? 0 : l.leadCards[board.leads.length - 1]!.x + l.leadCards[board.leads.length - 1]!.w - l.leads.x;
  const inset = l.hiddenLeads > 0 ? 0 : Math.max(0, (l.leads.w - used) / 2);
  // With more leads than fit (1024 with 5 or 6), the row scrolls a whole card at a time; each edge says how many are past it.
  const step = (l.leadCards[1]?.x ?? 0) - (l.leadCards[0]?.x ?? 0) || 1;
  const scrollLeads = (dir: 1 | -1) => leadsRef.current?.scrollBy({ left: dir * step, behavior: anim ? "smooth" : "auto" });
  const past = l.hiddenLeads - scrolled;
  return (
    <div data-region="board" data-anim={anim ? "on" : "off"} className="run-screen" style={{ display: "block" }}>
      <RunBar style={pos(l.runBar)} />
      <div style={pos(l.calendar)}>
        <Calendar board={board} content={content} narrow={narrow} turned={turned} />
      </div>
      <div data-region="day-line" className="typed day-line" style={{ ...pos(l.dayLine), paddingRight: l.hiddenLeads > 0 ? 130 : 0 }}>
        {news.map((n, i) => (
          <span key={i} className="news" data-news={n.why}>
            <s>{n.title}</s>
            <Fact sym={NEWS_SYM[n.why]} tone={n.why === "consequence" ? "hot" : n.why === "sour" ? "spot" : "paper"} size={18} tip={{ title: n.title, line: n.line }} />
          </span>
        ))}
        {dayText !== "" && <span>{dayText}</span>}
      </div>
      <div
        data-region="leads"
        ref={leadsRef}
        onScroll={(e) => setScrolled(Math.round(e.currentTarget.scrollLeft / step))}
        style={{ ...pos(l.leads), overflowX: l.hiddenLeads > 0 ? "auto" : "hidden", overflowY: "hidden", scrollSnapType: "x mandatory", scrollbarWidth: "thin" }}
      >
        {onlyWalk ? (
          <div className="col" style={{ alignItems: "center", justifyContent: "center", height: "100%" }}>
            <WalkBeat actionKey={walkKey} />
          </div>
        ) : (
          board.leads.map((lead, i) => {
            const r = l.leadCards[i]!;
            return (
              <LeadCard
                key={lead.lead}
                lead={lead}
                obs={obs}
                content={content}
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
        <div className="more-leads" style={{ left: l.leads.x + l.leads.w - 124, top: l.dayLine.y - 3, width: 124, height: l.leads.y - l.dayLine.y + 2 }}>
          <button type="button" data-control="more-leads-left" disabled={scrolled === 0} onClick={() => scrollLeads(-1)} aria-label="Scroll the leads left">
            {scrolled > 0 ? `◂ ${scrolled}` : "◂"}
          </button>
          <button type="button" data-control="more-leads" disabled={past <= 0} onClick={() => scrollLeads(1)} aria-label={`${Math.max(0, past)} more ${past === 1 ? "lead" : "leads"} to the right`}>
            {past > 0 ? `+${past} ▸` : "▸"}
          </button>
        </div>
      )}
      <DeckStrip deck={obs.run.deck} style={pos(l.deckStrip)} />
      <div data-region="off-duty" style={pos(l.offDuty)}>
        <OffDuty />
      </div>
      {snap.resting && <Rest />}
    </div>
  );
}

/** The mark beside a lead that left the board: the lead card's own marks for going cold, sour or its consequence; a runner for one pushed off. */
const NEWS_SYM = { vanish: "vanish", sour: "sour", consequence: "consequence", pushedOut: "flee", closedRoute: "vanish" } as const;

/** WALK THE BEAT (rule 111): the only thing a day with no lead and no day off left allows; why, in its tooltip. */
function WalkBeat(props: { readonly actionKey: string | null }) {
  const tip = useTip({ title: "Walk the beat", line: "No lead is open and no day off is left, so you walk the beat." });
  return (
    <ActionButton actionKey={props.actionKey} className="btn-big" tip={tip}>
      WALK THE BEAT
    </ActionButton>
  );
}

/**
 * What Rest heals and how many cards Study upgrades, for each board the tiles have drawn, each the engine's own step on
 * a copy; kept so a board still shown says what it said.
 */
const dutyPreviews = new WeakMap<Observation, { readonly rest: { readonly heal: number; readonly after: number } | null; readonly study: number | null }>();

/**
 * Why no day off may be taken today, from the observation: its own sentence where it gives one (`offDutyNot`, ruling
 * 22: "Days off are earned"), else none left in the act, else the lead that must be followed. The client keeps no rule
 * of its own about when a day off may be taken; a tile is open exactly when its action is legal.
 */
export function offDutyWhyNot(board: BoardView): string {
  if (board.offDutyNot !== null) return board.offDutyNot;
  if (board.offDutyLeft === 0) return "No days off are left in this act.";
  if (board.mustFollow !== null) return "A lead must be followed today.";
  return "Not today.";
}

/** One day off as a picture tile (SPEC §7.1): what it gives as a symbol and a number; closed, with why, when it is not allowed. */
function DutyTile(props: { readonly title: string; readonly face: string; readonly act: number; readonly actionKey: string | null; readonly sym: "heal" | "upgrade" | "coin"; readonly n: string | null; readonly tipLine: string; readonly whyNot: string; readonly what: string }) {
  const open = props.actionKey !== null;
  const tip = useTip(open ? { title: props.title, line: `${props.tipLine} Uses the day and one day off.` } : { title: `${props.title}: closed today`, line: props.whyNot });
  const body = (
    <>
      <span className="duty-face">
        <Art assetKey={props.face} act={props.act} />
        {!open && (
          <span className="duty-closed" aria-hidden="true">
            <Fact sym="closed" tone="paper" size={30} focusable={false} tip={{ title: "Closed today", line: props.whyNot }} />
          </span>
        )}
      </span>
      <span className="txt">
        <span className="ttl">{props.title}</span>
        <span className="duty-gives" data-duty-gives={props.n ?? ""}>
          <Fact sym={props.sym} n={props.n} tone="paper" size={34} focusable={false} tip={{ title: props.title, line: props.tipLine }} />
        </span>
      </span>
    </>
  );
  // A disabled button takes no pointer and no focus, so a closed tile's words ride the tile around it.
  return open ? (
    <ActionButton actionKey={props.actionKey} className="duty" tip={tip}>
      {body}
    </ActionButton>
  ) : (
    <span {...tip} className="duty-wrap" data-duty-closed={props.what} role="img" aria-label={`${props.title}: closed today. ${props.whyNot}`}>
      <ActionButton actionKey={null} className="duty" reason={props.whyNot}>
        {body}
      </ActionButton>
    </span>
  );
}

/**
 * The three off-duty tiles (SPEC §7.1), each enabled only by its own action, and the days off left as pips. They read
 * the board shown, as the run bar does: while Rest's beat plays, the board under it is still the day that rested.
 * Regression (2026-12-03, VERIFY-client-b): the REST tile under the morgue panel read the next state's heal while the
 * run bar still said the HP before it.
 */
function OffDuty() {
  const store = useStore();
  const snap = useSnap();
  const obs = snap.shown ?? snap.obs!;
  const live = obs === snap.obs;
  if (live && !dutyPreviews.has(obs)) {
    const session = store.currentSession();
    dutyPreviews.set(obs, { rest: session?.previewRest() ?? null, study: session?.previewStudy() ?? null });
  }
  const rest = dutyPreviews.get(obs)?.rest ?? null;
  // Study's count as the engine's Study gives it, with the relics owned (screen look 5, defect 2: the base economy's 2
  // while the Forged Library Card made it 3); none on a closed tile, as Rest's.
  const study = dutyPreviews.get(obs)?.study ?? null;
  const board = obs.screen.view === "board" ? obs.screen : null;
  const whyNot = board === null ? "Not today." : offDutyWhyNot(board);
  const left = board?.offDutyLeft ?? 0;
  const usable = board?.offDutyUsable ?? left;
  const keyFor = (what: "rest" | "study" | "fence") => keyOf(obs, "offDuty", (a) => a.what === what);
  // The engine's own Rest step on a copy (previewRest): no heal event is a heal of 0, at full HP.
  const heal = rest?.heal ?? 0;
  return (
    <div className="duty-row">
      {/* Ruling 22: a day off is earned, so of those left only `offDutyUsable` still fit the act's days; the rest are drawn dashed. Only those left are drawn: the act's total moves with relics and the observation does not carry it (screen look 5, defect 2). */}
      <CountPips
        on={left}
        of={left}
        usable={usable}
        tip={{ title: `${left} ${left === 1 ? "day" : "days"} off left`, line: `${usable < left ? `The days left allow ${usable}. ` : ""}Rest, Study or the Fence.` }}
        data={{ "off-duty-left": left, "off-duty-usable": usable }}
      />
      <DutyTile
        what="rest"
        title="REST"
        face="bust/doc"
        act={obs.run.act}
        actionKey={keyFor("rest")}
        sym={OFF_DUTY_SYM.rest}
        n={keyFor("rest") === null ? null : `+${heal}`}
        tipLine={heal === 0 ? "At Doc's. You are at full HP." : `At Doc's. Heal ${heal}, to ${rest?.after ?? obs.run.hp} of ${obs.run.maxHp}.`}
        whyNot={whyNot}
      />
      <DutyTile what="study" title="STUDY" face="duty/study" act={obs.run.act} actionKey={keyFor("study")} sym={OFF_DUTY_SYM.study} n={study === null ? null : String(study)} tipLine={study === null ? "Upgrade cards." : `Upgrade ${study} ${study === 1 ? "card" : "cards"}.`} whyNot={whyNot} />
      <DutyTile what="fence" title="THE FENCE" face="bust/rosa" act={obs.run.act} actionKey={keyFor("fence")} sym={OFF_DUTY_SYM.fence} n={String(obs.run.gold)} tipLine={`Rosa's. Buy cards and relics, or remove a card. You have ${obs.run.gold} gold.`} whyNot={whyNot} />
    </div>
  );
}
