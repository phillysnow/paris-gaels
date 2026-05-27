interface SliceRevealProps {
  as?: React.ElementType;
  id?: string;
  className?: string;
  children: React.ReactNode;
  variant?: "default" | "centered" | "minimal" | "image";
}

export function SliceReveal({
	as: Comp = "section",
	id,
	className,
	children,
}: SliceRevealProps) {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const El = Comp as React.ComponentType<any>;
	return (
		<El id={id} className={className}>
			{children}
		</El>
	);
}
