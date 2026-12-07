import {
	PanelLeftClose as PanelLeftCloseNode,
	PanelLeftOpen as PanelLeftOpenNode,
} from "lucide";
import { LayoutGrid, PanelLeftOpen, Plus, Trash2, X } from "lucide-react";
import { MorphIcon } from "morphicons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Project } from "../../types/kanban";
import {
	GENERAL_BOARD_LABEL,
	isDefaultGeneralProject,
} from "../../utils/projects";
import ArcList, { type ArcListItem } from "./ArcList";
import ProjectIcon, {
	CURATED_EMOJIS,
	CURATED_LUCIDE_ICONS,
	formatEmojiIcon,
	formatLucideIcon,
} from "./ProjectIcon";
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

const SIDEBAR_STORAGE_KEY = "kairos_sidebar_collapsed";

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
	const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
		if (typeof window === "undefined") return false;
		try {
			return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
		} catch {
			return false;
		}
	});
	const [shouldAnimateWidth, setShouldAnimateWidth] = useState(false);
	const [isMobileOpen, setIsMobileOpen] = useState(false);
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [isCompactSearchOpen, setIsCompactSearchOpen] = useState(false);
	const [newProjectName, setNewProjectName] = useState("");
	const [selectedIcon, setSelectedIcon] = useState<string>("");
	const [iconTab, setIconTab] = useState<"icons" | "emojis">("icons");
	const [customEmoji, setCustomEmoji] = useState("");
	const [isCreating, setIsCreating] = useState(false);

	const desktopSidebarRef = useRef<HTMLElement>(null);
	const createContainerRef = useRef<HTMLDivElement>(null);
	const createInputRef = useRef<HTMLInputElement>(null);
	const wheelAccRef = useRef(0);
	const lastStepRef = useRef(0);

	// Focus input and handle Escape / outside-click for the inline create popover
	useEffect(() => {
		if (!isCreateOpen) return;

		const focusTimer = window.setTimeout(() => {
			createInputRef.current?.focus();
		}, 20);

		const handlePointerDown = (event: MouseEvent) => {
			if (
				createContainerRef.current &&
				!createContainerRef.current.contains(event.target as Node)
			) {
				setIsCreateOpen(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setIsCreateOpen(false);
			}
		};

		document.addEventListener("mousedown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			window.clearTimeout(focusTimer);
			document.removeEventListener("mousedown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [isCreateOpen]);

	// Close mobile drawer on Escape
	useEffect(() => {
		if (!isMobileOpen) return;
		const handleDrawerKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				if (isCreateOpen) {
					setIsCreateOpen(false);
				} else {
					setIsMobileOpen(false);
				}
			}
		};
		document.addEventListener("keydown", handleDrawerKeyDown);
		return () => {
			document.removeEventListener("keydown", handleDrawerKeyDown);
		};
	}, [isMobileOpen, isCreateOpen]);

	const toggleCollapsed = () => {
		setShouldAnimateWidth(true);
		setIsCreateOpen(false);
		setIsCompactSearchOpen(false);
		setIsCollapsed((prev) => {
			const next = !prev;
			try {
				window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
			} catch {
				// ignore storage access issues
			}
			return next;
		});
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
		setNewProjectName("");
		setSelectedIcon("");
		setCustomEmoji("");
		setIconTab("icons");
		setIsCreateOpen((prev) => !prev);
	};

	const handleCustomEmojiChange = (val: string) => {
		setCustomEmoji(val);
		const trimmed = val.trim();
		if (trimmed) {
			setSelectedIcon(formatEmojiIcon(trimmed));
		} else if (selectedIcon.startsWith("emoji:")) {
			setSelectedIcon("");
		}
	};

	const handleCreateSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const trimmed = newProjectName.trim();
		if (!trimmed || isCreating) return;

		setIsCreating(true);
		try {
			await onCreateProject(trimmed, selectedIcon || undefined);
			setNewProjectName("");
			setSelectedIcon("");
			setCustomEmoji("");
			setIsCreateOpen(false);
			setIsMobileOpen(false);
		} finally {
			setIsCreating(false);
		}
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

	const renderCreatePopover = (placement: "above" | "below" | "right") => {
		if (!isCreateOpen) return null;

		const positionClasses =
			placement === "right"
				? "left-full bottom-0 ml-3 w-72"
				: placement === "below"
					? "left-0 top-full mt-2.5 w-[min(18rem,calc(100vw-2.5rem))]"
					: "left-0 bottom-full mb-2.5 w-[min(18rem,calc(100vw-2.5rem))]";

		return (
			<div
				role="dialog"
				aria-label="¿Qué vas a crear?"
				className={`absolute z-50 ${positionClasses} rounded-2xl border border-amber-400/45 bg-white/95 p-4 shadow-[0_18px_40px_rgba(15,23,42,0.14),0_0_24px_rgba(245,158,11,0.1)] dark:border-yellow-400/35 dark:bg-slate-950/95 dark:shadow-[0_18px_40px_rgba(0,0,0,0.6),0_0_24px_rgba(250,204,21,0.12)] backdrop-blur-md rise-in`}
			>
				<div className="mb-3 flex items-center justify-between gap-2">
					<h3 className="display-title m-0 text-sm font-black text-amber-700 dark:text-yellow-300">
						¿Qué vas a crear?
					</h3>
					<button
						type="button"
						onClick={() => setIsCreateOpen(false)}
						aria-label="Cerrar creación de proyecto"
						className="rounded-lg p-1 text-[var(--sea-ink-soft)] transition hover:bg-slate-900/5 dark:hover:bg-white/5 hover:text-[var(--sea-ink)] cursor-pointer"
					>
						<X className="h-3.5 w-3.5" />
					</button>
				</div>

				<form onSubmit={handleCreateSubmit} className="flex flex-col gap-3">
					{/* Project name input with live selected icon preview */}
					<div className="flex items-center gap-2 rounded-xl border border-amber-500/35 bg-slate-50 px-3 py-2 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-400/25 dark:border-yellow-500/25 dark:bg-slate-900/80 dark:focus-within:border-yellow-400 dark:focus-within:ring-yellow-400/20">
						{selectedIcon && (
							<ProjectIcon
								icon={selectedIcon}
								className="h-4 w-4 text-amber-600 dark:text-yellow-300"
								emojiClassName="text-base leading-none"
							/>
						)}
						<input
							ref={createInputRef}
							type="text"
							value={newProjectName}
							onChange={(e) => setNewProjectName(e.target.value)}
							placeholder="Nombre del proyecto..."
							aria-label="Nombre del proyecto"
							maxLength={48}
							className="w-full min-w-0 bg-transparent text-xs font-semibold text-slate-900 placeholder:text-slate-400 dark:text-yellow-100 dark:placeholder:text-slate-400 focus:outline-none"
						/>
					</div>

					{/* Optional Icon / Emoji Picker */}
					<div className="flex flex-col gap-2">
						<div className="flex items-center justify-between gap-2">
							<div className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-slate-100/90 dark:bg-slate-900/60 p-0.5">
								<button
									type="button"
									onClick={() => setIconTab("icons")}
									className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold transition cursor-pointer ${
										iconTab === "icons"
											? "bg-amber-400 text-slate-950 dark:bg-yellow-300"
											: "text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
									}`}
								>
									Iconos
								</button>
								<button
									type="button"
									onClick={() => setIconTab("emojis")}
									className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold transition cursor-pointer ${
										iconTab === "emojis"
											? "bg-amber-400 text-slate-950 dark:bg-yellow-300"
											: "text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
									}`}
								>
									Emojis
								</button>
							</div>

							{selectedIcon && (
								<button
									type="button"
									onClick={() => {
										setSelectedIcon("");
										setCustomEmoji("");
									}}
									className="text-[10px] font-bold text-[var(--sea-ink-soft)] transition hover:text-amber-700 dark:hover:text-yellow-300 cursor-pointer"
								>
									Quitar icono
								</button>
							)}
						</div>

						{iconTab === "icons" ? (
							<div className="grid grid-cols-8 gap-1">
								{CURATED_LUCIDE_ICONS.map(({ key, label, Icon }) => {
									const token = formatLucideIcon(key);
									const isPicked = selectedIcon === token;
									return (
										<button
											key={key}
											type="button"
											onClick={() => {
												setCustomEmoji("");
												setSelectedIcon(isPicked ? "" : token);
											}}
											aria-label={`Icono ${label}`}
											title={label}
											className={`flex h-7 w-7 items-center justify-center rounded-lg border transition cursor-pointer ${
												isPicked
													? "border-amber-500 bg-amber-400 text-slate-950 dark:border-yellow-400 dark:bg-yellow-300"
													: "border-transparent bg-slate-100 text-slate-600 hover:border-amber-400/50 hover:text-amber-700 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-yellow-500/30 dark:hover:text-yellow-200"
											}`}
										>
											<Icon className="h-3.5 w-3.5" />
										</button>
									);
								})}
							</div>
						) : (
							<div className="flex flex-col gap-2">
								<div className="grid grid-cols-8 gap-1">
									{CURATED_EMOJIS.map((emoji) => {
										const token = formatEmojiIcon(emoji);
										const isPicked = selectedIcon === token;
										return (
											<button
												key={emoji}
												type="button"
												onClick={() => {
													setCustomEmoji("");
													setSelectedIcon(isPicked ? "" : token);
												}}
												aria-label={`Emoji ${emoji}`}
												className={`flex h-7 w-7 items-center justify-center rounded-lg border text-sm transition cursor-pointer ${
													isPicked
														? "border-amber-500 bg-amber-300/35 scale-105 dark:border-yellow-400 dark:bg-yellow-300/20"
														: "border-transparent bg-slate-100 hover:border-amber-400/50 hover:bg-slate-200/70 dark:bg-slate-900/60 dark:hover:border-yellow-500/30 dark:hover:bg-slate-800/80"
												}`}
											>
												{emoji}
											</button>
										);
									})}
								</div>

								<input
									type="text"
									value={customEmoji}
									onChange={(e) => handleCustomEmojiChange(e.target.value)}
									placeholder="O escribe/pega tu propio emoji..."
									aria-label="Emoji personalizado"
									maxLength={8}
									className="w-full rounded-lg border border-[var(--line)] bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500/70 dark:bg-slate-900/60 dark:text-yellow-100 dark:placeholder:text-slate-500 dark:focus:border-yellow-400/60 focus:outline-none"
								/>
							</div>
						)}
					</div>

					<div className="flex items-center justify-end gap-1.5 pt-0.5">
						<button
							type="button"
							onClick={() => setIsCreateOpen(false)}
							className="rounded-full border border-[var(--line)] px-3 py-1 text-[11px] font-bold text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)] cursor-pointer"
						>
							Cancelar
						</button>
						<button
							type="submit"
							disabled={!newProjectName.trim() || isCreating}
							className="rounded-full bg-amber-400 px-4 py-1 text-[11px] font-black text-slate-950 transition hover:bg-amber-300 dark:bg-yellow-300 dark:hover:bg-yellow-200 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
						>
							{isCreating ? "Creando..." : "Crear"}
						</button>
					</div>
				</form>
			</div>
		);
	};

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
									{isMobileOpen && renderCreatePopover("below")}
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
								{!isMobileOpen && renderCreatePopover("right")}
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
								{!isMobileOpen && renderCreatePopover("above")}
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
