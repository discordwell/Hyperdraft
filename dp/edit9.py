exec(open('/tmp/dp/edit1.py').read().split("sub('src/engine/depths_core.py'")[0])
D='frontend/src/table/games/depths/'
sub(D+'beats.ts', [
('''whose, how, says: `${card} strikes`,''','''whose, how, says: step.kind === 'play' ? null : `${card} strikes`,'''),
('''      return { kind, to: id, set: { [`${side}.boats`]: boats.includes(id)''','''      const says = id === step.source ? null : `${then.name} is launched`;
      return { kind, to: id, says, set: { [`${side}.boats`]: boats.includes(id)'''),
])
sub(D+'depths.css', [
('''.t-table[data-game=depths] .t-door-nav a {''','''.t-table[data-game=depths] .t-door-head > .t-door-record { align-self: start; color: #fff9e4; text-shadow: 0 1px 2px rgb(8 30 40 / .9), 0 0 14px rgb(8 30 40 / .8); }
.t-table[data-game=depths] .t-door-nav a {'''),
])
