export type Point = { x: number; y: number };
import { onFruit } from './fruitSurface.ts';
import { pointOnSeam } from './pithSeams.ts';
export type FiberBranch = { points: Point[]; at: number; width: number };
export type Strand = { id: number; points: Point[]; width: number; widths: number[]; pull: number; branches: FiberBranch[]; fibers: number[]; opacity: number; region: 'seam' | 'crown'; seam: number };
export type Mandarin = { seed: number; strands: Strand[]; scale: number };
export const FRUIT_IMAGE = `${import.meta.env?.BASE_URL ?? './'}assets/mandarin-clean.png`;
export const IMAGE_BOUNDS = { x: 100, y: 64, size: 400 };
export function random(seed: number) { let a = seed | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function generateMandarin(seed = Math.floor(Math.random() * 1e9)): Mandarin {
 const r = random(seed), strands: Strand[] = [], count=72+Math.floor(r()*25);
 const frontCount=count-26;
 for(let id=0;id<count;id++) {
  const region: Strand['region']=id<frontCount?'seam':'crown';
  const n=region==='seam'?id:id-frontCount,lanes=region==='seam'?5:4,total=region==='seam'?frontCount:26;
  const lane=n%lanes,seam=region==='seam'?lane:5+lane,slot=Math.floor(n/lanes),slots=Math.ceil((total-lane)/lanes);
  const fine=r()<.18,phase=r()*Math.PI*2;
  const long=r()<.35,span=long?.20+r()*.16:(.7+r()*.35)/slots;
  const center=(slot+.5+(r()-.5)*.24)/slots,begin=Math.max(.015,Math.min(.985-span,center-span*.5));
  const lateral=(r()-.5)*1.2,amplitude=.22+r()*.28;
  const points=Array.from({length:33},(_,i)=>{
   const t=begin+i/32*span,p=pointOnSeam(seam,t),next=pointOnSeam(seam,Math.min(1,t+.002)),len=Math.hypot(next.x-p.x,next.y-p.y)||1;
   const offset=lateral+Math.sin(i*.42+phase)*amplitude;
   return onFruit({x:p.x-(next.y-p.y)/len*offset,y:p.y+(next.x-p.x)/len*offset});
  });
  const width=fine?.5+r()*.5:region==='seam'?2.2+r()*1.2:1.6+r()*1.5,nodules=r()<.32;
  const widths=points.map((_,i)=>{const t=i/32,taper=Math.min(1,.03+Math.sin(Math.PI*t)*3.2);return Math.max(.07,width*taper*(.82+.14*Math.sin(i*.9+phase))+(nodules?Math.exp(-(((t-.57)/.09)**2))*.65:0));});
  const branches:FiberBranch[]=[];
  const branchCount=region==='crown'?3+Math.floor(r()*2):1+Math.floor(r()*2);
  for(let b=0;b<branchCount;b++){
   const at=3+Math.floor(r()*26),a=points[at],startT=begin+at/32*span,reach=.025+r()*.055,side=b%2?1:-1;
   const origin=pointOnSeam(seam,startT);
   const points2=Array.from({length:9},(_,j)=>{
    if(j===0)return a;
    const t=j/8,u=Math.max(.01,Math.min(.99,startT+t*reach)),p=pointOnSeam(seam,u),next=pointOnSeam(seam,Math.min(1,u+.002)),len=Math.hypot(next.x-p.x,next.y-p.y)||1;
    const offset=Math.sin(Math.PI*t)*side*1.1;
    return onFruit({x:p.x+(a.x-origin.x)*(1-t)-(next.y-p.y)/len*offset,y:p.y+(a.y-origin.y)*(1-t)+(next.x-p.x)/len*offset});
   });
   branches.push({points:points2,at,width:width*(.24+r()*.36)});
  }
  const actualLength=points.slice(1).reduce((sum,p,i)=>sum+distance(p,points[i]),0);
  strands.push({id,region,seam,points,width,widths,pull:46+Math.min(80,actualLength*.72),branches,fibers:[-.28,.25],opacity:fine?.56+r()*.24:.86+r()*.13});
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
