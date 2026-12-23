// The gang's page in a fight: the cards still to draw and the cards spent, a row each, in the deck's page's own layout
// (deck.tsx). Regression (the lead's play, 2026-12-22): a press on the spent pile opened its rules, and no page of a fight
// said which cards lay in it or were still to come.

import type { CardView } from "../../../packages/core/src/index.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { faceOf } from "./cards.tsx";
import { DECK_WORDS, Ground, Sources, behind, deckLayout, inOrder, useDeckCss } from "./deck.tsx";
import { readable } from "./letters.ts";
import type { PgObs, Shape } from "./shape.tsx";
import { THING, pageObs } from "./shape.tsx";

type Kind = "draw" | "spent";
export const PILE_WORDS: Readonly<Record<Kind, { readonly head: string; readonly none: string }>> = {
  draw: { head: "Still to draw", none: "Your deck is empty: the spent pile is shuffled back into it." },
  spent: { head: "Spent", none: "Nothing is spent yet." },
};

/** Her piles in a fight: what is still to draw is all that went down with her and lies nowhere else. Their order is nobody's to know. */
export function pilesOf(o: PgObs): Readonly<Record<Kind, readonly CardView[]>> {
  const sc = o.screen;
  if (sc.view !== "encounter") return { draw: [], spent: [] };
  const gone = new Set([...sc.hand, ...sc.discard, ...sc.exhausted].map((c) => c.uid as number));
  for (const c of o.deck?.cards ?? []) if (c.home) gone.add(c.uid);
  return { draw: o.run.deck.filter((c) => !gone.has(c.uid as number)).sort(inOrder), spent: [...sc.discard].sort(inOrder) };
}

export function Piles(props: ViewProps<Shape>) {
  useDeckCss();
  const o = pageObs(props.model);
  if (o === null) return null;
  const phone = props.box.form === "phone";
  const follows = new Set((o.deck?.cards ?? []).flatMap((c) => (c.stands === "follows" ? [c.uid] : [])));
  const plain = (c: CardView): boolean => follows.has(c.uid as number);
  const piles = pilesOf(o);
  const l = deckLayout(props.box, [...piles.draw, ...piles.spent].filter((c) => !plain(c)).length, 0);
  return (
    <div data-region="gang-drawer" className="col" style={{ gap: l.gap }}>
      {(["draw", "spent"] as const).map((kind) => {
        const [all, cards] = [piles[kind], piles[kind].filter((c) => !plain(c))];
        const sources = all.length - cards.length;
        return (
          <section key={kind} style={{ display: "flex", flexDirection: "column", flex: "none" }}>
            <header className="row" style={{ height: l.head, gap: phone ? 10 : 16, alignItems: "center", flexWrap: "nowrap", whiteSpace: "nowrap", fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)" }}>
              <h3 style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }}>{PILE_WORDS[kind].head}</h3>
              <span>{DECK_WORDS.cards(all.length)}</span>
              <span style={{ flex: 1 }} />
              {sources > 0 && <Sources plain={all.filter(plain).map((c) => ({ uid: c.uid as number, card: c.card as string }))} line={sources === 1 ? "1 source" : `${sources} sources`} why={PILE_WORDS[kind].head} phone={phone} />}
            </header>
            <Ground {...behind.down(o)} {...(kind === "draw" ? { shade: behind.home(o).shade } : {})} w={props.box.size.w - 24}>
              <div
                data-row={kind}
                data-zone={`pile-${kind}`}
                className="row"
                style={{ gap: l.gap, padding: l.pad, minHeight: l.card.h + 2 * l.pad, position: "relative", flex: "1 1 auto", minWidth: 0, ...(l.strip ? { flexWrap: "nowrap", overflowX: "auto", overflowY: "hidden", scrollbarWidth: "none" } : { flexWrap: "wrap", alignContent: "flex-start" }) }}
              >
                {cards.map((c) => (
                  <Lying key={c.uid} c={c} w={l.card.w} h={l.card.h} phone={phone} zone={`pile-${kind}`} />
                ))}
                {all.length === 0 && <span style={{ alignSelf: "center", margin: "0 auto", opacity: 0.85 }}>{PILE_WORDS[kind].none}</span>}
              </div>
            </Ground>
          </section>
        );
      })}
    </div>
  );
}

/** One card of a pile, read there: a phone's face is too small to read, and a hold shows its words. */
function Lying(props: { readonly c: CardView; readonly w: number; readonly h: number; readonly phone: boolean; readonly zone: string }) {
  const { c, w, h, phone } = props;
  const tip = useTip({ title: c.name, line: phone ? c.text : "" }, { page: THING.card(c.card) });
  return (
    <span data-deck-card={c.uid} style={{ width: w, touchAction: phone ? "pan-x" : undefined }}>
      <UiButton tip={tip} label={c.name} onClick={() => undefined}>
        <Card face={faceOf(c, c.uid as number)} w={w} h={h} zone={props.zone} tips={!phone} kindWord={false} brief={phone ? true : "cut"} {...readable(phone, w)} />
      </UiButton>
    </span>
  );
}
