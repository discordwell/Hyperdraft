// The page a card opens to pick others from: The Big Reveal's draw pile, Lost Episodes' used up cards, Free Samples'
// three (as asked, 2026-12-24). It is the shell's `TakeOut` over the fight, on the desk and on a phone, as his deck stands
// at the shop: a card pressed stands large, and TAKE IT takes it.
//
// Exact words asked for, 2026-12-24: "Pick a card", TAKE IT with its price, GO BACK until a card was taken and DONE after,
// in one place. Beside the heading stands what is left: the Hype to spend, or how many more he may take (2026-12-28). The
// cards stand by name: the page never says or shows the order they lie in.

import type { CSSProperties } from "react";
import type { ListView } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { ActionKey, Send } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { COUNT_SAYS } from "./cage.tsx";
import { asItComesBack } from "./fight.tsx";
import { LIST, ListFace } from "./list.tsx";
import { SaidTab } from "./phone/views.tsx";
import { Card, Together } from "./pictured.tsx";
import type { Model, Shape } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import type { BeastFace } from "./table.tsx";
import { cageOf, faceOf, forThisFight, likeOf } from "./table.tsx";

/** What the second key says before a card was taken, and after. */
const LEAVE = {
  back: { word: "Go back", tip: { title: "Go back", line: "You take nothing, and the card stays in your hand." } },
  done: { word: "Done", tip: { title: "Done", line: "You keep what you took, and take no more." } },
} as const;

const sentence = (why: string): string => `${why[0]!.toUpperCase()}${why.slice(1)}.`;

/** The page's own ground is the dark of the pages between fights. Over the fight and all that flies in it, under the shell's corner, whose signs stay live. */
const OVER = { position: "absolute", inset: 0, zIndex: "calc(var(--z-flight) + 1)", overflow: "hidden", "--back": "#050b14" } as CSSProperties;

/** `list`: what the step he came to asks (card-now.ts `listAsked`). His own step never holds him, so what he took is off it at once. */
export function PickPage(props: { readonly model: Model; readonly list: ListView; /** Where it starts, under the page's bar. */ readonly top: number; readonly send: Send<Shape> }) {
  const { model: m, list, send } = props;
  const o = m.obs!;
  const legal = (key: string): ActionKey | null => m.legal.find((x) => x.key === key)?.key ?? null;
  const cards = list.cards.map(({ card, why }) => {
    const uid = card.uid as unknown as number;
    // One a rehearsal gives back lies there as it will be in his hand (`BeastObs.asTaken`), read against what it is now.
    const now = faceOf(card, uid, o), as = o.asTaken?.[uid];
    const face: BeastFace = as === undefined ? now : { ...asItComesBack(faceOf(as.card, uid, o), as.back), was: { text: now.text, cost: now.loud, now: true as const } };
    return { uid, face, key: legal(`chooseCard:${uid}`), why: why === null ? null : sentence(why), copy: likeOf(o, card) };
  });
  const leave = list.unplayed === true ? LEAVE.back : LEAVE.done, leaves = legal("doneChoosing");
  return (
    <div data-region="pick-page" style={OVER}>
      <Together cards={cards.map((c) => c.face)}>
        <TakeOut
          cards={cards}
          words={{ ask: list.title, gone: list.cost === undefined ? "It goes to your hand." : `It costs ${list.n} Hype, and goes to your hand.`, take: "Take it" }}
          signs={{ ask: <Heading title={list.title} hype={list.cost === undefined ? null : (cageOf(o)?.hype ?? 0)} more={o.toTake ?? null} />, gone: () => null }}
          price={list.cost === undefined ? null : <InHype n={list.n} size={18} />}
          zone="choice"
          top={props.top}
          // A press beside it is a way out only while nothing was taken: after that it would give up what he can still take.
          onBack={() => leaves !== null && list.unplayed === true && send({ kind: "act", key: leaves })}
          {...(leaves === null ? {} : { back: { key: leaves, ...leave } })}
          holds
          list={{ sizes: LIST, tabLeast: 200, tab: (c, at) => <SaidTab face={c.face} n={at.n} selected={at.selected} /> }}
          draw={({ face }, at) => (at.large ? <Card face={face} among={[face]} w={at.w} h={at.h} zone={at.zone} tips read /> : <ListFace face={face} n={at.n ?? 1} at={at} zone={at.zone} selected={at.selected} fight={forThisFight(o, face.uid)?.tag ?? null} />)}
        />
      </Together>
    </div>
  );
}

const InHype = (props: { readonly n: number; readonly size: number }) => (
  <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "max(18px, 1em)" }}>
    <Glyph name="hype" size={props.size} />
    {props.n}
  </span>
);

/**
 * What is asked, and beside it the Hype he has where the cards cost some, or how many more he may take where his card says so. On a phone it stands beside the second key, and
 * takes no more of the page's height than that with a pale card's reason under it: the list lost a row as one was read.
 */
function Heading(props: { readonly title: string; readonly hype: number | null; readonly more: number | null }) {
  const phone = useForm() === "phone";
  return (
    <h2 className="display" style={{ margin: phone ? "-4px 0" : 0, fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.1, display: "inline-flex", alignItems: "center", gap: phone ? 12 : 18 }}>
      {props.title}
      {props.hype !== null && <HypeLeft n={props.hype} size={phone ? 20 : 28} />}
      {props.more !== null && <span data-pick-left={props.more} style={{ opacity: 0.7, whiteSpace: "nowrap" }}>{`${props.more} left`}</span>}
    </h2>
  );
}

function HypeLeft(props: { readonly n: number; readonly size: number }) {
  const tip = useTip({ title: `Hype: ${props.n}`, line: COUNT_SAYS["hype"]! });
  return (
    <span {...tip} data-pick-hype="" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <Glyph name="hype" size={props.size} />
      <span data-value-of={VALUE.hype}>{props.n}</span>
    </span>
  );
}
