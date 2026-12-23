const id = await start(B, 'scp', 'regular', 7, 'graves', 'nightshift'); await wait(2500); await shot('a-0'); return id + '\n' + await mvs() + '\n' + await things()
