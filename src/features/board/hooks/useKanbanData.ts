import { useDailySync } from "./useDailySync";
import { useProjects } from "#/features/projects/hooks/useProjects";
import { useTasks } from "./useTasks";

export function useKanbanData() {
	const {
		projects,
		convexProjects,
		ensureDefaultProjectMutation,
		createProjectMutation,
		removeProjectMutation,
	} = useProjects();

	const {
		tasks,
		convexTasks,
		createTaskMutation,
		updateTaskMutation,
		updateColumnMutation,
		completeTaskMutation,
		undoCompleteTaskMutation,
		removeTaskMutation,
	} = useTasks();

	useDailySync({
		convexProjects,
		convexTasks,
		ensureDefaultProjectMutation,
	});

	return {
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
	};
}
