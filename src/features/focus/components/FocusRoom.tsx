import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Task } from "#/domain/task";
import { useTasks } from "#/features/board/hooks/useTasks";
import { useProjects } from "#/features/projects/hooks/useProjects";
import { useLocalStorageState } from "#/shared/hooks";
import { playCompletionChime } from "#/shared/lib/audio";
import { notify } from "#/shared/lib/notify";
import { STORAGE_KEYS } from "#/shared/lib/storageKeys";
import type { Id } from "../../../../convex/_generated/dataModel";
import { useFocusEntranceAnimation } from "../animations/focusEffects";
import { useFocusTimer } from "../hooks/useFocusTimer";
import FocusTaskPanel, { type FocusStatusFilter } from "./FocusTaskPanel";
import FocusTimerStage from "./FocusTimerStage";

interface FocusRoomProps {
	initialTaskId?: string;
}

export default function FocusRoom({ initialTaskId }: FocusRoomProps) {
	const workspaceRef = useRef<HTMLDivElement>(null);
	const { projects } = useProjects();
	const { tasks, updateColumnMutation } = useTasks();

	// Search & Filters for left task drawer
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedProjectId, setSelectedProjectId] = useState<string>("all");
	const [statusFilter, setStatusFilter] = useState<FocusStatusFilter>("active");

	// Drag state
	const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

	// Active task loaded into the timer (URL ?task= overrides persisted localStorage fallback once per param)
	const appliedInitialTaskRef = useRef<string | undefined>(undefined);
	const [activeTaskId, setActiveTaskId] = useLocalStorageState<string>(
		STORAGE_KEYS.ACTIVE_TASK_ID,
		initialTaskId ?? "",
		{ serialize: (v) => (v ? v : null) },
	);

	useFocusEntranceAnimation(workspaceRef, activeTaskId);

	const activeTask = useMemo(() => {
		if (!activeTaskId) return null;
		return tasks.find((t) => t.id === activeTaskId) ?? null;
	}, [tasks, activeTaskId]);

	const activeProject = useMemo(() => {
		if (!activeTask?.projectId) return undefined;
		return projects.find((p) => p.id === activeTask.projectId);
	}, [activeTask, projects]);

	const handleSessionComplete = useCallback(() => {
		playCompletionChime();

		if (activeTask && activeTask.column !== "finalizado") {
			updateColumnMutation({
				id: activeTask.id as Id<"tasks">,
				column: "finalizado",
			}).catch((e) => console.error("Error completing task:", e));
		}

		notify.success({
			title: "Sesión Focus completada",
			description: activeTask
				? `"${activeTask.title}" registrada en tu progreso.`
				: "Tu sesión de enfoque ha sido registrada.",
		});
	}, [activeTask, updateColumnMutation]);

	const timer = useFocusTimer({
		onSessionComplete: handleSessionComplete,
	});

	const {
		clockMode,
		timerDuration,
		secondsRemaining,
		elapsedSeconds,
		timerRunning,
		completedSessions,
		totalFocusedSeconds,
		changeClockMode,
		changeDuration,
		toggleRunning,
		stopRunning,
		resetClock,
		resetForTaskSwitch,
		finishSession,
	} = timer;

	// Apply explicit ?task=<id> route search param once per param change
	useEffect(() => {
		if (
			initialTaskId &&
			appliedInitialTaskRef.current !== initialTaskId &&
			!timerRunning
		) {
			appliedInitialTaskRef.current = initialTaskId;
			setActiveTaskId(initialTaskId);
		}
	}, [initialTaskId, setActiveTaskId, timerRunning]);

	// Filter tasks for left drawer
	const filteredTasks = useMemo(() => {
		const query = searchQuery.trim().toLowerCase();
		return tasks.filter((t) => {
			const matchesSearch =
				!query ||
				t.title.toLowerCase().includes(query) ||
				t.description.toLowerCase().includes(query);

			const matchesProject =
				selectedProjectId === "all" ||
				t.projectId === selectedProjectId ||
				(!t.projectId && projects[0] && selectedProjectId === projects[0].id);

			const matchesStatus =
				statusFilter === "all"
					? true
					: statusFilter === "active"
						? t.column !== "finalizado"
						: t.column === statusFilter;

			return matchesSearch && matchesProject && matchesStatus;
		});
	}, [tasks, projects, searchQuery, selectedProjectId, statusFilter]);

	const loadTaskIntoTimer = useCallback(
		async (taskId: string) => {
			if (!taskId || timerRunning) return;
			const targetTask = tasks.find((t) => t.id === taskId);
			if (!targetTask) return;

			setActiveTaskId(targetTask.id);
			resetForTaskSwitch();
			setDraggingTaskId(null);

			if (targetTask.column === "pendiente") {
				try {
					await updateColumnMutation({
						id: targetTask.id as Id<"tasks">,
						column: "en-proceso",
					});
				} catch (e) {
					console.error("Error moving task to en-proceso:", e);
				}
			}

			notify.success({
				title: "Tarea cargada en Focus",
				description:
					clockMode === "stopwatch"
						? `"${targetTask.title}" está lista en el cronómetro.`
						: `"${targetTask.title}" está lista en el temporizador.`,
			});

			if (typeof window !== "undefined" && window.innerWidth < 1024) {
				window.scrollTo({ top: 0, behavior: "smooth" });
			}
		},
		[
			timerRunning,
			tasks,
			setActiveTaskId,
			resetForTaskSwitch,
			updateColumnMutation,
			clockMode,
		],
	);

	const handleSelectTask = useCallback(
		(id: string) => {
			void loadTaskIntoTimer(id);
		},
		[loadTaskIntoTimer],
	);

	const handleDragEndTask = useCallback(() => {
		setDraggingTaskId(null);
	}, []);

	const handleDropTask = useCallback(
		(droppedId: string) => {
			setDraggingTaskId(null);
			if (timerRunning) return;
			const targetId = droppedId || draggingTaskId || "";
			if (targetId) {
				void loadTaskIntoTimer(targetId);
			}
		},
		[timerRunning, draggingTaskId, loadTaskIntoTimer],
	);

	const handleClearActiveTask = useCallback(() => {
		if (timerRunning) return;
		resetForTaskSwitch();
		setActiveTaskId("");
	}, [timerRunning, resetForTaskSwitch, setActiveTaskId]);

	const handleMarkFinished = useCallback(
		async (task: Task) => {
			stopRunning();
			try {
				await updateColumnMutation({
					id: task.id as Id<"tasks">,
					column: "finalizado",
				});
				notify.success({
					title: "Tarea movida a Finalizado",
					description: `"${task.title}" se actualizó en tu tablero.`,
				});
			} catch (e) {
				console.error("Error finishing task:", e);
			}
		},
		[stopRunning, updateColumnMutation],
	);

	const handleMarkFinishedClick = useCallback(
		(task: Task) => {
			void handleMarkFinished(task);
		},
		[handleMarkFinished],
	);

	const handleToggleRunning = useCallback(() => {
		setDraggingTaskId(null);
		toggleRunning();
	}, [toggleRunning]);

	return (
		<main
			ref={workspaceRef}
			className="mx-auto w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-368 pt-5 sm:pt-8 lg:pt-12 pb-6 lg:pb-0 relative"
		>
			<div className="flex flex-col-reverse lg:flex-row gap-5 lg:gap-6 items-start">
				<FocusTaskPanel
					tasks={filteredTasks}
					projects={projects}
					activeTaskId={activeTaskId}
					draggingTaskId={draggingTaskId}
					isLocked={timerRunning}
					searchQuery={searchQuery}
					onSearchChange={setSearchQuery}
					selectedProjectId={selectedProjectId}
					onProjectChange={setSelectedProjectId}
					statusFilter={statusFilter}
					onStatusFilterChange={setStatusFilter}
					onSelectTask={handleSelectTask}
					onDragStartTask={setDraggingTaskId}
					onDragEndTask={handleDragEndTask}
				/>

				<FocusTimerStage
					activeTask={activeTask}
					activeProject={activeProject}
					isDraggingTask={draggingTaskId !== null}
					clockMode={clockMode}
					timerDuration={timerDuration}
					secondsRemaining={secondsRemaining}
					elapsedSeconds={elapsedSeconds}
					timerRunning={timerRunning}
					completedSessions={completedSessions}
					totalFocusedSeconds={totalFocusedSeconds}
					onDropTask={handleDropTask}
					onClearActiveTask={handleClearActiveTask}
					onMarkFinished={handleMarkFinishedClick}
					onChangeClockMode={changeClockMode}
					onChangeDuration={changeDuration}
					onToggleRunning={handleToggleRunning}
					onResetTimer={resetClock}
					onFinishSession={finishSession}
				/>
			</div>
		</main>
	);
}
