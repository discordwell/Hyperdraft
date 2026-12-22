import cv2,glob,sys,numpy as np
out=sys.argv[1]; fs=sys.argv[2:]
ims=[cv2.imread(f) for f in fs]; h=max(i.shape[0] for i in ims)
cv2.imwrite(out,np.hstack([cv2.copyMakeBorder(i,0,h-i.shape[0],0,8,cv2.BORDER_CONSTANT) for i in ims]))
