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
import { CHOICE, ON_CHAIRS, TUNE, alsoSays, cardOfWho, inWords, seatsOf, seatsTaken, starters, whoOf } from "./joins.ts";
import { HERO } from "../content/who.ts";
import type { Lay } from "./lay.ts";
import { HIGHER_THERE, ME, amid, PEOPLE, inSentence } from "./people.ts";
import { type Fight, allRest, cardOf, freeSeats, offToday } from "./rules.ts";
import { jobOf } from "./says.ts";

/** The rules' panel tells of the three chairs where a run begun with them is played. */
export const useTold = (on: boolean): void => useEffect(() => void (on && foesStood([ON_CHAIRS])), [on]);
const GAP = 12, /** How high a phone's buttons stand at the foot of the page. */ FOOT = 62;
export function JoinsPage(props: Props) {
  const { model: { obs }, box: { size: { w, h } } } = props, phone = useForm() === "phone", page = obs?.page;
  if (obs === null || page === undefined || !("ask" in page) || page.ask !== "joins") return null;
  const has = obs.deck.flatMap((c) => whoOf(c.id) ?? []), n = page.from.length, top = barOf(phone);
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
        {!phone && <span style={{ ...PLATE, fontSize: 17 }}>{withOneMore(has.length + 1, obs.difficulty === "hard" && TUNE.hard.rest[obs.act - 1]! > 0)}</span>}
      </div>
      <div className="row" style={{ position: "absolute", ...CORNER[phone ? "phone" : "desk"], gap: 10, flexWrap: "nowrap", alignItems: "flex-end" }}><GoOn at="done" word="NOBODY" /><UndoButton /></div>
    </div>
  );
}
/** Who of them is there, and when, in the numbers of this list with whoever is taken now: what one more would change "is not said" (a player at a desk, 2026-12-30). */
export function withOneMore(n: number, /** On Hard, from the third act on. */ all = false): string {
  const k = starters(n);
  if (n === 1) return "Whoever you take is there as every fight begins, and costs nothing.";
  const has = `With one more you have ${inWords(n)} people.`;
  if (k === n) return `${has} ${n === 2 ? "Both" : "All of them"} are there as every fight begins, for nothing.`;
  return `${has} As a fight begins you choose ${k === 1 ? "who starts" : `${inWords(k)} who start`}, for nothing${n >= 2 * k ? `; whoever ${all ? "worked in" : "started"} the last one has the day off` : ""}. Another one comes up every morning.`;
}
function Signs({ who, w, has }: { readonly who: string; readonly w: number; readonly has: number }) {
  // Two green squares in the picture had said how many seats, and nobody read them so (a player at a desk, 2026-12-30).
  const seats = seatsTaken(who), phone = useForm() === "phone", also = [...(seats > 1 ? [`${has > 0 ? "" : "takes "}${seats} seats`] : []), ...(has > 0 ? [has === 1 ? "one on your list" : `${has} on your list`] : [])].join(", ");
  const face = faceOf(cardOfWho(who), 0), tip = useTip({ title: PEOPLE[who]!.name, line: `${jobOf(who, 1, 0, 0, HIGHER_THERE)}${alsoSays(who)}` }, { page: `e:${who}` });
  return (
    <span className="col" style={{ alignItems: "center", gap: 4 }}>
      <ActionButton actionKey={key(`join:${who}`)} control={`joins:${who}`} tip={tip} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}><Card face={face} w={w} h={w * 1.39} zone="reward" tips pick kindWord={false} /></ActionButton>
      <span style={{ width: 0, height: phone ? 18 : 24, display: "flex", justifyContent: "center", visibility: also === "" ? "hidden" : undefined }}><span style={{ ...PLATE, fontSize: phone ? 11 : 14, whiteSpace: "nowrap", flex: "none" }}>{also}</span></span>
    </span>
  );
}

/** Who is not among them, and why. */
const rests = (f: Fight): string => ((who) => (who.length === 0 ? "" : `${who.map((w, i) => (i === 0 ? inSentence(w) : amid(w))).join(" and ")} ${allRest(f) ? "worked in" : "started"} the last fight, and ${who.length === 1 ? "has" : "have"} the day off. `))((f.resting ?? []).flatMap((uid) => whoOf(f.cards.find((c) => c.uid === uid)?.id ?? "") ?? []));
/** How many he still chooses of those who came up: no more than there are in his hand. */
const chooses = (f: Fight): number => Math.min(f.gratis ?? 0, f.hand.filter((uid) => whoOf(f.cards.find((c) => c.uid === uid)?.id ?? "") !== null).length);
/** The seats of his row, one box for each: whoever is higher up takes two of them, and whoever is only on their way home none. */
export function SeatsLeft({ l, f }: { readonly l: Lay; readonly f: Fight }) {
  // Under his row where there is ground between it and the hand, and on a phone at its left end: over the row it lay on the last one's number. While he chooses who starts there is nobody at the other end of the row yet,
  // and there a phone says it in words too: the others leave his hand with the last one he sets down.
  const some = freeSeats(f) > 0 ? chooses(f) : 0, wide = !l.phone || some > 0, sit = f.crew.filter((m) => m.going !== true), free = Math.max(0, freeSeats({ ...f, crew: sit })), { phone } = l, size = phone ? 6 : 13, tip = useTip({ title: free === 0 ? "No seat is free" : `${free} ${free === 1 ? "seat is" : "seats are"} free`, line: `${some === 0 ? "" : `${CHOICE(some)} ${rests(f)}`}Your row has ${f.rules["seats"]! + (f.stands.chairs ?? 0)}. White collar takes one, whoever is higher up ${TUNE.takes.executive}. Whoever signs needs a seat too: an Intern gives theirs up, and else they work once and go home. Anybody but ${HERO} goes home if you drag them onto your cards.` });
  const box = (k: string, n: number, taken: boolean, title = "") => <span key={k} aria-label={title} style={{ width: size * n + 2 * (n - 1), height: size, boxSizing: "border-box", borderRadius: 2, border: "1px solid var(--paper)", background: taken ? "var(--game-week)" : "transparent" }} />;
  const off = phone && some > 0 ? offToday(f).flatMap((uid) => whoOf(cardOf(f, uid).id) ?? []) : [];
  return (
    <>
    {off.length > 0 && <span style={{ position: "absolute", right: 12, top: l.his.y + l.his.h - 40, zIndex: 7, background: "color-mix(in srgb, var(--ink) 78%, transparent)", color: "var(--paper)", borderRadius: 4, padding: "2px 8px", fontSize: 11, lineHeight: 1.2 }}>Day off: {off.map((w) => PEOPLE[w]!.name).join(", ")}</span>}
    <span {...tip} data-region="seats-left" data-free={free} style={{ position: "absolute", ...(wide ? { right: 12, top: l.his.y + l.his.h + (phone ? -20 : 2) } : { left: 2, width: 42, top: l.his.y + l.his.h - 34, flexWrap: "wrap" }), zIndex: 7, display: "inline-flex", alignItems: "center", gap: 2, background: "color-mix(in srgb, var(--ink) 78%, transparent)", color: "var(--paper)", borderRadius: 4, padding: wide ? "2px 8px" : 2, fontSize: phone ? 12 : 13, fontWeight: 700, lineHeight: 1, boxSizing: "border-box" }}>
      {wide && <span style={{ marginRight: 4 }}>{some > 0 ? `CHOOSE ${some === 1 ? "WHO STARTS" : `${some} WHO START`}` : free === 0 ? "NO SEAT FREE" : `${free} ${free === 1 ? "SEAT" : "SEATS"} FREE`}</span>}
      {sit.map((m) => box(String(m.id), seatsOf(f, m.who), true, m.who === ME ? "" : inSentence(m.who)))}
      {Array.from({ length: free }, (_, i) => box(`free ${i}`, 1, false))}
    </span>
    </>
  );
}
