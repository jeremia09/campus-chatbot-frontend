import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { API_BASE_URL, markdownStyles } from "./utils/constants";
import { nowTime, formatSessionTime } from "./utils/time";
import { CONFUSED_DISPLAY_MS, AWAY_TIMEOUT_MS, AWAY_CHECK_INTERVAL_MS } from "./utils/mascot";
import useVoiceChat from "./hooks/useVoiceChat";

import TopBar from "./components/TopBar";
import AvatarPanel from "./components/AvatarPanel";
import LoginModal from "./components/LoginModal";
import HistorySidebar from "./components/HistorySidebar";
import ProfilePanel from "./components/ProfilePanel";
import ChangePasswordModal from "./components/ChangePasswordModal";
import ChatWindow from "./components/ChatWindow";

export default function UniversityChatbot() {
    const navigate = useNavigate();
    const [messages, setMessages] = useState(() => {
        const saved = sessionStorage.getItem("tarumt_session");
        const savedSession = saved ? JSON.parse(saved) : null;
        return [
            {
                id: crypto.randomUUID(),
                role: "assistant",
                text: savedSession
                    ? `Hi **${savedSession.name}**, welcome back! Ask me anything about admissions, courses, fees, or your own record.`
                    : "Hi, I'm the campus assistant. Ask me anything about admissions, courses, campus locations, or student life.",
                time: nowTime(),
            },
        ];
    });
    const [isTyping, setIsTyping] = useState(false);
    const [avatarState, setAvatarState] = useState("idle");
    const [showConfused, setShowConfused] = useState(false);
    const confusedTimeoutRef = useRef(null);
    const [isAway, setIsAway] = useState(false);
    const lastActivityRef = useRef(Date.now());

    function recordActivity() {
        lastActivityRef.current = Date.now();
        if (isAway) setIsAway(false);
    }

    useEffect(() => {
        const interval = setInterval(() => {
            const idleFor = Date.now() - lastActivityRef.current;
            setIsAway(idleFor >= AWAY_TIMEOUT_MS);
        }, AWAY_CHECK_INTERVAL_MS);
        return () => clearInterval(interval);
    }, []);

    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [avatarProfile, setAvatarProfile] = useState(null);

    // History sidebar state.
    const [showHistory, setShowHistory] = useState(false);
    const [sessions, setSessions] = useState([]);
    const [loadingSessions, setLoadingSessions] = useState(false);
    const [activeSessionId, setActiveSessionId] = useState(null);
    const [historySearch, setHistorySearch] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);

    const [session, setSession] = useState(() => {
        const saved = sessionStorage.getItem("tarumt_session");
        return saved ? JSON.parse(saved) : null;
    });

    const [justLoggedIn, setJustLoggedIn] = useState(false);
    useEffect(() => {
        const flagged = sessionStorage.getItem("tarumt_just_logged_in");
        if (flagged) {
            sessionStorage.removeItem("tarumt_just_logged_in");
            setJustLoggedIn(true);
        }
    }, []);

    const voice = useVoiceChat({
        onFinalTranscript: (text) => sendMessage(text),
    });

    const [backendStatus, setBackendStatus] = useState("checking");

    useEffect(() => {
        let cancelled = false;

        async function checkHealth() {
            try {
                const controller = new AbortController();
                const timeout = setTimeout(() => controller.abort(), 4000);
                const res = await fetch(`${API_BASE_URL}/health`, {
                    signal: controller.signal,
                });
                clearTimeout(timeout);
                if (!cancelled) setBackendStatus(res.ok ? "online" : "offline");
            } catch (err) {
                if (!cancelled) setBackendStatus("offline");
            }
        }

        checkHealth();
        const interval = setInterval(checkHealth, 15000);
        return () => {
            cancelled = true;
            clearInterval(interval);
        };
    }, []);

    useEffect(() => {
        if (voice.listening) {
            recordActivity();
            setAvatarState("listening");
        } else if (showConfused) {
            setAvatarState("confused");
        } else if (voice.speaking) {
            recordActivity();
            setAvatarState("speaking");
        } else if (isTyping) {
            setAvatarState("thinking");
        } else if (isAway) {
            setAvatarState("away");
        } else {
            setAvatarState("idle");
        }
    }, [voice.listening, voice.speaking, isTyping, showConfused, isAway]);

    function triggerConfused() {
        setShowConfused(true);
        if (confusedTimeoutRef.current) {
            clearTimeout(confusedTimeoutRef.current);
        }
        confusedTimeoutRef.current = setTimeout(() => {
            setShowConfused(false);
            confusedTimeoutRef.current = null;
        }, CONFUSED_DISPLAY_MS);
    }

    useEffect(() => {
        if (session) {
            sessionStorage.setItem("tarumt_session", JSON.stringify(session));
        } else {
            sessionStorage.removeItem("tarumt_session");
        }
    }, [session]);

    useEffect(() => {
        if (!session?.token) return;
        (async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/sessions`, {
                    headers: { Authorization: `Bearer ${session.token}` },
                });
                const data = await res.json();
                setSessions(data.sessions || []);
            } catch (err) {
                console.error("Failed to pre-fetch session list:", err);
            }
        })();
        (async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/me`, {
                    headers: { Authorization: `Bearer ${session.token}` },
                });
                if (!res.ok) return;
                setAvatarProfile(await res.json());
            } catch (err) {
                console.error("Failed to pre-fetch profile snapshot:", err);
            }
        })();
    }, []);

    async function fetchSessions() {
        if (!session?.token) return;
        setLoadingSessions(true);
        try {
            const res = await fetch(`${API_BASE_URL}/sessions`, {
                headers: { Authorization: `Bearer ${session.token}` },
            });
            const data = await res.json();
            setSessions(data.sessions || []);
        } catch (err) {
            console.error("Failed to load sessions:", err);
        } finally {
            setLoadingSessions(false);
        }
    }

    async function loadSession(sessionId) {
        if (!session?.token) return;
        try {
            await fetch(`${API_BASE_URL}/sessions/${sessionId}/switch`, {
                method: "POST",
                headers: { Authorization: `Bearer ${session.token}` },
            });
            const res = await fetch(`${API_BASE_URL}/sessions/${sessionId}/messages`, {
                headers: { Authorization: `Bearer ${session.token}` },
            });
            const data = await res.json();
            const loaded = (data.messages || []).map((m) => ({
                id: crypto.randomUUID(),
                role: m.role,
                text: m.text,
                time: formatSessionTime(m.created_at),
            }));
            setMessages(
                loaded.length
                    ? loaded
                    : [{
                        id: crypto.randomUUID(),
                        role: "assistant",
                        text: "This is an empty conversation — ask me anything to get started.",
                        time: nowTime(),
                    }]
            );
            setActiveSessionId(sessionId);
            setShowHistory(false);
            setHistorySearch("");
        } catch (err) {
            console.error("Failed to load session:", err);
        }
    }

    async function startNewSession() {
        if (!session?.token) return;
        try {
            const res = await fetch(`${API_BASE_URL}/sessions/new`, {
                method: "POST",
                headers: { Authorization: `Bearer ${session.token}` },
            });
            const data = await res.json();
            setActiveSessionId(data.session_id || null);
            setMessages([
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    text: `Started a new conversation. What would you like to ask, **${session.name}**?`,
                    time: nowTime(),
                },
            ]);
            setShowHistory(false);
            setHistorySearch("");
            fetchSessions();
        } catch (err) {
            console.error("Failed to start new session:", err);
        }
    }

    useEffect(() => {
        if (!showHistory || !session?.token) return;
        const q = historySearch.trim();
        if (!q) {
            setSearchResults([]);
            return;
        }
        setSearching(true);
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${API_BASE_URL}/sessions/search?q=${encodeURIComponent(q)}`,
                    { headers: { Authorization: `Bearer ${session.token}` } }
                );
                const data = await res.json();
                setSearchResults(data.results || []);
            } catch (err) {
                console.error("Search failed:", err);
                setSearchResults([]);
            } finally {
                setSearching(false);
            }
        }, 350);
        return () => clearTimeout(timer);
    }, [historySearch, showHistory, session]);

    function openHistory() {
        setShowHistory(true);
    }

    async function rateMessage(messageId, ratingType, value, comment) {
        try {
            const headers = { "Content-Type": "application/json" };
            if (session?.token) {
                headers["Authorization"] = `Bearer ${session.token}`;
            }
            await fetch(`${API_BASE_URL}/chat/rate`, {
                method: "POST",
                headers,
                body: JSON.stringify({ message_id: messageId, rating_type: ratingType, value, comment }),
            });
            setMessages((prev) =>
                prev.map((m) => (m.messageId === messageId ? { ...m, rated: true } : m))
            );
        } catch (error) {
            console.error("Failed to submit rating:", error);
        }
    }

    async function sendMessage(text) {
        const trimmed = text.trim();
        if (!trimmed) return;

        recordActivity();
        setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", text: trimmed, time: nowTime() }]);
        setIsTyping(true);
        setBackendStatus("processing");

        try {
            const headers = { "Content-Type": "application/json" };
            if (session?.token) {
                headers["Authorization"] = `Bearer ${session.token}`;
            }

            const response = await fetch(`${API_BASE_URL}/chat`, {
                method: "POST",
                headers,
                body: JSON.stringify({ message: trimmed }),
            });

            setBackendStatus("online");

            if (!response.ok) {
                throw new Error(`Server responded with status ${response.status}`);
            }

            const data = await response.json();
            setMessages((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    text: data.reply,
                    sources: data.web_sources,
                    time: nowTime(),
                    messageId: data.message_id,
                    feedbackRequested: data.feedback_requested,
                },
            ]);

            if (data.confident === false) {
                triggerConfused();
            }
            voice.speak(data.reply);

            if (session?.token) {
                fetch(`${API_BASE_URL}/me`, {
                    headers: { Authorization: `Bearer ${session.token}` },
                })
                    .then((r) => (r.ok ? r.json() : null))
                    .then((d) => d && setAvatarProfile(d))
                    .catch(() => { });
            }
        } catch (error) {
            console.error("Failed to reach backend:", error);
            if (error instanceof TypeError) {
                setBackendStatus("offline");
            }
            setMessages((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    text: "Sorry, I couldn't reach the server. Please check the backend is running and try again.",
                    time: nowTime(),
                },
            ]);
            triggerConfused();
        } finally {
            setIsTyping(false);
        }
    }

    function handleQuickAction(action) {
        if (action.modal) {
            setShowLoginModal(true);
            return;
        }
        sendMessage(action.query);
    }

    function handleLoggedIn(data) {
        sessionStorage.setItem(
            "tarumt_session",
            JSON.stringify({ token: data.token, name: data.name, studentId: data.student_id })
        );
        sessionStorage.setItem("tarumt_just_logged_in", "1");
        window.location.reload();
    }

    const [farewellActive, setFarewellActive] = useState(false);

    async function handleLogout() {
        setFarewellActive(true);
        try {
            if (session?.token) {
                await fetch(`${API_BASE_URL}/logout`, {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${session.token}` },
                });
            }
        } catch (error) {
            console.error("Logout request failed:", error);
        } finally {
            sessionStorage.removeItem("tarumt_session");
            setTimeout(() => {
                window.location.reload();
            }, 700);
        }
    }

    return (
        <div className="min-h-screen w-full bg-[#F7F5F0] font-[Inter,system-ui,sans-serif]">
            <style>{markdownStyles}</style>

            {showLoginModal && (
                <LoginModal
                    onClose={() => setShowLoginModal(false)}
                    onLoggedIn={handleLoggedIn}
                />
            )}

            {showHistory && session && (
                <HistorySidebar
                    onClose={() => { setShowHistory(false); setHistorySearch(""); }}
                    sessions={sessions}
                    loadingSessions={loadingSessions}
                    activeSessionId={activeSessionId}
                    onSelectSession={loadSession}
                    onNewSession={startNewSession}
                    searchQuery={historySearch}
                    onSearchChange={setHistorySearch}
                    searchResults={searchResults}
                    searching={searching}
                    onSelectSearchResult={loadSession}
                />
            )}

            {showProfile && session && (
                <ProfilePanel
                    token={session.token}
                    onClose={() => setShowProfile(false)}
                />
            )}

            {showChangePassword && session && (
                <ChangePasswordModal
                    token={session.token}
                    onClose={() => setShowChangePassword(false)}
                />
            )}

            <TopBar status={backendStatus} onNavigateAdmin={() => navigate("/admin")} />

            <main className="mx-auto max-w-[1440px] px-6 py-4 lg:px-10 lg:py-6">
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.7fr_1fr]">
                    <div className="flex h-[760px] flex-col rounded-3xl bg-white shadow-xl ring-1 ring-black/5 lg:h-[calc(100vh-96px)]">
                        <ChatWindow
                            messages={messages}
                            isTyping={isTyping}
                            session={session}
                            onQuickAction={handleQuickAction}
                            onOpenHistory={openHistory}
                            onOpenProfile={() => setShowProfile(true)}
                            onOpenChangePassword={() => setShowChangePassword(true)}
                            onLogout={handleLogout}
                            onSendMessage={sendMessage}
                            onRateMessage={rateMessage}
                            onActivity={recordActivity}
                            voiceTranscript={voice.interimTranscript}
                            onVoiceSend={voice.sendNow}
                            onVoiceEdit={voice.clearTranscript}
                            isListening={voice.listening}
                        />
                    </div>

                    {/* Avatar column */}
                    <div className="h-[760px] lg:sticky lg:top-[80px] lg:h-[calc(100vh-96px)]">
                        <AvatarPanel
                            state={avatarState}
                            micOn={voice.voiceModeOn}
                            onToggleMic={voice.toggleListening}
                            voiceSupported={voice.supported}
                            interimTranscript={voice.interimTranscript}
                            autosendProgress={voice.autosendProgress}
                            readAloudEnabled={voice.readAloudEnabled}
                            onToggleReadAloud={voice.toggleReadAloud}
                            wordBoundaryTick={voice.wordBoundaryTick}
                            profile={avatarProfile}
                            session={session}
                            justLoggedIn={justLoggedIn}
                            farewellActive={farewellActive}
                            backendStatus={backendStatus}
                            onVoiceSend={voice.sendNow}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}
