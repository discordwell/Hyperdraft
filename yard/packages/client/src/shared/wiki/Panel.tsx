// The game's wiki inside the game (`[data-region=wiki]`), drawn over whatever is on screen: a panel at the right on a
// desk, a sheet over the box on a phone. A box on top that finds a page by its name as it is typed and answers a question
// as it is asked (ask.ts), then a page: what a term means, how it works, the questions it
// answers, what makes it and what reads it, cards drawn small, and the rules it rests on; a card's, a relic's, a foe's or
// a rule's page the same way. The page under it is inert while it is open (app/App.tsx) and stands as it was after.

import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { AskPage } from "../../../../wiki/src/registry.ts";
import { OTHER_WORDS } from "../../../../wiki/src/registry.ts";
import { useSnap } from "../app/context.tsx";
import { inputKind } from "../app/input.ts";
import { PHONE, useForm } from "../layout/phone.ts";
import { Art } from "../ui/Art.tsx";
import { Card } from "../ui/card/Card.tsx";
import { Words } from "../ui/Words.tsx";
import { showHeld } from "../../../../shell/src/wiki/pages.ts";
import { useSaid } from "./ask.ts";
import type { WikiPages } from "./pages.ts";
import { hasPage, pageAt, pagesNow, printedCard, subscribePages, wantPages } from "./pages.ts";
import { questionOf, wiki } from "./store.ts";

/** The panel's words. */
export const WIKI_WORDS = {
  title: "Rules",
  /** The box and its button. */
  ask: "Ask about a rule",
  askButton: "Ask",
  words: "Words",
  makes: "Makes it",
  reads: "Reads it",
  rests: "Rules",
  questions: "Questions",
  see: "See also",
  /** Under a question being typed that names no page. */
  asking: "Press Ask for an answer.",
  missing: "No page for that here.",
  /** Opens a page held back until its act. */
  showHeld: "Show it now",
} as const;

export function WikiLayer() {
  const state = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get);
  return state === null ? null : <WikiPanel stack={state.stack} />;
}

const HEAD: CSSProperties = { margin: "0 0 4px", fontSize: "var(--fs-lg)" };

function WikiPanel(props: { readonly stack: readonly (string | null)[] }) {
  const pages = useSyncExternalStore(subscribePages, pagesNow, pagesNow);
  const phone = useForm() === "phone";
  const [asked, setAsked] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const page = props.stack.at(-1) ?? null;
  const question = questionOf(page);
  useEffect(() => {
    wantPages();
    root.current?.focus();
    // Closed: the keyboard goes back where it was, once the page under the panel is live again.
    return () => {
      const o = wiki.takeOpener();
      if (o !== null) requestAnimationFrame(() => o.focus({ preventScroll: true }));
    };
  }, []);
  // A page opens at its top; and where the control that went there has left with the page it stood on, the panel keeps
  // the keyboard.
  useEffect(() => {
    setAsked(questionOf(page) ?? "");
    if (body.current !== null) body.current.scrollTop = 0;
    if (root.current !== null && !root.current.contains(document.activeElement)) root.current.focus();
  }, [page, props.stack.length]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      wiki.close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const tap = phone ? PHONE.tap : 32;
  const square: CSSProperties = { minWidth: tap, minHeight: tap, padding: 0, flex: "none" };
  const frame: CSSProperties = phone ? { inset: 0, padding: "4px 12px 0", borderRadius: 0 } : { top: 0, right: 0, bottom: 0, width: "min(460px, 100%)", padding: "12px 12px 0", borderLeft: "var(--stroke) solid var(--paper)" };
  return (
    <div data-region="wiki" style={{ position: "absolute", inset: 0, zIndex: "calc(var(--z-dialog) + 3)" }}>
      {/* The page under it, dimmed: a press there closes the panel and presses nothing. */}
      <div data-wiki-scrim="" aria-hidden="true" onClick={() => wiki.close()} style={{ position: "absolute", inset: 0, background: "var(--ground)", opacity: 0.55 }} />
      <div ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label={WIKI_WORDS.title} className="ink" style={{ position: "absolute", ...frame, display: "flex", flexDirection: "column", gap: phone ? 4 : 8, outline: "none" }}>
        <form
          data-wiki-ask=""
          className="row"
          style={{ alignItems: "center", gap: 8, flex: "none", flexWrap: "nowrap", margin: 0 }}
          onSubmit={(e) => {
            e.preventDefault();
            // A phone's own keyboard goes, so the answer is in sight (its presses read as the keys', so the form says it too).
            if (phone || inputKind() === "touch") root.current?.focus();
            if (asked.trim() !== question) wiki.ask(asked);
          }}
        >
          {props.stack.length > 1 && (
            <button type="button" data-wiki-back="" aria-label="Back" onClick={() => wiki.back()} style={square}>
              ‹
            </button>
          )}
          <input
            data-wiki-question=""
            type="text"
            value={asked}
            onChange={(e) => setAsked(e.currentTarget.value)}
            placeholder={WIKI_WORDS.ask}
            aria-label={WIKI_WORDS.ask}
            enterKeyHint="search"
            autoComplete="off"
            style={{ flex: 1, minWidth: 0, minHeight: tap, padding: "0 10px", fontFamily: "var(--font-body)", fontSize: 16, background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-hair) solid var(--paper)", borderRadius: "var(--radius)" }}
          />
          <button type="submit" style={{ minHeight: tap, padding: "0 12px", flex: "none" }}>
            {WIKI_WORDS.askButton.toUpperCase()}
          </button>
          <button type="button" data-wiki-close="" aria-label="Close" onClick={() => wiki.close()} style={square}>
            ✕
          </button>
        </form>
        <div ref={body} data-wiki-body="" style={{ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", touchAction: "pan-y", fontSize: "var(--fs-md)", lineHeight: "var(--lh-body)", paddingBottom: 16 }}>
          {asked.trim() !== (question ?? "") && asked.trim() !== "" ? <Named asked={asked} pages={pages} tap={tap} /> : question !== null ? <AnswerView q={question} pages={pages} tap={tap} /> : page === null ? <WordsIndex pages={pages} tap={tap} /> : <PageView id={page} pages={pages} tap={tap} />}
        </div>
      </div>
    </div>
  );
}

/** The pages a search names: by title, or by a word a player brings for one, those that start with it first. */
export function pagesNamed(asked: string, pages: WikiPages): readonly AskPage[] {
  const q = asked.trim().toLowerCase();
  if (q === "") return [];
  const rank = (p: AskPage): number => {
    const t = p.title.toLowerCase();
    if (t === q) return 0;
    if (t.startsWith(q)) return 1;
    if (t.split(/[\s-]+/).some((w) => w.startsWith(q))) return 2;
    return (p.asks ?? []).some((a) => a.toLowerCase().startsWith(q)) ? 3 : 4;
  };
  return [...pages.byId.values()]
    .map((p) => ({ p, at: rank(p) }))
    .filter((x) => x.at < 4)
    .sort((a, b) => a.at - b.at)
    .slice(0, 24)
    .map((x) => x.p);
}

/** What each kind of page is, beside its title in a search: a rule and a term may share one. */
const KIND: Readonly<Record<AskPage["kind"], string>> = { term: "", card: "card", trophy: "relic", foe: "enemy", rule: "rule" };

/** A row that opens a page: its title, and what it means or what it is. */
function Row(props: { readonly page: AskPage; readonly tap: number }) {
  const { page: p } = props;
  return (
    <button type="button" data-wiki-link={p.id} onClick={() => wiki.open(p.id)} style={{ minHeight: props.tap, padding: "5px 8px", textAlign: "left", textTransform: "none", letterSpacing: 0, fontFamily: "var(--font-body)", fontSize: "var(--fs-md)", lineHeight: 1.3 }}>
      <b>{p.title}</b> <span style={{ opacity: 0.85 }}>{p.short ?? KIND[p.kind]}</span>
    </button>
  );
}

function Rows(props: { readonly pages: readonly AskPage[]; readonly tap: number }) {
  return (
    <div className="col" style={{ gap: 4 }}>
      {props.pages.map((p) => (
        <Row key={p.id} page={p} tap={props.tap} />
      ))}
    </div>
  );
}

function Named(props: { readonly asked: string; readonly pages: WikiPages; readonly tap: number }) {
  const found = pagesNamed(props.asked, props.pages);
  return <section data-wiki-page="search">{found.length === 0 ? <p style={{ margin: 0 }}>{WIKI_WORDS.asking}</p> : <Rows pages={found} tap={props.tap} />}</section>;
}

/** The answer to a question, and the pages it rests on. It can hold what the player typed: text, never markup. */
export function AnswerView(props: { readonly q: string; readonly pages: WikiPages; readonly tap: number }) {
  const said = useSaid(props.q, props.pages);
  const { held } = said;
  return (
    <section data-wiki-answer="" data-from={said.from} aria-live="polite">
      {said.head !== null && (
        <h2 data-wiki-meaning="" style={{ margin: "0 0 4px", fontSize: "var(--fs-xl)" }}>
          {said.head}
        </h2>
      )}
      {said.answer.split("\n").map((l, i) => (
        <p key={i} style={{ margin: "0 0 6px" }}>
          <Words text={l} way="link" />
        </p>
      ))}
      {held !== null && (
        <button type="button" data-wiki-held={held} onClick={() => (showHeld(held), wiki.open(held))} style={{ minHeight: props.tap, padding: "2px 12px" }}>
          {WIKI_WORDS.showHeld.toUpperCase()}
        </button>
      )}
      <Links heading={WIKI_WORDS.see} ids={said.pages} pages={props.pages} tap={props.tap} />
    </section>
  );
}

/** The game's words, each a way to its page: the panel opened from its Rules control. */
export function WordsIndex(props: { readonly pages: WikiPages; readonly tap: number }) {
  const words = [...props.pages.byId.values()].filter((p) => p.kind === "term").sort((a, b) => a.title.localeCompare(b.title));
  return (
    <section data-wiki-page="index">
      <h3 style={HEAD}>{WIKI_WORDS.words}</h3>
      <Rows pages={words} tap={props.tap} />
    </section>
  );
}

/** The size a card is drawn at among what makes or reads a term: the smallest whose words all fit (Card.tsx). */
const SMALL = { w: 120, h: 180 } as const;

function CardButton(props: { readonly id: string }) {
  const act = useSnap().obs?.run.act ?? 1;
  const face = printedCard(props.id.slice(2));
  if (face === null) return null;
  return (
    <button type="button" data-wiki-link={props.id} aria-label={face.name} onClick={() => wiki.open(props.id)} style={{ padding: 0, minHeight: 0, minWidth: 0, background: "none", border: "none", textTransform: "none", letterSpacing: 0, fontFamily: "var(--font-body)" }}>
      <Card face={face} act={act} w={SMALL.w} h={SMALL.h} tip={false} />
    </button>
  );
}

/** Ways to other pages: cards drawn small, relics with their picture, everything else by its title. */
function Links(props: { readonly heading: string; readonly ids: readonly string[]; readonly pages: WikiPages; readonly tap: number }) {
  const act = useSnap().obs?.run.act ?? 1;
  const ids = [...new Set(props.ids)].filter(hasPage);
  if (ids.length === 0) return null;
  const cards = ids.filter((id) => id.startsWith("c:"));
  return (
    <section style={{ marginTop: 14 }}>
      <h3 style={HEAD}>{props.heading}</h3>
      <div className="row" style={{ gap: 6 }}>
        {cards.map((id) => (
          <CardButton key={id} id={id} />
        ))}
        {ids
          .filter((id) => !id.startsWith("c:"))
          .map((id) => (
            <button key={id} type="button" data-wiki-link={id} onClick={() => wiki.open(id)} style={{ minHeight: props.tap, padding: "2px 10px", display: "inline-flex", alignItems: "center", gap: 6, textTransform: "none", letterSpacing: 0, fontFamily: "var(--font-body)", fontSize: "var(--fs-md)" }}>
              {id.startsWith("r:") && (
                <span style={{ width: 24, height: 24, flex: "none" }}>
                  <Art assetKey={`relic/${id.slice(2)}`} act={act} fit="contain" />
                </span>
              )}
              {pageAt(id, props.pages)?.title}
            </button>
          ))}
      </div>
    </section>
  );
}

/** The faces a card's page shows: as it is printed, and upgraded with what changes marked on it. */
function CardPicture(props: { readonly id: string }) {
  const act = useSnap().obs?.run.act ?? 1;
  const face = printedCard(props.id);
  if (face === null) return null;
  const up = face.upgrade === null ? null : { ...face, upgraded: true, cost: face.upgrade.to.cost, text: face.upgrade.to.text, symbols: face.upgrade.to.symbols ?? face.symbols, upgrade: null };
  return (
    <div data-wiki-faces="" className="row" style={{ gap: 10, margin: "4px 0 10px" }}>
      <Card face={face} act={act} w={152} h={212} tip={false} />
      {up !== null && <Card face={up} was={face} act={act} w={152} h={212} tip={false} />}
    </div>
  );
}

function Picture(props: { readonly page: AskPage }) {
  const act = useSnap().obs?.run.act ?? 1;
  const { id, kind } = props.page;
  const of = id.slice(2);
  if (kind === "card") return <CardPicture id={of} />;
  if (kind !== "foe" && kind !== "trophy") return null;
  return (
    <div style={{ width: 120, height: 120, float: "right", margin: "0 0 8px 12px" }}>
      <Art assetKey={kind === "foe" ? `char/${of}/idle` : `relic/${of}`} act={act} fit="contain" />
    </div>
  );
}

/** A page's lines that its own sections draw: what makes it, what reads it, and the words a player brings for it. */
const LISTED = /^(Makes it: |Made by the rules? |Reads it: )/;

export function PageView(props: { readonly id: string; readonly pages: WikiPages; readonly tap: number }) {
  const p = pageAt(props.id, props.pages);
  if (p === null)
    return (
      <section data-wiki-page={props.id}>
        <p>{WIKI_WORDS.missing}</p>
      </section>
    );
  const own = p.kind === "term" ? p.id.slice(2) : undefined;
  const makes = p.makes ?? [];
  const reads = p.reads ?? [];
  const lines = p.text.split("\n").filter((l) => l.trim() !== "" && l !== p.short && !l.startsWith(OTHER_WORDS) && !(p.kind === "term" && LISTED.test(l)));
  const rest = p.links.filter((id) => !makes.includes(id) && !reads.includes(id));
  const questions = p.questions ?? [];
  return (
    <article data-wiki-page={p.id} data-wiki-kind={p.kind}>
      <h2 style={{ margin: "0 0 4px", fontSize: "var(--fs-xl)" }}>{p.title}</h2>
      <Picture page={p} />
      {p.short !== undefined && (
        <p data-wiki-short="" style={{ margin: "0 0 8px", fontWeight: 700 }}>
          <Words text={p.short} not={own} way="link" />
        </p>
      )}
      {lines.map((l, i) => (
        <p key={i} style={{ margin: "0 0 6px" }}>
          <Words text={l} not={own} way="link" />
        </p>
      ))}
      {questions.length > 0 && (
        <section data-wiki-questions="" style={{ marginTop: 14 }}>
          <h3 style={HEAD}>{WIKI_WORDS.questions}</h3>
          {questions.map((x) => (
            <p key={x.id} style={{ margin: "0 0 8px" }}>
              <b>{x.q}</b>
              <br />
              <Words text={x.a} not={own} way="link" />
            </p>
          ))}
        </section>
      )}
      {p.kind === "term" && <Links heading={WIKI_WORDS.makes} ids={makes} pages={props.pages} tap={props.tap} />}
      {p.kind === "term" && <Links heading={WIKI_WORDS.reads} ids={reads} pages={props.pages} tap={props.tap} />}
      <Links heading={WIKI_WORDS.rests} ids={rest.filter((id) => id.startsWith("u:"))} pages={props.pages} tap={props.tap} />
      {p.kind !== "term" && <Links heading={WIKI_WORDS.see} ids={rest.filter((id) => !id.startsWith("u:"))} pages={props.pages} tap={props.tap} />}
    </article>
  );
}
