"""Bake an original planetary limb using a spherical surface and layered atmosphere."""
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(__file__).resolve().parents[1] / 'assets' / 'cosmos'
rng = np.random.default_rng(411)
w,h=1200,420
y,x=np.mgrid[0:h,0:w].astype('f')
cx,cy,r=333,1525,1390
dx=(x-cx)/r
dy=(cy-y)/r
radial=np.sqrt(dx*dx+dy*dy)
z=np.sqrt(np.maximum(0,1-radial**2))

def noise(w,h):
    layer=np.zeros((h,w),dtype='f')
    for index in range(7):
        grid=rng.standard_normal((7*2**index,13*2**index)).astype('f')
        layer+=np.asarray(Image.fromarray(grid).resize((w,h),Image.Resampling.BICUBIC))*.59**index
    return layer

g=noise(w,h)
fold=noise(w,h)
whorls=.73*g+.29*np.sin(fold*2.7 + x*.024 + 6*np.sqrt(z))+.17*np.sin(y*.077+g*1.7)
cloud=np.clip(whorls*.62+.39,0,1)**2
ray=np.exp(-((x-650)/325)**2)
rim=np.clip(radial,0,1)**22
diffuse=np.maximum(.03,dx*.32+dy*.86-z*.43)
light=np.zeros((h,w,3),dtype='f')
light+=(radial<1)[...,None]*(
    np.exp(-z*5.2)[...,None]*(15,24,44)
    +(cloud*diffuse*(.4+ray*.8)*np.exp(-z*4.4))[...,None]*(66,103,143)
    +(rim*ray)[...,None]*(31,65,112))
height=np.maximum(0,radial-1)*r
a=(np.exp(-height*.29)*.25+np.exp(-height*.087)*.47+np.exp(-height*.035)*.056)*(radial>=1)
light+=(a*(.21+ray*.92))[...,None]*(77,139,255)
light+=(np.exp(-((radial-1)*r/3.3)**2)*ray)[...,None]*(150,195,255)
star=np.exp(-((x-646)/176)**2)*np.exp(-((radial-1)*r/18)**2)*.19
light+=star[...,None]*(156,202,255)
light *= np.clip((h-y)/170,0,1)[...,None]
Image.fromarray(np.uint8(np.clip(light,0,255))).save(out/'horizon.webp',quality=90)
