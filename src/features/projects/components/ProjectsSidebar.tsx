import { Plus, Trash2 } from "lucide-react";
import { MorphIcon } from "morphicons/react";
import { useMemo, useRef, useState } from "react";
import {
	GENERAL_BOARD_LABEL,
	isDefaultGeneralProject,
	type Project,
} from "#/domain/project";
import { useLocalStorageState } from "#/shared/hooks";
import {
	PANEL_LEFT_CLOSE_ICON_NODE,
	PANEL_LEFT_OPEN_ICON_NODE,
} from "#/shared/lib/morphIconNodes";
import { STORAGE_KEYS } from "#/shared/lib/storageKeys";
import SearchBar from "#/shared/ui/SearchBar";
import { useSidebarWheel } from "../hooks/useSidebarWheel";
import ArcList, { type ArcListItem } from "./ArcList";
import CompactProjectsRail from "./CompactProjectsRail";
import CreateProjectPopover from "./CreateProjectPopover";
import MobileProjectsDrawer from "./MobileProjectsDrawer";

interface ProjectsSidebarProps {
	projects: Project[];
	currentProjectId: string;
	setCurrentProjectId: (id: string) => void;
	searchQuery: string;
	setSearchQuery: (value: string) => void;
	totalTaskCount: number;
	taskCountByProject: Record<string, number>;
	onCreateProject: (name: string, icon?: string) => Promise<void>;
	handleDeleteProject: (id: string, name: string) => void;
}

export default function ProjectsSidebar({
	projects,
	currentProjectId,
	setCurrentProjectId,
	searchQuery,
	setSearchQuery,
	totalTaskCount,
	taskCountByProject,
	onCreateProject,
	handleDeleteProject,
}: ProjectsSidebarProps) {
	const [isCollapsed, setIsCollapsed] = useLocalStorageState<boolean>(
		STORAGE_KEYS.SIDEBAR_COLLAPSED,
		false,
		{
			deserialize: (raw) => raw === "true",
			serialize: String,
		},
	);
	const [shouldAnimateWidth, setShouldAnimateWidth] = useState(false);
	const [isMobileOpen, setIsMobileOpen] = useState(false);
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [isCompactSearchOpen, setIsCompactSearchOpen] = useState(false);

	const desktopSidebarRef = useRef<HTMLElement>(null);
	const createContainerRef = useRef<HTMLDivElement>(null);

	const customProjects = useMemo(
		() => projects.filter((proj) => !isDefaultGeneralProject(proj)),
		[projects],
	);

	const arcItems = useMemo<ArcListItem[]>(() => {
		return [
			{
				id: "all",
				title: GENERAL_BOARD_LABEL,
				badge: totalTaskCount,
			},
			...customProjects.map((proj) => ({
				id: proj.id,
				title: proj.name,
				icon: proj.icon,
				badge: taskCountByProject[proj.id] ?? 0,
			})),
		];
	}, [customProjects, totalTaskCount, taskCountByProject]);

	const activeIndex = useMemo(() => {
		const idx = arcItems.findIndex((item) => item.id === currentProjectId);
		return Math.max(idx, 0);
	}, [arcItems, currentProjectId]);

	const activeProject = useMemo(
		() => customProjects.find((proj) => proj.id === currentProjectId) ?? null,
		[customProjects, currentProjectId],
	);

	const canDeleteActiveProject = activeProject !== null;
	const activeProjectName = arcItems[activeIndex]?.title ?? GENERAL_BOARD_LABEL;
	const activeProjectCount = arcItems[activeIndex]?.badge ?? totalTaskCount;
	const activeProjectIcon = arcItems[activeIndex]?.icon;

	useSidebarWheel({
		sidebarRef: desktopSidebarRef,
		items: arcItems,
		activeIndex,
		isDisabled: isCreateOpen || isCompactSearchOpen,
		onSelectProject: setCurrentProjectId,
	});

	const toggleCollapsed = () => {
		setShouldAnimateWidth(true);
		setIsCreateOpen(false);
		setIsCompactSearchOpen(false);
		setIsCollapsed((prev) => !prev);
	};

	const handleCompactSearchChange = (nextOpen: boolean) => {
		if (nextOpen) {
			setIsCreateOpen(false);
		}
		setIsCompactSearchOpen(nextOpen);
	};

	const handleProjectSelect = (id: string) => {
		setCurrentProjectId(id);
		setIsMobileOpen(false);
	};

	const triggerDeleteActiveProject = () => {
		if (!canDeleteActiveProject || !activeProject) return;
		handleDeleteProject(activeProject.id, activeProject.name);
	};

	const handleToggleCreate = () => {
		setIsCompactSearchOpen(false);
		setIsCreateOpen((prev) => !prev);
	};

	const handleProjectCreated = async (name: string, icon?: string) => {
		await onCreateProject(name, icon);
		setIsMobileOpen(false);
	};

	return (
		<>
			<MobileProjectsDrawer
				isOpen={isMobileOpen}
				onOpen={() => setIsMobileOpen(true)}
				onClose={() => setIsMobileOpen(false)}
				searchQuery={searchQuery}
				onSearchChange={setSearchQuery}
				arcItems={arcItems}
				activeIndex={activeIndex}
				activeProjectName={activeProjectName}
				activeProjectCount={activeProjectCount}
				activeProjectIcon={activeProjectIcon}
				canDeleteActiveProject={canDeleteActiveProject}
				onDeleteActiveProject={triggerDeleteActiveProject}
				onCycleProject={setCurrentProjectId}
				onSelectProject={handleProjectSelect}
				isCreateOpen={isCreateOpen}
				onToggleCreate={handleToggleCreate}
				onCloseCreate={() => setIsCreateOpen(false)}
				createContainerRef={createContainerRef}
				onCreateProject={handleProjectCreated}
			/>

			{/* DESKTOP FULL-HEIGHT BORDERLESS ARC SIDEBAR */}
			<aside
				ref={desktopSidebarRef}
				aria-label="Barra lateral de proyectos"
				className={`hidden lg:flex flex-col justify-between shrink-0 sticky top-28 z-30 h-[min(calc(100vh-9.5rem),60rem)] ${
					shouldAnimateWidth ? "transition-[width] duration-300" : ""
				} ${
					isCollapsed
						? "w-12 items-center gap-2.5 py-1"
						: "w-52 xl:w-56 gap-3 py-1"
				}`}
			>
				{/* Top Row: Persistent Collapse/Expand MorphIcon + Morphing Search Trigger */}
				<div
					className={`flex ${
						isCollapsed
							? "flex-col items-center gap-2.5"
							: "w-full flex-row-reverse items-center justify-between gap-2"
					}`}
				>
					<button
						type="button"
						onClick={toggleCollapsed}
						aria-label={
							isCollapsed ? "Expandir barra lateral" : "Colapsar barra lateral"
						}
						title={
							isCollapsed ? "Expandir barra lateral" : "Colapsar barra lateral"
						}
						className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface-strong)]/80 text-[var(--sea-ink-soft)] transition hover:border-amber-500/55 hover:text-amber-700 dark:hover:border-yellow-400/40 dark:hover:text-yellow-300 cursor-pointer shrink-0"
					>
						<MorphIcon
							icon={
								isCollapsed
									? PANEL_LEFT_OPEN_ICON_NODE
									: PANEL_LEFT_CLOSE_ICON_NODE
							}
							size={16}
							strokeWidth={2}
							spring="snappy"
							reducedMotion="user"
							className="h-4 w-4"
						/>
					</button>

					<SearchBar
						value={searchQuery}
						onChange={setSearchQuery}
						expandable
						expanded={isCompactSearchOpen}
						onExpandedChange={handleCompactSearchChange}
					/>
				</div>

				{isCollapsed ? (
					<CompactProjectsRail
						customProjects={customProjects}
						currentProjectId={currentProjectId}
						totalTaskCount={totalTaskCount}
						taskCountByProject={taskCountByProject}
						activeProjectName={activeProjectName}
						canDeleteActiveProject={canDeleteActiveProject}
						isCreateOpen={isCreateOpen}
						isMobileOpen={isMobileOpen}
						createContainerRef={createContainerRef}
						onSelectProject={handleProjectSelect}
						onToggleCreate={handleToggleCreate}
						onCloseCreate={() => setIsCreateOpen(false)}
						onCreateProject={handleProjectCreated}
						onDeleteActiveProject={triggerDeleteActiveProject}
					/>
				) : (
					<>
						<ArcList
							items={arcItems}
							activeIndex={activeIndex}
							onSelect={(_idx, item) => handleProjectSelect(item.id)}
							imageSide="none"
							curve={0.95}
							spacing={64}
							visible={4}
							blur={7}
							backgroundColor="#000000"
							subtitles={false}
							autoplay={false}
							interval={5.5}
							wheel={false}
							imageAspect={0.72}
							imageRadius={22}
							className="flex-1 min-h-0"
						/>

						<div className="flex flex-col gap-2">
							<div
								className="relative"
								ref={!isMobileOpen ? createContainerRef : undefined}
							>
								<CreateProjectPopover
									isOpen={!isMobileOpen && isCreateOpen}
									placement="above"
									containerRef={createContainerRef}
									onClose={() => setIsCreateOpen(false)}
									onCreateProject={handleProjectCreated}
								/>
								<button
									type="button"
									onClick={handleToggleCreate}
									aria-expanded={isCreateOpen}
									className="flex w-full items-center justify-center gap-1.5 rounded-full border border-dashed border-amber-500/50 bg-transparent py-1.5 text-xs font-extrabold text-amber-700 transition hover:border-amber-500 hover:bg-amber-400/15 dark:border-yellow-500/35 dark:text-yellow-400 dark:hover:border-yellow-400 dark:hover:bg-yellow-400/10 cursor-pointer"
								>
									<Plus className="h-3.5 w-3.5" />
									<span>Nuevo Proyecto</span>
								</button>
							</div>

							<button
								type="button"
								disabled={!canDeleteActiveProject}
								onClick={triggerDeleteActiveProject}
								title={
									canDeleteActiveProject
										? `Eliminar proyecto ${activeProjectName}`
										: "No se puede eliminar este tablero"
								}
								className="flex w-full items-center justify-center gap-1.5 rounded-full border border-red-500/35 bg-red-500/5 py-1.5 text-xs font-extrabold text-red-600 transition hover:border-red-500 hover:bg-red-500/10 dark:border-red-500/30 dark:text-red-400 dark:hover:border-red-400 dark:hover:bg-red-500/15 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-red-500/30 disabled:hover:bg-red-500/5 cursor-pointer"
							>
								<Trash2 className="h-3.5 w-3.5" />
								<span>Eliminar Proyecto</span>
							</button>
						</div>
					</>
				)}
			</aside>
		</>
	);
}
