import { memo } from 'react';
import { path, type Point, type Strand } from '../game/generator';
import { ribbon, offsetPoints, deformedBranches } from '../game/pithGeometry';

function PithStrand({ strand, points = strand.points, active = false }: { strand: Strand; points?: Point[]; active?: boolean }) {
 const shape=ribbon(points,strand.widths),branches=deformedBranches(strand,points);
 return <g className={active?'lifted-pith':'attached-pith'} opacity={strand.opacity} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
  <g fill="none" stroke="#68441f" opacity={active?.2:.24} transform={active?'translate(.8 1.3)':'translate(.25 .5)'}>
   <path d={path(points)} strokeWidth={strand.width+.4}/>
   {branches.map((b,i)=><path key={i} d={path(b.points)} strokeWidth={b.width+.25}/>)}
  </g>
  <path d={shape} fill="#f1e5ca"/>
  {strand.fibers.map((offset,i)=><path key={i} d={path(offsetPoints(points,strand.widths,offset))} fill="none" stroke={i%2?'#c6b48e':'#fff4dc'} strokeWidth={i%2?.14:.22} opacity={i%2?.36:.8}/>)}
  {branches.map((branch,i)=><g key={i}>
   <path d={ribbon(branch.points,branch.points.map((_,j)=>Math.max(.045,branch.width*(1-j/(branch.points.length-1)))))} fill="#eee2c7"/>
   <path d={path(branch.points)} stroke="#fbefd4" strokeWidth=".14" fill="none" opacity=".65"/>
  </g>)}
 </g>;
}
export default memo(PithStrand);
