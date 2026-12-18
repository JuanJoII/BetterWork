import { useMutation, useQuery } from "convex/react";
import { useMemo } from "react";
import { mapConvexTask, type Task } from "#/domain/task";
import { api } from "../../../../convex/_generated/api";

export function useTasks() {
	const convexTasks = useQuery(api.tasks.list);

	const createTaskMutation = useMutation(api.tasks.create);
	const updateTaskMutation = useMutation(api.tasks.update);
	const updateColumnMutation = useMutation(api.tasks.updateColumn);
	const completeTaskMutation = useMutation(api.tasks.complete);
	const undoCompleteTaskMutation = useMutation(api.tasks.undoComplete);
	const removeTaskMutation = useMutation(api.tasks.remove);

	const tasks = useMemo<Task[]>(
		() => convexTasks?.map(mapConvexTask) ?? [],
		[convexTasks],
	);

	return {
		tasks,
		convexTasks,
		createTaskMutation,
		updateTaskMutation,
		updateColumnMutation,
		completeTaskMutation,
		undoCompleteTaskMutation,
		removeTaskMutation,
	};
}
