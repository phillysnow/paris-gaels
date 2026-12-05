import { useSyncExternalStore } from "react";

/**
 * Shared score for the homepage game. The GameHero slice writes to it and
 * other slices (Doors) read it, so a score can "light up" content further down
 * the page without the slices knowing about each other.
 */
export type Score = { goals: number; points: number };

const initial: Score = { goals: 0, points: 0 };
let current: Score = initial;
const listeners = new Set<() => void>();

export const scoreStore = {
	get: (): Score => current,
	add(kind: "goal" | "point") {
		current = {
			goals: current.goals + (kind === "goal" ? 1 : 0),
			points: current.points + (kind === "point" ? 1 : 0),
		};
		listeners.forEach((l) => l());
	},
	subscribe(listener: () => void) {
		listeners.add(listener);
		return () => listeners.delete(listener);
	},
};

export function useScore(): Score {
	return useSyncExternalStore(scoreStore.subscribe, scoreStore.get, () => initial);
}

/** GAA scoreline, e.g. 1-04 (goals-points). */
export function formatScore({ goals, points }: Score): string {
	return `${goals}-${String(points).padStart(2, "0")}`;
}
