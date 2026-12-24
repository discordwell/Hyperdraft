// A page of its own for the counting of a hand's and a list's manners (../card-manners.ts; card-manners.spec.ts bundles it
// into a blank page): a fight with a hand drawn by the shell's own arithmetic, a deck that opens over it, a page that makes
// one card better, and the hooks the counting asks for. It keeps every manner, and breaks the one it is told to.

import { RAISED, layHand } from "../../src/ui/hand/lay.ts";
import { answering, raise } from "../../src/ui/hand/raise.ts";
import type { HandSpot } from "../../src/ui/hand/lay.ts";
import { KeptRow } from "../../src/ui/hand/use-row.ts";
import type { MANNERS } from "../card-manners.ts";

/**
 * Which manner it breaks. `anew`: none, but its hand forgets which card is up at every save it opens; `unplayed`: as `anew`,
 * and no card of it can be played; `own`: none, but its fight has rules of its own, whose save holds no cards an engine of ours would know;
 * `busy`: none, but its machine is busy and passes one card over the first time a pointer goes along; `grown`: none, but some cards stand larger once they are better.
 */
export type Fault = (typeof MANNERS)[number] | "anew" | "unplayed" | "own" | "busy" | "grown";
type Owned = { readonly uid: number; readonly card: string; tier: number };
type Save = { readonly run: { readonly deck: Record<string, Owned>; readonly nextCardUid: number }; readonly screen: { readonly screen: string; readonly enc?: { readonly pending: null; readonly piles: { readonly hand: readonly { readonly uid: number }[]; readonly unseen: readonly number[]; readonly discard: readonly number[] } } } };

const KINDS: Readonly<Record<string, { readonly name: string; readonly words: string; readonly better: string }>> = {
  strike: { name: "Strike", words: "Deal 6 damage.", better: "Deal 9 damage." },
  guard: { name: "Guard", words: "Gain 5 Block.", better: "Gain 8 Block." },
  dash: { name: "Long dash", words: "Draw 2 cards. Gain 3 Block.", better: "Draw 3 cards. Gain 3 Block." },
  sweep: { name: "Sweep", words: "Deal 4 damage to every foe.", better: "Deal 7 damage to every foe." },
  brace: { name: "Brace", words: "Block stays for one turn.", better: "Block stays for two turns." },
  feint: { name: "Feint", words: "The next blow misses.", better: "The next two blows miss." },
};
const LAY = { h: 218, w: 167, whole: 150 };
const px = (n: number): string => `${n}px`;

/** Puts the page up. `list`: the fight has a control that opens the deck, and there is a page that makes a card better; `picks`: a press there only picks one, and a button beside the list does it. */
export function putUp(fault: Fault | null, list: boolean, picks = false): void {
  const kinds = Object.keys(KINDS), deck = (n: number): Record<string, Owned> => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, { uid: i + 1, card: kinds[i % kinds.length]!, tier: 0 }]));
  const uids = (from: number, to: number): readonly number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const fight: Save = { run: { deck: deck(18), nextCardUid: 19 }, screen: { screen: "fight", enc: { pending: null, piles: { hand: uids(1, 5).map((uid) => ({ uid })), unseen: uids(6, 18), discard: [] } } } };
  const forge: Save = { run: { deck: deck(9), nextCardUid: 10 }, screen: { screen: "rest" } };

  document.body.innerHTML = `<style>
    body { margin: 0; font: 16px/1.3 sans-serif; background: #333 } button { font: inherit; padding: 0; border: 0; background: none; color: inherit; text-align: left }
    .face { position: relative; display: block; width: 100%; height: 100%; box-sizing: border-box; padding: 8px 6px; background: #eee; color: #111; overflow: hidden }
    .face span, .face b { display: block; white-space: nowrap } .face [data-words] { white-space: normal; margin-top: 90px }
    [data-zone="hand"] { position: absolute; left: 60px; bottom: 10px; height: ${LAY.h}px } [data-hand-card], [data-raised], .aside { position: absolute; top: 0; height: 100% } [data-hand-card] button { width: 100%; height: 100% }
    .aside, [data-raised] { pointer-events: none } [data-zone="deck"] { position: absolute; left: 40px; top: 60px; display: grid; grid-template-columns: repeat(4, 180px); gap: 14px } .listed { width: 180px; height: 230px }
    .large { position: absolute; top: 90px; width: 230px; height: 310px }
  </style><div id="at"></div>`;
  const at = document.getElementById("at")!;
  let now: Save = structuredClone(fight), open = false, kept = new KeptRow<HandSpot>(() => draw()), had = 0;

  /** One card's face: its cost, its name and, where there is room for them, its words. */
  const face = (c: Owned, zone: string, says: { readonly words?: boolean; readonly tier?: number; readonly size?: number; readonly uid?: number; readonly count?: number; readonly dots?: boolean } = {}): string => {
    const k = KINDS[c.card]!, tier = says.tier ?? c.tier, words = tier > 0 ? k.better : k.words, before = k.words.split(" ");
    const marked = says.tier !== undefined && says.tier > c.tier && fault !== "unmarked" ? words.split(" ").map((w) => (before.includes(w) ? w : `<mark>${w}</mark>`)).join(" ") : words;
    return `<span class="face" data-card-uid="${says.uid ?? c.uid}" data-card-zone="${zone}" data-card="${k.name}"><b class="card-cost" style="width: 14px">1</b><b data-card-name="">${k.name}${says.count === undefined || says.count < 2 ? "" : `<i> x${says.count}</i>`}</b>${says.words === false ? "" : `<span data-words="rules" style="font-size: ${px(says.size ?? 16)}">${says.dots === true ? `${words.split(" ")[0]} ...` : marked}</span>`}</span>`;
  };

  /** The cards a pointer came over one after the other, and whether the busy machine has passed one over. */
  let gone: number[] = [], passed = false;
  const passes = (card: number): boolean => {
    if (gone.at(-1) !== card) {
      if (gone.length > 4) passed = true;
      gone = gone.at(-1) === card - 1 ? [...gone, card] : [card];
    }
    return !passed && gone.length > 4;
  };

  function drawHand(): void {
    const { piles } = now.screen.enc!, held = piles.hand.map((h) => now.run.deck[h.uid]!), room = innerWidth - 120, foot = innerHeight - 10;
    const raisedW = fault === "covered" || fault === "flat" ? 0 : RAISED.w;
    const spots = layHand(held.length, room, { ...LAY, raised: raisedW }).map((s, i) => (fault === "uneven" && i === 2 ? { ...s, x: s.x + 34 } : s));
    if (fault === "jumps" && held.length > had) kept = new KeptRow<HandSpot>(() => draw());
    had = held.length;
    const row = kept.lay(held.map((c) => c.uid), spots, { room: { left: 0, right: room }, wide: RAISED.w }).spots.map((s) => (fault === "jumps" && held.length > 9 ? { ...s, x: s.x - 160 } : s));
    const on = held.findIndex((c) => c.uid === kept.on), up = on < 0 || fault === "flat" ? null : raise(row, on, RAISED, { left: 0, right: room }, { pointer: kept.x ?? undefined });
    const hits = answering(row, { line: kept.line, by: kept.now.off ?? 0 }, null);
    const zone = document.createElement("div");
    zone.dataset["zone"] = "hand";
    zone.style.width = px(room);
    zone.innerHTML = held.map((c, i) => `<div data-hand-card="${c.uid}" style="left: ${px(hits[i]!.x)}; width: ${px(hits[i]!.w)}; z-index: ${i}"><button data-control="aim"><span class="aside" style="left: ${px(row[i]!.x - hits[i]!.x)}; width: ${px(row[i]!.w)}; translate: ${px(fault === "covered" ? 0 : (up?.by[i] ?? 0))} 0">${face(c, "hand", { words: fault === "cut" || !row[i]!.narrow, dots: fault === "cut" && row[i]!.narrow })}</span></button></div>`).join("")
      + (up === null ? "" : `<div data-raised="${held[on]!.uid}" data-peek="" style="left: ${px(up.rect.x)}; top: ${px(up.rect.y)}; width: ${px(up.rect.w)}; height: ${px(up.rect.h)}; z-index: 99">${face(held[on]!, "peek", { uid: -1 })}</div>`);
    at.append(zone);
    zone.onpointermove = (e) => {
      const card = (e.target as Element).closest<HTMLElement>("[data-hand-card]")?.dataset["handCard"];
      if (card === undefined || (e.movementX === 0 && e.movementY === 0) || e.clientY > foot || (fault === "skips" && Number(card) % 4 === 3) || (fault === "busy" && passes(Number(card)))) return;
      const was = [kept.on, kept.now] as const;
      kept.reads(Number(card), e.clientX - 60);
      if (was[0] !== kept.on || was[1] !== kept.now) draw();
    };
    zone.onpointerleave = () => {
      kept.left(true);
      draw();
    };
  }

  /** The deck as a list: equal cards once, with their count; the one pointed at large beside it, today's and tomorrow's where a press makes it better. */
  function drawList(better: boolean): void {
    const all = Object.values(now.run.deck), of = new Map<string, Owned[]>();
    for (const c of all) of.set(fault === "twice" ? String(c.uid) : `${c.card} ${c.tier}`, [...(of.get(fault === "twice" ? String(c.uid) : `${c.card} ${c.tier}`) ?? []), c]);
    const zone = document.createElement("div");
    zone.dataset["zone"] = "deck";
    zone.innerHTML = [...of.values()].map((cs) => `<div class="listed" data-list-card="" ${!better ? "" : picks ? `data-control="pick-out:${cs[0]!.uid}"` : `data-action-key="upgrade:${cs[0]!.uid}"`}>${face(cs[0]!, "deck", { count: cs.length, words: fault !== "wordless", size: fault === "small" ? 11 : 16 })}</div>`).join("");
    at.append(zone);
    if (better && picks)
      zone.onclick = (e) => {
        const uid = (e.target as Element).closest<HTMLElement>("[data-control]")?.dataset["control"]?.split(":")[1];
        if (uid !== undefined) at.insertAdjacentHTML("beforeend", `<span data-list-act=""><button data-action-key="upgrade:${uid}" style="position: absolute; left: 900px; top: 420px">Better</button></span>`);
      };
    zone.onpointermove = (e) => {
      const listed = (e.target as Element).closest<HTMLElement>(".listed"), c = now.run.deck[listed?.querySelector<HTMLElement>("[data-card-uid]")?.dataset["cardUid"] ?? ""];
      if (listed === null || c === undefined || fault === "flat") return;
      document.querySelectorAll(".large").forEach((l) => l.remove());
      const r = listed.getBoundingClientRect(), place = fault === "wanders" ? { x: 900, y: r.top + r.left / 8 } : fault === "covered" ? { x: 700, y: 90 } : { x: 900, y: 90 };
      const shown = better && fault !== "unmarked" ? [c.tier, c.tier + 1] : [better ? c.tier + 1 : c.tier];
      at.insertAdjacentHTML("beforeend", shown.map((tier, i) => `<div class="large" style="left: ${px(place.x + i * 250)}; top: ${px(place.y)};${fault === "grown" && tier > c.tier && c.uid % 2 === 0 ? " width: 290px;" : ""} pointer-events: none">${face(c, "large", tier > c.tier ? { tier } : {})}</div>`).join(""));
    };
  }

  function draw(): void {
    at.replaceChildren();
    const isFight = now.screen.enc !== undefined;
    document.body.dataset["pageKind"] = isFight ? "fight" : "rest";
    if (open) document.body.dataset["pageOver"] = "drawer:deck";
    else delete document.body.dataset["pageOver"];
    if (isFight) drawHand();
    if (isFight && list) {
      at.insertAdjacentHTML("beforeend", `<button data-control="deck" style="position: absolute; left: 10px; top: 10px; width: 60px; height: 30px; background: #999">Deck</button>`);
      at.querySelector<HTMLElement>('[data-control="deck"]')!.onclick = () => {
        open = true;
        draw();
      };
    }
    if (!isFight || open) drawList(!isFight);
  }

  const settled = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));
  Object.assign(window, {
    __yard: {
      frames: () => [{ id: "fight", tags: ["page:fight"], save: fault === "own" ? { night: { laid: [3, 1, 2] } } : fight }, ...(list ? [{ id: "forge", tags: ["page:rest"], save: forge }] : [])],
      loadSave: async (save: Save) => {
        [now, open] = [structuredClone(save), false];
        if (fault === "anew" || fault === "unplayed") kept = new KeptRow<HandSpot>(() => draw());
        draw();
        await settled();
      },
      place: async () => undefined,
      observation: () => ({ run: { deck: Object.values(now.run.deck) } }),
      legal: () => (fault === "unplayed" ? [] : (now.screen.enc?.piles.hand ?? []).filter((h) => now.run.deck[h.uid]!.card === "dash").map((h) => ({ key: `play:${h.uid}`, name: "Long dash" }))),
      ahead: () => [],
      here: () => "",
      idle: () => true,
      act: async (key: string) => {
        const [does, uid = ""] = key.split(":"), c = now.run.deck[uid];
        if (does === "play") {
          const { enc } = now.screen, { hand, unseen } = enc!.piles;
          now = { ...now, screen: { ...now.screen, enc: { ...enc!, piles: { ...enc!.piles, hand: [...hand.filter((h) => String(h.uid) !== uid), ...unseen.slice(0, 2).map((uid) => ({ uid }))], unseen: unseen.slice(2) } } } };
        } else if (c !== undefined) c.tier += 1;
        draw();
        await settled();
        return { ok: c !== undefined };
      },
    },
  });
  draw();
}
