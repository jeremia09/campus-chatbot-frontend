import React from "react";
import { ArrowLeft, LogOut, BarChart3, Users, Database, ClipboardList } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import AdminOverviewTab from "./AdminOverviewTab";
import AdminStudentsTab from "./AdminStudentsTab";
import AdminCatalogTab from "./AdminCatalogTab";
import AdminSessionsTab from "./AdminSessionsTab";

export default function AdminDashboard({ adminSession, onLogout }) {
    const { subtab } = useParams();
    const navigate = useNavigate();

    const activeTab = subtab || "overview";

    const tabs = [
        { id: "overview", label: "Overview", icon: BarChart3 },
        { id: "students", label: "Students", icon: Users },
        { id: "catalog", label: "Catalog", icon: Database },
        { id: "sessions", label: "Chat oversight", icon: ClipboardList },
    ];

    const handleTabChange = (tabId) => {
        navigate(`/admin/${tabId}`);
    };

    return (
        <div className="min-h-screen w-full bg-[#F7F5F0] font-[Inter,system-ui,sans-serif]">
            <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#F7F5F0]/90 backdrop-blur-sm">
                <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4 lg:px-10">
                    <button onClick={() => navigate("/")} className="flex items-center gap-2 rounded-xl py-1 pr-2 text-[13px] font-medium text-neutral-600 transition-colors hover:bg-black/[0.03] hover:text-black">
                        <ArrowLeft size={15} />
                        Back to student assistant
                    </button>
                    <div className="flex items-center gap-2">
                        <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-600 ring-1 ring-black/5">
                            {adminSession.name} · {adminSession.role}
                        </span>
                        <button onClick={onLogout} className="flex items-center gap-1.5 rounded-full bg-[#F2F1EC] px-3.5 py-2 text-[12.5px] font-medium text-red-600 transition-colors hover:bg-red-50">
                            <LogOut size={13} /> Log out
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-[1200px] px-6 py-8 lg:px-10">
                <div className="mb-6 flex gap-2">
                    {tabs.map((t) => {
                        const Icon = t.icon;
                        return (
                            <button
                                key={t.id}
                                onClick={() => handleTabChange(t.id)}
                                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${activeTab === t.id ? "bg-black text-white" : "bg-white text-neutral-600 ring-1 ring-black/5 hover:bg-[#F2F1EC]"
                                    }`}
                            >
                                <Icon size={14} /> {t.label}
                            </button>
                        );
                    })}
                </div>

                {activeTab === "overview" && <AdminOverviewTab token={adminSession.token} />}
                {activeTab === "students" && <AdminStudentsTab token={adminSession.token} />}
                {activeTab === "catalog" && <AdminCatalogTab token={adminSession.token} />}
                {activeTab === "sessions" && <AdminSessionsTab token={adminSession.token} />}
            </main>
        </div>
    );
}
