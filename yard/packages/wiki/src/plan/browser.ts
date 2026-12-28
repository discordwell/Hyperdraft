/// <reference lib="dom" />
// What the plan page does in the reader's browser: he sets the way he means to go, stop by stop, and every chance on the
// page follows it (odds.ts, met.ts, strip.ts and reckon.ts, which are written into the page before this file). The page is whole
// without it, with the usual way's chances written in; nothing here fetches anything. It stands in the page after the map
// and before the lists, which are nine tenths of the page, and has him press and point while those are still on the line.

import { endsOf, metBy, metSays, onAverage, orderOf, paidAlong, paidSays, said } from "./met.ts";
import { alike, standsAt } from "./odds.ts";
import type { RunPlan } from "./plan.ts";
import { beside, serve } from "./reckon.ts";
import type { Job } from "./reckon.ts";
import { barSays, esc, firstPick, got, much, passedSays, shortOf, stripHtml } from "./strip.ts";
import type { Share, Usual } from "./strip.ts";

type Way = string[][];
/** `aim`: the deck he had open, by name; `picked`: the things he picked beside it. */
type Kept = { way?: Way; picked?: string[]; aim?: string; seen?: boolean };

function start(root: HTMLElement, script: string): void {
  const written = root.querySelector("#pl-data")!.textContent!;
  const plan = JSON.parse(written) as RunPlan & { readonly usual: Usual };
  const all = <E extends HTMLElement>(q: string): E[] => [...root.querySelectorAll<E>(q)];
  const one = <E extends HTMLElement>(q: string): E | null => root.querySelector<E>(q);
  // What a press opens is shut only where a press can open it (look.ts).
  root.dataset["live"] = "";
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
      localStorage.setItem(KEY, JSON.stringify({ way, picked, aim: aims[aim]?.name, seen }));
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
  const offered = plan.things.filter((t) => t.hidden !== true && group(t.id) !== undefined);
  const onOffer = (ids: readonly string[]): string[] => ids.filter((id) => offered.some((t) => t.id === id));
  // What he goes for: a deck, any things beside it, or both. The strip counts them all; with nothing picked it stays where
  // the build left it, on one thing, or on none where there are decks to go for.
  const aims = plan.aims ?? [];
  const aimed = new Set(aims.flatMap((a) => a.things));
  let aim = aims.findIndex((a) => a.name === kept.aim);
  let picked = onOffer(kept.picked ?? []);
  const first = aims.length > 0 ? [] : onOffer([firstPick(plan, (id) => group(id) !== undefined)?.id ?? ""]);
  const goesFor = (): readonly string[] => ((ids) => (ids.length > 0 ? ids : first))([...new Set([...onOffer(aims[aim]?.things ?? []), ...picked])]);
  let counted = goesFor();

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
  /** Along the usual way everything is worked out already. */
  const onUsual = (): boolean => JSON.stringify(way) === JSON.stringify(usual());
  const known = (): Map<string, readonly Share[]> => new Map(onUsual() ? [...Object.entries(plan.usual.things), ...Object.entries(plan.usual.lists).map(([kind, s]) => [together(offered.filter((t) => t.kind === kind).map((t) => t.id)), s] as const)].map(([id, s]) => [id, got(s)]) : []);
  /** What several looked for as one are known by. */
  const together = (ids: readonly string[]): string => [...ids].sort().join(" ");
  /** The shares of this way that are worked out: of a group by its first thing, of several as one by all their names. */
  let worked = known();
  const points = (id: string): readonly Share[] | undefined => worked.get(group(id)?.[0] ?? "");
  const wake = beside(
    script,
    written,
    () => wanting()[0] ?? null,
    ({ of, way: along }, shares) => {
      if (along !== way) return;
      worked.set(together(of), shares);
      if (strip?.dataset["old"] !== undefined) paintStrip();
      paintLists();
    },
  );
  /**
   * What is still to be worked out of what he looks at: what he picked, then what he has found in the list he has open, the
   * things of a deck to go for before the others, then all of those as one. A list he has not open waits until he opens it.
   */
  function wanting(): readonly Job[] {
    const form = openList(), found = form === null ? [] : foundIn(form);
    const ids = found.map((r) => r.dataset["id"]!);
    const each = [...(strip === null ? [] : counted), ...ids.filter((id) => aimed.has(id)), ...ids].flatMap((id) => group(id)?.slice(0, 1) ?? []);
    return [...[...new Set(each)].map((id) => [id]), ...(ids.length < 2 ? [] : [ids])].filter((of) => !worked.has(together(of))).map((of) => ({ of, way }));
  }

  // The strip: the chance of what he picked after each stop of the way, and of several things how many of them he meets.
  const strip = one(".pl-bars");
  const type = one<HTMLInputElement>(".pl-type"), asks = type?.placeholder ?? "";
  const tip = one(".pl-tip")!;
  /** A thing's row in its list; a deck shows another of it, which has no address. */
  const rowOf = (id: string): HTMLElement | null => root.querySelector<HTMLElement>(`.pl-row[id][data-id="${CSS.escape(id)}"]`);
  /** A name the page keeps shut stands in its row alone. */
  const nameOf = (id: string): string => plan.things.find((t) => t.id === id)!.name || rowOf(id)!.dataset["name"]!;
  /** One that is only sold is never his to take, so its number is how often he sees it, and the strip says so. */
  const sold = (id: string): boolean => plan.usual.sold.includes(group(id)?.[0] ?? "");
  /** The shares of some things, of several their mean; none till each of them is worked out. */
  function shares(of: readonly string[] = counted): readonly Share[] | undefined {
    const each = of.map(points);
    const mean = (at: number, by: keyof Share): number => each.reduce((n, p) => n + p![at]![by], 0) / each.length;
    return each.length === 0 || each.some((p) => p === undefined) ? undefined : each[0]!.map((_, i) => ({ free: mean(i, "free"), seen: mean(i, "seen") }));
  }
  function paintStrip(): void {
    const p = shares(), n = counted.length, several = (aim >= 0 ? 1 : 0) + picked.length > 1;
    if (strip === null || (n > 0 && p === undefined)) return;
    delete strip.dataset["old"];
    root.dataset["picked"] = String(n);
    const name = several ? `${n} picked` : aim >= 0 ? shortOf(aims[aim]!.name) : n === 0 ? "" : nameOf(counted[0]!);
    one(".pl-picked")!.textContent = name;
    // On a phone it stands in the field he picks another by, for the two take a line each (look.ts).
    if (type !== null) type.placeholder = name !== "" && matchMedia("(max-width: 640px), (max-height: 480px)").matches ? name : asks;
    const ware = n === 1 && sold(counted[0]!);
    one(".pl-only")!.hidden = !ware;
    markRow();
    strip.innerHTML = p === undefined ? "" : stripHtml(plan, way, p, seen || ware ? "seen" : "free", n);
    paintPicked(several);
  }
  /** At the top what he has picked, where that is more than one: each with its chance by the end of the run, and a press that drops it. */
  function paintPicked(several: boolean): void {
    one(".pl-picks")!.hidden = !several;
    const chip = (to: string, name: string, of: readonly string[]): string => {
      const end = of.length === 0 ? "" : much(shares(of)!.at(-1)![seen || (of.length === 1 && sold(of[0]!)) ? "seen" : "free"], of.length);
      return `<span class="pl-chip"><a href="#${esc(encodeURIComponent(to))}">${esc(name)}</a> <b>${esc(end)}</b><button type="button" data-drop="${esc(to)}" aria-label="Drop ${esc(name)}">×</button></span>`;
    };
    const deck = aims[aim];
    one(".pl-chips")!.innerHTML = several ? [...(deck === undefined ? [] : [chip("aims", shortOf(deck.name), onOffer(deck.things))]), ...picked.map((id) => chip(id, nameOf(id), [id]))].join("") : "";
  }
  /** Puts what he picked on the strip, or says that what stands there is of the one before till it is worked out. */
  function paintPick(): void {
    if (strip !== null) strip.dataset["old"] = "";
    paintStrip();
    wake();
  }
  function markRow(): void {
    root.querySelectorAll(".pl-row[aria-current]").forEach((r) => r.removeAttribute("aria-current"));
    for (const id of counted) rowOf(id)?.setAttribute("aria-current", "true");
  }
  function point(e: Event): void {
    const bar = (e.target as Element).closest<HTMLElement>("li");
    const p = shares();
    if (bar === null || p === undefined || strip!.dataset["old"] !== undefined) return;
    tip.replaceChildren(...barSays(plan, way, p, Number(bar.dataset["act"]), Number(bar.dataset["stop"]), counted.length).map((line) => Object.assign(document.createElement("span"), { textContent: line })));
    tip.hidden = false;
    const r = bar.getBoundingClientRect();
    const wide = tip.offsetWidth;
    tip.style.left = `${Math.max(8, Math.min(innerWidth - wide - 8, r.left + r.width / 2 - wide / 2))}px`;
    tip.style.top = `${r.bottom + 6 + tip.offsetHeight > innerHeight ? r.top - tip.offsetHeight - 6 : r.bottom + 6}px`;
  }
  for (const e of ["pointerover", "focusin"]) strip?.addEventListener(e, point);
  for (const e of ["pointerout", "focusout"]) strip?.addEventListener(e, () => (tip.hidden = true));

  // The lists: each thing's chance by the end of each act, and over a list how many a run meets of those he has found in it.
  /** Whether the lists are here, which come after this script: till then they say what the build wrote. */
  let whole = document.readyState !== "loading";
  const openList = (): HTMLFormElement | null => (whole ? one<HTMLFormElement>(".pl-view:not([hidden]) .pl-find") : null);
  const rowsIn = (form: HTMLFormElement): HTMLElement[] => all<HTMLElement>(`#${form.dataset["for"]!} > .pl-row`).filter((r) => group(r.dataset["id"]!) !== undefined);
  const foundIn = (form: HTMLFormElement): HTMLElement[] => rowsIn(form).filter((r) => !r.hidden);
  /** Writes the list or the deck he has open as far as it is worked out; what is of the way before says so till then. */
  function paintLists(): void {
    all<HTMLElement>(".pl-aim[data-open] .pl-row").filter((r) => group(r.dataset["id"]!) !== undefined).forEach(paintRow);
    const form = openList();
    if (form === null) return;
    rowsIn(form).forEach(paintRow);
    const found = foundIn(form);
    paintMet(form, found);
    // Not under his eyes, once he has gone down the list.
    if (found.every((r) => r.dataset["old"] === undefined) && form.getBoundingClientRect().bottom > headEnd()) sort();
  }
  function showLists(): void {
    paintLists();
    wake();
  }
  const onSale = (row: HTMLElement): boolean => row.dataset["sale"] !== undefined;
  function paintRow(row: HTMLElement): void {
    const p = points(row.dataset["id"]!);
    if (p === undefined) return void (row.dataset["old"] = "");
    delete row.dataset["old"];
    const ends = endsOf(way);
    row.querySelectorAll<HTMLElement>("[data-end]").forEach((cell) => {
      const at = p[ends[Number(cell.dataset["end"])]!]!;
      cell.textContent = said(seen || onSale(row) ? at.seen : at.free);
    });
    // Likeliest first, those only sold stand after all he may be given, by how often he sees them.
    row.dataset["odds"] = String(seen ? p.at(-1)!.seen : onSale(row) ? p.at(-1)!.seen - 1 : p.at(-1)!.free);
  }
  function paintMet(form: HTMLFormElement, found: readonly HTMLElement[]): void {
    const table = form.querySelector<HTMLElement>(".pl-met");
    if (table === null) return;
    table.hidden = found.length < 2;
    const of = found.map((r) => r.dataset["id"]!), any = worked.get(together(of));
    if (table.hidden || any === undefined || of.some((id) => points(id) === undefined)) return void (table.dataset["old"] = "");
    delete table.dataset["old"];
    const by = seen || found.every(onSale) ? "seen" : "free";
    const met = metBy(way, of.map((id) => points(id)!), any, by);
    table.querySelector("[data-met=mean] th")!.textContent = metSays(by);
    table.querySelectorAll("[data-met=mean] td").forEach((td, i) => (td.textContent = onAverage(met[i]!.n)));
    table.querySelectorAll("[data-met=any] td").forEach((td, i) => (td.textContent = said(met[i]!.any)));
  }

  // The decks: the one he has open with its things, each a second of its row in the lists. And in every row whether he has
  // picked it.
  function paintAims(): void {
    one(".pl-aims")?.toggleAttribute("data-open", aim >= 0);
    all("[data-aim]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset["aim"]) === aim)));
    all(".pl-aim").forEach((a, i) => a.toggleAttribute("data-open", i === aim));
    for (const built of whole ? all(".pl-aim[data-open] .pl-built") : []) {
      const list = built.querySelector(".pl-list")!;
      if (list.childElementCount > 0) continue;
      const rows = [...built.querySelectorAll<HTMLElement>("[data-go]")].flatMap((a) => rowOf(a.dataset["go"]!) ?? []).map((r) => r.cloneNode(true) as HTMLElement);
      for (const r of rows) for (const its of ["id", "aria-current", "data-open", "hidden"]) r.removeAttribute(its);
      list.append(...rows);
    }
    all("[data-pick]").forEach((b) => b.setAttribute("aria-pressed", String(picked.includes(b.dataset["pick"]!))));
  }
  /** Has the strip count what he goes for now. */
  function count(): void {
    counted = goesFor();
    keep();
    paintAims();
    paintPick();
    paintLists();
  }
  /** Opens a deck; pressed again it shuts. */
  function goFor(at: number): void {
    aim = at === aim ? -1 : at;
    count();
    // Pressed far down among the decks, it opens at its head.
    const box = one(".pl-aims")!;
    if (root.dataset["on"] === "aims" && box.getBoundingClientRect().top < headEnd()) bring(box);
  }

  // The map: the way's stops ringed, and how many of each kind it passes.
  function paintMap(): void {
    all<HTMLButtonElement>(".pl-cell[data-at]").forEach((c) => {
      const on = way[Number(c.dataset["act"])]?.[Number(c.dataset["stop"])] === c.dataset["at"];
      c.setAttribute("aria-pressed", String(on));
    });
    const sum = one(".pl-sum");
    if (sum !== null) sum.textContent = passedSays(plan, way);
    const paid = one(".pl-paid");
    if (paid !== null) paid.textContent = paidSays(paidAlong(plan, way));
    all<HTMLButtonElement>("[data-way]").forEach((b) => b.setAttribute("aria-pressed", String(JSON.stringify(named(b.dataset["way"]!)) === JSON.stringify(way))));
  }
  /** The way of this name through every act; an act that has none of that name is gone through the usual way. */
  const named = (name: string): Way => plan.acts.map((a) => [...(a.ways.find((w) => w.name === name) ?? a.ways[0])!.stops]);

  function go(next: Way): void {
    way = next;
    worked = known();
    paint();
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
    if (tab !== null) {
      show(tab.dataset["tab"]!);
      // The strip under the tabs stands over some of them and not over others. Regression (a player by hand, 2026-12-28): from
      // the decks to the map the page went by the height the bar had, and the map's first line lay under it.
      topped();
      // Each opens at its first line. Regression (a player by hand, 2026-12-27): with the one before it rolled down it opened in its middle.
      const view = one(`.pl-view[data-view="${CSS.escape(tab.dataset["tab"]!)}"]`);
      if (view !== null && view.getBoundingClientRect().top < headEnd()) {
        view.style.scrollMarginTop = "calc(var(--pl-top) + 8px)";
        view.scrollIntoView();
      }
      return;
    }
    const by = at.closest<HTMLButtonElement>("[data-count]");
    if (by !== null) {
      seen = by.dataset["count"] === "seen";
      return paint();
    }
    const take = at.closest<HTMLElement>("[data-pick]")?.dataset["pick"] ?? at.closest<HTMLElement>("[data-drop]")?.dataset["drop"];
    if (take === "aims") return goFor(aim);
    if (take !== undefined) return pick(take, !picked.includes(take));
    const deck = at.closest<HTMLElement>("[data-aim]");
    if (deck !== null) return goFor(Number(deck.dataset["aim"]));
    if (at.closest("a, input, select, summary") !== null || getSelection()?.isCollapsed === false) return;
    const row = at.closest<HTMLElement>(".pl-row[data-id]"), tile = at.closest<HTMLElement>(".pl-aim");
    if (row !== null) openRow(row, row.dataset["open"] === undefined);
    else if (tile !== null && aim < 0) goFor(all(".pl-aim").indexOf(tile));
  });

  /** Opens a row, or shuts it; one is open at a time. */
  function openRow(row: HTMLElement, on: boolean): void {
    all<HTMLElement>(".pl-row[data-open]").forEach((r) => r.removeAttribute("data-open"));
    row.toggleAttribute("data-open", on);
  }
  /**
   * Picks a thing, or drops it. One no stop offers has no chance to show, and leaves the strip as it was. Regression
   * (2026-12-23): its name stood over the chances of the thing before it.
   */
  function pick(id: string, on: boolean): void {
    if (group(id) === undefined || picked.includes(id) === on) return;
    picked = on ? [...picked, id] : picked.filter((p) => p !== id);
    count();
  }
  function show(id: string): void {
    all<HTMLButtonElement>("[data-tab]").forEach((t) => t.setAttribute("aria-selected", String(t.dataset["tab"] === id)));
    root.dataset["on"] = id;
    turn();
    try {
      history.replaceState(null, "", `#${id}`);
    } catch {
      // A page opened from disk may not be let to.
    }
    showLists();
  }
  /** Down to where the window is the tabs' and the strip's. */
  const headEnd = (): number => Math.max(0, one(".pl-top")!.getBoundingClientRect().bottom);
  /** Of the page's parts, the one whose tab he has open is there to see. */
  function turn(): void {
    all<HTMLElement>(".pl-view").forEach((v) => (v.hidden = v.dataset["view"] !== root.dataset["on"]));
  }

  // The lists' own row: words to find, a rarity, an order.
  function sort(): void {
    for (const form of all<HTMLFormElement>(".pl-find")) {
      const body = root.querySelector<HTMLElement>(`#${form.dataset["for"]!}`)!;
      const rows = [...body.querySelectorAll<HTMLElement>(":scope > .pl-row")];
      const by = form.querySelector<HTMLSelectElement>("[name=order]")!.value;
      const key = (r: HTMLElement): number => (by === "odds" ? orderOf(r.dataset["odds"] === undefined ? undefined : Number(r.dataset["odds"]), Number(r.dataset["rank"])) : by === "name" ? 0 : Number(r.dataset["rank"]));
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
  // What the "?" says goes when he presses anything else, or goes where it leads.
  const why = one<HTMLDetailsElement>(".pl-why");
  document.addEventListener("click", (e) => {
    const at = e.target as Element;
    if (why !== null && (at.closest(".pl-why") === null || at.closest("a") !== null)) why.open = false;
  });
  root.addEventListener("submit", (e) => e.preventDefault());
  root.addEventListener("input", (e) => {
    const form = (e.target as HTMLElement).closest<HTMLFormElement>(".pl-find");
    if (form === null || !whole) return;
    find(form);
    sort();
    showLists();
  });
  type?.addEventListener("change", () => {
    const asked = type.value.trim().toLowerCase();
    const id = asked === "" ? undefined : plan.things.find((t) => t.name.toLowerCase() === asked)?.id;
    if (id === undefined) return;
    type.value = "";
    pick(id, true);
  });

  function paint(): void {
    all<HTMLButtonElement>("[data-count]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset["count"] === "seen") === seen)));
    root.dataset["seen"] = String(seen);
    keep();
    paintMap();
    paintAims();
    paintPick();
    showLists();
  }
  if (new URLSearchParams(location.search).has("in")) inside();
  // The address says what to open: a view by its name, a part of one by its own, or a thing by its id, on its own list
  // with where it comes from.
  const views = all<HTMLElement>("[data-tab]").map((t) => t.dataset["tab"]!);
  function open(asked: string): void {
    const thing = plan.things.find((t) => t.id === asked);
    const part = thing !== undefined || asked === "" ? null : one(`.pl-view #${CSS.escape(asked)}`);
    show(thing?.kind ?? part?.closest<HTMLElement>(".pl-view")!.dataset["view"] ?? (views.includes(asked) ? asked : views[0]!));
    if (part !== null) bring(part);
    const row = rowOf(asked);
    if (thing === undefined || (row === null && !offered.includes(thing))) return;
    pick(asked, true);
    if (row === null) return;
    openRow(row, true);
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
  const address = (): string => decodeURIComponent(location.hash.slice(1));
  // Till the whole page is here each part of it that comes is shown or kept back by the tab he has open; then what the
  // address asked for is opened in its place, unless he has gone elsewhere by himself.
  let wanted = address();
  const coming = new MutationObserver(turn);
  coming.observe(root, { childList: true });
  for (const e of ["click", "input"]) root.addEventListener(e, () => (wanted = root.dataset["on"]!));
  window.addEventListener("hashchange", () => open((wanted = address())));
  paint();
  if (top !== null) topped();
  open(wanted);
  const settle = (): void => {
    whole = true;
    coming.disconnect();
    all<HTMLFormElement>(".pl-find").forEach(find);
    markRow();
    paintAims();
    open(wanted);
  };
  if (whole) settle();
  else document.addEventListener("DOMContentLoaded", settle);
}
let grouped: Map<string, readonly string[]> | null = null;

/**
 * The page inside the game's own wiki panel, a frame of the same site: in the faces the game has loaded, and with Escape
 * closing the panel, as it does everywhere else in the game. It has no head there (page.ts `planPage`).
 */
function inside(): void {
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") parent.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
  });
  try {
    parent.document.fonts.forEach((f) => document.fonts.add(f));
  } catch {
    // A browser that will not share them draws the words in the faces it has.
  }
}

// In a worker of the page (reckon.ts) this same script only works out what it is asked.
if (typeof document === "undefined") serve();
else {
  const at = document.getElementById("plan");
  if (at !== null) start(at, document.currentScript?.textContent ?? "");
}
