import { CheckCircle, Clock, type LucideIcon, Zap } from "lucide-react";
import type { Doc } from "../../convex/_generated/dataModel";

export type TaskPriority = "low" | "medium" | "high";
export type TaskColumn = "pendiente" | "en-proceso" | "finalizado";

export interface Task {
	id: string;
	title: string;
	description: string;
	priority: TaskPriority;
	column: TaskColumn;
	projectId?: string;
	isRitual?: boolean;
	ritualId?: string;
	createdAt: string;
}

export interface ColumnOverlayTheme {
	containerRing: string;
	draggingHint: string;
	overlayBorder: string;
	badge: string;
	title: string;
}

export interface ColumnConfig {
	readonly id: TaskColumn;
	readonly title: string;
	readonly subtitle: string;
	readonly color: string;
	readonly Icon: LucideIcon;
	readonly overlay: ColumnOverlayTheme;
	readonly mobileTabActive: string;
	readonly mobileDockIdle: string;
	readonly mobileDockHover: string;
	readonly statusBadge: string;
}

export const COLUMNS: readonly ColumnConfig[] = [
	{
		id: "pendiente",
		title: "Pendiente",
		subtitle: "Tareas por hacer",
		color: "border-purple-200 text-purple-700 bg-purple-500/5",
		Icon: Clock,
		overlay: {
			containerRing:
				"border-purple-500/80 dark:border-purple-400/90 shadow-[0_0_0_2px_rgba(147,51,234,0.22),0_0_32px_rgba(147,51,234,0.14)] dark:shadow-[0_0_0_2px_rgba(192,132,252,0.3),0_0_40px_rgba(192,132,252,0.18)]",
			draggingHint:
				"border-dashed border-purple-500/50 dark:border-purple-400/55",
			overlayBorder: "border-purple-500/70 dark:border-purple-400/80",
			badge:
				"border-purple-500/45 bg-purple-500/12 text-purple-700 dark:border-purple-400/50 dark:bg-purple-400/15 dark:text-purple-300 shadow-[0_0_24px_rgba(147,51,234,0.2)] dark:shadow-[0_0_32px_rgba(192,132,252,0.32)]",
			title: "text-purple-700 dark:text-purple-300",
		},
		mobileTabActive:
			"border-purple-400/60 bg-purple-500/14 text-purple-800 dark:border-purple-400/45 dark:bg-purple-500/20 dark:text-purple-200",
		mobileDockIdle:
			"border-purple-400/60 bg-purple-500/10 text-purple-800 hover:bg-purple-500/18 dark:border-purple-400/45 dark:text-purple-300",
		mobileDockHover:
			"border-purple-500 bg-purple-500/25 text-purple-900 dark:border-purple-300 dark:bg-purple-500/30 dark:text-purple-100 scale-[1.03]",
		statusBadge:
			"bg-slate-200/85 text-slate-700 border border-slate-300/80 dark:bg-slate-800/80 dark:text-slate-300 dark:border-white/10",
	},
	{
		id: "en-proceso",
		title: "En Proceso",
		subtitle: "Trabajo activo",
		color: "border-yellow-200 text-yellow-700 bg-yellow-500/5",
		Icon: Zap,
		overlay: {
			containerRing:
				"border-amber-500/85 dark:border-yellow-400/90 shadow-[0_0_0_2px_rgba(245,158,11,0.25),0_0_32px_rgba(245,158,11,0.16)] dark:shadow-[0_0_0_2px_rgba(250,204,21,0.3),0_0_40px_rgba(250,204,21,0.18)]",
			draggingHint:
				"border-dashed border-amber-500/55 dark:border-yellow-400/55",
			overlayBorder: "border-amber-500/75 dark:border-yellow-400/80",
			badge:
				"border-amber-500/45 bg-amber-400/20 text-amber-700 dark:border-yellow-400/50 dark:bg-yellow-400/15 dark:text-yellow-300 shadow-[0_0_24px_rgba(245,158,11,0.2)] dark:shadow-[0_0_32px_rgba(250,204,21,0.32)]",
			title: "text-amber-700 dark:text-yellow-300",
		},
		mobileTabActive:
			"border-amber-500/60 bg-amber-400/20 text-amber-900 dark:border-yellow-400/45 dark:bg-yellow-400/18 dark:text-yellow-200",
		mobileDockIdle:
			"border-amber-500/60 bg-amber-400/12 text-amber-900 hover:bg-amber-400/20 dark:border-yellow-400/45 dark:text-yellow-300",
		mobileDockHover:
			"border-amber-500 bg-amber-400/30 text-amber-950 dark:border-yellow-300 dark:bg-yellow-400/28 dark:text-yellow-100 scale-[1.03]",
		statusBadge:
			"bg-amber-200/80 text-amber-900 border border-amber-400/50 dark:bg-yellow-400/15 dark:text-yellow-300 dark:border-yellow-400/25",
	},
	{
		id: "finalizado",
		title: "Finalizado",
		subtitle: "Listas para archivar",
		color: "border-green-200 text-green-700 bg-green-500/5",
		Icon: CheckCircle,
		overlay: {
			containerRing:
				"border-emerald-500/85 dark:border-emerald-400/90 shadow-[0_0_0_2px_rgba(16,185,129,0.24),0_0_32px_rgba(16,185,129,0.15)] dark:shadow-[0_0_0_2px_rgba(52,211,153,0.3),0_0_40px_rgba(52,211,153,0.18)]",
			draggingHint:
				"border-dashed border-emerald-500/55 dark:border-emerald-400/55",
			overlayBorder: "border-emerald-500/75 dark:border-emerald-400/80",
			badge:
				"border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/50 dark:bg-emerald-400/15 dark:text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.2)] dark:shadow-[0_0_32px_rgba(52,211,153,0.32)]",
			title: "text-emerald-700 dark:text-emerald-300",
		},
		mobileTabActive:
			"border-emerald-500/55 bg-emerald-500/14 text-emerald-800 dark:border-emerald-400/45 dark:bg-emerald-500/20 dark:text-emerald-200",
		mobileDockIdle:
			"border-emerald-500/55 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/18 dark:border-emerald-400/45 dark:text-emerald-300",
		mobileDockHover:
			"border-emerald-500 bg-emerald-500/25 text-emerald-950 dark:border-emerald-300 dark:bg-emerald-500/30 dark:text-emerald-100 scale-[1.03]",
		statusBadge:
			"bg-emerald-100 text-emerald-800 border border-emerald-400/45 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
	},
] as const;

export const COLUMN_ORDER: readonly TaskColumn[] = COLUMNS.map((c) => c.id);

export const COLUMNS_BY_ID: Record<TaskColumn, ColumnConfig> = {
	pendiente: COLUMNS[0],
	"en-proceso": COLUMNS[1],
	finalizado: COLUMNS[2],
};

export const COLUMN_LABEL: Record<TaskColumn, string> = {
	pendiente: COLUMNS[0].title,
	"en-proceso": COLUMNS[1].title,
	finalizado: COLUMNS[2].title,
};

export function getColumnConfig(colId: string): ColumnConfig {
	return (
		COLUMNS_BY_ID[colId as TaskColumn] ?? COLUMNS_BY_ID["en-proceso"]
	);
}

export function getAdjacentColumn(
	current: TaskColumn,
	direction: "forward" | "backward",
): TaskColumn | null {
	const currentIndex = COLUMN_ORDER.indexOf(current);
	if (currentIndex === -1) return null;
	const nextIndex = currentIndex + (direction === "forward" ? 1 : -1);
	return COLUMN_ORDER[nextIndex] ?? null;
}

export function mapConvexTask(doc: Doc<"tasks">): Task {
	return {
		id: doc._id,
		title: doc.title,
		description: doc.description,
		priority: doc.priority as TaskPriority,
		column: doc.column as TaskColumn,
		projectId: doc.projectId,
		isRitual: doc.isRitual,
		ritualId: doc.ritualId,
		createdAt: doc.createdAt,
	};
}
