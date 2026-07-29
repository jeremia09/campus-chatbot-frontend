import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import UniversityChatbot from "./UniversityChatbot.jsx";
import AdminPortal from "./admin/AdminPortal.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<UniversityChatbot />} />
        <Route path="/admin" element={<AdminPortal />} />
        <Route path="/admin/:subtab" element={<AdminPortal />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
