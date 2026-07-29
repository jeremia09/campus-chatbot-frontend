import { useState } from "react";
import { ThumbsUp, ThumbsDown, Star, Send, X } from "lucide-react";

/**
 * Tap-to-rate widget shown under assistant messages.
 * - type="stars": shown when the assistant's message explicitly asked the
 *   student to rate/give feedback on something (backend flags this via
 *   `feedback_requested`).
 * - type="thumbs": shown under every other assistant reply as a quick,
 *   low-friction reaction.
 * Tapping a value reveals an optional one-line comment box before sending;
 * the student can also just hit "Skip" to submit with no comment.
 */
export default function RatingWidget({ type, messageId, rated, onRate }) {
    const [selected, setSelected] = useState(null);
    const [comment, setComment] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [hoverStar, setHoverStar] = useState(0);

    if (!messageId || !onRate) return null;

    if (rated || submitted) {
        return (
            <p className="mt-1.5 px-1 text-[11px] text-neutral-400">Thanks for your feedback!</p>
        );
    }

    function handlePick(value) {
        setSelected(value);
    }

    function submit(withComment) {
        onRate(messageId, type, selected, withComment ? comment.trim() : "");
        setSubmitted(true);
    }

    function skip() {
        onRate(messageId, type, selected, "");
        setSubmitted(true);
    }

    return (
        <div className="mt-1.5 px-1">
            {selected === null ? (
                type === "stars" ? (
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                            <button
                                key={n}
                                onClick={() => handlePick(n)}
                                onMouseEnter={() => setHoverStar(n)}
                                onMouseLeave={() => setHoverStar(0)}
                                aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
                                className="text-neutral-300 transition-colors hover:text-amber-400"
                            >
                                <Star
                                    size={16}
                                    className={n <= hoverStar ? "text-amber-400" : ""}
                                    fill={n <= hoverStar ? "currentColor" : "none"}
                                />
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handlePick("up")}
                            aria-label="Thumbs up"
                            className="rounded-full p-1 text-neutral-300 transition-colors hover:bg-neutral-100 hover:text-green-600"
                        >
                            <ThumbsUp size={14} />
                        </button>
                        <button
                            onClick={() => handlePick("down")}
                            aria-label="Thumbs down"
                            className="rounded-full p-1 text-neutral-300 transition-colors hover:bg-neutral-100 hover:text-red-500"
                        >
                            <ThumbsDown size={14} />
                        </button>
                    </div>
                )
            ) : (
                <div className="flex items-center gap-1.5">
                    <input
                        autoFocus
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && submit(true)}
                        placeholder="Want to add anything? (optional)"
                        className="w-56 rounded-full border border-black/10 bg-white px-3 py-1 text-[11.5px] text-neutral-700 outline-none focus:border-black/25"
                    />
                    <button
                        onClick={() => submit(true)}
                        aria-label="Send comment"
                        className="rounded-full bg-black p-1.5 text-white hover:bg-neutral-800"
                    >
                        <Send size={12} />
                    </button>
                    <button
                        onClick={skip}
                        aria-label="Skip comment"
                        className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100"
                    >
                        <X size={12} />
                    </button>
                </div>
            )}
        </div>
    );
}
