export type Point = { x: number; y: number };
export type Strand = { id: number; points: Point[]; width: number; widths: number[]; pull: number; branch: Point[]; branchAt: number; fibers: number[] };
export type Mandarin = { seed: number; strands: Strand[]; scale: number };
export const FRUIT_IMAGE = `${import.meta.env?.BASE_URL ?? './'}assets/mandarin-clean.png`;
export const IMAGE_BOUNDS = { x: 100, y: 64, size: 400 };
export function random(seed: number) { let a = seed | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Measured segment seams in the fixed photograph, in normalized image coordinates.
// Sampling short, separated intervals avoids random scribbles across the flesh.
const SEAMS: [Point, Point, Point, Point][] = [
 [{x:.43,y:.30},{x:.03,y:.30},{x:.02,y:.65},{x:.24,y:.82}],
 [{x:.44,y:.31},{x:.32,y:.38},{x:.15,y:.78},{x:.33,y:.88}],
 [{x:.50,y:.32},{x:.50,y:.46},{x:.51,y:.73},{x:.50,y:.89}],
 [{x:.52,y:.31},{x:.76,y:.36},{x:.73,y:.73},{x:.65,y:.875}],
 [{x:.56,y:.30},{x:.99,y:.32},{x:.99,y:.69},{x:.80,y:.80}],
 [{x:.48,y:.29},{x:.41,y:.18},{x:.38,y:.13},{x:.30,y:.12}],
 [{x:.51,y:.29},{x:.55,y:.19},{x:.62,y:.12},{x:.67,y:.13}],
];
function bezier(guide: Point[], t: number): Point {
 const u = 1-t;
 return { x:u**3*guide[0].x+3*u*u*t*guide[1].x+3*u*t*t*guide[2].x+t**3*guide[3].x, y:u**3*guide[0].y+3*u*u*t*guide[1].y+3*u*t*t*guide[2].y+t**3*guide[3].y };
}
export function generateMandarin(seed = Math.floor(Math.random() * 1e9)): Mandarin {
 const r = random(seed), strands: Strand[] = [];
 SEAMS.forEach((guide, lane) => {
  const slots = lane >= 5 ? 3 + Math.floor(r()*3) : 4;
  for (let slot = 0; slot < slots; slot++) {
   const start = (slot + .08 + r()*.05) / slots, span = (.76+r()*.08)/slots;
   const width = 2+r()*3.3, phase=r()*Math.PI*2, branchAt=8+Math.floor(r()*8);
   const points = Array.from({length:25}, (_,i) => {
    const t=start+span*i/24, p=bezier(guide,t), before=bezier(guide,Math.max(0,t-.005)), after=bezier(guide,Math.min(1,t+.005));
    const len=Math.hypot(after.x-before.x,after.y-before.y), wobble=(Math.sin(i*.3+phase)*.5+Math.sin(i*.7+phase)*.12)*(lane>=5?.25:1);
    return {x:100+p.x*400-(after.y-before.y)/len*wobble,y:64+p.y*400+(after.x-before.x)/len*wobble};
   });
   const flat = (lane+slot)%4===0;
   const widths = points.map((_,i) => {const t=i/24; return Math.max(.10, Math.sin(Math.PI*t)**.6*width*(.67+.22*Math.sin(i*.55+phase))+(flat ? Math.exp(-(((t-.48)/.16)**2))*5 : 0));});
   const anchor=points[branchAt], tangent=points[branchAt+1], angle=Math.atan2(tangent.y-anchor.y,tangent.x-anchor.x)+(r()>.5?1:-1)*(.2+r()*.2);
   const branch = lane<5 && (lane+slot)%2===0 ? Array.from({length:8},(_,i)=>({x:anchor.x+Math.cos(angle)*i*1.55+Math.sin(i*.5)*.4,y:anchor.y+Math.sin(angle)*i*1.55})) : [];
   const length=points.slice(1).reduce((sum,p,i)=>sum+distance(p,points[i]),0);
   strands.push({id:strands.length,points,width,widths,pull:45+Math.min(60,length*.8),branch,branchAt,fibers:[-.27,.15,.38].slice(0,flat?3:2)});
  }
 });
 return {seed,strands,scale:1};
}
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export function path(points: Point[]) {
 if (!points.length) return '';
 let d=`M${points[0].x},${points[0].y}`;
 for(let i=0;i<points.length-1;i++) {const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];d+=` C${b.x+(c.x-a.x)/6},${b.y+(c.y-a.y)/6} ${c.x-(e.x-b.x)/6},${c.y-(e.y-b.y)/6} ${c.x},${c.y}`;}
 return d;
}
