// A finished run as its statement reads: a row of days, each case its picture with what it cost in HP and what its close
// healed, a lost one struck, each day off its symbol, every word of it in the tooltips; the deck as its cards' names and
// symbols; the relics as emblems. The end pages (Over.tsx, Bench.tsx) lay these out.

import type { CSSProperties, ReactNode } from "react";
import type { CardView, CaseId, Content, RunView } from "@yard/core";
import { sound } from "../audio/door.ts";
import { useStore } from "../shared/app/context.tsx";
import type { JournalEntry } from "../shared/session/journal.ts";
import { RelicEmblem } from "../shared/ui/RelicTile.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { cardName, cardWords } from "../shared/ui/card/words.ts";
import { useTip } from "../shared/ui/Tip.tsx";
import type { AccountLine, CaseLine } from "./account.ts";
import { OFF_DUTY_LABEL, runAccount } from "./account.ts";
import { OFF_DUTY_PAGE, OFF_DUTY_SYM } from "./Calendar.tsx";
import { CasePicture } from "./LeadCard.tsx";
import { useRow } from "./hub/parts.tsx";
import { Fact } from "./parts.tsx";

/** HP a case cost: what it was entered with, less what it closed with (before its rewards' heal); null in an old save. */
export function caseCost(l: CaseLine): number | null {
  return l.hpIn === null || l.hpClose === null ? null : Math.max(0, l.hpIn - l.hpClose);
}

/** A day of the run in words, for its tooltip: how each case ended, never on which turn (the owner: "I don't want a timer"). */
export function dayWords(l: AccountLine): { readonly title: string; readonly line: string; readonly page: string } {
  if (l.kind === "case") {
    const hp = l.hpIn === null || l.hpClose === null ? "" : l.hpIn === l.hpClose ? ` No HP lost${l.healed > 0 ? `, then healed ${l.healed}` : ""}.` : ` HP ${l.hpIn} to ${l.hpClose}${l.healed > 0 ? `, then healed ${l.healed}` : ""}.`;
    const how = l.result === "lost" ? "You died here." : `Closed the case.`;
    return { page: "t:case", title: `Day ${l.day}: ${l.name}`, line: `${how}${hp}` };
  }
  const parts: string[] = [];
  if (l.upgraded > 0) parts.push(`${l.upgraded} ${l.upgraded === 1 ? "card" : "cards"} upgraded`);
  if (l.bought > 0) parts.push(`${l.bought} bought`);
  if (l.removed > 0) parts.push(`${l.removed} removed`);
  const name = OFF_DUTY_LABEL[l.kind];
  const hp = l.hpIn !== null && l.hpOut !== null && l.hpOut !== l.hpIn ? `HP ${l.hpIn} to ${l.hpOut}.` : "";
  return { page: OFF_DUTY_PAGE[l.kind], title: `Day ${l.day}: ${name}`, line: [parts.join(", "), hp].filter((x) => x !== "").join(". ") };
}

/**
 * The case a day's line names: the journal names a case by the title of the lead followed to it (session caseTitle),
 * which is the case's own name only for some leads. The look (2026-12-12) found four black tiles in a lost run's
 * account (A Wedding Band, The Cook Won't Go Down, Mr. Ashworth's Letter, The Brakeman's Tab): their leads' titles are
 * not their cases' names, and the tile looked up only the case's name.
 */
export function caseOfDay(content: Content, name: string): CaseId | null {
  const byName = Object.values(content.cases).find((c) => c.name === name);
  if (byName !== undefined) return byName.id;
  const lead = Object.values(content.leads).find((d) => d.title === name);
  if (lead === undefined) return null;
  return lead.target.kind === "case" ? lead.target.case : (lead.target.routes[0]?.case ?? null);
}

/** The statement's lines, from the page's first frame, in ms at Normal: its first, the next after each, and all its days at most. */
const ROW = { first: 120, apart: 60, days: 720 } as const;
const rowAt = (ms: number): CSSProperties => ({ ["--at" as string]: `${ms}ms` });

/** One day of the account: a case's picture with its HP cost and heal, or a day off's symbol. */
export function DayTile(props: { readonly l: AccountLine; readonly fatal: boolean; readonly act: number; /** When its line of the statement comes, in ms at Normal. */ readonly at: number }) {
  const store = useStore();
  const l = props.l;
  const w = dayWords(l);
  const tip = useTip(w);
  if (l.kind !== "case") {
    return (
      <span {...tip} className="day-tile day-off typed-row" style={rowAt(props.at)} data-day-tile={l.day} data-what={l.kind} role="img" aria-label={w.line === "" ? w.title : `${w.title}. ${w.line}`}>
        <Fact sym={OFF_DUTY_SYM[l.kind]} tone="paper" size={26} focusable={false} tip={w} />
      </span>
    );
  }
  const id = caseOfDay(store.game.content, l.name);
  const cost = caseCost(l);
  return (
    <span {...tip} className="day-tile day-case typed-row" style={rowAt(props.at)} data-day-tile={l.day} data-fatal={props.fatal ? "true" : undefined} data-cost={cost ?? undefined} role="img" aria-label={`${w.title}. ${w.line}`}>
      <span className="day-pic">{id !== null && <CasePicture content={store.game.content} caseId={id} act={props.act} />}</span>
      <span className="day-hp">
        <Fact sym="heart" n={cost === null ? "" : cost === 0 ? "0" : `−${cost}`} tone={cost !== null && cost > 0 ? "hot" : "paper"} size={16} focusable={false} tip={w} />
        {l.healed > 0 && <Fact sym="heal" n={`+${l.healed}`} tone="spot" size={16} focusable={false} tip={w} />}
      </span>
    </span>
  );
}

/** The deck as it stood: one row per card and upgrade, with a count. */
function grouped(deck: readonly CardView[]): { readonly card: CardView; readonly n: number }[] {
  const out = new Map<string, { card: CardView; n: number }>();
  for (const c of deck) {
    const k = `${c.card}${c.upgraded ? "+" : ""}`;
    const g = out.get(k);
    if (g === undefined) out.set(k, { card: c, n: 1 });
    else g.n++;
  }
  return [...out.values()].sort((a, b) => (a.card.type < b.card.type ? -1 : a.card.type > b.card.type ? 1 : a.card.name < b.card.name ? -1 : 1));
}

/** A card of the deck in its list, as many as it holds: its name and symbols, its words and upgrade in its explanation. */
function DeckPill(props: { readonly card: CardView; readonly n: number }) {
  const { card, n } = props;
  const tip = useTip(cardWords(card));
  return (
    <li {...tip} data-card={card.card}>
      <span>
        {cardName(card)}
        {n > 1 ? ` ×${n}` : ""}
      </span>
      <Symbols symbols={card.symbols} size={14} />
    </li>
  );
}

/** The run's days in order; the last case of a lost one struck. */
export function StatementDays(props: { readonly run: RunView; readonly journal: readonly JournalEntry[]; readonly won: boolean }) {
  const store = useStore();
  const account = runAccount(props.journal, { startHp: store.game.content.economy.maxHp, lost: !props.won });
  const fatal = props.won ? null : ([...account].reverse().find((l) => l.kind === "case") ?? null);
  const apart = Math.min(ROW.apart, ROW.days / account.length);
  useRow(account.length, ROW.first, apart, () => sound("key"));
  const cases = account.filter((l) => l.kind === "case" && l.result === "closed").length;
  return (
    <div data-region="account" className="over-days" data-acts={account.length > 12 ? "true" : undefined} aria-label={`${cases} ${cases === 1 ? "case" : "cases"} closed`}>
      {account.map((l, i) => (
        <DayTile key={i} l={l} fatal={l === fatal} act={props.run.act} at={ROW.first + apart * i} />
      ))}
    </div>
  );
}

export function StatementDeck(props: { readonly run: RunView }) {
  const { deck } = props.run;
  return (
    <div className="over-deck typed-row" data-region="over-deck" style={rowAt(ROW.first + ROW.days)}>
      <Fact sym="deck" n={deck.length} tone="paper" size={22} tip={{ page: "t:deck", title: `Your deck, ${deck.length} cards`, line: "" }} />
      <ul className="deck-list">
        {grouped(deck).map((g) => (
          <DeckPill key={`${g.card.card}${g.card.upgraded}`} card={g.card} n={g.n} />
        ))}
      </ul>
    </div>
  );
}

export function StatementRelics(props: { readonly run: RunView }) {
  const { relics, act } = props.run;
  return (
    <div className="over-relics" data-region="over-relics">
      <Fact sym="relic" n={relics.length} tone="paper" size={22} tip={{ title: `${relics.length} ${relics.length === 1 ? "relic" : "relics"}`, line: "Point at one for what it does." }} />
      {relics.map((r) => (
        <RelicEmblem className="over-relic" key={r.relic} relic={r.relic} name={r.name} text={r.text} act={act} />
      ))}
    </div>
  );
}

/** The newspaper of a run won, dropped onto the page. */
export function PaperDrops(props: { readonly className: string; readonly style?: CSSProperties; readonly children: ReactNode }) {
  useRow(1, 320, 0, () => sound("paperDown"));
  return (
    <div className={`${props.className} paper-drops`} style={props.style}>
      {props.children}
    </div>
  );
}
