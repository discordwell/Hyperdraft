// Taking a card out of the deck: the deck laid out over the page, copies as one. A press picks a card, the button at the
// top then says what goes and for how much, and only it takes it. Back or Escape and nothing is paid.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { cutsOut } from "./cut.ts";
import { Face, laidFor } from "./face.tsx";
import { usePace } from "./goes.tsx";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { Heading, onPhone, roomOf, sized, unitOf } from "./page.tsx";
import { Spread } from "./spread.tsx";

export type Going = { readonly uid: number; readonly face: CardFace; /** How many alike she has. */ readonly n: number; readonly key: ActionKey | null; readonly why: string | null };

export function Out(props: { readonly box: Props["box"]; readonly cards: readonly Going[]; readonly price: ReactNode; readonly gone: string; /** The one she has just had cut out, while the page is held for it to be seen. */ readonly cut: number | null; readonly onBack: () => void }) {
  const { box, cards, cut } = props, all = useRef<HTMLDivElement>(null), pace = usePace();
  const [picked, setPicked] = useState<number | null>(null);
  const back = useRef(props.onBack);
  back.current = props.onBack;
  useEffect(() => {
    const shut = (e: KeyboardEvent): void => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      back.current();
    };
    addEventListener("keydown", shut);
    return () => removeEventListener("keydown", shut);
  }, []);
  const going = cards.find((c) => c.uid === (cut ?? picked) && (c.key !== null || cut !== null)) ?? null;
  useLayoutEffect(() => {
    const card = cut === null ? null : all.current?.querySelector<HTMLElement>(`[data-control="${TAKE_OUT.pick(cut)}"] .m-face`);
    if (card == null || all.current === null || pace === 0) return;
    return cutsOut(all.current, card, pace, going !== null && going.n > 1 ? "card" : "nothing");
  }, [cut]);
  const first = useTip({ title: "Take it out", line: "Pick a card first." });
  const u = unitOf(box);
  const phone = onPhone(box);
  const room = roomOf(box);
  return (
    <div ref={all} className="m-out m-offer" data-cutting={cut === null ? undefined : ""} data-region="take-out" role="dialog" aria-label="Which one goes?" data-form={box.form} style={{ ...sized(box), top: room.top }}>
      <div className="m-top" data-take-out-ask="">
        <Heading>{going === null ? "Which one goes?" : `${going.face.title} goes`}</Heading>
        <ActionButton actionKey={going?.key ?? null} {...(going === null ? { tip: first } : {})} control={TAKE_OUT.take} className="m-way m-main m-take">
          <span>Take it out</span>
          {props.price}
        </ActionButton>
        {going === null ? <p>It costs more each time.</p> : !phone && <p>{props.gone}</p>}
        <div className="m-foot"><button type="button" className="m-way" data-control={WAY_BACK} onClick={props.onBack}>Back</button></div>
      </div>
      <Spread
        cards={cards} keyOf={(c) => c.uid} zone="remove" gap={phone ? 12 : 26 * u} most={phone ? 0.86 : 1.16 * u} least={phone ? 0.62 : 0.8 * u}
        room={{ w: room.w - (phone ? 32 : 128 * u), h: room.h - (phone ? 66 : 176 * u) }}
        draw={(c, scale) => <Pickable card={c} scale={scale} on={picked === c.uid && cut === null} cut={cut === c.uid} laid={laidFor(box)} onPick={() => setPicked(c.uid)} />}
      />
    </div>
  );
}

/** A card of the deck to pick; one that has to stay is dim, and says why. */
function Pickable(props: { readonly card: Going; readonly scale: number; readonly on: boolean; readonly cut: boolean; readonly laid: number; readonly onPick: () => void }) {
  const { face, uid, key, why } = props.card, n = props.card.n - (props.cut ? 1 : 0);
  const tip = useTipOn({ title: face.title, line: key === null ? (why ?? "It stays in your deck.") : "" }, face.text);
  const body = <><Face face={face} scale={props.scale} zone="remove" laid={props.laid} />{n > 1 && <b className="m-many" aria-label={`${n} of them`}>×{n}</b>}</>;
  if (key === null && !props.cut) return <span {...tip} className="m-stays">{body}</span>;
  return <button type="button" {...tip} className="m-card" data-control={TAKE_OUT.pick(uid)} data-picked={props.on ? "" : undefined} aria-label={`Pick ${face.title}`} aria-pressed={props.on} onClick={props.onPick}>{body}</button>;
}
