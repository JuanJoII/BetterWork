import { useDailySync } from "./useDailySync";
import { useProjects } from "#/features/projects/hooks/useProjects";
import { useTasks } from "./useTasks";

export function useKanbanData() {
	const {
		projects,
		convexProjects,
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
		createProjectMutation,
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
