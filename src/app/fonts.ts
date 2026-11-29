import { Montserrat, Source_Sans_3 } from "next/font/google";

export const display = Montserrat({
	subsets: ["latin"],
	variable: "--font-display",
	weight: ["600", "700", "800"],
});

export const sans = Source_Sans_3({
	subsets: ["latin"],
	variable: "--font-sans",
	weight: ["400", "500", "600", "700"],
});

export const fontVariables = `${display.variable} ${sans.variable}`;
