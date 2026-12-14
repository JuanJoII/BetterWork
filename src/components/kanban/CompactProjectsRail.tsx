import { LayoutGrid, Plus, Trash2 } from "lucide-react";
import type { RefObject } from "react";
import type { Project } from "../../domain/project";
import CreateProjectPopover from "./CreateProjectPopover";
import ProjectIcon from "./ProjectIcon";

interface CompactProjectsRailProps {
	customProjects: Project[];
	currentProjectId: string;
	totalTaskCount: number;
	taskCountByProject: Record<string, number>;
	activeProjectName: string;
	canDeleteActiveProject: boolean;
	isCreateOpen: boolean;
	isMobileOpen: boolean;
	createContainerRef: RefObject<HTMLDivElement | null>;
	onSelectProject: (id: string) => void;
	onToggleCreate: () => void;
	onCloseCreate: () => void;
	onCreateProject: (name: string, icon?: string) => Promise<void>;
	onDeleteActiveProject: () => void;
}

export default function CompactProjectsRail({
	customProjects,
	currentProjectId,
	totalTaskCount,
	taskCountByProject,
	activeProjectName,
	canDeleteActiveProject,
	isCreateOpen,
	isMobileOpen,
	createContainerRef,
	onSelectProject,
	onToggleCreate,
	onCloseCreate,
	onCreateProject,
	onDeleteActiveProject,
}: CompactProjectsRailProps) {
	return (
		<>
			<nav
				aria-label="Selector compacto de proyectos"
				className="flex flex-1 min-h-0 flex-col items-center justify-center gap-1.5 overflow-y-auto kanban-scroll py-2"
			>
				<button
					type="button"
					onClick={() => onSelectProject("all")}
					aria-label="Tablero General"
					title={`Tablero General (${totalTaskCount})`}
					className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition cursor-pointer ${
						currentProjectId === "all"
							? "bg-amber-400 border-amber-500 text-slate-950 shadow-sm dark:bg-yellow-300 dark:border-yellow-400"
							: "border-amber-500/30 bg-white/80 text-slate-600 hover:bg-amber-400/15 hover:text-amber-800 dark:border-yellow-500/20 dark:bg-yellow-500/5 dark:text-yellow-100/80 dark:hover:bg-yellow-400/10"
					}`}
				>
					<LayoutGrid className="h-3.5 w-3.5" />
				</button>

				{customProjects.map((proj) => {
					const isSelected = currentProjectId === proj.id;
					const initial = proj.name.trim().charAt(0).toUpperCase() || "P";
					return (
						<button
							key={proj.id}
							type="button"
							onClick={() => onSelectProject(proj.id)}
							aria-label={proj.name}
							title={`${proj.name} (${taskCountByProject[proj.id] ?? 0})`}
							className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-black transition cursor-pointer ${
								isSelected
									? "bg-amber-400 border-amber-500 text-slate-950 shadow-sm dark:bg-yellow-300 dark:border-yellow-400"
									: "border-amber-500/30 bg-white/80 text-slate-700 hover:border-amber-500/55 hover:bg-amber-400/15 hover:text-amber-800 dark:border-yellow-500/20 dark:bg-yellow-500/5 dark:text-yellow-200 dark:hover:border-yellow-400/40 dark:hover:bg-yellow-400/15"
							}`}
						>
							{proj.icon ? (
								<ProjectIcon
									icon={proj.icon}
									className="h-4 w-4"
									emojiClassName="text-sm leading-none"
								/>
							) : (
								initial
							)}
						</button>
					);
				})}
			</nav>

			<div className="flex flex-col items-center gap-2">
				<div
					className="relative"
					ref={!isMobileOpen ? createContainerRef : undefined}
				>
					<CreateProjectPopover
						isOpen={!isMobileOpen && isCreateOpen}
						placement="right"
						containerRef={createContainerRef}
						onClose={onCloseCreate}
						onCreateProject={onCreateProject}
					/>
					<button
						type="button"
						onClick={onToggleCreate}
						aria-label="Nuevo Proyecto"
						aria-expanded={isCreateOpen}
						title="Nuevo Proyecto"
						className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-amber-500/50 bg-transparent text-amber-700 transition hover:border-amber-500 hover:bg-amber-400/15 dark:border-yellow-500/35 dark:text-yellow-400 dark:hover:border-yellow-400 dark:hover:bg-yellow-400/10 cursor-pointer"
					>
						<Plus className="h-4 w-4" />
					</button>
				</div>

				<button
					type="button"
					disabled={!canDeleteActiveProject}
					onClick={onDeleteActiveProject}
					aria-label="Eliminar Proyecto"
					title={
						canDeleteActiveProject
							? `Eliminar proyecto ${activeProjectName}`
							: "No se puede eliminar este tablero"
					}
					className="flex h-9 w-9 items-center justify-center rounded-full border border-red-500/35 bg-red-500/5 text-red-600 transition hover:border-red-500 hover:bg-red-500/10 dark:border-red-500/30 dark:text-red-400 dark:hover:border-red-400 dark:hover:bg-red-500/15 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
				>
					<Trash2 className="h-4 w-4" />
				</button>
			</div>
		</>
	);
}
