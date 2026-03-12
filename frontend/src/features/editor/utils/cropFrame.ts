import { CropState } from "../../../app/store/editorStore";

const CROP_FRAME_PADDING_PX = 24;
export const MIN_CROP_SIZE_PX = 32;

export type CropResizeDirection = "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function clampCropRect(crop: CropState, canvasWidth: number, canvasHeight: number): CropState {
  const width = clamp(Math.round(crop.width), MIN_CROP_SIZE_PX, canvasWidth);
  const height = clamp(Math.round(crop.height), MIN_CROP_SIZE_PX, canvasHeight);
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

export function resizeCropRect(params: {
  crop: CropState;
  direction: CropResizeDirection;
  pointerX: number;
  pointerY: number;
  canvasWidth: number;
  canvasHeight: number;
}): CropState {
  const { crop, direction, pointerX, pointerY, canvasWidth, canvasHeight } = params;
  let left = crop.x;
  let top = crop.y;
  let right = crop.x + crop.width;
  let bottom = crop.y + crop.height;

  if (direction.includes("w")) {
    left = clamp(Math.round(pointerX), 0, right - MIN_CROP_SIZE_PX);
  }
  if (direction.includes("e")) {
    right = clamp(Math.round(pointerX), left + MIN_CROP_SIZE_PX, canvasWidth);
  }
  if (direction.includes("n")) {
    top = clamp(Math.round(pointerY), 0, bottom - MIN_CROP_SIZE_PX);
  }
  if (direction.includes("s")) {
    bottom = clamp(Math.round(pointerY), top + MIN_CROP_SIZE_PX, canvasHeight);
  }

  return clampCropRect(
    {
      x: left,
      y: top,
      width: right - left,
      height: bottom - top,
    },
    canvasWidth,
    canvasHeight
  );
}
