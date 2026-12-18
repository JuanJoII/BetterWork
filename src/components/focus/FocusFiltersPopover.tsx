import { Check, SlidersHorizontal, X } from "lucide-react";
import { useRef, useState } from "react";
import {
	GENERAL_BOARD_LABEL,
	isDefaultGeneralProject,
	type Project,
} from "../../domain/project";
import { useClickOutside, useEscapeKey } from "../../shared/hooks";
import ProjectIcon from "#/features/projects/components/ProjectIcon";

export type FocusStatusFilter = "active" | "pendiente" | "en-proceso" | "all";

export const FOCUS_STATUS_OPTIONS: { id: FocusStatusFilter; label: string }[] =
	[
		{ id: "active", label: "Activas" },
		{ id: "pendiente", label: "Pendiente" },
		{ id: "en-proceso", label: "En Proceso" },
		{ id: "all", label: "Todas" },
	];

interface FocusFiltersPopoverProps {
	projects: Project[];
	selectedProjectId: string;
	onProjectChange: (projectId: string) => void;
	statusFilter: FocusStatusFilter;
	onStatusFilterChange: (status: FocusStatusFilter) => void;
	activeFilterCount: number;
	onClearFilters: () => void;
}

export function FocusFiltersPopover({
	projects,
	selectedProjectId,
	onProjectChange,
	statusFilter,
	onStatusFilterChange,
	activeFilterCount,
	onClearFilters,
}: FocusFiltersPopoverProps) {
	const [isFilterOpen, setIsFilterOpen] = useState(false);
	const filterContainerRef = useRef<HTMLDivElement>(null);

	useClickOutside(filterContainerRef, isFilterOpen, () =>
		setIsFilterOpen(false),
	);
	useEscapeKey(isFilterOpen, () => setIsFilterOpen(false));

	return (
		<div className="relative shrink-0" ref={filterContainerRef}>
			<button
				type="button"
				onClick={() => setIsFilterOpen((prev) => !prev)}
				aria-label="Filtrar tareas"
				aria-expanded={isFilterOpen}
				title="Filtrar por proyecto o estado"
				className={`relative flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-extrabold transition cursor-pointer ${
					isFilterOpen || activeFilterCount > 0
						? "border-amber-500/75 bg-amber-400/20 text-amber-800 shadow-[0_0_14px_rgba(245,158,11,0.16)] dark:border-yellow-400/75 dark:bg-yellow-400/15 dark:text-yellow-300 dark:shadow-[0_0_16px_rgba(250,204,21,0.18)]"
						: "border-amber-500/30 bg-white/85 text-(--sea-ink-soft) hover:border-amber-500/60 hover:text-amber-800 dark:border-yellow-500/20 dark:bg-slate-900/75 dark:hover:border-yellow-400/40 dark:hover:text-yellow-200"
				}`}
			>
				<SlidersHorizontal className="h-3.5 w-3.5" />
				<span className="hidden sm:inline">Filtros</span>
				{activeFilterCount > 0 && (
					<span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 dark:bg-yellow-300 px-1 text-[10px] font-black text-slate-950 leading-none">
						{activeFilterCount}
					</span>
				)}
			</button>

			{isFilterOpen && (
				<div
					role="dialog"
					aria-label="Filtros de tareas"
					className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-amber-400/45 bg-white/95 p-4 shadow-[0_18px_40px_rgba(15,23,42,0.14),0_0_24px_rgba(245,158,11,0.08)] dark:border-yellow-400/35 dark:bg-slate-950/95 dark:shadow-[0_18px_40px_rgba(0,0,0,0.65),0_0_24px_rgba(250,204,21,0.12)] backdrop-blur-md rise-in"
				>
					<div className="mb-3 flex items-center justify-between gap-2">
						<h3 className="display-title m-0 text-sm font-black text-amber-700 dark:text-yellow-300">
							Filtrar tareas
						</h3>
						<div className="flex items-center gap-1.5">
							{activeFilterCount > 0 && (
								<button
									type="button"
									onClick={onClearFilters}
									className="text-[10px] font-extrabold text-amber-700 hover:text-amber-900 dark:text-yellow-300/80 dark:hover:text-yellow-200 cursor-pointer"
								>
									Limpiar
								</button>
							)}
							<button
								type="button"
								onClick={() => setIsFilterOpen(false)}
								aria-label="Cerrar filtros"
								className="rounded-lg p-1 text-(--sea-ink-soft) hover:bg-slate-900/5 dark:hover:bg-white/5 hover:text-(--sea-ink) cursor-pointer"
							>
								<X className="h-3.5 w-3.5" />
							</button>
						</div>
					</div>

					{/* Project filter list */}
					<div className="mb-3.5">
						<span className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-(--sea-ink-soft)">
							Proyecto
						</span>
						<div className="flex max-h-40 flex-col gap-1 overflow-y-auto kanban-scroll pr-0.5">
							<button
								type="button"
								onClick={() => onProjectChange("all")}
								className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-1.5 text-left text-xs font-bold transition cursor-pointer ${
									selectedProjectId === "all"
										? "border-amber-400/75 bg-amber-400/20 text-amber-900 dark:border-yellow-400/60 dark:bg-yellow-300/15 dark:text-yellow-300"
										: "border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-yellow-100"
								}`}
							>
								<span>{GENERAL_BOARD_LABEL}</span>
								{selectedProjectId === "all" && (
									<Check className="h-3.5 w-3.5 shrink-0" />
								)}
							</button>

							{projects
								.filter((proj) => !isDefaultGeneralProject(proj))
								.map((proj) => {
									const isSelected = selectedProjectId === proj.id;
									return (
										<button
											key={proj.id}
											type="button"
											onClick={() => onProjectChange(proj.id)}
											className={`flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs font-bold transition cursor-pointer ${
												isSelected
													? "border-amber-400/75 bg-amber-400/20 text-amber-900 dark:border-yellow-400/60 dark:bg-yellow-300/15 dark:text-yellow-300"
													: "border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-yellow-100"
											}`}
										>
											<span className="flex min-w-0 items-center gap-2">
												{proj.icon ? (
													<ProjectIcon
														icon={proj.icon}
														className="h-3.5 w-3.5"
														emojiClassName="text-xs leading-none"
													/>
												) : (
													<span aria-hidden="true" className="text-xs">
														📁
													</span>
												)}
												<span className="truncate">{proj.name}</span>
											</span>
											{isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
										</button>
									);
								})}
						</div>
					</div>

					{/* Status filter pills */}
					<div>
						<span className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-(--sea-ink-soft)">
							Estado
						</span>
						<div className="grid grid-cols-2 gap-1.5">
							{FOCUS_STATUS_OPTIONS.map((opt) => {
								const isSelected = statusFilter === opt.id;
								return (
									<button
										key={opt.id}
										type="button"
										onClick={() => onStatusFilterChange(opt.id)}
										className={`rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
											isSelected
												? "border-amber-500 bg-amber-400 text-slate-950 dark:border-yellow-400 dark:bg-yellow-300"
												: "border-amber-500/25 bg-slate-100/80 text-slate-700 hover:border-amber-500/55 hover:text-slate-950 dark:border-yellow-500/20 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-yellow-400/40 dark:hover:text-yellow-100"
										}`}
									>
										{opt.label}
									</button>
								);
							})}
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

interface FocusActiveFilterChipsProps {
	selectedProject: Project | null;
	statusFilter: FocusStatusFilter;
	onResetProject: () => void;
	onResetStatus: () => void;
}

export function FocusActiveFilterChips({
	selectedProject,
	statusFilter,
	onResetProject,
	onResetStatus,
}: FocusActiveFilterChipsProps) {
	if (!selectedProject && statusFilter === "active") return null;

	return (
		<div className="mb-3 flex flex-wrap items-center gap-1.5">
			{selectedProject && (
				<button
					type="button"
					onClick={onResetProject}
					className="inline-flex items-center gap-1 rounded-full border border-amber-500/45 bg-amber-400/18 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900 hover:bg-amber-400/25 dark:border-yellow-400/40 dark:bg-yellow-400/10 dark:text-yellow-200 dark:hover:bg-yellow-400/20 cursor-pointer"
				>
					{selectedProject.icon && (
						<ProjectIcon
							icon={selectedProject.icon}
							className="h-3 w-3"
							emojiClassName="text-[11px] leading-none"
						/>
					)}
					<span className="max-w-32 truncate">{selectedProject.name}</span>
					<X className="h-3 w-3" />
				</button>
			)}
			{statusFilter !== "active" && (
				<button
					type="button"
					onClick={onResetStatus}
					className="inline-flex items-center gap-1 rounded-full border border-purple-400/50 bg-purple-100 px-2.5 py-0.5 text-[10px] font-extrabold text-purple-800 hover:bg-purple-200/70 dark:border-purple-400/40 dark:bg-purple-500/15 dark:text-purple-200 dark:hover:bg-purple-500/25 cursor-pointer"
				>
					<span>
						{FOCUS_STATUS_OPTIONS.find((s) => s.id === statusFilter)?.label}
					</span>
					<X className="h-3 w-3" />
				</button>
			)}
		</div>
	);
}
