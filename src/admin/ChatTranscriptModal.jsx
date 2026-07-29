import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { API_BASE_URL, adminAuthHeaders } from "../utils/constants";

export default function ChatTranscriptModal({ token, sessionId, onClose }) {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        async function load() {
            setLoading(true);
            try {
                const res = await fetch(`${API_BASE_URL}/admin/chat-sessions/${sessionId}/messages`, { headers: adminAuthHeaders(token) });
                const data = await res.json();
                if (!cancelled) setMessages(data.messages || []);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        load();
        return () => { cancelled = true; };
    }, [sessionId]);

    return (
        <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-[2px]">
            <div className="modal-card max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl">
                <div className="mb-3 flex items-start justify-between">
                    <h2 className="text-[18px] font-semibold text-black font-display">
                        Session #{sessionId} transcript
                    </h2>
                    <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-black">
                        <X size={16} />
                    </button>
                </div>
                {loading ? (
                    <div className="flex justify-center py-10 text-neutral-400"><Loader2 size={20} className="animate-spin" /></div>
                ) : (
                    <div className="space-y-2">
                        {messages.map((m, i) => (
                            <div key={i} className={`rounded-xl px-3 py-2 text-[12.5px] ${m.sender === "user" ? "bg-black text-white" :
                                m.sender === "tool" ? "bg-violet-50 text-violet-900 ring-1 ring-violet-200" :
                                    "bg-[#F2F1EC] text-black"
                                }`}>
                                <p className="mb-0.5 text-[10.5px] uppercase tracking-wide opacity-60">
                                    {m.sender}{m.tool_name ? ` · ${m.tool_name}` : ""} · {m.created_at}
                                </p>
                                <p className="whitespace-pre-wrap break-words">{m.content}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
