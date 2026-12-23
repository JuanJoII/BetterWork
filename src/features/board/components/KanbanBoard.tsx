import { useRef, useState } from "react";
import { COLUMNS, type Task, type TaskColumn } from "#/domain/task";
import ProjectsSidebar from "#/features/projects/components/ProjectsSidebar";
import type { ModalAnchorRect } from "#/shared/ui/ModalShell";
import { useColumnRevealAnimation } from "../animations/cardEffects";
import { useBoardActions } from "../hooks/useBoardActions";
import { useBoardFilters } from "../hooks/useBoardFilters";
import { useDesktopTaskDrag } from "../hooks/useDesktopTaskDrag";
import { useKanbanData } from "../hooks/useKanbanData";
import { useMobileTaskDrag } from "../hooks/useMobileTaskDrag";
import CreateTaskModal from "./CreateTaskModal";
import EditTaskModal from "./EditTaskModal";
import KanbanColumn from "./KanbanColumn";
import MobileColumnTabs from "./MobileColumnTabs";
import MobileDropDock from "./MobileDropDock";

export default function KanbanBoard() {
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
	} = useKanbanData();

	const {
		currentProjectId,
		setCurrentProjectId,
		searchQuery,
		setSearchQuery,
		tasksByColumn,
		taskCountByProject,
	} = useBoardFilters(tasks, projects);

	useColumnRevealAnimation(boardRef, currentProjectId);

	const actions = useBoardActions({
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
	});

	const {
		draggingTask,
		handleDragStart,
		handleDragEnd,
		handleDragOver,
		handleDrop,
	} = useDesktopTaskDrag(tasks, actions.moveTaskToColumn);

	const mobileDrag = useMobileTaskDrag(tasks, actions.moveTaskToColumn);

	// Modals state
	const [showAddModal, setShowAddModal] = useState(false);
	const [modalColumn, setModalColumn] = useState<TaskColumn>("pendiente");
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

	const handleAddCardSubmit = async (
		title: string,
		description: string,
		priority: Task["priority"],
		projectId: string,
	) => {
		const created = await actions.createTask(
			title,
			description,
			priority,
			projectId,
			modalColumn,
		);
		if (created) {
			setShowAddModal(false);
		}
	};

	const handleEditCardSubmit = async (updatedTask: Task) => {
		const updated = await actions.editTask(updatedTask);
		if (updated) {
			handleCloseEditingTask();
		}
	};

	return (
		<main
			ref={boardRef}
			className="mx-auto w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-[96rem] pt-5 sm:pt-8 lg:pt-12 pb-6 md:pb-0 relative"
		>
			<div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-start">
				<ProjectsSidebar
					projects={projects}
					currentProjectId={currentProjectId}
					setCurrentProjectId={setCurrentProjectId}
					searchQuery={searchQuery}
					setSearchQuery={setSearchQuery}
					totalTaskCount={tasks.length}
					taskCountByProject={taskCountByProject}
					onCreateProject={actions.createProject}
					handleDeleteProject={actions.deleteProject}
				/>

				<div className="flex-1 min-w-0 w-full">
					<MobileColumnTabs
						activeColumn={mobileDrag.activeMobileColumn}
						tasksByColumn={tasksByColumn}
						onSelectColumn={mobileDrag.selectMobileColumn}
					/>

					{/* THREE-COLUMN KANBAN BOARD (Swipe snap carousel on mobile, 3-col grid on md+) */}
					<section
						ref={mobileDrag.carouselRef}
						onScroll={mobileDrag.handleCarouselScroll}
						className={`flex gap-4 pb-1 no-scrollbar md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0 w-full ${
							mobileDrag.isMobileDragging
								? "overflow-x-hidden touch-none"
								: "overflow-x-auto snap-x snap-mandatory"
						}`}
					>
						{COLUMNS.map((col) => (
							<KanbanColumn
								key={col.id}
								column={col}
								tasks={tasksByColumn[col.id]}
								projects={projects}
								currentProjectId={currentProjectId}
								editingTaskId={editingTask?.id ?? null}
								mobileSelectedTaskId={mobileDrag.selectedMobileTask?.id ?? null}
								mobileDraggingTaskId={
									mobileDrag.isMobileDragging
										? (mobileDrag.selectedMobileTask?.id ?? null)
										: null
								}
								isDraggingFromOtherColumn={
									draggingTask !== null && draggingTask.column !== col.id
								}
								onDragOver={handleDragOver}
								onDrop={() => handleDrop(col.id)}
								onAddCard={() => {
									mobileDrag.clearSelection();
									setModalColumn(col.id);
									setShowAddModal(true);
								}}
								onDragStart={handleDragStart}
								onDragEnd={handleDragEnd}
								onMobileToggleSelect={mobileDrag.toggleSelectTask}
								onMobileDragStart={mobileDrag.startMobileDrag}
								onFocusClick={actions.focusTask}
								onMoveTask={actions.moveTask}
								onEditTask={(task, e) => {
									mobileDrag.clearSelection();
									handleStartEditingTask(task, e);
								}}
								onDeleteTask={(id, e) => {
									mobileDrag.clearSelection();
									actions.deleteTask(id, e);
								}}
								onCompleteTask={(id, e) => {
									mobileDrag.clearSelection();
									actions.completeTask(id, e);
								}}
							/>
						))}
					</section>
				</div>
			</div>

			<MobileDropDock
				selectedTask={mobileDrag.selectedMobileTask}
				isDragging={mobileDrag.isMobileDragging}
				initialDragPos={mobileDrag.initialDragPos}
				dragGhostRef={mobileDrag.dragGhostRef}
				hoverColumn={mobileDrag.touchHoverColumn}
				onMoveToColumn={mobileDrag.moveSelectedToColumn}
				onCancel={mobileDrag.clearSelection}
			/>

			<CreateTaskModal
				isOpen={showAddModal}
				onClose={() => setShowAddModal(false)}
				projects={projects}
				currentProjectId={currentProjectId}
				onSubmit={handleAddCardSubmit}
			/>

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
