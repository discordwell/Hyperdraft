// The game's wiki inside the game (the YARD kit's design 2.3): `[data-region=wiki]`, drawn over whatever is on screen,
// a panel at the right on a desk and a sheet over the box on a phone. An ask box on top (where the wiki file stands
// beside the page), then the page: a term's name, short, page, what makes it and what reads it (cards drawn small as the
// game draws them, each opening its own page) and the rules it rests on; a card's, a trophy's, a foe's or a rule's
// words and links. Where the build wrote the page a run is planned from (packages/wiki/src/plan/), a control over every
// page leads to it, drawn wide. A way back and a close mark. Opening it changes no game state (wiki/store.ts); the page under it is
// inert while it is open (app/App.tsx), and Escape closes it.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { AskFile, AskPage, Question } from "../../../wiki/src/registry.ts";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { Art } from "../ui/Art.tsx";
import { foeFrame, paintedOf, useFoePicture } from "../ui/Foe.tsx";
import { Card, FACE_ASPECT, NARROW_UNDER } from "../ui/card/Card.tsx";
import { Words } from "../ui/Words.tsx";
import type { ModelAnswer } from "./ask.ts";
import { askFile, askModel, cutQuestion, hostedPage } from "./ask.ts";
import type { Answered } from "./questions.ts";
import { questionsLike } from "./questions.ts";
import type { Answer } from "./search.ts";
import { answerLinks, answerLocal, termPages } from "./search.ts";
import { PLAN_PAGE, wiki } from "./store.ts";
import { useTerms } from "./terms.ts";

/** The panel's words (brand.md: few, said aloud). */
export const WIKI_WORDS = {
  title: "Rules",
  ask: "Ask about a rule",
  askButton: "Ask",
  words: "Words",
  makes: "Makes it",
  reads: "Reads it",
  rests: "Rests on",
  questions: "Questions",
  like: "Questions like yours",
  see: "See",
  missing: "No page for that here.",
  why: "Why not?",
  plan: "Plan a run",
} as const;

/**
 * An answer drawn: where it came from (the wiki's own search, the site's model, the rules' reason), and for a refused
 * action's Why the engine's own reason, which stays above the model's answer.
 */
export type Drawn = Answer & { readonly from: "wiki" | "model" | "rules"; readonly seq: number; readonly reason?: string };

/**
 * The site's model's answer as drawn, in place of the wiki's own: a Why's keeps the engine's reason beside it (the ask
 * endpoint's contract: the engine's own reason is shown beside a why answer).
 * Regression (shell-wiki verify, round 2): the model's answer to a Why replaced the engine's reason whole.
 */
export function modelDrawn(m: ModelAnswer, seq: number, reason: string | null): Drawn {
  return { answer: m.answer, pages: m.pages, from: "model", seq, ...(reason === null ? {} : { reason }) };
}

const PANEL_Z = "calc(var(--z-dialog) + 5)";

export function WikiLayer() {
  const state = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get);
  if (state === null) return null;
  return <WikiPanel />;
}

function WikiPanel() {
  const state = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get)!;
  const store = useStore();
  const snap = useSnap();
  const terms = useTerms();
  const phone = useForm() === "phone";
  const given = store.game.words.terms;
  const [file, setFile] = useState<AskFile | null | undefined>(undefined);
  const [answer, setAnswer] = useState<Drawn | null>(null);
  // The game's own questions nearest to the one asked: they stay under whatever answers it, and under the answer of one chosen.
  const [like, setLike] = useState<readonly Answered[]>([]);
  const seq = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    void askFile().then((f) => live && setFile(f));
    root.current?.focus();
    return () => {
      live = false;
      wiki.focusBack();
    };
  }, []);
  const pages: readonly AskPage[] = useMemo(() => file?.pages ?? (given === undefined ? [] : termPages(given)), [file, given]);
  const byId = useMemo(() => new Map(pages.map((p) => [p.id, p])), [pages]);
  const page = state.stack.at(-1) ?? null;
  // A new page starts at its top. (A block, not an arrow's value: a browser's scrollTo may return a promise, which React
  // would take for the effect's cleanup and call.)
  useEffect(() => {
    const b = body.current;
    if (b !== null) b.scrollTop = 0;
    // The control that went there may be gone with the page it stood on (the way back, on the first page): the panel
    // keeps the keyboard's focus.
    const at = document.activeElement;
    if (root.current !== null && (at === null || !root.current.contains(at))) root.current.focus();
  }, [page, state.stack.length]);
  // Escape closes it, wherever the focus is (the game's keys are held while it is open: app/App.tsx).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      wiki.close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ask = (q: string, kind: "ask" | "why" = "ask") => {
    const question = cutQuestion(q);
    if (!/[\p{L}\p{N}]/u.test(question)) return;
    const n = ++seq.current;
    const reason = kind === "why" && state.why !== null ? state.why.reason : null;
    const local: Answer = reason !== null ? { answer: reason, pages: [] } : answerLocal(question, file ?? null, terms, given);
    setAnswer({ ...local, from: reason !== null ? "rules" : "wiki", seq: n });
    setLike(kind === "why" ? [] : questionsLike(question, pages, terms));
    // What a term is, and nothing more, is its own page's to say, and so is the answer to a question of the game's own:
    // the model is not asked (search.ts `meaningAsked`, questions.ts `questionAsked`).
    if (!hostedPage() || local.term !== undefined || local.asked !== undefined) return;
    const why = reason !== null && state.why !== null ? { action: state.why.action, reason, ...(store.game.wiki?.why?.(snap.model) ?? {}) } : undefined;
    // Its pages are kept whole: they are read against the wiki file when drawn (`answerLinks`), which may have come in
    // since the question was asked (a Why asks as the panel opens, before the file is read).
    void askModel(question, { kind, ...(why === undefined ? {} : { state: why }) }).then((m) => {
      if (m === null || seq.current !== n) return;
      // Regression (2026-12-21): "Why did the monster hit harder after it got out?" had its page's words at once, and then
      // the model, sent other pages, put "I can only answer questions about ..." in their place.
      if (!m.held && (local.named === true || reason !== null)) return;
      setAnswer(modelDrawn(m, n, reason));
    });
  };
  /** One of the game's own questions, chosen from those offered: its answer, which no model's then takes the place of. */
  const choose = (x: Answered) => setAnswer({ answer: x.question.a, pages: [x.page], asked: x.question.q, named: true, from: "wiki", seq: ++seq.current });
  // A refused action's Why: its reason at once, and the model's answer where the page is the site's.
  const whyAsked = useRef(false);
  useEffect(() => {
    if (state.why === null || whyAsked.current) return;
    whyAsked.current = true;
    ask(`Why can't I do that? ${state.why.reason}`, "why");
  }, [state.why]);

  const tap = phone ? 44 : 32;
  const planning = page === PLAN_PAGE;
  const name = planning ? WIKI_WORDS.plan : WIKI_WORDS.title;
  const panel: CSSProperties = phone
    ? { position: "absolute", inset: 0, padding: "8px 12px 0" }
    : { position: "absolute", top: 0, right: 0, bottom: 0, width: planning ? "min(1240px, 100%)" : "min(440px, 100%)", padding: 12, borderLeft: "var(--stroke) solid var(--paper)" };
  return (
    <div data-region="wiki" style={{ position: "absolute", inset: 0, zIndex: PANEL_Z }}>
      {/* The page under it, dimmed: a tap there closes the panel and presses nothing under it. */}
      <div data-wiki-scrim="" aria-hidden="true" onClick={() => wiki.close()} style={{ position: "absolute", inset: 0, background: "var(--ground)", opacity: 0.55 }} />
      <div
        ref={root}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={name}
        className="ink"
        data-sheet={phone ? "" : undefined}
        style={{ ...panel, display: "flex", flexDirection: "column", gap: 8, boxShadow: "-8px 0 24px var(--shadow)", textTransform: "none" }}
      >
        <div className="row" style={{ alignItems: "center", gap: 8, flex: "none", flexWrap: "nowrap" }}>
          {state.stack.length > 1 && (
            <button type="button" data-wiki-back="" aria-label="Back" onClick={() => wiki.back()} style={{ minWidth: tap, minHeight: tap, padding: "0 8px" }}>
              ‹
            </button>
          )}
          <h2 style={{ flex: 1, minWidth: 0, margin: 0, fontSize: "var(--fs-lg)" }}>{name.toUpperCase()}</h2>
          {store.planned && !planning && (
            <button type="button" data-wiki-link={PLAN_PAGE} onClick={() => wiki.open(PLAN_PAGE)} style={{ minHeight: tap, padding: "0 12px" }}>
              {WIKI_WORDS.plan.toUpperCase()}
            </button>
          )}
          <button type="button" data-wiki-close="" aria-label="Close" onClick={() => wiki.close()} style={{ minWidth: tap, minHeight: tap, padding: 0 }}>
            ✕
          </button>
        </div>
        {file != null && !planning && <AskBox tap={tap} onAsk={(q) => ask(q)} />}
        {planning && <PlanFrame />}
        <div ref={body} hidden={planning} data-wiki-body="" style={{ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", touchAction: "pan-y", fontSize: phone ? 13 : "var(--fs-sm)", lineHeight: "var(--lh-body)", paddingBottom: 12 }}>
          {answer !== null && <AnswerView answer={answer} byId={byId} tap={tap} like={like} onChoose={choose} />}
          {page === null ? <WordsIndex pages={pages} tap={tap} /> : planning ? null : <PageView id={page} byId={byId} tap={tap} />}
        </div>
      </div>
    </div>
  );
}

/**
 * The page a run is planned from, which the build wrote beside this one (packages/wiki/src/plan/). A build whose page
 * could not be drawn has none, and a server's own "not found" is no page of the game's: the panel says so in its words.
 */
function PlanFrame() {
  const [none, setNone] = useState(false);
  if (none) return <p style={{ margin: 0 }}>{WIKI_WORDS.missing}</p>;
  return (
    <iframe
      data-wiki-page={PLAN_PAGE}
      title={WIKI_WORDS.plan}
      src="plan.html?in"
      onLoad={(e) => setNone(e.currentTarget.contentDocument?.querySelector(".pl") === null)}
      style={{ flex: 1, minHeight: 0, width: "100%", border: 0, background: "var(--ink)" }}
    />
  );
}

function AskBox(props: { readonly tap: number; readonly onAsk: (q: string) => void }) {
  const [q, setQ] = useState("");
  return (
    <form
      data-wiki-ask=""
      className="row"
      style={{ gap: 6, flex: "none", flexWrap: "nowrap" }}
      onSubmit={(e) => {
        e.preventDefault();
        props.onAsk(q);
      }}
    >
      <input data-wiki-question="" type="text" value={q} onChange={(e) => setQ(e.currentTarget.value)} placeholder={WIKI_WORDS.ask} aria-label={WIKI_WORDS.ask} enterKeyHint="search" style={{ flex: 1, minWidth: 0, minHeight: props.tap, fontSize: 16, padding: "0 8px" }} />
      <button type="submit" style={{ minHeight: props.tap, padding: "0 12px" }}>
        {WIKI_WORDS.askButton.toUpperCase()}
      </button>
    </form>
  );
}

/** A page's link: its title, or for a card the game's own face of it, small. */
function PageLink(props: { readonly id: string; readonly byId: ReadonlyMap<string, AskPage>; readonly tap: number; readonly face?: boolean }) {
  const store = useStore();
  const phone = useForm() === "phone";
  const p = props.byId.get(props.id);
  const face = props.face === true && props.id.startsWith("c:") ? (store.game.wiki?.cardFace?.(props.id.slice(2)) ?? null) : null;
  // A page the wiki file does not hold, and no face of it: no link to nothing.
  if (p === undefined && face === null) return null;
  const title = p?.title ?? props.id.slice(2);
  if (face !== null) {
    // On a phone the page's words are 12 px or more: the face is drawn as wide as a face that is not narrow, where its
    // title has room at 12 or more (at 96, "Scaffold Guard" stepped down to 11), and without its kind tag, which every
    // face draws at 11. A title too long even for that can still step down to the phone's floor, 11.
    const w = phone ? NARROW_UNDER : 96;
    return (
      <button type="button" data-wiki-link={props.id} aria-label={title} onClick={() => wiki.open(props.id)} style={{ padding: 2, minHeight: props.tap, background: "none", border: "none" }}>
        <Card face={face} w={w} h={Math.round(w / FACE_ASPECT)} tips={false} kindWord={!phone} />
      </button>
    );
  }
  return (
    <button type="button" data-wiki-link={props.id} onClick={() => wiki.open(props.id)} style={{ minHeight: props.tap, padding: "2px 10px", textTransform: "none" }}>
      {title}
    </button>
  );
}

function Links(props: { readonly ids: readonly string[]; readonly byId: ReadonlyMap<string, AskPage>; readonly tap: number; readonly faces?: boolean; readonly heading?: string }) {
  const ids = props.ids.filter((id, i, all) => all.indexOf(id) === i && (props.byId.has(id) || id.startsWith("c:")));
  if (ids.length === 0) return null;
  return (
    <section style={{ marginTop: 10 }}>
      {props.heading !== undefined && <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}>{props.heading}</h3>}
      <div className="row" style={{ gap: 6, flexWrap: "wrap", alignItems: "flex-start" }}>
        {ids.map((id) => (
          <PageLink key={id} id={id} byId={props.byId} tap={props.tap} face={props.faces === true} />
        ))}
      </div>
    </section>
  );
}

type AnswerProps = {
  readonly answer: Drawn;
  readonly byId: ReadonlyMap<string, AskPage>;
  readonly tap: number;
  /** The game's own questions offered under it, and what choosing one does. */
  readonly like?: readonly Answered[];
  readonly onChoose?: (x: Answered) => void;
};

export function AnswerView(props: AnswerProps) {
  const terms = useTerms();
  const store = useStore();
  const title = store.game.words.title;
  const heads = props.answer.term ?? props.answer.asked;
  // The pages it rests on: those it gives and those it and a Why's reason name, read against the pages the panel holds now.
  const links = useMemo(() => {
    const a = props.answer;
    const said = a.reason === undefined ? a : { ...a, answer: `${a.answer}\n${a.reason}` };
    return answerLinks(said, [...props.byId.values()], terms, title);
  }, [props.answer, props.byId, terms, title]);
  return (
    <section data-wiki-answer="" data-from={props.answer.from} aria-live="polite" style={{ marginBottom: 12, paddingBottom: 8, borderBottom: "var(--stroke-hair) solid var(--line)" }}>
      {(props.answer.from === "rules" || props.answer.reason !== undefined) && <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}>{WIKI_WORDS.why}</h3>}
      {/* What a term is, or a question of the game's own: its name, or the question, over its page's words for it. */}
      {heads !== undefined && (
        <h3 data-wiki-meaning="" style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}>
          {heads}
        </h3>
      )}
      {/* A Why the model answered: the engine's own reason first, as it was shown at once. */}
      {props.answer.reason !== undefined && (
        <p data-wiki-reason="" style={{ margin: "0 0 6px", fontWeight: 700 }}>
          {props.answer.reason}
        </p>
      )}
      {/* Plain text, never markup: an answer can hold what the player typed. */}
      <p style={{ margin: 0, whiteSpace: "pre-line" }}>{props.answer.answer}</p>
      <Links ids={links} byId={props.byId} tap={props.tap} />
      <Like of={(props.like ?? []).filter((x) => x.question.q !== props.answer.asked)} tap={props.tap} onChoose={props.onChoose} />
    </section>
  );
}

/** The game's own questions nearest to the one asked, each a tap from its answer. */
function Like(props: { readonly of: readonly Answered[]; readonly tap: number; readonly onChoose: ((x: Answered) => void) | undefined }) {
  if (props.of.length === 0) return null;
  return (
    <div data-wiki-like="" style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 4 }}>
      <h3 style={{ margin: 0, fontSize: "var(--fs-md)" }}>{WIKI_WORDS.like}</h3>
      {props.of.map((x) => (
        <button key={x.question.id} type="button" data-wiki-like-one={x.question.id} onClick={() => props.onChoose?.(x)} style={{ minHeight: props.tap, padding: "4px 8px", textAlign: "left", textTransform: "none", lineHeight: 1.3 }}>
          {x.question.q}
        </button>
      ))}
    </div>
  );
}

/** The game's words, each a way to its page: the panel opened from its Rules control. */
export function WordsIndex(props: { readonly pages: readonly AskPage[]; readonly tap: number }) {
  const termsOf = props.pages.filter((p) => p.kind === "term");
  return (
    <section data-wiki-page="index">
      <h3 style={{ margin: "0 0 6px", fontSize: "var(--fs-md)" }}>{WIKI_WORDS.words}</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {termsOf.map((p) => (
          <button key={p.id} type="button" data-wiki-link={p.id} onClick={() => wiki.open(p.id)} style={{ minHeight: props.tap, padding: "4px 8px", textAlign: "left", textTransform: "none", lineHeight: 1.3 }}>
            <span className="kw">{p.title}</span> {p.short ?? ""}
          </button>
        ))}
      </div>
    </section>
  );
}

/** The questions a page answers, each with its answer under it. */
function Questions(props: { readonly of: readonly Question[]; readonly own: string | undefined }) {
  if (props.of.length === 0) return null;
  return (
    <section data-wiki-questions="" style={{ marginTop: 10 }}>
      <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-md)" }}>{WIKI_WORDS.questions}</h3>
      <dl style={{ margin: 0 }}>
        {props.of.map((x) => (
          <div key={x.id} style={{ margin: "0 0 8px" }}>
            <dt style={{ fontWeight: 700 }}>
              <Words text={x.q} not={props.own} way="link" />
            </dt>
            <dd style={{ margin: 0 }}>
              <Words text={x.a} not={props.own} way="link" />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** The side of a page's picture, in px: a foe's at rest, a trophy's. */
const PICTURE = { foe: { desk: 132, phone: 112 }, trophy: { desk: 88, phone: 80 } } as const;

/**
 * What a page is about, drawn beside its name as the game draws it: a card's face, a trophy's picture, a foe at rest (its
 * figure on a stage built in 3D, `WikiParts.foes`), by the names every shell game's pictures go by (art/names.ts). Nothing
 * on a word's or a rule's page, nor for a foe with no picture. Regression (the kit, 2026-12-22): the page of a thing
 * pointed at on the screen was words alone.
 */
function PagePicture(props: { readonly page: AskPage }) {
  const { game } = useStore();
  const phone = useForm() === "phone";
  const { kind } = props.page;
  const id = props.page.id.slice(2);
  const foe = useFoePicture(kind === "foe" ? id : null);
  const at: CSSProperties = { float: "right", margin: "0 0 8px 12px" };
  if (kind === "card") {
    const face = game.wiki?.cardFace?.(id) ?? null;
    if (face === null) return null;
    return (
      <span data-wiki-picture={props.page.id} style={at}>
        <Card face={face} w={NARROW_UNDER} h={Math.round(NARROW_UNDER / FACE_ASPECT)} tips={false} kindWord={!phone} />
      </span>
    );
  }
  if (kind !== "foe" && kind !== "trophy") return null;
  // A figure still being drawn keeps its place, so the words beside it do not move when it comes (BRIEF 5.13).
  if (kind === "foe" && foe === null) return null;
  const side = PICTURE[kind][phone ? "phone" : "desk"];
  const frame = foeFrame(kind === "foe" ? paintedOf(game, id) : null, side, 1.5);
  return (
    <span data-wiki-picture={props.page.id} style={{ ...at, position: "relative", overflow: "hidden", width: frame.w, height: frame.h }}>
      {kind === "trophy" && <Art artKey={`relic/${id}`} w={side} h={side} fit="contain" />}
      {foe !== null && foe !== "waiting" && <img src={foe.url} alt="" draggable={false} style={frame.img} />}
    </span>
  );
}

/** A term page's lines that list its makers and readers, as the wiki file writes them. */
const LISTED = { makes: /^(Makes it: |Made by the rules? )/, reads: /^Reads it: / } as const;

export function PageView(props: { readonly id: string; readonly byId: ReadonlyMap<string, AskPage>; readonly tap: number }) {
  const p = props.byId.get(props.id);
  if (p === undefined)
    return (
      <section data-wiki-page={props.id}>
        <p>{WIKI_WORDS.missing}</p>
      </section>
    );
  const own = p.kind === "term" ? p.id.slice(2) : undefined;
  // A term page's text ends with what makes and reads it, by name (the file's writer, packages/wiki/src/ask.ts, says it
  // for the model): the page draws those as its own sections, so the lines are not said twice.
  const listedBelow = (l: string): boolean => p.kind === "term" && ((LISTED.makes.test(l) && (p.makes ?? []).length > 0) || (LISTED.reads.test(l) && (p.reads ?? []).length > 0));
  const lines = p.text.split("\n").filter((l) => l.trim() !== "" && l.trim() !== p.short?.trim() && l.trim() !== p.title.trim() && !listedBelow(l.trim()));
  const rests = p.links.filter((id) => id.startsWith("u:"));
  const rest = p.links.filter((id) => !id.startsWith("u:") && !(p.makes ?? []).includes(id) && !(p.reads ?? []).includes(id));
  const out: ReactNode[] = lines.map((l, i) => (
    <p key={i} style={{ margin: "0 0 6px" }}>
      <Words text={l} not={own} way="link" />
    </p>
  ));
  return (
    <article data-wiki-page={p.id} data-wiki-kind={p.kind}>
      <PagePicture page={p} />
      <h3 style={{ margin: "0 0 4px", fontSize: "var(--fs-lg)" }}>{p.title}</h3>
      {p.short !== undefined && (
        <p data-wiki-short="" style={{ margin: "0 0 8px", fontWeight: 700 }}>
          <Words text={p.short} not={own} way="link" />
        </p>
      )}
      {out}
      <Questions of={p.questions ?? []} own={own} />
      {p.kind === "term" && <Links heading={WIKI_WORDS.makes} ids={p.makes ?? []} byId={props.byId} tap={props.tap} faces />}
      {p.kind === "term" && <Links heading={WIKI_WORDS.reads} ids={p.reads ?? []} byId={props.byId} tap={props.tap} faces />}
      <Links heading={WIKI_WORDS.rests} ids={rests} byId={props.byId} tap={props.tap} />
      {p.kind !== "term" && <Links heading={WIKI_WORDS.see} ids={rest} byId={props.byId} tap={props.tap} />}
    </article>
  );
}
