// The cleaners' practice (mechanics/fall/gang.ts: a card of hers for catch, dearer each time), in the place of the
// clean-out a shop sells where no card is hers to keep. Closed, a button with its price; pressed, each card beside what it
// becomes, the pair the button that pays for it, and BACK, which pays nothing (`Local.removal`, as the clean-out's list).

import type { HubView } from "../../../packages/core/src/index.ts";
import type { ActionKey, ViewProps } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { TERM } from "../content/term-ids.ts";
import { FALL } from "../mechanics/types.ts";
import type { PgObs, Shape } from "./shape.tsx";
import { ART, CONTROL, THING, VALUE, pageObs } from "./shape.tsx";
import type { StepCard } from "./stops.tsx";
import { StepPairs, StopPage, Title, facesFor, stopLayout } from "./stops.tsx";

export const PRACTISE_WORDS = {
  practise: "PRACTISE",
  title: "Practise a card",
  tip: (n: number, can: boolean) => ({ title: `Practise a card: ${n} catch`, line: can ? "Shows each card beside what it becomes." : `You need ${n} catch.` }),
  poor: (n: number) => `You need ${n} catch.`,
  ends: "Ends your visit",
  back: "BACK",
  backTip: { title: "Back", line: "Back to the stock. Nothing is paid." },
} as const;

/** The keys of the cleaners' practice (mechanics/fall/gang.ts). */
export const PRACTISE = `mech:${FALL}:practice:`;

/** The cards the cleaners practise now, each with the key that pays for it: those that go down first, as the offers have them. */
export function practices(o: PgObs): readonly StepCard[] {
  if (o.screen.view !== "fence") return [];
  const hub: readonly HubView[] = o.screen.hub ?? [];
  return hub.flatMap((h): StepCard[] => {
    const key = h.key as string;
    const c = key.startsWith(PRACTISE) ? o.run.deck.find((x) => x.uid === Number(key.slice(PRACTISE.length))) : undefined;
    return c === undefined ? [] : [{ key: key as ActionKey, face: c, uid: c.uid, name: h.name }];
  });
}

/**
 * Whether paying for one leaves nothing here she can pay for, so the visit ends with it (core run/fence.ts
 * `leaveIfOneWay`, on a map): said before the press, as the clean-out says it (shop.tsx `removalEnds`).
 */
export function practiceEnds(o: PgObs): boolean {
  if (o.screen.view !== "fence" || o.deck === null) return false;
  const f = o.screen;
  const left = o.run.gold - o.deck.practice;
  return ![...f.cards, ...f.relics].some((x) => !x.sold && x.price <= left) && (o.deck.dearer > left || practices(o).length < 2);
}

function Cost(props: { readonly n: number; readonly on: readonly ActionKey[] }) {
  const claim = props.on.length === 0 ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.n, on: props.on });
  return (
    <span {...claim} role="img" aria-label={`${props.n} catch`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      <Glyph name="catch" size={18} />
      <span>{props.n}</span>
    </span>
  );
}

/** The practice, closed: its price, and shut where she has not the catch for it. None once every card is practised. */
export function PractiseButton(props: ViewProps<Shape> & { /** The page says already that any one thing ends the visit. */ readonly quiet?: boolean }) {
  const o = pageObs(props.model)!;
  const cards = practices(o);
  const price = o.deck?.practice ?? 0;
  const can = cards.length > 0;
  const tip = useTip(PRACTISE_WORDS.tip(price, can), { page: THING.term(TERM.practised) });
  const l = stopLayout(props.box, o, true);
  if (!can && o.run.gold >= price) return null;
  return (
    <div data-region="removal" className="col" style={{ alignItems: "center", gap: 2 }}>
      <UiButton control={CONTROL.removal} tip={tip} label={PRACTISE_WORDS.title} disabled={!can} onClick={() => props.send({ kind: "local", msg: { t: "removal", open: true } })} style={{ minHeight: l.tap, display: "inline-flex", alignItems: "center", gap: 10 }}>
        <span>{PRACTISE_WORDS.practise}</span>
        <Cost n={price} on={cards.map((c) => c.key)} />
      </UiButton>
      {!can && <span style={{ fontSize: "var(--fs-sm)" }}>{PRACTISE_WORDS.poor(price)}</span>}
      {can && props.quiet !== true && practiceEnds(o) && <span>{PRACTISE_WORDS.ends}</span>}
    </div>
  );
}

/** The practice, open. */
export function Practise(props: ViewProps<Shape>) {
  const o = pageObs(props.model)!;
  const cards = practices(o);
  const l = stopLayout(props.box, o, true);
  const tip = useTip(PRACTISE_WORDS.backTip);
  const foot = (
    <UiButton control={CONTROL.back} tip={tip} label={PRACTISE_WORDS.backTip.title} onClick={() => props.send({ kind: "local", msg: { t: "removal", open: false } })} style={{ minHeight: l.tap, minWidth: 2 * l.tap }}>
      {PRACTISE_WORDS.back}
    </UiButton>
  );
  const said = (
    <>
      <Cost n={o.deck?.practice ?? 0} on={cards.map((c) => c.key)} />
      {practiceEnds(o) && <span>{PRACTISE_WORDS.ends}</span>}
    </>
  );
  // On a phone the price stands beside the title, so a line of pairs stands whole under it.
  const phone = props.box.form === "phone";
  const title = (
    <Title word={PRACTISE_WORDS.title} thing={THING.term(TERM.practised)} box={props.box}>
      {!phone && said}
    </Title>
  );
  const head = phone ? (
    <div className="row" style={{ gap: 16, alignItems: "center", justifyContent: "center", flex: "none" }}>
      {title}
      {said}
    </div>
  ) : (
    title
  );
  return (
    <StopPage m={props.model} box={props.box} send={props.send} region="practise" foot={foot} head={head} behind={{ art: ART.stop(`shop-${o.run.act}`) }}>
      <StepPairs cards={cards} size={facesFor(props.box, l, cards.length, { under: 48, pair: true })} gap={l.gap} />
    </StopPage>
  );
}
