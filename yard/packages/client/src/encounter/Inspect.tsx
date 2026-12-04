// The encounter's reference panels (SPEC §6.11), opened by right-click or a
// 400 ms press: an enemy, a card, a step. Nothing in them is needed for this
// turn. A card shows at reading size with every word its text defines, in the
// wiki's words; an enemy shows its statuses' rules and its intent's numbers.

import type { CardFaceView, EncounterView, PatternMove, StatusId } from "@yard/core";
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
import { useStore } from "../shared/app/context.tsx";
import { STATUS_SYMBOL } from "../shared/theme/symbols.ts";
import { Sym, SymChip } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { IntentContext } from "./chips.ts";
import { intentChips } from "./chips.ts";
import { IntentChip } from "./IntentChips.tsx";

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
 * The panel stands under the case band, over the stage's middle, and ends above the plates' row, so it covers neither
 * Augie's plate nor the hand (screen look 1, defect 7: at 1440 it was 150 px wide and covered his plate, his heart tag
 * and two cards). Regressions (2026-12-03): VERIFY-client defect 9, it covered the Scene plaque; VERIFY-client-b,
 * standing over Augie it covered his head and shoulders.
 */
export function placeOf(m: EncounterModel) {
  const l = m.layout;
  const width = Math.min(340 * Math.max(1, l.u), l.backdrop.w - 32);
  const mid = l.midStage.x + l.midStage.w / 2;
  const left = Math.max(16, Math.min(l.backdrop.w - width - 16, mid - width / 2));
  const top = l.scene.y;
  const floor = Math.min(l.playerPlate.y, ...l.enemyPlates.map((p) => p.y), l.hand.y) - 8;
  return { left, top, right: "auto", width, maxHeight: Math.max(120, floor - top) } as const;
}

/** What one move of a pattern does, as chips with no numbers: a later turn's statuses change them; its words in a tooltip. */
function MoveChips(props: { readonly move: PatternMove; readonly now: boolean; readonly m: EncounterModel; readonly ctx: IntentContext }) {
  const { move, m } = props;
  const u = Math.min(1, m.layout.u);
  const chips = intentChips({ action: move.action, name: move.name, text: move.text, hesitate: false, nothing: null, parts: move.parts }, props.ctx);
  const tip = useTip({ title: move.name, line: `${move.text}.${props.now ? " It shows this now." : ""}`, math: "Its numbers are read as it acts: the statuses then change them." }, { reduced: true });
  return (
    <span {...tip} data-pattern-move={move.action} data-now={props.now ? "true" : undefined} role="img" aria-label={`${move.name}: ${move.text}${props.now ? ", now" : ""}`} style={{ display: "inline-flex", gap: 3, padding: 3, borderRadius: 7, border: props.now ? "2px solid var(--ink)" : "2px solid transparent" }}>
      {chips.map((c, i) => (
        <SymChip key={i} family={c.family} sym={c.sym} times={c.times} n={null} label={c.tip.title} scale={u * 0.8}>
          {c.riders.map((r) => (
            <Sym key={r.status} name={STATUS_SYMBOL[r.status]} size={Math.max(12, 18 * u)} style={{ marginLeft: 2 }} />
          ))}
        </SymChip>
      ))}
    </span>
  );
}

/**
 * An enemy's panel (screen look 1, defect 7): its HP and statuses, what it does now as the chips over its head draw
 * it (count first, "2×8", the owner's order, ui-v2 D3), and its pattern in order as the rules let a player know it
 * (rule 48; the wiki prints every pattern): the opener, then the cycle with its loop or the pick's options. A
 * pattern's moves show their glyphs, not numbers, because a later turn's statuses change those.
 */
function EnemyPanel(props: { readonly m: EncounterModel; readonly e: EncounterView["enemies"][number] }) {
  const store = useStore();
  const { m, e } = props;
  const u = Math.min(1, m.layout.u);
  const i = e.intent;
  const ctx: IntentContext = { actor: e.statuses, you: m.enc.statuses, meter: m.enc.meter, stepName: (k) => stepsOf(m.enc.beats).find((x) => x.key === k)?.name ?? k };
  const pattern = store.currentSession()?.pattern(e.uid) ?? null;
  const statuses = STATUSES.filter((s) => e.statuses[s] > 0).flatMap((s) => {
    const k = keyword(STATUS_NAME[s]);
    return k === null ? [] : [k];
  });
  const now = (move: PatternMove): boolean => i !== null && move.action === i.action;
  return (
    <Inspect title={(e.cast ?? e.name).toUpperCase()} wiki={wiki(`enemies/${wikiSlug(e.enemy)}.html`)} place={placeOf(m)}>
      {e.cast !== null && <div>{e.name}</div>}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span className="display" style={{ fontSize: "var(--fs-xl)" }}>
          {e.hp}/{e.maxHp}
        </span>
        <StatusRow statuses={e.statuses} u={u} reduced />
      </div>
      {i !== null && (
        <div data-inspect-now="true" style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <span className="display small">NOW</span>
          {intentChips(i, ctx).map((c, k) => (
            <IntentChip key={k} chip={c} u={u * 0.85} act={m.act} reduced />
          ))}
        </div>
      )}
      {pattern !== null && (
        <div data-inspect-pattern={pattern.then.kind} style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap", ...({ "--cut": "var(--paper)" } as object) }}>
          <span className="display small">{pattern.then.kind === "cycle" ? "IN TURN" : "ONE OF"}</span>
          {pattern.opener.map((mv, k) => (
            <span key={`o${k}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
              <MoveChips move={mv} now={now(mv)} m={m} ctx={ctx} />
              <Sym name="chevron" size={14} />
            </span>
          ))}
          {pattern.then.moves.map((mv, k) => (
            <span key={`t${k}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
              {k > 0 && pattern.then.kind === "pick" && <span className="display small">/</span>}
              <MoveChips move={mv} now={now(mv)} m={m} ctx={ctx} />
              {pattern.then.kind === "cycle" && k < pattern.then.moves.length - 1 && <Sym name="chevron" size={14} />}
            </span>
          ))}
          {pattern.then.kind === "cycle" && <Sym name="again" size={18} label="and again from the first" />}
        </div>
      )}
      <Definitions list={statuses} />
    </Inspect>
  );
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
    return e === undefined ? null : <EnemyPanel m={m} e={e} />;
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
