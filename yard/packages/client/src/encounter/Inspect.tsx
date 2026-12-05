// The encounter's reference panels (SPEC §6.11), opened by right-click or a
// 400 ms press: an enemy, a card, a step. Nothing in them is needed for this
// turn. A card shows at reading size with every word its text defines, in the
// wiki's words; an enemy shows its statuses' rules and its intent's numbers.

import type { CardFaceView, EncounterView, PatternMove } from "@yard/core";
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
import { fxOf } from "./fx/fx.ts";

const wiki = (path: string): string => `${skin.wikiHref.replace(/index\.html$/, "")}${path}`;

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
 * The panel stands in the wider of the stage's two clear columns (between Augie and the enemies, or behind Augie),
 * under the Scene's chips, so it hides neither the case band, the Scene's chips, Augie nor the enemy being read. An
 * enemy's panel ends above the plates' row, so it covers neither Augie's plate nor the hand, and holds no paragraph
 * (its words are its chips' tooltips), so a column's width holds it (screen look 1, defect 7: 150 px wide, its rules
 * wrapped at two or three words a line and ran down over Augie's plate, his heart tag and two cards). A card's panel, at reading size, may reach down over the hand,
 * which waits while it is open. Regressions (2026-12-03): VERIFY-client defect 9, it covered the Scene plaque;
 * VERIFY-client-b, standing over Augie it covered his head and shoulders.
 */
export function placeOf(m: EncounterModel, down: "plates" | "hand") {
  const l = m.layout;
  // The wider of the two clear columns: between Augie and the enemies, or behind him when his spot leaves that narrow,
  // kept a quarter of his height clear of his feet there, so his flaring coat stays whole.
  const behind = { ...l.asides.behind, w: Math.min(l.asides.behind.w, l.augie.feet.x - 0.25 * l.augie.height - l.asides.behind.x) };
  const b = behind.w > l.asides.ahead.w ? behind : l.asides.ahead;
  const top = l.scene.y + l.scene.h + 8;
  const floor = down === "plates" ? Math.min(l.playerPlate.y, ...l.enemyPlates.map((p) => p.y)) - 8 : l.hand.y + l.hand.h;
  return { left: b.x, top, right: "auto", width: Math.min(360, b.w), maxHeight: Math.max(120, floor - top) } as const;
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
  const now = (move: PatternMove): boolean => i !== null && move.action === i.action;
  return (
    <Inspect title={(e.cast ?? e.name).toUpperCase()} wiki={wiki(`enemies/${wikiSlug(e.enemy)}.html`)} place={placeOf(m, "plates")}>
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
          {pattern.opener.map((mv, k) => (
            <span key={`o${k}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
              <MoveChips move={mv} now={now(mv)} m={m} ctx={ctx} />
              <Sym name="chevron" size={14} />
            </span>
          ))}
          <span className="display small">{pattern.then.kind === "cycle" ? "REPEATS" : "ONE OF"}</span>
          {pattern.then.moves.map((mv, k) => (
            <span key={`t${k}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
              {k > 0 && pattern.then.kind === "pick" && <span className="display small">/</span>}
              <MoveChips move={mv} now={now(mv)} m={m} ctx={ctx} />
              {pattern.then.kind === "cycle" && k < pattern.then.moves.length - 1 && <Sym name="chevron" size={14} />}
            </span>
          ))}
        </div>
      )}
    </Inspect>
  );
}

/**
 * A card at reading size. A temporary card says so here, with the word's definition, and not on the hand's face (screen
 * look 3, defect 6, 2026-12-05: "SKILL · TEMPORARY" put a sixth card's screen over the owner's 30 words).
 */
function CardPanel(props: { readonly face: CardFaceView; readonly m: EncounterModel; readonly temporary: boolean }) {
  const f = props.face;
  const c = props.m.layout.card;
  const words = keywordList(`${f.type === "habit" ? "Habit. " : ""}${props.temporary ? "Temporary. " : ""}${f.text}`);
  return (
    <Inspect title={`${f.name}${f.upgraded ? "+" : ""}`.toUpperCase()} wiki={wiki(`cards/${wikiSlug(f.card)}.html`)} place={placeOf(props.m, "hand")}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Card face={f} act={props.m.act} w={Math.round(c.w * 1.6)} h={Math.round(c.h * 1.6)} temporary={props.temporary} />
      </div>
      <div className="small" style={{ marginTop: 6 }}>
        SPENDS {f.symbols.length === 0 ? "nothing" : f.symbols.join(", ")}
      </div>
      <Definitions list={words} />
    </Inspect>
  );
}

export function EncounterInspect(props: { readonly m: EncounterModel; readonly target: InspectTarget }) {
  const store = useStore();
  const { m, target } = props;
  if (target.kind === "enemy") {
    const e = m.enc.enemies.find((x) => x.uid === target.uid);
    return e === undefined ? null : <EnemyPanel m={m} e={e} />;
  }
  if (target.kind === "card") {
    const f = m.faceOf(target.uid);
    if (f === null) return null;
    return <CardPanel face={f} m={m} temporary={fxOf(store).seen.temporary.has(target.uid)} />;
  }
  const s = stepsOf(m.enc.beats).find((x) => x.key === target.key) ?? (m.enc.optional?.key === target.key ? m.enc.optional : undefined);
  if (s === undefined) return null;
  const words = [keyword("On-fill"), m.enc.optional?.key === s.key ? keyword("Optional step") : null].filter((k): k is Keyword => k !== null);
  return (
    <Inspect title={s.name.toUpperCase()} wiki={wiki("mechanics/the-case.html")} place={placeOf(m, "hand")}>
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
