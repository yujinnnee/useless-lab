import { memo, useId } from 'react';
import type { Point, Strand } from '../game/generator';
import { affineTriangle, textureMesh } from '../game/pithMesh';
function PithStrand({ strand, points = strand.points, active = false }: { strand: Strand; points?: Point[]; active?: boolean }) {
 const id=useId().replace(/:/g,'');
 const { asset }=strand;
 if (!active && !strand.deformed) {
  return <g pointerEvents="none" opacity={strand.opacity} className="attached-pith" transform={`translate(${strand.origin.x} ${strand.origin.y}) rotate(${strand.rotation*180/Math.PI})`}>
   <image href={asset.src} x={-strand.width/2} y={0} width={strand.width} height={strand.height} preserveAspectRatio="none"/>
  </g>;
 }
 const mesh=textureMesh(points,strand.width,asset.width,asset.height,{points:strand.restPoints,rotation:strand.rotation,spine:asset.spine});
 return <g pointerEvents="none" opacity={strand.opacity} className={active?'lifted-pith':'attached-pith'}>
  {mesh.map(({source,target},i)=><g key={i}>
   <defs><clipPath id={`${id}-${i}`} clipPathUnits="userSpaceOnUse"><polygon points={target.map(p=>`${p.x},${p.y}`).join(' ')}/></clipPath></defs>
   <g clipPath={`url(#${id}-${i})`}><image href={asset.src} width={asset.width} height={asset.height} preserveAspectRatio="none" transform={`matrix(${affineTriangle(source,target).join(' ')})`}/></g>
  </g>)}
 </g>;
}
export default memo(PithStrand);
