import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef } from "react";
import {
	COLUMN_LABEL,
	getAdjacentColumn,
	type Task,
	type TaskColumn,
	type TaskPriority,
} from "#/domain/task";
import { getTodayDateKey } from "#/shared/lib/date";
import { notify } from "#/shared/lib/notify";
import { STORAGE_KEYS, writeStorageKey } from "#/shared/lib/storageKeys";
import type { Id } from "../../../../convex/_generated/dataModel";
import { animateCardExit, restoreCardVisual } from "../animations/cardEffects";

interface UseBoardActionsParams {
	tasks: Task[];
	currentProjectId: string;
	setCurrentProjectId: (id: string) => void;
	createProjectMutation: (args: {
		name: string;
		icon?: string;
	}) => Promise<Id<"projects">>;
	createTaskMutation: (args: {
		title: string;
		description: string;
		priority: TaskPriority;
		column: TaskColumn;
		projectId: Id<"projects">;
	}) => Promise<Id<"tasks">>;
	updateTaskMutation: (args: {
		id: Id<"tasks">;
		title: string;
		description: string;
		priority: TaskPriority;
		column: TaskColumn;
		projectId: Id<"projects">;
		isRitual?: boolean;
		ritualId?: Id<"rituals">;
	}) => Promise<null>;
	updateColumnMutation: (args: {
		id: Id<"tasks">;
		column: TaskColumn;
	}) => Promise<null>;
	completeTaskMutation: (args: {
		id: Id<"tasks">;
		localDate: string;
	}) => Promise<{ completedTaskId: Id<"completedTasks"> }>;
	undoCompleteTaskMutation: (args: {
		completedTaskId: Id<"completedTasks">;
	}) => Promise<{ restoredTaskId: Id<"tasks"> }>;
	removeTaskMutation: (args: { id: Id<"tasks"> }) => Promise<null>;
	removeProjectMutation: (args: { id: Id<"projects"> }) => Promise<null>;
}

export function useBoardActions({
	tasks,
	currentProjectId,
	setCurrentProjectId,
	createProjectMutation,
	createTaskMutation,
	updateTaskMutation,
	updateColumnMutation,
	completeTaskMutation,
	undoCompleteTaskMutation,
	removeTaskMutation,
	removeProjectMutation,
}: UseBoardActionsParams) {
	const navigate = useNavigate();
	const pendingTimersRef = useRef<Set<number>>(new Set());

	useEffect(() => {
		const timers = pendingTimersRef.current;
		return () => {
			for (const timerId of timers) {
				window.clearTimeout(timerId);
			}
			timers.clear();
		};
	}, []);

	const moveTaskToColumn = useCallback(
		async (taskId: string, targetColumn: TaskColumn) => {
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

	const moveTask = async (id: string, direction: "forward" | "backward") => {
		const task = tasks.find((t) => t.id === id);
		if (!task) return;

		const nextColumn = getAdjacentColumn(task.column, direction);
		if (nextColumn) {
			await moveTaskToColumn(task.id, nextColumn);
		}
	};

	const deleteTask = (id: string, e: React.MouseEvent) => {
		const clickedCard = (e.target as HTMLElement).closest(
			"[data-task-card]",
		) as HTMLElement | null;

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
								description: "La nota adhesiva se ha eliminado correctamente.",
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

				animateCardExit(clickedCard, id, { onComplete: runDeletion });
			},
		});
	};

	const completeTask = (id: string, e: React.MouseEvent) => {
		const task = tasks.find((t) => t.id === id);
		if (!task) return;
		const { title, isRitual } = task;

		const toastKey = `complete-task-${id}`;
		const clickedCard = (e.target as HTMLElement).closest(
			"[data-task-card]",
		) as HTMLElement | null;

		let undoRequested = false;
		let completionPromise: Promise<{
			completedTaskId: Id<"completedTasks">;
		} | null> | null = null;

		const runDbCompletion = () => {
			if (undoRequested) {
				restoreCardVisual(clickedCard);
				return;
			}

			completionPromise = completeTaskMutation({
				id: id as Id<"tasks">,
				localDate: getTodayDateKey(),
			}).catch((err) => {
				console.error("Error completing task:", err);
				restoreCardVisual(clickedCard);
				notify.dismiss(toastKey);
				notify.error({
					title: "Error al completar",
					description:
						"No se pudo marcar la tarea como realizada. Intenta de nuevo.",
				});
				return null;
			});
		};

		// 1. Show toast confirmation immediately with Undo button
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
						restoreCardVisual(clickedCard);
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

		// 2. Trigger exit animation, shockwave, and confetti shortly after toast appears
		const timerId = window.setTimeout(() => {
			pendingTimersRef.current.delete(timerId);
			if (undoRequested) {
				restoreCardVisual(clickedCard);
				return;
			}
			animateCardExit(clickedCard, id, {
				onComplete: runDbCompletion,
				withConfetti: true,
				shouldAbort: () => undoRequested,
			});
		}, 30);
		pendingTimersRef.current.add(timerId);
	};

	const createTask = async (
		title: string,
		description: string,
		priority: TaskPriority,
		projectId: string,
		column: TaskColumn,
	): Promise<boolean> => {
		try {
			await createTaskMutation({
				title,
				description,
				priority,
				column,
				projectId: projectId as Id<"projects">,
			});

			notify.success({
				title: "¡Nota Creada!",
				description: `Se ha añadido "${title}" a la columna de ${COLUMN_LABEL[column]}.`,
			});
			return true;
		} catch (e) {
			console.error("Error creating task:", e);
			notify.error({
				title: "Error al crear",
				description: "No se pudo crear la nota. Intenta de nuevo.",
			});
			return false;
		}
	};

	const editTask = async (updatedTask: Task): Promise<boolean> => {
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
			return true;
		} catch (e) {
			console.error("Error updating task:", e);
			notify.error({
				title: "Error al actualizar",
				description: "No se pudo actualizar la nota. Intenta de nuevo.",
			});
			return false;
		}
	};

	const createProject = async (name: string, icon?: string) => {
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

	const deleteProject = (projectId: string, projectName: string) => {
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
							description: "No se pudo eliminar el proyecto. Intenta de nuevo.",
						});
					});
			},
		});
	};

	const focusTask = async (id: string) => {
		writeStorageKey(STORAGE_KEYS.ACTIVE_TASK_ID, id);
		const task = tasks.find((t) => t.id === id);
		if (task && task.column === "pendiente") {
			await moveTaskToColumn(task.id, "en-proceso");
		}
		navigate({ to: "/focus", search: { task: id } });
	};

	return {
		moveTaskToColumn,
		moveTask,
		createTask,
		editTask,
		deleteTask,
		completeTask,
		createProject,
		deleteProject,
		focusTask,
	};
}
