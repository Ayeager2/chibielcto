// src/layout/MainNavbar.jsx
import { useTheme } from "@/theme/ThemeProvider";

export default function MainNavbar() {
    const { theme, toggleTheme } = useTheme();

    const navbarClass =
    theme === "dark"
        ? "navbar navbar-dark bg-dark"
        : "navbar navbar-light bg-light border-bottom";

    return (
        <nav className={navbarClass}>
            <div className="container-fluid d-flex align-items-center">
                <button
                    className="btn btn-outline-secondary me-2"
                    type="button"
                    data-bs-toggle="offcanvas"
                    data-bs-target="#sidebarOffcanvas"
                    aria-controls="sidebarOffcanvas"
                >
                    ☰ Tools
                </button>

                <span className="navbar-brand mb-0 h1 flex-grow-1">
                    Electronics Helper Toolkit
                </span>

                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={toggleTheme}
                >
                    {theme === "light" ? "🌙 Dark" : "☀️ Light"}
                </button>
            </div>
        </nav>
    );
}
