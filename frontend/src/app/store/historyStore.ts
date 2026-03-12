import { create } from "zustand";
import { EditorSerializableState } from "./editorStore";

type HistoryStore = {
  past: EditorSerializableState[];
  future: EditorSerializableState[];
  reset: (initial: EditorSerializableState) => void;
  push: (snapshot: EditorSerializableState) => void;
  undo: (current: EditorSerializableState) => EditorSerializableState | null;
  redo: (current: EditorSerializableState) => EditorSerializableState | null;
  clear: () => void;
};

const limit = 30;

export const useHistoryStore = create<HistoryStore>((set, get) => ({
  past: [],
  future: [],
  reset: (initial) => set({ past: [initial], future: [] }),
  push: (snapshot) =>
    set((state) => {
      const nextPast = [...state.past, snapshot];
      return {
        past: nextPast.slice(Math.max(0, nextPast.length - limit)),
        future: [],
      };
    }),
  undo: (current) => {
    const { past, future } = get();
    if (past.length <= 1) {
      return null;
    }
    const previous = past[past.length - 2];
    set({
      past: past.slice(0, -1),
      future: [current, ...future],
    });
    return previous;
  },
  redo: (current) => {
    const { past, future } = get();
    if (future.length === 0) {
      return null;
    }
    const [next, ...rest] = future;
    set({
      past: [...past, current].slice(-limit),
      future: rest,
    });
    return next;
  },
  clear: () => set({ past: [], future: [] }),
}));
