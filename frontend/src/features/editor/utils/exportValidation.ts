import { ExportPresetDto } from "../../../api/dto";
import { EditorSerializableState } from "../../../app/store/editorStore";

export type ValidationIssue = {
  field: string;
  message: string;
};

export function validateExportCondition(
  editorState: EditorSerializableState,
  preset: ExportPresetDto | null,
  options: { format: "PNG" | "JPEG" }
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (preset?.transparentRequired && options.format !== "PNG") {
    issues.push({ field: "format", message: "透過が必要なため PNG を選択してください。" });
  }
  if (preset?.evenSizeRequired && ((preset.widthPx % 2 !== 0) || (preset.heightPx % 2 !== 0))) {
    issues.push({ field: "preset", message: "偶数サイズのプリセットが必要です。" });
  }
  if (preset && editorState.crop && (editorState.crop.width <= 0 || editorState.crop.height <= 0)) {
    issues.push({ field: "crop", message: "トリミング範囲を確認してください。" });
  }

  return issues;
}
