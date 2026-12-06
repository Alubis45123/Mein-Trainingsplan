export function atlasImage(day,side,wide=false) {
  const shape=wide && [0,1,3].includes(day) ? '-wide' : '';
  return './assets/anatomy/atlas/'+Math.min(day,5)+'-'+side+shape+'.webp';
}
