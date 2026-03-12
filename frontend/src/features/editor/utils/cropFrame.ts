import { CropState } from "../../../app/store/editorStore";

const CROP_FRAME_PADDING_PX = 24;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function clampCropRect(crop: CropState, canvasWidth: number, canvasHeight: number): CropState {
  const width = clamp(Math.round(crop.width), 1, canvasWidth);
  const height = clamp(Math.round(crop.height), 1, canvasHeight);
  const x = clamp(Math.round(crop.x), 0, canvasWidth - width);
  const y = clamp(Math.round(crop.y), 0, canvasHeight - height);

  return { x, y, width, height };
}

export function buildCropRectForPreset(params: {
  canvasWidth: number;
  canvasHeight: number;
  presetWidth: number;
  presetHeight: number;
  currentCrop?: CropState | null;
}): CropState {
  const { canvasWidth, canvasHeight, presetWidth, presetHeight, currentCrop } = params;
  const availableWidth = Math.max(canvasWidth - CROP_FRAME_PADDING_PX * 2, 1);
  const availableHeight = Math.max(canvasHeight - CROP_FRAME_PADDING_PX * 2, 1);
  const scale = Math.min(availableWidth / presetWidth, availableHeight / presetHeight);
  const width = Math.max(1, Math.round(presetWidth * scale));
  const height = Math.max(1, Math.round(presetHeight * scale));
  const centerX = currentCrop ? currentCrop.x + currentCrop.width / 2 : canvasWidth / 2;
  const centerY = currentCrop ? currentCrop.y + currentCrop.height / 2 : canvasHeight / 2;

  return clampCropRect(
    {
      x: centerX - width / 2,
      y: centerY - height / 2,
      width,
      height,
    },
    canvasWidth,
    canvasHeight
  );
}
