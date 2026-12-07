import {
	Check,
	ChevronLeft,
	ChevronRight,
	Clock,
	Edit,
	GripHorizontal,
	Trash2,
} from "lucide-react";
import { useRef } from "react";
import type { Project, Task } from "../../types/kanban";
import { getNoteToneKey, getNoteToneStyles } from "../../utils/noteTheme";
import { getProjectDisplayName } from "../../utils/projects";
import ProjectIcon from "./ProjectIcon";

const DRAG_ACTIVATION_DISTANCE_PX = 8;

interface TaskCardProps {
	task: Task;
	projectOfTask?: Project;
	currentProjectId: string;
	colId: string;
	isEditing?: boolean;
	isMobileSelected?: boolean;
	isMobileDragging?: boolean;
	onDragStart: () => void;
	onDragEnd?: () => void;
	onMobileToggleSelect?: (task: Task) => void;
	onMobileDragStart?: (task: Task, clientX: number, clientY: number) => void;
	onFocusClick: () => void;
	onMoveTask: (direction: "forward" | "backward") => void;
	onEditTask: (e: React.MouseEvent) => void;
	onDeleteTask: (e: React.MouseEvent) => void;
	onCompleteTask: (e: React.MouseEvent) => void;
}

export default function TaskCard({
	task,
	projectOfTask,
	currentProjectId,
	colId,
	isEditing = false,
	isMobileSelected = false,
	isMobileDragging = false,
	onDragStart,
	onDragEnd,
	onMobileToggleSelect,
	onMobileDragStart,
	onFocusClick,
	onMoveTask,
	onEditTask,
	onDeleteTask,
	onCompleteTask,
}: TaskCardProps) {
	const isRitual = !!task.isRitual;
	const toneKey = getNoteToneKey(task);
	const tone = getNoteToneStyles(task);

	const pointerOriginRef = useRef<{
		x: number;
		y: number;
		startedDrag: boolean;
		pointerType: string;
	} | null>(null);
	const suppressClickRef = useRef(false);

	const isMobileScreen = () =>
		typeof window !== "undefined" && window.innerWidth < 768;

	const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
		if (!isMobileScreen() || isEditing) return;
		const target = e.target as HTMLElement | null;
		if (target?.closest("button, a, input, textarea")) return;

		pointerOriginRef.current = {
			x: e.clientX,
			y: e.clientY,
			startedDrag: false,
			pointerType: e.pointerType,
		};
	};

	const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
		const origin = pointerOriginRef.current;
		if (!origin || origin.startedDrag) return;

		const dist = Math.hypot(e.clientX - origin.x, e.clientY - origin.y);
		if (dist < DRAG_ACTIVATION_DISTANCE_PX) return;

		// Only start calm drag when this note is already focused/selected on mobile
		if (isMobileSelected && onMobileDragStart) {
			origin.startedDrag = true;
			suppressClickRef.current = true;
			if (
				typeof navigator !== "undefined" &&
				typeof navigator.vibrate === "function"
			) {
				navigator.vibrate(12);
			}
			onMobileDragStart(task, e.clientX, e.clientY);
		} else {
			// User is scrolling/swiping an unselected card — cancel tap tracking
			pointerOriginRef.current = null;
		}
	};

	const handlePointerUpOrCancel = () => {
		pointerOriginRef.current = null;
	};

	const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
		if (suppressClickRef.current) {
			suppressClickRef.current = false;
			return;
		}
		if (!isMobileScreen() || isEditing || !onMobileToggleSelect) return;
		const target = e.target as HTMLElement | null;
		if (target?.closest("button, a, input, textarea")) return;

		onMobileToggleSelect(task);
	};

	const nextColumnLabel = colId === "pendiente" ? "En Proceso" : "Finalizado";

	return (
		/* biome-ignore lint/a11y/noStaticElementInteractions: draggable and tap-selectable task card */
		/* biome-ignore lint/a11y/useKeyWithClickEvents: mobile tap-to-focus complements keyboard-accessible move buttons */
		<div
			data-task-card
			data-ritual={isRitual}
			data-note-tone={toneKey}
			data-mobile-selected={isMobileSelected ? "true" : "false"}
			draggable={!isEditing && !isMobileSelected}
			onDragStart={(e) => {
				if (isMobileScreen()) {
					e.preventDefault();
					return;
				}
				e.dataTransfer?.setData("text/plain", task.id);
				if (e.dataTransfer) {
					e.dataTransfer.effectAllowed = "move";
				}
				onDragStart();
			}}
			onDragEnd={onDragEnd}
			onPointerDown={handlePointerDown}
			onPointerMove={handlePointerMove}
			onPointerUp={handlePointerUpOrCancel}
			onPointerCancel={handlePointerUpOrCancel}
			onClick={handleCardClick}
			className={`relative rounded-2xl border p-4 sm:p-5 flex flex-col justify-between transition-[border-color,background-color,box-shadow,opacity,transform] duration-200 cursor-pointer md:cursor-grab md:active:cursor-grabbing shadow-sm select-none md:select-auto ${tone.card} ${tone.cardHover} ${
				isEditing ? "opacity-0 pointer-events-none" : ""
			} ${
				isMobileDragging
					? "opacity-40 scale-[0.98]"
					: isMobileSelected
						? "scale-[1.015] ring-2 ring-amber-500/85 dark:ring-yellow-400/85 shadow-xl z-20 touch-none"
						: ""
			}`}
		>
			{/* Tech-tape overlay */}
			<div
				className={`absolute -top-3 left-1/2 -translate-x-1/2 w-14 h-5.5 border-x shadow-sm backdrop-blur-[2px] z-10 ${tone.tape}`}
			/>

			<div>
				{/* Mobile focused hint pill */}
				{isMobileSelected && (
					<div className="md:hidden mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-400/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-amber-900 dark:border-yellow-400/35 dark:bg-yellow-400/15 dark:text-yellow-200">
						<span className="inline-flex items-center gap-1.5">
							<GripHorizontal className="h-3.5 w-3.5" />
							<span>Arrastra hacia abajo o elige columna</span>
						</span>
					</div>
				)}

				{/* Daily badge bar (regular notes communicate priority purely through color) */}
				{isRitual && (
					<div className="relative z-10 mb-3 flex items-center justify-between text-[10px] font-black uppercase tracking-wider">
						<span className={`font-black ${tone.metaText}`}>Hábito Diario</span>
						<span className="px-2 py-0.5 rounded border border-purple-300 bg-purple-100 text-purple-800 dark:border-purple-500/40 dark:bg-purple-500/20 dark:text-purple-300 font-black animate-pulse">
							DAILY
						</span>
					</div>
				)}

				<h3 className={`m-0 text-base font-black leading-snug ${tone.title}`}>
					{task.title}
				</h3>

				<p className="mt-2 mb-4 text-xs leading-relaxed opacity-90 font-medium text-slate-700 dark:text-slate-300 dark:opacity-85">
					{task.description}
				</p>

				{/* Project Indicator (only for General Board view) */}
				{currentProjectId === "all" && projectOfTask && (
					<div
						className={`mt-2 mb-3 md:mb-2 text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${tone.projectText}`}
					>
						{projectOfTask.icon ? (
							<ProjectIcon
								icon={projectOfTask.icon}
								className="h-3 w-3"
								emojiClassName="text-[11px] leading-none"
							/>
						) : (
							<span>📁</span>
						)}{" "}
						<span>{getProjectDisplayName(projectOfTask)}</span>
					</div>
				)}
			</div>

			{/* Note Footer Actions (thumb-friendly pills on mobile, compact icon bar on desktop) */}
			<div
				className={`border-t pt-3 md:pt-3.5 flex items-center justify-between md:justify-end gap-2 md:gap-1 ${tone.divider} ${tone.metaText}`}
			>
				{/* Mobile primary flow controls (left side on mobile, inline on desktop) */}
				<div className="flex items-center gap-1.5 md:gap-0.5 md:order-2">
					{colId !== "pendiente" && (
						<button
							type="button"
							onClick={() => onMoveTask("backward")}
							className={`flex h-8.5 w-8.5 md:h-auto md:w-auto items-center justify-center rounded-xl md:rounded-lg border border-current/15 md:border-transparent p-1.5 md:p-1 transition active:scale-95 cursor-pointer ${tone.iconButton}`}
							title="Mover atrás"
							aria-label="Mover atrás"
						>
							<ChevronLeft className="h-4 w-4 md:h-3.5 md:w-3.5" />
						</button>
					)}
					{colId !== "finalizado" && (
						<button
							type="button"
							onClick={() => onMoveTask("forward")}
							className={`inline-flex h-8.5 md:h-auto items-center justify-center gap-1 rounded-full md:rounded-lg border border-current/25 md:border-transparent bg-white/55 dark:bg-slate-950/35 md:bg-transparent md:dark:bg-transparent px-3 md:px-1 py-1 text-[11px] md:text-xs font-extrabold transition active:scale-95 cursor-pointer ${tone.iconButton}`}
							title="Mover adelante"
							aria-label={`Mover a ${nextColumnLabel}`}
						>
							<span className="md:hidden">{nextColumnLabel}</span>
							<ChevronRight className="h-3.5 w-3.5" />
						</button>
					)}
					{colId === "finalizado" && (
						<button
							type="button"
							onClick={(e) => {
								e.stopPropagation();
								onCompleteTask(e);
							}}
							className="inline-flex h-8.5 md:h-auto items-center justify-center gap-1 rounded-full md:rounded-lg border border-emerald-500/40 md:border-transparent bg-emerald-500/15 md:bg-transparent px-3 md:px-1 py-1 text-[11px] font-black text-emerald-700 hover:bg-emerald-500/20 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:md:bg-transparent dark:hover:bg-green-500/20 dark:text-[#39fc23] md:ml-0.5 transition active:scale-95 cursor-pointer"
							title="Completar Tarea"
						>
							<Check className="h-3.5 w-3.5" />
							<span className="md:hidden">Completar</span>
						</button>
					)}
				</div>

				{/* Secondary actions (Focus, Edit, Delete) */}
				<div className="flex items-center gap-1.5 md:gap-1 md:order-1">
					{colId !== "finalizado" && (
						<button
							type="button"
							onClick={onFocusClick}
							className={`flex h-8.5 md:h-auto items-center justify-center gap-0.5 rounded-xl md:rounded-lg border px-2.5 md:px-2 py-1 text-[10px] font-black transition active:scale-95 cursor-pointer ${tone.focusButton}`}
							title="Iniciar Deep Work"
							aria-label="Iniciar Deep Work"
						>
							<Clock className="h-3.5 w-3.5 md:h-3 md:w-3" />
							<span className="hidden sm:inline">Focus</span>
						</button>
					)}
					<button
						type="button"
						onClick={(e) => onEditTask(e)}
						className={`flex h-8.5 w-8.5 md:h-auto md:w-auto items-center justify-center rounded-xl md:rounded-lg border border-current/15 md:border-transparent p-1.5 md:p-1 md:ml-0.5 transition active:scale-95 cursor-pointer ${tone.iconButton}`}
						title="Editar"
						aria-label="Editar nota"
					>
						<Edit className="h-4 w-4 md:h-3.5 md:w-3.5" />
					</button>
					<button
						type="button"
						onClick={(e) => {
							e.stopPropagation();
							onDeleteTask(e);
						}}
						className="flex h-8.5 w-8.5 md:h-auto md:w-auto items-center justify-center rounded-xl md:rounded-lg border border-red-500/20 md:border-transparent p-1.5 md:p-1 hover:bg-red-500/15 text-red-600/85 hover:text-red-700 dark:hover:bg-red-500/20 dark:text-red-400/80 dark:hover:text-red-400 md:ml-0.5 transition active:scale-95 cursor-pointer"
						title="Eliminar"
						aria-label="Eliminar nota"
					>
						<Trash2 className="h-4 w-4 md:h-3.5 md:w-3.5" />
					</button>
				</div>
			</div>
		</div>
	);
}
