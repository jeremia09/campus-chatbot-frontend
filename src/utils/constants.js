import {
  GraduationCap, Wallet, Building2, Globe, ShieldCheck,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Single source of truth for the backend base URL. Previously this was
// hardcoded as "http://127.0.0.1:5000" in several places independently
// (ADMIN_API in the admin portal, plus separate inline literals in
// LoginModal, ProfilePanel, ChangePasswordModal, and the main component's
// fetch calls) -- functionally identical everywhere, just repeated. Now
// there's exactly one place to change it (e.g. for a deployed backend).
export const API_BASE_URL = "http://127.0.0.1:5000";

export function adminAuthHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

// ---------------------------------------------------------------------------
// Quick-action buttons. Clicking one sends its label as a real question
// to the backend (see sendMessage), same as typing it manually.
// The "login" action is special-cased: it opens the login modal instead
// of sending a chat message.
// ---------------------------------------------------------------------------
export const QUICK_ACTIONS = [
  {
    id: "admissions",
    label: "Admission requirements",
    icon: GraduationCap,
    query: "What are the general admission requirements at TAR UMT?",
  },
  {
    id: "fees",
    label: "Fees & payment",
    icon: Wallet,
    query: "What are the general fees and payment procedures at TAR UMT?",
  },
  {
    id: "faculties",
    label: "Programmes by faculty",
    icon: Building2,
    query: "What faculties does TAR UMT have?",
  },
  {
    id: "international",
    label: "International student info",
    icon: Globe,
    query: "What do international students need to know about the visa and arrival process at TAR UMT?",
  },
  {
    id: "login",
    label: "Log in",
    icon: ShieldCheck,
    modal: true,
  },
];

// ---------------------------------------------------------------------------
// Global animation/prose CSS shared across chat bubbles, modals, dropdowns,
// the history sidebar, and the avatar panel. Injected once via
// <style>{markdownStyles}</style> in the main component.
// ---------------------------------------------------------------------------
export const markdownStyles = `
  .prose-chat p { margin: 0 0 0.5em 0; }
  .prose-chat p:last-child { margin-bottom: 0; }
  .prose-chat ul, .prose-chat ol { margin: 0.3em 0 0.5em 1.2em; }
  .prose-chat li { margin-bottom: 0.2em; }
  .prose-chat strong { font-weight: 600; }

  .message-in { animation: messageIn 0.22s ease-out; }
  @keyframes messageIn {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .modal-backdrop { animation: modalBackdropIn 0.15s ease-out; }
  @keyframes modalBackdropIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .modal-card { animation: modalCardIn 0.2s cubic-bezier(0.16, 1, 0.3, 1); }
  @keyframes modalCardIn {
    from { opacity: 0; transform: scale(0.96) translateY(8px); }
    to { opacity: 1; transform: scale(1) translateY(0); }
  }

  .dropdown-in { animation: dropdownIn 0.15s cubic-bezier(0.16, 1, 0.3, 1); transform-origin: top; }
  @keyframes dropdownIn {
    from { opacity: 0; transform: scale(0.96) translateY(-4px); }
    to { opacity: 1; transform: scale(1) translateY(0); }
  }

  .sidebar-in { animation: sidebarIn 0.22s cubic-bezier(0.16, 1, 0.3, 1); }
  @keyframes sidebarIn {
    from { transform: translateX(100%); }
    to { transform: translateX(0); }
  }

  @media (prefers-reduced-motion: reduce) {
    .message-in, .modal-backdrop, .modal-card, .dropdown-in, .sidebar-in {
      animation: none;
    }
  }

   /* Soft ambient glow filling the dead black space behind the mascot.
     Color is set inline per-state via CSS variable (--avatar-glow) so it
     can tint with the state (blue thinking, emerald speaking, etc.)
     without needing a separate class per color.
     "circle closest-side" (instead of the gradient default of
     farthest-corner) keeps the glow perfectly round -- farthest-corner
     stretches the gradient toward the box's corners, which is what was
     reading as a squarish/diamond glow instead of a clean circle. The
     overflow:hidden + border-radius:50% on the box itself is a second
     safety net so nothing can bleed past a circular edge either way. */
  .avatar-ambient-glow {
    position: absolute;
    inset: -20%;
    border-radius: 9999px;
    background: radial-gradient(circle, var(--avatar-glow, rgba(255,255,255,0.05)) 0%, transparent 70%);
    transition: background 0.6s ease;
    pointer-events: none;
    z-index: 0;
}
    .avatar-glow-pulse-fast {
    animation: avatarGlowPulseFast 0.9s ease-in-out infinite;
}
@keyframes avatarGlowPulseFast {
    0%, 100% { transform: scale(1); opacity: 0.75; }
    50% { transform: scale(1.18); opacity: 1; }
}

.avatar-glow-pulse-slow {
    animation: avatarGlowPulseSlow 2.2s ease-in-out infinite;
}
@keyframes avatarGlowPulseSlow {
    0%, 100% { transform: scale(1); opacity: 0.8; }
    50% { transform: scale(1.08); opacity: 1; }
}

.avatar-glow-jitter {
    animation: avatarGlowJitter 0.5s ease-in-out infinite alternate;
}
@keyframes avatarGlowJitter {
    0% { transform: scale(1); opacity: 0.8; }
    25% { transform: scale(1.1); opacity: 1; }
    50% { transform: scale(0.95); opacity: 0.7; }
    75% { transform: scale(1.15); opacity: 0.9; }
    100% { transform: scale(1); opacity: 0.8; }
}

@media (prefers-reduced-motion: reduce) {
    .avatar-glow-pulse-fast, .avatar-glow-pulse-slow, .avatar-glow-jitter {
        animation: none;
    }
}

  /* Soft blurred ellipse under the mascot's feet so it reads as standing
     on something instead of floating in a void. */
  .avatar-ground-shadow {
    position: absolute;
    bottom: 6%;
    left: 50%;
    width: 55%;
    height: 14px;
    transform: translateX(-50%);
    background: rgba(0, 0, 0, 0.6);
    filter: blur(8px);
    border-radius: 9999px;
    opacity: 0.5;
    z-index: 0;
  }

  /* Idle orb: slow breathing scale so the black panel doesn't feel static */
  .avatar-orb-idle {
    animation: avatarBreathe 4.5s ease-in-out infinite;
  }
  @keyframes avatarBreathe {
    0%, 100% { transform: translateY(0) scale(1, 1); }
    50% { transform: translateY(-4px) scale(0.98, 1.02); }
  }

  /* Away state: noticeably slower and shallower than the normal idle
     breathing, paired with reduced opacity (applied inline via the
     mascot's className in AvatarPanel) -- reads as "resting", not just
     a slowed-down version of being awake. */
  .avatar-away-breathe {
    animation: avatarAwayBreathe 7s ease-in-out infinite;
  }
  @keyframes avatarAwayBreathe {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.02); }
  }

  /* Applied to a separate wrapping element from avatar-orb-idle so the
     two animations compose instead of overwriting each other's
     transform -- CSS animations can't independently animate scale on
     one keyframe set and rotate on another applied to the same element. */
  .avatar-mascot-sway {
    animation: avatarSway 5s ease-in-out infinite;
    transform-origin: 50% 85%; /* pivot near the feet, like a gentle weight-shift rather than spinning around the center */
  }
  @keyframes avatarSway {
    0%, 100% { transform: rotate(-1deg); }
    50% { transform: rotate(1deg); }
  }

  /* Small "pop" when the mascot lands back on idle after thinking/
     speaking/listening, so the transition reads as a reaction rather
     than an abrupt cut. Triggered by adding/removing this class rather
     than a remount, since remounting here would also restart the sway/
     breathing loops from a jarring first frame. */
  .avatar-reaction-bounce {
    animation: avatarSquash 0.4s cubic-bezier(0.25, 1, 0.5, 1) 1;
  }
  @keyframes avatarSquash {
    0% { transform: scale(1); }
    30% { transform: scale(1.05, 0.95); }
    60% { transform: scale(0.95, 1.05); }
    100% { transform: scale(1); }
  }

  @media (prefers-reduced-motion: reduce) {
    .avatar-orb-idle, .avatar-mascot-sway, .avatar-reaction-bounce, .avatar-away-breathe {
      animation: none;
    }
  }

  /* Crossfade between the orb and the profile card */
  .avatar-swap-enter {
    animation: avatarSwapIn 0.35s cubic-bezier(0.16, 1, 0.3, 1);
  }
  @keyframes avatarSwapIn {
    from { opacity: 0; transform: translateY(6px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  @media (prefers-reduced-motion: reduce) {
    .avatar-orb-idle, .avatar-swap-enter {
      animation: none;
    }
  }

  /* Same "just logged in" glow as the ring below, but sized as a
     soft drop-shadow bloom instead of a box-shadow ring -- the mascot
     artwork isn't a filled circle like the old orb, so a box-shadow
     ring would show as a visible square/rect behind the character's
     transparent PNG edges. drop-shadow follows the actual alpha shape
     of the image instead. */
  .avatar-mascot-flash-ring {
    animation: avatarMascotFlashGlow 1.3s ease-out 1;
  }
  @keyframes avatarMascotFlashGlow {
    0% { filter: drop-shadow(0 0 0px rgba(52, 211, 153, 0)); }
    30% { filter: drop-shadow(0 0 18px rgba(52, 211, 153, 0.85)); }
    100% { filter: drop-shadow(0 0 0px rgba(52, 211, 153, 0)); }
  }

  @media (prefers-reduced-motion: reduce) {
    .avatar-mascot-flash-ring {
      animation: none;
    }
  }

  /* Thinking-state indicator dots in AvatarPanel -- same bounce rhythm as
     TypingIndicator's dots, but white-themed since this sits on the
     avatar panel's solid black background rather than a white chat
     bubble. */
  .avatar-thinking-dot {
    animation: typingDot 1s ease-in-out infinite;
  }
  @keyframes typingDot {
    0%, 80%, 100% { opacity: 0.25; transform: translateY(0); }
    40% { opacity: 1; transform: translateY(-2px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .avatar-thinking-dot {
      animation: none;
    }
  }

  /* Plays once on logout, timed to roughly match the 700ms delay
     handleLogout waits before reloading the page -- a cool blue-grey
     glow (vs. the warm emerald of the login flash) so the two read as
     mirror-opposite moments rather than the same animation reused. */
  .avatar-farewell-glow {
    animation: avatarFarewellGlow 0.7s ease-out 1;
  }
  @keyframes avatarFarewellGlow {
    0% { filter: drop-shadow(0 0 0px rgba(148, 163, 184, 0)); opacity: 1; }
    40% { filter: drop-shadow(0 0 16px rgba(148, 163, 184, 0.8)); opacity: 1; }
    100% { filter: drop-shadow(0 0 0px rgba(148, 163, 184, 0)); opacity: 0.55; }
  }

  @media (prefers-reduced-motion: reduce) {
    .avatar-farewell-glow {
      animation: none;
    }
  }

  /* Audio visualizer styling */
  .visualizer-container {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 3px;
    height: 16px;
    margin-top: 6px;
  }
  .visualizer-bar {
    width: 3px;
    height: 100%;
    background-color: rgba(255, 255, 255, 0.75);
    border-radius: 9999px;
    animation: bounceVisualizer 0.8s ease-in-out infinite alternate;
    transform-origin: bottom;
  }
  @keyframes bounceVisualizer {
    0% { transform: scaleY(0.2); }
    100% { transform: scaleY(1); }
  }

  /* Quick click response */
  .avatar-click-bounce {
    animation: clickBounce 0.4s cubic-bezier(0.25, 1, 0.5, 1) 1;
  }
  @keyframes clickBounce {
    0% { transform: scale(1); }
    30% { transform: scale(0.88, 1.12); }
    60% { transform: scale(1.08, 0.92); }
    100% { transform: scale(1); }
  }
`;
