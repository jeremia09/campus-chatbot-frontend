export function nowTime() {
    return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatSessionTime(iso) {
    if (!iso) return "";
    // SQLite datetime('now') returns "YYYY-MM-DD HH:MM:SS" (UTC, no
    // timezone suffix) -- append "Z" so the browser parses it as UTC
    // instead of assuming local time.
    const d = new Date(iso.includes("T") ? iso : `${iso.replace(" ", "T")}Z`);
    if (isNaN(d.getTime())) return iso;
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    return sameDay
        ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
        : d.toLocaleDateString([], { month: "short", day: "numeric" });
}
