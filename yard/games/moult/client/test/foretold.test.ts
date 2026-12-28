// What the fight's page foretells is what happens, read off the page itself: she takes a card up, reads Moult or End turn, presses it, and
// the next page has what the last one said. In every room, with every card and every relic somewhere among them. Of December 2026: a player
// hit the Trap-jaw and was not told that the jaws would go off at once; one had 27 Shell on, thought to keep 20 and woke with 9; End turn said
// nothing in any fight, for the page's own observation had lost it; the snail's lid broke with the last card, and only then was read what
// comes (all 23); a foe that gets into a new suit as she moults was shown with the health of the old one (24).

import { expect, it } from "vitest";
import type { EncounterView } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { SHELLS } from "../../deals/index.ts";
import { beastsIn } from "../../mechanics/beasts.ts";
import { viewOf } from "../../mechanics/moult.ts";
import type { ShellId } from "../../mechanics/shells.ts";
import type { Tried } from "../engine.tsx";
import { wouldWear } from "../stage/worth.ts";
import { encounterOf, intentOf, landing, plateShown } from "../table.tsx";
import * as lab from "../../test/helpers/fight.ts";
import type { Open } from "./page.tsx";
import { ROOMS, draw, encOf, fight, open, press } from "./page.tsx";

const CARDS = Object.values(game.content.cards).filter((c) => c.type !== "junk" && !c.id.startsWith("jar_")).flatMap((c) => [c.id as string, `${c.id}+`]), RELICS = Object.keys(game.content.relics);
const some = (from: readonly string[], n: number, at: number): readonly string[] => Array.from({ length: n }, (_, i) => from[(at * n + i) % from.length]!);

const MOULT = "mech:moult:moult";
const num = (page: string, re: RegExp): number | null => ((m) => (m === null ? null : Number(m[1])))(re.exec(page));
/** Of each foe the part of the page that begins with this, up to the next one's. */
const perFoe = (page: string, starts: string): ReadonlyMap<string, string> => new Map(page.split(`${starts}="`).slice(1).map((x) => [x.slice(0, x.indexOf('"')), x]));
const range = (m: RegExpExecArray | null, none: number): readonly [number, number] => (m === null ? [none, none] : [Number(m[1]), Number(m[2] ?? m[1])]);
/** What stands on the page of her and of each foe. */
function read(page: string) {
  const costs = /data-region="end-costs"[^>]*aria-label="([^"]*)"/.exec(page)?.[1] ?? "", shell = num(page, /data-region="shell"[^>]*aria-label="Shell (\d+)/)!;
  return {
    hp: num(page, /data-value-of="player\.hp">(\d+)/)!, shell, limbs: num(page, /data-limbs="(\d+)"/)!, goes: num(page, /data-limbs="\d+" data-go="(\d+)"/) ?? 0,
    might: num(page, /aria-label="Might (\d+)\.[^>]*data-status-of="player"/) ?? 0, gets: num(page, /aria-label="(?:\d+ damage, )?(\d+) Might/) ?? 0,
    loses: range(/lose (\d+)(?: to (\d+))? health/.exec(costs), 0), wakes: range(/data-wakes="(\d+)(?:–(\d+))?"/.exec(page), shell),
    /** Her health after the card taken up, where that takes some. */
    went: num(page, /data-region="her-says"[^>]*><span>\d+ → (\d+)/),
    foes: new Map([...page.matchAll(/data-value-of="(e\d+)\.hp">(\d+)/g)].map((m) => [m[1]!, Number(m[2])])),
    /** What a card taken up says it would leave each foe with. */
    left: new Map([...perFoe(page, "data-plate-of")].flatMap(([id, x]) => ((n) => (n === null ? [] : [[id, n] as const]))(num(x, /data-region="play-says"[^>]*>\d+ → (\d+)/)))),
    /** What stands over each foe's head. */
    over: new Map([...perFoe(page, "data-intent-of")].map(([id, x]) => [id, [...x.split("</div>")[0]!.matchAll(/data-chip-glyph="(\w+)"(?: data-chip-n="(\d+)")?(?: data-chip-times="(\d+)")?/g)].map((m) => `${m[1]} ${m[2] ?? ""}x${m[3] ?? 1}`).join()])),
  };
}
const fighting = (store: Open): EncounterView | null => encounterOf(store.getSnapshot().obs);
/** Over each foe's head and at its feet, with this as the fight she looks ahead to. */
const plates = (enc: EncounterView, then: EncounterView | null) => enc.enemies.map((e) => ((p) => [e.uid, p.hp, p.maxHp, p.intent?.chips.map((c) => [c.glyph, c.n, c.times]), p.statuses.map((c) => [c.glyph, c.n])])(plateShown(e, then, null, enc, [], false)));
const over = (e: EncounterView["enemies"][number], enc: EncounterView) => landing(intentOf(e.intent, false, e.traits), e, enc)?.chips ?? [];
const trait = (enc: EncounterView, foe: number, id: string): number | null => enc.enemies.find((e) => e.uid === foe)?.traits?.find((t) => t.id === id)?.n ?? null;

/** What went otherwise than the page said in these rooms, and what of it was looked at. */
function walk(rooms: readonly string[], act: number, shell?: ShellId): { readonly wrong: readonly string[]; readonly met: Readonly<Record<string, number>> } {
  const wrong: string[] = [], met: Record<string, number> = { cards: 0, struck: 0, moults: 0, looked: 0, turns: 0, less: 0 };
  const meets = (what: string): void => void (met[what] = (met[what] ?? 0) + 1);
  for (const [i, room] of rooms.entries()) {
    const relics = some(RELICS, 2, 3 * i + act), state = fight(room, { cards: `cut cut cut+ ${some(CARDS, 11, 3 * i + act).join(" ")}`, relics, n: i + 1, hp: 900, shell });
    // Low enough that some fall, climb out or change on the way.
    for (const e of encOf(state).enemies) e.hp = Math.ceil(e.maxHp / 2);
    // And with some Shell to moult out of, also where a relic lets her come with none.
    encOf(state).player.block ||= 12;
    const store = open(state);
    for (let n = 0; n < 9 && fighting(store) !== null; n++) {
      const { legal, obs } = store.getSnapshot(), was = obs as Tried, enc = encounterOf(was)!, every = legal.filter((l) => l.action.t === "play"), tells = every.filter((l) => was.heeds?.[l.key] !== undefined || (was.hers?.[l.key]?.health ?? 0) > 0), plays = n % 2 === 0 && tells.length > 0 ? tells : every, can = (key: string) => legal.find((l) => l.key.startsWith(key))?.key;
      const does = (n % 3 === 2 || plays.length === 0 ? can("endTurn") : n % 5 === 1 ? can(MOULT) : undefined) ?? (plays.length === 0 ? legal[0]! : plays[(n * 5 + i) % plays.length]!).key;
      const [does_, card, foe] = does.split(":");
      if (does_ === "play") store.send({ kind: "local", msg: { t: "aim", card: Number(card) } } as never);
      const now = read(draw(store)), heeds = was.heeds?.[does], wears = does_ === "play" ? wouldWear(store.getSnapshot().model, Number(card)) : null;
      press(store, does);
      const next = fighting(store);
      if (next === null) break;
      const page = draw(store), then = read(page), said = (what: string, told: unknown, is: unknown): void => { if (JSON.stringify(told) !== JSON.stringify(is)) wrong.push(`${room} ${n} ${does}: ${what} ${JSON.stringify(told)}, and it was ${JSON.stringify(is)}`); };
      const none = /NaN|undefined|Infinity|\b999\b/.exec(page.replace(/<style.*?<\/style>|style="[^"]*"/gs, ""));
      said("a number that is none", null, none && none.input.slice(Math.max(0, none.index - 60), none.index + 30));
      if (does_ === "endTurn") {
        meets("turns");
        // What stands over each foe's head is what comes from it, where nothing of hers turns it aside; and next turn's blow, told at each hit of it.
        const v = viewOf(enc)! as ReturnType<typeof viewOf> & { readonly door?: unknown };
        if (enc.incoming.unknown.length === 0 && v!.front === null && v!.turned.length === 0 && v!.shut.length === 0 && v!.slip + v!.decoys === 0 && v!.door == null) for (const e of enc.enemies) {
          const chips = over(e, enc), cutsHer = beastsIn(enc)?.cuts?.on === "her", sum = chips.filter((c) => c.glyph === "hit" || (c.glyph === "cutsOther" && cutsHer)).reduce((all, c) => all + c.n! * c.times, 0);
          said(`over ${e.name}`, sum, enc.incoming.bySource.filter((x) => x.actor === e.uid).reduce((all, x) => all + x.total, 0));
        }
        for (const e of enc.enemies) {
          const blow = (e.enemy as string) === "kings_leg" || over(e, enc).some((c) => c.glyph === "inTurns") ? [] : over(e, enc).filter((c) => c.glyph === "winds").flatMap((c) => [...c.tip.matchAll(/(\d+) damage(?:, (\d+) times)?/g)].map((m) => `${m[1]} x${m[2] ?? 1}`)), at = next.enemies.find((x) => x.uid === e.uid);
          // One that falls of itself before it strikes says that nothing comes.
          const comes = at === undefined || at.intent?.nothing === "falls" ? [] : intentOf(at.intent, false, at.traits)?.chips.filter((c) => c.glyph === "hit" && c.n !== null).map((c) => `${c.n} x${c.times}`) ?? [];
          if (blow.length > 0 && comes.length > 0) { meets("told"); said(`${e.name} next turn`, blow, comes); }
        }
        const lost = Math.max(0, now.hp - then.hp), within = ([least, most]: readonly [number, number], is: number): boolean => is >= least && is <= most, woken = was.wakes!()!;
        if (then.shell < now.shell) meets("less");
        said("she loses", within(now.loses, lost) ? lost : now.loses, lost);
        said("she wakes with", within(now.wakes, then.shell) ? then.shell : now.wakes, then.shell);
        said("limbs", now.limbs - now.goes, Math.min(now.limbs, then.limbs));
        // While End turn is pointed at she stands as she then does: all that is on her hard, and with that health and those limbs.
        const her = (e: EncounterView, hp: number) => { const v = viewOf(e)!; return [v.shell, v.old, v.limbs, v.moult.might, hp]; };
        if (now.loses[0] === now.loses[1]) said("she stands with", her(woken.enc, woken.hp), her(next, then.hp));
      } else if (does === MOULT) {
        meets("moults");
        said("Might", now.gets, then.might - now.might);
        // Whoever an old shell has felled stands there no more, and has a part in what the others do then.
        const stands = enc.enemies.filter((e) => next.enemies.some((x) => x.uid === e.uid)), felled = stands.length < enc.enemies.length;
        said("over the foes", plates({ ...enc, enemies: stands }, was.climb!), plates(next, null));
        // What the note of one that smells a moult says it does then.
        for (const e of felled ? [] : enc.enemies) {
          const tells = /: [^:]*?(\d+)(?:, (\d+) times)?\.$/.exec(e.traits?.find((t) => t.id === "smells_moult")?.says ?? ""), hits = next.enemies.find((x) => x.uid === e.uid)?.intent?.parts.flatMap((p) => (p.part === "hit" ? [`${p.perHit} x${p.hits}`] : [])) ?? [];
          if (tells !== null && viewOf(enc)!.moult.smells.includes(e.uid)) { meets("smelt"); said(`${e.name} then hits for`, [`${tells[1]} x${tells[2] ?? 1}`], hits); }
        }
        if (JSON.stringify(plates(enc, null)) !== JSON.stringify(plates(next, null))) meets("looked");
      } else if (does_ === "play" && was.tries![does] !== undefined) {
        meets("cards");
        // One that goes on without its head has no health on the page.
        for (const [id, hp] of now.foes) if ((foe === undefined || id === foe) && (then.foes.has(id) || !then.over.has(id))) said(`${id} is left with`, now.left.get(id) ?? hp, then.foes.get(id) ?? 0);
        // Where it hangs on whom the card goes to, the page says it once she holds it over him.
        if (now.went !== null) meets("struck");
        said("her health", now.went ?? now.hp - was.hers![does]!.health, Math.min(then.hp, now.hp));
        if (foe === undefined) said("her Shell", wears, then.shell > now.shell ? then.shell : null);
        if (foe === undefined) for (const [id, signs] of now.over) if (then.over.has(id)) said(`over ${id}`, signs, then.over.get(id));
        // The sign that stands over a foe with the card held to it.
        if (heeds !== undefined) {
          meets(heeds.sign);
          const at = next.enemies.find((e) => e.uid === heeds.foe), hit = at?.intent?.parts.find((p) => p.part === "hit"), carried = beastsIn(next)?.carried;
          if (heeds.sign === "pairs") said("pairs", heeds.n, trait(next, heeds.foe, "pairsLeft"));
          if (heeds.sign === "carries") said("to the next one", heeds.n, trait(next, heeds.foe, "toNext"));
          if (heeds.sign === "loosens") said("hers again", heeds.n, carried!.owes - beastsIn(enc)!.carried!.owes);
          if (heeds.sign === "hit") said("comes out", [heeds.n, heeds.times ?? 1], hit?.part === "hit" ? [hit.perHit, hit.hits] : null);
          if (heeds.sign === "shutDoor" || heeds.sign === "strikesFirst") said("no blow", null, hit ?? null);
        }
        const ball = beastsIn(enc)?.ball;
        if (ball != null) said("the ball is at", was.balls![does], beastsIn(next)?.ball?.n ?? 0);
      }
    }
  }
  return { wrong, met };
}
it.each([1, 2, 3])("in every room of act %i", (act) => {
  const { wrong, met } = walk(ROOMS.filter((r) => r.startsWith(`a${act}`)), act);
  expect(wrong).toEqual([]);
  // It looked at something of each.
  expect(Object.values(met).filter((n) => n === 0)).toEqual([]);
});
// Every fifth room for each, or all of them: SHELLS=all.
it.each(Object.keys(SHELLS) as ShellId[])("in the shell of the %s", (shell) => {
  const { wrong, met } = walk(ROOMS.filter((_, i) => process.env["SHELLS"] === "all" || i % 5 === Object.keys(SHELLS).indexOf(shell)), 1, shell);
  expect(wrong).toEqual([]);
  expect(met["moults"]).toBeGreaterThan(0);
});

// 27 December: with two of three darts of 6 sure to miss, the sign said two of 3 and its note gave a fence for it that had been used up.
it("hits that miss leave the others as they were", () => {
  const wrong: string[] = [];
  let met = 0;
  // Loy knows where to hit you.
  for (const room of ROOMS.filter((r) => !r.startsWith("a3_loy"))) {
    const hits = (slip: number): readonly string[][] => {
      const state = fight(room, { cards: "cut", hp: 900 });
      (encOf(state).mech as unknown as { moult: { slip: number } }).moult.slip = slip;
      const enc = encounterOf(open(state).getSnapshot().obs)!;
      return enc.enemies.map((e) => over(e, enc).filter((c) => c.glyph === "hit").map((c) => `${c.n} x${c.times} ${/Fence/.exec(c.tip)?.[0] ?? ""}`));
    };
    const [[one] = []] = hits(0), [, n, times] = /^(\d+) x(\d+)/.exec(one ?? "") ?? [];
    if (times === undefined || Number(times) < 2) continue;
    met++;
    const [[then] = []] = hits(Number(times) - 1);
    if (then !== `${n} x1 `) wrong.push(`${room}: ${one}, and with all but one missing ${then}`);
  }
  expect(wrong).toEqual([]);
  expect(met).toBeGreaterThan(2);
});

// 28: over the Doorhead, let move twice, stood that it keeps the door, and it struck for 33 as well.
it("over one that is let move twice stand both its moves, and they come to what End turn counts", () => {
  const wrong: string[] = [];
  for (const room of ROOMS) for (let s = lab.fight(room, "", { hp: 9000, shell: 0 }), turn = 1; turn <= 3 && lab.inFight(s); turn++, s = lab.end(lab.wears(s, 0))) {
    const has = lab.holding(lab.wears(s, 0), "twomoves"), { enemies } = lab.page(has);
    enemies.forEach(({ uid, enemy }, k) => {
      const at = enemies.length === 1 ? undefined : `${k + 1}`;
      if (!lab.able(has, at === undefined ? "twomoves" : `twomoves@${at}`)) return;
      const enc = lab.page(lab.play(has, "twomoves", at)), chips = over(enc.enemies.find((e) => e.uid === uid)!, enc);
      const sum = chips.filter((c) => c.glyph === "hit" || (c.glyph === "cutsOther" && beastsIn(enc)?.cuts?.on === "her")).reduce((n, c) => n + c.n! * c.times, 0), comes = enc.incoming.bySource.filter((x) => x.actor === uid).reduce((n, x) => n + x.total, 0);
      if (enc.enemies.find((e) => e.uid === uid)?.traits?.some((t) => t.id === "then") === true && sum !== comes) wrong.push(`${room} ${turn} ${enemy}: ${sum}, and ${comes} comes`);
    });
  }
  expect(wrong).toEqual([]);
});
