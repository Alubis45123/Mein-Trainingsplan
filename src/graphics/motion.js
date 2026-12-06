/** Fixed path correspondence with one interruptible, damped spring. */
export function morphGlyph(path, first, last, motion) {
  let frame=0, amount=0, velocity=0, target=0, prev=0;
  function paint() {
    const points=first.map((value,i)=>(value+(last[i]-value)*amount).toFixed(2));
    const pairs=[];
    for(let i=0;i<points.length;i+=2) pairs.push(points[i]+' '+points[i+1]);
    const half=pairs.length/2;
    path.setAttribute('d','M'+pairs.slice(0,half).join('L')+'ZM'+pairs.slice(half).join('L')+'Z');
  }
  function tick(now) {
    const dt=Math.min(.025,Math.max(.001,(now-prev)/1000));
    prev=now;
    velocity+=((target-amount)*430-velocity*35)*dt;
    amount+=velocity*dt;
    if(Math.abs(target-amount)<.006 && Math.abs(velocity)<.035) {
      amount=target; velocity=0; frame=0; paint(); return;
    }
    paint();
    frame=requestAnimationFrame(tick);
  }
  function set(active, instant=false) {
    target=Number(active);
    if(instant || motion.matches){
      cancelAnimationFrame(frame); frame=0; amount=target; velocity=0; paint();
    } else if(!frame && target!==amount) {
      prev=performance.now(); frame=requestAnimationFrame(tick);
    }
  }
  paint();
  return {set,dispose(){cancelAnimationFrame(frame); frame=0;}};
}

/** Bounded screen-space refraction during a route transfer or a contact. */
export function createRefraction(host, motion) {
  let canvas, ctx, id=0, state, pixelRatio=1, width=0, height=0;
  const seeds=Array.from({length:78},(_,i)=>({
    angle:i*2.3999632, radius:((i*37)%79)/79, depth:.27+((i*19)%53)/74,
    hot:i%6===0
  }));
  function stop(){
    cancelAnimationFrame(id);
    id=0;
    ctx?.clearRect(0,0,width,height);
    if(canvas) canvas.hidden=true;
  }
  function draw(now){
    const time=(now-state.at)/state.duration;
    if(time>=1 || motion.matches || document.hidden){stop(); return;}
    ctx.clearRect(0,0,width,height);
    const envelope=Math.sin(Math.PI*time)**.8;
    const size=state.warp?Math.max(width,height)*.69:Math.min(width,height)*.5;
    for(const seed of seeds){
      const orbit=size*(.18+seed.radius*.85);
      const radius=orbit*(.5+.7*time);
      const angle=seed.angle+state.direction*envelope*(1.12-seed.radius*.75);
      const x=state.x+Math.cos(angle)*radius;
      const y=state.y+Math.sin(angle)*radius*.56;
      const trail=(state.warp?42:19)*envelope*seed.depth;
      ctx.globalAlpha=envelope*seed.depth*(seed.hot?.83:.48);
      ctx.strokeStyle=seed.hot?'#ffd3a0':'#b0d7fe';
      ctx.lineWidth=seed.hot?1.22:.73;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x-trail*Math.cos(angle+.48),y-trail*Math.sin(angle+.48),
        x-trail*Math.cos(angle+.91),y-trail*Math.sin(angle+.91));
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    id=requestAnimationFrame(draw);
  }
  function play(x,y,direction,warp=false){
    if(motion.matches || document.hidden) return;
    if(!canvas){
      canvas=document.createElement('canvas');
      canvas.className='refraction-plane';
      canvas.setAttribute('aria-hidden','true');
      ctx=canvas.getContext('2d',{alpha:true});
      if(!ctx) return;
      host.append(canvas);
    }
    if(!ctx) return;
    stop();
    canvas.hidden=false;
    const bounds=canvas.getBoundingClientRect();
    width=bounds.width; height=bounds.height;
    pixelRatio=Math.min(devicePixelRatio,1.35);
    canvas.width=Math.max(1,Math.round(width*pixelRatio));
    canvas.height=Math.max(1,Math.round(height*pixelRatio));
    ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
    state={at:performance.now(),x:x-bounds.left,y:y-bounds.top,duration:warp?395:330,direction,warp};
    id=requestAnimationFrame(draw);
  }
  return {play,stop};
}
