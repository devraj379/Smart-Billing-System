import React from "react";
import qenzioLogo from "../assets/qenzio-logo.png";

/**
 * Reusable QENZIO brand lockup: shopping-bag/cursor icon followed by the
 * geometric QENZIO wordmark with its signature blue accent segment on the "O".
 */
function QenzioBrand({
    variant = "dark",
    compact = false,
    size = "md",
    onClick
}) {
    const isLight = variant === "light";
    const textColor = isLight ? "#ffffff" : "#0f172a";
    const accentColor = isLight ? "#38bdf8" : "#0284c7";

    const heights = {
        sm: { box: 32, wordmark: 18 },
        md: { box: 36, wordmark: 21 },
        lg: { box: 46, wordmark: 26 }
    };
    const dims = heights[size] || heights.md;

    return (
        <div
            className={`qenzio-brand qenzio-brand-${variant}${onClick ? " clickable" : ""}`}
            onClick={onClick}
            title="QENZIO"
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: size === "lg" ? "12px" : "9px",
                cursor: onClick ? "pointer" : "default",
                userSelect: "none",
                flexShrink: 0
            }}
        >
            <span
                style={{
                    width: `${dims.box}px`,
                    height: `${dims.box}px`,
                    borderRadius: size === "lg" ? "12px" : "9px",
                    background: "#ffffff",
                    border: isLight
                        ? "1px solid rgba(255, 255, 255, 0.35)"
                        : "1px solid #bae6fd",
                    boxShadow: isLight
                        ? "0 4px 12px rgba(7, 89, 133, 0.25)"
                        : "0 2px 8px rgba(2, 132, 199, 0.12)",
                    overflow: "hidden",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0
                }}
            >
                <img
                    src={qenzioLogo}
                    alt="QENZIO Logo"
                    style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        transform: "scale(1.28)"
                    }}
                />
            </span>

            {!compact && (
                <svg
                    viewBox="0 0 205 40"
                    height={dims.wordmark}
                    role="img"
                    aria-label="QENZIO"
                    style={{ display: "block", width: "auto" }}
                >
                    {/* Q */}
                    <circle
                        cx="19"
                        cy="20"
                        r="13.2"
                        fill="none"
                        stroke={textColor}
                        strokeWidth="5"
                    />
                    <line
                        x1="20"
                        y1="21"
                        x2="33.5"
                        y2="34.5"
                        stroke={textColor}
                        strokeWidth="5"
                        strokeLinecap="butt"
                    />

                    {/* E */}
                    <path
                        d="M65 8.5 H45.5 V31.5 H65 M45.5 20 H61.5"
                        fill="none"
                        stroke={textColor}
                        strokeWidth="5"
                        strokeLinejoin="round"
                        strokeLinecap="butt"
                    />

                    {/* N */}
                    <path
                        d="M77 34 V8.5 L97 31.5 V6"
                        fill="none"
                        stroke={textColor}
                        strokeWidth="5"
                        strokeLinejoin="round"
                        strokeLinecap="butt"
                    />

                    {/* Z */}
                    <path
                        d="M110 8.5 H132 L110 31.5 H133"
                        fill="none"
                        stroke={textColor}
                        strokeWidth="5"
                        strokeLinejoin="round"
                        strokeLinecap="butt"
                    />

                    {/* I */}
                    <line
                        x1="145"
                        y1="6"
                        x2="145"
                        y2="34"
                        stroke={textColor}
                        strokeWidth="5"
                        strokeLinecap="butt"
                    />

                    {/* O (with signature blue upper-right segment) */}
                    <path
                        d="M189.5 19.2 A13.2 13.2 0 1 1 183.2 8.7"
                        fill="none"
                        stroke={textColor}
                        strokeWidth="5"
                        strokeLinecap="butt"
                    />
                    <path
                        d="M185.1 9.9 A13.2 13.2 0 0 1 189.2 17.1"
                        fill="none"
                        stroke={accentColor}
                        strokeWidth="5"
                        strokeLinecap="butt"
                    />
                </svg>
            )}
        </div>
    );
}

export default QenzioBrand;
