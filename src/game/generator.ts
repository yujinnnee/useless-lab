import type { PithAsset } from './pithAssets.ts';
import { PITH_PLACEMENTS } from './pithPlacements.ts';
export type Point = { x: number; y: number };
export type Strand = { id: number; asset: PithAsset; points: Point[]; restPoints: Point[]; origin: Point; rotation: number; width: number; height: number; pull: number; opacity: number; hitRadius: number; deformed?: boolean };
export type Mandarin = { seed: number; strands: Strand[]; scale: number };
export const FRUIT_IMAGE = `${import.meta.env?.BASE_URL ?? './'}assets/mandarin-clean.png`;
export const IMAGE_BOUNDS = { x: 100, y: 64, size: 400 };
function seededRandom(seed: number) {
 let state=seed>>>0;
 return ()=>{state=(state+0x6D2B79F5)|0;let n=Math.imul(state^(state>>>15),1|state);n^=n+Math.imul(n^(n>>>7),61|n);return ((n^(n>>>14))>>>0)/4294967296;};
}
export function generateMandarin(seed = Math.floor(Math.random() * 1e9), assets: PithAsset[] = []): Mandarin {
 const random=seededRandom(seed);
 const strands: Strand[] = PITH_PLACEMENTS.flatMap(([anchorX,anchorY,anchorAngle,anchorHeight,variant], id) => {
  const original=assets.find(a=>a.id===variant);
  if(!original)return [];
  // Swap comparable silhouettes; keep broad sheets and fine fibers in their roles.
  const aspect=original.width/original.height;
  const alternatives=assets.filter(a=>a.id!==original.id&&a.kind===original.kind&&Math.abs(Math.log((a.width/a.height)/aspect))<.25);
  const asset=random()<.4&&alternatives.length?alternatives[Math.floor(random()*alternatives.length)]:original;
  // Stay near the authored valley; most motion follows its original direction.
  const along=(random()-.5)*8,across=(random()-.5)*3,axis=anchorAngle*Math.PI/180;
  const x=anchorX-Math.sin(axis)*along+Math.cos(axis)*across;
  const y=anchorY+Math.cos(axis)*along+Math.sin(axis)*across;
  const angle=anchorAngle+(random()-.5)*8,height=anchorHeight*(.92+random()*.16);
  const rotation=angle*Math.PI/180,width=height*asset.width/asset.height,scale=height/asset.height;
  const origin={x:x+Math.sin(rotation)*height/2,y:y-Math.cos(rotation)*height/2};
  const points=Array.from({length:17},(_,i)=>{
   const u=((asset.spine?.[i]??.5)-.5)*asset.width*scale,v=i/16*height;
   return {x:origin.x+Math.cos(rotation)*u-Math.sin(rotation)*v,y:origin.y+Math.sin(rotation)*u+Math.cos(rotation)*v};
  });
  return [{id,asset,points,restPoints:points,origin,rotation,width,height,pull:46+height*.7,opacity:1,hitRadius:asset.kind==='thick'?4:3}];
 });
 return {seed,strands,scale:1};
}
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
