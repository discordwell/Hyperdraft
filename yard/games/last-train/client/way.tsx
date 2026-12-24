// The way on from every page beside her train: the lever that ended the turns of the fight, in the same place, with one
// face over its notches (lever.tsx `WayOn`). What each page leaves by it is said here once, and pulled by a press, by
// hand, by a finger and by Enter alike. While it is pointed at, what the page holds out stands dim and a little farther
// back (near-css.ts `data-dropped`): that is what she leaves.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Views } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { game } from "../content/index.ts";
import { inARow, seenFrom } from "./come.ts";
import { GOES, kindOf, paceOf } from "./going.ts";
import type { WayOn } from "./lever.tsx";
import { Lever, leverStands } from "./lever.tsx";
import { STILL_CSS } from "./near-css.ts";
import { leverAt } from "./near.ts";
import type { Model, Shape } from "./shape.tsx";
import { cameBy, pageObs } from "./shape.tsx";
import { stopOf, wayKey, waysOf } from "./stopnow.ts";
import { pullsByKey } from "./touch.ts";

const W = wordsOf(game);
const RELIC = W.relic ?? "relic";
const said = (words: string): string => `${words[0]!.toUpperCase()}${words.slice(1)}, and roll on.`;

/** What Buck holds out: each card's kind with the act that takes it, and the act that leaves them. */
export type Gift = { readonly cards: readonly { readonly key: ActionKey; readonly kind: string }[]; readonly leave: ActionKey | null };

/** What Buck holds out now, from the legal actions (the train's `buck:<kind>` and `buck:pass`), or null. */
export function giftOf(m: Pick<Model, "legal">): Gift | null {
  const held = m.legal.flatMap((l) => {
    const kind = l.action.t === "inner" && l.action.action.t === "mech" ? /^buck:([a-z_]+)$/.exec(l.action.action.payload)?.[1] : undefined;
    return kind === undefined ? [] : [{ key: l.key, kind }];
  });
  return held.length === 0 ? null : { cards: held.filter((h) => h.kind !== "pass"), leave: held.find((h) => h.kind === "pass")?.key ?? null };
}

/** The way on from the page she is at, or null where it has none. Without a key it stands at rest: nothing can be left there now. */
export function wayOn(m: Model): WayOn | null {
  const o = pageObs(m)?.inner;
  if (o === undefined) return null;
  const keyOf = (...ts: readonly string[]): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && ts.includes(l.action.action.t))?.key ?? null;
  const on = (key: ActionKey | null, leaves: string, line: string, title = "Keep rolling"): WayOn => ({ key, words: ["KEEP", "ROLLING"], title, line, leaves });
  const gift = giftOf(m);
  if (gift !== null) return on(gift.leave, "leave", "Take none of the three, and go on.");
  const { screen } = o;
  if (screen.view === "reward") {
    if (screen.choice.choice === "card") return on(keyOf("skipCard"), "skip", "Take no card, and go on.");
    return on(keyOf("leaveRelic"), "leave", `Take no ${RELIC}, and go on.`);
  }
  if (screen.view === "fence") return on(keyOf("leaveFence"), "leave", said(W.leaveShop));
  if (screen.view === "study") {
    // Nothing made better yet, the way out of the shed goes back to the station (shed.tsx).
    if (screen.back === true) return null;
    return on(keyOf("finishStudy"), "done", screen.does === undefined ? said(W.finishUpgrades) : screen.does === "remove" ? "Keep the rest, and roll on." : "Keep the rest as they are, and roll on.");
  }
  const stop = stopOf(m);
  if (stop === null) return null;
  const { past } = waysOf(stop);
  // Going back to what he asked first is no way on (stop.tsx `WhichOne`).
  if (stop.asking && past.name === "Go back") return null;
  const name = past.name.replace(/"/g, "");
  const way = on(wayKey(past), stop.asking ? "done" : "past", stop.asking ? "And roll on." : "Leave it all as it is, and roll on.", name);
  // What the Devil hears is one word.
  return name === "No." ? { ...way, words: ["NO."] } : way;
}

/** Her deck lies open on the shop's car: it is shut before she goes on, and the lever is out of the way. */
const deckOpen = (m: Model): boolean => m.removing !== undefined && pageObs(m)?.inner.screen.view === "fence";

/** Enter pulls the lever where no control has the keys, and nothing is picked out that a button waits to take. */
export const wayKeys: Views<Shape>["keys"] = (e, m, send) => {
  if (e.key !== "Enter" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return false;
  if (typeof Element !== "undefined" && e.target instanceof Element && e.target.closest("button, a, input, select, [role=button]") !== null) return false;
  const key = wayOn(m)?.key ?? null;
  if (key === null || deckOpen(m) || (typeof document !== "undefined" && document.querySelector('[data-ware][aria-pressed="true"]') !== null)) return false;
  if (inARow()) return true;
  pullsByKey();
  send({ kind: "act", key });
  return true;
};

/** The keys of the way on for what lies over the page, where the shell gives a page none (App.tsx `pageTakenBy`). */
export function useWayKeys(m: Model, send: Parameters<Views<Shape>["keys"]>[2]): void {
  useEffect(() => {
    const on = (e: KeyboardEvent): void => void (!e.defaultPrevented && m.shell.drawer === null && wayKeys(e, m, send) && e.preventDefault());
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, [m]);
}

/** What the page holds out, for the element round it: dim and `back` px farther back while the way on is pointed at. */
export const brought = (leaves: boolean, back = 0) => ({ "data-brought": "", "data-dropped": leaves ? "" : undefined, style: { position: "relative", "--back": `${-back}px` } as CSSProperties });

const RISES = "@keyframes lt-lever-rises { from { translate: 0 var(--under) } }";

/**
 * The lever as the page's way on, and whether it is pointed at or a finger is down on it. It comes up into its corner
 * where the page before had none, and goes down out of it while her deck lies open on the shop's car.
 */
export function useWayOn(m: Model, box: DesignBox): { readonly lever: ReactNode; readonly leaves: boolean } {
  const way = wayOn(m);
  const [leaves, setLeaves] = useState(false);
  const o = pageObs(m);
  const down = deckOpen(m);
  // One who presses on and on, by the key or in one place, leaves nothing that has only just come on the page. An offer says for itself when it is seen (going.ts `useComes`).
  useLayoutEffect(() => void (kindOf(m) !== "reward" && seenFrom(performance.now())), [o]);
  return {
    leaves: leaves && !down && way !== null && way.key !== null,
    lever: way === null ? null : <Rising key="lever" m={m} way={way} box={box} down={down} leaves={leaves} onLeaves={setLeaves} />,
  };
}

function Rising(props: { readonly m: Model; readonly way: WayOn; readonly box: DesignBox; readonly down: boolean; readonly leaves: boolean; readonly onLeaves: (on: boolean) => void }) {
  const { m, box, down, leaves } = props;
  const pace = paceOf(m.shell);
  const [rises] = useState(() => pace > 0 && cameBy(m) !== undefined && !leverStands());
  const at = leverAt(box);
  const ms = GOES.falls * pace;
  const under = Math.ceil(box.size.h - at.r.y + 12);
  useLayoutEffect(() => () => props.onLeaves(false), []);
  const style: CSSProperties = {
    ["--under" as string]: `${under}px`,
    ...(down ? { translate: `0 ${under}px`, visibility: "hidden" } : {}),
    transition: `translate ${ms}ms cubic-bezier(.5, 0, .3, 1), visibility 0s ${down ? ms : 0}ms`,
    ...(rises ? { animation: `lt-lever-rises ${GOES.comes * pace}ms cubic-bezier(.12, .8, .3, 1) backwards` } : {}),
  };
  return (
    <>
      <style>{levelOf(m.shell.settings.motion) === "off" ? STILL_CSS : RISES}</style>
      <Lever at={at} phone={box.form === "phone"} notches={props.way} pulled={null} lit={leaves ? "on" : null} onRest={(_, on) => props.onLeaves(on)} style={style} />
    </>
  );
}
