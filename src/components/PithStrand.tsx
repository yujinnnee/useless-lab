import { path, type Point, type Strand } from '../game/generator';
import { ribbon, offsetPoints, deformedBranch } from '../game/pithGeometry';

export default function PithStrand({ strand, points = strand.points, active = false }: { strand: Strand; points?: Point[]; active?: boolean }) {
 const shape=ribbon(points,strand.widths), branches=deformedBranch(strand,points);
 return <g className={active?'lifted-pith':'attached-pith'} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
  <path d={shape} fill="#64421e" opacity={active ? .12 : .15} transform={active?'translate(1.1 2)':'translate(.35 .55)'}/>
  <path d={shape} fill="#e9ddc3" opacity=".94"/>
  {strand.fibers.map((offset,i)=><path key={i} d={path(offsetPoints(points,strand.widths,offset))} fill="none" stroke={i%2?'#c8b58d':'#faf0da'} strokeWidth={i%2?.18:.28} opacity={i%2?.4:.72}/>)}
  {branches.length>0 && <><path d={ribbon(branches,branches.map((_,i)=>Math.max(.08,strand.width*.5*(1-i/(branches.length-1)))))} fill="#e5d7b8" opacity=".85"/><path d={path(branches)} stroke="#f3e8cf" strokeWidth=".19" fill="none"/></>}
 </g>;
}
