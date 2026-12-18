export type FocusClockMode = "timer" | "stopwatch";

export const DURATION_PRESETS = [25, 45, 60] as const;

export function formatClock(secs: number): string {
	const safeSecs = Math.max(0, Math.floor(secs));
	const hours = Math.floor(safeSecs / 3600);
	const mins = Math.floor((safeSecs % 3600) / 60);
	const rem = safeSecs % 60;
	if (hours > 0) {
		return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${rem.toString().padStart(2, "0")}`;
	}
	return `${mins.toString().padStart(2, "0")}:${rem.toString().padStart(2, "0")}`;
}

export function formatFocusedTotal(totalSeconds: number): string {
	const safeSecs = Math.max(0, Math.floor(totalSeconds));
	if (safeSecs === 0) return "0 min";
	if (safeSecs < 60) return `${safeSecs} s`;
	const hours = Math.floor(safeSecs / 3600);
	const mins = Math.floor((safeSecs % 3600) / 60);
	const rem = safeSecs % 60;
	if (hours > 0) {
		return mins > 0 ? `${hours} h ${mins} min` : `${hours} h`;
	}
	return rem > 0 ? `${mins} min ${rem} s` : `${mins} min`;
}
