import typography from "@tailwindcss/typography";

/** @type {import('tailwindcss').Config} */
export default {
	content: [
		"./src/app/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/components/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/slices/**/*.{js,ts,jsx,tsx,mdx}",
	],
	theme: {
		extend: {
			colors: {
				pg: {
					royal: "#0D529F",
					red: "#E52D2F",
					card: "#ffffff",
				},
			},
			fontFamily: {
				display: ["var(--font-display)", "system-ui", "sans-serif"],
				sans: ["var(--font-sans)", "system-ui", "sans-serif"],
			},
			maxWidth: {
				content: "90rem",
			},
		},
	},
	plugins: [typography],
};
