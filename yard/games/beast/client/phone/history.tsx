// The past videos on a phone (the YARD kit, beast stage 2, mender round 1, 2026-12-19): a past plan's rooms and what a
// video shut in are too small to tap one by one (28 by 18 px rooms, 43 px pictures), so on a phone each is one thing a
// tap reads whole, as the Site's book's pages are (history.tsx `bookPageWords`). Regression (the beast-phone verifier,
// r1): with a video open, 14 rooms and the act tabs were under a finger's size.

import type { Game } from "../../../../packages/core/src/index.ts";
import { andList } from "../../../../packages/core/src/index.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { behindTip } from "../behind.ts";
import { Caught, PastPlan, doorShut } from "../history.tsx";
import type { KeptPlan, PastVideo } from "../shape.tsx";
import type { Listed } from "./parts.tsx";
import { listedWords } from "./parts.tsx";
import { TAP } from "./rect.tsx";
import type { PlanGeometry } from "../plan-lies.ts";

/** Words in the order first met, each with how many times: "Fight ×5, Shop, Rest". */
export function tally(words: readonly string[]): string {
  const n = new Map<string, number>();
  for (const w of words) n.set(w, (n.get(w) ?? 0) + 1);
  return [...n.entries()].map(([w, k]) => (k > 1 ? `${w} ×${k}` : w)).join(", ");
}

/**
 * What became of a past plan's rooms, as its rooms' words on the desk say it one by one (history.tsx `pastRoomLine`),
 * each room by its name where it has one, else its kind: those he went through and shut, those walked past, the hard
 * rooms walked past whose things got out, the room the video ends in, and how many he never reached.
 */
export function pastPlanRows(plan: KeptPlan, result: PastVideo["result"], last: boolean): readonly Listed[] {
  const map = plan.map;
  const shut: string[] = [];
  const passed: string[] = [];
  const left: string[] = [];
  let ends: string | null = null;
  let unreached = 0;
  for (const s of map.stops) {
    const word = s.name ?? map.kinds[s.kind] ?? s.kind;
    if (last && result === "lost" && map.at === s.id) ends = word;
    else if (doorShut(s, plan, result, last)) shut.push(word);
    else if (s.left !== undefined) left.push(word);
    else if (s.been === "passed") passed.push(word);
    else unreached++;
  }
  const rows: Listed[] = [];
  if (shut.length > 0) rows.push({ title: `Shut: ${shut.length}`, line: `${tally(shut)}.` });
  if (passed.length > 0) rows.push({ title: `Walked past: ${passed.length}`, line: `${tally(passed)}.` });
  if (left.length > 0) {
    const w = behindTip(left.length, false);
    rows.push({ title: w.title, line: `${tally(left)}. ${w.line}` });
  }
  if (ends !== null) rows.push({ title: "The video ends here", line: `${ends}.` });
  if (unreached > 0) rows.push({ title: `Not reached: ${unreached}`, line: "" });
  return rows;
}

/** What a tap on a past plan says over its rooms' list. */
export const PLAN_READ = "What became of each room.";

/** A past plan on a phone: the desk's picture (history.tsx `PastPlan`), its rooms taking no press; a tap lists them all. */
export function PhonePastPlan(props: { readonly plan: KeptPlan; readonly result: PastVideo["result"]; readonly last: boolean; readonly geometry: PlanGeometry; readonly game?: Game; readonly title: string }) {
  const tip = useTip(listedWords({ title: props.title, line: PLAN_READ }, pastPlanRows(props.plan, props.result, props.last), `plan-${props.plan.act}`), { acts: false });
  return (
    <div {...tip} role="img" aria-label={props.title} data-past-plan-read={props.plan.act} style={{ position: "relative", width: props.geometry.paper.w, height: props.geometry.paper.h, flex: "none" }}>
      <div style={{ pointerEvents: "none" }}>
        <PastPlan whole plan={props.plan} result={props.result} last={props.last} geometry={props.geometry} {...(props.game === undefined ? {} : { game: props.game })} />
      </div>
    </div>
  );
}

/** What a video shut in, on a phone: the desk's row of pictures (history.tsx `Caught`), one tap tall, its words all at once. */
export function PhoneCaught(props: { readonly video: PastVideo; readonly g: Game }) {
  const v = props.video;
  const names = v.caged.flatMap((id) => {
    const e = (props.g.content.enemies as Readonly<Record<string, { readonly name: string } | undefined>>)[id];
    return e === undefined ? [] : [e.name];
  });
  const rows: Listed[] = v.left > 0 ? [behindTip(v.left, false)] : [];
  const tip = useTip(listedWords({ title: `Shut in: ${names.length}`, line: names.length === 0 ? "Nothing." : `${andList([...names])}.` }, rows, `caught-${v.n}`), { acts: false });
  if (names.length === 0 && v.left === 0) return <Caught video={v} g={props.g} />;
  return (
    <div {...tip} role="img" aria-label={`Shut in: ${names.length}`} data-past-caught-read={v.n} style={{ minHeight: TAP, display: "flex", alignItems: "center" }}>
      <div style={{ pointerEvents: "none" }}>
        <Caught video={v} g={props.g} />
      </div>
    </div>
  );
}
