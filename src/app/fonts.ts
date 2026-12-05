import { Big_Shoulders, Inter } from "next/font/google";

export const display = Big_Shoulders({
	subsets: ["latin"],
	variable: "--font-big-shoulders",
	axes: ["opsz"],
	// next/font has no fallback metrics for Big Shoulders yet.
	adjustFontFallback: false,
});

export const sans = Inter({
	subsets: ["latin"],
	variable: "--font-inter",
});

export const fontVariables = `${display.variable} ${sans.variable}`;
