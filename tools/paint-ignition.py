"""Original procedural ignition planet, rendered offline for deterministic fallback and UI."""
from pathlib import Path
import numpy as np
from PIL import Image

root=Path(__file__).resolve().parents[1]
s=512
rng=np.random.default_rng(216)
y,x=np.mgrid[0:s,0:s].astype('f')/(s/2)-1
r=np.hypot(x,y)
z=np.sqrt(np.clip(1.-r*r,0,1))
terrain=np.zeros((s,s),dtype='f')
for octave in range(7):
    n=2**octave*3
    grid=rng.standard_normal((n,n)).astype('f')
    terrain+=np.asarray(Image.fromarray(grid).resize((s,s),Image.Resampling.BICUBIC))*.59**octave
cloud=.32*np.sin((y+.49*x+.18*terrain)*28)+.78*terrain
cosine=np.clip(.81*x-.39*y+.38*z,0,1)
deep=np.clip(.61+.56*cloud,0,1)
ridge=np.power(np.maximum(0,1-np.abs(cloud)),9)*.3
brightness=.075+cosine**1.53 * (.16+deep*.34+ridge)
edge=np.clip(1-z,0,1)**4
cool=np.stack((brightness*.49, brightness*.62, brightness*.96),axis=-1)
warm=(edge*(np.clip(.76*x-.65*y+.58,0,1))**2.5)
cool+=warm[...,None]*np.array((1.35,.96,.64))
cool+=np.exp(-((r-.932)*63)**2)[...,None]* np.clip(.92*x-.33*y,0,1)[...,None]*np.array((.87,.57,.29))
alpha=np.clip((1-r)*s/2,0,1)
light=np.clip(1.-np.exp(-cool*1.85),0,1)
Image.fromarray(np.uint8(255*np.dstack((light,alpha)))).save(root/'assets/cosmos/ignition.webp',quality=91)
