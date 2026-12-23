import cv2 as c, numpy as np, sys
cap=c.VideoCapture(sys.argv[1])
prev=None
diffs=[];dupes=[];index=0
while True:
 ok,im=cap.read()
 if not ok:break
 im=c.resize(im[120:940,480:1440],(480,410),interpolation=c.INTER_AREA)
 if prev is not None:
  err=c.absdiff(prev,im)
  diffs.append(np.mean(err))
  if err.max()==0:dupes.append(index)
 prev=im;index+=1
a=np.array(diffs)
print('Frames',index,'duplicates',len(dupes),'mean absolute change percentile',np.quantile(a,[.1,.5,.99,1]))
print('Max over 13-frame local median plus one',max((round(float(a[j]/(1+np.median(a[j-6:j+7]))),3),j) for j in range(6,len(a)-6)))
