import { z } from "zod";

const textBackgroundStyleSchema = z.enum(["none", "box", "bubble-up", "bubble-right", "bubble-down", "bubble-left"]);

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
        backgroundStyle: textBackgroundStyleSchema,
        backgroundColor: z.string().nullable(),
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
  schemaVersion: z.literal("1.1.0"),
  ...baseSnapshotSchema,
});

export const legacySnapshotSchema = z.object({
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
export type LegacySnapshotDocument = z.infer<typeof legacySnapshotSchema>;
