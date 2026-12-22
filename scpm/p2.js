const out = []
for (const [deck, want] of [['secondchance', ['The Doorbreaker Team']], ['corridor', ['The Doorbreaker Team', 'The Midnight Budget']], ['corridor', ['The Doorbreaker Team', 'The Blindfold Theater']], ['blackfiles', ['The Rook Bullet', 'The Blindfold Theater']], ['blackfiles', ['The Blindfold Theater']]])
  for (let seed = 1; seed < 160; seed++) {
    const r = await page.evaluate(async ([deck, seed]) => { const j = await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'scp', deck, foe_deck: 'graves', level: 'regular', seed }) })).json(); const p = await (await fetch(`/api/table/${j.id}?since=-1`)).json(); const b = p.steps.at(-1).board; return b.you.hand.map((c) => b.cards[c].name + (b.cards[c].bite ? ` ${b.cards[c].door}${b.cards[c].bite}` : '')) }, [deck, seed])
    if (want.every((w) => r.some((n) => n.startsWith(w)))) { out.push([deck, seed, r]); break }
  }
return out
