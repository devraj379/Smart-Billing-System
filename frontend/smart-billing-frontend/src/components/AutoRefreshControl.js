import React, { useEffect, useState } from "react";
import {
    AUTO_REFRESH_EVENT,
    getStoredAutoRefreshMs,
    setStoredAutoRefreshMs
} from "../hooks/useAutoRefresh";

function AutoRefreshControl({ onRefresh, refreshing = false }) {
    const [intervalMs, setIntervalMs] = useState(getStoredAutoRefreshMs);

    useEffect(() => {
        const syncInterval = (event) => {
            const next = Number(event?.detail);
            setIntervalMs(
                Number.isFinite(next) && next >= 0 ? next : getStoredAutoRefreshMs()
            );
        };

        window.addEventListener(AUTO_REFRESH_EVENT, syncInterval);
        return () => {
            window.removeEventListener(AUTO_REFRESH_EVENT, syncInterval);
        };
    }, []);

    const isEnabled = intervalMs > 0;

    return (
        <div className="auto-refresh-control">
            <span
                className={`auto-refresh-dot${isEnabled ? " active" : ""}`}
                title={isEnabled ? `Live every ${intervalMs / 1000}s` : "Auto-refresh paused"}
            />
            <span className="auto-refresh-label">Auto-refresh</span>
            <select
                className="auto-refresh-select"
                aria-label="Auto refresh interval"
                value={intervalMs}
                onChange={(e) => setStoredAutoRefreshMs(Number(e.target.value))}
            >
                <option value={0}>Off</option>
                <option value={10000}>10s</option>
                <option value={30000}>30s</option>
                <option value={60000}>60s</option>
            </select>
            {onRefresh && (
                <button
                    type="button"
                    className="auto-refresh-now-btn"
                    onClick={onRefresh}
                    disabled={refreshing}
                    title="Refresh now"
                >
                    {refreshing ? "..." : "↻"}
                </button>
            )}
        </div>
    );
}

export default AutoRefreshControl;
