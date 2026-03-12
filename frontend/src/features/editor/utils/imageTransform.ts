import { ImageTransformState } from "../../../app/store/editorStore";

export const MIN_IMAGE_SCALE = 0.25;
export const MAX_IMAGE_SCALE = 4;

function roundToTwoDecimals(value: number) {
  return Math.round(value * 100) / 100;
}

export function createDefaultImageTransform(): ImageTransformState {
  return {
    scale: 1,
    offsetX: 0,
    offsetY: 0,
  };
}

export function clampImageScale(scale: number) {
  if (!Number.isFinite(scale)) {
    return 1;
  }
  return Math.min(Math.max(scale, MIN_IMAGE_SCALE), MAX_IMAGE_SCALE);
}

export function zoomImageTransform(
  current: ImageTransformState,
  nextScale: number,
  anchorX: number,
  anchorY: number
): ImageTransformState {
  const currentScale = clampImageScale(current.scale);
  const targetScale = clampImageScale(nextScale);
  const ratio = targetScale / currentScale;

  return {
    scale: targetScale,
    offsetX: roundToTwoDecimals(anchorX - (anchorX - current.offsetX) * ratio),
    offsetY: roundToTwoDecimals(anchorY - (anchorY - current.offsetY) * ratio),
  };
}
