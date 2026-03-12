import { ExportPresetListResponse } from "./dto";
import { getJson } from "./httpClient";

export function fetchExportPresets(category?: string) {
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  return getJson<ExportPresetListResponse>(`/api/export-presets${query}`);
}
