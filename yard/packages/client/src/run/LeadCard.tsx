// A lead on the board (SPEC §7.1, §4.2 `LeadView`), read by eye (screen R4, 2026-12-05; BUILD-WORDS W5, 2026-12-09):
// its picture (a crop of its case's, or its own where one was painted), its name, and one short speech by whoever
// brought it, their face in the picture's corner; its facts as symbols with tooltips, no labels: the hint symbol, the
// last day it is open as that day's leaf of the calendar, what it pays (the coin and its gold, a card, a relic), what going
// cold does beside being gone (it sours, or a consequence naming the later case), a link when another lead goes to the same case, a runner when
// tomorrow's lead pushes it off; the marks of what the run has done that this lead reads (rule 105: the calendar's
// people, a fire nobody answered), their words under the pointer; then FOLLOW, or one FOLLOW under each route's picture.
// The card has no back, and the Casebook shows the same speech. The owner, 2026-12-04 (BRIEF 5.4): "there are way too
// many words ... I don't want to read a bunch of language if I don't have to"; 2026-12-09: "my guy these words are
// absolutely insane and you added a whole bunch of claudeslop text as well."
//
// owner 2026-12-02, BRIEF §1.4: the map shows whether an encounter is elite
// (the red pencil ring); a lead does not show its encounter type outright, its
// hint symbol hints at what it needs (never a lineup).

import type { CSSProperties } from "react";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import type { ActNo, CaseId, Content, FlagId, Game, JobView, LeadDef, LeadId, LeadPay, LeadView, Observation, OfferSlot, Sym } from "@yard/core";
import { behindLine, joinedLine, payText, whoItIsAbout } from "@yard/core";
import { roomAt, wholeRule } from "@yard/mechanics";
import type { CardWords } from "@yard/content-noir";
import { WALK_IN, cardWords, leadPictures, nameOf, noirStory, sceneThatTold } from "@yard/content-noir";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { losesOne } from "./hub/day-off-why.ts";
import { keyOf } from "../shared/app/legal.ts";
import { catalogRow, isReal, plateKeyOf } from "../shared/assets/resolve.ts";
import { Art } from "../shared/ui/Art.tsx";
import { ruleAhead } from "./rule-ahead.ts";
import { SetWords } from "./SetWords.tsx";
import { SET_WORDS, leadWords, paperSays } from "./set-words.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Portrait } from "../shared/ui/Face.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { Fact, Given, JobStamp, PayCoin, PayMark, owesTip, pickFact } from "./parts.tsx";
import { NameLabel } from "../shared/ui/NameUnder.tsx";
import { PieceMark } from "../shared/ui/Piece.tsx";
import { Drawing } from "../shared/ui/Sym.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { useForm } from "../shared/layout/phone.ts";
import { pageOfCase } from "../shared/wiki/pages.ts";
import { ruleDrawing } from "../encounter/rule-things.ts";
import { useTextFactor } from "../shared/theme/text.ts";
import type { Needs } from "../shared/app/hold.ts";
import { fightNeeds } from "../shared/app/page-needs.ts";

export type LeadCardProps = {
  readonly lead: LeadView;
  readonly obs: Observation;
  readonly content: Content;
  /** This lead must be followed today (rules 120, 132): its card is ringed. */
  readonly must: boolean;
  /** Whether the card carries its FOLLOW where following it is legal now; a lead heard of before the board has it carries none. */
  readonly follow: boolean;
  /** Why it cannot be followed today, on a day that must follow another one. */
  readonly shut?: string | null;
  /** What picks it as the next to come, where a case let you hear of it before the board does (Reward.tsx). */
  readonly pick?: string | null;
  readonly arrived: boolean;
  readonly lifting: boolean;
  readonly onFollow: () => void;
  readonly style: CSSProperties;
};

/**
 * The red pencil's ring around a title box `w` by `h` px (its left padding included), in that box's pixels: over the
 * text's top, round the right, under its foot, up the left padding, and a tail that crosses the start above the
 * text. Drawn in pixels, not stretched, so no width brings it over a letter. Regression (2026-12-03,
 * VERIFY-client-b): stretched to a long title, the stroke crossed its first letter ("TWELVE").
 */
function pencilPath(w: number, h: number): string {
  const x0 = -8;
  const x1 = w + 8;
  const y0 = -7;
  const y1 = h + 6;
  const p = (x: number, y: number) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
  return [
    `M${p(x0 + 8, y0 + 1)}`,
    `C${p(w * 0.3, y0 - 3)}, ${p(w * 0.7, y0 - 3)}, ${p(x1 - 6, y0)}`,
    `C${p(x1 + 5, y0 + 3)}, ${p(x1 + 5, y1 - 3)}, ${p(x1 - 8, y1)}`,
    `C${p(w * 0.7, y1 + 3)}, ${p(w * 0.3, y1 + 3)}, ${p(x0 + 6, y1 - 1)}`,
    `C${p(x0 - 5, y1 - 4)}, ${p(x0 - 5, y0 + 5)}, ${p(x0 + 16, y0 - 3)}`,
  ].join(" ");
}

/** The red pencil: a hand-drawn ring around the title, in the mark's red (BRIEF §1.4: "the red pencil"), sized to the title as it lays out. */
function Pencil() {
  const ref = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState<{ readonly w: number; readonly h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    if (el == null) return;
    const read = () => setBox((b) => (b !== null && b.w === el.clientWidth && b.h === el.clientHeight ? b : { w: el.clientWidth, h: el.clientHeight }));
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <svg ref={ref} className="pencil" viewBox={box === null ? undefined : `0 0 ${box.w} ${box.h}`} aria-hidden="true">
      {box !== null && <path d={pencilPath(box.w, box.h)} fill="none" stroke="var(--mark)" strokeWidth={3} strokeLinecap="round" />}
    </svg>
  );
}

/** The cases a lead's routes go to, in route order (rule 147). */
export function leadCases(def: LeadDef): readonly CaseId[] {
  return def.target.kind === "case" ? [def.target.case] : def.target.routes.map((r) => r.case);
}

/**
 * Where a case's picture is cropped: across at the spot of its first step, where Augie first works, on the picture as
 * the encounter opens (a reverse shot shows its plate flipped, so the spot is read from the other side of the plate).
 */
export function cropX(content: Content, c: CaseId): number {
  const def = content.cases[c];
  const at = def?.beats[0]?.steps[0]?.at;
  const x = at === undefined ? 0.5 : typeof at === "number" ? at : at.x;
  return Math.max(0.15, Math.min(0.85, def?.place.mirror === true ? 1 - x : x));
}

/** A case's picture as the encounter opens (its place's plate, unflipped), cropped to the box at its first step. */
export function CasePicture(props: { readonly content: Content; readonly caseId: CaseId; readonly act: number }) {
  const plate = props.content.cases[props.caseId]?.place.plate ?? plateKeyOf(props.caseId, props.act);
  return <Art assetKey={plate} act={props.act} fit="cover" style={{ objectPosition: `${Math.round(cropX(props.content, props.caseId) * 100)}% 58%` }} />;
}

/**
 * What a lead that went sour is now (rule 118). Regression (played through, 2026-12-24): it said such a lead pays no card.
 * Every lead that sours is a hard case's, and its take comes all the same. How many fewer it offers, never how many: a relic
 * changes that. (2026-12-24: "3 cards, not 5" was one off with the Pawnbroker's Loupe or the Retainer.)
 */
export const SOURED = "Harder than it was, with 2 fewer cards to choose from. It pays the same money and a relic.";

/**
 * What a lead's days say, on every page that tells one: the days left, today counted, and the words. All of it reads
 * `LeadView.lastDay`, the day its arrival named and going cold reads. Regression (a player's log, 2026-12-23): the
 * bottom line said "open until day 10" and its card, on day 9, "Today is the last day it is open".
 */
export function daysOf(l: LeadView, day: number): { readonly left: number; readonly title: string; readonly line: string; readonly after: string } {
  const left = l.lastDay - day + 1;
  const c = l.goesCold;
  const after = c.cold === "vanishes" ? `After day ${l.lastDay} it comes off the map.` : c.cold === "sours" ? `After day ${l.lastDay} it gets harder, with 2 fewer cards to choose from. It stays ${c.days} more ${c.days === 1 ? "day" : "days"}.` : "";
  if (c.cold === "never") return { left, title: `Until day ${l.lastDay}`, line: left <= 1 ? "It can't wait another day, so there's no day off today." : `It never goes cold, but you have to follow it by day ${l.lastDay}, and you can't take that day off.`, after };
  if (left <= 1) return { left, title: "Last day", line: "Today is the last day it is open.", after };
  return { left, title: `Until day ${l.lastDay}`, line: `Open ${left} days, counting today.${behindLine(l)}`, after };
}

/**
 * How long a lead stays open, on its card, its pin's tag and its door's: the leaf of the calendar that is its last day,
 * with that day's number, lit as today's cell is when that is today. One that never goes cold but has to be followed by its day
 * (rules 120 and 132) has the calendar's red ring round it, since nothing else can be done on it. Regression (a player's log,
 * 2026-12-22): a day of study before such a day cost a lead, "and nothing on the way said so"; (a player's first half
 * hour, 2026-12-23): a dot for each day left was read as how hard the case is. `focusable`: not where it stands inside a button.
 */
export function OpenDays(props: { readonly lead: LeadView; readonly day: number; readonly focusable?: boolean }) {
  const { lead: l } = props;
  const says = daysOf(l, props.day);
  const line = l.goesCold.cold === "vanishes" ? `${says.line} ${says.after}` : says.line;
  const tip = useTip({ title: says.title, line, page: "t:lead" }, { focusable: props.focusable ?? true });
  // On a phone the leaf is pressed as a tap's size (DESIGN 1.1).
  const pad = useTapPad(true);
  return (
    <span {...tip} className="by-day" data-lead-days={says.left} data-by-day={l.lastDay} data-must-by={l.goesCold.cold === "never" ? "true" : undefined} data-last={says.left <= 1 ? "true" : undefined} role="img" aria-label={`${says.title}. ${line}`} style={pad.style}>
      {l.lastDay}
      {pad.node}
    </span>
  );
}

/**
 * A take's one choice in words, card by card as the engine will draw them with the relics held (LeadView.pays[].takes
 * [].slots): a Habit first, rares, and on an elite its own card reward's cards at elite odds (rule 100, the one tuning,
 * 2026-12-08). The count is the run's, so the Retainer's take says 4, not 5 (it said the content's 3 where it gave 2).
 */
export function takeLine(slots: readonly OfferSlot[]): string {
  const n = (s: OfferSlot) => slots.filter((x) => x === s).length;
  const parts = [
    ...(n("power") > 0 ? ["a Habit"] : []),
    ...(n("rare") > 0 ? [n("rare") === 1 ? "a rare" : `${n("rare")} rares`] : []),
    // "At elite odds" was no player's phrase (the words build's lookers, 2026-12-09): an elite's cards are likelier rare.
    ...(n("elite") > 0 ? [`${n("elite")} more, likelier to be rare`] : []),
    ...(n("normal") > 0 ? [`${n("normal")} more`] : []),
  ];
  const list = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]!}`;
  return `When the case closes, you pick one of ${slots.length} cards: ${list}.`;
}

/** One way a case pays: the coin and its gold, a card, a relic, a take, who owes you one for it, and what else comes with it. */
function PayMarks(props: { readonly pay: LeadPay; readonly elite: boolean; readonly phone: boolean; /** On a button, which is what the keys reach. */ readonly onButton?: true }) {
  const p = props.pay;
  const focus = props.onButton === true ? { focusable: false } : {};
  const size = props.phone || props.onButton === true ? 17 : 20;
  const nothing = p.says !== undefined && p.gold === 0 && !p.card && !p.relic && p.owes === undefined && p.gives === undefined;
  return (
    <span className="pay-gets">
      <PayCoin pay={p} size={size} {...focus} data={{ "pay-gold": p.gold }} {...(p.upFront === true ? { line: "Yours as you take the case." } : {})} />
      {p.card && <Fact size={size} {...focus} {...pickFact(p.picks)} tip={p.picks === undefined ? { title: "A card", line: "Pick a card for your deck when the case closes." } : { title: `${p.picks} cards`, line: `Pick ${p.picks} of the cards offered when the case closes.` }} data={{ "pay-card": "true" }} />}
      {p.relic && <Fact size={size} {...focus} sym="relic" tip={props.elite ? { page: "t:elite", title: "Hard case: a relic", line: "A hard case, ringed in red pencil. It pays a relic as well." } : { title: "A relic", line: "" }} data={{ "pay-relic": "true" }} />}
      {/* Teeth (gameplay-client-asks.md, 2026-12-07; the owner, BRIEF 5.10 and 5.11: a strong deck takes more risk and
          gains more power): an elite's take, a Habit first (the maintainer's ruling, 2026-12-07), the card taken up in a
          rare's gold (run/style.ts); its own card reward joins it as one choice (rule 100, the one tuning, 2026-12-08). */}
      {p.takes.map((take, k) => (
        <Fact key={`take${k}`} size={size} sym="pickOne" tip={{ page: "t:elite", title: "Extra pay", line: takeLine(take.slots) }} data={{ "pay-take": take.tier, "pay-take-cards": take.slots.length, ...(take.slots.includes("rare") ? { "pay-rare": "true" } : {}) }} />
      ))}
      {p.owes !== undefined && <Fact size={size} sym="owed" tip={owesTip(p)} />}
      {p.gives?.map((g) => <Given key={g} said={g} size={size} />)}
      {nothing && <Fact size={size} sym="coin" n={0} tone="dim" tip={{ title: "Nothing", line: "" }} />}
    </span>
  );
}

/** One way a line: how it comes about on the left, as a thing and its number where those say it, what it pays on the right. */
function WayLine(props: { readonly pay: LeadPay; readonly elite: boolean; readonly phone: boolean }) {
  return (
    <span className="pay">
      {props.pay.mark !== undefined && props.pay.mark.words !== true ? <PayMark pay={props.pay} size={props.phone ? 17 : 20} /> : props.pay.says !== undefined && <span className="pay-says">{props.pay.says}</span>}
      <PayMarks {...props} />
    </span>
  );
}

/** How many ways of being paid a card has room for: past it the best and, on a desk, the worst stand, and the rest under the pointer. */
const WAYS_SHOWN = { desk: 4, phone: 2 } as const;

/**
 * What it pays, a line for each way its case can end. Regression (2026-12-23): seven ways of Mrs. Toth's Furniture ran
 * over the card's own words on a desk and off its foot on a phone.
 */
function Pays(props: { readonly lead: LeadView; readonly phone: boolean }) {
  const { routePays } = props.lead;
  // A route that pays its own way stands on its button with it (RouteButton); with none to press, here.
  return routePays !== undefined ? (
    <span className="lead-pays" data-pays={props.lead.reward} data-ways="true">
      {routePays.map((ways, i) => (
        <WayLine key={i} pay={{ ...ways[0]!, says: props.lead.routes[i]! }} elite={props.lead.redPencil} phone={props.phone} />
      ))}
    </span>
  ) : (
    <WaysToPay {...props} />
  );
}

function WaysToPay(props: { readonly lead: LeadView; readonly phone: boolean }) {
  const l = props.lead;
  const line = (p: LeadPay, i: number) => <WayLine key={i} pay={p} elite={l.redPencil} phone={props.phone} />;
  const shown = WAYS_SHOWN[props.phone ? "phone" : "desk"];
  const more = l.pays.length > shown ? l.pays.length - (props.phone ? 1 : 2) : 0;
  const tip = useTip({ title: l.title, line: "", page: "t:lead", width: 380, extra: { key: `ways-${l.lead}`, node: <span className="lead-pays" data-ways="true">{l.pays.map(line)}</span> } });
  const pad = useTapPad(true);
  return (
    <span className="lead-pays" data-pays={l.reward} data-ways={l.pays.length > 1 ? "true" : undefined}>
      {more === 0 ? (
        l.pays.map((p, i) => (
          <Fragment key={i}>
            {i > 0 && p.says === undefined && <span className="pay-or" aria-hidden="true" />}
            {line(p, i)}
          </Fragment>
        ))
      ) : (
        <>
          {line(l.pays[0]!, 0)}
          <span {...tip} className="pay-more" data-more-ways={more} style={pad.style}>
            +{more}
            {pad.node}
          </span>
          {!props.phone && line(l.pays.at(-1)!, l.pays.length)}
        </>
      )}
    </span>
  );
}

/** What it asks for most and how long it waits: at the head of the facts on a desk, beside FOLLOW on a phone. */
function When(props: { readonly lead: LeadView; readonly day: number }) {
  const l = props.lead;
  return (
    <>
      {l.routes.length === 0 &&
        l.hints.map((h, i) => (
          <span key={i} className="hint-disc">
            <Fact sym={h} tip={{ title: `Hint: ${h}`, line: "The symbol its case asks for most." }} data={{ hint: h }} />
          </span>
        ))}
      <OpenDays lead={l} day={props.day} />
    </>
  );
}

/**
 * The lead that is gone tomorrow, whatever day its leaf says: on its card, and on its pin beside the leaf. Regression (two
 * players, 2026-12-28): a pin that hung aslant was all that told it, and a lead open "until day 8" was not there on day 8.
 */
export function PushedOff(props: { readonly size: number; readonly focusable?: boolean }) {
  const { game } = useStore();
  const holds = game.content.economy.leadCap;
  return <Fact size={props.size} sym="flee" tone="hot" {...(props.focusable === undefined ? {} : { focusable: props.focusable })} tip={{ page: "t:goes-cold", title: "Off the map tomorrow", line: `The map holds ${holds}, and tomorrow brings a new one. This one is gone then, unless you follow one of the ${holds} today.` }} data={{ "pushed-out": "true" }} />;
}

/** What it leads to beside its pay, and what becomes of it if it is left: marks, each with its words as a tooltip. */
function Fate(props: { readonly lead: LeadView; readonly day: number; readonly phone: boolean }) {
  const l = props.lead;
  const { obs } = useSnap();
  const size = props.phone ? 15 : 20;
  const c = l.goesCold;
  return (
    <span className="lead-fate">
      {l.joined !== undefined && <Fact size={size} sym="link" tone="hot" tip={{ page: "t:goes-cold", title: "One or the other", line: joinedLine(l.joined) }} data={{ joined: "true" }} />}
      {l.sameCase.length > 0 && <Fact size={size} sym="link" tip={{ page: "t:lead", title: "The same case", line: `${l.sameCase.join(" and ")} ${l.sameCase.length === 1 ? "leads" : "lead"} to the same case. You can only follow one.` }} data={{ "same-case": l.sameCase.join("|") }} />}
      {l.pushedOutNext && <PushedOff size={size} />}
      {/* Regression (a player at a desk, 2026-12-28): he went out on this one with a day off left, and that was gone the day after; only the red number on the map had said so. */}
      {obs?.screen.view === "board" && obs.screen.offDutyLosers.includes(l.lead) && <Fact size={size} sym="dayOff" n="−1" tone="hot" tip={{ page: "t:day", title: "Costs you a day off", line: losesOne(obs.screen) }} data={{ "costs-day": "true" }} />}
      {l.soured && <Fact size={size} sym="sour" tone="spot" tip={{ title: "Soured", line: SOURED }} data={{ soured: "true" }} />}
      {/* The hot tip's elite (story v2 BUILD K6; story v3 10.3's words): open today only. */}
      {l.tip === true && <Fact size={size} sym="tip" tone="spot" tip={{ title: "Hot tip, today only", line: "Follow it today, or it is gone for the rest of the act." }} data={{ "hot-tip": "true" }} />}
      {c.cold === "sours" && <Fact size={size} tone="spot" sym="sour" tip={{ title: "Goes sour", line: daysOf(l, props.day).after }} data={{ cold: "sours" }} />}
      {c.cold === "consequence" && (
        <Fact size={size} sym="consequence" tip={{ title: "If it goes cold", line: `${c.says}${c.cases.length > 0 ? ` You'll meet it again in ${c.cases.join(" and ")}.` : ""}` }} data={{ cold: "consequence" }} />
      )}
    </span>
  );
}

/** The piece its case would give if it closed today (rule 190; Her Mark 4c, K4), beside the pay, its name under the pointer. */
function Find(props: { readonly lead: LeadView; readonly act: number }) {
  const find = props.lead.find;
  return find === undefined ? null : (
    <span className="lead-find" data-lead-find={find.kind}>
      <PieceMark piece={find} size={24} act={props.act} />
    </span>
  );
}

/** The lead's facts as symbols (screen R4), each with its words as a tooltip. On a phone all but its pay stand beside FOLLOW. */
function Facts(props: { readonly lead: LeadView; readonly day: number; readonly act: number; readonly phone: boolean; /** What each route pays stands on its button. */ readonly onButtons: boolean }) {
  const l = props.lead;
  return (
    <div className="lead-facts" data-region="lead-facts">
      {!props.phone && <When lead={l} day={props.day} />}
      {!props.onButtons && <Pays lead={l} phone={props.phone} />}
      {!(props.phone && l.pays.length > 1) && <Find lead={l} act={props.act} />}
      {!props.phone && <Fate lead={l} day={props.day} phone={false} />}
    </div>
  );
}

/**
 * What whoever brought it says, as many whole lines as the card has room for: one at least on a desk, and none on a phone
 * whose card is full (2026-12-24: at 750 by 340 the one line was printed over how the job pays). The rest is under the
 * pointer or a finger. The card's words are as large as he has them where all of them stand on it so, else at the largest
 * size under it at which they do, else at the largest that leaves the name and one line their room. Regression
 * (2026-12-23): on a phone the words and the case's name lay in a box that scrolled, and nothing showed that it did.
 */
function Speech(props: { readonly says: string; readonly by: string | undefined; readonly onCut: (cut: boolean) => void }) {
  const box = useRef<HTMLSpanElement>(null);
  const { says, by, onCut } = props;
  const most = useTextFactor() - 1;
  useLayoutEffect(() => {
    const el = box.current;
    const text = el?.firstElementChild as HTMLElement | null | undefined;
    const face = el?.parentElement;
    const card = el?.closest<HTMLElement>(".lead-body");
    if (el === null || text === null || text === undefined || !face || !card) return;
    const isCut = () => text.scrollHeight > el.clientHeight + 2;
    const lineOf = () => Number.parseFloat(getComputedStyle(text).lineHeight);
    /** Whether a line of it has room over what stands under it: letters stand in the middle three quarters of their line. */
    const stands = () => el.clientHeight >= lineOf() * 0.75 && el.getBoundingClientRect().bottom <= face.getBoundingClientRect().bottom + 1;
    const at = (more: number) => card.style.setProperty("--text-more", String(more));
    const sizes = most > 0 ? [6, 5, 4, 3, 2, 1, 0].map((n) => (most * n) / 6) : [0];
    const tried = (fits: () => boolean) => sizes.some((more) => (at(more), fits()));
    const fit = () => {
      text.style.webkitLineClamp = "none";
      if (!tried(() => stands() && !isCut())) tried(stands);
      const cut = isCut();
      if (cut) text.style.webkitLineClamp = `${Math.max(1, Math.floor((el.clientHeight + 2) / lineOf()))}`;
      text.style.opacity = stands() ? "" : "0";
      onCut(cut);
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(fit);
    ro.observe(face);
    void document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [says, most, onCut]);
  return (
    <span ref={box} className="lead-hook typed" data-hook="true" data-said-by={by}>
      <span>{says}</span>
    </span>
  );
}

/** What the room it goes to asks of how you play your cards (rule-ahead.ts), in a few words, and the whole of it under the pointer. */
function RuleAhead(props: { readonly content: Content; readonly caseId: CaseId; readonly difficulty: Observation["run"]["difficulty"]; readonly phone: boolean }) {
  const says = ruleAhead(props.content, props.caseId, props.difficulty);
  const tip = useTip({ page: pageOfCase(props.caseId), title: says?.short ?? "", line: says === null ? "" : wholeRule(says) }, { focusable: false });
  if (says === null) return null;
  return (
    <div {...tip} className="lead-rule" data-lead-rule={props.caseId}>
      <Drawing svg={ruleDrawing(says.sign.pic)} size={props.phone ? 16 : 22} name={says.sign.pic} />
      <span>{says.ahead}</span>
    </div>
  );
}

/** How ready a hard case is: who is in there today and how hard they start, and what the one it is about has tomorrow if he is left. */
function Ready(props: { readonly ready: NonNullable<LeadView["ready"]>; /** The page of the one it is about. */ readonly page: string; readonly phone: boolean }) {
  const { people, blow, who } = props.ready;
  const size = props.phone ? 15 : 20;
  return (
    <div className="lead-ready" data-region="lead-ready">
      <Fact size={size} sym="hat" n={people} tip={{ page: "t:elite", title: people === 1 ? "One of them" : `${people} of them`, line: "How many are in there if you go today." }} data={{ "ready-people": people }} />
      <Fact size={size} sym="fist" n={blow} tip={{ page: "t:elite", title: `First blows: ${blow}`, line: "What their first turn does to you if you go today and stand still for it." }} data={{ "ready-blow": blow }} />
      <Fact size={size} sym="heart" n={who.health} tone="hot" tip={{ page: props.page, title: `${who.name}: ${who.health} health`, line: "What he has if you go today." }} data={{ "ready-health": who.health }} />
      {who.tomorrow !== who.health && (
        <>
          <span aria-hidden="true">→</span>
          <Fact size={size} sym="heart" n={who.tomorrow} tone="hot" tip={{ page: props.page, title: `Tomorrow: ${who.tomorrow}`, line: "He gets readier every day you leave him." }} data={{ "ready-tomorrow": who.tomorrow }} />
        </>
      )}
    </div>
  );
}

/** The pin on a lead that came in this morning (the day line's old "New leads: ..."), its words a tooltip. */
function NewPin() {
  const tip = useTip({ title: "New today", line: "", page: "t:lead" }, { focusable: false });
  // Positioned by its class already, so only the pad is added on a phone (a 16 px pin pressed as a tap's size).
  const pad = useTapPad(true);
  return (
    <span {...tip} className="lead-pin" role="img" aria-label="New today">
      {pad.node}
    </span>
  );
}

/** What FOLLOW does, for whoever holds it to ask: here, and at the day's one way on (hub/WayPress.tsx). */
export const FOLLOW_SAYS = "The case begins now, and takes the day.";

/** FOLLOW on a lead with one case. */
function FollowButton(props: { readonly actionKey: string; readonly first: () => Needs; readonly onPressed: () => void }) {
  const tip = useTip({ page: "t:lead", title: "Follow", line: FOLLOW_SAYS, only: null });
  return (
    <ActionButton actionKey={props.actionKey} moveOn="follow" first={props.first} onPressed={props.onPressed} tip={tip}>
      FOLLOW
    </ActionButton>
  );
}

/**
 * One route of a split lead (rule 147): its hint and FOLLOW under its picture, its name the tooltip. `ways`: where the two
 * don't pay alike, what this one does; then the button has the route's name and what it pays all the way but for what the
 * other pays too in kind (`alike`), and the whole of it is under the pointer with its case's rule (`rule`), which is
 * what it costs.
 */
function RouteButton(props: { readonly name: string; readonly other: string; readonly hint: Sym | null; readonly rule: string | null; readonly ways: readonly LeadPay[] | undefined; /** What every route gives, which decides nothing between them. */ readonly alike: readonly string[]; readonly elite: boolean; readonly phone: boolean; readonly actionKey: string | null; readonly first: () => Needs; readonly onPressed: () => void }) {
  // The other route's name, which following this one closes (BUILD-WORDS W1: the table's line names it).
  const { other, ways } = props;
  const line = ways !== undefined && props.rule !== null ? `${props.rule} If you follow this one, “${other}” is gone.` : props.hint === null ? `If you follow this one, ${other} is gone.` : `Its case asks most for ${props.hint}. If you follow this one, ${other} is gone.`;
  const extra = ways === undefined ? {} : { width: 380, extra: { key: `ways-${props.name}`, node: <span className="lead-pays" data-ways="true">{ways.map((p, i) => <WayLine key={i} pay={p} elite={props.elite} phone={props.phone} />)}</span> } };
  const tip = useTip({ page: "t:split-lead", title: props.name, line, ...extra });
  return (
    <ActionButton actionKey={props.actionKey} first={props.first} onPressed={props.onPressed} tip={tip} moveOn="follow">
      {ways !== undefined ? (
        <>
          <span className="lead-route">{props.name}</span>
          <PayMarks pay={{ ...ways[0]!, gives: ways[0]!.gives?.filter((g) => !props.alike.includes(g)) ?? [] }} elite={props.elite} phone={props.phone} onButton />
        </>
      ) : (
        <>
          {props.hint !== null && <Glyph glyph={{ set: "symbol", name: props.hint }} size={20} />}
          <span className="lead-word">FOLLOW</span>
        </>
      )}
    </ActionButton>
  );
}

/** The calendar's flags this act (rule 185), drawn as a red mark; any other flag a lead reads is the Casebook's. */
function calendarFlags(content: Content, act: number): ReadonlySet<FlagId> {
  return new Set((content.acts.find((a) => a.act === act)?.calendar ?? []).map((c) => c.flag));
}

/**
 * The marks of what the run has done that this lead reads (rule 105), each its flag's meaning under the pointer: the
 * calendar's people from their day (rule 185) in red, any other in the Casebook's mark. The card's back said them as
 * sentences after the lead's text; the card has no back now (BUILD-WORDS W5).
 */
function Marks(props: { readonly content: Content; readonly obs: Observation; readonly lead: LeadId }) {
  const phone = useForm() === "phone";
  const def = props.content.leads[props.lead];
  const set = new Set(props.obs.run.flags);
  const shown = (def?.reads ?? []).filter((f) => set.has(f));
  if (shown.length === 0) return null;
  const calendar = calendarFlags(props.content, props.obs.run.act);
  return (
    <span className="lead-marks" data-region="lead-marks">
      {shown.map((f) => (
        <Fact key={f} sym={calendar.has(f) ? "arrive" : "casebook"} tone={calendar.has(f) ? "hot" : "paper"} size={phone ? 14 : 18} tip={{ page: "t:flag", title: "", line: props.obs.run.flagMeanings[f] ?? f, story: true }} data={{ mark: f }} />
      ))}
    </span>
  );
}

/** A lead card's words from the session: the newest close that told the lead, else its arrival at the office. */
export function useCardWords(lead: LeadId): CardWords {
  const snap = useSnap();
  const scenes = [...snap.journal.map((j) => j.told?.scene ?? null), snap.told?.scene ?? null];
  return cardWords(lead, sceneThatTold(scenes, lead));
}

/**
 * Who brought the lead, in the picture's corner (BUILD-WORDS W5): their portrait, or the thing that brought it (Big Sal's
 * calling card, Pour Night's note). His name stands under his face.
 */
function Corner(props: { readonly art: string; readonly lead: LeadId; readonly act: number; readonly content: Content }) {
  const bust = props.art.startsWith("bust/");
  const who = bust ? props.art.slice("bust/".length) : null;
  const name = nameOf(props.content, props.art);
  // A thing's words: its own, or this lead's where the same picture brings other leads with none (Pour Night's note).
  const words = bust ? null : (leadWords(props.art, props.lead) ?? props.art);
  const size = words === null ? undefined : SET_WORDS[words]?.size;
  return (
    <span className="lead-corner-at" data-thing={bust ? undefined : "true"}>
      <span className="lead-corner" data-corner={props.art} data-thing={bust ? undefined : "true"} aria-hidden="true" style={size === undefined ? undefined : { aspectRatio: `${size[0]} / ${size[1]}` }}>
        <Portrait art={props.art} act={props.act} fit={bust ? "cover" : "contain"} />
        {/* A thing's words, as painted blank and set in code (Sal's card, W11): a card, not a blank paper. */}
        {words !== null && <SetWords picture={words} fit="fill" />}
      </span>
      {who !== null && name !== null && <NameLabel who={who} name={name} size={14} />}
    </span>
  );
}

const HARD_CASE = "Harder than the others, and it pays a relic as well.";

/** What a kind of lead does: its own line, else what its ways of ending pay, else what a hard case is, else what it pays. */
export function jobSays(game: Game, l: LeadView, job: JobView): string {
  if (job.says !== "") return job.says;
  const ways = l.pays.filter((p) => p.says !== undefined);
  return ways.length > 0 ? ways.map((p) => `${p.says}: ${payText(game, p)}.`).join(" ") : l.redPencil ? HARD_CASE : `Pays ${l.reward}.`;
}

export function LeadCard(props: LeadCardProps) {
  const l = props.lead;
  const obs = props.obs;
  const act = obs.run.act;
  const def = props.content.leads[l.lead];
  const cases = def === undefined ? [] : leadCases(def);
  const best = (l.routePays ?? []).map((ways) => ways[0]?.gives ?? []);
  const alike = (best[0] ?? []).filter((g) => best.every((x) => x.includes(g)));
  // Two routes in one place are one picture.
  const plateAt = (c: CaseId) => props.content.cases[c]?.place.plate;
  const places = cases.filter((c, i) => i === cases.findIndex((x) => plateAt(x) === plateAt(c)));
  const { game } = useStore();
  const about = l.ready === undefined || cases[0] === undefined ? null : whoItIsAbout(game, cases[0]);
  const words = useCardWords(l.lead);
  const split = l.routes.length > 0;
  const phone = useForm() === "phone";
  // One that nobody told, and only a paper: what is written there, in letters like the others' words. Regression (a player by
  // thumb, 2026-12-28): Pour Night's note, all that was said of it, stood in the picture's corner in letters a third as large.
  const says = words.says.join(" ") || (words.corner === null || words.corner.startsWith("bust/") ? "" : paperSays(leadWords(words.corner, l.lead)));
  const [cut, setCut] = useState(false);
  const whole = useTip({ title: l.title, line: says, story: true, page: "t:lead" }, { focusable: cut });
  const hard = useTip({ page: "t:elite", title: "Hard case", line: HARD_CASE }, { focusable: false });
  // Its FOLLOW, or one under each route, where following it is legal now (none on a forced day's other leads).
  const go = !props.follow
    ? []
    : (split ? l.routes.map((route, i) => ({ route, i, key: keyOf(obs, "follow", (a) => a.lead === l.lead && a.route === i) })) : [{ route: "", i: 0, key: keyOf(obs, "follow", (a) => a.lead === l.lead && a.route === null) }]).filter(
        (g): g is { route: string; i: number; key: string } => g.key !== null,
      );
  /** What the fight it goes to needs: his way there begins with the press, in the picture on this card. */
  const fight = (i: number) => () => (cases[i] === undefined ? { parts: [], files: () => [] } : fightNeeds(props.content, act, cases[i], obs.run.deck.map((c) => c.card)));
  // A lead's own painted card where one exists (W13's `lead/<x>`), else its case's place.
  const own = leadPictures[l.lead];
  const picture = !split && own !== undefined && isReal(own) ? own : null;
  // A person's drawn portrait still says who speaks; a thing that is not painted is a blank shape and says nothing.
  const corner = words.corner !== null && catalogRow(words.corner) !== null && (words.corner.startsWith("bust/") || isReal(words.corner)) ? words.corner : null;
  return (
    <article
      className="lead"
      data-lead-id={l.lead}
      data-arrived={props.arrived ? "true" : undefined}
      data-taken={props.lifting ? "true" : undefined}
      data-must={props.must ? "true" : undefined}
      data-pick={props.pick !== undefined ? "true" : undefined}
      aria-label={`Lead: ${l.title}`}
      style={props.style}
    >
      {props.arrived && <NewPin />}
      <div className="lead-body on-paper" data-soured={l.soured ? "true" : undefined}>
        <div className="lead-face" data-silent={says === "" ? "true" : undefined} {...(cut ? whole : {})}>
          <span className="lead-pics" data-split={split ? "true" : undefined}>
            {picture !== null ? (
              <span className="lead-pic" data-lead-picture={picture}>
                <Art assetKey={picture} act={act} fit="cover" />
              </span>
            ) : (
              places.map((c) => (
                <span key={c} className="lead-pic" data-case={c}>
                  <CasePicture content={props.content} caseId={c} act={act} />
                </span>
              ))
            )}
            {corner !== null && <Corner art={corner} lead={l.lead} act={act} content={props.content} />}
            <Marks content={props.content} obs={obs} lead={l.lead} />
            {l.job !== undefined && l.job.id !== WALK_IN && <JobStamp job={l.job} says={jobSays(game, l, l.job)} />}
          </span>
          <span {...(l.redPencil ? hard : {})} className="lead-title" role="heading" aria-level={3} data-pencil={l.redPencil ? "true" : undefined}>
            {l.redPencil && <Pencil />}
            {l.title}
          </span>
          {says !== "" && <Speech says={says} by={words.corner ?? undefined} onCut={setCut} />}
        </div>
        {cases.map((c) => <RuleAhead key={c} content={props.content} caseId={c} difficulty={obs.run.difficulty} phone={phone} />)}
        {l.ready !== undefined && <Ready ready={l.ready} page={about === null ? "t:elite" : `e:${about.enemy}`} phone={phone} />}
        <Facts lead={l} day={obs.run.day} act={act} phone={phone} onButtons={l.routePays !== undefined && go.length > 0} />
        <div className="lead-foot">
          {phone && (
            <span className="lead-when">
              <When lead={l} day={obs.run.day} />
              <Fate lead={l} day={props.obs.run.day} phone />
              {l.pays.length > 1 && <Find lead={l} act={act} />}
            </span>
          )}
          {props.pick !== undefined && (
            <div className="lead-go">
              <ActionButton actionKey={props.pick} moveOn="take">
                THIS ONE
              </ActionButton>
            </div>
          )}
          {go.length === 0 && props.shut != null && (
            <div className="lead-go lead-shut" data-shut="true">
              {props.shut}
            </div>
          )}
          {go.length > 0 && (
            <div className="lead-go" data-split={split ? (l.routePays === undefined ? "true" : "pays") : undefined}>
              {!split ? (
                <FollowButton actionKey={go[0]!.key} first={fight(0)} onPressed={props.onFollow} />
              ) : (
                go.map((g) => <RouteButton key={g.route} name={l.routes[g.i]!} other={l.routes.filter((_, j) => j !== g.i).join(" and ")} hint={l.hints[g.i] ?? null} rule={cases[g.i] === undefined ? null : (roomAt(props.content, cases[g.i]!, obs.run.difficulty).says?.line ?? null)} ways={l.routePays?.[g.i]} alike={alike} elite={l.redPencil} phone={phone} actionKey={g.key} first={fight(g.i)} onPressed={props.onFollow} />)
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
