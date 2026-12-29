import cv2,glob,numpy as np,torch,torch.nn as nn,torch.nn.functional as F,onnxruntime as ort,time
W='/tmp/claude-0/s/923908749168/scratchpad/'
class V(nn.Module):
    def __init__(s,n=64,c=16,u=4):
        super().__init__(); s.u=u
        b=[nn.Conv2d(3,n,3,1,1),nn.PReLU(n)]
        for _ in range(c): b+=[nn.Conv2d(n,n,3,1,1),nn.PReLU(n)]
        b+=[nn.Conv2d(n,3*u*u,3,1,1)]; s.body=nn.ModuleList(b); s.up=nn.PixelShuffle(u)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.up(o)+F.interpolate(x,scale_factor=s.u,mode='nearest')
def load():
    m=V(); m.load_state_dict(torch.load(W+'models/realesr-animevideov3.pth',weights_only=True,map_location='cpu')['params']); return m.eval()
def up(m,a):
    x=torch.from_numpy(a[:,:,::-1].copy()).permute(2,0,1)[None].float()/255
    with torch.no_grad(): y=m(x)[0].clamp(0,1).permute(1,2,0).numpy()
    y=(y*255).round().astype(np.uint8)[:,:,::-1]
    return cv2.resize(y,None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    m=load(); s=ort.InferenceSession(W+'models/isnet-anime.onnx')
    for i,f in enumerate(sorted(glob.glob('/home/user/mis-videos/Screenshot*')),1):
        t=time.time(); a=cv2.imread(f)[669:1483]; cv2.imwrite(f'p{i}.png',a)
        u=up(m,a); cv2.imwrite(f'u{i}.png',u)
        h,w=u.shape[:2]; k=1024/max(h,w); r=cv2.resize(u,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
        p=np.zeros((1024,1024,3),np.float32); y0=(1024-r.shape[0])//2; p[y0:y0+r.shape[0],:r.shape[1]]=r[:,:,::-1]/255.
        o=s.run(None,{s.get_inputs()[0].name:p.transpose(2,0,1)[None]})[0][0,0]
        M=cv2.resize(o[y0:y0+r.shape[0],:r.shape[1]],(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
        cv2.imwrite(f'm{i}.png',(M*255).astype(np.uint8))
        v=(u*M[...,None]+np.array([255,0,255])*(1-M[...,None])).astype(np.uint8)
        cv2.imwrite(f'v{i}.png',cv2.resize(v,(1080,814))); print(i,u.shape,time.time()-t,flush=True)
