import os
p=os.path.expanduser('~/lab/m10/sc10.mjs'); s=open(p).read()
s=s.replace("});\nSCENES.mvivh","""  warp: { lay: { you: { hand: ['Quantum Riddler', 'Quantum Riddler'], board: N(6, 'Island'), library: lib('Island') }, foe: { board: N(5, 'Mountain'), library: lib('Mountain') }, decks: [AZ, RE] }, before: [['says', ['.t-hand-card .ty-also']], ['drag', 'Quantum Riddler', [700, 420]]], film: ['btn', '^zz'] },
  warpt: { before: [['drag', 'Quantum Riddler', [700, 420]], ['btn', '[Ww]arp'], ['wait', 5000], ['says', ['.ty-leaves', '.ty-called']]], film: ['btn', '^zz'] },
});
SCENES.warpt.lay = SCENES.warp.lay;
SCENES.mvivh""",1)
open(p,'w').write(s)
