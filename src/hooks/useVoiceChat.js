import { useState, useRef, useEffect } from "react";

// ---------------------------------------------------------------------------
// Voice chat -- built on the browser-native Web Speech API, so it needs no
// backend changes and no API keys:
//   - SpeechRecognition handles mic -> text (STT)
//   - speechSynthesis handles text -> spoken audio (TTS)
//
// Support varies by browser: Chrome/Edge (desktop + Android) support both
// well; Safari/iOS speechSynthesis works but SpeechRecognition is patchy.
// Everything here degrades gracefully -- if SpeechRecognition isn't
// available, `supported` is false and the mic button disables itself
// instead of throwing.
// ---------------------------------------------------------------------------
const SILENCE_AUTOSEND_MS = 1500;
// How often the auto-send progress bar updates, in ms. Smaller = smoother
// animation; 100ms gives 15 steps over the 1.5s window, which is smooth
// enough visually without firing an excessive number of re-renders.
const AUTOSEND_TICK_MS = 100;

const SpeechRecognitionCtor =
    typeof window !== "undefined"
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;
const supported = !!SpeechRecognitionCtor && typeof window !== "undefined" && "speechSynthesis" in window;

export default function useVoiceChat({ onFinalTranscript }) {

    const [listening, setListening] = useState(false);
    const [interimTranscript, setInterimTranscript] = useState("");
    // 0-100 -- how far through the silence window we are, for the
    // shrinking progress bar in AvatarPanel. Resets to 0 every time new
    // speech comes in (see recognition.onresult), climbs to 100 right as
    // the auto-send fires.
    const [autosendProgress, setAutosendProgress] = useState(0);
    // Persistent "voice mode" -- unlike `listening` (true only while audio
    // is actively being captured for one utterance), this stays true across
    // the whole back-and-forth once the mic button is pressed. Mic capture
    // is gated on this, and it ALSO always triggers spoken replies (a
    // hands-free voice conversation implies audio output).
    const [voiceModeOn, setVoiceModeOn] = useState(false);
    // Independent "read replies aloud" toggle (the speaker button) -- lets
    // replies be spoken even when the mic/voice-mode is off, e.g. the user
    // is typing questions but still wants to hear the answers. Either this
    // OR voiceModeOn being on is enough to trigger speech; see speak().
    const [readAloudEnabled, setReadAloudEnabled] = useState(false);
    const [speaking, setSpeaking] = useState(false);
    // Increments on each word-boundary event the current utterance fires
    // (see speak()'s utterance.onboundary below). AvatarPanel watches this
    // to flip the mouth-flap frame in sync with actual word timing where
    // the browser supports it, rather than a flat interval alone.
    const [wordBoundaryTick, setWordBoundaryTick] = useState(0);

    const recognitionRef = useRef(null);
    const silenceTimerRef = useRef(null);
    const progressTimerRef = useRef(null);
    const finalChunkRef = useRef("");
    const onFinalTranscriptRef = useRef(onFinalTranscript);
    onFinalTranscriptRef.current = onFinalTranscript;
    // Mirror both flags in refs so event callbacks (which otherwise close
    // over stale state) always see the current values.
    const voiceModeOnRef = useRef(false);
    const readAloudEnabledRef = useRef(false);

    // Pick a better-sounding voice once the browser's voice list loads
    // (it loads async in Chrome). We rank candidates so we land on a
    // natural/neural-sounding voice instead of whatever default the OS
    // happens to list first, which is often the flattest-sounding one.
    const preferredVoiceRef = useRef(null);
    useEffect(() => {
        if (!supported) return undefined;

        function pickBestVoice() {
            const voices = window.speechSynthesis.getVoices();
            if (!voices.length) return;

            const englishVoices = voices.filter((v) => v.lang?.startsWith("en"));
            const pool = englishVoices.length ? englishVoices : voices;

            // Ranked preference: named "Natural"/"Neural" voices (Edge),
            // Google's voices (Chrome), well-regarded built-in system
            // voices (Samantha on macOS/iOS), then anything else English,
            // then just the first available voice.
            const rank = (v) => {
                const name = v.name.toLowerCase();
                if (name.includes("natural") || name.includes("neural")) return 0;
                if (name.includes("google") && name.includes("us")) return 1;
                if (name.includes("google")) return 2;
                if (name.includes("samantha")) return 3;
                if (name.includes("female")) return 4;
                return 5;
            };
            const best = [...pool].sort((a, b) => rank(a) - rank(b))[0];
            preferredVoiceRef.current = best || null;
        }

        pickBestVoice();
        window.speechSynthesis.addEventListener("voiceschanged", pickBestVoice);
        return () => window.speechSynthesis.removeEventListener("voiceschanged", pickBestVoice);
    }, [supported]);

    // Drives the shrinking auto-send progress bar. Ticks every
    // AUTOSEND_TICK_MS while `listening` is true and there's an interim
    // transcript to send eventually; the silence timer (started/reset in
    // recognition.onresult) is the actual source of truth for WHEN the
    // send fires -- this effect only mirrors that countdown visually.
    useEffect(() => {
        if (!listening) {
            setAutosendProgress(0);
            if (progressTimerRef.current) clearInterval(progressTimerRef.current);
            return undefined;
        }
        const steps = SILENCE_AUTOSEND_MS / AUTOSEND_TICK_MS;
        let tick = 0;
        progressTimerRef.current = setInterval(() => {
            tick += 1;
            setAutosendProgress(Math.min(100, (tick / steps) * 100));
        }, AUTOSEND_TICK_MS);
        return () => {
            if (progressTimerRef.current) clearInterval(progressTimerRef.current);
        };
        // Re-runs whenever `interimTranscript` resets the countdown (new
        // speech detected), restarting the visual bar from 0 in lockstep
        // with the real silence timer being reset below.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [listening, interimTranscript]);

    useEffect(() => {
        if (!supported) return undefined;

        const recognition = new SpeechRecognitionCtor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event) => {
            let interim = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const chunk = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalChunkRef.current += chunk;
                } else {
                    interim += chunk;
                }
            }
            setInterimTranscript((finalChunkRef.current + " " + interim).trim());

            // Reset the silence timer every time new speech comes in --
            // only fire the auto-send once the user actually stops talking.
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = setTimeout(() => {
                const text = finalChunkRef.current.trim();
                if (text) {
                    onFinalTranscriptRef.current?.(text);
                }
                finalChunkRef.current = "";
                setInterimTranscript("");
                try {
                    recognition.stop();
                } catch (e) {
                    // no-op -- already stopped
                }
            }, SILENCE_AUTOSEND_MS);
        };

        recognition.onerror = (event) => {
            console.error("SpeechRecognition error:", event.error);
            setListening(false);
        };

        recognition.onend = () => {
            setListening(false);
            if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
                silenceTimerRef.current = null;
            }
            // Recognition can end on its own -- browser-driven auto-stop
            // after a pause, tab losing focus, network hiccup, mobile
            // Chrome's hard cap on continuous sessions, etc. -- before our
            // silence timer above ever gets a chance to fire. If that
            // happens mid-utterance, whatever was captured so far would
            // otherwise be silently dropped (visible in the input bar for
            // a moment, then gone with nothing sent). Flush it here the
            // same way stopListening()/sendNow() do. Safe against double
            // sends: those paths already clear finalChunkRef to "" before
            // calling recognition.stop(), so onend sees empty text then.
            const text = finalChunkRef.current.trim();
            if (text) {
                onFinalTranscriptRef.current?.(text);
            }
            finalChunkRef.current = "";
            setInterimTranscript("");
        };

        recognitionRef.current = recognition;
        return () => {
            try {
                recognition.stop();
            } catch (e) {
                // no-op
            }
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [supported]);

    function startListening() {
        if (!supported || !recognitionRef.current || listening) return;
        finalChunkRef.current = "";
        setInterimTranscript("");
        try {
            recognitionRef.current.start();
            setListening(true);
        } catch (e) {
            // start() throws if already started -- safe to ignore
        }
    }

    function stopListening() {
        if (!recognitionRef.current) return;
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        // Flush whatever was captured so far as the final send, same as
        // the silence timeout path, rather than discarding it.
        const text = finalChunkRef.current.trim();
        if (text) {
            onFinalTranscriptRef.current?.(text);
        }
        finalChunkRef.current = "";
        setInterimTranscript("");
        try {
            recognitionRef.current.stop();
        } catch (e) {
            // no-op
        }
        setListening(false);
    }

    // Manual send: immediately flush the current transcript as a message
    // without waiting for the silence timeout. Clears state and stops the
    // recognition session so the user gets instant feedback.
    function sendNow() {
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        const text = (finalChunkRef.current + " " + interimTranscript).trim();
        if (text) {
            onFinalTranscriptRef.current?.(text);
        }
        finalChunkRef.current = "";
        setInterimTranscript("");
        try {
            recognitionRef.current?.stop();
        } catch (e) {
            // no-op
        }
        setListening(false);
    }

    // Lets the parent wipe interim state when the user edits the text
    // box manually while voice mode is on.
    function clearTranscript() {
        finalChunkRef.current = "";
        setInterimTranscript("");
    }

    // The mic button toggles voice mode as a whole: turning it ON starts
    // listening for your first message; turning it OFF stops listening AND
    // immediately silences any reply currently being read aloud. While
    // voice mode is on, listening automatically resumes after each spoken
    // reply finishes (see speak()'s onend below), so the conversation can
    // continue hands-free without pressing the mic again each turn.
    function toggleListening() {
        if (voiceModeOn) {
            voiceModeOnRef.current = false;
            setVoiceModeOn(false);
            stopListening();
            window.speechSynthesis?.cancel();
            setSpeaking(false);
        } else {
            voiceModeOnRef.current = true;
            setVoiceModeOn(true);
            window.speechSynthesis?.cancel();
            setSpeaking(false);
            startListening();
        }
    }

    function speak(text) {
        const shouldSpeak = voiceModeOnRef.current || readAloudEnabledRef.current;
        if (!supported || !shouldSpeak || !text) return;
        window.speechSynthesis.cancel();
        // Strip basic markdown so it doesn't read out "asterisk asterisk"
        // for bold text, links, etc.
        const clean = text
            .replace(/\*\*(.*?)\*\*/g, "$1")
            .replace(/\*(.*?)\*/g, "$1")
            .replace(/\[(.*?)\]\(.*?\)/g, "$1")
            .replace(/`{1,3}[^`]*`{1,3}/g, "");
        const utterance = new SpeechSynthesisUtterance(clean);
        if (preferredVoiceRef.current) {
            utterance.voice = preferredVoiceRef.current;
        }
        // Slightly faster and slightly higher-pitched than the flat 1.0/1.0
        // default -- reads as noticeably livelier/friendlier without
        // sounding sped-up or squeaky.
        utterance.rate = 1.15;
        utterance.pitch = 1.05;
        // onstart is the browser's TTS engine confirming audio has
        // actually begun -- but that event can lag the speak() call by
        // anywhere from ~200ms to 1s+ (worse on the first utterance, or
        // while voices are still loading), which made the mascot look
        // slow to react right after the reply text had already appeared
        // in chat. Flipping speaking=true here, synchronously, the
        // instant speak() is called, closes that gap -- the mascot
        // starts "talking" the moment we commit to speaking, not the
        // moment the browser gets around to confirming it. onstart is
        // kept as a redundant, harmless no-op backstop in case some
        // browser fires it without ever calling onend (rare, but keeps
        // the state from getting stuck if that happens).
        utterance.onstart = () => setSpeaking(true);
        // Fires per-word (in Chrome/Edge; Safari support is inconsistent
        // and some browsers never fire it at all) as the utterance plays.
        // AvatarPanel uses this tick to flip the mouth-flap frame in sync
        // with actual word timing where available, falling back to a flat
        // interval on browsers that never fire it -- see the mouth-flap
        // effect in AvatarPanel.jsx for how the two are blended.
        utterance.onboundary = (event) => {
            if (!event.name || event.name === "word") {
                setWordBoundaryTick((t) => t + 1);
            }
        };
        utterance.onend = () => {
            setSpeaking(false);
            // Resume listening for the next turn, but only if voice mode
            // (mic) is still on -- readAloudEnabled alone doesn't imply a
            // hands-free listening loop, just "speak whatever comes back."
            if (voiceModeOnRef.current) {
                startListening();
            }
        };
        utterance.onerror = () => setSpeaking(false);
        setSpeaking(true);
        window.speechSynthesis.speak(utterance);
    }


    // The speaker button is independent of the mic: it can be turned on to
    // hear replies while typing (mic off), and turned off any time to mute
    // instantly -- including mid-sentence, since (per the same platform
    // limit noted for the mic) an in-progress utterance can't be faded, only
    // cancelled outright.
    function toggleReadAloud() {
        setReadAloudEnabled((prev) => {
            const next = !prev;
            readAloudEnabledRef.current = next;
            if (!next) {
                window.speechSynthesis?.cancel();
                setSpeaking(false);
            }
            return next;
        });
    }

    return {
        supported,
        listening,
        interimTranscript,
        autosendProgress,
        toggleListening,
        voiceModeOn,
        readAloudEnabled,
        toggleReadAloud,
        speaking,
        wordBoundaryTick,
        speak,
        sendNow,
        clearTranscript,
    };
}