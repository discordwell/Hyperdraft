# rifles.py: the arms locker of the wreck field, drawn by ourselves in the comic's line (the painter's service would not draw it), 760 by 560: out/rifles.svg
K='#17141a'; OL,OD,OI='#92986a','#6f7550','#3d3b40'; WO,WD='#a56c43','#7d4e30'; IR,ID='#6d6870','#4d4951'; IV,IVD='#fbecd2','#d9c6a8'; RE,RD='#c94f36','#983a28'; BL='#5a7ba0'
E=[]
def poly(ps,fill,w=3.4): E.append(f'<path d="M{"L".join(f"{x} {y}" for x,y in ps)}Z" fill="{fill}" stroke="{K}" stroke-width="{w}" stroke-linejoin="round"/>')
def path(d,fill='none',w=3.4,s=K): E.append(f'<path d="{d}" fill="{fill}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
def flat(d,fill): E.append(f'<path d="{d}" fill="{fill}"/>')
def dot(x,y,r=5,fill=IV): E.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{K}" stroke-width="2.6"/>')
# the box: its left side and its top in shade, the corner that is knocked in
poly([(84,66),(140,96),(140,520),(84,480)],OD,4.6); poly([(84,66),(524,58),(590,96),(140,96)],'#a9ae80',4.6)
poly([(140,96),(590,96),(590,520),(172,520),(158,506),(140,498)],OL,4.6)
path('M158 506L170 488M172 520L186 500',w=2.8); path('M100 190L112 204L106 220M104 380L114 392',w=2.6); path('M300 72L312 84L306 92',w=2.4)
# the opening
poly([(166,124),(566,124),(566,494),(200,494),(166,476)],OI,3.8); flat('M168 126H564V146H188V476L168 474Z','#2c2a30')
# the shelf with cartridges
for i,x in enumerate((210,292,374,456)):
    poly([(x,146),(x+62,146),(x+62,184),(x,184)],IV,3); flat(f'M{x+2} 172H{x+60}V182H{x+2}Z',IVD); path(f'M{x+31} 146V184',w=2.2); path(f'M{x} 158H{x+62}',w=2.2)
poly([(166,184),(566,184),(566,198),(166,198)],WO,3.2); flat('M168 192H564V196H168Z',WD)
# the rack: a ledge below, a rail with notches above
poly([(168,470),(566,470),(566,494),(200,494),(168,478)],WO,3.2); flat('M176 484H564V492H202Z',WD)
def rifle(x):
    y0,y1=214,472
    path(f'M{x-3.5} {y0}H{x+3.5}V{y0+96}H{x-3.5}Z',IR,2.8)                                      # the barrel
    path(f'M{x-3.5} {y0+8}h-5v-9h4',ID,2.4)                                                      # its sight
    path(f'M{x-8} {y0+72}Q{x-8} {y0+66} {x} {y0+66}T{x+8} {y0+72}V{y0+132}H{x-8}Z',WO,2.8)        # the wood under it
    path(f'M{x-10} {y0+130}H{x+10}V{y0+176}H{x-10}Z',IR,2.8); flat(f'M{x+3} {y0+132}H{x+8.6}V{y0+174}H{x+3}Z',ID)   # the breech
    path(f'M{x+10} {y0+142}h9a4 4 0 1 1 0 .1',IV,2.4)                                              # the bolt
    path(f'M{x-10} {y0+150}l-11 5v26l11 -6Z',ID,2.6)                                              # the magazine
    path(f'M{x-9} {y0+176}H{x+8}L{x+10} {y0+196}Q{x+18} {y0+222} {x+16} {y1}H{x-13}Q{x-15} {y0+224} {x-8} {y0+200}Z',WO,2.8); flat(f'M{x+5} {y0+178}h2l2 20q8 24 6 {y1-y0-202}h-6q2 -30 -4 -58Z',WD)
    path(f'M{x-12} {y0+190}q-7 6 2 13',w=2.4)                                                    # the trigger
xs=[204,252,300,348,396,444,492,540]
for i,x in enumerate(xs):
    if i!=2: rifle(x)
poly([(166,262),(566,262),(566,280),(166,280)],WO,3.2); flat('M168 273H564V278H168Z',WD)
for x in xs: path(f'M{x-9} 262V270Q{x} 279 {x+9} 270V262',OI if x==300 else 'none',2.4)
path('M290 270V262',w=0.1)
# the strap that holds them, its buckle over the empty place
poly([(166,404),(566,396),(566,416),(166,424)],RE,3.2); flat('M168 416L564 408V414L168 422Z',RD); poly([(282,394),(318,393),(318,428),(282,429)],IV,3); poly([(291,403),(309,402),(309,418),(291,419)],RE,2.4)
# the door, torn off its lower hinge
E.append('<g transform="rotate(-6 598 112)">')
poly([(598,104),(716,66),(716,474),(598,512)],OL,4.6); poly([(612,128),(702,99),(702,452),(612,481)],OD,3.2); path('M612 246L702 217M612 364L702 335',w=3); poly([(640,268),(676,257),(676,306),(640,317)],BL,3)
for x,y in ((646,274),(670,267),(646,307),(670,300)): dot(x,y,3)
E.append('</g>')
for y in (128,): poly([(584,y),(608,y-6),(608,y+30),(584,y+36)],IR,3); dot(596,y+15,4)
poly([(584,448),(600,446),(598,470),(604,482),(584,484)],IR,3); dot(592,466,4)
for x,y in ((153,110),(578,110),(578,506),(153,300),(578,300)): dot(x,y)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="1520" height="1120" viewBox="0 0 760 560">{"".join(E)}</svg>'
open('out/rifles.svg','w').write(svg)
open('out/rifles.html','w').write(f'<body style="margin:0;background:transparent">{svg}</body>')
