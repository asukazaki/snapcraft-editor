import JSZip from "jszip";
import { EditorSession } from "../../../app/store/sessionStore";
import { EditorSerializableState, TextElement } from "../../../app/store/editorStore";
import { DEFAULT_TEXT_FONT_FAMILY } from "../../../shared/constants/textStyles";
import { LegacySnapshotDocument, SnapshotDocument, legacySnapshotSchema, snapshotSchema } from "../model/snapshotSchema";

function normalizeTextElement(text: LegacySnapshotDocument["editorState"]["texts"][number] | TextElement): TextElement {
  return {
    ...text,
    fontFamily: "fontFamily" in text ? text.fontFamily : DEFAULT_TEXT_FONT_FAMILY,
    backgroundStyle: "backgroundStyle" in text ? text.backgroundStyle : "none",
    backgroundColor: "backgroundColor" in text ? text.backgroundColor : null,
  };
}

export function normalizeSnapshotDocument(document: SnapshotDocument | LegacySnapshotDocument): SnapshotDocument {
  return {
    schemaVersion: "1.1.0",
    session: document.session,
    editorState: {
      ...document.editorState,
      texts: document.editorState.texts.map((text) => normalizeTextElement(text)),
    },
  };
}

export async function createSnapshotArchive(session: EditorSession, editorState: EditorSerializableState): Promise<Blob> {
  const zip = new JSZip();
  const document: SnapshotDocument = {
    schemaVersion: "1.1.0",
    session,
    editorState,
  };
  zip.file("snapshot.json", JSON.stringify(document, null, 2));
  return zip.generateAsync({ type: "blob" });
}

export async function parseSnapshotArchive(file: File): Promise<SnapshotDocument> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const snapshotEntry = zip.file("snapshot.json");
  if (!snapshotEntry) {
    throw new Error("再編集データを読み込めませんでした。");
  }
  const raw = await snapshotEntry.async("string");
  const parsed = JSON.parse(raw);
  if (parsed?.schemaVersion === "1.0.0") {
    return normalizeSnapshotDocument(legacySnapshotSchema.parse(parsed));
  }
  return normalizeSnapshotDocument(snapshotSchema.parse(parsed));
}
