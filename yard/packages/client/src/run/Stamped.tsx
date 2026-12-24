// A card upgraded: the one in his hand comes to the middle, the stamp falls on it, its words are the new ones from that
// frame, and it goes back to its place in the grid, or to his deck where the page it was picked on shows it no more (work
// a case paid, PaidWork.tsx). One layer over the page, like the flights (Flights.tsx): it takes no press, so another card
// can be picked up under it.

import type { CardView } from "@yard/core";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { sound } from "../audio/door.ts";
import { useStore } from "../shared/app/context.tsx";
import { paced } from "../shared/app/pace.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { placeOf } from "./Flights.tsx";

/** From the press, in ms at Normal: the card is at the middle, the stamp begins to fall and lands, and the card leaves for its place and is there. */
const T = { middle: 150, falls: 80, lands: 190, leaves: 430, back: 590 } as const;
const GIVE = { px: 4, ms: 60 } as const;

type Job = { readonly id: number; readonly was: CardView; readonly now: CardView; readonly act: number; readonly at: Rect; readonly k: number };

export function Stamped() {
  const store = useStore();
  const layer = useRef<HTMLDivElement>(null);
  const [job, setJob] = useState<Job | null>(null);
  const n = useRef(0);
  useEffect(
    () =>
      store.timeline.subscribe((d) => {
        if (d.snap || d.cue.t !== "event" || d.cue.event.e !== "cardUpgraded") return;
        const { card } = d.cue.event;
        const { shown, obs } = store.getSnapshot();
        const was = shown?.run.deck.find((c) => c.uid === card);
        const now = obs?.run.deck.find((c) => c.uid === card);
        const el = document.querySelector<HTMLElement>("[data-in-hand]");
        if (paced(1) === 0 || layer.current === null || el === null || was === undefined || now === undefined || obs === null) return sound("stamp");
        const o = layer.current.getBoundingClientRect();
        const zoom = o.width / layer.current.offsetWidth || 1;
        const r = el.getBoundingClientRect();
        setJob({ id: ++n.current, was, now, act: obs.run.act, at: { x: (r.left - o.left) / zoom, y: (r.top - o.top) / zoom, w: r.width / zoom, h: r.height / zoom }, k: Number(getComputedStyle(el).getPropertyValue("--face-k")) || 1 });
      }),
    [store],
  );
  return (
    <div ref={layer} className="flights" aria-hidden="true">
      {job !== null && <Stamping key={job.id} job={job} onBack={() => setJob((j) => (j === job ? null : j))} />}
    </div>
  );
}

function Stamping(props: { readonly job: Job; readonly onBack: () => void }) {
  const { was, now, act, at, k } = props.job;
  const card = useRef<HTMLDivElement>(null);
  const [down, setDown] = useState(false);
  useLayoutEffect(() => {
    const el = card.current;
    const page = el?.parentElement;
    if (el === null || !page) return;
    const middle = `${(page.offsetWidth - at.w) / 2 - at.x}px ${(page.offsetHeight - at.h) / 2 - at.y}px`;
    const comes = el.animate([{ translate: "0 0" }, { translate: middle }], { duration: paced(T.middle), easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "both" });
    const lands = setTimeout(() => {
      setDown(true);
      sound("stamp");
      el.animate([{ transform: "none" }, { transform: `translateY(${GIVE.px}px)` }, { transform: "none" }], { duration: paced(GIVE.ms) });
    }, paced(T.lands));
    const leaves = setTimeout(() => {
      const slot = document.querySelector(`[data-region=study] [data-card-uid="${now.uid}"] > :first-child`)?.getBoundingClientRect();
      const b = slot ?? placeOf("deck");
      if (b === null) return props.onBack();
      const o = page.getBoundingClientRect();
      const zoom = o.width / page.offsetWidth || 1;
      const scale = slot === undefined ? (b.height * 0.9) / zoom / at.h : b.width / zoom / at.w;
      const to = { translate: `${(b.left + b.width / 2 - o.left) / zoom - (at.w * scale) / 2 - at.x}px ${(b.top + b.height / 2 - o.top) / zoom - (at.h * scale) / 2 - at.y}px`, scale: String(scale) };
      el.animate([{ translate: middle, scale: "1" }, to], { duration: paced(T.back - T.leaves), easing: "cubic-bezier(0.4, 0, 0.7, 0.6)", fill: "both" }).finished.then(props.onBack, () => undefined);
    }, paced(T.leaves));
    return () => {
      comes.cancel();
      clearTimeout(lands);
      clearTimeout(leaves);
    };
  }, []);
  return (
    <div ref={card} className="stamping" style={{ left: at.x, top: at.y, width: at.w, height: at.h, ["--face-k" as string]: k, ["--falls" as string]: `${T.falls}ms`, ["--fall" as string]: `${T.lands - T.falls}ms` }}>
      <ScaledCard face={down ? now : was} act={act} tips={false} tip={false} />
      <span className="plus-stamp">
        <Sym name="upgrade" size={34} />
      </span>
    </div>
  );
}
