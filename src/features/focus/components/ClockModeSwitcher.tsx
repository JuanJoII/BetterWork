import { Hourglass, Timer } from "lucide-react";
import { memo } from "react";
import type { FocusClockMode } from "../formatFocusTime";

interface ClockModeSwitcherProps {
	clockMode: FocusClockMode;
	disabled: boolean;
	onChangeMode: (mode: FocusClockMode) => void;
}

const ClockModeSwitcher = memo(function ClockModeSwitcher({
	clockMode,
	disabled,
	onChangeMode,
}: ClockModeSwitcherProps) {
	const isStopwatch = clockMode === "stopwatch";

	return (
		<div
			role="tablist"
			aria-label="Modo de tiempo"
			className="mb-6 inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white/95 dark:border-white/12 dark:bg-slate-950/80 p-1 shadow-xs"
		>
			<button
				type="button"
				role="tab"
				aria-selected={!isStopwatch}
				disabled={disabled}
				title={
					disabled
						? "Pausa para cambiar de modo"
						: "Cuenta regresiva con duración fija"
				}
				onClick={() => onChangeMode("timer")}
				className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
					!isStopwatch
						? "bg-amber-400 text-slate-950 shadow-sm dark:bg-yellow-300"
						: "text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
				}`}
			>
				<Hourglass className="h-3.5 w-3.5" />
				<span>Temporizador</span>
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={isStopwatch}
				disabled={disabled}
				title={
					disabled
						? "Pausa para cambiar de modo"
						: "Cuenta ascendente de tiempo libre"
				}
				onClick={() => onChangeMode("stopwatch")}
				className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
					isStopwatch
						? "bg-purple-600 text-white shadow-sm dark:bg-purple-400 dark:text-slate-950"
						: "text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
				}`}
			>
				<Timer className="h-3.5 w-3.5" />
				<span>Cronómetro</span>
			</button>
		</div>
	);
});

export default ClockModeSwitcher;
