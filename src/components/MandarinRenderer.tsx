import { memo } from 'react';
import { FRUIT_IMAGE, IMAGE_BOUNDS } from '../game/generator';

// The body is a local photographic raster cutout. SVG only positions the image;
// no procedural flesh, gradients, color filters, or noise are applied to it.
function MandarinRenderer() {
 return <image className="fruit-photo" href={FRUIT_IMAGE} x={IMAGE_BOUNDS.x} y={IMAGE_BOUNDS.y} width={IMAGE_BOUNDS.size} height={IMAGE_BOUNDS.size} preserveAspectRatio="xMidYMid meet" aria-label="귤락이 제거된 귤"/>;
}
export default memo(MandarinRenderer);
