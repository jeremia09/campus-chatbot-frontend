import React, { useState } from "react";
import { KeyRound, X, Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";
import { API_BASE_URL } from "../utils/constants";

export default function ChangePasswordModal({ token, onClose }) {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (!currentPassword || !newPassword || !confirmPassword) {
            setError("Please fill in all fields.");
            return;
        }
        if (newPassword.length < 8) {
            setError("New password must be at least 8 characters.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("New password and confirmation don't match.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/change-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    new_password: newPassword,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.changed) {
                setError(data.error || "Couldn't change your password. Please try again.");
                setLoading(false);
                return;
            }
            setSuccess(true);
        } catch (err) {
            setError("Couldn't reach the server. Please check the backend is running and try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-[2px]">
            <div className="modal-card w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl">
                <div className="mb-1 flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black">
                        <KeyRound size={18} className="text-white" />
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
                    Change password
                </h2>

                {success ? (
                    <div className="mt-5 flex flex-col items-center gap-2 py-4 text-center">
                        <CheckCircle2 size={28} className="text-emerald-600" />
                        <p className="text-[13px] text-neutral-700">
                            Your password has been updated.
                        </p>
                        <button
                            onClick={onClose}
                            className="mt-2 rounded-xl bg-black px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800"
                        >
                            Done
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="mt-5 space-y-3">
                        <div>
                            <label className="mb-1 block text-[12px] font-medium text-neutral-600">
                                Current password
                            </label>
                            <input
                                type={showPasswords ? "text" : "password"}
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                autoComplete="current-password"
                                className="w-full rounded-xl bg-[#F2F1EC] px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/30"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[12px] font-medium text-neutral-600">
                                New password
                            </label>
                            <input
                                type={showPasswords ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                autoComplete="new-password"
                                placeholder="At least 8 characters"
                                className="w-full rounded-xl bg-[#F2F1EC] px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/30"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[12px] font-medium text-neutral-600">
                                Confirm new password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPasswords ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    autoComplete="new-password"
                                    className="w-full rounded-xl bg-[#F2F1EC] px-3.5 py-2.5 pr-10 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/30"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswords((v) => !v)}
                                    aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                                >
                                    {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {error && <p className="text-[12.5px] leading-snug text-red-600">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={15} className="animate-spin" />
                                    Updating…
                                </>
                            ) : (
                                "Update password"
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
