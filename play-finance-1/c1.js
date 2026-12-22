// a small language, one act a line: play NAME [> TARGET|x,y] ; attack A, B ; block MINE > THEIRS ; borrow NAME ; repay NAME ; end ; shot N ; read A, B
S.act = async (text) => {
  const out = [];
  const find = async (n) => { const [nm, i] = n.trim().split('#'); const a = (await S.at(nm)).filter(e => !e.h); if (!a.length) throw new Error('not there: ' + n); return a[+(i || 0)]; };
  for (const raw of text.trim().split('\n')) {
    const line = raw.trim(); if (!line) continue; const [verb, ...rest] = line.split(' '); const arg = rest.join(' ');
    if (verb === 'play') {
      const [n, t] = arg.split('>').map(s => s.trim()); let x = 864, y = 560;
      if (S.phone) { x = 195; y = 420; }
      if (t) { if (/^\d+,\d+$/.test(t)) [x, y] = t.split(',').map(Number); else { const f = await find(t); x = f.x; y = f.y; } }
      await S.play(n, x, y, 'hold'); await sleep(2600);
    } else if (verb === 'attack') { out.push(await S.attack(...arg.split(',').map(s => s.trim()))); }
    else if (verb === 'block') { const [a, b] = arg.split('>'); const f = await find(a), t = await find(b); await S.drag(f.x, f.y, t.x, t.y, 'hold'); await sleep(1200); }
    else if (verb === 'borrow' || verb === 'repay') {
      const f = await find(arg);
      const slips = await S.page.$$eval('[data-move]', a => a.map(e => { const r = e.getBoundingClientRect(); return [e.getAttribute('data-move'), r.x + r.width / 2, r.y + r.height / 2]; }));
      const mine = slips.filter(s => s[0].includes(verb)).sort((p, q) => Math.abs(p[1] - f.x) - Math.abs(q[1] - f.x));
      if (!mine.length) throw new Error('no ' + verb); const near = mine.filter(s => s[0].split(',')[1] === mine[0][0].split(',')[1]).sort((p, q) => p[1] - q[1])[0];
      await S.page.mouse.click(near[1], near[2]); await sleep(1700);
    } else if (verb === 'end') { out.push(await S.lines()); }
    else if (verb === 'shot') { await S.shot(arg); }
    else if (verb === 'read') { out.push((await S.read(arg.split(',').map(s => s.trim()))).split('\n').map(l => l.slice(0, 22) + ' .. ' + l.slice(-340)).join('\n')); }
  }
  S.n++; await S.shot('now'); return out.join('\n') + '\n' + (await S.info());
};
return 'ok';
