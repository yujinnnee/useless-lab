import { distance, type Point, type Strand } from './generator.ts';
export type Drag = { strand: Strand; index: number; start: Point; current: Point; detached: boolean; returning?: boolean };
export function strandPoints(drag: Drag) {
 const { strand, index, current, start, detached } = drag;
 const dx = current.x - start.x, dy = current.y - start.y, amount = Math.hypot(dx, dy), peel = Math.min(1, amount / strand.pull);
 const lengths=[0];
 for(let i=1;i<strand.points.length;i++) lengths.push(lengths[i-1]+distance(strand.points[i-1],strand.points[i]));
 const reach=Math.max(lengths[index],lengths.at(-1)!-lengths[index]),front=peel*reach;
 return strand.points.map((p,i)=>{
  const along=Math.abs(lengths[i]-lengths[index]),u=Math.max(0,Math.min(1,(front-along)/Math.max(front*.7,.001)));
  const weight=detached||i===index?1:u*u*(3-2*u)*(1-peel**5)+peel**5;
  const bend=along<front?Math.sin(Math.PI*along/Math.max(front,.001))*amount*.16*(1-peel):0;
  // Lifted fibers progressively hang below the grip instead of translating rigidly.
  const droop=detached?1:peel**3*weight;
  return {x:p.x+dx*weight-dy/Math.max(amount,1)*bend-(p.x-start.x)*.65*droop,y:p.y+dy*weight+dx/Math.max(amount,1)*bend+(along*1.08-(p.y-start.y)*.92)*droop};
 });
}
export function pullStrand(current: Drag, target: Point): Drag {
 const rawDistance = distance(current.start, target);
 const detached = current.detached || rawDistance >= current.strand.pull;
 const ratio = detached ? 1 : .72 + .28 * Math.min(1, rawDistance / current.strand.pull);
 return { ...current, detached, current: { x: current.start.x + (target.x - current.start.x) * ratio, y: current.start.y + (target.y - current.start.y) * ratio } };
}
