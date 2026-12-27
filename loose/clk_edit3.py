exec(open('/tmp/clk_edit2.py').read().split("edit('src/table")[0])
D='frontend/src/table/games/clankers/'
edit(D+'types.ts', [
('''  through: number;
  attacker_breaks''','''  through: number;
  /** With what each of the two hits when they meet; null for one that breaks on the way, or is not there. */
  attacker_hits_for: number | null;
  blocker_hits_for: number | null;
  attacker_breaks'''),
('''  workshop_after: number;
''','''  workshop_after: number;
  /** And once what stands ready on the attacking side has fired at the end of the turn. */
  workshop_at_the_end_of_the_turn: number;
'''),
])
edit(D+'foresee.ts', [
('''  /** The number a robot's body goes to; 0 and it breaks. */
  body: ReadonlyMap<string, unknown>;
  power''','''  /** The number a robot's body goes to; 0 and it breaks. */
  body: ReadonlyMap<string, unknown>;
  /** What its power goes to; in an attack, with what it hits. */
  power'''),
('''      for (const [id, after, off] of [[lane.attacker, lane.attacker_body_after, lane.attacker_loses], [lane.blocker, lane.blocker_body_after, lane.blocker_loses]] as const) {
        if (!id || typeof after !== 'number') continue;
''','''      for (const [id, after, off, hits] of [[lane.attacker, lane.attacker_body_after, lane.attacker_loses, lane.attacker_hits_for], [lane.blocker, lane.blocker_body_after, lane.blocker_loses, lane.blocker_hits_for]] as const) {
        if (!id || typeof after !== 'number') continue;
        if (typeof hits === 'number') {
          if (hits === (board.cards[id] as Robot | undefined)?.power) power.delete(id);
          else power.set(id, hits);
        }
'''),
('''    const who = struck(attack);
    if (attack.workshop_after !== board[who].workshop) shop[who] = attack.workshop_after;
  }
''','''    // Their attack is followed by the end of their turn, and what fires then is certain as well: one number for both.
    const who = struck(attack), left = who === 'you' ? attack.workshop_at_the_end_of_the_turn : attack.workshop_after;
    if (left !== board[who].workshop) shop[who] = left;
  }
'''),
('''  const conditions: Foreseen['if'] = attack?.by === 'you' && board.phase !== 'blocks' ? { foe: 'if nobody blocks' } : {};
''','''  const conditions: Foreseen['if'] = attack?.by === 'you' && board.phase !== 'blocks' ? { foe: 'if nobody blocks' }
    : attack?.by === 'foe' && attack.workshop_at_the_end_of_the_turn !== attack.workshop_after ? { you: 'when their turn ends' } : {};
'''),
('''  /** Under which condition a workshop goes to its number, where somebody else decides it. */
''','''  /** When a workshop goes to its number, or under which condition, where that is not the move itself. */
'''),
])
edit(D+'index.tsx', [("title: 'What is left of a hit goes on'","title: 'What is left of an attack goes on'")])
edit(D+'beat.ts', [
('''  off?: string[];
}

/** What a beat of ours''','''  off?: string[];
  /** It is what a card's hit on a robot left. */
  goes_on?: boolean;
}

/** What a beat of ours'''),
('''  /** A robot as the move leaves it: smaller, or no longer there. */
''','''  /** What fell off one of them lies in the yard. */
  const falls = (parts: readonly string[]) => {
    const fell = parts.filter((p) => then.yard.includes(p) && !board.yard.includes(p));
    if (!fell.length) return;
    set.yard = [...new Set([...((set.yard as string[] | undefined) ?? board.yard), ...fell])];
    for (const p of fell) set[p] = then.cards[p];
  };
  /** A robot as the move leaves it: smaller, or no longer there. */
'''),
('''    const fell = [...off, ...(then[side].robots.includes(id) ? [] : (board.cards[id] as Robot).parts)].filter((p) => then.yard.includes(p) && !board.yard.includes(p));
    if (fell.length) {
      set.yard = [...new Set([...((set.yard as string[] | undefined) ?? board.yard), ...fell])];
      for (const p of fell) set[p] = then.cards[p];
    }
    return''','''    falls([...off, ...(then[side].robots.includes(id) ? [] : (board.cards[id] as Robot).parts)]);
    return'''),
('''      const lost = off.length ? `; ${off.map((p) => name(board, p)).join(', ')} ${off.length > 1 ? 'come' : 'comes'} off` : '';
''','''      const lost = off.length ? `; ${comeOff(board, off)}` : '';
'''),
('''      const by = e.by && board.cards[e.by] ? e.by : null;
''','''      const by = e.by && !e.goes_on && board.cards[e.by] ? e.by : null;
'''),
('''        says: by ? `${name(board, by)} hits ${SHOP[e.side]} for ${e.amount}` : ''','''        says: e.goes_on ? `${e.amount} goes on into ${SHOP[e.side]}` : by ? `${name(board, by)} hits ${SHOP[e.side]} for ${e.amount}` : '''),
('''      return { kind: 'shot', source: step.source !== e.robot ? step.source : null,''','''      return { kind: 'shot', source: e.by ?? (step.source !== e.robot ? step.source : null),'''),
('''      if (!now?.parts?.includes(e.part!)) return null;
      after(e.robot!, [e.part!]);
      return { kind: 'off', targets: [e.robot!], set, off: [e.part!], says: `${name(board, e.part)} comes off ${name(board, e.robot)}` };
''','''      const off = (e.off ?? [e.part!]).filter((p) => now?.parts?.includes(p)), side = sideOf(board, e.robot!);
      if (!now || !side || !off.length) return null;
      if (then[side].robots.includes(e.robot!)) after(e.robot!, off);
      else { // the hit that takes them off breaks it as well, and that is seen next
        const less = (of: 'power' | 'body') => off.reduce((n, p) => n - (board.cards[p]?.[of] ?? 0), now[of]);
        set[e.robot!] = { ...now, parts: now.parts.filter((p) => !off.includes(p)), power: less('power'), body: less('body') };
        falls(off);
      }
      return { kind: 'off', targets: [e.robot!], set, off, says: `${comeOff(board, off)} ${name(board, e.robot)}` };
'''),
('''const SHOP: Record<Who''','''const comeOff = (board: Clankers, parts: readonly string[]) => `${parts.map((p) => name(board, p)).join(', ')} ${parts.length > 1 ? 'come' : 'comes'} off`;
const SHOP: Record<Who'''),
])
