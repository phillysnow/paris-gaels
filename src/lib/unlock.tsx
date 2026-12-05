"use client";

import clsx from "clsx";

import { useScore } from "@/lib/score";

/**
 * Wraps a card on the homepage that "lights up" once the visitor has scored
 * enough in the game: card n unlocks after n scores.
 */
export function Unlockable({
	index,
	litClass,
	className,
	children,
}: {
	index: number;
	litClass: string;
	className?: string;
	children: React.ReactNode;
}) {
	const { goals, points } = useScore();
	const lit = goals + points > index;
	return (
		<div data-lit={lit || undefined} className={clsx("group/unlock transition-colors duration-500", className, lit ? litClass : "border-pg-rule-2")}>
			{children}
		</div>
	);
}

export function UnlockLabel({ index, locked, unlocked }: { index: number; locked: string; unlocked: string }) {
	const { goals, points } = useScore();
	const lit = goals + points > index;
	return (
		<span className={clsx("text-xs font-bold tracking-[0.1em] uppercase", lit ? "text-white" : "text-pg-mist-2")}>
			{lit ? unlocked : locked}
		</span>
	);
}
