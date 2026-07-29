import { useState } from "react";
import { LayoutDashboard, Eye, EyeOff, Loader2 } from "lucide-react";
import { API_BASE_URL } from "../utils/constants";

export default function AdminLoginForm({ onLoggedIn }) {
    const [adminUsername, setAdminUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        if (!adminUsername.trim() || !password) {
            setError("Please fill in both fields.");
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ admin_username: adminUsername.trim(), password }),
            });
            const data = await res.json();
            if (!res.ok || !data.verified) {
                setError(data.message || "Couldn't verify those details.");
                setLoading(false);
                return;
            }
            const adminSession = {
                token: data.token, name: data.name, adminId: data.admin_id, role: data.role,
            };
            sessionStorage.setItem("tarumt_admin_session", JSON.stringify(adminSession));
            onLoggedIn(adminSession);
        } catch (err) {
            setError("Couldn't reach the server. Please check the backend is running.");
            setLoading(false);
        }
    }

    return (
        <div className="mx-auto mt-16 w-full max-w-sm rounded-3xl bg-white p-7 shadow-sm ring-1 ring-black/5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black">
                <LayoutDashboard size={18} className="text-white" />
            </div>
            <h2
                className="mt-3 text-[18px] font-semibold text-black font-display"
            >
                Admin login
            </h2>
            <p className="mt-1 text-[13px] text-neutral-500">
                Separate credentials from student accounts.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
                <div>
                    <label className="mb-1 block text-[12px] font-medium text-neutral-600">Username</label>
                    <input
                        value={adminUsername}
                        onChange={(e) => setAdminUsername(e.target.value)}
                        autoComplete="username"
                        className="w-full rounded-xl bg-[#F2F1EC] px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/30"
                    />
                </div>
                <div>
                    <label className="mb-1 block text-[12px] font-medium text-neutral-600">Password</label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            className="w-full rounded-xl bg-[#F2F1EC] px-3.5 py-2.5 pr-10 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/30"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                        >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </div>
                {error && <p className="text-[12.5px] leading-snug text-red-600">{error}</p>}
                <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
                >
                    {loading ? <><Loader2 size={15} className="animate-spin" /> Logging in…</> : "Log in"}
                </button>
            </form>
        </div>
    );
}
