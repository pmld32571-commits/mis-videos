import cv2,numpy as np
from lib import poly,dil
def spline(p,n=16):
    p=np.array(p,float); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(q)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=q[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[p[-1]])
def P3(p): return np.round((np.array(p)-[0,669])*3*16).astype(np.int32)
def fill(u,pts,col,blur=3):
    m=np.zeros(u.shape[:2],np.uint8); cv2.fillPoly(m,[P3(pts)],255,cv2.LINE_AA,4)
    m=(cv2.GaussianBlur(m,(blur,blur),0)/255.)[...,None]; c=col if isinstance(col,np.ndarray) and col.ndim==3 else np.array(col,float)
    u[:]=(u*(1-m)+c*m).astype(np.uint8)
def line(u,pts,w=8,col=(16,12,14)): cv2.polylines(u,[P3(pts)],False,col,w,cv2.LINE_AA,4)
def px(u,x,y,r=6): y=(y-669)*3;x*=3; return np.median(u[y-r:y+r,x-r:x+r].reshape(-1,3),0)
# escena 2: cielo a la izquierda del canto de la máquina
u=cv2.imread('nu2.png'); h,w=u.shape[:2]
edge=spline([(655,1000),(661,1062),(667,1120),(677,1190),(685,1255),(689,1296)])
reg=np.vstack([edge,[(560,1296),(545,1020)]])
sky=np.zeros_like(u,float); c0,c1=px(u,530,1010),px(u,560,1300)
t=np.clip((np.arange(h)/3+669-1010)/290,0,1)[:,None,None]; sky[:]=c0*(1-t)+c1*t
rng=np.random.default_rng(1); sky+=cv2.GaussianBlur(rng.normal(0,14,(h,w)),(0,0),5)[...,None]
fill(u,reg,sky,31); 
# canto blanco/negro continuo
e=edge[(edge[:,1]>1026)&(edge[:,1]<1294)]
fill(u,np.vstack([e,(e+[12,0])[::-1]]),px(u,712,1200)); line(u,e,8); 
cv2.imwrite('nu2f.png',u)
# escena 3
u=cv2.imread('nu3.png'); skyc,cl,sea,gr=px(u,505,1172),px(u,515,1262,3),px(u,515,1294,2),px(u,522,1315)
print(skyc,cl,sea,gr)
R=[(524,1140),(550,1140),(562,1200),(575,1240),(585,1330),(524,1330)]
fill(u,[(530,1156),(552,1156),(566,1200),(590,1232),(590,1244),(526,1244),(522,1156)],skyc,25)
cloud=spline([(520,1214),(530,1217),(538,1224),(545,1222),(553,1232),(556,1243),(566,1247),(580,1262)])
fill(u,np.vstack([cloud,[(580,1286),(518,1286)]]),cl,9)
fill(u,[(519,1285),(580,1285),(580,1301),(519,1301)],sea,5); fill(u,[(517,1300),(590,1301),(590,1332),(517,1332)],gr,41)
# calcetín
L=spline([(546,1128),(547,1150),(555,1178),(564,1205),(574,1244)]);Rr=spline([(586,1150),(585,1180),(583,1210),(589,1240)])
fill(u,np.vstack([L,Rr[::-1]]),px(u,567,1142)); line(u,L[14:],8); line(u,Rr,7)
line(u,spline([(563,1172),(569,1190),(573,1206)]),3,(150,145,150))
# suela
sole=px(u,598,1290); rim=px(u,612,1241,3)
fill(u,spline([(600,1236),(581,1240),(569,1254),(563,1275),(562,1300),(566,1318),(573,1328),(590,1318),(598,1290),(600,1260)]),sole)
line(u,spline([(604,1228),(586,1232),(571,1244),(562,1264),(559,1290),(562,1314),(573,1328),(584,1322),(600,1312)]),8)
line(u,spline([(604,1243),(588,1247),(576,1258),(569,1275),(567,1298)]),4,(110,125,140))
line(u,spline([(578,1290),(588,1284),(594,1288)]),5); line(u,spline([(576,1304),(586,1298),(594,1300)]),5)
cv2.imwrite('nu3f.png',u)
def cr(u,x,y,w,h): return cv2.resize(u[(y-669)*3:(y-669+h)*3,x*3:(x+w)*3],(900,900))
cv2.imwrite('z.png',np.hstack([cr(cv2.imread('nu2f.png'),540,1020,280,280),cr(u,460,1100,240,240)]))
