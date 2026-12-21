import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateMandarin, distance } from '../src/game/generator.ts';
import { pullStrand, strandPoints, type Drag } from '../src/game/physics.ts';
import { readAlpha } from './pngAlpha.ts';
import { IMAGE_BOUNDS } from '../src/game/generator.ts';
import { findPith } from '../src/game/pithHitTest.ts';
import { distanceToSeam } from '../src/game/pithSeams.ts';

test('500 specimens keep all pith and branches on the fruit surface', () => {
 const image=readAlpha(new URL('../public/assets/mandarin-clean.png',import.meta.url));
 assert.ok(image.width>=1200&&image.height>=1200);
 assert.equal(image.alpha(0,0),0,'background must be transparent');
 for (let seed = 0; seed < 500; seed++) {
  const fruit = generateMandarin(seed);
  assert.ok(fruit.strands.length >= 60 && fruit.strands.length <= 100);
  assert.equal(new Set(fruit.strands.map(s => s.id)).size, fruit.strands.length);
  for (const s of fruit.strands) for (const p of [...s.points, ...s.branches.flatMap(b=>b.points)]) {
   assert.ok(image.alpha((p.x-IMAGE_BOUNDS.x)/IMAGE_BOUNDS.size*image.width,(p.y-IMAGE_BOUNDS.y)/IMAGE_BOUNDS.size*image.height)>240,`pith must be on opaque fruit: seed ${seed}, strand ${s.id}`);
   assert.ok(s.pull > 40 && Number.isFinite(p.x) && Number.isFinite(p.y));
  }
 }
});
test('seeded specimens are reproducible and distinct', () => {
 assert.deepEqual(generateMandarin(42), generateMandarin(42));
 assert.notDeepEqual(generateMandarin(42), generateMandarin(43));
});
test('a click or short tug cannot remove a strand; a full pull does', () => {
 const strand = generateMandarin(42).strands[0], start = strand.points[6];
 const d: Drag = { strand, start, current: start, index: 6, detached: false };
 assert.equal(pullStrand(d, start).detached, false);
 const tug = pullStrand(d, { x: start.x + 15, y: start.y });
 assert.equal(tug.detached, false);
 assert.ok(distance(tug.current, start) < 15, 'attached pith resists a pull');
 const detached = pullStrand(d, { x: start.x + strand.pull + 1, y: start.y });
 assert.equal(detached.detached, true);
 assert.equal(pullStrand(detached, start).detached, true, 'removed pith stays detached');
});
test('grab point moves first and detached fibers hang from the grip', () => {
 const strand = generateMandarin(12).strands[0], start = strand.points[6];
 const d: Drag = { strand, start, current: { x: start.x + 14, y: start.y }, index: 6, detached: false };
 const attached = strandPoints(d);
 assert.ok(distance(attached[6], strand.points[6]) > distance(attached[0], strand.points[0]));
 const loose = strandPoints({ ...d, detached: true });
 assert.deepEqual(loose[6],d.current);
 assert.ok(loose[0].y>d.current.y&&loose.at(-1)!.y>d.current.y,'both ends hang below a middle grip');
 assert.deepEqual(strandPoints({ ...d, current: start }), strand.points);
});

test('both endpoints can be gripped and peel before the attached far end', () => {
 const strand=generateMandarin(99).strands[5];
 for(const index of [0,strand.points.length-1]) {
  const start=strand.points[index],current={x:start.x+20,y:start.y-8};
  const points=strandPoints({strand,index,start,current,detached:false});
  assert.deepEqual(points[index],current);
  const far=index===0?strand.points.length-1:0;
  assert.ok(distance(points[far],strand.points[far])<1,'unpeeled end should stay against the fruit');
 }
});

test('fine pith has variable thickness, opacity and multiple branches', () => {
 const strands=generateMandarin(42).strands;
 assert.ok(strands.some(s=>Math.max(...s.widths)>1.5));
 assert.ok(strands.some(s=>s.branches.length>=4));
 assert.ok(Math.max(...strands.map(s=>s.opacity))-Math.min(...strands.map(s=>s.opacity))>.2);
 for(const s of strands) {
  assert.equal(s.widths.length,s.points.length);
  assert.ok(s.widths[0]<.2&&s.widths.at(-1)!<.2);
  for(const b of s.branches) assert.deepEqual(b.points[0],s.points[b.at]);
 }
});

test('all pith stays within the traced segment valleys, including its branches',()=>{
 for(let seed=0;seed<100;seed++)for(const s of generateMandarin(seed).strands) {
  assert.ok(s.region==='seam'||s.region==='crown');
  for(const p of [...s.points,...s.branches.flatMap(b=>b.points)]) assert.ok(distanceToSeam(p,s.seam)<1.8,`seed ${seed}, seam ${s.seam} must not drift across a segment face`);
 }
});

test('valleys have mixed lengths and a dense upper junction',()=>{
 const strands=generateMandarin(42).strands;
 assert.equal(strands.filter(s=>s.region==='crown').length,26);
 const lengths=strands.map(s=>s.points.slice(1).reduce((n,p,i)=>n+distance(p,s.points[i]),0));
 assert.ok(lengths.some(n=>n<30)&&lengths.some(n=>n>70));
 for(const [x,y]of [[-1,-1],[1,-1],[-1,1],[1,1]]) assert.ok(strands.some(s=>s.points.some(p=>(p.x-300)*x>35&&(p.y-255)*y>30)));
});

test('grab area does not shrink with thin or translucent fibers',()=>{
 const s=generateMandarin(42).strands[0],p=s.points[16],probe={x:p.x+7,y:p.y};
 const thin={...s,width:.08,widths:s.widths.map(()=>.08),opacity:.2};
 assert.ok(findPith([thin],new Set(),probe,13));
 assert.equal(findPith([thin],new Set([thin.id]),probe,13),null);
 assert.equal(findPith([thin],new Set(),{x:0,y:0},13),null);
});

test('most pith forms thicker vertical stems rather than a horizontal web',()=>{
 for(let seed=0;seed<30;seed++) {
  const strands=generateMandarin(seed).strands;
  const front=strands.filter(s=>s.region==='seam');
  const vertical=front.filter(s=>{const a=s.points[0],b=s.points.at(-1)!;return Math.abs(b.y-a.y)>Math.abs(b.x-a.x)*1.3;});
  assert.ok(vertical.length/front.length>.6);
  assert.ok(strands.filter(s=>s.width>=1.6).length/strands.length>.65);
 }
});
