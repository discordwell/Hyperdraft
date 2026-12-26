// What RULES opens on: five drawers of pictures, each thing drawn as the game draws it with its name under it (the owner,
// 2026-12-23: "an icon with numbers is all you need", and the wiki for the rest). Pointed at, or under a finger held on it,
// it says what it says in the game; a press opens its page, and the way back leads to where the press was (the panel keeps
// the place: packages/shell/src/wiki/Panel.tsx). This is what is in the drawers; ../lore.tsx has the drawers.

import type { ReactNode } from "react";
import type { RelicDef } from "../../../../packages/core/src/index.ts";
import { relicText } from "../../../../packages/core/src/index.ts";
import type { WikiIndex } from "../../../../packages/shell/src/game.ts";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import { termPage, useTerms } from "../../../../packages/shell/src/wiki/terms.ts";
import { fightId } from "../../content/fights.ts";
import { kinKey } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { KIN, MET, hunterOf } from "../../content/keys.ts";
import { withMore } from "../../content/more.ts";
import { OWN_PAGES } from "../../content/own-pages.ts";
import { idOf, wholeCost } from "../../mechanics/fall/data.ts";
import { foe, ruleSaid, wayOf } from "../../wiki/foes.ts";
import { terms as given } from "../../wiki/terms.ts";
import { coloursOf, headOf, printedFaceOf } from "../cards.tsx";
import { depthName } from "../run-said.ts";
import type { Colour, PgFace } from "../shape.tsx";
import { ART, THING } from "../shape.tsx";
import { CardCell, Cell } from "./cell.tsx";
import { COLOUR, Mark } from "./mark.tsx";
import type { Sign } from "./signs.ts";
import { GROUPS, SIGNS_OF } from "./signs.ts";
import type { Drawer } from "../lore.tsx";
import { WATER } from "./style.ts";
import { Unknowns } from "./unknown.tsx";

export const Group = (props: { readonly name: string; readonly mark?: ReactNode; readonly children: ReactNode }) => (
  <section data-lore-group="">
    <h3>{props.mark}{props.name}</h3>
    <div data-lore-grid="">{props.children}</div>
  </section>
);

// ---- the signs, and the words that have none --------------------------------------------------------------------------------

/** Not the terms' own `pages`: a built page's terms come without them, and the sign of her health had no name (2026-12-23). */
const OWN = new Map(OWN_PAGES.map((p) => [THING.rule(p.id), { name: p.title, says: p.text.split("\n")[0]! }]));
/** The words of the game. A sign of a word that nothing in the game uses now has no place here either (mechanics/fall/words.ts `idleRules`). */
const WORDS = given.terms.map((t) => termPage(t.id));
/** What a page of the words is called, and its first line. A term that takes a number is named without it. */
function useSaid(page: string): { readonly name: string; readonly says: string } {
  const term = useTerms()?.byId.get(page.slice(2));
  return OWN.get(page) ?? { name: term?.name.replace(/ N\b/, "") ?? "", says: term?.short ?? "" };
}

export function SignCell(props: { readonly sign: Sign; readonly size: number }) {
  const { sign } = props;
  const page = useSaid(sign.page);
  const [name, says] = [sign.name ?? page.name, sign.says ?? page.says];
  const tip = useTip({ title: name, line: says }, { page: sign.page, acts: true });
  return <Cell kind="sign" name={name} page={sign.page} tip={tip}><Mark sign={sign} size={props.size} /></Cell>;
}

function WordCell(props: { readonly page: string }) {
  const { name, says } = useSaid(props.page);
  const tip = useTip({ title: name, line: says }, { page: props.page, acts: true });
  return <button type="button" {...tip} data-lore-word="" onClick={() => openWiki(props.page)}>{name}</button>;
}

export function Signs(props: WikiIndex) {
  const phone = useForm() === "phone";
  // What only one hunter draws has its place here from the day that hunter is met.
  const seen = (s: Sign): boolean => (s.page.startsWith("e:") ? props.stood.has(s.page) : !s.page.startsWith("t:") || WORDS.includes(s.page));
  const plain = [...WORDS, ...OWN.keys()].filter((id) => !SIGNS_OF.has(id));
  return (
    <>
      {GROUPS.map((g) => <Group key={g.name} name={g.name}>{(g.signs as readonly Sign[]).filter(seen).map((s, i) => <SignCell key={i} sign={s} size={phone ? 30 : 40} />)}</Group>)}
      <section data-lore-group="">
        <h3>Words</h3>
        <div data-lore-words="">{plain.map((id) => <WordCell key={id} page={id} />)}</div>
      </section>
    </>
  );
}

// ---- the hunters ------------------------------------------------------------------------------------------------------------

type Act = 1 | 2 | 3;
const HUNTS = ([1, 2, 3] as const).map((act) => ({
  act,
  hunters: MET.filter((f) => f.act === act && f.tier !== "boss").map((f) => idOf(hunterOf(f.key))),
  bosses: MET.filter((f) => f.act === act && f.tier === "boss").map((f) => idOf(hunterOf(f.key))),
  kin: KIN.map((k) => idOf(kinKey(k, act))).filter((id) => foe(id) !== null),
}));

export function FoeCell(props: { readonly id: string; readonly act: Act; readonly kind: "foe" | "kin"; readonly met: boolean }) {
  const { id, act, kind, met } = props;
  const page = THING.foe(id);
  const name = wayOf(id) ?? game.content.enemies[id as keyof typeof game.content.enemies]!.name;
  const tip = useTip(met ? { title: name, line: ruleSaid(id) ?? foe(id)!.line } : { title: "Not met yet", line: "Its name and its page are here once you have met it." }, met ? { page, acts: true } : {});
  const picture = <span data-lore-water="" aria-hidden="true" style={{ background: WATER[act] }}><Art artKey={ART.foe(id)} w={kind === "foe" ? 190 : 100} h={kind === "foe" ? 118 : 66} fit="contain" /></span>;
  return met ? <Cell kind={kind} name={name} page={page} tip={tip}>{picture}</Cell> : <span {...tip} role="img" aria-label="Not met yet" data-lore-cell={kind} data-lore-dark="">{picture}</span>;
}

export const Hunters = (props: WikiIndex) => (
  <>
    {HUNTS.map(({ act, hunters, bosses, kin }) => (
      <Group key={act} name={depthName(act)}>
        {hunters.map((id) => <FoeCell key={id} id={id} act={act} kind="foe" met={props.stood.has(THING.foe(id))} />)}
        <span data-lore-break="" />
        {bosses.map((id) => <FoeCell key={id} id={id} act={act} kind="foe" met={props.stood.has(THING.foe(id))} />)}
        <span data-lore-break="" />
        {kin.map((id) => <FoeCell key={id} id={id} act={act} kind="kin" met={props.stood.has(THING.foe(id))} />)}
      </Group>
    ))}
  </>
);

// ---- the cards --------------------------------------------------------------------------------------------------------------

type Shade = Colour | "two" | "none";
const SHADES: Readonly<Record<Shade, string>> = { glow: "Glow", drift: "Drift", heat: "Heat", two: "Two colours", none: "Any mana" };
const KINDS = ["follower", "trick", "source"] as const;
const shadeOf = (card: string): Shade => ((all) => (all.length > 1 ? "two" : (all[0] ?? "none")))(coloursOf(card));
/** Who comes to the whale, and kin that turn up as cards, are nobody's to find here: they are never on offer. */
const CARDS: readonly { readonly shade: Shade; readonly cards: readonly PgFace[] }[] = (() => {
  const all = Object.values(game.content.cards).flatMap((c) => {
    const head = headOf(c.id, 0);
    return c.rarity === "special" || head === null ? [] : [{ face: printedFaceOf(c.id, 0) as PgFace, shade: shadeOf(c.id), kind: KINDS.indexOf(head.kind), cost: head.cost === null ? 0 : wholeCost(head.cost) }];
  });
  all.sort((a, b) => a.kind - b.kind || a.cost - b.cost || a.face.title.localeCompare(b.face.title));
  return (Object.keys(SHADES) as Shade[]).map((shade) => ({ shade, cards: all.filter((c) => c.shade === shade).map((c) => c.face) }));
})();

export const Cards = () => (
  <>
    {CARDS.map(({ shade, cards }) => (
      <Group key={shade} name={SHADES[shade]} mark={shade === "two" ? null : <span data-lore-shade=""><Glyph name={shade === "none" ? "generic" : shade} size={24} style={{ color: shade === "none" ? COLOUR.plain : COLOUR[shade] }} /></span>}>
        {cards.map((c) => <CardCell key={c.card} face={c} />)}
      </Group>
    ))}
  </>
);

// ---- the keepsakes ----------------------------------------------------------------------------------------------------------

/** How each came to be hers, as its page says it too. */
export const RARITIES = { common: "Common", uncommon: "Uncommon", rare: "Rare", boss: "From a boss" } as const;

/** The boss that has it, of those a run can meet. */
export const bossWith = ({ place }: RelicDef) => (place?.at === "case" ? MET.find((f) => place.cases.includes(fightId(f.key))) : undefined);

function KeepsakeCell(props: { readonly relic: RelicDef }) {
  const { relic } = props;
  const page = THING.relic(relic.id);
  const tip = useTip({ title: relic.name, line: withMore(page, relicText({ game, combat: null }, relic)) }, { page, acts: true });
  return <Cell kind="keepsake" name={relic.name} page={page} tip={tip}><span aria-hidden="true" data-lore-figure=""><Art artKey={ART.relic(relic.id)} w={84} h={84} fit="contain" /></span></Cell>;
}

export const Keepsakes = () => (
  <>
    {(Object.keys(RARITIES) as (keyof typeof RARITIES)[]).map((rarity) => (
      <Group key={rarity} name={RARITIES[rarity]}>
        {Object.values(game.content.relics).filter((r) => r.rarity === rarity && (r.rarity !== "boss" || bossWith(r) !== undefined)).map((r) => <KeepsakeCell key={r.id} relic={r} />)}
      </Group>
    ))}
  </>
);

// ---- the drawers ------------------------------------------------------------------------------------------------------------

/** What is in each drawer; the drawers themselves stand before this is here (../lore.tsx). */
export const INSIDE: { readonly [D in Drawer]: (props: WikiIndex) => ReactNode } = { signs: Signs, hunters: Hunters, cards: Cards, keepsakes: Keepsakes, unknowns: Unknowns };
