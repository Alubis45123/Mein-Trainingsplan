/** Analytic inclined orbits, with near/far segments kept in separate drawing planes. */
export function orbitPath(cx,cy,rx,ry,angle,start=0,end=Math.PI*2) {
  const c=Math.cos(angle),s=Math.sin(angle), steps=Math.ceil(44*(end-start)/(Math.PI*2));
  return Array.from({length:steps+1},(_,i)=>{
    const phase=start+(end-start)*i/steps;
    const u=rx*Math.cos(phase),v=ry*Math.sin(phase);
    return (i?'L':'M')+(cx+c*u-s*v).toFixed(2)+' '+(cy+s*u+c*v).toFixed(2);
  }).join('');
}
export function outerOrbits() {
  const lanes=[[181,90,-.40],[182,58,.28],[173,119,-.66]];
  return `<svg class="optic-orbits" viewBox="0 0 400 400" fill="none" aria-hidden="true">
    ${lanes.map(([rx,ry,angle],i)=>`<path class="orbit-far orbit-far-${i}" d="${orbitPath(200,201,rx,ry,angle,Math.PI,Math.PI*2)}"/>
    <path class="orbit-near orbit-near-${i}" d="${orbitPath(200,201,rx,ry,angle,0,Math.PI)}"/>`).join('')}
    <ellipse cx="198" cy="199" rx="190" ry="186" transform="rotate(22 198 199)" stroke-dasharray="1 9" opacity=".36"/>
  </svg>`;
}
