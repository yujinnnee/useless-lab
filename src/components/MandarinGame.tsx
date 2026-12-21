import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { distance, generateMandarin, FRUIT_IMAGE, type Point, type Strand } from '../game/generator';
import { useSound } from '../game/useSound';
import MandarinRenderer from './MandarinRenderer';
import { strandPoints, pullStrand, type Drag } from '../game/physics';
import Pith from './PithStrand';
import { decodePithAssets, PITH_SPECS, type PithAsset } from '../game/pithAssets';
import { bundledPithAssets } from '../game/pithAssetBundle';
import { useSmoothPointer } from '../game/useSmoothPointer';
import { findPith, PITH_HIT_RADIUS } from '../game/pithHitTest';

type Collected = { strand: Strand; start: Point; target: Point; rotation: number; id: number };
function Tweezers({ point, closed }: { point: Point; closed: boolean }) { return <g transform={`translate(${point.x} ${point.y}) rotate(-32)`} className="tweezers" pointerEvents="none"><path d={`M${closed ? -1 : -6} 0 Q-12 -36 -9 -88 Q-6 -104 0 -104 Q6 -104 9 -88 Q12 -36 ${closed ? 1 : 6} 0`} fill="none" stroke="#818b8b" strokeWidth="5"/><path d={`M${closed ? -1 : -6} 0 Q-12 -36 -9 -88 Q-6 -104 0 -104`} fill="none" stroke="#dbe1df" strokeWidth="2"/><path d="M-8 -67 L8 -67 M-9 -72 L9 -72 M-9 -77 L9 -77" stroke="#616c6c" strokeWidth="1.4"/></g>; }
const timeLabel = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;

export default function MandarinGame() {
 const [fruit, setFruit] = useState(() => generateMandarin());
 const [assets, setAssets] = useState<PithAsset[]>([]);
 const [assetState, setAssetState] = useState<'loading'|'ready'|'missing'>('loading');
 useEffect(() => { let cancelled=false; void decodePithAssets(bundledPithAssets).then(loaded=>{ if(cancelled)return; if(loaded.length!==PITH_SPECS.length){setAssetState('missing');return;} setAssets(loaded);setFruit(generateMandarin(undefined,loaded));setAssetState('ready'); }); return ()=>{cancelled=true;}; }, []);
 const [removed, setRemoved] = useState<Set<number>>(new Set());
 const [drag, setDrag] = useState<Drag | null>(null);
 const [pointer, setPointer] = useState<Point | null>(null);
 const [pressed, setPressed] = useState(false);
 const smoothPointer = useSmoothPointer(pointer, pressed);
 const [keyboard, setKeyboard] = useState(false);
 const [pile, setPile] = useState<Collected[]>([]);
 const [started, setStarted] = useState<number | null>(null);
 const [elapsed, setElapsed] = useState(0);
 const svg = useRef<SVGSVGElement>(null), dragRef = useRef<Drag | null>(null), activePointer = useRef<number | null>(null);
 const pointerOrigin = useRef<Point>({ x: 0, y: 0 });
 const sound = useSound(); const complete = fruit.strands.length > 0 && removed.size === fruit.strands.length;
 const percent = fruit.strands.length ? Math.round(removed.size / fruit.strands.length * 100) : 0;
 const updateDrag = (value: Drag | null) => { dragRef.current = value; setDrag(value); };
 useEffect(() => { if (started === null || complete) return; const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 500); return () => clearInterval(timer); }, [started, complete]);
 useEffect(() => { if (!drag?.returning) return; let frame = 0; const begin = performance.now(), initial = drag; const animate = (now: number) => { const t = Math.min(1, (now - begin) / 320), k = (1 - t) ** 3 * Math.cos(t * 5); if (t === 1) { updateDrag(null); return; } updateDrag({ ...initial, current: { x: initial.start.x + (initial.current.x - initial.start.x) * k, y: initial.start.y + (initial.current.y - initial.start.y) * k } }); frame = requestAnimationFrame(animate); }; frame = requestAnimationFrame(animate); return () => cancelAnimationFrame(frame); }, [drag?.returning]);
 function location(event: PointerEvent<SVGSVGElement>): Point { const matrix = svg.current!.getScreenCTM()!; const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()); return { x: p.x, y: p.y }; }
 function begin(event: PointerEvent<SVGSVGElement>) {
  if (activePointer.current !== null || event.button !== 0) return;
  activePointer.current = event.pointerId; event.currentTarget.setPointerCapture(event.pointerId);
  const p = location(event); pointerOrigin.current = p; setPointer(p); setPressed(true); setKeyboard(false); sound.play('close');
  const type=event.pointerType==='touch'?'touch':event.pointerType==='pen'?'pen':'mouse';
  const hitRadius=PITH_HIT_RADIUS[type]*600/svg.current!.getBoundingClientRect().width;
  const hit=findPith(fruit.strands,removed,p,hitRadius);
  if (hit) { const start = hit.strand.points[hit.index]; updateDrag({ strand: hit.strand, index: hit.index, start, current: start, detached: false }); sound.play('grab'); if (started === null) setStarted(Date.now()); }
 }
 function move(event: PointerEvent<SVGSVGElement>) {
  if (activePointer.current !== null && event.pointerId !== activePointer.current) return;
  const p = location(event); const current = dragRef.current;
  if (!current || current.returning) { setPointer(p); return; }
  const offset = event.pointerType === 'touch' ? 38 * 600 / svg.current!.getBoundingClientRect().width : 0;
  const target = { x: current.start.x + p.x - pointerOrigin.current.x, y: current.start.y + p.y - pointerOrigin.current.y };
  const next = pullStrand(current, target);
  // Visual lift is independent from the actual travel needed to detach a strand.
  next.current.y -= offset * Math.min(1, distance(current.start, target) / current.strand.pull);
  if (next.detached && !current.detached) { setRemoved(old => new Set(old).add(current.strand.id)); sound.play('peel'); }
  updateDrag(next); setPointer(next.current);
 }
 function release(event?: PointerEvent<SVGSVGElement>) {
  if (event && event.pointerId !== activePointer.current) return;
  const raw = dragRef.current;
  // Release from the visible grip position so the strand never jumps ahead.
  const current = raw && !raw.returning ? { ...raw, current: smoothPointer.current.current ?? raw.current } : raw;
  if (current?.detached) {
   const points = strandPoints(current), center = points[Math.floor(points.length/2)];
   const strand = { ...current.strand, points: points.map(p => ({ x: p.x - center.x, y: p.y - center.y })), deformed: true };
   setPile(old => [...old, { strand, start: center, target: { x: 454 + Math.random() * 74, y: 527 + Math.random() * 22 }, rotation: Math.random() * 150 - 75, id: Date.now() + Math.random() }]);
   updateDrag(null); sound.play('drop');
  } else if (current && !current.returning) updateDrag({ ...current, returning: true });
  activePointer.current = null; setPressed(false); setKeyboard(false);
  if (event?.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
 }
 function fresh() { updateDrag(null); activePointer.current = null; setPressed(false); setPointer(null); setRemoved(new Set()); setPile([]); setStarted(null); setElapsed(0); setFruit(generateMandarin(undefined,assets)); sound.play('new'); }
 async function certificate() {
  const canvas = document.createElement('canvas'); canvas.width = 1400; canvas.height = 1000; const ctx = canvas.getContext('2d')!;
  await document.fonts.ready; ctx.fillStyle = '#f8f9f6'; ctx.fillRect(0, 0, 1400, 1000); ctx.strokeStyle = '#b9bdb4'; ctx.strokeRect(45, 45, 1310, 910); ctx.textAlign = 'center';
  ctx.fillStyle = '#687060'; ctx.font = '22px sans-serif'; ctx.fillText('MANDARIN CLEANING LAB · CERTIFICATE', 700, 150);
  ctx.fillStyle = '#20271f'; ctx.font = 'bold 66px sans-serif'; ctx.fillText('귤락 제거 인증서', 700, 290);
  const img = new Image(); img.src = FRUIT_IMAGE; await img.decode(); ctx.drawImage(img, 480, 310, 440, 440);
  ctx.fillStyle = '#20271f'; ctx.font = '28px sans-serif'; ctx.fillText(`제거율 100%     ·     ${removed.size}가닥     ·     ${timeLabel(elapsed)}`, 700, 760);
  ctx.font = '22px sans-serif'; ctx.fillStyle = '#777e71'; ctx.fillText(new Date().toLocaleDateString('ko-KR'), 700, 895);
  canvas.toBlob(b => { if (!b) return; const link = document.createElement('a'); const u = URL.createObjectURL(b); link.href = u; link.download = `귤락-제거-인증서-${fruit.seed}.png`; link.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); });
 }
 return <main>
  <header className="lab-header"><button className={`sound-button ${sound.enabled ? 'on' : ''}`} onClick={sound.toggle} aria-pressed={sound.enabled}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/>{sound.enabled ? <path d="M15 8q5 4 0 8m3-11q8 7 0 14"/> : <path d="m16 9 6 6m0-6-6 6"/>}</svg>소리 {sound.enabled ? '켜짐' : '꺼짐'}</button></header>
  <section className="intro"><h1>귤락 제거하기</h1>{assetState === 'ready' && <div className="instruction"><span className="instruction-line"/>{drag && !drag.returning ? drag.detached ? '놓으면 접시에 수집됩니다.' : '계속 당겨서 제거하세요.' : complete ? '귤락 제거 완료' : '흰 귤락을 집고 바깥쪽으로 당기세요.'}</div>}</section>
  <section className="workspace" aria-label="귤 손질 작업대">

   <svg ref={svg} className={`game-canvas ${pointer ? 'has-pointer' : ''}`} viewBox="0 0 600 610" onPointerDown={begin} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={() => { if (activePointer.current !== null) release(); }} onPointerLeave={() => { if (!pressed) setPointer(null); }} aria-label="흰 귤락을 잡고 바깥쪽으로 당겨 주세요">
    <defs><radialGradient id="shadow"><stop stopColor="#313524" stopOpacity=".15"/><stop offset="1" stopColor="#313524" stopOpacity="0"/></radialGradient></defs>
    <ellipse cx="305" cy="433" rx="173" ry="26" fill="url(#shadow)"/>
    <MandarinRenderer/>
    <g className="pith-layer">{fruit.strands.filter(s => !removed.has(s.id) && drag?.strand.id !== s.id).map(s => <g key={s.id} role="button" aria-label={`귤락 ${s.id + 1}, Enter 키로 집고 방향키로 당기기`} tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setKeyboard(true); const p = s.points[0]; updateDrag({ strand: s, index: 0, start: p, current: p, detached: false }); setPointer(p); setPressed(true); if (started === null) setStarted(Date.now()); } }}><Pith strand={s}/><polyline points={s.points.map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="transparent" strokeWidth="12"/></g>)}
    </g>
    <g className="plate-group"><ellipse cx="492" cy="544" rx="83" ry="11" fill="#283d43" opacity=".18"/><ellipse cx="490" cy="533" rx="85" ry="26" fill="#536c73" stroke="#3c565e"/><ellipse cx="490" cy="531" rx="66" ry="17" fill="#344f58" stroke="#70868b"/>
    {pile.map(item => <g key={item.id} className="collected" style={{ '--sx': `${item.start.x}px`, '--sy': `${item.start.y}px`, '--tx': `${item.target.x}px`, '--ty': `${item.target.y}px`, '--rotation': `${item.rotation}deg` } as CSSProperties}><Pith strand={item.strand}/></g>)}
    <text x="490" y="587" textAnchor="middle" className="svg-note"><tspan className="plate-korean">오늘의 수확</tspan></text></g>
    <g className="drag-pith-layer">{drag && <Pith strand={drag.strand} points={strandPoints(pressed && !drag.returning && smoothPointer.position ? { ...drag, current: smoothPointer.position } : drag)} active/>}</g>
    {smoothPointer.position && <Tweezers point={smoothPointer.position} closed={pressed}/>}
   </svg>
   {assetState === 'ready' && <div className="workspace-controls">
    <button className="empty-plate" onClick={() => setPile([])} disabled={!pile.length}>접시 비우기 <span>↺</span></button>
   </div>}
   {drag && keyboard && <div className="keyboard-controls" onKeyDown={e => { if (e.key.startsWith('Arrow')) { e.preventDefault(); const d = dragRef.current!; const p = { x: d.current.x + (e.key === 'ArrowRight' ? 18 : e.key === 'ArrowLeft' ? -18 : 0), y: d.current.y + (e.key === 'ArrowDown' ? 18 : e.key === 'ArrowUp' ? -18 : 0) }; const detached = d.detached || distance(p, d.start) >= d.strand.pull; if (detached && !d.detached) { setRemoved(old => new Set(old).add(d.strand.id)); sound.play('peel'); } updateDrag({ ...d, current: p, detached }); setPointer(p); } else if (e.key === 'Enter' || e.key === 'Escape') release(); }}><button autoFocus>방향키로 당기기 · Enter로 놓기</button></div>}
  </section>
  {assetState !== 'ready' && <p className="asset-status" role="status">{assetState === 'loading' ? '\uade4\ub77d \uc774\ubbf8\uc9c0 \ud655\uc778 \uc911' : '\uade4\ub77d \uc774\ubbf8\uc9c0 \uc5d0\uc14b\uc774 \ud544\uc694\ud569\ub2c8\ub2e4.'}</p>}
  {assetState === 'ready' && <section className="progress-section" aria-label="제거 진행 상황"><div className="progress-top"><div><span className="section-label">귤락 제거율</span><strong>{percent}<small>%</small></strong></div><div className="count"><span>제거한 귤락 <b>{removed.size}</b></span><span>남은 귤락 <b>{fruit.strands.length - removed.size}</b></span></div></div><div className="progress-track" role="progressbar" aria-label="귤락 제거율" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${percent}%` }}/></div><div className="bottom-row"><button className="new-fruit" onClick={fresh}><span>↻</span> 새 귤 가져오기</button></div></section>}
  {complete && <section className="completion" aria-live="polite"><h2>귤락 제거 완료</h2><div className="completion-stats">100% <span>·</span> {removed.size}가닥 <span>·</span> {timeLabel(elapsed)}</div><button className="certificate" onClick={() => void certificate()}>귤락 제거 인증서 이미지 저장</button></section>}
 </main>;
}
