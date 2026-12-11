// A played run as game state, one block a turn (the owner, BRIEF 5.13, 2026-12-06: "It can just be the game state:
// what's played, what happens on each turn, and what cards they choose. Basically what are their options, what do they
// do, and what's the status?"). A run is its start and its ordered actions (the session log); this replays them through
// `replay`, every hash checked, so each block is what the screen showed then:
//
//   D<day> <case> (<tier>) HP <hp>, relics <...>
//   T<n> HP <hp> B<block> E<energy>/<per turn> D<drunk> [your statuses] | case: <open steps, placed/size> | held ...
//      foes: <name> <hp>/<max> +<block>b [statuses] -> <intent as it lands> ; ... | incoming <total>/<after Block>
//      mech: <the modules' own lines, notes left out, one after another> (a game whose modules say nothing has none)
//      hand: <card>(<cost> <symbols>)P paired, M marked to miss, X dead symbols   (the turn's options)
//      did: <what was done, in order, with the HP each blow took>
//      then: <what the spend placed>; <what landed on you>
//   END: <how the case closed>
//
// Energy (E), Drunk (D) and what the spend placed are the chassis's parts: a game that does not use one (core
// chassis.ts unusedParts) has it left out, and a "then" with nothing in it is not written.
//
// Between fights, each day's choice and what it gave, one line each.

import type { EncounterView, Game, GameState } from "@yard/core";
import { cardLabel, gameForRun, observe } from "@yard/core";
import type { LogLine, SessionMeta } from "./session.ts";
import { replay } from "./session.ts";

const short = (s: Readonly<Record<string, number>>): string =>
  Object.entries(s)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${k[0]!.toUpperCase()}${k.slice(1, 3)}${v}`)
    .join(" ");

/** Whether the game uses a part of the chassis's (core chassis.ts unusedParts): one it does not is left out of the record. */
const uses = (v: EncounterView, part: NonNullable<EncounterView["unused"]>[number]): boolean => !(v.unused ?? []).includes(part);

function statusLine(v: EncounterView, hp: number): string {
  const open = v.beats.filter((b) => b.state === "open").flatMap((b) => b.steps).filter((x) => !x.filled).map((x) => `${x.name} ${x.placed}/${x.size ?? "Defeat"}`);
  const held = v.held.symbols.length + v.held.wilds > 0 ? ` | held ${[...v.held.symbols, ...Array<string>(v.held.wilds).fill("wild")].join(",")}` : "";
  const st = short(v.statuses);
  // HG (ask T5-chassis-text 3): energy and Drunk only for a game that has them; "B0 E0/0 D0" on a game with neither.
  const energy = uses(v, "energy") ? ` E${v.energy}/${v.energyPerTurn}` : "";
  const drunk = uses(v, "drunk") ? ` D${v.drunk}` : "";
  return `T${v.turn} HP ${hp} B${v.block}${energy}${drunk}${st === "" ? "" : ` ${st}`} | case: ${open.join("; ") || "-"}${held}`;
}

function foesLine(v: EncounterView): string {
  const one = (e: EncounterView["enemies"][number]) => {
    const st = short(e.statuses);
    return `${e.cast ?? e.name} ${e.hp}/${e.maxHp}${e.block > 0 ? ` +${e.block}b` : ""}${st === "" ? "" : ` [${st}]`} -> ${e.justIn ? "just in, then " : ""}${e.intent?.text ?? "hidden"}`;
  };
  return `${v.enemies.map(one).join("; ") || "none"} | incoming ${v.incoming.total}/${v.incoming.afterBlock}`;
}

/**
 * The modules' own lines (core mechanic.ts narrate, as the screen prints them), notes left out: a game's state that the
 * chassis's lines do not carry (beast T5 r2, S12: its turn blocks had no bars, Fright, push or who was held). Null when
 * its modules say nothing.
 */
function mechLine(v: EncounterView): string | null {
  const said = (v.mechLines ?? []).map((l) => l.trim()).filter((l) => l !== "" && !l.startsWith("Note:"));
  return said.length === 0 ? null : said.join(" | ");
}

/** A turn block's state lines: the status line, the foes, the modules' line where they have one, the hand. */
function stateLines(v: EncounterView, hp: number): string[] {
  const m = mechLine(v);
  return [statusLine(v, hp), `   foes: ${foesLine(v)}`, ...(m === null ? [] : [`   mech: ${m}`]), `   hand: ${handLine(v)}`];
}

function handLine(v: EncounterView): string {
  return v.hand.map((h) => `${cardLabel(h)}(${h.cost ?? "-"} ${h.symbols.join("/") || "-"})${h.paired ? "P" : ""}${h.miss !== null ? "M" : ""}${h.deadSymbols.length > 0 ? "X" : ""}`).join(" ");
}

/** The turn record of a session: `tiers` keeps only those fights' turn blocks (the days stay). */
export function turnRecord(base: Game, meta: SessionMeta, lines: readonly LogLine[], opts: { readonly tiers?: ReadonlySet<string> } = {}): string[] {
  const out: string[] = [];
  const view = (s: GameState): EncounterView | null => {
    const v = observe(gameForRun(base, s.run), s).screen;
    return v.view === "encounter" ? v : null;
  };
  const header = (s: GameState, v: EncounterView, tier: string): boolean => {
    out.push(`D${s.run.day} ${v.case.name} (${tier}) HP ${s.run.hp}, relics ${s.run.relics.join(", ") || "none"}`);
    const show = opts.tiers === undefined || opts.tiers.has(tier);
    if (show) out.push(...stateLines(v, s.run.hp));
    return show;
  };
  let show = true;
  let did: string[] = [];
  replay(base, meta, lines, {
    visit: ({ line, before, after }) => {
      const vb = view(before);
      const va = view(after);
      const tierOf = (v: EncounterView) => base.content.cases[v.case.id]?.tier ?? "normal";
      if (line.line === 1 && vb !== null) show = header(before, vb, "cold open");
      if (vb === null && va !== null) {
        show = header(after, va, tierOf(va));
        did = [];
        return;
      }
      if (vb === null) {
        out.push(`  ${line.action}${line.happened.length > 0 ? ` -> ${line.happened.filter((h) => !h.startsWith("New lead")).slice(0, 3).join(" ")}` : ""}`);
        return;
      }
      const dealt = line.happened.flatMap((h) => /takes (\d+)/.exec(h)?.[1] ?? []).reduce((a, b) => a + Number(b), 0);
      did.push(`${line.action.replace(/^play /, "").replace(/ #\d+/g, "")}${dealt > 0 ? ` (${dealt})` : ""}`);
      if (va !== null && va.turn === vb.turn) return;
      if (show) {
        const placed = line.happened.filter((h) => /^\d+ on |Hunch|Floor|is filled|held/.test(h)).join("; ");
        const took = line.happened.filter((h) => /you take \d+|off your HP/.test(h)).join(" ");
        // A game that spends nothing places nothing (spendLimit unused): its line says only what landed, if anything did.
        const spends = uses(vb, "spendLimit");
        const then = spends ? `${placed || "nothing placed"}${took === "" ? "" : `; ${took}`}` : took;
        out.push(`   did: ${did.join(" · ")}`, ...(then === "" ? [] : [`   then: ${then}`]));
        if (va !== null) out.push(...stateLines(va, after.run.hp));
      }
      did = [];
      if (va === null) out.push(`   END: ${line.happened.filter((h) => /Case closed|Case passed|heal|run is lost|You go down/.test(h)).join(" ")}`);
    },
  });
  return out;
}
