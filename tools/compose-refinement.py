"""Make contact sheets exclusively from local Playwright captures."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root=Path(__file__).resolve().parents[1]
screens=root/'docs'/'screenshots'
work=root/'.work'
snapshot=next(work.glob('pre-2.1-*'))
font=ImageFont.truetype('arial.ttf',18)

def sheet(path, frames, columns, cell=(390,880)):
    w,h=cell
    canvas=Image.new('RGB',(columns*w,((len(frames)+columns-1)//columns)*h),(11,16,24))
    draw=ImageDraw.Draw(canvas)
    for index,(label,file) in enumerate(frames):
        x,y=index%columns*w,index//columns*h
        image=Image.open(file).convert('RGB')
        image.thumbnail((w,h-36),Image.Resampling.LANCZOS)
        canvas.paste(image,(x+(w-image.width)//2,y+36))
        draw.text((x+12,y+9),label,font=font,fill=(245,227,207))
    canvas.save(path,quality=92,subsampling=0)

views=[('Training','training'),('Timer','timer'),('Dashboard','dashboard'),('Gewicht','weight')]
sheet(screens/'v21-vorher-nachher.jpg',[(f'{version} / {label}',folder/f'{view}-mobile.png')
    for version,folder in [('2.0',snapshot/'docs'/'screenshots'),('2.1',screens)]
    for label,view in views],4)

def old(time): return work/'v20-frames'/f'v2-{time}.png'
def new(name): return work/'v21-motion'/f'{name}.png'
sheet(screens/'v21-framevergleich.jpg',[
    ('2.0 / 5.76 s',old('5.76')),('2.0 / 6.44 s',old('6.44')),
    ('2.0 / 13.36 s',old('13.36')),('2.0 / 21.72 s',old('21.72')),
    ('2.1 / Optik vor Netzposter und GPU',new('01-kaltstart-vektor')),
    ('2.1 / erstes WebGL-Bild',new('02-erstes-webgl-bild')),
    ('2.1 / nach Fortsetzen',new('04-fortsetzen')),
    ('2.1 / Abschluss bei 00:00',new('07-abschluss')),
],4,cell=(318,723))
sheet(screens/'v21-interaktionen.jpg',[(label,new(name)) for label,name in [
    ('Timer pausiert','03-pause'),('Optischer Kontaktimpuls','05-touch'),('Letzte zehn Sekunden','06-letzte-10'),
    ('Oberkörper','08-oberkoerper'),('Beintag','09-beine'),('Regeneration','10-regeneration'),
    ('Rückansicht','11-ruecken'),('Messpunkt auswählen','12-messpunktauswahl'),('Messwert gespeichert','13-gewicht-gespeichert')
]],3,cell=(290,665))
