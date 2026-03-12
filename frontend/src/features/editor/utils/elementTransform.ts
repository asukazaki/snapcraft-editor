export const MIN_EFFECT_WIDTH_PX = 80;
export const MIN_EFFECT_HEIGHT_PX = 80;
export const MIN_TEXT_BOX_WIDTH_PX = 80;
export const MIN_TEXT_BOX_HEIGHT_PX = 60;
export const MIN_STAMP_DISPLAY_WIDTH_PX = 40;
export const MIN_STAMP_DISPLAY_HEIGHT_PX = 40;

type ResizeEffectFrameParams = {
  centerX: number;
  centerY: number;
  widthPx: number;
  heightPx: number;
  scaleX: number;
  scaleY: number;
};

type ResizeTextFrameParams = {
  x: number;
  y: number;
  boxWidthPx: number;
  boxHeightPx: number;
  scaleX: number;
  scaleY: number;
};

type ResizeStampFrameParams = {
  x: number;
  y: number;
  widthPx: number;
  heightPx: number;
  scaleRatio: number;
  scaleX: number;
  scaleY: number;
};

export function normalizeResizedEffectFrame(params: ResizeEffectFrameParams) {
  const widthPx = Math.max(MIN_EFFECT_WIDTH_PX, Math.round(params.widthPx * Math.abs(params.scaleX)));
  const heightPx = Math.max(MIN_EFFECT_HEIGHT_PX, Math.round(params.heightPx * Math.abs(params.scaleY)));

  return {
    x: Math.round(params.centerX - widthPx / 2),
    y: Math.round(params.centerY - heightPx / 2),
    widthPx,
    heightPx,
  };
}

export function normalizeResizedTextFrame(params: ResizeTextFrameParams) {
  return {
    x: Math.round(params.x),
    y: Math.round(params.y),
    boxWidthPx: Math.max(MIN_TEXT_BOX_WIDTH_PX, Math.round(params.boxWidthPx * Math.abs(params.scaleX))),
    boxHeightPx: Math.max(MIN_TEXT_BOX_HEIGHT_PX, Math.round(params.boxHeightPx * Math.abs(params.scaleY))),
  };
}

export function normalizeResizedStampFrame(params: ResizeStampFrameParams) {
  const safeScaleRatio = Math.max(params.scaleRatio, 0.01);
  const displayWidth = Math.max(MIN_STAMP_DISPLAY_WIDTH_PX, Math.round(params.widthPx * safeScaleRatio * Math.abs(params.scaleX)));
  const displayHeight = Math.max(MIN_STAMP_DISPLAY_HEIGHT_PX, Math.round(params.heightPx * safeScaleRatio * Math.abs(params.scaleY)));

  return {
    x: Math.round(params.x),
    y: Math.round(params.y),
    widthPx: Math.max(1, Math.round(displayWidth / safeScaleRatio)),
    heightPx: Math.max(1, Math.round(displayHeight / safeScaleRatio)),
  };
}
