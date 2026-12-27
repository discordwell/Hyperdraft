const GLOB = () => ({}), ENV = {};

// ../../wt/clankers/frontend/src/table/types.ts
var isUnsure = (v) => typeof v === "object" && v !== null && v.unsure === true;

// ../../wt/clankers/frontend/src/table/kit/compare.ts
function patched(board, set) {
  if (!set) return board;
  const put = (here, keys, value) => {
    if (!keys.length) return value;
    const [key, ...rest] = keys;
    if (Array.isArray(here)) return here.map((v, i) => String(i) === key ? put(v, rest, value) : v);
    const was = typeof here === "object" && here !== null ? here : {};
    return { ...was, [key]: put(was[key], rest, value) };
  };
  return Object.entries(set).reduce((b, [path, value]) => {
    const keys = path.split(".");
    return put(b, keys[0] in b.cards ? ["cards", ...keys] : keys, value);
  }, board);
}
function zonesOf(board) {
  const zones = /* @__PURE__ */ new Map();
  const walk = (value, path) => {
    if (typeof value === "string") {
      if (value in board.cards && !zones.has(value)) zones.set(value, path);
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, typeof v === "string" ? path : `${path}.${i}`));
    } else if (typeof value === "object" && value !== null) {
      for (const [key, v] of Object.entries(value)) if (path || key !== "cards") walk(v, path ? `${path}.${key}` : key);
    }
  };
  walk(board, "");
  return zones;
}
var GONE = /(^|\.)(\w*(graveyard|discard|trash|exile|banish|removed|scrap|gone|lost|dead|wreck)\w*)(\.|$)/i;
var UNSEEN = /(^|\.)(\w*(hand|library|deck)\w*)(\.|$)/i;
function diesByDefault(from, to) {
  return !UNSEEN.test(from) && !GONE.test(from) && (to === null || GONE.test(to));
}
function holdsUnsure(board, path) {
  let here = board;
  for (const key of path.split(".")) {
    if (isUnsure(here)) return true;
    if (typeof here !== "object" || here === null) return false;
    here = here[key];
  }
  return isUnsure(here) || Array.isArray(here) && here.some(isUnsure);
}
function fatesOf(before, after, dies = diesByDefault) {
  const was = zonesOf(before);
  const is = zonesOf(after);
  const fates = /* @__PURE__ */ new Map();
  for (const [id, from] of was) {
    const to = is.get(id) ?? null;
    if (to === from) continue;
    if (to === null && holdsUnsure(after, from)) fates.set(id, { kind: "perhaps", from, to });
    else if (dies(from, to, before.cards[id])) fates.set(id, { kind: "dies", from, to });
    else fates.set(id, { kind: to === null ? "leaves" : "moves", from, to });
  }
  for (const [id, to] of is) if (!was.has(id)) fates.set(id, { kind: "comes", from: null, to });
  return fates;
}

// ../../wt/clankers/frontend/src/table/beats.ts
function played(step, before, read) {
  if (!step || !before || step.undoes !== null) return [];
  const out = [];
  let board = before;
  for (const raw of step.beats) {
    const beat2 = read ? read(raw, board, step) : raw.targets?.length || raw.words || raw.set || raw.sound || cardIn(raw) !== null ? raw : null;
    if (!beat2) continue;
    board = patched(board, beat2.set);
    out.push({ beat: beat2, board });
  }
  return out;
}
var USES = /power|abilit|activat|^use|cast/i;
var SPRINGS = /trap|spring|secret/i;
function cardOf(step, before) {
  const id = step.source;
  if (id === null) return null;
  const from = id in before.cards ? zonesOf(before).get(id) : "hand";
  return USES.test(step.kind) || from !== void 0 && UNSEEN.test(from) ? id : null;
}
function cardIn(beat2) {
  return beat2.shows ?? (SPRINGS.test(beat2.kind) ? beat2.source ?? null : null);
}

// ../../wt/clankers/frontend/src/table/kit/strike.ts
var LUNGES = /attack|strike|fight/i;
var SWING = { winds: 110, lands: 200, holds: 265, ms: 520 };
var LEAST = 0.55;
function swingOf(has = SWING.ms) {
  const by = Math.max(LEAST, Math.min(1, has / SWING.ms));
  return { winds: SWING.winds * by, lands: SWING.lands * by, holds: SWING.holds * by, ms: SWING.ms * by };
}
var SWINGS = 0.4;
function landsAt(game, of, has = SWING.ms) {
  return game.lands?.(of, has) ?? (LUNGES.test(String(of.kind ?? "")) ? swingOf(has).lands : null);
}

// ../../wt/clankers/frontend/src/table/heard.ts
var LIFE = /^(life|health|hull|hp_left|body|workshop|capital|candles)$/;
var ARMOUR = /^(armou?r|shield)$/;

// ../../wt/clankers/frontend/src/table/module.ts
var aboutOf = (game, card, id, board) => game.about?.(card, id, board) ?? { text: typeof card.text === "string" ? card.text : void 0 };
var found = GLOB("./games/*/index.tsx");

// ../../wt/clankers/frontend/src/table/pace.ts
var PACE_MS = 1300;
var Falls = /* @__PURE__ */ ((Falls2) => {
  Falls2[Falls2["Unseen"] = 0] = "Unseen";
  Falls2[Falls2["Aside"] = 1] = "Aside";
  Falls2[Falls2["OnThem"] = 2] = "OnThem";
  Falls2[Falls2["OnYou"] = 3] = "OnYou";
  return Falls2;
})(Falls || {});
var { Unseen, Aside, OnThem, OnYou } = Falls;
var POINTS = [0, 0.08, 0.26, 0.36];
var BEGINS = [0.08, 0.08, 0.1, 0.18];
var NOTHING = [0, 0, 0, 0];
var BEAT = [0.3, 0.14, 0.3, 0.42];
var SHOWS = 0.27;
var THERE = 0.82;
var FLIES = 0.26;
var LEFT = [0, 0.08, 0.2, 0.34];
var AFTER_BEATS = 0.12;
var DOWN = 0.35;
var TURNS = 0.15;
var KNOWN = 0.3;
var TURNED = 0.44;
var GLANCE = 0.25;
var ACTS = 0.1;
var ANSWERS = /^(pick|choose|part|stop)$/;
var GOES_ON = 0.7;
var ASKS = 0.75;
var USED = [1, 0.75, 0.5];
var reading = (words) => Math.min(1.15, 0.5 + 0.1 * words);
var again = (nth) => Math.max(0.5, 0.82 ** nth);
var LONG = [2, 3];
var tempo = (waited, falls2) => falls2 === OnYou ? Math.max(0.62, 1 - 0.055 * Math.max(0, waited - LONG[1])) : Math.max(0.45, 1 - 0.13 * Math.max(0, waited - LONG[0]));
function sides(board, zones) {
  const one = (v) => v === "you" || v === "foe";
  return (id) => {
    const card = board.cards[id];
    return [card?.owner, card?.side].find(one) ?? zones.get(id)?.split(".").find(one) ?? null;
  };
}
var less = (was, is) => !!was && !!is && Object.keys(is).some((key) => {
  const more = Number(is[key]) - Number(was[key]);
  return key === "damage" ? more > 0 : (LIFE.test(key) || ARMOUR.test(key)) && more < 0;
});
var same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
function fallsOn(was, is, at = [], dies) {
  const zones = zonesOf(was);
  const side = sides(was, zones);
  if (at.some((id) => id === "you" || side(id) === "you" && !UNSEEN.test(zones.get(id) ?? ""))) return OnYou;
  let falls2 = at.length ? OnThem : Unseen;
  if (was === is) return falls2;
  if (less(was.you, is.you) || Object.keys(is.cards).some((id) => side(id) === "you" && less(was.cards[id], is.cards[id]))) return OnYou;
  for (const [id, fate] of fatesOf(was, is, dies)) {
    const seen = (zone) => zone !== null && !UNSEEN.test(zone);
    if (side(id) === "you" && fate.from !== null && (seen(fate.from) || seen(fate.to))) return OnYou;
    if (seen(fate.from) || seen(fate.to)) falls2 = OnThem;
  }
  if (falls2 === OnThem || less(was.foe, is.foe)) return OnThem;
  return same(was, is) ? Unseen : Aside;
}
function falls(was, is, dies = diesByDefault) {
  if (was === is) return false;
  for (const [id, { kind, from, to }] of fatesOf(was, is, dies)) {
    if (kind === "dies") return true;
    const card = was.cards[id];
    if (from !== null && (to === null || UNSEEN.test(to)) && (dies(from, "graveyard", card) || dies(from, "discard", card))) return true;
  }
  return false;
}
var named = (beat2) => Object.entries(beat2).flatMap(([key, value]) => /^(source|by|set|says|kind|what|is|sound|words|shows|name)$/.test(key) ? [] : typeof value === "string" ? [value] : Array.isArray(value) ? value.filter((v) => typeof v === "string") : []);
var printed = (game, id, board) => {
  const card = board.cards[id];
  return typeof card?.text === "string" && card.text ? card.text : (card && aboutOf(game, card, id, board).text) ?? "";
};
var inPart = (game, id, board) => {
  const card = board.cards[id], told = card && aboutOf(game, card, id, board).announced;
  return typeof told === "string" && told.length < printed(game, id, board).length;
};
var held = /* @__PURE__ */ new WeakMap();
function heldIn(step, before, game) {
  const had = held.get(step);
  if (had) return had;
  const all = [cardOf(step, before), ...step.beats.map(cardIn)].flatMap((id) => id === null ? [] : readAs(game, id, id in step.board.cards ? step.board : before));
  held.set(step, all);
  return all;
}
var readAs = (game, id, board) => {
  const card = board.cards[id];
  return !card?.name ? [] : [inPart(game, id, board) ? `${card.name}
${aboutOf(game, card, id, board).announced}` : card.name];
};
function restsIn(steps, n, game) {
  for (let i = n - 1; i > 0 && steps[i].by !== "you"; i--) {
    const { board, targets, beats } = steps[i];
    if (beats.length) return 0;
    const f = fallsOn(steps[i - 1].board, board, targets, game.dies);
    if (f >= OnThem) return f === OnYou ? LEFT[OnYou] : 0;
  }
  return 0;
}
function usedBefore(steps, n, others) {
  const nameOf = (i) => {
    const { source, kind } = steps[i], card = source === null ? void 0 : steps[i - 1].board.cards[source];
    return card?.name && USES.test(kind) && !UNSEEN.test(zonesOf(steps[i - 1].board).get(source) ?? "hand") ? `${kind} ${card.name}` : null;
  };
  const name2 = nameOf(n);
  let used = 0;
  for (let i = n - 1; name2 !== null && i > 0 && (others(steps[i]) || steps[i].by === null); i--) if (nameOf(i) === name2) used++;
  return used;
}
var atIt = (steps, n, game, still = 0) => Math.max(still, n > 0 ? game.leaves?.(steps[n], steps[n - 1].board, steps[n + 1]) ?? 0 : 0);
function tellingOf(steps, n, game, to) {
  const step = steps[n], last = steps[n - 1];
  const { others } = to;
  const theirs = others(step);
  const inside = played(step, last.board, game.beat);
  const acts = inside.some((b) => b.beat.acts);
  const seen = new Set(steps.slice(1, n).flatMap((s, i) => heldIn(s, steps[i].board, game)));
  const words = [];
  const hold = (id, board2, reads2 = true) => {
    if (id === null) return null;
    const card = step.board.cards[id] ?? board2.cards[id], there = id in step.board.cards ? step.board : board2;
    const about = card?.name ? aboutOf(game, card, id, step.board) : null, as = readAs(game, id, there)[0];
    const says = about?.announced ?? about?.text;
    const fresh = reads2 && !!says && !seen.has(card.name) && !seen.has(as) && !to.read(card.name, printed(game, id, there));
    if (as) seen.add(as);
    if (fresh) words.push(about.announced === null ? 0 : says.split(/\s+/).length);
    return { id, fresh, glance: about?.glance };
  };
  const does = n > 1 && theirs && game.goesOn?.(step, last) === true;
  const used = theirs ? usedBefore(steps, n, others) : 0, readable = theirs ? game.reads?.(step) : false;
  const first = used || readable === null || does && step.source === last.source ? null : hold(cardOf(step, last.board), last.board, theirs && readable !== false);
  const own = acts && !first?.fresh ? null : first;
  const newly = (n2) => {
    const { targets, beats: beats2 } = steps[n2], before2 = steps[n2 - 1];
    const aimed = n2 > 1 && others(before2) && !before2.beats.length && !beats2.length && fallsOn(steps[n2 - 2].board, before2.board, [], game.dies) !== OnYou ? before2.targets : [];
    return targets.filter((id) => !aimed.includes(id));
  };
  const points = newly(n);
  const onWith = (n2) => n2 > 1 && n2 < steps.length && others(steps[n2]) && (game.goesOn?.(steps[n2], steps[n2 - 1]) ?? (others(steps[n2 - 1]) && ANSWERS.test(steps[n2].kind)));
  const goesOn = onWith(n) || theirs && step.targets.length > 0 && !points.length;
  if (step.placement !== null && step.placement in last.board.cards) points.push(step.placement);
  const reads = words.length ? reading(words[0]) * tempo(to.waited, OnYou) * (onWith(n + 1) && ANSWERS.test(steps[n + 1].kind) ? ASKS : 1) : 0;
  const swift = USED[Math.min(used, USED.length - 1)] * (goesOn ? GOES_ON : 1);
  const turned = inside.map((b) => hold(cardIn(b.beat), b.board, !b.beat.glance));
  const upTo = (card) => card.fresh ? reading(words[first?.fresh ? 1 : 0] ?? 0) : KNOWN;
  let run = 0;
  const board = (i) => i < 0 ? last.board : inside[i].board;
  const at = inside.map(({ beat: beat2 }) => named(beat2));
  const on = inside.map((_, i) => fallsOn(board(i - 1), board(i), at[i], game.dies));
  const beats = inside.map(({ beat: beat2 }, i) => {
    if (turned[i]) return Math.max(upTo(turned[i]), TURNED * (beat2.lasts ?? 0));
    run = i && inside[i - 1].beat.kind === beat2.kind ? run + 1 : 0;
    const shows = (beat2.lasts ?? 1) > 1 && on[i] !== OnYou && !at[i].some((id) => id in last.board.cards), f2 = shows ? OnThem : on[i];
    const leads = f2 === OnYou && on[i + 1] === OnYou && fallsOn(board(i - 1), board(i), [], game.dies) !== OnYou;
    const there = i > 0 && !turned[i - 1] && at[i].some((id) => at[i - 1].includes(id));
    const all2 = BEAT[!theirs && f2 !== Aside ? OnYou : leads ? OnThem : f2] * (beat2.lasts ?? 1) * again(run) * (there && (beat2.lasts ?? 1) <= 1 ? THERE : 1) * tempo(to.waited, f2) * (f2 === OnYou ? 1 : swift);
    return leads ? Math.max(all2, Math.min(FLIES, BEAT[OnThem] * (beat2.lasts ?? 1))) : shows ? Math.max(all2, SHOWS) : all2;
  });
  const all = beats.reduce((sum2, b) => sum2 + b, 0);
  const { pace = PACE_MS } = to, lands = (of, has) => (landsAt(game, of, has * pace) ?? 0) / pace;
  let left = all, down = -Infinity;
  inside.forEach(({ beat: beat2 }, i) => {
    if (falls(board(i - 1), board(i), game.dies)) down = DOWN + lands(beat2, beats[i]) - left;
    left -= beats[i];
  });
  if (falls(board(inside.length - 1), step.board, game.dies)) down = DOWN + (inside.length ? 0 : lands(step, SWINGS));
  const still = atIt(steps, n - 1, game, to.still);
  const told = (before2, stands2) => ({ inside, own, turned, before: before2, stands: stands2, beats, still: Math.max(0, down, still - before2 - stands2 - all) });
  const was = n > 1 && others(last) ? last.beats.length ? null : fallsOn(steps[n - 2].board, last.board, newly(n - 1), game.dies) : void 0;
  if (!theirs) {
    return told(step.kind === "turn" ? Math.max(restsIn(steps, n, game), still) : inside.length ? still : 0, inside.length && others(last) && game.goesOn?.(step, last) !== true ? LEFT[OnThem] : 0);
  }
  const f = Math.max(fallsOn(last.board, step.board, points, game.dies), ...on);
  let alike = 0;
  while (others(steps[n - 1 - alike]) && steps[n - 1 - alike].kind === step.kind && !own?.fresh) alike++;
  const faster = again(alike) * tempo(to.waited, f) * (f === OnYou ? 1 : swift);
  const quiet = !inside.length && !own && f === Unseen;
  const bare = !inside.length && step.source === null && step.placement === null && !step.targets.length;
  const before = quiet ? 0 : Math.max(still, step.kind === "turn" ? restsIn(steps, n, game) : 0, does || goesOn && f !== OnYou ? 0 : was === void 0 ? TURNS : was === null ? AFTER_BEATS * (f === OnYou ? 1 : Math.min(1, faster * 1.4)) : LEFT[was] * (was === OnYou ? 1 : faster));
  const shown = own && !inside.some((b) => b.beat.down) ? all : 0;
  const stands = own?.fresh ? Math.max(reads * 0.6, reads - shown * 0.5) : own ? (own.glance ? GLANCE : KNOWN) * faster : bare || quiet || does && !points.length ? 0 : (acts ? ACTS : (goesOn && inside.length ? NOTHING : inside.length ? BEGINS : POINTS)[f]) * faster;
  return told(before, stands);
}

// ../../wt/clankers/frontend/src/table/games/clankers/types.ts
var other = (who) => who === "you" ? "foe" : "you";

// ../../wt/clankers/frontend/src/table/games/clankers/beat.ts
var weighs = ({ nth, of, heavy, kills }) => nth === heavy || !!kills && nth === of - 1;
var closes = ({ nth, of, amount, kills }) => !!kills || of > 3 && nth + amount >= of;
var answered = (all) => all.some(closes) ? 1.6 : Math.max(0.9, 0.97 ** Math.max(0, Math.max(...all.map((a) => a.nth)) - 1));
var volleyOf = (row) => weighs(row) ? 1e3 : Math.max(row.nth === row.of - 1 ? 440 : 215, 600 * 0.77 ** (row.run === 0 ? Math.min(row.nth, 1) : row.nth));
var PACED = (nth) => 1300 * 0.42 * Math.max(0.5, 0.82 ** nth);
var wavesOf = (n, most, steep = 2) => Array.from({ length: Math.min(n, most) }, (_, i, { length } = { length: Math.min(n, most) }) => Math.max(i + 1, Math.round(n * ((i + 1) / length) ** steep)));
var waveMs = ({ nth, full }, kills = false) => kills ? 740 : full ? 560 : Math.max(190, 360 * 0.8 ** nth);
var lastsFor = (ms, run) => {
  const part = ms / PACED(run);
  return run && part <= 0.82 ? part / 0.82 : run ? Math.max(1.001, part) : part;
};
var sum = (of) => of.reduce((n, e) => n + (e.amount ?? 0), 0);
var LEAST2 = 4;
var HEAVY = 3;
var groups = /* @__PURE__ */ new WeakMap();
function groupsOf(step) {
  const log = step.beats ?? [], had = groups.get(log);
  if (had) return had;
  const out = /* @__PURE__ */ new Map();
  groups.set(log, out);
  const tell = (places, rows2) => places.forEach((e, i) => out.set(e, rows2[i] ?? null));
  const waves = (all, most2, run = 0) => {
    const rows2 = wavesOf(all.length, Math.min(most2, Math.round(Math.sqrt(2 * all.length)))).map((end, i, ends) => all.slice(ends[i - 1] ?? 0, end)), size = rows2.map((all2) => all2.reduce((n, e) => n + (e.amount ?? 1), 0)), last = size.pop();
    return rows2.map((all2, nth) => ({ all: all2, nth, of: rows2.length, run: run + nth, full: nth === rows2.length - 1 && last >= HEAVY && last > Math.max(0, ...size) }));
  };
  const repairs = log.filter((e) => e.what === "repair"), mended = repairs.length ? [{ all: repairs, nth: 0, of: 1, run: 0, full: false }] : [];
  const shots = ["you", "foe"].map((side) => log.filter((e) => e.what === "workshop" && e.side === side && !!e.amount && !e.by && !e.answers && e.cause !== "overtime").sort((a, b) => a.amount - b.amount)).filter((row2) => row2.length);
  tell(log.filter((e) => repairs.includes(e) || shots.some((row2) => row2.includes(e))), [...mended, ...shots.flatMap((row2) => waves(row2, mended.length ? 4 : 5))]);
  const struck = new Set(log.flatMap((e) => e.what === "clash" ? [e.attacker, e.blocker] : e.what === "hit" ? [e.robot] : []));
  const rows = [];
  let row = null, follows = false;
  for (const [i, e] of log.entries()) {
    if (e.what === "off" && log[i + 1]?.what === "hit" && log[i + 1].robot === e.robot) continue;
    if (e.what === "hit" && !e.by) {
      if (!row) rows.push({ all: row = [], follows });
      row.push(e);
      follows = true;
      continue;
    }
    row = null;
    if (/^(clash|workshop|repair|off|dry)$/.test(e.what)) follows = false;
  }
  const most = rows.filter(({ all }) => all.length >= LEAST2).length > 1 ? 3 : 5;
  let before = 0;
  for (const { all, follows: follows2 } of rows) {
    if (!follows2) before = 0;
    const row2 = all.length < LEAST2 ? null : waves(all, most, before);
    if (row2) tell(all, row2);
    before += row2?.length ?? all.length;
  }
  const broken = log.filter((e) => e.what === "breaks" && !struck.has(e.robot));
  if (broken.length >= LEAST2) tell(broken, waves(broken, 5));
  return out;
}
var name = (board, id) => {
  const card = id ? board.cards[id] : void 0;
  return card?.called ?? card?.name ?? "a robot";
};
var list = (names) => names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];
var comeOff = (board, parts) => `${parts.map((p) => name(board, p)).join(", ")} ${parts.length > 1 ? "come" : "comes"} off`;
var SHOP = { you: "your workshop", foe: "their workshop" };
var programOf = (step, board, after = board) => {
  const id = step.kind === "run" ? step.source : step.kind === "act" ? step.targets[0] : null;
  return id && (board.cards[id] ?? after.cards[id])?.kind === "program" ? id : null;
};
var sideOf = (board, id) => board.you.robots.includes(id) ? "you" : board.foe.robots.includes(id) ? "foe" : null;
var isGone = (board, id) => id in board.cards && !["you", "foe"].some((who) => board[who].robots.some((r) => r === id || board.cards[r].parts?.includes(id)));
function beat(raw, board, step) {
  const group = groupsOf(step).get(raw), e = group?.all[0] ?? raw, then = step.board;
  if (group === null) return null;
  const wave = group && { nth: group.nth, of: group.of, full: group.full };
  const set = {};
  const gone = [];
  const falls2 = (parts) => {
    const fell = parts.filter((p) => then.yard.includes(p) && !board.yard.includes(p));
    if (!fell.length) return;
    set.yard = [.../* @__PURE__ */ new Set([...set.yard ?? board.yard, ...fell])];
    for (const p of fell) set[p] = then.cards[p];
  };
  const after = (id, off = []) => {
    const side = sideOf(board, id);
    if (!side) return false;
    if (then[side].robots.includes(id)) {
      const now = board.cards[id];
      gone.push(...(now.parts ?? []).filter((p) => !then.cards[id].parts?.includes(p)));
      set[id] = { ...now, ...then.cards[id], sent: now.sent };
      for (const p of then.cards[id].parts) if (then.cards[p]) set[p] = then.cards[p];
    } else {
      gone.push(id, ...board.cards[id].parts ?? []);
      set[`${side}.robots`] = (set[`${side}.robots`] ?? board[side].robots).filter((r) => r !== id);
    }
    falls2([...off, ...then[side].robots.includes(id) ? [] : board.cards[id].parts]);
    return !then[side].robots.includes(id);
  };
  const lossesOf = (side) => {
    const all = step.beats ?? [], loses = (x) => x.side !== side ? 0 : x.what === "workshop" ? x.amount ?? 0 : x.what === "clash" ? x.through ?? 0 : 0;
    let left = board[side].workshop + all.filter((x, i) => i < all.indexOf(raw) || x.answers && isGone(board, x.answers)).reduce((n, x) => n + loses(x), 0);
    return all.filter((x) => loses(x) && left > 0 && (left -= loses(x), true));
  };
  const withAnswers = (b) => {
    const answers = [], late2 = step.beats?.some((x) => x.answers && gone.includes(x.answers));
    if (!late2) return b;
    let { says } = b;
    for (const side of ["you", "foe"]) {
      const row = lossesOf(side).filter((x) => x.answers), mine = row.filter((x) => gone.includes(x.answers)), left = Number(set[`${side}.workshop`] ?? board[side].workshop);
      if (!mine.length || left <= 0) continue;
      const amount = sum(mine), { cause } = mine[0], all = [...new Set(mine.flatMap((x) => x.fires ?? []))], stay = all.filter((id) => then[other(side)].robots.includes(id));
      set[`${side}.workshop`] = Math.max(0, left - amount);
      answers.push({ side, amount, by: stay.length ? stay : all, nth: sum(row.filter((x) => isGone(board, x.answers))), of: sum(row), kills: left <= amount || void 0 });
      says += `; ${cause} takes ${amount} off ${SHOP[side]}`;
    }
    const lasts = b.lasts ?? 1;
    return { ...b, answers, says, lasts: b.kind === "clash" ? b.lasts : !answers.length ? lasts * 0.5 : b.wave ? Math.max(lasts, answers.some(({ kills }) => kills) ? 1.6 : 0) : lasts * answered(answers) };
  };
  const breaks = (ids) => `${list(ids.map((id) => name(board, id)))} ${ids.length > 1 ? "break" : "breaks"}`;
  const throws = (card, by) => {
    const worn = card ? [...board.you.robots, ...board.foe.robots].find((id) => id === card || board.cards[id].parts?.includes(card)) : void 0;
    return worn ?? (card && by ? board[by].core : void 0);
  };
  const nth = step.beats?.indexOf(raw) ?? -1;
  const beside = (way, what, of = e) => {
    const at = step.beats?.indexOf(of) ?? -1, half = at < 0 ? void 0 : step.beats[at + way];
    return half?.what === what && half.robot === of.robot ? half : void 0;
  };
  switch (e.what) {
    case "clash": {
      const off = e.off ?? [];
      const broken = [e.attacker, e.blocker].filter((id) => after(id, off.filter((p) => board.cards[id]?.parts?.includes(p))));
      if (e.through && e.side) set[`${e.side}.workshop`] = Math.max(0, board[e.side].workshop - e.through);
      const lost = off.length ? `; ${comeOff(board, off)}` : "";
      return withAnswers({
        kind: "clash",
        source: e.attacker,
        targets: [e.blocker],
        set,
        lasts: 1.6,
        hit: e.hit,
        back: e.back,
        through: e.through,
        side: e.side,
        off,
        broken,
        says: `${name(board, e.attacker)} hits ${name(board, e.blocker)} for ${e.hit}, and takes ${e.back}${lost}${broken.length ? `; ${breaks(broken)}` : ""}${e.through ? `; ${e.through} goes on into ${e.side ? SHOP[e.side] : "the workshop"}` : ""}`
      });
    }
    case "workshop": {
      if (!e.side || !e.amount || board[e.side].workshop <= 0) return null;
      if (e.answers && isGone(board, e.answers)) return null;
      if (group) {
        const amount = sum(group.all), left = board[e.side].workshop, kills = left <= amount, full = kills || wave.full, causes = [...new Set(group.all.map((x) => x.cause))];
        set[`${e.side}.workshop`] = Math.max(0, left - amount);
        return {
          kind: "blow",
          source: null,
          targets: [board[e.side].core],
          set,
          side: e.side,
          through: amount,
          fires: group.all.flatMap((x) => x.fires && sideOf(board, x.fires) ? [{ id: x.fires, n: x.amount, lob: x.cause === "Riot Mortar" }] : []),
          ...group.of > 1 || kills ? { wave: { ...wave, full }, lasts: lastsFor(waveMs({ nth: group.nth, full }, kills), group.run) } : { lasts: 1.1 },
          says: `${list(causes)} ${causes.length > 1 ? "take" : "takes"} ${amount} off ${SHOP[e.side]}`
        };
      }
      set[`${e.side}.workshop`] = Math.max(0, board[e.side].workshop - e.amount);
      const by = e.by && !e.goes_on && board.cards[e.by] ? e.by : null;
      const row = by && nth >= 0 ? step.beats.filter((x) => x.what === "workshop" && x.side === e.side && !!x.by && !x.goes_on && !!sideOf(step.board, x.by)) : [];
      const at = row.indexOf(e), had = row.slice(0, Math.max(0, at)).reduce((n, x) => n + x.amount, board[e.side].workshop);
      const falls_ = row.findIndex((_, i) => row.slice(0, i + 1).reduce((n, x) => n + x.amount, 0) >= had);
      const of = falls_ < 0 ? row.length : falls_ + 1;
      const beside_ = (way) => {
        const all = [];
        for (let i = nth + way; row.includes(step.beats[i]) && row.indexOf(step.beats[i]) < of; i += way) all.push(step.beats[i]);
        return all;
      };
      const most = Math.max(...row.slice(0, of).map((x) => x.amount)), heavy = row.slice(0, of).reduce((last, x, i) => x.amount === most ? i : last, 0);
      const volley = row.length > 2 && at >= 0 ? { nth: at, of, run: beside_(-1).length, next: beside_(1).map((x) => x.by), heavy, kills: falls_ >= 0 || void 0 } : void 0;
      return {
        kind: "blow",
        source: by,
        targets: [board[e.side].core],
        set,
        lasts: volley ? volleyOf(volley) / PACED(volley.run) : e.cause === "overtime" ? 1.8 : 1.25,
        volley,
        press: e.cause === "overtime" || void 0,
        side: e.side,
        through: e.amount,
        thrown: by || e.goes_on ? void 0 : e.fires,
        says: e.goes_on ? `${e.amount} goes on into ${SHOP[e.side]}` : by ? `${name(board, by)} hits ${SHOP[e.side]} for ${e.amount}` : `${e.cause === "overtime" ? "Overtime" : e.cause} takes ${e.amount} off ${SHOP[e.side]}`
      };
    }
    case "hit": {
      const all = (group?.all ?? [e]).filter((x) => x.robot && sideOf(board, x.robot)), targets = [...new Set(all.map((x) => x.robot))];
      if (!targets.length) return null;
      const wets = e.machine && board.cards[e.machine] ? e.machine : void 0, water = wets && board.cards[wets].water;
      if (water && !step.beats.slice(0, nth).some((x) => x.machine === wets)) set[`${wets}.water`] = water - 1;
      const off = all.flatMap((x) => beside(-1, "off", x)?.off ?? []), broken = targets.filter((id) => after(id, off.filter((p) => board.cards[id].parts?.includes(p))));
      const hits = targets.map((id) => sum(all.filter((x) => x.robot === id))), one = targets.length < 2, source = e.by ?? programOf(step, board) ?? (step.source !== e.robot ? step.source : null);
      return withAnswers({
        kind: "shot",
        source,
        targets,
        set,
        hit: Math.max(...hits),
        ...group && { hits, wave, lasts: lastsFor(waveMs(wave), group.run) },
        broken,
        off,
        home: step.kind === "act" && source === step.source && !!sideOf(board, source) || void 0,
        thrown: wets ?? (source && sideOf(board, source) ? void 0 : throws(source, step.by)),
        says: `${list(targets.map((id) => name(board, id)))} ${one ? "takes" : "take"} ${[...new Set(hits)].join(" or ")}${!broken.length ? "" : one ? " and breaks" : `; ${breaks(broken)}`}${off.length ? `; ${comeOff(board, off)}` : ""}`
      });
    }
    case "off": {
      const now = e.robot ? board.cards[e.robot] : void 0;
      const off = (e.off ?? [e.part]).filter((p) => now?.parts?.includes(p)), side = sideOf(board, e.robot);
      if (!now || !side || !off.length || !off.some((p) => then.yard.includes(p))) return null;
      if (beside(1, "hit")) return null;
      if (then[side].robots.includes(e.robot)) after(e.robot, off);
      else {
        const less2 = (of) => off.reduce((n, p) => n - (board.cards[p]?.[of] ?? 0), now[of]);
        set[e.robot] = { ...now, parts: now.parts.filter((p) => !off.includes(p)), power: less2("power"), body: less2("body") };
        gone.push(...off);
        falls2(off);
      }
      return withAnswers({ kind: "off", targets: [e.robot], set, off, says: `${comeOff(board, off)} ${name(board, e.robot)}` });
    }
    case "breaks": {
      const broken = (group?.all ?? [e]).flatMap((x) => x.robot && sideOf(board, x.robot) ? [x.robot] : []);
      if (!broken.length) return null;
      for (const id of broken) after(id);
      return withAnswers({ kind: "break", targets: broken, set, broken, ...group && { wave, lasts: lastsFor(waveMs(wave), group.run) }, says: breaks(broken) });
    }
    case "dry": {
      if (!e.machine || !e.side || !board[e.side].machines.includes(e.machine)) return null;
      set[`${e.side}.machines`] = board[e.side].machines.filter((id) => id !== e.machine);
      return { kind: "dry", side: e.side, dry: e.machine, set, lasts: 0.8, says: `${name(board, e.machine)} is empty` };
    }
    case "repair": {
      const all = (group?.all ?? [e]).filter((x) => x.robot && x.amount && typeof board.cards[x.robot]?.body === "number"), targets = [...new Set(all.map((x) => x.robot))];
      if (!targets.length) return null;
      const by = targets.map((id) => sum(all.filter((x) => x.robot === id)));
      targets.forEach((id, i) => set[`${id}.body`] = board.cards[id].body + by[i]);
      return { kind: "repair", targets, set, good: true, lasts: 0.72, says: `${list(targets.map((id) => name(board, id)))} ${targets.length > 1 ? "are" : "is"} mended by ${[...new Set(by)].join(" or ")}` };
    }
    default:
      return null;
  }
}
export {
  beat,
  tellingOf
};
