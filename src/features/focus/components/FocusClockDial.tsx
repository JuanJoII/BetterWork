import { type FocusClockMode, formatClock } from "../formatFocusTime";

interface FocusClockDialProps {
	clockMode: FocusClockMode;
	timerDuration: number;
	secondsRemaining: number;
	elapsedSeconds: number;
	timerRunning: boolean;
	hasProgress: boolean;
}

const CIRCLE_RADIUS = 78;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

export default function FocusClockDial({
	clockMode,
	timerDuration,
	secondsRemaining,
	elapsedSeconds,
	timerRunning,
	hasProgress,
}: FocusClockDialProps) {
	const isStopwatch = clockMode === "stopwatch";
	const displayedSeconds = isStopwatch ? elapsedSeconds : secondsRemaining;
	const hasHours = displayedSeconds >= 3600;

	const progressRatio = isStopwatch
		? elapsedSeconds === 0
			? 0
			: (elapsedSeconds % 60) / 60 || 1
		: secondsRemaining / (timerDuration * 60);
	const strokeDashoffset =
		CIRCLE_CIRCUMFERENCE - progressRatio * CIRCLE_CIRCUMFERENCE;
	const skipRingTransition = isStopwatch && elapsedSeconds % 60 === 1;

	const statusLabel = timerRunning
		? isStopwatch
			? "Cronometrando"
			: "En curso"
		: hasProgress
			? "En pausa"
			: "Listo";

	return (
		<div className="relative mb-6 flex items-center justify-center">
			<svg className="h-48 w-48 rotate-[-90deg]" role="presentation">
				<title>
					{isStopwatch
						? "Progreso del Cronómetro"
						: "Progreso del Temporizador"}
				</title>
				<circle
					cx="96"
					cy="96"
					r={CIRCLE_RADIUS}
					className="stroke-slate-900/10 dark:stroke-white/12 fill-none"
					strokeWidth="6"
				/>
				<circle
					cx="96"
					cy="96"
					r={CIRCLE_RADIUS}
					className={`fill-none ${
						isStopwatch
							? "stroke-purple-600 dark:stroke-purple-400"
							: "stroke-amber-500 dark:stroke-[#eab308]"
					} ${
						skipRingTransition
							? "transition-none"
							: "transition-[stroke-dashoffset,stroke] duration-300"
					}`}
					strokeWidth="7"
					strokeDasharray={CIRCLE_CIRCUMFERENCE}
					strokeDashoffset={strokeDashoffset}
					strokeLinecap="round"
				/>
			</svg>
			<div className="absolute flex flex-col items-center">
				<span
					className={`font-mono font-black tracking-tight tabular-nums text-[var(--sea-ink)] ${
						hasHours ? "text-3xl" : "text-4xl"
					}`}
				>
					{formatClock(displayedSeconds)}
				</span>
				<span
					className={`mt-1 text-[10px] font-black uppercase tracking-widest ${
						isStopwatch
							? "text-purple-700 dark:text-purple-300/90"
							: "text-amber-700 dark:text-yellow-400/85"
					}`}
				>
					{statusLabel}
				</span>
			</div>
		</div>
	);
}
