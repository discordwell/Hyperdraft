await g.pull('b7','shot',{name:'g1'}); await wait(1200); await shot('g2'); let s = await g.look('t4a'); return s.split('last:')[0] + s.split('\n').slice(-9).join('\n')
