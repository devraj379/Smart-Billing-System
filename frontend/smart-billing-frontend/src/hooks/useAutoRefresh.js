import { useEffect, useRef, useState } from "react";

export const AUTO_REFRESH_STORAGE_KEY = "autoRefreshIntervalMs";
export const AUTO_REFRESH_EVENT = "smartbilling:autorefresh-change";
export const DEFAULT_AUTO_REFRESH_MS = 30000;

export function getStoredAutoRefreshMs() {
    const raw = localStorage.getItem(AUTO_REFRESH_STORAGE_KEY);
    if (raw === null) {
        return DEFAULT_AUTO_REFRESH_MS;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_AUTO_REFRESH_MS;
}

export function setStoredAutoRefreshMs(ms) {
    localStorage.setItem(AUTO_REFRESH_STORAGE_KEY, String(ms));
    window.dispatchEvent(
        new CustomEvent(AUTO_REFRESH_EVENT, { detail: ms })
    );
}

/**
 * Shared auto-refresh polling hook.
 * Pauses automatically when the browser tab is hidden or `pauseWhen` is true,
 * and triggers an immediate silent refresh when the tab regains visibility.
 */
export function useAutoRefresh(callback, { pauseWhen = false } = {}) {
    const callbackRef = useRef(callback);
    const [intervalMs, setIntervalMs] = useState(getStoredAutoRefreshMs);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        const handleIntervalChange = (event) => {
            const next = Number(event?.detail);
            if (Number.isFinite(next) && next >= 0) {
                setIntervalMs(next);
            } else {
                setIntervalMs(getStoredAutoRefreshMs());
            }
        };

        window.addEventListener(AUTO_REFRESH_EVENT, handleIntervalChange);
        return () => {
            window.removeEventListener(AUTO_REFRESH_EVENT, handleIntervalChange);
        };
    }, []);

    useEffect(() => {
        if (!intervalMs || intervalMs <= 0 || pauseWhen) {
            return undefined;
        }

        const runIfVisible = () => {
            if (!document.hidden && !pauseWhen) {
                callbackRef.current?.();
            }
        };

        const timerId = window.setInterval(runIfVisible, intervalMs);

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                runIfVisible();
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            window.clearInterval(timerId);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [intervalMs, pauseWhen]);

    return {
        intervalMs,
        setIntervalMs: setStoredAutoRefreshMs
    };
}

export default useAutoRefresh;
