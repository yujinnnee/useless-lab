import { useRef, useState } from 'react';
export function useSound() {
 const [enabled, setEnabled] = useState(false); const context = useRef<AudioContext | null>(null);
 const play = (kind: 'close' | 'grab' | 'peel' | 'drop' | 'new', force = false) => {
  if (!enabled && !force) return;
  const ctx = context.current ??= new AudioContext(); void ctx.resume();
  const duration = kind === 'peel' ? .18 : .065;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * .19));
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = buffer; filter.type = 'bandpass'; filter.frequency.value = kind === 'drop' ? 1600 : kind === 'peel' ? 700 : 2800; gain.gain.value = .12;
  source.connect(filter).connect(gain).connect(ctx.destination); source.start(); source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
 };
 return { enabled, play, toggle: () => { if (!enabled) play('close', true); setEnabled(v => !v); } };
}
