import cv2 as cv,glob,sys
bad=[]
for file in glob.glob('checks/near/*jpg')+glob.glob('checks/far/*jpg'):
 r=cv.imread(file).max(axis=2)<4
 if r.sum()>2048:bad.append((file,int(r.sum()),cv.boundingRect(r.astype('uint8'))))
print('dark blocks:',bad)
if bad:sys.exit(1)
