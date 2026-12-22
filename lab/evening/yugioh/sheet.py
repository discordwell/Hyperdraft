import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open('shots/'+f+'.png').convert('RGB') for f in fs]
ims=[i.resize((w,round(i.height*w/i.width))) for i in ims]
h=ims[0].height; rows=-(-len(ims)//cols)
s=Image.new('RGB',(cols*w,rows*h))
for k,i in enumerate(ims): s.paste(i,((k%cols)*w,(k//cols)*h))
s.save('shots/'+out+'.png')
