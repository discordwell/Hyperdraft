return (await g.now()).moves.map((m) => m.id + ' ' + m.why_not).join('\n')
