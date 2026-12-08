/**
 * The site borrows the Paris Métro idea: each audience rides its own "line",
 * with its own colour. Editors pick the line on a slice; components read the
 * matching classes from here.
 *
 * The colours are the real Métro ones for each line's number (1 Bouton d'Or,
 * 2 Azur, 3 Olive, 4 Parme). The keys predate that and are stored in Prismic
 * documents, so they keep their old colour names.
 */
export type Line = "red" | "yellow" | "green" | "blue";

export const lineStyles: Record<Line, { bg: string; text: string; onBg: string; border: string; numeral?: string }> = {
	red: { bg: "bg-metro-1", text: "text-metro-1", onBg: "text-pg-navy", border: "border-metro-1" },
	yellow: { bg: "bg-metro-2", text: "text-[#6ba4e6]", onBg: "text-white", border: "border-metro-2" },
	// Body text on olive needs navy for contrast, but the large roundel numeral reads fine in white.
	green: { bg: "bg-metro-3", text: "text-[#b8b74f]", onBg: "text-pg-navy", border: "border-metro-3", numeral: "text-white" },
	blue: { bg: "bg-metro-4", text: "text-[#e07fc0]", onBg: "text-white", border: "border-metro-4" },
};

export function line(value: string | null | undefined): (typeof lineStyles)[Line] {
	return lineStyles[(value as Line) in lineStyles ? (value as Line) : "red"];
}

/** The number shown in a line's roundel: 1 for the first line on the page, and so on. */
export const lineNumber: Record<Line, string> = { red: "1", yellow: "2", green: "3", blue: "4" };
