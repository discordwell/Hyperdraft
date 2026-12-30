// What somebody asks him in the morning (survey.ts): a form on a clipboard, over the feet of his row, with the question and two buttons, and what stands on a button is all of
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
/** So long the form says what she says to an answer, in ms. */
const SAYS = 2600;

const place = (l: Lay): CSSProperties => {
  const w = l.phone ? 470 : Math.min(860, l.his.w * 0.62), h = l.phone ? 84 : 158;
  return at({ x: (l.his.w - w) / 2, y: l.his.y + l.his.h - h - (l.phone ? -2 : 4), w, h });
};
const PAPER: CSSProperties = { background: "var(--paper)", color: "var(--ink)", border: "3px solid var(--ink)", borderRadius: 6, boxSizing: "border-box", zIndex: 12 };

export function AskedSheet({ f, l, can, told, weigh }: { readonly f: Fight; readonly l: Lay; readonly can: boolean; readonly told: Told | null; readonly weigh: (key: string | null) => void }) {
  const ask = f.asks?.[0], [away, put] = useState<string | null>(null), [seen, see] = useState(0), { phone } = l;
  useEffect(() => {
    if (told === null) return;
    const wait = setTimeout(() => see(told.n), SAYS);
    return () => clearTimeout(wait);
  }, [told?.n]);
  if (told !== null && told.n !== seen && ask === undefined) return <Said l={l} told={told} />;
  const who = ask === undefined ? undefined : whoAsks(f, ask);
  if (ask === undefined || who === undefined || !can) return null;
  const { asks, words } = askedNow(f, ask, amid), id = `${f.day} ${ask.by}`, name = PEOPLE[who.who]!.name;
  if (away === id) return <span style={{ ...at({ x: l.his.w / 2 - (phone ? 80 : 130), y: l.his.y + l.his.h - (phone ? 20 : 34), w: phone ? 160 : 260, h: phone ? 22 : 36 }), zIndex: 12 }}><UiButton control="asked:open" onClick={() => put(null)} style={{ width: "100%", height: "100%", minHeight: 0, padding: 0, fontSize: phone ? 12 : 17, textTransform: "none" }}>{name} has a question</UiButton></span>;
  const gnome = phone ? 44 : 84;
  return (
    <div data-region="asked" data-q={ask.q} style={{ ...place(l), ...PAPER, padding: phone ? "4px 8px" : "10px 16px 12px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <span data-words="story" style={{ fontSize: phone ? 13 : 22, lineHeight: 1.12, fontWeight: 700, textWrap: "balance" }}>{asks}</span>
        <UiButton control="asked:away" label="Put it away" onClick={() => put(id)} style={{ flex: "none", width: phone ? 30 : 34, height: phone ? 22 : 34, minHeight: 0, minWidth: 0, padding: 0, fontSize: phone ? 14 : 20, lineHeight: 1 }}>–</UiButton>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: phone ? 8 : 16, height: phone ? 40 : 74 }}>
        {words.map((word, a) => {
          const k = `answer:${ask.by}:${a}`;
          return (
            <span key={k} style={{ position: "relative", display: "flex" }} onPointerEnter={(e) => e.pointerType === "mouse" && weigh(k)} onPointerLeave={() => weigh(null)}>
              <ActionButton actionKey={key(`${FIGHT}${k}`)} control={`answer:${a}`} tip={null} onPressed={() => weigh(null)} style={{ flex: 1, minHeight: 0, padding: ask.gnome === a ? `0 ${gnome * 0.62}px 0 ${phone ? 6 : 12}px` : phone ? "0 6px" : "0 12px", fontSize: phone ? 13 : 19, lineHeight: 1.1, textTransform: "none", letterSpacing: 0, whiteSpace: "normal", textWrap: "balance" }}>{word}</ActionButton>
              {ask.gnome === a && <span aria-hidden="true" data-gnome={a} style={{ position: "absolute", right: phone ? 2 : 6, bottom: phone ? 0 : 2, pointerEvents: "none" }}><Gnome h={gnome} /></span>}
            </span>
          );
        })}
      </div>
    </div>
  );
}
/** Her chart, once he has answered. What the gnome has answered she writes down like any other. */
function Said({ l, told }: { readonly l: Lay; readonly told: Told }) {
  const { share, asks } = questionOf(told.q), { phone } = l, his = share === undefined ? null : told.a === 0 ? share : 100 - share, h = phone ? 40 : 84;
  return (
    <div data-region="answered" style={{ ...place(l), ...PAPER, display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 14 : 34, pointerEvents: "none" }}>
      {his !== null && typeof asks !== "undefined" && (
        <svg aria-hidden="true" viewBox="0 0 60 50" width={h * 1.2} height={h}>
          {[told.a === 0 ? his : 100 - his, told.a === 0 ? 100 - his : his].map((n, i) => <rect key={i} x={6 + i * 28} y={48 - n * 0.44} width="20" height={Math.max(1, n * 0.44)} fill={i === told.a ? "var(--game-week)" : "var(--game-wall)"} stroke="var(--ink)" strokeWidth="1.5" />)}
          <path d="M1 48.5H59" stroke="var(--ink)" strokeWidth="2" />
        </svg>
      )}
      <span className="col" style={{ gap: phone ? 0 : 4, alignItems: "flex-start" }}>
        <b className="display" style={{ fontSize: phone ? 20 : 38, lineHeight: 1 }}>Interesting!</b>
        {his !== null && <span style={{ fontSize: phone ? 13 : 19 }}>{told.gnome ? `The gnome and ${his}% of everybody.` : `You and ${his}% of everybody.`}</span>}
      </span>
      {told.gnome && <Gnome h={h} />}
    </div>
  );
}
