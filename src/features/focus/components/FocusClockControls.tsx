import { Check, Pause, Play, Plus, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DURATION_PRESETS, type FocusClockMode } from "../formatFocusTime";

interface FocusClockControlsProps {
	clockMode: FocusClockMode;
	timerDuration: number;
	elapsedSeconds: number;
	timerRunning: boolean;
	hasProgress: boolean;
	onChangeDuration: (minutes: number) => void;
	onToggleRunning: () => void;
	onResetTimer: () => void;
	onFinishSession: () => void;
}

export default function FocusClockControls({
	clockMode,
	timerDuration,
	elapsedSeconds,
	timerRunning,
	hasProgress,
	onChangeDuration,
	onToggleRunning,
	onResetTimer,
	onFinishSession,
}: FocusClockControlsProps) {
	const [isCustomOpen, setIsCustomOpen] = useState(false);
	const [customMinutesInput, setCustomMinutesInput] = useState("");
	const customInputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (isCustomOpen && !timerRunning) {
			customInputRef.current?.focus();
		}
	}, [isCustomOpen, timerRunning]);

	const isStopwatch = clockMode === "stopwatch";
	const isCustomDurationActive = !DURATION_PRESETS.includes(
		timerDuration as (typeof DURATION_PRESETS)[number],
	);
	const showCustomEditor = isCustomOpen && !timerRunning;

	const primaryButtonLabel = timerRunning
		? "Pausar"
		: hasProgress
			? "Reanudar"
			: "Comenzar";

	const handleOpenCustomDuration = () => {
		if (timerRunning) return;
		setCustomMinutesInput(isCustomDurationActive ? String(timerDuration) : "");
		setIsCustomOpen(true);
	};

	const handleCustomDurationSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const parsed = Number.parseInt(customMinutesInput.trim(), 10);
		if (Number.isNaN(parsed) || parsed < 1) return;
		onChangeDuration(Math.min(180, parsed));
		setIsCustomOpen(false);
	};

	return (
		<div className="flex w-full flex-col items-center gap-4">
			{!isStopwatch && (
				<div className="flex flex-wrap items-center justify-center gap-1 rounded-full border border-slate-900/10 bg-white/80 dark:border-white/12 dark:bg-slate-950/50 p-1 backdrop-blur-md shadow-xs">
					{DURATION_PRESETS.map((mins) => (
						<button
							key={mins}
							type="button"
							onClick={() => {
								setIsCustomOpen(false);
								onChangeDuration(mins);
							}}
							disabled={timerRunning}
							className={`rounded-full px-3 sm:px-4 py-1.5 text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
								timerDuration === mins
									? "bg-amber-400 text-slate-950 shadow-sm dark:bg-yellow-300"
									: "text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
							}`}
						>
							{mins} min
						</button>
					))}

					{isCustomDurationActive && !showCustomEditor && (
						<button
							type="button"
							onClick={handleOpenCustomDuration}
							disabled={timerRunning}
							title="Editar tiempo personalizado"
							className="rounded-full bg-amber-400 dark:bg-yellow-300 px-4 py-1.5 text-xs font-extrabold text-slate-950 shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{timerDuration} min
						</button>
					)}

					{showCustomEditor ? (
						<form
							onSubmit={handleCustomDurationSubmit}
							className="inline-flex items-center gap-1 pl-1"
						>
							<input
								ref={customInputRef}
								type="number"
								min={1}
								max={180}
								inputMode="numeric"
								aria-label="Minutos personalizados"
								placeholder="min"
								value={customMinutesInput}
								onChange={(e) => setCustomMinutesInput(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Escape") {
										setIsCustomOpen(false);
									}
								}}
								className="w-14 rounded-full border border-amber-500/60 bg-white px-2.5 py-1 text-center font-mono text-xs font-black text-slate-900 outline-none focus:border-amber-500 dark:border-yellow-400/50 dark:bg-slate-900/90 dark:text-yellow-200 dark:focus:border-yellow-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
							/>
							<button
								type="submit"
								aria-label="Aplicar tiempo personalizado"
								title="Aplicar"
								className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-slate-950 transition hover:bg-amber-300 dark:bg-yellow-300 dark:hover:bg-yellow-200 cursor-pointer"
							>
								<Check className="h-3.5 w-3.5" />
							</button>
							<button
								type="button"
								onClick={() => setIsCustomOpen(false)}
								aria-label="Cancelar tiempo personalizado"
								title="Cancelar"
								className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100 cursor-pointer"
							>
								<X className="h-3.5 w-3.5" />
							</button>
						</form>
					) : (
						<button
							type="button"
							onClick={handleOpenCustomDuration}
							disabled={timerRunning}
							aria-label="Tiempo personalizado"
							title="Tiempo personalizado (1 a 180 min)"
							className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--sea-ink-soft)] transition-all hover:bg-slate-900/5 hover:text-amber-700 dark:hover:bg-white/10 dark:hover:text-yellow-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
						>
							<Plus className="h-3.5 w-3.5" />
						</button>
					)}
				</div>
			)}

			<div className="flex items-center gap-3">
				<button
					type="button"
					onClick={onToggleRunning}
					className={`flex h-12 min-w-36 items-center justify-center gap-2 rounded-full px-6 text-sm font-black transition-all active:scale-95 shadow-md cursor-pointer ${
						timerRunning
							? "bg-amber-500 text-slate-950 hover:bg-amber-400"
							: isStopwatch
								? "bg-purple-600 text-white hover:bg-purple-500 shadow-purple-600/20 dark:bg-purple-400 dark:text-slate-950 dark:hover:bg-purple-300 dark:shadow-purple-500/25"
								: "bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-amber-500/20 dark:bg-yellow-300 dark:hover:bg-yellow-200 dark:shadow-yellow-500/20"
					}`}
				>
					{timerRunning ? (
						<Pause className="h-4.5 w-4.5" />
					) : (
						<Play className="h-4.5 w-4.5" />
					)}
					<span>{primaryButtonLabel}</span>
				</button>

				<button
					type="button"
					onClick={onResetTimer}
					className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/12 bg-white/80 text-[var(--sea-ink-soft)] hover:border-amber-500/60 hover:bg-white hover:text-[var(--sea-ink)] dark:border-white/15 dark:bg-white/5 dark:hover:border-yellow-400/45 dark:hover:bg-white/10 transition-colors cursor-pointer backdrop-blur-md"
					title={isStopwatch ? "Reiniciar cronómetro" : "Reiniciar"}
					aria-label={
						isStopwatch ? "Reiniciar cronómetro" : "Reiniciar temporizador"
					}
				>
					<RotateCcw className="h-4.5 w-4.5" />
				</button>

				<button
					type="button"
					onClick={onFinishSession}
					disabled={isStopwatch && elapsedSeconds === 0}
					className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-900/12 bg-white/80 text-[var(--sea-ink-soft)] hover:border-emerald-500/60 hover:bg-emerald-500/12 hover:text-emerald-700 dark:border-white/15 dark:bg-white/5 dark:hover:border-emerald-400/50 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300 transition-colors cursor-pointer backdrop-blur-md disabled:opacity-40 disabled:cursor-not-allowed"
					title="Finalizar y registrar sesión"
					aria-label="Finalizar sesión ahora"
				>
					<Check className="h-4.5 w-4.5" />
				</button>
			</div>
		</div>
	);
}
