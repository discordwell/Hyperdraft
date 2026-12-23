/// <reference lib="dom" />
// What the plan page does in the reader's browser: he sets the way he means to go, stop by stop, and every chance on the
// page follows it (odds.ts and met.ts, which are written into the page before this file). The page is whole without it,
// with the usual way's chances written in; nothing here fetches anything.

import { endsOf, metBy, metSays, onAverage, paidAlong, paidSays, said } from "./met.ts";
import { alike, Odds, standsAt } from "./odds.ts";
import type { Point } from "./odds.ts";
import type { Route, RunPlan } from "./plan.ts";

type Way = string[][];
type Kept = { way?: Way; pick?: string; seen?: boolean };

function start(root: HTMLElement): void {
  const plan = JSON.parse(root.querySelector("#pl-data")!.textContent!) as RunPlan;
  const all = <E extends HTMLElement>(q: string): E[] => [...root.querySelectorAll<E>(q)];
  const one = <E extends HTMLElement>(q: string): E | null => root.querySelector<E>(q);
  const stops = new Map(plan.stops.map((s) => [s.id, s]));
  const KEY = `yard-plan:${plan.game}`;
  const kept = ((): Kept => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Kept;
    } catch {
      return {};
    }
  })();
  const keep = (): void => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ way, pick, seen }));
    } catch {
      // A browser that keeps nothing starts from the usual way each time.
    }
  };

  const usual = (): Way => plan.acts.map((a) => [...(a.ways[0]?.stops ?? [])]);
  /** Whether a way kept from an earlier visit still goes over this map. */
  const goes = (w: Way | undefined): w is Way =>
    Array.isArray(w) && w.length === plan.acts.length && w.every((stops_, i) => (plan.acts[i]!.rows === undefined || stops_.length === plan.acts[i]!.rows!.length) && stops_.every((s, j) => may(i, j, s)));
  const may = (act: number, stop: number, at: string): boolean => {
    const { kind, who } = standsAt(at);
    const a = plan.acts[act]!;
    return (a.rows === undefined ? (a.holds[kind]?.most ?? 0) : (a.rows[stop]?.[kind] ?? 0)) > 0 && (who === undefined || (a.who?.[kind] ?? []).some((w) => w.name === who));
  };
  let way: Way = goes(kept.way) ? kept.way : usual();
  let seen = kept.seen === true;
  // The strip starts on the thing he picked last, else on a rare one; never on one the story brings, whose name is not here.
  const open_ = plan.things.filter((t) => t.hidden !== true && group(t.id) !== undefined);
  let pick = open_.some((t) => t.id === kept.pick) ? kept.pick! : ((open_.find((t) => t.rarity === "rare") ?? open_[0])?.id ?? "");

  // Things no draw tells apart have one chance, worked out once for each way.
  function groups(): Map<string, readonly string[]> {
    const g = new Map<string, readonly string[]>();
    for (const k of plan.kinds) for (const same of alike(plan, k.id)) for (const id of same.ids) g.set(id, same.ids);
    return g;
  }
  function group(id: string): readonly string[] | undefined {
    grouped ??= groups();
    return grouped.get(id);
  }
  let worked = new Map<string, readonly Point[]>();
  const odds = new Map<string, Odds>();
  function points(id: string): readonly Point[] | null {
    const g = group(id);
    if (g === undefined) return null;
    const by = g[0]!;
    if (!worked.has(by)) {
      if (!odds.has(by)) odds.set(by, new Odds(plan, by));
      worked.set(by, odds.get(by)!.along(way as Route));
    }
    return worked.get(by)!;
  }

  const stopName = (at: string): string => {
    const { kind, who } = standsAt(at);
    return who ?? stops.get(kind)?.name ?? kind;
  };

  // The strip: the picked thing's chance after each stop of the way.
  const strip = one(".pl-bars");
  const tip = one(".pl-tip")!;
  function paintStrip(): void {
    const p = points(pick);
    const name = one(".pl-picked");
    const row = root.querySelector<HTMLElement>(`.pl-row[data-id="${CSS.escape(pick)}"]`);
    if (name !== null) name.textContent = row?.dataset["name"] ?? "";
    // One that is only sold is never his to take, so its number is how often he sees it, and the strip says so.
    const sale = row?.dataset["sale"] !== undefined;
    const only = one(".pl-only");
    if (only !== null) only.hidden = !sale;
    root.querySelectorAll(".pl-row[aria-current]").forEach((r) => r.removeAttribute("aria-current"));
    row?.setAttribute("aria-current", "true");
    if (strip === null || p === null) return;
    delete strip.dataset["old"];
    let at = 1; // The first point is what the run opens with.
    strip.replaceChildren(
      ...way.map((w, act) => {
        const from = p[at - 1]!;
        const end = p[at + w.length - 1] ?? from;
        const box = document.createElement("div");
        box.className = "pl-bar-act";
        box.style.flexGrow = String(Math.max(w.length, 1));
        const head = document.createElement("p");
        head.className = "pl-bar-head";
        const b = document.createElement("b");
        b.textContent = said(seen || sale ? end.seen : end.free);
        const name = document.createElement("span");
        // "Act 1", then its own name where the line has room for all of it, never a part (look.ts `.pl-bar-head`). Regression
        // (2026-12-22): on a phone each act read "Act 1: T…".
        const parts = plan.acts[act]!.name.split(/(?=: )/);
        name.append(...[parts[0]!, parts.slice(1).join("")].map((text) => Object.assign(document.createElement("i"), { textContent: text })));
        head.title = plan.acts[act]!.name;
        head.append(name, b);
        const ol = document.createElement("ol");
        ol.append(
          ...w.map((s, i) => {
            const now = p[at + i]!;
            const was = p[at + i - 1]!;
            const li = document.createElement("li");
            const mark = stops.get(standsAt(s).kind)?.as ?? "other";
            li.tabIndex = 0;
            li.dataset["as"] = mark;
            const says = [`${plan.acts[act]!.name}, stop ${i + 1}: ${stopName(s)}`, `${said(now.free)} yours to take by now${now.free - was.free > 0.0005 ? `, ${said(now.free - was.free)} of it here` : ""}`, ...(now.seen - now.free > 0.0005 ? [`${said(now.seen)} seen, shops counted`] : [])];
            li.setAttribute("aria-label", says.join(". "));
            const col = document.createElement("span");
            col.className = "pl-col";
            const shop = document.createElement("i");
            shop.style.height = `${100 * (now.seen - now.free)}%`;
            const free = document.createElement("i");
            free.style.height = `${100 * now.free}%`;
            col.append(shop, free);
            const m = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            m.setAttribute("viewBox", "0 0 16 16");
            const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
            use.setAttribute("href", `#pl-m-${mark}`);
            m.append(use);
            li.append(col, m);
            const show = (): void => {
              tip.replaceChildren(...says.map((line) => Object.assign(document.createElement("span"), { textContent: line })));
              tip.hidden = false;
              const r = li.getBoundingClientRect();
              const wide = tip.offsetWidth;
              tip.style.left = `${Math.max(8, Math.min(innerWidth - wide - 8, r.left + r.width / 2 - wide / 2))}px`;
              tip.style.top = `${r.bottom + 6 + tip.offsetHeight > innerHeight ? r.top - tip.offsetHeight - 6 : r.bottom + 6}px`;
            };
            for (const e of ["pointerenter", "focus"]) li.addEventListener(e, show);
            for (const e of ["pointerleave", "blur"]) li.addEventListener(e, () => (tip.hidden = true));
            return li;
          }),
        );
        at += w.length;
        box.append(head, ol);
        return box;
      }),
    );
  }

  // The lists: each thing's chance by the end of each act, and over a list how many a run meets of those he has found in it.
  let round = 0;
  let typing: ReturnType<typeof setTimeout> | undefined;
  /** What stands over the lists is of the way or the words before, and says so till it is worked out again. */
  const past = (): void => all(".pl-met").forEach((m) => (m.dataset["old"] = ""));
  function paintLists(): void {
    clearTimeout(typing);
    const mine = ++round;
    const rows = all<HTMLElement>(".pl-row[data-id]").filter((r) => group(r.dataset["id"]!) !== undefined);
    // What he has found in the list he has open first, then the count over it, and the rest a few at a time, so that a
    // press on the map answers at once.
    const form = one<HTMLFormElement>(".pl-view:not([hidden]) .pl-find");
    const found = form === null ? [] : rows.filter((r) => !r.hidden && r.parentElement!.id === form.dataset["for"]);
    const first = new Set(found);
    const jobs = [...found.map((r) => () => paintRow(r)), () => paintMet(form, found), ...rows.filter((r) => !first.has(r)).map((r) => () => paintRow(r)), sort];
    const some = (from: number): void => {
      if (mine !== round) return;
      const until = performance.now() + 24;
      let i = from;
      for (; i < jobs.length && performance.now() < until; i++) jobs[i]!();
      if (i < jobs.length) setTimeout(some, 0, i);
    };
    some(0);
  }
  const onSale = (row: HTMLElement): boolean => row.dataset["sale"] !== undefined;
  function paintRow(row: HTMLElement): void {
    const p = points(row.dataset["id"]!)!;
    const ends = endsOf(way);
    row.querySelectorAll<HTMLElement>("[data-end]").forEach((cell) => {
      const at = p[ends[Number(cell.dataset["end"])]!]!;
      cell.textContent = said(seen || onSale(row) ? at.seen : at.free);
    });
    // Likeliest first, those only sold stand after all he may be given, by how often he sees them.
    row.dataset["odds"] = String(seen ? p.at(-1)!.seen : onSale(row) ? p.at(-1)!.seen - 1 : p.at(-1)!.free);
  }

  // Those found are one group, worked out for the last words he searched and the last way he set.
  let together = { ids: "", odds: null as Odds | null, way: null as Way | null, points: [] as readonly Point[] };
  function paintMet(form: HTMLFormElement | null, found: readonly HTMLElement[]): void {
    const table = form?.querySelector<HTMLElement>(".pl-met") ?? null;
    if (table === null) return;
    table.hidden = found.length < 2;
    delete table.dataset["old"];
    if (table.hidden) return;
    const of = found.map((r) => r.dataset["id"]!);
    const ids = [...of].sort().join(" ");
    if (together.odds === null || together.ids !== ids) together = { ids, odds: new Odds(plan, of), way: null, points: [] };
    if (together.way !== way) together = { ...together, way, points: together.odds!.along(way) };
    const by = seen || found.every(onSale) ? "seen" : "free";
    const met = metBy(way, of.map((id) => points(id)!), together.points, by);
    table.querySelector("[data-met=mean] th")!.textContent = metSays(by);
    table.querySelectorAll("[data-met=mean] td").forEach((td, i) => (td.textContent = onAverage(met[i]!.n)));
    table.querySelectorAll("[data-met=any] td").forEach((td, i) => (td.textContent = said(met[i]!.any)));
  }

  // The map: the way's stops ringed, and how many of each kind it passes.
  function paintMap(): void {
    all<HTMLButtonElement>(".pl-cell[data-at]").forEach((c) => {
      const on = way[Number(c.dataset["act"])]?.[Number(c.dataset["stop"])] === c.dataset["at"];
      c.setAttribute("aria-pressed", String(on));
    });
    const passed = new Map<string, number>();
    for (const s of way.flat()) passed.set(standsAt(s).kind, (passed.get(standsAt(s).kind) ?? 0) + 1);
    const sum = one(".pl-sum");
    if (sum !== null) sum.textContent = [...plan.stops.filter((s) => passed.has(s.id)).map((s) => `${s.name} ${passed.get(s.id)}`)].join(" · ");
    const paid = one(".pl-paid");
    if (paid !== null) paid.textContent = paidSays(paidAlong(plan, way));
    all<HTMLButtonElement>("[data-way]").forEach((b) => b.setAttribute("aria-pressed", String(JSON.stringify(named(b.dataset["way"]!)) === JSON.stringify(way))));
  }
  /** The way of this name through every act; an act that has none of that name is gone through the usual way. */
  const named = (name: string): Way => plan.acts.map((a) => [...(a.ways.find((w) => w.name === name) ?? a.ways[0])!.stops]);

  let asked = 0;
  function go(next: Way): void {
    way = next;
    worked = new Map();
    past();
    keep();
    paintMap();
    if (strip !== null) strip.dataset["old"] = "";
    // The ring goes to the stop he pressed before the chances of the new way are worked out, which holds the page while a
    // plan that keeps places counts its runs. Regression (2026-12-23): Pelagic's map stood still for 0.6 seconds.
    const mine = ++asked;
    requestAnimationFrame(() =>
      setTimeout(() => {
        if (mine !== asked) return;
        paintStrip();
        paintLists();
      }),
    );
  }
  root.addEventListener("click", (e) => {
    const at = e.target as HTMLElement;
    const cell = at.closest<HTMLButtonElement>(".pl-cell[data-at]");
    if (cell !== null) {
      const act = Number(cell.dataset["act"]);
      const stop = Number(cell.dataset["stop"]);
      const next = way.map((w) => [...w]);
      const free = plan.acts[act]!.rows === undefined;
      // On a chart he goes about as he likes, a stop he presses again is not gone to, and one past his last is his next.
      if (free && next[act]![stop] === cell.dataset["at"]) next[act]!.splice(stop, 1);
      else next[act]![Math.min(stop, free ? next[act]!.length : stop)] = cell.dataset["at"]!;
      return go(next);
    }
    const preset = at.closest<HTMLButtonElement>("[data-way]");
    if (preset !== null) return go(named(preset.dataset["way"]!));
    const open = at.closest<HTMLButtonElement>("[data-crew]");
    if (open !== null) {
      const on = open.getAttribute("aria-expanded") !== "true";
      open.setAttribute("aria-expanded", String(on));
      open.closest(".pl-grid")!.querySelectorAll<HTMLElement>(`[data-of="${CSS.escape(open.dataset["crew"]!)}"]`).forEach((r) => (r.hidden = !on));
      return;
    }
    const tab = at.closest<HTMLButtonElement>("[data-tab]");
    if (tab !== null) return show(tab.dataset["tab"]!);
    const count = at.closest<HTMLButtonElement>("[data-count]");
    if (count !== null) {
      seen = count.dataset["count"] === "seen";
      past();
      return paint();
    }
    const row = at.closest<HTMLElement>(".pl-row[data-id]");
    if (row !== null && at.closest("a, input, select, summary") === null && getSelection()?.isCollapsed !== false) choose(row.dataset["id"]!);
  });

  /** Puts a thing on the strip and opens its row; pressed again, the row shuts and the strip keeps it. */
  function choose(id: string): void {
    const row = root.querySelector<HTMLElement>(`.pl-row[data-id="${CSS.escape(id)}"]`);
    const shut = row?.dataset["open"] === undefined;
    pick = id;
    keep();
    paintStrip();
    all<HTMLElement>(".pl-row[data-open]").forEach((r) => r.removeAttribute("data-open"));
    if (row !== null && shut) row.dataset["open"] = "";
  }
  function show(id: string): void {
    all<HTMLButtonElement>("[data-tab]").forEach((t) => t.setAttribute("aria-selected", String(t.dataset["tab"] === id)));
    all<HTMLElement>(".pl-view").forEach((v) => (v.hidden = v.dataset["view"] !== id));
    try {
      history.replaceState(null, "", `#${id}`);
    } catch {
      // A page opened from disk may not be let to.
    }
    root.dataset["on"] = id;
    paintLists();
  }

  // The lists' own row: words to find, a rarity, an order.
  function sort(): void {
    for (const form of all<HTMLFormElement>(".pl-find")) {
      const body = root.querySelector<HTMLElement>(`#${form.dataset["for"]!}`)!;
      const rows = [...body.querySelectorAll<HTMLElement>(":scope > .pl-row")];
      const by = form.querySelector<HTMLSelectElement>("[name=order]")!.value;
      const key = (r: HTMLElement): number => (by === "odds" ? -Number(r.dataset["odds"] ?? -1) : by === "name" ? 0 : Number(r.dataset["rank"]));
      const sorted = [...rows].sort((a, b) => key(a) - key(b) || a.dataset["name"]!.localeCompare(b.dataset["name"]!));
      if (sorted.some((r, i) => r !== rows[i])) body.append(...sorted);
    }
  }
  function find(form: HTMLFormElement): void {
    const words = form.querySelector<HTMLInputElement>("[name=words]")!.value.toLowerCase().split(/\s+/).filter(Boolean);
    const rarity = form.querySelector<HTMLSelectElement>("[name=rarity]")?.value ?? "";
    let shown = 0;
    root.querySelectorAll<HTMLElement>(`#${form.dataset["for"]!} > .pl-row`).forEach((r) => {
      r.hidden = !(words.every((w) => r.dataset["find"]!.includes(w)) && (rarity === "" || r.dataset["rarity"] === rarity));
      if (!r.hidden) shown++;
    });
    form.querySelector(".pl-shown")!.textContent = String(shown);
  }
  for (const form of all<HTMLFormElement>(".pl-find")) {
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener("input", () => {
      find(form);
      sort();
      past();
      // How many of them a run meets follows once he has stopped typing for a moment.
      clearTimeout(typing);
      typing = setTimeout(paintLists, 200);
    });
    find(form);
  }
  const type = one<HTMLInputElement>(".pl-type");
  type?.addEventListener("change", () => {
    const asked = type.value.trim().toLowerCase();
    const id = asked === "" ? undefined : plan.things.find((t) => t.name.toLowerCase() === asked)?.id;
    if (id === undefined) return;
    type.value = "";
    choose(id);
  });

  function paint(): void {
    all<HTMLButtonElement>("[data-count]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset["count"] === "seen") === seen)));
    root.dataset["seen"] = String(seen);
    keep();
    paintMap();
    paintStrip();
    paintLists();
  }
  if (new URLSearchParams(location.search).has("in")) inside();
  // The address says what to open: a view by its name, a part of one by its own, or a thing by its id, on its own list
  // with where it comes from.
  const views = all<HTMLElement>(".pl-view").map((v) => v.dataset["view"]!);
  function open(asked: string): void {
    const thing = plan.things.find((t) => t.id === asked);
    const part = thing !== undefined || asked === "" ? null : one(`.pl-view #${CSS.escape(asked)}`);
    show(thing?.kind ?? part?.closest<HTMLElement>(".pl-view")!.dataset["view"] ?? (views.includes(asked) ? asked : views[0]!));
    if (part !== null) bring(part);
    const row = root.querySelector<HTMLElement>(`.pl-row[data-id="${CSS.escape(asked)}"]`);
    if (thing === undefined || row === null) return;
    row.removeAttribute("data-open");
    choose(asked);
    bring(row);
  }
  /**
   * Scrolls to a part of the page and stays on it while the rows round it take their heights, which they have only once they
   * are drawn (look.ts `content-visibility`). Regression (2026-12-22): a page opened at a card stood two screens off it.
   */
  function bring(el: HTMLElement): void {
    const at = (): number => el.getBoundingClientRect().top;
    let was = Number.NaN;
    let left = 20;
    const go = (): void => {
      el.scrollIntoView();
      if (at() === was || --left === 0) return;
      was = at();
      requestAnimationFrame(() => requestAnimationFrame(go));
    };
    go();
  }
  // How much of the window the tabs and the strip hold, for what sticks under them and what is scrolled to.
  const top = one(".pl-top");
  const topped = (): void => root.style.setProperty("--pl-top", `${getComputedStyle(top!).position === "sticky" ? top!.offsetHeight : 0}px`);
  if (top !== null && "ResizeObserver" in window) new ResizeObserver(topped).observe(top);
  paint();
  if (top !== null) topped();
  window.addEventListener("hashchange", () => open(decodeURIComponent(location.hash.slice(1))));
  open(decodeURIComponent(location.hash.slice(1)));
}
let grouped: Map<string, readonly string[]> | null = null;

/**
 * The page inside the game's own wiki panel, a frame of the same site: without its head, in the faces the game has
 * loaded, and with Escape closing the panel, as it does everywhere else in the game.
 */
function inside(): void {
  document.documentElement.classList.add("pl-in");
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") parent.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
  });
  try {
    parent.document.fonts.forEach((f) => document.fonts.add(f));
  } catch {
    // A browser that will not share them draws the words in the faces it has.
  }
}

const at = document.getElementById("plan");
if (at !== null) start(at);
