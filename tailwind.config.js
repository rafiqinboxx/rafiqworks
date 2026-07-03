/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Locked palette (Section 3)
        oatmeal: {
          DEFAULT: "#EDE6D9", // base / background
          // Subtle deeper warm step for the alternating section rhythm. NOT a
          // new hue, just a gently darker warm shade of oatmeal. Single source
          // of truth for the "deeper" sections (Who I Am, How I Work, Writing);
          // tweak this one value to adjust the contrast of the alternation.
          deep: "#E5DAC6",
        },
        tan: "#C9A88A", // warm mid-tone, cards/accents
        brown: "#8A6F5C", // deeper warm accent
        sage: "#7C9A92", // cool balancing accent (links/highlights)
        teal: {
          DEFAULT: "#5E8B86", // deeper cool accent (his shirt); large elements + button fills
          // Small uppercase eyebrow/label text only: same hue, ~1/3 toward ink so
          // small labels clear the 4.5:1 contrast floor on the warm oatmeal.
          deep: "#516A64",
        },
        ink: "#3A2E26", // text, deep warm brown (not pure black)
      },
      fontFamily: {
        display: ['"Spectral"', "Georgia", "serif"],
        sans: ['"Hanken Grotesk"', "system-ui", "sans-serif"],
      },
      fontSize: {
        // confident display scale
        hero: ["clamp(2.75rem, 7vw, 6.5rem)", { lineHeight: "1.02", letterSpacing: "-0.01em" }],
        summit: ["clamp(2.25rem, 5.5vw, 5rem)", { lineHeight: "1.05", letterSpacing: "-0.01em" }],
        section: ["clamp(1.75rem, 3.5vw, 3rem)", { lineHeight: "1.1" }],
      },
      boxShadow: {
        lift: "0 18px 50px -20px rgba(58, 46, 38, 0.35)",
        sage: "0 0 0 1px rgba(124, 154, 146, 0.35), 0 22px 48px -22px rgba(94, 139, 134, 0.55)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
