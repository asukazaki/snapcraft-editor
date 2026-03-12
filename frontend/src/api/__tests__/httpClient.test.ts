import { describe, expect, it, vi } from "vitest";
import { AppError } from "../../shared/utils/errors";
import { getJson, postJson } from "../httpClient";

function createResponse({
  ok = true,
  body,
  contentType = "application/json",
  jsonError,
}: {
  ok?: boolean;
  body?: unknown;
  contentType?: string;
  jsonError?: Error;
}) {
  return {
    ok,
    json: jsonError ? vi.fn().mockRejectedValue(jsonError) : vi.fn().mockResolvedValue(body),
    headers: {
      get: vi.fn((name: string) => (name.toLowerCase() === "content-type" ? contentType : null)),
    },
  } as unknown as Response;
}

describe("httpClient", () => {
  it("getJson は JSON 応答を返す", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      createResponse({
        body: { value: "ok" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(getJson<{ value: string }>("/api/test")).resolves.toEqual({ value: "ok" });
  });

  it("postJson は JSON ヘッダー付きで body を送る", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      createResponse({
        body: { result: "created" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(postJson("/api/test", { name: "preset" })).resolves.toEqual({ result: "created" });
    expect(fetchMock).toHaveBeenCalledWith("/api/test", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: "preset" }),
    });
  });

  it("API エラー応答は AppError に正規化する", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        createResponse({
          ok: false,
          body: {
            error: {
              code: "VALIDATION_ERROR",
              userMessage: "入力が不正です。",
              developerMessage: "validation failed",
              details: [{ field: "name", message: "必須です" }],
              traceId: "trace-123",
            },
          },
        })
      )
    );

    try {
      await getJson("/api/test");
      throw new Error("should not resolve");
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect(error).toMatchObject({
        message: "入力が不正です。",
        code: "VALIDATION_ERROR",
        details: [{ field: "name", message: "必須です" }],
        traceId: "trace-123",
      });
    }
  });

  it("エラーボディが JSON でない場合は既定の AppError にする", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        createResponse({
          ok: false,
          jsonError: new Error("invalid json"),
          contentType: "text/plain",
        })
      )
    );

    await expect(getJson("/api/test")).rejects.toMatchObject({
      message: "通信に失敗しました。",
      code: "INTERNAL_SERVER_ERROR",
      details: [],
      traceId: undefined,
    });
  });

  it("JSON 以外の成功応答では undefined を返す", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        createResponse({
          contentType: "text/plain",
        })
      )
    );

    await expect(getJson("/api/test")).resolves.toBeUndefined();
  });
});
