await g.launch('b2', 3, 150); const a = await g.look('t1a');
await g.launch('b1', 3, 250); 
await g.pull('f1','depth_3',{name:'t1dive'}); const c = await g.look('t1b'); return a + '\n=====\n' + c
