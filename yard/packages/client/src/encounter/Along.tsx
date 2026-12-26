import { useLayoutEffect, useRef } from "react";
import { stageReach } from "../stage/reach.ts";
import { useStore } from "../shared/app/context.tsx";

/** What belongs to one foe and stands where he stands: his bar and his chips carry it (styles.ts `[data-along]`). */
export const along = (uid: number) => ({ "data-along": uid });

/**
 * The bars and the chips go with their men: with one who closes up beside the fallen, at his pace and with his foot; with
 * one who comes in, as his foot stands in the row; and the bar of one who is beaten goes out where he lies, with his
 * light, unless he lies there to get up: his own plate says when (EnemyPlate.tsx LyingPlate). So do the bars of those who
 * still stand as the case closes, and Augie's own as he goes out by the case's way out; and as he walks to another place in
 * the room his bar sets off with him and comes there with him. The stage says where each man is (stage/reach.ts); without one, or with motion off, all are where they end.
 * What it returns holds the bars that go out. It stands in the screen itself, outside what slides off the table as the
 * fight ends (styles.ts `.enc-leaves`): there the bar of the last man flew up past his chest (2026-12-24).
 */
/** His bar on its way: where it lay last, how far it still is from where it goes, and how far he was from there as he set out (0: not yet). `since`: when it was given its new place. */
type Way = { x: number | null; from: number; now: number; walk: number; since: number };
/** So long it waits for him to set out; where he does not (he is out at a man), it slides over by itself, ms. */
const SETS_OUT = 120, SLIDES = 220;

function goesWith(way: Way, off: number, now: number): number {
  if (way.from === 0) return 0;
  if (way.walk === 0) way.walk = off;
  const u = way.walk !== 0 ? off / way.walk : now < way.since + SETS_OUT ? 1 : Math.max(0, 1 - (now - way.since - SETS_OUT) / SLIDES);
  if (u === 0) way.from = 0;
  return (way.now = way.from * u);
}

export function Along(props: { readonly uids: readonly number[]; readonly lying: readonly number[]; readonly reduced: boolean }) {
  const store = useStore();
  const beaten = useRef<HTMLDivElement>(null);
  const bars = useRef(new Map<number, HTMLElement>());
  const going = useRef(0);
  const way = useRef<Way>({ x: null, from: 0, now: 0, walk: 0, since: 0 }).current;
  useLayoutEffect(() => () => cancelAnimationFrame(going.current), []);
  useLayoutEffect(() => {
    const layer = beaten.current;
    if (layer === null || layer.parentElement === null) return;
    const mine = [...layer.parentElement.querySelectorAll<HTMLElement>("[data-along]")].filter((el) => !layer.contains(el));
    const reach = props.reduced ? null : stageReach(store).get();
    const won = layer.parentElement.dataset["ends"] === "won";
    for (const [uid, bar] of bars.current) {
      const stays = !won && (props.uids.includes(uid) || props.lying.includes(uid));
      if (!stays && (reach?.foot(uid) ?? null) !== null) {
        const left = bar.cloneNode(true) as HTMLElement;
        left.setAttribute("data-beaten", String(uid));
        for (const name of ["data-enemy-uid", "data-aim-target", "data-aim-focus", "tabindex", "role", "aria-label"]) left.removeAttribute(name);
        left.querySelectorAll("[data-hp-lost], [data-preview]").forEach((el) => el.remove());
        left.style.outline = "none";
        layer.append(left);
      }
    }
    // Once it is won every bar is on its way out, and none is there to go again.
    bars.current = new Map((won ? [] : mine).filter((el) => el.hasAttribute("data-enemy-uid")).map((el) => [Number(el.dataset["along"]), el]));

    const his = [...layer.parentElement.querySelectorAll<HTMLElement>('[data-region="player-plate"], [data-region="his-health"]')];
    const plate = his.find((el) => el.dataset["region"] === "player-plate");
    const x = plate?.offsetLeft ?? null;
    if (x !== way.x) {
      const goes = x !== null && way.x !== null && reach !== null;
      Object.assign(way, { x, from: goes ? way.x! + (way.from === 0 ? 0 : way.now) - x : 0, walk: 0, since: performance.now() });
    }
    const step = (): void => {
      const over = goesWith(way, reach?.strolls() ?? 0, performance.now());
      if (plate !== undefined) plate.style.translate = over === 0 ? "" : `${over}px 0`;
      const augie = reach?.foot("augie") ?? null;
      for (const el of his) el.style.opacity = augie === null ? "" : String(augie.light);
      // Won, he may still be about to go, until the next page lies over the room; taken back, he may still be on his way in.
      let more = reach !== null && (way.from !== 0 || (won ? layer.closest("[data-under]") === null : augie !== null));
      for (const el of mine) {
        const foot = reach?.foot(Number(el.dataset["along"])) ?? null;
        const off = foot === null ? 0 : Math.round(foot.off * 10) / 10;
        if (off === 0) el.style.removeProperty("--walk");
        else el.style.setProperty("--walk", `${off}px`);
        el.toggleAttribute("data-coming", foot?.comes === true);
        more ||= off !== 0 || foot?.comes === true;
      }
      for (const el of [...layer.children] as HTMLElement[]) {
        const uid = Number(el.dataset["beaten"]);
        const foot = props.lying.includes(uid) ? null : (reach?.foot(uid) ?? null);
        if (foot === null) el.remove();
        else el.style.opacity = String(foot.light);
        more ||= foot !== null;
      }
      if (more) going.current = requestAnimationFrame(step);
    };
    cancelAnimationFrame(going.current);
    step();
  });
  return <div ref={beaten} data-bars="beaten" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />;
}
