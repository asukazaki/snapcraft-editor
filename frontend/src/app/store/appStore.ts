import { create } from "zustand";
import { AppConfigResponse, ExportPresetDto, StampAsset } from "../../api/dto";

type AppStore = {
  appConfig: AppConfigResponse | null;
  presets: ExportPresetDto[];
  stamps: StampAsset[];
  isBootstrapping: boolean;
  bootstrapError: string | null;
  setBootstrapLoading: () => void;
  setBootstrapData: (payload: { appConfig: AppConfigResponse; presets: ExportPresetDto[]; stamps: StampAsset[] }) => void;
  setBootstrapError: (message: string) => void;
};

export const useAppStore = create<AppStore>((set) => ({
  appConfig: null,
  presets: [],
  stamps: [],
  isBootstrapping: true,
  bootstrapError: null,
  setBootstrapLoading: () => set({ isBootstrapping: true, bootstrapError: null }),
  setBootstrapData: ({ appConfig, presets, stamps }) =>
    set({ appConfig, presets, stamps, isBootstrapping: false, bootstrapError: null }),
  setBootstrapError: (message) => set({ bootstrapError: message, isBootstrapping: false }),
}));
