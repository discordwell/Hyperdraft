// The drawers (SPEC §7.10, §6.11): deck, relics, casebook, log, the piles, and
// the key help. Each lists public data only; the draw pile shows the window in
// order, then the other unseen cards sorted by name under ORDER UNKNOWN.

import type { ReactNode } from "react";
import { Fragment, useEffect, useRef, useState } from "react";
import type { CardSymbol, CardType, CardView, LeadView, RunView } from "@yard/core";
import { TURN_RULE } from "@yard/protocol";
import type { Told } from "@yard/content-noir";
import { noirStory, witnessOf } from "@yard/content-noir";
import type { DrawerKind } from "../../shared/app/store.ts";
import { inCasebook, known, plainLine } from "../../shared/ui/flags.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { usePace } from "../../shared/app/pace.ts";
import { useFrameNow } from "../../shared/layout/phone.ts";
import { phoneTextFloor } from "../../shared/layout/run-phone.ts";
import { Drawer, DrawerIs } from "../../shared/ui/Drawer.tsx";
import { ScaledCard } from "../../shared/ui/card/Card.tsx";
import { Portrait } from "../../shared/ui/Face.tsx";
import { RelicTile } from "../../shared/ui/RelicTile.tsx";
import type { Listed } from "../CardRoom.tsx";
import { CardRoom, LIST_K, Many, once } from "../CardRoom.tsx";
import { Settings } from "../Settings.tsx";
import { Credits } from "../Credits.tsx";
import { SYMBOL_ORDER } from "../parts.tsx";
import { Face, SpeakerFace, StoryLines, useHold } from "../hub/parts.tsx";
import { useCardWords } from "../LeadCard.tsx";
import { FoundInRun } from "../FoundList.tsx";
import { Words } from "../../shared/ui/Words.tsx";

type Sort = "symbol" | "type" | "cost";

const TYPE_ORDER: readonly CardType[] = ["attack", "skill", "habit", "junk"];

function rank<T>(order: readonly T[], v: T | undefined): number {
  const i = v === undefined ? -1 : order.indexOf(v);
  return i < 0 ? order.length : i;
}

/** The deck in the chosen order, ties by name then upgrade. Symbol sorts by the first printed symbol, in rule order. */
export function sortedDeck(cards: readonly CardView[], by: Sort): CardView[] {
  const key = (c: CardView): number =>
    by === "type" ? rank(TYPE_ORDER, c.type) : by === "cost" ? (c.cost ?? 99) : rank<CardSymbol>(SYMBOL_ORDER, c.symbols[0]);
  return [...cards].sort((a, b) => key(a) - key(b) || a.name.localeCompare(b.name) || Number(a.upgraded) - Number(b.upgraded) || a.uid - b.uid);
}

/** Cards of a drawer, equal ones once; `each`, where their order is told, every one by itself. */
const listed = (cards: readonly CardView[], each = false): readonly Listed<CardView>[] => (each ? cards.map((c) => [c] as const) : once(cards, (c) => c)).map((all) => ({ id: String(all[0]!.uid), now: all[0]!, n: all.length }));

/** The cards themselves, as the hand draws them, at a size their words are read at. */
function Faces(props: { readonly cards: readonly Listed<CardView>[]; readonly act: number }) {
  const phone = useFrameNow()?.form === "phone";
  const k = phone ? 1 : LIST_K;
  return (
    <div className="drawer-cards" style={{ ["--face-k" as string]: k }}>
      {props.cards.map((c) => (
        <div key={c.id} data-card-uid={c.now.uid} data-listed={c.id} style={{ position: "relative" }}>
          <ScaledCard face={c.now} act={props.act} textFloor={phone ? phoneTextFloor(k) : undefined} />
          <Many n={c.n} />
        </div>
      ))}
    </div>
  );
}

/** A drawer of cards, with the one pointed at large beside them. */
function CardDrawer(props: { readonly title: string; readonly kind: string; readonly act: number; readonly head?: ReactNode; /** Its cards, each stretch of them under its heading, where it has one. */ readonly parts: readonly { readonly head?: string; readonly cards: readonly Listed<CardView>[] }[] }) {
  return (
    <Drawer title={props.title} kind={props.kind} cards>
      <CardRoom cards={props.parts.flatMap((p) => p.cards)} act={props.act}>
        {props.head}
        {props.parts.map((p, i) => (
          <Fragment key={i}>
            {p.head !== undefined && <h3>{p.head}</h3>}
            <Faces cards={p.cards} act={props.act} />
          </Fragment>
        ))}
      </CardRoom>
    </Drawer>
  );
}

/** How long a drawer takes over the page, and back off it, in ms at Normal (shared/theme/css.ts `.drawer`). */
const COMES = 200;
const GOES = 130;

/** The drawer that is open, and for a moment the one it came over, or the one just put away on its way back. */
export function Drawers(props: { readonly kind: DrawerKind | null }) {
  const pace = usePace();
  const [now, setNow] = useState<{ readonly top: DrawerKind | null; readonly was: DrawerKind | null }>({ top: props.kind, was: null });
  const seen = now.top === props.kind ? now : { top: props.kind, was: pace === 0 ? null : now.top };
  if (seen !== now) setNow(seen);
  useHold(seen.was === null ? null : (seen.top === null ? GOES : COMES) * pace, () => setNow((n) => ({ ...n, was: null })), seen);
  return (
    <>
      {seen.was !== null && (
        <DrawerIs.Provider key={seen.was} value={seen.top === null ? "going" : "under"}>
          <DrawerOf kind={seen.was} />
        </DrawerIs.Provider>
      )}
      {seen.top !== null && (
        <DrawerIs.Provider key={seen.top} value="open">
          <DrawerOf kind={seen.top} />
        </DrawerIs.Provider>
      )}
    </>
  );
}

function DrawerOf(props: { readonly kind: DrawerKind }) {
  const store = useStore();
  const snap = useSnap();
  const [sort, setSort] = useState<Sort>("type");
  const obs = snap.obs;
  if (props.kind === "settings") return <Settings />;
  if (props.kind === "credits") return <Credits />;
  if (props.kind === "help") return <Help />;
  if (obs === null) return null;
  const act = obs.run.act;
  const teller = witnessOf(obs.run.tuning?.name);
  const enc = snap.encounter;
  switch (props.kind) {
    case "deck":
      return (
        <CardDrawer
          title={`DECK ${obs.run.deck.length}`}
          kind="deck"
          act={act}
          head={
            <div className="row" role="radiogroup" aria-label="Sort by" style={{ gap: 6, alignItems: "center", marginBottom: 10 }}>
              <span className="kicker">SORT BY</span>
              {(["symbol", "type", "cost"] as const).map((s) => (
                <button type="button" key={s} role="radio" aria-checked={sort === s} data-selected={sort === s ? "true" : undefined} onClick={() => setSort(s)} style={{ fontSize: "var(--fs-md)" }}>
                  {s}
                </button>
              ))}
            </div>
          }
          parts={[{ cards: listed(sortedDeck(obs.run.deck, sort)) }]}
        />
      );
    case "relics":
      return (
        <Drawer title={`RELICS ${obs.run.relics.length}`} kind="relics">
          <div className="col" style={{ gap: 8 }}>
            {teller !== null && (
              <div className="relic paper" data-teller={teller.id} style={{ display: "flex", gap: 8, padding: 8, border: "var(--stroke) solid var(--spot)", maxWidth: 320 }}>
                <div style={{ width: 64, height: 64, flex: "none", border: "var(--stroke-hair) solid var(--ink)", overflow: "hidden" }}>
                  <Portrait art={teller.face} act={act} />
                </div>
                <div className="col" style={{ gap: 2 }}>
                  <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
                    {teller.name}
                  </span>
                  <span data-words="rules" style={{ fontSize: "var(--fs-md)" }}>
                    <Words text={obs.run.tuning?.deal ?? ""} />
                  </span>
                </div>
              </div>
            )}
            {obs.run.relics.length === 0 ? teller === null && (
              <p className="serif">
                <Words text="No relics yet. A case can pay one, and the shop sells them." />
              </p>
            ) : obs.run.relics.map((r) => <RelicTile key={r.relic} relic={r.relic} name={r.name} text={r.text} act={act} />)}
          </div>
        </Drawer>
      );
    case "casebook":
      return (
        <Drawer title={`CASEBOOK ${inCasebook(store.game.content, obs.run) || ""}`} kind="casebook" wide>
          {/* On its left page what he learned, on its right what happened. */}
          <div className="casebook-pages" style={{ display: "flex", gap: 36, alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
          {/* The open leads, each as its card says it (BUILD-WORDS W5: the same speech, never a longer one). */}
          {obs.screen.view === "board" && obs.screen.leads.length > 0 && (
            <div className="col" data-casebook-leads="true" style={{ gap: 12, marginBottom: 18 }}>
              {obs.screen.leads.map((l) => (
                <CasebookLead key={l.lead} lead={l} act={act} />
              ))}
            </div>
          )}
          {obs.run.promises !== undefined && (
            <div className="col" data-casebook-promises="true" style={{ gap: 12, marginBottom: 18 }}>
              {obs.run.promises.map((p, i) => (
                <Promised key={i} promise={p} act={act} />
              ))}
            </div>
          )}
          {known(store.game.content, obs.run).length === 0 ? obs.run.promises === undefined && (
            <p className="serif">
              <Words text="Nothing yet. When you learn something that changes a later case, it goes here." />
            </p>
          ) : (
            // Room for a number of two figures: a long run's casebook goes past nine.
            <ol className="type" style={{ margin: 0, paddingLeft: "2.4em", display: "flex", flexDirection: "column", gap: 10, fontSize: "var(--fs-md)", lineHeight: 1.45 }}>
              {[...known(store.game.content, obs.run)].reverse().map((f) => (
                <li key={f} data-flag={f}>
                  {obs.run.flagMeanings[f] ?? f}
                </li>
              ))}
            </ol>
          )}
          <FoundInRun journal={snap.journal} />
          </div>
          {snap.journal.length > 0 && (
            <div data-casebook-log="true" style={{ flex: "1.3 1 0", minWidth: 0 }}>
              <LogLines />
            </div>
          )}
          </div>
        </Drawer>
      );
    case "log":
      return <Log />;
    case "notebook":
      return <Notebook act={act} />;
    case "window":
    case "draw": {
      if (enc === null) return null;
      const shown = new Set<number>([...enc.hand, ...enc.window, ...enc.discard, ...enc.exhausted, ...enc.habits].map((c) => c.uid));
      const unseen = obs.run.deck.filter((c) => !shown.has(c.uid)).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      return (
        <CardDrawer
          title={`DRAW ${enc.window.length + enc.unseenCount}`}
          kind="draw"
          act={act}
          parts={[
            { head: "WINDOW", cards: listed(enc.window, true) },
            { head: "ORDER UNKNOWN", cards: listed(unseen) },
          ]}
        />
      );
    }
    case "discard":
      return enc === null ? null : (
        <CardDrawer title={`DISCARD ${enc.discard.length}`} kind="discard" act={act} parts={[{ cards: listed(enc.discard) }]} />
      );
    case "exhausted":
      return enc === null ? null : (
        <CardDrawer title={`EXHAUSTED ${enc.exhausted.length}`} kind="exhausted" act={act} parts={[{ cards: listed(enc.exhausted) }]} />
      );
  }
}

/** A line of the log that is the story's: somebody's speech, or what the casebook writes. */
const SAID = /“|^In the casebook: /;

/**
 * The log (SPEC §7.10): the journal's narration, the last 200 lines, newest at the bottom, opened at the bottom. A turn
 * starts at a rule, with no number (screen look 1, defect 8; the owner: "I don't want a timer"). A cutscene's picture with
 * no words (the ending's ledger, its last image) leaves no empty line.
 */
function Log() {
  return (
    <Drawer title="LOG" kind="log">
      <LogLines />
    </Drawer>
  );
}

function LogLines() {
  const snap = useSnap();
  const meanings = snap.obs?.run.flagMeanings ?? {};
  const end = useRef<HTMLDivElement>(null);
  const lines = snap.journal.flatMap((j, i) => [{ k: `${i}`, head: true, text: `DAY ${j.day} · ${j.said ?? j.name}` }, ...j.lines.map((l, n) => ({ k: `${i}.${n}`, head: false, text: plainLine(l, meanings) })).filter((l) => l.text !== "")]).slice(-200);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [lines.length]);
  return (
      <div className="type" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.45 }}>
        {lines.map((l) =>
          l.head ? (
            <div key={l.k} className="display" style={{ marginTop: 8, fontSize: "var(--fs-md)" }}>
              {l.text}
            </div>
          ) : l.text === TURN_RULE ? (
            <hr key={l.k} data-log-turn="true" aria-label="A new turn" style={{ border: "none", borderTop: "var(--stroke-hair) solid currentColor", opacity: 0.5, margin: "6px 0" }} />
          ) : (
            <div key={l.k}>{SAID.test(l.text) ? l.text : <Words text={l.text} />}</div>
          ),
        )}
        <div ref={end} />
      </div>
  );
}

/**
 * The notebook (office-and-city.md §2, §9.2): the story told so far, to read again (hub look, defect 4: a passage
 * dismissed was gone). Each day the journal kept a telling for: its close scene (who spoke, the how, and under a rule
 * the what handed on) and the passages that reached the office, oldest first, opened at the newest.
 */
/** An open lead in the Casebook: its title, and its card's one speech beside the face that says it (VOICE rule 1). */
function CasebookLead(props: { readonly lead: LeadView; readonly act: number }) {
  const words = useCardWords(props.lead.lead);
  return (
    <div data-casebook-lead={props.lead.lead} className="col" style={{ gap: 4 }}>
      <h3 style={{ fontSize: "var(--fs-lg)" }}>{props.lead.title}</h3>
      {words.says.length > 0 && (
        <div className="row" style={{ gap: 10, alignItems: "flex-start", flexWrap: "nowrap" }}>
          {words.corner !== null && <SpeakerFace speaker={words.corner} act={props.act} className="face notebook-face" />}
          <p className="type" style={{ margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.45 }}>
            {words.says.join(" ")}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Somebody's promise: who made it, what you answered, what he said would come of it, and whether it has. Kept in the
 * Casebook after it is kept (a player's log, 2026-12-22: 60 gold to Rosa on day 3, and nothing said so afterwards).
 */
function Promised(props: { readonly promise: NonNullable<RunView["promises"]>[number]; readonly act: number }) {
  const { name, by, label, says, open, came } = props.promise;
  return (
    <div data-promise={open ? "open" : "kept"} className="row" style={{ gap: 10, alignItems: "flex-start", flexWrap: "nowrap" }}>
      <Face art={by} act={props.act} className="face notebook-face" />
      <div className="col" style={{ gap: 4, flex: 1, opacity: open ? 1 : 0.75 }}>
        <h3 style={{ fontSize: "var(--fs-lg)" }}>
          {name} · {open ? "OPEN" : "KEPT"}
        </h3>
        <p className="type" style={{ margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.45 }}>
          {/[.!?]"?$/.test(label) ? label : `${label}.`} {says}
        </p>
        {came.map((c) => (
          <p key={`${c.act}-${c.day}`} className="type" data-promise-came={`${c.act}-${c.day}`} style={{ margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.45 }}>
            Act {c.act}, day {c.day}: {[c.pays === "" ? "" : `you paid ${c.pays}`, c.gets].filter((x) => x !== "").join(", and ")}.
          </p>
        ))}
      </div>
    </div>
  );
}

function Notebook(props: { readonly act: number }) {
  const snap = useSnap();
  const end = useRef<HTMLDivElement>(null);
  // A passage with no words (an arrival in the office, a day off's close: pictures since BUILD-WORDS W4) has nothing to read again.
  const passagesOf = (t: Told) => [...(t.scene === null ? [] : [t.scene]), ...t.office].filter((p) => p.lines.length > 0);
  const days = snap.journal.flatMap((j, i) => (j.told === undefined ? [] : [{ k: i, act: j.act, day: j.day, passages: passagesOf(j.told) }]));
  // A run resumed from a save before the journal kept its tellings: today's, rebuilt from the state, still reads.
  const last = snap.journal.findLast((j) => j.told !== undefined)?.told;
  if (snap.told !== null && snap.told !== last && snap.obs !== null) days.push({ k: -1, act: snap.obs.run.act, day: snap.obs.run.day, passages: passagesOf(snap.told) });
  const shown = days.filter((d) => d.passages.length > 0);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [shown.length]);
  // The run's premise, as Ida and Augie said it in the intro's panels, heads the notebook on every run: the words build's
  // cold look (2026-12-09) caught one panel of four on their timer, and nothing showed them again.
  const intro = noirStory.intro.flatMap((p) => [...(p.by !== undefined && p.line !== undefined ? [{ speaker: p.by, line: p.line }] : []), ...(p.then === undefined ? [] : [{ speaker: p.then.by, line: p.then.line }])]);
  return (
    <Drawer title="NOTEBOOK" kind="notebook">
      <section data-notebook-intro="true" className="col" style={{ gap: 10 }}>
        {intro.map((l, n) => (
          <div key={n} className="row" style={{ gap: 10, alignItems: "flex-start", flexWrap: "nowrap" }}>
            <SpeakerFace speaker={l.speaker} act={props.act} className="face notebook-face" />
            <div className="serif" data-words="story" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.45, textTransform: "none", letterSpacing: "normal" }}>
              <StoryLines lines={[l.line]} />
            </div>
          </div>
        ))}
      </section>
      {shown.map((d) => (
        <section key={d.k} data-notebook-day={`${d.act}.${d.day}`} className="col" style={{ gap: 10, marginTop: 10 }}>
          <div className="display" style={{ fontSize: "var(--fs-md)" }}>
            ACT {d.act} · DAY {d.day}
          </div>
          {d.passages.map((p, n) => (
            <div key={n} className="row" data-notebook-passage={p.where} style={{ gap: 10, alignItems: "flex-start", flexWrap: "nowrap" }}>
              <SpeakerFace speaker={p.speaker} act={props.act} className="face notebook-face" />
              <div className="serif" data-words="story" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.45, textTransform: "none", letterSpacing: "normal" }}>
                <StoryLines lines={p.lines} />
              </div>
            </div>
          ))}
        </section>
      ))}
      <div ref={end} />
    </Drawer>
  );
}

const KEYS: readonly (readonly [string, string])[] = [
  ["1 to 9, 0", "select hand card 1 to 10"],
  ["P or Enter", "play the selected card, or aim it"],
  ["1 to 6 while aiming", "pick that enemy"],
  ["S", "stage or unstage the selected card"],
  ["O", "take symbols first"],
  ["E", "end the turn"],
  ["Z", "undo"],
  ["U", "read the card you are on, with its upgrade"],
  ["Shift+F10", "hold the words of what you are on; Tab goes into them, Esc closes them"],
  ["N", "names: print each symbol's name under it, or stop (also in the menu)"],
  ["Space", "skip a replay; again to jump to its end"],
  ["Esc", "cancel, close a panel, or jump to a replay's end"],
  ["D X K C L", "draw pile, discard, deck, casebook, log"],
  ["Between cases: M F N", "the map, the case file, the notebook"],
  ["Board: 1 to 6, Enter", "focus a lead's FOLLOW, then press it; Left or Right moves between them"],
  ["R S F", "rest, study, the shop"],
  ["Reward: 1 to 3, Enter; N", "take a card or relic; skip"],
  ["Study: 1 to 9, Enter", "focus a card, pick it up; Enter again upgrades it"],
];

function Help() {
  return (
    <Drawer title="KEYS" kind="help">
      <table style={{ borderCollapse: "collapse" }}>
        <tbody>
          {KEYS.map(([k, v]) => (
            <tr key={k} style={{ borderBottom: "var(--stroke-hair) dashed currentColor" }}>
              <td className="display" style={{ padding: "6px 10px 6px 0", verticalAlign: "top" }}>
                {k}
              </td>
              <td className="serif" style={{ padding: "6px 0" }}>
                <Words text={v} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Drawer>
  );
}
