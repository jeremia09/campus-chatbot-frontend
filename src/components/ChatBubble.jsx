import React from "react";
import ReactMarkdown from "react-markdown";
import SourceLinks from "./SourceLinks";
import RatingWidget from "./RatingWidget";

export default function ChatBubble({ role, text, sources, time, messageId, feedbackRequested, rated, onRate }) {
    const isUser = role === "user";

    return (
        <div className={`message-in flex flex-col ${isUser ? "items-end" : "items-start"}`}>
            <div
                className={`max-w-[88%] rounded-2xl px-[22px] py-3.5 text-[15px] leading-relaxed ${isUser
                    ? "bg-black text-white rounded-br-sm"
                    : "bg-white text-[#1F2937] shadow-sm ring-1 ring-black/5 rounded-bl-sm"
                    }`}
            >
                <div className="prose-chat">
                    <ReactMarkdown>{text}</ReactMarkdown>
                </div>
                {!isUser && <SourceLinks sources={sources} />}
            </div>
            {time && (
                <span className="mt-1 px-1 text-[10.5px] text-neutral-400">{time}</span>
            )}
            {!isUser && messageId && (
                <RatingWidget
                    type={feedbackRequested ? "stars" : "thumbs"}
                    messageId={messageId}
                    rated={rated}
                    onRate={onRate}
                />
            )}
        </div>
    );
}
