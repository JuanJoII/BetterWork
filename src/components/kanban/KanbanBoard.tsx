import { useGSAP } from "@gsap/react";
import { useNavigate } from "@tanstack/react-router";
import confetti from "canvas-confetti";
import gsap from "gsap";
import { CheckCircle, Clock, X, Zap } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { sileo } from "sileo";

gsap.registerPlugin(useGSAP);

import type { Doc, Id } from "../../../convex/_generated/dataModel";
import { useKanbanData } from "../../hooks/useKanbanData";
import { STORAGE_KEYS, writeStorageKey } from "../../shared/lib/storageKeys";
import type { Task } from "../../types/kanban";
import { getTodayDateKey } from "../../utils/date";
import { getNoteToneStyles } from "../../utils/noteTheme";
import { getErrorToastTheme, getSuccessToastTheme } from "../../utils/toast";
import type { ModalAnchorRect } from "../ui/ModalShell";
import CreateTaskModal from "./CreateTaskModal";
import EditTaskModal from "./EditTaskModal";
import KanbanColumn from "./KanbanColumn";
import ProjectsSidebar from "./ProjectsSidebar";
import { dispatchShockwave } from "./ShockwaveWrapper";

const COLUMNS = [
	{
		id: "pendiente",
		title: "Pendiente",
		subtitle: "Tareas por hacer",
		color: "border-purple-200 text-purple-700 bg-purple-500/5",
	},
	{
		id: "en-proceso",
		title: "En Proceso",
		subtitle: "Trabajo activo",
		color: "border-yellow-200 text-yellow-700 bg-yellow-500/5",
	},
	{
		id: "finalizado",
		title: "Finalizado",
		subtitle: "Listas para archivar",
		color: "border-green-200 text-green-700 bg-green-500/5",
	},
] as const;

export default function KanbanBoard() {
	const navigate = useNavigate();
	const boardRef = useRef<HTMLDivElement>(null);
	const {
		projects,
		tasks,
		createProjectMutation,
		createTaskMutation,
		updateTaskMutation,
		updateColumnMutation,
		completeTaskMutation,
		undoCompleteTaskMutation,
		removeTaskMutation,
		removeProjectMutation,
		convexTasks,
	} = useKanbanData();

	const { contextSafe } = useGSAP({ scope: boardRef });

	const triggerShockwave = contextSafe(
		(originElement: HTMLElement, originId: string) => {
			const rect = originElement.getBoundingClientRect();
			const centerX = rect.left + rect.width / 2;
			const centerY = rect.top + rect.height / 2;
			dispatchShockwave(centerX, centerY, originId);
		},
	);

	const [currentProjectId, setCurrentProjectId] = useState<string>("all");
	const previousProjectIdRef = useRef<string>(currentProjectId);

	// Re-run top-to-bottom column reveal on mount and every project switch
	useGSAP(
		() => {
			const mm = gsap.matchMedia();

			mm.add("(prefers-reduced-motion: no-preference)", () => {
				gsap.fromTo(
					"[data-kanban-column]",
					{
						autoAlpha: 0,
						y: -18,
						clipPath: "inset(0% 0% 100% 0% round 1.5rem)",
					},
					{
						autoAlpha: 1,
						y: 0,
						clipPath: "inset(0% 0% 0% 0% round 1.5rem)",
						duration: 0.55,
						stagger: 0.08,
						ease: "power3.out",
						overwrite: "auto",
						clearProps: "clipPath,transform,opacity,visibility",
					},
				);
			});

			return () => mm.revert();
		},
		{
			scope: boardRef,
			dependencies: [currentProjectId],
			revertOnUpdate: true,
		},
	);

	// Always scroll back to the top of the page when switching projects
	useEffect(() => {
		if (previousProjectIdRef.current !== currentProjectId) {
			previousProjectIdRef.current = currentProjectId;
			if (typeof window !== "undefined") {
				window.scrollTo({ top: 0, behavior: "auto" });
			}
		}
	}, [currentProjectId]);

	// Filter Configurations
	const [searchQuery, setSearchQuery] = useState<string>("");

	// Modals Toggles
	const [showAddModal, setShowAddModal] = useState<boolean>(false);
	const [modalColumn, setModalColumn] = useState<Task["column"]>("pendiente");
	const [editingTask, setEditingTask] = useState<Task | null>(null);
	const [editingAnchorRect, setEditingAnchorRect] =
		useState<ModalAnchorRect | null>(null);

	const handleStartEditingTask = (task: Task, e: React.MouseEvent) => {
		const cardEl = (e.currentTarget as HTMLElement).closest(
			"[data-task-card]",
		) as HTMLElement | null;
		if (cardEl) {
			const rect = cardEl.getBoundingClientRect();
			setEditingAnchorRect({
				top: rect.top,
				left: rect.left,
				width: rect.width,
				height: rect.height,
			});
		} else {
			setEditingAnchorRect(null);
		}
		setEditingTask(task);
	};

	const handleCloseEditingTask = () => {
		setEditingTask(null);
		setEditingAnchorRect(null);
	};

	// Drag and Drop (desktop HTML5 + mobile tap-to-focus & calm drag/tap drop dock)
	const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
	const [activeMobileColumn, setActiveMobileColumn] =
		useState<Task["column"]>("pendiente");
	const [selectedMobileTask, setSelectedMobileTask] = useState<Task | null>(
		null,
	);
	const [mobileDragPos, setMobileDragPos] = useState<{
		x: number;
		y: number;
	} | null>(null);
	const [touchHoverColumn, setTouchHoverColumn] = useState<
		Task["column"] | null
	>(null);
	const carouselRef = useRef<HTMLElement>(null);
	const programmaticScrollTimerRef = useRef<number | null>(null);
	const isProgrammaticScrollRef = useRef(false);
	const touchHoverColumnRef = useRef<Task["column"] | null>(null);
	touchHoverColumnRef.current = touchHoverColumn;

	const isMobileDragging =
		selectedMobileTask !== null && mobileDragPos !== null;

	const draggingTask = useMemo(
		() => tasks.find((t) => t.id === draggingTaskId) ?? null,
		[tasks, draggingTaskId],
	);

	// Keep selectedMobileTask synced if task was updated/deleted externally
	useEffect(() => {
		if (!selectedMobileTask) return;
		const latest = tasks.find((t) => t.id === selectedMobileTask.id);
		if (!latest) {
			setSelectedMobileTask(null);
			setMobileDragPos(null);
			setTouchHoverColumn(null);
		} else if (latest !== selectedMobileTask) {
			setSelectedMobileTask(latest);
		}
	}, [tasks, selectedMobileTask]);

	// Close mobile selection on Escape
	useEffect(() => {
		if (!selectedMobileTask) return;
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				setSelectedMobileTask(null);
				setMobileDragPos(null);
				setTouchHoverColumn(null);
			}
		};
		document.addEventListener("keydown", handleKeyDown);
		return () => document.removeEventListener("keydown", handleKeyDown);
	}, [selectedMobileTask]);

	const scrollToMobileColumn = useCallback((colId: Task["column"]) => {
		const idx = COLUMNS.findIndex((c) => c.id === colId);
		if (idx < 0) return;
		setActiveMobileColumn(colId);
		const el = carouselRef.current;
		if (!el) return;

		isProgrammaticScrollRef.current = true;
		if (programmaticScrollTimerRef.current !== null) {
			window.clearTimeout(programmaticScrollTimerRef.current);
		}
		const targetCard = el.children[idx] as HTMLElement | undefined;
		if (targetCard) {
			el.scrollTo({ left: targetCard.offsetLeft, behavior: "smooth" });
		}
		programmaticScrollTimerRef.current = window.setTimeout(() => {
			isProgrammaticScrollRef.current = false;
			programmaticScrollTimerRef.current = null;
		}, 420);
	}, []);

	const handleCarouselScroll = () => {
		if (isProgrammaticScrollRef.current) return;
		const el = carouselRef.current;
		if (!el || el.clientWidth <= 0) return;
		// Only sync when in horizontal carousel layout (< md)
		if (el.scrollWidth <= el.clientWidth + 8) return;
		const idx = Math.min(
			COLUMNS.length - 1,
			Math.max(0, Math.round(el.scrollLeft / el.clientWidth)),
		);
		const colId = COLUMNS[idx]?.id;
		if (colId && colId !== activeMobileColumn) {
			setActiveMobileColumn(colId);
			setSelectedMobileTask(null);
			setMobileDragPos(null);
		}
	};

	const moveTaskToColumn = useCallback(
		async (taskId: string, targetColumn: Task["column"]) => {
			try {
				await updateColumnMutation({
					id: taskId as Id<"tasks">,
					column: targetColumn,
				});
			} catch (e) {
				console.error(e);
			}
		},
		[updateColumnMutation],
	);

	const handleMobileMoveSelected = useCallback(
		(targetColumn: Task["column"]) => {
			if (!selectedMobileTask || selectedMobileTask.column === targetColumn) {
				return;
			}
			const taskId = selectedMobileTask.id;
			if (
				typeof navigator !== "undefined" &&
				typeof navigator.vibrate === "function"
			) {
				navigator.vibrate(10);
			}
			setSelectedMobileTask(null);
			setMobileDragPos(null);
			setTouchHoverColumn(null);
			void moveTaskToColumn(taskId, targetColumn);
			scrollToMobileColumn(targetColumn);
		},
		[selectedMobileTask, moveTaskToColumn, scrollToMobileColumn],
	);

	// Track calm drag of the already-focused mobile note into the bottom Drop Dock
	useEffect(() => {
		if (!isMobileDragging || !selectedMobileTask) return;

		const hitTestColumn = (x: number, y: number): Task["column"] | null => {
			const zones = document.querySelectorAll<HTMLElement>(
				"[data-mobile-drop-column]",
			);
			for (const zone of zones) {
				const rect = zone.getBoundingClientRect();
				if (
					x >= rect.left &&
					x <= rect.right &&
					y >= rect.top &&
					y <= rect.bottom
				) {
					return zone.dataset.mobileDropColumn as Task["column"];
				}
			}
			return null;
		};

		const updatePointer = (x: number, y: number) => {
			setMobileDragPos({ x, y });
			setTouchHoverColumn(hitTestColumn(x, y));
		};

		const handlePointerMove = (e: PointerEvent) => {
			updatePointer(e.clientX, e.clientY);
		};

		const handleTouchMove = (e: TouchEvent) => {
			e.preventDefault();
			const touch = e.touches[0];
			if (!touch) return;
			updatePointer(touch.clientX, touch.clientY);
		};

		const finishDrag = () => {
			const targetCol = touchHoverColumnRef.current;
			setMobileDragPos(null);
			setTouchHoverColumn(null);

			if (targetCol && targetCol !== selectedMobileTask.column) {
				handleMobileMoveSelected(targetCol);
			}
		};

		const cancelDrag = () => {
			setMobileDragPos(null);
			setTouchHoverColumn(null);
		};

		window.addEventListener("pointermove", handlePointerMove);
		window.addEventListener("touchmove", handleTouchMove, { passive: false });
		window.addEventListener("pointerup", finishDrag);
		window.addEventListener("pointercancel", cancelDrag);

		return () => {
			window.removeEventListener("pointermove", handlePointerMove);
			window.removeEventListener("touchmove", handleTouchMove);
			window.removeEventListener("pointerup", finishDrag);
			window.removeEventListener("pointercancel", cancelDrag);
		};
	}, [isMobileDragging, selectedMobileTask, handleMobileMoveSelected]);

	// Filter tasks computed
	const filteredTasks = useMemo(() => {
		return tasks.filter((t) => {
			const matchesSearch =
				t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
				t.description.toLowerCase().includes(searchQuery.toLowerCase());
			const matchesProject =
				currentProjectId === "all" ||
				t.projectId === currentProjectId ||
				(!t.projectId && projects[0] && currentProjectId === projects[0].id);
			return matchesSearch && matchesProject;
		});
	}, [tasks, searchQuery, currentProjectId, projects]);

	// Active task counts per project for the sidebar
	const taskCountByProject = useMemo(() => {
		const counts: Record<string, number> = {};
		const fallbackProjectId = projects[0]?.id;
		for (const task of tasks) {
			const targetId = task.projectId || fallbackProjectId;
			if (targetId) {
				counts[targetId] = (counts[targetId] ?? 0) + 1;
			}
		}
		return counts;
	}, [tasks, projects]);

	// Handlers
	const moveTask = async (id: string, direction: "forward" | "backward") => {
		const columnProgression: Task["column"][] = [
			"pendiente",
			"en-proceso",
			"finalizado",
		];
		const task = (convexTasks as Doc<"tasks">[])?.find(
			(t: Doc<"tasks">) => t._id === id,
		);
		if (!task) return;

		const currentIndex = columnProgression.indexOf(
			task.column as Task["column"],
		);
		const nextIndex = currentIndex + (direction === "forward" ? 1 : -1);
		if (nextIndex >= 0 && nextIndex < columnProgression.length) {
			try {
				await updateColumnMutation({
					id: task._id,
					column: columnProgression[nextIndex],
				});
			} catch (e) {
				console.error(e);
			}
		}
	};

	const deleteTask = async (id: string, e: React.MouseEvent) => {
		const toastKey = `delete-task-${id}`;
		const clickedCard = (e.target as HTMLElement).closest(
			"[data-task-card]",
		) as HTMLElement;

		sileo.error({
			id: toastKey,
			title: "¿Eliminar nota?",
			duration: 5000,
			description:
				"Esta acción es irreversible. Pulsa 'Eliminar' para confirmar, o cierra esta alerta para cancelar.",
			...getErrorToastTheme(),
			button: {
				title: "Eliminar",
				onClick: () => {
					sileo.dismiss(toastKey);

					const runDeletion = () => {
						removeTaskMutation({ id: id as Id<"tasks"> })
							.then(() => {
								sileo.success({
									title: "Nota eliminada",
									description:
										"La nota adhesiva se ha eliminado correctamente.",
									...getSuccessToastTheme(),
								});
							})
							.catch((err) => {
								console.error("Error deleting task:", err);
								sileo.error({
									title: "Error al eliminar",
									description: "No se pudo eliminar la nota. Intenta de nuevo.",
									...getErrorToastTheme(),
								});
							});
					};

					if (clickedCard) {
						gsap.to(clickedCard, {
							scale: 0.1,
							opacity: 0,
							duration: 0.16,
							ease: "power2.in",
							onComplete: runDeletion,
						});
						setTimeout(() => {
							triggerShockwave(clickedCard, id);
						}, 80);
					} else {
						runDeletion();
					}
				},
			},
		} as any);
	};

	const completeTask = async (id: string, e: React.MouseEvent) => {
		const task = (convexTasks as Doc<"tasks">[])?.find((t) => t._id === id);
		if (!task) return;
		const title = task.title;
		const isRitual = task.isRitual;

		const toastKey = `complete-task-${id}`;
		const clickedCard = (e.target as HTMLElement).closest(
			"[data-task-card]",
		) as HTMLElement;

		let undoRequested = false;
		let completionPromise: Promise<{
			completedTaskId: Id<"completedTasks">;
		} | null> | null = null;

		const restoreVisualCard = () => {
			if (clickedCard) {
				gsap.killTweensOf(clickedCard);
				gsap.set(clickedCard, { scale: 1, opacity: 1 });
			}
		};

		const runDbCompletion = () => {
			if (undoRequested) {
				restoreVisualCard();
				return;
			}

			completionPromise = completeTaskMutation({
				id: id as Id<"tasks">,
				localDate: getTodayDateKey(),
			}).catch((err) => {
				console.error("Error completing task:", err);
				restoreVisualCard();
				sileo.dismiss(toastKey);
				sileo.error({
					title: "Error al completar",
					description:
						"No se pudo marcar la tarea como realizada. Intenta de nuevo.",
					...getErrorToastTheme(),
				});
				return null;
			});
		};

		// 1. Show Sileo toast confirmation immediately
		sileo.success({
			id: toastKey,
			title: isRitual ? "¡Daily Completado!" : "¡Tarea Realizada!",
			description: isRitual
				? `Has completado "${title}" por hoy. Volverá a estar activo mañana.`
				: `Felicidades, has finalizado "${title}" con éxito.`,
			duration: 8000,
			...getSuccessToastTheme(),
			button: {
				title: "Deshacer",
				onClick: async () => {
					undoRequested = true;
					sileo.dismiss(toastKey);

					if (!completionPromise) {
						restoreVisualCard();
						return;
					}

					try {
						const result = await completionPromise;
						if (!result?.completedTaskId) return;

						await undoCompleteTaskMutation({
							completedTaskId: result.completedTaskId,
						});
						sileo.success({
							title: "Tarea restaurada",
							description: `Se ha vuelto a agregar "${title}".`,
							...getSuccessToastTheme(),
						});
					} catch (err) {
						console.error("Error undoing task completion:", err);
					}
				},
			},
		} as Parameters<typeof sileo.success>[0]);

		// 2. Trigger exit animation and shockwave halfway through after Sileo toast appears
		setTimeout(() => {
			if (undoRequested) {
				restoreVisualCard();
				return;
			}
			if (clickedCard) {
				gsap.to(clickedCard, {
					scale: 0.1,
					opacity: 0,
					duration: 0.16,
					ease: "power2.in",
					onComplete: runDbCompletion,
				});
				setTimeout(() => {
					if (undoRequested) return;
					triggerShockwave(clickedCard, id);

					// Launch confetti burst from completed card center in sync with shockwave
					const rect = clickedCard.getBoundingClientRect();
					const originX = (rect.left + rect.width / 2) / window.innerWidth;
					const originY = (rect.top + rect.height / 2) / window.innerHeight;

					confetti({
						particleCount: 45,
						spread: 70,
						origin: { x: originX, y: originY },
						colors: ["#39fc23", "#a78bfa", "#3b82f6", "#f59e0b", "#ec4899"],
						ticks: 180,
						gravity: 1.1,
						scalar: 0.85,
						disableForReducedMotion: true,
					});
				}, 80);
			} else {
				runDbCompletion();
			}
		}, 30);
	};

	const handleAddCardSubmit = async (
		title: string,
		description: string,
		priority: Task["priority"],
		projectId: string,
	) => {
		try {
			await createTaskMutation({
				title,
				description,
				priority,
				column: modalColumn,
				projectId: projectId as Id<"projects">,
			});

			sileo.success({
				title: "¡Nota Creada!",
				description: `Se ha añadido "${title}" a la columna de ${
					modalColumn === "pendiente"
						? "Pendiente"
						: modalColumn === "en-proceso"
							? "En Proceso"
							: "Finalizado"
				}.`,
				...getSuccessToastTheme(),
			});
			setShowAddModal(false);
		} catch (e) {
			console.error("Error creating task:", e);
			sileo.error({
				title: "Error al crear",
				description: "No se pudo crear la nota. Intenta de nuevo.",
				...getErrorToastTheme(),
			});
		}
	};

	const handleEditCardSubmit = async (updatedTask: Task) => {
		try {
			await updateTaskMutation({
				id: updatedTask.id as Id<"tasks">,
				title: updatedTask.title,
				description: updatedTask.description,
				priority: updatedTask.priority,
				column: updatedTask.column,
				projectId: updatedTask.projectId as Id<"projects">,
				isRitual: updatedTask.isRitual,
				ritualId: updatedTask.ritualId as Id<"rituals"> | undefined,
			});
			sileo.success({
				title: "¡Nota Actualizada!",
				description: `Se han guardado los cambios en "${updatedTask.title}".`,
				...getSuccessToastTheme(),
			});
			handleCloseEditingTask();
		} catch (e) {
			console.error("Error updating task:", e);
			sileo.error({
				title: "Error al actualizar",
				description: "No se pudo actualizar la nota. Intenta de nuevo.",
				...getErrorToastTheme(),
			});
		}
	};

	const handleCreateProject = async (name: string, icon?: string) => {
		const trimmed = name.trim();
		if (!trimmed) return;
		try {
			const newId = await createProjectMutation({
				name: trimmed,
				...(icon ? { icon } : {}),
			});
			setCurrentProjectId(newId);
			sileo.success({
				title: "Proyecto creado",
				description: `Se ha creado el proyecto "${trimmed}"`,
				...getSuccessToastTheme(),
			});
		} catch (err) {
			console.error(err);
			sileo.error({
				title: "Error al crear proyecto",
				description: "No se pudo crear el proyecto. Intenta de nuevo.",
				...getErrorToastTheme(),
			});
			throw err;
		}
	};

	const handleDeleteProject = (projectId: string, projectName: string) => {
		const toastKey = `delete-project-${projectId}`;
		sileo.error({
			id: toastKey,
			title: "¿Eliminar proyecto?",
			duration: 5000,
			description: `Se eliminará el proyecto "${projectName}" y TODAS sus notas asociadas de forma irreversible. Pulsa 'Confirmar' o cierra este aviso para cancelar.`,
			...getErrorToastTheme(),
			button: {
				title: "Confirmar",
				onClick: () => {
					sileo.dismiss(toastKey);
					removeProjectMutation({ id: projectId as Id<"projects"> })
						.then(() => {
							if (currentProjectId === projectId) {
								setCurrentProjectId("all");
							}
							sileo.success({
								title: "Proyecto eliminado",
								description: `Se ha eliminado el proyecto "${projectName}" y sus tareas.`,
								...getSuccessToastTheme(),
							});
						})
						.catch((e) => {
							console.error("Error deleting project:", e);
							sileo.error({
								title: "Error al eliminar",
								description:
									"No se pudo eliminar el proyecto. Intenta de nuevo.",
								...getErrorToastTheme(),
							});
						});
				},
			},
		} as any);
	};

	// HTML5 Drag & Drop
	const handleDragStart = (id: string) => {
		setDraggingTaskId(id);
	};

	const handleDragEnd = () => {
		setDraggingTaskId(null);
	};

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
	};

	const handleDrop = async (column: Task["column"]) => {
		if (!draggingTaskId) return;
		const dragged = tasks.find((t) => t.id === draggingTaskId);
		setDraggingTaskId(null);
		if (dragged && dragged.column === column) return;
		try {
			await updateColumnMutation({
				id: draggingTaskId as Id<"tasks">,
				column,
			});
		} catch (e) {
			console.error(e);
		}
	};

	// Navigate to Focus route
	const handleFocusClick = async (id: string) => {
		writeStorageKey(STORAGE_KEYS.ACTIVE_TASK_ID, id);
		const task = (convexTasks as Doc<"tasks">[])?.find(
			(t: Doc<"tasks">) => t._id === id,
		);
		if (task && task.column === "pendiente") {
			try {
				await updateColumnMutation({
					id: task._id,
					column: "en-proceso",
				});
			} catch (e) {
				console.error(e);
			}
		}
		navigate({ to: "/focus" });
	};

	return (
		<main
			ref={boardRef}
			className="mx-auto w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-[96rem] pt-5 sm:pt-8 lg:pt-12 pb-6 md:pb-0 relative"
		>
			<div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-start">
				{/* LEFT SIDEBAR: SEARCH + PROJECTS */}
				<ProjectsSidebar
					projects={projects}
					currentProjectId={currentProjectId}
					setCurrentProjectId={setCurrentProjectId}
					searchQuery={searchQuery}
					setSearchQuery={setSearchQuery}
					totalTaskCount={tasks.length}
					taskCountByProject={taskCountByProject}
					onCreateProject={handleCreateProject}
					handleDeleteProject={handleDeleteProject}
				/>

				<div className="flex-1 min-w-0 w-full">
					{/* MOBILE STICKY SEGMENTED COLUMN SWITCHER (< md) */}
					<div
						role="tablist"
						aria-label="Columnas del tablero"
						className="md:hidden sticky top-[4.5rem] z-30 mb-3 grid grid-cols-3 gap-1 rounded-2xl border border-[var(--line)] bg-white/88 dark:bg-slate-900/82 p-1.5 backdrop-blur-xl shadow-sm"
					>
						{COLUMNS.map((col) => {
							const count = filteredTasks.filter(
								(t) => t.column === col.id,
							).length;
							const isActive = activeMobileColumn === col.id;
							const activeClasses =
								col.id === "pendiente"
									? "border-purple-400/60 bg-purple-500/14 text-purple-800 dark:border-purple-400/45 dark:bg-purple-500/20 dark:text-purple-200"
									: col.id === "en-proceso"
										? "border-amber-500/60 bg-amber-400/20 text-amber-900 dark:border-yellow-400/45 dark:bg-yellow-400/18 dark:text-yellow-200"
										: "border-emerald-500/55 bg-emerald-500/14 text-emerald-800 dark:border-emerald-400/45 dark:bg-emerald-500/20 dark:text-emerald-200";

							return (
								<button
									key={col.id}
									type="button"
									role="tab"
									aria-selected={isActive}
									onClick={() => {
										setSelectedMobileTask(null);
										setMobileDragPos(null);
										scrollToMobileColumn(col.id);
									}}
									className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-extrabold transition cursor-pointer ${
										isActive
											? activeClasses
											: "border-transparent text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
									}`}
								>
									<span className="truncate">{col.title}</span>
									<span className="rounded-full bg-slate-900/8 dark:bg-white/10 px-1.5 py-0.5 text-[10px] font-black leading-none">
										{count}
									</span>
								</button>
							);
						})}
					</div>

					{/* THREE-COLUMN KANBAN BOARD (Swipe snap carousel on mobile, 3-col grid on md+) */}
					<section
						ref={carouselRef}
						onScroll={handleCarouselScroll}
						className={`flex gap-4 pb-1 no-scrollbar md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0 w-full ${
							isMobileDragging
								? "overflow-x-hidden touch-none"
								: "overflow-x-auto snap-x snap-mandatory"
						}`}
					>
						{COLUMNS.map((col) => {
							const colTasks = filteredTasks.filter((t) => t.column === col.id);

							return (
								<KanbanColumn
									key={col.id}
									column={col}
									tasks={colTasks}
									projects={projects}
									currentProjectId={currentProjectId}
									editingTaskId={editingTask?.id ?? null}
									mobileSelectedTaskId={selectedMobileTask?.id ?? null}
									mobileDraggingTaskId={
										isMobileDragging ? (selectedMobileTask?.id ?? null) : null
									}
									isDraggingFromOtherColumn={
										draggingTask !== null && draggingTask.column !== col.id
									}
									onDragOver={handleDragOver}
									onDrop={() => handleDrop(col.id)}
									onAddCard={() => {
										setSelectedMobileTask(null);
										setModalColumn(col.id);
										setShowAddModal(true);
									}}
									onDragStart={handleDragStart}
									onDragEnd={handleDragEnd}
									onMobileToggleSelect={(task) => {
										setSelectedMobileTask((prev) =>
											prev?.id === task.id ? null : task,
										);
										setMobileDragPos(null);
										setTouchHoverColumn(null);
									}}
									onMobileDragStart={(task, x, y) => {
										setSelectedMobileTask(task);
										setMobileDragPos({ x, y });
										setTouchHoverColumn(null);
									}}
									onFocusClick={handleFocusClick}
									onMoveTask={moveTask}
									onEditTask={(task, e) => {
										setSelectedMobileTask(null);
										handleStartEditingTask(task, e);
									}}
									onDeleteTask={(id, e) => {
										setSelectedMobileTask(null);
										void deleteTask(id, e);
									}}
									onCompleteTask={(id, e) => {
										setSelectedMobileTask(null);
										void completeTask(id, e);
									}}
								/>
							);
						})}
					</section>
				</div>
			</div>

			{/* MOBILE TAP-TO-FOCUS FLOATING DROP DOCK + CALM DRAG GHOST */}
			{selectedMobileTask &&
				typeof document !== "undefined" &&
				createPortal(
					<>
						<section
							aria-label="Mover nota enfocada a otra columna"
							className="md:hidden fixed bottom-3 inset-x-3 z-[55] mx-auto max-w-md rounded-3xl border border-amber-500/50 bg-white/95 dark:border-yellow-400/45 dark:bg-slate-950/95 p-3.5 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-3 duration-150"
						>
							<div className="mb-2.5 flex items-center justify-between gap-2 px-1">
								<p className="m-0 min-w-0 flex-1 text-[11px] font-black uppercase tracking-wider text-amber-700 dark:text-yellow-300 truncate">
									Mover &ldquo;{selectedMobileTask.title}&rdquo; a:
								</p>
								<button
									type="button"
									onClick={() => {
										setSelectedMobileTask(null);
										setMobileDragPos(null);
										setTouchHoverColumn(null);
									}}
									aria-label="Cancelar selección de nota"
									className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-red-700/40 bg-red-600 text-white shadow-sm transition hover:bg-red-500 active:scale-95 dark:border-red-400/40 dark:bg-red-500 dark:hover:bg-red-400 cursor-pointer"
								>
									<X className="h-3.5 w-3.5" />
								</button>
							</div>
							<div className="grid grid-cols-2 gap-2.5">
								{COLUMNS.filter((c) => c.id !== selectedMobileTask.column).map(
									(col) => {
										const isHovered = touchHoverColumn === col.id;
										const Icon =
											col.id === "pendiente"
												? Clock
												: col.id === "en-proceso"
													? Zap
													: CheckCircle;
										const toneClasses =
											col.id === "pendiente"
												? isHovered
													? "border-purple-500 bg-purple-500/25 text-purple-900 dark:border-purple-300 dark:bg-purple-500/30 dark:text-purple-100 scale-[1.03]"
													: "border-purple-400/60 bg-purple-500/10 text-purple-800 hover:bg-purple-500/18 dark:border-purple-400/45 dark:text-purple-300"
												: col.id === "en-proceso"
													? isHovered
														? "border-amber-500 bg-amber-400/30 text-amber-950 dark:border-yellow-300 dark:bg-yellow-400/28 dark:text-yellow-100 scale-[1.03]"
														: "border-amber-500/60 bg-amber-400/12 text-amber-900 hover:bg-amber-400/20 dark:border-yellow-400/45 dark:text-yellow-300"
													: isHovered
														? "border-emerald-500 bg-emerald-500/25 text-emerald-950 dark:border-emerald-300 dark:bg-emerald-500/30 dark:text-emerald-100 scale-[1.03]"
														: "border-emerald-500/55 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/18 dark:border-emerald-400/45 dark:text-emerald-300";

										return (
											<button
												key={col.id}
												type="button"
												data-mobile-drop-column={col.id}
												onClick={() => handleMobileMoveSelected(col.id)}
												className={`flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-3 py-3.5 text-xs font-black transition-all duration-150 active:scale-95 cursor-pointer ${toneClasses}`}
											>
												<Icon className="h-4 w-4 shrink-0" />
												<span>{col.title}</span>
											</button>
										);
									},
								)}
							</div>
						</section>

						{/* Smooth floating sticky-note ghost following finger during drag */}
						{mobileDragPos && (
							<div
								aria-hidden="true"
								style={{
									position: "fixed",
									left: `${mobileDragPos.x}px`,
									top: `${mobileDragPos.y}px`,
									transform: "translate(-50%, -50%) rotate(-2deg) scale(1.04)",
								}}
								className={`pointer-events-none z-[65] w-56 rounded-2xl border px-3.5 py-2.5 shadow-2xl backdrop-blur-md ${getNoteToneStyles(selectedMobileTask).card}`}
							>
								<p
									className={`m-0 text-xs font-black truncate ${getNoteToneStyles(selectedMobileTask).title}`}
								>
									{selectedMobileTask.title}
								</p>
							</div>
						)}
					</>,
					document.body,
				)}

			{/* CREATE CARD DRAW MODAL */}
			<CreateTaskModal
				isOpen={showAddModal}
				onClose={() => setShowAddModal(false)}
				projects={projects}
				currentProjectId={currentProjectId}
				onSubmit={handleAddCardSubmit}
			/>

			{/* EDIT CARD MODAL (anchored in place over the card with full-screen blur behind) */}
			<EditTaskModal
				task={editingTask}
				anchorRect={editingAnchorRect}
				onClose={handleCloseEditingTask}
				projects={projects}
				onSubmit={handleEditCardSubmit}
			/>
		</main>
	);
}
