// What somebody asks him in the morning (survey.ts): a form on a clipboard, where the windows of those upstairs are, so that both rows are seen whole while he thinks, with the question and two buttons, and what stands on a button is all of
// the rule. With the pointer on an answer every number on the board is what would come of it. The gnome stands beside the answer that counts if he gives none. He may put the form away and
// look first; nothing waits for it.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { key } from "../client/parts.tsx";
import { FIGHT } from "../client/engine.ts";
import { Gnome } from "../client/figure/index.tsx";
import type { Lay } from "./lay.ts";
import { PEOPLE, amid } from "./people.ts";
import type { Fight } from "./rules.ts";
import { askedNow, questionOf, whoAsks } from "./survey.ts";

/** What was answered last, and whether by the gnome; `n` tells two of them apart. */
export type Told = { readonly q: string; readonly a: 0 | 1; readonly gnome: boolean; readonly n: number };
const says = (told: Told): boolean => ((q) => q.share !== undefined || q.answers[told.a].then !== undefined)(questionOf(told.q));
/** So long the form says what she says to an answer, in ms. */
const SAYS = 2600;

const place = (l: Lay): CSSProperties => at(l.phone ? { x: l.building.x - 6, y: l.building.y, w: l.building.w + 8, h: l.building.h } : { x: l.building.x - 6, y: l.building.y - 4, w: l.building.w + 12, h: l.building.h + 8 });
const PAPER: CSSProperties = { background: "var(--paper)", color: "var(--ink)", border: "3px solid var(--ink)", borderRadius: 6, boxSizing: "border-box", zIndex: 12 };

/** `hidden`: something else is going on (a card is held, a night plays). The form stays where it is for that long, so that what she has said once is not said again when it is over. `spot`: over whom the question hangs once he has put it away. */
export function AskedSheet({ f, l, can, told, weigh, hidden, spot }: { readonly f: Fight; readonly l: Lay; readonly can: boolean; readonly told: Told | null; readonly weigh: (key: string | null) => void; readonly hidden: boolean; readonly spot: (id: number) => readonly [number, number] }) {
  const ask = f.asks?.[0], [away, put] = useState<string | null>(null), [seen, see] = useState(0), { phone } = l;
  useEffect(() => {
    if (told === null) return;
    const wait = setTimeout(() => see(told.n), SAYS);
    return () => clearTimeout(wait);
  }, [told?.n]);
  if (hidden) return null;
  // Whoever has nothing to say to an answer (a loan, a lunch) says nothing.
  if (told !== null && told.n !== seen && ask === undefined && says(told)) return <Said l={l} told={told} />;
  const who = ask === undefined ? undefined : whoAsks(f, ask);
  if (ask === undefined || who === undefined || !can) return null;
  const { asks, words } = askedNow(f, ask, amid), id = `${f.day} ${ask.by} ${ask.q}`, name = PEOPLE[who.who]!.name;
  if (away === id) {
    const [x, y] = spot(who.id), size = phone ? 26 : 44;
    return <span style={{ ...at({ x: x - size / 2, y: y - size, w: size, h: size }), zIndex: 12 }}><UiButton control="asked:open" label={`${name} has a question`} onClick={() => put(null)} style={{ width: "100%", height: "100%", minHeight: 0, minWidth: 0, padding: 0, fontSize: phone ? 18 : 30, lineHeight: 1, background: "var(--focus)", color: "var(--ink)" }}>?</UiButton></span>;
  }
  const gnome = phone ? 32 : 78, next = f.lift.find((m) => m.top !== true);
  return (
    <div data-region="asked" data-q={ask.q} style={{ ...place(l), ...PAPER, gap: phone ? 3 : 10, padding: phone ? "3px 5px 5px" : "12px 14px 14px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: phone ? 4 : 10, flex: "none" }}>
        <span data-words="story" style={{ fontSize: phone ? 12 : 21, lineHeight: 1.1, fontWeight: 700, textWrap: "balance" }}>{asks}</span>
        <UiButton control="asked:away" label="Put it away" onClick={() => put(id)} style={{ flex: "none", width: phone ? 30 : 34, height: phone ? 22 : 34, minHeight: 0, minWidth: 0, padding: 0, fontSize: phone ? 14 : 20, lineHeight: 1 }}>–</UiButton>
      </div>
      {/* The form lies over the windows, and who comes down next is behind it (a player by hand, 2026-12-30). */}
      {(next !== undefined || (phone && ask.silent !== undefined)) && <span data-region="asked-next" style={{ flex: "none", fontSize: phone ? 9 : 14, lineHeight: 1.1, opacity: 0.75, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{[...(phone && ask.silent !== undefined ? [`No answer: the ${ask.silent === 0 ? "first" : "second"}, this evening.`] : []), ...(next === undefined ? [] : [`${phone ? "Next" : "Next down here"}: ${PEOPLE[next.who]!.name}${next.step > 1 ? `, step ${next.step}` : ""}`])].join(" ")}</span>}
      <div style={{ display: "grid", gridTemplateRows: "1fr 1fr", gap: phone ? 3 : 10, flex: 1, minHeight: 0 }}>
        {words.map((word, a) => {
          const k = `answer:${ask.by}:${a}`;
          return (
            <span key={k} style={{ position: "relative", display: "flex", minHeight: 0 }} onPointerEnter={(e) => e.pointerType === "mouse" && weigh(k)} onPointerLeave={() => weigh(null)}>
              <ActionButton actionKey={key(`${FIGHT}${k}`)} control={`answer:${a}`} tip={null} onPressed={() => weigh(null)} style={{ flex: 1, minHeight: 0, padding: ask.gnome === a ? `0 ${gnome * 0.62}px 0 ${phone ? 6 : 12}px` : phone ? "0 6px" : ask.silent === a ? "0 12px 26px" : "0 12px", fontSize: phone ? 12 : 19, lineHeight: 1.08, textTransform: "none", letterSpacing: 0, whiteSpace: "normal", textWrap: "balance" }}>{word}</ActionButton>
              {ask.gnome === a && <Stands a={a} h={gnome} phone={phone} />}
              {ask.silent === a && !phone && <b data-region="silent" style={{ position: "absolute", right: phone ? 4 : 10, bottom: phone ? 2 : 6, background: "var(--focus)", color: "var(--ink)", borderRadius: 3, padding: phone ? "0 4px" : "2px 7px", fontSize: phone ? 9.5 : 14, lineHeight: 1.15, pointerEvents: "none" }}>this evening, if you don't answer</b>}
            </span>
          );
        })}
      </div>
    </div>
  );
}
/** The gnome beside his answer. Pointed at, or touched, he says what he is there for; a click goes through him to the answer. */
function Stands({ a, h, phone }: { readonly a: number; readonly h: number; readonly phone: boolean }) {
  const [says, say] = useState(false);
  return (
    <span data-gnome={a} style={{ position: "absolute", right: phone ? 2 : 6, bottom: phone ? 0 : 2 }} onPointerEnter={() => say(true)} onPointerLeave={(e) => e.pointerType === "mouse" && say(false)}
      onClick={(e) => (e.nativeEvent as PointerEvent).pointerType === "mouse" && e.currentTarget.parentElement?.querySelector("button")?.click()}>
      <Gnome h={h} />
      {says && <b data-region="gnome-says" style={{ position: "absolute", right: "80%", bottom: "72%", whiteSpace: "nowrap", background: "var(--focus)", color: "var(--ink)", borderRadius: 4, padding: phone ? "1px 5px" : "4px 9px", fontSize: phone ? 11 : 17, lineHeight: 1.15, pointerEvents: "none", zIndex: 2 }}>{ANSWERS}</b>}
    </span>
  );
}
/** Main, 30 December 2026, after a player "never learned whether that is advice". */
const ANSWERS = "Answers if you don't.";
/** Her chart, once he has answered. What the gnome has answered she writes down like any other. */
function Said({ l, told }: { readonly l: Lay; readonly told: Told }) {
  const then = questionOf(told.q).answers[told.a].then;
  if (then !== undefined) return <div data-region="answered" data-words="story" style={{ ...place(l), ...PAPER, display: "grid", placeItems: "center", textAlign: "center", padding: "0 6%", fontSize: l.phone ? 14 : 26, fontWeight: 700, lineHeight: 1.15, textWrap: "balance", pointerEvents: "none" }}>{then}</div>;
  const { share, asks } = questionOf(told.q), { phone } = l, his = share === undefined ? null : told.a === 0 ? share : 100 - share, h = phone ? 40 : 84;
  return (
    <div data-region="answered" style={{ ...place(l), ...PAPER, display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 8 : 20, pointerEvents: "none" }}>
      {his !== null && typeof asks !== "undefined" && (
        <svg aria-hidden="true" viewBox="0 0 60 50" width={h * 1.2} height={h}>
          {[told.a === 0 ? his : 100 - his, told.a === 0 ? 100 - his : his].map((n, i) => <rect key={i} x={6 + i * 28} y={48 - n * 0.44} width="20" height={Math.max(1, n * 0.44)} fill={i === told.a ? "var(--game-week)" : "var(--game-wall)"} stroke="var(--ink)" strokeWidth="1.5" />)}
          <path d="M1 48.5H59" stroke="var(--ink)" strokeWidth="2" />
        </svg>
      )}
      <span className="col" style={{ gap: phone ? 0 : 4, alignItems: "flex-start" }}>
        <b className="display" style={{ fontSize: phone ? 18 : 34, lineHeight: 1 }}>Interesting!</b>
        {his !== null && <span style={{ fontSize: phone ? 11 : 18 }}>{told.gnome ? `The gnome and ${his}% of everybody.` : `You and ${his}% of everybody.`}</span>}
      </span>
      {told.gnome && <Gnome h={h} />}
    </div>
  );
}
