// Her own entry lies open at a rest, to make a card in it better: every card that can be, as it would be, with what is new
// on it in green. The one pointed at stands beside them as it is and as it would be (whole.tsx, place.tsx).

import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { betterWith, cardFace, underRelics } from "../pack.tsx";
import { faceOf } from "../table.tsx";
import type { Owned } from "./deck.tsx";
import { pilesOf, seeBetter } from "./deck.tsx";
import type { Props } from "./page.tsx";
import { Page, Way, keyOf, pageObs, relicsOf } from "./page.tsx";
import type { One } from "./whole.tsx";
import { Whole } from "./whole.tsx";

/** The card with her relics as it is, and as it would be, what is new on it marked. */
function oneOf(c: Owned, relics: readonly string[]): One {
  // One is made better at a time: "Cut+ ×4" was read as all four of them (a stranger, 2026-12-23).
  const plain = cardFace(c.card), { uid } = c, n = 1;
  if (plain === null) return { uid, n, face: faceOf(c) };
  const now = { ...underRelics(plain, relics).face, uid }, up = betterWith(plain, relics);
  return { uid, n, now, face: up === undefined ? now : { ...faceOf(c), text: up.text, cost: up.cost, was: { text: now.text, cost: now.cost } } };
}

/** The one of these she has just made better, while the page is held for it to be seen. */
const madeOf = (m: Props["model"], of: readonly { readonly uid: unknown }[]): number | null => {
  if (m.shown === null || m.obs === null || m.shown === m.obs) return null;
  const was = new Map(m.shown.run.deck.map((c) => [c.uid as unknown, c.tier])), up = m.obs.run.deck.find((c) => c.tier > (was.get(c.uid) ?? c.tier));
  return (of.find((c) => c.uid === up?.uid)?.uid as number | undefined) ?? null;
};

export function Study(props: Props) {
  const { box, model } = props, o = pageObs(model), first = useTip({ title: "Upgrade", line: "Press a card first." });
  if (o?.screen.view !== "study") return null;
  const { left, back, upgrades } = o.screen, relics = relicsOf(model), finish = keyOf(model.legal, (a) => a.t === "finishStudy");
  const upgrade = (uid: number | null): ReturnType<typeof ActionButton> => (
    <ActionButton actionKey={uid === null ? null : keyOf(model.legal, (a) => a.t === "upgrade" && (a.card as unknown) === uid)} tip={uid === null ? first : null} className="m-way m-main">Upgrade</ActionButton>
  );
  return (
    <Page {...props} region="study" className="m-study">
      <Whole
        box={box} cards={pilesOf(upgrades as unknown as readonly Owned[]).map(({ card }) => oneOf(card, relics))} zone="study" relics={relics} next="better"
        title={left === 1 ? "Upgrade a card" : `Upgrade ${left} cards`}
        way={finish !== null && <Way k={finish} on={back === true ? "back" : "done"}>{back === true ? "Back" : "Done"}</Way>}
        deed={{ ask: upgrade, control: seeBetter, label: (name) => `${name}: see it upgraded`, how: "mends", done: madeOf(model, upgrades) }}
      />
    </Page>
  );
}
