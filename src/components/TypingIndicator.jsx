

export default function TypingIndicator() {
    return (
        <div className="flex justify-start">
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm ring-1 ring-black/5">
                {[0, 1, 2].map((i) => (
                    <span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-neutral-400"
                        style={{ animation: `typingDot 1s ease-in-out ${i * 0.15}s infinite` }}
                    />
                ))}
            </div>
        </div>
    );
}
