// The encounter's reference panels (SPEC §6.11), opened by right-click or a
// 400 ms press: an enemy, a card, a step. Nothing in them is needed for this
// turn. A card shows at reading size with every word its text defines, in the
// wiki's words; an enemy shows its statuses' rules and its intent's numbers.

import { byThenWords, hitOf } from "./intent.ts";
import type { CardFaceView, StatusId } from "@yard/core";
import { STATUSES } from "@yard/core";
import type { InspectTarget } from "../shared/app/store.ts";
import { Inspect } from "../shared/ui/Inspect.tsx";
import { skin } from "../shared/theme/skin.ts";
import { Card } from "../shared/ui/card/Card.tsx";
import type { Keyword } from "../shared/ui/card/keywords.ts";
import { keyword, keywordList, wikiSlug } from "../shared/ui/card/keywords.ts";
import { Emphasis } from "./emphasis.tsx";
import type { EncounterModel } from "./model.ts";
import { stepsOf } from "./beats.ts";
import { StatusRow } from "./PlateParts.tsx";

const wiki = (path: string): string => `${skin.wikiHref.replace(/index\.html$/, "")}${path}`;

const STATUS_NAME: { readonly [S in StatusId]: string } = { grit: "Grit", exposed: "Exposed", shaken: "Shaken", bleeding: "Bleeding" };

function Definitions(props: { readonly list: readonly Keyword[] }) {
  if (props.list.length === 0) return null;
  return (
    <div className="col" style={{ gap: 6, marginTop: 8 }} data-definitions="true">
      {props.list.map((k) => (
        <div key={k.name} style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
          <a className="display" href={wiki(k.page)} target="_blank" rel="noreferrer" style={{ color: "inherit", fontSize: "var(--fs-md)" }}>
            {k.name}
          </a>{" "}
          {k.rules.map((r) => `${r.text} (rule ${r.n})`).join(" ")}
        </div>
      ))}
    </div>
  );
}

/**
 * The panel stands in the stage's middle, between Augie and the enemies under the Scene's chips, so it hides neither
 * the case band, the Scene's chips, Augie nor the enemy being read; it may reach down over the hand, which waits while it is
 * open. Regressions (2026-12-03): VERIFY-client defect 9, it covered the Scene plaque; VERIFY-client-b, standing
 * over Augie it covered his head and shoulders.
 */
export function placeOf(m: EncounterModel) {
  const b = m.layout.midStage;
  const top = m.layout.scene.y + m.layout.scene.h + 8;
  return { left: b.x, top, right: "auto", width: Math.min(360, b.w), maxHeight: m.layout.hand.y + m.layout.hand.h - top } as const;
}

function CardPanel(props: { readonly face: CardFaceView; readonly m: EncounterModel }) {
  const f = props.face;
  const c = props.m.layout.card;
  const words = keywordList(`${f.type === "habit" ? "Habit. " : ""}${f.text}`);
  return (
    <Inspect title={`${f.name}${f.upgraded ? "+" : ""}`.toUpperCase()} wiki={wiki(`cards/${wikiSlug(f.card)}.html`)} place={placeOf(props.m)}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Card face={f} act={props.m.act} w={Math.round(c.w * 1.6)} h={Math.round(c.h * 1.6)} />
      </div>
      <div className="small" style={{ marginTop: 6 }}>
        SPENDS {f.symbols.length === 0 ? "nothing" : f.symbols.join(", ")}
      </div>
      <Definitions list={words} />
    </Inspect>
  );
}

export function EncounterInspect(props: { readonly m: EncounterModel; readonly target: InspectTarget }) {
  const { m, target } = props;
  if (target.kind === "enemy") {
    const e = m.enc.enemies.find((x) => x.uid === target.uid);
    if (e === undefined) return null;
    const i = e.intent;
    const hit = i === null ? null : hitOf(i);
    const statuses = STATUSES.filter((s) => e.statuses[s] > 0).flatMap((s) => {
      const k = keyword(STATUS_NAME[s]);
      return k === null ? [] : [k];
    });
    return (
      <Inspect title={(e.cast ?? e.name).toUpperCase()} wiki={wiki(`enemies/${wikiSlug(e.enemy)}.html`)} place={placeOf(m)}>
        {e.cast !== null && <div>{e.name}</div>}
        <div className="display" style={{ fontSize: "var(--fs-xl)" }}>
          {e.hp}/{e.maxHp}
        </div>
        <StatusRow statuses={e.statuses} u={1} reduced />
        {i !== null && (
          <div style={{ marginTop: 6 }}>
            <div className="display">{i.name}</div>
            <div>{i.text}</div>
            {i.nothing !== null && <div className="small">It does nothing now (rule 155).</div>}
            {hit !== null && (
              <div>
                {hit.perHit} damage, {hit.hits} hit{hit.hits === 1 ? "" : "s"}, before Block
              </div>
            )}
            {byThenWords(i).length > 0 && <div className="small">Counts {byThenWords(i).join(", ")}, as they will be when it acts (rule 47).</div>}
          </div>
        )}
        <Definitions list={statuses} />
      </Inspect>
    );
  }
  if (target.kind === "card") {
    const f = m.faceOf(target.uid);
    if (f === null) return null;
    return <CardPanel face={f} m={m} />;
  }
  const s = stepsOf(m.enc.beats).find((x) => x.key === target.key) ?? (m.enc.optional?.key === target.key ? m.enc.optional : undefined);
  if (s === undefined) return null;
  const words = [keyword("On-fill"), m.enc.optional?.key === s.key ? keyword("Optional step") : null].filter((k): k is Keyword => k !== null);
  return (
    <Inspect title={s.name.toUpperCase()} wiki={wiki("mechanics/the-case.html")} place={placeOf(m)}>
      <div>{s.text}</div>
      {s.onFill !== null && (
        <div style={{ marginTop: 6 }}>
          <Emphasis text={s.onFill} />
        </div>
      )}
      <Definitions list={s.onFill === null && m.enc.optional?.key !== s.key ? [] : words} />
    </Inspect>
  );
}
