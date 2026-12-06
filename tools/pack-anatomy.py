"""Pack the pinned CC BY-SA mesh as one indexed buffer for local WebGL."""
import gzip
import hashlib
import json
from pathlib import Path
import struct
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / '.work' / 'anatomy-source' / 'full-body-male-mobile.glb'
EXPECTED = 'd80bebc4045069b660ca8e7afe599d76d15ccc7d96410b3727c600ef01d24e54'
source = SOURCE.read_bytes()
assert hashlib.sha256(source).hexdigest() == EXPECTED, 'Unexpected source anatomy'
length, kind = struct.unpack_from('<I4s', source, 12)
assert kind == b'JSON'
gltf = json.loads(source[20:20+length])
data = memoryview(source)[28+length:]

def accessor(slot, width):
    item = gltf['accessors'][slot]
    section = gltf['bufferViews'][item['bufferView']]
    values = {5126:'<f4', 5125:'<u4', 5123:'<u2', 5121:'u1'}
    offset = section.get('byteOffset', 0) + item.get('byteOffset', 0)
    return np.frombuffer(data, dtype=values[item['componentType']], count=item['count']*width,
                         offset=offset).reshape(-1,width)

# Lower-layer meshes remain visible when they actually form part of the silhouette.
# Each bit identifies a day in the original plan, Monday first.
def schedule(node):
    if 'muscleId' not in node:
        return 0
    key, region = node['key'], node.get('region','')
    pec = key.startswith('pectoralis_major')
    front_shoulder = key in ('deltoid_anterior','deltoid_lateral')
    upper_back = key.startswith(('trapezius','rhomboid'))
    quad = key.startswith(('rectus_femoris','vastus_'))
    ham = key.startswith(('biceps_femoris','semimembranosus','semitendinosus'))
    glute = key.startswith('gluteus_')
    calf = key.startswith(('gastrocnemius','soleus'))
    forearm = region == 'forearms'
    abs_ = key.startswith(('rectus_abdominis','external_oblique','internal_oblique'))
    days = (
        pec or front_shoulder or key == 'triceps_long',
        upper_back or key in ('latissimus_dorsi','biceps_brachii_long','deltoid_posterior') or forearm,
        quad or ham or glute or calf,
        key in ('pectoralis_major_clavicular','pectoralis_major_sternocostal',
                'deltoid_anterior','deltoid_lateral','deltoid_posterior',
                'biceps_brachii_short','triceps_lateral','triceps_medial') or upper_back,
        quad or ham or glute or calf or abs_ or forearm,
    )
    return sum(int(show)<<index for index,show in enumerate(days))

vertex_type = np.dtype([('pos','<i2',3),('norm','i1',3),('info','u1')])
vertices, indices, catalog = [], [], []
base = 0
for node in gltf['nodes']:
    mesh = gltf['meshes'][node['mesh']]
    labels = node.get('extras',{})
    flags = schedule(labels)
    if labels.get('contextType') == 'bone': flags |= 64
    if labels.get('supportId') == 'head_hands_feet': flags |= 128
    catalog.append({'name':labels.get('muscleId',node['name']),'days':flags & 31})
    for item in mesh['primitives']:
        pos = accessor(item['attributes']['POSITION'],3)
        normal = accessor(item['attributes']['NORMAL'],3)
        buf = np.empty(len(pos),dtype=vertex_type)
        buf['pos'] = np.round(pos*16384).astype(np.int16)
        buf['norm'] = np.rint(normal*127).clip(-127,127).astype(np.int8)
        buf['info'] = flags
        vertices.append(buf)
        indices.append(accessor(item['indices'],1).astype('<u4').ravel()+base)
        base += len(pos)
vertices, indices = np.concatenate(vertices), np.concatenate(indices).astype('<u4')
# Align the uint32 index segment after the tightly packed vertices.
padding = b'\0' * (-vertices.nbytes % 4)
packed = struct.pack('<4sII',b'UMA1',len(vertices),len(indices)) + vertices.tobytes() + padding + indices.tobytes()
out = ROOT / 'assets' / 'anatomy' / 'atlas'
out.mkdir(parents=True,exist_ok=True)
(out / 'mesh.gz').write_bytes(gzip.compress(packed,compresslevel=9,mtime=0))
(out / 'mapping.json').write_text(json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
print(f'{len(vertices)} vertices, {len(indices)//3} triangles, {(out/"mesh.gz").stat().st_size} bytes')
