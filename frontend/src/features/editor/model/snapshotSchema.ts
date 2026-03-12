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

const baseSnapshotSchema = {
  session: z.object({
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
  }),
  editorState: z.object({
    crop: z
      .object({
        x: z.number(),
        y: z.number(),
        width: z.number(),
        height: z.number(),
      })
      .nullable(),
    cutout: z.object({
      jobId: z.string().optional(),
      status: z.enum(["IDLE", "QUEUED", "RUNNING", "SUCCEEDED", "FAILED"]),
      resultImageUrl: z.string().optional(),
      errorMessage: z.string().optional(),
      requestStartedAt: z.string().optional(),
      lastPolledAt: z.string().optional(),
      resultReceivedAt: z.string().optional(),
      imageAppliedAt: z.string().optional(),
    }),
    canvasBackgroundColor: z.string(),
    blurStrength: z.number(),
    penColor: z.string(),
    penThickness: z.number(),
    strokes: z.array(
      z.object({
        id: z.string(),
        color: z.string(),
        thickness: z.number(),
        points: z.array(z.number()),
        opacity: z.number(),
      })
    ),
    texts: z.array(
      z.object({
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
      })
    ),
    stamps: z.array(
      z.object({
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
      })
    ),
  }),
} as const;

export const snapshotSchema = z.object({
  schemaVersion: z.literal("1.3.0"),
  ...baseSnapshotSchema,
});

export const legacySnapshotV120Schema = z.object({
  schemaVersion: z.literal("1.2.0"),
  session: baseSnapshotSchema.session,
  editorState: z.object({
    crop: baseSnapshotSchema.editorState.shape.crop,
    cutout: baseSnapshotSchema.editorState.shape.cutout,
    blurStrength: z.number(),
    penColor: z.string(),
    penThickness: z.number(),
    strokes: baseSnapshotSchema.editorState.shape.strokes,
    texts: baseSnapshotSchema.editorState.shape.texts,
    stamps: baseSnapshotSchema.editorState.shape.stamps,
  }),
});

export const legacySnapshotSchema = z.object({
  schemaVersion: z.literal("1.1.0"),
  session: baseSnapshotSchema.session,
  editorState: z.object({
    crop: baseSnapshotSchema.editorState.shape.crop,
    cutout: baseSnapshotSchema.editorState.shape.cutout,
    blurStrength: z.number(),
    penColor: z.string(),
    penThickness: z.number(),
    strokes: baseSnapshotSchema.editorState.shape.strokes,
    texts: z.array(
      z.object({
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
      })
    ),
    stamps: baseSnapshotSchema.editorState.shape.stamps,
  }),
});

export const legacySnapshotV100Schema = z.object({
  schemaVersion: z.literal("1.0.0"),
  session: baseSnapshotSchema.session,
  editorState: z.object({
    crop: baseSnapshotSchema.editorState.shape.crop,
    cutout: baseSnapshotSchema.editorState.shape.cutout,
    blurStrength: z.number(),
    penColor: z.string(),
    penThickness: z.number(),
    strokes: baseSnapshotSchema.editorState.shape.strokes,
    texts: z.array(
      z.object({
        id: z.string(),
        content: z.string(),
        fontSize: z.number(),
        fontColor: z.string(),
        x: z.number(),
        y: z.number(),
        rotation: z.number(),
        zOrder: z.number(),
      })
    ),
    stamps: baseSnapshotSchema.editorState.shape.stamps,
  }),
});

export type SnapshotDocument = z.infer<typeof snapshotSchema>;
export type LegacySnapshotV120Document = z.infer<typeof legacySnapshotV120Schema>;
export type LegacySnapshotDocument = z.infer<typeof legacySnapshotSchema>;
export type LegacySnapshotV100Document = z.infer<typeof legacySnapshotV100Schema>;
