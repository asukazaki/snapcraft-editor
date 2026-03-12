import { create } from "zustand";
import { TextBackgroundStyle, TextWritingMode } from "../../shared/constants/textStyles";

export type CropState = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ImageTransformState = {
  scale: number;
  offsetX: number;
  offsetY: number;
};

export type CutoutState = {
  jobId?: string;
  status: "IDLE" | "QUEUED" | "RUNNING" | "SUCCEEDED" | "FAILED";
  resultImageUrl?: string;
  errorMessage?: string;
  requestStartedAt?: string;
  lastPolledAt?: string;
  resultReceivedAt?: string;
  imageAppliedAt?: string;
};

export type Stroke = {
  id: string;
  color: string;
  thickness: number;
  points: number[];
  opacity: number;
};

export type TextElement = {
  id: string;
  content: string;
  fontSize: number;
  fontFamily: string;
  fontColor: string;
  backgroundStyle: TextBackgroundStyle;
  backgroundColor: string | null;
  writingMode: TextWritingMode;
  boxWidthPx: number;
  boxHeightPx: number;
  x: number;
  y: number;
  rotation: number;
  zOrder: number;
};

export type PlacedStamp = {
  id: string;
  stampId: string;
  imageUrl: string;
  x: number;
  y: number;
  scaleRatio: number;
  rotation: number;
  opacity: number;
  zOrder: number;
  widthPx: number;
  heightPx: number;
};

export type EffectPlacement = "under-image" | "over-image" | "under-stamp";

type BaseConcentrationEffect = {
  id: string;
  x: number;
  y: number;
  widthPx: number;
  heightPx: number;
  rotation: number;
  opacity: number;
  zOrder: number;
  placement: EffectPlacement;
};

export type GeneratedConcentrationLineEffect = BaseConcentrationEffect & {
  kind: "concentration";
  color: string;
  lineCount: number;
  innerRadiusRatio: number;
  strokeWidthPx: number;
};

export type ImageConcentrationEffect = BaseConcentrationEffect & {
  kind: "concentration-image";
  effectAssetId: string;
  imageUrl: string;
};

export type ConcentrationLineEffect = GeneratedConcentrationLineEffect | ImageConcentrationEffect;

export type EditorSerializableState = {
  crop: CropState | null;
  imageTransform: ImageTransformState;
  cutout: CutoutState;
  canvasBackgroundColor: string;
  blurStrength: number;
  penColor: string;
  penThickness: number;
  strokes: Stroke[];
  texts: TextElement[];
  stamps: PlacedStamp[];
  effects: ConcentrationLineEffect[];
};

type EditorStore = EditorSerializableState & {
  resetForImage: (crop: CropState) => void;
  replaceAll: (state: EditorSerializableState) => void;
  setCrop: (crop: CropState) => void;
  setImageTransform: (imageTransform: ImageTransformState) => void;
  setCutoutState: (cutout: Partial<CutoutState>) => void;
  setCanvasBackgroundColor: (value: string) => void;
  setBlurStrength: (value: number) => void;
  setPenStyle: (color: string, thickness: number) => void;
  addStroke: (stroke: Stroke) => void;
  addText: (text: TextElement) => void;
  updateText: (id: string, patch: Partial<TextElement>) => void;
  removeText: (id: string) => void;
  addStamp: (stamp: PlacedStamp) => void;
  updateStamp: (id: string, patch: Partial<PlacedStamp>) => void;
  removeStamp: (id: string) => void;
  addEffect: (effect: ConcentrationLineEffect) => void;
  updateEffect: (id: string, patch: Partial<ConcentrationLineEffect>) => void;
  removeEffect: (id: string) => void;
};

const initialState: EditorSerializableState = {
  crop: null,
  imageTransform: {
    scale: 1,
    offsetX: 0,
    offsetY: 0,
  },
  cutout: { status: "IDLE" },
  canvasBackgroundColor: "#ffffff",
  blurStrength: 0,
  penColor: "#d62828",
  penThickness: 6,
  strokes: [],
  texts: [],
  stamps: [],
  effects: [],
};

export const useEditorStore = create<EditorStore>((set) => ({
  ...initialState,
  resetForImage: (crop) => set({ ...initialState, crop }),
  replaceAll: (state) => set({ ...state }),
  setCrop: (crop) => set({ crop }),
  setImageTransform: (imageTransform) => set({ imageTransform }),
  setCutoutState: (cutout) => set((state) => ({ cutout: { ...state.cutout, ...cutout } })),
  setCanvasBackgroundColor: (canvasBackgroundColor) => set({ canvasBackgroundColor }),
  setBlurStrength: (value) => set({ blurStrength: value }),
  setPenStyle: (color, thickness) => set({ penColor: color, penThickness: thickness }),
  addStroke: (stroke) => set((state) => ({ strokes: [...state.strokes, stroke] })),
  addText: (text) => set((state) => ({ texts: [...state.texts, text] })),
  updateText: (id, patch) =>
    set((state) => ({ texts: state.texts.map((item) => (item.id === id ? { ...item, ...patch } : item)) })),
  removeText: (id) => set((state) => ({ texts: state.texts.filter((item) => item.id !== id) })),
  addStamp: (stamp) => set((state) => ({ stamps: [...state.stamps, stamp] })),
  updateStamp: (id, patch) =>
    set((state) => ({ stamps: state.stamps.map((item) => (item.id === id ? { ...item, ...patch } : item)) })),
  removeStamp: (id) => set((state) => ({ stamps: state.stamps.filter((item) => item.id !== id) })),
  addEffect: (effect) => set((state) => ({ effects: [...state.effects, effect] })),
  updateEffect: (id, patch) =>
    set((state) => ({
      effects: state.effects.map((item) => {
        if (item.id !== id) {
          return item;
        }
        if (item.kind === "concentration-image") {
          return { ...item, ...(patch as Partial<ImageConcentrationEffect>) };
        }
        return { ...item, ...(patch as Partial<GeneratedConcentrationLineEffect>) };
      }),
    })),
  removeEffect: (id) => set((state) => ({ effects: state.effects.filter((item) => item.id !== id) })),
}));

export function getEditorSnapshot(): EditorSerializableState {
  const state = useEditorStore.getState();
  return {
    crop: state.crop ? { ...state.crop } : null,
    imageTransform: { ...state.imageTransform },
    cutout: { ...state.cutout },
    canvasBackgroundColor: state.canvasBackgroundColor,
    blurStrength: state.blurStrength,
    penColor: state.penColor,
    penThickness: state.penThickness,
    strokes: state.strokes.map((stroke) => ({ ...stroke, points: [...stroke.points] })),
    texts: state.texts.map((text) => ({ ...text })),
    stamps: state.stamps.map((stamp) => ({ ...stamp })),
    effects: state.effects.map((effect) => ({ ...effect })),
  };
}
