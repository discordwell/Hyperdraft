// Where a trophy is chosen (2026-12-23): in wire lockers that stand open with nobody by them, a thing in each
// (low-security.tsx draws them), the first one's in a storeroom of low security. He takes one or leaves them. As he takes
// one the shutters of the others drop, so the press that takes it goes on once they are down.

import type { CSSProperties, MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { Size } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useMoves } from "./door.tsx";
import type { LockerForm } from "./in-locker.ts";
import { TAKE, inLocker } from "./in-locker.ts";
import { Lockers, SHUTTER_MS, lockersInside } from "./low-security.tsx";
import { lineH } from "./phone/rect.tsx";
import { PALETTE } from "./skin.tsx";
import { TrophyPicture } from "./trophy-picture.tsx";
import type { TrophyOffered } from "./views.tsx";
import { keepWords, thingAttr, trophyPage } from "./wiki.tsx";

const BARE: CSSProperties = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", whiteSpace: "normal", color: "inherit", display: "block" };

/** A thing in its locker over the tag on it: its name, what it does, TAKE. On a desk the whole of it takes the thing; under a finger TAKE alone does. */
function InLocker(props: { readonly t: TrophyOffered; readonly size: Size; readonly form: LockerForm; readonly out: boolean }) {
  const { t, form } = props;
  const at = inLocker(t, props.size, form);
  const take = useTip(keepWords(t), { page: trophyPage(t.relic) });
  const read = useTip({ title: t.name, line: t.text }, { focusable: false });
  const button = { actionKey: t.k, tip: take, control: `take-${t.relic}`, moveOn: "relic" } as const;
  const takes = <span className="display" style={{ display: "grid", placeItems: "center", height: TAKE[form].h, borderRadius: "var(--radius)", background: PALETTE.ink, color: PALETTE.paper, fontSize: 15 }}>TAKE</span>;
  const name = (
    <span className="display" data-trophy-name="" style={{ fontSize: at.name, lineHeight: `${lineH(at.name)}px`, ...(form === "phone" ? { flex: 1, textAlign: "left" } : {}) }}>
      {t.name}
    </span>
  );
  const words = (
    <span data-words="rules" style={{ fontSize: at.words, lineHeight: `${lineH(at.words)}px` }}>
      <RulesText text={t.text} size={at.words} tips />
    </span>
  );
  const box: CSSProperties = { width: "100%", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "stretch", visibility: props.out ? "hidden" : undefined };
  const picture = (
    <span aria-hidden="true" style={{ flex: 1, minHeight: 0, display: "grid", placeItems: "center" }}>
      <TrophyPicture relic={t.relic} side={at.thing} />
    </span>
  );
  const tag: CSSProperties = { flex: "none", boxSizing: "border-box", padding: at.pad, display: "flex", flexDirection: "column", gap: at.pad, background: PALETTE.paper, color: PALETTE.ink, textAlign: "center" };
  if (form === "desk")
    return (
      <ActionButton {...button} style={{ ...BARE, ...box }} attrs={{ "data-offer": `relic/${t.relic}` }}>
        {picture}
        <span style={tag}>
          {name}
          {words}
          {takes}
        </span>
      </ActionButton>
    );
  return (
    <div {...read} {...thingAttr(trophyPage(t.relic))} data-offer={`relic/${t.relic}`} style={box}>
      {picture}
      <span style={tag}>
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

/** The row of lockers `w` by `h` with what stands in them; `label` names the page to what reads it (its `sign` alone is seen). */
export function Storeroom(props: { readonly things: readonly TrophyOffered[]; readonly sign: string; readonly label: string; readonly w: number; readonly h: number; readonly form: LockerForm }) {
  const { things, w, h, form } = props;
  const store = useStore();
  const moves = useMoves();
  const [taken, setTaken] = useState<number | null>(null);
  const down = useRef(false);
  const waits = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(waits.current), []);
  const hold = (i: number) => (e: MouseEvent) => {
    const button = (e.target as Element).closest<HTMLButtonElement>("[data-action-key]");
    if (button === null || down.current || !moves || store.clock.frozen()) return;
    e.stopPropagation();
    e.preventDefault();
    if (taken !== null) return;
    setTaken(i);
    // 2026-12-23, filmed: his press was answered by no sound until the shutters were down and the page went.
    store.send({ kind: "local", msg: { t: "heard", what: "rolls" } });
    waits.current = setTimeout(() => ((down.current = true), button.click()), SHUTTER_MS);
  };
  const inside = lockersInside(w, h, things.length);
  return (
    <div data-region="options" role="group" aria-label={props.label} style={{ flex: "none", width: w, height: h }}>
      <Lockers sign={props.sign} w={w} h={h} taken={taken} still={!moves}>
        {things.map((t, i) => (
          <div key={t.relic} data-trophy-of={t.relic} onClickCapture={hold(i)} style={{ width: "100%", height: "100%" }}>
            <InLocker t={t} size={inside[i]!} form={form} out={taken === i} />
          </div>
        ))}
      </Lockers>
    </div>
  );
}
