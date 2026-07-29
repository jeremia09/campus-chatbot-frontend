import { useState } from "react";
import { useClickOutside } from "../hooks/useClickOutside";
import {
    GraduationCap, ChevronDown, Bot, CheckCircle2, LayoutDashboard,
} from "lucide-react";

const STATUS_STYLES = {
    checking: { badge: "bg-neutral-300", label: "Checking…" },
    online: { badge: "bg-emerald-500", label: "Online" },
    processing: { badge: "bg-amber-500", label: "Processing…" },
    offline: { badge: "bg-red-500", label: "Offline" },
};

export default function TopBar({ status, onNavigateAdmin }) {
    const s = STATUS_STYLES[status] || STATUS_STYLES.checking;
    const [open, setOpen] = useState(false);
    const menuRef = useClickOutside(() => setOpen(false));

    return (
        <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#F7F5F0]/90 backdrop-blur-sm">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 lg:px-10">
                <div className="relative" ref={menuRef}>
                    <button
                        onClick={() => setOpen((v) => !v)}
                        aria-expanded={open}
                        className="flex items-center gap-3 rounded-xl py-1 pr-2 transition-colors hover:bg-black/[0.03]"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-black">
                            <GraduationCap size={19} className="text-white" strokeWidth={2} />
                        </div>
                        <div className="leading-none text-left">
                            <p
                                className="flex items-center gap-1 text-[15px] font-semibold tracking-tight text-black font-display"
                            >
                                TAR UMT
                                <ChevronDown size={13} className={`text-neutral-400 transition-transform ${open ? "rotate-180" : ""}`} />
                            </p>
                            <p className="mt-0.5 text-[11px] text-neutral-500">Virtual Student Assistant</p>
                        </div>
                    </button>

                    {open && (
                        <div className="dropdown-in absolute left-0 top-[calc(100%+6px)] z-40 w-60 overflow-hidden rounded-2xl bg-white py-1.5 shadow-xl ring-1 ring-black/5">
                            <button
                                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] font-medium text-black transition-colors hover:bg-[#F2F1EC]"
                                onClick={() => setOpen(false)}
                            >
                                <Bot size={15} className="text-neutral-500" />
                                Student assistant
                                <CheckCircle2 size={13} className="ml-auto text-emerald-600" />
                            </button>
                            <div className="my-1 border-t border-black/5" />
                            <button
                                onClick={() => { setOpen(false); onNavigateAdmin(); }}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] text-neutral-700 transition-colors hover:bg-[#F2F1EC]"
                            >
                                <LayoutDashboard size={15} className="text-neutral-500" />
                                Admin portal
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-600 ring-1 ring-black/5">
                    <span className="relative flex h-5 w-5 items-center justify-center">
                        <span
                            className={`absolute inset-0 rounded-full ${s.badge} animate-pulse`}
                        />
                        <Bot size={12} className="relative text-white" />
                    </span>
                    {s.label}
                </div>
            </div>
        </header>
    );
}
