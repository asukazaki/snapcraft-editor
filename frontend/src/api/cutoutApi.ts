import { CutoutJobCreateRequest, CutoutJobResponse } from "./dto";
import { getJson, postJson } from "./httpClient";

export function createCutoutJob(payload: CutoutJobCreateRequest) {
  return postJson<CutoutJobCreateRequest, CutoutJobResponse>("/api/cutout-jobs", payload);
}

export function fetchCutoutJob(jobId: string) {
  return getJson<CutoutJobResponse>(`/api/cutout-jobs/${jobId}`);
}

export function buildCutoutResultUrl(jobId: string) {
  return `/api/cutout-jobs/${jobId}/result`;
}
