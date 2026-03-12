import JSZip from "jszip";
import { EditorSession } from "../../../app/store/sessionStore";
import { EditorSerializableState } from "../../../app/store/editorStore";
import { SnapshotDocument, snapshotSchema } from "../model/snapshotSchema";

export async function createSnapshotArchive(session: EditorSession, editorState: EditorSerializableState): Promise<Blob> {
  const zip = new JSZip();
  const document: SnapshotDocument = {
    schemaVersion: "1.0.0",
    session,
    editorState,
  };
  zip.file("snapshot.json", JSON.stringify(document, null, 2));
  return zip.generateAsync({ type: "blob" });
}

export async function parseSnapshotArchive(file: File): Promise<SnapshotDocument> {
  const zip = await JSZip.loadAsync(file);
  const snapshotEntry = zip.file("snapshot.json");
  if (!snapshotEntry) {
    throw new Error("再編集データを読み込めませんでした。");
  }
  const raw = await snapshotEntry.async("string");
  return snapshotSchema.parse(JSON.parse(raw));
}
