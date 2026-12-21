import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateMandarin, distance } from '../src/game/generator.ts';
import { pullStrand, strandPoints, type Drag } from '../src/game/physics.ts';
import { readAlpha } from './pngAlpha.ts';
import { IMAGE_BOUNDS } from '../src/game/generator.ts';

test('500 specimens keep all pith and branches on the fruit surface', () => {
 const image=readAlpha(new URL('../public/assets/mandarin-clean.png',import.meta.url));
 assert.ok(image.width>=1200&&image.height>=1200);
 assert.equal(image.alpha(0,0),0,'background must be transparent');
 for (let seed = 0; seed < 500; seed++) {
  const fruit = generateMandarin(seed);
  assert.ok(fruit.strands.length >= 25 && fruit.strands.length <= 50);
  assert.equal(new Set(fruit.strands.map(s => s.id)).size, fruit.strands.length);
  for (const s of fruit.strands) for (const p of [...s.points, ...s.branch]) {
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
test('grab point moves first; fully detached pith preserves its shape', () => {
 const strand = generateMandarin(12).strands[0], start = strand.points[6];
 const d: Drag = { strand, start, current: { x: start.x + 14, y: start.y }, index: 6, detached: false };
 const attached = strandPoints(d);
 assert.ok(distance(attached[6], strand.points[6]) > distance(attached[0], strand.points[0]));
 const loose = strandPoints({ ...d, detached: true });
 assert.ok(Math.abs(distance(loose[0], loose[12]) - distance(strand.points[0], strand.points[12])) < .0001);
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

test('pith tapers at its ends and includes flat patches and fine branches', () => {
 const strands=generateMandarin(42).strands;
 assert.ok(strands.some(s=>Math.max(...s.widths)>2));
 assert.ok(strands.some(s=>s.branch.length>0));
 for(const s of strands) {
  assert.equal(s.widths.length,s.points.length);
  assert.ok(s.widths[0]<.2&&s.widths.at(-1)!<.2);
  if(s.branch.length) assert.deepEqual(s.branch[0],s.points[s.branchAt]);
 }
});
