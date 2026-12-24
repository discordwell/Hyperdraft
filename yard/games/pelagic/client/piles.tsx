// The gang's page in a fight: the cards still to draw and the cards spent, in the two places of the deck's page (gathered.tsx),
// here in the water of the hunt. Nobody moves; one pointed at shows its card. Regression (the lead's play, 2026-12-22): a
// press on the spent pile opened its rules, and no page of a fight said which cards lay in it or were still to come.

import type { ReactNode } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { asItIs, faceOf } from "./cards.tsx";
import { Sources, inOrder } from "./deck.tsx";
import type { Side } from "./gathered.tsx";
import { Gathered, gatheredLay, kindsIn } from "./gathered.tsx";
import { called, useCardTip } from "./meant.ts";
import { paceOf } from "./pace.ts";
import type { PgObs, Shape } from "./shape.tsx";
import { pageObs, placeOf } from "./shape.tsx";

type Kind = "draw" | "spent";
export const PILE_WORDS: Readonly<Record<Kind, { readonly head: string }>> = { draw: { head: "Still to draw" }, spent: { head: "Spent" } };
/** By an empty deck's 0. Regression (a stranger, 2026-12-24: "Whisk came in and showed me no cards, though two lie in the spent pile"). */
const EMPTY = { title: "Shuffles next", line: "Your deck is empty: the spent pile is shuffled back into it. What you played this turn stays spent until your next turn." } as const;
function Empty() {
  return <span {...useTip(EMPTY)} className="gathered-word" data-words="empty">{EMPTY.title}</span>;
}

/** Her piles in a fight: what is still to draw is all that went down with her and lies nowhere else. Their order is nobody's to know. */
export function pilesOf(o: PgObs): Readonly<Record<Kind, readonly CardView[]>> {
  const sc = o.screen;
  if (sc.view !== "encounter") return { draw: [], spent: [] };
  const gone = new Set([...sc.hand, ...sc.discard, ...sc.exhausted].map((c) => c.uid as number));
  for (const c of o.deck?.cards ?? []) if (c.home) gone.add(c.uid);
  return { draw: o.run.deck.filter((c) => !gone.has(c.uid as number)).sort(inOrder), spent: [...sc.discard].sort(inOrder) };
}

export function Piles(props: ViewProps<Shape>) {
  const { box, model } = props;
  const o = pageObs(model);
  if (o === null) return null;
  const phone = box.form === "phone";
  const follows = new Set((o.deck?.cards ?? []).flatMap((c) => (c.stands === "follows" ? [c.uid] : [])));
  const plain = (c: CardView): boolean => follows.has(c.uid as number);
  const piles = pilesOf(o);
  const kinds = { draw: kindsIn(piles.draw.filter((c) => !plain(c))), spent: kindsIn(piles.spent.filter((c) => !plain(c))) };
  const side = (kind: Kind): Side => {
    const sources = piles[kind].filter(plain);
    const marks = kind === "draw" && piles.draw.length === 0 ? <Empty /> : sources.length > 0 && <Sources plain={sources.map((c) => ({ uid: c.uid as number, card: c.card as string }))} line={sources.length === 1 ? "1 source" : `${sources.length} sources`} why={PILE_WORDS[kind].head} phone={phone} />;
    return {
      name: kind,
      zone: `pile-${kind}`,
      kinds: kinds[kind],
      head: PILE_WORDS[kind].head,
      count: piles[kind].length,
      ...(phone ? { beside: marks } : {}),
      under: phone ? null : marks,
      swims: kind === "draw",
    };
  };
  return <Gathered box={box} act={o.run.act} lay={gatheredLay(box)} pace={paceOf(model.shell.settings)} art={placeOf(o)} shade={0.42} left={side("draw")} right={side("spent")} press={(c, _side, figure) => <Lying c={c} phone={phone}>{figure}</Lying>} under={() => null} />;
}

/** One of a pile, read there: a phone's shows its card as it is held. */
function Lying(props: { readonly c: CardView; readonly phone: boolean; readonly children: ReactNode }) {
  const { c, phone } = props;
  const tip = useCardTip(c, phone ? { extra: { key: `${c.uid}`, node: <Card face={faceOf(c, c.uid as number)} w={150} h={209} zone="gathered" tips={false} kindWord={false} wordsFirst /> } } : { hovers: false });
  return (
    <span {...asItIs(c)} data-deck-card={c.uid}>
      <UiButton tip={tip} label={called(c)} onClick={() => undefined}>{props.children}</UiButton>
    </span>
  );
}
