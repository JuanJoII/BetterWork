import {
	PanelLeftClose as PanelLeftCloseNode,
	PanelLeftOpen as PanelLeftOpenNode,
} from "lucide";
import { LayoutGrid, PanelLeftOpen, Plus, Trash2, X } from "lucide-react";
import { MorphIcon } from "morphicons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useEscapeKey, useLocalStorageState } from "../../shared/hooks";
import { STORAGE_KEYS } from "../../shared/lib/storageKeys";
import type { Project } from "../../types/kanban";
import {
	GENERAL_BOARD_LABEL,
	isDefaultGeneralProject,
} from "../../utils/projects";
import ArcList, { type ArcListItem } from "./ArcList";
import CreateProjectPopover from "./CreateProjectPopover";
import ProjectIcon from "./ProjectIcon";
import SearchBar from "./SearchBar";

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
	const wheelAccRef = useRef(0);
	const lastStepRef = useRef(0);

	useEscapeKey(isMobileOpen && !isCreateOpen, () => setIsMobileOpen(false));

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

	const triggerDeleteActiveProject = () => {
		if (!canDeleteActiveProject || !activeProject) return;
		handleDeleteProject(activeProject.id, activeProject.name);
	};

	const handleOpenCreate = () => {
		setIsCompactSearchOpen(false);
		setIsCreateOpen((prev) => !prev);
	};

	const handleProjectCreated = async (name: string, icon?: string) => {
		await onCreateProject(name, icon);
		setIsMobileOpen(false);
	};

	const latestWheelStateRef = useRef({
		arcItems,
		activeIndex,
		setCurrentProjectId,
		isPopoverOpen: isCreateOpen || isCompactSearchOpen,
	});
	latestWheelStateRef.current = {
		arcItems,
		activeIndex,
		setCurrentProjectId,
		isPopoverOpen: isCreateOpen || isCompactSearchOpen,
	};

	// Unified wheel listener across the ENTIRE desktop sidebar (expanded & compact)
	// Prevents page scroll leakage anywhere inside the sidebar and cycles projects smoothly
	useEffect(() => {
		const el = desktopSidebarRef.current;
		if (!el) return;

		const handleSidebarWheel = (e: WheelEvent) => {
			const {
				arcItems: items,
				activeIndex: currentIdx,
				setCurrentProjectId: selectProject,
				isPopoverOpen,
			} = latestWheelStateRef.current;

			// Always prevent page scroll while pointer is anywhere over the sidebar
			e.preventDefault();

			if (isPopoverOpen || items.length <= 1) return;

			const now = Date.now();
			if (now - lastStepRef.current < 130) {
				return;
			}

			wheelAccRef.current += e.deltaY;
			if (Math.abs(wheelAccRef.current) >= 24) {
				const direction = wheelAccRef.current > 0 ? 1 : -1;
				wheelAccRef.current = 0;

				const nextIdx = Math.min(
					Math.max(currentIdx + direction, 0),
					items.length - 1,
				);

				if (nextIdx !== currentIdx) {
					lastStepRef.current = now;
					selectProject(items[nextIdx].id);
				}
			}
		};

		el.addEventListener("wheel", handleSidebarWheel, { passive: false });
		return () => {
			el.removeEventListener("wheel", handleSidebarWheel);
		};
	}, []);

	return (
		<>
			{/* MOBILE / TABLET COMPACT TRIGGER BAR */}
			<div className="flex lg:hidden w-full items-center gap-2">
				<button
					type="button"
					onClick={() => setIsMobileOpen(true)}
					aria-label="Abrir panel de proyectos"
					className="flex min-h-[38px] items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-strong)]/85 px-3 sm:px-3.5 py-1.5 text-xs font-extrabold text-[var(--sea-ink)] backdrop-blur-md transition hover:border-amber-500/50 dark:hover:border-yellow-400/40 cursor-pointer shrink-0"
				>
					<PanelLeftOpen className="h-4 w-4 text-amber-600 dark:text-yellow-400 shrink-0" />
					{activeProjectIcon && (
						<ProjectIcon
							icon={activeProjectIcon}
							className="h-3.5 w-3.5 text-amber-600 dark:text-yellow-300"
							emojiClassName="text-xs leading-none"
						/>
					)}
					<span className="max-w-[7.5rem] sm:max-w-[11rem] truncate">
						{activeProjectName}
					</span>
					<span className="rounded-full bg-amber-400/25 px-1.5 py-0.5 text-[10px] font-black text-amber-800 dark:bg-yellow-400/20 dark:text-yellow-300 leading-none">
						{activeProjectCount}
					</span>
				</button>

				<div className="flex-1 min-w-0">
					<SearchBar value={searchQuery} onChange={setSearchQuery} />
				</div>
			</div>

			{/* MOBILE SLIDE-OVER DRAWER (mounted in portal above Header & bottom nav) */}
			{isMobileOpen &&
				typeof document !== "undefined" &&
				createPortal(
					<div className="fixed inset-0 z-[60] flex lg:hidden">
						<button
							type="button"
							aria-label="Cerrar panel de proyectos"
							onClick={() => {
								setIsCreateOpen(false);
								setIsMobileOpen(false);
							}}
							className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs border-none"
						/>
						<aside
							aria-label="Barra lateral de proyectos móvil"
							className="relative z-10 flex h-full w-72 max-w-[86vw] flex-col gap-4 border-r border-[var(--line)] bg-white/95 dark:bg-slate-950/95 p-4 pb-6 shadow-2xl backdrop-blur-xl"
						>
							{/* Top Header + Nuevo Proyecto */}
							<div className="flex flex-col gap-3">
								<div className="flex items-center justify-between gap-2 pb-1">
									<h2
										title={activeProjectName}
										className="display-title m-0 text-base font-black text-[var(--sea-ink)] truncate"
									>
										Proyectos
									</h2>
									<div className="flex items-center gap-1 shrink-0">
										{canDeleteActiveProject && (
											<button
												type="button"
												onClick={() => {
													setIsCreateOpen(false);
													setIsMobileOpen(false);
													triggerDeleteActiveProject();
												}}
												aria-label={`Eliminar proyecto ${activeProjectName}`}
												title={`Eliminar proyecto ${activeProjectName}`}
												className="flex h-8 w-8 items-center justify-center rounded-xl text-red-600 hover:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/15 transition cursor-pointer"
											>
												<Trash2 className="h-4 w-4" />
											</button>
										)}
										<button
											type="button"
											onClick={() => {
												setIsCreateOpen(false);
												setIsMobileOpen(false);
											}}
											aria-label="Cerrar panel"
											className="flex h-8 w-8 items-center justify-center rounded-xl text-[var(--sea-ink-soft)] hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)] cursor-pointer"
										>
											<X className="h-4 w-4" />
										</button>
									</div>
								</div>

								<div
									className="relative"
									ref={isMobileOpen ? createContainerRef : undefined}
								>
									<button
										type="button"
										onClick={handleOpenCreate}
										aria-expanded={isCreateOpen}
										className="flex w-full items-center justify-center gap-1.5 rounded-full border border-dashed border-amber-500/55 bg-amber-400/10 py-2 text-xs font-extrabold text-amber-800 transition hover:border-amber-500 hover:bg-amber-400/20 dark:border-yellow-500/40 dark:bg-yellow-400/8 dark:text-yellow-300 dark:hover:border-yellow-400 dark:hover:bg-yellow-400/15 cursor-pointer"
									>
										<Plus className="h-3.5 w-3.5" />
										<span>Nuevo Proyecto</span>
									</button>
									<CreateProjectPopover
										isOpen={isMobileOpen && isCreateOpen}
										placement="below"
										containerRef={createContainerRef}
										onClose={() => setIsCreateOpen(false)}
										onCreateProject={handleProjectCreated}
									/>
								</div>
							</div>

							{/* Clean full-height touch-swipeable ArcList */}
							<ArcList
								items={arcItems}
								activeIndex={activeIndex}
								onCycle={(_idx, item) => setCurrentProjectId(item.id)}
								onSelect={(_idx, item) => handleProjectSelect(item.id)}
								imageSide="none"
								curve={0.85}
								spacing={58}
								visible={6}
								blur={5}
								backgroundColor="#000000"
								subtitles={false}
								autoplay={false}
								interval={5.5}
								wheel={true}
								imageAspect={0.72}
								imageRadius={22}
								className="flex-1 min-h-0"
							/>
						</aside>
					</div>,
					document.body,
				)}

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
							icon={isCollapsed ? PanelLeftOpenNode : PanelLeftCloseNode}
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
					<>
						<nav
							aria-label="Selector compacto de proyectos"
							className="flex flex-1 min-h-0 flex-col items-center justify-center gap-1.5 overflow-y-auto kanban-scroll py-2"
						>
							<button
								type="button"
								onClick={() => handleProjectSelect("all")}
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
										onClick={() => handleProjectSelect(proj.id)}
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
									onClose={() => setIsCreateOpen(false)}
									onCreateProject={handleProjectCreated}
								/>
								<button
									type="button"
									onClick={handleOpenCreate}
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
								onClick={triggerDeleteActiveProject}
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
				) : (
					<>
						{/* Full-height Curved Arc List (wheel is handled cleanly at the sidebar level) */}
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

						{/* Bottom Actions: Anchored Create Popover + Delete Active Project */}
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
									onClick={handleOpenCreate}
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
