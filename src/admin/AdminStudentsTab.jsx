import { useState, useEffect } from "react";
import { Search, Loader2 } from "lucide-react";
import { API_BASE_URL, adminAuthHeaders } from "../utils/constants";
import StudentDetailModal from "./StudentDetailModal";

export default function AdminStudentsTab({ token }) {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState("");
    const [selectedId, setSelectedId] = useState(null);

    async function load(query) {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/students?q=${encodeURIComponent(query || "")}`, { headers: adminAuthHeaders(token) });
            const data = await res.json();
            setStudents(data.students || []);
        } catch (err) {
            console.error("Failed to load students:", err);
            setStudents([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const timer = setTimeout(() => load(q), q ? 300 : 0);
        return () => clearTimeout(timer);
    }, [q]);

    return (
        <div>
            <div className="relative mb-4 max-w-xs">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search by name or student ID…"
                    className="w-full rounded-xl bg-white py-2.5 pl-9 pr-3 text-[13px] text-black shadow-sm ring-1 ring-black/5 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/30"
                />
            </div>

            {loading ? (
                <div className="flex justify-center py-10 text-neutral-400"><Loader2 size={20} className="animate-spin" /></div>
            ) : students.length === 0 ? (
                <p className="py-10 text-center text-[13px] text-neutral-400">No students found.</p>
            ) : (
                <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                    <table className="w-full text-[12.5px]">
                        <thead>
                            <tr className="border-b border-black/5 text-left text-neutral-500">
                                <th className="px-4 py-2.5 font-medium">Student</th>
                                <th className="px-4 py-2.5 font-medium">Programme</th>
                                <th className="px-4 py-2.5 font-medium">CGPA</th>
                                <th className="px-4 py-2.5 font-medium">Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((s, i) => (
                                <tr
                                    key={s.student_id}
                                    onClick={() => setSelectedId(s.student_id)}
                                    className={`cursor-pointer border-b border-black/5 transition-colors last:border-0 hover:bg-[#F2F1EC] ${i % 2 === 1 ? "bg-[#FBFAF7]" : "bg-white"
                                        }`}
                                >
                                    <td className="px-4 py-2.5">
                                        <p className="font-medium text-black">{s.name}</p>
                                        <p className="text-[11px] text-neutral-400">{s.student_id}</p>
                                    </td>
                                    <td className="px-4 py-2.5 text-neutral-600">{s.programme}</td>
                                    <td className="px-4 py-2.5 text-neutral-600">{s.cgpa}</td>
                                    <td className="px-4 py-2.5 text-neutral-600">RM{Number(s.balance).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {selectedId && (
                <StudentDetailModal
                    token={token}
                    studentId={selectedId}
                    onClose={() => setSelectedId(null)}
                    onSaved={() => load(q)}
                />
            )}
        </div>
    );
}
