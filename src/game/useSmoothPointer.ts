import { useEffect, useRef, useState } from 'react';
import { distance, type Point } from './generator';

/** Time-based smoothing stays consistent on 60 Hz and high-refresh displays. */
export function useSmoothPointer(target: Point | null, pressed: boolean) {
 const [position, setPosition] = useState<Point | null>(null);
 const current = useRef<Point | null>(null);
 const latest = useRef({ target, pressed });
 const frame = useRef(0);
 latest.current = { target, pressed };

 useEffect(() => {
  if (!target) {
   cancelAnimationFrame(frame.current);
   frame.current = 0;
   current.current = null;
   setPosition(null);
   return;
  }
  if (!current.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
   current.current = target;
   setPosition(target);
   return;
  }
  // Pointer events only change the destination; one RAF loop moves the tool.
  if (frame.current) return;
  let previous = performance.now();
  const tick = (now: number) => {
   const { target: destination, pressed: gripping } = latest.current;
   if (!destination || !current.current) { frame.current = 0; return; }
   const dt = Math.max(0, Math.min(64, now - previous));
   previous = now;
   const alpha = 1 - Math.exp(-dt / (gripping ? 18 : 28));
   const from = current.current;
   const next = { x: from.x + (destination.x - from.x) * alpha, y: from.y + (destination.y - from.y) * alpha };
   const arrived = distance(next, destination) < .08;
   current.current = arrived ? destination : next;
   setPosition(current.current);
   frame.current = arrived ? 0 : requestAnimationFrame(tick);
  };
  frame.current = requestAnimationFrame(tick);
 }, [target, pressed]);

 useEffect(() => () => cancelAnimationFrame(frame.current), []);
 return { position, current };
}
