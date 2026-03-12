import { getEditorSnapshot, useEditorStore } from "../../../app/store/editorStore";
import { useHistoryStore } from "../../../app/store/historyStore";

export function resetHistory() {
  useHistoryStore.getState().reset(getEditorSnapshot());
}

export function pushHistorySnapshot() {
  useHistoryStore.getState().push(getEditorSnapshot());
}

export function undoHistory() {
  const next = useHistoryStore.getState().undo(getEditorSnapshot());
  if (next) {
    useEditorStore.getState().replaceAll(next);
  }
}

export function redoHistory() {
  const next = useHistoryStore.getState().redo(getEditorSnapshot());
  if (next) {
    useEditorStore.getState().replaceAll(next);
  }
}
