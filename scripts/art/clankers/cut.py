"""Cuts every robot, part and machine out of its painting, for the hall's floor.

    python scripts/art/clankers/cut.py [name ...]     masks -> $WORK/raw
    python scripts/art/clankers/bake.py [name ...]    pictures in the hall's light, their shadows and sizes -> $WORK/out
    node scripts/art/clankers/hall.mjs                the hall itself -> $WORK/hall

$PICTURES holds the paintings (<file>.png), $MODELS the two halves of a SAM 2 model (enc2.onnx, dec2.onnx) and
isnet-general-use.onnx. What came out lies in frontend/src/table/games/clankers/{cuts,hall}. prompts.json says for each painting
where to look (c), what is the thing (p) and what is not (n), in hundredths of the picture; `iso` lets the second model fill in
fine edges, `erase` takes out what the models would not let go of.
"""
import json
import os
import sys

import cv2
import numpy as np
import onnxruntime as ort

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, MODELS, WORK = (os.environ.get(k, v) for k, v in (("PICTURES", "pictures"), ("MODELS", "models"), ("WORK", "work")))
PROMPTS = json.load(open(os.path.join(HERE, "prompts.json"), encoding="utf-8"))
so = ort.SessionOptions()
so.intra_op_num_threads = 4
_isn = _E = _D = None
for _d in ("emb", "raw", "out"):
    os.makedirs(os.path.join(WORK, _d), exist_ok=True)


def load(n):
    n = "workshop_sprinkler" if n == "workshop_pipe" else n
    return cv2.cvtColor(cv2.imread(os.path.join(SRC, n + ".png")), cv2.COLOR_BGR2RGB)


def isnet(im):
    global _isn
    if _isn is None: _isn=ort.InferenceSession(os.path.join(MODELS, 'isnet-general-use.onnx'),so,providers=['CPUExecutionProvider'])
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255-0.5
    o=_isn.run(None,{_isn.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]
    o=(o-o.min())/(o.max()-o.min()); return cv2.resize(o,im.shape[1::-1],interpolation=cv2.INTER_LINEAR)


def sam2(n,im,pos,neg,crop,pick=None):
    "crop, points in 0..100 of the picture; the crop fills the model's eye. Returns a full-size soft mask."
    global _E,_D
    H,W=im.shape[:2]; x0,y0,x1,y1=[int(v*W/100) for v in crop]; c=im[y0:y1,x0:x1]; h,w=c.shape[:2]; s=1024/max(h,w)
    f=os.path.join(WORK, 'emb', f'{n}_{"_".join(map(str,crop))}.npz')
    if os.path.exists(f): z=np.load(f); e,p=z['e'],z['p']
    else:
        if _E is None: _E=ort.InferenceSession(os.path.join(MODELS, 'enc2.onnx'),so,providers=['CPUExecutionProvider'])
        r=cv2.resize(c,(round(w*s),round(h*s)),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC).astype(np.float32)
        r=(r-np.array([123.675,116.28,103.53],np.float32))/np.array([58.395,57.12,57.375],np.float32)
        x=np.zeros((1024,1024,3),np.float32); x[:r.shape[0],:r.shape[1]]=r
        o=_E.run(None,{'pixel_values':x.transpose(2,0,1)[None]}); e,p=o[0],o[1]; np.savez(f,e=e,p=p)
    if _D is None: _D=ort.InferenceSession(os.path.join(MODELS, 'dec2.onnx'),so,providers=['CPUExecutionProvider'])
    pts=[((x*W/100-x0)*s,(y*H/100-y0)*s) for x,y in list(pos)+list(neg)]; lab=[1]*len(pos)+[0]*len(neg)
    inp={'image_embeddings':e,'image_positional_embeddings':p,'input_points':np.array([[pts]],np.float32),'input_labels':np.array([[lab]],np.int64)}
    names=[i.name for i in _D.get_inputs()]
    o=dict(zip([q.name for q in _D.get_outputs()],_D.run(None,{k:v for k,v in inp.items() if k in names})))
    iou=o['iou_scores'][0,0]; m=o['pred_masks'][0,0]
    i=int(np.argmax(iou)) if pick is None else pick
    L=cv2.resize(m[i],(1024,1024),interpolation=cv2.INTER_CUBIC)[:round(h*s),:round(w*s)]
    L=cv2.resize(L,(w,h),interpolation=cv2.INTER_LINEAR)
    a=1/(1+np.exp(-L*1.5)); full=np.zeros((H,W),np.float32); full[y0:y1,x0:x1]=a
    return full,[round(float(v),2) for v in iou],i


def on(im,a,bg=(196,204,190)):
    a=a[...,None]; return (im*a+np.array(bg)*(1-a)).astype(np.uint8)
def sheet(items,out,cell=420,cols=4):
    rows=(len(items)+cols-1)//cols; S=np.full((rows*(cell+18),cols*cell,3),255,np.uint8)
    for i,(n,p) in enumerate(items):
        x=i%cols*cell;y=i//cols*(cell+18); S[y+18:y+18+cell,x:x+cell]=cv2.resize(p,(cell,cell),interpolation=cv2.INTER_AREA)
        cv2.putText(S,n,(x+4,y+13),0,.45,(0,0,0),1,cv2.LINE_AA)
    cv2.imwrite(out,cv2.cvtColor(S,cv2.COLOR_RGB2BGR),[1,85])


if __name__ == "__main__":
    for n in sys.argv[1:] or PROMPTS:
        p, im = PROMPTS[n], load(n)
        a, iou, i = sam2(n, im, p["p"], p.get("n", []), p["c"], p.get("k"))
        np.save(os.path.join(WORK, "raw", n + ".sam.npy"), a.astype(np.float16))
        if "iso" in p:
            np.save(os.path.join(WORK, "raw", n + ".iso.npy"), isnet(im).astype(np.float16))
        print(n, iou, i, flush=True)
