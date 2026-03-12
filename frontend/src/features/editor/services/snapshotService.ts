import JSZip from "jszip";
import { EditorSession } from "../../../app/store/sessionStore";
import { EditorSerializableState, TextElement } from "../../../app/store/editorStore";
import { normalizeTextDecoration } from "../../../shared/constants/textStyles";
import {
  LegacySnapshotDocument,
  LegacySnapshotV100Document,
  LegacySnapshotV150Document,
  LegacySnapshotV140Document,
  LegacySnapshotV130Document,
  LegacySnapshotV120Document,
  SnapshotDocument,
  legacySnapshotV150Schema,
  legacySnapshotV140Schema,
  legacySnapshotSchema,
  legacySnapshotV130Schema,
  legacySnapshotV100Schema,
  legacySnapshotV120Schema,
  snapshotSchema,
} from "../model/snapshotSchema";
import { createDefaultImageTransform } from "../utils/imageTransform";

function normalizeTextElement(
  text: LegacySnapshotV100Document["editorState"]["texts"][number] | LegacySnapshotDocument["editorState"]["texts"][number] | TextElement
): TextElement {
  const normalizedDecoration = normalizeTextDecoration({
    fontFamily: "fontFamily" in text ? text.fontFamily : undefined,
    backgroundStyle: "backgroundStyle" in text ? text.backgroundStyle : undefined,
    backgroundColor: "backgroundColor" in text ? text.backgroundColor : undefined,
    writingMode: "writingMode" in text ? text.writingMode : undefined,
    boxWidthPx: "boxWidthPx" in text ? text.boxWidthPx : undefined,
    boxHeightPx: "boxHeightPx" in text ? text.boxHeightPx : undefined,
  });

  return {
    ...text,
    ...normalizedDecoration,
  };
}

export function normalizeSnapshotDocument(
  document:
    | SnapshotDocument
    | LegacySnapshotV150Document
    | LegacySnapshotV140Document
    | LegacySnapshotV130Document
    | LegacySnapshotV120Document
    | LegacySnapshotDocument
    | LegacySnapshotV100Document
): SnapshotDocument {
  return {
    schemaVersion: "1.6.0",
    session: document.session,
    editorState: {
      ...document.editorState,
      imageTransform: "imageTransform" in document.editorState ? document.editorState.imageTransform : createDefaultImageTransform(),
      canvasBackgroundColor: "canvasBackgroundColor" in document.editorState ? document.editorState.canvasBackgroundColor : "#ffffff",
      texts: document.editorState.texts.map((text) => normalizeTextElement(text)),
      effects: "effects" in document.editorState ? document.editorState.effects : [],
    },
  };
}

export async function createSnapshotArchive(session: EditorSession, editorState: EditorSerializableState): Promise<Blob> {
  const zip = new JSZip();
  const document: SnapshotDocument = {
    schemaVersion: "1.6.0",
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
    return normalizeSnapshotDocument(legacySnapshotV100Schema.parse(parsed));
  }
  if (parsed?.schemaVersion === "1.1.0") {
    return normalizeSnapshotDocument(legacySnapshotSchema.parse(parsed));
  }
  if (parsed?.schemaVersion === "1.2.0") {
    return normalizeSnapshotDocument(legacySnapshotV120Schema.parse(parsed));
  }
  if (parsed?.schemaVersion === "1.3.0") {
    return normalizeSnapshotDocument(legacySnapshotV130Schema.parse(parsed));
  }
  if (parsed?.schemaVersion === "1.5.0") {
    return normalizeSnapshotDocument(legacySnapshotV150Schema.parse(parsed));
  }
  if (parsed?.schemaVersion === "1.4.0") {
    return normalizeSnapshotDocument(legacySnapshotV140Schema.parse(parsed));
  }
  return normalizeSnapshotDocument(snapshotSchema.parse(parsed));
}
