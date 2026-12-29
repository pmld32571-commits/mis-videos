import cv2,numpy as np
u=cv2.imread('u2.png'); x0,y0=545,1022
c=u[(y0-669)*3:(y0-669+275)*3,x0*3:(x0+265)*3].copy()
# elipse de la cara (coords de captura): centro, semiejes, ángulo
C=(666.5,1168.5);A=(150,46.5);ang=48
v=c.copy(); cv2.ellipse(v,(int((C[0]-x0)*3),int((C[1]-y0)*3)),(int(A[0]*3),int(A[1]*3)),ang,0,360,(0,0,255),2)
t=np.radians(ang);a=np.array([np.cos(t),np.sin(t)])*A[0]*3;b=np.array([-np.sin(t),np.cos(t)])*A[1]*3
c0=np.array([(C[0])*3,(C[1]-669)*3]);R=400
M=np.array([[a[0]/R,b[0]/R,c0[0]-a[0]-b[0]],[a[1]/R,b[1]/R,c0[1]-a[1]-b[1]]])
f=cv2.warpAffine(u,M,(800,800),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
cv2.imwrite('face.png',f)
cv2.imwrite('z.png',np.hstack([cv2.resize(v,(800,800)),f]))
