import { z } from "zod";

const textBackgroundStyleSchema = z.enum(["none", "box", "bubble-up", "bubble-right", "bubble-down", "bubble-left"]);
const imageTextBackgroundStyleSchema = z.enum([
  "circle-classic",
  "circle-handdrawn",
  "rect-soft",
  "rect-handdrawn",
  "cloud-classic",
  "cloud-round",
  "polygon-pop",
  "polygon-hex",
  "burst-wide",
  "burst-recommend",
  "thought-classic",
  "thought-round",
  "thought-wave",
  "thought-rounded-soft",
  "jagged-burst",
  "jagged-star",
  "jagged-square",
  "jagged-handdrawn",
  "shock-wriggle",
  "shock-wriggle-bold",
  "line-direct",
  "line-direct-soft",
]);
const textWritingModeSchema = z.enum(["horizontal", "vertical"]);
const currentTextBackgroundStyleSchema = z.union([textBackgroundStyleSchema, imageTextBackgroundStyleSchema]);

const cropSchema = z
  .object({
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number(),
  })
  .nullable();

const imageTransformSchema = z.object({
  scale: z.number(),
  offsetX: z.number(),
  offsetY: z.number(),
});

const effectPlacementSchema = z.enum(["under-image", "over-image", "under-stamp"]);

const cutoutSchema = z.object({
  jobId: z.string().optional(),
  status: z.enum(["IDLE", "QUEUED", "RUNNING", "SUCCEEDED", "FAILED"]),
  resultImageUrl: z.string().optional(),
  errorMessage: z.string().optional(),
  requestStartedAt: z.string().optional(),
  lastPolledAt: z.string().optional(),
  resultReceivedAt: z.string().optional(),
  imageAppliedAt: z.string().optional(),
});

const strokeSchema = z.object({
  id: z.string(),
  color: z.string(),
  thickness: z.number(),
  points: z.array(z.number()),
  opacity: z.number(),
});

const currentTextSchema = z.object({
  id: z.string(),
  content: z.string(),
  fontSize: z.number(),
  fontFamily: z.string(),
  fontColor: z.string(),
  backgroundStyle: currentTextBackgroundStyleSchema,
  backgroundColor: z.string().nullable(),
  writingMode: textWritingModeSchema,
  boxWidthPx: z.number(),
  boxHeightPx: z.number(),
  x: z.number(),
  y: z.number(),
  rotation: z.number(),
  zOrder: z.number(),
});

const legacyTextV110Schema = z.object({
  id: z.string(),
  content: z.string(),
  fontSize: z.number(),
  fontFamily: z.string(),
  fontColor: z.string(),
  backgroundStyle: textBackgroundStyleSchema,
  backgroundColor: z.string().nullable(),
  x: z.number(),
  y: z.number(),
  rotation: z.number(),
  zOrder: z.number(),
});

const legacyTextV100Schema = z.object({
  id: z.string(),
  content: z.string(),
  fontSize: z.number(),
  fontColor: z.string(),
  x: z.number(),
  y: z.number(),
  rotation: z.number(),
  zOrder: z.number(),
});

const stampSchema = z.object({
  id: z.string(),
  stampId: z.string(),
  imageUrl: z.string(),
  x: z.number(),
  y: z.number(),
  scaleRatio: z.number(),
  rotation: z.number(),
  opacity: z.number(),
  zOrder: z.number(),
  widthPx: z.number(),
  heightPx: z.number(),
});

const effectBaseShape = {
  id: z.string(),
  x: z.number(),
  y: z.number(),
  widthPx: z.number(),
  heightPx: z.number(),
  rotation: z.number(),
  opacity: z.number(),
  zOrder: z.number(),
  placement: effectPlacementSchema,
} as const;

const generatedEffectSchema = z.object({
  ...effectBaseShape,
  kind: z.literal("concentration"),
  color: z.string(),
  lineCount: z.number(),
  innerRadiusRatio: z.number(),
  strokeWidthPx: z.number(),
});

const imageEffectSchema = z.object({
  ...effectBaseShape,
  kind: z.literal("concentration-image"),
  effectAssetId: z.string(),
  imageUrl: z.string(),
});

const effectSchema = z.discriminatedUnion("kind", [generatedEffectSchema, imageEffectSchema]);

const sessionSchema = z.object({
  sessionId: z.string(),
  status: z.enum(["UNLOADED", "EDITING", "SAVE_CONFIRMING", "SAVED"]),
  sourceImage: z.object({
    fileName: z.string(),
    mimeType: z.enum(["image/png", "image/jpeg"]),
    widthPx: z.number(),
    heightPx: z.number(),
    dataUrl: z.string(),
  }),
  canvas: z.object({
    widthPx: z.number(),
    heightPx: z.number(),
    zoomRatio: z.number(),
  }),
  activePresetId: z.string().optional(),
});

const editorStateBaseShape = {
  crop: cropSchema,
  cutout: cutoutSchema,
  canvasBackgroundColor: z.string(),
  blurStrength: z.number(),
  penColor: z.string(),
  penThickness: z.number(),
  strokes: z.array(strokeSchema),
  stamps: z.array(stampSchema),
} as const;

const currentEditorStateSchema = z.object({
  ...editorStateBaseShape,
  imageTransform: imageTransformSchema,
  texts: z.array(currentTextSchema),
  effects: z.array(effectSchema),
});

export const snapshotSchema = z.object({
  schemaVersion: z.literal("1.6.0"),
  session: sessionSchema,
  editorState: currentEditorStateSchema,
});

export const legacySnapshotV150Schema = z.object({
  schemaVersion: z.literal("1.5.0"),
  session: sessionSchema,
  editorState: z.object({
    ...editorStateBaseShape,
    imageTransform: imageTransformSchema,
    texts: z.array(currentTextSchema),
    effects: z.array(generatedEffectSchema),
  }),
});

export const legacySnapshotV140Schema = z.object({
  schemaVersion: z.literal("1.4.0"),
  session: sessionSchema,
  editorState: z.object({
    ...editorStateBaseShape,
    imageTransform: imageTransformSchema,
    texts: z.array(currentTextSchema),
  }),
});

export const legacySnapshotV130Schema = z.object({
  schemaVersion: z.literal("1.3.0"),
  session: sessionSchema,
  editorState: z.object({
    ...editorStateBaseShape,
    texts: z.array(currentTextSchema),
  }),
});

export const legacySnapshotV120Schema = z.object({
  schemaVersion: z.literal("1.2.0"),
  session: sessionSchema,
  editorState: z.object({
    crop: cropSchema,
    cutout: cutoutSchema,
    blurStrength: z.number(),
    penColor: z.string(),
    penThickness: z.number(),
    strokes: z.array(strokeSchema),
    texts: z.array(currentTextSchema),
    stamps: z.array(stampSchema),
  }),
});

export const legacySnapshotSchema = z.object({
  schemaVersion: z.literal("1.1.0"),
  session: sessionSchema,
  editorState: z.object({
    crop: cropSchema,
    cutout: cutoutSchema,
    blurStrength: z.number(),
    penColor: z.string(),
    penThickness: z.number(),
    strokes: z.array(strokeSchema),
    texts: z.array(legacyTextV110Schema),
    stamps: z.array(stampSchema),
  }),
});

export const legacySnapshotV100Schema = z.object({
  schemaVersion: z.literal("1.0.0"),
  session: sessionSchema,
  editorState: z.object({
    crop: cropSchema,
    cutout: cutoutSchema,
    blurStrength: z.number(),
    penColor: z.string(),
    penThickness: z.number(),
    strokes: z.array(strokeSchema),
    texts: z.array(legacyTextV100Schema),
    stamps: z.array(stampSchema),
  }),
});

export type SnapshotDocument = z.infer<typeof snapshotSchema>;
export type LegacySnapshotV150Document = z.infer<typeof legacySnapshotV150Schema>;
export type LegacySnapshotV140Document = z.infer<typeof legacySnapshotV140Schema>;
export type LegacySnapshotV130Document = z.infer<typeof legacySnapshotV130Schema>;
export type LegacySnapshotV120Document = z.infer<typeof legacySnapshotV120Schema>;
export type LegacySnapshotDocument = z.infer<typeof legacySnapshotSchema>;
export type LegacySnapshotV100Document = z.infer<typeof legacySnapshotV100Schema>;
