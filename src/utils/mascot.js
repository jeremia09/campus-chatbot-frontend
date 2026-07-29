import mascotIdle from "../assets/mascot/mascot-idle.png";
import mascotBlink from "../assets/mascot/mascot-blink.png";
import mascotListening from "../assets/mascot/mascot-listening.png";
import mascotThinking from "../assets/mascot/mascot-thinking.png";
import mascotConfused from "../assets/mascot/mascot-confused.png";
import mascotTalkingOpen from "../assets/mascot/mascot-talking-open.png";
import mascotTalkingClosed from "../assets/mascot/mascot-talking-closed.png";
import mascotSuccess from "../assets/mascot/mascot-success.png";
import mascotSleepy from "../assets/mascot/mascot-sleepy.png";
import mascotNoMic from "../assets/mascot/mascot-no-mic.png";
import mascotGoodbye from "../assets/mascot/mascot-goodbye.png";

// Single source of truth for which mascot frame goes with which avatar
// state. AvatarPanel imports this instead of importing the raw PNGs
// itself, so swapping/adding mascot art later only touches this file.
export const MASCOT_FRAMES = {
    idle: mascotIdle,
    blink: mascotBlink,
    listening: mascotListening,
    thinking: mascotThinking,
    confused: mascotConfused,
    talkingOpen: mascotTalkingOpen,
    talkingClosed: mascotTalkingClosed,
    success: mascotSuccess,
    sleepy: mascotSleepy,
    noMic: mascotNoMic,
    goodbye: mascotGoodbye,
};

// How fast the mouth alternates open/closed while "speaking" -- this is
// a flat-interval flap-cycle, not real phoneme-driven lip-sync (the
// browser's speechSynthesis API doesn't expose viseme/phoneme timing),
// but a wide-open speed like this reads as natural talking rather than
// a fast, twitchy flicker.
export const MOUTH_FLAP_INTERVAL_MS = 180;

// Blink loop timing (only applies while idle -- listening/thinking/
// speaking/confused all have their own dedicated expression, so a blink
// swapped in on top of those would fight the pose rather than add life
// to it). Randomized within [MIN, MAX] so every blink doesn't land on
// an identical, mechanical-looking beat.
export const BLINK_INTERVAL_MIN_MS = 2000;
export const BLINK_INTERVAL_MAX_MS = 4000;
export const BLINK_DURATION_MS = 120;

// How long the "confused" pose shows on a failed/errored reply before
// falling back to idle -- long enough to register as a reaction, short
// enough not to look stuck.
export const CONFUSED_DISPLAY_MS = 5000;

// How long the login-flash "success" pose shows before the avatar
// settles into its normal idle/profile-card display.
export const SUCCESS_DISPLAY_MS = 1300;

// How long with zero activity (no message sent, no typing, no voice
// input) before the mascot switches to its sleepy "away" pose. Purely a
// visual cue that the assistant is still there but resting, not stuck --
// any new activity clears it immediately.
export const AWAY_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes
// How often the away-timeout check runs -- doesn't need to be precise
// to the millisecond, so a coarse poll interval is fine and cheaper than
// a single long-lived setTimeout that has to be re-armed on every
// keystroke/message.
export const AWAY_CHECK_INTERVAL_MS = 10 * 1000;

