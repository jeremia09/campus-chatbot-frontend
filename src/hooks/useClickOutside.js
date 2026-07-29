import { useRef, useEffect } from "react";

export function useClickOutside(callback) {
    const ref = useRef(null);
    useEffect(() => {
        function handler(e) {
            if (ref.current && !ref.current.contains(e.target)) callback();
        }
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [callback]);
    return ref;
}
