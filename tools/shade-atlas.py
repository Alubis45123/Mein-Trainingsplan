"""Bake lit relief plates from the project's original anatomical contours."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

root=Path(__file__).resolve().parents[1]
masks=root/'.work'/'atlas'
out=root/'assets'/'anatomy'
rng=np.random.default_rng(311)

def soft(mask,r):
    return np.asarray(Image.fromarray(np.uint8(mask*255)).filter(ImageFilter.GaussianBlur(r)),dtype='f')/255

for view in ('front','back'):
    mask=np.asarray(Image.open(masks/f'{view}0.png'))[...,3]/255
    ids,angles,_,muscles=np.asarray(Image.open(masks/f'{view}1.png')).transpose(2,0,1)
    h,w=mask.shape
    y,x=np.mgrid[0:h,0:w].astype('f')
    distance=(x-w/2)/(w/2)
    height=soft(mask,25)*36+soft(mask,8)*2
    fine=np.zeros_like(height)
    for code in np.unique(ids):
        if not code or code%5: continue
        shape=(ids==code)*(muscles/255)
        bloom=soft(shape,10)
        swell=soft(shape,22)
        thick=6+43*np.clip(swell.max(),0,.63)
        height+=bloom**.71*thick*swell
        direction=(np.median(angles[ids==code])-100)*np.pi/180
        u=x*np.cos(direction)+y*np.sin(direction)
        v=-x*np.sin(direction)+y*np.cos(direction)
        fibre=np.sin(u*.63+3.1*np.sin(v*.017)+2.0*np.sin(u*.063))
        fine+=bloom*fibre*(.017+.17*swell)
    height+=(1-distance**2)*17*(np.sin(y*.004+.20)+1.2)
    height+=soft(mask,31)*(3.6*np.tanh(distance*5)+1.5*np.sin(y*.008-x*.004))
    coarse=np.asarray(Image.fromarray(rng.normal(size=(64,39)).astype('f')).resize((w,h),Image.Resampling.BICUBIC))
    height+=fine+coarse*.095
    if view == 'front':
        # The face is a continuous surface. Remove the old bands and model the
        # orbital sockets, nose, cheeks and chin with broad signed forms.
        face_y = y / 4 - 3
        face_x = (x - w/2) / 4
        def feature(px,py,sx,sy):
            return np.exp(-((face_x-px)/sx)**2-((face_y-py)/sy)**2)
        forehead=8.5*feature(-1,15,12,16)
        jaw=4.5*feature(.4,34,11,10)
        bridge=7.1*feature(.6,25,3,10)+4.4*feature(.2,31,4.2,3.8)
        sockets=feature(-7,23,4.1,2.7)+feature(7.7,23.5,4.5,2.8)
        cheeks=feature(-10,30,4.9,5.4)+feature(10,30,4.9,5.4)
        mouth=1.5*feature(.1,36,5.0,1.1)
        face=soft(mask,19)*27+forehead+jaw+bridge-4.9*sockets+3.4*cheeks-mouth
        blend=np.clip((50-face_y)/20,0,1)
        blend=blend**2*(3.0-2.0*blend)
        height=height*(1-blend)+face*blend
    gy,gx=np.gradient(height)
    n=np.stack((-gx,gy,np.ones_like(gx)),axis=-1)
    n/=np.linalg.norm(n,axis=-1)[...,None]
    base=np.array((10,15,22)) + (19+10*coarse[...,None])*np.array((.53,.61,.72))
    for direction,color,diffuse,specular in [
        ((-.61,.52,.57),(192,211,240),.82,.82),
        ((.58,.78,.23),(244,237,222),.63,1.08),
        ((.9,-.06,-.25),(128,171,226),.33,.68),
        ((-.12,-.97,.18),(87,121,176),.19,.25),
    ]:
        light=np.array(direction)
        light/=np.linalg.norm(light)
        dot=np.maximum(0,(n*light).sum(axis=-1))
        halfway=light+np.array((0,0,1))
        halfway/=np.linalg.norm(halfway)
        reflection=np.maximum(0,(n*halfway).sum(axis=-1))
        shine=diffuse*dot**1.62 + specular*(.46*reflection**12+.49*reflection**63)
        base+=shine[...,None]*np.array(color)
    edge=soft(mask,2.0)-soft(mask,5.5)
    base+=np.maximum(0,edge)[...,None]*(183,209,255)
    base*= (.68+.28*np.exp(-((y/h-.22)/.42)**2))[...,None]
    washed=np.clip(1-np.exp(-np.maximum(base,0)/220),0,1)
    rgba=np.dstack((washed**1.15,mask))
    relief=Image.fromarray(np.uint8(rgba*255)).resize((w*3//4,h*3//4),Image.Resampling.LANCZOS)
    relief.save(out/f'relief-{view}.webp',quality=90)
