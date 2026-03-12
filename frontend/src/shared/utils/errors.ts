export class AppError extends Error {
  code: string;
  details: Array<{ field: string; message: string }>;
  traceId?: string;

  constructor(message: string, code = "INTERNAL_SERVER_ERROR", details: Array<{ field: string; message: string }> = [], traceId?: string) {
    super(message);
    this.code = code;
    this.details = details;
    this.traceId = traceId;
  }
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }
  if (error instanceof Error) {
    return new AppError(error.message);
  }
  return new AppError("不明なエラーが発生しました。");
}
