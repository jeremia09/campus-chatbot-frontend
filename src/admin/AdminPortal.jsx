import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL, adminAuthHeaders } from "../utils/constants";
import AdminLoginForm from "./AdminLoginForm";
import AdminDashboard from "./AdminDashboard";

// Admin portal -- wired to the real /admin/* backend. Uses its own
// sessionStorage key ("tarumt_admin_session") and its own token, kept
// completely separate from the student session so the two can never be
// confused.
export default function AdminPortal() {
    const navigate = useNavigate();
    const [adminSession, setAdminSession] = useState(() => {
        const saved = sessionStorage.getItem("tarumt_admin_session");
        return saved ? JSON.parse(saved) : null;
    });

    async function handleLogout() {
        try {
            if (adminSession?.token) {
                await fetch(`${API_BASE_URL}/admin/logout`, { method: "POST", headers: adminAuthHeaders(adminSession.token) });
            }
        } finally {
            sessionStorage.removeItem("tarumt_admin_session");
            setAdminSession(null);
        }
    }

    if (!adminSession) {
        return (
            <div className="min-h-screen w-full bg-[#F7F5F0] px-6 font-[Inter,system-ui,sans-serif]">
                <header className="mx-auto flex max-w-[1440px] items-center justify-between py-4">
                    <button onClick={() => navigate("/")} className="flex items-center gap-2 rounded-xl py-1 pr-2 text-[13px] font-medium text-neutral-600 transition-colors hover:bg-black/[0.03] hover:text-black">
                        <ArrowLeft size={15} />
                        Back to student assistant
                    </button>
                </header>
                <AdminLoginForm onLoggedIn={setAdminSession} />
            </div>
        );
    }

    return <AdminDashboard adminSession={adminSession} onLogout={handleLogout} />;
}
