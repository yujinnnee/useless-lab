import { PITH_SPECS, type PithAsset } from './pithAssets';
const base=import.meta.env.BASE_URL;
export const bundledPithAssets: PithAsset[] = PITH_SPECS.map(spec=>({ ...spec, src:`${base}assets/pith/${spec.id}.png` }));
