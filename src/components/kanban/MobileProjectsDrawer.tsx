import { PanelLeftOpen, Plus, Trash2, X } from "lucide-react";
import type { RefObject } from "react";
import { createPortal } from "react-dom";
import { useEscapeKey } from "../../shared/hooks";
import ArcList, { type ArcListItem } from "./ArcList";
import CreateProjectPopover from "./CreateProjectPopover";
import ProjectIcon from "./ProjectIcon";
import SearchBar from "#/shared/ui/SearchBar";

interface MobileProjectsDrawerProps {
	isOpen: boolean;
	onOpen: () => void;
	onClose: () => void;
	searchQuery: string;
	onSearchChange: (value: string) => void;
	arcItems: ArcListItem[];
	activeIndex: number;
	activeProjectName: string;
	activeProjectCount: string | number;
	activeProjectIcon?: string;
	canDeleteActiveProject: boolean;
	onDeleteActiveProject: () => void;
	onCycleProject: (id: string) => void;
	onSelectProject: (id: string) => void;
	isCreateOpen: boolean;
	onToggleCreate: () => void;
	onCloseCreate: () => void;
	createContainerRef: RefObject<HTMLDivElement | null>;
	onCreateProject: (name: string, icon?: string) => Promise<void>;
}

export default function MobileProjectsDrawer({
	isOpen,
	onOpen,
	onClose,
	searchQuery,
	onSearchChange,
	arcItems,
	activeIndex,
	activeProjectName,
	activeProjectCount,
	activeProjectIcon,
	canDeleteActiveProject,
	onDeleteActiveProject,
	onCycleProject,
	onSelectProject,
	isCreateOpen,
	onToggleCreate,
	onCloseCreate,
	createContainerRef,
	onCreateProject,
}: MobileProjectsDrawerProps) {
	useEscapeKey(isOpen && !isCreateOpen, onClose);

	const handleDismiss = () => {
		onCloseCreate();
		onClose();
	};

	return (
		<>
			{/* MOBILE / TABLET COMPACT TRIGGER BAR */}
			<div className="flex lg:hidden w-full items-center gap-2">
				<button
					type="button"
					onClick={onOpen}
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
					<SearchBar value={searchQuery} onChange={onSearchChange} />
				</div>
			</div>

			{/* MOBILE SLIDE-OVER DRAWER (mounted in portal above Header & bottom nav) */}
			{isOpen &&
				typeof document !== "undefined" &&
				createPortal(
					<div className="fixed inset-0 z-[60] flex lg:hidden">
						<button
							type="button"
							aria-label="Cerrar panel de proyectos"
							onClick={handleDismiss}
							className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs border-none"
						/>
						<aside
							aria-label="Barra lateral de proyectos móvil"
							className="relative z-10 flex h-full w-72 max-w-[86vw] flex-col gap-4 border-r border-[var(--line)] bg-white/95 dark:bg-slate-950/95 p-4 pb-6 shadow-2xl backdrop-blur-xl"
						>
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
													handleDismiss();
													onDeleteActiveProject();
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
											onClick={handleDismiss}
											aria-label="Cerrar panel"
											className="flex h-8 w-8 items-center justify-center rounded-xl text-[var(--sea-ink-soft)] hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)] cursor-pointer"
										>
											<X className="h-4 w-4" />
										</button>
									</div>
								</div>

								<div
									className="relative"
									ref={isOpen ? createContainerRef : undefined}
								>
									<button
										type="button"
										onClick={onToggleCreate}
										aria-expanded={isCreateOpen}
										className="flex w-full items-center justify-center gap-1.5 rounded-full border border-dashed border-amber-500/55 bg-amber-400/10 py-2 text-xs font-extrabold text-amber-800 transition hover:border-amber-500 hover:bg-amber-400/20 dark:border-yellow-500/40 dark:bg-yellow-400/8 dark:text-yellow-300 dark:hover:border-yellow-400 dark:hover:bg-yellow-400/15 cursor-pointer"
									>
										<Plus className="h-3.5 w-3.5" />
										<span>Nuevo Proyecto</span>
									</button>
									<CreateProjectPopover
										isOpen={isOpen && isCreateOpen}
										placement="below"
										containerRef={createContainerRef}
										onClose={onCloseCreate}
										onCreateProject={onCreateProject}
									/>
								</div>
							</div>

							<ArcList
								items={arcItems}
								activeIndex={activeIndex}
								onCycle={(_idx, item) => onCycleProject(item.id)}
								onSelect={(_idx, item) => onSelectProject(item.id)}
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
		</>
	);
}
