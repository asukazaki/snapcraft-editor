import { z } from "zod";

export const snapshotSchema = z.object({
  schemaVersion: z.literal("1.0.0"),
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
        fontColor: z.string(),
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
});

export type SnapshotDocument = z.infer<typeof snapshotSchema>;
