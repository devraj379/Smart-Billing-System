import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider, useTheme, THEME_STORAGE_KEY } from "./ThemeContext";

function ThemeHarness() {
    const { theme, isDark, toggleTheme } = useTheme();
    return (
        <div>
            <span data-testid="theme-value">{theme}</span>
            <span data-testid="theme-is-dark">{String(isDark)}</span>
            <button type="button" onClick={toggleTheme}>
                Toggle Theme
            </button>
        </div>
    );
}

describe("ThemeContext", () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.removeAttribute("data-theme");
        document.documentElement.removeAttribute("data-bs-theme");
        document.body.classList.remove("dark-mode");
    });

    test("defaults to light mode and toggles to dark mode cleanly with persistence", () => {
        render(
            <ThemeProvider>
                <ThemeHarness />
            </ThemeProvider>
        );

        expect(screen.getByTestId("theme-value").textContent).toBe("light");
        expect(screen.getByTestId("theme-is-dark").textContent).toBe("false");
        expect(document.documentElement.getAttribute("data-theme")).toBe("light");
        expect(document.body.classList.contains("dark-mode")).toBe(false);

        fireEvent.click(screen.getByRole("button", { name: "Toggle Theme" }));

        expect(screen.getByTestId("theme-value").textContent).toBe("dark");
        expect(screen.getByTestId("theme-is-dark").textContent).toBe("true");
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
        expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
        expect(document.documentElement.getAttribute("data-bs-theme")).toBe("dark");
        expect(document.body.classList.contains("dark-mode")).toBe(true);
    });

    test("restores saved dark mode from localStorage on initial render", () => {
        localStorage.setItem(THEME_STORAGE_KEY, "dark");

        render(
            <ThemeProvider>
                <ThemeHarness />
            </ThemeProvider>
        );

        expect(screen.getByTestId("theme-value").textContent).toBe("dark");
        expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
        expect(document.body.classList.contains("dark-mode")).toBe(true);
    });
});
