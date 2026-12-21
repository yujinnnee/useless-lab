import { path, type Point, type Strand } from './generator.ts';

export function offsetPoints(points: Point[], widths: number[], offset: number) {
 return points.map((p,i)=> {const a=points[Math.max(0,i-1)], b=points[Math.min(points.length-1,i+1)],length=Math.hypot(b.x-a.x,b.y-a.y)||1; return {x:p.x-(b.y-a.y)/length*widths[i]*offset,y:p.y+(b.x-a.x)/length*widths[i]*offset};});
}
export function ribbon(points: Point[], widths: number[]) {
 const left=offsetPoints(points,widths,.5),right=offsetPoints(points,widths,-.5).reverse();
 return `${path(left)} L${right[0].x},${right[0].y} ${path(right).replace(/^M[^C]*/, '')} Z`;
}
export function deformedBranches(strand: Strand, points: Point[]) {
 return strand.branches.map(branch=>{
  const original=strand.points[branch.at],lifted=points[branch.at],next=Math.min(points.length-1,branch.at+1);
  const a=strand.points[next],b=points[next];
  const turn=Math.atan2(b.y-lifted.y,b.x-lifted.x)-Math.atan2(a.y-original.y,a.x-original.x),cos=Math.cos(turn),sin=Math.sin(turn);
  return {...branch,points:branch.points.map(p=>({x:lifted.x+(p.x-original.x)*cos-(p.y-original.y)*sin,y:lifted.y+(p.x-original.x)*sin+(p.y-original.y)*cos}))};
 });
}
