import { X } from "lucide-react";
import type { RefObject } from "react";
import { createPortal } from "react-dom";
import { getNoteToneStyles } from "#/domain/priority";
import { COLUMNS, type Task, type TaskColumn } from "#/domain/task";
import {
	type DragPoint,
	formatDragGhostTransform,
} from "../hooks/useMobileTaskDrag";

interface MobileDropDockProps {
	selectedTask: Task | null;
	isDragging: boolean;
	initialDragPos: DragPoint | null;
	dragGhostRef: RefObject<HTMLDivElement | null>;
	hoverColumn: TaskColumn | null;
	onMoveToColumn: (targetColumn: TaskColumn) => void;
	onCancel: () => void;
}

export default function MobileDropDock({
	selectedTask,
	isDragging,
	initialDragPos,
	dragGhostRef,
	hoverColumn,
	onMoveToColumn,
	onCancel,
}: MobileDropDockProps) {
	if (!selectedTask || typeof document === "undefined") {
		return null;
	}

	const tone = getNoteToneStyles(selectedTask);

	return createPortal(
		<>
			<section
				aria-label="Mover nota enfocada a otra columna"
				className="md:hidden fixed bottom-3 inset-x-3 z-[55] mx-auto max-w-md rounded-3xl border border-amber-500/50 bg-white/96 dark:border-yellow-400/45 dark:bg-slate-950/96 p-3.5 shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-150"
			>
				<div className="mb-2.5 flex items-center justify-between gap-2 px-1">
					<p className="m-0 min-w-0 flex-1 text-[11px] font-black uppercase tracking-wider text-amber-700 dark:text-yellow-300 truncate">
						Mover &ldquo;{selectedTask.title}&rdquo; a:
					</p>
					<button
						type="button"
						onClick={onCancel}
						aria-label="Cancelar selección de nota"
						className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-red-700/40 bg-red-600 text-white shadow-sm transition hover:bg-red-500 active:scale-95 dark:border-red-400/40 dark:bg-red-500 dark:hover:bg-red-400 cursor-pointer"
					>
						<X className="h-3.5 w-3.5" />
					</button>
				</div>
				<div className="grid grid-cols-2 gap-2.5">
					{COLUMNS.filter((c) => c.id !== selectedTask.column).map((col) => {
						const isHovered = hoverColumn === col.id;
						const Icon = col.Icon;
						const toneClasses = isHovered
							? col.mobileDockHover
							: col.mobileDockIdle;

						return (
							<button
								key={col.id}
								type="button"
								data-mobile-drop-column={col.id}
								onClick={() => onMoveToColumn(col.id)}
								className={`flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-3 py-3.5 text-xs font-black transition-all duration-150 active:scale-95 cursor-pointer ${toneClasses}`}
							>
								<Icon className="h-4 w-4 shrink-0" />
								<span>{col.title}</span>
							</button>
						);
					})}
				</div>
			</section>

			{isDragging && initialDragPos && (
				<div
					ref={dragGhostRef}
					aria-hidden="true"
					style={{
						position: "fixed",
						left: 0,
						top: 0,
						transform: formatDragGhostTransform(
							initialDragPos.x,
							initialDragPos.y,
						),
						willChange: "transform",
					}}
					className={`pointer-events-none z-[65] w-56 rounded-2xl border px-3.5 py-2.5 shadow-2xl opacity-90 ${tone.card}`}
				>
					<p className={`m-0 text-xs font-black truncate ${tone.title}`}>
						{selectedTask.title}
					</p>
				</div>
			)}
		</>,
		document.body,
	);
}
