import { PITH_CATALOG } from './pithCatalog.ts';
export type PithAsset = { id: string; src: string; width: number; height: number; kind?: string; spine?: readonly number[] };
export const PITH_SPECS = PITH_CATALOG;
export async function decodePithAssets(assets: PithAsset[]): Promise<PithAsset[]> {
 return (await Promise.all(assets.map(async asset => {
  try {
   const image = new Image(); image.src = asset.src; await image.decode();
   return image.naturalWidth === asset.width && image.naturalHeight === asset.height ? asset : null;
  } catch { return null; }
 }))).filter((asset): asset is PithAsset => asset !== null);
}
