import { CheckCircle, X } from "lucide-react";
import { memo } from "react";
import { getNoteToneKey, getNoteToneStyles } from "#/domain/priority";
import { getProjectDisplayName, type Project } from "#/domain/project";
import type { Task } from "#/domain/task";
import ProjectIcon from "#/features/projects/components/ProjectIcon";
import StickyNote from "#/shared/ui/StickyNote";

interface ActiveFocusCardProps {
	task: Task;
	project?: Project;
	timerRunning: boolean;
	onClear: () => void;
	onMarkFinished: (task: Task) => void;
}

const ActiveFocusCard = memo(function ActiveFocusCard({
	task,
	project,
	timerRunning,
	onClear,
	onMarkFinished,
}: ActiveFocusCardProps) {
	const isDaily = !!task.isRitual;
	const toneKey = getNoteToneKey(task);
	const tone = getNoteToneStyles(task);

	return (
		<StickyNote
			tone={toneKey}
			tapeSize="md"
			data-active-focus-card
			className="mb-6 w-full max-w-md p-5 text-left transition-colors"
		>
			<div className="mb-2 flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider">
				{isDaily ? (
					<span className={tone.metaText}>Hábito Diario</span>
				) : (
					<span />
				)}

				<div className="flex items-center gap-1.5">
					{isDaily && (
						<span className="rounded border border-purple-300 bg-purple-100 px-2 py-0.5 text-purple-800 dark:border-purple-500/40 dark:bg-purple-500/20 dark:text-purple-300 font-black">
							DAILY
						</span>
					)}
					<button
						type="button"
						onClick={onClear}
						disabled={timerRunning}
						aria-label="Quitar tarea del temporizador"
						title={
							timerRunning
								? "Pausa el reloj para cambiar de tarea"
								: "Cambiar tarea"
						}
						className="rounded-lg p-1 text-slate-500 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100 transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent"
					>
						<X className="h-3.5 w-3.5" />
					</button>
				</div>
			</div>

			<h2 className={`m-0 text-base font-black leading-snug ${tone.title}`}>
				{task.title}
			</h2>

			{task.description && (
				<p className="mt-1.5 mb-0 text-xs leading-relaxed text-slate-700 dark:text-slate-300 opacity-90 dark:opacity-85 font-medium">
					{task.description}
				</p>
			)}

			<div
				className={`mt-3.5 flex items-center justify-between gap-2 border-t pt-3 ${tone.divider}`}
			>
				{project ? (
					<span
						className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider ${tone.projectText}`}
					>
						{project.icon ? (
							<ProjectIcon
								icon={project.icon}
								className="h-3 w-3"
								emojiClassName="text-xs leading-none"
							/>
						) : (
							<span aria-hidden="true">📁</span>
						)}
						<span>{getProjectDisplayName(project)}</span>
					</span>
				) : (
					<span />
				)}

				{task.column === "finalizado" ? (
					<span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 dark:text-emerald-400">
						<CheckCircle className="h-3.5 w-3.5" />
						Finalizada
					</span>
				) : (
					<button
						type="button"
						onClick={() => onMarkFinished(task)}
						className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/12 px-2.5 py-1 text-[10px] font-black text-emerald-700 hover:bg-emerald-500/20 dark:border-emerald-400/35 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20 transition cursor-pointer"
					>
						<CheckCircle className="h-3 w-3" />
						<span>Mover a Finalizado</span>
					</button>
				)}
			</div>
		</StickyNote>
	);
});

export default ActiveFocusCard;
