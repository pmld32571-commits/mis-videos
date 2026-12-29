import cv2,numpy as np,torch,sys
W='/tmp/claude-0/s/923908749168/scratchpad/'; sys.path.insert(0,W)
from prep1 import load,up
_l=None;_u=None
def lama(a,mask):
    global _l
    if _l is None:_l=torch.jit.load(W+'models/big-lama.pt',map_location='cpu').eval()
    h,w=mask.shape; ph,pw=(-h)%8,(-w)%8
    A=np.pad(a[:,:,::-1],((0,ph),(0,pw),(0,0)),'symmetric'); M=np.pad((mask>0).astype(np.float32),((0,ph),(0,pw)),'symmetric')
    with torch.no_grad(): o=_l(torch.from_numpy(A.copy()).permute(2,0,1)[None].float()/255,torch.from_numpy(M)[None,None])
    o=(o[0].permute(1,2,0).numpy()*255).clip(0,255).astype(np.uint8)[:h,:w,::-1]
    return np.where(mask[...,None]>0,o,a).astype(np.uint8)
def merge_up(a1,mask1,base3):
    """Amplía el relleno y lo funde sobre la ampliación original"""
    global _u
    if _u is None:_u=load()
    u=up(_u,a1); m=cv2.resize((mask1>0).astype(np.float32),(base3.shape[1],base3.shape[0]),interpolation=cv2.INTER_LINEAR); m=cv2.GaussianBlur(m,(9,9),0)[...,None]
    return (u*m+base3*(1-m)).astype(np.uint8)
def poly(pts,off=669,k=1,shape=(814,1080)):
    m=np.zeros((shape[0]*k,shape[1]*k),np.uint8); cv2.fillPoly(m,[(np.array([(x,y-off) for x,y in pts])*k).astype(np.int32)],255,cv2.LINE_AA); return m
def dil(m,r): return cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))
