import sys,os,json,numpy as np,cv2,onnxruntime as ort
SRC=os.path.expanduser('~/pictures/frontend/public/clankers-art/CLAN/')
so=ort.SessionOptions(); so.intra_op_num_threads=4
_isn=None;_enc=None;_dec=None
def load(n):
    n='workshop_sprinkler' if n=='workshop_pipe' else n
    return cv2.cvtColor(cv2.imread(SRC+n+'.png'),cv2.COLOR_BGR2RGB)
def isnet(im):
    global _isn
    if _isn is None: _isn=ort.InferenceSession('models/isnet-general-use.onnx',so,providers=['CPUExecutionProvider'])
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255-0.5
    o=_isn.run(None,{_isn.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]
    o=(o-o.min())/(o.max()-o.min()); return cv2.resize(o,im.shape[1::-1],interpolation=cv2.INTER_LINEAR)
def emb(n,im):
    global _enc
    f=f'emb/{n}.npy'; os.makedirs('emb',exist_ok=True)
    if os.path.exists(f): return np.load(f)
    if _enc is None: _enc=ort.InferenceSession('models/vit_b-encoder-quant.onnx',so,providers=['CPUExecutionProvider'])
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)
    x=(x-np.array([123.675,116.28,103.53],np.float32))/np.array([58.395,57.12,57.375],np.float32)
    e=_enc.run(None,{_enc.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0]; np.save(f,e); return e
def sam(n,im,pos=(),neg=(),box=None,pick=None):
    "points in 0..100 of the picture"
    global _dec
    if _dec is None: _dec=ort.InferenceSession('models/vit_b-decoder-quant.onnx',so,providers=['CPUExecutionProvider'])
    e=emb(n,im); k=1024/100
    pts=[(x*k,y*k) for x,y in pos]+[(x*k,y*k) for x,y in neg]; lab=[1]*len(pos)+[0]*len(neg)
    if box: pts+=[(box[0]*k,box[1]*k),(box[2]*k,box[3]*k)]; lab+=[2,3]
    else: pts+=[(0,0)]; lab+=[-1]
    H,W=im.shape[:2]
    inp={'image_embeddings':e,'point_coords':np.array([pts],np.float32),'point_labels':np.array([lab],np.float32),
     'mask_input':np.zeros((1,1,256,256),np.float32),'has_mask_input':np.zeros(1,np.float32),'orig_im_size':np.array([H,W],np.float32)}
    m,iou,low=_dec.run(None,inp)
    i=int(np.argmax(iou[0])) if pick is None else pick
    # refine once with its own mask
    inp['mask_input']=low[:,i:i+1]; inp['has_mask_input']=np.ones(1,np.float32)
    m,iou,low=_dec.run(None,inp); i=int(np.argmax(iou[0]))
    return 1/(1+np.exp(-m[0,i])), float(iou[0,i])
def on(im,a,bg=(196,204,190)):
    a=a[...,None]; return (im*a+np.array(bg)*(1-a)).astype(np.uint8)
def sheet(items,out,cell=420,cols=4):
    rows=(len(items)+cols-1)//cols; S=np.full((rows*(cell+18),cols*cell,3),255,np.uint8)
    for i,(n,p) in enumerate(items):
        x=i%cols*cell;y=i//cols*(cell+18); S[y+18:y+18+cell,x:x+cell]=cv2.resize(p,(cell,cell),interpolation=cv2.INTER_AREA)
        cv2.putText(S,n,(x+4,y+13),0,.45,(0,0,0),1,cv2.LINE_AA)
    cv2.imwrite(out,cv2.cvtColor(S,cv2.COLOR_RGB2BGR),[1,85])
