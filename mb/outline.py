"""Outlines of figures in paintings: masks (made by a cut-out model, or begun by hand here and tightened) to paths."""
import json, sys
import cv2, numpy as np
A='/tmp/mb/'
import os
def P(s): 
    v=[int(x) for x in s.replace(' ',',').split(',') if x]; return np.array(list(zip(v[::2],v[1::2])),np.int32)
HAND={
'craterhoof_behemoth':'160,50 172,95 196,132 212,120 205,90 235,62 262,45 290,38 312,28 328,60 345,75 375,88 395,110 430,125 470,150 500,180 510,230 500,265 480,285 455,292 440,330 400,345 370,330 350,325 330,305 305,290 285,275 270,265 255,245 230,255 225,245 195,238 160,240 125,225 108,205 112,180 135,170 165,175 140,185 130,200 145,212 175,215 200,205 198,170 185,150 165,125 155,90',
'fecund_greenshell':'60,205 80,210 110,230 135,235 170,238 195,235 200,220 230,210 240,170 270,160 300,165 330,150 370,150 400,170 440,175 480,185 520,215 525,250 510,280 530,300 560,350 590,400 610,418 570,415 540,380 500,345 470,330 430,345 395,360 380,385 350,410 310,420 320,400 350,370 340,345 290,335 275,370 265,420 240,430 205,425 235,400 235,360 225,335 190,325 160,330 120,325 90,330 55,330 55,318 85,310 75,290 75,265 62,245 55,235',
'harvester_of_misery':'250,60 290,40 320,60 345,90 390,110 420,150 455,220 470,300 455,330 430,330 425,380 410,430 370,420 330,435 290,425 262,410 255,360 235,330 225,270 240,210 260,160 255,120 245,90',
'marang_river_regent':'0,190 60,150 110,120 170,125 215,110 260,95 310,90 355,95 390,60 430,40 500,35 620,25 620,45 520,55 450,65 425,90 405,130 395,170 425,200 430,250 410,290 380,305 345,310 325,350 300,345 285,310 262,285 255,250 270,235 240,215 180,195 110,185 50,190',
'mightform_harmonizer':'95,50 140,30 150,70 200,85 240,95 290,95 320,85 350,95 355,130 385,160 410,195 440,190 455,160 435,140 455,130 490,135 500,160 500,230 470,260 430,262 410,240 375,215 370,250 385,300 390,350 400,380 380,410 345,405 340,350 320,300 300,320 290,370 240,400 200,430 150,420 150,330 190,290 225,250 255,200 235,150 200,150 150,135 110,100',
'quantum_riddler':'80,45 130,35 200,50 240,40 245,5 300,2 370,0 450,0 440,40 420,90 385,110 380,140 340,145 355,180 330,185 310,160 300,170 320,200 355,235 365,265 340,275 310,265 290,250 290,300 280,380 285,430 270,380 280,310 255,320 240,345 215,330 190,305 210,280 220,230 215,200 190,180 100,165 100,155 200,160 235,150 240,110 170,100 110,70',
'sentinel_of_the_nameless_city':'95,165 105,110 135,85 165,90 180,60 205,45 230,75 240,130 240,190 215,200 215,225 270,220 300,228 345,205 390,180 440,165 445,135 480,130 480,150 520,150 570,110 626,70 626,90 590,160 540,215 490,225 430,215 390,220 340,235 310,262 300,275 340,290 380,340 405,385 380,440 330,457 280,430 290,380 270,320 240,300 235,350 215,400 195,457 110,457 130,400 140,330 100,340 90,310 130,290 110,220 80,210',
'spider_manifestation':'150,75 165,50 195,52 205,80 200,120 235,140 245,200 290,205 295,235 250,270 260,330 235,360 200,330 170,360 140,340 110,250 85,180 110,175 145,220 150,150 155,115',
'sunspine_lynx':'150,60 180,90 200,85 205,45 230,75 250,95 280,60 330,45 390,55 430,85 460,130 520,180 520,215 510,240 530,300 515,370 500,300 490,262 430,275 420,290 370,270 340,250 310,250 290,300 230,350 190,365 180,395 150,375 160,340 200,300 225,260 230,210 210,190 185,180 175,150 180,120',
'token_demon':'112,115 140,45 195,32 255,70 272,98 262,95 235,70 205,50 205,95 222,112 262,112 285,150 330,180 375,165 385,115 300,100 275,30 300,75 330,95 365,98 325,60 308,22 340,65 392,92 450,95 500,88 450,115 470,150 500,185 498,212 450,215 415,205 445,260 430,300 370,260 330,235 375,300 400,330 480,360 570,430 460,375 405,350 398,430 378,340 335,380 310,457 170,457 140,300 125,180',
'token_treefolk':'70,190 110,175 150,200 200,215 250,215 290,240 330,230 370,260 360,200 375,180 440,170 470,200 450,230 500,215 540,170 560,160 570,200 555,250 580,300 570,360 560,400 500,390 440,400 450,457 100,457 90,400 50,350 60,310 110,330 110,290 70,260',
'ugin_eye_of_the_storms':'270,20 300,10 420,45 350,50 360,90 395,85 400,130 430,150 460,100 480,30 500,50 490,130 450,180 400,200 395,270 370,330 350,391 240,391 250,340 265,260 210,290 150,310 95,315 150,285 220,265 255,230 255,170 270,130 290,120 290,60',
'qarsi_revenant':'100,180 95,130 120,70 170,30 260,20 330,30 400,12 390,60 340,110 310,150 290,190 260,240 220,262 170,262 160,275 170,320 210,355 230,335 250,300 285,295 260,318 235,355 210,370 178,350 155,310 145,290 80,300 110,272 108,240 105,215',
'nova_hellkite':'0,90 130,75 198,88 165,105 180,150 230,190 310,215 400,200 415,165 380,160 350,180 335,130 350,105 395,90 430,80 470,100 475,150 485,180 470,230 430,260 420,300 370,330 330,400 290,370 240,330 180,380 60,380 40,350 110,340 130,270 60,220 0,200',
}
FROM={'cutA':'badgermole_cub burnout_bashtronaut formidable_speaker gene_pollinator hexing_squelcher hired_claw llanowar_elves ouroboroid sazh_s_chocobo soulstone_sanctuary tersa_lightshatter the_unagi_of_kyoshi_island token_monk token_otter'.split(),
'cutB':'doomsday_excruciator gran_gran vivien_reid'.split(),
'cutC':'bristly_bill_spine_sower deep_cavern_bat demon_wall icetill_explorer keen_eyed_curator restless_cottage'.split()}
def tight(name):
    im=cv2.imread(f'{A}a/{name}.jpg'); h,w=im.shape[:2]; poly=np.zeros((h,w),np.uint8); cv2.fillPoly(poly,[P(HAND[name])],255)
    grow=cv2.dilate(poly,np.ones((3,3)),iterations=9); core=cv2.erode(poly,np.ones((3,3)),iterations=9)
    m=np.full((h,w),cv2.GC_BGD,np.uint8); m[grow>0]=cv2.GC_PR_BGD; m[poly>0]=cv2.GC_PR_FGD; m[core>0]=cv2.GC_FGD
    cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK)
    return np.where((m==1)|(m==3),255,0).astype(np.uint8)
def alpha(folder,name):
    # the cut-out is trimmed: find its place in the painting
    cut=cv2.imread(f'{A}{folder}/{name}.webp',cv2.IMREAD_UNCHANGED); im=cv2.imread(f'{A}a/{name}.jpg'); h,w=im.shape[:2]
    a=cut[...,3]; 
    if cut.shape[:2]==(h,w): return a
    m=(a>200).astype(np.uint8); r=cv2.matchTemplate(im,cut[...,:3],cv2.TM_SQDIFF,mask=cv2.merge([m]*3)); _,_,(x,y),_=cv2.minMaxLoc(r)
    out=np.zeros((h,w),np.uint8); out[y:y+a.shape[0],x:x+a.shape[1]]=a[:h-y,:w-x]; return out
def outline(mask,most=3):
    mask=cv2.GaussianBlur(mask,(0,0),1.6); m=(mask>128).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)))
    cs,hier=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    tops=[(cv2.contourArea(c),i) for i,c in enumerate(cs) if hier[0][i][3]<0]; big=max(a for a,_ in tops)
    keep=[]
    for a,i in sorted(tops,reverse=True)[:most]:
        if a<big*.04: continue
        keep.append(cs[i]); j=hier[0][i][2]
        while j>=0:
            if cv2.contourArea(cs[j])>90: keep.append(cs[j])
            j=hier[0][j][0]
    ps=[cv2.approxPolyDP(c,1.1,True)[:,0] for c in keep]; pts=np.concatenate(ps); x0,y0=pts.min(0); x1,y1=pts.max(0)
    d=''.join('M'+'L'.join(f'{x} {y}' for x,y in p)+'Z' for p in ps if len(p)>4)
    return d,[int(x0),int(y0),int(x1-x0),int(y1-y0)]
if __name__=='__main__':
    out={}; prev=[]
    jobs=[(n,alpha(f,n)) for f,l in FROM.items() for n in l]+[(n,tight(n)) for n in HAND]
    for n,m in jobs:
        d,box=outline(m); out[n]={'d':d,'box':box}
        im=cv2.imread(f'{A}a/{n}.jpg'); lay=np.full(im.shape,(150,160,150),np.uint8); mk=np.zeros(im.shape[:2],np.uint8)
        polys=[np.array([[int(v) for v in q.split()] for q in p[1:-1].split('L')],np.int32) for p in d.replace('ZM','Z|M').split('|')]
        cv2.fillPoly(mk,polys,255); lay[mk>0]=im[mk>0]; cv2.imwrite(f'{A}out/{n}.jpg',lay[box[1]:box[1]+box[3],box[0]:box[0]+box[2]])
    json.dump(out,open(A+'outlines.raw.json','w')); print(len(out),sum(len(v['d']) for v in out.values()))
