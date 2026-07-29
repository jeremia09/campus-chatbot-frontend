import React, { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import { QUICK_ACTIONS } from "../utils/constants";
import AccountMenu from "./AccountMenu";
import ChatBubble from "./ChatBubble";
import TypingIndicator from "./TypingIndicator";
import MessageInput from "./MessageInput";

export default function ChatWindow({
    messages,
    isTyping,
    session,
    onQuickAction,
    onOpenHistory,
    onOpenProfile,
    onOpenChangePassword,
    onLogout,
    onSendMessage,
    onRateMessage,
    onActivity,
    // Voice props forwarded to MessageInput
    voiceTranscript,
    onVoiceSend,
    onVoiceEdit,
    isListening,
}) {
    const scrollRef = useRef(null);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, [messages, isTyping]);

    return (
        <div className="flex h-[760px] flex-col rounded-3xl bg-white shadow-xl ring-1 ring-black/5 lg:h-[calc(100vh-96px)]">
            {/* Header */}
            <div className="flex items-center justify-between gap-3 rounded-t-3xl border-b border-black/5 bg-white px-7 py-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black">
                        <Sparkles size={18} className="text-white" />
                    </div>
                    <div>
                        <h1
                            className="text-[18px] font-semibold text-black"
                            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                        >
                            Ask the Assistant
                        </h1>
                        <p className="text-[12.5px] text-neutral-500">
                            Admissions, fees, programmes, and campus life
                        </p>
                    </div>
                </div>

                {session && (
                    <AccountMenu
                        name={session.name}
                        studentId={session.studentId}
                        onOpenHistory={onOpenHistory}
                        onOpenProfile={onOpenProfile}
                        onOpenChangePassword={onOpenChangePassword}
                        onLogout={onLogout}
                    />
                )}
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-3.5 overflow-y-auto px-7 py-6">
                {messages.map((m) => (
                    <ChatBubble
                        key={m.id}
                        role={m.role}
                        text={m.text}
                        sources={m.sources}
                        time={m.time}
                        messageId={m.messageId}
                        feedbackRequested={m.feedbackRequested}
                        rated={m.rated}
                        onRate={onRateMessage}
                    />
                ))}
                {isTyping && <TypingIndicator />}
            </div>

            {/* Quick actions */}
            <div className="flex flex-wrap gap-2 border-t border-black/5 px-7 py-4">
                {QUICK_ACTIONS.filter((a) => a.id !== "login" || !session).map((action) => {
                    const Icon = action.icon;
                    return (
                        <button
                            key={action.id}
                            onClick={() => onQuickAction(action)}
                            className="flex items-center gap-1.5 rounded-full bg-black px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800"
                        >
                            <Icon size={14} className="text-white" />
                            {action.label}
                        </button>
                    );
                })}
            </div>

            {/* Message input */}
            <MessageInput
                onSendMessage={onSendMessage}
                onActivity={onActivity}
                voiceTranscript={voiceTranscript}
                onVoiceSend={onVoiceSend}
                onVoiceEdit={onVoiceEdit}
                isListening={isListening}
            />
        </div>
    );
}
