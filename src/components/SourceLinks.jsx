import React from "react";
import { Link2 } from "lucide-react";

export default function SourceLinks({ sources }) {
    if (!sources || sources.length === 0) return null;
    return (
        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-black/5 pt-2.5">
            {sources.map((s, i) => (
                <a
                    key={i}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={s.title}
                    className="flex max-w-[170px] items-center gap-1 rounded-full bg-[#F2F1EC] px-2.5 py-1 text-[11px] text-neutral-600 transition-colors hover:bg-neutral-200"
                >
                    <Link2 size={10} className="shrink-0" />
                    <span className="truncate">{s.title || s.url}</span>
                </a>
            ))}
        </div>
    );
}
