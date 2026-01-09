import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    // "dark" default; tweak if you prefer light on first load
    const [theme, setTheme] = useState(
        () => localStorage.getItem("theme") || "dark",
    ); // "light" | "dark" | later "dark-purple", etc.

    useEffect(() => {
    // 1) set data-theme on <html> (for CSS vars / future stuff)
        document.documentElement.setAttribute("data-theme", theme);

        // 2) set class on <body> so your current CSS works
        document.body.classList.remove("theme-light", "theme-dark");
        document.body.classList.add(`theme-${theme}`);

        // 3) remember choice
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () =>
        setTheme((prev) => (prev === "dark" ? "light" : "dark"));

    const value = { theme, setTheme, toggleTheme };

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const ctx = useContext(ThemeContext);

    if (!ctx) {
        throw new Error("useTheme must be used inside ThemeProvider");
    }

    return ctx;
}
