WAIT = 20
def choose(m, st):
    b = m.board(); moves = [x for x in m.legal() if not x.disabled_reason]; by = {}
    for x in moves: by.setdefault(x.kind, []).append(x)
    n = b['turn']; me, foe = len(b['you']['creatures']), len(b['foe']['creatures'])
    if 'keep' in by: return by['keep'][0]
    if b['ask'] and b['ask']['kind'] == 'block':
        guards = by.get('guard', [])
        if st.get('t') != n: st.update(t=n, g=0)
        now = b['combat']['result']
        best = None
        for g in guards[:14] if st['g'] < 4 else []:
            r = m.preview(g.id)['board']['combat']['result'] if m.preview(g.id)['ok'] else None
            if not r: continue
            mine = set(b['you']['creatures']); lost = len(mine & set(r['dies'])) - len(mine & set(now['dies'])); won = len(set(r['dies']) - mine) - len(set(now['dies']) - mine); saved = r['you'] - now['you']
            v = 3 * won - 2.4 * lost + 0.45 * saved + (50 if now['you'] <= 0 < r['you'] else 0)
            if v > 0.3 and (best is None or v > best[0]): best = (v, g)
        if best: st['g'] += 1; return best[1]
        return by.get('block', by.get('pass', moves))[0]
    lands = [x for x in moves if x.label.startswith('Play ')]
    if lands: return lands[0]
    casts = [x for x in by.get('cast', [])]
    def worth(x):
        c = b['cards'].get(x.source or '', {}); mine = set(b['you']['creatures']) | {b['you']['id']}
        if any(t in mine for t in x.targets) and 'Creature' not in c.get('types', []): return -1
        return (10 if 'Creature' in c.get('types', []) else 3) + (c.get('power') or 0)
    casts = [x for x in casts if worth(x) >= 0]
    if casts and b['active'] == 'you': return max(casts, key=worth)
    if 'attack' in by and any(x.attackers for x in by['attack']) : return by['attack'][0]
    if b['active'] == 'you' and 'send_all' in by and st.get('sent') != n and n >= WAIT and me >= 5:
        r = m.preview(by['send_all'][0].id); res = r['ok'] and (r['board'].get('combat') or {}).get('result')
        st['sent'] = n
        return by['send_all'][0]
    for k in ('choose', 'pick', 'done', 'first', 'attack', 'pass', 'end', 'combat'):
        if k in by: return by[k][0]
    return moves[0]
