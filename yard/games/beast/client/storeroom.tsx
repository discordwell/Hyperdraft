// Where a trophy is chosen (2026-12-23): in wire lockers that stand open with nobody by them, a thing in each
// (low-security.tsx draws them), the first one's in a storeroom of low security. He takes one or leaves them. As he takes
// one the shutters of the others drop, and it comes out of its locker and goes to its place in the bar (stops.ts).

import type { CSSProperties } from "react";
import { useRef } from "react";
import type { Size } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import type { LockerForm } from "./in-locker.ts";
import { TAKE, inLocker } from "./in-locker.ts";
import { Lockers, lockersInside } from "./low-security.tsx";
import { lineH } from "./phone/rect.tsx";
import { HOLDS, PALETTE } from "./skin.tsx";
import { ease, leap } from "./skin/foe-pose.ts";
import { jumps, kept, useStop } from "./stop-moves.ts";
import type { Stop } from "./stops.ts";
import { STOPS } from "./stops.ts";
import { TrophyPicture } from "./trophy-picture.tsx";
import type { TrophyOffered } from "./views.tsx";
import { keepWords, thingAttr, trophyPage } from "./wiki.tsx";
import { GLASS, MAIN_FACE } from "./keys.ts";

const BARE: CSSProperties = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, ...HOLDS, whiteSpace: "normal", color: "inherit", display: "block" };

/** A thing in its locker over the tag on it: its name, what it does, TAKE. On a desk the whole of it takes the thing; under a finger TAKE alone does. */
function InLocker(props: { readonly t: TrophyOffered; readonly size: Size; readonly form: LockerForm; readonly out: boolean }) {
  const { t, form } = props;
  const at = inLocker(t, props.size, form, useTextPx());
  const take = useTip(keepWords(t), { page: trophyPage(t.relic) });
  const read = useTip({ title: t.name, line: t.text }, { focusable: false });
  const button = { actionKey: t.k, tip: take, control: `take-${t.relic}`, moveOn: "relic" } as const;
  const takes = <span className="display" style={{ display: "grid", placeItems: "center", height: TAKE[form].h, ...MAIN_FACE, boxSizing: "border-box", fontSize: form === "desk" ? 22 : 20 }}>TAKE</span>;
  const name = (
    <span className="display" data-trophy-name="" style={{ fontSize: at.name, letterSpacing: `${at.track}em`, lineHeight: `${lineH(at.name)}px`, ...(form === "phone" ? { flex: 1, textAlign: "left" } : {}) }}>
      {t.name}
    </span>
  );
  const words = (
    <span data-words="rules" style={{ fontSize: at.words, lineHeight: `${lineH(at.words)}px` }}>
      <RulesText text={t.text} size={at.words} tips />
    </span>
  );
  const box: CSSProperties = { width: "100%", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "stretch", ...(props.out ? { opacity: 1 } : {}) };
  const picture = (
    <span aria-hidden="true" data-moved="trophy" style={{ flex: 1, minHeight: 0, display: "grid", placeItems: "center" }}>
      <TrophyPicture relic={t.relic} side={at.thing} />
    </span>
  );
  const tag: CSSProperties = { flex: "none", boxSizing: "border-box", padding: at.pad, display: "flex", flexDirection: "column", gap: at.pad, background: GLASS, color: PALETTE.paper, textAlign: "center" };
  if (form === "desk")
    return (
      <ActionButton {...button} style={{ ...BARE, ...box }} attrs={{ "data-offer": `relic/${t.relic}` }}>
        {picture}
        <span data-its-tag="" style={tag}>
          {name}
          {words}
          {takes}
        </span>
      </ActionButton>
    );
  return (
    <div {...read} {...thingAttr(trophyPage(t.relic))} data-offer={`relic/${t.relic}`} style={box}>
      {picture}
      <span data-its-tag="" style={tag}>
        <span style={{ flex: "none", height: at.head, display: "flex", alignItems: "center", gap: at.pad }}>
          {name}
          <ActionButton {...button} style={{ ...BARE, flex: "none", width: TAKE.phone.w, minHeight: TAKE.phone.h }}>
            {takes}
          </ActionButton>
        </span>
        {words}
      </span>
    </div>
  );
}

/** How large a trophy stands in the bar. */
const IN_BAR = 24;

/** The row of lockers `w` by `h` with what stands in them; `label` names the page to what reads it (its `sign` alone is seen). `stop`: what the step now told does. */
export function Storeroom(props: { readonly things: readonly TrophyOffered[]; readonly stop: Stop | null; readonly sign: string; readonly label: string; readonly w: number; readonly h: number; readonly form: LockerForm }) {
  const { things, stop, w, h, form } = props;
  const all = useRef<HTMLDivElement>(null);
  const taken = stop?.on === "chooses" ? things.findIndex((t) => t.relic === stop.relic) : -1;
  useStop(all, taken < 0 ? null : things[taken]!.relic, (host, hands) => {
    const { shuts, out, lands } = STOPS.chooses;
    const locker = host.querySelector<HTMLElement>(`[data-locker="${taken}"]`)!, stands = locker.querySelector<HTMLElement>("[data-moved]")!, thing = hands.takes(stands.querySelector<HTMLElement | SVGElement>("img, svg") ?? stands), tag = hands.takes(locker.querySelector<HTMLElement>("[data-its-tag]")!);
    const shutters = [...host.querySelectorAll<HTMLElement>('[data-shutter="down"] > *')].map(hands.takes);
    const from = hands.at(thing), to = kept(hands, "trophies"), small = IN_BAR / from.h;
    hands.takes(locker).style.zIndex = "5";
    return (t) => {
      const falls = Math.min(1, Math.max(0, (t - 20) / (shuts - 20))) ** 2, on = t - shuts;
      for (const s of shutters) s.style.transform = `translateY(${on < 0 ? -(h + 2) * (1 - falls) : -7 * Math.exp(-on / 50) * Math.abs(Math.sin(on / 28))}px)`;
      tag.style.opacity = String(1 - ease(t, 0, 110));
      const comes = ease(t, 0, out), u = to === null ? 0 : ease(t, out, lands);
      const x = u * ((to?.x ?? 0) - from.x), y = u * ((to?.y ?? 0) - from.y) - 12 * comes * (1 - u) - leap(t, out, lands, 60);
      thing.style.transform = `translate(${x}px, ${y}px) scale(${(1 + 0.16 * comes) * (1 - u) + small * u}) ${jumps((t - lands) / 120)}`;
    };
  });
  const inside = lockersInside(w, h, things.length);
  return (
    <div ref={all} data-region="options" role="group" aria-label={props.label} style={{ flex: "none", width: w, height: h }}>
      <Lockers sign={props.sign} w={w} h={h} taken={taken < 0 ? null : taken}>
        {things.map((t, i) => (
          <div key={t.relic} data-trophy-of={t.relic} style={{ width: "100%", height: "100%" }}>
            <InLocker t={t} size={inside[i]!} form={form} out={taken === i} />
          </div>
        ))}
      </Lockers>
    </div>
  );
}
