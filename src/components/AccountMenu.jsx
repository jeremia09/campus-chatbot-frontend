import { useState } from "react";
import { useClickOutside } from "../hooks/useClickOutside";
import { ShieldCheck, ChevronDown, History, UserCircle2, KeyRound, LogOut } from "lucide-react";

export default function AccountMenu({ name, studentId, onOpenHistory, onOpenProfile, onOpenChangePassword, onLogout }) {
    const [open, setOpen] = useState(false);
    const menuRef = useClickOutside(() => setOpen(false));

    function pick(action) {
        setOpen(false);
        action();
    }

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="flex items-center gap-1.5 rounded-full bg-[#F2F1EC] px-3.5 py-2 text-[12.5px] font-medium text-neutral-700 transition-colors hover:bg-neutral-200"
            >
                <ShieldCheck size={13} className="text-emerald-600" />
                {name}
                <ChevronDown size={13} className={`text-neutral-400 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
                <div className="dropdown-in absolute right-0 top-[calc(100%+6px)] z-40 w-56 overflow-hidden rounded-2xl bg-white py-1.5 shadow-xl ring-1 ring-black/5">
                    <div className="border-b border-black/5 px-3.5 py-2.5">
                        <p
                            className="text-[13px] font-semibold text-black font-display"
                        >
                            {name}
                        </p>
                        <p className="text-[11px] text-neutral-400">{studentId}</p>
                    </div>
                    <button
                        onClick={() => pick(onOpenHistory)}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] text-neutral-700 transition-colors hover:bg-[#F2F1EC]"
                    >
                        <History size={15} className="text-neutral-500" />
                        Chat history
                    </button>
                    <button
                        onClick={() => pick(onOpenProfile)}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] text-neutral-700 transition-colors hover:bg-[#F2F1EC]"
                    >
                        <UserCircle2 size={15} className="text-neutral-500" />
                        My profile
                    </button>
                    <button
                        onClick={() => pick(onOpenChangePassword)}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] text-neutral-700 transition-colors hover:bg-[#F2F1EC]"
                    >
                        <KeyRound size={15} className="text-neutral-500" />
                        Change password
                    </button>
                    <div className="my-1 border-t border-black/5" />
                    <button
                        onClick={() => pick(onLogout)}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13px] font-medium text-red-600 transition-colors hover:bg-red-50"
                    >
                        <LogOut size={15} />
                        Log out
                    </button>
                </div>
            )}
        </div>
    );
}
