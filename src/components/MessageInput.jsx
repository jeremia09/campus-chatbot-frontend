import React, { useState, useRef, useEffect } from "react";
import { Send, Mic } from "lucide-react";

export default function MessageInput({
    onSendMessage,
    onActivity,
    // Voice integration props (optional — gracefully absent when voice is off)
    voiceTranscript = "",   // live interim transcript from useVoiceChat
    onVoiceSend,            // () => void — immediate manual send
    onVoiceEdit,            // () => void — called when user manually edits while voice is on
    isListening = false,    // whether the mic is actively capturing
}) {
    const [input, setInput] = useState("");
    const textareaRef = useRef(null);

    // Mirror the live voice transcript into the textarea while it's coming in.
    // If the user starts typing manually we don't overwrite their edits.
    const voiceActiveRef = useRef(false);
    useEffect(() => {
        if (isListening && voiceTranscript) {
            voiceActiveRef.current = true;
            setInput(voiceTranscript);
        } else if (!isListening && voiceActiveRef.current) {
            // Recognition ended (sent automatically) — clear the mirrored text.
            voiceActiveRef.current = false;
            setInput("");
        }
    }, [voiceTranscript, isListening]);

    // Auto-resize textarea
    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
    }, [input]);

    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        // If mic is active and there's voice content, use the voice send path
        // so the hook clears its internal state properly.
        if (isListening && voiceTranscript && onVoiceSend) {
            onVoiceSend();
            setInput("");
            return;
        }
        if (!input.trim()) return;
        onSendMessage(input.trim());
        setInput("");
    };

    const handleChange = (e) => {
        setInput(e.target.value);
        onActivity();
        // User typed manually while voice was mirroring — notify hook to clear.
        if (voiceActiveRef.current && onVoiceEdit) {
            voiceActiveRef.current = false;
            onVoiceEdit();
        }
    };

    // Whether there's anything ready to send (typed or spoken)
    const hasContent = isListening ? !!voiceTranscript : !!input.trim();

    return (
        <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 rounded-b-3xl border-t border-black/5 px-5 py-4"
        >
            <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={handleChange}
                onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit();
                    }
                }}
                placeholder={isListening ? "Listening… speak now" : "Type your question about the university…"}
                className={`max-h-[120px] flex-1 resize-none overflow-y-auto rounded-3xl px-[22px] py-3 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/30 transition-colors ${
                    isListening
                        ? "bg-blue-50 placeholder:text-blue-400 focus:ring-blue-400/40"
                        : "bg-[#F2F1EC]"
                }`}
            />

            {/* If listening via mic, show a mic-send button; otherwise the normal send button */}
            {isListening ? (
                <button
                    type="submit"
                    aria-label="Send voice message"
                    disabled={!hasContent}
                    title={hasContent ? "Send voice message" : "Say something first…"}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                        hasContent
                            ? "bg-blue-600 text-white shadow-[0_0_0_4px_rgba(96,165,250,0.25)] hover:bg-blue-700 scale-105"
                            : "bg-neutral-200 text-neutral-400 cursor-not-allowed"
                    }`}
                >
                    <Send size={16} />
                </button>
            ) : (
                <button
                    type="submit"
                    aria-label="Send message"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black text-white transition-colors hover:bg-neutral-800"
                >
                    <Send size={16} />
                </button>
            )}
        </form>
    );
}
