export type BrowserSupport = {
  name: string;
  versionPolicy: string;
};

export type AppConfigResponse = {
  supportedMimeTypes: string[];
  maxUploadSizeBytes: number;
  supportedBrowsers: BrowserSupport[];
  features: {
    temporarySave: boolean;
    serverCutout: boolean;
    formatPresetSave: boolean;
  };
};

export type GuideMarginDto = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type ExportPresetDto = {
  presetId: string;
  presetName: string;
  category: "NORMAL" | "LINE_STAMP";
  widthPx: number;
  heightPx: number;
  fileFormat: "PNG" | "JPEG";
  transparentRequired?: boolean | null;
  maxFileSizeBytes?: number | null;
  evenSizeRequired?: boolean | null;
  guideMargin?: GuideMarginDto | null;
};

export type ExportPresetListResponse = {
  items: ExportPresetDto[];
};

export type CutoutJobCreateRequest = {
  sessionId: string;
  sourceImageName: string;
  sourceImageMimeType: string;
  sourceImageBase64: string;
  processingMode: "AUTO_SUBJECT";
};

export type CutoutJobResponse = {
  cutoutJobId: string;
  jobStatus: "QUEUED" | "RUNNING" | "SUCCEEDED" | "FAILED";
  resultImageRef?: {
    mimeType: string;
    downloadUrl: string;
  } | null;
  errorCode?: string | null;
  errorMessage?: string | null;
};

export type StampAsset = {
  stampId: string;
  stampName: string;
  imageUrl: string;
  defaultWidthPx: number;
  defaultHeightPx: number;
};
