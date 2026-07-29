import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, Search, AlertTriangle, ChevronLeft, ChevronRight, ArrowUp, ArrowDown } from "lucide-react";
import { API_BASE_URL, adminAuthHeaders } from "../utils/constants";
import ChatTranscriptModal from "./ChatTranscriptModal";

const PAGE_SIZE = 20;

function FilterChip({ active, label, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`rounded-full px-3 py-1.5 text-[12px] font-medium ring-1 transition-colors ${active
                ? "bg-black text-white ring-black"
                : "bg-white text-neutral-600 ring-black/10 hover:bg-[#F2F1EC]"
                }`}
        >
            {label}
        </button>
    );
}

export default function AdminSessionsTab({ token }) {
    const [searchParams, setSearchParams] = useSearchParams();

    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSessionId, setSelectedSessionId] = useState(null);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    // Sync search searchParams to helper local states/variables
    const query = searchParams.get("q") || "";
    const unresolvedOnly = searchParams.get("unresolved") === "true";
    const guestOnly = searchParams.get("guest") === "true";
    const startDate = searchParams.get("start_date") || "";
    const endDate = searchParams.get("end_date") || "";
    const sortOrder = searchParams.get("sort") === "asc" ? "asc" : "desc";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

    const updateFilters = (updates) => {
        setSearchParams((prev) => {
            const nextParams = new URLSearchParams(prev);
            Object.entries(updates).forEach(([key, val]) => {
                if (val === undefined || val === null || val === "" || val === false) {
                    nextParams.delete(key);
                } else {
                    nextParams.set(key, String(val));
                }
            });
            // If the update does not specify a page, reset to page 1 automatically
            if (!updates.hasOwnProperty("page")) {
                nextParams.delete("page");
            }
            return nextParams;
        });
    };

    useEffect(() => {
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                if (query.trim()) params.set("q", query.trim());
                if (unresolvedOnly) params.set("unresolved", "true");
                if (guestOnly) params.set("guest", "true");
                if (startDate) params.set("start_date", startDate);
                if (endDate) params.set("end_date", endDate);
                params.set("sort", sortOrder);
                params.set("page", String(page));
                params.set("page_size", String(PAGE_SIZE));

                const url = `${API_BASE_URL}/admin/chat-sessions?${params.toString()}`;
                const res = await fetch(url, { headers: adminAuthHeaders(token), signal: controller.signal });
                const data = await res.json();
                setSessions(data.sessions || []);
                setTotalPages(data.total_pages || 1);
                setTotal(data.total || 0);
            } catch (err) {
                if (err.name !== "AbortError") console.error("Failed to load chat sessions:", err);
            } finally {
                setLoading(false);
            }
        }, 350);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query, unresolvedOnly, guestOnly, startDate, endDate, sortOrder, page, token]);

    const hasActiveFilters = query.trim() || unresolvedOnly || guestOnly || startDate || endDate;

    return (
        <div className="space-y-3">
            <div className="relative">
                <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                    value={query}
                    onChange={(e) => updateFilters({ q: e.target.value })}
                    placeholder="Search by student name, ID, or message content…"
                    className="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-[13px] shadow-sm ring-1 ring-black/5 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/20"
                />
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <FilterChip
                    active={unresolvedOnly}
                    label="Unresolved only"
                    onClick={() => updateFilters({ unresolved: !unresolvedOnly })}
                />
                <FilterChip
                    active={guestOnly}
                    label="Guest sessions only"
                    onClick={() => updateFilters({ guest: !guestOnly })}
                />

                <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-black/10">
                    <span className="text-[12px] text-neutral-500">From</span>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => updateFilters({ start_date: e.target.value })}
                        className="bg-transparent text-[12px] text-neutral-700 focus:outline-none"
                    />
                    <span className="text-[12px] text-neutral-500">to</span>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => updateFilters({ end_date: e.target.value })}
                        className="bg-transparent text-[12px] text-neutral-700 focus:outline-none"
                    />
                </div>

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={() => {
                            updateFilters({
                                q: "",
                                unresolved: false,
                                guest: false,
                                start_date: "",
                                end_date: ""
                            });
                        }}
                        className="text-[12px] font-medium text-neutral-400 hover:text-neutral-600"
                    >
                        Clear filters
                    </button>
                )}
            </div>

            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                {loading ? (
                    <div className="flex justify-center py-10 text-neutral-400"><Loader2 size={20} className="animate-spin" /></div>
                ) : sessions.length === 0 ? (
                    <p className="py-10 text-center text-[13px] text-neutral-400">
                        {hasActiveFilters ? "No chat sessions match these filters." : "No chat sessions yet."}
                    </p>
                ) : (
                    <table className="w-full text-[12.5px]">
                        <thead><tr className="border-b border-black/5 text-left text-neutral-500">
                            <th className="px-4 py-2.5 font-medium">Student</th>
                            <th className="px-4 py-2.5 font-medium">Preview</th>
                            <th className="px-4 py-2.5 font-medium">
                                <button
                                    type="button"
                                    onClick={() => updateFilters({ sort: sortOrder === "desc" ? "asc" : "desc" })}
                                    className="flex items-center gap-1 font-medium text-neutral-500 hover:text-neutral-800"
                                    title={sortOrder === "desc" ? "Newest first" : "Oldest first"}
                                >
                                    Started
                                    {sortOrder === "desc" ? <ArrowDown size={11} /> : <ArrowUp size={11} />}
                                </button>
                            </th>
                        </tr></thead>
                        <tbody>{sessions.map((s, i) => (
                            <tr
                                key={s.session_id}
                                onClick={() => setSelectedSessionId(s.session_id)}
                                title={s.preview}
                                className={`cursor-pointer border-b border-black/5 transition-colors last:border-0 hover:bg-[#F2F1EC] ${i % 2 === 1 ? "bg-[#FBFAF7]" : "bg-white"
                                    }`}
                            >
                                <td className="px-4 py-2.5 font-medium text-black">
                                    <div className="flex items-center gap-1.5">
                                        {s.unresolved && (
                                            <span
                                                title="This conversation contains a reply the AI couldn't resolve"
                                                className="flex items-center gap-1 rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-medium text-red-600 ring-1 ring-red-200"
                                            >
                                                <AlertTriangle size={10} />
                                                Unresolved
                                            </span>
                                        )}
                                        {s.student_name || "Anonymous"}
                                    </div>
                                </td>
                                <td className="max-w-xs truncate px-4 py-2.5 text-neutral-600">{s.preview}</td>
                                <td className="px-4 py-2.5 text-neutral-500">{s.started_at}</td>
                            </tr>
                        ))}</tbody>
                    </table>
                )}
            </div>

            {!loading && total > 0 && (
                <div className="flex items-center justify-between px-1 text-[12px] text-neutral-500">
                    <span>
                        {total} session{total === 1 ? "" : "s"} · page {page} of {totalPages}
                    </span>
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => updateFilters({ page: Math.max(1, page - 1) })}
                            className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-black/10 disabled:cursor-not-allowed disabled:opacity-40 hover:enabled:bg-[#F2F1EC]"
                        >
                            <ChevronLeft size={13} /> Prev
                        </button>
                        <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => updateFilters({ page: Math.min(totalPages, page + 1) })}
                            className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-black/10 disabled:cursor-not-allowed disabled:opacity-40 hover:enabled:bg-[#F2F1EC]"
                        >
                            Next <ChevronRight size={13} />
                        </button>
                    </div>
                </div>
            )}

            {selectedSessionId && (
                <ChatTranscriptModal token={token} sessionId={selectedSessionId} onClose={() => setSelectedSessionId(null)} />
            )}
        </div>
    );
}