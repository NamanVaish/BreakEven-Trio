/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            fontFamily: {
                mono: ['"Geist Mono"', "ui-monospace", "monospace"],
                sans: ["Geist", "system-ui", "sans-serif"],
                display: ['"Bricolage Grotesque"', "Geist", "sans-serif"]
            },
            // Re-map the old palette so every existing utility class turns black + lime automatically
            colors: {
                slate: {
                    100: "#f1f4ea",
                    200: "#e1e6d6",
                    300: "#c4cab6",
                    400: "#979e88",
                    500: "#757b68",
                    600: "#545a49",
                    700: "#343929",
                    800: "#1d2018",
                    900: "#0d0f0a"
                },
                emerald: {
                    200: "#e6ffa8",
                    300: "#d7ff6b",
                    400: "#c6ff3d",
                    500: "#a6e01d"
                },
                violet: { 300: "#f1f4ea", 400: "#f1f4ea" },
                sky: { 300: "#c6ff3d", 400: "#c6ff3d" },
                rose: { 300: "#ff9d9d", 400: "#ff6b6b" },
                amber: { 300: "#ffd166", 400: "#ffb938" }
            }
        }
    },
    plugins: []
};
