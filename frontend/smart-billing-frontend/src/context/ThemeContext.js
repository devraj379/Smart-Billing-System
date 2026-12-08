import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export const THEME_STORAGE_KEY = "qenzio_theme";

export const getInitialTheme = () => {
    try {
        if (typeof window !== "undefined" && window.localStorage) {
            const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
            if (saved === "dark" || saved === "light") {
                return saved;
            }
        }
    } catch (_) {
        // Ignore storage errors (e.g. strict privacy modes)
    }
    return "light";
};

export const applyThemeToDocument = (theme) => {
    if (typeof document === "undefined") {
        return;
    }
    const normalized = theme === "dark" ? "dark" : "light";
    const root = document.documentElement;
    if (root) {
        root.setAttribute("data-theme", normalized);
        root.setAttribute("data-bs-theme", normalized);
        root.style.colorScheme = normalized;
    }
    if (document.body) {
        document.body.classList.toggle("dark-mode", normalized === "dark");
    }
};

// Apply immediately on module load so page reloads never flash light theme
applyThemeToDocument(getInitialTheme());

const ThemeContext = createContext({
    theme: "light",
    isDark: false,
    setTheme: () => {},
    toggleTheme: () => {}
});

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState(getInitialTheme);

    useEffect(() => {
        applyThemeToDocument(theme);
        try {
            if (typeof window !== "undefined" && window.localStorage) {
                window.localStorage.setItem(THEME_STORAGE_KEY, theme);
            }
        } catch (_) {
            // Ignore storage errors
        }
    }, [theme]);

    const setTheme = useCallback((nextTheme) => {
        setThemeState(nextTheme === "dark" ? "dark" : "light");
    }, []);

    const toggleTheme = useCallback(() => {
        setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
    }, []);

    const value = useMemo(
        () => ({
            theme,
            isDark: theme === "dark",
            setTheme,
            toggleTheme
        }),
        [theme, setTheme, toggleTheme]
    );

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => useContext(ThemeContext);
