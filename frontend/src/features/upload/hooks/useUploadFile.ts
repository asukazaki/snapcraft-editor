import { useAppStore } from "../../../app/store/appStore";
import { fitCanvasSize, loadImageMeta } from "../../../shared/utils/image";
import { readFileAsDataUrl } from "../../../shared/utils/file";
import { parseSnapshotArchive } from "../../editor/services/snapshotService";
import { EditorSession } from "../../../app/store/sessionStore";
import { CropState, EditorSerializableState } from "../../../app/store/editorStore";

type UploadImageResult = {
  session: EditorSession;
  crop: CropState;
  editorState: EditorSerializableState;
};

type SnapshotLoadResult = {
  session: EditorSession;
  editorState: EditorSerializableState;
};

function buildDefaultEditorState(crop: CropState): EditorSerializableState {
  return {
    crop,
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
}

export function useUploadFile() {
  const appConfig = useAppStore((state) => state.appConfig);

  const loadImageFile = async (file: File): Promise<UploadImageResult> => {
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      throw new Error("PNG/JPEG を選択してください。");
    }
    const maxSize = appConfig?.maxUploadSizeBytes ?? 10 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error("10MB 以下の画像を選択してください。");
    }

    const dataUrl = await readFileAsDataUrl(file);
    const meta = await loadImageMeta(dataUrl);
    const canvas = fitCanvasSize(meta.widthPx, meta.heightPx);
    const crop = {
      x: 0,
      y: 0,
      width: canvas.widthPx,
      height: canvas.heightPx,
    };
    return {
      session: {
        sessionId: `sess_${crypto.randomUUID()}`,
        status: "EDITING",
        sourceImage: {
          fileName: file.name,
          mimeType: file.type as "image/png" | "image/jpeg",
          widthPx: meta.widthPx,
          heightPx: meta.heightPx,
          dataUrl,
        },
        canvas: {
          widthPx: canvas.widthPx,
          heightPx: canvas.heightPx,
          zoomRatio: 1,
        },
      },
      crop,
      editorState: buildDefaultEditorState(crop),
    };
  };

  const loadSnapshotFile = async (file: File): Promise<SnapshotLoadResult> => {
    const snapshot = await parseSnapshotArchive(file);
    return {
      session: snapshot.session,
      editorState: snapshot.editorState,
    };
  };

  return { loadImageFile, loadSnapshotFile };
}
