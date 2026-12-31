// What the trial with people as cards (joins.ts) brings to the page: after a fight, one of those who signed goes onto his list; and over his
// row in a fight, how many seats are left.

import { useEffect } from "react";
import { foesStood } from "../../../packages/shell/src/wiki/pages.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Props } from "../client/parts.tsx";
import { Bar, Behind, CORNER, GoOn, PLATE, barOf, faceOf, key } from "../client/parts.tsx";
import { ON_CHAIRS, alsoSays, cardOfWho, seatsOf, whoOf } from "./joins.ts";
import type { Lay } from "./lay.ts";
import { alsoHas, offNext, seatsNote, seatsNow, seatsWord, withOneMore } from "./seats.ts";
import { HIGHER_THERE, ME, PEOPLE, inSentence } from "./people.ts";
import { type Fight } from "./rules.ts";
import { jobOf } from "./says.ts";

/** The rules' panel tells of the three chairs where a run begun with them is played. */
export const useTold = (on: boolean): void => useEffect(() => void (on && foesStood([ON_CHAIRS])), [on]);
const GAP = 12, /** How high a phone's buttons stand at the foot of the page. */ FOOT = 62;
export function JoinsPage(props: Props) {
  const { model: { obs }, box: { size: { w, h } } } = props, phone = useForm() === "phone", page = obs?.page;
  if (obs === null || page === undefined || !("ask" in page) || page.ask !== "joins") return null;
  const has = obs.deck.flatMap((c) => whoOf(c.id) ?? []), n = page.from.length, top = barOf(phone), off = offNext(obs);
  // On a phone the headline stands clear of the number over a card's corner, and what is said under a card clear of the buttons (a player by hand, 2026-12-30).
  const high = h - top - (phone ? FOOT + 82 : 230), wide = Math.min(phone ? 150 : 210, (w - 40 - GAP * (n - 1)) / n, high / 1.39);
  return (
    <div data-region="joins" style={{ position: "absolute", inset: 0 }}>
      <Behind {...props} at="street" clear />
      <Bar {...props} />
      <div className="col" style={{ position: "absolute", left: 0, right: 0, top, bottom: phone ? FOOT : 90, alignItems: "center", justifyContent: "center", gap: 26 }}>
        <h1 className="display" style={{ ...PLATE, margin: 0, fontSize: phone ? 20 : 44, whiteSpace: "nowrap" }}>One of them goes on your list.</h1>
        <div className="row" data-region="options" style={{ gap: GAP, justifyContent: "center", alignItems: "flex-start", flexWrap: "nowrap" }}>
          {page.from.map((who) => <Signs key={who} who={who} w={wide} has={has.filter((x) => x === who).length} />)}
        </div>
        {!phone && <span className="col" data-region="who-starts" style={{ ...PLATE, flex: "none", maxWidth: 1010, fontSize: 17, gap: 4, textAlign: "center", textWrap: "balance" }}><span>{withOneMore(has.length + 1, obs)}</span>{off !== "" && <b>{off}</b>}</span>}
      </div>
      {/* A phone has room for who will be missing, beside the buttons, and not for the rule. */ phone && off !== "" && <b data-region="who-starts" style={{ ...PLATE, position: "absolute", left: 12, bottom: 10, maxWidth: w - 300, fontSize: 13, lineHeight: 1.25, textWrap: "balance" }}>{off}</b>}
      <div className="row" style={{ position: "absolute", ...CORNER[phone ? "phone" : "desk"], gap: 10, flexWrap: "nowrap", alignItems: "flex-end" }}><GoOn at="done" word="NOBODY" /><UndoButton /></div>
    </div>
  );
}
function Signs({ who, w, has }: { readonly who: string; readonly w: number; readonly has: number }) {
  // Two green squares in the picture had said how many seats, and nobody read them so (a player at a desk, 2026-12-30).
  const phone = useForm() === "phone", also = alsoHas(who, has);
  const face = faceOf(cardOfWho(who), 0), tip = useTip({ title: PEOPLE[who]!.name, line: `${jobOf(who, 1, 0, 0, HIGHER_THERE)}${alsoSays(who)}` }, { page: `e:${who}` });
  return (
    <span className="col" style={{ alignItems: "center", gap: 4 }}>
      <ActionButton actionKey={key(`join:${who}`)} control={`joins:${who}`} tip={tip} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}><Card face={face} w={w} h={w * 1.39} zone="reward" tips pick kindWord={false} /></ActionButton>
      <span style={{ width: 0, height: phone ? 18 : 24, display: "flex", justifyContent: "center", visibility: also === "" ? "hidden" : undefined }}><span style={{ ...PLATE, fontSize: phone ? 11 : 14, whiteSpace: "nowrap", flex: "none" }}>{also}</span></span>
    </span>
  );
}

/** The seats of his row, one box for each: whoever is higher up takes two of them, and whoever is only on their way home none. */
export function SeatsLeft({ l, f }: { readonly l: Lay; readonly f: Fight }) {
  // Under his row where there is ground between it and the hand, and on a phone at its left end, up by the ceiling: at the right it lay on the last one's number, and down by the floor on the phones and letters of the first. While he chooses who starts there is nobody at the other end of the row yet,
  // and there a phone says it in words too: the others leave his hand with the last one he sets down.
  const { some } = seatsNow(f), wide = !l.phone || some > 0, sit = f.crew.filter((m) => m.going !== true), { free } = seatsNow(f), { phone } = l, size = phone ? 6 : 13, tip = useTip(seatsNote(f));
  const box = (k: string, n: number, taken: boolean, title = "") => <span key={k} aria-label={title} style={{ width: size * n + 2 * (n - 1), height: size, boxSizing: "border-box", borderRadius: 2, border: "1px solid var(--paper)", background: taken ? "var(--game-week)" : "transparent" }} />;
  return (
    <span {...tip} data-region="seats-left" data-free={free} style={{ position: "absolute", ...(wide ? { right: 12, top: l.his.y + l.his.h + (phone ? -20 : 2) } : { left: 2, width: 42, top: l.his.y + 4, flexWrap: "wrap" }), zIndex: 7, display: "inline-flex", alignItems: "center", gap: 2, background: "color-mix(in srgb, var(--ink) 78%, transparent)", color: "var(--paper)", borderRadius: 4, padding: wide ? "2px 8px" : 2, fontSize: phone ? 12 : 13, fontWeight: 700, lineHeight: 1, boxSizing: "border-box" }}>
      {wide && <span style={{ marginRight: 4 }}>{seatsWord(f)}</span>}
      {sit.map((m) => box(String(m.id), seatsOf(f, m.who), true, m.who === ME ? "" : inSentence(m.who)))}
      {Array.from({ length: free }, (_, i) => box(`free ${i}`, 1, false))}
    </span>
  );
}
