import type { Point } from './generator.ts';

// Manually traced valleys in the fixed photo, NOT generic vertical lines.
// Coordinates include the upper fan and the curved sides of each segment.
const TRACES: Point[][] = [
 [{x:.43,y:.30},{x:.31,y:.29},{x:.21,y:.34},{x:.13,y:.41},{x:.09,y:.52},{x:.10,y:.64},{x:.15,y:.75},{x:.25,y:.82}],
 [{x:.48,y:.31},{x:.40,y:.35},{x:.34,y:.43},{x:.29,y:.53},{x:.25,y:.64},{x:.23,y:.73},{x:.25,y:.82},{x:.33,y:.875}],
 [{x:.50,y:.32},{x:.505,y:.41},{x:.505,y:.52},{x:.50,y:.63},{x:.50,y:.73},{x:.49,y:.83},{x:.50,y:.87}],
 [{x:.52,y:.31},{x:.62,y:.34},{x:.69,y:.40},{x:.72,y:.50},{x:.72,y:.61},{x:.70,y:.72},{x:.67,y:.82},{x:.64,y:.875}],
 [{x:.55,y:.30},{x:.70,y:.32},{x:.82,y:.37},{x:.89,y:.45},{x:.93,y:.54},{x:.91,y:.64},{x:.86,y:.73},{x:.79,y:.80}],
 [{x:.48,y:.28},{x:.45,y:.21},{x:.40,y:.16},{x:.34,y:.14}],
 [{x:.51,y:.28},{x:.535,y:.21},{x:.58,y:.16},{x:.65,y:.14}],
 [{x:.44,y:.29},{x:.35,y:.24},{x:.25,y:.22},{x:.22,y:.22}],
 [{x:.55,y:.29},{x:.65,y:.24},{x:.74,y:.22},{x:.80,y:.225}],
];
const lengths=TRACES.map(trace=>{
 const cumulative=[0];
 for(let i=1;i<trace.length;i++) cumulative.push(cumulative[i-1]+Math.hypot(trace[i].x-trace[i-1].x,trace[i].y-trace[i-1].y));
 return cumulative;
});

export function pointOnSeam(seam:number,t:number):Point {
 const trace=TRACES[seam], cumulative=lengths[seam],along=Math.max(0,Math.min(1,t))*cumulative.at(-1)!;
 let i=1;while(i<cumulative.length-1&&cumulative[i]<along)i++;
 const u=(along-cumulative[i-1])/(cumulative[i]-cumulative[i-1]);
 return {x:100+(trace[i-1].x+(trace[i].x-trace[i-1].x)*u)*400,y:64+(trace[i-1].y+(trace[i].y-trace[i-1].y)*u)*400};
}

export function distanceToSeam(p:Point,seam:number) {
 const trace=TRACES[seam];let best=Infinity;
 for(let i=1;i<trace.length;i++) {
  const a={x:100+trace[i-1].x*400,y:64+trace[i-1].y*400},b={x:100+trace[i].x*400,y:64+trace[i].y*400};
  const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));
  best=Math.min(best,Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t));
 }
 return best;
}
