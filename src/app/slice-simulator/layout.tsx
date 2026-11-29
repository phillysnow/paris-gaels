import { fontVariables } from "@/app/fonts";

import "../globals.css";

export default function SliceSimulatorLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="fr" className={fontVariables}>
			<body className="bg-white font-sans text-pg-royal antialiased">{children}</body>
		</html>
	);
}
