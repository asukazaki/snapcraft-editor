import { AppConfigResponse } from "./dto";
import { getJson } from "./httpClient";

export function fetchAppConfig() {
  return getJson<AppConfigResponse>("/api/app-config");
}
