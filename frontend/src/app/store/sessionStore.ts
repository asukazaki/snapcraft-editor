import { create } from "zustand";

export type EditorSession = {
  sessionId: string;
  status: "UNLOADED" | "EDITING" | "SAVE_CONFIRMING" | "SAVED";
  sourceImage: {
    fileName: string;
    mimeType: "image/png" | "image/jpeg";
    widthPx: number;
    heightPx: number;
    dataUrl: string;
  };
  canvas: {
    widthPx: number;
    heightPx: number;
    zoomRatio: number;
  };
  activePresetId?: string;
};

type SessionStore = {
  session: EditorSession | null;
  createSession: (session: EditorSession) => void;
  restoreSession: (session: EditorSession) => void;
  setSessionStatus: (status: EditorSession["status"]) => void;
  setActivePreset: (presetId?: string) => void;
  clearSession: () => void;
};

export const useSessionStore = create<SessionStore>((set) => ({
  session: null,
  createSession: (session) => set({ session }),
  restoreSession: (session) => set({ session }),
  setSessionStatus: (status) =>
    set((state) => ({
      session: state.session ? { ...state.session, status } : null,
    })),
  setActivePreset: (presetId) =>
    set((state) => ({
      session: state.session ? { ...state.session, activePresetId: presetId } : null,
    })),
  clearSession: () => set({ session: null }),
}));
