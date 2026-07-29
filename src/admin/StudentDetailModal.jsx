import React, { useState, useEffect } from "react";
import { X, Loader2, Save } from "lucide-react";
import { API_BASE_URL, adminAuthHeaders } from "../utils/constants";

export default function StudentDetailModal({ token, studentId, onClose, onSaved }) {
    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ amount_paid: "", cgpa: "", current_semester: "" });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        let cancelled = false;
        async function load() {
            setLoading(true);
            try {
                const res = await fetch(`${API_BASE_URL}/admin/students/${studentId}`, { headers: adminAuthHeaders(token) });
                const data = await res.json();
                if (!cancelled) {
                    setStudent(data);
                    setForm({
                        amount_paid: data.amount_paid,
                        cgpa: data.cgpa,
                        current_semester: data.current_semester,
                    });
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        load();
        return () => { cancelled = true; };
    }, [studentId]);

    async function handleSave() {
        setSaving(true);
        setMessage("");
        try {
            const res = await fetch(`${API_BASE_URL}/admin/students/${studentId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", ...adminAuthHeaders(token) },
                body: JSON.stringify({
                    amount_paid: Number(form.amount_paid),
                    cgpa: Number(form.cgpa),
                    current_semester: Number(form.current_semester),
                }),
            });
            if (!res.ok) throw new Error();
            setMessage("Saved.");
            onSaved?.();
        } catch {
            setMessage("Couldn't save changes.");
        } finally {
            setSaving(false);
        }
    }

    async function handleEnrollmentUpdate(courseCode, field, value) {
        await fetch(`${API_BASE_URL}/admin/enrollments/${studentId}/${courseCode}/${student.current_semester}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", ...adminAuthHeaders(token) },
            body: JSON.stringify({ [field]: value }),
        });
    }

    return (
        <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-[2px]">
            <div className="modal-card max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl">
                <div className="mb-1 flex items-start justify-between">
                    <h2 className="text-[18px] font-semibold text-black font-display">
                        {loading ? "Loading…" : student?.name}
                    </h2>
                    <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-black">
                        <X size={16} />
                    </button>
                </div>

                {loading ? (
                    <div className="flex justify-center py-10 text-neutral-400"><Loader2 size={20} className="animate-spin" /></div>
                ) : student ? (
                    <div className="mt-3 space-y-4">
                        <p className="text-[12.5px] text-neutral-500">{student.student_id} · {student.programme} ({student.faculty})</p>

                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="mb-1 block text-[11px] font-medium text-neutral-600">Amount paid (RM)</label>
                                <input
                                    type="number"
                                    value={form.amount_paid}
                                    onChange={(e) => setForm((f) => ({ ...f, amount_paid: e.target.value }))}
                                    className="w-full rounded-lg bg-[#F2F1EC] px-2.5 py-2 text-[13px] text-black focus:outline-none focus:ring-2 focus:ring-black/30"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-[11px] font-medium text-neutral-600">CGPA</label>
                                <input
                                    type="number" step="0.01" min="0" max="4"
                                    value={form.cgpa}
                                    onChange={(e) => setForm((f) => ({ ...f, cgpa: e.target.value }))}
                                    className="w-full rounded-lg bg-[#F2F1EC] px-2.5 py-2 text-[13px] text-black focus:outline-none focus:ring-2 focus:ring-black/30"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-[11px] font-medium text-neutral-600">Semester</label>
                                <input
                                    type="number" min="1"
                                    value={form.current_semester}
                                    onChange={(e) => setForm((f) => ({ ...f, current_semester: e.target.value }))}
                                    className="w-full rounded-lg bg-[#F2F1EC] px-2.5 py-2 text-[13px] text-black focus:outline-none focus:ring-2 focus:ring-black/30"
                                />
                            </div>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-1.5 rounded-xl bg-black px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
                        >
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            Save changes
                        </button>
                        {message && <p className="text-[12px] text-neutral-500">{message}</p>}

                        {student.courses_this_semester?.length > 0 && (
                            <div>
                                <p className="mb-1.5 text-[11px] font-medium text-neutral-500">Enrolled courses (this semester)</p>
                                <ul className="space-y-1.5">
                                    {student.courses_this_semester.map((c) => (
                                        <li key={c.course_code} className="flex items-center justify-between gap-2 rounded-lg bg-[#F2F1EC] px-3 py-2">
                                            <span className="text-[12px] text-black">{c.course_code} · {c.course_name}</span>
                                            <div className="flex items-center gap-1">
                                                <div className="flex flex-col items-start gap-0.5">
                                                    <label className="text-[10.5px] font-medium uppercase tracking-wide text-neutral-400">Grade</label>
                                                    <input
                                                        defaultValue={c.grade || ""}
                                                        placeholder="—"
                                                        onBlur={(e) => handleEnrollmentUpdate(c.course_code, "grade", e.target.value)}
                                                        className="w-16 rounded-md bg-white px-2 py-1 text-[11px] text-black ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-black/30"
                                                    />
                                                </div>
                                                <div className="mx-1.5 h-8 w-px shrink-0 bg-black/10" />
                                                <div className="flex flex-col items-start gap-0.5">
                                                    <label className="text-[10.5px] font-medium uppercase tracking-wide text-neutral-400">Result</label>
                                                    <select
                                                        defaultValue={(c.exam_result || "").toUpperCase()}
                                                        onChange={(e) => handleEnrollmentUpdate(c.course_code, "exam_result", e.target.value)}
                                                        className="w-20 rounded-md bg-white px-1.5 py-1 text-[11px] text-black ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-black/30"
                                                    >
                                                        <option value="">—</option>
                                                        <option value="PASS">PASS</option>
                                                        <option value="FAIL">FAIL</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                ) : (
                    <p className="py-8 text-center text-[13px] text-neutral-400">Student not found.</p>
                )}
            </div>
        </div>
    );
}
