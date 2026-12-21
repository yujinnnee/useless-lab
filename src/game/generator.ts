export type Point = { x: number; y: number };
import { onFruit } from './fruitSurface.ts';
export type FiberBranch = { points: Point[]; at: number; width: number };
export type Strand = { id: number; points: Point[]; width: number; widths: number[]; pull: number; branches: FiberBranch[]; fibers: number[]; opacity: number; region: 'seam' | 'surface' | 'cluster' | 'crown' };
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
 const r = random(seed), strands: Strand[] = [], count=72+Math.floor(r()*25);
 const clusters=[{x:220,y:245},{x:370,y:275},{x:290,y:355},{x:180,y:295}];
 for(let id=0;id<count;id++) {
  const region: Strand['region']=id<24?'seam':id>=count-26?'crown':id%3===0?'cluster':'surface';
  const fine=r()<.18,phase=r()*Math.PI*2;
  const angle=Math.PI*.5+(r()-.5)*(fine?2.2:.55);
  const long=r()<.62, length=region==='crown'?18+r()*38:long?60+r()*55:18+r()*26;
  let center:Point={x:150+r()*300,y:150+r()*245};
  if(region==='cluster'){const c=clusters[id%clusters.length];center={x:c.x+(r()-.5)*25,y:c.y+(r()-.5)*25};}
  if(region==='crown'){const a=r()*Math.PI*2,radius=15+r()*65;center={x:300+Math.cos(a)*radius,y:182+Math.sin(a)*radius*.5};}
  const guide=SEAMS[id%5], begin=.24+r()*.48,span=Math.min(.96-begin,long?.26+r()*.17:.08+r()*.12);
  const amplitude=.65+r()*1.15;
  const points=Array.from({length:33},(_,i)=>{
   const t=i/32, curl=Math.sin(t*Math.PI*2+phase)*amplitude+Math.sin(t*Math.PI*7+phase)*.6;
   if(region==='seam'){const p=bezier(guide,begin+t*span);return onFruit({x:100+p.x*400+curl,y:64+p.y*400+Math.sin(t*5+phase)*.7});}
   return onFruit({x:center.x+Math.cos(angle)*(t-.5)*length-Math.sin(angle)*curl,y:center.y+Math.sin(angle)*(t-.5)*length+Math.cos(angle)*curl});
  });
  const width=fine?.5+r()*.5:region==='seam'?2.2+r()*1.2:1.6+r()*1.5,nodules=r()<.32;
  const widths=points.map((_,i)=>{const t=i/32,taper=Math.min(1,.03+Math.sin(Math.PI*t)*3.2);return Math.max(.07,width*taper*(.82+.14*Math.sin(i*.9+phase))+(nodules?Math.exp(-(((t-.57)/.09)**2))*.65:0));});
  const branches:FiberBranch[]=[];
  const branchCount=region==='crown'||region==='cluster'?3+Math.floor(r()*2):1+Math.floor(r()*2);
  for(let b=0;b<branchCount;b++){
   const at=3+Math.floor(r()*26),a=points[at],next=points[at+1],direction=Math.atan2(next.y-a.y,next.x-a.x)+(b%2?1:-1)*(.2+r()*.4),size=3+r()*(fine?15:9);
   const points2=Array.from({length:9},(_,j)=>{const t=j/8,w=Math.sin(t*Math.PI*2+phase)*t*1.4;return onFruit({x:a.x+Math.cos(direction)*size*t-Math.sin(direction)*w,y:a.y+Math.sin(direction)*size*t+Math.cos(direction)*w});});
   branches.push({points:points2,at,width:width*(.24+r()*.36)});
  }
  const actualLength=points.slice(1).reduce((sum,p,i)=>sum+distance(p,points[i]),0);
  strands.push({id,region,points,width,widths,pull:46+Math.min(80,actualLength*.72),branches,fibers:[-.28,.25],opacity:fine?.56+r()*.24:.86+r()*.13});
 }
 return {seed,strands,scale:1};
}
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export function path(points: Point[]) {
 if (!points.length) return '';
 let d=`M${points[0].x},${points[0].y}`;
 for(let i=0;i<points.length-1;i++) {const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];d+=` C${b.x+(c.x-a.x)/6},${b.y+(c.y-a.y)/6} ${c.x-(e.x-b.x)/6},${c.y-(e.y-b.y)/6} ${c.x},${c.y}`;}
 return d;
}
