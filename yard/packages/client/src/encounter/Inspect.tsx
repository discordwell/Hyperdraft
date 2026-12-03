// The encounter's reference panels (SPEC §6.11): an enemy, a card, a step.

import type { InspectTarget } from "../shared/app/store.ts";
import { Inspect } from "../shared/ui/Inspect.tsx";
import { CardFace } from "../shared/ui/CardFace.tsx";
import { Chips } from "../shared/ui/Chip.tsx";
import { skin } from "../shared/theme/skin-a.ts";
import type { EncounterModel } from "./model.ts";

const wiki = (path: string): string => `${skin.wikiHref.replace(/index\.html$/, "")}${path}`;

export function EncounterInspect(props: { readonly m: EncounterModel; readonly target: InspectTarget }) {
  const { m, target } = props;
  if (target.kind === "enemy") {
    const e = m.enc.enemies.find((x) => x.uid === target.uid);
    if (e === undefined) return null;
    const i = e.intent;
    return (
      <Inspect title={(e.cast ?? e.name).toUpperCase()} wiki={wiki(`enemies/${e.enemy}.html`)}>
        {e.cast !== null && <div>{e.name}</div>}
        <div className="display">
          {e.hp}/{e.maxHp}
        </div>
        <Chips statuses={e.statuses} />
        {i !== null && (
          <div>
            <div className="display">{i.name}</div>
            <div>{i.text}</div>
            {i.attack !== null && (
              <div>
                {i.attack.perHit} damage, {i.attack.hits} hit{i.attack.hits === 1 ? "" : "s"}, before Block
              </div>
            )}
          </div>
        )}
      </Inspect>
    );
  }
  if (target.kind === "card") {
    const f = m.faceOf(target.uid);
    if (f === null) return null;
    return (
      <Inspect title={f.name.toUpperCase()} wiki={wiki(`cards/${f.card}.html`)}>
        <CardFace face={f} act={m.act} size="reading" />
      </Inspect>
    );
  }
  const s = m.enc.steps.find((x) => x.key === target.key) ?? (m.enc.optional?.key === target.key ? m.enc.optional : undefined);
  if (s === undefined) return null;
  return (
    <Inspect title={s.name.toUpperCase()} wiki={wiki("rules/the-case.html")}>
      <div>{s.text}</div>
      {s.onFill !== null && <div>{s.onFill}</div>}
    </Inspect>
  );
}
