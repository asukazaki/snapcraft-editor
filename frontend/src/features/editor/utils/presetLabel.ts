import { ExportPresetDto } from "../../../api/dto";

const PRESET_SUFFIX_PATTERN = /\s+(?:\d+個|最大)$/u;

export function getPresetKindLabel(preset: ExportPresetDto) {
  return preset.presetName.replace(PRESET_SUFFIX_PATTERN, "").trim();
}

export function getPresetDisplayLabel(preset: ExportPresetDto) {
  return `${getPresetKindLabel(preset)} / ${preset.widthPx} x ${preset.heightPx}`;
}

export function getPresetDisplayKey(preset: ExportPresetDto) {
  return `${getPresetKindLabel(preset)}:${preset.widthPx}x${preset.heightPx}`;
}

export function dedupePresetsByDisplay(presets: ExportPresetDto[]) {
  const uniquePresets = new Map<string, ExportPresetDto>();

  presets.forEach((preset) => {
    const key = getPresetDisplayKey(preset);
    if (!uniquePresets.has(key)) {
      uniquePresets.set(key, preset);
    }
  });

  return [...uniquePresets.values()];
}

export function resolvePresetOptionId(activePresetId: string | undefined, presets: ExportPresetDto[]) {
  if (!activePresetId) {
    return "";
  }

  const activePreset = presets.find((preset) => preset.presetId === activePresetId);
  if (!activePreset) {
    return activePresetId;
  }

  return dedupePresetsByDisplay(presets).find((preset) => getPresetDisplayKey(preset) === getPresetDisplayKey(activePreset))?.presetId ?? activePresetId;
}
