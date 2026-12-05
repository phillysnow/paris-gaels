/**
 * The site borrows the Paris Métro idea: each audience rides its own "line",
 * with its own colour. Editors pick the line on a slice; components read the
 * matching classes from here.
 */
export type Line = "red" | "yellow" | "green" | "blue";

export const lineStyles: Record<Line, { bg: string; text: string; onBg: string; border: string }> = {
	red: { bg: "bg-pg-red", text: "text-pg-red-soft", onBg: "text-white", border: "border-pg-red" },
	yellow: { bg: "bg-pg-gold", text: "text-pg-gold", onBg: "text-pg-navy", border: "border-pg-gold" },
	green: { bg: "bg-pg-green", text: "text-[#4fd08a]", onBg: "text-white", border: "border-pg-green" },
	blue: { bg: "bg-pg-royal", text: "text-[#8fb0ff]", onBg: "text-white", border: "border-pg-royal" },
};

export function line(value: string | null | undefined): (typeof lineStyles)[Line] {
	return lineStyles[(value as Line) in lineStyles ? (value as Line) : "red"];
}

/** The number shown in a line's roundel: 1 for the first line on the page, and so on. */
export const lineNumber: Record<Line, string> = { red: "1", yellow: "2", green: "3", blue: "4" };
