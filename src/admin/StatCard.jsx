import React from "react";

export default function StatCard({ icon: Icon, label, value }) {
    return (
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
            <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                <Icon size={13} /> {label}
            </div>
            <p
                className="mt-1.5 text-[22px] font-semibold text-black font-display"
            >
                {value}
            </p>
        </div>
    );
}
