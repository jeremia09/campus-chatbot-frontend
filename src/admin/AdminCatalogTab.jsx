import { useState, useEffect } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { API_BASE_URL, adminAuthHeaders } from "../utils/constants";

export default function AdminCatalogTab({ token }) {
    const [subTab, setSubTab] = useState("programmes");
    const [faculties, setFaculties] = useState([]);
    const [programmes, setProgrammes] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    async function loadAll() {
        setLoading(true);
        try {
            const [fRes, pRes, cRes] = await Promise.all([
                fetch(`${API_BASE_URL}/admin/faculties`, { headers: adminAuthHeaders(token) }),
                fetch(`${API_BASE_URL}/admin/programmes`, { headers: adminAuthHeaders(token) }),
                fetch(`${API_BASE_URL}/admin/courses`, { headers: adminAuthHeaders(token) }),
            ]);
            setFaculties((await fRes.json()).faculties || []);
            setProgrammes((await pRes.json()).programmes || []);
            setCourses((await cRes.json()).courses || []);
            setError(null);
        } catch (err) {
            console.error("Failed to load catalog:", err);
            setError("Failed to load catalog data.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { loadAll(); }, []);

    async function updateFee(programmeId, newFee) {
        await fetch(`${API_BASE_URL}/admin/programmes/${programmeId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", ...adminAuthHeaders(token) },
            body: JSON.stringify({ total_fee: Number(newFee) }),
        });
        loadAll();
    }

    const tabs = [
        { id: "faculties", label: "Faculties" },
        { id: "programmes", label: "Programmes" },
        { id: "courses", label: "Courses" },
    ];

    return (
        <div>
            <div className="mb-4 flex gap-2">
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setSubTab(t.id)}
                        className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${subTab === t.id ? "bg-black text-white" : "bg-white text-neutral-600 ring-1 ring-black/5 hover:bg-[#F2F1EC]"
                            }`}
                    >
                        {t.label}
                    </button>
                ))}
                <button onClick={loadAll} className="ml-auto flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[12px] text-neutral-500 ring-1 ring-black/5 hover:bg-[#F2F1EC]">
                    <RefreshCw size={12} /> Refresh
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-10 text-neutral-400"><Loader2 size={20} className="animate-spin" /></div>
            ) : error ? (
                <div className="py-10 text-center text-[13px] text-red-500">{error}</div>
            ) : (
                <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                    {subTab === "faculties" && (
                        <table className="w-full text-[12.5px]">
                            <thead><tr className="border-b border-black/5 text-left text-neutral-500">
                                <th className="px-4 py-2.5 font-medium">Code</th><th className="px-4 py-2.5 font-medium">Name</th>
                            </tr></thead>
                            <tbody>{faculties.map((f, i) => (
                                <tr key={f.faculty_id} className={`border-b border-black/5 last:border-0 ${i % 2 === 1 ? "bg-[#FBFAF7]" : "bg-white"}`}>
                                    <td className="px-4 py-2.5 font-medium text-black">{f.faculty_code}</td>
                                    <td className="px-4 py-2.5 text-neutral-600">{f.faculty_name}</td>
                                </tr>
                            ))}</tbody>
                        </table>
                    )}
                    {subTab === "programmes" && (
                        <table className="w-full text-[12.5px]">
                            <thead><tr className="border-b border-black/5 text-left text-neutral-500">
                                <th className="px-4 py-2.5 font-medium">Programme</th>
                                <th className="px-4 py-2.5 font-medium">Faculty</th>
                                <th className="px-4 py-2.5 font-medium">Total fee (RM)</th>
                            </tr></thead>
                            <tbody>{programmes.map((p, i) => (
                                <tr key={p.programme_id} className={`border-b border-black/5 last:border-0 ${i % 2 === 1 ? "bg-[#FBFAF7]" : "bg-white"}`}>
                                    <td className="px-4 py-2.5 font-medium text-black">{p.programme_name}</td>
                                    <td className="px-4 py-2.5 text-neutral-600">{p.faculty_name}</td>
                                    <td className="px-4 py-2.5">
                                        <input
                                            type="number"
                                            defaultValue={p.total_fee}
                                            onBlur={(e) => e.target.value != p.total_fee && updateFee(p.programme_id, e.target.value)}
                                            className="w-24 rounded-md bg-[#F2F1EC] px-2 py-1 text-[12px] text-black focus:outline-none focus:ring-2 focus:ring-black/30"
                                        />
                                    </td>
                                </tr>
                            ))}</tbody>
                        </table>
                    )}
                    {subTab === "courses" && (
                        <table className="w-full text-[12.5px]">
                            <thead><tr className="border-b border-black/5 text-left text-neutral-500">
                                <th className="px-4 py-2.5 font-medium">Code</th>
                                <th className="px-4 py-2.5 font-medium">Course</th>
                                <th className="px-4 py-2.5 font-medium">Programme</th>
                                <th className="px-4 py-2.5 font-medium">Credits</th>
                            </tr></thead>
                            <tbody>{courses.map((c, i) => (
                                <tr key={c.course_code} className={`border-b border-black/5 last:border-0 ${i % 2 === 1 ? "bg-[#FBFAF7]" : "bg-white"}`}>
                                    <td className="px-4 py-2.5 font-medium text-black">{c.course_code}</td>
                                    <td className="px-4 py-2.5 text-neutral-600">{c.course_name}</td>
                                    <td className="px-4 py-2.5 text-neutral-600">{c.programme_name}</td>
                                    <td className="px-4 py-2.5 text-neutral-600">{c.credit_hours}</td>
                                </tr>
                            ))}</tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}
