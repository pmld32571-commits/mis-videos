"""Repone el contorno de la camiseta (y la esquina de la manga) que se cortó al separar el brazo."""
import cv2,numpy as np
O='/home/user/mis-videos/moneda/public/e1_chico.png'
c=cv2.imread(O,-1); m=np.zeros(c.shape[:2],np.uint8)
for l in ([(625,1083),(627.5,1090),(630.5,1097),(638,1108.5),(645.5,1120),(651,1129),(656.5,1140)],[(625,1081.5),(640,1081.3),(643,1077.5)]):
    cv2.polylines(m,[np.round((np.array(l)-[0,669])*3*16).astype(np.int32)],False,255,8,cv2.LINE_AA,4)
k=(m/255.)[...,None]; c[...,:3]=c[...,:3]*(1-k)+np.array([14,10,12])*k; c[...,3]=np.maximum(c[...,3],m)
cv2.imwrite(O,c,[cv2.IMWRITE_PNG_COMPRESSION,4])
