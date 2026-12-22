import cv2,numpy as np,sys
out,cols,scale,x0,y0,x1,y1=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),*map(int,sys.argv[4:8])
ims=[cv2.resize(cv2.imread(f)[y0:y1,x0:x1],None,fx=scale,fy=scale,interpolation=cv2.INTER_AREA) for f in sys.argv[8:]]
h,w=ims[0].shape[:2]
while len(ims)%cols: ims.append(np.zeros((h,w,3),np.uint8))
cv2.imwrite(out,np.vstack([np.hstack(ims[i:i+cols]) for i in range(0,len(ims),cols)]))
