import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, MapPin, Volume2, VolumeX, CheckCircle2, Sparkles } from "lucide-react";
import {
    MASCOT_FRAMES, MOUTH_FLAP_INTERVAL_MS,
    BLINK_INTERVAL_MIN_MS, BLINK_INTERVAL_MAX_MS, BLINK_DURATION_MS,
    SUCCESS_DISPLAY_MS,
} from "../utils/mascot";

const STATE_COPY = {
    idle: "Ready when you are",
    listening: "Listening…",
    thinking: "Thinking…",
    speaking: "Speaking…",
    confused: "Hmm, one moment…",
    away: "Still here, just resting…",
};

export default function AvatarPanel({
    state, micOn, onToggleMic, voiceSupported, interimTranscript,
    readAloudEnabled, onToggleReadAloud, autosendProgress, wordBoundaryTick,
    profile, session, justLoggedIn, farewellActive, backendStatus,
}) {
    const isOffline = backendStatus === "offline";
    const showNoMic = !voiceSupported && state === "idle";

    const [flashActive, setFlashActive] = useState(false);
    useEffect(() => {
        if (!justLoggedIn) return undefined;
        setFlashActive(true);
        const timer = setTimeout(() => setFlashActive(false), SUCCESS_DISPLAY_MS);
        return () => clearTimeout(timer);
    }, [justLoggedIn]);

    const [mouthOpen, setMouthOpen] = useState(false);
    const lastFlipAtRef = useRef(0);

    useEffect(() => {
        if (state !== "speaking") {
            setMouthOpen(false);
            return undefined;
        }
        lastFlipAtRef.current = Date.now();
        setMouthOpen((prev) => !prev);
    }, [wordBoundaryTick]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (state !== "speaking") {
            return undefined;
        }
        const timer = setInterval(() => {
            if (Date.now() - lastFlipAtRef.current >= MOUTH_FLAP_INTERVAL_MS) {
                lastFlipAtRef.current = Date.now();
                setMouthOpen((prev) => !prev);
            }
        }, MOUTH_FLAP_INTERVAL_MS);
        return () => clearInterval(timer);
    }, [state]);

    const [blinking, setBlinking] = useState(false);
    useEffect(() => {
        if (state !== "idle") {
            setBlinking(false);
            return undefined;
        }
        let blinkTimeout;
        let closeTimeout;
        function scheduleNextBlink() {
            const delay = BLINK_INTERVAL_MIN_MS
                + Math.random() * (BLINK_INTERVAL_MAX_MS - BLINK_INTERVAL_MIN_MS);
            blinkTimeout = setTimeout(() => {
                setBlinking(true);
                closeTimeout = setTimeout(() => {
                    setBlinking(false);
                    scheduleNextBlink();
                }, BLINK_DURATION_MS);
            }, delay);
        }
        scheduleNextBlink();
        return () => {
            clearTimeout(blinkTimeout);
            clearTimeout(closeTimeout);
        };
    }, [state]);

    const prevStateRef = useRef(state);
    const [bounceActive, setBounceActive] = useState(false);
    const [clickBounceActive, setClickBounceActive] = useState(false);

    const handleMascotClick = () => {
        if (clickBounceActive) return;
        setClickBounceActive(true);
        setTimeout(() => setClickBounceActive(false), 400);
    };

    useEffect(() => {
        const prev = prevStateRef.current;
        prevStateRef.current = state;
        if (state !== prev) {
            setBounceActive(true);
            const timer = setTimeout(() => setBounceActive(false), 400);
            return () => clearTimeout(timer);
        }
        return undefined;
    }, [state]);

    const containerRef = useRef(null);
    const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });

    useEffect(() => {
        function handleMouseMove(e) {
            if (!containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            let x = (e.clientX - centerX) / (window.innerWidth / 2);
            let y = (e.clientY - centerY) / (window.innerHeight / 2);
            x = Math.max(-1, Math.min(1, x));
            y = Math.max(-1, Math.min(1, y));
            setMouseTilt({ x, y });
        }
        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    // Drag-to-tilt: user can grab the avatar and pull it in any direction
    // for a 3D rotation effect. Released → springs back to zero.
    const [dragTilt, setDragTilt] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStartRef = useRef(null);  // { x, y } screen coords at pointerdown
    const dragTiltRef = useRef({ x: 0, y: 0 }); // live copy to avoid stale closure
    const springFrameRef = useRef(null);

    // Spring the drag offset back to 0,0 after release.
    const startSpringBack = () => {
        if (springFrameRef.current) cancelAnimationFrame(springFrameRef.current);
        const tick = () => {
            const cur = dragTiltRef.current;
            const nx = cur.x * 0.82;
            const ny = cur.y * 0.82;
            if (Math.abs(nx) < 0.005 && Math.abs(ny) < 0.005) {
                dragTiltRef.current = { x: 0, y: 0 };
                setDragTilt({ x: 0, y: 0 });
                return;
            }
            dragTiltRef.current = { x: nx, y: ny };
            setDragTilt({ x: nx, y: ny });
            springFrameRef.current = requestAnimationFrame(tick);
        };
        springFrameRef.current = requestAnimationFrame(tick);
    };

    const handlePointerDown = (e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsDragging(true);
        if (springFrameRef.current) cancelAnimationFrame(springFrameRef.current);
        dragStartRef.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e) => {
        if (!isDragging || !dragStartRef.current) return;
        // Map drag delta to a [-1, 1] tilt range over ~150px of movement.
        const DRAG_SENSITIVITY = 150;
        const dx = (e.clientX - dragStartRef.current.x) / DRAG_SENSITIVITY;
        const dy = (e.clientY - dragStartRef.current.y) / DRAG_SENSITIVITY;
        const nx = Math.max(-1.2, Math.min(1.2, dx));
        const ny = Math.max(-1.2, Math.min(1.2, dy));
        dragTiltRef.current = { x: nx, y: ny };
        setDragTilt({ x: nx, y: ny });
    };

    const handlePointerUp = () => {
        setIsDragging(false);
        dragStartRef.current = null;
        startSpringBack();
    };

    useEffect(() => () => {
        if (springFrameRef.current) cancelAnimationFrame(springFrameRef.current);
    }, []);

    const showProfileCard = state === "idle" && session && profile && !flashActive && !farewellActive;
    const isFullyPaid = showProfileCard && Number(profile.balance) <= 0;

    let mascotSrc = MASCOT_FRAMES.idle;
    if (farewellActive) {
        mascotSrc = MASCOT_FRAMES.goodbye;
    } else if (flashActive) {
        mascotSrc = MASCOT_FRAMES.success;
    } else if (state === "thinking") {
        mascotSrc = MASCOT_FRAMES.thinking;
    } else if (state === "confused") {
        mascotSrc = MASCOT_FRAMES.confused;
    } else if (state === "listening") {
        mascotSrc = MASCOT_FRAMES.listening;
    } else if (state === "speaking") {
        mascotSrc = mouthOpen ? MASCOT_FRAMES.talkingOpen : MASCOT_FRAMES.talkingClosed;
    } else if (state === "away") {
        mascotSrc = MASCOT_FRAMES.sleepy;
    } else if (showNoMic) {
        mascotSrc = MASCOT_FRAMES.noMic;
    } else {
        mascotSrc = blinking ? MASCOT_FRAMES.blink : MASCOT_FRAMES.idle;
    }

    const glowColor = farewellActive
        ? "rgba(148, 163, 184, 0.4)"
        : flashActive
            ? "rgba(52, 211, 153, 0.5)"
            : state === "thinking"
                ? "rgba(96, 165, 250, 0.4)"
                : state === "listening"
                    ? "rgba(96, 165, 250, 0.45)"
                    : state === "speaking"
                        ? "rgba(52, 211, 153, 0.45)"
                        : state === "confused"
                            ? "rgba(251, 191, 36, 0.4)"
                            : "rgba(251, 191, 36, 0.20)";
    const glowPulseClass = state === "speaking"
        ? "avatar-glow-pulse-fast"
        : state === "listening"
            ? "avatar-glow-jitter"
            : state === "thinking"
                ? "avatar-glow-pulse-slow"
                : "";

    const captionText = farewellActive
        ? "See you soon!"
        : isOffline
            ? "Can't reach the server"
            : flashActive
                ? "Signed in"
                : STATE_COPY[state];

    return (
        <div className="flex h-full flex-col items-center justify-between rounded-3xl bg-black px-8 py-10 text-white">
            <div className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/90">
                    University Assistant
                </span>
                <span className="flex items-center gap-1.5 text-sm text-white/50">
                    <span
                        className={`h-1.5 w-1.5 rounded-full ${isOffline && !farewellActive ? "bg-red-400" : "bg-white/70"
                            } ${farewellActive || isOffline || state === "listening" || state === "speaking" || state === "thinking" || state === "confused"
                                ? "animate-pulse" : ""
                            }`}
                    />
                    {captionText}
                </span>
                {(state === "listening" || state === "speaking") && (
                    <div className="visualizer-container">
                        <div className="visualizer-bar" style={{ animationDelay: "0.1s", animationDuration: "0.5s" }} />
                        <div className="visualizer-bar" style={{ animationDelay: "0.25s", animationDuration: "0.7s" }} />
                        <div className="visualizer-bar" style={{ animationDelay: "0.0s", animationDuration: "0.6s" }} />
                        <div className="visualizer-bar" style={{ animationDelay: "0.4s", animationDuration: "0.8s" }} />
                        <div className="visualizer-bar" style={{ animationDelay: "0.15s", animationDuration: "0.55s" }} />
                    </div>
                )}
            </div>

            <div className="flex min-h-[19.5rem] w-full flex-col items-center justify-center">
                {showProfileCard ? (
                    <div key="profile-card" className="avatar-swap-enter flex w-full max-w-[240px] flex-col items-center gap-3">
                        <div className="flex flex-col items-center gap-1 text-center">
                            <span className="text-[17px] font-medium uppercase tracking-[0.16em] text-white/35">
                                Welcome back,
                            </span>
                            <span
                                className="text-[15px] font-semibold text-white font-display"
                            >
                                {profile.name.split(" ")[0]}
                            </span>
                        </div>

                        <div className="w-full rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                            <p
                                className="text-[13px] font-semibold text-white font-display"
                            >
                                {profile.name}
                            </p>
                            <p className="text-[11px] text-white/40">{profile.student_id}</p>
                            <div className="mt-3 space-y-2 text-[12px]">
                                <div className="flex items-center justify-between">
                                    <span className="text-white/50">Programme</span>
                                    <span className="max-w-[140px] truncate text-right text-white/90">{profile.programme}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-white/50">CGPA</span>
                                    <span className="text-white/90">{profile.cgpa}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-white/50">Semester</span>
                                    <span className="text-white/90">{profile.current_semester}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-white/50">Balance</span>
                                    {isFullyPaid ? (
                                        <span className="flex items-center gap-1 text-emerald-400">
                                            <CheckCircle2 size={12} />
                                            Fully paid
                                        </span>
                                    ) : (
                                        <span className="text-white/90">RM{Number(profile.balance).toLocaleString()}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div
                        key="mascot"
                        className="avatar-swap-enter group relative flex h-72 w-72 items-center justify-center"
                        style={{ "--avatar-glow": glowColor }}
                    >
                        {state === "idle" && !flashActive && !farewellActive && !showNoMic && (
                            <div className="pointer-events-none absolute -top-3 left-1/2 z-20 flex -translate-x-1/2 -translate-y-full items-center gap-2 whitespace-nowrap rounded-full bg-neutral-900 px-4 py-2 opacity-0 shadow-lg ring-1 ring-white/10 transition-all duration-200 ease-out group-hover:-top-4 group-hover:opacity-100">
                                <Sparkles size={13} className="shrink-0 text-orange-400" />
                                <span className="text-[12.5px] italic text-white/90">
                                    Hi, I&apos;m BB! How can I help?
                                </span>
                                <span className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-neutral-900" />
                            </div>
                        )}
                        <div className={`avatar-ambient-glow ${glowPulseClass}`} />
                        <div className="avatar-ground-shadow" />
                        <div
                            ref={containerRef}
                            onClick={handleMascotClick}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerCancel={handlePointerUp}
                            className={`relative z-10 flex h-64 w-64 items-center justify-center ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
                            style={{
                                // Blend mouse-follow ambient tilt + active drag tilt.
                                // During drag the transition is instant for snap response;
                                // on release the spring animation handles the easing.
                                transform: `perspective(1000px) rotateX(${(-mouseTilt.y * 15) + (-dragTilt.y * 20)}deg) rotateY(${(mouseTilt.x * 15) + (dragTilt.x * 20)}deg) translateZ(10px)`,
                                transition: isDragging ? "transform 0.05s ease-out" : "transform 0.15s ease-out",
                                userSelect: "none",
                            }}
                        >
                            <div className={`relative flex h-full w-full items-center justify-center ${state === "idle" && !flashActive && !farewellActive ? "avatar-mascot-sway" : ""}`}>
                                <div
                                    className={`relative flex h-full w-full items-center justify-center transition-opacity duration-700 ${state === "idle" && !flashActive && !farewellActive ? "avatar-orb-idle" : ""
                                        } ${state === "away" ? "avatar-away-breathe opacity-70" : ""
                                        } ${flashActive ? "avatar-mascot-flash-ring" : ""} ${farewellActive ? "avatar-farewell-glow" : ""
                                        } ${bounceActive ? "avatar-reaction-bounce" : ""} ${clickBounceActive ? "avatar-click-bounce" : ""} ${isOffline && !farewellActive ? "grayscale" : ""
                                        }`}
                                >
                                    {Object.values(MASCOT_FRAMES).map((src) => {
                                        const isActive = src === mascotSrc;
                                        return (
                                            <img
                                                key={src}
                                                src={src}
                                                alt=""
                                                draggable={false}
                                                className={`absolute inset-0 h-full w-full select-none object-contain transition-opacity duration-150 ${isActive ? "opacity-100" : "opacity-0"}`}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                    </div>
                )}
            </div>

            {state === "listening" && (
                <div className="flex min-h-[48px] max-w-[220px] flex-col items-center gap-2 px-2 text-center">
                    <span className="text-[12.5px] text-white/70">
                        {interimTranscript || "Say something…"}
                    </span>
                    {interimTranscript && (
                        <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/15">
                            <div
                                className="h-full rounded-full bg-white/70"
                                style={{
                                    width: `${autosendProgress}%`,
                                    transition: "width 100ms linear",
                                }}
                            />
                        </div>
                    )}
                </div>
            )}

            <div className="flex w-full max-w-[240px] flex-col items-center gap-3 rounded-2xl bg-white/[0.04] px-4 py-4 ring-1 ring-white/10">
                <div className="flex items-center gap-2 rounded-full bg-white/10 p-1.5">
                    <button
                        onClick={onToggleMic}
                        disabled={!voiceSupported}
                        aria-pressed={micOn}
                        title={
                            !voiceSupported
                                ? "Voice isn't supported in this browser"
                                : micOn
                                    ? "Turn off voice mode (stops listening and reading replies)"
                                    : "Turn on voice mode (listen + read replies aloud)"
                        }
                        className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${!voiceSupported
                            ? "cursor-not-allowed text-white/25"
                            : micOn
                                ? "bg-white text-black shadow-[0_0_0_4px_rgba(255,255,255,0.08)]"
                                : "text-white hover:bg-white/15"
                            }`}
                    >
                        {micOn ? <Mic size={19} /> : <MicOff size={19} />}
                    </button>

                    <div className="h-7 w-px bg-white/15" />

                    <button
                        onClick={onToggleReadAloud}
                        disabled={!voiceSupported}
                        aria-pressed={readAloudEnabled}
                        title={
                            !voiceSupported
                                ? "Voice isn't supported in this browser"
                                : readAloudEnabled
                                    ? "Mute spoken replies"
                                    : "Read replies aloud"
                        }
                        className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${!voiceSupported
                            ? "cursor-not-allowed text-white/25"
                            : readAloudEnabled
                                ? "bg-white text-black shadow-[0_0_0_4px_rgba(255,255,255,0.08)]"
                                : "text-white hover:bg-white/15"
                            }`}
                    >
                        {readAloudEnabled ? <Volume2 size={19} /> : <VolumeX size={19} />}
                    </button>
                </div>
                <div className="flex flex-col items-center gap-1">
                    <span className="text-[10.5px] text-white/40">
                        {!voiceSupported
                            ? "Voice not supported here"
                            : `Mic ${micOn ? "on" : "off"} · Read-aloud ${readAloudEnabled ? "on" : "off"}`}
                    </span>
                    <span className="flex items-center gap-1 text-[10.5px] text-white/25">
                        <MapPin size={10} /> Kuala Lumpur Campus
                    </span>
                </div>
            </div>
        </div>
    );
}