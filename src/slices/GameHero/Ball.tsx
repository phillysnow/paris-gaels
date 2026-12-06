import { orientation, printLines, seamPath } from "./football";

/**
 * The O'Neill's football, centred on 0 0 with radius `r`. `spin` is degrees of
 * backspin, so the ball tumbles end over end as it flies.
 */
export function Ball({ r, spin }: { r: number; spin: number }) {
	const m = orientation((spin * Math.PI) / 180);
	return (
		<>
			<defs>
				<clipPath id="pg-ball-clip">
					<circle r={r} />
				</clipPath>
			</defs>
			<circle r={r} fill="#F7F7F4" />
			<g clipPath="url(#pg-ball-clip)" style={{ fontFamily: "var(--font-display)" }}>
				{printLines(m, r).map(
					(line, i) =>
						line.opacity > 0 && (
							<text
								key={i}
								transform={line.transform}
								opacity={line.opacity}
								y={line.size * 0.36}
								textAnchor="middle"
								fontSize={line.size}
								fontWeight={line.weight}
								textLength={line.width}
								lengthAdjust="spacingAndGlyphs"
								fill="#151515"
							>
								{line.text}
							</text>
						),
				)}
			</g>
			<path d={seamPath(m, r)} fill="none" stroke="#AEB2BC" strokeWidth={Math.max(0.6, r * 0.026)} strokeLinecap="round" strokeLinejoin="round" />
			<circle r={r} fill="url(#pg-ball-shade)" />
			<circle r={r} fill="none" stroke="#C3C7D0" strokeWidth={Math.max(0.5, r * 0.012)} />
		</>
	);
}
