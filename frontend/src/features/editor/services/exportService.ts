import Konva from "konva";
import { ExportPresetDto } from "../../../api/dto";
import { CropState } from "../../../app/store/editorStore";

type ExportOptions = {
  format: "PNG" | "JPEG";
  fileName: string;
  crop: CropState | null;
};

async function dataUrlToImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("画像変換に失敗しました。"));
    img.src = dataUrl;
  });
}

function withHiddenExportGuides<T>(stage: Konva.Stage, callback: () => T): T {
  const hiddenNodes = [...stage.find(".export-guide"), ...stage.find(".export-ui")];
  const visibility = hiddenNodes.map((node) => node.visible());

  hiddenNodes.forEach((node) => node.visible(false));
  stage.batchDraw();

  try {
    return callback();
  } finally {
    hiddenNodes.forEach((node, index) => node.visible(visibility[index] ?? true));
    stage.batchDraw();
  }
}

export async function renderExportBlob(
  stage: Konva.Stage,
  preset: ExportPresetDto | null,
  options: ExportOptions
): Promise<Blob> {
  const dataUrl = withHiddenExportGuides(stage, () => stage.toDataURL({ pixelRatio: 1 }));
  const image = await dataUrlToImage(dataUrl);

  const canvas = document.createElement("canvas");
  canvas.width = preset?.widthPx ?? options.crop?.width ?? stage.width();
  canvas.height = preset?.heightPx ?? options.crop?.height ?? stage.height();
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("保存用キャンバスを生成できませんでした。");
  }

  if (options.format === "JPEG") {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (options.crop) {
    context.drawImage(
      image,
      options.crop.x,
      options.crop.y,
      options.crop.width,
      options.crop.height,
      0,
      0,
      canvas.width,
      canvas.height
    );
  } else {
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  }

  const mimeType = options.format === "PNG" ? "image/png" : "image/jpeg";
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("画像の生成に失敗しました。"));
        return;
      }
      resolve(blob);
    }, mimeType);
  });
}
