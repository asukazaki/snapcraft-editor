import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { UploadPage } from "../features/upload/pages/UploadPage";
import { EditorPage } from "../features/editor/pages/EditorPage";
import { useSessionStore } from "./store/sessionStore";

function EditorRouteGuard() {
  const session = useSessionStore((state) => state.session);
  if (!session) {
    return <Navigate to="/" replace />;
  }
  return <EditorPage />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<UploadPage />} />
        <Route path="/editor" element={<EditorRouteGuard />} />
      </Routes>
    </BrowserRouter>
  );
}
