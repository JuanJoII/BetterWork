import { useGSAP } from "@gsap/react";
import { useNavigate } from "@tanstack/react-router";
import confetti from "canvas-confetti";
import gsap from "gsap";
import { useCallback, useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

import type { Doc, Id } from "../../../convex/_generated/dataModel";
import {
	COLUMN_LABEL,
	COLUMNS,
	getAdjacentColumn,
	type Task,
} from "../../domain/task";
import { useKanbanData } from "../../hooks/useKanbanData";
import { notify } from "../../shared/lib/notify";
import { STORAGE_KEYS, writeStorageKey } from "../../shared/lib/storageKeys";
import { getTodayDateKey } from "../../utils/date";
import type { ModalAnchorRect } from "../ui/ModalShell";
import CreateTaskModal from "./CreateTaskModal";
import EditTaskModal from "./EditTaskModal";
import { useBoardFilters } from "./hooks/useBoardFilters";
import { useDesktopTaskDrag } from "./hooks/useDesktopTaskDrag";
import { useMobileTaskDrag } from "./hooks/useMobileTaskDrag";
import KanbanColumn from "./KanbanColumn";
import MobileColumnTabs from "./MobileColumnTabs";
import MobileDropDock from "./MobileDropDock";
import ProjectsSidebar from "./ProjectsSidebar";
import { dispatchShockwave } from "./ShockwaveWrapper";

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

	const {
		currentProjectId,
		setCurrentProjectId,
		searchQuery,
		setSearchQuery,
		tasksByColumn,
		taskCountByProject,
	} = useBoardFilters(tasks, projects);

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

	const {
		carouselRef,
		activeMobileColumn,
		selectedMobileTask,
		mobileDragPos,
		touchHoverColumn,
		isMobileDragging,
		clearSelection: clearMobileSelection,
		toggleSelectTask: handleMobileToggleSelect,
		startMobileDrag: handleMobileDragStart,
		selectMobileColumn,
		handleCarouselScroll,
		moveSelectedToColumn: handleMobileMoveSelected,
	} = useMobileTaskDrag(tasks, moveTaskToColumn);

	const {
		draggingTask,
		handleDragStart,
		handleDragEnd,
		handleDragOver,
		handleDrop,
	} = useDesktopTaskDrag(tasks, moveTaskToColumn);

	// Handlers
	const moveTask = async (id: string, direction: "forward" | "backward") => {
		const task = tasks.find((t) => t.id === id);
		if (!task) return;

		const nextColumn = getAdjacentColumn(task.column, direction);
		if (nextColumn) {
			try {
				await updateColumnMutation({
					id: task.id as Id<"tasks">,
					column: nextColumn,
				});
			} catch (e) {
				console.error(e);
			}
		}
	};

	const deleteTask = async (id: string, e: React.MouseEvent) => {
		const clickedCard = (e.target as HTMLElement).closest(
			"[data-task-card]",
		) as HTMLElement;

		notify.confirmDestructive({
			id: `delete-task-${id}`,
			title: "¿Eliminar nota?",
			duration: 5000,
			description:
				"Esta acción es irreversible. Pulsa 'Eliminar' para confirmar, o cierra esta alerta para cancelar.",
			confirmLabel: "Eliminar",
			onConfirm: () => {
				const runDeletion = () => {
					removeTaskMutation({ id: id as Id<"tasks"> })
						.then(() => {
							notify.success({
								title: "Nota eliminada",
								description:
									"La nota adhesiva se ha eliminado correctamente.",
							});
						})
						.catch((err) => {
							console.error("Error deleting task:", err);
							notify.error({
								title: "Error al eliminar",
								description: "No se pudo eliminar la nota. Intenta de nuevo.",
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
		});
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
				notify.dismiss(toastKey);
				notify.error({
					title: "Error al completar",
					description:
						"No se pudo marcar la tarea como realizada. Intenta de nuevo.",
				});
				return null;
			});
		};

		// 1. Show Sileo toast confirmation immediately
		notify.success({
			id: toastKey,
			title: isRitual ? "¡Daily Completado!" : "¡Tarea Realizada!",
			description: isRitual
				? `Has completado "${title}" por hoy. Volverá a estar activo mañana.`
				: `Felicidades, has finalizado "${title}" con éxito.`,
			duration: 8000,
			button: {
				title: "Deshacer",
				onClick: async () => {
					undoRequested = true;
					notify.dismiss(toastKey);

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
						notify.success({
							title: "Tarea restaurada",
							description: `Se ha vuelto a agregar "${title}".`,
						});
					} catch (err) {
						console.error("Error undoing task completion:", err);
					}
				},
			},
		});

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

			notify.success({
				title: "¡Nota Creada!",
				description: `Se ha añadido "${title}" a la columna de ${COLUMN_LABEL[modalColumn]}.`,
			});
			setShowAddModal(false);
		} catch (e) {
			console.error("Error creating task:", e);
			notify.error({
				title: "Error al crear",
				description: "No se pudo crear la nota. Intenta de nuevo.",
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
			notify.success({
				title: "¡Nota Actualizada!",
				description: `Se han guardado los cambios en "${updatedTask.title}".`,
			});
			handleCloseEditingTask();
		} catch (e) {
			console.error("Error updating task:", e);
			notify.error({
				title: "Error al actualizar",
				description: "No se pudo actualizar la nota. Intenta de nuevo.",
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
			notify.success({
				title: "Proyecto creado",
				description: `Se ha creado el proyecto "${trimmed}"`,
			});
		} catch (err) {
			console.error(err);
			notify.error({
				title: "Error al crear proyecto",
				description: "No se pudo crear el proyecto. Intenta de nuevo.",
			});
			throw err;
		}
	};

	const handleDeleteProject = (projectId: string, projectName: string) => {
		notify.confirmDestructive({
			id: `delete-project-${projectId}`,
			title: "¿Eliminar proyecto?",
			duration: 5000,
			description: `Se eliminará el proyecto "${projectName}" y TODAS sus notas asociadas de forma irreversible. Pulsa 'Confirmar' o cierra este aviso para cancelar.`,
			confirmLabel: "Confirmar",
			onConfirm: () => {
				removeProjectMutation({ id: projectId as Id<"projects"> })
					.then(() => {
						if (currentProjectId === projectId) {
							setCurrentProjectId("all");
						}
						notify.success({
							title: "Proyecto eliminado",
							description: `Se ha eliminado el proyecto "${projectName}" y sus tareas.`,
						});
					})
					.catch((e) => {
						console.error("Error deleting project:", e);
						notify.error({
							title: "Error al eliminar",
							description:
								"No se pudo eliminar el proyecto. Intenta de nuevo.",
						});
					});
			},
		});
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
					<MobileColumnTabs
						activeColumn={activeMobileColumn}
						tasksByColumn={tasksByColumn}
						onSelectColumn={selectMobileColumn}
					/>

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
							const colTasks = tasksByColumn[col.id];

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
										clearMobileSelection();
										setModalColumn(col.id);
										setShowAddModal(true);
									}}
									onDragStart={handleDragStart}
									onDragEnd={handleDragEnd}
									onMobileToggleSelect={handleMobileToggleSelect}
									onMobileDragStart={handleMobileDragStart}
									onFocusClick={handleFocusClick}
									onMoveTask={moveTask}
									onEditTask={(task, e) => {
										clearMobileSelection();
										handleStartEditingTask(task, e);
									}}
									onDeleteTask={(id, e) => {
										clearMobileSelection();
										void deleteTask(id, e);
									}}
									onCompleteTask={(id, e) => {
										clearMobileSelection();
										void completeTask(id, e);
									}}
								/>
							);
						})}
					</section>
				</div>
			</div>

			<MobileDropDock
				selectedTask={selectedMobileTask}
				dragPos={mobileDragPos}
				hoverColumn={touchHoverColumn}
				onMoveToColumn={handleMobileMoveSelected}
				onCancel={clearMobileSelection}
			/>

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
