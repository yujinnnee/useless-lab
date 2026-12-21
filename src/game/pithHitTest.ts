import { distance, type Point, type Strand } from './generator.ts';

// Screen-space grab radii are independent of visual fiber width and opacity.
export const PITH_HIT_RADIUS = { mouse: 13, touch: 22, pen: 16 };
export function findPith(strands: Strand[], removed: Set<number>, pointer: Point, radius: number) {
 let hit: { strand: Strand; index: number; dist: number } | null = null;
 for(const strand of strands) {
  if(removed.has(strand.id)) continue;
  for(let index=0;index<strand.points.length;index++) {
   const dist=distance(pointer,strand.points[index]);
   if(dist<radius+strand.hitRadius&&(!hit||dist<hit.dist)) hit={strand,index,dist};
  }
 }
 return hit;
}
