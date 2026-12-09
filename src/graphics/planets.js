// Inverse spherical projection. Only longitude changes as each world rotates.
const size=88, pixels=[];
for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=2*(i+.5)/size-1,y=2*(j+.5)/size-1;
  if(x*x+y*y>1)continue;
  const z=Math.sqrt(1-x*x-y*y);
  pixels.push({at:(j*size+i)*4,u:Math.round(Math.atan2(x,z)*128/Math.PI),
    v:Math.min(127,Math.floor((Math.asin(y)/Math.PI+.5)*128)),x,y,z,rim:(1-z)**3});
}
let maps,worlds=[],last=-1;
const atlas=new Image();
atlas.onload=()=>{
  const sheet=document.createElement('canvas');sheet.width=256;sheet.height=896;
  const c=sheet.getContext('2d');c.drawImage(atlas,0,0);
  maps=c.getImageData(0,0,256,896).data;last=-1;
  document.dispatchEvent(new Event('worldsready'));
};
atlas.src=new URL('../../assets/cosmos/worlds.webp',import.meta.url).href;
export function mountWorlds(){
  last=-1;
  worlds=[...document.querySelectorAll('.world')].map(host=>{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    host.insertBefore(canvas,host.firstChild);
    const context=canvas.getContext('2d');
    return {host,context,image:context.createImageData(size,size)};
  });
}
export function drawWorlds(time,pose){
  if(!maps || !worlds.length || Math.abs(time-last)<.085 && last>=0 && Math.abs(pose.x)+Math.abs(pose.y)<.01)return;
  last=time;
  worlds.forEach(({host,context,image},index)=>{
    const shift=Math.floor(time*(3+index*.43)+index*35);
    const data=image.data;
    for(const {at,u,v,x,y,z,rim} of pixels){
      const src=((index*128+v)*256+((u+shift)&255))*4;
      const light=.17+1.18*Math.max(0,z*.63-x*(.61-pose.x*.25)-y*(.46-pose.y*.19));
      for(let k=0;k<3;k++)data[at+k]=maps[src+k]*light+rim*(130+k*48);
      data[at+3]=255;
    }
    context.putImageData(image,0,0);
    host.querySelector('img').style.opacity='0';
  });
}
