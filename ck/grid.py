from cut import *
def g(names,out,cell=560,cols=4):
    its=[]
    for n in names:
        p=cv2.resize(load(n),(cell,cell),interpolation=cv2.INTER_AREA)
        p=np.clip(p.astype(np.float32)*1.35+10,0,255).astype(np.uint8)
        for k in range(1,10):
            v=k*cell//10; c=(255,255,255) if k!=5 else (90,255,255)
            cv2.line(p,(v,0),(v,cell),c,1); cv2.line(p,(0,v),(cell,v),c,1)
        its.append((n,p))
    sheet(its,out,cell,cols)
g('smelter_frame salvager_7 tungsten_walker forge_δ mirthbot_1 conga_constructor joyful_walker linked_crawler'.split(),'g1.jpg',480)
g('tickle_saw joybuzzer magenta_coil tinkerblade spark_whip hum_lance glee_plating speedlink'.split(),'g2.jpg',480)
g('affinity_coil affectionexe_add_on tinkers_frame hum_swarm_alpha sacrificial_plating tungsten_carapace lugnut_cradle magenta_buzzer'.split(),'g3.jpg',480)
