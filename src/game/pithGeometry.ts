import { path, type Point, type Strand } from './generator.ts';

export function offsetPoints(points: Point[], widths: number[], offset: number) {
 return points.map((p,i)=> {const a=points[Math.max(0,i-1)], b=points[Math.min(points.length-1,i+1)],length=Math.hypot(b.x-a.x,b.y-a.y)||1; return {x:p.x-(b.y-a.y)/length*widths[i]*offset,y:p.y+(b.x-a.x)/length*widths[i]*offset};});
}
export function ribbon(points: Point[], widths: number[]) {
 const left=offsetPoints(points,widths,.5),right=offsetPoints(points,widths,-.5).reverse();
 return `${path(left)} L${right[0].x},${right[0].y} ${path(right).replace(/^M[^C]*/, '')} Z`;
}
export function deformedBranch(strand: Strand, points: Point[]) {
 const original=strand.points[strand.branchAt], lifted=points[strand.branchAt];
 return strand.branch.map(p=>({x:p.x+lifted.x-original.x,y:p.y+lifted.y-original.y}));
}
