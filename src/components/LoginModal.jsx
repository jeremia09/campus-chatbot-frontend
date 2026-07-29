import React, { useState } from "react";
import { ShieldCheck, X, Eye, EyeOff, Loader2 } from "lucide-react";
import { API_BASE_URL } from "../utils/constants";

// NOTE: this used to collect date_of_birth instead of a password. DOB
// isn't a real secret (it's guessable / sometimes public), so this now
// asks for the password issued to the student and the backend verifies
// it against a salted hash rather than comparing DOB values directly.
export default function LoginModal({ onClose, onLoggedIn }) {
    const [studentId, setStudentId] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (!studentId.trim() || !password) {
            setError("Please fill in both fields.");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    student_id: studentId.trim(),
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.verified) {
                setError(data.message || "We couldn't verify those details. Please check and try again.");
                setLoading(false);
                return;
            }

            onLoggedIn(data);
        } catch (err) {
            console.error("Login failed:", err);
            setError("Couldn't reach the server. Please check the backend is running and try again.");
            setLoading(false);
        }
    }

    return (
        <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-[2px]">
            <div className="modal-card w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl">
                <div className="mb-1 flex items-start justify-between">
                    <div
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-black"
                    >
                        <ShieldCheck size={18} className="text-white" />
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
                    Log in
                </h2>
                <p className="mt-1 text-[13px] text-neutral-500">
                    Enter your student ID and password to ask about your own fees and programme.
                </p>

                <form onSubmit={handleSubmit} className="mt-5 space-y-3">
                    <div>
                        <label className="mb-1 block text-[12px] font-medium text-neutral-600">
                            Student ID
                        </label>
                        <input
                            value={studentId}
                            onChange={(e) => setStudentId(e.target.value)}
                            placeholder="e.g. TU123456"
                            autoComplete="username"
                            className="w-full rounded-xl bg-[#F2F1EC] px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/30"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[12px] font-medium text-neutral-600">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                className="w-full rounded-xl bg-[#F2F1EC] px-3.5 py-2.5 pr-10 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/30"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="text-[12.5px] leading-snug text-red-600">{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={15} className="animate-spin" />
                                Logging in…
                            </>
                        ) : (
                            "Log in"
                        )}
                    </button>
                </form>

                <p className="mt-3 text-center text-[11px] text-neutral-400">
                    You'll stay logged in until you close this tab.
                </p>
            </div>
        </div>
    );
}
