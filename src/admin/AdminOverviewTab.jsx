import { useState, useEffect } from "react";
import { Loader2, Users, MessagesSquare, ClipboardList, AlertCircle, Wrench, HelpCircle, Sparkles, RefreshCw, ThumbsUp, ThumbsDown, MessageCircleHeart, Trophy, Clock, TrendingUp } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { API_BASE_URL, adminAuthHeaders } from "../utils/constants";
import StatCard from "./StatCard";

export default function AdminOverviewTab({ token }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    // FAQ summary state
    const [faqSummary, setFaqSummary] = useState(null);
    const [faqLoading, setFaqLoading] = useState(false);
    const [faqError, setFaqError] = useState(null);

    // Feedback (positive/negative sentiment) summary state
    const [feedback, setFeedback] = useState(null);
    const [feedbackLoading, setFeedbackLoading] = useState(false);
    const [feedbackError, setFeedbackError] = useState(null);

    async function loadFeedback() {
        setFeedbackLoading(true);
        setFeedbackError(null);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/analytics/feedback`, { headers: adminAuthHeaders(token) });
            const json = await res.json();
            if (json.error) {
                setFeedbackError(json.error);
            } else {
                setFeedback(json);
            }
        } catch (err) {
            console.error("Failed to load feedback summary:", err);
            setFeedbackError("Failed to reach the server.");
        } finally {
            setFeedbackLoading(false);
        }
    }

    async function loadFaq() {
        setFaqLoading(true);
        setFaqError(null);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/analytics/faq`, { headers: adminAuthHeaders(token) });
            const json = await res.json();
            if (json.error) {
                setFaqError(json.error);
            } else {
                setFaqSummary(json.summary);
            }
        } catch (err) {
            console.error("Failed to load FAQ summary:", err);
            setFaqError("Failed to reach the server.");
        } finally {
            setFaqLoading(false);
        }
    }

    useEffect(() => {
        let cancelled = false;
        async function load() {
            setLoading(true);
            try {
                const res = await fetch(`${API_BASE_URL}/admin/analytics`, { headers: adminAuthHeaders(token) });
                const json = await res.json();
                if (!cancelled) setData(json);
            } catch (err) {
                if (!cancelled) console.error("Failed to load analytics:", err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        load();
        return () => { cancelled = true; };
    }, [token]);

    if (loading) {
        return <div className="flex justify-center py-16 text-neutral-400"><Loader2 size={20} className="animate-spin" /></div>;
    }
    if (!data) return <p className="py-10 text-center text-[13px] text-neutral-400">Couldn't load analytics.</p>;

    return (
        <div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard icon={Users} label="Students" value={data.total_students} />
                <StatCard icon={MessagesSquare} label="Chat sessions" value={data.total_chat_sessions} />
                <StatCard icon={ClipboardList} label="Messages (7d)" value={data.messages_last_7_days} />
                <StatCard icon={AlertCircle} label="Unresolved fallbacks" value={data.unresolved_fallback_count} />
                <StatCard icon={ThumbsUp} label="Positive feedback" value={data.sentiment_totals?.positive ?? 0} />
                <StatCard icon={ThumbsDown} label="Negative feedback" value={data.sentiment_totals?.negative ?? 0} />
            </div>

            <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                <p className="flex items-center gap-1.5 text-[13px] font-semibold text-black">
                    <Wrench size={14} /> Tool call volume
                </p>
                {data.tool_call_counts.length === 0 ? (
                    <p className="mt-2 text-[12.5px] text-neutral-400">No tool calls logged yet.</p>
                ) : (
                    <ul className="mt-3 space-y-1.5">
                        {data.tool_call_counts.map((t) => (
                            <li key={t.tool} className="flex items-center justify-between text-[12.5px]">
                                <span className="text-neutral-700">{t.tool}</span>
                                <span className="font-medium text-black">{t.calls}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Sentiment by topic — from rating/feedback replies only */}
            {data.sentiment_by_topic?.length > 0 && (
                <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-black">
                        <MessageCircleHeart size={14} /> Feedback by topic
                    </p>
                    <ul className="mt-3 space-y-1.5">
                        {data.sentiment_by_topic.map((t) => (
                            <li key={t.topic} className="flex items-center justify-between text-[12.5px]">
                                <span className="capitalize text-neutral-700">{t.topic.replace(/_/g, " ")}</span>
                                <span className="flex items-center gap-2.5">
                                    <span className="text-green-600 font-medium">+{t.positive}</span>
                                    <span className="text-red-600 font-medium">-{t.negative}</span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Most active students */}
            {data.most_active_students?.length > 0 && (
                <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-black">
                        <Trophy size={14} /> Most active students
                    </p>
                    <ul className="mt-3 space-y-1.5">
                        {data.most_active_students.map((s, i) => {
                            const initials = s.name
                                .split(" ")
                                .map((w) => w[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase();
                            return (
                                <li key={s.student_id} className="flex items-center justify-between text-[12.5px]">
                                    <span className="flex items-center gap-2 text-neutral-700">
                                        <span className="w-4 text-neutral-400">{i + 1}.</span>
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-[9.5px] font-semibold text-white">
                                            {initials}
                                        </span>
                                        {s.name} <span className="text-neutral-400">({s.student_id})</span>
                                    </span>
                                    <span className="font-medium text-black">{s.message_count} msgs</span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}

            {/* Peak usage times — by hour of day and day of week */}
            {(data.usage_by_hour?.length > 0 || data.usage_by_weekday?.length > 0) && (
                <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-black">
                        <Clock size={14} /> Peak usage times
                    </p>

                    {(() => {
                        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
                        const peakDay = data.usage_by_weekday?.length
                            ? data.usage_by_weekday.reduce((a, b) => (b.count > a.count ? b : a))
                            : null;
                        const peakHour = data.usage_by_hour?.length
                            ? data.usage_by_hour.reduce((a, b) => (b.count > a.count ? b : a))
                            : null;
                        if (!peakDay && !peakHour) return null;
                        const hourLabel = (h) =>
                            h === 0 ? "12am" : h < 12 ? `${h}am` : h === 12 ? "12pm" : `${h - 12}pm`;
                        return (
                            <p className="mt-1 text-[11.5px] text-neutral-500">
                                {peakHour && <>Peak hour: <span className="font-medium text-black">{hourLabel(peakHour.hour)}</span></>}
                                {peakHour && peakDay && " · "}
                                {peakDay && <>Peak day: <span className="font-medium text-black">{days[peakDay.weekday]}</span></>}
                            </p>
                        );
                    })()}

                    {data.usage_by_weekday?.length > 0 && (() => {
                        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                        const max = Math.max(...data.usage_by_weekday.map((d) => d.count), 1);
                        return (
                            <div className="mt-3">
                                <p className="text-[11px] text-neutral-400">By day of week</p>
                                <div className="mt-1.5 space-y-1">
                                    {data.usage_by_weekday.map((d) => (
                                        <div key={d.weekday} className="flex items-center gap-2 text-[11.5px]">
                                            <span className="w-8 text-neutral-500">{days[d.weekday]}</span>
                                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-100">
                                                <div
                                                    className="h-full rounded-full bg-black"
                                                    style={{ width: `${(d.count / max) * 100}%` }}
                                                />
                                            </div>
                                            <span className="w-6 text-right text-neutral-500">{d.count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })()}

                    {data.usage_by_hour?.length > 0 && (() => {
                        const max = Math.max(...data.usage_by_hour.map((h) => h.count), 1);
                        return (
                            <div className="mt-4">
                                <p className="text-[11px] text-neutral-400">By hour of day</p>
                                <div className="mt-1.5 flex items-end gap-[2px] h-16">
                                    {Array.from({ length: 24 }, (_, hour) => {
                                        const match = data.usage_by_hour.find((h) => h.hour === hour);
                                        const count = match?.count || 0;
                                        return (
                                            <div
                                                key={hour}
                                                title={`${hour}:00 — ${count} messages`}
                                                className="flex-1 rounded-t bg-black/80"
                                                style={{ height: `${Math.max((count / max) * 100, 3)}%` }}
                                            />
                                        );
                                    })}
                                </div>
                                <div className="mt-1 flex justify-between text-[10px] text-neutral-400">
                                    <span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>11pm</span>
                                </div>
                            </div>
                        );
                    })()}
                </div>
            )}

            {/* Fallback rate trend — unresolved AI answers over the last 14 days */}
            {data.fallback_trend?.length > 0 && (() => {
                const max = Math.max(...data.fallback_trend.map((d) => d.count), 1);
                return (
                    <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                        <p className="flex items-center gap-1.5 text-[13px] font-semibold text-black">
                            <TrendingUp size={14} /> Unresolved fallback trend (last 14 days)
                        </p>
                        <div className="mt-3 flex items-end gap-1 h-16">
                            {data.fallback_trend.map((d) => {
                                const ratio = d.count / max;
                                const color = d.count === 0 ? "bg-neutral-200" : ratio > 0.66 ? "bg-red-500" : ratio > 0.33 ? "bg-amber-400" : "bg-green-400";
                                return (
                                    <div
                                        key={d.day}
                                        title={`${d.day} — ${d.count} fallback replies`}
                                        className={`flex-1 rounded-t ${color}`}
                                        style={{ height: `${Math.max(ratio * 100, 4)}%` }}
                                    />
                                );
                            })}
                        </div>
                        <p className="mt-1.5 text-[10.5px] text-neutral-400">
                            {data.fallback_trend[0]?.day} → {data.fallback_trend[data.fallback_trend.length - 1]?.day}
                        </p>
                    </div>
                );
            })()}

            {/* Feedback Summary — AI-generated from positive/negative rated replies */}
            <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-black">
                        <MessageCircleHeart size={14} /> Student feedback summary
                    </p>
                    <button
                        onClick={loadFeedback}
                        disabled={feedbackLoading}
                        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-black text-white hover:bg-neutral-800"
                    >
                        {feedbackLoading ? (
                            <>
                                <Loader2 size={12} className="animate-spin" /> Analyzing…
                            </>
                        ) : feedback ? (
                            <>
                                <RefreshCw size={12} /> Refresh
                            </>
                        ) : (
                            <>
                                <Sparkles size={12} /> Generate
                            </>
                        )}
                    </button>
                </div>

                {feedbackError && (
                    <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[12px] text-red-600">
                        {feedbackError}
                    </p>
                )}

                {feedback && !feedbackLoading && (
                    <div className="mt-4 rounded-xl bg-[#F7F5F0] px-4 py-3.5 text-[12.5px] leading-relaxed text-neutral-700 prose prose-sm max-w-none prose-li:my-0.5 prose-p:my-1 prose-strong:text-neutral-900">
                        <ReactMarkdown>{feedback.summary}</ReactMarkdown>
                    </div>
                )}

                {!feedback && !feedbackLoading && !feedbackError && (
                    <p className="mt-3 text-[12px] text-neutral-400">
                        Click <strong>Generate</strong> to summarise how students have rated TAR UMT services (collected whenever a student replies to a rating/feedback question, e.g. accommodation, food, facilities).
                    </p>
                )}
            </div>

            {/* FAQ Summary — AI-generated from recent user messages */}
            <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-black">
                        <HelpCircle size={14} /> Most-asked questions
                    </p>
                    <button
                        onClick={loadFaq}
                        disabled={faqLoading}
                        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-black text-white hover:bg-neutral-800"
                    >
                        {faqLoading ? (
                            <>
                                <Loader2 size={12} className="animate-spin" /> Analyzing…
                            </>
                        ) : faqSummary ? (
                            <>
                                <RefreshCw size={12} /> Refresh
                            </>
                        ) : (
                            <>
                                <Sparkles size={12} /> Generate
                            </>
                        )}
                    </button>
                </div>

                {faqError && (
                    <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[12px] text-red-600">
                        {faqError}
                    </p>
                )}

                {faqSummary && !faqLoading && (
                    <div className="mt-4 rounded-xl bg-[#F7F5F0] px-4 py-3.5 text-[12.5px] leading-relaxed text-neutral-700 prose prose-sm max-w-none prose-li:my-0.5 prose-p:my-1 prose-strong:text-neutral-900">
                        <ReactMarkdown>{faqSummary}</ReactMarkdown>
                    </div>
                )}

                {!faqSummary && !faqLoading && !faqError && (
                    <p className="mt-3 text-[12px] text-neutral-400">
                        Click <strong>Generate</strong> to analyse recent student messages with AI and surface the most common questions.
                    </p>
                )}
            </div>
        </div>
    );
}