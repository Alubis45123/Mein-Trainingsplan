"""Mux the browser recording and extract two level-matched listening excerpts."""
import json
import subprocess
from pathlib import Path
import imageio_ffmpeg

root=Path(__file__).resolve().parents[1]
temp=root/'.work'/'living'
out=root/'docs'/'living'
marks=json.loads((temp/'marks.json').read_text())
ff=imageio_ffmpeg.get_ffmpeg_exe()
def convert(*args):
    subprocess.run([ff,'-hide_banner','-loglevel','error','-y',*args],check=True)
convert('-i',temp/'video.webm','-itsoffset',str(marks['audioAt']),'-i',temp/'mix.webm',
        '-map','0:v','-map','1:a','-c','copy',out/'motion.webm')
for name,start,end in [('black-hole','hole','end'),('interactions','other','otherEnd')]:
    duration=marks[end]-marks[start]-.7
    convert('-ss',str(marks[start]-marks['audioAt']),'-i',temp/'mix.webm','-t',str(duration),
            '-af',f'volume=9dB,alimiter=limit=0.89:level=false,afade=t=in:d=0.15,afade=t=out:st={duration-.52}:d=0.50',
            '-c:a','libmp3lame','-b:a','160k',out/(name+'.mp3'))
