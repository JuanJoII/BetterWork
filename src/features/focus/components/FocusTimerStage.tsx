import { Target } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { Project } from "#/domain/project";
import type { Task } from "#/domain/task";
import { useResolvedTheme } from "#/shared/lib/theme";
import GradientText from "#/shared/ui/GradientText";
import { type FocusClockMode, formatFocusedTotal } from "../formatFocusTime";
import ActiveFocusCard from "./ActiveFocusCard";
import ClockModeSwitcher from "./ClockModeSwitcher";
import FocusClockControls from "./FocusClockControls";
import FocusClockDial from "./FocusClockDial";
import FocusEmptyDropZone from "./FocusEmptyDropZone";
import LiquidGlassBackground from "./LiquidGlassBackground";

export type { FocusClockMode };

interface FocusTimerStageProps {
	activeTask: Task | null;
	activeProject?: Project;
	isDraggingTask: boolean;
	clockMode: FocusClockMode;
	timerDuration: number;
	secondsRemaining: number;
	elapsedSeconds: number;
	timerRunning: boolean;
	completedSessions: number;
	totalFocusedSeconds: number;
	onDropTask: (taskId: string) => void;
	onClearActiveTask: () => void;
	onMarkFinished: (task: Task) => void;
	onChangeClockMode: (mode: FocusClockMode) => void;
	onChangeDuration: (minutes: number) => void;
	onToggleRunning: () => void;
	onResetTimer: () => void;
	onFinishSession: () => void;
}

export default function FocusTimerStage({
	activeTask,
	activeProject,
	isDraggingTask,
	clockMode,
	timerDuration,
	secondsRemaining,
	elapsedSeconds,
	timerRunning,
	completedSessions,
	totalFocusedSeconds,
	onDropTask,
	onClearActiveTask,
	onMarkFinished,
	onChangeClockMode,
	onChangeDuration,
	onToggleRunning,
	onResetTimer,
	onFinishSession,
}: FocusTimerStageProps) {
	const resolvedTheme = useResolvedTheme();
	const [isDragOver, setIsDragOver] = useState(false);
	const dragDepthRef = useRef(0);

	const isStopwatch = clockMode === "stopwatch";
	const hasProgress = isStopwatch
		? elapsedSeconds > 0
		: secondsRemaining < timerDuration * 60;
	const showDragOver = isDragOver && !timerRunning;
	const showDraggingHint = isDraggingTask && !timerRunning;

	const handleDragEnter = (e: React.DragEvent<HTMLElement>) => {
		if (timerRunning) return;
		e.preventDefault();
		dragDepthRef.current += 1;
		setIsDragOver(true);
	};

	const handleDragOver = (e: React.DragEvent<HTMLElement>) => {
		if (timerRunning) return;
		e.preventDefault();
		e.dataTransfer.dropEffect = "move";
	};

	const handleDragLeave = () => {
		if (timerRunning) {
			dragDepthRef.current = 0;
			setIsDragOver(false);
			return;
		}
		dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
		if (dragDepthRef.current === 0) {
			setIsDragOver(false);
		}
	};

	const handleDrop = (e: React.DragEvent<HTMLElement>) => {
		dragDepthRef.current = 0;
		setIsDragOver(false);
		if (timerRunning) return;
		e.preventDefault();
		const droppedId = e.dataTransfer.getData("text/plain");
		onDropTask(droppedId);
	};

	const headerTitle = activeTask
		? `Focus en ${activeTask.title}`
		: "Focus en ...";

	const gradientColors = useMemo(
		() =>
			resolvedTheme === "light"
				? ["#b45309", "#7e22ce", "#db2777", "#d97706"]
				: ["#fde047", "#c084fc", "#ec4899", "#facc15"],
		[resolvedTheme],
	);

	const canFinishSession = !isStopwatch || elapsedSeconds > 0;

	return (
		<section
			data-focus-panel
			aria-label="Zona de temporizador Focus"
			onDragEnter={handleDragEnter}
			onDragOver={handleDragOver}
			onDragLeave={handleDragLeave}
			onDrop={handleDrop}
			className={`relative flex flex-1 min-w-0 w-full flex-col justify-between overflow-hidden rounded-3xl border bg-white/90 dark:bg-slate-950/80 p-4 sm:p-8 lg:min-h-[min(calc(100vh-9.5rem),60rem)] transition-[border-color,box-shadow] duration-300 ${
				showDragOver
					? "border-amber-500/85 dark:border-yellow-400/90 shadow-[0_0_0_2px_rgba(245,158,11,0.28),0_20px_60px_rgba(245,158,11,0.16)] dark:shadow-[0_0_0_2px_rgba(250,204,21,0.35),0_24px_70px_rgba(250,204,21,0.18)]"
					: showDraggingHint
						? "border-dashed border-amber-500/60 dark:border-yellow-400/55 shadow-[0_18px_50px_rgba(15,23,42,0.08)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
						: "border-slate-900/12 dark:border-white/15 shadow-[0_18px_50px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]"
			}`}
		>
			<LiquidGlassBackground />

			{showDragOver && (
				<div className="pointer-events-none absolute inset-4 z-30 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-amber-500/75 dark:border-yellow-400/80 bg-white/92 dark:bg-slate-950/88">
					<div className="mb-4 flex h-18 w-18 items-center justify-center rounded-full border border-amber-500/45 bg-amber-400/20 text-amber-700 dark:border-yellow-400/50 dark:bg-yellow-400/15 dark:text-yellow-300 shadow-[0_0_24px_rgba(245,158,11,0.2)] dark:shadow-[0_0_32px_rgba(250,204,21,0.3)]">
						<Target className="h-9 w-9" />
					</div>
					<p className="display-title m-0 text-xl sm:text-2xl font-black tracking-tight text-amber-700 dark:text-yellow-300">
						Suelta la nota aquí
					</p>
				</div>
			)}

			<header className="relative z-10 mb-5 sm:mb-6 flex justify-center text-center">
				<GradientText
					colors={gradientColors}
					animationSpeed={7}
					className="max-w-full cursor-default"
				>
					<h1 className="display-title m-0 max-w-[92vw] sm:max-w-[26rem] lg:max-w-[34rem] truncate font-serif text-xl sm:text-3xl font-black tracking-tight">
						{headerTitle}
					</h1>
				</GradientText>
			</header>

			<div className="relative z-10 flex flex-1 flex-col items-center justify-center py-2">
				{activeTask ? (
					<div className="flex w-full flex-col items-center text-center">
						<ActiveFocusCard
							task={activeTask}
							project={activeProject}
							timerRunning={timerRunning}
							onClear={onClearActiveTask}
							onMarkFinished={onMarkFinished}
						/>

						<ClockModeSwitcher
							clockMode={clockMode}
							disabled={timerRunning}
							onChangeMode={onChangeClockMode}
						/>

						<FocusClockDial
							clockMode={clockMode}
							timerDuration={timerDuration}
							secondsRemaining={secondsRemaining}
							elapsedSeconds={elapsedSeconds}
							timerRunning={timerRunning}
							hasProgress={hasProgress}
						/>

						<FocusClockControls
							clockMode={clockMode}
							timerDuration={timerDuration}
							canFinishSession={canFinishSession}
							timerRunning={timerRunning}
							hasProgress={hasProgress}
							onChangeDuration={onChangeDuration}
							onToggleRunning={onToggleRunning}
							onResetTimer={onResetTimer}
							onFinishSession={onFinishSession}
						/>
					</div>
				) : (
					<FocusEmptyDropZone />
				)}
			</div>

			<div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-slate-900/10 dark:border-white/10 pt-4 text-xs font-bold text-[var(--sea-ink-soft)]">
				<span>Sesiones completadas: {completedSessions}</span>
				<span aria-hidden="true">•</span>
				<span>Tiempo enfocado: {formatFocusedTotal(totalFocusedSeconds)}</span>
			</div>
		</section>
	);
}
