// A fight's odd rule in words (fights.md section 2, rule 2): its line stands large on a slip under the case's file through the
// first turn, in which nobody swings, and its short form stands by END TURN from the second on. Both are the case's own data
// (mechanics case/rooms/rule.ts `Says`), so the numbers in them are the rule's.

import type { EndTurnPlan, PayingView, Sym } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { EncounterModel } from "./model.ts";
import { StruckSymbol } from "../shared/ui/Glyph.tsx";
import { Sym as Mark } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { Fact, PayCoin } from "../run/parts.tsx";
import { paced } from "../shared/app/pace.ts";
import { CHIP_H, PAYS, SLIP, slipTall } from "../shared/layout/encounter.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { chipBox, faceBox, speakerHead } from "./LineBubble.tsx";
import { thingsOf, waysListed } from "./pays.ts";
import { placeWays, standSpec } from "./ways.ts";
import { lastBlows } from "./plan.ts";

const saysOf = (m: EncounterModel) => (m.enc.mech?.["case"] as CaseView | undefined)?.says ?? null;

/** Where the slip lies, once out: under the file or, where that is over somebody's face, beside it; in the page's pixels from the file's corner. */
type Lies = { readonly beside: boolean; readonly x: number; readonly y: number; readonly w: number };

/** The narrowest slip under the file that comes over nobody's face and nobody's signs; else one beside it, as tall as the file; where none is clear, the one that covers least of them. */
function lies(m: EncounterModel, letters: number, size: number, file: { readonly w: number; readonly h: number }, top: number): Lies {
  const { u, band, backdrop, augie, chips, phone } = m.layout;
  const stands = (feet: { readonly x: number }, up: number, h: number): Rect => faceBox(feet.x, up, h);
  const him = speakerHead(m, { who: { by: "augie" } });
  const tell = m.enc.scene.tell;
  const waiting = tell === null ? [] : m.extras.filter((e) => e.kind === "waiting" && e.wave === tell.wave);
  const faces = [
    // Standing, whatever he does this moment: the slip stays where it came out.
    stands(augie.feet, augie.feet.y - augie.height, augie.height),
    ...(him === null ? [] : [faceBox(him.x, him.top, him.h)]),
    ...m.extras.map((e) => stands(e.feet, e.box.y, e.box.h)),
    ...m.layout.enemyFeet.map((f, i) => stands(f, m.layout.floor - m.layout.enemyDrawn[i]!, m.layout.enemyDrawn[i]!)),
    ...chips.map((c) => chipBox(c, u)),
    // And who comes next, over the heads that wait: at Lindauer's that sign lay on the rule's own words (2026-12-23).
    ...(waiting.length === 0 ? [] : placeWays(m, [standSpec(m, waiting, null, 1)]).map((s): Rect => ({ x: s.over - s.rowW / 2, y: s.foot - CHIP_H * u, w: s.rowW, h: CHIP_H * u }))),
  ];
  const covers = (l: Lies): number => {
    const [x, y] = [band.x + l.x, band.y + l.y];
    const h = l.beside ? slipTall(letters, l.w, size, SLIP.foot * size) : slipTall(letters, l.w, size, top);
    return faces.reduce((n, f) => n + Math.max(0, Math.min(x + l.w, f.x + f.w) - Math.max(x, f.x)) * Math.max(0, Math.min(y + h, f.y + f.h) - Math.max(y, f.y)), 0);
  };
  const x = SLIP.in * u;
  const least = Math.min(SLIP.widths[0] * u, backdrop.w - 2 * (band.x + x));
  const from = Math.max(least, Math.min(file.w - 2 * x, SLIP.widths[2] * u));
  const under = [from, ...SLIP.widths.map((w) => w * u).filter((w) => w > from && band.x + x + w < backdrop.w - band.x - x)].map((w): Lies => ({ beside: false, x, y: file.h, w }));
  // As many rows as the file is tall.
  const rows = Math.max(1, Math.floor((file.h - 2 * SLIP.foot * size) / (SLIP.row * size)));
  const wide = (Math.ceil(letters / rows) * SLIP.wide + 2 * SLIP.side + 2) * size;
  const beside: Lies[] = phone === true || band.x + file.w + wide > m.layout.runBar.x ? [] : [{ beside: true, x: file.w, y: 0, w: wide }];
  return [...under, ...beside].reduce((best, l) => (covers(l) < covers(best) - 1 ? l : best));
}

/** How long the slip takes to go back under the file, as styles.ts .enc-says has it. */
const BACK = 107;

/** Whether the slip lies out from under the file: from the first card he is dealt until his first turn ends. */
function useSlip(m: EncounterModel): { readonly line: string; readonly out: boolean } | null {
  const line = saysOf(m)?.line ?? null;
  const first = m.enc.turn <= 1;
  const [dealt, setDealt] = useState(false);
  if (first && !dealt && m.hand.length > 0) setDealt(true);
  // Gone back, it is no longer there.
  const [back, setBack] = useState(!first);
  useEffect(() => {
    if (first) return setBack(false);
    const timer = setTimeout(() => setBack(true), paced(BACK));
    return () => clearTimeout(timer);
  }, [first]);
  return line === null || (back && !first) ? null : { line, out: first && dealt };
}

/**
 * What hangs from the case's file. The odd rule, in large letters on a yellow slip that slides out from under the file as he
 * is dealt his first hand and back under it as his first turn ends (the owner's list from a player's film, 2026-12-23: across
 * the picture's foot it lay on feet, rats and numbers); and under it what the case pays. The slip takes no press.
 */
export function UnderFile(props: { readonly m: EncounterModel; /** Whether tabs hang from the steps. */ readonly tabs: boolean; /** How much smaller than the page the file is drawn. */ readonly fit: number }) {
  const { m, tabs, fit } = props;
  const slip = useSlip(m);
  const el = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<{ readonly w: number; readonly h: number; readonly slip: number } | null>(null);
  useLayoutEffect(() => {
    const file = el.current?.offsetParent;
    if (el.current === null || !(file instanceof HTMLElement)) return;
    const now = { w: file.offsetWidth * fit, h: file.offsetHeight * fit, slip: el.current.offsetHeight };
    if (JSON.stringify(now) !== JSON.stringify(drawn)) setDrawn(now);
  });
  const { u, phone, band } = m.layout;
  const size = phone === true ? SLIP.phone : SLIP.size * u;
  const top = (tabs ? PAYS.tabs * fit : 1.6 * PAYS.bare) * u;
  // Once out it stays where it lies, whoever moves, and goes back from there.
  const kept = useRef<{ readonly key: string; readonly out: boolean; readonly at: Lies } | null>(null);
  const key = [slip?.line, drawn?.w, drawn?.h, u, m.layout.backdrop.w].join();
  const was = kept.current?.out === true;
  if (slip !== null && !(was && (!slip.out || kept.current?.key === key))) kept.current = { key, out: slip.out, at: lies(m, slip.line.length, size, drawn ?? band, top) };
  const at = slip === null ? null : (kept.current?.at ?? null);
  const down = slip?.out === true && drawn !== null && at?.beside === false ? drawn.slip / fit : 0;
  return (
    <>
      {slip !== null && at !== null && (
        <div ref={el} data-region="says" className="enc-slip" data-beside={at.beside ? "true" : undefined} data-out={slip.out ? "true" : undefined} style={{ left: at.x / fit, top: at.beside ? 0 : "100%", width: at.w, fontSize: size, ...(fit < 1 ? { transform: `scale(${1 / fit})` } : {}) }}>
          <span role="note" className="enc-says" style={at.beside ? undefined : { paddingTop: top }}>
            {slip.line}
          </span>
        </div>
      )}
      <PaysList m={m} under={tabs} down={down} along={slip?.out === true && at?.beside === true ? at.w / fit : 0} />
    </>
  );
}

/** A hand of cards against a dealer's number (a room rule's `pot`): what each card left in your hand is worth to it. */
type Pot = { readonly number: number; readonly wins: number; readonly costs: number; readonly cards: readonly (readonly [uid: number, worth: number])[] };

/** What you hold against his number if the turn ends with this pitch, and what comes of it. */
function PotNow(props: { readonly m: EncounterModel; readonly pot: Pot }) {
  const { m, pot } = props;
  const yours = pot.cards.reduce((n, [uid, worth]) => n + (m.hand.some((h) => h.uid === uid && !h.staged) ? worth : 0), 0);
  const won = yours >= pot.number;
  return (
    <span data-pot={yours} data-won={won ? "true" : "false"}>
      He has {pot.number}, you hold {yours}: {won ? `+${pot.wins}` : `\u2212${pot.costs}`} <Mark name="coin" size={Math.max(14, 17 * m.layout.u)} />
    </span>
  );
}

/**
 * The short form, one line in the spend clip, over END TURN; the whole line is under the pointer. It comes as the slip with
 * the whole line goes back, so the rule stands once on a page; one that counts something this turn is there from the first.
 */
export function SaysShort(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const says = saysOf(props.m);
  // How many of something are left this turn (a room rule's `left`), as pips.
  const now = (props.m.enc.mech?.["case"] as CaseView | undefined)?.now as { readonly left?: { readonly n: number; readonly of: number }; readonly dead?: readonly Sym[]; readonly pot?: Pot } | null | undefined;
  const left = now?.left;
  const tip = useTip({ page: "t:odd-rule", title: "The odd rule here", line: says?.line ?? "" }, { reduced: props.reduced });
  if (says === null || says.short === "") return null;
  if (props.m.enc.turn <= 1 && left === undefined && now?.pot === undefined && (now?.dead ?? []).length === 0) return null;
  // A long one is set smaller, then in the narrow face of the labels, and keeps to its line, cut short where even those
  // do not fit (its tip has it whole): on two lines it pushed what the spend does under END TURN. (0.53 and 0.4: the
  // width of a letter in each face, in ems.)
  const { u, clip, phone } = props.m.layout;
  const fits = phone === true ? Infinity : (clip.w - 16) / says.short.length;
  const narrow = fits / 0.53 < 12;
  const size = narrow ? Math.max(12, Math.min(17, fits / 0.4)) : Math.min(Math.max(13, 17 * u), fits / 0.53);
  return (
    <span {...tip} data-region="says-short" role="note" className="enc-says-short" style={{ fontSize: size, ...(narrow ? { fontFamily: "var(--font-display)", fontWeight: 400 } : {}), ...(phone === true ? { flexBasis: "auto" } : now === undefined || now === null ? { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } : {}) }}>
      {now?.pot === undefined ? says.short : <PotNow m={props.m} pot={now.pot} />}
      {left !== undefined && (
        <span className="enc-says-left" data-left={left.n} aria-label={`${left.n} of ${left.of}`}>
          {Array.from({ length: left.of }, (_, i) => (
            <i key={i} data-spent={i >= left.n ? "true" : undefined} />
          ))}
        </span>
      )}
      {/* The symbols that count for nothing this turn (a room rule's `dead`). */}
      {now?.dead !== undefined && now.dead.length > 0 && (
        <span data-says-dead={now.dead.join(" ")} style={{ display: "inline-flex", gap: 4, marginLeft: 6, verticalAlign: "middle" }}>
          {now.dead.map((x) => (
            <StruckSymbol key={x} name={x} size={Math.max(16, 20 * props.m.layout.u)} />
          ))}
        </span>
      )}
    </span>
  );
}

/**
 * How many cards are out of the deck for good if the turn ends with this pitch (a deal's own rule): none where it closes
 * the case, for then no hand is thrown away. Regression (a player's log, 2026-12-23): "The hatchet takes 4" stood by
 * CLOSE THE CASE, and all four were still in the deck.
 */
export const goneNow = (m: EncounterModel, closes: boolean): number => (m.live && !closes ? (m.enc.goneAtEnd ?? []) : []).filter((uid) => m.hand.some((h) => h.uid === uid && !h.staged)).length;

/** That count over END TURN, where the pitch is made up; nothing when nothing would go. */
export function GoneNow(props: { readonly m: EncounterModel; readonly closes: boolean; readonly reduced: boolean }) {
  const n = goneNow(props.m, props.closes);
  const tip = useTip({ page: "t:deals", title: `The hatchet takes ${n}`, line: "Every card you'd throw away as your turn ends is out of your deck for good. Play it, spend it or keep it in your pocket." }, { reduced: props.reduced });
  if (n === 0) return null;
  return (
    <span {...tip} data-region="gone-now" data-gone={n} role="note" className="enc-says-short" style={{ fontSize: Math.max(13, 17 * props.m.layout.u), ...(props.m.layout.phone === true ? { flexBasis: "auto", padding: "3px 8px", background: "var(--panel)" } : {}) }}>
      The hatchet takes {n}
    </span>
  );
}

/** Over CLOSE THE CASE, where somebody lands a blow first: his chips and the heart say how hard. */
export function LastSwings(props: { readonly m: EncounterModel; readonly plan: EndTurnPlan | null; readonly reduced: boolean }) {
  const tip = useTip({ page: "t:hard", title: "Last swings", line: "On Hard, closing the case doesn't stop a swing that's already coming. Block it, or put him down first." }, { reduced: props.reduced });
  if (props.plan === null || !lastBlows(props.plan)) return null;
  const { u, phone } = props.m.layout;
  return (
    <span {...tip} data-region="last-swings" role="note" className="enc-says-short" style={{ fontSize: Math.max(13, 17 * u), ...(phone === true ? { flexBasis: "auto", padding: "3px 8px", background: "var(--panel)" } : {}) }}>
      {props.plan.actors.filter((a) => a.acts && a.hits > 0).length === 1 ? "One last swing first" : "Last swings first"}
    </span>
  );
}

/** What one way of ending the case pays, as symbols. */
function Pay(props: { readonly pay: PayingView; readonly size: number }) {
  const { pay, size } = props;
  return (
    <>
      <PayCoin pay={pay} size={size} focusable={false} />
      {pay.owes !== undefined && <span className="pay-owes">{pay.goldRange === undefined && pay.gold === 0 ? "" : "and "}a favor</span>}
      {pay.relic && <Fact sym="relic" size={size} focusable={false} tip={{ title: "A relic", line: "Yours as the case closes." }} />}
      {pay.card && <Fact sym="gift" size={size} {...(pay.picks === undefined ? {} : { n: pay.picks })} focusable={false} tip={{ title: pay.picks === undefined ? "A card" : `${pay.picks} cards`, line: `Pick ${pay.picks ?? "a card"}${pay.picks === undefined ? " for your deck" : " of the cards offered"} when the case closes.` }} />}
      {pay.gives?.map((g, i) => (
        <span key={g} className="pay-owes">
          {i === 0 && pay.goldRange === undefined && pay.gold === 0 && !pay.card && !pay.relic && pay.owes === undefined ? g : `and ${g}`}
        </span>
      ))}
      {pay.goldRange === undefined && pay.gold === 0 && !pay.card && !pay.relic && pay.owes === undefined && pay.gives === undefined && <span className="pay-owes">nothing</span>}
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

/**
 * Every way the case can pay, under its steps, the one it would pay as the room stands lit; none is where what closes it
 * decides. Where a bystander stands at the left it hangs beside the steps, or it would lie over his head and his words over it;
 * and so where the detective's own face would be under it, if it ends short of whoever he faces there.
 */
function PaysList(props: { readonly m: EncounterModel; readonly under: boolean; /** How far down, and beside the file how far along, the rule's slip pushes it. */ readonly down: number; readonly along: number }) {
  const { m } = props;
  const el = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<Hung | null>(null);
  useLayoutEffect(() => {
    const steps = el.current?.offsetParent;
    if (el.current === null || !(steps instanceof HTMLElement)) return;
    const now = { w: el.current.offsetWidth, h: el.current.offsetHeight, steps: { w: steps.offsetWidth, h: steps.offsetHeight } };
    if (JSON.stringify(now) !== JSON.stringify(drawn)) setDrawn(now);
  });
  const paying = listed(m) ? m.enc.paying : undefined;
  const lesson = m.layout.phone === true ? undefined : m.enc.job?.says;
  const things = m.layout.phone === true ? null : thingsOf(m.enc);
  if (paying === undefined && lesson === undefined && things === null) return null;
  const u = m.layout.u;
  const top = props.down + (props.under && props.down === 0 ? PAYS.tabs : PAYS.bare) * u;
  const beside = m.extras.some((e) => e.kind === "person" && e.feet.x < LIST_REACH * u) || (drawn !== null && overHisFace(m, drawn, top));
  return (
    <div ref={el} data-region="pays" role="group" aria-label="What it pays" className="enc-pays-list" style={{ ...(beside ? { top: 0, left: `calc(100% + ${props.along + 8 * u}px)` } : { top: `calc(100% + ${top}px)` }), fontSize: Math.max(13, 16 * u) }}>
      {lesson !== undefined && <span className="enc-pays" data-pays="open">{lesson}</span>}
      {things?.map((t) => (
        <span key={t.name} className="enc-pays" data-pays={t.inside ? "now" : "not"} aria-label={`${t.name}: ${t.says}, ${t.inside ? "still inside" : "carried out"}.`} style={t.inside ? undefined : { textDecoration: "line-through" }}>
          <span className="enc-pays-way">{t.name}</span>
          <span className="pay-owes">{t.says}</span>
        </span>
      ))}
      {paying?.ways.map((w) => (
        <span key={w.says} className="enc-pays" data-pays={paying.byDeed === true ? "open" : w === paying.now || w.says === paying.now.says ? "now" : "not"} aria-label={`${w.says}: ${w.text}.`}>
          <span className="enc-pays-way">{w.says}</span>
          <Pay pay={w} size={Math.max(15, 18 * u)} />
        </span>
      ))}
    </div>
  );
}

/** What the case pays if it closes as the room stands, for a case that pays by how it ends; every way is under the pointer. */
export function PaysNow(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const { m } = props;
  // The things a case pays with stand in the list too, each with what it is worth (PaysList).
  const paying = listed(m) || (thingsOf(m.enc) !== null && m.layout.phone !== true) ? undefined : m.enc.paying;
  const tip = useTip({ page: "t:case", title: "What it pays", line: (paying?.ways ?? []).map((w) => `${w.says}: ${w.text}.`).join(" ") }, { reduced: props.reduced });
  if (paying === undefined) return m.layout.phone === true && m.enc.job !== undefined ? <span data-region="pays-now" role="note" className="enc-pays" style={{ fontSize: Math.max(13, 17 * m.layout.u) }}>{m.enc.job.says}</span> : null;
  const size = Math.max(16, 20 * m.layout.u);
  const nothing = paying.now.goldRange === undefined && paying.now.gold === 0 && !paying.now.card;
  // The things of a room that pays with them are named one by one, in the list or under the pointer: here how many, the gold
  // and the card. All of it ran out of the box and over END TURN (Mrs. Toth's six things, 2026-12-23).
  const { gives, ...short } = paying.now;
  const now = thingsOf(m.enc) === null ? paying.now : short;
  return (
    <span {...tip} data-region="pays-now" role="note" aria-label={`It would pay ${paying.now.text} now.`} className="enc-pays" style={{ fontSize: Math.max(13, 17 * m.layout.u) }}>
      {/* With one way for it to end there is no way to name, only what it pays. */}
      {(nothing || paying.ways.length > 1) && <span>{nothing ? paying.now.says : `${paying.now.says}:`}</span>}
      <Pay pay={now} size={size} />
    </span>
  );
}
