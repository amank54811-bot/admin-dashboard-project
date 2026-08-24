/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12181B",        // near-black background
        panel: "#181F23",      // panel surface
        panel2: "#1F2A2E",     // raised surface
        line: "#2A363A",       // hairline borders
        signal: "#5EEAD4",     // teal signal accent (data/live)
        alert: "#F2795C",      // warm coral accent (warnings/destructive)
        mute: "#7E8C90",       // secondary text
        paper: "#ECEFEE",      // primary text on dark
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
        body: ["'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
