import { CheckCircle, Clock, Plus, Zap } from "lucide-react";
import { useRef, useState } from "react";
import type { Project, Task } from "../../types/kanban";
import ShockwaveWrapper from "./ShockwaveWrapper";
import TaskCard from "./TaskCard";

interface ColumnConfig {
	readonly id: string;
	readonly title: string;
	readonly subtitle: string;
	readonly color: string;
}

interface KanbanColumnProps {
	column: ColumnConfig;
	tasks: Task[];
	projects: Project[];
	currentProjectId: string;
	editingTaskId?: string | null;
	mobileSelectedTaskId?: string | null;
	mobileDraggingTaskId?: string | null;
	isDraggingFromOtherColumn: boolean;
	onDragOver: (e: React.DragEvent) => void;
	onDrop: () => void;
	onAddCard: () => void;
	onDragStart: (id: string) => void;
	onDragEnd: () => void;
	onMobileToggleSelect?: (task: Task) => void;
	onMobileDragStart?: (task: Task, clientX: number, clientY: number) => void;
	onFocusClick: (id: string) => void;
	onMoveTask: (id: string, direction: "forward" | "backward") => void;
	onEditTask: (task: Task, e: React.MouseEvent) => void;
	onDeleteTask: (id: string, e: React.MouseEvent) => void;
	onCompleteTask: (id: string, e: React.MouseEvent) => void;
}

const COLUMN_OVERLAY_THEME = {
	pendiente: {
		Icon: Clock,
		containerRing:
			"border-purple-500/80 dark:border-purple-400/90 shadow-[0_0_0_2px_rgba(147,51,234,0.22),0_0_32px_rgba(147,51,234,0.14)] dark:shadow-[0_0_0_2px_rgba(192,132,252,0.3),0_0_40px_rgba(192,132,252,0.18)]",
		draggingHint:
			"border-dashed border-purple-500/50 dark:border-purple-400/55",
		overlayBorder: "border-purple-500/70 dark:border-purple-400/80",
		badge:
			"border-purple-500/45 bg-purple-500/12 text-purple-700 dark:border-purple-400/50 dark:bg-purple-400/15 dark:text-purple-300 shadow-[0_0_24px_rgba(147,51,234,0.2)] dark:shadow-[0_0_32px_rgba(192,132,252,0.32)]",
		title: "text-purple-700 dark:text-purple-300",
	},
	"en-proceso": {
		Icon: Zap,
		containerRing:
			"border-amber-500/85 dark:border-yellow-400/90 shadow-[0_0_0_2px_rgba(245,158,11,0.25),0_0_32px_rgba(245,158,11,0.16)] dark:shadow-[0_0_0_2px_rgba(250,204,21,0.3),0_0_40px_rgba(250,204,21,0.18)]",
		draggingHint: "border-dashed border-amber-500/55 dark:border-yellow-400/55",
		overlayBorder: "border-amber-500/75 dark:border-yellow-400/80",
		badge:
			"border-amber-500/45 bg-amber-400/20 text-amber-700 dark:border-yellow-400/50 dark:bg-yellow-400/15 dark:text-yellow-300 shadow-[0_0_24px_rgba(245,158,11,0.2)] dark:shadow-[0_0_32px_rgba(250,204,21,0.32)]",
		title: "text-amber-700 dark:text-yellow-300",
	},
	finalizado: {
		Icon: CheckCircle,
		containerRing:
			"border-emerald-500/85 dark:border-emerald-400/90 shadow-[0_0_0_2px_rgba(16,185,129,0.24),0_0_32px_rgba(16,185,129,0.15)] dark:shadow-[0_0_0_2px_rgba(52,211,153,0.3),0_0_40px_rgba(52,211,153,0.18)]",
		draggingHint:
			"border-dashed border-emerald-500/55 dark:border-emerald-400/55",
		overlayBorder: "border-emerald-500/75 dark:border-emerald-400/80",
		badge:
			"border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/50 dark:bg-emerald-400/15 dark:text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.2)] dark:shadow-[0_0_32px_rgba(52,211,153,0.32)]",
		title: "text-emerald-700 dark:text-emerald-300",
	},
} as const;

export default function KanbanColumn({
	column: col,
	tasks: colTasks,
	projects,
	currentProjectId,
	editingTaskId,
	mobileSelectedTaskId = null,
	mobileDraggingTaskId = null,
	isDraggingFromOtherColumn,
	onDragOver,
	onDrop,
	onAddCard,
	onDragStart,
	onDragEnd,
	onMobileToggleSelect,
	onMobileDragStart,
	onFocusClick,
	onMoveTask,
	onEditTask,
	onDeleteTask,
	onCompleteTask,
}: KanbanColumnProps) {
	const [isDragOver, setIsDragOver] = useState(false);
	const dragDepthRef = useRef(0);

	const showDropOverlay = isDragOver && isDraggingFromOtherColumn;
	const overlayTheme =
		COLUMN_OVERLAY_THEME[col.id as keyof typeof COLUMN_OVERLAY_THEME] ??
		COLUMN_OVERLAY_THEME["en-proceso"];
	const OverlayIcon = overlayTheme.Icon;

	const handleDragEnter = (e: React.DragEvent) => {
		if (!isDraggingFromOtherColumn) return;
		e.preventDefault();
		dragDepthRef.current += 1;
		setIsDragOver(true);
	};

	const handleColumnDragOver = (e: React.DragEvent) => {
		onDragOver(e);
		if (isDraggingFromOtherColumn && !isDragOver) {
			setIsDragOver(true);
		}
	};

	const handleDragLeave = () => {
		if (!isDraggingFromOtherColumn) {
			dragDepthRef.current = 0;
			setIsDragOver(false);
			return;
		}
		dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
		if (dragDepthRef.current === 0) {
			setIsDragOver(false);
		}
	};

	const handleColumnDrop = (e: React.DragEvent) => {
		e.preventDefault();
		dragDepthRef.current = 0;
		setIsDragOver(false);
		onDrop();
	};

	return (
		/* biome-ignore lint/a11y/noStaticElementInteractions: drag-and-drop columns container */
		<div
			data-kanban-column
			onDragEnter={handleDragEnter}
			onDragOver={handleColumnDragOver}
			onDragLeave={handleDragLeave}
			onDrop={handleColumnDrop}
			className={`relative overflow-hidden flex flex-col rounded-3xl border bg-[var(--surface-strong)]/75 backdrop-blur-sm p-4 sm:p-5 shadow-sm dot-grid min-h-[420px] md:min-h-[520px] lg:min-h-[min(calc(100vh-9.5rem),60rem)] w-full shrink-0 snap-center md:w-auto md:shrink transition-[border-color,box-shadow] duration-200 ${
				showDropOverlay
					? overlayTheme.containerRing
					: isDraggingFromOtherColumn
						? overlayTheme.draggingHint
						: "border-[var(--line)]"
			}`}
		>
			{/* Interactive Drop Overlay when dragging a task from another column */}
			{showDropOverlay && (
				<div
					className={`pointer-events-none absolute inset-3 z-30 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed ${overlayTheme.overlayBorder} bg-white/80 dark:bg-slate-950/70 px-4 text-center backdrop-blur-md`}
				>
					<div
						className={`mb-4 flex h-18 w-18 items-center justify-center rounded-full border ${overlayTheme.badge}`}
					>
						<OverlayIcon className="h-9 w-9" />
					</div>
					<p
						className={`display-title m-0 text-xl sm:text-2xl font-black tracking-tight ${overlayTheme.title}`}
					>
						Mover a {col.title}
					</p>
				</div>
			)}

			{/* Column Header */}
			<div className="mb-4 flex items-center justify-between border-b border-[var(--line)] pb-4">
				<div>
					<h2 className="display-title m-0 text-lg sm:text-xl font-black tracking-tight text-[var(--sea-ink)]">
						{col.title}
					</h2>
					<span className="text-xs sm:text-[13px] font-bold text-[var(--sea-ink-soft)]">
						{col.subtitle}
					</span>
				</div>
				<span className="flex h-7 min-w-7 px-1.5 items-center justify-center rounded-full bg-amber-400/20 text-xs font-black text-amber-800 border border-amber-500/35 dark:bg-yellow-400/20 dark:text-yellow-400 dark:border-yellow-400/35 shadow-[0_0_10px_rgba(234,179,8,0.15)]">
					{colTasks.length}
				</span>
			</div>

			{/* Top Add Card trigger */}
			<button
				type="button"
				onClick={onAddCard}
				className="mb-4 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-amber-500/40 bg-amber-400/10 py-2.5 sm:py-3 text-xs sm:text-[13px] font-extrabold text-amber-800 hover:border-amber-500 hover:bg-amber-400/20 dark:border-yellow-500/20 dark:bg-yellow-500/5 dark:text-yellow-400 dark:hover:border-yellow-400 dark:hover:bg-yellow-400/10 transition cursor-pointer"
			>
				<Plus className="h-4 w-4" />
				<span>Añadir Nota</span>
			</button>

			{/* Sticky Notes Stack */}
			<div className="flex flex-1 flex-col gap-5">
				{colTasks.length > 0 ? (
					colTasks.map((task) => {
						const projectOfTask = projects.find((p) => p.id === task.projectId);

						return (
							<ShockwaveWrapper key={task.id} id={task.id}>
								<TaskCard
									task={task}
									projectOfTask={projectOfTask}
									currentProjectId={currentProjectId}
									colId={col.id}
									isEditing={editingTaskId === task.id}
									isMobileSelected={mobileSelectedTaskId === task.id}
									isMobileDragging={mobileDraggingTaskId === task.id}
									onDragStart={() => onDragStart(task.id)}
									onDragEnd={onDragEnd}
									onMobileToggleSelect={onMobileToggleSelect}
									onMobileDragStart={onMobileDragStart}
									onFocusClick={() => onFocusClick(task.id)}
									onMoveTask={(dir) => onMoveTask(task.id, dir)}
									onEditTask={(e) => onEditTask(task, e)}
									onDeleteTask={(e) => onDeleteTask(task.id, e)}
									onCompleteTask={(e) => onCompleteTask(task.id, e)}
								/>
							</ShockwaveWrapper>
						);
					})
				) : (
					<div className="flex flex-1 flex-col items-center justify-center py-16 text-center text-[var(--sea-ink-soft)] border border-dashed border-[var(--line)] rounded-2xl opacity-60 bg-[var(--surface-strong)]/5">
						<CheckCircle className="h-7 w-7 opacity-30 mb-2" />
						<span className="text-xs font-bold">Columna vacía</span>
					</div>
				)}
			</div>
		</div>
	);
}
