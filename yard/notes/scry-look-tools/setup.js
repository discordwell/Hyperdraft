// Injected into the page: builds the scry deck on the run the test hook started, through the hook's own loadSave.
// window.__setup({ add, relics, hand, unseen, discard, energy, hp }) after __yard.load({newRun}, {save: true}):
// `add` is [[cardId, upgraded], ...] put in the deck (uids follow the run's next); `hand`, `unseen` and `discard` list
// the encounter's piles by card id or uid (each card id taken once, first free uid); unspecified piles stay.
window.__setup = async (o) => {
  const env = JSON.parse(localStorage.getItem("yard.noir.save"));
  const s = env.state;
  const run = s.run;
  for (const [card, upgraded] of o.add ?? []) {
    const uid = run.nextCardUid++;
    run.deck[uid] = { uid, card, upgraded: upgraded === true, lifetime: "run", origin: String(Object.keys(run.deck).length + 1) };
  }
  if (o.relics) run.relics = o.relics;
  if (o.hp) run.hp = o.hp;
  const enc = s.screen.enc;
  if (enc && (o.hand || o.unseen || o.discard || o.window)) {
    const used = new Set();
    const take = (x) => {
      if (typeof x === "number") { used.add(x); return x; }
      const c = Object.values(run.deck).find((c) => c.card === x && !used.has(c.uid));
      if (!c) throw new Error(`no free ${x}`);
      used.add(c.uid);
      return c.uid;
    };
    const hand = (o.hand ?? []).map(take);
    const unseen = (o.unseen ?? []).map(take);
    const discard = (o.discard ?? []).map(take);
    const win = (o.window ?? []).map(take);
    // Every other deck card goes to the end of the draw pile, so nothing is lost.
    const rest = Object.values(run.deck).map((c) => c.uid).filter((u) => !used.has(u));
    enc.piles.hand = hand.map((uid) => ({ uid, paired: false }));
    enc.piles.unseen = o.restTo === "discard" ? unseen : [...unseen, ...rest];
    enc.piles.discard = o.restTo === "discard" ? [...discard, ...rest] : discard;
    if (o.restTo === "exhausted") {
      enc.piles.unseen = unseen;
      enc.piles.exhausted = rest;
    }
    enc.piles.window = win;
  }
  if (enc && o.energy !== undefined) enc.player.energy = o.energy;
  await window.__yard.loadSave(s, { save: true });
  const v = window.__yard.observation();
  return { hand: v.screen.hand?.map((c) => `${c.uid}:${c.name ?? c.card?.name}`), relics: run.relics, deck: Object.keys(run.deck).length };
};

// What the page says now: the scry panel's numbered cards, the tray, the window chips, staged spends, the hand.
window.__read = () => {
  const o = window.__yard.observation();
  const sc = o.screen;
  const name = (c) => `${c.uid}:${c.name}`;
  const panel = [...document.querySelectorAll("[data-scry-card]")]
    .map((e) => ({ pos: Number(e.dataset.scryPos), uid: Number(e.dataset.scryCard), isNew: e.dataset.new === "true" }))
    .sort((a, b) => a.pos - b.pos);
  const tray = [...document.querySelectorAll("[data-scry-out]")].map((e) => Number(e.dataset.scryOut));
  return {
    view: sc.view,
    pending: sc.pending ? { choice: sc.pending.choice, window: sc.pending.window?.map(name), revealed: sc.pending.revealed?.map(name), shuffledAt: sc.pending.shuffledAt } : null,
    window: sc.window?.map(name),
    hand: sc.hand?.map(name),
    unseen: sc.unseenCount,
    discard: sc.discard?.map(name),
    energy: sc.energy,
    panel,
    tray,
    staged: window.__yard.staged(),
  };
};
