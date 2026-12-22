from cut import *
_E=None;_D=None
def sam2(n,im,pos,neg,crop,pick=None):
    "crop, points in 0..100 of the picture; the crop fills the model's eye. Returns a full-size soft mask."
    global _E,_D
    H,W=im.shape[:2]; x0,y0,x1,y1=[int(v*W/100) for v in crop]; c=im[y0:y1,x0:x1]; h,w=c.shape[:2]; s=1024/max(h,w)
    f=f'emb/{n}_{"_".join(map(str,crop))}.npz'; os.makedirs('emb',exist_ok=True)
    if os.path.exists(f): z=np.load(f); e,p=z['e'],z['p']
    else:
        if _E is None: _E=ort.InferenceSession('models/enc2.onnx',so,providers=['CPUExecutionProvider'])
        r=cv2.resize(c,(round(w*s),round(h*s)),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC).astype(np.float32)
        r=(r-np.array([123.675,116.28,103.53],np.float32))/np.array([58.395,57.12,57.375],np.float32)
        x=np.zeros((1024,1024,3),np.float32); x[:r.shape[0],:r.shape[1]]=r
        o=_E.run(None,{'pixel_values':x.transpose(2,0,1)[None]}); e,p=o[0],o[1]; np.savez(f,e=e,p=p)
    if _D is None: _D=ort.InferenceSession('models/dec2.onnx',so,providers=['CPUExecutionProvider'])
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
def clean(a,keep=1,thr=.5):
    "keep the largest islands only and fill pinholes"
    b=(a>thr).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(b)
    if n>1:
        o=1+np.argsort(-st[1:,4])[:keep]; m=np.isin(l,o).astype(np.uint8)
        a=a*cv2.dilate(m,np.ones((7,7),np.uint8))
    return a
