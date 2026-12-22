// my turn 3: look at their Flagship is not needed, it is seen; fire with Umbra, launch, dive
await g.pull('b4','f0',{name:'h1'}); await wait(1500); await shot('h2'); await g.launch('b8',3,150); await g.pull('f1','f0'); await g.way(1); await shot('h3'); const a = await g.look('t5a'); await g.end(); await wait(1500); return a.split('last:')[0] + '\n=====\n' + await g.look('t5b')
