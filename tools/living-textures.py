"""Bake original turbulent emission clouds and periodic longitude maps for the mobile renderer."""
from pathlib import Path
import numpy as np
from PIL import Image

out=Path(__file__).resolve().parents[1]/'assets'/'cosmos'
rng=np.random.default_rng(301)
def noise(x,y,n):
    field=rng.standard_normal((n,n)).astype('f')
    u,v=x*n,y*n
    i,j=np.floor(u).astype(int),np.floor(v).astype(int)
    a,b=u-i,v-j
    a=a*a*(3-2*a)
    b=b*b*(3-2*b)
    return (field[j%n,i%n]*(1-a)+field[j%n,(i+1)%n]*a)*(1-b)+(field[(j+1)%n,i%n]*(1-a)+field[(j+1)%n,(i+1)%n]*a)*b
def cloud(x,y):
    return sum(noise(x,y,4*2**k)*.61**k for k in range(8))
def save(name,pixels):
    Image.fromarray(np.uint8(np.clip(pixels,0,255))).save(out/name,quality=90)
y,x=np.mgrid[0:1200,0:900].astype('f')
x/=900
y/=1200
a=cloud(x,y)
b=cloud(x+.06*a,y+.08*a)
c=cloud(x+.1*b,y+.05*a)
ridge=np.exp(-((y-.5+.34*(x-.5)+.074*b)/.19)**2)
filaments=np.exp(-abs(c+.55*b)*2.7)
density=ridge*(.13+.37*filaments+.36*np.maximum(0,b)+.19*np.maximum(0,a))
mix=np.clip(.49+.3*a+.24*c,0,1)[...,None]
rgb=density[...,None]*((1-mix)*[51,133,235]+mix*[147,86,220])
rgb+=((density**3)*.42)[...,None]*[190,208,255]
save('veil.webp',rgb)
maps=[]
for i,color in enumerate([[125,166,220],[228,128,78],[79,174,233],[244,179,104],[156,130,227],[92,193,202],[181,175,206]]):
    y,x=np.mgrid[:128,:256].astype('f')
    x/=256
    y/=128
    a=cloud(x,y)
    b=cloud(x+.07*a,y+.04*a)
    if i in [1,3,5]:
        b=.8*np.sin(y*60+2*a)+.64*np.cos(y*133+b)+.38*b
    v=np.clip(.55+.22*b+.09*a,0,1)[...,None]
    maps.append(v*np.array(color)*1.27+v**4*[88,103,122])
save('worlds.webp',np.concatenate(maps))
