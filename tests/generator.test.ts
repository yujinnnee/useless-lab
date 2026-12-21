import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateMandarin, distance } from '../src/game/generator.ts';
import { PITH_SPECS } from '../src/game/pithAssets.ts';
import { pullStrand, strandPoints, type Drag } from '../src/game/physics.ts';
import { textureMesh, affineTriangle } from '../src/game/pithMesh.ts';
import { readAlpha } from './pngAlpha.ts';
import { findPith } from '../src/game/pithHitTest.ts';
const assets=PITH_SPECS.map(a=>({...a,src:`fixture://${a.id}`}));
const fruit=()=>generateMandarin(42,assets);
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('no raster resources means no fabricated fibers or missing image URLs',()=>{
 assert.equal(generateMandarin(42).strands.length,0);

});
test('authored placements use only supplied assets, with unique removable objects',()=>{
 const f=fruit();assert.equal(f.strands.length,72);
 assert.equal(new Set(f.strands.map(s=>s.id)).size,72);
 for(const s of f.strands){assert.ok(assets.includes(s.asset));assert.ok(s.pull>40);assert.ok(s.width>0);}
 const one=generateMandarin(42,[assets[0]]);
 assert.ok(one.strands.length>0&&one.strands.length<72);
 assert.ok(one.strands.every(s=>s.asset.id===assets[0].id));
});
test('a click and short tug cannot detach; a full pull stays detached',()=>{
 const strand=fruit().strands[3],start=strand.points[0];
 const d:Drag={strand,start,current:start,index:0,detached:false};
 assert.equal(pullStrand(d,start).detached,false);
 const tug=pullStrand(d,{x:start.x+15,y:start.y});assert.equal(tug.detached,false);assert.ok(distance(tug.current,start)<15);
 const loose=pullStrand(d,{x:start.x+strand.pull+1,y:start.y});assert.equal(loose.detached,true);assert.equal(pullStrand(loose,start).detached,true);
});
test('peeling advances from either endpoint while the far end stays attached',()=>{
 const strand=fruit().strands[3];
 for(const index of [0,16]){
  const start=strand.points[index],current={x:start.x+16,y:start.y-4};
  const d:Drag={strand,index,start,current,detached:false};const points=strandPoints(d);
  assert.deepEqual(points[index],current);
  const far=index===0?16:0;assert.ok(distance(points[far],strand.points[far])<1);
  assert.deepEqual(strandPoints({...d,current:start}),strand.points);
 }
});
test('a detached image hangs below its middle grip and keeps its geometry on collection',()=>{
 const strand=fruit().strands[3],index=8,start=strand.points[index],current={x:start.x+70,y:start.y-30};
 const points=strandPoints({strand,index,start,current,detached:true});assert.deepEqual(points[index],current);
 assert.ok(points[0].y>current.y&&points[16].y>current.y);
 const center=points[8],relative=points.map(p=>({x:p.x-center.x,y:p.y-center.y}));
 for(let i=1;i<points.length;i++)near(distance(points[i],points[i-1]),distance(relative[i],relative[i-1]));
});
test('texture triangles match the static image exactly before any drag',()=>{
 for(const strand of fruit().strands){
  const {width,height}=strand.asset,mesh=textureMesh(strand.points,strand.width,width,height,{points:strand.restPoints,rotation:strand.rotation,spine:strand.asset.spine});
  const top=strand.origin,vx=-Math.sin(strand.rotation)*strand.height/height,vy=Math.cos(strand.rotation)*strand.height/height;
  for(const triangle of mesh){
   const m=affineTriangle(triangle.source,triangle.target);
   for(const [i,p]of triangle.source.entries()){
    const x=m[0]*p.x+m[2]*p.y+m[4],y=m[1]*p.x+m[3]*p.y+m[5];
    near(x,triangle.target[i].x);near(y,triangle.target[i].y);
    near(x,top.x+vy*(p.x-width/2)+vx*p.y);
    near(y,top.y-vx*(p.x-width/2)+vy*p.y);
   }
  }
 }
});
test('deformed adjacent strips share texture edges without geometric cracks',()=>{
 const strand=fruit().strands[0],start=strand.points[0];
 const points=strandPoints({strand,index:0,start,current:{x:start.x+45,y:start.y-35},detached:false});
 const mesh=textureMesh(points,strand.width,strand.asset.width,strand.asset.height);
 for(let i=0;i<mesh.length;i+=2){
  assert.deepEqual(mesh[i].target[0],mesh[i+1].target[0]);
  assert.deepEqual(mesh[i].target[2],mesh[i+1].target[1]);
  if(i+2<mesh.length){assert.deepEqual(mesh[i+1].target[2],mesh[i+2].target[0]);assert.deepEqual(mesh[i].target[2],mesh[i+2].target[1]);}
 }
});
test('mouse/touch hit area is independent of bitmap width and opacity',()=>{
 const strand={...fruit().strands[0],width:.1,opacity:.1};const p=strand.points[8];
 const probe={x:p.x+12,y:p.y};assert.ok(findPith([strand],new Set(),probe,13));
 assert.equal(findPith([strand],new Set([strand.id]),probe,13),null);
 assert.equal(findPith([strand],new Set(),{x:0,y:0},13),null);
});
test('production pith renderer contains raster images and no visible path fallback',()=>{
 const source=readFileSync(new URL('../src/components/PithStrand.tsx',import.meta.url),'utf8');
 assert.ok(source.includes('<image'));
 assert.equal(source.includes('<path'),false);
});
test('24 shipped sprite PNGs have real transparency, opaque fibers and clean borders',()=>{
 assert.equal(PITH_SPECS.length,24);
 for(const spec of PITH_SPECS){
  const png=readAlpha(new URL(`../public/assets/pith/${spec.id}.png`,import.meta.url));
  assert.equal(png.width,spec.width);assert.equal(png.height,spec.height);
  let transparent=0,opaque=0;
  for(let y=0;y<png.height;y++)for(let x=0;x<png.width;x++){
   const alpha=png.alpha(x,y);if(alpha===0)transparent++;if(alpha>240)opaque++;
   if(x===0||y===0||x===png.width-1||y===png.height-1)assert.equal(alpha,0);
  }
  assert.ok(transparent>png.width*png.height*.25,spec.id+' needs transparent gaps');
  assert.ok(opaque>50,spec.id+' needs real textured pixels');
 }
});
test('layout includes thick sheets and fine fibers with independent rotation and size',()=>{
 const strands=fruit().strands;
 assert.ok(strands.filter(s=>s.asset.kind==='thick').length>20);
 assert.ok(strands.filter(s=>s.asset.kind==='fine').length>20);
 assert.ok(new Set(strands.map(s=>s.asset.id)).size>=18);
 assert.ok(new Set(strands.map(s=>s.rotation)).size>15);
 assert.ok(new Set(strands.map(s=>s.height)).size>10);
});
