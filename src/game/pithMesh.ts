import type { Point } from './generator.ts';
export type Triangle = [Point, Point, Point];
export type TextureTriangle = { source: Triangle; target: Triangle };
// Adjacent triangles share vertices: no cracks when the bitmap bends.
export function textureMesh(points: Point[], displayWidth: number, textureWidth: number, textureHeight: number, rest?: { points: Point[]; rotation: number; spine?: readonly number[] }): TextureTriangle[] {
 if (points.length < 2) return [];
 const edges = points.map((p,i) => {
  const a=points[Math.max(0,i-1)], b=points[Math.min(points.length-1,i+1)];
  const length=Math.hypot(b.x-a.x,b.y-a.y)||1;
  if(rest){
   const ra=rest.points[Math.max(0,i-1)],rb=rest.points[Math.min(points.length-1,i+1)];
   const angle=rest.rotation+Math.atan2(b.y-a.y,b.x-a.x)-Math.atan2(rb.y-ra.y,rb.x-ra.x);
   const ux=Math.cos(angle)*displayWidth,uy=Math.sin(angle)*displayWidth,center=rest.spine?.[i]??.5;
   return [{x:p.x-ux*center,y:p.y-uy*center},{x:p.x+ux*(1-center),y:p.y+uy*(1-center)}] as const;
  }
  const x=-(b.y-a.y)/length*displayWidth/2,y=(b.x-a.x)/length*displayWidth/2;
  return [{x:p.x+x,y:p.y+y},{x:p.x-x,y:p.y-y}] as const;
 });
 return points.slice(1).flatMap((_,i) => {
  const y=i/(points.length-1)*textureHeight, next=(i+1)/(points.length-1)*textureHeight;
  const tl={x:0,y},tr={x:textureWidth,y},bl={x:0,y:next},br={x:textureWidth,y:next};
  return [{source:[tl,tr,br],target:[edges[i][0],edges[i][1],edges[i+1][1]]},
   {source:[tl,br,bl],target:[edges[i][0],edges[i+1][1],edges[i+1][0]]}] as TextureTriangle[];
 });
}
// Maps source pixel coordinates to the deformed triangle in game coordinates.
export function affineTriangle(source: Triangle, target: Triangle): number[] {
 const [p,q,r]=source,[u,v,w]=target;
 const determinant=(q.x-p.x)*(r.y-p.y)-(r.x-p.x)*(q.y-p.y);
 if (Math.abs(determinant)<1e-10) throw new Error('Degenerate source triangle');
 const a=((v.x-u.x)*(r.y-p.y)-(w.x-u.x)*(q.y-p.y))/determinant;
 const c=((w.x-u.x)*(q.x-p.x)-(v.x-u.x)*(r.x-p.x))/determinant;
 const b=((v.y-u.y)*(r.y-p.y)-(w.y-u.y)*(q.y-p.y))/determinant;
 const d=((w.y-u.y)*(q.x-p.x)-(v.y-u.y)*(r.x-p.x))/determinant;
 return [a,b,c,d,u.x-a*p.x-c*p.y,u.y-b*p.x-d*p.y];
}
