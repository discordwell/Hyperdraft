// The page of a card and of a keepsake in RULES: the thing itself, large enough to be read, with its words on it or beside
// it, a card's practised form next to it with what practice changes lit (as the cleaners show it: yard.tsx), and whom it is
// good with as in the drawers (front.tsx).

import { useLayoutEffect, useRef, useState } from "react";
import type { Rarity, RelicDef, RelicId } from "../../../../packages/core/src/index.ts";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { stoodNow } from "../../../../packages/shell/src/wiki/pages.ts";
import type { AskPage } from "../../../../packages/wiki/src/registry.ts";
import { game } from "../../content/index.ts";
import { hunterOf } from "../../content/keys.ts";
import { FROM_THE_WHALE } from "../../content/map.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { besideThe, printedFaceOf, upgradesOf } from "../cards.tsx";
import { CARD_SHAPE, DRAWN, Face } from "../large.tsx";
import { useCardTip } from "../meant.ts";
import type { PgFace } from "../shape.tsx";
import { ART, THING } from "../shape.tsx";
import { CardCell } from "./cell.tsx";
import { FoeCell, Group, RARITIES, SignCell, bossWith } from "./front.tsx";
import type { Sign } from "./signs.ts";
import { SIGNS } from "./signs.ts";

/** What the page answers under a name of its own (wiki/cards.ts, wiki/keepsakes.ts). */
const answer = (page: AskPage, kind: "good" | "real"): string | undefined => page.questions?.find((q) => q.id.startsWith(`${kind}-`))?.a;

/** Whom it is good with. A card's says why under the pointer; where it names none, that stands there. */
function GoodWith(props: { readonly page: AskPage; readonly why: boolean }) {
  const says = answer(props.page, "good");
  if (says === undefined) return null;
  const named = props.page.links.flatMap((l): PgFace[] => {
    const face = l.startsWith("c:") && l !== props.page.id ? printedFaceOf(l.slice(2), 0) : null;
    return face !== null && says.includes(face.title) ? [face] : [];
  });
  return (
    <section data-lore-good="">
      <h3>Good with</h3>
      {named.length === 0 ? <p><Words text={says} way="link" /></p> : <div data-lore-grid="">{named.map((f) => <CardCell key={f.card} face={f} says={props.why ? says : undefined} />)}</div>}
    </section>
  );
}

/** A phone's cards are as high as the cleaners' there, a desk's fill the sheet that RULES opens with, and both are lower where two do not fit. */
const HIGH = { desk: 480, phone: 240 } as const;
/** From this height on a desk's card grows with its letters; a lower one keeps them, and has less picture. */
const PLAIN = 410;
/** Between the two, for the arrow. */
const ARROW = { desk: 52, phone: 34 } as const;

const RARE: Readonly<Record<Rarity, string>> = { starter: "Yours from the start", common: "Common", uncommon: "Uncommon", rare: "Rare", special: "Never on offer" };

function One(props: { readonly name: "was" | "becomes"; readonly face: PgFace; readonly high: number }) {
  const { face, high } = props;
  const phone = useForm() === "phone";
  const tip = useCardTip({ card: face.card, name: `${face.title}${face.upgraded ? "+" : ""}`, text: face.text }, { small: phone, focusable: false });
  const stars = useTip({ title: RARE[face.rarity], line: "One star is a common card, two an uncommon and three a rare one." }, { page: THING.rule("rarity"), focusable: false });
  return (
    <span {...tip} {...{ [`data-${props.name}`]: "" }}>
      <Face face={face} high={high} drawn={phone ? 1 : DRAWN * Math.max(1, high / PLAIN)} />
      <span {...stars} data-lore-stars="" />
    </span>
  );
}

/** Whether practice makes another card of it: a source is as good as it gets, and so is one that only joins by the way. */
const differs = (was: PgFace, up: PgFace): boolean => was.text !== up.text || was.head?.words !== up.head?.words;

export function CardPage(props: { readonly page: AskPage }) {
  const { page } = props;
  const form = useForm() === "phone" ? "phone" : "desk";
  const [wide, setWide] = useState(0);
  const at = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = at.current;
    if (el === null) return;
    const look = () => setWide(el.clientWidth);
    look();
    const seen = new ResizeObserver(look);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const was = printedFaceOf(page.id.slice(2), 0);
  if (was === null) return null;
  const up = upgradesOf(was)?.[0];
  const two = up !== undefined && differs(was, up);
  const high = wide === 0 ? HIGH[form] : Math.min(HIGH[form], Math.floor((wide - ARROW[form]) / 2 / CARD_SHAPE));
  const real = answer(page, "real");
  return (
    <div ref={at} data-lore-thing="card">
      {real !== undefined && <p>{real}</p>}
      <div data-lore-beside="">
        <div data-lore-pair="">
          <One name="was" face={two ? besideThe(was, up) : was} high={high} />
          {two && <><span aria-hidden="true" className="display" data-lore-arrow="" style={{ width: ARROW[form] }}>→</span><One name="becomes" face={up} high={high} /></>}
        </div>
        <GoodWith page={page} why />
      </div>
    </div>
  );
}

export const KeepsakePicture = (props: { readonly id: string }) => <span data-lore-kept=""><Art artKey={ART.relic(props.id)} w={230} h={230} fit="contain" /></span>;

/** The stops of the map that give keepsakes, any but a boss's; the whale's gives its own alone. */
const GIVE = ["whale", "treasure", "hard", "shop", "unknown"] as const;
const STOPS = SIGNS.filter((s): s is Sign<{ readonly stop: (typeof GIVE)[number] }> => "stop" in s.drawn && (GIVE as readonly string[]).includes(s.drawn.stop));

/** Where one gets it: the stops that may have it, as the map draws them, or the one boss that does. */
function Found(props: { readonly relic: RelicDef }) {
  const phone = useForm() === "phone";
  const boss = bossWith(props.relic);
  if (boss !== undefined) {
    const id = idOf(hunterOf(boss.key));
    return <Group name="Only this boss has it"><FoeCell id={id} act={boss.act} kind="foe" met={stoodNow().has(THING.foe(id))} /></Group>;
  }
  const ofWhale = FROM_THE_WHALE.some((k) => idOf(k) === props.relic.id);
  return <Group name="Where you find it">{STOPS.filter((s) => s.drawn.stop !== "whale" || ofWhale).map((s) => <SignCell key={s.page} sign={s} size={phone ? 30 : 40} />)}</Group>;
}

export function KeepsakePage(props: { readonly page: AskPage }) {
  const { page } = props;
  const def = game.content.relics[page.id.slice(2) as RelicId];
  const rarity = def?.rarity;
  return (
    <div data-lore-thing="keepsake">
      {rarity !== undefined && rarity in RARITIES && <p data-lore-facts="">{RARITIES[rarity as keyof typeof RARITIES]}</p>}
      <p data-lore-rule=""><Words text={page.text.split("\n")[0]!} way="link" /></p>
      <div data-lore-under="">
        <GoodWith page={page} why={false} />
        {def !== undefined && <Found relic={def} />}
      </div>
    </div>
  );
}
