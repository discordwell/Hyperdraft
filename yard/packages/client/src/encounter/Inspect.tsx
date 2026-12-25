// The encounter's reference panels (SPEC §6.11), opened by a click: an enemy, a figure waiting for its wave, the Scene, a step.
// Nothing in them is needed for this turn. An enemy shows its statuses, its
// intent's numbers and its pattern (Pattern.tsx). A card's is its held
// explanation (shared/ui/TipLayer.tsx).

import type { EncounterView, EnemyId } from "@yard/core";
import type { InspectTarget } from "../shared/app/store.ts";
import { Inspect } from "../shared/ui/Inspect.tsx";
import type { CompiledTerm } from "../../../wiki/src/registry.ts";
import { Words } from "../shared/ui/Words.tsx";
import { TERMS, termPage } from "../shared/wiki/terms.ts";
import { pageOfStep } from "../shared/wiki/pages.ts";
import { openWiki } from "../shared/wiki/store.ts";
import { Emphasis } from "./emphasis.tsx";
import type { EncounterModel, Extra } from "./model.ts";
import { stepsOf } from "./beats.ts";
import { StatusRow } from "./PlateParts.tsx";
import { useStore } from "../shared/app/context.tsx";
import type { IntentContext } from "./chips.ts";
import { intentChips, nextTurnChips, halfStops, waitsInLine } from "./chips.ts";
import { IntentChip } from "./IntentChips.tsx";
import { PatternRow } from "./Pattern.tsx";
import { standerWords } from "./Standers.tsx";

/** The words a panel explains, each a way to its page. */
function Definitions(props: { readonly list: readonly string[] }) {
  const terms = props.list.map((id) => TERMS.byId.get(id)).filter((t): t is CompiledTerm => t !== undefined);
  if (terms.length === 0) return null;
  return (
    <div className="col" style={{ gap: 6, marginTop: 8 }} data-definitions="true">
      {terms.map((t) => (
        <div key={t.id} style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
          <button type="button" className="kw kw-link display" data-wiki-link={termPage(t.id)} onClick={() => openWiki(termPage(t.id))} style={{ fontSize: "var(--fs-md)" }}>
            {t.name}
          </button>{" "}
          <Words text={t.short} not={t.id} />
        </div>
      ))}
    </div>
  );
}

/** A phone's panel, in px: its least and its most width. */
const HELD = { least: 248, most: 320 } as const;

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
  // A phone's columns are 124 px wide at the least, and its panel's head holds two buttons a tap wide beside the name: it
  // is as wide as they need, over the detective if it must, never over a foe, and reaches down to the hand.
  // Regression (a reader with a phone, 2026-12-24): WIKI and the close mark lay on the name of whoever was held, and his
  // pattern was cut off at the panel's foot.
  if (l.phone === true) {
    const width = Math.max(HELD.least, Math.min(HELD.most, b.w));
    const left = b === behind ? b.x : Math.max(l.asides.behind.x, b.x + b.w - width);
    return { left, top, right: "auto", width, maxHeight: l.hand.y + (down === "hand" ? l.hand.h : -4) - top } as const;
  }
  const floor = down === "plates" ? Math.min(l.playerPlate.y, ...l.enemyPlates.map((p) => p.y)) - 8 : l.hand.y + l.hand.h;
  return { left: b.x, top, right: "auto", width: Math.min(360, b.w), maxHeight: Math.max(120, floor - top) } as const;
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
  const ctx: IntentContext = { actor: e.statuses, you: m.enc.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats), inLine: waitsInLine(m.enc, e.uid), half: halfStops(m.enc, e.uid) };
  const pattern = store.currentSession()?.pattern({ of: "enemy", uid: e.uid }) ?? null;
  return (
    <Inspect title={(e.cast ?? e.name).toUpperCase()} page={`e:${e.enemy}`} place={placeOf(m, "plates")}>
      {e.cast !== null && <div>{e.name}</div>}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        {e.untouchable !== true && (
          <span className="display" style={{ fontSize: "var(--fs-xl)" }}>
            {e.hp}/{e.maxHp}
          </span>
        )}
        <StatusRow statuses={e.statuses} u={u} room={null} reduced exposedFresh={e.exposedFresh} justIn={e.justIn} traits={e.traits ?? []} />
      </div>
      {i !== null && (
        <div data-inspect-now="true" style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          {/* Rule 54: one just in sits the coming enemy turn out; what he shows is the turn after's. */}
          <span className="display small">{e.justIn ? "NEXT TURN" : "NOW"}</span>
          {(e.justIn ? nextTurnChips(intentChips(i, ctx)) : intentChips(i, ctx)).map((c, k) => (
            <IntentChip key={k} chip={c} u={u * 0.85} m={m} reduced later={e.justIn} />
          ))}
        </div>
      )}
      {pattern !== null && (
        <div style={{ marginTop: 6 }}>
          <PatternRow pattern={pattern} now={i?.action ?? null} u={u} ctx={ctx} />
        </div>
      )}
    </Inspect>
  );
}

/**
 * A figure of a wave still to come (rule 184): who it is, that it is not in the fight yet, and its pattern as it would
 * show coming in now, with its wiki page (the owner's late notes, 2026-12-06, item 10).
 */
function WaitingPanel(props: { readonly m: EncounterModel; readonly e: Extra }) {
  const store = useStore();
  const { m, e } = props;
  const pattern = store.currentSession()?.pattern({ of: "waiting", enemy: e.id as EnemyId, cast: e.cast }) ?? null;
  const ctx: IntentContext = { actor: null, you: m.enc.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats) };
  return (
    <Inspect title={(e.cast ?? e.name).toUpperCase()} page={`e:${e.id}`} place={placeOf(m, "plates")}>
      {e.cast !== null && <div>{e.name}</div>}
      <div>
        <Words text={standerWords(e).line} />
      </div>
      {pattern !== null && (
        <div style={{ marginTop: 6 }}>
          <PatternRow pattern={pattern} now={null} u={Math.min(1, m.layout.u)} ctx={ctx} />
        </div>
      )}
    </Inspect>
  );
}

/** The Scene (rule 49): its move now and its pattern, with its case's wiki page, where the Scene's pattern is printed. */
function ScenePanel(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const { m } = props;
  const u = Math.min(1, m.layout.u);
  const { next } = m.enc.scene, i = m.enc.scene.intent ?? next ?? null;
  const ctx: IntentContext = { actor: null, you: m.enc.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats) };
  const pattern = store.currentSession()?.pattern({ of: "scene" }) ?? null;
  return (
    <Inspect title={m.enc.scene.name.toUpperCase()} page="t:scene" place={placeOf(m, "plates")}>
      {i !== null && (
        <div data-inspect-now="true" style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <span className="display small">{next !== undefined ? "NEXT TURN" : "NOW"}</span>
          {intentChips(i, ctx).map((c, k) => (
            <IntentChip key={k} chip={c} u={u * 0.85} m={m} reduced />
          ))}
        </div>
      )}
      {pattern !== null && (
        <div style={{ marginTop: 6 }}>
          <PatternRow pattern={pattern} now={i?.action ?? null} u={u} ctx={ctx} />
        </div>
      )}
    </Inspect>
  );
}

export function EncounterInspect(props: { readonly m: EncounterModel; readonly target: InspectTarget }) {
  const { m, target } = props;
  if (target.kind === "enemy") {
    const e = m.enc.enemies.find((x) => x.uid === target.uid);
    return e === undefined ? null : <EnemyPanel m={m} e={e} />;
  }
  if (target.kind === "waiting") {
    const e = m.extras.find((x) => x.kind === "waiting" && x.key === target.key);
    return e === undefined ? null : <WaitingPanel m={m} e={e} />;
  }
  if (target.kind === "scene") return <ScenePanel m={m} />;
  const s = stepsOf(m.enc.beats).find((x) => x.key === target.key) ?? (m.enc.optional?.key === target.key ? m.enc.optional : undefined);
  if (s === undefined) return null;
  return (
    <Inspect title={s.name.toUpperCase()} page={pageOfStep(m.enc.case.id, s.key)} place={placeOf(m, "hand")}>
      <div>
        <Words text={s.text} />
      </div>
      {s.onFill !== null && (
        <div style={{ marginTop: 6 }}>
          <Emphasis text={s.onFill} />
        </div>
      )}
      <Definitions list={[...(s.onFill === null ? [] : ["on-fill"]), ...(m.enc.optional?.key === s.key ? ["optional-step"] : [])]} />
    </Inspect>
  );
}
