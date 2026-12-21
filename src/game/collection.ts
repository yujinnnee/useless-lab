import type { Point, Strand } from './generator.ts';
import { textureMesh } from './pithMesh.ts';
export const PLATE = { x:490, y:531, rx:62, ry:14 };
export function collectPith(original: Strand, points: Point[], index: number) {
 const mesh=textureMesh(points,original.width,original.asset.width,original.asset.height,{points:original.restPoints,rotation:original.rotation,spine:original.asset.spine});
 const vertices=mesh.flatMap(t=>t.target);
 // Center the entire deformed bitmap, rather than an arbitrary spine sample.
 const start={x:(Math.min(...vertices.map(p=>p.x))+Math.max(...vertices.map(p=>p.x)))/2,y:(Math.min(...vertices.map(p=>p.y))+Math.max(...vertices.map(p=>p.y)))/2};
 const strand={...original,points:points.map(p=>({x:p.x-start.x,y:p.y-start.y})),deformed:true};
 const phase=index*2.399963229728653,radius=Math.min(22,Math.sqrt(index)*2.6);
 const target={x:PLATE.x+Math.cos(phase)*radius,y:PLATE.y+Math.sin(phase)*radius*.18-Math.min(2,index*.03)};
 const rotation=90+Math.sin(phase)*22,angle=rotation*Math.PI/180;
 const rotated=vertices.map(p=>({x:(p.x-start.x)*Math.cos(angle)-(p.y-start.y)*Math.sin(angle),y:(p.x-start.x)*Math.sin(angle)+(p.y-start.y)*Math.cos(angle)}));
 const fits=(scale:number)=>rotated.every(p=>((target.x-PLATE.x+p.x*scale)/PLATE.rx)**2+((target.y-PLATE.y+p.y*scale)/PLATE.ry)**2<=1);
 let low=0,high=.68;
 for(let i=0;i<16;i++){const middle=(low+high)/2;if(fits(middle))low=middle;else high=middle;}
 return {strand,start,target,rotation,scale:low};
}
