// road.ts: what the player chooses between fights. What a deck is worth is asked of the net: how each fight of the act would go for it from its opening, at the health she has.
// It reads the page (the observation) and packages/sim publicModel's samples, never the run's own dice.
export type Taste = {
  /** How many fights to come a change of the deck is counted for, at most; how much of what the net says and how much of the game's own table a card is weighed by. */
  far: number; says: number; table: number;
  /** What a pearl is worth, in health a fight; the least a card must add to be taken, in health a fight. */
  pearl: number; bar: number;
  /** What a relic, a card, an upgrade and an event add, in health a fight, as the way is chosen. */
  relic: number; card: number; upgrade: number; event: number;
  /** What a death costs on the way, and what the next act is worth. */
  death: number; on: number;
  /** How much of a deck's worth is what the next act's fights make of it (for a net that has seen decks a step ahead of their act). */
  next: number;
  /** How much better the player fares than the net says from a fight's opening (it was taught on a quicker player's fights): what its log odds are raised by and multiplied by, and the part of the health it says is lost that is not (calib.ts). */
  lift: number; slope: number; mend: number;
  /** Whether the way over the map, and rest or upgrade, are chosen as the game's own player chooses them. */
  plain?: boolean;
  /** The game's own way over the map, with what fights cost THIS hand by act (health) and what each stop gives (health a fight), in place of the game's table of them. */
  costs?: { fight: readonly number[]; hard: readonly number[]; gives: Record<string, number> };
};
/** What each card (and its better side) and relic adds to a fight, in health, for the hand that looks ahead, read from fights of random decks (strong.ts, cards.ts); and what a health the net says of a deck is worth beside it. */
export type Book = { net: number; cards: Record<string, [number, number]>; relics: Record<string, number> };
export const ROAD: Taste = { far: 10, says: 0.7, table: 0.3, pearl: 0.05, bar: 0.3, relic: 1.8, card: 0.5, upgrade: 0.9, event: 0.8, death: 120, on: 60, next: 0, lift: 2.9, slope: 0.85, mend: 0.45 };

export function road(game: any, core: any, sim: any, eyes: any, says: (x: Float32Array, sp: Int32Array, k: number) => [number, number], sizes: { dense: number; sparse: number }, choose: any, t: Taste, book: Book | null = null) {
  const C = game.content, quiet = core.createLog(false), X = new Float32Array(sizes.dense), SP = new Int32Array(sizes.sparse), all = Object.values(C.cases) as any[];
  const byTier = (act: number, tier: string): any[] => all.filter((c) => c.act === act && c.tier === tier);
  /** The boss's case of this act, by the name the map shows. */
  const bossOf = (o: any): any[] => { const act = o.run.act, name = o.run.map?.stops.find((x: any) => x.kind === "last")?.name, cs = byTier(act, "boss"), of = cs.filter((c) => c.name === name); return of.length > 0 ? of : cs; };
  type At = { win: number; left: number };
  /** How a fight goes from its opening, with this health. */
  const opens = (state: any, c: any, hp: number): At => {
    const s = core.cloneState(state, game); s.run.hp = Math.max(1, Math.min(s.run.maxHp, Math.round(hp))); s.screen = { screen: "board" };
    core.startEncounter({ game, state: s, log: quiet }, { caseId: c.id, soured: false, street: null });
    const es = sim.simIn(game, s); if (es.enc.outcome !== null) return { win: 1, left: s.run.hp };
    const [win, left] = says(X, SP, eyes.read(es, X, SP)), p = Math.max(1e-3, Math.min(0.999, win)), kept = Math.max(1, Math.min(s.run.maxHp, (left / Math.max(0.02, win)) * s.run.maxHp));
    return { win: t.lift === 0 ? win : 1 / (1 + Math.exp(-t.lift - t.slope * Math.log(p / (1 - p)))), left: kept + t.mend * Math.max(0, s.run.hp - kept) };
  };
  const worth = (a: At): number => a.win * (6 + a.left) - (1 - a.win) * 90;
  const mean = (l: number[]): number => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);
  const told = (state: any): number => (book === null ? 0 : (Object.values(state.run.deck) as any[]).reduce((n, c) => { const w = book.cards[c.card]; return w === undefined || c.lifetime !== "run" ? n : n + w[0] + (c.tier > 0 ? w[1] : 0); }, 0) + state.run.relics.reduce((n: number, r: any) => n + (book.relics[typeof r === "string" ? r : r.relic ?? r.id] ?? 0), 0));
  /** What the deck comes to in the fights to come of this act, in health a fight. */
  const deck = (state: any, boss: any[], hp: number): number => (book === null ? said(state, boss, hp) : book.net * said(state, boss, hp) + told(state));
  const said = (state: any, boss: any[], hp: number): number => {
    const act = state.run.act, one = (cs: any[]) => mean(cs.map((c) => worth(opens(state, c, hp))));
    const here = 0.5 * one(byTier(act, "normal")) + 0.3 * one(byTier(act, "elite")) + 0.2 * one(boss);
    if (t.next <= 0 || act >= 3) return here;
    const s = core.cloneState(state, game); s.run.act = act + 1; const then = (tier: string): number => mean(byTier(act + 1, tier).map((c) => worth(opens(s, c, 0.75 * s.run.maxHp))));
    return (1 - t.next) * here + t.next * (0.55 * then("normal") + 0.25 * then("elite") + 0.2 * then("boss"));
  };
  const owedOf = (s: any): any[] => s.run.mech?.moult?.owed ?? [];
  const without = (state: any, keep: (o: any) => boolean, jars: boolean): any => { const s = core.cloneState(state, game); if (s.run.mech?.moult) s.run.mech = { ...s.run.mech, moult: { ...s.run.mech.moult, owed: owedOf(s).filter(keep) } }; if (!jars) { for (const c of Object.values(s.run.deck) as any[]) if (c.lifetime === "favor") delete s.run.deck[c.uid]; s.run.favors = []; } return s; };
  const fightsLeft = (o: any): number => { const act = o.run.act, here = Math.max(1, Math.round((15 - o.run.day) * 0.55) + 1); return Math.min(t.far, here + (3 - act) * 6); };
  /** A run as it stands, in health: the next fight at the health she has, and the deck for the fights after. */
  const run = (state: any, boss: any[], n: number): number => {
    const hp = state.run.hp, max = state.run.maxHp, ref = Math.min(max, 0.65 * max), owed = owedOf(state), plain = without(state, (x) => x.lasts === "run", false), base = deck(plain, boss, ref);
    let v = deck(state, boss, hp) + (n - 1) * base;
    for (const x of owed) if (typeof x.lasts === "number" && x.lasts > 1) v += (Math.min(n, x.lasts) - 1) * (deck(without(state, (y) => y.lasts === "run" || y === x || (y.what === x.what && y.n === x.n && y.lasts === x.lasts), false), boss, ref) - base);
    return v;
  };
  const after = (state: any, key: string): any => { const a = core.legalAction(game, state, key); if (a === null || a === undefined) return null; const r = core.step(game, state, a.action, { events: false }); return r.ok ? r.state : null; };
  const heldOf = (o: any) => o.run.deck as any[];
  /** What the game's own table says a card adds, in health a fight. */
  const table = (o: any, id: string, up: boolean): number => choose.cardIn(game, heldOf(o), id, up, choose.PLAIN) - (0.4 + 0.09 * Math.max(0, heldOf(o).length - 14));
  const best = <T>(l: readonly T[], f: (x: T) => number): { x: T; v: number } => l.map((x) => ({ x, v: f(x) })).reduce((a, b) => (b.v > a.v ? b : a));

  /** The ways on from each stop, as the page draws them. */
  const linksOf = (o: any): Map<string, string[]> => { const m = new Map<string, string[]>(); for (const [a, b] of o.run.map.paths) m.set(a, [...(m.get(a) ?? []), b]); return m; };
  /** The way: each road on is walked on paper, with what the net says each kind of fight does to her at each health. */
  function way(s: any, o: any, model: any): string {
    const map = o.run.map, byId = new Map<string, any>(map.stops.map((x: any) => [x.id, x])), links = linksOf(o), root = model.sample(1), act = o.run.act, max = o.run.maxHp;
    const grid = [4, 9, 15, 22, 30, 40, 52, 68, 90].filter((h, i) => i < 7 || h <= max + 10);
    const curve = (cs: any[]): ((hp: number) => At) => { const at = grid.map((h) => { const l = cs.map((c) => opens(root, c, Math.min(h, max))), w = mean(l.map((x) => x.win)); return { win: w, left: l.reduce((n, x) => n + x.win * x.left, 0) / Math.max(1e-6, w * l.length) }; });
      return (hp) => { let i = 0; while (i < grid.length - 2 && grid[i + 1]! < hp) i++; const f = Math.max(0, Math.min(1, (hp - grid[i]!) / (grid[i + 1]! - grid[i]!))), a = at[i]!, b = at[i + 1]!; return { win: a.win + f * (b.win - a.win), left: Math.min(hp, a.left + f * (b.left - a.left)) }; }; };
    const does: Record<string, (hp: number) => At> = { fight: curve(byTier(act, "normal")), hard: curve(byTier(act, "elite")), last: curve(bossOf(o)) }, memo = new Map<string, number>();
    const walk = (id: string, hp: number, gold: number): number => {
      const key = `${id}/${Math.round(hp / 2)}/${Math.round(gold / 8)}`, had = memo.get(key); if (had !== undefined) return had;
      const x = byId.get(id)!, n = Math.min(t.far, Math.max(0, Math.round((14 - x.row) * 0.55)) + (3 - act) * 6), to = links.get(id) ?? [], on = (h: number, g: number): number => (to.length === 0 ? 0 : Math.max(...to.map((y) => walk(y, h, g))));
      let v = 0;
      if (x.kind === "fight" || x.kind === "hard" || x.kind === "last") {
        const a = does[x.kind]!(hp), prize = x.kind === "last" ? (act === 3 ? 0 : t.on + 0.25 * a.left) : n * (t.card + (x.kind === "hard" ? t.relic : 0));
        v = a.win * (prize + on(a.left, gold + (x.kind === "hard" ? 11 : 6))) - (1 - a.win) * t.death;
      } else if (x.kind === "rest") v = Math.max(on(Math.min(max, hp + 0.3 * max), gold), n * t.upgrade + on(hp, gold));
      else if (x.kind === "chest") v = n * t.relic * 1.25 + on(hp, gold);
      else if (x.kind === "shop") v = n * Math.min(80, gold) * t.pearl + on(hp, Math.max(0, gold - 80));
      else v = n * t.event + on(Math.min(max, hp + 3), gold);
      memo.set(key, v); return v;
    };
    return best(o.legal.filter((l: any) => l.action.t === "travel"), (l: any) => (byId.has(l.action.stop) ? walk(l.action.stop, o.run.hp, o.run.gold) : 0)).x.key;
  }

  /** The way as games/moult/players/choose.ts `wayOn` walks it, on t.costs. */
  function plainWay(o: any, k: NonNullable<Taste["costs"]>): string {
    const map = o.run.map, byId = new Map<string, any>(map.stops.map((x: any) => [x.id, x])), links = linksOf(o), { act, maxHp } = o.run, COST: Record<string, readonly number[]> = { fight: k.fight, hard: k.hard, event: [2, 2, 2] }, memo = new Map<string, number>();
    const walk = (id: string, hp: number, g: number): number => {
      const key = `${id}/${Math.round(hp)}/${Math.round(g)}`, had = memo.get(key); if (had !== undefined) return had;
      const x = byId.get(id)!, cost = COST[x.kind]?.[act - 1] ?? 0, early = 1 + 0.35 * Math.max(0, 1 - x.row / 12); let h = hp - cost, gives = (k.gives[x.kind] ?? (x.kind === "last" ? 1 : 1)) * early, purse = g + (x.kind === "fight" ? 3.4 : x.kind === "hard" ? 7.2 : x.kind === "event" ? 2 : 0);
      if (x.kind === "last") { h = hp - 8; } if (x.kind === "shop") { gives += Math.min(5, purse / 9); purse = Math.min(purse, 8); }
      if (x.kind === "rest" && h < 0.55 * maxHp) { h = Math.min(maxHp, h + 0.3 * maxHp); gives = 0.4; }
      const cst = x.kind === "last" ? 8 : cost, risk = cst === 0 ? 0 : 30 / (1 + Math.exp((hp - cst * 1.5) / 5)), to = links.get(id) ?? [];
      const v = gives - risk + (to.length === 0 ? 0.12 * Math.min(h, 60) + (h < 25 ? -4 : 0) : Math.max(...to.map((y) => walk(y, Math.max(1, h), purse)))); memo.set(key, v); return v;
    };
    return best(o.legal.filter((l: any) => l.action.t === "travel"), (l: any) => (byId.has(l.action.stop) ? walk(l.action.stop, o.run.hp, o.run.gold) : 0)).x.key;
  }
  const shopAhead = (s: any, o: any): boolean => o.run.act < 3 || o.run.map.stops.some((x: any) => x.kind === "shop" && x.row >= o.run.day);
  const choice = (s: any, o: any): string => {
    const { legal, screen } = o, of = (k: string): any[] => legal.filter((l: any) => l.action.t === k), model = sim.publicModel(game, s), boss = bossOf(o), n = fightsLeft(o);
    if (legal.length === 1) return legal[0].key;
    const root = model.sample(1), now = (st: any): number => run(st, boss, n), pearls = (st: any): number => st.run.gold * t.pearl * (shopAhead(s, o) ? Math.min(n, 8) : 0.02);
    if (screen.view === "board") {
      const acts = of("mech");
      if (acts.length > 0) return best(acts, (l: any) => { const st = after(root, l.key); return st === null ? -1e9 : now(st) + pearls(st); }).x.key;
      const off = of("offDuty");
      if (off.length > 0 && t.plain === true) return choose.knows(game, s, o, choose.PLAIN);
      if (off.length > 0) {
        const rest = off.find((l: any) => l.action.what === "rest"), study = off.find((l: any) => l.action.what === "study");
        if (rest === undefined || study === undefined) return off[0].key;
        const st = after(root, study.key), ups = st === null ? [] : core.observe(game, st).legal.filter((l: any) => l.action.t === "upgrade");
        const slept = after(root, rest.key), up = ups.length === 0 ? -1e9 : best(ups, (l: any) => { const u = after(st, l.key); return u === null ? -1e9 : run(u, boss, n); }).v;
        return slept !== null && now(slept) + 0.25 * (slept.run.hp - s.run.hp) >= up ? rest.key : study.key;
      }
      if (of("travel").length > 0) return t.costs !== undefined ? plainWay(o, t.costs) : t.plain === true ? choose.knows(game, s, o, choose.PLAIN) : way(s, o, model);
      return legal[0].key;
    }
    if (screen.view === "reward") {
      const relics = of("takeRelic");
      if (relics.length > 0) return best(relics, (l: any) => { const st = after(root, l.key); return (st === null ? -1e9 : now(st)) * t.says; }).x.key;
      const cards = of("takeCard"), skip = of("skipCard")[0];
      if (cards.length > 0) {
        const none = skip === undefined ? now(root) : now(after(root, skip.key) ?? root), options = screen.choice.options;
        const b = best(cards, (l: any) => { const st = after(root, l.key), up = options.find((q: any) => q.card === l.action.card)?.upgraded === true; return st === null ? -1e9 : (t.says * (now(st) - none)) / n + t.table * table(o, l.action.card, up); });
        return skip !== undefined && b.v < t.bar ? skip.key : b.x.key;
      }
      return legal[0].key;
    }
    if (screen.view === "fence") {
      const none = now(root), cost = (l: any): number => { const st = after(root, l.key); return st === null ? 1e9 : root.run.gold - st.run.gold; };
      const gain = (l: any): number => {
        const st = after(root, l.key), a = l.action; if (st === null) return -1e9;
        const says = (now(st) - none) / n;
        if (a.t === "buyCard") { const c = screen.cards.find((q: any) => q.card.card === a.card); return t.says * says + t.table * table(o, a.card, c?.card.upgraded === true) - t.bar; }
        if (a.t === "removeCard") { const c = o.run.deck.find((d: any) => d.uid === a.card); return t.says * says + t.table * (c.type === "junk" ? 3 : c.card === "cut" || c.card === "plate" ? 1.3 : -0.5); }
        return says;
      };
      const rate = shopAhead(s, o) ? t.pearl * 0.6 : 0.005, wants = legal.filter((l: any) => ["buyCard", "buyRelic", "removeCard", "mech"].includes(l.action.t)).map((l: any) => ({ l, g: gain(l), c: Math.max(1, cost(l)) })).filter((x: any) => x.g > rate * x.c && x.g > 0.1);
      if (wants.length > 0) return best(wants, (x: any) => x.g / (x.c + 6)).x.l.key;
      return (of("leaveFence")[0] ?? legal[0]).key;
    }
    if (screen.view === "study") {
      const ups = of("upgrade"); if (ups.length === 0) return (of("removeCard")[0] ?? legal[0]).key;
      return best(ups, (l: any) => { const u = after(root, l.key), c = o.run.deck.find((d: any) => d.uid === l.action.card), rest = o.run.deck.filter((d: any) => d.uid !== l.action.card); return u === null ? -1e9 : (t.says * (now(u) - 0)) / n + t.table * (choose.cardIn(game, rest, c.card, true, choose.PLAIN) - choose.cardIn(game, rest, c.card, false, choose.PLAIN)); }).x.key;
    }
    return legal[0].key;
  };
  return Object.assign(choice, { deck, opens, worth });
}
