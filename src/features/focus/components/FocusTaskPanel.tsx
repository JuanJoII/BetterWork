import { CheckCircle } from "lucide-react";
import { memo, useMemo } from "react";
import type { Project } from "#/domain/project";
import type { Task } from "#/domain/task";
import SearchBar from "#/shared/ui/SearchBar";
import {
	FocusActiveFilterChips,
	FocusFiltersPopover,
	type FocusStatusFilter,
} from "./FocusFiltersPopover";
import FocusTaskCard from "./FocusTaskCard";

export type { FocusStatusFilter };

interface FocusTaskPanelProps {
	tasks: Task[];
	projects: Project[];
	activeTaskId: string;
	draggingTaskId: string | null;
	isLocked: boolean;
	searchQuery: string;
	onSearchChange: (value: string) => void;
	selectedProjectId: string;
	onProjectChange: (projectId: string) => void;
	statusFilter: FocusStatusFilter;
	onStatusFilterChange: (status: FocusStatusFilter) => void;
	onSelectTask: (taskId: string) => void;
	onDragStartTask: (taskId: string) => void;
	onDragEndTask: () => void;
}

const FocusTaskPanel = memo(function FocusTaskPanel({
	tasks,
	projects,
	activeTaskId,
	draggingTaskId,
	isLocked,
	searchQuery,
	onSearchChange,
	selectedProjectId,
	onProjectChange,
	statusFilter,
	onStatusFilterChange,
	onSelectTask,
	onDragStartTask,
	onDragEndTask,
}: FocusTaskPanelProps) {
	const projectById = useMemo(
		() => new Map(projects.map((p) => [p.id, p])),
		[projects],
	);

	const activeFilterCount =
		(selectedProjectId !== "all" ? 1 : 0) + (statusFilter !== "active" ? 1 : 0);

	const selectedProject =
		selectedProjectId === "all"
			? null
			: (projectById.get(selectedProjectId) ?? null);

	const clearFilters = () => {
		onProjectChange("all");
		onStatusFilterChange("active");
	};

	return (
		<aside
			id="focus-task-panel"
			data-focus-panel
			aria-label="Panel de tareas para Focus"
			className="flex flex-col rounded-3xl border border-(--line) bg-(--surface-strong)/92 p-4 sm:p-5 shadow-sm dot-grid w-full max-h-128 lg:max-h-none lg:w-80 xl:w-96 shrink-0 lg:sticky lg:top-28 lg:h-[min(calc(100vh-9.5rem),60rem)] z-20"
		>
			<div className="mb-3.5 sm:mb-4 flex items-center justify-between border-b border-(--line) pb-3.5 sm:pb-4">
				<div>
					<h2 className="display-title m-0 text-lg font-black tracking-tight text-(--sea-ink)">
						Tareas
					</h2>
					<span
						className={`text-xs font-bold ${
							isLocked
								? "text-amber-700 dark:text-amber-300/85"
								: "text-(--sea-ink-soft)"
						}`}
					>
						{isLocked ? (
							"Pausa el reloj para cambiar de tarea"
						) : (
							<>
								<span className="lg:hidden">
									Toca una nota para cargarla en Focus
								</span>
								<span className="hidden lg:inline">
									Arrastra una nota al temporizador
								</span>
							</>
						)}
					</span>
				</div>
				<span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-amber-400/20 px-1.5 text-xs font-black text-amber-800 border border-amber-500/35 dark:bg-yellow-400/20 dark:text-yellow-400 dark:border-yellow-400/35 shadow-[0_0_10px_rgba(234,179,8,0.15)]">
					{tasks.length}
				</span>
			</div>

			<div className="mb-3 flex items-center gap-2">
				<div className="flex-1 min-w-0">
					<SearchBar
						value={searchQuery}
						onChange={onSearchChange}
						placeholder="Buscar tareas..."
					/>
				</div>

				<FocusFiltersPopover
					projects={projects}
					selectedProjectId={selectedProjectId}
					onProjectChange={onProjectChange}
					statusFilter={statusFilter}
					onStatusFilterChange={onStatusFilterChange}
					activeFilterCount={activeFilterCount}
					onClearFilters={clearFilters}
				/>
			</div>

			<FocusActiveFilterChips
				selectedProject={selectedProject}
				statusFilter={statusFilter}
				onResetProject={() => onProjectChange("all")}
				onResetStatus={() => onStatusFilterChange("active")}
			/>

			<div className="flex flex-1 min-h-0 flex-col gap-6 overflow-y-auto kanban-scroll px-1 pt-3 pb-6">
				{tasks.length > 0 ? (
					tasks.map((task) => (
						<FocusTaskCard
							key={task.id}
							task={task}
							project={
								task.projectId ? projectById.get(task.projectId) : undefined
							}
							isActive={task.id === activeTaskId}
							isDragging={task.id === draggingTaskId}
							isLocked={isLocked}
							onSelect={onSelectTask}
							onDragStart={onDragStartTask}
							onDragEnd={onDragEndTask}
						/>
					))
				) : (
					<div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-(--line) bg-(--surface-strong)/5 px-4 py-14 text-center text-(--sea-ink-soft) opacity-75">
						<CheckCircle className="mb-2 h-7 w-7 opacity-35" />
						<span className="text-xs font-bold">
							No se encontraron tareas con estos filtros
						</span>
						{(activeFilterCount > 0 || searchQuery) && (
							<button
								type="button"
								onClick={() => {
									onSearchChange("");
									clearFilters();
								}}
								className="mt-3 rounded-full border border-amber-500/45 bg-amber-400/15 px-3 py-1 text-[11px] font-extrabold text-amber-900 hover:bg-amber-400/25 dark:border-yellow-400/35 dark:bg-yellow-400/10 dark:text-yellow-300 dark:hover:bg-yellow-400/20 cursor-pointer"
							>
								Restablecer búsqueda y filtros
							</button>
						)}
					</div>
				)}
			</div>
		</aside>
	);
});

export default FocusTaskPanel;
