const s = await g.now(); return JSON.stringify(s.moves.filter((m) => m.source === 't1' || m.why_not).slice(0, 12), null, 0)
