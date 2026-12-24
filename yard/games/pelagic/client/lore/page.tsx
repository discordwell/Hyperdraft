// What RULES draws on a page of its own: a word's sign large beside it, and a foe as it is met. A hunter's turns stand there as
// they stand in the water, each a bead with its strikes under it, by the numbers of the difficulty she plays; the line that
// tells a turn in words (wiki/foes.ts) is under the pointer, or under a finger. What the page of the fight says nowhere is in
// words below them.

import type { ReactNode } from "react";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { openWiki } from "../../../../packages/shell/src/wiki/store.ts";
import type { EnemyId } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, LAST_ACT, MET, hunterOf } from "../../content/keys.ts";
import { TERM } from "../../content/term-ids.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { numberWord } from "../../mechanics/fall/words.ts";
import type { Blow, HuntPart, HuntTurn, KinTurn } from "../../wiki/foes.ts";
import { helps } from "../../wiki/helps.ts";
import { enemyParts, foe, huntOfFoe, kinRound, laterOf, ruleSaid } from "../../wiki/foes.ts";
import { PLATE } from "../board/skin-paint.ts";
import { depthSaid } from "../run-said.ts";
import type { GlyphName } from "../shape.tsx";
import { ART, THING } from "../shape.tsx";
import { SignRow } from "../board/sign.tsx";
import { COLOUR, Mark } from "./mark.tsx";
import { ruleSign, turnMarks } from "./rule.ts";
import { SIGNS_OF } from "./signs.ts";
import { WATER } from "./style.ts";

/** The signs of a word, beside its name; nothing for one without. */
export function WordSign(props: { readonly page: string }) {
  const phone = useForm() === "phone";
  return SIGNS_OF.get(props.page)?.map((s, i) => <Mark key={i} sign={s} size={phone ? 40 : 56} />) ?? null;
}

const defOf = (id: string) => game.content.enemies[id as EnemyId]!;
const actOf = (id: string): 1 | 2 | 3 => (defOf(id).acts?.[0] ?? 1) as 1 | 2 | 3;

/** A foe in its own water. */
export const FoePicture = (props: { readonly id: string }) => (
  <span data-lore-water="" data-lore-large="" style={{ background: WATER[actOf(props.id)] }}><Art artKey={ART.foe(props.id)} w={380} h={230} fit="contain" /></span>
);

// ---- a hunter's turns -------------------------------------------------------------------------------------------------------

const BLOW_MARK: Readonly<Record<Blow["marks"][number], GlyphName>> = { through: "through", beckon: "beckon", gape: "gape", sword: "sword", stung: "stung" };
/** A strike as it lies in the water: how hard, and what it carries. */
const Strike = (props: { readonly n: string; readonly marks?: Blow["marks"] }) => (
  <span data-lore-strike="" className="display" style={PLATE.strike}>{props.n}{(props.marks ?? []).map((m) => <Glyph key={m} name={BLOW_MARK[m]} size={17} />)}</span>
);
const Does = (props: { readonly glyph: GlyphName; readonly n?: string | number }) => (
  <span data-lore-does="" className="display"><Glyph name={props.glyph} size={20} style={{ color: COLOUR.hunt }} />{props.n}</span>
);

/** Who comes on a turn, small, and how many. */
function Comes(props: { readonly ids: readonly string[] }) {
  return [...new Set(props.ids)].map((id) => {
    const n = props.ids.filter((x) => x === id).length;
    return <button key={id} type="button" data-lore-comes="" aria-label={defOf(id).name} onClick={() => openWiki(THING.foe(id))}><Art artKey={ART.foe(id)} w={52} h={34} fit="contain" />{n > 1 && <span className="display">×{n}</span>}</button>;
  });
}

function Turn(props: { readonly part: HuntPart; readonly turn: HuntTurn; readonly head: ReactNode; readonly title: string; /** What its rule marks this turn with. */ readonly mark?: GlyphName | undefined }) {
  const { part, turn: t, mark } = props;
  const tip = useTip({ title: props.title, line: part.said.replace(/^Turn \d+\. /, "") }, { page: THING.term(TERM.stages), acts: false });
  return (
    <div {...tip} data-lore-turn={part.kind}>
      <span data-lore-bead="" className="display">{props.head}</span>
      <Comes ids={t.comes} />
      {t.swallows && <Does glyph="swallow" />}
      {t.eats > 0 && <Does glyph="eat" n={t.eats} />}
      {mark !== undefined && mark !== "eat" && mark !== "swallow" && <Does glyph={mark} />}
      {t.quiet && mark === undefined && t.comes.length === 0 && <Does glyph="wait" />}
      {t.rakes > 0 && <Strike n={`${t.rakes} ×`} />}
      {t.blows.map((b, i) => <Strike key={i} n={t.times > 1 ? `${b.n} ×${t.times}` : String(b.n)} marks={b.marks} />)}
      {t.tail && <Does glyph="tail" />}
      {t.stirs > 0 && <Does glyph="fall" n={`+${t.stirs}`} />}
    </div>
  );
}

/** What stands over turns that do not come by the count: what brings them. */
const BRINGS: Readonly<Record<string, { readonly glyph: GlyphName; readonly words: string }>> = {
  sleeps: { glyph: "wakes", words: "Woken by a hit" },
  sword: { glyph: "sword", words: "His sword is broken" },
  mouth: { glyph: "lamp", words: "Her light is out" },
  blood: { glyph: "strike", words: "He bleeds himself" },
  clasp: { glyph: "clasp", words: "Five arms hold you" },
  smallest: { glyph: "dies", words: "He has risen" },
};

function Hunt(props: { readonly id: string; readonly parts: readonly HuntPart[] }) {
  const counted = props.parts.filter((p) => p.kind === "turn" || p.kind === "frenzy");
  const other = props.parts.filter((p) => p.kind !== "turn" && p.kind !== "frenzy");
  const own = (defOf(props.id).mech?.["fall"] as { readonly own?: { readonly word: string } } | undefined)?.own?.word ?? "";
  const brings = BRINGS[own];
  const marks = turnMarks(props.id, props.parts);
  const dives = [...marks.values()].includes("dive");
  const more = (p: HuntPart): ReactNode => p.grows > 0 && <div data-lore-more="" aria-label={`Each strike is ${p.grows} stronger every turn`}><Strike n={`+${p.grows}`} /><span aria-hidden="true">each turn</span></div>;
  return (
    <>
      <div data-lore-hunt="">
        {counted.map((p) => p.turns.map((t) => <Turn key={t.on} part={p} turn={t} title={p.kind === "frenzy" ? "Its frenzy" : `Turn ${t.on}`} head={p.kind === "frenzy" ? <><Glyph name="frenzies" size={20} />{t.on}</> : t.on} mark={marks.get(t.on) ?? (t.quiet && dives ? "dive" : undefined)} />))}
        {counted.filter((p) => p.kind === "frenzy").map((p) => <div key="more" style={{ display: "contents" }}>{more(p)}</div>)}
      </div>
      {other.length > 0 && brings !== undefined && (
        <>
          <h3 data-lore-brings=""><span data-lore-shade=""><Glyph name={brings.glyph} size={22} style={{ color: COLOUR.hunt }} /></span>{brings.words}</h3>
          <div data-lore-hunt="">
            {other.map((p) => p.turns.map((t, i) => <Turn key={`${p.kind}${i}`} part={p} turn={t} title={brings.words} head={p.kind === "answers" ? <Glyph name="lamp" size={20} /> : `${i + 1}.`} />))}
            {other.map((p) => <div key={p.kind} style={{ display: "contents" }}>{more(p)}</div>)}
          </div>
        </>
      )}
    </>
  );
}

const Round = (props: { readonly turns: readonly KinTurn[] }) => (
  <div data-lore-hunt="">
    {props.turns.map((t, i) => (
      <div key={i} data-lore-turn="turn">
        <span data-lore-bead="" className="display">{i + 1}.</span>
        {t.strikes !== null && <Does glyph="strike" n={t.strikes} />}
        {t.eats > 0 && <Does glyph="eat" n={t.eats} />}
        {t.grows > 0 && <Does glyph="grow" n={t.grows} />}
        {t.strikes === null && t.eats === 0 && t.grows === 0 && <Does glyph="wait" />}
      </div>
    ))}
  </div>
);

// ---- the page ---------------------------------------------------------------------------------------------------------------

export function FoePage(props: { readonly id: string; readonly hard: boolean }) {
  const { id, hard } = props;
  const def = defOf(id);
  const hunt = huntOfFoe(id, hard);
  const kin = kinRound(id);
  const says = ruleSaid(id);
  const later = laterOf(id, hard);
  const fight = FIGHTS.find((f) => idOf(hunterOf(f.key)) === id);
  /** How many could stand where a boss does. */
  const bosses = fight?.tier === "boss" ? MET.filter((f) => f.tier === "boss" && f.act === fight.act).length : 0;
  const place = fight?.tier !== "boss" ? "" : fight.act === LAST_ACT ? `. Every run ends here.${bosses > 1 ? ` He fights in one of ${numberWord(bosses)} ways, and the map of the act shows which.` : ""}` : bosses > 1 ? `, one of ${numberWord(bosses)} ${depthSaid(fight.act)}. Each run meets one of them.` : "";
  const sign = hunt === null ? null : ruleSign(id, hunt, hard);
  const parts = enemyParts(id, hard ? "hard" : "regular")
    // Its turns stand there as signs; who it is, its rule and what that turns the fight into are beside its picture.
    .filter((p) => hunt === null || p.place !== "moves")
    .map((p) => ({ ...p, lines: p.lines.filter((l) => l !== says && l !== later && l !== foe(id)?.line) }))
    .filter((p) => p.lines.length > 0);
  return (
    <div data-lore-page="">
      <p data-lore-facts="">
        <span data-lore-does="" className="display">{kin === null ? <><Glyph name="life" size={20} style={{ color: COLOUR.hunt }} />{hard ? (def.hardBaseHp ?? def.hp) : def.hp}</> : `${kin.power}/${kin.toughness}`}</span>
        <span>{foe(id)?.role}{place}</span>
      </p>
      {says !== null && <p data-lore-rule="">{sign !== null && <SignRow sign={sign} size={20} />}<Words text={later === null ? says : `${says} ${later}`} way="link" /></p>}
      {helps[id] !== undefined && <section data-lore-helps=""><h3>What helps</h3><p><Words text={helps[id]} way="link" /></p></section>}
      <p>{foe(id)?.line}</p>
      <div data-lore-under="">
        {hunt !== null && <Hunt id={id} parts={hunt} />}
        {kin !== null && <Round turns={kin.turns} />}
        {parts.map((p) => (
          <section key={p.title}>
            <h3>{p.title}</h3>
            {p.lines.map((l) => <p key={l}><Words text={l} way="link" /></p>)}
          </section>
        ))}
      </div>
    </div>
  );
}
