export async function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("画像の読み込みに失敗しました。"));
    image.src = src;
  });
}

export async function loadImageMeta(dataUrl: string) {
  const image = await loadImageElement(dataUrl);
  return {
    widthPx: image.width,
    heightPx: image.height,
  };
}

export function fitCanvasSize(widthPx: number, heightPx: number) {
  const maxWidth = 960;
  const maxHeight = 640;
  const ratio = Math.min(maxWidth / widthPx, maxHeight / heightPx, 1);
  return {
    widthPx: Math.max(1, Math.round(widthPx * ratio)),
    heightPx: Math.max(1, Math.round(heightPx * ratio)),
  };
}
