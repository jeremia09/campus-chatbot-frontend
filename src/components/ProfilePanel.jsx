import React, { useState, useEffect } from "react";
import {
    UserCircle2, X, Loader2, Building2, BookOpen, Award, CalendarDays,
    Wallet, CheckCircle2, XCircle,
} from "lucide-react";
import { API_BASE_URL } from "../utils/constants";

// exam_result is a constrained PASS/FAIL dropdown in the admin editor
// (see admin/StudentDetailModal.jsx), so it's the single source of truth
// for pass/fail status -- grade is free text (a score or a letter grade)
// and is not treated as a pass/fail signal.
function isFailedCourse(course) {
    return (course.exam_result || "").toUpperCase() === "FAIL";
}

export default function ProfilePanel({ token, onClose }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        async function load() {
            setLoading(true);
            setError("");
            try {
                const res = await fetch(`${API_BASE_URL}/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || "Failed to load profile.");
                if (!cancelled) setProfile(data);
            } catch (err) {
                if (!cancelled) setError("Couldn't load your profile. Please try again.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        load();
        return () => { cancelled = true; };
    }, [token]);

    return (
        <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-[2px]">
            <div className="modal-card w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
                <div className="mb-1 flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black">
                        <UserCircle2 size={18} className="text-white" />
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black"
                    >
                        <X size={16} />
                    </button>
                </div>

                <h2
                    className="mt-3 text-[18px] font-semibold text-black font-display"
                >
                    My profile
                </h2>

                {loading && (
                    <div className="flex justify-center py-10 text-neutral-400">
                        <Loader2 size={20} className="animate-spin" />
                    </div>
                )}

                {!loading && error && (
                    <p className="mt-4 text-[13px] text-red-600">{error}</p>
                )}

                {!loading && !error && profile && (
                    <div className="mt-4 space-y-4">
                        <div>
                            <p
                                className="text-[15px] font-semibold text-black font-display"
                            >
                                {profile.name}
                            </p>
                            <p className="text-[12.5px] text-neutral-500">{profile.student_id}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-[#F2F1EC] p-3">
                                <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                                    <Building2 size={11} /> Faculty
                                </p>
                                <p className="mt-0.5 text-[13px] font-medium text-black">{profile.faculty}</p>
                            </div>
                            <div className="rounded-xl bg-[#F2F1EC] p-3">
                                <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                                    <BookOpen size={11} /> Programme
                                </p>
                                <p className="mt-0.5 text-[13px] font-medium text-black">{profile.programme}</p>
                            </div>
                            <div className="rounded-xl bg-[#F2F1EC] p-3">
                                <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                                    <Award size={11} /> CGPA
                                </p>
                                <p className="mt-0.5 text-[13px] font-medium text-black">{profile.cgpa}</p>
                            </div>
                            <div className="rounded-xl bg-[#F2F1EC] p-3">
                                <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                                    <CalendarDays size={11} /> Semester
                                </p>
                                <p className="mt-0.5 text-[13px] font-medium text-black">{profile.current_semester}</p>
                            </div>
                        </div>

                        <div className="rounded-xl bg-[#F2F1EC] p-3">
                            <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                                <Wallet size={11} /> Fees
                            </p>
                            <p className="mt-0.5 text-[13px] text-black">
                                Paid <span className="font-medium">RM{Number(profile.amount_paid).toLocaleString()}</span> of{" "}
                                <span className="font-medium">RM{Number(profile.total_fee).toLocaleString()}</span>
                                {" "}— balance{" "}
                                <span className="font-medium">RM{Number(profile.balance).toLocaleString()}</span>
                            </p>
                        </div>

                        {profile.courses_this_semester?.length > 0 && (
                            <div>
                                <p className="mb-1.5 text-[11px] font-medium text-neutral-500">
                                    Enrolled courses
                                </p>
                                <ul className="space-y-1.5">
                                    {profile.courses_this_semester.map((c) => (
                                        <li
                                            key={c.course_code}
                                            className="flex items-center justify-between rounded-lg bg-[#F2F1EC] px-3 py-2"
                                        >
                                            <span className="text-[12.5px] text-black">
                                                <span className="font-medium">{c.course_code}</span> · {c.course_name}
                                            </span>
                                            <span className="flex items-center gap-1 text-[11px] text-neutral-500">
                                                {c.grade ? (
                                                    isFailedCourse(c) ? (
                                                        <>
                                                            <XCircle size={12} className="text-red-600" />
                                                            {c.grade}
                                                        </>
                                                    ) : (
                                                        <>
                                                            <CheckCircle2 size={12} className="text-emerald-600" />
                                                            {c.grade}
                                                        </>
                                                    )
                                                ) : (
                                                    "In progress"
                                                )}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
