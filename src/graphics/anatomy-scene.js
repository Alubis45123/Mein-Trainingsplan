import {motionPreference} from '../preferences.js';
// The anatomical mesh is authored data. Only lighting, view projection and selection run here.
const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in uint info;
uniform vec4 camera;
uniform float aspect;
out vec3 localPosition;
out vec3 worldPosition;
out vec3 worldNormal;
flat out uint flags;
void main(){
    float c=cos(camera.x), s=sin(camera.x);
    mat3 yaw=mat3(c,0.,s, 0.,1.,0., -s,0.,c);
    float pitch=camera.y;
    mat3 lift=mat3(1.,0.,0., 0.,cos(pitch),sin(pitch), 0.,-sin(pitch),cos(pitch));
    vec3 p=position/16384.;
    vec3 v=lift*yaw*(p-vec3(0.,1.24,0.));
    localPosition=p;
    worldPosition=v;
    worldNormal=lift*yaw*normal;
    flags=info;
    float perspective=1.+v.z*.61;
    float top=.565;
    gl_Position=vec4((v.x*perspective+camera.w)*2./(camera.z*aspect),
        1.+(v.y*perspective-top)*2./camera.z,-v.z*.9,1.);
}
`;
const fragment = `#version 300 es
precision highp float;
precision highp int;
in vec3 localPosition;
in vec3 worldPosition;
in vec3 worldNormal;
flat in uint flags;
uniform int day;
uniform float scan;
uniform float activation;
out vec4 outColor;
float highlight(vec3 n,vec3 e,vec3 light,float power){
    return pow(max(0.,dot(n,normalize(light+e))),power);
}
void main(){
    vec3 n=normalize(worldNormal);
    vec3 eye=normalize(vec3(-worldPosition.xy*.29,1.));
    vec3 key=normalize(vec3(-.72,.59,.53));
    vec3 cold=normalize(vec3(.79,.25,-.53));
    vec3 fill=normalize(vec3(.16,-.45,.82));
    float diff=max(0.,dot(n,key));
    float edge=max(0.,dot(n,cold));
    float facing=clamp(dot(n,eye),0.,1.);
    float fresnel=pow(1.-facing,2.4);
    float pore=fract(sin(dot(floor(localPosition*1375.),vec3(11.13,77.32,31.54)))*43758.54);
    float grain=.95+.05*pore;
    float fiber=sin(dot(localPosition,vec3(144.,308.,167.))+4.*sin(dot(localPosition,vec3(25.,-13.,41.))));
    float deepTone=.76+.24*smoothstep(.03,1.4,localPosition.y);
    float joint=(flags & 64u)!=0u ? .67 : 1.;
    if((flags & 128u)!=0u) fiber*=.16;
    vec3 material=vec3(.046,.063,.108)*(1.+fiber*.065)*joint;
    vec3 silver=vec3(.81,.88,.97);
    vec3 light=material*(1.+3.35*diff+.78*max(0.,dot(n,fill)));
    light+=silver*(highlight(n,eye,key,20.)*.34+highlight(n,eye,key,76.)*.76);
    light+=vec3(.39,.46,1.)*edge*(.14+fresnel*1.22);
    light+=silver*pow(fresnel,1.4)*pow(max(0.,dot(n,key)+.34),3.)*.62;
    light+=vec3(.24,.40,.72)*highlight(n,eye,fill,14.)*.32;
    light+=vec3(.06,.069,.081)*facing*.30;
    float selected=float((flags & (1u<<uint(day)))!=0u);
    float plane=exp(-abs(localPosition.y-scan)*55.);
    vec3 amber=vec3(1.,.39,.103);
    float reveal=mix(.72,1.0,activation);
    vec3 ember=amber*(.045+.25*diff+.58*fresnel);
    ember+=vec3(1.,.89,.69)* (.76*highlight(n,eye,key,29.)+.47*highlight(n,eye,key,91.));
    light=mix(light,light*vec3(.84,.59,.30)+ember,selected*reveal);
    light+=plane*(vec3(.13,.41,.88)*.53+selected*amber*.35);
    light*=deepTone*grain;
    outColor=vec4(pow(1.-exp(-light*1.52),vec3(.87)),1.);
}
`;

let meshPromise;
function loadMesh() {
  meshPromise ??= fetch(new URL('../../assets/anatomy/atlas/mesh.gz',import.meta.url)).then(async response=>{
    if (!response.ok || !response.body) throw new Error('Anatomy mesh unavailable');
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }).catch(error=>{ meshPromise=null; throw error; });
  return meshPromise;
}
function shader(gl,type,source) {
  const item=gl.createShader(type);
  gl.shaderSource(item,source); gl.compileShader(item);
  if (!gl.getShaderParameter(item,gl.COMPILE_STATUS)) {
    const message=gl.getShaderInfoLog(item);
    gl.deleteShader(item);
    throw new Error(message);
  }
  return item;
}

export function createAnatomyRenderer(gl, data) {
  const program=gl.createProgram();
  const shaders=[];
  const vertices=gl.createBuffer(), indices=gl.createBuffer(), vao=gl.createVertexArray();
  function dispose() {
    gl.deleteVertexArray(vao); gl.deleteBuffer(vertices); gl.deleteBuffer(indices); gl.deleteProgram(program);
    for(const unit of shaders) gl.deleteShader(unit);
  }
  try {
    shaders.push(shader(gl,gl.VERTEX_SHADER,vertex));
    shaders.push(shader(gl,gl.FRAGMENT_SHADER,fragment));
    shaders.forEach(unit=>gl.attachShader(program,unit));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    const header=new DataView(data);
    const length=header.getUint32(4,true)*10, count=header.getUint32(8,true);
    const indexStart=12+Math.ceil(length/4)*4;
    if(header.getUint32(0,true)!==0x31414d55 || indexStart+4*count!==data.byteLength) throw new Error('Invalid anatomy mesh');
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
    gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(data,12,length),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,3,gl.SHORT,false,10,0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,3,gl.BYTE,true,10,6);
    gl.enableVertexAttribArray(2); gl.vertexAttribIPointer(2,1,gl.UNSIGNED_BYTE,10,9);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(data,indexStart,count),gl.STATIC_DRAW);
    gl.useProgram(program);
    const locations=Object.fromEntries(['camera','aspect','day','scan','activation'].map(name=>[name,gl.getUniformLocation(program,name)]));
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);
    return {
      draw(width,height,pose,day,scan=-10,reveal=1) {
        gl.viewport(0,0,width,height);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform4fv(locations.camera,pose);
        gl.uniform1f(locations.aspect,width/height);
        gl.uniform1i(locations.day,day);
        gl.uniform1f(locations.scan,scan);
        gl.uniform1f(locations.activation,reveal);
        gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
      },
      dispose
    };
  } catch(error) { dispose(); throw error; }
}

const fullDay = day => [2,4,5,6].includes(day);
export function anatomyPose(day,side,wide=false) {
  const full=wide || fullDay(day);
  return [side==='back'?Math.PI-.41:-.43,.045,full?1.84:.96,full?0:.012];
}

const smoother = t=>t*t*(3-2*t);
const clamp = (x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function attachAnatomy(field, access) {
  const canvas=field.querySelector('.anatomy-canvas');
  const controller=new AbortController();
  const options={signal:controller.signal};
  const reduced=motionPreference;
  const still=()=>field.dataset.atlas='poster';
  let gl, renderer, request=0, visible=false, disposed=false, lost=false, failed=false;
  const cameraGoal=({day,side,wide})=>anatomyPose(day,side,wide);
  let goal=cameraGoal(access()), from=goal, pose=goal, started=-Infinity;
  let scanned=-Infinity, drag=null, influence=0, impulseAt=-Infinity, data;
  function fit() {
    const bounds=field.getBoundingClientRect();
    const scale=Math.min(1.45,devicePixelRatio||1,740/Math.max(1,bounds.width));
    const w=Math.max(1,Math.round(bounds.width*scale)), h=Math.max(1,Math.round(bounds.height*scale));
    if(canvas.width!==w) canvas.width=w;
    if(canvas.height!==h) canvas.height=h;
  }
  function allowed() {
    return visible && !document.hidden && !reduced.matches && !disposed && !lost && !failed;
  }
  function step(now) {
    request=0;
    if(!allowed() || !renderer) return;
    const progress=clamp((now-started)/520,0,1);
    pose=goal.map((value,i)=>from[i]+(value-from[i])*smoother(progress));
    const relax=now-impulseAt;
    let bend=0;
    if(drag) bend=influence;
    else if(relax<550) bend=influence*Math.exp(-relax/118)*Math.cos(relax*.018);
    const scan=clamp((now-scanned)/472,0,1);
    const pulse=scan<1 ? 1.77-1.77*scan : -10;
    renderer.draw(canvas.width,canvas.height,[pose[0]+bend,pose[1],pose[2],pose[3]],access().day,pulse,scan);
    if(field.dataset.atlas!=='live') { gl.finish(); field.dataset.atlas='live'; }
    if(progress<1 || scan<1 || (relax<550 && Math.abs(influence)>.001)) start();
  }
  function start() {
    if(!request && allowed() && renderer) request=requestAnimationFrame(step);
  }
  function sync() {
    if(!allowed()) {
      if(request) cancelAnimationFrame(request);
      request=0;
      if(reduced.matches || lost || failed) still();
      return;
    }
    if(renderer) { fit(); start(); return; }
    if(!data) {
      data=loadMesh();
      void data.then(build,error=>{failed=true;still();console.warn('Anatomie:',error.message);});
      return;
    }
    void data.then(build).catch(()=>{});
  }
  function build(mesh) {
    if(renderer || !allowed()) return;
    try {
      gl ??=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
      if(!gl) {failed=true;still();return;}
      renderer=createAnatomyRenderer(gl,mesh);
      fit();
      renderer.draw(canvas.width,canvas.height,pose,access().day);
      gl.finish();
      field.dataset.atlas='live';
      start();
    } catch (error) { failed=true; still(); console.warn('Anatomie:',error.message); }
  }
  const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
  const size=new ResizeObserver(()=>{if(allowed() && renderer){fit();start();}});
  intersection.observe(field); size.observe(field);
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();lost=true;renderer=null;sync();
  },options);
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false;sync();
  },options);
  field.addEventListener('pointerdown',event=>{
    if(!allowed() || !renderer || !event.isPrimary) return;
    const bounds=field.getBoundingClientRect();
    drag={id:event.pointerId,x:event.clientX};
    influence=(event.clientX-bounds.left-bounds.width/2)*.0019;
    field.setPointerCapture(event.pointerId);
    start();
  },options);
  field.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId) return;
    influence=clamp((event.clientX-drag.x)*.006,-.73,.73);
    start();
  },options);
  const release=event=>{
    if(drag?.id!==event.pointerId) return;
    drag=null; impulseAt=performance.now(); start();
  };
  for (const event of ['pointerup','pointercancel','lostpointercapture']) field.addEventListener(event,release,options);
  reduced.addEventListener('change',sync,options);
  document.addEventListener('visibilitychange',sync,options);
  return {
    change(animate) {
      const current=access(), time=performance.now();
      from=pose; goal=cameraGoal(current);
      const diff=goal[0]-from[0];
      if(Math.abs(diff)>Math.PI) goal[0]-=Math.sign(diff)*2*Math.PI;
      started=animate?time:-Infinity;
      scanned=animate?time:-Infinity;
      if(!animate) pose=goal;
      start();
    },
    dispose() {
      disposed=true; controller.abort(); intersection.disconnect(); size.disconnect();
      if(request) cancelAnimationFrame(request);
      renderer?.dispose();
      if(gl && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
