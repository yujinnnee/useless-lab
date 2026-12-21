import type { PithAsset } from './pithAssets.ts';
import { PITH_PLACEMENTS } from './pithPlacements.ts';
export type Point = { x: number; y: number };
export type Strand = { id: number; asset: PithAsset; points: Point[]; restPoints: Point[]; origin: Point; rotation: number; width: number; height: number; pull: number; opacity: number; hitRadius: number; deformed?: boolean };
export type Mandarin = { seed: number; strands: Strand[]; scale: number };
export const FRUIT_IMAGE = `${import.meta.env?.BASE_URL ?? './'}assets/mandarin-clean.png`;
export const IMAGE_BOUNDS = { x: 100, y: 64, size: 400 };
export function generateMandarin(seed = Math.floor(Math.random() * 1e9), assets: PithAsset[] = []): Mandarin {
 const strands: Strand[] = PITH_PLACEMENTS.flatMap(([x,y,angle,height,variant], id) => {
  const asset = assets.find(a => a.id === variant);
  if (!asset) return [];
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
