import { GripVertical } from "lucide-react";
import { getNoteToneKey, getNoteToneStyles } from "../../domain/priority";
import { getProjectDisplayName, type Project } from "../../domain/project";
import { COLUMN_LABEL, getColumnConfig, type Task } from "../../domain/task";
import StickyNote from "../../shared/ui/StickyNote";
import ProjectIcon from "#/features/projects/components/ProjectIcon";

interface FocusTaskCardProps {
	task: Task;
	project?: Project;
	isActive: boolean;
	isDragging: boolean;
	isLocked: boolean;
	onSelect: (taskId: string) => void;
	onDragStart: (taskId: string) => void;
	onDragEnd: () => void;
}

export default function FocusTaskCard({
	task,
	project,
	isActive,
	isDragging,
	isLocked,
	onSelect,
	onDragStart,
	onDragEnd,
}: FocusTaskCardProps) {
	const isDaily = !!task.isRitual;
	const toneKey = getNoteToneKey(task);
	const tone = getNoteToneStyles(task);

	return (
		<StickyNote
			tone={toneKey}
			hoverable={!isLocked}
			tapeSize="sm"
			role="button"
			tabIndex={isLocked ? -1 : 0}
			draggable={!isLocked}
			aria-disabled={isLocked}
			title={isLocked ? "Pausa el reloj para cambiar de tarea" : undefined}
			onDragStart={(e) => {
				if (isLocked) {
					e.preventDefault();
					return;
				}
				e.dataTransfer.setData("text/plain", task.id);
				e.dataTransfer.effectAllowed = "move";
				onDragStart(task.id);
			}}
			onDragEnd={onDragEnd}
			onClick={() => {
				if (!isLocked) onSelect(task.id);
			}}
			onKeyDown={(e) => {
				if (isLocked) return;
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					onSelect(task.id);
				}
			}}
			aria-pressed={isActive}
			className={`group p-4 text-left transition-[border-color,background-color,box-shadow,opacity] duration-200 select-none ${
				isLocked ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing"
			} ${isLocked && !isActive ? "opacity-60" : ""} ${
				isActive ? tone.activeBottomShadow : ""
			} ${isDragging ? "opacity-45 scale-[0.98]" : ""}`}
		>
			<div className="mb-2 flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider">
				<span className={`flex items-center gap-1 ${tone.metaText}`}>
					<GripVertical
						className={`h-3.5 w-3.5 transition-opacity ${
							isLocked ? "opacity-20" : "opacity-55 group-hover:opacity-100"
						}`}
					/>
					{isDaily && <span>Hábito Diario</span>}
				</span>

				<div className="flex items-center gap-1">
					{isActive && (
						<span className="rounded border border-emerald-500/45 bg-emerald-100 px-1.5 py-0.5 text-[9px] font-black text-emerald-800 dark:border-emerald-400/45 dark:bg-emerald-500/15 dark:text-emerald-300">
							EN FOCUS
						</span>
					)}
					{isDaily && (
						<span className="rounded border border-purple-300 bg-purple-100 px-1.5 py-0.5 text-[9px] font-black text-purple-800 dark:border-purple-500/40 dark:bg-purple-500/20 dark:text-purple-300">
							DAILY
						</span>
					)}
				</div>
			</div>

			<h3
				className={`m-0 text-sm sm:text-[15px] font-black leading-snug ${tone.title}`}
			>
				{task.title}
			</h3>

			{task.description && (
				<p className="mt-1.5 mb-2.5 line-clamp-2 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300/85 font-medium">
					{task.description}
				</p>
			)}

			<div
				className={`mt-2 flex items-center justify-between gap-2 border-t pt-2.5 text-[10px] font-extrabold ${tone.divider}`}
			>
				{project ? (
					<span
						className={`flex min-w-0 items-center gap-1 uppercase tracking-wider ${tone.projectText}`}
					>
						{project.icon ? (
							<ProjectIcon
								icon={project.icon}
								className="h-3 w-3"
								emojiClassName="text-[11px] leading-none"
							/>
						) : (
							<span aria-hidden="true">📁</span>
						)}
						<span className="truncate">{getProjectDisplayName(project)}</span>
					</span>
				) : (
					<span />
				)}

				<span
					className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${getColumnConfig(task.column).statusBadge}`}
				>
					{COLUMN_LABEL[task.column]}
				</span>
			</div>
		</StickyNote>
	);
}
