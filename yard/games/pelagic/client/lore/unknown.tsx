// The Unknowns in RULES (the owner, 2026-12-24: "to actually be able to look up what those are in the wiki!"): a drawer of
// their pictures, act by act, and each one's page, with every way it may offer as its button there shows it: the name, and
// under it the price and the gain as signs and numbers. The map goes on hiding which one waits.

import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import type { AskPage } from "../../../../packages/wiki/src/registry.ts";
import { TERM } from "../../content/term-ids.ts";
import type { WayTold } from "../../mechanics/fall/gang.ts";
import { waySaid } from "../../mechanics/fall/gang.ts";
import type { Unknown } from "../../wiki/unknowns.ts";
import { UNKNOWNS, UNPAID, bringsSaid, mayLack, waysSaid } from "../../wiki/unknowns.ts";
import { depthName, depthSaid } from "../run-said.ts";
import { ART, THING } from "../shape.tsx";
import { WaySign } from "../way-sign.tsx";
import { Cell } from "./cell.tsx";
import { Group } from "./front.tsx";
import { WATER } from "./style.ts";

function UnknownCell(props: { readonly unknown: Unknown }) {
  const { id, name, ways } = props.unknown;
  const page = THING.rule(id);
  // The names stand under the line, not in it: in a line "Eat a few" would be marked as the rule Eat.
  const names = <div style={{ fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>{ways.map((w) => <div key={w.name}>{w.name}</div>)}</div>;
  const tip = useTip({ title: name, line: waysSaid(props.unknown), extra: { key: id, node: names } }, { page, acts: true });
  return <Cell kind="unknown" name={name} page={page} tip={tip}><span data-lore-scene="" aria-hidden="true" style={{ background: WATER[props.unknown.act] }}><Art artKey={ART.met(id)} w={198} h={122} /></span></Cell>;
}

export const Unknowns = () => ([1, 2, 3] as const).map((act) => <Group key={act} name={depthName(act)}>{UNKNOWNS.filter((u) => u.act === act).map((u) => <UnknownCell key={u.id} unknown={u} />)}</Group>);

/** The page of the word Unknown: what it says, and every one there is. */
export const UnknownWord = (props: { readonly page: AskPage }) => <div data-lore-page=""><p><Words text={props.page.text} not={TERM.unknown} way="link" /></p><Unknowns /></div>;

export const UnknownPicture = (props: { readonly id: string }) => <span data-lore-scene="" data-lore-large="" style={{ background: WATER[UNKNOWNS.find((u) => u.id === props.id)?.act ?? 1] }}><Art artKey={ART.met(props.id)} w={394} h={238} /></span>;

function Way(props: { readonly way: WayTold }) {
  const { name, price, gives, sign } = props.way;
  const phone = useForm() === "phone";
  const tip = useTip({ title: name, line: waySaid(price, gives) });
  return <div {...tip} data-lore-way=""><span className="display">{name}</span>{sign !== null && <WaySign sign={sign} phone={phone} />}</div>;
}

export function UnknownPage(props: { readonly id: string }) {
  const phone = useForm() === "phone";
  const u = UNKNOWNS.find((x) => x.id === props.id);
  const tip = useTip({ title: u?.name ?? "", line: u === undefined ? "" : (bringsSaid(u) ?? "") });
  if (u === undefined) return null;
  return (
    <div data-lore-page="">
      <p data-lore-facts="">An Unknown {depthSaid(u.act)}</p>
      <div data-lore-under="" data-lore-by-picture="">
        <div data-lore-ways="">{u.ways.map((w) => <Way key={w.name} way={w} />)}</div>
        {u.brings !== null && (
          <section>
            <h3>Whichever way you take</h3>
            <div data-lore-ways=""><div {...tip} data-lore-way=""><WaySign sign={u.brings.sign} phone={phone} /></div></div>
          </section>
        )}
        {mayLack(u) && <p>{UNPAID}</p>}
      </div>
    </div>
  );
}
