return (await st()) + '\n' + (await steps()).slice(-5).map((s) => `${s.n} ${s.by} ${s.kind} ${s.label} ${JSON.stringify(s.beats)}`).join('\n')
