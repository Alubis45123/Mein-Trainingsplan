"""Original sky plate and seven small worlds. Requires NumPy and Pillow only for regeneration."""
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(__file__).resolve().parents[1] / 'assets' / 'anatomy'
out.mkdir(exist_ok=True)
rng = np.random.default_rng(45123)

def field(w, h, scale, levels=7):
    result = np.zeros((h,w), dtype=np.float32)
    for i in range(levels):
        cells = scale*2**i
        noise = rng.normal(size=(max(2,int(cells*h/w)),cells)).astype('f')
        result += np.asarray(Image.fromarray(noise).resize((w,h),Image.Resampling.BICUBIC)) * .66**i
    return result

w,h = 1440,1160
y,x = np.mgrid[0:h,0:w]
u,v = x/w,y/h
dust = field(w,h,6,8)
cloud = field(w,h,12,7)
lane = v+.63*u-.89 + .055*dust
gas = np.exp(-(lane/.19)**2) * np.clip(.76+.31*cloud,0,2)
rift = np.exp(-((lane+.028*cloud)/.055)**2)
sky = np.zeros((h,w,3)) + (5,9,17)
sky += (gas*(1-.7*rift))[...,None]*(20,33,51)
sky += (np.exp(-((u-.7)**2+(v-.35)**2)*5)*np.clip(1+.16*dust,0,2))[...,None]*(8,13,22)
sky += (np.exp(-((lane-.07)/.032)**2)*np.maximum(cloud,0)*.25)[...,None]*(44,31,17)
for _ in range(19000):
    px,py = rng.integers(5,w-5),rng.integers(5,h-5)
    intensity = rng.random()**6
    if rng.random() > .18 + gas[py,px]*.56: continue
    size = rng.choice([.45,.65,.82,1.25],p=[.42,.42,.15,.01])
    sy,sx = np.mgrid[-4:5,-4:5]
    radius = (sy+rng.random()-.5)**2+(sx+rng.random()-.5)**2
    dot = np.exp(-radius/(size*size)) + .055*np.exp(-radius/(size*size*8))
    hue = (1,.84,.65) if rng.random()<.16 else (.72,.85,1)
    sky[py-4:py+5,px-4:px+5] += dot[...,None]*(45+255*intensity)*np.array(hue)
sky += rng.normal(0,1.1,(h,w,1))
Image.fromarray(np.clip(sky,0,255).astype('uint8')).save(out/'survey.webp',quality=88)

n=160
y,x=np.mgrid[0:n,0:n]/(n/2)-1
r=np.sqrt(x*x+y*y)
z=np.sqrt(np.maximum(0,1-r*r))
colors=[(171,184,197),(187,116,77),(103,151,183),(203,164,112),(149,154,195),(118,130,146),(98,116,148)]
for i,color in enumerate(colors):
    noise=field(n,n,7)
    clouds=field(n,n,13)
    if i in (3,4):
        noise=.64*np.sin(27*(y-.24*x+.06*noise))+.32*clouds+.24*np.sin(49*(y-.24*x))
    light=np.maximum(0,-.8*x-.45*y+.21*z)
    rim=np.maximum(0,1-z)**2
    value=(.12+.98*light**.72)*np.clip(1+noise*.22,.5,1.55)
    surface=value[...,None]*color + (rim*(.42+light*.7))[...,None]*(125,155,182)
    if i==2:
        surface += (np.maximum(0,clouds-.4)*light*.55)[...,None]*(158,165,168)
    image=np.dstack((surface,np.clip((1-r)*n,0,1)*255))
    Image.fromarray(np.clip(image,0,255).astype('uint8')).save(out/f'world-{i}.webp',quality=87)
