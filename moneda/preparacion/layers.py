from lib import *
import onnxruntime as ort
OUT='/home/user/mis-videos/moneda/public/'
s=ort.InferenceSession(W+'models/isnet-anime.onnx')
def isnet(u):
    h,w=u.shape[:2]; k=1024/w; r=cv2.resize(u,(1024,round(h*k)),interpolation=cv2.INTER_AREA)
    p=np.zeros((1024,1024,3),np.float32); y0=(1024-r.shape[0])//2; p[y0:y0+r.shape[0]]=r[:,:,::-1]/255.
    o=s.run(None,{s.get_inputs()[0].name:p.transpose(2,0,1)[None]})[0][0,0]
    return (cv2.resize(o[y0:y0+r.shape[0]],(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)*255).astype(np.uint8)
def sharp(m,t=128,g=3): # borde limpio y suavizado, metido ~1px
    b=(m>t).astype(np.uint8)*255; return cv2.GaussianBlur(cv2.erode(b,np.ones((3,3))),(5,5),0)
def comp(m,xy): # componente conexa que contiene xy
    n,l=cv2.connectedComponents((m>100).astype(np.uint8)); x,y=xy; return np.where(l==l[(y-669)*3,x*3],m,0).astype(np.uint8)
def skin(u,box,seed,r=11):
    """piel dentro de box + contorno oscuro adyacente"""
    lab=cv2.cvtColor(u,cv2.COLOR_BGR2LAB).astype(int); k=(lab[...,1]>142)&(lab[...,2]>138)&(lab[...,0]>110)
    k=(k*255).astype(np.uint8)&poly(box,k=3); k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((5,5)))
    k=comp(dil(k,7),seed)&k
    g=cv2.cvtColor(u,cv2.COLOR_BGR2GRAY); d=((g<105)*255).astype(np.uint8)&dil(k,r)
    m=cv2.morphologyEx(k|d,cv2.MORPH_CLOSE,np.ones((5,5)))
    inv=255-m; n,l,st,_=cv2.connectedComponentsWithStats(inv)
    small=st[:,4]<900; small[0]=False; m[small[l]]=255
    return m
def save(n,u,m,box=None):
    u=u.copy(); u[dil(m,3)==0]=0; cv2.imwrite(OUT+n+'.png',np.dstack([u,m]),[cv2.IMWRITE_PNG_COMPRESSION,4])
def bgfill(n,a1,m3,u3,r=5):
    c=dil((cv2.resize(m3,(1080,814),interpolation=cv2.INTER_AREA)>20).astype(np.uint8)*255,r)
    f=lama(a1,c); o=merge_up(f,c,u3); cv2.imwrite(OUT+n+'.jpg',o,[cv2.IMWRITE_JPEG_QUALITY,93]); return o
d1=lambda u:cv2.resize(u,(1080,814),interpolation=cv2.INTER_AREA)
import sys
v=[]
def show(m,u): return cv2.resize((u*(m[...,None]/255.)+np.array([255,0,255])*(1-m[...,None]/255.)).astype(np.uint8),(1080,814))
torch.set_num_threads(1)
E=int(sys.argv[1])
if E==1:
    u=cv2.imread('u1.png'); m=cv2.imread('m1.png',0)
    arm=skin(u,[(626,1070),(640,1075),(740,1040),(842,1040),(842,1155),(780,1155),(700,1125),(645,1125)],(690,1100))
    cv2.ellipse(arm,(int(816*3),int((1068-669)*3)),(37,38),0,0,360,255,-1)
    hole=poly([(776,1072),(800,1067),(806,1078),(806,1084),(790,1086),(776,1083)],k=3); 
    g=cv2.cvtColor(u,cv2.COLOR_BGR2LAB)
    blue=((g[...,2]<115)&(poly([(770,1064),(806,1060),(808,1090),(770,1090)],k=3)>0)); cv2.imwrite('armraw.png',arm)
    arm[cv2.erode(blue.astype(np.uint8),np.ones((3,3)))>0]=0
    body=np.where(m>100,m,0).astype(np.uint8); armz=dil(arm,2)&poly([(640,1040),(850,1040),(850,1160),(640,1160)],k=3); body[armz>0]=0
    body=np.maximum(body,poly([(540,1425),(565,1430),(632,1440),(632,1484),(556,1484),(545,1470)],k=3)*0)
    body=np.maximum(body,poly([(558,1463),(632,1463),(630,1484),(556,1484)],k=3)); body=np.maximum(body,poly([(568,1360),(562,1424),(552,1418),(560,1380)],k=3))
    body=comp(body,(530,1000)); bgfill('e1_fondo',cv2.imread('p1.png'),np.maximum(body,arm),u)
    save('e1_brazo',u,sharp(arm)); save('e1_chico',u,sharp(body)); v+=[show(arm,u),show(body,u)]
if E==2:
    u=cv2.imread('nu2f.png')
    arm=skin(u,[(226,780),(450,780),(540,725),(630,735),(632,840),(580,880),(500,870),(226,872)],(350,830)); bgfill('e2_fondo',d1(u),arm,u); save('e2_brazo',u,sharp(arm)); v+=[show(arm,u)]
if E==3:
    u=cv2.imread('nu3f.png'); m=isnet(u)
    lim=poly([(425,780),(600,780),(603,900),(628,985),(600,995),(603,1030),(596,1060),(600,1140),(592,1232),(640,1230),(656,1255),(652,1285),(600,1325),(570,1332),(520,1330),(430,1335),(430,1000)],k=3)
    m=np.where(m>100,m,0).astype(np.uint8)&lim
    m=np.maximum(m,poly([(547,1128),(585,1128),(586,1180),(584,1212),(590,1236),(606,1228),(630,1229),(648,1239),(655,1256),(652,1280),(635,1297),(604,1312),(573,1330),(562,1314),(558,1290),(561,1264),(570,1244),(562,1205),(553,1178)],k=3))
    m=comp(m,(540,1000)); bgfill('e3_fondo',d1(u),m,u); save('e3_chico',u,sharp(m)); v+=[show(m,u)]
if E==4:
    u=cv2.imread('nu4.png'); m=isnet(u); m=comp(np.where(m>100,m,0).astype(np.uint8),(540,1000))
    arm=skin(u,[(606,1088),(650,1092),(655,1220),(715,1275),(715,1330),(660,1330),(585,1290),(600,1240)],(628,1180))
    m2=m.copy(); m2[dil(arm,3)>0]=0; m2=comp(m2,(540,1000))
    bgfill('e4_fondo',d1(u),np.maximum(m,arm),u); save('e4_chico',u,sharp(m2)); save('e4_brazo',u,sharp(arm)); v+=[show(m2,u),show(arm,u)]
v+=[cv2.resize(cv2.imread(OUT+f'e{E}_fondo.jpg'),(1080,814))]
cv2.imwrite(f'sh{E}.png',cv2.resize(np.hstack(v),None,fx=.65,fy=.65,interpolation=cv2.INTER_AREA))
