import React from "react";
import { History, X, Plus, Search, Loader2, MessageSquare } from "lucide-react";
import { formatSessionTime } from "../utils/time";

export default function HistorySidebar({
    onClose, sessions, loadingSessions, activeSessionId,
    onSelectSession, onNewSession, searchQuery, onSearchChange,
    searchResults, searching, onSelectSearchResult,
}) {
    const isSearching = searchQuery.trim().length > 0;

    return (
        <div className="modal-backdrop fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]">
            <div className="sidebar-in flex h-full w-full max-w-[340px] flex-col bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-black/5 px-5 py-4">
                    <h2
                        className="flex items-center gap-2 text-[18px] font-semibold text-black font-display"
                    >
                        <History size={17} /> Chat history
                    </h2>
                    <button
                        onClick={onClose}
                        aria-label="Close history"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="px-5 pt-4">
                    <button
                        onClick={onNewSession}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-black py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800"
                    >
                        <Plus size={14} /> New conversation
                    </button>

                    <div className="relative mt-3">
                        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                        <input
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search past conversations…"
                            className="w-full rounded-xl bg-[#F2F1EC] py-2.5 pl-9 pr-3 text-[13px] text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/30"
                        />
                    </div>
                </div>

                <div className="mt-2 flex-1 overflow-y-auto px-3 pb-4">
                    {isSearching ? (
                        searching ? (
                            <div className="flex justify-center py-8 text-neutral-400">
                                <Loader2 size={18} className="animate-spin" />
                            </div>
                        ) : searchResults.length === 0 ? (
                            <p className="px-2 py-6 text-center text-[12.5px] text-neutral-400">
                                No messages match "{searchQuery}".
                            </p>
                        ) : (
                            <ul className="space-y-1">
                                {searchResults.map((r, i) => (
                                    <li key={`${r.session_id}-${i}`}>
                                        <button
                                            onClick={() => onSelectSearchResult(r.session_id)}
                                            className="flex w-full flex-col items-start gap-0.5 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#F2F1EC]"
                                        >
                                            <span className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                                                <MessageSquare size={11} />
                                                {r.sender === "user" ? "You" : "Assistant"} · {formatSessionTime(r.created_at)}
                                            </span>
                                            <span className="line-clamp-2 text-[13px] text-neutral-700">
                                                {r.snippet}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )
                    ) : loadingSessions ? (
                        <div className="flex justify-center py-8 text-neutral-400">
                            <Loader2 size={18} className="animate-spin" />
                        </div>
                    ) : sessions.length === 0 ? (
                        <p className="px-2 py-6 text-center text-[12.5px] text-neutral-400">
                            No past conversations yet.
                        </p>
                    ) : (
                        <ul className="space-y-1">
                            {sessions.map((s) => (
                                <li key={s.session_id}>
                                    <button
                                        onClick={() => onSelectSession(s.session_id)}
                                        className={`flex w-full flex-col items-start gap-0.5 rounded-xl px-3 py-2.5 text-left transition-colors ${s.session_id === activeSessionId
                                            ? "bg-[#F2F1EC]"
                                            : "hover:bg-[#F2F1EC]/60"
                                            }`}
                                    >
                                        <span className="flex w-full items-center justify-between gap-2">
                                            <span className="truncate text-[13px] font-medium text-black">
                                                {s.title}
                                            </span>
                                            <span className="shrink-0 text-[10.5px] text-neutral-400">
                                                {formatSessionTime(s.started_at)}
                                            </span>
                                        </span>
                                        {s.preview && (
                                            <span className="line-clamp-1 text-[12px] text-neutral-500">
                                                {s.preview}
                                            </span>
                                        )}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
