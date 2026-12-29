from lib import *
P=[None]+[cv2.imread(f'p{i}.png') for i in (1,2,3,4)];U=[None]+[cv2.imread(f'u{i}.png') for i in (1,2,3,4)]
m2=cv2.resize(cv2.imread('m2.png',0),(1080,814)); b=np.zeros_like(m2); b[1025-669:1292-669,550:810]=255
c2=dil(((m2>90)&(b>0)).astype(np.uint8)*255,5)
c3=dil(poly([(563,1155),(545,1185),(534,1250),(528,1330),(528,1380),(533,1412),(547,1421),(562,1414),(572,1360),(578,1280),(579,1190),(574,1162)]),4)
c3=np.maximum(c3,poly([(528,1405),(505,1450),(585,1452),(568,1400)]))
c4=np.zeros_like(m2); cv2.ellipse(c4,(531,1288-669),(33,51),-6,0,360,255,-1)
c4=np.maximum(c4,poly([(515,1322),(470,1372),(510,1380),(552,1332)]))
for i,c in ((2,c2),(3,c3),(4,c4)):
    a=lama(P[i],c); cv2.imwrite(f'nc{i}.png',a); cv2.imwrite(f'cm{i}.png',c); u=merge_up(a,c,U[i]); cv2.imwrite(f'nu{i}.png',u)
a,b,c=[cv2.imread(f'nu{i}.png') for i in (2,3,4)]
def cr(u,x,y,w,h): return cv2.resize(u[(y-669)*3:(y-669+h)*3,x*3:(x+w)*3],(700,700))
cv2.imwrite('z.png',np.hstack([cr(a,540,1020,280,280),cr(b,420,1120,300,300),cr(c,430,1130,300,300)]))
