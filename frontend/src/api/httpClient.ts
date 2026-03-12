import { AppError } from "../shared/utils/errors";

type ErrorPayload = {
  error?: {
    code: string;
    userMessage: string;
    developerMessage: string;
    details?: Array<{ field: string; message: string }>;
    traceId?: string;
  };
};

async function request<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  if (!response.ok) {
    let payload: ErrorPayload | null = null;
    try {
      payload = (await response.json()) as ErrorPayload;
    } catch {
      payload = null;
    }
    throw new AppError(
      payload?.error?.userMessage ?? "通信に失敗しました。",
      payload?.error?.code ?? "INTERNAL_SERVER_ERROR",
      payload?.error?.details ?? [],
      payload?.error?.traceId
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }
  return undefined as T;
}

export function getJson<T>(url: string): Promise<T> {
  return request<T>(url);
}

export function postJson<TRequest, TResponse>(url: string, body: TRequest): Promise<TResponse> {
  return request<TResponse>(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
